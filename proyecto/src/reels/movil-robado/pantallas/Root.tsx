// Pantallas del reel movil-robado: secuencias JPG que Blender pone en el ThinkPad y en el móvil. Render: tools/reels/movil-robado/pantallas.sh
import React from "react";
import { Composition } from "remotion";
import { Fuentes, FPS, RANGO } from "./base";
import { Movil } from "./Movil";
import { Portatil } from "./Portatil";

const dur = ([a, b]: readonly [number, number]) => b - a + 1;
const con = (C: React.FC) => () => <Fuentes><C /></Fuentes>;
const M = con(Movil), P = con(Portatil);
export const Root: React.FC = () => (
  <>
    <Composition id="Movil" component={M} width={900} height={1800} fps={FPS} durationInFrames={dur(RANGO.movil)} />
    <Composition id="Portatil" component={P} width={1920} height={1080} fps={FPS} durationInFrames={dur(RANGO.portatil)} />
  </>
);
