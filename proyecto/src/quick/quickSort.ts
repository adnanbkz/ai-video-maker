// Episodio 2 del formato "ALGORITMO CON ANIMALES" (2026-11-10): Quick Sort (partición de Lomuto) con capibaras.
// Referencia de Adnan: Dcej0rHipgX (grúa + cajas, C, [5,2,8,1,7,3,6,4], contadores COMPARA/CAMBIA y frases cortas).
// Mismo motor que Bubble Sort (preparar() de ../bubble/algoritmos) + una "foto" por paso con lo que pinta el reel:
// rango activo, pivote, quién es menor/mayor que el pivote, contadores, variables y la frase de abajo.
import type { Algoritmo, Paso } from "../bubble/algoritmos";

export type InfoQ = {
  rango: [number, number] | null; // lo..hi activos (franja en la balsa)
  piv: number | null; // VALOR del pivote (corona dorada)
  menores: number[]; // valores ya vistos < p (placa turquesa)
  mayores: number[]; // valores ya vistos >= p (placa coral)
  nc: number; // comparaciones hechas
  ns: number; // intercambios hechos
  vars: string; // "lo=0 hi=7 i=0 j=3 p=4"
  frase: string;
};
export type PasoQ = Paso & { info: InfoQ };
export type AlgoritmoQ = Algoritmo & { pasos: PasoQ[]; comparacionesBurbuja: number };

const T_LINEA = 0.16;
const T_CMP = 0.32;
const T_SWAP = 0.56;

// cuántas comparaciones haría Bubble Sort (con salida temprana) con la misma lista: para la frase final
const burbuja = (inicial: number[]) => {
  const v = [...inicial];
  let c = 0;
  for (let i = 0; i < v.length - 1; i++) {
    let ok = true;
    for (let j = 0; j < v.length - i - 1; j++) {
      c++;
      if (v[j] > v[j + 1]) {
        [v[j], v[j + 1]] = [v[j + 1], v[j]];
        ok = false;
      }
    }
    if (ok) break;
  }
  return c;
};

export const quickSort = (inicial: number[]): AlgoritmoQ => {
  const codigo = [
    "def quick_sort(v, lo, hi):",
    "    if lo >= hi: return",
    "    p, i = v[hi], lo      # pivote",
    "    for j in range(lo, hi):",
    "        if v[j] < p:",
    "            v[i], v[j] = v[j], v[i]",
    "            i += 1",
    "    v[i], v[hi] = v[hi], v[i]",
    "    quick_sort(v, lo, i - 1)",
    "    quick_sort(v, i + 1, hi)",
    "v = [" + inicial.join(", ") + "]",
    "quick_sort(v, 0, len(v) - 1)",
    "print(v)",
  ];
  const v = [...inicial];
  const nb = burbuja(inicial);
  let info: InfoQ = { rango: null, piv: null, menores: [], mayores: [], nc: 0, ns: 0, vars: "", frase: "" };
  const pasos: PasoQ[] = [];
  const push = (p: Paso, cambios: Partial<InfoQ> = {}) => {
    info = { ...info, ...cambios };
    pasos.push({ ...p, info: { ...info, menores: [...info.menores], mayores: [...info.mayores] } });
  };
  let pasada = 0;
  const qs = (lo: number, hi: number) => {
    push({ linea: 1, dur: lo >= hi ? 0.32 : T_LINEA }, { vars: `lo=${lo}  hi=${hi}` });
    if (lo >= hi) {
      // un solo capibara en su trozo: ya está en su sitio
      if (lo === hi) pasos[pasos.length - 1].fijo = lo;
      return;
    }
    pasada++;
    const p = v[hi];
    let i = lo;
    push(
      { linea: 2, dur: pasada === 1 ? 1.0 : 0.55 },
      {
        rango: [lo, hi],
        piv: p,
        menores: [],
        mayores: [],
        vars: `lo=${lo}  hi=${hi}  i=${i}  p=${p}`,
        frase: pasada === 1 ? "El último es el pivote" : pasada === 2 ? "Lo mismo a cada lado" : info.frase,
      },
    );
    for (let j = lo; j < hi; j++) {
      push({ linea: 3, dur: 0.1 }, { vars: `lo=${lo}  hi=${hi}  i=${i}  j=${j}  p=${p}`, frase: pasada === 1 && j > lo ? "Los pequeños, a la izquierda" : info.frase });
      const menor = v[j] < p;
      push({ linea: 4, dur: T_CMP, cmp: [j, hi] }, { nc: info.nc + 1 });
      if (menor) {
        info.menores.push(v[j]);
        pasos[pasos.length - 1].info.menores = [...info.menores];
        if (i !== j) {
          [v[i], v[j]] = [v[j], v[i]];
          push({ linea: 5, dur: T_SWAP, swap: [i, j], cmp: [i, j] }, { ns: info.ns + 1 });
        } else push({ linea: 5, dur: 0.16 });
        i++;
        push({ linea: 6, dur: 0.12 }, { vars: `lo=${lo}  hi=${hi}  i=${i}  j=${j}  p=${p}` });
      } else {
        info.mayores.push(v[j]);
        pasos[pasos.length - 1].info.mayores = [...info.mayores];
      }
    }
    const fr = pasada === 1 ? "El pivote, a su sitio" : info.frase;
    if (i !== hi) {
      [v[i], v[hi]] = [v[hi], v[i]];
      push({ linea: 7, dur: T_SWAP + 0.1, swap: [i, hi], cmp: [i, hi], fijo: i }, { ns: info.ns + 1, frase: fr });
    } else push({ linea: 7, dur: 0.35, fijo: i }, { frase: fr });
    // fuera colores de la pasada: solo quedan los verdes
    push({ linea: 8, dur: T_LINEA }, { rango: null, piv: null, menores: [], mayores: [] });
    qs(lo, i - 1);
    push({ linea: 9, dur: T_LINEA }, { rango: null, piv: null, menores: [], mayores: [] });
    qs(i + 1, hi);
  };
  push({ linea: 10, dur: 0.6 });
  push({ linea: 11, dur: 0.3 });
  qs(0, v.length - 1);
  push({ linea: 12, dur: 3.8, fin: true }, { vars: "", frase: `Burbuja: ${nb} veces. Quick: ${info.nc}` });
  return { titulo: "Quick Sort", lenguaje: "Python", codigo, inicial, pasos, salida: "[" + v.join(", ") + "]", comparacionesBurbuja: nb };
};
