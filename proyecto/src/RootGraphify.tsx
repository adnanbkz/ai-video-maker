import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { GraphifyReel, GraphifyThumb, DURATION as dur } from "./graphify/GraphifyReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Graphify" component={GraphifyReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} defaultProps={{ mix: true }} />
    <Composition id="GraphifyVoz" component={GraphifyReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} defaultProps={{ mix: false }} />
    <Composition id="GraphifyThumb" component={GraphifyThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
