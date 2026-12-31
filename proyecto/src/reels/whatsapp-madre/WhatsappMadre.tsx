// whatsapp-madre (N01): una toma de Blender (public/whatsapp-madre/escena.mp4) y, encima, los textos.
import React from "react";
import { AbsoluteFill, Audio, Easing, Freeze, getStaticFiles, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Grano, Vineta } from "./Efectos";
import { F, FPS, Linea, Mancha, ORO, SERIF, SOMBRA_TITULO, T, Titulo, usePesos } from "./letra";
import { Opciones } from "./Opciones";
import { Regla } from "./Regla";
import { Revisa } from "./Revisa";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "whatsapp-madre/escena.mp4", MEZCLA = "mix/whatsapp-madre.wav";
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

/** fotos: en vez del vídeo, un fotograma suelto de Blender (prueba.mjs) */
export const WhatsappMadre: React.FC<{ revisa?: boolean; fotos?: boolean }> = ({ revisa = false, fotos = false }) => {
  useFonts();
  usePesos();
  const f = useCurrentFrame();
  const t = useT();
  const oscuro = k(t, T.congela, T.congela + 0.3);
  const cong = Math.round(T.congela * FPS); // de aquí al final, la imagen se queda quieta
  const foto = `whatsapp-madre/prueba/f${String(Math.min(f, cong)).padStart(5, "0")}.jpg`;
  const zoom = golpe(t, 0.045) * (1 + 0.05 * k(t, T.congela, T.fin, Easing.out(Easing.quad)));
  const titulo = 1 - k(t, T.gancho_fin - 0.1, T.gancho_fin + 0.05);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: t < T.congela ? "540px 1100px" : "320px 760px" }}>
        {fotos ? <Img src={staticFile(foto)} style={{ width: 1080, height: 1920 }} /> : hay(ESCENA) && <Freeze frame={cong} active={f > cong}><OffthreadVideo src={staticFile(ESCENA)} muted style={{ width: 1080, height: 1920 }} /></Freeze>}
      </AbsoluteFill>
      <Vineta />
      <Grano />
      {oscuro > 0 && <AbsoluteFill style={{ opacity: oscuro, background: "rgba(2,4,10,.38)" }} />}
      {titulo > 0 && (
        <>
          <Mancha x={540} y={520} w={1240} h={640} o={titulo} />
          <Titulo opacidad={titulo} />
        </>
      )}
      <Subtitulos t={t} />
      <Opciones t={t} golpe={golpe(t, 0.02)} />
      <Regla t={t} />
      {oscuro > 0 && ["¿Cuántos", "táperes", "le debes?"].map((l, i) => (
        <Linea key={l} capa="pregunta" x={520} y={410 + i * 106} tam={104} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={oscuro} estilo={{ fontStyle: "italic", width: 520, textAlign: "center" }}>
          {l}
        </Linea>
      ))}
      {hay(MEZCLA) && <Audio src={staticFile(MEZCLA)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
