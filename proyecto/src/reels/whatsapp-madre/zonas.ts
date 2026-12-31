// Lo que NO se puede tapar en cada momento, en píxeles de 1080×1920 [izquierda, arriba, derecha, abajo]. Sale de MIDE=1 en escena.py. Lo usa Revisa.
import { T } from "./letra";

export const ZONAS: { nombre: string; a: number; b: number; r: [number, number, number, number] }[] = [
  { nombre: "chat de mamá", a: 0, b: T.regla, r: [205, 790, 890, 1490] },
  { nombre: "torre, enfocándose", a: T.foco - 0.2, b: T.foco + 0.1, r: [280, 240, 572, 1130] },
  { nombre: "torre de táperes", a: T.foco + 0.1, b: T.fin, r: [108, 240, 492, 1314] },
  { nombre: "la llamada", a: T.foco + 0.6, b: T.fin, r: [508, 960, 1040, 1500] },
];
