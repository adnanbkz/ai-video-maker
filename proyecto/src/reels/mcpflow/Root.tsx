import React from "react";
import { Composition } from "remotion";
import { DURATION, McpFlowPortada, McpFlowReel } from "./McpFlowReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="McpFlow" component={McpFlowReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
    <Composition id="McpFlowPortada" component={McpFlowPortada} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  </>
);
