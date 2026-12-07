// Primitivas 3D en CSS (preserve-3d) para el reel OSI (2026-11-10).
// Mundo isométrico: suelo = plano XY, "arriba" = +Z. La cámara se mueve por keyframes.
import React from "react";

export type Cam = { fx: number; fy: number; fz: number; s: number; rx: number; rz: number; cy: number };

export const CamCtx = React.createContext<Cam>({ fx: 0, fy: 0, fz: 0, s: 1, rx: 58, rz: -38, cy: 700 });

const P3D: React.CSSProperties = { position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d" };

export const World: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <div style={{ position: "absolute", inset: 0, perspective: 2600, perspectiveOrigin: `540px ${cam.cy}px`, overflow: "hidden" }}>
    <div
      style={{
        ...P3D,
        transform: `translate3d(540px, ${cam.cy}px, 0) scale(${cam.s}) rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg) translate3d(${-cam.fx}px, ${-cam.fy}px, ${-cam.fz}px)`,
      }}
    >
      <CamCtx.Provider value={cam}>{children}</CamCtx.Provider>
    </div>
  </div>
);

// grupo posicionado en el mundo
export const G: React.FC<{ x?: number; y?: number; z?: number; rot?: number; sc?: number; children: React.ReactNode }> = ({ x = 0, y = 0, z = 0, rot = 0, sc = 1, children }) => (
  <div style={{ ...P3D, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${rot}deg) scale3d(${sc}, ${sc}, ${sc})` }}>{children}</div>
);

// plano plano sobre el suelo (o sobre una losa) a altura z
export const Flat: React.FC<{ x: number; y: number; z: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, z, w, h, style, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `translate3d(${x}px, ${y}px, ${z}px)`, ...style }}>{children}</div>
);

// cartel que siempre mira a cámara, anclado por abajo-centro en (x,y,z)
export const Bill: React.FC<{ x: number; y: number; z: number; children: React.ReactNode; op?: number; sc?: number; anchor?: "bottom" | "center" }> = ({
  x,
  y,
  z,
  children,
  op = 1,
  sc = 1,
  anchor = "bottom",
}) => {
  const cam = React.useContext(CamCtx);
  if (op <= 0.001) return null;
  return (
    <div style={{ ...P3D, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${-cam.rz}deg) rotateX(${-cam.rx}deg) scale(${sc / cam.s})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: anchor === "bottom" ? "translate(-50%, -100%)" : "translate(-50%, -50%)", opacity: op, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

// caja con 5 caras (sin base)
export const Box: React.FC<{
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  top?: React.CSSProperties;
  side?: string;
  side2?: string;
  op?: number;
  topChildren?: React.ReactNode;
  edge?: string;
}> = ({ x, y, z, w, d, h, top, side = "#16202C", side2 = "#101822", op = 1, topChildren, edge = "rgba(255,255,255,0.08)" }) => {
  if (op <= 0.001) return null;
  const f = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", backfaceVisibility: "visible", opacity: op, boxShadow: `inset 0 0 0 1.5px ${edge}`, ...s });
  return (
    <>
      <div style={f({ width: w, height: h, background: side2, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(90deg)` })} />
      <div style={f({ width: h, height: d, background: side2, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(-90deg)` })} />
      <div style={f({ width: w, height: h, background: side, transform: `translate3d(${x}px, ${y + d}px, ${z}px) rotateX(90deg)` })} />
      <div style={f({ width: h, height: d, background: side, transform: `translate3d(${x + w}px, ${y}px, ${z}px) rotateY(-90deg)` })} />
      <div style={f({ width: w, height: d, background: "#1E2A38", ...top, transform: `translate3d(${x}px, ${y}px, ${z + h}px)` })}>{topChildren}</div>
    </>
  );
};

// caja de cristal (solo aristas)
export const Glass: React.FC<{ x: number; y: number; z: number; w: number; d: number; h: number; op?: number; color?: string }> = ({ x, y, z, w, d, h, op = 1, color = "rgba(235,245,255,0.85)" }) => {
  if (op <= 0.001) return null;
  const f = (s: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    top: 0,
    transformOrigin: "0 0",
    opacity: op,
    border: `3px solid ${color}`,
    background: "rgba(200,225,255,0.05)",
    boxSizing: "border-box",
    ...s,
  });
  return (
    <>
      <div style={f({ width: w, height: d, transform: `translate3d(${x}px, ${y}px, ${z}px)` })} />
      <div style={f({ width: w, height: h, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(90deg)` })} />
      <div style={f({ width: h, height: d, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(-90deg)` })} />
      <div style={f({ width: w, height: h, transform: `translate3d(${x}px, ${y + d}px, ${z}px) rotateX(90deg)` })} />
      <div style={f({ width: h, height: d, transform: `translate3d(${x + w}px, ${y}px, ${z}px) rotateY(-90deg)` })} />
      <div style={f({ width: w, height: d, transform: `translate3d(${x}px, ${y}px, ${z + h}px)` })} />
    </>
  );
};

// losa con forma de móvil (rectángulo redondeado extruido con copias apiladas)
export const Slab: React.FC<{
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  op?: number;
  glow?: number; // 0..1 borde turquesa encendido
  color?: string;
  children?: React.ReactNode; // contenido sobre la cara superior
  red?: number;
}> = ({ x, y, z, w, d, op = 1, glow = 0, color = "#121B26", children, red = 0 }) => {
  if (op <= 0.001) return null;
  const N = 7;
  const step = 3.5;
  const edgeC = red > 0 ? `rgba(255,70,80,${0.35 + red * 0.6})` : `rgba(70,220,210,${0.18 + glow * 0.75})`;
  return (
    <>
      {Array.from({ length: N }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: w,
            height: d,
            borderRadius: 70,
            background: i === N - 1 ? color : `rgb(${10 + i * 2}, ${15 + i * 2}, ${22 + i * 3})`,
            border: i === N - 1 ? `3px solid ${edgeC}` : `2px solid rgba(80,200,200,${0.05 + glow * 0.12})`,
            boxSizing: "border-box",
            boxShadow: i === N - 1 && glow > 0 ? `0 0 ${40 * glow}px rgba(60,220,210,${0.35 * glow})` : undefined,
            transform: `translate3d(${x}px, ${y}px, ${z + i * step}px)`,
            opacity: op,
          }}
        />
      ))}
      <div style={{ ...P3D, transform: `translate3d(${x}px, ${y}px, ${z + N * step}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: d, opacity: op, borderRadius: 70, overflow: "hidden" }}>{children}</div>
      </div>
    </>
  );
};

// cubo azul con textura de ruido (trozo de foto cifrada)
export const Cube: React.FC<{ x: number; y: number; z: number; s: number; n?: number | string; op?: number; red?: boolean }> = ({ x, y, z, s, n, op = 1, red }) => (
  <Box
    x={x}
    y={y}
    z={z}
    w={s}
    d={s}
    h={s * 0.9}
    op={op}
    side={red ? "#B0303A" : "#1C4E95"}
    side2={red ? "#7E1F28" : "#163C75"}
    edge="rgba(150,200,255,0.25)"
    top={{ background: red ? "#D8404C" : "#2463B8", backgroundImage: red ? undefined : "var(--noise)", backgroundSize: "cover" }}
    topChildren={
      n !== undefined ? (
        <div style={{ position: "absolute", left: s * 0.18, top: s * 0.18, padding: `${s * 0.02}px ${s * 0.07}px`, background: "#F3F6FA", borderRadius: s * 0.06, fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: s * 0.26, color: "#0B1220" }}>{n}</div>
      ) : null
    }
  />
);
