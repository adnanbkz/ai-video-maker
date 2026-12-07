import React from "react";
import { Composition } from "remotion";
import { RsaReel, END } from "./rsa/RsaReel";
import { RsaThumb } from "./rsa/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Rsa" component={RsaReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="RsaThumb" component={RsaThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
