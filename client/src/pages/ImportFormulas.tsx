import { useRef, useState } from "react";
import { IconCloudUpload } from "../components/icons";
import { api } from "../api";

interface MappingState {
  productCode: string;
  productName: string;
  colorCode: string;
  colorName: string;
  baseCode: string;
  baseQuantity: string;
  baseUnit: string;
  tintCode: string;
  tintQuantity: string;
  tintUnit: string;
}

const emptyMapping: MappingState = {
  productCode: "",
  productName: "",
  colorCode: "",
  colorName: "",
  baseCode: "",
  baseQuantity: "",
  baseUnit: "",
  tintCode: "",
  tintQuantity: "",
  tintUnit: "",
};

// Tamaño de lote para importaciones masivas: cada archivo se envía al backend
// en tandas de este tamaño, para poder mostrar una barra de progreso real y
// no depender de una única request gigante (importante con cientos/miles de
// archivos, como el caso de ~1000 fórmulas mencionado por el usuario).
const CHUNK_SIZE = 20;

type FilePreviewRow = Awaited<ReturnType<typeof api.imports.previewFormulas>>["files"][number];

interface AggregatedPreview {
  batchIds: string[];
  files: FilePreviewRow[];
  totals: { files: number; formulas: number; errors: number; warnings: number };
}

interface AggregatedResult {
  imported: number;
  skippedDuplicates: number;
  rejected: number;
  errorCount: number;
  warningCount: number;
}

function toMapping(m: MappingState) {
  return {
    headerRow: 0,
    columns: {
      productCode: m.productCode,
      productName: m.productName || undefined,
      colorCode: m.colorCode,
      colorName: m.colorName || undefined,
      baseCode: m.baseCode,
      baseQuantity: m.baseQuantity,
      baseUnit: m.baseUnit,
      tintCode: m.tintCode,
      tintQuantity: m.tintQuantity,
      tintUnit: m.tintUnit || undefined,
    },
  };
}

function downloadCsv(fileName: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function ImportFormulas() {
  const [files, setFiles] = useState<File[]>([]);
  const [duplicateFilesSkipped, setDuplicateFilesSkipped] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<AggregatedPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ phase: "analyze" | "commit"; processed: number; total: number } | null>(null);
  const [mappingOpen, setMappingOpen] = useState(false);
  const [globalMapping, setGlobalMapping] = useState<MappingState | null>(null);
  const [result, setResult] = useState<AggregatedResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Con lotes de miles de archivos, encontrar a mano los pocos que bloquean
  // la confirmación en una tabla gigante es impracticable — este filtro deja
  // ver solo esos, y "Quitar" los saca de la selección sin tener que volver
  // a analizar todo el lote.
  const [showOnlyBlocking, setShowOnlyBlocking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Acumula los resultados de los lotes ya confirmados entre reintentos de
  // commit() (ver más abajo): si falla a mitad de camino, lo ya importado no
  // debe perderse del resumen final cuando el usuario reintenta y termina
  // de confirmar los lotes que faltaban.
  const cumulativeResultRef = useRef<AggregatedResult>({ imported: 0, skippedDuplicates: 0, rejected: 0, errorCount: 0, warningCount: 0 });
  // Mismo patrón para analyze(): con lotes de cientos/miles de archivos
  // (CHUNK_SIZE reparte en muchos requests chicos), cualquier corte a mitad
  // de camino — un blip de red o el servicio reiniciándose — no debe tirar
  // a la basura los archivos ya analizados. analyzedSoFarRef acumula el
  // preview agregado entre reintentos; pendingFilesRef guarda los archivos
  // que todavía faltan analizar (null = arrancar de cero).
  const analyzedSoFarRef = useRef<AggregatedPreview>({ batchIds: [], files: [], totals: { files: 0, formulas: 0, errors: 0, warnings: 0 } });
  const pendingFilesRef = useRef<File[] | null>(null);

  function resetAnalyzeProgress() {
    analyzedSoFarRef.current = { batchIds: [], files: [], totals: { files: 0, formulas: 0, errors: 0, warnings: 0 } };
    pendingFilesRef.current = null;
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list).filter((f) => /\.(xlsx|xls)$/i.test(f.name));
    setFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}::${f.size}`));
      const toAdd: File[] = [];
      let dup = 0;
      for (const f of incoming) {
        const key = `${f.name}::${f.size}`;
        if (existingKeys.has(key)) {
          dup++;
          continue;
        }
        existingKeys.add(key);
        toAdd.push(f);
      }
      if (dup > 0) setDuplicateFilesSkipped((d) => d + dup);
      return [...prev, ...toAdd];
    });
    setPreview(null);
    setResult(null);
    setShowOnlyBlocking(false);
    resetAnalyzeProgress();
  }

  async function analyze() {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    // Si un intento anterior falló a mitad de camino, seguimos solo con los
    // archivos que faltaban en vez de volver a mandar los ya analizados —
    // mismo motivo que en commit(): esos ya generaron su PendingImportBatch
    // del lado del servidor, no hace falta (ni conviene) repetirlos.
    const remaining = pendingFilesRef.current ? [...pendingFilesRef.current] : [...files];
    const total = files.length;
    setProgress({ phase: "analyze", processed: total - remaining.length, total });
    try {
      while (remaining.length > 0) {
        const c = remaining.slice(0, CHUNK_SIZE);
        const p = await api.imports.previewFormulas(c, {}, globalMapping ? toMapping(globalMapping) : undefined);
        analyzedSoFarRef.current.batchIds.push(p.batchId);
        analyzedSoFarRef.current.files.push(...p.files);
        analyzedSoFarRef.current.totals.files += p.totals.files;
        analyzedSoFarRef.current.totals.formulas += p.totals.formulas;
        analyzedSoFarRef.current.totals.errors += p.totals.errors;
        analyzedSoFarRef.current.totals.warnings += p.totals.warnings;
        remaining.splice(0, c.length);
        pendingFilesRef.current = [...remaining];
        setProgress({ phase: "analyze", processed: total - remaining.length, total });
      }
      setPreview({ ...analyzedSoFarRef.current });
      resetAnalyzeProgress();
      cumulativeResultRef.current = { imported: 0, skippedDuplicates: 0, rejected: 0, errorCount: 0, warningCount: 0 };
    } catch (e) {
      // Igual que en commit(): lo ya analizado no se pierde — un reintento
      // retoma solo los archivos pendientes en vez de repetir el lote entero.
      setError(
        e instanceof Error
          ? `${e.message} Los archivos ya analizados no se perdieron — puede reintentar para continuar con el resto.`
          : "No se pudo analizar todos los archivos. Los ya analizados no se perdieron — puede reintentar para continuar con el resto."
      );
    } finally {
      setBusy(false);
    }
  }

  async function commit() {
    if (!preview) return;
    setBusy(true);
    setError(null);
    // Copia local: cada lote ya confirmado se saca de aquí a medida que se
    // procesa, y preview.batchIds se actualiza en paralelo — así, si falla
    // uno a mitad de camino, un reintento retoma solo los que faltan en vez
    // de volver a pegarle a lotes ya confirmados (y ya borrados del lado
    // del servidor, que rechazarían el reintento con "lote no encontrado").
    const remaining = [...preview.batchIds];
    const total = remaining.length;
    setProgress({ phase: "commit", processed: 0, total });
    try {
      while (remaining.length > 0) {
        const batchId = remaining[0];
        const r = await api.imports.commitFormulas(batchId);
        cumulativeResultRef.current.imported += r.imported;
        cumulativeResultRef.current.skippedDuplicates += r.skippedDuplicates;
        cumulativeResultRef.current.rejected += r.rejected;
        cumulativeResultRef.current.errorCount += r.errorCount;
        cumulativeResultRef.current.warningCount += r.warningCount;
        remaining.shift();
        setPreview((prev) => (prev ? { ...prev, batchIds: remaining } : prev));
        setProgress({ phase: "commit", processed: total - remaining.length, total });
      }
      setResult({ ...cumulativeResultRef.current });
      setPreview(null);
      setFiles([]);
      setDuplicateFilesSkipped(0);
      cumulativeResultRef.current = { imported: 0, skippedDuplicates: 0, rejected: 0, errorCount: 0, warningCount: 0 };
    } catch (e) {
      // Si falla a mitad de lote, no se pierde lo ya confirmado: el preview
      // queda con solo los lotes que faltan, para poder reintentar y
      // retomar justo donde quedó en vez de repetir todo desde el principio.
      setError(
        e instanceof Error
          ? `${e.message} Los archivos ya confirmados no se perdieron — puede reintentar para continuar con el resto.`
          : "No se pudo completar la importación. Los archivos ya confirmados no se perdieron — puede reintentar para continuar con el resto."
      );
    } finally {
      setBusy(false);
    }
  }

  // El reporte separa errores reales (pocos, uno por archivo con problema) de
  // advertencias esperadas (miles de filas idénticas en lotes grandes, ej. el
  // supuesto de "completar a volumen" que aplica a casi cualquier fórmula real
  // porque el origen no declara la base) — mezclarlas en una sola lista plana
  // hacía parecer "infinidad de errores" cuando el import había salido bien.
  function downloadErrorReport() {
    if (!preview) return;
    const rows: string[][] = [];

    rows.push(["ERRORES — requieren revisión"]);
    rows.push(["Archivo", "Referencia", "Mensaje"]);
    let errorRows = 0;
    for (const f of preview.files) {
      for (const e of f.errors) {
        rows.push([f.fileName, e.rowRef ?? "", e.message]);
        errorRows++;
      }
    }
    if (errorRows === 0) rows.push(["(ninguno)"]);

    const warningsByMessage = new Map<string, string[]>();
    for (const f of preview.files) {
      for (const w of f.warnings) {
        const list = warningsByMessage.get(w.message) ?? [];
        list.push(f.fileName);
        warningsByMessage.set(w.message, list);
      }
    }
    rows.push([]);
    rows.push(["ADVERTENCIAS — esperadas, no requieren acción"]);
    rows.push(["Mensaje", "Cantidad de archivos", "Ejemplos de archivos"]);
    if (warningsByMessage.size === 0) rows.push(["(ninguna)"]);
    for (const [message, fileNames] of warningsByMessage) {
      const examples = fileNames.slice(0, 15).join(", ") + (fileNames.length > 15 ? ", ..." : "");
      rows.push([message, String(fileNames.length), examples]);
    }

    downloadCsv(`reporte-importacion-formulas-${Date.now()}.csv`, rows);
  }

  const needsMapping = preview?.files.filter((f) => f.classification === "NEEDS_MAPPING") ?? [];
  // Confirmar con archivos que no están "OK" (NEEDS_MAPPING/FAILED) importaría
  // silenciosamente de menos: ese archivo específico no aporta ninguna
  // fórmula, pero el total del lote puede seguir siendo > 0 por los demás.
  const blockingFiles = preview?.files.filter((f) => f.classification !== "OK") ?? [];
  const hasBlockingFiles = blockingFiles.length > 0;
  const filteredFiles = showOnlyBlocking ? blockingFiles : (preview?.files ?? []);
  const visibleFiles = filteredFiles.slice(0, 200);

  // Saca un archivo de la selección y del preview ya analizado, sin tener que
  // volver a analizar todo el lote: un archivo NEEDS_MAPPING/FAILED no aporta
  // ninguna fórmula, así que quitarlo del lado del cliente es seguro — el
  // lote ya enviado al servidor lo sigue teniendo, pero no importa nada por
  // él (contribuye 0 fórmulas al commit).
  function removeFileFromPreview(fileName: string) {
    setFiles((prev) => prev.filter((f) => f.name !== fileName));
    setPreview((prev) => {
      if (!prev) return prev;
      const removed = prev.files.find((f) => f.fileName === fileName);
      if (!removed) return prev;
      return {
        ...prev,
        files: prev.files.filter((f) => f.fileName !== fileName),
        totals: {
          files: prev.totals.files - 1,
          formulas: prev.totals.formulas - removed.formulaCount,
          errors: prev.totals.errors - removed.errors.length,
          warnings: prev.totals.warnings - removed.warnings.length,
        },
      };
    });
  }

  return (
    <div className="space-y-4 max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold text-navy">Importar Fórmulas</h1>
        <p className="text-sm text-gray-dark mt-1">
          Arrastre decenas, cientos o miles de archivos .xlsx/.xls a la vez. El formato "Chromascan" se detecta automáticamente; otros
          formatos requieren mapear columnas <strong>una sola vez</strong> — el mismo mapeo se reaplica a todo el lote.
        </p>
      </div>

      <div
        className={`card p-10 text-center border-2 border-dashed transition-colors ${dragOver ? "border-sky bg-sky/5" : "border-(--border-subtle)"}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <IconCloudUpload className="w-9 h-9 mb-2 mx-auto text-navy" />
        <p className="text-sm text-gray-dark">Arrastre archivos aquí (soporta selección masiva de carpetas), o</p>
        <button className="btn-secondary mt-2" onClick={() => inputRef.current?.click()}>
          Seleccionar archivos
        </button>
        <input ref={inputRef} type="file" multiple accept=".xlsx,.xls" className="hidden" onChange={(e) => addFiles(e.target.files)} />
        {files.length > 0 && (
          <p className="text-sm mt-3">
            {files.length} archivo(s) seleccionado(s)
            {duplicateFilesSkipped > 0 && <span className="text-gray-dark"> · {duplicateFilesSkipped} duplicado(s) omitido(s)</span>}
          </p>
        )}
      </div>

      {error && (
        <div className="card p-4 border border-fuchsia/40">
          <p className="text-sm text-fuchsia font-medium">{error}</p>
        </div>
      )}

      {files.length > 0 && (
        <div className="card p-4">
          <ul className="text-sm space-y-1 max-h-40 overflow-y-auto">
            {files.slice(0, 100).map((f, i) => (
              <li key={i} className="flex justify-between">
                <span className="truncate">{f.name}</span>
                <button
                  className="text-fuchsia text-xs shrink-0 ml-2"
                  onClick={() => {
                    setFiles((prev) => prev.filter((_, j) => j !== i));
                    resetAnalyzeProgress();
                  }}
                >
                  Quitar
                </button>
              </li>
            ))}
            {files.length > 100 && <li className="text-gray-dark">... y {files.length - 100} archivo(s) más</li>}
          </ul>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="text-gray-dark">Mapeo de columnas para archivos no reconocidos automáticamente:</span>
            {globalMapping ? (
              <span className="badge badge-ok">Configurado</span>
            ) : (
              <span className="badge" style={{ background: "var(--bg-app)", color: "var(--text-secondary)" }}>
                Sin configurar (se pedirá si hace falta)
              </span>
            )}
            <button className="text-sky text-xs" onClick={() => setMappingOpen(true)}>
              {globalMapping ? "Editar mapeo" : "Configurar mapeo"}
            </button>
          </div>

          <button className="btn-primary mt-3" disabled={busy} onClick={analyze}>
            {busy && progress?.phase === "analyze"
              ? `Analizando... (${progress.processed}/${progress.total})`
              : pendingFilesRef.current
                ? "Continuar análisis (retomar donde quedó)"
                : "Analizar archivos"}
          </button>

          {busy && progress?.phase === "analyze" && (
            <div className="mt-3 h-2 rounded-full bg-(--bg-app) overflow-hidden">
              <div className="h-full bg-sky transition-all" style={{ width: `${(progress.processed / progress.total) * 100}%` }} />
            </div>
          )}
        </div>
      )}

      {needsMapping.length > 0 && (
        <div className="card p-4">
          <h3 className="panel-head">
            {needsMapping.length} archivo(s) no reconocidos automáticamente — configure el mapeo de columnas y vuelva a analizar
          </h3>
          <button className="btn-secondary" onClick={() => setMappingOpen(true)}>
            Configurar mapeo de columnas
          </button>
        </div>
      )}

      {mappingOpen && (
        <MappingWizard
          headers={needsMapping[0]?.suggestedHeaders?.headers ?? []}
          value={globalMapping ?? emptyMapping}
          onCancel={() => setMappingOpen(false)}
          onSave={(m) => {
            setGlobalMapping(m);
            setMappingOpen(false);
            // Un mapeo distinto invalida lo ya analizado con el anterior.
            resetAnalyzeProgress();
          }}
        />
      )}

      {preview && (
        <div className="card p-5">
          <div className="panel-head">Vista previa</div>
          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
            <p className="text-sm text-gray-dark">
              {preview.totals.formulas} fórmula(s) en {preview.totals.files} archivo(s) — {preview.totals.errors} error(es),{" "}
              {preview.totals.warnings} advertencia(s)
            </p>
            <div className="flex items-center gap-2">
              <button
                className={showOnlyBlocking ? "btn-primary text-xs" : "btn-secondary text-xs"}
                disabled={!showOnlyBlocking && blockingFiles.length === 0}
                onClick={() => setShowOnlyBlocking((v) => !v)}
              >
                {showOnlyBlocking ? "Mostrar todos" : `Mostrar solo con error (${blockingFiles.length})`}
              </button>
              <button className="btn-secondary text-xs" onClick={downloadErrorReport}>
                Descargar reporte (errores y advertencias)
              </button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-dark uppercase border-b border-(--border-subtle)">
                <th className="py-1.5 pr-4">Archivo</th>
                <th className="py-1.5 pr-4">Estado</th>
                <th className="py-1.5 pr-4">Colores</th>
                <th className="py-1.5 pr-4">Errores</th>
                <th className="py-1.5 pr-4">Advertencias</th>
                <th className="py-1.5"></th>
              </tr>
            </thead>
            <tbody>
              {visibleFiles.map((f, i) => (
                <tr key={`${f.fileName}-${i}`} className="border-b border-(--border-subtle) last:border-0 align-top">
                  <td className="py-1.5 pr-4 whitespace-nowrap">{f.fileName}</td>
                  <td className="py-1.5 pr-4">
                    {f.classification === "OK" && <span className="badge badge-ok">Listo</span>}
                    {f.classification === "NEEDS_MAPPING" && <span className="badge badge-warning">Requiere mapeo</span>}
                    {f.classification === "FAILED" && <span className="badge badge-error">Falló</span>}
                  </td>
                  <td className="py-1.5 pr-4">{f.colorCodes.join(", ") || "—"}</td>
                  <td className="py-1.5 pr-4 text-fuchsia text-xs">{f.errors.map((e) => e.message).join(" ")}</td>
                  <td className="py-1.5 pr-4 text-xs text-violet">{f.warnings.map((w) => w.message).join(" ")}</td>
                  <td className="py-1.5 text-right">
                    <button className="text-fuchsia text-xs shrink-0" onClick={() => removeFileFromPreview(f.fileName)}>
                      Quitar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredFiles.length > visibleFiles.length && (
            <p className="text-xs text-gray-dark mt-2">
              Mostrando los primeros {visibleFiles.length} de {filteredFiles.length} archivos
              {showOnlyBlocking ? " con error" : ""}. Descargue el reporte CSV para ver el detalle completo.
            </p>
          )}
          {showOnlyBlocking && blockingFiles.length === 0 && (
            <p className="text-xs text-purple mt-2">No quedan archivos con error.</p>
          )}
          <button className="btn-primary mt-4" disabled={busy || preview.totals.formulas === 0 || hasBlockingFiles} onClick={commit}>
            {busy && progress?.phase === "commit" ? `Importando... (lote ${progress.processed}/${progress.total})` : "Confirmar importación"}
          </button>
          {hasBlockingFiles && !busy && (
            <p className="text-xs text-fuchsia mt-2">
              Hay archivos que no están listos (requieren mapeo o fallaron al leerse) — corríjalos o quítelos de la selección y vuelva a
              analizar antes de confirmar, para no perder sus datos sin aviso.
            </p>
          )}
          {busy && progress?.phase === "commit" && (
            <div className="mt-3 h-2 rounded-full bg-(--bg-app) overflow-hidden">
              <div className="h-full bg-navy transition-all" style={{ width: `${(progress.processed / progress.total) * 100}%` }} />
            </div>
          )}
        </div>
      )}

      {result && (
        <div className="card p-5">
          <div className="panel-head">Resumen de importación</div>
          <ul className="text-sm space-y-1">
            <li>Importadas: {result.imported}</li>
            <li>Omitidas (duplicadas): {result.skippedDuplicates}</li>
            <li>Rechazadas: {result.rejected}</li>
            <li>Advertencias: {result.warningCount}</li>
          </ul>
        </div>
      )}
    </div>
  );
}

function MappingWizard({
  headers,
  value,
  onCancel,
  onSave,
}: {
  headers: string[];
  value: MappingState;
  onCancel: () => void;
  onSave: (m: MappingState) => void;
}) {
  const [m, setM] = useState<MappingState>(value);
  const fields: { key: keyof MappingState; label: string; required?: boolean }[] = [
    { key: "productCode", label: "Código de producto", required: true },
    { key: "productName", label: "Nombre de producto" },
    { key: "colorCode", label: "Código de color", required: true },
    { key: "colorName", label: "Nombre de color" },
    { key: "baseCode", label: "Código de base", required: true },
    { key: "baseQuantity", label: "Cantidad de base", required: true },
    { key: "baseUnit", label: "Unidad de base", required: true },
    { key: "tintCode", label: "Código de concentrado", required: true },
    { key: "tintQuantity", label: "Cantidad de concentrado", required: true },
    { key: "tintUnit", label: "Unidad de concentrado" },
  ];

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="card glass-light glass-pop-in p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto">
        <div className="panel-head">Mapear columnas (se aplica a todo el lote)</div>
        <p className="text-xs text-gray-dark mb-4">
          Asocie cada campo del sistema con la columna correspondiente del Excel. Este mapeo se reutiliza para todos los archivos del lote
          que no se detecten automáticamente como "Chromascan" — no hace falta repetirlo por archivo.
        </p>
        {headers.length === 0 && (
          <p className="text-xs text-violet mb-3">
            Todavía no hay columnas detectadas: analice primero los archivos para que el sistema sugiera el header, o escriba los nombres
            de columna manualmente abajo.
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          {fields.map((f) => (
            <div key={f.key}>
              <label htmlFor={`formmap-${f.key}`} className="text-xs text-gray-dark">
                {f.label} {f.required && <span className="text-fuchsia">*</span>}
              </label>
              {headers.length > 0 ? (
                <select id={`formmap-${f.key}`} className="input w-full" value={m[f.key]} onChange={(e) => setM({ ...m, [f.key]: e.target.value })}>
                  <option value="">— No mapear —</option>
                  {headers.map((h, i) => (
                    <option key={i} value={h}>
                      {h || `(columna ${i + 1})`}
                    </option>
                  ))}
                </select>
              ) : (
                <input id={`formmap-${f.key}`} className="input w-full" value={m[f.key]} onChange={(e) => setM({ ...m, [f.key]: e.target.value })} placeholder="Nombre de columna" />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button className="btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn-primary" onClick={() => onSave(m)}>
            Guardar mapeo
          </button>
        </div>
      </div>
    </div>
  );
}
