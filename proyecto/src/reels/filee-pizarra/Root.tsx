import React from "react";
import { Composition } from "remotion";
import { END, FileePizarra, FileePizarraPortada } from "./FileePizarra";
export const Root: React.FC = () => (
  <>
    <Composition id="FileePizarra" component={FileePizarra} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="FileePizarraPortada" component={FileePizarraPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
