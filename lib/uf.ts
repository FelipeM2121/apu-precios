import rawUf from "@/app/uf-data.json";

export interface UFEntry {
  fecha: string;
  valor: number;
}

export const ufSerie: UFEntry[] = rawUf as UFEntry[];

// Build a lookup map { "2022-01-01": 30996.73 }
const ufMap = new Map<string, number>(ufSerie.map((e) => [e.fecha, e.valor]));

export function getUF(fecha: string): number | undefined {
  return ufMap.get(fecha);
}

// Find nearest available UF on or before a given date
export function getUFNearestBefore(fecha: string): UFEntry | undefined {
  const sorted = ufSerie; // already sorted asc
  let result: UFEntry | undefined;
  for (const e of sorted) {
    if (e.fecha <= fecha) result = e;
    else break;
  }
  return result;
}

// Group by year → month → entries
export function getUFByYearMonth(): Record<number, Record<number, UFEntry[]>> {
  const out: Record<number, Record<number, UFEntry[]>> = {};
  for (const e of ufSerie) {
    const [y, m] = e.fecha.split("-").map(Number);
    if (!out[y]) out[y] = {};
    if (!out[y][m]) out[y][m] = [];
    out[y][m].push(e);
  }
  return out;
}

export const UF_BASE_DATE = "2022-10-01"; // Referencia APU
export const UF_BASE_VALUE = 34271.85;    // UF 1 oct 2022 (valor exacto)
