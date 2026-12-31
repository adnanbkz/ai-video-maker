// whatsapp-oficina (N03): textos encima de la escena de Blender.
// La imagen: en las pruebas, un PNG por fotograma (public/whatsapp-oficina/prueba/fNNNNN.png, con --props '{"fotos":true}'); en el vídeo, public/whatsapp-oficina/escena.mp4.
import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Grano, Vineta } from "./Efectos";
import { F, Linea, ORO, SERIF, SOMBRA_TITULO, T, Titulo, usePesos } from "./letra";
import { Opciones } from "./Opciones";
import { Revisa } from "./Revisa";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "whatsapp-oficina/escena.mp4", SONIDO = "mix/whatsapp-oficina.wav"; // los dos los pone montar.sh
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);
/** Golpe de zoom en la respuesta: 3 fotogramas de subida y vuelve despacio. */
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

export const WhatsappOficina: React.FC<{ revisa?: boolean; fotos?: boolean }> = ({ revisa = false, fotos = false }) => {
  useFonts();
  usePesos();
  const t = useT(), f = useCurrentFrame();
  const foto = `whatsapp-oficina/prueba/f${String(f).padStart(5, "0")}.png`;
  const acerca = 1 + 0.035 * k(t, T.congela, T.fin, Easing.linear); // el final está quieto, pero se sigue acercando muy despacio (estilo pov)
  const oscuro = k(t, T.congela - 0.05, T.congela + 0.25);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${golpe(t, 0.045) * acerca})`, transformOrigin: t < T.congela ? "540px 1100px" : "540px 620px" }}>
        {fotos ? <Img src={staticFile(foto)} style={{ width: 1080, height: 1920 }} /> : hay(ESCENA) && <OffthreadVideo src={staticFile(ESCENA)} muted style={{ width: 1080, height: 1920 }} />}
      </AbsoluteFill>
      <Vineta />
      {/* las mesas del fondo, más apagadas detrás del título */}
      {t < T.corte_cama - F / 2 && <AbsoluteFill style={{ background: "linear-gradient(rgba(3,5,10,.30) 0, rgba(3,5,10,.62) 330px, rgba(3,5,10,.62) 670px, transparent 745px)" }} />}
      <Grano />
      {oscuro > 0 && <AbsoluteFill style={{ opacity: oscuro, background: "rgba(0,0,0,.6)" }} />}

      {t < T.corte_cama - F / 2 && <Titulo />}
      <Subtitulos t={t} />
      <Opciones t={t} golpe={golpe(t, 0.02)} />
      {t >= T.congela && (
        <>
          <Linea capa="final" y={470} tam={84} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={k(t, T.congela, T.congela + 0.2)} estilo={{ fontStyle: "italic" }}>¿Quién lo deja abierto</Linea>
          <Linea capa="final" y={564} tam={84} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={k(t, T.congela, T.congela + 0.2)} estilo={{ fontStyle: "italic" }}>en tu oficina?</Linea>
        </>
      )}
      {!revisa && hay(SONIDO) && <Audio src={staticFile(SONIDO)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
