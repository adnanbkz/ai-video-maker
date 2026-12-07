import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { ReposReel, DURATION as reposDur } from "./repos/ReposReel";
import { ReposThumb } from "./repos/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Repos" component={ReposReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(reposDur * 30)} />
    <Composition id="ReposThumb" component={ReposThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
