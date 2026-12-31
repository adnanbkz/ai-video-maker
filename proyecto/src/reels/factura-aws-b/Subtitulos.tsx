// Subtítulos de la voz con la letra de la narración del original: EB Garamond cursiva, sin caja, una frase cada vez.
import React from "react";
import { k } from "../../estilos/pov/PovTest";
import { BLANCO, PALABRAS, SERIF, SOMBRA_NARRACION, T } from "./letra";

const TAM = 58;
const ALTO = 65; // interlineado: dos líneas = bases 1247 y 1312
const BASE = 1312;
const MAX = 9; // si el texto cambia y no se encuentran los cortes, como mucho estas palabras por trozo
const AGUANTA = 0.4; // lo que se queda la frase tras la última palabra

// Cada frase termina en estas palabras (por sentido, no por tiempo). Los trozos de voz se llaman como en tiempos.py
const CORTES: Record<string, string[]> = {
  a1: ["nada"],
  a2: ["encendidas", "mundo", "tuya"],
  a3: ["tarjeta"],
  a5: ["nada", "GitHub", "todos", "minuto"],
  a6: ["José", "becario", "ciberseguridad", "factura"], // "de ciberseguridad" sale solo cuando lo dice: es el chiste
  j1: ["petando", "gracias"],
  n7: ["noticiasde.ia"],
};
const CALLA = new Set(["a4"]); // «Anulas la clave, apagas las máquinas»: lo dice la lista, que está en ese sitio
const COMILLAS = new Set(["j1"]); // hablan otros: «...»
// la primera, debajo del título; la de José, sobre la alfombra; la despedida, algo mayor
const SITIO: Record<string, { left?: number; width?: number; base?: number; tam?: number }> = { a1: { base: 1478, tam: 62 }, j1: { left: 210, width: 830, base: 1484, tam: 54 }, n7: { tam: 64 } };
// nadie deja su frase puesta encima de lo que entra después
const TOPES = [T.corte_mapa, T.opciones, T.gato_cruza + 0.1, T.respuesta, T.lista, T.corte_jose, T.ding_jose, T.fin];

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
        // dos frases esperan a su imagen: la primera, a que se vaya el cargo (menos letras a la vez); la del mapa, al corte, para no pisar el título
        const a = Math.max(g[0].s, toma === "a1" ? T.pedidos - 0.1 : toma === "a2" ? T.corte_mapa + 0.05 : 0);
        out.push({ toma, txt: g.map((q) => q.w).join(" "), a, b: g[g.length - 1].e });
        g = [];
      }
    });
  }
  return out.map((f, i) => {
    const tope = Math.min(out[i + 1]?.a ?? T.fin, ...TOPES.filter((x) => x > f.a));
    return { ...f, txt: COMILLAS.has(f.toma) ? `«${f.txt}»` : f.txt, b: i === out.length - 1 ? T.fin : Math.min(f.b + AGUANTA, tope) };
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
