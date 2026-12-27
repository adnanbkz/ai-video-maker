// Fondo de prueba mientras no está la escena de Blender: manchas de luz parecidas a cada plano y las zonas del plan.
import React from "react";
import { AbsoluteFill } from "remotion";
import { T } from "./letra";

const Caja: React.FC<{ r: [number, number, number, number]; c: string; b?: number; g?: number; children?: React.ReactNode }> = ({ r: [x, y, w, h], c, b = 0, g = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: c, filter: b ? `blur(${b}px)` : undefined, transform: g ? `rotate(${g}deg)` : undefined, overflow: "hidden" }}>{children}</div>
);

export const Relleno: React.FC<{ t: number }> = ({ t }) => {
  const jose = t >= T.corte_jose;
  const rojo = (t >= T.wannacry && t < T.respuesta) || t >= T.calavera;
  const verde = t >= T.respuesta && t < T.panel;
  const suelo = jose ? (rojo ? "#3A0608" : "#241038") : rojo ? "#2A0709" : "#101C30";
  return (
    <AbsoluteFill style={{ background: suelo }}>
      <Caja r={[-100, 1250, 1280, 800]} c={rojo ? "#3C0C0C" : jose ? "#182A44" : "#1A2A42"} b={40} />
      {t < T.giro && (
        <>
          <Caja r={[520, 700, 520, 620]} c="#7A1A20" b={90} />
          <Caja r={[600, 780, 330, 560]} c="#E9443E" g={8} b={6} />
        </>
      )}
      {!jose && t >= T.terminal && (
        <Caja r={t < T.panel ? [15, 330, 1050, 600] : [-60, 90, 1400, 810]} c={rojo ? "#C4120E" : verde ? "#0B3A1E" : "#06100B"} b={rojo && t > T.opciones ? 9 : 0}>
          <div style={{ padding: 40, fontFamily: "'JetBrains Mono'", fontSize: rojo ? 150 : 30, fontWeight: 700, color: rojo ? "#FFF" : "#37E07A", lineHeight: 1.35 }}>{rojo ? "WANNACRY 48 servidores" : "guardia@prod-01:~$ ./guardia.sh\n10.0.3.14 OK\n10.0.3.15 OK\n10.0.3.16 OK"}</div>
        </Caja>
      )}
      {jose && <Caja r={[430, 520, 620, 420]} c={rojo ? "#E01410" : "#2FC5D8"} b={8} g={-4} />}
    </AbsoluteFill>
  );
};

/** Rejilla y zonas del plan (props zonas: true). */
export const Zonas: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)", backgroundSize: "120px 120px" }}>
    {([["seguro 250–1500", 0, 250, 1080, 1250], ["título", 100, 380, 880, 300], ["opciones", 60, 390, 960, 480], ["etiqueta", 50, 870, 590, 270], ["narración", 110, 1210, 860, 120]] as const).map(([n, x, y, w, h]) => (
      <div key={n} style={{ position: "absolute", left: x, top: y, width: w, height: h, border: "2px dashed rgba(80,220,255,.7)", font: "500 20px 'JetBrains Mono'", color: "#50DCFF", boxSizing: "border-box" }}>
        {n}
      </div>
    ))}
  </AbsoluteFill>
);
