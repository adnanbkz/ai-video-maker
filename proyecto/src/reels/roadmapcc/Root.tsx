import React from "react";
import { Composition } from "remotion";
import { DURATION, RoadmapPortada, RoadmapReel } from "./RoadmapReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Roadmap" component={RoadmapReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="RoadmapPortada" component={RoadmapPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
