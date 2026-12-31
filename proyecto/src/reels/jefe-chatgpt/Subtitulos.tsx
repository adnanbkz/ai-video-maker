// Subtítulos de la voz con la letra de la narración del original: EB Garamond cursiva, sin caja, una frase cada vez.
// El punto va detrás de las comillas de cierre: «…». (RAE)
import React from "react";
import { Easing } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, PALABRAS, SERIF, SOMBRA_NARRACION, T } from "./letra";

const TAM = 58;
const ALTO = 65; // interlineado
const BASE = 1462;
const MAX = 9; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4; // lo que se queda la frase tras la última palabra

// Cada frase termina en estas palabras (por sentido, no por tiempo). Las tomas se llaman como en tiempos.py
const CORTES: Record<string, string[]> = { n1: ["boli"], n2: ["voluntaria"], n4: ["cambiar", "IA"], j4: ["ChatGPT", "idea"] };
const CALLA = new Set(["n3"]); // «Pide la carta…»: lo dice la regla, que está en ese sitio
const JEFE = new Set(["j1", "j2", "j3", "j4"]); // habla otro: «...»
type Sitio = { left?: number; width?: number; base?: number; tam?: number; hasta?: number; abre?: boolean; cierra?: boolean; halo?: number; sube?: number };
// halo = cuánta sombra ancha lleva detrás (sobre el cartón, poca: parecía una mancha).
// por toma, o por toma y trozo. Con las opciones puestas, la frase va pegada al marco: debajo están la cara del jefe y el papel
const SITIO: Record<string, Sitio> = {
  j1: { base: 1478, tam: 66, halo: 0.45 },
  j2: { tam: 60, sube: 114 }, // empieza sobre el cartón y, al girar la cabeza, sube a lo negro del portátil: abajo se perdía en el cojín amarillo
  j3: { base: 738, tam: 62 }, // sobre el papel se pisaba con «Firma: ✗»
  n1: { base: 738, tam: 54 },
  n2: { base: 738, tam: 54 },
  // el chiste: «¡Gran idea!» se queda puesto y, debajo, cae «Recoge tus cosas»
  "j4:1": { base: 1404, tam: 62, hasta: 1, cierra: false },
  "j4:2": { base: 1476, tam: 66, abre: false },
  n6: { tam: 64 },
};
// nadie deja su frase puesta encima de lo que entra después
const TOPES = [T.papel, T.opciones, T.respuesta, T.regla, T.mirilla, T.congela, T.fin];

const limpia = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
type Frase = { id: string; txt: string; a: number; b: number; s: Sitio };

const frases = (): Frase[] => {
  const out: (Frase & { toma: string })[] = [];
  for (const toma of [...new Set(PALABRAS.map((p) => p.toma))].filter((x) => !CALLA.has(x))) {
    const pal = PALABRAS.filter((p) => p.toma === toma);
    const cortes = (CORTES[toma] ?? []).map(limpia);
    let g: typeof pal = [];
    let n = 0;
    pal.forEach((p, i) => {
      g.push(p);
      if (cortes.includes(limpia(p.w)) || g.length >= MAX || i === pal.length - 1) {
        const s = SITIO[`${toma}:${n}`] ?? SITIO[toma] ?? {};
        const txt = g.map((q) => q.w).join(" ");
        out.push({ toma, id: `${toma}:${n++}`, s, txt: JEFE.has(toma) ? `${s.abre === false ? "" : "«"}${txt}${s.cierra === false ? "" : "»"}`.replace(/([^.])\.»$/, "$1».") : txt, a: g[0].s, b: g[g.length - 1].e });
        g = [];
      }
    });
  }
  return out.map((f, i) => {
    const sig = out[i + 1 + (f.s.hasta ?? 0)]?.a ?? T.fin; // la que espera a la siguiente se va cuando se va ella
    const tope = Math.min(sig, ...TOPES.filter((x) => x > f.a));
    const b = out[i + (f.s.hasta ?? 0)].b;
    return { ...f, b: i === out.length - 1 ? T.fin : Math.min(b + AGUANTA, tope) };
  });
};
export const FRASES = frases();

/** Dos pasadas: primero las sombras y luego las letras, para que la sombra de una línea no ensucie la de encima (el chiste lleva dos a la vez). */
export const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const vivas = FRASES.map((f) => ({ f, o: Math.min(k(t, f.a - 0.05, f.a + 0.05), f.b >= T.fin ? 1 : 1 - k(t, f.b - 0.1, f.b)) })).filter((q) => q.o > 0);
  return (
    <>
      {[true, false].map((sombra) =>
        vivas.map(({ f, o }) => {
          const { left = 90, width = 900, base = BASE, tam = TAM, halo = 1, sube = 0 } = f.s;
          const y = sube * k(t, T.silla + 0.02, T.silla + 0.32, Easing.inOut(Easing.quad));
          return (
            <div key={`${f.id}${sombra}`} style={{ position: "absolute", left, width, bottom: 1920 - base + y - (ALTO / 2 - 0.3545 * tam), textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: tam, lineHeight: `${ALTO}px`, color: sombra ? "transparent" : BLANCO, textShadow: sombra ? undefined : SOMBRA_NARRACION, opacity: o, textWrap: "balance" }}>
              {sombra && <div style={{ position: "absolute", inset: "-30px 60px", background: "radial-gradient(closest-side, rgba(0,0,0,.46), rgba(0,0,0,.30) 55%, transparent)", opacity: halo }} />}
              {sombra ? f.txt : <span data-capa="subtitulo">{f.txt}</span>}
            </div>
          );
        })
      )}
    </>
  );
};
