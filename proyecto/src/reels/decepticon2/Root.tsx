import React from "react";
import { Composition } from "remotion";
import { DecepticonReel, DecepticonThumb, END } from "./DecepticonReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Decepticon2" component={DecepticonReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Decepticon2Thumb" component={DecepticonThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
