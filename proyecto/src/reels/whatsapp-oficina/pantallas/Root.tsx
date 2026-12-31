import React from "react";
import { Composition } from "remotion";
import { FPS, FRAMES, Fuentes } from "./base";
import { Monitor } from "./Monitor";
import { Movil } from "./Movil";

const con = (X: React.FC) => () => <Fuentes><X /></Fuentes>;
// los dos usan el fotograma ABSOLUTO del reel
export const Root: React.FC = () => (
  <>
    <Composition id="Monitor" component={con(Monitor)} width={1920} height={1080} fps={FPS} durationInFrames={FRAMES} />
    <Composition id="Movil" component={con(Movil)} width={900} height={1800} fps={FPS} durationInFrames={FRAMES} />
  </>
);
