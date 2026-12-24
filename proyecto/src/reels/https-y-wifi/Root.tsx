import React from "react";
import { Composition } from "remotion";
import { DURATION, HttpsWifi } from "./HttpsWifi";
export const Root: React.FC = () => (
  <Composition id="HttpsWifi" component={HttpsWifi} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
