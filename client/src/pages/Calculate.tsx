import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { api, type Product, type ColorSummary, type FormulaSummary, type PricingResponse } from "../api";
import { SearchableSelect } from "../components/SearchableSelect";
import { money, qty, pct, roleLabel } from "../lib/format";

// Secuencia oficial de la paleta AkzoNobel para gráficos categóricos: Navy -> Sky -> Purple.
const DONUT_COLORS = ["#005192", "#008BC5", "#542C97"];

export function Calculate() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [colors, setColors] = useState<ColorSummary[]>([]);
  const [formulas, setFormulas] = useState<FormulaSummary[]>([]);
  const [productId, setProductId] = useState<string | null>(params.get("productId"));
  const [colorId, setColorId] = useState<string | null>(params.get("colorId"));
  const [formulaId, setFormulaId] = useState<string | null>(null);
  const [contribution, setContribution] = useState("0.50");
  const [icd, setIcd] = useState("0.15");
  const [priceMode, setPriceMode] = useState<"contribution" | "icd">("contribution");
  const [pricing, setPricing] = useState<PricingResponse | null>(null);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api.products.list().then(setProducts);
    api.settings.get().then((s) => {
      setContribution(s.defaultContributionPct);
      setIcd(s.defaultIcdPct);
    });
  }, []);

  useEffect(() => {
    if (!productId) {
      setColors([]);
      return;
    }
    api.products.colors(productId).then(setColors);
  }, [productId]);

  useEffect(() => {
    if (!colorId) {
      setFormulas([]);
      setFormulaId(null);
      return;
    }
    api.colors.formulas(colorId).then((fs) => {
      setFormulas(fs);
      setFormulaId(fs[0]?.id ?? null);
    });
  }, [colorId]);

  useEffect(() => {
    if (!formulaId) {
      setPricing(null);
      return;
    }
    api.formulas.pricing(formulaId, contribution, icd).then(setPricing);
  }, [formulaId, contribution, icd]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (productId) next.set("productId", productId);
    if (colorId) next.set("colorId", colorId);
    setParams(next, { replace: true });
  }, [productId, colorId]); // eslint-disable-line react-hooks/exhaustive-deps

  const breakdown = pricing?.breakdown;

  const icdCostSharePct = pricing?.icdPricing
    ? Math.min(100, Math.max(0, (Number(pricing.icdPricing.costPerSet) / Number(pricing.icdPricing.sellingPricePerSet)) * 100))
    : 0;

  const contributionCostSharePct = pricing?.pricing
    ? Math.min(100, Math.max(0, (Number(pricing.pricing.costPerSet) / Number(pricing.pricing.sellingPricePerSet)) * 100))
    : 0;

  const donutData = breakdown
    ? [
        { name: "Base", value: Number(breakdown.baseCost) },
        { name: "Concentrados", value: Number(breakdown.concentrateCost) },
        ...(breakdown.productKind === "TWO_K" ? [{ name: "Parte B", value: Number(breakdown.partBCost) }] : []),
      ].filter((d) => d.value > 0)
    : [];

  async function addToList() {
    if (!formulaId) return;
    setAdding(true);
    setMessage(null);
    try {
      await api.calculations.create({ formulaId, contributionPct: contribution, icdPct: icd });
      setMessage("Agregado a la Lista de Costos.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Error al agregar.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold text-navy">Calcular Color</h1>
        <p className="text-sm text-gray-dark mt-1">Seleccione material y color para ver el costo y precio sugerido.</p>
      </div>

      <div className="card p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label id="calc-product-label" htmlFor="calc-product" className="text-xs font-semibold text-gray-dark uppercase">
            Material
          </label>
          <div className="mt-1">
            <SearchableSelect
              id="calc-product"
              labelledBy="calc-product-label"
              placeholder="Seleccione un producto..."
              value={productId}
              onChange={(v) => {
                setProductId(v);
                setColorId(null);
              }}
              options={products.map((p) => ({ value: p.id, label: p.name, sublabel: p.code }))}
            />
          </div>
        </div>
        <div>
          <label id="calc-color-label" htmlFor="calc-color" className="text-xs font-semibold text-gray-dark uppercase">
            Color
          </label>
          <div className="mt-1">
            <SearchableSelect
              id="calc-color"
              labelledBy="calc-color-label"
              placeholder={productId ? "Seleccione un color..." : "Elija un material primero"}
              disabled={!productId}
              value={colorId}
              onChange={setColorId}
              options={colors.map((c) => ({ value: c.id, label: `${c.code}${c.name ? " — " + c.name : ""}`, sublabel: c.standard ?? undefined }))}
            />
          </div>
        </div>
        {formulas.length > 1 && (
          <div className="md:col-span-2">
            <span id="calc-formula-label" className="text-xs font-semibold text-gray-dark uppercase">
              Fórmula
            </span>
            <p className="text-xs text-gray-dark mb-1">
              Este color tiene {formulas.length} fórmulas disponibles (distintos formatos, revisiones o plantas). Elija cuál usar.
            </p>
            <div className="flex flex-col gap-1.5 mt-1" role="group" aria-labelledby="calc-formula-label">
              {formulas.map((f, i) => {
                const secondary = f.version ? `Versión: ${f.version}` : f.sourceFileName ? f.sourceFileName : `Fórmula ${i + 1}`;
                return (
                  <button
                    key={f.id}
                    aria-pressed={formulaId === f.id}
                    className={`text-left px-3 py-2 rounded border ${
                      formulaId === f.id ? "border-sky bg-sky/10" : "border-(--border-subtle) hover:bg-(--bg-app)"
                    }`}
                    onClick={() => setFormulaId(f.id)}
                  >
                    <div className="font-medium text-sm">
                      {f.commercialVolume} {f.commercialVolumeUnit}
                    </div>
                    <div className="text-xs text-gray-dark">{secondary}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {!breakdown && (
        <div className="card p-8 text-center">
          <p className="text-sm text-navy font-medium">
            {productId ? "Elija un color para ver el costo y precio sugerido." : "Elija un material para empezar."}
          </p>
          <p className="text-xs text-gray-dark mt-1">
            El costo por litro y el precio sugerido se calculan a partir de la fórmula asociada a ese material y color.
          </p>
        </div>
      )}

      {breakdown && (
        <>
          {breakdown.isIncomplete && (
            <div role="alert" className="card p-4">
              <div className="badge badge-error mb-1">CÁLCULO INCOMPLETO</div>
              <div className="text-sm text-gray-dark">{breakdown.incompleteReason}</div>
            </div>
          )}
          {!breakdown.isIncomplete && breakdown.formulaWarnings.length > 0 && (
            <div role="status" className="card p-4">
              <div className="badge badge-warning mb-1">ADVERTENCIA</div>
              {breakdown.formulaWarnings.map((w, i) => (
                <div key={i} className="text-sm text-gray-dark">
                  {w}
                </div>
              ))}
            </div>
          )}

          <div className="inline-flex rounded-lg border border-(--border-subtle) p-1 bg-(--bg-surface)" role="group" aria-label="Qué precio mostrar">
            <button
              className={`px-4 py-1.5 text-sm rounded-md font-medium ${priceMode === "contribution" ? "bg-navy text-white" : "text-gray-dark"}`}
              aria-pressed={priceMode === "contribution"}
              onClick={() => setPriceMode("contribution")}
            >
              Solo Contribución
            </button>
            <button
              className={`px-4 py-1.5 text-sm rounded-md font-medium ${priceMode === "icd" ? "bg-navy text-white" : "text-gray-dark"}`}
              aria-pressed={priceMode === "icd"}
              onClick={() => setPriceMode("icd")}
            >
              Solo precio ICD
            </button>
          </div>

          {priceMode === "contribution" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card p-5">
                <div className="panel-head">Composición del costo</div>
                {donutData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                        {donutData.map((_, i) => (
                          <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => `${money(v)}`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-sm text-gray-dark">Sin datos suficientes.</div>
                )}
                <div className="flex flex-wrap gap-3 mt-2 text-xs">
                  {donutData.map((d, i) => (
                    <span key={d.name} className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                      {d.name}
                    </span>
                  ))}
                </div>
              </div>

              {pricing?.pricing && (
                <div className="card p-5">
                  <div className="panel-head">Precio de venta — Contribución</div>
                  <div className="flex items-end justify-between gap-3">
                    <div className="flex items-end gap-3">
                      <div className="text-4xl font-semibold text-navy leading-none">{pct(contribution)}</div>
                      <div className="text-sm text-gray-dark pb-0.5">contribución marginal</div>
                    </div>
                    <input
                      className="input w-20 text-center"
                      aria-label="Contribución (%) valor"
                      value={pct(contribution)}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value.replace("%", "").replace(",", "."));
                        if (!Number.isNaN(n)) setContribution((n / 100).toFixed(4));
                      }}
                    />
                  </div>

                  {/* Mismo patrón de handle-sobre-la-barra que la card de ICD. */}
                  <div className="relative h-7 flex items-center mt-4 mb-2">
                    <div className="absolute inset-x-0 h-3 rounded-full overflow-hidden flex pointer-events-none">
                      <div className="bg-navy" style={{ width: `${contributionCostSharePct}%` }} />
                      <div className="bg-sky" style={{ width: `${100 - contributionCostSharePct}%` }} />
                    </div>
                    <input
                      type="range"
                      aria-label="Contribución"
                      min={0.1}
                      max={0.85}
                      step={0.01}
                      value={contribution}
                      onChange={(e) => setContribution(e.target.value)}
                      className="relative w-full h-7 m-0 appearance-none bg-transparent cursor-grab active:cursor-grabbing
                        [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-7
                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-8
                        [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-(--bg-surface)
                        [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-navy [&::-webkit-slider-thumb]:shadow-md
                        [&::-moz-range-track]:bg-transparent [&::-moz-range-track]:h-7
                        [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-8
                        [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-(--bg-surface)
                        [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-navy [&::-moz-range-thumb]:shadow-md"
                    />
                  </div>
                  <div className="flex gap-4 text-xs text-gray-dark mb-5">
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-navy inline-block" /> Costo
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky inline-block" /> Margen
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    <div>
                      <div className="text-xs text-gray-dark uppercase font-semibold">Precio de venta envase</div>
                      <div className="text-2xl font-semibold text-navy mt-1">{money(pricing.pricing.sellingPricePerSet)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-dark uppercase font-semibold">Precio de venta por litro</div>
                      <div className="text-2xl font-semibold text-sky mt-1">{money(pricing.pricing.sellingPricePerLiter)}</div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm mb-5">
                    <Row label="Costo Parte A (Base + Concentrados)" value={`${money(Number(breakdown.baseCost) + Number(breakdown.concentrateCost))}`} />
                    {breakdown.productKind === "TWO_K" && <Row label="Costo Parte B" value={`${money(breakdown.partBCost)}`} />}
                    <Row label="Costo Total / conjunto" value={`${money(breakdown.totalCostPerSet)}`} bold />
                  </div>
                  <button className="btn-primary w-full" disabled={adding || breakdown.isIncomplete} onClick={addToList}>
                    {adding ? "Agregando..." : "Agregar a la cotización"}
                  </button>
                  {message && (
                    <p role="status" className="text-sm text-gray-dark mt-2">
                      {message}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {priceMode === "icd" && pricing?.icdPricing && (
            <div className="card p-5">
              <div className="panel-head">Precio de venta ICD (venta intercompany — Sea Stores)</div>
              <div className="flex items-end justify-between gap-3">
                <div className="flex items-end gap-3">
                  <div className="text-4xl font-semibold text-navy leading-none">{pct(icd)}</div>
                  <div className="text-sm text-gray-dark pb-0.5">markup ICD sobre costo</div>
                </div>
                <input
                  className="input w-20 text-center"
                  aria-label="ICD (%) valor"
                  value={pct(icd)}
                  onChange={(e) => {
                    const n = parseFloat(e.target.value.replace("%", "").replace(",", "."));
                    if (!Number.isNaN(n)) setIcd((n / 100).toFixed(4));
                  }}
                />
              </div>

              {/* Barra Costo/Markup con el handle de arrastre apoyado directamente
                  encima (input nativo, no un slider aparte debajo) — pedido
                  explícito del usuario con una captura de referencia. */}
              <div className="relative h-7 flex items-center mt-4 mb-2">
                <div className="absolute inset-x-0 h-3 rounded-full overflow-hidden flex pointer-events-none">
                  <div className="bg-navy" style={{ width: `${icdCostSharePct}%` }} />
                  <div className="bg-sky" style={{ width: `${100 - icdCostSharePct}%` }} />
                </div>
                <input
                  type="range"
                  aria-label="ICD (%)"
                  min={0}
                  max={0.6}
                  step={0.01}
                  value={icd}
                  onChange={(e) => setIcd(e.target.value)}
                  className="relative w-full h-7 m-0 appearance-none bg-transparent cursor-grab active:cursor-grabbing
                    [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-7
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-8
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-(--bg-surface)
                    [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-navy [&::-webkit-slider-thumb]:shadow-md
                    [&::-moz-range-track]:bg-transparent [&::-moz-range-track]:h-7
                    [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-8
                    [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-(--bg-surface)
                    [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-navy [&::-moz-range-thumb]:shadow-md"
                />
              </div>
              <div className="flex gap-4 text-xs text-gray-dark mb-5">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-navy inline-block" /> Costo
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky inline-block" /> Markup ICD
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <div className="text-xs text-gray-dark uppercase font-semibold">Precio ICD / conjunto</div>
                  <div className="text-2xl font-semibold text-navy mt-1">{money(pricing.icdPricing.sellingPricePerSet)}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-dark uppercase font-semibold">Precio ICD / L</div>
                  <div className="text-2xl font-semibold text-sky mt-1">
                    {pricing.icdPricing.sellingPricePerLiter ? money(pricing.icdPricing.sellingPricePerLiter) : "—"}
                  </div>
                </div>
              </div>
              <button className="btn-primary w-full" disabled={adding || breakdown.isIncomplete} onClick={addToList}>
                {adding ? "Agregando..." : "Agregar a la cotización"}
              </button>
              {message && (
                <p role="status" className="text-sm text-gray-dark mt-2">
                  {message}
                </p>
              )}
            </div>
          )}

          <div className="card p-5">
            <div className="panel-head">Base</div>
            <LinesTable lines={breakdown.lines.filter((l) => l.role === "BASE")} />
          </div>
          <div className="card p-5">
            <div className="panel-head">Concentrados</div>
            <LinesTable lines={breakdown.lines.filter((l) => l.role === "CONCENTRATE")} />
          </div>
          {breakdown.productKind === "TWO_K" && (
            <div className="card p-5">
              <div className="panel-head">Parte B</div>
              <LinesTable lines={breakdown.lines.filter((l) => l.role === "PART_B")} />
            </div>
          )}

          {priceMode === "contribution" && (
          <div className="card p-5">
            <div className="panel-head">Simulador de contribución</div>
            <p className="text-xs text-gray-dark mb-1">Comparación de precio y ganancia a distintos niveles de contribución (el % activo se ajusta arriba, en la barra).</p>
            {pricing && pricing.scenarios.length > 0 && (
              <table className="w-full text-sm mt-4">
                <thead>
                  <tr className="text-left text-xs text-gray-dark uppercase">
                    <th className="py-1">Contribución</th>
                    <th className="py-1">Precio de venta / conjunto</th>
                    <th className="py-1">Ganancia / conjunto</th>
                  </tr>
                </thead>
                <tbody>
                  {pricing.scenarios.map((s) => {
                    const isDefault = s.contributionPct === "0.50";
                    return (
                      <tr key={s.contributionPct} className={isDefault ? "bg-sky/10 font-semibold" : ""}>
                        <td className="py-1.5">{pct(s.contributionPct)} {isDefault && <span className="text-sky">(default)</span>}</td>
                        <td className="py-1.5">{money(s.sellingPrice)}</td>
                        <td className="py-1.5">{money(s.profit)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          )}
        </>
      )}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-dark">{label}</span>
      <span className={bold ? "font-semibold text-navy" : ""}>{value}</span>
    </div>
  );
}

function LinesTable({ lines }: { lines: PricingResponse["breakdown"]["lines"] }) {
  if (lines.length === 0) return <div className="text-sm text-gray-dark">Sin líneas.</div>;
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-gray-dark uppercase border-b border-(--border-subtle)">
          <th className="py-1.5 pr-4">Código</th>
          <th className="py-1.5 pr-4">Descripción</th>
          <th className="py-1.5 pr-4 text-right">Cantidad</th>
          <th className="py-1.5 pr-4 text-right">Costo Unitario</th>
          <th className="py-1.5 text-right">Costo Aplicado</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((l) => (
          <tr key={l.componentId} className="border-b border-(--border-subtle) last:border-0">
            <td className="py-1.5 pr-4 font-mono text-xs">{l.code}</td>
            <td className="py-1.5 pr-4">{l.description}</td>
            <td className="py-1.5 pr-4 text-right whitespace-nowrap">
              {qty(l.quantity)} {l.unit}
            </td>
            <td className="py-1.5 pr-4 text-right whitespace-nowrap">{l.ok ? `${money(l.unitCost)}` : <span className="badge badge-error">{roleLabel(l.role)} sin costo</span>}</td>
            <td className="py-1.5 text-right whitespace-nowrap">{l.ok ? `${money(l.appliedCost)}` : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
