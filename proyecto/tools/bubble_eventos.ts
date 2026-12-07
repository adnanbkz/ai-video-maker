import { bubbleSort, preparar } from "../src/bubble/algoritmos";
const A = bubbleSort([7, 4, 2, 1, 8, 3, 6, 5]);
const P = preparar(A, 0.5);
const ev = A.pasos.map((p, i) => ({ t: P.starts[i], dur: p.dur, linea: p.linea, cmp: !!p.cmp, swap: !!p.swap, fijo: p.fijo !== undefined, fin: !!p.fin }));
console.log(JSON.stringify({ total: P.total, ev }));
