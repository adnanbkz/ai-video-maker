import React from "react";
import { Composition } from "remotion";
import { DURATION, VeintePreguntas } from "./VeintePreguntas";
export const Root: React.FC = () => (
  <Composition id="VeintePreguntas" component={VeintePreguntas} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
