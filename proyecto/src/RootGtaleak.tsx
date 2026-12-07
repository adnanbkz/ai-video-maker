import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { LeakReel, DURATION as leakDur } from "./gtaleak/LeakReel";
import { LeakThumb } from "./gtaleak/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Gtaleak" component={LeakReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(leakDur * 30)} />
    <Composition id="GtaleakThumb" component={LeakThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
