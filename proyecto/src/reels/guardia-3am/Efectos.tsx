// Efectos de imagen, siempre por debajo de los textos: párpados, viñeta, destello rojo y grano.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { F, T } from "./letra";

export const Vineta: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 68% at 50% 47%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)" }} />;

/** Parpadeo al despertar: el fotograma 0 se ve entero, los ojos se cierran casi del todo y se abren despacio. */
export const Parpado: React.FC<{ t: number }> = ({ t }) => {
  const cierra = k(t, T.alarma + 0.17, T.alarma + 0.3, Easing.in(Easing.quad));
  const abre = k(t, T.alarma + 0.33, T.alarma + 0.7, Easing.out(Easing.cubic));
  const c = 0.93 * cierra * (1 - abre); // 0 = abiertos, 1 = cerrados
  if (c <= 0.001) return null;
  const y = c * 1010; // lo que baja el párpado en el centro
  const curva = 230 * (1 - c * 0.55); // en los lados cierra más
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", filter: `blur(${16 + 26 * (1 - c)}px)` }}>
      <path d={`M-200 -200 H1280 V${y + curva - 160} Q540 ${y - curva - 160} -200 ${y + curva - 160} Z`} fill="#04060B" />
      <path d={`M-200 2120 H1280 V${2080 - y * 0.92 - curva} Q540 ${2080 - y * 0.92 + curva} -200 ${2080 - y * 0.92 - curva} Z`} fill="#04060B" />
    </svg>
  );
};

/** Dos fotogramas de rojo en los dos golpes: WannaCry y la calavera. */
export const Destello: React.FC<{ t: number }> = ({ t }) => {
  const o = Math.max(...[T.wannacry, T.calavera].map((g) => { const n = Math.round((t - g) / F); return n === 0 ? 0.5 : n === 1 ? 0.22 : 0; }));
  return o ? <AbsoluteFill style={{ background: "#FF1408", opacity: o }} /> : null;
};

/** Grano muy leve: una sola textura de ruido que salta de sitio en cada fotograma. */
export const Grano: React.FC = () => {
  const f = useCurrentFrame();
  const url = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const im = g.createImageData(256, 256);
    for (let i = 0; i < 65536; i++) {
      const v = Math.round(random(`g${i}`) * 255);
      im.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL("image/png");
  }, []);
  return <AbsoluteFill style={{ backgroundImage: `url(${url})`, backgroundSize: "384px 384px", backgroundPosition: `${Math.floor(random(`x${f}`) * 384)}px ${Math.floor(random(`y${f}`) * 384)}px`, opacity: 0.06, mixBlendMode: "overlay" }} />;
};
