import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { NocaReel, NocaThumb, DURATION as dur } from "./noca/NocaReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Noca" component={NocaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} defaultProps={{ mix: true }} />
    <Composition id="NocaVoz" component={NocaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} defaultProps={{ mix: false }} />
    <Composition id="NocaThumb" component={NocaThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
