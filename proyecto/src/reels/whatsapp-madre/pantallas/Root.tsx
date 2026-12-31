// Pantallas del reel whatsapp-madre: secuencia JPG que Blender pone en el móvil. Render: tools/reels/whatsapp-madre/pantallas.sh
import React from "react";
import { Composition } from "remotion";
import { Fuentes, FPS, FRAMES } from "./base";
import { Movil } from "./Movil";

const M: React.FC = () => <Fuentes><Movil /></Fuentes>;
export const Root: React.FC = () => <Composition id="Movil" component={M} width={900} height={1800} fps={FPS} durationInFrames={FRAMES} />;
