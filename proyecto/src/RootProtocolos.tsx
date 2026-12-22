import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { ProtocolosReel, ProtocolosThumb, DURATION as dur } from "./protocolos/ProtocolosReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Protocolos" component={ProtocolosReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} defaultProps={{ mix: true }} />
    <Composition id="ProtocolosVoz" component={ProtocolosReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} defaultProps={{ mix: false }} />
    <Composition id="ProtocolosThumb" component={ProtocolosThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
