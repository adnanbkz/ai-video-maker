import React from "react";
import { Composition, Still } from "remotion";
import { END, Cheat2D, Cheat2DPortada } from "./Cheat2D";

export const Root: React.FC = () => (
  <>
    <Composition id="Cheat2D" component={Cheat2D} width={1080} height={1920} fps={30} durationInFrames={Math.round(END * 30)} />
    <Still id="Portada" component={Cheat2DPortada} width={1080} height={1920} />
  </>
);
