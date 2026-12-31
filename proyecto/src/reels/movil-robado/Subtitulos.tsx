// Subtítulos de la voz con la letra de la narración del original: EB Garamond cursiva, sin caja, una frase cada vez.
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, PALABRAS, SERIF, SOMBRA_NARRACION, T } from "./letra";

const TAM = 58;
const ALTO = 65; // interlineado
const BASE = 1484;
const MAX = 9; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4; // lo que se queda la frase tras la última palabra

// Cada frase termina en estas palabras (por sentido, no por tiempo). Las tomas se llaman como en tiempos.py
const CORTES: Record<string, string[]> = {
  n1: ["dentro"],
  n2: ["contraseñas"],
  n3: ["ex"],
  n4: ["bloquea", "línea", "llegue"],
  n5: ["número", "Apple"],
  n6: ["antes", "hoy"],
  n8: ["ladrón", "gato"], // «Era el gato.» sale solo cuando lo dice: es el chiste
  n9: ["ladrón"],
  n10: ["noticiasde.ia"],
};
const CALLA = new Set(["n7"]); // «Luego, banco y operadora…»: lo dice la lista, que está en pantalla
// siempre en y 1484, por debajo de lo que cuenta la historia: el hueco del móvil, el bulto de la mantita y el mensaje de tu ex
const SITIO: Record<string, { left?: number; width?: number; base?: number; tam?: number }> = { n1: { tam: 64 }, n10: { tam: 64 } };
// nadie deja su frase puesta encima de lo que entra después
const TOPES = [T.gancho_fin, T.respuesta, T.lista, T.destapa, T.congela, T.fin];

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
        out.push({ toma, txt: g.map((q) => q.w).join(" "), a: g[0].s, b: g[g.length - 1].e });
        g = [];
      }
    });
  }
  return out.map((f, i) => {
    const tope = Math.min(out[i + 1]?.a ?? T.fin, ...TOPES.filter((x) => x > f.a));
    return { ...f, b: i === out.length - 1 ? T.fin : Math.min(f.b + AGUANTA, tope) };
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
