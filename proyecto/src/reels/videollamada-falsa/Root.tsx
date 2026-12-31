import React from "react";
import { Composition, Still } from "remotion";
import { FPS, FRAMES } from "./letra";
import { Portada } from "./Portada";
import { VideollamadaFalsa } from "./VideollamadaFalsa";

// --props: fotos (fotogramas sueltos de Blender en vez del vídeo) · revisa (avisa por consola de solapes, salidas de la zona segura y cosas tapadas)
export const Root: React.FC = () => (
  <>
    <Composition id="VideollamadaFalsa" component={VideollamadaFalsa} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} defaultProps={{ fotos: false, revisa: false }} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
