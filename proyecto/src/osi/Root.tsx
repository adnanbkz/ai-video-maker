import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { OsiReel, DURATION } from "./OsiReel";
import { OsiThumb } from "./Thumb";

export const OsiRoot: React.FC = () => (
  <>
    <Composition id="Osi" component={OsiReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
    <Composition id="OsiThumb" component={OsiThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
