import React from "react";
import { Composition } from "remotion";
import { DURATION, YoutubeBorroso } from "./YoutubeBorroso";
export const Root: React.FC = () => (
  <Composition id="YoutubeBorroso" component={YoutubeBorroso} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
