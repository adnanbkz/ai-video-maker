// Base de los dibujos que se pegan en la escena 3D de jefe-chatgpt: cartón, papeles y la cara del portátil. Sin logotipos: «ChatGPT», solo como texto.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import datos from "../tiempos.json";

export const FPS = datos.fps;
export const T = datos.t;
export const fr = (k: keyof typeof T) => Math.round(T[k] * FPS);
export const INTER = "Inter, sans-serif";
export const ROTU = "'Marker Felt', 'Permanent Marker', cursive"; // la del Mac: la misma de las notas de cable-cpd
export const BOLI = "'Bradley Hand', 'Marker Felt', cursive";
export const C = { carton: "#B98A57", cartonOsc: "#A67846", cinta: "#C9A06B", papel: "#D6D2C6", tinta: "#0D0F14", gris: "#8D9099", rojo: "#CC1A10", azul: "#1F3FA8", turquesa: "#19E3D2", noche: "#07131A" };
export const azar = (n: number) => { const x = Math.sin(n * 91.17 + 47.3) * 43758.5453; return x - Math.floor(x); };

export const Fuentes: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = useState(() => delayRender("fuentes"));
  const [ok, setOk] = useState(false);
  useEffect(() => {
    Promise.all([600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px Inter`, "Aí¿"))).then(() => { setOk(true); requestAnimationFrame(() => continueRender(h)); });
  }, [h]);
  return ok ? <>{children}</> : null;
};

type P = { x: number; y: number; s: number; c?: string; w?: number; f?: string; a?: "start" | "middle" | "end"; ls?: number; children: React.ReactNode };
/** una línea de texto por su línea base, dentro de un <svg> */
export const Txt: React.FC<P> = ({ x, y, s, c = C.tinta, w = 800, f = INTER, a = "start", ls = -0.01, children }) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fontFamily={f} fill={c} textAnchor={a} letterSpacing={`${ls}em`} xmlSpace="preserve">{children}</text>
);

/** a mano: letra a letra, cada una un poco girada y corrida. ancho = avance medio de una letra, en em */
export const Mano: React.FC<{ txt: string; x: number; y: number; s: number; c?: string; f?: string; semilla?: number; ancho?: number; grueso?: number }> = ({ txt, x, y, s, c = C.tinta, f = ROTU, semilla = 1, ancho = 0.6, grueso = 0 }) => {
  const av = [...txt].map((l) => (l === " " ? 0.34 : "I¡!.,:".includes(l) ? ancho * 0.62 : "MW".includes(l) ? ancho * 1.25 : ancho) * s);
  const total = av.reduce((q, v) => q + v, 0);
  let cx = x - total / 2;
  return (
    <>
      {[...txt].map((l, i) => {
        const px = cx + av[i] / 2; cx += av[i];
        const r = (azar(semilla * 31 + i) - 0.5) * 7, dy = (azar(semilla * 57 + i) - 0.5) * s * 0.05, k = 0.97 + azar(semilla * 83 + i) * 0.07;
        return <text key={i} transform={`translate(${px} ${y + dy}) rotate(${r}) scale(${k})`} fontSize={s} fontFamily={f} fill={c} stroke={c} strokeWidth={grueso} strokeLinejoin="round" textAnchor="middle">{l}</text>;
      })}
    </>
  );
};
