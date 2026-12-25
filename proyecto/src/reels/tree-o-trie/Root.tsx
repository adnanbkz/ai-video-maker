import React from "react";
import { Composition } from "remotion";
import { DURATION, TecladoTrie } from "./TecladoTrie";
export const Root: React.FC = () => (
  <Composition id="TecladoTrie" component={TecladoTrie} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
