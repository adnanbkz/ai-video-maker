import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { JavaReel, DURATION as javaDur } from "./java/JavaReel";
import { JavaThumb } from "./java/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Java" component={JavaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(javaDur * 30)} />
    <Composition id="JavaThumb" component={JavaThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
