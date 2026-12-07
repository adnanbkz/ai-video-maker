import React from "react";
import { Composition } from "remotion";
import { ClaudeOAuthReel, DURATION } from "./claudeoauth/ClaudeOAuthReel";
import { ClaudeOAuthThumb } from "./claudeoauth/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="ClaudeOAuth" component={ClaudeOAuthReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="ClaudeOAuthThumb" component={ClaudeOAuthThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
