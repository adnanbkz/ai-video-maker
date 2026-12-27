import React from "react";
import { Composition, Still } from "remotion";
import { Guardia3am } from "./Guardia3am";
import { FPS, FRAMES } from "./letra";
import { Portada } from "./Portada";

// --props: relleno (fondo de prueba aunque exista la escena), zonas (dibuja las zonas del plan), revisa (avisa de solapes por consola)
export const Root: React.FC = () => (
  <>
    <Composition id="Guardia3am" component={Guardia3am} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} defaultProps={{ relleno: false, zonas: false, revisa: false }} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
