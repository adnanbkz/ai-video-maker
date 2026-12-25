import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { NvdriverReel, DURATION as dur } from "./NvdriverReel";
import { NvdriverThumb } from "./Thumb";

const Mute: React.FC = () => <NvdriverReel mute />;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Nvdriver" component={NvdriverReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="NvdriverMudo" component={Mute} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
    <Composition id="NvdriverThumb" component={NvdriverThumb} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(dur * 30)} />
  </>
);
