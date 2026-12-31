// Portada: el primer fotograma (public/bizum-150/portada.jpg) con el título un poco mayor. Dentro del recorte 3:4 (y 240–1680).
import React from "react";
import { AbsoluteFill, getStaticFiles, Img, staticFile } from "remotion";
import { useFonts } from "../../estilos/pov/PovTest";
import { SombraTitulo } from "./Bizum150";
import { Vineta } from "./Efectos";
import { Titulo, usePesos } from "./letra";

const FOTO = "bizum-150/portada.jpg";
export const Portada: React.FC = () => {
  useFonts();
  usePesos();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {getStaticFiles().some((f) => f.name === FOTO) && <Img src={staticFile(FOTO)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />}
      <Vineta />
      <SombraTitulo />
      <Titulo bases={[430, 548, 690]} tam={98} />
    </AbsoluteFill>
  );
};
