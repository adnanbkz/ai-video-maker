import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { BancosReel, DURATION as bancosDur } from "./bancos/BancosReel";
import { BancosThumb } from "./bancos/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Bancos" component={BancosReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(bancosDur * 30)} />
    <Composition id="BancosThumb" component={BancosThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
