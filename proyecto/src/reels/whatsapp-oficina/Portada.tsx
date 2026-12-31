// Portada: el primer fotograma (public/whatsapp-oficina/portada.jpg, lo pone montar.sh) con el título un poco mayor. Todo dentro del recorte 3:4 del perfil (y 240–1680).
import React from "react";
import { AbsoluteFill, getStaticFiles, Img, staticFile } from "remotion";
import { useFonts } from "../../estilos/pov/PovTest";
import { Vineta } from "./Efectos";
import { Titulo, usePesos } from "./letra";

const FOTO = "whatsapp-oficina/portada.jpg";
export const Portada: React.FC = () => {
  useFonts();
  usePesos();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {getStaticFiles().some((f) => f.name === FOTO) && <Img src={staticFile(FOTO)} style={{ width: 1080, height: 1920 }} />}
      <Vineta />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(3,5,10,.30) 0, rgba(3,5,10,.62) 330px, rgba(3,5,10,.62) 670px, transparent 745px)" }} />
      <Titulo bases={[414, 544, 664]} tam={101} />
    </AbsoluteFill>
  );
};
