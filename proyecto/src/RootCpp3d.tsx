import React from "react";
import { Composition } from "remotion";
import { Cpp3dReel, DURATION } from "./cpp3d/Cpp3dReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Cpp3d" component={Cpp3dReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ mix: "cpp3d" }} />
  </>
);
