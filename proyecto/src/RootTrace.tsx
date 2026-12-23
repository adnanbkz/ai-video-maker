import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import { TraceReel, DURATION } from "./trace/TraceReel";
import { TracePortada } from "./trace/TracePortada";
import { TraceKodek, TraceKodekPortada, DURATION_K } from "./trace/TraceKodek";

export const Root: React.FC = () => (
  <>
    <Composition id="TracePortada" component={TracePortada} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Trace" component={TraceReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="TraceK" component={TraceKodek} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION_K * 30)} />
    <Composition id="TraceKPortada" component={TraceKodekPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
