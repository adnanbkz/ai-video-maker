import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/700.css";
import { DURATION, T3smartReel } from "./T3smartReel";

export const RemotionRoot: React.FC = () => (
  <Composition id="T3smart" component={T3smartReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
);
