import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { MotoReel, DURATION as motoDur } from "./motorola/MotoReel";
import { MotoThumb } from "./motorola/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Moto" component={MotoReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(motoDur * 30)} />
    <Composition id="MotoThumb" component={MotoThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
