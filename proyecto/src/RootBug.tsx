import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { BugReel, DURATION as bugDur } from "./bug/BugReel";
import { BugThumb } from "./bug/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Bug" component={BugReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(bugDur * 30)} />
    <Composition id="BugThumb" component={BugThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
