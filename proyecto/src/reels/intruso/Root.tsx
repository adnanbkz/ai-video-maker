import React from "react";
import { Composition } from "remotion";
import { IntrusoReel, IntrusoThumb, END } from "./IntrusoReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Intruso" component={IntrusoReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="IntrusoThumb" component={IntrusoThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
