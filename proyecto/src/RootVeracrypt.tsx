import React from "react";
import { Composition } from "remotion";
import { VeraReel, DURATION as dur } from "./veracrypt/VeraReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Veracrypt" component={VeraReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
  </>
);
