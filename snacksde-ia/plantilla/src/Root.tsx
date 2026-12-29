import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import { Reel, DURATION } from "./Reel";
export const RemotionRoot: React.FC = () => (
  <Composition id="Snack" component={Reel} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} />
);
