import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { JuegosReel, DURATION as juegosDur } from "./juegos/JuegosReel";
import { JuegosThumb } from "./juegos/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Juegos" component={JuegosReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(juegosDur * 30)} />
    <Composition id="JuegosThumb" component={JuegosThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
