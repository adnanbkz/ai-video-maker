// Subtítulos de la voz: EB Garamond cursiva, una frase cada vez. Van encima del móvil, donde estaba el título, para que la vista no se mueva.
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, Mancha, PALABRAS, SERIF, SOMBRA_NARRACION, T } from "./letra";

const MAX = 9; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4; // lo que se queda la frase tras la última palabra

// Cada frase termina en estas palabras (por sentido, no por tiempo)
const CORTES: Record<string, string[]> = { n2: ["número", "prisa"], n4: ["teléfono", "ladrón"], n5: ["cuenta", "cifras"], n7: ["dinero", "táperes"], n8: ["noticiasde.ia"] };
// n1: manda el título · n3: se están leyendo las opciones · n6: se lee el cartel de la regla
const CALLA = new Set(["n1", "n3", "n6"]);
const SALTA = new Set(["Llámala por teléfono."]); // ya está escrito en la opción B, en verde
type Sitio = { x: number; w: number; base: number; tam: number; lineas?: string[] };
const NORMAL: Sitio = { x: 540, w: 860, base: 640, tam: 66 };
// el chiste, a la derecha de la torre y en dos líneas; la despedida, en el mismo lado
const SITIO: Record<string, Sitio> = {
  "La de verdad no te pide dinero…": { x: 800, w: 480, base: 590, tam: 66, lineas: ["La de verdad no", "te pide dinero…"] }, // ya a la derecha: en el centro tapaba la torre al enfocarse
  "Te pide los táperes.": { x: 780, w: 540, base: 590, tam: 116, lineas: ["Te pide", "los táperes."] },
  "Sígueme en noticiasde.ia": { x: 782, w: 520, base: 850, tam: 62 },
};

const limpia = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
type Frase = { txt: string; a: number; b: number };
const frases = (): Frase[] => {
  const out: Frase[] = [];
  for (const toma of [...new Set(PALABRAS.map((p) => p.toma))].filter((x) => !CALLA.has(x))) {
    const pal = PALABRAS.filter((p) => p.toma === toma);
    const cortes = (CORTES[toma] ?? []).map(limpia);
    let g: typeof pal = [];
    pal.forEach((p, i) => {
      g.push(p);
      if (cortes.includes(limpia(p.w)) || g.length >= MAX || i === pal.length - 1) {
        out.push({ txt: g.map((q) => q.w).join(" "), a: g[0].s, b: g[g.length - 1].e });
        g = [];
      }
    });
  }
  const TOPES = [T.opciones, T.regla, T.foco + 0.1, T.congela, T.fin]; // en `foco` se quita: la torre se ve limpia
  return out.filter((f) => !SALTA.has(f.txt)).map((f, i, l) => ({ ...f, b: f.a >= T.congela ? T.fin : Math.min(f.b + AGUANTA, l[i + 1]?.a ?? T.fin, ...TOPES.filter((x) => x > f.a)) }));
};
export const FRASES = frases();

export const Subtitulos: React.FC<{ t: number }> = ({ t }) => (
  <>
    {FRASES.map((f) => {
      const o = Math.min(k(t, f.a - 0.05, f.a + 0.05), f.b >= T.fin ? 1 : 1 - k(t, f.b - 0.1, f.b));
      if (o <= 0) return null;
      const { x, w, base, tam, lineas } = SITIO[f.txt] ?? NORMAL;
      const alto = tam * 1.06;
      return (
        <React.Fragment key={f.a}>
          <Mancha x={x} y={base - tam * 0.3 - ((lineas?.length ?? 1) - 1) * alto * 0.5} w={w + 160} h={(lineas?.length ?? 1.4) * alto + 190} o={o} />
          <div style={{ position: "absolute", left: x - w / 2, width: w, bottom: 1920 - base - (alto / 2 - 0.3545 * tam), textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: tam, lineHeight: `${alto}px`, color: BLANCO, textShadow: SOMBRA_NARRACION, opacity: o, textWrap: "balance" }}>
            <span data-capa="subtitulo">{lineas ? lineas.map((l, i) => <React.Fragment key={l}>{i ? <br /> : null}{l}</React.Fragment>) : f.txt}</span>
          </div>
        </React.Fragment>
      );
    })}
  </>
);
