import React from "react";
import { Composition } from "remotion";
import { LoyalReel, LoyalThumb, DURATION } from "./LoyalReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Loyal6GB" component={LoyalReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Loyal6GBThumb" component={LoyalThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
