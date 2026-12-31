// Subtítulos de la voz con la letra de la narración del original: EB Garamond cursiva, sin caja, una frase cada vez.
// El punto va detrás de las comillas de cierre: «…». (RAE)
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, PALABRAS, SERIF, SOMBRA_NARRACION, subeMovil, T } from "./letra";

const TAM = 58;
const ALTO = 65; // interlineado: dos líneas = bases 1247 y 1312
const BASE = 1312;
const JUNTA = 1284; // con la llamada en pantalla: en la junta entre las dos filas de caras, sin tapar ninguna (en 1480 tapaba las bocas de abajo)
const MAX = 9; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4; // lo que se queda la frase tras la última palabra

// Cada frase termina en estas palabras (por sentido, no por tiempo). Los trozos de voz se llaman como en tiempos.py
const CORTES: Record<string, string[]> = { n1a: ["pago"], n1b: ["jefe"], n2a: ["cabeza"], n3b: ["voces"], n6b: ["él"], j2b: ["cámara"], n8: ["noticiasde.ia"] };
const CALLA = new Set(["j1", "n1a", "n4", "n5", "n6a"]); // ya se lee en otro sitio: la banda amarilla, el título, el móvil o la regla
const COMILLAS = new Set(["j2a", "j2b"]); // habla el jefe: «...»
const JUNTO = { base: JUNTA };
const SITIO: Record<string, { left?: number; width?: number; base?: number; tam?: number }> = { n1b: JUNTO, n2a: JUNTO, n2b: JUNTO, n3a: JUNTO, n3b: JUNTO, n6b: { base: 1218 }, n8: { tam: 64 } }; // «Ahí contesta él», entre su cara y LLAMAR
// al colgar, el móvil sube y vuelve a bajar: estos dos van pegados a la junta y suben y bajan con él, para no pasar por encima de ninguna cara
const CON_EL_MOVIL = new Set(["n3a", "n3b"]);
// nadie deja su frase puesta encima de lo que entra después
const TOPES = [T.opciones, T.a_la_vez, T.respuesta, T.hongkong, T.regla, T.llama, T.congela, T.fin];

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
        const a = g[0].s;
        out.push({ toma, txt: g.map((q) => q.w).join(" "), a, b: g[g.length - 1].e });
        g = [];
      }
    });
  }
  return out.map((f, i) => {
    const tope = Math.min(out[i + 1]?.a ?? T.fin, ...TOPES.filter((x) => x > f.a + 0.1)); // + 0,1: «A la vez» empieza 2 milésimas antes de su propio tope y no llegaba a salir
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
      const { left = 110, width = 860, base: b0 = BASE, tam = TAM } = SITIO[f.toma] ?? {};
      const base = b0 - (CON_EL_MOVIL.has(f.toma) ? subeMovil(t) : 0);
      return (
        <div key={f.a} style={{ position: "absolute", left, width, bottom: 1920 - base - (ALTO / 2 - 0.3545 * tam), textAlign: "center", isolation: "isolate", fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: tam, lineHeight: `${ALTO}px`, color: BLANCO, textShadow: SOMBRA_NARRACION, opacity: o, textWrap: "balance" }}>
          {/* sombra difusa detrás de la frase, estrecha para no oscurecer las caras de arriba y de abajo */}
          <div style={{ position: "absolute", inset: "-20px -60px", background: "radial-gradient(closest-side, rgba(0,0,0,.6), rgba(0,0,0,.4) 55%, transparent)", zIndex: -1 }} />
          <span data-capa="subtitulo">{f.txt}</span>
        </div>
      );
    })}
  </>
);
