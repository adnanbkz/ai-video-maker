import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { FaceReel, Fondo, Textos, DURATION as dur } from "./FaceReel";
import { FaceThumb } from "./Thumb";

const f = Math.ceil(dur * 30);
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="FaceStealer" component={FaceReel} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="FaceStealerFondo" component={Fondo} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="FaceStealerTextos" component={Textos} width={1080} height={1920} fps={30} durationInFrames={f} />
    <Composition id="FaceStealerThumb" component={FaceThumb} width={1080} height={1920} fps={30} durationInFrames={f} />
  </>
);
