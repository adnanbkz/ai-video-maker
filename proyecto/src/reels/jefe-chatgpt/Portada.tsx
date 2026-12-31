// Portada: el primer fotograma (public/jefe-chatgpt/portada.jpg, lo pone montar.sh) y el mismo título, un poco mayor. Dentro del recorte 3:4 (y 240–1680).
import React from "react";
import { AbsoluteFill, getStaticFiles, Img, staticFile } from "remotion";
import { useFonts } from "../../estilos/pov/PovTest";
import { Vineta } from "./Efectos";
import { Titulo, usePesos } from "./letra";

const FOTO = "jefe-chatgpt/portada.jpg";
export const Portada: React.FC = () => {
  useFonts();
  usePesos();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {getStaticFiles().some((f) => f.name === FOTO) && <Img src={staticFile(FOTO)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />}
      <Vineta />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,.35) 0, rgba(0,0,0,.4) 540px, rgba(0,0,0,0) 760px)" }} />
      <Titulo bases={[352, 466, 604]} tam={114} />
    </AbsoluteFill>
  );
};
