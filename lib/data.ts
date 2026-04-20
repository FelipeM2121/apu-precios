import rawData from "@/app/apu-data.json";
import type { APUData, FlatPartida } from "./types";

export const data = rawData as APUData;

export function getAllPartidas(): FlatPartida[] {
  const result: FlatPartida[] = [];
  let idx = 0;
  data.hitos.forEach((hito) => {
    hito.capitulos.forEach((cap) => {
      cap.subcapitulos.forEach((sub) => {
        sub.partidas.forEach((partida) => {
          result.push({
            ...partida,
            id: String(idx++),
            hitoNombre: hito.nombre,
            capNombre: cap.nombre,
            subNombre: sub.nombre,
          });
        });
      });
    });
  });
  return result;
}
