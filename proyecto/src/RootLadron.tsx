import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { LadronReel, DURATION as ladDur } from "./ladron/LadronReel";
import { LadronThumb } from "./ladron/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ladron" component={LadronReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ladDur * 30)} />
    <Composition id="LadronThumb" component={LadronThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
