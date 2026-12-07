// Raíz mínima solo con los quiz de oficina ep2 (rm -rf) y ep3 (chmod), para no depender de composiciones a medias de otros reels.
import React from "react";
import { Composition } from "remotion";
import { RmrfThumb } from "./oficina/ThumbRmrf";
import { RmrfReel, DURATION as rmrfDur } from "./oficina/RmrfReel";
import { ChmodThumb } from "./oficina/ThumbChmod";
import { ChmodReel, DURATION as chmodDur } from "./oficina/ChmodReel";
export const RootRmrf: React.FC = () => (
  <>
    <Composition id="Rmrf" component={RmrfReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(rmrfDur * 30)} />
    <Composition id="RmrfThumb" component={RmrfThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Chmod" component={ChmodReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(chmodDur * 30)} />
    <Composition id="ChmodThumb" component={ChmodThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
