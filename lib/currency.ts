export const UF_OCT_2022 = 34446.46;

export type Currency = "CLP" | "UF";

/**
 * Convierte un precio CLP (base Oct 2022) a la moneda/fecha solicitada.
 *
 * Lógica:
 *   1. Fija el valor en UF usando la base APU:  ufQty = clp / UF_OCT_2022
 *   2. UF mode  → muestra ufQty  (no cambia con la fecha)
 *   3. CLP mode → muestra ufQty × selectedUF  (CLP actualizado a la fecha)
 *      Si selectedUF === UF_OCT_2022 muestra el CLP original.
 */
export function formatPrice(value: number, currency: Currency, selectedUF = UF_OCT_2022): string {
  const ufQty = value / UF_OCT_2022; // valor fijo en UF

  if (currency === "UF") {
    return "UF " + ufQty.toLocaleString("es-CL", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  }

  // CLP: si hay fecha distinta, actualizar multiplicando por la UF de esa fecha
  const clp = selectedUF !== UF_OCT_2022 ? ufQty * selectedUF : value;
  return clp.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
}

/** Retorna el CLP actualizado a una fecha dada (ufQty × ufSelected) */
export function updatedCLP(value: number, selectedUF: number): number {
  return (value / UF_OCT_2022) * selectedUF;
}

/** Retorna el valor en UF fijo del item (siempre con base Oct 2022) */
export function toUF(value: number): number {
  return value / UF_OCT_2022;
}
