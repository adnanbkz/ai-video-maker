// Letra de @weirdsecret_ y utilidades de tiempo de bizum-150 (copiado de factura-aws-b).
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import tiempos from "./tiempos.json";

// tiempos.json trae 4 decimales (35.1667 es el fotograma 1055, que está en 35.16666…): se ajusta al fotograma exacto o todo llegaría uno tarde
const enFoto = (s: number) => Math.round(s * tiempos.fps) / tiempos.fps;
export const T = Object.fromEntries(Object.entries(tiempos.t).map(([n, s]) => [n, enFoto(s)])) as typeof tiempos.t;
export const PALABRAS = tiempos.palabras;
export const DUDA = (tiempos.duda as [number, string][]).map(([s, l]) => [enFoto(s), l] as const); // por dónde va el cursor en la cuenta atrás
export const FPS = tiempos.fps;
export const FRAMES = tiempos.frames;
export const F = 1 / FPS; // un fotograma, en segundos

export const SERIF = "'EB Garamond', Georgia, serif";
export const SANS = "Inter, sans-serif";
export const MONO = "'JetBrains Mono', monospace";
export const BLANCO = "#FFFFFF";
export const ROJO = "#FF1A14";
export const VERDE = "#00FF66";
export const ORO = "#F7E04B";

// sombras: la del título es amplia y suave; la de la etiqueta y la narración, corta y más dura
export const SOMBRA_TITULO = "0 2px 4px rgba(0,0,0,.45), 0 3px 14px rgba(0,0,0,.55), 0 4px 34px rgba(0,0,0,.45)";
export const SOMBRA_TEXTO = "0 1px 2px rgba(0,0,0,.8), 0 0 6px rgba(0,0,0,.6), 0 2px 12px rgba(0,0,0,.6), 0 3px 26px rgba(0,0,0,.45)";
// la narración puede caer encima de cualquier cosa (luces, teclado): halo oscuro más cerrado para que se lea siempre
export const SOMBRA_NARRACION = "0 1px 2px rgba(0,0,0,.9), 0 0 8px rgba(0,0,0,.75), 0 0 18px rgba(0,0,0,.7), 0 2px 36px rgba(0,0,0,.6)";
export const resplandor = (rgb: string) =>
  `0 1px 2px rgba(0,0,0,.7), 0 0 5px rgba(0,0,0,.45), 0 0 20px rgba(${rgb},.6), 0 0 38px rgba(${rgb},.45), 0 3px 26px rgba(0,0,0,.4)`;

// (ascendente − descendente) / em de cada fuente: sirve para colocar por LÍNEA BASE
const METRICA: Record<string, number> = { [SERIF]: 1.007 - 0.298, [SANS]: 0.96875 - 0.24121, [MONO]: 1.02 - 0.3 };

/** Carga las letras antes de dibujar (la de EB Garamond la trae useFonts de PovTest). */
export const usePesos = () => {
  const [h] = useState(() => delayRender("pesos bizum-150"));
  useEffect(() => {
    const muestra = "¿ÁÍñ0A";
    Promise.all(["700 22px Inter", "800 41px Inter", "500 38px 'JetBrains Mono'", "700 38px 'JetBrains Mono'"].map((f) => document.fonts.load(f, muestra))).finally(() => continueRender(h));
  }, [h]);
};

type Props = {
  capa?: string; // nombre para la comprobación de solapes
  y: number; // línea base
  x?: number; // borde izquierdo; sin x va centrado en 540
  tam: number;
  fuente: string;
  peso: number;
  color?: string;
  sombra?: string;
  opacidad?: number;
  estilo?: React.CSSProperties;
  children: React.ReactNode;
};

/** Una línea de texto colocada por su línea base. */
export const Linea: React.FC<Props> = ({ capa, y, x, tam, fuente, peso, color = BLANCO, sombra = SOMBRA_TEXTO, opacidad = 1, estilo, children }) => (
  <div
    data-capa={capa}
    style={{
      position: "absolute",
      top: y - ((1 + METRICA[fuente]) / 2) * tam,
      ...(x === undefined ? { left: 0, width: 1080, textAlign: "center" as const } : { left: x }),
      whiteSpace: "nowrap",
      fontFamily: fuente,
      fontWeight: peso,
      fontSize: tam,
      lineHeight: 1,
      color,
      textShadow: sombra,
      opacity: opacidad,
      ...estilo,
    }}
  >
    {children}
  </div>
);

/** Título en tres líneas; la última, entre comillas y en rojo: las comillas son las que avisan de que hay trampa. */
export const Titulo: React.FC<{ bases?: [number, number, number]; tam?: number; opacidad?: number }> = ({ bases = [455, 563, 683], tam = 86, opacidad = 1 }) => (
  <>
    {["Te llega un Bizum", "de 150\u00A0€"].map((l, i) => (
      <Linea key={l} capa="titulo" y={bases[i]} tam={tam} fuente={SERIF} peso={600} sombra={SOMBRA_TITULO} opacidad={opacidad} estilo={{ fontVariantNumeric: "lining-nums" }}>
        {l}
      </Linea>
    ))}
    <Linea capa="titulo" y={bases[2]} tam={tam * 1.3} fuente={SERIF} peso={800} color={ROJO} sombra={resplandor("255,20,12")} opacidad={opacidad}>
      «por error»
    </Linea>
  </>
);
