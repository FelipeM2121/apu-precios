"use client";
import dynamic from "next/dynamic";
import type { FlatPartida } from "@/lib/types";
import { formatPrice, toUF, updatedCLP, type Currency, UF_OCT_2022 } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";

const PartidaCharts = dynamic(() => import("./PartidaCharts"), { ssr: false });

const TIPO_COLOR: Record<string, { bg: string; text: string }> = {
  Material:       { bg: "rgba(59,130,246,0.1)",   text: "#2563eb" },
  "Mano de obra": { bg: "rgba(249,115,22,0.1)",   text: "#ea580c" },
  Subcontrato:    { bg: "rgba(168,85,247,0.1)",   text: "#9333ea" },
  Maquinaria:     { bg: "rgba(16,185,129,0.1)",   text: "#059669" },
  Otros:          { bg: "rgba(148,163,184,0.15)", text: "#64748b" },
  OTROS:          { bg: "rgba(148,163,184,0.15)", text: "#64748b" },
};

const fmtCLP = (n: number) =>
  n.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

const fmtUFval = (n: number) =>
  "UF " + n.toLocaleString("es-CL", { minimumFractionDigits: 4, maximumFractionDigits: 4 });

const pct = (part: number, total: number) =>
  total > 0 ? ((part / total) * 100).toFixed(1) + "%" : "-";

interface Props {
  partida: FlatPartida;
  currency: Currency;
  ufValue?: number;   // UF de la fecha seleccionada (default = base Oct 2022)
  ufDate?: string;
}

export default function PartidaDetail({ partida, currency, ufValue = UF_OCT_2022, ufDate }: Props) {
  const clpBase   = partida.precioUnitario;               // CLP original Oct 2022
  const ufFijo    = toUF(clpBase);                        // UF fijo (no cambia)
  const clpActual = updatedCLP(clpBase, ufValue);         // CLP actualizado a la fecha
  const hasDate   = !!(ufDate && ufValue !== UF_OCT_2022);
  const pctAlza   = ((ufValue - UF_OCT_2022) / UF_OCT_2022) * 100;

  // Función de formato para la tabla (respeta modo CLP/UF + fecha)
  const f = (n: number) => formatPrice(n, currency, ufValue);

  const tipoGroups = partida.insumos.reduce<Record<string, number>>((acc, ins) => {
    acc[ins.tipo] = (acc[ins.tipo] || 0) + ins.precioTotal;
    return acc;
  }, {});

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: "var(--bp-bg)" }}>

      {/* ── Header card ───────────────────────────────────────── */}
      <div
        className="mx-5 mt-5 rounded-2xl p-5 flex-shrink-0"
        style={{ background: "white", border: "1px solid var(--bp-border-lt)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)" }}
      >
        {/* Breadcrumb */}
        <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--bp-light)" }}>
          {partida.hitoNombre} › {partida.capNombre} › {partida.subNombre}
        </p>

        <div className="flex items-start gap-3 mb-4">
          <Badge variant="outline" className="shrink-0 font-mono text-xs"
            style={{ borderColor: "var(--bp-border)", color: "var(--bp-muted)", background: "var(--bp-bg)" }}>
            {partida.unidad}
          </Badge>
          <h2 className="text-base font-bold leading-snug" style={{ color: "var(--bp-text)" }}>
            {partida.actividad}
          </h2>
        </div>

        {/* ── Precio principal ─────────────────────────────────── */}
        <div className="flex flex-wrap gap-6 items-end mb-4">

          {/* Valor en UF — siempre fijo */}
          <div>
            <p className="text-[10px] uppercase tracking-wide font-semibold mb-1" style={{ color: "var(--bp-light)" }}>
              Valor en UF (fijo)
            </p>
            <p className="text-2xl font-extrabold" style={{ color: "var(--bp-primary)", letterSpacing: "-0.5px" }}>
              {fmtUFval(ufFijo)}
              <span className="text-sm font-normal ml-1.5" style={{ color: "var(--bp-muted)" }}>/ {partida.unidad}</span>
            </p>
          </div>

          {/* CLP base Oct 2022 */}
          <div>
            <p className="text-[10px] uppercase tracking-wide font-semibold mb-1" style={{ color: "var(--bp-light)" }}>
              CLP base · Oct 2022
            </p>
            <p className={`font-bold ${hasDate ? "text-lg line-through" : "text-2xl"}`}
              style={{ color: hasDate ? "#94a3b8" : "var(--bp-text)", textDecorationColor: "#cbd5e1" }}>
              {fmtCLP(clpBase)}
            </p>
          </div>

          {/* CLP actualizado — solo si hay fecha */}
          {hasDate && (
            <div>
              <p className="text-[10px] uppercase tracking-wide font-semibold mb-1" style={{ color: "var(--bp-light)" }}>
                CLP actualizado · {ufDate}
              </p>
              <p className="text-2xl font-extrabold" style={{ color: "#0f1e2e", letterSpacing: "-0.5px" }}>
                {fmtCLP(clpActual)}
              </p>
            </div>
          )}

          {/* Badge % alza */}
          {hasDate && (
            <div className="px-3 py-1.5 rounded-xl text-sm font-bold self-end mb-0.5"
              style={pctAlza > 0
                ? { background: "rgba(239,68,68,0.1)", color: "#dc2626" }
                : { background: "rgba(16,185,129,0.1)", color: "#059669" }
              }>
              {pctAlza >= 0 ? "▲" : "▼"} {Math.abs(pctAlza).toFixed(2)}% alza CLP
            </div>
          )}
        </div>

        {/* ── Banner UF detail ─────────────────────────────────── */}
        {hasDate && (
          <div className="flex flex-wrap gap-x-6 gap-y-1 pt-3 text-xs"
            style={{ borderTop: "1px solid var(--bp-border-lt)" }}>
            <span style={{ color: "var(--bp-muted)" }}>
              UF Oct 2022: <strong style={{ color: "var(--bp-text)" }}>{UF_OCT_2022.toLocaleString("es-CL")}</strong>
            </span>
            <span style={{ color: "var(--bp-muted)" }}>
              UF {ufDate}: <strong style={{ color: "var(--bp-text)" }}>{ufValue.toLocaleString("es-CL")}</strong>
            </span>
            <span style={{ color: "var(--bp-muted)" }}>
              Diferencia UF: <strong style={{ color: "#dc2626" }}>
                +{(ufValue - UF_OCT_2022).toLocaleString("es-CL", { maximumFractionDigits: 0 })} CLP/UF
              </strong>
            </span>
            <span style={{ color: "var(--bp-muted)" }}>
              Factor actualización: <strong style={{ color: "var(--bp-primary)" }}>
                ×{(ufValue / UF_OCT_2022).toFixed(4)}
              </strong>
            </span>
          </div>
        )}

        {/* Observación */}
        {partida.observaciones && (
          <p className="mt-3 text-xs rounded-lg px-3 py-2"
            style={{ background: "rgba(245,158,11,0.08)", color: "#92400e", border: "1px solid rgba(245,158,11,0.2)" }}>
            ℹ️ {partida.observaciones}
          </p>
        )}

        {/* Badges por tipo */}
        {Object.keys(tipoGroups).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {Object.entries(tipoGroups).map(([tipo, total]) => {
              const c = TIPO_COLOR[tipo] ?? { bg: "rgba(148,163,184,0.15)", text: "#64748b" };
              return (
                <span key={tipo} className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                  style={{ background: c.bg, color: c.text }}>
                  {tipo} · {f(total)} ({pct(total, clpBase)})
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Tabla insumos ─────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto flex flex-col mx-5 mt-4 mb-5 gap-4">
        <div className="rounded-2xl overflow-hidden flex-shrink-0"
          style={{ background: "white", border: "1px solid var(--bp-border-lt)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)" }}>

          {partida.insumos.length === 0 ? (
            <p className="p-6 text-sm text-center" style={{ color: "var(--bp-light)" }}>
              Sin desglose de insumos disponible.
            </p>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: "var(--bp-bg)", borderBottom: "2px solid var(--bp-border)" }}>
                  {["Tipo", "Descripción", "UN", "Cantidad", "P.U.", "P.Total", "%"].map((h, i) => (
                    <th key={h}
                      className={`py-3 font-semibold uppercase tracking-wider text-[10px]
                        ${i <= 1 ? "text-left" : "text-right"}
                        ${i === 0 ? "pl-4" : i === 1 ? "pl-3" : "px-3"}
                        ${i === 6 ? "pr-4" : ""}`}
                      style={{ color: "var(--bp-muted)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {partida.insumos.map((ins, i) => {
                  const c = TIPO_COLOR[ins.tipo] ?? { bg: "rgba(148,163,184,0.15)", text: "#64748b" };
                  return (
                    <tr key={i} className="transition-colors"
                      style={{ borderBottom: "1px solid var(--bp-border-lt)" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--bp-bg)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      <td className="pl-4 py-2.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                          style={{ background: c.bg, color: c.text }}>
                          {ins.tipo}
                        </span>
                      </td>
                      <td className="pl-3 py-2.5 pr-2" style={{ color: "var(--bp-text)" }}>{ins.descripcion}</td>
                      <td className="px-3 py-2.5 text-right font-mono" style={{ color: "var(--bp-light)" }}>{ins.unidad}</td>
                      <td className="px-3 py-2.5 text-right font-mono" style={{ color: "var(--bp-muted)" }}>
                        {ins.cantidad.toLocaleString("es-CL", { maximumFractionDigits: 4 })}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono" style={{ color: "var(--bp-muted)" }}>
                        {f(ins.precioUnitario)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold" style={{ color: "var(--bp-text)" }}>
                        {f(ins.precioTotal)}
                      </td>
                      <td className="pr-4 pl-3 py-2.5 text-right" style={{ color: "var(--bp-light)" }}>
                        {pct(ins.precioTotal, clpBase)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ background: "var(--bp-bg)", borderTop: "2px solid var(--bp-border)" }}>
                  <td colSpan={5} className="pl-4 py-3 text-right text-xs font-bold uppercase tracking-wider"
                    style={{ color: "var(--bp-muted)" }}>
                    Precio unitario total
                  </td>
                  <td className="px-3 py-3 text-right font-extrabold text-sm" style={{ color: "var(--bp-primary)" }}>
                    {f(clpBase)}
                  </td>
                  <td className="pr-4 pl-3 py-3 text-right text-xs font-semibold" style={{ color: "var(--bp-muted)" }}>
                    100%
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>

        {/* Gráficos */}
        <div className="rounded-2xl overflow-hidden flex-shrink-0"
          style={{ background: "white", border: "1px solid var(--bp-border-lt)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)" }}>
          <PartidaCharts partida={partida} ufValue={ufValue} ufDate={ufDate} />
        </div>
      </div>
    </div>
  );
}
