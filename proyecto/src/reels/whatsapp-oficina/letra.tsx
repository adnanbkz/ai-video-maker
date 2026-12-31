// Letra de @weirdsecret_ (medida sobre 1080×1920) y utilidades de tiempo del reel whatsapp-oficina. Copiada de viernes-1758.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import tiempos from "./tiempos.json";

export const T = tiempos.t;
export const PALABRAS = tiempos.palabras;
export const DUDA = tiempos.duda as unknown as [number, string][]; // dónde está el cursor durante la cuenta atrás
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
export const TURQUESA = "#19E3D2"; // la palabra del título: es la del guion, y sobre la oficina a oscuras es lo que más se ve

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
  const [h] = useState(() => delayRender("pesos whatsapp-oficina"));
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

/** Palabra en color dentro de una línea del título: 800, 1,22 veces mayor y con resplandor corto. */
export const Fuerte: React.FC<{ color?: string; rgb?: string; children: React.ReactNode }> = ({ color = TURQUESA, rgb = "12,200,190", children }) => (
  <span style={{ color, fontWeight: 800, fontSize: "1.22em", lineHeight: 0, textShadow: resplandor(rgb) }}>{children}</span>
);

/** Título de la primera pantalla. Se va con el corte a tu cama. */
export const Titulo: React.FC<{ bases?: number[]; tam?: number }> = ({ bases = [428, 546, 656], tam = 92 }) => (
  <>
    {["Te has dejado", <>el <Fuerte>WhatsApp</Fuerte> abierto</>, "en la oficina"].map((l, i) => (
      <Linea key={i} capa="titulo" y={bases[i]} tam={tam} fuente={SERIF} peso={600} sombra={SOMBRA_TITULO}>{l}</Linea>
    ))}
  </>
);
