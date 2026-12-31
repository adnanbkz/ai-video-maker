// Subtítulos de la voz: EB Garamond cursiva, sin caja, una frase cada vez. Copiado de factura-aws-b.
// En la cama van en y 1430-1490, sobre la parte vacía del móvil: ni el chat ni los pulgares llegan ahí.
// El punto va detrás de las comillas de cierre: «…». (RAE)
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, PALABRAS, SERIF, SOMBRA_NARRACION, T } from "./letra";

const TAM = 60, ALTO = 66, BASE = 1478;
const MAX = 9; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4;
// cada frase termina en estas palabras (por sentido, no por tiempo)
const CORTES: Record<string, string[]> = { n2: ["mesa", "nombre"], n3: ["corazones"], n4: ["móvil", "sirve", "libre"], n6: ["becario"], j1: ["eh", "poema"], n7: ["enviado", "días"], n8: ["abrir"], n9: ["noticiasde.ia"] };
const CALLA = new Set(["n1", "n5"]); // n1: mandan el título y el monitor; n5: la regla ya está en pantalla
const COMILLAS = new Set(["j1"]);
const SITIO: Record<string, { left?: number; width?: number; base?: number; tam?: number }> = { n3: { left: 188, width: 650, base: 1484, tam: 56 }, n4: { left: 82 }, n8: { left: 180, width: 700, base: 1482 }, n9: { tam: 64 } };
const TOPES = [T.corte_cama, T.respuesta, T.regla, T.corte_jose, T.corte_cama2, T.fin]; // nadie deja su frase encima de lo que entra después

const limpia = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
type Frase = { toma: string; txt: string; a: number; b: number };
const frases = (): Frase[] => {
  const out: Frase[] = [];
  for (const toma of [...new Set(PALABRAS.map((p) => p.toma))].filter((x) => !CALLA.has(x))) {
    const pal = PALABRAS.filter((p) => p.toma === toma), cortes = (CORTES[toma] ?? []).map(limpia);
    let g: typeof pal = [];
    pal.forEach((p, i) => {
      g.push(p);
      if (cortes.includes(limpia(p.w)) || g.length >= MAX || i === pal.length - 1) { out.push({ toma, txt: g.map((q) => q.w).join(" "), a: g[0].s, b: p.e }); g = []; }
    });
  }
  return out.map((f, i) => ({ ...f, txt: COMILLAS.has(f.toma) ? `«${f.txt.replace(/[«»]/g, "")}»`.replace(/([^.])\.»$/, "$1».") : f.txt, b: i === out.length - 1 ? T.fin : Math.min(f.b + AGUANTA, out[i + 1].a, ...TOPES.filter((x) => x > f.a)) }));
};
export const FRASES = frases();

export const Subtitulos: React.FC<{ t: number }> = ({ t }) => (
  <>
    {FRASES.map((f) => {
      const o = Math.min(k(t, f.a - 0.05, f.a + 0.05), f.b >= T.fin ? 1 : 1 - k(t, f.b - 0.1, f.b));
      if (o <= 0) return null;
      const { left = 110, width = 860, base = BASE, tam = TAM } = SITIO[f.toma] ?? {};
      return (
        <div key={f.a} style={{ position: "absolute", left, width, bottom: 1920 - base - (ALTO / 2 - 0.3545 * tam), textAlign: "center", isolation: "isolate", fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: tam, lineHeight: `${ALTO}px`, color: BLANCO, textShadow: SOMBRA_NARRACION, opacity: o, textWrap: "balance" }}>
          <div style={{ position: "absolute", inset: "-40px -60px", background: "radial-gradient(closest-side, rgba(0,0,0,.55), rgba(0,0,0,.35) 55%, transparent)", zIndex: -1 }} />
          <span data-capa="subtitulo">{f.txt}</span>
        </div>
      );
    })}
  </>
);
