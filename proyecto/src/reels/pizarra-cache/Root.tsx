import React from "react";
import { Composition } from "remotion";
import { DURATION, PizarraCache } from "./PizarraCache";
export const Root: React.FC = () => (
  <Composition id="PizarraCache" component={PizarraCache} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
