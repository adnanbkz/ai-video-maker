// Reel guardia-3am (2026-12-27), estilo pov. La imagen sale de Blender (public/guardia-3am/escena.mp4, lo crea montar.sh);
// aquí van los textos con la letra de @weirdsecret_, el cronómetro, las opciones y los efectos de imagen.
// Todo anclado a tiempos.json: ningún segundo a mano.
import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, OffthreadVideo, staticFile } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Destello, Grano, Parpado, Vineta } from "./Efectos";
import { Etiqueta, GAFAS } from "./Etiqueta";
import { Fuerte, F, T, Titulo, usePesos } from "./letra";
import { Marcador } from "./Marcador";
import { Explica, Opciones } from "./Opciones";
import { Relleno, Zonas } from "./Relleno";
import { Revisa } from "./Revisa";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "guardia-3am/escena.mp4";
const MEZCLA = "mix/guardia-3am.wav";
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);

/** Golpe de zoom en la respuesta: 3 fotogramas de subida y vuelve despacio. */
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

export const Guardia3am: React.FC<{ relleno?: boolean; zonas?: boolean; revisa?: boolean }> = ({ relleno = false, zonas = false, revisa = false }) => {
  useFonts();
  usePesos();
  const t = useT();
  const oscuro = 0.75 * k(t, T.marcador, T.marcador + 0.3);
  const explica = Math.min(k(t, T.explica1 - 0.3, T.explica1), 1 - k(t, T.who_tecleo - 0.3, T.who_tecleo));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* con la imagen congelada, la cámara sigue acercándose muy despacio para que el final no se quede quieto */}
      <AbsoluteFill style={{ transform: `scale(${golpe(t, 0.08) + 0.09 * k(t, T.marcador, T.fin, Easing.linear)})`, transformOrigin: "540px 804px" }}>
        {!relleno && hay(ESCENA) ? <OffthreadVideo src={staticFile(ESCENA)} muted style={{ width: 1080, height: 1920 }} /> : <Relleno t={t} />}
      </AbsoluteFill>
      <Vineta />
      {/* la zona de la etiqueta, un poco más oscura: debajo pasan teclas blancas y pantallas */}
      {t < GAFAS && <AbsoluteFill style={{ opacity: 1 - k(t, GAFAS - 0.2, GAFAS), background: "radial-gradient(ellipse 470px 235px at 190px 1015px, rgba(0,0,0,.66) 0%, rgba(0,0,0,.56) 45%, rgba(0,0,0,.2) 78%, rgba(0,0,0,0) 100%)" }} />}
      {/* mientras se explica, la terminal de detrás del texto se apaga un poco */}
      {explica > 0 && <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 330px, #000 400px, #000 640px, rgba(0,0,0,0) 690px)", opacity: 0.72 * explica }} />}
      <Destello t={t} />
      <Parpado t={t} />
      <Grano />
      {oscuro > 0 && <AbsoluteFill style={{ background: "#000", opacity: oscuro }} />}
      {zonas && <Zonas />}

      {t < T.gancho_fin && (
        <Titulo
          capa="titulo"
          bases={[450, 563, 667]}
          opacidad={1 - k(t, T.gancho_fin - 0.3, T.gancho_fin)}
          lineas={[
            "¿Y si te suena",
            <>
              el <Fuerte>pager</Fuerte>
            </>,
            "a las 3 de la mañana?",
          ]}
        />
      )}
      <Etiqueta t={t} />
      <Subtitulos t={t} />
      {/* las opciones suben un 5 % (la D, un 8): más pisaría la etiqueta */}
      <AbsoluteFill style={{ transform: `scale(${golpe(t, 0.05)})`, transformOrigin: "540px 560px" }}>
        <Opciones t={t} />
      </AbsoluteFill>
      <Explica t={t} />
      <Marcador t={t} />
      {hay(MEZCLA) && <Audio src={staticFile(MEZCLA)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
