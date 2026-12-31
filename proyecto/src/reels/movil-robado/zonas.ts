// Lo que NO se puede tapar en cada plano, en píxeles de 1080×1920 [izquierda, arriba, derecha, abajo]. Medido con MIDE=1 en dormitorio.py. Lo usa Revisa.
import { T } from "./letra";

export const ZONAS: { nombre: string; a: number; b: number; r: [number, number, number, number] }[] = [
  { nombre: "mano y cable", a: 0, b: T.gancho_fin, r: [400, 612, 1040, 905] },
  { nombre: "hueco del móvil", a: 0, b: T.gancho_fin, r: [420, 905, 692, 1424] },
  { nombre: "la nota", a: T.nota, b: T.opciones - 0.3, r: [45, 440, 990, 960] },
  { nombre: "bulto y resplandor", a: T.crono, b: T.respuesta, r: [620, 960, 1040, 1400] },
  { nombre: "la web de Android", a: T.android + 0.7, b: T.iphone, r: [42, 465, 886, 945] },
  { nombre: "la web de Apple", a: T.iphone + 0.5, b: T.activa, r: [42, 429, 981, 956] },
  { nombre: "ACTÍVALO HOY", a: T.activa + 0.4, b: T.lista - 0.2, r: [45, 421, 1030, 977] },
  { nombre: "cara del gato, lejos", a: T.pastilla, b: T.pastilla_fin, r: [395, 480, 808, 866] },
  { nombre: "orejas del gato, lejos", a: T.pastilla, b: T.pastilla_fin, r: [444, 344, 790, 480] },
  { nombre: "cara del gato", a: T.ex_escribe, b: T.congela, r: [357, 248, 844, 690] },
  { nombre: "mensaje de tu ex", a: T.ex_escribe, b: T.congela, r: [270, 890, 640, 1240] },
  { nombre: "ojos del gato, congelado", a: T.congela + 0.7, b: T.fin, r: [405, 452, 802, 548] },
];
