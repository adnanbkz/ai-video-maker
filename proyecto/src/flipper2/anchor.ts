// Sin imports con CSS: se puede leer con tsx (tools/dump_sfx.ts).
export type Word = { w: string; start: number; end: number };
export const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]/g, "").replace(/\.$/, "");
export const makeAnchor = (words: Word[]) => (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};
