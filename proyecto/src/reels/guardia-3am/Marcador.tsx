// Cierre: marcador Guardia 1 — 0 Becario José sobre la imagen congelada, y la pregunta en dorado.
import React from "react";
import { Easing, interpolateColors } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { F, Linea, ORO, SANS, SERIF, SOMBRA_TITULO, T } from "./letra";

const TAM = 290;
const BASE = 845; // línea base de las cifras
const GOLPE = T.marcador + 0.42; // las cifras cambian de golpe

/** Cifra que gira como la de un marcador: de `de` a `a` en 4 fotogramas. */
const Cifra: React.FC<{ t: number; x: number; de: number; a: number; abajo: boolean; color: string }> = ({ t, x, de, a, abajo, color }) => {
  const g = k(t, GOLPE - 2 * F, GOLPE + 2 * F, Easing.in(Easing.quad));
  const bote = t >= GOLPE + 2 * F ? 0.13 * Math.exp(-(t - GOLPE - 2 * F) * 9) : 0;
  const alto = TAM * 0.86;
  const s = abajo ? 1 : -1; // el 0 cae, el 1 sube
  return (
    <div data-capa="cifras" data-caja="1" style={{ position: "absolute", left: x - 130, top: BASE - alto * 0.86, width: 260, height: alto, overflow: "hidden", maskImage: "linear-gradient(transparent, #000 9%, #000 88%, transparent)", transform: `scale(${1 + bote})` }}>
      {[de, a].map((n, i) => (
        <div key={i} style={{ position: "absolute", left: 0, width: 260, textAlign: "center", top: alto * 0.86 - 0.8545 * TAM + s * alto * (i ? g - 1 : g), fontFamily: SERIF, fontWeight: 700, fontSize: TAM, lineHeight: 1, fontVariantNumeric: "lining-nums tabular-nums", color, textShadow: SOMBRA_TITULO }}>
          {n}
        </div>
      ))}
    </div>
  );
};

export const Marcador: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.marcador) return null;
  const o = k(t, T.marcador + 0.05, T.marcador + 0.25);
  const gris = interpolateColors(k(t, GOLPE, GOLPE + 0.3), [0, 1], ["#FFFFFF", "#9C9696"]); // el que pierde se apaga
  const tiembla = t >= GOLPE && t < GOLPE + 5 * F ? Math.sin((t - GOLPE) * 95) * 7 * (1 - (t - GOLPE) / (5 * F)) : 0;
  const nombre = { capa: "nombres", y: 556, tam: 46, fuente: SANS, peso: 700 } as const;
  const p = k(t, T.marcador + 0.7, T.marcador + 0.95);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: o, transform: `translateY(${tiembla}px)` }}>
        {/* el mismo marco de las opciones: las calaveras de las gafas quedan detrás, difuminadas, y las cifras se leen */}
        <div data-capa="marco" style={{ position: "absolute", left: 66, top: 478, width: 948, height: 442, boxSizing: "border-box", background: "rgba(5,7,12,.62)", backdropFilter: "blur(16px) saturate(1.15)", border: "2px solid rgba(255,255,255,.28)" }} />
        <Linea {...nombre} x={90} estilo={{ width: 400, textAlign: "center", letterSpacing: "0.04em" }}>
          GUARDIA
        </Linea>
        <Linea {...nombre} x={590} estilo={{ width: 400, textAlign: "center", letterSpacing: "0.04em", color: gris }}>
          BECARIO JOSÉ
        </Linea>
        <Cifra t={t} x={290} de={0} a={1} abajo={false} color="#FFFFFF" />
        <Linea capa="cifras" y={BASE - 62} tam={110} fuente={SERIF} peso={500} estilo={{ opacity: 0.85 }}>
          —
        </Linea>
        <Cifra t={t} x={790} de={1} a={0} abajo color={gris} />
      </div>
      {p > 0 && (
        <Linea capa="final" y={1095} tam={72} fuente={SERIF} peso={500} color={ORO} sombra={SOMBRA_TITULO} opacidad={p} estilo={{ fontStyle: "italic" }}>
          ¿Tú qué habrías hecho?
        </Linea>
      )}
    </>
  );
};
