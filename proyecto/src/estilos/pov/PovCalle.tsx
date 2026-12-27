// Prueba 2 del estilo pov (2026-12-27): la imagen sale de Blender (tools/pov/escena.py) y aquí solo va el texto.
// Vídeo de fondo: public/pov/pov_calle.mp4 (no va a GitHub). Sonido: se une después con ffmpeg.
import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { fade, k, useFonts, useT } from "./PovTest";

export const DURATION_CALLE = 12;
const SERIF = "'EB Garamond', Georgia, serif";
const SANS = "Inter, sans-serif";
const sombra = "0 2px 5px rgba(0,0,0,.85), 0 3px 22px rgba(0,0,0,.75)";
const LINEAS = [
  { a: 3.5, b: 5.7, txt: "Primero piensas que es tu móvil." },
  { a: 6.0, b: 7.8, txt: "No es tu móvil." },
  { a: 7.9, b: 9.5, txt: "«¿A ti te va el móvil?»" },
  { a: 9.6, b: 11.9, txt: "«No. No le va a nadie.»" },
];
// personas conectadas en el mundo: 6.000 millones (UIT, 2025)
const TOTAL = 6_000_000_000;

export const PovCalle: React.FC = () => {
  useFonts();
  const t = useT();
  const n = Math.round(TOTAL * k(t, 3.2, 7.4));
  const cap = { fontFamily: SANS, fontWeight: 700, letterSpacing: 2.5, fontSize: 24, marginTop: 14 } as const;
  return (
    <AbsoluteFill style={{ background: "#000", color: "#fff", textShadow: sombra }}>
      <OffthreadVideo src={staticFile("pov/pov_calle.mp4")} muted style={{ width: "100%", height: "100%" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,.3) 100%)" }} />
      <div style={{ position: "absolute", top: 400, width: "100%", textAlign: "center", opacity: 1 - k(t, 2.4, 2.8), fontFamily: SERIF, fontWeight: 500, fontSize: 98, lineHeight: 1.08 }}>
        ¿Y si mañana
        <br />
        se cayera <span style={{ color: "#3FD6C8", fontWeight: 700 }}>internet</span>
        <br />
        en todo el mundo?
      </div>
      <div style={{ position: "absolute", left: 66, top: 790, opacity: k(t, 2.8, 3.2) }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: 1 }}>MADRID · 20:14</div>
        <div style={cap}>DÍA</div>
        <div style={{ fontFamily: SERIF, fontSize: 64, lineHeight: 1 }}>
          1 <span style={{ fontSize: 34 }}>/ 7</span>
        </div>
        <div style={cap}>PERSONAS SIN INTERNET</div>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 54, color: "#F2C84B", fontVariantNumeric: "tabular-nums lining-nums" }}>{n.toLocaleString("es-ES")}</div>
      </div>
      {LINEAS.map((l) => (
        <div key={l.a} style={{ position: "absolute", top: 1150, left: 90, right: 90, textAlign: "center", opacity: fade(t, l.a, l.b, 0.2), fontFamily: SERIF, fontWeight: 500, fontStyle: "italic", fontSize: 54 }}>
          {l.txt}
        </div>
      ))}
    </AbsoluteFill>
  );
};
