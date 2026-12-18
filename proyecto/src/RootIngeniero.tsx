import React from "react";
import { Composition } from "remotion";
import { IngenieroReel, DURATION as dur } from "./ingeniero/IngenieroReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ingeniero" component={IngenieroReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} defaultProps={{ mix: true }} />
  </>
);
