// Subtítulos de la voz con la letra de la narración del original: EB Garamond cursiva, sin caja, una frase cada vez.
// El punto va detrás de las comillas de cierre: «…». (RAE)
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, PALABRAS, SERIF, SOMBRA_NARRACION, T } from "./letra";

const TAM = 58;
const ALTO = 65; // interlineado
const BASE = 640; // encima del móvil, donde estaba el título: así la vista no se mueve
const MAX = 9; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4; // lo que se queda la frase tras la última palabra

// Cada frase termina en estas palabras (por sentido, no por tiempo)
const CORTES: Record<string, string[]> = { n4: ["nada", "vez", "manda", "pide"], n5: ["entrado", "tu", "robado"], n7: ["rechazas", "seguridad"], n8: ["noticiasde.ia"] };
const CALLA = new Set(["n1", "n2", "n3", "n6"]); // ahí mandan el título, los mensajes, las opciones y el cartel de la regla
const COMILLAS = new Set<string>();
const SITIO: Record<string, { left?: number; width?: number; base?: number; tam?: number }> = { n7: { base: 976 }, n8: { base: 1486, tam: 48 } }; // n7: entre el vaso de José y el móvil, que son lo que hay que mirar
// nadie deja su frase puesta encima de lo que entra después
const TOPES = [T.lees, T.regla, T.corte_jose, T.congela, T.fin];

const limpia = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
type Frase = { toma: string; txt: string; a: number; b: number };

const frases = (): Frase[] => {
  const out: Frase[] = [];
  for (const toma of [...new Set(PALABRAS.map((p) => p.toma))].filter((x) => !CALLA.has(x))) {
    const pal = PALABRAS.filter((p) => p.toma === toma);
    const cortes = (CORTES[toma] ?? []).map(limpia);
    let g: typeof pal = [];
    pal.forEach((p, i) => {
      g.push(p);
      if (cortes.includes(limpia(p.w)) || g.length >= MAX || i === pal.length - 1) {
        const a = Math.max(g[0].s, toma === "n4" ? T.lees : 0); // «Miras tu cuenta… nada» ya está en la opción A y en el móvil
        if (toma === "n4" && g[g.length - 1].e <= T.lees) { g = []; return; }
        out.push({ toma, txt: g.map((q) => q.w).join(" "), a, b: g[g.length - 1].e });
        g = [];
      }
    });
  }
  return out.map((f, i) => {
    const tope = Math.min(out[i + 1]?.a ?? T.fin, ...TOPES.filter((x) => x > f.a));
    return { ...f, txt: COMILLAS.has(f.toma) ? `«${f.txt}»`.replace(/([^.])\.»$/, "$1».") : f.txt, b: i === out.length - 1 ? T.fin : Math.min(f.b + AGUANTA, tope) };
  });
};
export const FRASES = frases();

export const Subtitulos: React.FC<{ t: number }> = ({ t }) => (
  <>
    {FRASES.map((f) => {
      const ultima = f.b >= T.fin;
      const o = Math.min(k(t, f.a - 0.05, f.a + 0.05), ultima ? 1 : 1 - k(t, f.b - 0.1, f.b));
      if (o <= 0) return null;
      const { left = 110, width = 860, base = BASE, tam = TAM } = SITIO[f.toma] ?? {};
      return (
        <div key={f.a} style={{ position: "absolute", left, width, bottom: 1920 - base - (ALTO / 2 - 0.3545 * tam), textAlign: "center", isolation: "isolate", fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: tam, lineHeight: `${ALTO}px`, color: BLANCO, textShadow: SOMBRA_NARRACION, opacity: o, textWrap: "balance" }}>
          {/* sombra ancha y difusa detrás de la frase: se lee también encima de luces (la torre de José, el teclado) */}
          <div style={{ position: "absolute", inset: "-46px -70px", background: "radial-gradient(closest-side, rgba(0,0,0,.6), rgba(0,0,0,.4) 55%, transparent)", zIndex: -1 }} />
          <span data-capa="subtitulo">{f.txt}</span>
        </div>
      );
    })}
  </>
);
