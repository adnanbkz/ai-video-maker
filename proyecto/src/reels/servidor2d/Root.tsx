import React from "react";
import { Composition, Still } from "remotion";
import { END, Servidor2D, Servidor2DPortada } from "./Servidor2D";

export const Root: React.FC = () => (
  <>
    <Composition id="Servidor2D" component={Servidor2D} width={1080} height={1920} fps={30} durationInFrames={Math.round(END * 30)} />
    <Still id="Portada" component={Servidor2DPortada} width={1080} height={1920} />
  </>
);
