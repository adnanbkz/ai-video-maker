import React from "react";
import { Composition } from "remotion";
import { VlanReel, END } from "./vlan/VlanReel";
import { VlanThumb } from "./vlan/Thumb";
export const Root: React.FC = () => (
  <>
    <Composition id="Vlan" component={VlanReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: true }} />
    <Composition id="VlanThumb" component={VlanThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
