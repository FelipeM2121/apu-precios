"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import type { APUData, FlatPartida } from "@/lib/types";
import { formatPrice, type Currency } from "@/lib/currency";

interface Props {
  data: APUData;
  currency: Currency;
  ufValue: number;
  allPartidas: FlatPartida[];
  selected: FlatPartida | null;
  onSelect: (p: FlatPartida) => void;
}

export default function Sidebar({ data, allPartidas, selected, currency, ufValue, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [openHitos, setOpenHitos] = useState<Set<string>>(new Set([data.hitos[0]?.item]));
  const [openCaps, setOpenCaps] = useState<Set<string>>(new Set());
  const [openSubs, setOpenSubs] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();
    return allPartidas.filter(
      (p) =>
        p.actividad.toLowerCase().includes(q) ||
        p.capNombre.toLowerCase().includes(q) ||
        p.subNombre.toLowerCase().includes(q)
    );
  }, [query, allPartidas]);

  const toggle = (set: Set<string>, key: string, setter: (s: Set<string>) => void) => {
    const n = new Set(set);
    if (n.has(key)) n.delete(key);
    else n.add(key);
    setter(n);
  };

  return (
    <aside
      className="w-72 flex-shrink-0 flex flex-col h-full"
      style={{ background: "var(--bp-sidebar)", boxShadow: "4px 0 24px rgba(0,0,0,0.18)" }}
    >
      {/* Logo / Header */}
      <div className="px-5 py-5 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.8px] uppercase" style={{ color: "var(--bp-primary)" }}>
              Chile · Oct 2022
            </p>
            <h1 className="text-white font-bold text-base leading-tight mt-0.5">
              APU Precios Unitarios
            </h1>
          </div>
          <Link
            href="/uf"
            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all"
            style={{ background: "rgba(0,180,216,0.15)", color: "var(--bp-primary)" }}
          >
            📅 UF
          </Link>
        </div>

        {/* Search */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "var(--bp-light)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
          <input
            placeholder="Buscar partida..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-lg outline-none transition-all"
            style={{
              background: "rgba(255,255,255,0.07)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
            onFocus={e => (e.target.style.borderColor = "var(--bp-primary)")}
            onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.12)")}
          />
        </div>

        {/* Stats pills */}
        <div className="flex gap-2 mt-3">
          {[
            { label: "Partidas", val: allPartidas.length },
            { label: "Capítulos", val: data.hitos.reduce((s, h) => s + h.capitulos.length, 0) },
          ].map(s => (
            <div key={s.label} className="flex-1 rounded-lg px-2 py-1.5 text-center" style={{ background: "rgba(255,255,255,0.06)" }}>
              <p className="text-white font-bold text-sm">{s.val}</p>
              <p className="text-[10px]" style={{ color: "var(--bp-light)" }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto py-2">
        {filtered ? (
          filtered.length === 0 ? (
            <p className="px-5 py-4 text-xs" style={{ color: "var(--bp-light)" }}>Sin resultados para &quot;{query}&quot;</p>
          ) : (
            <div>
              <p className="px-5 py-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--bp-light)" }}>
                {filtered.length} resultados
              </p>
              {filtered.map((p) => (
                <PartidaRow key={p.id} partida={p} selected={selected} currency={currency} ufValue={ufValue} onSelect={onSelect} />
              ))}
            </div>
          )
        ) : (
          data.hitos.map((hito) => (
            <div key={hito.item}>
              {/* HITO */}
              <div
                role="button" tabIndex={0}
                onClick={() => toggle(openHitos, hito.item, setOpenHitos)}
                onKeyDown={e => e.key === "Enter" && toggle(openHitos, hito.item, setOpenHitos)}
                style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", cursor: "pointer", background: "rgba(0,180,216,0.1)" }}
              >
                <span style={{ fontSize: "10px", color: "var(--bp-primary)", flexShrink: 0 }}>
                  {openHitos.has(hito.item) ? "▾" : "▸"}
                </span>
                <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--bp-primary)", wordBreak: "break-word" }}>
                  {hito.item}. {hito.nombre}
                </span>
              </div>

              {openHitos.has(hito.item) && hito.capitulos.map((cap) => {
                const capKey = `${hito.item}-${cap.item}`;
                return (
                  <div key={capKey}>
                    <div
                      role="button" tabIndex={0}
                      onClick={() => toggle(openCaps, capKey, setOpenCaps)}
                      onKeyDown={e => e.key === "Enter" && toggle(openCaps, capKey, setOpenCaps)}
                      style={{ display: "flex", alignItems: "flex-start", gap: "8px", padding: "8px 16px 8px 28px", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                    >
                      <span style={{ fontSize: "9px", color: "var(--bp-light)", flexShrink: 0, marginTop: "2px" }}>
                        {openCaps.has(capKey) ? "▾" : "▸"}
                      </span>
                      <span style={{ fontSize: "12px", fontWeight: 600, color: "rgba(255,255,255,0.85)", wordBreak: "break-word", lineHeight: "1.4" }}>
                        {cap.item} {cap.nombre}
                      </span>
                    </div>

                    {openCaps.has(capKey) && cap.subcapitulos.map((sub) => {
                      const subKey = `${capKey}-${sub.item}`;
                      return (
                        <div key={subKey}>
                          <div
                            role="button" tabIndex={0}
                            onClick={() => toggle(openSubs, subKey, setOpenSubs)}
                            onKeyDown={e => e.key === "Enter" && toggle(openSubs, subKey, setOpenSubs)}
                            style={{ display: "flex", alignItems: "flex-start", gap: "6px", padding: "6px 16px 6px 40px", cursor: "pointer" }}
                          >
                            <span style={{ fontSize: "9px", color: "var(--bp-light)", flexShrink: 0, marginTop: "2px" }}>
                              {openSubs.has(subKey) ? "▾" : "▸"}
                            </span>
                            <span style={{ fontSize: "11px", color: "var(--bp-light)", flex: 1, wordBreak: "break-word", lineHeight: "1.4" }}>
                              {sub.nombre}
                            </span>
                            <span style={{ flexShrink: 0, fontSize: "10px", padding: "1px 6px", borderRadius: "99px", background: "rgba(255,255,255,0.08)", color: "var(--bp-light)" }}>
                              {sub.partidas.length}
                            </span>
                          </div>

                          {openSubs.has(subKey) && sub.partidas.map((partida, pi) => {
                            const flatP = allPartidas.find(
                              fp => fp.actividad === partida.actividad && fp.subNombre === sub.nombre
                            );
                            if (!flatP) return null;
                            return (
                              <PartidaRow key={pi} partida={flatP} selected={selected} currency={currency} ufValue={ufValue} onSelect={onSelect} indent />
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

function PartidaRow({ partida, selected, currency, ufValue, onSelect, indent }: {
  partida: FlatPartida;
  selected: FlatPartida | null;
  currency: Currency;
  ufValue: number;
  onSelect: (p: FlatPartida) => void;
  indent?: boolean;
}) {
  const isActive = selected?.id === partida.id;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(partida)}
      onKeyDown={e => e.key === "Enter" && onSelect(partida)}
      style={{
        display: "block",
        width: "100%",
        textAlign: "left",
        cursor: "pointer",
        paddingLeft: indent ? "3rem" : "1.25rem",
        paddingRight: "1rem",
        paddingTop: "0.5rem",
        paddingBottom: "0.5rem",
        background: isActive ? "rgba(0,180,216,0.18)" : "transparent",
        borderLeft: isActive ? "3px solid var(--bp-primary)" : "3px solid transparent",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        transition: "background 0.15s",
      }}
    >
      <div
        style={{
          fontSize: "11px",
          lineHeight: "1.4",
          wordBreak: "break-word",
          whiteSpace: "normal",
          color: isActive ? "white" : "rgba(255,255,255,0.82)",
        }}
      >
        {partida.actividad}
      </div>
      <div style={{ marginTop: "2px", fontSize: "11px", fontWeight: 600, color: isActive ? "var(--bp-primary-lt)" : "var(--bp-primary)" }}>
        {formatPrice(partida.precioUnitario, currency, ufValue)}
        <span style={{ fontWeight: 400, marginLeft: "4px", fontSize: "10px", color: "var(--bp-light)" }}>
          / {partida.unidad}
        </span>
      </div>
    </div>
  );
}
