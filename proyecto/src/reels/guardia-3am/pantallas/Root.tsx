// Pantallas del reel guardia-3am: secuencias JPG que Blender pone en el portátil, el móvil y el monitor de José.
// Render: tools/reels/guardia-3am/pantallas.sh
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Calavera, Fuentes, FPS, RANGO } from "./base";
import { Jose } from "./Jose";
import { Movil } from "./Movil";
import { Portatil } from "./Portatil";

const dur = ([a, b]: readonly [number, number]) => b - a + 1;
const conFuentes = (C: React.FC) => () => <Fuentes><C /></Fuentes>;
const P = conFuentes(Portatil), M = conFuentes(Movil), J = conFuentes(Jose);
const Cal = conFuentes(() => (
  <AbsoluteFill style={{ background: "#B00A0A", alignItems: "center", justifyContent: "center" }}>
    <Calavera alto={940} color="#fff" masa={0.75} ancho={0.62} />
  </AbsoluteFill>
));

export const Root: React.FC = () => (
  <>
    <Composition id="Portatil" component={P} width={1920} height={1080} fps={FPS} durationInFrames={dur(RANGO.portatil)} />
    <Composition id="Movil" component={M} width={900} height={1800} fps={FPS} durationInFrames={dur(RANGO.movil)} />
    <Composition id="Jose" component={J} width={1920} height={1080} fps={FPS} durationInFrames={dur(RANGO.jose)} />
    <Composition id="Calavera" component={Cal} width={1024} height={1024} fps={FPS} durationInFrames={1} />
  </>
);
