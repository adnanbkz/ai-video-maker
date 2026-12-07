import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { PrimerVirusReel, DURATION } from "./PrimerVirusReel";
import { PrimerVirusThumb } from "./Thumb";
export const PrimerVirusRoot: React.FC = () => (
  <>
    <Composition id="PrimerVirusThumb" component={PrimerVirusThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="PrimerVirus" component={PrimerVirusReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  </>
);
