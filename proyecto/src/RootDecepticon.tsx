import React from "react";
import { Composition } from "remotion";
import { DecepticonReel, DecepticonThumb, END } from "./decepticon/DecepticonReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Decepticon" component={DecepticonReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="DecepticonThumb" component={DecepticonThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
