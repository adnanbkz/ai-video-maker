// bizum-150 (N07, 2026-12-29), estilo pov. La imagen sale de Blender (public/bizum-150/escena.mp4 en el vídeo; fotogramas sueltos en las pruebas);
// aquí van el título, las opciones, la regla, los subtítulos y la pregunta. Todo anclado a tiempos.json: ningún segundo a mano.
import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Grano, Vineta } from "./Efectos";
import { F, FPS, Linea, ORO, SERIF, SOMBRA_TITULO, T, Titulo, usePesos } from "./letra";
import { Opciones } from "./Opciones";
import { Regla } from "./Regla";
import { Revisa } from "./Revisa";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "bizum-150/escena.mp4";
const MEZCLA = "mix/bizum-150.wav";
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);

/** Golpe de zoom en la respuesta: 3 fotogramas de subida y vuelve despacio. */
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

/** La mesa, más oscura justo detrás del título (tiene rayas de sol), sin apagar el desayuno, el vaso ni el móvil. */
export const SombraTitulo: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <AbsoluteFill style={{ opacity: o, background: "radial-gradient(ellipse 520px 300px at 540px 575px, rgba(8,4,2,.74) 0%, rgba(8,4,2,.66) 45%, rgba(8,4,2,.28) 78%, rgba(8,4,2,0) 100%)" }} />
);

/** fotos: true usa public/bizum-150/prueba/fNNNNN.jpg (fotogramas sueltos de Blender) en lugar del vídeo. Desde «congela» la imagen es siempre la misma. */
export const Bizum150: React.FC<{ fotos?: boolean; revisa?: boolean }> = ({ fotos = false, revisa = false }) => {
  useFonts();
  usePesos();
  const t = useT();
  const f = Math.min(useCurrentFrame(), Math.round(T.congela * FPS));
  const foto = `bizum-150/prueba/f${String(f).padStart(5, "0")}.jpg`;
  const acerca = 1 + 0.05 * k(t, T.congela, T.fin, Easing.out(Easing.quad));
  const oscuro = k(t, T.congela, T.congela + 0.25);
  const titulo = 1 - k(t, T.gancho_fin - 0.3, T.gancho_fin);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${golpe(t, 0.045) * acerca})`, transformOrigin: t < T.corte_jose ? "540px 1100px" : "620px 620px" }}>
        {fotos ? hay(foto) && <Img src={staticFile(foto)} style={{ width: 1080, height: 1920 }} /> : hay(ESCENA) && <OffthreadVideo src={staticFile(ESCENA)} muted style={{ width: 1080, height: 1920 }} />}
      </AbsoluteFill>
      <Vineta />
      {titulo > 0 && <SombraTitulo o={titulo} />}
      <Grano />
      {/* al final solo se oscurece la parte de abajo, donde va la pregunta: el monitor, la pirámide y la cara son el chiste */}
      {oscuro > 0 && <AbsoluteFill style={{ opacity: oscuro, background: "linear-gradient(rgba(0,0,0,.06) 0, rgba(0,0,0,0) 1240px, rgba(0,0,0,.50) 1400px, rgba(0,0,0,.66) 1920px)" }} />}

      {titulo > 0 && <Titulo opacidad={titulo} />}
      <Subtitulos t={t} />
      <Opciones t={t} golpe={golpe(t, 0.02)} />
      <Regla t={t} />
      {t >= T.congela && (
        <Linea capa="final" y={1426} tam={86} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={k(t, T.congela, T.congela + 0.2)} estilo={{ fontStyle: "italic" }}>
          ¿Quién te debe un Bizum?
        </Linea>
      )}
      {!fotos && hay(MEZCLA) && <Audio src={staticFile(MEZCLA)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
