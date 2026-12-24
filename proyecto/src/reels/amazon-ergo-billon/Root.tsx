import React from "react";
import { Composition } from "remotion";
import { AmazonErgo, DURATION } from "./AmazonErgo";
export const Root: React.FC = () => (
  <Composition id="AmazonErgo" component={AmazonErgo} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
