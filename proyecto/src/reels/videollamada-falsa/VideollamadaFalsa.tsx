// videollamada-falsa (N04, 2026-12-29), estilo pov. La imagen sale de Blender (public/videollamada-falsa/escena.mp4, lo crea montar.sh);
// aquí van los textos con la letra de la serie, las opciones, la regla y los efectos. Todo anclado a tiempos.json: ningún segundo a mano.
import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Destello, Grano, Vineta } from "./Efectos";
import { F, Linea, ORO, SERIF, SOMBRA_TITULO, T, Titulo, usePesos } from "./letra";
import { Opciones } from "./Opciones";
import { puesta, Regla } from "./Regla";
import { Revisa } from "./Revisa";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "videollamada-falsa/escena.mp4";
const MEZCLA = "mix/videollamada-falsa.wav";
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);
const lleno = { width: 1080, height: 1920 };

/** Golpe de zoom en la respuesta: 3 fotogramas de subida y vuelve despacio. */
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

// La pregunta va debajo de la cara y por encima de «Sígueme»: la linterna en el ojo es la última imagen y no se tapa
const PREGUNTA: [string, number][] = [["¿Tu jefe sabe", 978], ["encender", 1084], ["la cámara?", 1190]];

/** fotos: true usa public/videollamada-falsa/prueba/fNNNNN.png|jpg (fotogramas sueltos de Blender) en lugar del vídeo */
export const VideollamadaFalsa: React.FC<{ fotos?: boolean; revisa?: boolean }> = ({ fotos = false, revisa = false }) => {
  useFonts();
  usePesos();
  const t = useT();
  const f = `videollamada-falsa/prueba/f${String(useCurrentFrame()).padStart(5, "0")}`;
  const foto = [`${f}.png`, `${f}.jpg`].find(hay);
  const titulo = 1 - k(t, T.titulo_fuera, T.titulo_fuera + 0.3);
  const mano = k(t, T.golpecito - 0.14, T.golpecito - 0.04) * (1 - k(t, T.vuelve + 0.3, T.vuelve + 0.5)); // tu mano pasa por detrás del título
  const regla = puesta(t); // detrás de la regla, el móvil oscuro y desenfocado
  const oscuro = k(t, T.congela, T.congela + 0.3);
  const cerca = 1 + 0.045 * k(t, T.congela, T.fin, Easing.out(Easing.quad)); // congelada, pero acercándose muy despacio a la cara
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${golpe(t, 0.05) * cerca * (1 + 0.03 * regla)})`, transformOrigin: t < T.congela ? "540px 804px" : "640px 560px", filter: regla ? `blur(${16 * regla}px) brightness(${1 - 0.55 * regla})` : undefined }}>
        {fotos ? foto && <Img src={staticFile(foto)} style={lleno} /> : hay(ESCENA) && <OffthreadVideo src={staticFile(ESCENA)} muted style={lleno} />}
      </AbsoluteFill>
      <Vineta />
      <Destello t={t} />
      <Grano />
      {oscuro > 0 && <AbsoluteFill style={{ opacity: oscuro, background: "linear-gradient(rgba(2,4,10,.30) 0%, rgba(2,4,10,.36) 44%, rgba(2,4,10,.66) 54%, rgba(2,4,10,.66) 100%)" }} />}
      {mano > 0 && <AbsoluteFill style={{ opacity: mano, background: "radial-gradient(ellipse 640px 300px at 540px 545px, rgba(3,8,10,.66) 0%, rgba(3,8,10,.60) 45%, rgba(3,8,10,0) 100%)" }} />}
      {titulo > 0 && <Titulo opacidad={titulo} />}
      <Subtitulos t={t} />
      <Opciones t={t} golpe={golpe(t, 0.02)} />
      <Regla t={t} />
      {oscuro > 0 && PREGUNTA.map(([txt, y]) => (
        <Linea key={txt} capa="pregunta" y={y} tam={106} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={oscuro} estilo={{ fontStyle: "italic" }}>{txt}</Linea>
      ))}
      {!fotos && hay(MEZCLA) && <Audio src={staticFile(MEZCLA)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
