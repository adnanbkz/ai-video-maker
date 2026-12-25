import React from "react";
import { Composition } from "remotion";
import { CdnPullPush, DURATION } from "./CdnPullPush";
export const Root: React.FC = () => (
  <Composition id="CdnPullPush" component={CdnPullPush} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
