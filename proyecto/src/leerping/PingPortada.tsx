import React from "react";
import { AbsoluteFill } from "remotion";
import { MONO, SANS } from "../kit/motion";
import { S1, TW, TOP, LH, CW, Window, colX, lineY } from "./PingReel";

// Portada 1080×1920: una sola idea visual (la terminal entera con el timeout marcado) + título corto. Sin cara.
const RED = "#FF4D5E";
const CYAN = "#3FE0D0";
const WHITE = "#F2F4F7";

export const PingPortada: React.FC = () => {
  const h = TOP + S1.length * LH + 30;
  const s = 1060 / TW;
  const top = 760;
  const sel = { x: colX(0) - 6, y: lineY(4) + 2, w: CW * "Request timeout".length + 12, h: LH - 4 };
  const X = (x: number) => 10 + x * s;
  const Y = (y: number) => top + y * s;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #12303F 0%, #0A1A24 55%, #050C11 100%)" }}>
      <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, color: WHITE, fontSize: 92, lineHeight: 1.02, letterSpacing: -2 }}>
        APRENDE A LEER
        <br />
        <span style={{ color: CYAN, fontSize: 150 }}>UN PING</span>
      </div>
      <div style={{ position: "absolute", top: 560, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: "rgba(242,244,247,0.75)", fontSize: 46 }}>
        ¿Tu wifi o tu compañía?
      </div>
      <div style={{ position: "absolute", left: 10, top, width: TW, height: h, transformOrigin: "0 0", transform: `scale(${s})` }}>
        <Window lines={S1} t={999} h={h} title="Terminal — zsh" />
      </div>
      {/* caja de selección tipo Figma sobre el timeout */}
      <div style={{ position: "absolute", left: X(sel.x), top: Y(sel.y), width: sel.w * s, height: sel.h * s, border: `3px solid ${RED}`, background: "rgba(255,77,94,0.12)" }} />
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], k) => (
        <div key={k} style={{ position: "absolute", left: X(sel.x) + a * sel.w * s - 8, top: Y(sel.y) + b * sel.h * s - 8, width: 16, height: 16, background: "#fff", border: `3px solid ${RED}` }} />
      ))}
      <div style={{ position: "absolute", left: X(colX(30) + 24), top: Y(sel.y) - 6, padding: "4px 16px", background: RED, color: "#fff", fontFamily: MONO, fontWeight: 800, fontSize: 30 }}>
        ← SE PERDIÓ
      </div>
      <div style={{ position: "absolute", bottom: 150, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, color: WHITE, fontSize: 40, opacity: 0.85 }}>
        noticiasde.ia
      </div>
    </AbsoluteFill>
  );
};
