import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { BodaReel, DURATION as dur } from "./BodaReel";
import { BodaThumb } from "./Thumb";

const Mudo: React.FC = () => <BodaReel mute />;
const Base: React.FC = () => <BodaReel mute capa="base" />;
const Texto: React.FC = () => <BodaReel mute capa="texto" />;
const f = Math.ceil(dur * 30);
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BodaIA" component={BodaReel} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="BodaIAMudo" component={Mudo} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="BodaIABase" component={Base} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="BodaIATexto" component={Texto} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="BodaIAThumb" component={BodaThumb} width={1080} height={1920} fps={30} durationInFrames={f} />
  </>
);
