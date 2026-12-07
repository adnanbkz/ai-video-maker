import React from "react";
import { Composition } from "remotion";
import { TerminosReel, DURATION } from "./terminos/TerminosReel";
import { TerminosThumb } from "./terminos/Thumb";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Terminos" component={TerminosReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="TerminosThumb" component={TerminosThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
