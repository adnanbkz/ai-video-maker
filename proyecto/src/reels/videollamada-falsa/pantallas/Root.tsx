// Pantallas del reel videollamada-falsa: secuencias JPG que Blender pone en tu móvil y en el del jefe de verdad.
// Render: tools/reels/videollamada-falsa/pantallas.sh
import React from "react";
import { Composition } from "remotion";
import { FPS, Fuentes, T } from "./base";
import { Movil, MovilJefe } from "./Movil";

const dur = Math.round(T.congela * FPS) + 1; // el número de fotograma es el absoluto del reel
const M: React.FC = () => <Fuentes><Movil /></Fuentes>;
const J: React.FC = () => <Fuentes><MovilJefe /></Fuentes>;
export const Root: React.FC = () => (
  <>
    <Composition id="Movil" component={M} width={900} height={1800} fps={FPS} durationInFrames={dur} />
    <Composition id="MovilJefe" component={J} width={900} height={1800} fps={FPS} durationInFrames={dur} />
  </>
);
