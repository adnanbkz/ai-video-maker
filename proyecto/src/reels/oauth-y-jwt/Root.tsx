import React from "react";
import { Composition } from "remotion";
import { DURATION, OauthJwt } from "./OauthJwt";
export const Root: React.FC = () => (
  <Composition id="OauthJwt" component={OauthJwt} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
