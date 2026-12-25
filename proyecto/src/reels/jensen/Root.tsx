import React from "react";
import { Composition } from "remotion";
import { JensenReel, JensenThumb, END } from "./JensenReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Jensen" component={JensenReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="JensenThumb" component={JensenThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
