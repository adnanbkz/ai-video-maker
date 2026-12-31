// Efectos de imagen, siempre por debajo de los textos: viñeta y grano (copiado de factura-aws-b).
import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

export const Vineta: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 68% at 50% 47%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)" }} />;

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
