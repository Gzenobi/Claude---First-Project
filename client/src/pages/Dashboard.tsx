import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { api, type DashboardData, type DashboardTimelinePoint } from "../api";

function formatDay(day: string) {
  const [, m, d] = day.split("-");
  return `${d}/${m}`;
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [timeline, setTimeline] = useState<DashboardTimelinePoint[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setLoadError(false);
    api
      .dashboard()
      .then(setData)
      .catch(() => setLoadError(true));
    api.dashboardTimeline().then(setTimeline).catch(() => setTimeline([]));
  }, [reloadKey]);

  if (loadError) {
    return (
      <div className="card p-8 text-center max-w-md mx-auto mt-12">
        <p className="text-sm text-navy font-medium">No se pudo cargar el Dashboard.</p>
        <p className="text-xs text-gray-dark mt-1">Revisá tu conexión e intentá de nuevo.</p>
        <button className="btn-primary mt-4" onClick={() => setReloadKey((k) => k + 1)}>
          Reintentar
        </button>
      </div>
    );
  }

  if (!data) return <div className="text-gray-dark">Cargando…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy">Dashboard</h1>
        <p className="text-sm text-gray-dark mt-1">Vista general de productos, colores, fórmulas y costos cargados en el sistema.</p>
      </div>

      {data.formulasWithErrors > 0 ? (
        <div className="card p-6 flex items-center justify-between gap-6 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="text-4xl font-mono font-semibold text-sky leading-none tabular-nums">{data.formulasWithErrors}</div>
            <p className="text-sm text-navy font-medium max-w-md">
              {data.formulasWithErrors === 1 ? "Fórmula bloqueada" : "Fórmulas bloqueadas"} por falta de costo de al menos un
              componente.
            </p>
          </div>
          {data.topMissingCostComponents.length > 0 && (
            <Link to="/componentes" className="btn-primary shrink-0">
              Cargar costos faltantes
            </Link>
          )}
        </div>
      ) : (
        <div className="card p-6">
          <p className="text-sm text-purple font-medium">Todas las fórmulas tienen costo completo — nada bloqueado.</p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="card p-4">
          <div className="text-xl font-semibold text-navy font-mono tabular-nums">{data.productCount}</div>
          <div className="text-xs text-gray-dark mt-1">Productos cargados</div>
        </div>
        <div className="card p-4">
          <div className="text-xl font-semibold text-navy font-mono tabular-nums">{data.colorCount}</div>
          <div className="text-xs text-gray-dark mt-1">Colores disponibles</div>
        </div>
        <div className="card p-4">
          <div className="text-xl font-semibold text-navy font-mono tabular-nums">{data.formulaCount}</div>
          <div className="text-xs text-gray-dark mt-1">Fórmulas disponibles</div>
        </div>
        <div className="card p-4">
          <div className="text-xl font-semibold text-navy font-mono tabular-nums">
            {data.lastCostUpdate ? new Date(data.lastCostUpdate).toLocaleDateString("es-AR") : "Sin datos"}
          </div>
          <div className="text-xs text-gray-dark mt-1">Última actualización de costos</div>
        </div>
      </div>
      <p className="text-xs text-gray-dark -mt-3">
        {data.twoKCount} productos 2K · {data.baseCount} bases · {data.concentrateCount} concentrados
      </p>

      {timeline && (
        <div className="card p-5">
          <div className="panel-head">Crecimiento del catálogo</div>
          {timeline.length === 0 ? (
            <p className="text-sm text-gray-dark">Todavía no hay colores ni fórmulas cargadas.</p>
          ) : (
            <>
              <p className="text-xs text-gray-dark mb-3">Colores y fórmulas cargados en el sistema, acumulados por día.</p>
              {timeline.length === 1 && (
                <p className="text-xs text-violet mb-2">
                  Todo se cargó en un solo día — con importaciones en más fechas vas a ver la tendencia completa.
                </p>
              )}
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={timeline} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border-subtle)" />
                  <XAxis dataKey="day" tickFormatter={formatDay} tick={{ fontSize: 11, fill: "#5e554a" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#5e554a" }} axisLine={false} tickLine={false} width={40} />
                  <Tooltip labelFormatter={(d) => formatDay(String(d))} />
                  <Legend wrapperStyle={{ fontSize: 12 }} formatter={(v) => (v === "colors" ? "Colores" : "Fórmulas")} />
                  <Line type="monotone" dataKey="colors" name="colors" stroke="#1F1B16" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="formulas" name="formulas" stroke="#008BC5" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </>
          )}
        </div>
      )}

      {data.topMissingCostComponents.length > 0 && (
        <div className="card p-5">
          <div className="panel-head">Componentes sin costo que más fórmulas bloquean</div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-dark uppercase border-b border-(--border-subtle)">
                <th className="py-1.5 pr-4">Código</th>
                <th className="py-1.5 pr-4">Descripción</th>
                <th className="py-1.5 text-right">Fórmulas afectadas</th>
              </tr>
            </thead>
            <tbody>
              {data.topMissingCostComponents.map((c) => (
                <tr key={c.code} className="border-b border-(--border-subtle) last:border-0">
                  <td className="py-1.5 pr-4 font-mono text-xs">{c.code}</td>
                  <td className="py-1.5 pr-4">{c.description}</td>
                  <td className="py-1.5 text-right font-semibold text-fuchsia">{c.formulasBlocked}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-gray-dark mt-2">
            Cargar el costo de estos componentes en{" "}
            <Link to="/componentes" className="text-sky font-medium">
              Costos de Componentes
            </Link>{" "}
            destraba la mayor cantidad de fórmulas con el menor esfuerzo.
          </p>
        </div>
      )}

      <div className="card p-6">
        <h2 className="panel-head">Flujo recomendado</h2>
        <ol className="text-sm text-gray-dark space-y-2 list-decimal list-inside">
          <li>
            Importe la planilla maestra de costos en{" "}
            <Link to="/importar-costos" className="text-sky font-medium">
              Importar Costos
            </Link>
            .
          </li>
          <li>
            Importe una o cientos de fórmulas de color en{" "}
            <Link to="/importar-formulas" className="text-sky font-medium">
              Importar Fórmulas
            </Link>{" "}
            (arrastre y suelte varios archivos a la vez).
          </li>
          <li>
            Vaya a{" "}
            <Link to="/calcular" className="text-sky font-medium">
              Calcular Color
            </Link>
            , elija material y color, ajuste la contribución y agregue el resultado a la lista.
          </li>
          <li>
            Exporte la{" "}
            <Link to="/lista" className="text-sky font-medium">
              Lista de Costos
            </Link>{" "}
            a Excel o CSV.
          </li>
        </ol>
      </div>
    </div>
  );
}
