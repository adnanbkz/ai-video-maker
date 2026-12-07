import React from "react";
import { Composition } from "remotion";
import { CaliReel, DURATION as dur } from "./cali/CaliReel";
import { CaliThumb } from "./cali/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Cali" component={CaliReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="CaliThumb" component={CaliThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
