// Lo que NO se puede tapar en cada plano, en píxeles de 1080×1920 [izquierda, arriba, derecha, abajo]. Lo usa Revisa.
// Medido con MIDE=1 en escena.py y sobre las imágenes de prueba. El marco de las opciones sí va encima del jefe falso, a propósito.
import { T } from "./letra";

export const ZONAS: { nombre: string; a: number; b: number; r: [number, number, number, number] }[] = [
  { nombre: "móvil", a: T.grito, b: T.titulo_fuera, r: [196, 755, 905, 1920] },
  { nombre: "cara caída del jefe", a: T.opciones, b: T.cuelgas, r: [420, 745, 860, 985] },
  { nombre: "caras de Marta y Carlos", a: T.opciones, b: T.cuelgas, r: [240, 1010, 900, 1222] },
  { nombre: "caras de José y Paco", a: T.opciones, b: T.cuelgas, r: [240, 1335, 900, 1512] },
  { nombre: "lo de Hong Kong", a: T.hongkong, b: T.regla, r: [140, 280, 940, 1440] },
  { nombre: "la ficha del jefe", a: T.contesta + 0.15, b: T.llama, r: [140, 270, 940, 1110] },
  { nombre: "botón LLAMAR", a: T.contesta + 0.15, b: T.llama, r: [195, 1262, 885, 1490] },
  { nombre: "cara del jefe", a: T.coge, b: T.fin, r: [450, 340, 850, 880] },
  { nombre: "móvil del jefe y su mano", a: T.linterna, b: T.fin, r: [0, 470, 345, 770] },
  { nombre: "café", a: T.coge, b: T.congela, r: [715, 1000, 1060, 1175] },
  { nombre: "tu móvil", a: T.coge, b: T.fin, r: [142, 1440, 931, 1560] },
];
