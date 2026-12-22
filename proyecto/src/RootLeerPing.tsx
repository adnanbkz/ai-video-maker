import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { PingReel, DURATION } from "./leerping/PingReel";
import { PingPortada } from "./leerping/PingPortada";

export const Root: React.FC = () => (
  <>
    <Composition id="LeerPing" component={PingReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="LeerPingPortada" component={PingPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
