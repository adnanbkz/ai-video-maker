import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { HumanoReel, DURATION as dur } from "./HumanoReel";
import { HumanoThumb } from "./Thumb";

const Mudo: React.FC = () => <HumanoReel mute />;
const Base: React.FC = () => <HumanoReel mute capa="base" />;
const Texto: React.FC = () => <HumanoReel mute capa="texto" />;
const f = Math.ceil(dur * 30);
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Humano" component={HumanoReel} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="HumanoMudo" component={Mudo} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="HumanoBase" component={Base} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="HumanoTexto" component={Texto} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="HumanoThumb" component={HumanoThumb} width={1080} height={1920} fps={30} durationInFrames={f} />
  </>
);
