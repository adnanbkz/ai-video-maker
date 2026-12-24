import React from "react";
import { Composition } from "remotion";
import { ServidorReel, ServidorThumb, END } from "./ServidorReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Servidor" component={ServidorReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="ServidorThumb" component={ServidorThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
