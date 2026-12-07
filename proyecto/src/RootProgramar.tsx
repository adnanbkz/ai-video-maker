import React from "react";
import { Composition } from "remotion";
import { ProgramarReel, END } from "./programar/ProgramarReel";
import { ProgramarThumb } from "./programar/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Programar" component={ProgramarReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="ProgramarThumb" component={ProgramarThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
