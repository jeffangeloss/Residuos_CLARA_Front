import type { GrupoCompatibilidad, Veredicto } from "./tipos";

export const PARES_PROHIBIDOS: {
  a: string;
  b: string;
  consecuencia: string;
}[] = [
  { a: "ÁCIDOS", b: "BASES", consecuencia: "Neutralización violenta, calor y salpicaduras" },
  { a: "ÁCIDOS", b: "CIANULOS", consecuencia: "Libera gas cianhídrico (HCN), letal" },
  { a: "ÁCIDOS", b: "SULFUROS", consecuencia: "Libera sulfuro de hidrógeno (H2S), tóxico" },
  { a: "ÁCIDOS", b: "METALES PESADOS", consecuencia: "Genera hidrógeno inflamable y moviliza metales" },
  { a: "OXIDANTES", b: "INFLAMABLES", consecuencia: "Reacción exotérmica violenta o ignición" },
];
