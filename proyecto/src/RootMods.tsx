import React from "react";
import { Composition } from "remotion";
import { ModsReel, END } from "./mods/ModsReel";
import { ModsThumb } from "./mods/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Mods" component={ModsReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="ModsThumb" component={ModsThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
