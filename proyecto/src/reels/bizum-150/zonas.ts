// Lo que NO se puede tapar en cada plano, en píxeles de 1080×1920 [izquierda, arriba, derecha, abajo]. Lo usa Revisa.
import { T } from "./letra";

export const ZONAS: { nombre: string; a: number; b: number; r: [number, number, number, number] }[] = [
  { nombre: "móvil", a: 0, b: T.lees, r: [200, 835, 880, 1900] },
  { nombre: "tarjeta", a: T.lees + 0.95, b: T.rechaza1 + 0.45, r: [60, 725, 1020, 1660] }, // la cámara ha entrado: por encima de la tarjeta solo hay fondo azul
  { nombre: "móvil", a: T.entrado + 0.25, b: T.ding + 0.5, r: [200, 1015, 880, 1900] },
  { nombre: "móvil de José", a: T.ding + 1.35, b: T.corte_jose, r: [40, 1022, 540, 1700] },
  { nombre: "vaso de José", a: T.ding + 1.35, b: T.corte_jose, r: [540, 300, 1000, 895] },
  { nombre: "pirámide", a: T.corte_jose, b: T.fin, r: [130, 640, 760, 1345] },
  { nombre: "monitor y José", a: T.corte_jose, b: T.fin, r: [60, 235, 1040, 640] },
];
