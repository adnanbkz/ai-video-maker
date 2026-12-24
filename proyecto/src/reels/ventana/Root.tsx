import React from "react";
import { Composition } from "remotion";
import { DURATION, VentanaPortada, VentanaReel } from "./VentanaReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ventana" component={VentanaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="VentanaPortada" component={VentanaPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
