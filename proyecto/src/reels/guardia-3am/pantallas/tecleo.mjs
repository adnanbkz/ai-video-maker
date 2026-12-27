// Tecleo determinista: lo usan el dibujo del portátil y tecleo.json (manos y sonido). Lo importan webpack y node.
const azar = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Reparte las teclas entre t0 y t1 con ritmo humano. teclas = [["s","s"], ["Tab","texto completo hasta aquí"], ...] */
const reparte = (teclas, t0, t1, semilla) => {
  const peso = teclas.map(([k], i) => {
    if (i === 0) return 0;
    const ant = teclas[i - 1][0];
    let p = 0.62 + 0.75 * azar(semilla * 50 + i);
    if (k === ant) p *= 0.6; // letra doble: el mismo dedo, más rápido
    if (ant === " " || k === "|" || k === "@" || k === ">") p *= 1.45; // piensa o busca el símbolo
    if (k === "Tab") p *= 1.5;
    return p;
  });
  const total = peso.reduce((a, b) => a + b, 0);
  let ac = 0;
  return teclas.map(([tecla, texto], i) => {
    ac += peso[i];
    return { t: +(t0 + ((t1 - t0) * ac) / total).toFixed(3), tecla, texto };
  });
};

const letras = (s, previo = "") => [...s].map((c, i) => [c, previo + s.slice(0, i + 1)]);

export const ORDENES = {
  ssh: "ssh root@prod-eu-01",
  script: "./guardia.sh",
  who: "who",
  regalo: "cat petya_regalo.txt | tee /dev/pts/1 > /dev/null",
};

/** Todas las pulsaciones por grupo. `margen` = aire entre la última letra y el Enter. */
export const tecleos = (T) => {
  const g = (nombre, teclas, margen, sem) =>
    reparte(teclas, T[`${nombre}_tecleo`], T[`${nombre}_enter`] - margen, sem).map((k) => ({ ...k, grupo: nombre }));
  // en el regalo autocompleta el nombre del fichero con el tabulador, como todo el mundo
  const base = "cat petya_regalo.txt ";
  const regalo = [...letras("cat pet"), ["Tab", base], ...letras("| tee /dev/pts/1 > /dev/null", base)];
  return {
    ssh: g("ssh", letras(ORDENES.ssh), 0.16, 1),
    script: g("script", letras(ORDENES.script), 0.07, 2),
    who: g("who", letras(ORDENES.who), 0.15, 3),
    regalo: g("regalo", regalo, 0.2, 4),
  };
};

/** Lista plana ordenada para tecleo.json */
export const lista = (T) => {
  const g = tecleos(T);
  const out = [];
  for (const k of Object.keys(g)) {
    for (const p of g[k]) out.push({ t: p.t, tecla: p.tecla, enter: false, grupo: k });
    out.push({ t: +T[`${k}_enter`].toFixed(3), tecla: "Enter", enter: true, grupo: k });
  }
  return out.sort((a, b) => a.t - b.t);
};
