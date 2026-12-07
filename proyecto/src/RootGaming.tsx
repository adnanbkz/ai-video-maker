import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { GamingYT, DURATION } from "./gaming/GamingYT";
import { GamingThumb } from "./gaming/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GamingYT" component={GamingYT} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="GamingThumb" component={GamingThumb} width={1280} height={720} fps={30} durationInFrames={1} />
  </>
);
