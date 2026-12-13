import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { SpeedyTest, DURATION as dur } from "./speedy/SpeedyTest";

export const RemotionRoot: React.FC = () => (
  <>
    {(["A", "B", "C"] as const).map((v) => (
      <Composition key={v} id={`Speedy${v}`} component={SpeedyTest} defaultProps={{ v }} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    ))}
  </>
);
