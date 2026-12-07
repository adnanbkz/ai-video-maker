export type Word = { w: string; line: number; start: number; end: number };
export type Timing = { duration: number; words: Word[] };

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");

// at("octubre", 2) = inicio de la 2ª aparición de la palabra "octubre" (sin acentos ni signos)
export const makeAt = (timing: Timing) => (prefix: string, nth = 1) => {
  const p = norm(prefix);
  let n = 0;
  for (const w of timing.words) {
    if (norm(w.w) === p && ++n === nth) return w.start;
  }
  throw new Error(`Palabra no encontrada: ${prefix} #${nth}`);
};

// Agrupa palabras en frases cortas para subtítulos (máx. ~3 palabras / 20 caracteres)
export const captionChunks = (timing: Timing) => {
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) chunks.push(cur);
    cur = [];
  };
  timing.words.forEach((w) => {
    const len = cur.map((x) => x.w).join(" ").length + w.w.length;
    if (cur.length && (len > 20 || cur.length >= 3)) flush();
    cur.push(w);
    if (/[.?!:,]"?$/.test(w.w)) flush();
  });
  flush();
  return chunks;
};
