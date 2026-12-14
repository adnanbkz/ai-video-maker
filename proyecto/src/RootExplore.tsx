import React from "react";
import { Composition } from "remotion";
import { ExploreReel, DURATION } from "./explore/ExploreReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Explore" component={ExploreReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ mix: "explore" }} />
    <Composition id="ExploreSinMusica" component={ExploreReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ mix: "explore_sin-musica" }} />
  </>
);
