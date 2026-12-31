// jefe-chatgpt (N05): la imagen sale de Blender (tools/reels/jefe-chatgpt: escena.py y mirilla.py); aquí van los textos y los zooms.
import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Grano, Vineta } from "./Efectos";
import { F, Linea, ORO, SERIF, SOMBRA_TITULO, T, Titulo, usePesos } from "./letra";
import { Opciones } from "./Opciones";
import { Regla } from "./Regla";
import { Revisa } from "./Revisa";
import { Sello } from "./Sello";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "jefe-chatgpt/escena.mp4";
const MEZCLA = "mix/jefe-chatgpt.wav";
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);

/** Golpe de zoom en la respuesta: 3 fotogramas de subida y vuelve despacio. */
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

export const JefeChatgpt: React.FC<{ revisa?: boolean; fotos?: boolean }> = ({ revisa = false, fotos = false }) => {
  useFonts();
  usePesos();
  const f = useCurrentFrame();
  const t = useT();
  const acerca = 1 + 0.08 * k(t, T.congela, T.fin, Easing.linear); // a paso fijo: frenando, el último segundo se quedaba clavado
  // delante de la puerta respiras: sin esto, la madera se queda clavada diez segundos
  const quieto = 1 - k(t, T.ojo, T.congela);
  const re = t >= T.mirilla ? { s: 1.012 + 0.008 * Math.sin((t - T.mirilla) * 1.5 - 1.2) * quieto, x: 5 * Math.sin((t - T.mirilla) * 1.05) * quieto, y: 5 * Math.sin((t - T.mirilla) * 1.5) * quieto } : { s: 1, x: 0, y: 0 };
  const susto = [T.mirilla, T.timbre2].reduce((q, a) => q + (t >= a ? 7 * Math.exp(-(t - a) * 11) * Math.sin((t - a) * 85) : 0), 0); // el timbrazo
  const oscuro = k(t, T.pregunta - 0.1, T.pregunta + 0.25);
  const foto = `jefe-chatgpt/prueba/f${String(f).padStart(5, "0")}.png`;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${re.x + susto}px, ${re.y}px) scale(${golpe(t, 0.045) * acerca * re.s})`, transformOrigin: t < T.mirilla ? "540px 1290px" : "540px 788px" }}>
        {fotos ? hay(foto) && <Img src={staticFile(foto)} style={{ width: 1080, height: 1920 }} /> : hay(ESCENA) && <OffthreadVideo src={staticFile(ESCENA)} muted style={{ width: 1080, height: 1920 }} />}
      </AbsoluteFill>
      <Vineta />
      <Grano />
      {oscuro > 0 && <AbsoluteFill style={{ opacity: 0.34 * oscuro, background: "#000" }} />}
      <Titulo opacidad={1 - k(t, T.gran_idea - 0.12, T.gran_idea)} />
      <Subtitulos t={t} />
      <Opciones t={t} golpe={golpe(t, 0.02)} />
      <Sello t={t} />
      <Regla t={t} />
      {t >= T.pregunta && (
        <Linea capa="final" y={1075} tam={112} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={k(t, T.pregunta, T.pregunta + 0.2)} estilo={{ fontStyle: "italic" }}>
          ¿Le abres?
        </Linea>
      )}
      {hay(MEZCLA) && <Audio src={staticFile(MEZCLA)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
