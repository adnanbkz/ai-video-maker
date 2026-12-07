import { preparar } from "../src/bubble/algoritmos";
import { quickSort } from "../src/quick/quickSort";
const A = quickSort([5, 2, 8, 1, 7, 3, 6, 4]);
const P = preparar(A, 0.5);
const ev = A.pasos.map((p, i) => ({ t: P.starts[i], dur: p.dur, linea: p.linea, cmp: !!p.cmp, swap: !!p.swap, fijo: p.fijo !== undefined, fin: !!p.fin, piv: p.linea === 2 && !!p.info.piv }));
console.log(JSON.stringify({ total: P.total, ev, nc: A.pasos[A.pasos.length - 1].info.nc, ns: A.pasos[A.pasos.length - 1].info.ns, nb: A.comparacionesBurbuja }));
