import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/500.css";
import { PovTest, DURATION } from "./PovTest";

export const RemotionRoot: React.FC = () => (
  <Composition id="PovTest" component={PovTest} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} />
);
