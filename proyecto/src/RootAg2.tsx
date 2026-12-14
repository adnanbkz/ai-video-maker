import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { AG2Reel, DURATION as dur } from "./ag2/AG2Reel";
import { AG2Thumb } from "./ag2/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AlphaGenome2" component={AG2Reel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="AlphaGenome2Thumb" component={AG2Thumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
