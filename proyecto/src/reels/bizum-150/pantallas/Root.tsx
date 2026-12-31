// Pantallas de bizum-150: secuencias JPG que Blender pone en tu móvil y en el monitor de José. Render: tools/reels/bizum-150/pantallas.sh
import React from "react";
import { Composition } from "remotion";
import { Fuentes, FPS, RANGO } from "./base";
import { Jose } from "./Jose";
import { Movil } from "./Movil";

const dur = ([a, b]: readonly [number, number]) => b - a + 1;
const con = (C: React.FC) => () => <Fuentes><C /></Fuentes>;
const M = con(Movil), J = con(Jose);
export const Root: React.FC = () => (
  <>
    <Composition id="Movil" component={M} width={900} height={1800} fps={FPS} durationInFrames={dur(RANGO.movil)} />
    <Composition id="Jose" component={J} width={1920} height={1080} fps={FPS} durationInFrames={dur(RANGO.jose)} />
  </>
);
