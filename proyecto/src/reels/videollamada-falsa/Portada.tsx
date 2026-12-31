// Portada: el primer fotograma (public/videollamada-falsa/portada.jpg, lo pondrá montar.sh) con el mismo título. Dentro del recorte 3:4 (y 240–1680).
import React from "react";
import { AbsoluteFill, getStaticFiles, Img, staticFile } from "remotion";
import { useFonts } from "../../estilos/pov/PovTest";
import { Vineta } from "./Efectos";
import { Titulo, usePesos } from "./letra";

const FOTO = "videollamada-falsa/portada.jpg";
export const Portada: React.FC = () => {
  useFonts();
  usePesos();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {getStaticFiles().some((f) => f.name === FOTO) && <Img src={staticFile(FOTO)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />}
      <Vineta />
      <Titulo />
    </AbsoluteFill>
  );
};
