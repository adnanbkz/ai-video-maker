// Portada: un fotograma del propio reel (public/guardia-3am/portada.jpg) y el título con su misma letra. Dentro del recorte 3:4 (y 240–1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useFonts } from "../../estilos/pov/PovTest";
import { Vineta } from "./Efectos";
import { Fuerte, Titulo, usePesos } from "./letra";

export const Portada: React.FC = () => {
  useFonts();
  usePesos();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile("guardia-3am/portada.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", transform: "translateX(-60px) scale(1.12)" }} />
      <Vineta />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,.55) 0, rgba(0,0,0,.45) 560px, rgba(0,0,0,0) 860px)" }} />
      <Titulo capa="titulo" tam={104} bases={[400, 540, 668]} lineas={["¿Y si te suena", <>el <Fuerte>pager</Fuerte></>, "a las 3 de la mañana?"]} />
    </AbsoluteFill>
  );
};
