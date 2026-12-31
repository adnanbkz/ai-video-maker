import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { DURATION, HistorialclaudeReel } from "./HistorialclaudeReel";

export const RemotionRoot: React.FC = () => (
  <Composition id="Historialclaude" component={HistorialclaudeReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
);
