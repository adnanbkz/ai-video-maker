import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { GpusReel, DURATION } from "./gpus/GpusReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Gpus" component={GpusReel} defaultProps={{ mute: false }} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="GpusMute" component={GpusReel} defaultProps={{ mute: true }} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="GpusThumb" component={GpusReel} defaultProps={{ mute: true, thumb: true }} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  </>
);
