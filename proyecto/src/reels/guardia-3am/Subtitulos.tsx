// Subtítulos de la voz con la letra de la narración del original: EB Garamond cursiva, sin caja, una frase cada vez.
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, PALABRAS, SERIF, SOMBRA_NARRACION, T } from "./letra";

const TAM = 50;
const ALTO = 57; // interlineado: dos líneas = bases 1255 y 1312
const BASE = 1312;
const MAX = 7; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4; // lo que se queda la frase tras la última palabra

// Cada frase termina en estas palabras (por sentido, no por tiempo)
const CORTES: Record<string, string[]> = {
  n1: ["guardia"],
  n2: ["corriendo"],
  n3: ["terminal", "SSH", "script", "logs"],
  n4: ["producción"],
  n5: ["leche", "becario", "regalo"],
  j1: ["serio"],
  n6: ["noticiasde.ia", "útil"],
};
const COMILLAS = new Set(["j1"]); // hablan otros: «...»
// frases que se apartan de lo que hay en pantalla: la primera, del móvil; la de José, de las luces de la torre
const SITIO: Record<string, { left?: number; width?: number; base?: number }> = { n1: { left: 60, width: 560 }, j1: { left: 210, base: 1484, width: 830 } };

const limpia = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
type Frase = { toma: string; txt: string; a: number; b: number };

const frases = (): Frase[] => {
  const out: Frase[] = [];
  for (const toma of [...new Set(PALABRAS.map((p) => p.toma))]) {
    const pal = PALABRAS.filter((p) => p.toma === toma);
    const cortes = (CORTES[toma] ?? []).map(limpia);
    const max = toma === "j1" ? 9 : MAX;
    let g: typeof pal = [];
    pal.forEach((p, i) => {
      g.push(p);
      if (cortes.includes(limpia(p.w)) || g.length >= max || i === pal.length - 1) {
        out.push({ toma, txt: g.map((q) => q.w).join(" "), a: g[0].s, b: g[g.length - 1].e });
        g = [];
      }
    });
  }
  // el gancho ya dice "te suena el pager a las 3 de la mañana": de n1 solo se escribe lo que el título no cuenta
  const lista = out.filter((f) => !(f.toma === "n1" && limpia(f.txt) !== "tienesguardia"));
  return lista.map((f, i) => {
    if (f.toma === "n1") return { ...f, txt: f.txt.replace(/,$/, "."), b: T.gancho_fin };
    const sig = lista[i + 1];
    // aguanta un poco, pero deja sitio a la frase siguiente y a lo que entra encima
    const tope = Math.min(sig ? sig.a : T.fin, f.a < T.opciones ? T.opciones : Infinity, f.a < T.corte_jose ? T.corte_jose : Infinity);
    return { ...f, txt: COMILLAS.has(f.toma) ? `«${f.txt}»` : f.txt, b: i === lista.length - 1 ? T.fin : Math.min(f.b + AGUANTA, tope) };
  });
};
export const FRASES = frases();

export const Subtitulos: React.FC<{ t: number }> = ({ t }) => (
  <>
    {FRASES.map((f) => {
      const ultima = f.b >= T.fin;
      const o = Math.min(k(t, f.a - 0.05, f.a + 0.05), ultima ? 1 : 1 - k(t, f.b - 0.1, f.b));
      if (o <= 0) return null;
      const { left = 110, width = 860, base = BASE } = SITIO[f.toma] ?? {};
      return (
        <div key={f.a} style={{ position: "absolute", left, width, bottom: 1920 - base - (ALTO / 2 - 0.3545 * TAM), textAlign: "center", isolation: "isolate", fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: TAM, lineHeight: `${ALTO}px`, color: BLANCO, textShadow: SOMBRA_NARRACION, opacity: o, textWrap: "balance" }}>
          {/* sombra ancha y difusa detrás de la frase: se lee también encima de luces (la torre de José, el teclado) */}
          <div style={{ position: "absolute", inset: "-46px -70px", background: "radial-gradient(closest-side, rgba(0,0,0,.6), rgba(0,0,0,.4) 55%, transparent)", zIndex: -1 }} />
          <span data-capa="subtitulo">{f.txt}</span>
        </div>
      );
    })}
  </>
);
