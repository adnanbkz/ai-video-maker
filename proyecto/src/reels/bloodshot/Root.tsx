import React from "react";
import { Composition } from "remotion";
import { BloodshotPortada, BloodshotReel, DURATION } from "./BloodshotReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BloodshotReel" component={BloodshotReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(DURATION * 30)} />
    <Composition id="BloodshotPortada" component={BloodshotPortada} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
