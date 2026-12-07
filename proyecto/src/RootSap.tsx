import React from "react";
import { Composition } from "remotion";
import { SapReel, END } from "./sap/SapReel";
import { SapThumb } from "./sap/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Sap" component={SapReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="SapThumb" component={SapThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
