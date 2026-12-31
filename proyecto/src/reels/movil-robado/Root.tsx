import React from "react";
import { Composition, Still } from "remotion";
import { FPS, FRAMES } from "./letra";
import { MovilRobado } from "./MovilRobado";
import { Portada } from "./Portada";

// --props: revisa (avisa de solapes, de salidas de la zona segura y de lo que no se puede tapar, por consola) · fotos (fotogramas sueltos)
export const Root: React.FC = () => (
  <>
    <Composition id="MovilRobado" component={MovilRobado} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} defaultProps={{ revisa: false, fotos: false }} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
