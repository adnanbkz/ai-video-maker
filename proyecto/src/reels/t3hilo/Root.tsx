import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/700.css";
import { DURATION, T3hiloReel } from "./T3hiloReel";

export const RemotionRoot: React.FC = () => (
  <Composition id="T3hilo" component={T3hiloReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
);
