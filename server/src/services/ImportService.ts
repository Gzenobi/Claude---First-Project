import { randomUUID } from "crypto";
import Decimal from "decimal.js";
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
  async get(batchId: string): Promise<PendingBatch | undefined> {
    const row = await prisma.pendingImportBatch.findUnique({ where: { id: batchId } });
    return row ? (JSON.parse(row.dataJson) as PendingBatch) : undefined;
  },
  async set(batchId: string, batch: PendingBatch): Promise<void> {
    // Oportunidad barata para no acumular para siempre previews que nunca
    // se confirmaron (ej. el usuario analizó y nunca volvió).
    await prisma.pendingImportBatch.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - PENDING_BATCH_MAX_AGE_MS) } } });
    await prisma.pendingImportBatch.create({
      data: { id: batchId, type: batch.type, dataJson: JSON.stringify(batch) },
    });
  },
  async delete(batchId: string): Promise<void> {
    await prisma.pendingImportBatch.deleteMany({ where: { id: batchId } });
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
        issues = [{ fileName: file.name, severity: "WARNING", message: "Formato no reconocido automáticamente: requiere mapeo de columnas." }];
      }

      // Advertencias propias de cada fórmula (ej. supuestos de cantidad de base)
      for (const f of formulas) {
        for (const w of f.warnings) {
          issues.push({ fileName: file.name, rowRef: f.colorCode, severity: "WARNING", message: w });
        }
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
  const batch = await pendingBatches.get(batchId);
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
  let skippedDuplicates = 0;
  let rejected = 0;
  // Cache de componentes (bases/concentrados) resuelto una sola vez por lote:
  // los mismos códigos de materia prima se repiten entre fórmulas, y sin esto
  // cada repetición dispara una consulta/escritura más contra la base — con
  // cientos de fórmulas y la latencia real de Supabase desde Render, esa
  // repetición es lo que hacía sentir "colgada" la importación.
  const componentCache = new Map<string, ComponentRecord>();
  const importErrors: {
    fileName: string;
    rowRef?: string;
    severity: "ERROR" | "WARNING";
    message: string;
    rawDataJson?: string;
  }[] = [];

  for (const file of batch.files) {
    for (const f of file.formulas) {
      try {
        await importOneFormula(f, importBatch.id, componentCache);
        imported++;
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

  await pendingBatches.delete(batchId);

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

async function importOneFormula(
  f: ParsedFormulaRow,
  importBatchId: string,
  componentCache: Map<string, ComponentRecord>
): Promise<void> {
  const product = await prisma.product.upsert({
    where: { code: f.productCode },
    update: { name: f.productName },
    create: { code: f.productCode, name: f.productName, kind: "ONE_K" },
  });

  const color = await prisma.color.upsert({
    where: { productId_code: { productId: product.id, code: f.colorCode } },
    update: { name: f.colorName, standard: f.colorStandard },
    create: { productId: product.id, code: f.colorCode, name: f.colorName, standard: f.colorStandard },
  });

  // Un mismo color+volumen comercial puede tener más de una fórmula válida
  // (revisiones en el tiempo, distinta planta/receta) — confirmado por el
  // usuario: nunca se omite, todas quedan cargadas y seleccionables al calcular.
  const baseComponent = await ensureComponent(f.baseCode, "BASE", componentCache);

  // Si el maestro de costos ya vinculó esta base a una Parte B (columna
  // A/B/M = "A" con "Codigo Parte B"), el producto es 2K — se infiere solo,
  // sin pedirle al usuario que lo clasifique a mano (nunca se baja a 1K sola).
  if (baseComponent.linkedPartBComponentId && product.kind !== "TWO_K" && !product.kindLocked) {
    await prisma.product.update({ where: { id: product.id }, data: { kind: "TWO_K" } });
  }

  const formula = await prisma.formula.create({
    data: {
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
  });

  await prisma.formulaComponent.create({
    data: {
      formulaId: formula.id,
      componentId: baseComponent.id,
      role: "BASE",
      quantity: new Decimal(f.baseQuantity),
      unit: f.baseUnit,
      sortOrder: 0,
    },
  });

  let sortOrder = 1;
  for (const tint of f.concentrates) {
    const tintComponent = await ensureComponent(tint.code, "CONCENTRATE", componentCache);
    await prisma.formulaComponent.create({
      data: {
        formulaId: formula.id,
        componentId: tintComponent.id,
        role: "CONCENTRATE",
        quantity: new Decimal(tint.quantity),
        unit: tint.unit,
        sortOrder: sortOrder++,
      },
    });
  }
}

async function ensureComponent(code: string, type: "BASE" | "CONCENTRATE" | "PART_B", cache?: Map<string, ComponentRecord>) {
  const cached = cache?.get(code);
  if (cached) return cached;

  const existing = await prisma.component.findUnique({ where: { code } });
  const component =
    existing ??
    (await prisma.component.create({
      data: { code, description: `${code} (creado automáticamente desde importación de fórmulas)`, type, baseUnit: "L" },
    }));

  cache?.set(code, component);
  return component;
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
  const allRows: PendingCostBatch["rows"] = [];
  const allIssues: RowIssue[] = [];

  for (const file of files) {
    try {
      const wb = parseWorkbook(file.name, file.buffer);
      const sheet = wb.sheets[0];
      const sapDetected = detectSapCostMaster(sheet);

      let outcome: { rows: ParsedComponentCostRow[]; issues: RowIssue[] };
      if (sapDetected) {
        outcome = parseSapCostMasterSheet(file.name, sheet, sapCostSources[file.name] ?? "CKM3_USD_LTR");
      } else if (templates[file.name]) {
        outcome = parseCostMasterSheet(file.name, sheet, templates[file.name]);
      } else {
        const suggestedHeaders = suggestCostMasterColumnMapping(sheet) ?? undefined;
        filePreviews.push({
          fileName: file.name,
          classification: "NEEDS_MAPPING",
          suggestedHeaders,
          errors: [],
          warnings: [{ fileName: file.name, severity: "WARNING", message: "Requiere mapeo de columnas." }],
        });
        continue;
      }

      allIssues.push(...outcome.issues);

      for (const row of outcome.rows) {
        const classified = await classifyCostRow(row);
        allRows.push(classified);
      }

      filePreviews.push({
        fileName: file.name,
        classification: "OK",
        errors: outcome.issues.filter((i) => i.severity === "ERROR"),
        warnings: outcome.issues.filter((i) => i.severity === "WARNING"),
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Error desconocido al leer el archivo.";
      filePreviews.push({ fileName: file.name, classification: "FAILED", errors: [{ fileName: file.name, severity: "ERROR", message }], warnings: [] });
    }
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

async function classifyCostRow(
  row: ParsedComponentCostRow
): Promise<ParsedComponentCostRow & { classification: CostRowClassification; reason?: string }> {
  if (!row.hasCost) {
    return { ...row, classification: "NO_COST", reason: "El origen no declara costo para este componente (ej. Estado = SIN COSTO)." };
  }

  const existing = await prisma.component.findUnique({
    where: { code: row.code },
    include: { costs: { where: { isCurrent: true } } },
  });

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
  const batch = await pendingBatches.get(batchId);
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

  for (const row of batch.rows) {
    if (row.classification === "REJECTED") {
      rejected++;
      continue;
    }
    if (row.classification === "UNCHANGED") {
      unchanged++;
      const existing = await prisma.component.findUnique({ where: { code: row.code } });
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
  }

  // Resolver vínculos Base -> Parte B (ej. columna "Codigo Parte B" del maestro SAP).
  // Si el código de Parte B referenciado no existe como componente (porque no vino
  // en este lote ni en uno anterior), se deja constancia como advertencia en vez
  // de fallar la importación completa.
  const unresolvedPartBLinks: string[] = [];
  for (const [baseComponentId, partBCode] of pendingPartBLinks) {
    let partBComponentId = codeToComponentId.get(partBCode);
    if (!partBComponentId) {
      const found = await prisma.component.findUnique({ where: { code: partBCode } });
      partBComponentId = found?.id;
    }
    if (partBComponentId) {
      await prisma.component.update({ where: { id: baseComponentId }, data: { linkedPartBComponentId: partBComponentId } });

      // El vínculo recién resuelto puede revelar que un producto es 2K aunque
      // sus fórmulas ya se hubieran importado antes que este maestro de costos
      // (columna A/B/M = "A" con "Codigo Parte B" -> el producto usa esta base).
      const formulasUsingBase = await prisma.formula.findMany({
        where: { components: { some: { componentId: baseComponentId, role: "BASE" } } },
        include: { color: { include: { product: true } } },
      });
      const productIds = new Set(formulasUsingBase.map((f) => f.color.product.id));
      for (const productId of productIds) {
        await prisma.product.updateMany({
          where: { id: productId, kind: { not: "TWO_K" }, kindLocked: false },
          data: { kind: "TWO_K" },
        });
      }
    } else {
      unresolvedPartBLinks.push(partBCode);
    }
  }
  if (unresolvedPartBLinks.length > 0) {
    await prisma.importError.create({
      data: {
        importBatchId: importBatch.id,
        fileName: "(vínculos Parte B)",
        severity: "WARNING",
        message: `No se encontraron como componentes los siguientes códigos de Parte B referenciados: ${unresolvedPartBLinks.join(", ")}.`,
      },
    });
  }

  await prisma.importBatch.update({
    where: { id: importBatch.id },
    data: { summaryJson: JSON.stringify({ created, updated, unchanged, rejected, noCost }) },
  });

  await pendingBatches.delete(batchId);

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
