import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { IaNoRentableReel, DURATION as dur } from "./ianr/IaNoRentableReel";
import { IanrThumb } from "./ianr/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="IaNoRentable" component={IaNoRentableReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="IaNoRentableThumb" component={IanrThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
