import React from "react";
import { Composition } from "remotion";
import { AnnasReel, DURATION as dur } from "./annas/AnnasReel";
import { AnnasThumb } from "./annas/Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Annas" component={AnnasReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="AnnasThumb" component={AnnasThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
