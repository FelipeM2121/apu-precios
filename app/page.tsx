"use client";
import { useState, useMemo } from "react";
import { data, getAllPartidas } from "@/lib/data";
import type { FlatPartida } from "@/lib/types";
import type { Currency } from "@/lib/currency";
import { UF_OCT_2022 } from "@/lib/currency";
import { ufSerie, getUFNearestBefore } from "@/lib/uf";
import Sidebar from "@/components/Sidebar";
import PartidaDetail from "@/components/PartidaDetail";

const allPartidas = getAllPartidas();
const UF_MIN_DATE = ufSerie[0]?.fecha ?? "2022-01-01";
const UF_MAX_DATE = ufSerie[ufSerie.length - 1]?.fecha ?? "2026-12-31";

export default function HomePage() {
  const [selected, setSelected] = useState<FlatPartida | null>(null);
  const [currency, setCurrency] = useState<Currency>("CLP");
  const [ufDate, setUfDate] = useState<string>("");

  const activeUF = useMemo(() => {
    if (!ufDate) return UF_OCT_2022;
    return getUFNearestBefore(ufDate)?.valor ?? UF_OCT_2022;
  }, [ufDate]);

  const activeEntry = useMemo(() => {
    if (!ufDate) return null;
    return getUFNearestBefore(ufDate) ?? null;
  }, [ufDate]);

  const ufChange = activeEntry
    ? ((activeEntry.valor - UF_OCT_2022) / UF_OCT_2022) * 100
    : 0;

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bp-bg)" }}>
      <Sidebar
        data={data}
        allPartidas={allPartidas}
        selected={selected}
        currency={currency}
        ufValue={activeUF}
        onSelect={setSelected}
      />

      <main className="flex-1 overflow-hidden flex flex-col min-w-0">
        {/* Toolbar */}
        <div
          className="flex items-center gap-3 px-6 py-3 shrink-0 flex-wrap"
          style={{
            background: "white",
            borderBottom: "1px solid var(--bp-border)",
            boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
          }}
        >
          {/* UF info pill */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span
              className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full"
              style={{ background: "rgba(0,180,216,0.1)", color: "var(--bp-primary)" }}
            >
              Base APU
            </span>
            <span className="text-xs font-mono" style={{ color: "var(--bp-muted)" }}>
              UF Oct 2022 = {UF_OCT_2022.toLocaleString("es-CL")}
            </span>

            {activeEntry && (
              <>
                <span style={{ color: "var(--bp-border)" }}>→</span>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full"
                  style={{ background: "rgba(99,102,241,0.1)", color: "#6366f1" }}
                >
                  {activeEntry.fecha}
                </span>
                <span className="text-xs font-mono" style={{ color: "var(--bp-muted)" }}>
                  {activeEntry.valor.toLocaleString("es-CL")}
                </span>
                <span
                  className="text-xs font-bold"
                  style={{ color: ufChange >= 0 ? "#ef4444" : "#10b981" }}
                >
                  {ufChange >= 0 ? "↑" : "↓"}{Math.abs(ufChange).toFixed(1)}%
                </span>
              </>
            )}
          </div>

          {/* Date picker */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium" style={{ color: "var(--bp-muted)" }}>Fecha UF</label>
            <div className="relative">
              <input
                type="date"
                value={ufDate}
                min={UF_MIN_DATE}
                max={UF_MAX_DATE}
                onChange={e => { setUfDate(e.target.value); if (e.target.value) setCurrency("UF"); }}
                className="text-xs rounded-lg px-3 py-1.5 outline-none transition-all pr-8"
                style={{
                  border: "1.5px solid var(--bp-border)",
                  color: "var(--bp-text)",
                  background: "white",
                }}
              />
              {ufDate && (
                <button
                  onClick={() => setUfDate("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-xs rounded-full w-4 h-4 flex items-center justify-center transition-colors"
                  style={{ color: "var(--bp-light)", background: "var(--bp-border-lt)" }}
                >✕</button>
              )}
            </div>
          </div>

          {/* CLP / UF toggle */}
          <div className="flex rounded-lg overflow-hidden" style={{ border: "1.5px solid var(--bp-border)" }}>
            {(["CLP", "UF"] as Currency[]).map((c) => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                className="px-4 py-1.5 text-xs font-semibold transition-all"
                style={currency === c
                  ? { background: "var(--bp-sidebar)", color: "white" }
                  : { background: "white", color: "var(--bp-muted)" }
                }
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {selected ? (
            <PartidaDetail partida={selected} currency={currency} ufValue={activeUF} ufDate={ufDate} />
          ) : (
            <EmptyState allPartidas={allPartidas} />
          )}
        </div>
      </main>
    </div>
  );
}

function EmptyState({ allPartidas }: { allPartidas: FlatPartida[] }) {
  const topPartidas = allPartidas.slice(0, 3);
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6 px-8">
      <div className="text-center">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
          style={{ background: "linear-gradient(135deg, var(--bp-primary) 0%, var(--bp-primary-dk) 100%)", boxShadow: "0 8px 28px rgba(0,180,216,0.3)" }}
        >
          📋
        </div>
        <h2 className="text-xl font-bold" style={{ color: "var(--bp-text)" }}>Selecciona una partida</h2>
        <p className="text-sm mt-1" style={{ color: "var(--bp-muted)" }}>
          Navega el árbol o busca para ver el precio unitario y desglose
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
        {[
          { label: "Total partidas", val: allPartidas.length, icon: "📦", color: "var(--bp-primary)", grad: "rgba(0,180,216,0.12)" },
          { label: "HITO 1", val: "Obras Prel.", icon: "🏗️", color: "#f59e0b", grad: "rgba(245,158,11,0.12)" },
          { label: "HITO 2", val: "Obra Gruesa", icon: "🧱", color: "#10b981", grad: "rgba(16,185,129,0.12)" },
        ].map(k => (
          <div
            key={k.label}
            className="rounded-2xl p-4 text-center relative overflow-hidden"
            style={{ background: "white", border: "1px solid var(--bp-border-lt)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)" }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg mx-auto mb-2"
              style={{ background: k.grad }}
            >
              {k.icon}
            </div>
            <p className="font-bold text-base" style={{ color: k.color }}>{k.val}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--bp-muted)" }}>{k.label}</p>
          </div>
        ))}
      </div>

      {/* Muestra partidas recientes */}
      <div className="w-full max-w-lg">
        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--bp-muted)" }}>
          Ejemplos de partidas
        </p>
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: "white", border: "1px solid var(--bp-border-lt)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)" }}
        >
          {topPartidas.map((p, i) => (
            <div
              key={p.id}
              className="px-4 py-3 flex items-center gap-3"
              style={{ borderBottom: i < topPartidas.length - 1 ? "1px solid var(--bp-border-lt)" : "none" }}
            >
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "var(--bp-primary)" }} />
              <p className="text-xs flex-1 leading-snug" style={{ color: "var(--bp-text)" }}>{p.actividad}</p>
              <p className="text-xs font-semibold font-mono" style={{ color: "var(--bp-primary)" }}>
                {p.precioUnitario.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
