"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { ufSerie, getUFByYearMonth, UF_BASE_DATE, UF_BASE_VALUE } from "@/lib/uf";
import type { UFEntry } from "@/lib/uf";

const MONTHS = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const DAYS_OF_WEEK = ["Lu","Ma","Mi","Ju","Vi","Sá","Do"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}
function getFirstDayOfWeek(year: number, month: number) {
  // 0=Sun, need Mon=0
  return (new Date(year, month - 1, 1).getDay() + 6) % 7;
}

function pctChange(current: number, base: number) {
  return ((current - base) / base) * 100;
}

const fmt = (n: number) =>
  n.toLocaleString("es-CL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtClp = (n: number) =>
  n.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

export default function UFPage() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const byYearMonth = useMemo(() => getUFByYearMonth(), []);

  const years = Object.keys(byYearMonth).map(Number).sort((a, b) => a - b);
  const monthEntries: UFEntry[] = byYearMonth[viewYear]?.[viewMonth] ?? [];
  const dayMap = new Map<number, UFEntry>(
    monthEntries.map((e) => [parseInt(e.fecha.split("-")[2]), e])
  );

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfWeek(viewYear, viewMonth);

  // Stats for current month
  const monthValues = monthEntries.map((e) => e.valor);
  const monthMin = monthValues.length ? Math.min(...monthValues) : 0;
  const monthMax = monthValues.length ? Math.max(...monthValues) : 0;
  const monthAvg = monthValues.length ? monthValues.reduce((a, b) => a + b, 0) / monthValues.length : 0;

  // Selected UF info
  const selectedEntry = selectedDate
    ? ufSerie.find((e) => e.fecha === selectedDate) ?? null
    : null;

  const prevMonth = () => {
    if (viewMonth === 1) { setViewYear(y => y - 1); setViewMonth(12); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 12) { setViewYear(y => y + 1); setViewMonth(1); }
    else setViewMonth(m => m + 1);
  };

  // Year summary
  const yearSummary = useMemo(() => {
    return years.map(y => {
      const entries = Object.values(byYearMonth[y] ?? {}).flat();
      if (!entries.length) return null;
      const vals = entries.map(e => e.valor);
      const first = entries[0];
      const last = entries[entries.length - 1];
      return {
        year: y,
        min: Math.min(...vals),
        max: Math.max(...vals),
        avg: vals.reduce((a, b) => a + b, 0) / vals.length,
        inicio: first.valor,
        fin: last.valor,
        cambio: pctChange(last.valor, first.valor),
      };
    }).filter(Boolean);
  }, [byYearMonth, years]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-3 flex items-center gap-4">
        <Link href="/" className="text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1">
          ← Volver a APU
        </Link>
        <h1 className="font-bold text-gray-900">Valor UF — 2022 a hoy</h1>
        <span className="text-xs text-gray-400 ml-auto">
          Fuente: mindicador.cl · {ufSerie.length} registros
        </span>
      </div>

      <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Calendar */}
        <div className="lg:col-span-2 space-y-4">

          {/* Month nav */}
          <div className="bg-white rounded-xl border p-4">
            <div className="flex items-center justify-between mb-4">
              <button onClick={prevMonth} className="p-1.5 hover:bg-gray-100 rounded text-gray-600">‹</button>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-gray-900">
                  {MONTHS[viewMonth - 1]} {viewYear}
                </span>
                <select
                  value={viewYear}
                  onChange={e => setViewYear(Number(e.target.value))}
                  className="text-xs border rounded px-1 py-0.5 text-gray-600"
                >
                  {years.map(y => <option key={y}>{y}</option>)}
                </select>
                <select
                  value={viewMonth}
                  onChange={e => setViewMonth(Number(e.target.value))}
                  className="text-xs border rounded px-1 py-0.5 text-gray-600"
                >
                  {MONTHS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
                </select>
              </div>
              <button onClick={nextMonth} className="p-1.5 hover:bg-gray-100 rounded text-gray-600">›</button>
            </div>

            {/* Stats bar */}
            {monthValues.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
                {[
                  { label: "Mín mes", val: monthMin, color: "text-blue-600" },
                  { label: "Promedio", val: monthAvg, color: "text-gray-700" },
                  { label: "Máx mes", val: monthMax, color: "text-red-600" },
                ].map(s => (
                  <div key={s.label} className="bg-gray-50 rounded-lg p-2 text-center">
                    <p className="text-gray-400">{s.label}</p>
                    <p className={`font-semibold ${s.color}`}>{fmt(s.val)}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-1">
              {DAYS_OF_WEEK.map(d => (
                <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                const entry = dayMap.get(day);
                const dateStr = `${viewYear}-${String(viewMonth).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
                const isSelected = selectedDate === dateStr;
                const isBase = dateStr === UF_BASE_DATE;
                const isToday = dateStr === today.toISOString().slice(0,10);
                const chg = entry ? pctChange(entry.valor, UF_BASE_VALUE) : null;

                return (
                  <button
                    key={day}
                    onClick={() => entry && setSelectedDate(isSelected ? null : dateStr)}
                    disabled={!entry}
                    className={`
                      relative flex flex-col items-center justify-center rounded-lg py-1.5 px-0.5 text-center transition-colors
                      ${!entry ? "opacity-20 cursor-default" : "cursor-pointer hover:bg-blue-50"}
                      ${isSelected ? "bg-blue-600 text-white hover:bg-blue-600" : ""}
                      ${isBase && !isSelected ? "ring-2 ring-amber-400" : ""}
                      ${isToday && !isSelected ? "ring-2 ring-emerald-400" : ""}
                    `}
                  >
                    <span className={`text-xs font-medium ${isSelected ? "text-white" : "text-gray-700"}`}>
                      {day}
                    </span>
                    {entry && (
                      <>
                        <span className={`text-[10px] font-mono leading-none mt-0.5 ${isSelected ? "text-blue-100" : "text-gray-500"}`}>
                          {fmt(entry.valor)}
                        </span>
                        {chg !== null && (
                          <span className={`text-[9px] leading-none mt-0.5 font-medium ${
                            isSelected ? "text-blue-200"
                            : chg > 0 ? "text-red-400" : chg < 0 ? "text-green-500" : "text-gray-400"
                          }`}>
                            {chg >= 0 ? "+" : ""}{chg.toFixed(1)}%
                          </span>
                        )}
                      </>
                    )}
                    {isBase && !isSelected && (
                      <span className="absolute -top-1 -right-1 text-[8px] bg-amber-400 text-white rounded-full px-1">APU</span>
                    )}
                    {isToday && !isSelected && (
                      <span className="absolute -top-1 -right-1 text-[8px] bg-emerald-400 text-white rounded-full px-1">hoy</span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-gray-400 mt-3 text-center">
              <span className="inline-block w-3 h-3 bg-amber-400 rounded-full mr-1 align-middle" /> Base APU (1 Oct 2022)
              <span className="inline-block w-3 h-3 bg-emerald-400 rounded-full mx-1 ml-3 align-middle" /> Hoy
              · % cambio respecto a UF base APU
            </p>
          </div>

          {/* Year summary table */}
          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="px-4 py-3 border-b">
              <h2 className="font-semibold text-sm text-gray-800">Resumen anual</h2>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase">
                <tr>
                  {["Año","Inicio","Fin","Mín","Máx","Promedio","Variación"].map(h => (
                    <th key={h} className="px-3 py-2 text-right first:text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {yearSummary.map(s => s && (
                  <tr key={s.year} className={`border-t hover:bg-gray-50 ${s.year === 2022 ? "bg-amber-50" : ""}`}>
                    <td className="px-3 py-2 font-semibold text-gray-700">{s.year}</td>
                    <td className="px-3 py-2 text-right font-mono text-gray-600">{fmt(s.inicio)}</td>
                    <td className="px-3 py-2 text-right font-mono text-gray-600">{fmt(s.fin)}</td>
                    <td className="px-3 py-2 text-right font-mono text-blue-600">{fmt(s.min)}</td>
                    <td className="px-3 py-2 text-right font-mono text-red-500">{fmt(s.max)}</td>
                    <td className="px-3 py-2 text-right font-mono text-gray-700">{fmt(s.avg)}</td>
                    <td className={`px-3 py-2 text-right font-semibold ${s.cambio > 0 ? "text-red-500" : "text-green-600"}`}>
                      {s.cambio >= 0 ? "+" : ""}{s.cambio.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel lateral */}
        <div className="space-y-4">

          {/* UF base referencia */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-xs text-amber-700 font-medium mb-1">Base APU — 1 Oct 2022</p>
            <p className="text-2xl font-bold text-amber-800">{fmt(UF_BASE_VALUE)}</p>
            <p className="text-xs text-amber-600 mt-1">Precio de referencia del catálogo</p>
          </div>

          {/* Fecha seleccionada */}
          {selectedEntry ? (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-xs text-blue-700 font-medium mb-1">
                Fecha seleccionada — {selectedEntry.fecha}
              </p>
              <p className="text-2xl font-bold text-blue-800">{fmt(selectedEntry.valor)}</p>
              <div className="mt-2 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-blue-600">Diferencia vs base</span>
                  <span className={`font-semibold ${selectedEntry.valor > UF_BASE_VALUE ? "text-red-600" : "text-green-600"}`}>
                    {selectedEntry.valor > UF_BASE_VALUE ? "+" : ""}{fmt(selectedEntry.valor - UF_BASE_VALUE)} CLP
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-600">Variación %</span>
                  <span className={`font-semibold ${selectedEntry.valor > UF_BASE_VALUE ? "text-red-600" : "text-green-600"}`}>
                    {pctChange(selectedEntry.valor, UF_BASE_VALUE) >= 0 ? "+" : ""}
                    {pctChange(selectedEntry.valor, UF_BASE_VALUE).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-xl p-4 text-center text-gray-400">
              <p className="text-2xl mb-1">📅</p>
              <p className="text-xs">Haz click en un día del calendario para ver el detalle y comparar precios</p>
            </div>
          )}

          {/* Ejemplos de conversión */}
          {selectedEntry && (
            <div className="bg-white rounded-xl border p-4">
              <p className="text-xs font-semibold text-gray-700 mb-3">Equivalencia de 1 UF en CLP</p>
              <div className="space-y-2 text-xs">
                {[
                  { label: "Oct 2022 (base APU)", val: UF_BASE_VALUE, color: "text-amber-700" },
                  { label: selectedEntry.fecha, val: selectedEntry.valor, color: "text-blue-700" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between items-center">
                    <span className="text-gray-500">{r.label}</span>
                    <span className={`font-mono font-semibold ${r.color}`}>{fmtClp(r.val)}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2">
                  <p className="text-gray-500 mb-1">Factor de actualización</p>
                  <p className="font-mono text-lg font-bold text-gray-800 text-center">
                    ×{(selectedEntry.valor / UF_BASE_VALUE).toFixed(4)}
                  </p>
                  <p className="text-gray-400 text-center text-[10px] mt-0.5">
                    (multiplica cualquier precio APU por este factor)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Hoy */}
          {(() => {
            const hoyEntry = ufSerie.find(e => e.fecha === today.toISOString().slice(0,10))
              ?? ufSerie.filter(e => e.fecha <= today.toISOString().slice(0,10)).at(-1);
            if (!hoyEntry) return null;
            return (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <p className="text-xs text-emerald-700 font-medium mb-1">UF hoy — {hoyEntry.fecha}</p>
                <p className="text-2xl font-bold text-emerald-800">{fmt(hoyEntry.valor)}</p>
                <p className={`text-xs font-semibold mt-1 ${hoyEntry.valor > UF_BASE_VALUE ? "text-red-600" : "text-green-600"}`}>
                  {pctChange(hoyEntry.valor, UF_BASE_VALUE) >= 0 ? "+" : ""}
                  {pctChange(hoyEntry.valor, UF_BASE_VALUE).toFixed(2)}% vs base APU
                </p>
              </div>
            );
          })()}

          <Link
            href="/"
            className="block text-center text-xs text-blue-600 hover:underline"
          >
            ← Ir al catálogo de partidas →
          </Link>
        </div>
      </div>
    </div>
  );
}
