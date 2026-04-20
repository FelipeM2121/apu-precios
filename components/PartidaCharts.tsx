"use client";
import {
  PieChart, Pie, Tooltip as PieTooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as LineTooltip, ReferenceLine,
} from "recharts";
import { ufSerie } from "@/lib/uf";
import { UF_OCT_2022, toUF, updatedCLP } from "@/lib/currency";
import type { FlatPartida } from "@/lib/types";

const TIPO_COLORS: Record<string, string> = {
  Material:       "#3b82f6",
  "Mano de obra": "#f97316",
  Subcontrato:    "#a855f7",
  Maquinaria:     "#22c55e",
  Otros:          "#94a3b8",
  OTROS:          "#94a3b8",
};

const fmtUFn = (n: number) =>
  "UF " + n.toLocaleString("es-CL", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

const fmtCLPn = (n: number) =>
  n.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

const fmtPct = (n: number) => n.toFixed(1) + "%";

// 1 punto por mes — muestra CLP actualizado = ufFijo × UF_del_mes
function buildTimeSeries(clpBase: number) {
  const seen = new Set<string>();
  return ufSerie
    .filter(e => {
      const ym = e.fecha.slice(0, 7);
      if (seen.has(ym)) return false;
      seen.add(ym);
      return true;
    })
    .map(e => {
      const clp = updatedCLP(clpBase, e.valor);
      return {
        label: e.fecha.slice(0, 7),
        clp,
        pct: ((clp - clpBase) / clpBase) * 100, // % variación vs base Oct 2022
      };
    });
}

interface Props {
  partida: FlatPartida;
  ufValue: number;
  ufDate?: string;
}

/* ── Donut tooltip ────────────────────────────────────────────── */
function DonutTooltip({ active, payload }: {
  active?: boolean;
  payload?: { name: string; value: number; payload: { pct: number } }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div style={{ background: "white", border: "1px solid var(--bp-border)", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <p style={{ fontWeight: 600, color: "var(--bp-text)", marginBottom: 2 }}>{d.name}</p>
      <p style={{ color: "var(--bp-primary)" }}>{fmtUFn(d.value)}</p>
      <p style={{ color: "var(--bp-light)" }}>{fmtPct(d.payload.pct)} del total</p>
    </div>
  );
}

/* ── Line tooltip ─────────────────────────────────────────────── */
function LineTooltipContent({ active, payload, label }: {
  active?: boolean;
  payload?: { value: number; payload: { clp: number; pct: number } }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const { clp, pct } = payload[0].payload;
  return (
    <div style={{ background: "white", border: "1px solid var(--bp-border)", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <p style={{ fontWeight: 600, color: "var(--bp-text)", marginBottom: 4 }}>{label}</p>
      <p style={{ color: pct >= 0 ? "#dc2626" : "#059669", fontWeight: 700, fontSize: 14 }}>
        {pct >= 0 ? "+" : ""}{pct.toFixed(2)}%
      </p>
      <p style={{ color: "var(--bp-muted)", marginTop: 2 }}>{fmtCLPn(clp)}</p>
    </div>
  );
}

export default function PartidaCharts({ partida, ufValue, ufDate }: Props) {
  const clpBase = partida.precioUnitario;

  /* ── Donut: composición en UF (fijo, no depende de fecha) ─── */
  const tipoTotals = partida.insumos.reduce<Record<string, number>>((acc, ins) => {
    acc[ins.tipo] = (acc[ins.tipo] || 0) + ins.precioTotal;
    return acc;
  }, {});

  const donutData = Object.entries(tipoTotals)
    .map(([name, clpTotal]) => ({
      name,
      value: toUF(clpTotal),                      // UF fijo por tipo
      pct: (clpTotal / clpBase) * 100,
      fill: TIPO_COLORS[name] ?? "#94a3b8",
    }))
    .sort((a, b) => b.value - a.value);

  /* ── Serie temporal ─────────────────────────────────────────── */
  const timeSeries = buildTimeSeries(clpBase);
  const pctActual  = ((updatedCLP(clpBase, ufValue) - clpBase) / clpBase) * 100;
  const allPct     = timeSeries.map(d => d.pct);
  const yMin       = Math.min(...allPct) - 1;
  const yMax       = Math.max(...allPct) + 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2" style={{ borderTop: "1px solid var(--bp-border-lt)" }}>

      {/* ── Donut: % por tipo en UF ───────────────────────────── */}
      <div className="p-5" style={{ borderRight: "1px solid var(--bp-border-lt)" }}>
        <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: "var(--bp-muted)" }}>
          Composición por tipo
        </p>
        <p className="text-xs font-bold mb-3" style={{ color: "var(--bp-primary)" }}>
          {fmtUFn(toUF(clpBase))} total · UF fijo Oct 2022
        </p>
        {donutData.length === 0 ? (
          <p className="text-xs py-6 text-center" style={{ color: "var(--bp-light)" }}>Sin desglose disponible</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={donutData}
                cx="50%" cy="50%"
                innerRadius={52} outerRadius={82}
                paddingAngle={3}
                dataKey="value"
              />
              <PieTooltip content={<DonutTooltip />} />
              <Legend
                iconType="circle" iconSize={7}
                formatter={(value, entry) => {
                  const d = entry.payload as { pct: number };
                  return (
                    <span style={{ fontSize: 11, color: "#4a6580" }}>
                      {value} <span style={{ color: "#8aaec4" }}>({fmtPct(d.pct)})</span>
                    </span>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Línea: CLP actualizado mes a mes ─────────────────── */}
      <div className="p-5">
        <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: "var(--bp-muted)" }}>
          Precio CLP actualizado en el tiempo
        </p>
        <p className="text-xs mb-3" style={{ color: "var(--bp-light)" }}>
          UF fija · CLP sube a medida que la UF aumenta
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={timeSeries} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8f4fa" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 9, fill: "#8aaec4" }}
              interval={5}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[yMin, yMax]}
              tick={{ fontSize: 9, fill: "#8aaec4" }}
              tickFormatter={(v: number) => v.toFixed(1) + "%"}
              width={52}
              tickLine={false}
              axisLine={false}
            />
            <LineTooltip content={<LineTooltipContent />} />

            {/* 0% = base Oct 2022 */}
            <ReferenceLine
              y={0}
              stroke="#f59e0b"
              strokeDasharray="4 3"
              label={{ value: "Base Oct 2022", position: "insideTopLeft", fontSize: 9, fill: "#d97706" }}
            />

            {/* % a la fecha elegida */}
            {ufDate && ufValue !== UF_OCT_2022 && (
              <ReferenceLine
                y={pctActual}
                stroke="#00b4d8"
                strokeDasharray="4 3"
                label={{ value: `${ufDate} +${pctActual.toFixed(1)}%`, position: "insideBottomRight", fontSize: 9, fill: "#0090b0" }}
              />
            )}

            <Line
              type="monotone"
              dataKey="pct"
              stroke="#00b4d8"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: "#00b4d8", stroke: "white", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
