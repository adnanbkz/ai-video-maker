import React from "react";
import { Composition } from "remotion";
import { DURATION, ExamenDocumentos } from "./ExamenDocumentos";
export const Root: React.FC = () => (
  <Composition id="ExamenDocumentos" component={ExamenDocumentos} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
