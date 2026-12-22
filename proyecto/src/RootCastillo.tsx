import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { CastilloPortada, CastilloReel, DURATION as dur } from "./castillo/CastilloReel";

export const Root: React.FC = () => (
  <>
    <Composition id="Castillo" component={CastilloReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="CastilloPortada" component={CastilloPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
