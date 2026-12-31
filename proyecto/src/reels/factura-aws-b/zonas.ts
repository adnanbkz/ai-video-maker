// Lo que NO se puede tapar en cada plano, en píxeles de 1080×1920 [izquierda, arriba, derecha, abajo], ya con el zoom que pone FacturaAwsB.
// Lo usa Revisa. El marco de opciones, la lista (sobre el teclado) y la pregunta final sí van encima de la imagen, a propósito.
import { T } from "./letra";

export const ZONAS: { nombre: string; a: number; b: number; r: [number, number, number, number] }[] = [
  { nombre: "móvil en la mano", a: T.aviso, b: T.corte_mapa, r: [490, 60, 1040, 1075] },
  { nombre: "pantalla del portátil", a: T.cientos + 0.7, b: T.opciones, r: [15, 280, 1065, 870] },
  { nombre: "pantalla del portátil", a: T.anula, b: T.corte_jose, r: [15, 280, 1065, 870] },
  { nombre: "monitor de José", a: T.aterriza, b: T.pregunta, r: [26, 336, 508, 631] },
  { nombre: "cara de José", a: T.aterriza, b: T.fin, r: [788, 435, 968, 643] },
  { nombre: "barba de 2054", a: T.salto_2054, b: T.fin, r: [740, 560, 980, 850] },
];
