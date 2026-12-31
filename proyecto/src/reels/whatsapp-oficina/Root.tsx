import React from "react";
import { Composition, Still } from "remotion";
import { FPS, FRAMES } from "./letra";
import { Portada } from "./Portada";
import { WhatsappOficina } from "./WhatsappOficina";

// --props: revisa (avisa por consola de solapes, de salidas de la zona segura y de lo que no se puede tapar) · fotos (fotogramas sueltos de Blender en vez del vídeo)
export const Root: React.FC = () => (
  <>
    <Composition id="WhatsappOficina" component={WhatsappOficina} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} defaultProps={{ revisa: false, fotos: false }} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
