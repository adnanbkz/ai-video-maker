// Formato "ALGORITMO CON ANIMALES" (2026-11-08, referencia DeDIsGtEhOK: pingüinos con Bubble Sort).
// Cada algoritmo da: título, lenguaje, líneas de código y una TRAZA de pasos. El reel solo reproduce la traza,
// así que para otro algoritmo (Quick Sort, Merge Sort, Selection…) basta con añadir aquí su función.
//
// Paso: qué línea se ilumina, cuánto dura y, si toca, qué dos posiciones se comparan o se intercambian.

export type Paso = {
  linea: number; // índice de la línea de código iluminada
  dur: number; // segundos
  cmp?: [number, number]; // posiciones comparadas (anillos dorados)
  swap?: [number, number]; // posiciones que se intercambian (salto)
  fijo?: number; // posición que queda ya en su sitio (placa verde)
  fin?: boolean; // array ordenado: consola + fiesta
};

export type Algoritmo = {
  titulo: string;
  lenguaje: string;
  codigo: string[];
  inicial: number[];
  pasos: Paso[];
  salida: string;
};

// tiempos del ritmo (ajustados para ~24 s como la referencia)
const T_LINEA = 0.22;
const T_CMP = 0.3;
const T_SWAP = 0.55;

export const bubbleSort = (inicial: number[]): Algoritmo => {
  const codigo = [
    "v = [" + inicial.join(", ") + "]",
    "n = len(v)",
    "for i in range(n - 1):",
    "    ok = True",
    "    for j in range(n - i - 1):",
    "        if v[j] > v[j + 1]:",
    "            v[j], v[j + 1] = v[j + 1], v[j]",
    "            ok = False",
    "    if ok:",
    "        break",
    "print(v)",
  ];
  const v = [...inicial];
  const n = v.length;
  const pasos: Paso[] = [
    { linea: 0, dur: 0.7 },
    { linea: 1, dur: 0.35 },
  ];
  for (let i = 0; i < n - 1; i++) {
    pasos.push({ linea: 2, dur: T_LINEA });
    pasos.push({ linea: 3, dur: T_LINEA });
    let ok = true;
    for (let j = 0; j < n - i - 1; j++) {
      pasos.push({ linea: 4, dur: 0.1 });
      pasos.push({ linea: 5, dur: T_CMP, cmp: [j, j + 1] });
      if (v[j] > v[j + 1]) {
        [v[j], v[j + 1]] = [v[j + 1], v[j]];
        pasos.push({ linea: 6, dur: T_SWAP, swap: [j, j + 1], cmp: [j, j + 1] });
        pasos.push({ linea: 7, dur: 0.1 });
        ok = false;
      }
    }
    pasos.push({ linea: 8, dur: T_LINEA, fijo: ok ? undefined : n - i - 1 });
    if (ok) {
      pasos.push({ linea: 9, dur: 0.45 });
      break;
    }
  }
  pasos.push({ linea: 10, dur: 3.6, fin: true });
  return { titulo: "Bubble Sort", lenguaje: "Python", codigo, inicial, pasos, salida: "[" + v.join(", ") + "]" };
};

// estado en el instante t: orden actual de los valores, paso activo y progreso dentro del paso
export type Estado = {
  orden: number[]; // orden ANTES del paso activo
  paso: Paso;
  idx: number;
  u: number; // 0..1 dentro del paso
  t0: number; // inicio del paso
  fijos: Set<number>; // valores ya colocados
  tFin: number; // cuándo empieza el final (fin)
};

export const preparar = (a: Algoritmo, inicio: number) => {
  const starts: number[] = [];
  const ordenes: number[][] = [];
  const fijosAntes: number[][] = [];
  let t = inicio;
  let orden = [...a.inicial];
  let fijos: number[] = [];
  let tFin = 0;
  for (const p of a.pasos) {
    starts.push(t);
    ordenes.push([...orden]);
    fijosAntes.push([...fijos]);
    if (p.swap) {
      const [x, y] = p.swap;
      [orden[x], orden[y]] = [orden[y], orden[x]];
    }
    if (p.fijo !== undefined) fijos.push(orden[p.fijo]);
    if (p.fin) {
      tFin = t;
      fijos = [...orden];
    }
    t += p.dur;
  }
  const total = t;
  const estado = (time: number): Estado => {
    let i = 0;
    while (i < a.pasos.length - 1 && time >= starts[i + 1]) i++;
    if (time < inicio) i = 0;
    const p = a.pasos[i];
    const u = Math.min(1, Math.max(0, (time - starts[i]) / p.dur));
    const fx = new Set(fijosAntes[i]);
    if (p.fijo !== undefined && u > 0.3) fx.add(ordenes[i][p.fijo]);
    if (p.fin) ordenes[i].forEach((x) => fx.add(x));
    return { orden: ordenes[i], paso: p, idx: i, u, t0: starts[i], fijos: fx, tFin };
  };
  return { starts, total, estado, tFin };
};
