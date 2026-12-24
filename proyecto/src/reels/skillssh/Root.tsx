import React from "react";
import { Composition } from "remotion";
import { SkillsReel, SkillsThumb, DURATION } from "./SkillsReel";
export const Root: React.FC = () => (
  <>
    <Composition id="SkillsSh" component={SkillsReel} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
    <Composition id="SkillsShThumb" component={SkillsThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
