import React from "react";
import { Composition } from "remotion";
import { ClaudeAppsReel, END } from "./claudeapps/ClaudeAppsReel";
import { ClaudeAppsThumb } from "./claudeapps/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="ClaudeApps" component={ClaudeAppsReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="ClaudeAppsThumb" component={ClaudeAppsThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
