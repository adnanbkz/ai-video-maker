import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { RtxReel, DURATION } from "./RtxReel";
import { RtxThumb } from "./Thumb";

const Root: React.FC = () => (
  <>
    <Composition id="Rtx" component={RtxReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Still id="RtxThumb" component={RtxThumb} width={1080} height={1920} />
  </>
);
registerRoot(Root);
