import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import { MuseGlimmerReel, DURATION } from "./museglimmer/MuseGlimmerReel";
import { MuseGlimmerPortada } from "./museglimmer/MuseGlimmerPortada";

export const Root: React.FC = () => (
  <>
    <Composition id="MuseGlimmerPortada" component={MuseGlimmerPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="MuseGlimmer" component={MuseGlimmerReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  </>
);
