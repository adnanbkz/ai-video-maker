import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { HackeoReel, DURATION as hackeoDur } from "./hackeo/HackeoReel";
import { HackeoThumb } from "./hackeo/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Hackeo" component={HackeoReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(hackeoDur * 30)} />
    <Composition id="HackeoThumb" component={HackeoThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
