// Entrada propia del reel GPU Unlock (el Root general tiene imports rotos de otros reels).
import React from "react";
import { Composition, registerRoot } from "remotion";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { GpuReel, DURATION } from "./GpuReel";
import { GpuThumb } from "./Thumb";

const Root: React.FC = () => (
  <>
    <Composition id="GpuUnlock" component={GpuReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="GpuUnlockThumb" component={GpuThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
registerRoot(Root);
