// Portada: el primer fotograma (public/factura-aws-b/portada.jpg, lo pone montar.sh), con el mismo encuadre y el título un poco mayor. Dentro del recorte 3:4 (y 240–1680).
import React from "react";
import { AbsoluteFill, getStaticFiles, Img, staticFile } from "remotion";
import { useFonts } from "../../estilos/pov/PovTest";
import { Vineta } from "./Efectos";
import { encuadre, SombraTitulo } from "./FacturaAwsB";
import { Titulo, usePesos } from "./letra";

const FOTO = "factura-aws-b/portada.jpg";
export const Portada: React.FC = () => {
  useFonts();
  usePesos();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {getStaticFiles().some((f) => f.name === FOTO) && <Img src={staticFile(FOTO)} style={{ width: 1080, height: 1920, objectFit: "cover", ...encuadre(0) }} />}
      <Vineta />
      <SombraTitulo />
      <Titulo bases={[1200, 1395]} tam={97} cifra={224} />
    </AbsoluteFill>
  );
};
