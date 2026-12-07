import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { EnterReel, DURATION as enterDur } from "./enter/EnterReel";
import { EnterThumb } from "./enter/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Enter" component={EnterReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(enterDur * 30)} />
    <Composition id="EnterThumb" component={EnterThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
