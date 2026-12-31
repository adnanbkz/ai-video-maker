import React from "react";
import { Composition, Still } from "remotion";
import { FacturaAwsB } from "./FacturaAwsB";
import { FPS, FRAMES } from "./letra";
import { Portada } from "./Portada";

// --props: revisa (avisa de solapes, de salidas de la zona segura y de lo que no se puede tapar, por consola)
export const Root: React.FC = () => (
  <>
    <Composition id="FacturaAwsB" component={FacturaAwsB} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} defaultProps={{ revisa: false }} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
