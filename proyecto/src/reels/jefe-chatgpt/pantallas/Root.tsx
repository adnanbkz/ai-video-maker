import React from "react";
import { Composition, Still, useCurrentFrame } from "remotion";
import { FPS, fr, Fuentes, T } from "./base";
import { Baja, Caja, Despido } from "./Papeles";
import { Portatil } from "./Portatil";

const tramo = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const Tuya = () => <Fuentes><Caja de="TUS" /></Fuentes>, Suya = () => <Fuentes><Caja de="MIS" /></Fuentes>;
const H1 = () => <Fuentes><Baja /></Fuentes>, H2 = () => <Fuentes><Despido /></Fuentes>, P = () => <Fuentes><Portatil /></Fuentes>;
// las hojas que cambian delante de ti. El número del fotograma es el del vídeo; se sacan solo los del tramo (pantallas.sh)
const Raya = () => { const t = useCurrentFrame() / FPS; return <Fuentes><Baja raya={tramo(t, T.subraya, T.subraya + 0.55)} /></Fuentes>; };
const Escribe = () => { const t = useCurrentFrame() / FPS; return <Fuentes><Despido escrito={tramo(t, T.escribe, T.rubrica - 0.12)} firma={tramo(t, T.rubrica, T.escrito)} /></Fuentes>; };
export const Root: React.FC = () => (
  <>
    <Still id="caja-tuya" component={Tuya} width={1520} height={960} />
    <Still id="caja-suya" component={Suya} width={1520} height={960} />
    <Still id="papel-baja" component={H1} width={1480} height={1040} />
    <Still id="papel-despido" component={H2} width={1480} height={1040} />
    <Composition id="portatil" component={P} width={1920} height={1080} fps={FPS} durationInFrames={fr("mirilla")} />
    <Composition id="raya" component={Raya} width={1480} height={1040} fps={FPS} durationInFrames={fr("mirilla")} />
    <Composition id="escribe" component={Escribe} width={1480} height={1040} fps={FPS} durationInFrames={fr("mirilla")} />
  </>
);
