import React from "react";
import { Composition } from "remotion";
import { ModelPreview } from "./Preview";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ModelPreview" component={ModelPreview} width={1080} height={1920} fps={30} durationInFrames={60} />
  </>
);
