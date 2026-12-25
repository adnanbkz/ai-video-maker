import React from "react";
import { Composition } from "remotion";
import { DURATION, PythonRust } from "./PythonRust";
export const Root: React.FC = () => (
  <Composition id="PythonRust" component={PythonRust} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
