import path from "node:path";
import ExcelJS from "exceljs";

/**
 * Planilla "Lista de Costos" con formato de presentación (pedido del usuario,
 * 2026-12-04): sin líneas de cuadrícula, logo de International arriba,
 * 3 filas libres entre el logo y la tabla, una columna libre a la izquierda,
 * encabezados con fondo gris y línea inferior, filas más altas y anchos de
 * columna ajustados al contenido.
 */

export type CostListCell = string | number | Date | null;
export interface CostListColumn {
  header: string;
  /** Formato numérico de Excel (ej. "0.00", "0.00%"). Sin formato = texto. */
  numFmt?: string;
}

// El logo vive en server/assets; el proceso siempre corre con cwd = server/
// (local: `npx tsx src/index.ts` desde server/; Docker: WORKDIR /app/server).
const LOGO_PATH = path.resolve(process.cwd(), "assets/international-logo.png");
const LOGO_RATIO = 1474 / 580; // ancho/alto del PNG original
const LOGO_HEIGHT_PX = 64;

const LOGO_ROWS = 4; // filas que ocupa el logo
const GAP_ROWS = 3; // filas libres entre el logo y la tabla
const HEADER_ROW = LOGO_ROWS + GAP_ROWS + 1;
const FIRST_COL = 2; // columna A queda libre como margen izquierdo

const HEADER_FILL = "FFE7E6E6"; // gris claro
const HEADER_LINE = "FF7F7F7F"; // gris medio para la línea bajo los títulos

export async function buildCostListWorkbook(
  columns: CostListColumn[],
  rows: CostListCell[][],
  generatedAt: Date
): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Lista de Costos", {
    views: [{ showGridLines: false }],
    // Al imprimir: horizontal y todas las columnas en el ancho de una hoja.
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  ws.getColumn(1).width = 3;

  const logoId = wb.addImage({ filename: LOGO_PATH, extension: "png" });
  ws.addImage(logoId, {
    tl: { col: FIRST_COL - 1, row: 0.4 },
    ext: { width: Math.round(LOGO_HEIGHT_PX * LOGO_RATIO), height: LOGO_HEIGHT_PX },
    editAs: "oneCell",
  });

  const header = ws.getRow(HEADER_ROW);
  header.height = 30;
  columns.forEach((col, i) => {
    const cell = header.getCell(FIRST_COL + i);
    cell.value = col.header;
    cell.font = { bold: true };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: HEADER_FILL } };
    cell.border = { bottom: { style: "medium", color: { argb: HEADER_LINE } } };
    // Títulos de columnas numéricas alineados a la derecha, igual que sus valores.
    const numeric = !!col.numFmt && !col.numFmt.includes("yy");
    cell.alignment = { vertical: "middle", horizontal: numeric ? "right" : "left", indent: 1 };
  });

  rows.forEach((values, r) => {
    const row = ws.getRow(HEADER_ROW + 1 + r);
    row.height = 22;
    values.forEach((value, i) => {
      const cell = row.getCell(FIRST_COL + i);
      cell.value = value;
      if (columns[i].numFmt) cell.numFmt = columns[i].numFmt;
      cell.alignment = { vertical: "middle", horizontal: typeof value === "number" ? "right" : "left", indent: 1 };
    });
  });

  // Ancho ajustado al texto más largo de cada columna (encabezado incluido).
  columns.forEach((col, i) => {
    const longest = Math.max(
      col.header.length,
      ...rows.map((r) => displayLength(r[i], col.numFmt))
    );
    ws.getColumn(FIRST_COL + i).width = longest + 4; // + margen por el indent y la negrita
  });

  const info = wb.addWorksheet("Info");
  info.addRows([
    ["Calculadora de Costos de Colores"],
    ["International Paint | Costing & Pricing Tool"],
    ["Generado el", generatedAt.toLocaleString("es-AR")],
  ]);
  info.getColumn(1).width = 45;
  info.getColumn(2).width = 24;

  return Buffer.from(await wb.xlsx.writeBuffer());
}

function displayLength(value: CostListCell, numFmt?: string): number {
  if (value === null || value === undefined) return 0;
  if (value instanceof Date) return 16; // dd/mm/yyyy hh:mm
  if (typeof value === "number") {
    const decimals = numFmt?.split(".")[1]?.replace(/[^0]/g, "").length ?? 0;
    const shown = numFmt?.endsWith("%") ? value * 100 : value;
    return shown.toFixed(decimals).length + (numFmt?.endsWith("%") ? 1 : 0);
  }
  return value.length;
}
