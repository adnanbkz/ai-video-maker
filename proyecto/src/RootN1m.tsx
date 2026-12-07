import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { N1mReel, DURATION as dur } from "./n1m/N1mReel";
import { N1mThumb } from "./n1m/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="N1m" component={N1mReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="N1mThumb" component={N1mThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
