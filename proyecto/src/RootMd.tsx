import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { MdReel, DURATION } from "./mdag/MdReel";
import { MdPortada } from "./mdag/MdPortada";

export const Root: React.FC = () => (
  <>
  <Composition id="MdPortada" component={MdPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  <Composition id="MdAgentes" component={MdReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  </>
);
