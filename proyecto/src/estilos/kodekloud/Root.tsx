import React from "react";
import { Composition } from "remotion";
import { DURATION, KodekloudDemo, KodekloudPiezas, KodekloudPortada } from "./Demo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="KodekloudDemo" component={KodekloudDemo} width={1080} height={1920} fps={30} durationInFrames={DURATION * 30} />
    <Composition id="KodekloudPortada" component={KodekloudPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="KodekloudPiezas" component={KodekloudPiezas} width={1080} height={1920} fps={30} durationInFrames={30} />
  </>
);
