// factura-aws-b (N06, 2026-12-29): el capítulo factura-aws remontado para empezar por el cobro. La imagen son los fotogramas limpios de Blender del
// original, reordenados (public/factura-aws-b/escena.mp4, lo crea montar.sh con «cuadros» de tiempos.json); aquí van los textos y los zooms.
import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, OffthreadVideo, staticFile } from "remotion";
import { k, useFonts, useT } from "../../estilos/pov/PovTest";
import { Destello, Grano, Vineta } from "./Efectos";
import { Etiqueta } from "./Etiqueta";
import { F, Linea, ORO, SERIF, SOMBRA_TITULO, T, Titulo, usePesos } from "./letra";
import { Lista } from "./Lista";
import { Opciones } from "./Opciones";
import { Revisa } from "./Revisa";
import { Subtitulos } from "./Subtitulos";

const ESCENA = "factura-aws-b/escena.mp4";
const MEZCLA = "mix/factura-aws-b.wav";
const hay = (n: string) => getStaticFiles().some((f) => f.name === n);

/** Golpe de zoom en la respuesta: 3 fotogramas de subida y vuelve despacio. */
const golpe = (t: number, cuanto: number) => 1 + cuanto * k(t, T.respuesta - F, T.respuesta + 2 * F, Easing.out(Easing.quad)) * (1 - k(t, T.respuesta + 2 * F, T.respuesta + 0.45, Easing.inOut(Easing.quad)));

/** Primer plano: el móvil más grande y más arriba, para que el cargo quede en el centro y el título quepa debajo. Se acerca muy despacio. */
export const encuadre = (t: number): React.CSSProperties => {
  const s = 1.165 + 0.035 * k(t, 0, T.corte_mapa, Easing.linear);
  return { transform: `translate(${1030 - 1036 * s}px, ${1066 - 1160 * s}px) scale(${s})`, transformOrigin: "0 0" };
};
/** La manta, más oscura detrás del título: tiene rayas de sol. */
export const SombraTitulo: React.FC<{ o?: number }> = ({ o = 1 }) => <AbsoluteFill style={{ opacity: o, background: "linear-gradient(transparent 1000px, rgba(4,6,12,.62) 1130px, rgba(4,6,12,.66) 1500px, rgba(4,6,12,.35) 1700px)" }} />;

export const FacturaAwsB: React.FC<{ revisa?: boolean }> = ({ revisa = false }) => {
  useFonts();
  usePesos();
  const t = useT();
  const cargo = t < T.corte_mapa - F / 2;
  // al final se acerca muy despacio al viejo de la barba; el monitor («CUOTA 334 DE 334») se sigue viendo
  const acerca = 1 + 0.07 * k(t, T.pregunta, T.fin, Easing.out(Easing.quad));
  const oscuro = k(t, T.pregunta - 0.1, T.pregunta + 0.25);
  const zoom: React.CSSProperties = cargo ? encuadre(t) : { transform: `scale(${golpe(t, 0.045) * acerca})`, transformOrigin: t < T.corte_jose ? "540px 804px" : "300px 560px" };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={zoom}>{hay(ESCENA) && <OffthreadVideo src={staticFile(ESCENA)} muted style={{ width: 1080, height: 1920 }} />}</AbsoluteFill>
      <Vineta />
      {cargo && <SombraTitulo />}
      {/* detrás de la factura, un poco más oscuro: debajo pasan teclas blancas y las manos */}
      {t >= T.etiqueta && t < T.corte_jose && <AbsoluteFill style={{ opacity: k(t, T.etiqueta, T.etiqueta + 0.15), maskImage: "linear-gradient(transparent 868px, #000 906px)", background: "radial-gradient(ellipse 500px 170px at 260px 985px, rgba(0,0,0,.72) 0%, rgba(0,0,0,.6) 45%, rgba(0,0,0,.2) 78%, rgba(0,0,0,0) 100%)" }} />}
      <Destello t={t} />
      <Grano />
      {/* al final se oscurece todo menos la cara y el monitor */}
      {oscuro > 0 && <AbsoluteFill style={{ opacity: oscuro, background: "linear-gradient(rgba(0,0,0,.25) 0, rgba(0,0,0,.05) 330px, rgba(0,0,0,.05) 780px, rgba(0,0,0,.74) 960px, rgba(0,0,0,.78) 1920px)" }} />}

      {cargo && <Titulo bases={[1176, 1352]} />}
      <Etiqueta t={t} />
      <Subtitulos t={t} />
      <Lista t={t} />
      <Opciones t={t} golpe={golpe(t, 0.02)} />
      {t >= T.pregunta && (
        <Linea capa="final" y={1085} tam={88} fuente={SERIF} peso={600} color={ORO} sombra={SOMBRA_TITULO} opacidad={k(t, T.pregunta, T.pregunta + 0.2)} estilo={{ fontStyle: "italic" }}>
          ¿Es culpa de José o tuya?
        </Linea>
      )}
      {hay(MEZCLA) && <Audio src={staticFile(MEZCLA)} />}
      {revisa && <Revisa />}
    </AbsoluteFill>
  );
};
