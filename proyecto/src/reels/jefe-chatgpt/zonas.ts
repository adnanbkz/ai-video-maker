// Lo que NO se puede tapar en cada plano, en píxeles de 1080×1920 [izquierda, arriba, derecha, abajo]. Sale de MIDE=1 en escena.py y, lo demás, medido
// sobre el fotograma. Lo usa Revisa.
import { T } from "./letra";

export const ZONAS: { nombre: string; a: number; b: number; r: [number, number, number, number] }[] = [
  { nombre: "cara del jefe", a: 0.5, b: T.silla, r: [362, 612, 678, 1034] },
  { nombre: "TUS COSAS", a: 0.5, b: T.silla, r: [195, 1210, 880, 1392] },
  { nombre: "pantalla del nuevo", a: T.silla + 0.7, b: T.papel - 0.2, r: [225, 640, 860, 1050] },
  { nombre: "cara del jefe", a: T.crono, b: T.respuesta, r: [366, 757, 668, 1177] },
  { nombre: "BAJA VOLUNTARIA", a: T.crono, b: T.regla, r: [149, 1183, 922, 1482] },
  { nombre: "mano con el boli", a: T.crono, b: T.respuesta, r: [753, 1135, 1080, 1464] },
  { nombre: "cara del jefe", a: T.regla, b: T.regla_fin, r: [423, 757, 710, 1147] },
  { nombre: "CARTA DE DESPIDO", a: T.regla + 0.5, b: T.regla_fin, r: [100, 1177, 905, 1483] },
  { nombre: "pantalla del banco", a: T.banco + 1, b: T.mirilla, r: [131, 876, 950, 1387] },
  { nombre: "el jefe corriendo", a: T.telefonos, b: T.mirilla, r: [200, 210, 1000, 690] },
  { nombre: "cara en la mirilla", a: T.vacaciones, b: T.ojo, r: [350, 398, 665, 793] },
  { nombre: "MIS COSAS", a: T.vacaciones, b: T.ojo, r: [285, 923, 800, 1233] },
];
