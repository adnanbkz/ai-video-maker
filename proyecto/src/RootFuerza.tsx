import React from "react";
import { Composition } from "remotion";
import { FuerzaReel, END } from "./fuerza/FuerzaReel";
import { FuerzaThumb } from "./fuerza/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Fuerza" component={FuerzaReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="FuerzaThumb" component={FuerzaThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
