import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { GpReel, DURATION as d } from "./gp/GpReel";
import { GpThumb } from "./gp/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Gp" component={GpReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(d * 30)} />
    <Composition id="GpThumb" component={GpThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
