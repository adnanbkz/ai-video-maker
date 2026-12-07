import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { CaidasReel, DURATION as caidasDur } from "./caidas/CaidasReel";
import { CaidasThumb } from "./caidas/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Caidas" component={CaidasReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(caidasDur * 30)} />
    <Composition id="CaidasThumb" component={CaidasThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
