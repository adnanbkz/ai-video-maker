// Monitor de José (1920×1080), de corte_jose a fin: terminal de "hacker" → negro → calavera de Petya.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { azar, Calavera, FPS, fr, lim, MONO, paso, RANGO, T, V } from "./base";

const CIAN = "#35F2FF";
const NANO = ["#!/bin/bash", "# guardia.sh", "clear", "banner WANNACRY", "sleep 72h", "echo \"es broma\""];

const Hacker: React.FC<{ f: number }> = ({ f }) => {
  const k = f - RANGO.jose[0];
  const s = f / FPS;
  const ver = (n: number) => ({ visibility: k >= n ? "visible" : "hidden" }) as const;
  const u = 0.5 - 0.5 * Math.cos(s * 3.2); // la barra va y viene
  const puntos = ".".repeat(1 + (Math.floor(k / 8) % 3));
  return (
    <AbsoluteFill style={{ background: "#03100E", fontFamily: MONO, fontWeight: 700, color: V.verde, overflow: "hidden", whiteSpace: "pre" }}>
      {/* nano con el script trucado */}
      <div style={{ position: "absolute", left: 30, top: 28, width: 900, height: 372, border: `4px solid ${CIAN}`, background: "#04181A" }}>
        <div style={{ background: CIAN, color: "#021012", fontWeight: 800, fontSize: 38, lineHeight: "54px", padding: "0 18px" }}>nano guardia.sh</div>
        <div style={{ padding: "8px 18px", fontSize: 33, lineHeight: "42px", color: "#9FF7FF" }}>{NANO.map((l, i) => <div key={i} style={{ color: i === 3 ? V.ambar : undefined }}>{l}</div>)}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: V.verde, color: "#02140A", fontWeight: 800, fontSize: 34, lineHeight: "46px", textAlign: "center" }}>[ guardado ]</div>
      </div>
      {/* columnas de datos falsos */}
      <div style={{ position: "absolute", left: 960, top: 28, right: 30, height: 372, border: `4px solid ${V.medio}`, overflow: "hidden", background: "#031A10" }}>
        <div style={{ position: "absolute", left: 20, top: 14 - ((k * 9) % 40), fontSize: 30, lineHeight: "40px" }}>
          {Array.from({ length: 11 }, (_, i) => {
            const fila = i + Math.floor((k * 9) / 40);
            return (
              <div key={i} style={{ color: azar(fila + 5) < 0.2 ? CIAN : V.medio }}>
                {Array.from({ length: 16 }, (_, j) => Math.floor(azar(fila * 16 + j) * 256).toString(16).padStart(2, "0").toUpperCase()).join(" ")}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 432, fontSize: 87, fontWeight: 800, lineHeight: "134px", textShadow: "0 0 22px rgba(61,255,139,.45)" }}>
        <div style={ver(0)}>wannacry de mentira instalado<span style={{ color: "#021409", background: V.verde, marginLeft: 26, padding: "4px 8px", textShadow: "none" }}>OK</span></div>
        <div style={ver(6)}><span style={{ color: CIAN }}>víctima:</span> <span style={{ color: "#fff" }}>guardia de las 3 AM</span></div>
        <div style={ver(12)}>esperando{puntos}</div>
      </div>
      <div style={{ ...ver(12), position: "absolute", left: 40, right: 40, top: 890, height: 120, border: `6px solid ${V.verde}` }}>
        {Array.from({ length: 30 }, (_, i) => {
          const d = Math.abs(i / 29 - u);
          return <div key={i} style={{ position: "absolute", left: 10 + i * 60.6, top: 10, bottom: 10, width: 50, background: d < 0.13 ? CIAN : V.verde, opacity: lim(1.05 - d * 3.4, 0.08) }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

const Petya: React.FC<{ f: number }> = ({ f }) => {
  const g = Math.min(f, fr("congela")); // a partir de congela, foto fija
  const k = g - fr("calavera");
  const alterna = k < 0.6 * FPS && Math.floor(k / 5) % 2 === 1; // rojo sobre blanco, como Petya
  const lat = k < 0.6 * FPS ? 0 : 0.5 + 0.5 * Math.cos(((k - 18) / FPS) * Math.PI * 2 * 1.1);
  const fondo = alterna ? "#fff" : `rgb(${168 + 30 * lat},${7 + 5 * lat},${7 + 4 * lat})`;
  const tinta = alterna ? "#C40A08" : "#fff";
  const z = 0.88 + 0.12 * paso(k, 0, 5);
  return (
    <AbsoluteFill style={{ background: fondo, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 22, display: "flex", justifyContent: "center", transform: `scale(${z})` }}>
        <Calavera alto={912} color={tinta} masa={0.5} ancho={0.8} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 80, lineHeight: "100px", color: tinta }}>DE PARTE DE LA GUARDIA DE LAS 3 AM :)</div>
    </AbsoluteFill>
  );
};

export const Jose: React.FC = () => {
  const f = useCurrentFrame() + RANGO.jose[0];
  if (f < fr("apagon")) return <Hacker f={f} />;
  if (f < fr("calavera")) return <AbsoluteFill style={{ background: "#000" }} />;
  return <Petya f={f} />;
};
