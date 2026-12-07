import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { G61Reel, DURATION as d } from "./g61/G61Reel";
import { G61Thumb } from "./g61/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="G61" component={G61Reel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(d * 30)} />
    <Composition id="G61Thumb" component={G61Thumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
