import { randomUUID } from "crypto";
import Decimal from "decimal.js";
import { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { parseWorkbook } from "../lib/excel.js";
import { detectChromascan, parseChromascanSheet } from "../import/chromascanParser.js";
import { parseGenericFormulaSheet, suggestFormulaColumnMapping } from "../import/genericFormulaParser.js";
import { parseCostMasterSheet, suggestCostMasterColumnMapping } from "../import/costMasterParser.js";
import { detectSapCostMaster, parseSapCostMasterSheet, type SapCostSource } from "../import/sapCostMasterParser.js";
import type {
  FormulaColumnTemplate,
  CostMasterColumnTemplate,
  ParsedFormulaRow,
  ParsedComponentCostRow,
  RowIssue,
} from "../import/types.js";

type CostRowClassification = "NEW" | "UPDATED" | "UNCHANGED" | "REJECTED" | "NO_COST";

// ---------------------------------------------------------------------------
// Almacenamiento de lotes en estado "preview" (no confirmados). Se guardan en
// la base (tabla PendingImportBatch), no en memoria del proceso: en
// producción (free tier de Render, que apaga el servicio tras ~15 min sin
// tráfico) un Map en memoria se perdía entre el preview y el commit si el
// servicio se reiniciaba en el medio, y el commit fallaba sin escribir nada.
// ---------------------------------------------------------------------------

interface PendingFormulaBatch {
  type: "FORMULAS";
  createdAt: number;
  files: { name: string; classification: FileClassification; formulas: ParsedFormulaRow[] }[];
  issues: RowIssue[];
}
interface PendingCostBatch {
  type: "COST_MASTER";
  createdAt: number;
  rows: (ParsedComponentCostRow & { classification: CostRowClassification; reason?: string })[];
  issues: RowIssue[];
}
type PendingBatch = PendingFormulaBatch | PendingCostBatch;

const PENDING_BATCH_MAX_AGE_MS = 48 * 60 * 60 * 1000;

const pendingBatches = {
  async set(batchId: string, batch: PendingBatch): Promise<void> {
    // Oportunidad barata para no acumular para siempre previews que nunca
    // se confirmaron (ej. el usuario analizó y nunca volvió).
    await prisma.pendingImportBatch.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - PENDING_BATCH_MAX_AGE_MS) } } });
    await prisma.pendingImportBatch.create({
      data: { id: batchId, type: batch.type, dataJson: JSON.stringify(batch) },
    });
  },
  // Lee Y borra el lote en una sola operación atómica — no un get() seguido
  // de un delete() al final del commit. Dos commits concurrentes para el
  // mismo batchId (doble click antes de que se deshabilite el botón, o un
  // reintento mientras el primero todavía corre) ya no pueden leer ambos el
  // mismo lote todavía presente: el delete solo tiene éxito para uno de los
  // dos, y el otro recibe de inmediato "no encontrado" en vez de reimportar
  // todo el lote por segunda vez.
  async claim(batchId: string): Promise<PendingBatch | undefined> {
    try {
      const row = await prisma.pendingImportBatch.delete({ where: { id: batchId } });
      return JSON.parse(row.dataJson) as PendingBatch;
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") return undefined;
      throw e;
    }
  },
};

export type FileClassification = "OK" | "NEEDS_MAPPING" | "FAILED";

export interface FormulaFilePreview {
  fileName: string;
  classification: FileClassification;
  suggestedHeaders?: { headerRow: number; headers: string[] };
  formulaCount: number;
  colorCodes: string[];
  errors: RowIssue[];
  warnings: RowIssue[];
}

export interface FormulaImportPreview {
  batchId: string;
  files: FormulaFilePreview[];
  totals: { files: number; formulas: number; errors: number; warnings: number };
}

/**
 * Analiza N archivos de fórmula: detecta automáticamente el formato
 * "Chromascan"; para cualquier otro formato usa la plantilla provista en
 * `templates[fileName]` (asistente de mapeo) o, si no hay ninguna, marca el
 * archivo como NEEDS_MAPPING junto con una sugerencia de header.
 */
export async function previewFormulaImport(
  files: { name: string; buffer: Buffer }[],
  templates: Record<string, FormulaColumnTemplate>,
  defaultTemplate?: FormulaColumnTemplate
): Promise<FormulaImportPreview> {
  const batchId = randomUUID();
  const batchFiles: PendingFormulaBatch["files"] = [];
  const allIssues: RowIssue[] = [];
  const filePreviews: FormulaFilePreview[] = [];

  // Parsear primero, sin tocar la base — así la revisión de "¿ya existe este
  // color?" de más abajo se hace en una sola consulta para todo el lote, en
  // vez de una por fórmula. Con lotes de cientos/miles de archivos, una
  // consulta por fórmula contra Supabase (latencia de red real, no la del
  // Postgres local de desarrollo) es lo que hacía parecer "colgada" la
  // importación en producción.
  const parsedByFile: { name: string; classification: FileClassification; formulas: ParsedFormulaRow[]; issues: RowIssue[]; suggestedHeaders?: { headerRow: number; headers: string[] } }[] = [];

  for (const file of files) {
    try {
      const wb = parseWorkbook(file.name, file.buffer);
      const sheet = wb.sheets[0];
      let formulas: ParsedFormulaRow[] = [];
      let issues: RowIssue[] = [];
      let classification: FileClassification = "OK";
      let suggestedHeaders: { headerRow: number; headers: string[] } | undefined;

      const template = templates[file.name] ?? defaultTemplate;
      if (detectChromascan(sheet)) {
        const outcome = parseChromascanSheet(file.name, sheet);
        formulas = outcome.formulas;
        issues = outcome.issues;
      } else if (template) {
        // La misma plantilla mapeada una vez se reaplica a todos los archivos
        // del lote que compartan estructura (importación masiva de cientos
        // de fórmulas con el mismo formato de origen, distinto nombre de archivo).
        const outcome = parseGenericFormulaSheet(file.name, sheet, template);
        formulas = outcome.formulas;
        issues = outcome.issues;
      } else {
        classification = "NEEDS_MAPPING";
        suggestedHeaders = suggestFormulaColumnMapping(sheet) ?? undefined;
        issues = [{ fileName: file.name, severity: "ERROR", message: "Formato no reconocido automáticamente: requiere mapeo de columnas." }];
      }

      // Advertencias propias de cada fórmula (ej. supuestos de cantidad de base)
      for (const f of formulas) {
        for (const w of f.warnings) {
          issues.push({ fileName: file.name, rowRef: f.colorCode, severity: "WARNING", message: w });
        }
      }

      // Un formato reconocido que de todos modos no produjo ninguna fórmula
      // utilizable, junto con un error real (ej. falta una columna/etiqueta
      // requerida), no es "OK" — sin este chequeo el archivo mostraba un
      // badge verde pese a no haber importado nada.
      if (classification === "OK" && formulas.length === 0 && issues.some((i) => i.severity === "ERROR")) {
        classification = "FAILED";
      }

      parsedByFile.push({ name: file.name, classification, formulas, issues, suggestedHeaders });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Error desconocido al leer el archivo.";
      parsedByFile.push({ name: file.name, classification: "FAILED", formulas: [], issues: [{ fileName: file.name, severity: "ERROR", message }] });
    }
  }

  // Un color puede tener más de una fórmula válida para el mismo volumen
  // comercial (revisiones en el tiempo, distinta planta/receta, etc. —
  // confirmado por el usuario): no se omite ninguna, solo se avisa que ya
  // existían otras, para que se puedan distinguir/elegir al calcular. Se
  // busca todo el lote de una, no fórmula por fórmula.
  const allFormulas = parsedByFile.flatMap((f) => f.formulas);
  const productCodes = [...new Set(allFormulas.map((f) => f.productCode))];
  const existingColors = productCodes.length
    ? await prisma.color.findMany({
        where: { product: { code: { in: productCodes } } },
        include: { formulas: true, product: true },
      })
    : [];
  const existingByKey = new Map<string, (typeof existingColors)[number]>();
  for (const c of existingColors) existingByKey.set(`${c.product.code}::${c.code}`, c);

  for (const file of parsedByFile) {
    const issues = [...file.issues];
    for (const f of file.formulas) {
      const existingColor = existingByKey.get(`${f.productCode}::${f.colorCode}`);
      if (existingColor) {
        const siblings = existingColor.formulas.filter(
          (ef) => ef.commercialVolume.toString() === f.commercialVolume && ef.commercialVolumeUnit === f.commercialVolumeUnit
        );
        if (siblings.length > 0) {
          issues.push({
            fileName: file.name,
            rowRef: f.colorCode,
            severity: "WARNING",
            message: `Ya hay ${siblings.length} fórmula(s) cargada(s) para el color ${f.colorCode} con el mismo volumen comercial (${f.commercialVolume} ${f.commercialVolumeUnit}); esta se agregará como una fórmula adicional, seleccionable al calcular.`,
          });
        }
      }
    }

    batchFiles.push({ name: file.name, classification: file.classification, formulas: file.formulas });
    allIssues.push(...issues);
    filePreviews.push({
      fileName: file.name,
      classification: file.classification,
      suggestedHeaders: file.suggestedHeaders,
      formulaCount: file.formulas.length,
      colorCodes: file.formulas.map((f) => f.colorCode),
      errors: issues.filter((i) => i.severity === "ERROR"),
      warnings: issues.filter((i) => i.severity === "WARNING"),
    });
  }

  await pendingBatches.set(batchId, { type: "FORMULAS", createdAt: Date.now(), files: batchFiles, issues: allIssues });

  return {
    batchId,
    files: filePreviews,
    totals: {
      files: files.length,
      formulas: filePreviews.reduce((a, f) => a + f.formulaCount, 0),
      errors: allIssues.filter((i) => i.severity === "ERROR").length,
      warnings: allIssues.filter((i) => i.severity === "WARNING").length,
    },
  };
}

export interface CommitSummary {
  importBatchId: string;
  imported: number;
  skippedDuplicates: number;
  rejected: number;
  errorCount: number;
  warningCount: number;
}

export async function commitFormulaImport(batchId: string): Promise<CommitSummary> {
  const batch = await pendingBatches.claim(batchId);
  if (!batch || batch.type !== "FORMULAS") {
    throw new Error("Lote de importación no encontrado o expirado. Vuelva a analizar los archivos.");
  }

  const importBatch = await prisma.importBatch.create({
    data: {
      type: "FORMULAS",
      status: "COMMITTED",
      fileNames: JSON.stringify(batch.files.map((f) => f.name)),
      committedAt: new Date(),
    },
  });

  let imported = 0;
  const skippedDuplicates = 0;
  let rejected = 0;
  // Caches resueltos una sola vez por lote: los mismos pocos productos/colores
  // (acá típicamente un puñado) y códigos de componente se repiten en
  // cientos de fórmulas — sin esto cada fórmula dispara su propio upsert/
  // consulta, y con la latencia real de Render→Supabase eso es lo que hacía
  // sentir "colgada" la importación (confirmado: un lote de ~20 archivos
  // podía tardar minutos en una sola request HTTP).
  const componentCache = new Map<string, ComponentRecord>();
  const productCache = new Map<string, ProductRecord>();
  const colorCache = new Map<string, ColorRecord>();
  const importErrors: {
    fileName: string;
    rowRef?: string;
    severity: "ERROR" | "WARNING";
    message: string;
    rawDataJson?: string;
  }[] = [];

  // Fase 1: resolver dependencias (producto/color/componentes) fórmula por
  // fórmula — sigue siendo una fórmula a la vez porque cada una puede fallar
  // de forma independiente (ej. componente con tipo incompatible), pero ya
  // no crea la fórmula ni sus líneas todavía.
  const resolved: {
    formulaData: Prisma.FormulaCreateManyInput;
    componentRows: Omit<Prisma.FormulaComponentCreateManyInput, "formulaId">[];
  }[] = [];

  for (const file of batch.files) {
    for (const f of file.formulas) {
      try {
        resolved.push(await resolveFormula(f, importBatch.id, componentCache, productCache, colorCache));
      } catch (e) {
        rejected++;
        importErrors.push({
          fileName: file.name,
          rowRef: f.colorCode,
          severity: "ERROR",
          message: e instanceof Error ? e.message : "Error desconocido al importar la fórmula.",
          rawDataJson: JSON.stringify(f),
        });
      }
    }
  }

  // Fase 2: crear todas las fórmulas del lote (y sus líneas) en dos escrituras
  // en bloque en vez de una por fórmula/componente — esto es lo que colapsa
  // los cientos de round-trips secuenciales a la base a solo 2 por lote.
  if (resolved.length > 0) {
    const createdFormulas = await prisma.formula.createManyAndReturn({
      data: resolved.map((r) => r.formulaData),
    });
    imported = createdFormulas.length;

    const componentRows: Prisma.FormulaComponentCreateManyInput[] = [];
    createdFormulas.forEach((formula, i) => {
      for (const row of resolved[i].componentRows) {
        componentRows.push({ ...row, formulaId: formula.id });
      }
    });
    if (componentRows.length > 0) {
      await prisma.formulaComponent.createMany({ data: componentRows });
    }
  }

  const warningCount = batch.issues.filter((i) => i.severity === "WARNING").length;
  for (const issue of batch.issues) {
    importErrors.push({
      fileName: issue.fileName,
      rowRef: issue.rowRef,
      severity: issue.severity,
      message: issue.message,
    });
  }

  if (importErrors.length > 0) {
    await prisma.importError.createMany({
      data: importErrors.map((e) => ({ importBatchId: importBatch.id, ...e })),
    });
  }

  await prisma.importBatch.update({
    where: { id: importBatch.id },
    data: {
      summaryJson: JSON.stringify({ imported, skippedDuplicates, rejected, warningCount }),
    },
  });

  return {
    importBatchId: importBatch.id,
    imported,
    skippedDuplicates,
    rejected,
    errorCount: batch.issues.filter((i) => i.severity === "ERROR").length + rejected,
    warningCount,
  };
}

type ComponentRecord = Awaited<ReturnType<typeof prisma.component.create>>;
type ProductRecord = Awaited<ReturnType<typeof prisma.product.upsert>>;
type ColorRecord = Awaited<ReturnType<typeof prisma.color.upsert>>;

async function ensureProduct(code: string, name: string, cache: Map<string, ProductRecord>): Promise<ProductRecord> {
  const cached = cache.get(code);
  if (cached) return cached;
  const product = await prisma.product.upsert({
    where: { code },
    update: { name },
    create: { code, name, kind: "ONE_K" },
  });
  cache.set(code, product);
  return product;
}

async function ensureColor(
  product: ProductRecord,
  code: string,
  name: string | undefined,
  standard: string | undefined,
  cache: Map<string, ColorRecord>
): Promise<ColorRecord> {
  const key = `${product.id}::${code}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const color = await prisma.color.upsert({
    where: { productId_code: { productId: product.id, code } },
    update: { name, standard },
    create: { productId: product.id, code, name, standard },
  });
  cache.set(key, color);
  return color;
}

/**
 * Resuelve producto/color/componentes de una fórmula (con cache por lote) y
 * arma los datos listos para crear — pero todavía no escribe la fórmula ni
 * sus líneas: eso se hace en bloque para todo el lote en commitFormulaImport,
 * para no pagar un round-trip a la base por cada fórmula/componente.
 */
async function resolveFormula(
  f: ParsedFormulaRow,
  importBatchId: string,
  componentCache: Map<string, ComponentRecord>,
  productCache: Map<string, ProductRecord>,
  colorCache: Map<string, ColorRecord>
): Promise<{
  formulaData: Prisma.FormulaCreateManyInput;
  componentRows: Omit<Prisma.FormulaComponentCreateManyInput, "formulaId">[];
}> {
  const product = await ensureProduct(f.productCode, f.productName, productCache);

  // Un mismo color+volumen comercial puede tener más de una fórmula válida
  // (revisiones en el tiempo, distinta planta/receta) — confirmado por el
  // usuario: nunca se omite, todas quedan cargadas y seleccionables al calcular.
  const color = await ensureColor(product, f.colorCode, f.colorName, f.colorStandard, colorCache);

  const baseComponent = await ensureComponent(f.baseCode, "BASE", componentCache);

  // Si el maestro de costos ya vinculó esta base a una Parte B (columna
  // A/B/M = "A" con "Codigo Parte B"), el producto es 2K — se infiere solo,
  // sin pedirle al usuario que lo clasifique a mano (nunca se baja a 1K sola).
  if (baseComponent.linkedPartBComponentId && product.kind !== "TWO_K" && !product.kindLocked) {
    await prisma.product.update({ where: { id: product.id }, data: { kind: "TWO_K" } });
    product.kind = "TWO_K"; // refleja la promoción en el objeto cacheado: evita repetir este update para el resto de las fórmulas del mismo producto en este lote
  }

  const componentRows: Omit<Prisma.FormulaComponentCreateManyInput, "formulaId">[] = [
    { componentId: baseComponent.id, role: "BASE", quantity: new Decimal(f.baseQuantity), unit: f.baseUnit, sortOrder: 0 },
  ];
  let sortOrder = 1;
  for (const tint of f.concentrates) {
    const tintComponent = await ensureComponent(tint.code, "CONCENTRATE", componentCache);
    componentRows.push({
      componentId: tintComponent.id,
      role: "CONCENTRATE",
      quantity: new Decimal(tint.quantity),
      unit: tint.unit,
      sortOrder: sortOrder++,
    });
  }

  return {
    formulaData: {
      colorId: color.id,
      version: f.version,
      batchVolume: new Decimal(f.batchVolume),
      batchVolumeUnit: f.batchVolumeUnit,
      commercialVolume: new Decimal(f.commercialVolume),
      commercialVolumeUnit: f.commercialVolumeUnit,
      baseQuantityBasis: f.baseQuantityBasis,
      sourceImportBatchId: importBatchId,
      sourceFileName: f.sourceFileName,
    },
    componentRows,
  };
}

async function ensureComponent(code: string, type: "BASE" | "CONCENTRATE" | "PART_B", cache?: Map<string, ComponentRecord>) {
  const cached = cache?.get(code);
  if (cached) {
    assertComponentType(cached, type);
    return cached;
  }

  let component = await prisma.component.findUnique({ where: { code } });
  if (!component) {
    try {
      component = await prisma.component.create({
        data: { code, description: `${code} (creado automáticamente desde importación de fórmulas)`, type, baseUnit: "L" },
      });
    } catch (e) {
      // Dos commits concurrentes pueden resolver el mismo código nuevo a la
      // vez: el segundo create() choca contra el unique de Component.code.
      // En vez de fallar la fórmula por una carrera benigna, se vuelve a
      // consultar — quien ganó la carrera ya lo creó.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        component = await prisma.component.findUnique({ where: { code } });
      }
      if (!component) throw e;
    }
  }

  assertComponentType(component, type);
  cache?.set(code, component);
  return component;
}

function assertComponentType(component: ComponentRecord, expected: "BASE" | "CONCENTRATE" | "PART_B") {
  if (component.type !== expected) {
    throw new Error(
      `El componente "${component.code}" ya existe como ${component.type}, pero esta fórmula lo referencia como ${expected}. Revise el dato de origen (posible error de tipeo de código).`
    );
  }
}

// ---------------------------------------------------------------------------
// Costos maestros
// ---------------------------------------------------------------------------

export interface CostFilePreview {
  fileName: string;
  classification: FileClassification;
  suggestedHeaders?: { headerRow: number; headers: string[] };
  errors: RowIssue[];
  warnings: RowIssue[];
}

export interface CostImportPreview {
  batchId: string;
  files: CostFilePreview[];
  rows: {
    code: string;
    description: string;
    type: string;
    classification: CostRowClassification;
    reason?: string;
    amount?: string;
    currency?: string;
  }[];
  totals: { new: number; updated: number; unchanged: number; rejected: number; noCost: number };
}

export async function previewCostImport(
  files: { name: string; buffer: Buffer }[],
  templates: Record<string, CostMasterColumnTemplate>,
  sapCostSources: Record<string, SapCostSource> = {}
): Promise<CostImportPreview> {
  const batchId = randomUUID();
  const filePreviews: CostFilePreview[] = [];
  const allIssues: RowIssue[] = [];

  // Igual que en previewFormulaImport: parsear todo primero, sin tocar la
  // base, para clasificar todas las filas del lote con una sola consulta en
  // vez de una por fila (antes `classifyCostRow` hacía un findUnique por
  // fila — con un maestro de costos de miles de filas eso era tan lento
  // contra Supabase desde Render como el N+1 que ya se corrigió del lado de
  // fórmulas).
  const parsedByFile: {
    name: string;
    classification: FileClassification;
    rows: ParsedComponentCostRow[];
    issues: RowIssue[];
    suggestedHeaders?: { headerRow: number; headers: string[] };
  }[] = [];

  for (const file of files) {
    try {
      const wb = parseWorkbook(file.name, file.buffer);
      const sheet = wb.sheets[0];
      const sapDetected = detectSapCostMaster(sheet);

      let outcome: { rows: ParsedComponentCostRow[]; issues: RowIssue[] };
      let classification: FileClassification = "OK";
      let suggestedHeaders: { headerRow: number; headers: string[] } | undefined;

      if (sapDetected) {
        outcome = parseSapCostMasterSheet(file.name, sheet, sapCostSources[file.name] ?? "CKM3_USD_LTR");
      } else if (templates[file.name]) {
        outcome = parseCostMasterSheet(file.name, sheet, templates[file.name]);
      } else {
        classification = "NEEDS_MAPPING";
        suggestedHeaders = suggestCostMasterColumnMapping(sheet) ?? undefined;
        outcome = { rows: [], issues: [{ fileName: file.name, severity: "ERROR", message: "Requiere mapeo de columnas." }] };
      }

      parsedByFile.push({ name: file.name, classification, rows: outcome.rows, issues: outcome.issues, suggestedHeaders });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Error desconocido al leer el archivo.";
      parsedByFile.push({ name: file.name, classification: "FAILED", rows: [], issues: [{ fileName: file.name, severity: "ERROR", message }] });
    }
  }

  const allCodes = [...new Set(parsedByFile.flatMap((f) => f.rows.map((r) => r.code)))];
  const existingComponents = allCodes.length
    ? await prisma.component.findMany({ where: { code: { in: allCodes } }, include: { costs: { where: { isCurrent: true } } } })
    : [];
  const existingByCode = new Map(existingComponents.map((c) => [c.code, c]));

  const allRows: PendingCostBatch["rows"] = [];
  for (const file of parsedByFile) {
    allIssues.push(...file.issues);
    for (const row of file.rows) {
      allRows.push(classifyCostRow(row, existingByCode.get(row.code)));
    }

    // Un formato reconocido que no produjo ninguna fila utilizable junto con
    // un error real no es "OK" (mismo chequeo que en previewFormulaImport).
    const classification: FileClassification =
      file.classification === "OK" && file.rows.length === 0 && file.issues.some((i) => i.severity === "ERROR")
        ? "FAILED"
        : file.classification;

    filePreviews.push({
      fileName: file.name,
      classification,
      suggestedHeaders: file.suggestedHeaders,
      errors: file.issues.filter((i) => i.severity === "ERROR"),
      warnings: file.issues.filter((i) => i.severity === "WARNING"),
    });
  }

  await pendingBatches.set(batchId, { type: "COST_MASTER", createdAt: Date.now(), rows: allRows, issues: allIssues });

  const totals = {
    new: allRows.filter((r) => r.classification === "NEW").length,
    updated: allRows.filter((r) => r.classification === "UPDATED").length,
    unchanged: allRows.filter((r) => r.classification === "UNCHANGED").length,
    rejected: allRows.filter((r) => r.classification === "REJECTED").length,
    noCost: allRows.filter((r) => r.classification === "NO_COST").length,
  };

  return {
    batchId,
    files: filePreviews,
    rows: allRows.map((r) => ({
      code: r.code,
      description: r.description,
      type: r.type,
      classification: r.classification,
      reason: r.reason,
      amount: r.amount,
      currency: r.currency,
    })),
    totals,
  };
}

type ExistingCostComponent = Awaited<ReturnType<typeof prisma.component.findMany<{ include: { costs: { where: { isCurrent: true } } } }>>>[number];

function classifyCostRow(
  row: ParsedComponentCostRow,
  existing: ExistingCostComponent | undefined
): ParsedComponentCostRow & { classification: CostRowClassification; reason?: string } {
  if (!row.hasCost) {
    return { ...row, classification: "NO_COST", reason: "El origen no declara costo para este componente (ej. Estado = SIN COSTO)." };
  }

  if (!existing) return { ...row, classification: "NEW" };

  if (existing.type !== row.type) {
    return { ...row, classification: "UPDATED", reason: `Tipo existente (${existing.type}) difiere del importado (${row.type}); se conserva el tipo existente.` };
  }

  // Un componente puede tener más de un costo vigente simultáneo — uno por
  // tamaño de envase (ver sapCostMasterParser.ts) — así que la comparación
  // debe ser contra el costo existente del MISMO tamaño, no "el primero".
  const rowPackageKey = row.packageSize ? new Decimal(row.packageSize).toString() : null;
  const current = existing.costs.find((c) => (c.packageSize?.toString() ?? null) === rowPackageKey);
  if (!current) return { ...row, classification: "NEW" };

  const sameAmount = current.amount.toString() === new Decimal(row.amount!).toString();
  const sameCurrency = current.currency === row.currency;
  const sameBasis = current.costBasis === row.costBasis;
  const samePackage =
    (current.packageSize?.toString() ?? null) === (row.packageSize ? new Decimal(row.packageSize).toString() : null) &&
    (current.packageUnit ?? null) === (row.packageUnit ?? null);

  if (sameAmount && sameCurrency && sameBasis && samePackage) {
    return { ...row, classification: "UNCHANGED" };
  }
  return { ...row, classification: "UPDATED" };
}

export async function commitCostImport(
  batchId: string,
  versionLabel: string
): Promise<CommitSummary & { new: number; updated: number; unchanged: number; noCost: number }> {
  const batch = await pendingBatches.claim(batchId);
  if (!batch || batch.type !== "COST_MASTER") {
    throw new Error("Lote de importación no encontrado o expirado. Vuelva a analizar los archivos.");
  }

  const importBatch = await prisma.importBatch.create({
    data: { type: "COST_MASTER", status: "COMMITTED", fileNames: "[]", committedAt: new Date() },
  });

  const costVersion = await prisma.costVersion.create({
    data: { label: versionLabel, importBatchId: importBatch.id },
  });

  let created = 0;
  let updated = 0;
  let unchanged = 0;
  let rejected = 0;
  let noCost = 0;
  // code (del sistema de origen, ej. SAP) -> id del Component ya upserteado en este lote
  const codeToComponentId = new Map<string, string>();
  // Component.id (Base) -> código de origen de su Parte B, a resolver una vez cargados todos
  const pendingPartBLinks = new Map<string, string>();
  const importErrors: { fileName: string; rowRef?: string; severity: "ERROR" | "WARNING"; message: string; rawDataJson?: string }[] = [];

  // Las filas SIN CAMBIOS no escriben nada, solo necesitan el id del
  // componente existente para los vínculos de Parte B — una sola consulta
  // para todas en vez de un findUnique por fila.
  const unchangedCodes = batch.rows.filter((r) => r.classification === "UNCHANGED").map((r) => r.code);
  const unchangedComponents = unchangedCodes.length
    ? await prisma.component.findMany({ where: { code: { in: unchangedCodes } } })
    : [];
  const unchangedByCode = new Map(unchangedComponents.map((c) => [c.code, c]));

  for (const row of batch.rows) {
    if (row.classification === "REJECTED") {
      rejected++;
      continue;
    }
    try {
      if (row.classification === "UNCHANGED") {
        unchanged++;
        const existing = unchangedByCode.get(row.code);
        if (existing) codeToComponentId.set(row.code, existing.id);
        if (row.linkedPartBCode && existing) pendingPartBLinks.set(existing.id, row.linkedPartBCode);
        continue;
      }

      const component = await prisma.component.upsert({
        where: { code: row.code },
        update: { description: row.description, density: row.density ? new Decimal(row.density) : undefined },
        create: { code: row.code, description: row.description, type: row.type, baseUnit: row.baseUnit, density: row.density ? new Decimal(row.density) : undefined },
      });
      codeToComponentId.set(row.code, component.id);
      if (row.linkedPartBCode) pendingPartBLinks.set(component.id, row.linkedPartBCode);

      if (row.classification === "NO_COST") {
        noCost++;
        continue; // se registra el componente en el maestro, pero no se crea/toca ningún costo
      }

      // Solo se invalida el costo vigente del MISMO tamaño de envase — un
      // componente puede tener varios costos vigentes a la vez, uno por
      // presentación (ver sapCostMasterParser.ts), y no deben pisarse entre sí.
      await prisma.componentCost.updateMany({
        where: {
          componentId: component.id,
          isCurrent: true,
          packageSize: row.packageSize ? new Decimal(row.packageSize) : null,
        },
        data: { isCurrent: false },
      });
      await prisma.componentCost.create({
        data: {
          componentId: component.id,
          costVersionId: costVersion.id,
          amount: new Decimal(row.amount!),
          currency: row.currency!,
          costBasis: row.costBasis!,
          packageSize: row.packageSize ? new Decimal(row.packageSize) : undefined,
          packageUnit: row.packageUnit,
          effectiveDate: row.effectiveDate ? new Date(row.effectiveDate) : undefined,
          isCurrent: true,
          sapCode: row.sapCode,
        },
      });

      if (row.classification === "NEW") created++;
      else updated++;
    } catch (e) {
      // Una fila con un dato malformado (ej. un monto no convertible a
      // Decimal) no debe abortar el resto del lote — se rechaza y se sigue,
      // igual que en commitFormulaImport con cada fórmula.
      rejected++;
      importErrors.push({
        fileName: "(maestro de costos)",
        rowRef: row.code,
        severity: "ERROR",
        message: e instanceof Error ? e.message : "Error desconocido al importar el costo.",
        rawDataJson: JSON.stringify(row),
      });
    }
  }

  // Resolver vínculos Base -> Parte B (ej. columna "Codigo Parte B" del maestro SAP).
  // Si el código de Parte B referenciado no existe como componente (porque no vino
  // en este lote ni en uno anterior), se deja constancia como advertencia en vez
  // de fallar la importación completa. Se resuelve en lote (no un findUnique /
  // findMany / updateMany por vínculo) para no repetir el mismo patrón N+1 que
  // ya se corrigió del lado de fórmulas.
  const missingCodes = [...pendingPartBLinks.values()].filter((code) => !codeToComponentId.has(code));
  if (missingCodes.length > 0) {
    const found = await prisma.component.findMany({ where: { code: { in: [...new Set(missingCodes)] } } });
    for (const c of found) codeToComponentId.set(c.code, c.id);
  }

  const unresolvedPartBLinks: string[] = [];
  const resolvedBaseToPartB = new Map<string, string>();
  for (const [baseComponentId, partBCode] of pendingPartBLinks) {
    const partBComponentId = codeToComponentId.get(partBCode);
    if (partBComponentId) resolvedBaseToPartB.set(baseComponentId, partBComponentId);
    else unresolvedPartBLinks.push(partBCode);
  }

  if (resolvedBaseToPartB.size > 0) {
    for (const [baseComponentId, partBComponentId] of resolvedBaseToPartB) {
      await prisma.component.update({ where: { id: baseComponentId }, data: { linkedPartBComponentId: partBComponentId } });
    }

    // El vínculo recién resuelto puede revelar que un producto es 2K aunque
    // sus fórmulas ya se hubieran importado antes que este maestro de costos
    // (columna A/B/M = "A" con "Codigo Parte B" -> el producto usa esta base).
    // Se resuelve para todas las bases vinculadas de una, no una consulta
    // de fórmulas + un updateMany de producto por cada base.
    const formulasUsingAnyBase = await prisma.formula.findMany({
      where: { components: { some: { componentId: { in: [...resolvedBaseToPartB.keys()] }, role: "BASE" } } },
      include: { color: { include: { product: true } } },
    });
    const productIds = [...new Set(formulasUsingAnyBase.map((f) => f.color.product.id))];
    if (productIds.length > 0) {
      await prisma.product.updateMany({
        where: { id: { in: productIds }, kind: { not: "TWO_K" }, kindLocked: false },
        data: { kind: "TWO_K" },
      });
    }
  }

  if (unresolvedPartBLinks.length > 0) {
    importErrors.push({
      fileName: "(vínculos Parte B)",
      severity: "WARNING",
      message: `No se encontraron como componentes los siguientes códigos de Parte B referenciados: ${[...new Set(unresolvedPartBLinks)].join(", ")}.`,
    });
  }

  if (importErrors.length > 0) {
    await prisma.importError.createMany({
      data: importErrors.map((e) => ({ importBatchId: importBatch.id, ...e })),
    });
  }

  await prisma.importBatch.update({
    where: { id: importBatch.id },
    data: { summaryJson: JSON.stringify({ created, updated, unchanged, rejected, noCost }) },
  });

  return {
    importBatchId: importBatch.id,
    imported: created + updated,
    skippedDuplicates: unchanged,
    rejected,
    errorCount: rejected,
    warningCount: batch.issues.filter((i) => i.severity === "WARNING").length + (unresolvedPartBLinks.length > 0 ? 1 : 0),
    new: created,
    updated,
    unchanged,
    noCost,
  };
}
