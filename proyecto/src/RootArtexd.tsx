import React from "react";
import { Composition } from "remotion";
import { ArtexdReel, END } from "./artexd/ArtexdReel";
import { ArtexdThumb } from "./artexd/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Artexd" component={ArtexdReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="ArtexdThumb" component={ArtexdThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
