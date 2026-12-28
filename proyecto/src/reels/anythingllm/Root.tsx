import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { AnythingReel, DURATION as dur } from "./AnythingReel";
import { AnythingThumb } from "./Thumb";

const Mudo: React.FC = () => <AnythingReel mute />;
const f = Math.ceil(dur * 30);
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AnythingLLM" component={AnythingReel} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="AnythingLLMMudo" component={Mudo} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="AnythingLLMThumb" component={AnythingThumb} width={1080} height={1920} fps={30} durationInFrames={f} />
  </>
);
