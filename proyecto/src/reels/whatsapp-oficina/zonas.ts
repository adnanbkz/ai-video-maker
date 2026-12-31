// Lo que ningún texto puede tapar: [x0, y0, x1, y1] sobre 1080×1920, entre dos segundos. Lo comprueba Revisa.tsx. Medido con MIDE=1 en las dos escenas.
import { PALABRAS, T } from "./letra";
const CERCA = PALABRAS.find((p) => p.toma === "j1" && p.w.includes("Que"))!.s; // aquí la cámara se va hacia José
export const ZONAS: { nombre: string; a: number; b: number; r: [number, number, number, number] }[] = [
  { nombre: "monitor", a: 0, b: T.corte_cama, r: [275, 736, 1050, 1205] },
  { nombre: "capucha", a: 0, b: T.corte_cama, r: [0, 1005, 430, 1700] },
  { nombre: "chat del móvil", a: T.corte_cama, b: T.opciones, r: [216, 700, 870, 1330] },
  { nombre: "chat del móvil", a: T.opciones, b: T.corte_jose, r: [216, 742, 870, 1372] },
  { nombre: "pulgar derecho", a: T.opciones, b: T.menu - 0.5, r: [690, 1560, 1080, 1920] },
  { nombre: "monitor de José", a: T.corte_jose, b: T.fuera + 0.4, r: [440, 600, 1080, 1030] },
  { nombre: "cara de José", a: T.corte_jose, b: CERCA, r: [40, 600, 360, 960] },
  { nombre: "SESIÓN CERRADA", a: T.fuera + 0.4, b: CERCA, r: [560, 640, 1080, 1000] },
  { nombre: "etiqueta OFICINA", a: T.corte_jose, b: CERCA, r: [330, 1200, 670, 1350] },
  { nombre: "cara y manos de José", a: CERCA, b: T.corte_cama2, r: [60, 600, 980, 1010] },
  { nombre: "chat y botón rojo", a: T.corte_cama2, b: T.vuelve, r: [192, 636, 890, 1330] },
  { nombre: "aviso y botón", a: T.vuelve, b: T.congela, r: [192, 588, 890, 1245] },
  { nombre: "pulgar derecho", a: T.vuelve + 0.8, b: T.congela, r: [690, 1210, 1080, 1410] },
];
