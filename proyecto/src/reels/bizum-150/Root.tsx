import React from "react";
import { Composition, Still } from "remotion";
import { Bizum150 } from "./Bizum150";
import { FPS, FRAMES } from "./letra";
import { Portada } from "./Portada";

// --props: fotos (fotogramas sueltos en vez del vídeo) · revisa (avisa por consola de solapes, de salidas de la zona segura y de lo que no se puede tapar)
export const Root: React.FC = () => (
  <>
    <Composition id="Bizum150" component={Bizum150} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} defaultProps={{ fotos: false, revisa: false }} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
