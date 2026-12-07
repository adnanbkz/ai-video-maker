import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { DuoReel, DURATION as duoDur } from "./duo10k/DuoReel";
import { DuoThumb } from "./duo10k/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Duo" component={DuoReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(duoDur * 30)} />
    <Composition id="DuoThumb" component={DuoThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
