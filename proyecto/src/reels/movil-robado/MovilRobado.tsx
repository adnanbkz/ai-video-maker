// movil-robado (N02): «Te han robado el móvil. Tienes 5 minutos.» La imagen es una sola toma de Blender (tools/reels/movil-robado/dormitorio.py → public/movil-robado/escena.mp4);
// aquí van los textos, los zooms, el congelado del final y el sonido.
import React from "react";
import { AbsoluteFill, Audio, Easing, Freeze, getStaticFiles, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Grano, Vineta } from "./Efectos";
import { F, FPS, Linea, ORO, SERIF, SOMBRA_TITULO, T, Titulo, usePesos } from "./letra";
import { Lista } from "./Lista";
import { Opciones } from "./Opciones";
import { Pastilla } from "./Pastilla";
import { Revisa } from "./Revisa";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "movil-robado/escena.mp4", MEZCLA = "mix/movil-robado.wav";
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);

/** Golpe de zoom en la respuesta: 3 fotogramas de subida y vuelve despacio. */
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

/** fotos: en vez del vídeo, la foto suelta public/movil-robado/prueba/fNNNNN.png de cada fotograma (la pone prueba.mjs) */
export const MovilRobado: React.FC<{ revisa?: boolean; fotos?: boolean }> = ({ revisa = false, fotos = false }) => {
  useFonts();
  usePesos();
  const f = useCurrentFrame();
  const t = useT();
  const cong = Math.round(T.congela * FPS); // de aquí al final, la imagen se queda quieta
  const oscuro = k(t, T.congela, T.congela + 0.35);
  const preg = k(t, T.pregunta - F, T.pregunta + 0.25);
  const foto = `movil-robado/prueba/f${String(Math.min(f, cong)).padStart(5, "0")}.png`;
  // al congelar se acerca desde arriba: la cara baja un poco y la pregunta (acaba en y 444) queda en la frente, por encima de los ojos (y 453)
  const zoom = golpe(t, 0.045) * (1 + 0.062 * k(t, T.congela, T.congela + 0.7, Easing.out(Easing.cubic)) + 0.018 * k(t, T.congela, T.fin));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: t < T.congela ? "540px 804px" : "560px 0px" }}>
        {fotos ? hay(foto) && <Img src={staticFile(foto)} style={{ width: 1080, height: 1920 }} /> : hay(ESCENA) && <Freeze frame={cong} active={f > cong}><OffthreadVideo src={staticFile(ESCENA)} muted style={{ width: 1080, height: 1920 }} /></Freeze>}
      </AbsoluteFill>
      <Vineta />
      <Grano />
      {oscuro > 0 && <AbsoluteFill style={{ opacity: oscuro, background: "linear-gradient(180deg, rgba(2,4,10,.62) 0%, rgba(2,4,10,.50) 40%, rgba(2,4,10,.62) 100%)" }} />}
      {t < T.gancho_fin && <Titulo opacidad={1 - k(t, T.gancho_fin - 0.15, T.gancho_fin)} />}
      <Subtitulos t={t} />
      <Opciones t={t} golpe={golpe(t, 0.02)} />
      <Lista t={t} />
      <Pastilla t={t} />
      {preg > 0 && ["¿Dónde apareció", "el tuyo?"].map((l, i) => (
        <Linea key={l} capa="pregunta" y={327 + i * 92} tam={98} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={preg} estilo={{ fontStyle: "italic" }}>
          {l}
        </Linea>
      ))}
      {hay(MEZCLA) && <Audio src={staticFile(MEZCLA)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
