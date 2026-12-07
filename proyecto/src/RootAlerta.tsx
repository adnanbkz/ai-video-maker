import React from "react";
import { Composition } from "remotion";
import { AlertaAReel, END as ENDA } from "./alerta/AlertaA";
import { AlertaAThumb } from "./alerta/ThumbA";
import { AlertaBThumb } from "./alerta/ThumbB";
import { AlertaBReel, END as ENDB } from "./alerta/AlertaB";
export const Root: React.FC = () => (
  <>
    <Composition id="AlertaA" component={AlertaAReel} durationInFrames={Math.ceil(ENDA * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="AlertaB" component={AlertaBReel} durationInFrames={Math.ceil(ENDB * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="AlertaAThumb" component={AlertaAThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AlertaBThumb" component={AlertaBThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
