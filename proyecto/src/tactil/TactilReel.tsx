// "¿Qué siente de verdad tu pantalla?" (2026-10-27): recreación casi idéntica del reel de referencia de Adnan
// sobre las pantallas táctiles capacitivas. Escenas ancladas a la voz con A("palabra", n).
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import timingJson from "../tactil.timing.json";
import { Avatar, Burst, clamp01, ease, FollowPhone, In, makeA, MONO, SANS, Timing, useSp, useT } from "../kit/motion";
import {
  C,
  CallScreen,
  CrossSection,
  Dust,
  Finger,
  GloveBack,
  GloveFront,
  HomeScreen,
  Label,
  lerp,
  LockScreen,
  Note,
  Pen,
  Phone,
  rnd,
  TopCaptions,
} from "./parts";

const timing = timingJson as Timing;
export const DURATION = timing.duration;
const A = makeA(timing.words);
const E = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));

// ---------- rejilla vista en perspectiva (cruces con su valor) ----------
const P0 = { x: 540, y: 520 };
const proj = (u: number, v: number) => ({ x: P0.x + (u - v) * 0.86, y: P0.y + (u + v) * 0.5 });
const cellPt = (i: number, j: number, D: number, cu: number, cv: number) => proj((i - cu) * D + D, (j - cv) * D + D);

const TileGrid: React.FC<{
  D: number; // tamaño de casilla
  n: number;
  center: { u: number; v: number };
  vals?: (i: number, j: number) => number | null;
  arcsAt?: (i: number, j: number) => number; // opacidad de los arcos dorados en el cruce
  highlight?: (i: number, j: number) => number;
  labelCross?: { i: number; j: number; o: number; text: string };
  scan?: number; // 0..1 posición de la línea de barrido
  numSize?: number;
}> = ({ D, n, center, vals, arcsAt, highlight, labelCross, scan, numSize = 30 }) => {
  const { t } = useT();
  const items: React.ReactNode[] = [];
  const off = (k: number, c: number) => (k - c) * D;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u0 = off(i, center.u) + D * 0.06;
      const v0 = off(j, center.v) + D * 0.06;
      const u1 = u0 + D * 0.88;
      const v1 = v0 + D * 0.88;
      const pts = [proj(u0, v0), proj(u1, v0), proj(u1, v1), proj(u0, v1)];
      const hl = highlight ? highlight(i, j) : 0;
      items.push(
        <polygon
          key={`t${i}-${j}`}
          points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
          fill={hl > 0 ? `rgba(225,228,236,${0.3 + 0.45 * hl})` : (i + j) % 2 ? "url(#tileA)" : "url(#tileB)"}
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={2}
        />,
      );
    }
  const cross: React.ReactNode[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      // cruce en la esquina inferior derecha de cada casilla
      const c = proj(off(i, center.u) + D, off(j, center.v) + D);
      if (c.x < -100 || c.x > 1180 || c.y < 300 || c.y > 1800) continue;
      const k = D / 260;
      cross.push(<rect key={`b${i}-${j}`} x={c.x - 12 * k} y={c.y - 22 * k} width={24 * k} height={44 * k} rx={5 * k} fill="#E9ECF1" transform={`rotate(-30 ${c.x} ${c.y})`} />);
      const ao = arcsAt ? arcsAt(i, j) : 0;
      if (ao > 0.01) {
        for (let q = 0; q < 6; q++) {
          const ang = (q / 6) * Math.PI * 2 + 0.4;
          const r = D * (0.28 + rnd(q + i * 3 + j) * 0.12);
          const a = { x: c.x + Math.cos(ang) * r * 0.86, y: c.y + Math.sin(ang) * r * 0.5 };
          const h = D * (0.35 + rnd(q + 9) * 0.15);
          const d = `M ${c.x} ${c.y} C ${c.x} ${c.y - h}, ${a.x} ${a.y - h}, ${a.x} ${a.y}`;
          const flow = (t * 110 + q * 31) % 180;
          cross.push(
            <g key={`a${i}-${j}-${q}`} opacity={ao}>
              <path d={d} fill="none" stroke={C.gold} strokeWidth={3 * k + 1} filter="url(#gl2)" />
              <path d={d} fill="none" stroke="#FFF4C8" strokeWidth={3 * k + 1} strokeDasharray="30 150" strokeDashoffset={-flow} />
            </g>,
          );
        }
      }
      const v = vals ? vals(i, j) : null;
      if (v !== null && v !== undefined) {
        const low = v < 99;
        cross.push(
          <text key={`v${i}-${j}`} x={c.x + 10} y={c.y - 26 * k - 6} fontFamily="JetBrains Mono" fontWeight={800} fontSize={numSize * (low ? 1.15 : 1)} fill={low ? "#fff" : "rgba(230,233,240,0.8)"} textAnchor="middle" stroke="#0C0D10" strokeWidth={6} paintOrder="stroke">
            {v}
          </text>,
        );
      }
    }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="tileA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4A4E57" />
          <stop offset="0.5" stopColor="#2C2F36" />
          <stop offset="1" stopColor="#3B3F48" />
        </linearGradient>
        <linearGradient id="tileB" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E424B" />
          <stop offset="0.6" stopColor="#24272D" />
          <stop offset="1" stopColor="#34373F" />
        </linearGradient>
        <filter id="gl2" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={4} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {items}
      {cross}
      {scan !== undefined ? <line x1={0} y1={lerp(380, 1700, scan)} x2={1080} y2={lerp(380, 1700, scan) - 300} stroke="rgba(255,255,255,0.75)" strokeWidth={3} filter="url(#gl2)" /> : null}
      {labelCross ? (
        <g opacity={labelCross.o}>
          {(() => {
            const c = proj(off(labelCross.i, center.u) + D, off(labelCross.j, center.v) + D);
            return (
              <>
                <line x1={c.x} y1={c.y} x2={c.x + 200} y2={c.y + 160} stroke="rgba(240,240,245,0.8)" strokeWidth={2} />
                <text x={c.x + 150} y={c.y + 200} fontFamily="Inter" fontWeight={800} fontSize={26} letterSpacing={4} fill="#F2F3F6">
                  {labelCross.text}
                </text>
              </>
            );
          })()}
        </g>
      ) : null}
    </svg>
  );
};

// ---------- rejilla de rombos (filas y columnas) ----------
const DiamondGrid: React.FC<{ row: number; col: number; o?: number }> = ({ row, col, o = 1 }) => {
  const d = 64;
  const els: React.ReactNode[] = [];
  const R = 9;
  const rowSel = 4;
  const colSel = 5;
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 10; i++) {
      // filas: rombos en (i, j); columnas: rombos desplazados medio paso
      const xr = 40 + i * d;
      const yr = 40 + j * d;
      const hr = j === rowSel ? clamp01(row * 12 - i) : 0;
      els.push(<polygon key={`r${i}-${j}`} points={`${xr},${yr - R * 3.2} ${xr + R * 3.2},${yr} ${xr},${yr + R * 3.2} ${xr - R * 3.2},${yr}`} fill={hr > 0 ? `rgba(255,255,255,${0.35 + 0.6 * hr})` : "url(#dmA)"} stroke="rgba(255,255,255,0.12)" />);
      const xc = xr + d / 2;
      const yc = yr + d / 2;
      const hc = i === colSel ? clamp01(col * 18 - j) : 0;
      els.push(<polygon key={`c${i}-${j}`} points={`${xc},${yc - R * 3.2} ${xc + R * 3.2},${yc} ${xc},${yc + R * 3.2} ${xc - R * 3.2},${yc}`} fill={hc > 0 ? `rgba(255,255,255,${0.35 + 0.6 * hc})` : "url(#dmB)"} stroke="rgba(255,255,255,0.08)" />);
    }
  return (
    <svg width={680} height={1060} style={{ opacity: o }}>
      <defs>
        <linearGradient id="dmA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6A6E77" />
          <stop offset="1" stopColor="#2A2D33" />
        </linearGradient>
        <linearGradient id="dmB" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4C5058" />
          <stop offset="1" stopColor="#1E2025" />
        </linearGradient>
      </defs>
      {els}
    </svg>
  );
};

// cámara: sacudida corta en un golpe
const shake = (t: number, t0: number, amp = 10) => {
  const p = t - t0;
  if (p < 0 || p > 0.35) return 0;
  return Math.sin(p * 70) * amp * (1 - p / 0.35);
};

// ================= ESCENAS =================

// 1. Dedo vs boli sobre el corte del cristal
const S1: React.FC = () => {
  const { t } = useT();
  const tB = A("boli");
  const fIn = E(t, 0, 0.8);
  const pull = E(t, A("roce") - 0.1, 0.6);
  const penDown = E(t, A("aunque") - 0.1, 0.5);
  const press = E(t, A("aprietes"), 0.4) * (1 + 0.15 * Math.sin(t * 9));
  const G = 1080;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake(t, A("aprietes") + 0.3, 8)}px)` }}>
      <CrossSection G={G} fx={300} pull={pull} spread={120} />
      <Finger x={lerp(-120, 300, fIn)} y={lerp(G - 400, G - 14, fIn)} rot={-40} w={300} glow={pull} />
      <Pen x={lerp(860, 770, penDown)} y={lerp(G - 380, G - 6 + press * 6, penDown)} rot={30} len={900} />
      <Label x={560} y={G - 96} text="CRISTAL" line={70} o={ease(t, 0.6, 0.3)} />
      <Label x={140} y={G + 280} text="CABLES" o={ease(t, A("suave"), 0.3)} />
      <Label x={330} y={G - 170} text="CARGA" o={ease(t, A("dedo"), 0.3) * (1 - ease(t, tB, 0.3))} />
      <Note x={60} y={1560} o={0.9}>Ilustración ampliada</Note>
    </AbsoluteFill>
  );
};

// 2. ¿Presión? No: electricidad
const S2: React.FC = () => {
  const { t } = useT();
  const G = 1150;
  const pPen = E(t, A("presion") - 0.4, 0.5);
  const pF = E(t, A("electricidad") - 0.3, 0.6);
  return (
    <AbsoluteFill>
      <CrossSection G={G} s={1.3} sp={180} fx={300} pull={pF} spread={170} />
      <Pen x={760} y={lerp(G - 200, G - 6, pPen)} rot={22} len={1000} />
      <Finger x={lerp(-260, 300, pF)} y={lerp(G - 500, G - 12, pF)} rot={-36} w={360} glow={pF} />
      <Label x={640} y={G + 330} text="PRESIÓN: NADA" o={ease(t, A("presion"), 0.3) * (1 - pF)} />
    </AbsoluteFill>
  );
};

// 3. Invierno: móvil con guantes, llamada entrante
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const w = 430;
  const x = 540 - w / 2;
  const y = 560;
  const call = t >= A("llamada") - 0.1;
  const tg = A("guantes");
  const tapP = E(t, tg - 0.3, 0.3) * (1 - E(t, tg + 0.5, 0.3));
  const pIn = sp(A("imagina") - 0.2, 120, 16);
  return (
    <AbsoluteFill>
      <Dust n={80} snow />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - pIn) * 300}px) rotate(${-4 + Math.sin(t) * 1}deg)` }}>
        <GloveBack x={x} y={y} w={w} />
        <div style={{ position: "absolute", left: x, top: y }}>
          <Phone w={w}>{call ? <CallScreen w={w} slide={0.03 * Math.sin(t * 20) * tapP} /> : <LockScreen w={w} />}</Phone>
        </div>
        <GloveFront x={x} y={y} w={w} tap={{ x: lerp(x + w * 1.1, x + w * 0.35, tapP), y: lerp(y + w * 2.3, y + w * 1.72, tapP) }} />
      </div>
    </AbsoluteFill>
  );
};

// 4. Debajo del cristal: rejilla de filas y columnas
const S4: React.FC = () => {
  const { t } = useT();
  const tR = A("rejilla");
  const row = E(t, A("filas") - 0.1, 0.9);
  const col = E(t, A("columnas") - 0.1, 0.9);
  const zoom = E(t, A("debajo") - 0.2, 1.2);
  const w = lerp(430, 760, zoom);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - w / 2, top: lerp(560, 470, zoom) }}>
        <Phone w={w}>
          <div style={{ opacity: 1 - ease(t, tR - 0.2, 0.5) }}>
            <CallScreen w={w} />
          </div>
          <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", opacity: ease(t, tR - 0.2, 0.5) }}>
            <DiamondGrid row={row} col={col} />
          </div>
        </Phone>
      </div>
      <Label x={150} y={600} text="FILA" o={ease(t, A("filas"), 0.3)} />
      <Label x={780} y={600} text="COLUMNA" o={ease(t, A("columnas"), 0.3)} />
      <Note x={190} y={1500} o={ease(t, tR, 0.3)}>En un móvil real, los cables son transparentes</Note>
    </AbsoluteFill>
  );
};

// 5. Cada cruce guarda una pequeña carga
const S5: React.FC = () => {
  const { t } = useT();
  const pA = ease(t, A("carga") - 0.15, 0.6);
  const z = E(t, A("donde") - 0.2, 3);
  const D = lerp(300, 340, z);
  return (
    <AbsoluteFill>
      <TileGrid
        D={D}
        n={6}
        center={{ u: 2.6, v: 1.6 }}
        arcsAt={(i, j) => (i === 2 && j === 1 ? pA : 0)}
        labelCross={{ i: 2, j: 1, o: ease(t, A("cruza"), 0.3) * (1 - pA), text: "CRUCE" }}
        vals={(i, j) => (i === 2 && j === 1 && t > A("electrica|electricas") ? 100 : null)}
        numSize={52}
      />
      <Label x={720} y={560} text="CARGA" o={pA} />
      <Note x={60} y={1560} o={pA}>Carga dibujada en dorado: no se ve a simple vista</Note>
    </AbsoluteFill>
  );
};

// 6. Revisa todos los cruces una y otra vez
const S6: React.FC = () => {
  const { t } = useT();
  const t0 = A("revisa") - 0.2;
  const scan = ((t - t0) * 0.9) % 1;
  return (
    <AbsoluteFill>
      <TileGrid D={110} n={16} center={{ u: 8, v: 4 }} vals={() => 100} numSize={20} scan={scan} arcsAt={() => 0.25} />
      <Note x={60} y={1560}>Valores ilustrativos</Note>
    </AbsoluteFill>
  );
};

// 7. Tu cuerpo: agua con sal
const S7: React.FC = () => {
  const { t } = useT();
  const pI = E(t, A("sal") - 0.3, 0.6);
  return (
    <AbsoluteFill>
      <CrossSection G={1340} nums={1} sp={130} />
      <Finger x={610} y={lerp(1150, 1260, E(t, A("conduce") - 0.2, 0.8))} rot={-34} w={400} ions={pI} />
      <Note x={720} y={1180} o={pI}>Ilustración ampliada</Note>
    </AbsoluteFill>
  );
};

// 8. El dedo se lleva un poco de carga de los cruces de debajo
const S8: React.FC = () => {
  const { t } = useT();
  const G = 1000;
  const fIn = E(t, A("acercas") - 0.3, 0.9);
  const pull = E(t, A("lleva") - 0.1, 0.9);
  const br = ease(t, A("debajo", 1) - 0.1, 0.3);
  return (
    <AbsoluteFill>
      <CrossSection G={G} nums={1} sp={150} fx={540} pull={pull} spread={160} drop={38} bracket={br} />
      <Finger x={540} y={lerp(G - 260, G - 10, fIn)} rot={-20} w={460} glow={pull} />
      <Note x={760} y={G + 380} o={pull}>Valores ilustrativos</Note>
    </AbsoluteFill>
  );
};

// 9. Pequeña bajada en esos cruces exactos: ¡un toque!
const CL: Record<string, number> = { "1,1": 62, "0,1": 81, "2,1": 84, "1,0": 83, "1,2": 82, "0,0": 95, "2,2": 95, "2,0": 96, "0,2": 94 };
const S9: React.FC = () => {
  const { t } = useT();
  const pB = ease(t, A("bajada") - 0.2, 0.5);
  const pT = ease(t, A("toque") - 0.1, 0.4);
  const ci = 6;
  const cj = 5;
  const val = (i: number, j: number) => {
    const k = `${i - ci + 1},${j - cj + 1}`;
    return CL[k] !== undefined && pB > 0.5 ? CL[k] : 100;
  };
  const c = cellPt(ci, cj, 150, 6, 5);
  return (
    <AbsoluteFill>
      <TileGrid D={150} n={13} center={{ u: 6, v: 5 }} vals={val} numSize={26} arcsAt={(i, j) => (CL[`${i - ci + 1},${j - cj + 1}`] !== undefined ? 0.15 : 0.3)} highlight={(i, j) => (Math.abs(i - ci + 0.5) <= 1.5 && Math.abs(j - cj + 0.5) <= 1.5 ? pB * 0.6 : 0)} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <ellipse cx={c.x} cy={c.y - 10} rx={190 * pT + 1} ry={95 * pT + 1} fill="rgba(80,220,140,0.15)" stroke="#fff" strokeWidth={4} opacity={pT} />
      </svg>
      <Burst at={A("toque")} x={c.x} y={c.y - 10} color="#FFFFFF" r={260} />
      <Note x={60} y={1560}>Valores ilustrativos</Note>
    </AbsoluteFill>
  );
};

// 10. Dos dedos a la vez → zoom pellizcando
const S10: React.FC = () => {
  const { t } = useT();
  const tZ = A("zoom") - 0.3;
  const zoomScene = t >= tZ;
  const p2 = ease(t, A("dos") - 0.2, 0.4);
  const pinch = E(t, tZ + 0.3, 1.4);
  if (zoomScene) {
    const w = 560;
    const op = ease(t, tZ, 0.3);
    return (
      <AbsoluteFill style={{ opacity: op }}>
        <div style={{ position: "absolute", left: 540 - w / 2, top: 520 }}>
          <Phone w={w}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + pinch * 0.9})`, background: "linear-gradient(180deg,#2B3A55 0%,#6B6F86 35%,#C9A27E 52%,#EDEFF3 56%,#DDE1E8 100%)" }}>
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} style={{ position: "absolute", left: 10 + i * 78, top: 400 - (i % 3) * 40, width: 0, height: 0, borderLeft: "45px solid transparent", borderRight: "45px solid transparent", borderBottom: `${240 + (i % 3) * 40}px solid #1F3A2E` }} />
              ))}
              <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 600, background: "#F2F3F6" }} />
            </div>
          </Phone>
        </div>
        {[
          [-1, 1],
          [1, -1],
        ].map(([sx, sy], k) => (
          <div key={k} style={{ position: "absolute", left: 540 + sx * lerp(70, 210, pinch) - 50, top: 1100 + sy * lerp(60, 200, pinch) - 50, width: 100, height: 100, borderRadius: 50, border: "4px solid rgba(255,255,255,0.85)", background: "rgba(240,200,180,0.55)" }} />
        ))}
      </AbsoluteFill>
    );
  }
  const val = (i: number, j: number) => {
    const a = Math.abs(i - 3) + Math.abs(j - 2) <= 1;
    const b = p2 > 0.5 && Math.abs(i - 6) + Math.abs(j - 6) <= 1;
    if (i === 3 && j === 2) return 62;
    if (b && i === 6 && j === 6) return 71;
    return a ? 84 : b ? 79 : 100;
  };
  const c1 = cellPt(3, 2, 130, 2, 0);
  const c2 = cellPt(6, 6, 130, 2, 0);
  return (
    <AbsoluteFill>
      <TileGrid D={130} n={15} center={{ u: 6, v: 4 }} vals={(i, j) => val(i - 4, j - 4)} numSize={22} arcsAt={() => 0.25} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <ellipse cx={c1.x} cy={c1.y - 20} rx={150} ry={86} fill="none" stroke="#fff" strokeWidth={4} />
        <ellipse cx={c2.x} cy={c2.y - 20} rx={140 * p2} ry={80 * p2} fill="none" stroke="#fff" strokeWidth={4} opacity={p2} />
      </svg>
    </AbsoluteFill>
  );
};

// 11. La lana no conduce: aprieta y la carga no se mueve
const S11: React.FC = () => {
  const { t } = useT();
  const G = 1080;
  const fIn = E(t, A("lana") - 0.3, 0.8);
  const press = E(t, A("apretando") - 0.2, 0.4);
  return (
    <AbsoluteFill style={{ transform: `translateY(${shake(t, A("apretando") + 0.2, 6)}px)` }}>
      <CrossSection G={G} nums={1} sp={160} s={1.15} />
      <Finger x={540} y={lerp(G - 480, G - 30 + press * 8, fIn)} rot={-12} w={520} wool={1} />
      <Label x={830} y={G - 150} text="LANA" o={ease(t, A("lana"), 0.3)} />
    </AbsoluteFill>
  );
};

// 12. Para el móvil, nadie lo ha tocado
const S12: React.FC = () => {
  const { t } = useT();
  const w = 430;
  const x = 540 - w / 2;
  const y = 560;
  const t0 = A("nadie") - 0.3;
  const tapP = Math.max(0, Math.sin(clamp01((t - t0) / 1.2) * Math.PI * 3));
  return (
    <AbsoluteFill>
      <Dust n={60} snow />
      <GloveBack x={x} y={y} w={w} />
      <div style={{ position: "absolute", left: x, top: y }}>
        <Phone w={w}>
          <LockScreen w={w} />
        </Phone>
      </div>
      <GloveFront x={x} y={y} w={w} tap={{ x: lerp(x + w * 1.0, x + w * 0.55, tapP), y: lerp(y + w * 1.5, y + w * 1.1, tapP) }} />
    </AbsoluteFill>
  );
};

// 13. La pantalla se vuelve loca con la lluvia
const S13: React.FC = () => {
  const { t } = useT();
  const w = 460;
  const x = 540 - w / 2;
  const y = 540;
  const t0 = A("lluvia") - 0.2;
  const drops = Array.from({ length: 14 }).map((_, i) => ({ x: 40 + rnd(i + 2) * (w - 80), y: 120 + rnd(i + 31) * (w * 1.8), at: t0 + rnd(i + 17) * 2.2 }));
  return (
    <AbsoluteFill>
      <Dust n={70} rain />
      <GloveBack x={x} y={y} w={w} />
      <div style={{ position: "absolute", left: x, top: y }}>
        <Phone w={w}>
          <HomeScreen w={w} />
          {drops.map((d, i) =>
            t > d.at ? (
              <React.Fragment key={i}>
                <div style={{ position: "absolute", left: d.x - 9, top: d.y - 11, width: 18, height: 22, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.9), rgba(180,200,220,0.35) 60%, rgba(120,140,160,0.25))" }} />
                <div style={{ position: "absolute", left: d.x - 30, top: d.y - 30, width: 60, height: 60, borderRadius: 30, border: "3px solid rgba(255,255,255,0.8)", opacity: 1 - clamp01((t - d.at) / 0.6), transform: `scale(${0.6 + clamp01((t - d.at) / 0.6)})` }} />
              </React.Fragment>
            ) : null,
          )}
        </Phone>
      </div>
      <GloveFront x={x} y={y} w={w} />
    </AbsoluteFill>
  );
};

// 14. El agua conduce: cada gota parece un dedo
const S14: React.FC = () => {
  const { t } = useT();
  const G = 1080;
  const pD = E(t, A("agua", 1) - 0.3, 0.6);
  const pull = E(t, A("gota") - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Dust n={50} rain />
      <CrossSection G={G} nums={1} sp={150} fx={540} pull={pull} spread={150} drop={36} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <radialGradient id="water" cx="0.35" cy="0.25" r="0.9">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="0.35" stopColor="#B9D6F2" stopOpacity={0.35} />
            <stop offset="1" stopColor="#6E8FB4" stopOpacity={0.3} />
          </radialGradient>
        </defs>
        <path d={`M ${540 - 260 * pD} ${G} Q 540 ${G - 230 * pD} ${540 + 260 * pD} ${G} Z`} fill="url(#water)" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
      </svg>
      <Label x={760} y={G - 220} text="AGUA" o={pD} />
    </AbsoluteFill>
  );
};

// 15. Guantes táctiles: hilo conductor en el tejido
const S15: React.FC = () => {
  const { t } = useT();
  const pT = E(t, A("hilo") - 0.2, 0.9);
  const rows = 18;
  const cols = 9;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="gl3" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={6} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {Array.from({ length: rows }).map((_, j) =>
          Array.from({ length: cols }).map((__, i) => {
            const x = 60 + i * 120 + (j % 2) * 0;
            const y = 420 + j * 66;
            const gold = j === 8 && i / cols < pT;
            return (
              <g key={`${i}-${j}`}>
                <path d={`M ${x} ${y} Q ${x + 30} ${y + 70} ${x + 60} ${y + 4}`} fill="none" stroke={gold ? C.goldHi : "#8C9098"} strokeWidth={26} strokeLinecap="round" filter={gold ? "url(#gl3)" : undefined} />
                <path d={`M ${x + 60} ${y + 4} Q ${x + 90} ${y + 70} ${x + 120} ${y}`} fill="none" stroke={gold ? C.gold : "#6C7078"} strokeWidth={26} strokeLinecap="round" filter={gold ? "url(#gl3)" : undefined} />
              </g>
            );
          }),
        )}
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,13,16,1) 18%, transparent 30%, transparent 75%, rgba(12,13,16,1) 88%)" }} />
      <Label x={560} y={900} text="HILO CONDUCTOR" o={pT} />
      <Note x={60} y={1560}>Ilustración ampliada</Note>
    </AbsoluteFill>
  );
};

// 16. El hilo lleva la electricidad del cuerpo hasta el cristal
const S16: React.FC = () => {
  const { t } = useT();
  const G = 1080;
  const t0 = A("lleva", 1) - 0.2;
  const fIn = E(t, t0, 0.7);
  const pull = E(t, A("cristal", 2) - 0.4, 0.6);
  return (
    <AbsoluteFill>
      <CrossSection G={G} nums={1} sp={160} s={1.15} fx={540} pull={pull} spread={140} drop={29} />
      <Finger x={540} y={lerp(G - 400, G - 30, fIn)} rot={-12} w={520} wool={1} thread={0.4 + 0.6 * pull} glow={pull} />
    </AbsoluteFill>
  );
};

// 17. Tu pantalla nunca ha sentido tu dedo: sintió una bajadita de carga (menos de 1 pF)
const S17: React.FC = () => {
  const { t } = useT();
  const tS = A("sintio") - 0.2;
  if (t < tS) {
    const w = 430;
    const x = 540 - w / 2;
    const y = 560;
    const slide = E(t, A("sentido") - 0.2, 0.7);
    return (
      <AbsoluteFill>
        <GloveBack x={x} y={y} w={w} />
        <div style={{ position: "absolute", left: x, top: y }}>
          <Phone w={w}>
            <CallScreen w={w} slide={slide} />
          </Phone>
        </div>
        <GloveFront x={x} y={y} w={w} tap={{ x: lerp(x + w * 0.4, x + w * 0.85, slide), y: y + w * 1.75 }} />
      </AbsoluteFill>
    );
  }
  const G = 1000;
  const p = E(t, tS + 0.1, 1.2);
  const v = Math.round(lerp(100, 71, p));
  const op = ease(t, tS, 0.3);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <CrossSection G={G} s={2.4} sp={420} x0={330} fx={540} pull={p} spread={260} only={0} />
      <Label x={640} y={G + 40} text="MENOS DE 1 pF" o={ease(t, tS + 0.5, 0.3)} size={28} />
      <div style={{ position: "absolute", left: 650, top: G + 86, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(230,232,238,0.6)", opacity: ease(t, tS + 0.5, 0.3) }}>Texas Instruments</div>
      <div style={{ position: "absolute", left: 140, top: G + 560, fontFamily: MONO, fontWeight: 800, fontSize: 130, color: "#fff" }}>{v}</div>
      <Note x={140} y={G + 720}>Valores ilustrativos</Note>
    </AbsoluteFill>
  );
};

// 18. Tu dedo solo fue quien se la llevó
const S18: React.FC = () => {
  const { t } = useT();
  const G = 1200;
  const pS = E(t, A("llevo") - 0.3, 0.6);
  return (
    <AbsoluteFill>
      <CrossSection G={G} sp={150} fx={600} pull={0.8} spread={60} />
      <Finger x={600} y={G - 30} rot={-30} w={560} swirl={pS} glow={0.4} />
    </AbsoluteFill>
  );
};

// 19. Mándaselo: hoja de compartir de Instagram
const S19: React.FC = () => {
  const { t } = useT();
  const w = 620;
  const tTap = A("mojadas") + 0.1;
  const sent = t > tTap;
  const sel = ease(t, A("quien", 1) - 0.1, 0.3);
  const fp = E(t, A("mandaselo") - 0.1, 0.6);
  const names = ["Laura", "Dani", "Mei", "Lucas"];
  const cols = ["#E07A5F", "#3D7BFF", "#B57BFF", "#3DDC84"];
  return (
    <AbsoluteFill>
      <Dust n={40} />
      <div style={{ position: "absolute", left: 540 - w / 2, top: 520 }}>
        <Phone w={w}>
          <div style={{ position: "absolute", inset: 0, background: "#0F1013" }}>
            <div style={{ position: "absolute", top: 70, left: 0, right: 0, height: 380, overflow: "hidden" }}>
              <CrossSection G={60} sp={110} s={0.8} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 760, background: "#1C1D21", borderRadius: "40px 40px 0 0", padding: 34, boxSizing: "border-box", fontFamily: SANS }}>
            <div style={{ width: 80, height: 8, borderRadius: 4, background: "#555", margin: "0 auto 26px" }} />
            <div style={{ height: 66, borderRadius: 14, background: "#2A2B30", color: "#888", fontSize: 28, display: "flex", alignItems: "center", paddingLeft: 24 }}>Buscar</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40 }}>
              {names.map((n, i) => (
                <div key={n} style={{ textAlign: "center", color: "#ddd", fontSize: 24 }}>
                  <div style={{ position: "relative", width: 112, height: 112, borderRadius: 56, background: `linear-gradient(135deg, ${cols[i]}, #22252c)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, color: "#fff", boxShadow: i === 0 ? `0 0 0 ${5 * sel}px #3D7BFF` : undefined }}>
                    {n[0]}
                  </div>
                  <div style={{ marginTop: 10 }}>{n}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 50, color: "#777", fontSize: 26 }}>Escribe un mensaje...</div>
            <div style={{ position: "absolute", left: 34, right: 34, bottom: 60, height: 90, borderRadius: 18, background: sent ? "#2A2B30" : "#3D7BFF", color: "#fff", fontSize: 32, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {sent ? "✓ Enviado" : "Enviar"}
            </div>
          </div>
        </Phone>
      </div>
      <Finger x={lerp(900, 560, fp) + (t > tTap - 0.3 ? 0 : 0)} y={lerp(1900, 1700 + (t > tTap - 0.15 && t < tTap + 0.15 ? 10 : 0), fp)} rot={180} w={130} swirl={t > tTap - 0.1 && t < tTap + 0.6 ? 1 : 0} />
    </AbsoluteFill>
  );
};

// 20. Sígueme en noticiasde.ia
const S20: React.FC = () => {
  const tS = A("sigueme");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 310, left: 0, right: 0, textAlign: "center" }}>
        <In at={tS - 0.1}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: "#F4F6FA", letterSpacing: -2, lineHeight: 1.05 }}>
            Sígueme en
            <br />
            <span style={{ color: "#14D3D6", textShadow: "0 0 40px #14D3D688" }}>noticiasde.ia</span>
          </div>
        </In>
      </div>
      <FollowPhone tIn={tS - 0.25} tTap={A("noticiasde.ia") + 0.05} />
    </AbsoluteFill>
  );
};

type Sc = { C: React.FC; from: number; caps?: boolean };
export const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: A("que", 0) - 0.2 },
  { C: S3, from: A("imagina") - 0.2 },
  { C: S4, from: A("debajo") - 0.2 },
  { C: S5, from: A("donde") - 0.2 },
  { C: S6, from: A("revisa") - 0.3 },
  { C: S7, from: A("cuerpo", 1) - 0.4 },
  { C: S8, from: A("cuando") - 0.2 },
  { C: S9, from: A("ve") - 0.3 },
  { C: S10, from: A("mide") - 0.4 },
  { C: S11, from: A("pero", 1) - 0.2 },
  { C: S12, from: A("nadie") - 0.6 },
  { C: S13, from: A("pantalla") - 0.4 },
  { C: S14, from: A("agua", 1) - 0.4 },
  { C: S15, from: A("guantes", 1) - 0.4 },
  { C: S16, from: A("lleva", 1) - 0.3 },
  { C: S17, from: A("decir") - 0.5 },
  { C: S18, from: A("solo") - 0.6 },
  { C: S19, from: A("mandaselo") - 0.3 },
  { C: S20, from: A("sigueme") - 0.25, caps: false },
];

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
  if (t < s.from || t > end + TR) return null;
  const pin = ease(t, s.from, 0.35);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const push = 1 + 0.03 * clamp01((t - s.from) / 4);
  const first = s.from === 0;
  const scale = (first ? 1 : 1.08 - 0.08 * pin) * push * (1 + 0.1 * pout);
  const opacity = (first ? 1 : pin) * (1 - pout);
  const blur = (first ? 0 : (1 - pin) * 14) + pout * 16;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const TactilReel: React.FC = () => {
  const { t } = useT();
  const idx = SCENES.reduce((a, s, i) => (t >= s.from ? i : a), 0);
  const caps = SCENES[idx].caps !== false;
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1A1C22 0%, #0C0D10 65%)" }} />
      <Dust n={50} />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      {/* franja oscura arriba para que se lean los subtítulos, como en el original */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,13,16,0.95) 0%, rgba(12,13,16,0.85) 22%, transparent 32%)", pointerEvents: "none" }} />
      {caps ? <TopCaptions words={timing.words} /> : null}
      <div style={{ position: "absolute", top: 252, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        <Avatar size={34} mascot />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "rgba(244,246,250,0.65)" }}>noticiasde.ia</div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/tactil.wav")} />}
    </AbsoluteFill>
  );
};

// Miniatura 1080x1920
export const TactilThumb: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #22252C 0%, #0C0D10 65%)" }} />
    <CrossSection G={1050} sp={150} fx={540} pull={1} spread={150} nums={1} s={1.1} />
    <Finger x={540} y={1040} rot={-24} w={440} glow={1} />
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 900, color: "#F4F5F7", fontSize: 128, lineHeight: 0.98, letterSpacing: -4, textShadow: "0 10px 50px rgba(0,0,0,0.9)" }}>
      TU PANTALLA
      <br />
      <span style={{ color: C.goldHi, textShadow: `0 0 50px ${C.gold}` }}>NO TE SIENTE</span>
    </div>
    <div style={{ position: "absolute", top: 1500, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
      <Avatar size={60} mascot />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#F4F6FA" }}>noticiasde.ia</div>
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5))" }} />
  </AbsoluteFill>
);

