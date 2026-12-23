// Vídeo largo "La ROC, el FIR y el IIR" (2026-12-14) para un compañero de Adnan (UAB, SSD tema 4).
// 1920×1080, 30 fps. Voz: ElevenLabs Nico ×1,1 (public/roc/voz.wav, timing en ./timing.json).
// Una escena por toma de voz; todo se ancla a palabras reales con A(toma, "palabra", k).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import {
  A, BLANCO, Card, Casa, DURATION, FormulaX, Frac, GRIS, Grano, H, HEAD, M, MATH, ROJO, Roc, Seccion, Sello, Stem,
  Sup, TOMAS, TURQ, Texto, Tilt, Titulo, W, ZPlane, cl, mix, out, pop, ramp, shake, tk, useT, win,
} from "./kit";

export { DURATION };

const S = (n: number) => tk(n).start - 0.4; // inicio de escena
const E = (n: number) => (n < 25 ? tk(n + 1).start - 0.4 : DURATION); // fin de escena

/** envoltorio de escena: fundido cruzado suave con un leve cambio de escala (profundidad, sin "PowerPoint") */
const Scene: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const t = useT();
  if (t < a - 0.05 || t > b + 0.5) return null;
  const pin = out(t, a, 0.6);
  const pout = cl((t - b) / 0.5);
  return (
    <AbsoluteFill
      style={{
        opacity: pin * (1 - pout),
        transform: `scale(${mix(1.025, 1, pin) * mix(1, 0.985, pout)})`,
        filter: pout > 0 ? `blur(${pout * 6}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Abs: React.FC<{ x: number; y: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>
);

const half = (n: number) => Math.pow(0.5, n);

// =====================================================================================================
// 1 · Gancho: una fórmula, dos señales · cobertura del móvil
// =====================================================================================================
const Movil: React.FC<{ bars: number; sin: number }> = ({ bars, sin }) => (
  <svg width={120} height={210} viewBox="0 0 120 210">
    <rect x={4} y={4} width={112} height={202} rx={20} fill="#0b1618" stroke={BLANCO} strokeWidth={5} />
    <rect x={16} y={26} width={88} height={156} rx={6} fill="#132629" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={30 + i * 17} y={130 - i * 18} width={11} height={30 + i * 18} rx={2} fill={i < bars ? TURQ : "rgba(143,163,168,.25)"} />
    ))}
    {sin > 0 && (
      <g opacity={sin} stroke={ROJO} strokeWidth={6} strokeLinecap="round">
        <line x1={30} y1={60} x2={90} y2={120} />
      </g>
    )}
  </svg>
);

const S1: React.FC = () => {
  const t = useT();
  const t0 = tk(1).start;
  const tDos = A(1, "dos");
  const tDecide = A(1, "decide");
  const tRoc = A(1, "roc|rock");
  const tCob = A(1, "cobertura");
  const tFuera = A(1, "fuera");
  const tRoc2 = A(1, "roc|rock", 1);
  const pA = 1 - out(t, tCob - 0.6, 0.6); // parte de la fórmula
  const up = ramp(t, tDos, 0.7);
  // señal a derechas (futuro) y a izquierdas (pasado)
  const der = Array.from({ length: 12 }, (_, i) => (i - 3 >= 0 ? half(i - 3) : 0));
  const izq = Array.from({ length: 12 }, (_, i) => {
    const n = i - 8;
    return n <= -1 ? -0.2 * Math.pow(1.38, -n - 1) : 0;
  });
  const qm = pop(t, tDecide, 0.4);
  const toRoc = ramp(t, tRoc, 0.35);
  // parte del móvil
  const pB = out(t, tCob - 0.3, 0.6);
  const mv = ramp(t, tFuera - 0.2, 1.0);
  const px = mix(760, 1390, mv);
  const py = mix(470, 300, mv);
  const bars = mv < 0.55 ? 4 : 0;
  return (
    <Scene a={S(1)} b={E(1)}>
      <div style={{ opacity: pA }}>
        <Abs x={0} y={mix(330, 120, up)} style={{ width: W, textAlign: "center", opacity: out(t, t0, 0.6) }}>
          <div style={{ transform: `scale(${mix(1.25, 0.85, up)})` }}>
            <FormulaX size={96} />
          </div>
        </Abs>
        <Abs x={110} y={440} style={{ opacity: out(t, tDos, 0.5) }}>
          <Stem vals={der} n0={-3} t={t} at={tDos} w={760} h={360} unit={170} base={260} dots="right" />
          <Texto size={34} color={TURQ} style={{ marginLeft: 470, marginTop: -40 }}>
            hacia el futuro →
          </Texto>
        </Abs>
        <Abs x={1050} y={440} style={{ opacity: out(t, tDos + 0.4, 0.5) }}>
          <Stem vals={izq} n0={-8} t={t} at={tDos + 0.4} order="rl" w={760} h={360} unit={90} base={60} dots="left" />
          <Texto size={34} color={TURQ} style={{ marginLeft: 40, marginTop: -40 }}>
            ← hacia el pasado
          </Texto>
        </Abs>
        <Abs x={0} y={520} style={{ width: W, textAlign: "center" }}>
          <div style={{ transform: `scale(${qm})`, display: "inline-block", position: "relative" }}>
            <Titulo size={150} color={TURQ} style={{ opacity: 1 - toRoc, position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
              ?
            </Titulo>
            <Titulo size={130} color={TURQ} style={{ opacity: toRoc, transform: `scale(${mix(0.7, 1, toRoc)})` }}>
              ROC
            </Titulo>
          </div>
        </Abs>
      </div>
      {t > tCob - 0.6 && (
        <div style={{ opacity: pB }}>
          <Tilt rx={28} persp={1800} style={{ position: "absolute", left: 360, top: 150 }}>
            <svg width={1200} height={680} viewBox="0 0 1200 680">
              <rect x={0} y={0} width={1200} height={680} rx={30} fill="#0c1a1c" stroke="rgba(143,163,168,.25)" strokeWidth={2} />
              {Array.from({ length: 23 }, (_, i) => (
                <line key={"v" + i} x1={i * 54} y1={0} x2={i * 54} y2={680} stroke="#1b3034" strokeWidth={2} />
              ))}
              {Array.from({ length: 13 }, (_, i) => (
                <line key={"h" + i} x1={0} y1={i * 54} x2={1200} y2={i * 54} stroke="#1b3034" strokeWidth={2} />
              ))}
              <path
                d="M180 360 C 160 200, 360 120, 520 170 C 660 210, 760 150, 820 260 C 880 370, 760 520, 600 540 C 420 565, 200 520, 180 360 Z"
                fill={TURQ}
                fillOpacity={0.22 * out(t, tCob, 1.2)}
                stroke={TURQ}
                strokeWidth={4}
                strokeOpacity={out(t, tCob, 1.2)}
              />
            </svg>
          </Tilt>
          <Abs x={px - 60} y={py - 105} style={{ transform: `rotate(${mix(-6, 8, mv)}deg)` }}>
            <Movil bars={bars} sin={ramp(t, tFuera + 0.5, 0.3)} />
          </Abs>
          <Abs x={px + 80} y={py - 60} style={{ opacity: ramp(t, tFuera + 0.5, 0.3) }}>
            <Texto size={38} color={ROJO}>
              Sin servicio
            </Texto>
          </Abs>
          <Abs x={560} y={590} style={{ opacity: out(t, tRoc2, 0.5) }}>
            <Titulo size={110} color={TURQ}>
              ROC
            </Titulo>
          </Abs>
        </div>
      )}
    </Scene>
  );
};

// =====================================================================================================
// 2 · Qué hace la transformada Z · batidora con mando de potencia
// =====================================================================================================
const S2: React.FC = () => {
  const t = useT();
  const t0 = tk(2).start;
  const tCoge = A(2, "coge");
  const tMult = A(2, "multiplica");
  const tSuma = A(2, "suma");
  const tBat = A(2, "batidora");
  const tRes = A(2, "resultado");
  const tMando = A(2, "mando");
  const tBien = A(2, "bien");
  const tOtra = A(2, "otra");
  const tRev = A(2, "revienta");
  const vals = [1, 0.5, 0.25, 0.125, 0.0625, 0.031];
  const step = (700 - 120) / (vals.length - 1);
  const sx = (i: number) => 130 + 60 + i * step;
  const sy = (i: number) => 420 + 230 - vals[i] * 200;
  const jar = { x: 1340, y: 380 };
  const fly = (i: number) => {
    const a = tBat + 0.5 + i * 0.32;
    return { p: ramp(t, a, 0.55), a };
  };
  const nIn = vals.filter((_, i) => t > fly(i).a + 0.55).length;
  const dial = mix(-60, 20, ramp(t, tMando, 0.6)) + mix(0, 120, ramp(t, tOtra, 0.8));
  const sk = shake(t, tOtra + 0.4, tRev + 0.2, 9);
  const blow = ramp(t, tRev, 0.7);
  const grow = t > tOtra + 0.3 ? Math.pow(2, (t - tOtra - 0.3) * 6) : 0;
  const num = t < tOtra + 0.3 ? "1,97" : grow > 9999 ? "∞" : grow.toFixed(0);
  return (
    <Scene a={S(2)} b={E(2)}>
      <Seccion num="01" text="Qué hace la transformada Z" op={out(t, t0, 0.5)} />
      <Abs x={0} y={150} style={{ width: W, textAlign: "center", opacity: out(t, t0 + 0.3, 0.6) }}>
        <M size={78}>
          X(z) ={" "}
          <span style={{ fontStyle: "normal", color: t > tSuma ? TURQ : BLANCO, fontSize: "1.25em" }}>Σ</span> x[n] · z<Sup>−n</Sup>
        </M>
      </Abs>
      <Abs x={130} y={420} style={{ opacity: out(t, tCoge, 0.4) }}>
        <Stem vals={vals} n0={0} t={t} at={tCoge} w={700} h={300} unit={200} base={230} dots="right" />
      </Abs>
      {vals.map((_, i) => (
        <Abs key={i} x={sx(i) - 34} y={sy(i) - 70} style={{ opacity: out(t, tMult + i * 0.1, 0.4) * (1 - fly(i).p) }}>
          <M size={30} color={TURQ}>
            ·z<Sup>−{i}</Sup>
          </M>
        </Abs>
      ))}
      {/* muestras volando a la batidora */}
      {vals.map((v, i) => {
        const { p } = fly(i);
        if (p <= 0 || p >= 1) return null;
        const x = mix(sx(i), jar.x + 120, p);
        const y = mix(sy(i), jar.y - 40, p) - Math.sin(p * Math.PI) * 180;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: 14, background: TURQ, opacity: 0.95 }}
          />
        );
      })}
      {/* batidora */}
      <Abs x={jar.x + sk.x} y={jar.y + sk.y} style={{ opacity: out(t, tBat, 0.5) }}>
        <svg width={260} height={460} viewBox="0 0 260 460" style={{ overflow: "visible" }}>
          {/* tapa */}
          <g transform={`translate(${130 + blow * 160} ${40 - blow * 380}) rotate(${blow * 160})`}>
            <rect x={-95} y={-20} width={190} height={30} rx={10} fill="#2b4247" stroke={BLANCO} strokeWidth={4} />
          </g>
          {/* vaso */}
          <path d="M40 60 L220 60 L195 300 L65 300 Z" fill="rgba(143,163,168,.10)" stroke={BLANCO} strokeWidth={5} />
          <clipPath id="vaso">
            <path d="M40 60 L220 60 L195 300 L65 300 Z" />
          </clipPath>
          <rect
            x={30}
            y={300 - Math.min(230, nIn * 26 + (t > tOtra ? (t - tOtra) * 60 : 0))}
            width={200}
            height={240}
            fill={t > tOtra + 0.3 ? ROJO : TURQ}
            opacity={0.5}
            clipPath="url(#vaso)"
          />
          {/* base con mando */}
          <path d="M50 300 L210 300 L230 420 L30 420 Z" fill="#1a2d31" stroke={BLANCO} strokeWidth={5} />
          <g transform={`translate(130 362) rotate(${dial})`} opacity={out(t, tMando, 0.4) * 0.7 + 0.3}>
            <circle r={34} fill="#0c1a1c" stroke={TURQ} strokeWidth={5} />
            <line x1={0} y1={0} x2={0} y2={-26} stroke={TURQ} strokeWidth={6} strokeLinecap="round" />
          </g>
        </svg>
      </Abs>
      <Abs x={jar.x + 330} y={jar.y + 330} style={{ opacity: out(t, tMando, 0.5) }}>
        <M size={64} color={TURQ}>
          z
        </M>
      </Abs>
      {/* resultado */}
      <Abs x={1000} y={880 - 120} style={{ opacity: out(t, tRes, 0.5) }}>
        <Card glow={t > tBien && t < tOtra} style={{ padding: "14px 30px" }}>
          <M size={54} color={t > tOtra + 0.3 ? ROJO : t > tBien ? TURQ : BLANCO}>
            X(z) = {num}
          </M>
        </Card>
      </Abs>
    </Scene>
  );
};

// =====================================================================================================
// 3 · Convergencia · pelota que rebota
// =====================================================================================================
type Bote = { a: number; d: number; h: number };
const botes = (a0: number, hs: number[], T0: number, H0: number): Bote[] => {
  const r: Bote[] = [];
  let a = a0;
  for (const h of hs) {
    const d = Math.max(0.12, T0 * Math.sqrt(h / H0));
    r.push({ a, d, h });
    a += d;
  }
  return r;
};
const altura = (t: number, bs: Bote[]) => {
  for (const b of bs) {
    if (t >= b.a && t < b.a + b.d) {
      const u = (t - b.a) / b.d;
      return { y: b.h * 4 * u * (1 - u), k: bs.indexOf(b) };
    }
  }
  return { y: 0, k: t < bs[0].a ? -1 : bs.length };
};

const Panel: React.FC<{ x: number; children: React.ReactNode; op: number }> = ({ x, children, op }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: 150,
      width: 820,
      height: 600,
      borderRadius: 28,
      background: "rgba(8,18,20,.6)",
      border: "1.5px solid rgba(143,163,168,.22)",
      overflow: "hidden",
      opacity: op,
    }}
  >
    {children}
  </div>
);

const S3: React.FC = () => {
  const t = useT();
  const t0 = tk(3).start;
  const tUno = A(3, "uno");
  const tConv = A(3, "converger");
  const tAhora = A(3, "ahora");
  const tEsp = A(3, "espacio");
  const tDif = A(3, "diferencia");
  const tTu = A(3, "elegir");
  const FLOOR = 560;
  const b1 = botes(tUno - 0.2, Array.from({ length: 9 }, (_, k) => 460 * half(k)), 1.0, 460);
  const b2 = botes(tAhora + 0.4, Array.from({ length: 6 }, (_, k) => 40 * Math.pow(2, k)), 0.5, 40);
  const h1 = altura(t, b1);
  const h2 = altura(t, b2);
  const done2 = t > b2[b2.length - 1].a + b2[b2.length - 1].d * 0.5;
  const x1 = mix(120, 470, cl((t - b1[0].a) / 4.5));
  const x2 = mix(120, 470, cl((t - b2[0].a) / 3.5));
  const blocks1 = Array.from({ length: 8 }, (_, k) => ({ h: 200 * half(k), k }));
  const blocks2 = Array.from({ length: 6 }, (_, k) => ({ h: 40 * Math.pow(2, k), k }));
  const labels1 = ["1", "½", "¼", "⅛"];
  let acc = 0;
  let acc2 = 0;
  return (
    <Scene a={S(3)} b={E(3)}>
      <Seccion num="02" text="Cuándo converge una suma infinita" op={out(t, t0, 0.5)} />
      <Panel x={90} op={out(t, t0, 0.6)}>
        <line />
        <div style={{ position: "absolute", left: 0, top: FLOOR, width: 820, height: 2, background: GRIS }} />
        <div
          style={{
            position: "absolute",
            left: x1 - 26,
            top: FLOOR - 52 - (h1.k < b1.length ? h1.y : 0),
            width: 52,
            height: 52,
            borderRadius: 26,
            background: `radial-gradient(circle at 35% 30%, #8ff3f4, ${TURQ} 55%, #0b7f81)`,
          }}
        />
        {/* torre: suma acumulada */}
        {blocks1.map(({ h, k }) => {
          const y0 = acc;
          acc += h;
          const p = out(t, b1[k].a, 0.25);
          if (p <= 0) return null;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 620,
                width: 130,
                top: FLOOR - y0 - h * p,
                height: Math.max(1, h * p - 3),
                background: TURQ,
                opacity: 0.35 + 0.65 * half(k / 2),
                borderRadius: 4,
                color: "#06292a",
                fontFamily: MATH,
                fontSize: Math.min(40, h * 0.6),
                textAlign: "center",
                lineHeight: `${h}px`,
              }}
            >
              {labels1[k] ?? ""}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 590, width: 190, top: FLOOR - 400, borderTop: `3px dashed ${BLANCO}`, opacity: out(t, tUno + 2, 0.5) }} />
        <div style={{ position: "absolute", left: 790, top: FLOOR - 430, opacity: out(t, tUno + 2, 0.5) }}>
          <M size={46}>2</M>
        </div>
        <Sello t={t} at={tConv} style={{ left: 300, top: 120 }}>
          Converge
        </Sello>
      </Panel>
      <Panel x={1010} op={out(t, tAhora - 0.2, 0.6)}>
        <div style={{ position: "absolute", left: 0, top: FLOOR, width: 820, height: 2, background: GRIS }} />
        <div
          style={{
            position: "absolute",
            left: x2 - 26,
            top: done2 ? FLOOR - 52 - 2000 * cl((t - b2[b2.length - 1].a) / 1.2) : FLOOR - 52 - (h2.k >= 0 && h2.k < b2.length ? h2.y : 0),
            width: 52,
            height: 52,
            borderRadius: 26,
            background: `radial-gradient(circle at 35% 30%, #ffb3b5, ${ROJO} 55%, #8f2326)`,
          }}
        />
        {blocks2.map(({ h, k }) => {
          const y0 = acc2;
          acc2 += h;
          const p = out(t, b2[k].a, 0.25);
          if (p <= 0) return null;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 620,
                width: 130,
                top: FLOOR - y0 - h * p,
                height: Math.max(1, h * p - 3),
                background: ROJO,
                opacity: 0.7,
                borderRadius: 4,
                color: "#2a0607",
                fontFamily: MATH,
                fontSize: Math.min(40, h * 0.6),
                textAlign: "center",
                lineHeight: `${h}px`,
              }}
            >
              {["1", "2", "4", "8", "16", "32"][k]}
            </div>
          );
        })}
        <Sello t={t} at={tEsp} color={ROJO} style={{ left: 300, top: 120 }}>
          Explota
        </Sello>
      </Panel>
      <Abs x={0} y={770} style={{ width: W, textAlign: "center", opacity: out(t, tDif, 0.5) * (1 - out(t, tTu - 0.3, 0.4)) }}>
        <M size={50}>
          <Frac num="término siguiente" den="término anterior" /> &lt; 1 ⇒ <span style={{ color: TURQ }}>converge</span>
        </M>
      </Abs>
      <Abs x={0} y={790} style={{ width: W, textAlign: "center", opacity: out(t, tTu, 0.5) }}>
        <M size={60}>
          lo decide <span style={{ color: TURQ }}>z</span>
        </M>
      </Abs>
    </Scene>
  );
};

// =====================================================================================================
// 4 · Por qué es un área · diana
// =====================================================================================================
const sumaR = (r: number) => (r > 0.5 ? 1 / (1 - 1 / (2 * r)) : Infinity);
const fmt = (v: number) => (isFinite(v) && v < 999 ? v.toFixed(2).replace(".", ",") : "∞");

const S4: React.FC = () => {
  const t = useT();
  const t0 = tk(4).start;
  const tDist = A(4, "distancia");
  const tDep = A(4, "depende");
  const tAng = A(4, "angulo");
  const tDiana = A(4, "diana");
  const tCirc = A(4, "circulo");
  const tJunt = A(4, "juntas");
  const tRoc = A(4, "roc|rock");
  // radio: oscila mientras "solo depende de esa distancia", luego fijo y gira
  let r = 0.85;
  if (t > tDep && t < tAng) {
    const u = (t - tDep) / Math.max(0.5, tAng - tDep);
    r = 0.85 + Math.sin(u * Math.PI * 2) * 0.45;
  }
  const ang = 0.7 + (t > tAng ? (t - tAng) * 1.3 : 0);
  const pt = { x: r * Math.cos(ang), y: r * Math.sin(ang) };
  const v = sumaR(r);
  const scale = 230;
  const size = 640;
  const dart = (k: number) => tDiana + 0.6 + k * 0.45;
  const dartAng = [2.4, 4.1, 5.6];
  const fill = ramp(t, tJunt, 2.6);
  return (
    <Scene a={S(4)} b={E(4)}>
      <Seccion num="03" text="Por qué la ROC es un área" op={out(t, t0, 0.5)} />
      <Tilt rx={mix(0, 34, ramp(t, t0, 1.2))} persp={1700} style={{ position: "absolute", left: 190, top: 190 }}>
        <ZPlane
          size={size}
          scale={scale}
          point={t > t0 + 0.6 ? { ...pt, color: isFinite(v) ? TURQ : ROJO } : null}
          radiusLine={out(t, tDist, 0.4)}
          roc={fill > 0 ? { type: "ext", r: 0.5, p: fill } : null}
          dashed={t > tCirc ? [{ r: 0.85, op: 1 - fill }] : []}
        >
          {/* diana */}
          <g opacity={out(t, tDiana, 0.5) * (1 - out(t, tJunt, 0.6))}>
            {[1.35, 1.1, 0.85, 0.6, 0.35].map((rr, i) => (
              <circle key={i} cx={size / 2} cy={size / 2} r={rr * scale} fill={i % 2 ? "rgba(20,211,214,.12)" : "rgba(242,246,247,.06)"} stroke="rgba(242,246,247,.35)" strokeWidth={2} />
            ))}
          </g>
          {dartAng.map((a, k) => {
            const p = out(t, dart(k), 0.25);
            if (p <= 0) return null;
            const x = size / 2 + 0.85 * scale * Math.cos(a);
            const y = size / 2 - 0.85 * scale * Math.sin(a);
            return (
              <g key={k} opacity={1 - out(t, tJunt, 0.6)}>
                <line x1={x + 60 * (1 - p) + 0} y1={y - 60 * (1 - p)} x2={x + 60 * (1 - p) + 46} y2={y - 60 * (1 - p) - 46} stroke={BLANCO} strokeWidth={5} />
                <circle cx={x} cy={y} r={9} fill={ROJO} opacity={p} />
              </g>
            );
          })}
          {t > tCirc && (
            <circle cx={size / 2} cy={size / 2} r={0.85 * scale} fill="none" stroke={TURQ} strokeWidth={8 * out(t, tCirc, 0.5)} opacity={1 - fill} />
          )}
        </ZPlane>
      </Tilt>
      {/* contador */}
      <Abs x={1060} y={300} style={{ opacity: out(t, t0 + 0.8, 0.5) }}>
        <Texto size={34} color={GRIS}>
          suma para este z
        </Texto>
        <M size={110} color={isFinite(v) ? TURQ : ROJO} style={{ display: "block", marginTop: 10 }}>
          {fmt(v)}
        </M>
        <div style={{ marginTop: 30, opacity: out(t, tDist, 0.4) }}>
          <M size={52}>
            |z| = {r.toFixed(2).replace(".", ",")}
          </M>
        </div>
        <div style={{ marginTop: 14, opacity: out(t, tAng, 0.4) }}>
          <M size={52} color={GRIS}>
            ángulo = {Math.round(((ang * 180) / Math.PI) % 360)}°
          </M>
        </div>
      </Abs>
      <Abs x={1060} y={700} style={{ opacity: out(t, tDiana + 0.6, 0.4) * (1 - out(t, tJunt, 0.5)) }}>
        <Titulo size={64}>
          {dartAng.map((_, k) => (t > dart(k) ? "50 " : "")).join("")}
        </Titulo>
      </Abs>
      <Abs x={1060} y={690} style={{ opacity: out(t, tRoc, 0.5) }}>
        <Titulo size={84} color={TURQ}>
          ROC
        </Titulo>
        <Texto size={38} color={GRIS}>
          región de convergencia
        </Texto>
      </Abs>
    </Scene>
  );
};

// =====================================================================================================
// 5 · Ejemplo 1 · señal a derechas, el polo es un volcán
// =====================================================================================================
const S5: React.FC = () => {
  const t = useT();
  const t0 = tk(5).start;
  const tTerm = A(5, "termino");
  const tMenor = A(5, "menor");
  const tRoc = A(5, "roc|rock");
  const tPolo = A(5, "polo");
  const tVol = A(5, "volcan");
  const tPisar = A(5, "pisar");
  const vals = Array.from({ length: 12 }, (_, i) => (i - 3 >= 0 ? half(i - 3) : 0));
  // punto de prueba: fuera (converge) → dentro (explota) → fuera
  const a = tMenor + 2.2;
  const b = tRoc - 0.2;
  const u = cl((t - a) / Math.max(1, b - a));
  const r = 1.1 - Math.sin(u * Math.PI) * 0.8;
  const pt = { x: r * Math.cos(0.9), y: r * Math.sin(0.9) };
  const vol = ramp(t, tVol, 1.0);
  const size = 640;
  const scale = 250;
  const poleX = size / 2 + 0.5 * scale;
  const poleY = size / 2;
  return (
    <Scene a={S(5)} b={E(5)}>
      <Seccion num="04" text="Ejemplo: una señal hacia el futuro" op={out(t, t0, 0.5)} />
      <Abs x={110} y={170} style={{ opacity: out(t, t0 + 0.2, 0.5) }}>
        <M size={64}>
          x[n] = (½)<Sup>n</Sup> u[n]
        </M>
      </Abs>
      <Abs x={90} y={300} style={{ opacity: out(t, t0 + 0.4, 0.4) }}>
        <Stem vals={vals} n0={-3} t={t} at={t0 + 0.4} w={780} h={330} unit={200} base={250} dots="right" />
      </Abs>
      <Abs x={110} y={680} style={{ opacity: out(t, tTerm, 0.5) }}>
        <M size={52}>
          término:{"  "}(½ z<Sup>−1</Sup>)<Sup>n</Sup>
        </M>
      </Abs>
      <Abs x={110} y={780} style={{ opacity: out(t, tMenor, 0.5) }}>
        <M size={52}>
          |½ z<Sup>−1</Sup>| &lt; 1 ⇒ <span style={{ color: TURQ }}>|z| &gt; ½</span>
        </M>
      </Abs>
      <div style={{ position: "absolute", left: 1080, top: 190 }}>
        <div style={{ perspective: 1500 }}>
          <div style={{ position: "relative", transform: `rotateX(${mix(0, 60, vol)}deg)`, transformStyle: "preserve-3d" }}>
            <ZPlane
              size={size}
              scale={scale}
              poles={t > tPolo ? [{ x: 0.5, y: 0, s: pop(t, tPolo, 0.4) }] : []}
              dashed={t > tMenor ? [{ r: 0.5, op: out(t, tMenor, 0.5) }] : []}
              roc={{ type: "ext", r: 0.5, p: ramp(t, tRoc, 1.6) }}
              point={t > a && t < b + 0.4 ? { ...pt, color: r > 0.5 ? TURQ : ROJO, label: r > 0.5 ? "converge" : "explota" } : null}
            />
            {/* volcán: de pie sobre el polo, perpendicular al plano */}
            {vol > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: poleX - 110,
                  top: poleY - 380,
                  width: 220,
                  height: 380,
                  transformOrigin: "50% 100%",
                  transform: `rotateX(-90deg) scaleY(${vol})`,
                }}
              >
                <svg width={220} height={380} viewBox="0 0 220 380">
                  <defs>
                    <linearGradient id="lava" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#5a1d20" />
                      <stop offset="65%" stopColor={ROJO} />
                      <stop offset="100%" stopColor="#ffd0a0" />
                    </linearGradient>
                  </defs>
                  <path d="M0 380 C 70 370, 95 250, 104 20 L 116 20 C 125 250, 150 370, 220 380 Z" fill="url(#lava)" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>
      <Abs x={1180} y={880} style={{ opacity: out(t, tVol + 0.6, 0.5) }}>
        <M size={48}>
          en z = ½ :{"  "}X(z) → <span style={{ color: ROJO }}>∞</span>
        </M>
      </Abs>
      <Sello t={t} at={tPisar} color={ROJO} style={{ left: 1400, top: 160 }}>
        polo ∉ ROC
      </Sello>
    </Scene>
  );
};

// =====================================================================================================
// 6 · Ejemplo 2 · misma fórmula, otra señal · dirección sin piso
// =====================================================================================================
const S6: React.FC = () => {
  const t = useT();
  const t0 = tk(6).start;
  const tMisma = A(6, "misma");
  const tMenor = A(6, "menor");
  const tDir = A(6, "direccion");
  const tPiso2 = A(6, "piso", 1);
  const tFuera = A(6, "fuera");
  const tDentro = A(6, "dentro", 1);
  const der = Array.from({ length: 10 }, (_, i) => (i - 2 >= 0 ? half(i - 2) : 0));
  const izq = Array.from({ length: 10 }, (_, i) => {
    const n = i - 7;
    return n <= -1 ? -Math.min(1.9, 0.12 * Math.pow(2, -n)) : 0;
  });
  const sobre = win(t, tDir, tFuera - 0.3, 0.4);
  const typed = "ROC".slice(0, Math.floor(cl((t - tPiso2 - 0.2) / 0.5) * 3 + 0.0001));
  return (
    <Scene a={S(6)} b={E(6)}>
      <Seccion num="05" text="Misma fórmula, otra señal" op={out(t, t0, 0.5)} />
      {/* columna derecha: la señal nueva (hacia el pasado) */}
      <Abs x={1010} y={140} style={{ opacity: out(t, t0 + 0.2, 0.5) }}>
        <M size={50}>
          x[n] = −(½)<Sup>n</Sup> u[−n−1]
        </M>
      </Abs>
      <Abs x={1020} y={250} style={{ opacity: out(t, tMisma - 1.5, 0.5) }}>
        <FormulaX size={60} />
      </Abs>
      <Abs x={1000} y={400}>
        <div style={{ display: "flex", gap: 30, alignItems: "flex-start" }}>
          <div style={{ opacity: out(t, tMenor, 0.5) }}>
            <ZPlane size={380} scale={150} poles={[{ x: 0.5, y: 0 }]} unit={0.6} roc={{ type: "disk", r: 0.5, p: ramp(t, tMenor, 1.2) }} />
          </div>
          <div style={{ marginTop: 40 }}>
            <Stem vals={izq} n0={-7} t={t} at={t0 + 0.6} order="rl" w={420} h={340} unit={70} base={60} dots="left" />
          </div>
        </div>
      </Abs>
      <Abs x={1180} y={830} style={{ opacity: out(t, tDentro, 0.4) }}>
        <Titulo size={52} color={TURQ}>
          dentro ⇒ ← pasado
        </Titulo>
      </Abs>
      {/* columna izquierda: la de antes (hacia el futuro) */}
      <Abs x={110} y={140} style={{ opacity: out(t, t0 + 0.2, 0.5) }}>
        <M size={50}>
          x[n] = (½)<Sup>n</Sup> u[n]
        </M>
      </Abs>
      <Abs x={120} y={250} style={{ opacity: out(t, t0 + 0.2, 0.5) }}>
        <FormulaX size={60} />
      </Abs>
      <Abs x={100} y={400} style={{ opacity: out(t, tFuera - 0.2, 0.5) }}>
        <div style={{ display: "flex", gap: 30, alignItems: "flex-start" }}>
          <ZPlane size={380} scale={150} poles={[{ x: 0.5, y: 0 }]} unit={0.6} roc={{ type: "ext", r: 0.5, p: ramp(t, tFuera, 1.2) }} />
          <div style={{ marginTop: 40 }}>
            <Stem vals={der} n0={-2} t={t} at={tFuera} w={420} h={340} unit={170} base={250} dots="right" />
          </div>
        </div>
      </Abs>
      <Abs x={280} y={830} style={{ opacity: out(t, tFuera + 0.6, 0.4) }}>
        <Titulo size={52} color={TURQ}>
          fuera ⇒ futuro →
        </Titulo>
      </Abs>
      {/* el = entre las dos fórmulas */}
      <Abs x={880} y={248} style={{ transform: `scale(${pop(t, tMisma, 0.35)})` }}>
        <Titulo size={120} color={TURQ}>
          =
        </Titulo>
      </Abs>
      {/* sobre con la dirección sin piso */}
      {sobre > 0 && (
        <Abs x={510} y={mix(560, 430, sobre)} style={{ opacity: sobre }}>
          <Card style={{ width: 900, background: "#e9e4d8", border: "none", padding: "40px 54px" }}>
            <div style={{ fontFamily: HEAD, fontSize: 30, color: "#5d5a52", letterSpacing: 1 }}>Destino</div>
            <div style={{ marginTop: 10 }}>
              <FormulaX size={62} color="#1d2224" />
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 24 }}>
              <div style={{ fontFamily: HEAD, fontSize: 40, color: "#5d5a52" }}>Piso:</div>
              <div style={{ minWidth: 260, borderBottom: "3px solid #5d5a52", fontFamily: HEAD, fontWeight: 700, fontStretch: "condensed", fontSize: 64, color: "#0b8b8d" }}>
                {typed || " "}
              </div>
            </div>
          </Card>
        </Abs>
      )}
    </Scene>
  );
};

// =====================================================================================================
// 7 · Tres formas · vallas y pista de atletismo
// =====================================================================================================
const S7: React.FC = () => {
  const t = useT();
  const t0 = tk(7).start;
  const tVal = A(7, "vallas");
  const tFuera = A(7, "fuera");
  const tDentro = A(7, "dentro");
  const tPista = A(7, "pista");
  const tFront = A(7, "fronteras");
  const P = [
    { x: 0.45, y: 0 },
    { x: 0.9 * Math.cos(2.5), y: 0.9 * Math.sin(2.5) },
  ];
  const ps = 1 + 0.35 * Math.sin(Math.max(0, t - tFront) * 8) * win(t, tFront, tFront + 1.6, 0.3);
  const poles = P.map((p) => ({ ...p, s: ps }));
  const cols: { roc: Roc; vals: number[]; n0: number; at: number; lab: string; order: "lr" | "rl" | "center"; base: number; unit: number }[] = [
    { roc: { type: "ext", r: 0.9, p: ramp(t, tFuera, 1.2) }, vals: Array.from({ length: 9 }, (_, i) => (i >= 2 ? Math.pow(0.7, i - 2) : 0)), n0: -2, at: tFuera, lab: "a derechas", order: "lr", base: 170, unit: 130 },
    { roc: { type: "disk", r: 0.45, p: ramp(t, tDentro, 1.2) }, vals: Array.from({ length: 9 }, (_, i) => (i <= 6 ? Math.pow(0.7, 6 - i) : 0)), n0: -6, at: tDentro, lab: "a izquierdas", order: "rl", base: 170, unit: 130 },
    { roc: { type: "ring", r1: 0.45, r2: 0.9, p: ramp(t, tPista, 1.2) }, vals: Array.from({ length: 9 }, (_, i) => Math.pow(0.65, Math.abs(i - 4))), n0: -4, at: tPista, lab: "bilateral", order: "center", base: 170, unit: 130 },
  ];
  return (
    <Scene a={S(7)} b={E(7)}>
      <Seccion num="06" text="Las tres formas de la ROC" op={out(t, t0, 0.5)} />
      {cols.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: 130 + i * 580, top: 150, opacity: out(t, t0 + i * 0.25, 0.5) }}>
          <Tilt rx={mix(0, 22, ramp(t, t0, 1))} persp={1400}>
            <ZPlane size={460} scale={210} poles={poles} unit={0.5} roc={c.roc} fences={t > tVal ? [0.45, 0.9] : []} fenceOp={out(t, tVal + i * 0.2, 0.5)} />
          </Tilt>
          <div style={{ marginTop: 10, opacity: out(t, c.at, 0.5) }}>
            <Stem vals={c.vals} n0={c.n0} t={t} at={c.at + 0.3} order={c.order} w={460} h={230} unit={c.unit} base={c.base} />
            <Titulo size={44} color={TURQ} style={{ textAlign: "center", marginTop: -20 }}>
              {c.lab}
            </Titulo>
          </div>
        </div>
      ))}
    </Scene>
  );
};

// =====================================================================================================
// 8 · Para qué sirve · estable (acople del micro) · causal (semáforo)
// =====================================================================================================
const Micro: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = cl((t - a) / 4);
  return (
    <svg width={760} height={420} viewBox="0 0 760 420">
      {/* micro */}
      <g transform="translate(120 210)">
        <rect x={-34} y={-90} width={68} height={120} rx={34} fill="#1a2d31" stroke={BLANCO} strokeWidth={5} />
        <line x1={0} y1={30} x2={0} y2={110} stroke={BLANCO} strokeWidth={6} />
        <line x1={-40} y1={110} x2={40} y2={110} stroke={BLANCO} strokeWidth={6} />
      </g>
      {/* altavoz */}
      <g transform="translate(600 210)">
        <rect x={-70} y={-110} width={140} height={220} rx={16} fill="#1a2d31" stroke={BLANCO} strokeWidth={5} />
        <circle r={44} cy={30} fill="none" stroke={BLANCO} strokeWidth={5} />
        <circle r={14} cy={-62} fill="none" stroke={BLANCO} strokeWidth={4} />
      </g>
      {/* ondas que crecen en bucle */}
      {Array.from({ length: 6 }, (_, i) => {
        const ph = ((t - a) * 1.4 + i / 6) % 1;
        if (t < a) return null;
        const amp = mix(0.3, 1.6, k);
        return (
          <path
            key={i}
            d={`M ${520 - ph * 330} ${210 - 60 * amp} q ${-30 * amp} ${60 * amp} 0 ${120 * amp}`}
            fill="none"
            stroke={k > 0.6 ? ROJO : TURQ}
            strokeWidth={4 + 4 * k}
            opacity={(1 - ph) * 0.9}
          />
        );
      })}
      <path d="M 120 90 C 200 -10, 520 -10, 600 80" fill="none" stroke={GRIS} strokeWidth={3} strokeDasharray="8 8" />
      <path d="M 590 70 l 12 12 l 4 -18" fill="none" stroke={GRIS} strokeWidth={3} />
    </svg>
  );
};

const Semaforo: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const rojo = t > a + 1.2;
  const coche = mix(-40, 330, Easing.out(Easing.quad)(cl((t - a - 0.3) / 2.2)));
  return (
    <svg width={760} height={360} viewBox="0 0 760 360">
      <line x1={0} y1={300} x2={760} y2={300} stroke={GRIS} strokeWidth={4} />
      <line x1={470} y1={300} x2={470} y2={270} stroke={BLANCO} strokeWidth={6} />
      <rect x={520} y={30} width={80} height={220} rx={16} fill="#1a2d31" stroke={BLANCO} strokeWidth={4} />
      <line x1={560} y1={250} x2={560} y2={300} stroke={BLANCO} strokeWidth={6} />
      <circle cx={560} cy={75} r={26} fill={rojo ? ROJO : "#3a2224"} />
      <circle cx={560} cy={140} r={26} fill="#3a3624" />
      <circle cx={560} cy={205} r={26} fill={rojo ? "#1f3326" : "#3ddc84"} />
      <g transform={`translate(${coche} 0)`}>
        <rect x={0} y={232} width={130} height={46} rx={12} fill={TURQ} />
        <rect x={24} y={206} width={74} height={34} rx={10} fill={TURQ} opacity={0.75} />
        <circle cx={30} cy={282} r={16} fill="#0b1618" stroke={BLANCO} strokeWidth={4} />
        <circle cx={100} cy={282} r={16} fill="#0b1618" stroke={BLANCO} strokeWidth={4} />
      </g>
    </svg>
  );
};

const S8: React.FC = () => {
  const t = useT();
  const t0 = tk(8).start;
  const tDos = A(8, "dos");
  const tEst = A(8, "estable");
  const tFour = A(8, "fourier|furie");
  const tToca = A(8, "toca");
  const tMic = A(8, "microfono");
  const tPit = A(8, "pitido");
  const tCaus = A(8, "causal");
  const tJunta = A(8, "junta");
  const tRegla = A(8, "regla");
  const f1 = win(t, t0, tEst - 0.2, 0.4);
  const f2 = win(t, tEst - 0.2, tMic - 0.2, 0.4);
  const f3 = win(t, tMic - 0.2, tCaus - 0.2, 0.4);
  const f4 = win(t, tCaus - 0.2, tJunta - 0.2, 0.4);
  const f5 = win(t, tJunta - 0.2, E(8) + 1, 0.4);
  const inst = Array.from({ length: 9 }, (_, i) => 0.08 * Math.pow(1.5, i));
  // polos que entran en la circunferencia unidad
  const pin = ramp(t, tJunta + 0.6, 1.6);
  const poles5 = [
    { x: mix(1.3, 0.6, pin), y: 0 },
    { x: mix(-1.1, -0.4, pin), y: mix(0.9, 0.48, pin) },
    { x: mix(-1.1, -0.4, pin), y: -mix(0.9, 0.48, pin) },
  ];
  const rmax5 = Math.max(...poles5.map((p) => Math.hypot(p.x, p.y)));
  return (
    <Scene a={S(8)} b={E(8)}>
      <Seccion num="07" text="Para qué sirve la ROC" op={out(t, t0, 0.5)} />
      {f1 > 0 && (
        <AbsoluteFill style={{ opacity: f1, display: "flex", flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 160 }}>
          <Titulo size={130} style={{ opacity: out(t, tDos + 0.3, 0.5) }}>
            ¿Estable?
          </Titulo>
          <Titulo size={130} style={{ opacity: out(t, tDos + 0.8, 0.5) }}>
            ¿Causal?
          </Titulo>
        </AbsoluteFill>
      )}
      {f2 > 0 && (
        <AbsoluteFill style={{ opacity: f2 }}>
          <Tilt rx={26} persp={1700} style={{ position: "absolute", left: 160, top: 190 }}>
            <ZPlane size={640} scale={220} unitGlow={out(t, tEst, 0.6)} poles={t > tToca ? [{ x: 0.5, y: 0 }] : []} roc={{ type: "ext", r: 0.5, p: ramp(t, tToca, 1.2) }} />
          </Tilt>
          <Abs x={1000} y={330} style={{ opacity: out(t, tFour, 0.5) }}>
            <M size={64} color={TURQ}>
              |z| = 1 ⇔ z = e<Sup>jω</Sup>
            </M>
            <Texto size={40} color={GRIS} style={{ marginTop: 12 }}>
              la circunferencia unidad es la DTFT
            </Texto>
          </Abs>
          <Sello t={t} at={tToca + 1.2} style={{ left: 1300, top: 680 }}>
            Estable ✓
          </Sello>
        </AbsoluteFill>
      )}
      {f3 > 0 && (
        <AbsoluteFill style={{ opacity: f3 }}>
          <Tilt rx={26} persp={1700} style={{ position: "absolute", left: 160, top: 190 }}>
            <ZPlane size={640} scale={190} unitGlow={1} poles={[{ x: 1.5, y: 0 }]} roc={{ type: "ext", r: 1.5, p: ramp(t, tMic - 0.2, 0.8) }} />
          </Tilt>
          <Abs x={1040} y={170}>
            <Micro t={t} a={tMic + 0.5} />
          </Abs>
          <Abs x={1040} y={600}>
            <Stem vals={inst} n0={0} t={t} at={tMic + 1} dt={0.25} w={700} h={280} unit={60} base={260} color={ROJO} dots="right" />
          </Abs>
          <Sello t={t} at={tPit + 0.3} color={ROJO} style={{ left: 540, top: 150 }}>
            Inestable
          </Sello>
        </AbsoluteFill>
      )}
      {f4 > 0 && (
        <AbsoluteFill style={{ opacity: f4 }}>
          <Tilt rx={26} persp={1700} style={{ position: "absolute", left: 160, top: 190 }}>
            <ZPlane size={640} scale={220} unit={0.6} poles={[{ x: 0.5, y: 0 }]} roc={{ type: "ext", r: 0.5, p: ramp(t, tCaus + 2, 1.2) }} />
          </Tilt>
          <Abs x={1020} y={240}>
            <Semaforo t={t} a={tCaus + 1} />
          </Abs>
          <Abs x={1040} y={660} style={{ opacity: out(t, tCaus + 0.5, 0.5) }}>
            <M size={56}>
              y[n] depende de x[n], x[n−1], …
            </M>
            <Texto size={38} color={GRIS} style={{ marginTop: 10 }}>
              nunca de x[n+1]
            </Texto>
          </Abs>
        </AbsoluteFill>
      )}
      {f5 > 0 && (
        <AbsoluteFill style={{ opacity: f5 }}>
          <Tilt rx={26} persp={1700} style={{ position: "absolute", left: 160, top: 190 }}>
            <ZPlane size={640} scale={220} unitGlow={1} poles={poles5} roc={{ type: "ext", r: rmax5, p: 1 }} rocColor={rmax5 < 1 ? TURQ : ROJO} />
          </Tilt>
          <Abs x={1000} y={330} style={{ opacity: out(t, tJunta + 0.3, 0.5) }}>
            <M size={62}>
              |p<sub style={{ fontSize: "0.6em" }}>k</sub>| &lt; 1 para todos los polos
            </M>
          </Abs>
          <Sello t={t} at={tRegla} style={{ left: 1380, top: 620 }}>
            Causal + estable
          </Sello>
        </AbsoluteFill>
      )}
    </Scene>
  );
};

// =====================================================================================================
// 9 · FIR · palmada en un estudio insonorizado
// =====================================================================================================
const Manos: React.FC<{ c: number }> = ({ c }) => (
  <svg width={300} height={260} viewBox="0 0 300 260">
    <g transform={`translate(${150 - 60 * (1 - c)} 130) rotate(-20)`}>
      <rect x={-40} y={-90} width={80} height={170} rx={40} fill="#d9b8a0" />
    </g>
    <g transform={`translate(${150 + 60 * (1 - c)} 130) rotate(20)`}>
      <rect x={-40} y={-90} width={80} height={170} rx={40} fill="#e6c7af" />
    </g>
  </svg>
);

const S9: React.FC = () => {
  const t = useT();
  const t0 = tk(9).start;
  const tImp = A(9, "impulso");
  const tFin = A(9, "finita");
  const tPal = A(9, "palmada");
  const tEj = A(9, "ejemplo");
  const tCeros = A(9, "ceros");
  const tConv = A(9, "converge");
  const tSiem = A(9, "siempre");
  const f1 = win(t, t0, tPal - 0.3, 0.4);
  const f2 = win(t, tPal - 0.3, tEj - 0.3, 0.4);
  const f3 = win(t, tEj - 0.3, E(9) + 1, 0.4);
  const clap = t > tPal ? 1 - cl((t - tPal - 0.15) / 0.35) : cl((t - tPal + 0.4) / 0.4);
  const burst = win(t, tPal, tPal + 0.9, 0.1);
  return (
    <Scene a={S(9)} b={E(9)}>
      <Seccion num="08" text="FIR" op={out(t, t0, 0.5)} />
      {f1 > 0 && (
        <AbsoluteFill style={{ opacity: f1 }}>
          <Abs x={160} y={260}>
            <Titulo size={150} color={TURQ}>
              FIR
            </Titulo>
            <Texto size={44} color={GRIS} style={{ opacity: out(t, tFin, 0.4) }}>
              Finite Impulse Response
            </Texto>
          </Abs>
          <Abs x={1060} y={260}>
            <Titulo size={150}>IIR</Titulo>
            <Texto size={44} color={GRIS}>
              Infinite Impulse Response
            </Texto>
          </Abs>
          <Abs x={160} y={600} style={{ opacity: out(t, tImp, 0.5) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
              <Stem vals={[0, 0, 1, 0, 0]} n0={-2} t={t} at={tImp} w={360} h={220} unit={140} base={180} />
              <M size={60}>δ[n] → sistema → h[n]</M>
            </div>
          </Abs>
        </AbsoluteFill>
      )}
      {f2 > 0 && (
        <AbsoluteFill style={{ opacity: f2 }}>
          {/* pared de espuma en perspectiva */}
          <Tilt ry={-28} persp={1400} style={{ position: "absolute", left: 120, top: 150 }}>
            <svg width={900} height={700}>
              {Array.from({ length: 8 }, (_, r) =>
                Array.from({ length: 10 }, (_, c) => (
                  <g key={`${r}-${c}`} transform={`translate(${c * 90} ${r * 88})`}>
                    <rect width={86} height={84} fill={(r + c) % 2 ? "#1d3135" : "#172a2e"} />
                    <path d={(r + c) % 2 ? "M0 0 L86 42 L0 84 Z" : "M0 0 L43 84 L86 0 Z"} fill="rgba(0,0,0,.25)" />
                  </g>
                )),
              )}
            </svg>
          </Tilt>
          <Abs x={1100} y={200}>
            <Manos c={clap} />
          </Abs>
          <Abs x={980} y={560}>
            <svg width={800} height={200}>
              <path
                d={Array.from({ length: 160 }, (_, i) => {
                  const x = i * 5;
                  const env = i > 10 && i < 40 ? Math.exp(-(i - 10) / 6) : 0;
                  const y = 100 - Math.sin(i * 1.7) * 90 * env * burst;
                  return `${i ? "L" : "M"}${x} ${y}`;
                }).join(" ")}
                fill="none"
                stroke={TURQ}
                strokeWidth={4}
              />
            </svg>
            <Texto size={40} color={GRIS} style={{ marginLeft: 330, opacity: out(t, tPal + 0.9, 0.5) }}>
              silencio
            </Texto>
          </Abs>
        </AbsoluteFill>
      )}
      {f3 > 0 && (
        <AbsoluteFill style={{ opacity: f3 }}>
          <Abs x={110} y={170}>
            <M size={60}>
              h[n] = δ[n] − 0,25 δ[n−2]
            </M>
          </Abs>
          <Abs x={90} y={290}>
            <Stem vals={[0, 0, 1, 0, -0.25, 0, 0, 0, 0, 0]} n0={-2} t={t} at={tEj + 0.3} dt={0.18} w={820} h={420} unit={240} base={290} />
          </Abs>
          <Abs x={520} y={720} style={{ opacity: out(t, tEj + 2.4, 0.5) }}>
            <Texto size={40} color={GRIS}>
              y luego, nada
            </Texto>
          </Abs>
          <Tilt rx={24} persp={1600} style={{ position: "absolute", left: 1100, top: 200, opacity: out(t, tCeros - 0.3, 0.5) }}>
            <ZPlane size={600} scale={220} zeros={[{ x: 0.5, y: 0 }, { x: -0.5, y: 0 }]} roc={{ type: "all", p: ramp(t, tConv, 1.6) }} />
          </Tilt>
          <Sello t={t} at={tSiem} style={{ left: 1400, top: 860 }}>
            Siempre estable
          </Sello>
        </AbsoluteFill>
      )}
    </Scene>
  );
};

// =====================================================================================================
// 10 · IIR · grito en la montaña, realimentación, polo que se escapa
// =====================================================================================================
const S10: React.FC = () => {
  const t = useT();
  const t0 = tk(10).start;
  const tGrit = A(10, "gritar");
  const tMedio = A(10, "medio");
  const tPolo = A(10, "polo");
  const tCalc = A(10, "calculos");
  const tCuid = A(10, "cuidado");
  const tSale = A(10, "sale");
  const tInest = A(10, "inestable");
  const f1 = win(t, t0, tPolo - 0.3, 0.4);
  const f2 = win(t, tPolo - 0.3, tCuid - 0.3, 0.4);
  const f3 = win(t, tCuid - 0.3, E(10) + 1, 0.4);
  const drift = (k: number) => Math.sin(t * 0.15) * 30 * k;
  const pole = mix(0.5, 1.2, ramp(t, tSale - 0.4, 1.6));
  const sk = shake(t, tInest, tInest + 1.6, 12);
  const vals = Array.from({ length: 10 }, (_, i) => Math.min(3.2, Math.pow(pole, i)));
  return (
    <Scene a={S(10)} b={E(10)}>
      <Seccion num="09" text="IIR" op={out(t, t0, 0.5)} />
      {f1 > 0 && (
        <AbsoluteFill style={{ opacity: f1 }}>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <path d={`M ${-100 + drift(0.3)} 760 L ${300 + drift(0.3)} 330 L ${620 + drift(0.3)} 700 L ${980 + drift(0.3)} 280 L ${1400 + drift(0.3)} 720 L ${1780 + drift(0.3)} 350 L ${2100 + drift(0.3)} 760 Z`} fill="#16292d" />
            <path d={`M ${-100 + drift(0.7)} 900 L ${420 + drift(0.7)} 470 L ${820 + drift(0.7)} 860 L ${1240 + drift(0.7)} 430 L ${1700 + drift(0.7)} 880 L ${2100 + drift(0.7)} 560 L 2100 1100 L -100 1100 Z`} fill="#10201f" />
            <path d={`M ${-100 + drift(1.2)} 1100 L ${-100 + drift(1.2)} 880 L ${500 + drift(1.2)} 780 L ${1200 + drift(1.2)} 900 L ${2100 + drift(1.2)} 820 L 2100 1100 Z`} fill="#0a1516" />
          </svg>
          {/* ondas de eco */}
          {Array.from({ length: 7 }, (_, k) => {
            const a = tGrit + 0.4 + k * 0.75;
            const p = cl((t - a) / 1.6);
            if (p <= 0) return null;
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: 420 - 40 - p * 600,
                  top: 560 - 40 - p * 600,
                  width: 80 + p * 1200,
                  height: 80 + p * 1200,
                  borderRadius: "50%",
                  border: `${6 * half(k)}px solid ${TURQ}`,
                  opacity: (1 - p) * half(k / 1.3),
                }}
              />
            );
          })}
          <Abs x={1100} y={150} style={{ opacity: out(t, tMedio - 0.3, 0.5) }}>
            <M size={56}>h[n] = (½)<Sup>n</Sup> u[n]</M>
          </Abs>
          <Abs x={1060} y={250} style={{ opacity: out(t, tMedio - 0.3, 0.5) }}>
            <Stem vals={Array.from({ length: 10 }, (_, i) => half(i))} n0={0} t={t} at={tMedio - 0.3} dt={0.15} w={760} h={330} unit={230} base={290} dots="right" />
          </Abs>
        </AbsoluteFill>
      )}
      {f2 > 0 && (
        <AbsoluteFill style={{ opacity: f2 }}>
          <Abs x={260} y={230}>
            <svg width={1400} height={560} viewBox="0 0 1400 560">
              <defs>
                <marker id="fl" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
                  <path d="M0 0 L12 6 L0 12 Z" fill={BLANCO} />
                </marker>
              </defs>
              <text x={40} y={140} fill={BLANCO} fontFamily={MATH} fontStyle="italic" fontSize={56}>x[n]</text>
              <line x1={170} y1={125} x2={480} y2={125} stroke={BLANCO} strokeWidth={5} markerEnd="url(#fl)" />
              <circle cx={530} cy={125} r={46} fill="#0c1a1c" stroke={BLANCO} strokeWidth={5} />
              <text x={530} y={146} fill={BLANCO} fontSize={60} textAnchor="middle" fontFamily={HEAD}>+</text>
              <line x1={576} y1={125} x2={1080} y2={125} stroke={BLANCO} strokeWidth={5} markerEnd="url(#fl)" />
              <text x={1100} y={140} fill={BLANCO} fontFamily={MATH} fontStyle="italic" fontSize={56}>y[n]</text>
              {/* realimentación */}
              <path d="M 960 125 L 960 430 L 860 430" fill="none" stroke={TURQ} strokeWidth={5} markerEnd="url(#fl)" />
              <rect x={700} y={380} width={150} height={100} rx={14} fill="#0c1a1c" stroke={TURQ} strokeWidth={5} />
              <text x={775} y={448} fill={TURQ} fontSize={50} textAnchor="middle" fontFamily={MATH} fontStyle="italic">z⁻¹</text>
              <line x1={700} y1={430} x2={640} y2={430} stroke={TURQ} strokeWidth={5} />
              <rect x={490} y={385} width={150} height={90} rx={14} fill="#0c1a1c" stroke={TURQ} strokeWidth={5} />
              <text x={565} y={446} fill={TURQ} fontSize={46} textAnchor="middle" fontFamily={HEAD}>× 0,5</text>
              <path d="M 530 385 L 530 180" fill="none" stroke={TURQ} strokeWidth={5} markerEnd="url(#fl)" />
              {/* punto que da vueltas */}
              {(() => {
                const u = ((((t - tPolo) * 0.45) % 1) + 1) % 1;
                const pts = [
                  [576, 125], [960, 125], [960, 430], [530, 430], [530, 171], [576, 125],
                ];
                const seg = u * (pts.length - 1);
                const i = Math.max(0, Math.min(pts.length - 2, Math.floor(seg)));
                const f = seg - i;
                const [x1, y1] = pts[i];
                const [x2, y2] = pts[Math.min(i + 1, pts.length - 1)];
                return <circle cx={mix(x1, x2, f)} cy={mix(y1, y2, f)} r={14} fill={TURQ} opacity={out(t, tPolo + 0.5, 0.4)} />;
              })()}
            </svg>
          </Abs>
          <Abs x={330} y={150} style={{ opacity: out(t, tPolo + 0.3, 0.5) }}>
            <M size={56}>
              y[n] = x[n] + 0,5 · y[n−1]
            </M>
          </Abs>
          <Abs x={330} y={800} style={{ opacity: out(t, tCalc, 0.5) }}>
            <Texto size={44} color={GRIS}>
              1 suma y 1 producto por muestra → respuesta infinita
            </Texto>
          </Abs>
        </AbsoluteFill>
      )}
      {f3 > 0 && (
        <AbsoluteFill style={{ opacity: f3, transform: `translate(${sk.x}px, ${sk.y}px)` }}>
          <Tilt rx={26} persp={1700} style={{ position: "absolute", left: 160, top: 190 }}>
            <ZPlane size={640} scale={220} unitGlow={1} poles={[{ x: pole, y: 0 }]} roc={{ type: "ext", r: pole, p: 1 }} rocColor={pole < 1 ? TURQ : ROJO} />
          </Tilt>
          <Abs x={1040} y={200}>
            <M size={56} color={pole < 1 ? BLANCO : ROJO}>
              h[n] = ({pole.toFixed(1).replace(".", ",")})<Sup>n</Sup> u[n]
            </M>
          </Abs>
          <Abs x={1020} y={330}>
            <Stem vals={vals} n0={0} t={t} at={tCuid} dt={0.08} w={780} h={460} unit={120} base={420} color={pole < 1 ? TURQ : ROJO} dots="right" />
          </Abs>
          <Sello t={t} at={tInest} color={ROJO} style={{ left: 1420, top: 900 }}>
            Inestable
          </Sello>
        </AbsoluteFill>
      )}
    </Scene>
  );
};

// =====================================================================================================
// 11 · Resumen · mosaico de analogías
// =====================================================================================================
const Icono: React.FC<{ k: string }> = ({ k }) => {
  const st = { fill: "none", stroke: TURQ, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={110} height={110} viewBox="0 0 110 110">
      {k === "movil" && (
        <g {...st}>
          <rect x={33} y={12} width={44} height={86} rx={8} />
          <path d="M 44 74 v 10 M 54 66 v 18 M 64 56 v 28" />
        </g>
      )}
      {k === "pelota" && (
        <g {...st}>
          <circle cx={26} cy={30} r={10} />
          <path d="M 8 95 H 102 M 30 44 Q 45 95 58 95 Q 68 60 78 95 Q 85 80 92 95" />
        </g>
      )}
      {k === "diana" && (
        <g {...st}>
          <circle cx={55} cy={55} r={42} />
          <circle cx={55} cy={55} r={26} />
          <circle cx={55} cy={55} r={9} />
        </g>
      )}
      {k === "volcan" && (
        <g {...st}>
          <path d="M 8 95 C 40 90, 48 40, 52 14 L 58 14 C 62 40, 70 90, 102 95 Z" />
        </g>
      )}
      {k === "piso" && (
        <g {...st}>
          <rect x={25} y={12} width={60} height={86} />
          <path d="M 38 28 h 10 M 62 28 h 10 M 38 48 h 10 M 62 48 h 10 M 38 68 h 10 M 62 68 h 10" />
        </g>
      )}
      {k === "vallas" && (
        <g {...st}>
          <circle cx={55} cy={55} r={42} strokeDasharray="4 10" />
          <circle cx={55} cy={55} r={22} strokeDasharray="4 10" />
        </g>
      )}
      {k === "micro" && (
        <g {...st}>
          <rect x={20} y={20} width={24} height={44} rx={12} />
          <path d="M 32 64 v 26 M 20 90 h 24 M 60 40 q 12 15 0 30 M 74 30 q 22 25 0 50" />
        </g>
      )}
      {k === "palmada" && (
        <g {...st}>
          <path d="M 30 90 L 46 20 M 80 90 L 64 20 M 55 8 v 8 M 36 12 l 5 7 M 74 12 l -5 7" />
        </g>
      )}
      {k === "montana" && (
        <g {...st}>
          <path d="M 5 95 L 40 30 L 60 65 L 75 45 L 105 95 Z" />
          <path d="M 70 20 q 8 8 0 16 M 82 14 q 12 14 0 28" />
        </g>
      )}
    </svg>
  );
};

const S11: React.FC = () => {
  const t = useT();
  const t0 = tk(11).start;
  const d = tk(11).end - t0;
  const items: [string, string, string][] = [
    ["movil", "Cobertura", "la ROC: donde la suma da un número"],
    ["pelota", "Pelota", "converge si los términos encogen"],
    ["diana", "Diana", "solo importa |z|: por eso es un área"],
    ["volcan", "Volcán", "los polos marcan la frontera"],
    ["piso", "Piso", "la ROC elige la señal"],
    ["vallas", "Vallas", "fuera, dentro o anillo"],
    ["micro", "Acople", "estable si toca |z| = 1"],
    ["palmada", "Palmada", "FIR: sin polos, siempre estable"],
    ["montana", "Eco", "IIR: polos dentro del círculo"],
  ];
  return (
    <Scene a={S(11)} b={E(11)}>
      <Seccion num="10" text="Resumen" op={out(t, t0, 0.5)} />
      {items.map(([ic, tit, txt], i) => {
        const a = t0 + 0.3 + (i * d * 0.9) / items.length;
        const p = out(t, a, 0.5);
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 110 + col * 580,
              top: 150 + row * 250,
              width: 540,
              height: 220,
              opacity: p,
              transform: `translateY(${mix(30, 0, p)}px)`,
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "0 30px",
              boxSizing: "border-box",
              borderRadius: 24,
              background: "rgba(10,22,24,.75)",
              border: `1.5px solid ${t > a && t < a + d / items.length + 0.3 ? TURQ : "rgba(143,163,168,.22)"}`,
            }}
          >
            <Icono k={ic} />
            <div>
              <Titulo size={50}>{tit}</Titulo>
              <Texto size={30} color={GRIS} style={{ marginTop: 6 }}>
                {txt}
              </Texto>
            </div>
          </div>
        );
      })}
    </Scene>
  );
};

// =====================================================================================================
// 12–25 · Examen rápido
// =====================================================================================================
const PREG: { q: string; r: string; vis?: "plano4" | "stem5" | "formula2" }[] = [
  { q: "¿Por qué la ROC es un círculo, un disco o un anillo, y no una forma cualquiera?", r: "Porque la convergencia solo depende de |z|, la distancia al centro. El ángulo da igual." },
  { q: "X(z) = 1 / (1 − a z⁻¹). ¿Qué señal es si la ROC es |z| > |a|? ¿Y si es |z| < |a|?", r: "|z| > |a| → aⁿ u[n], hacia el futuro.  |z| < |a| → −aⁿ u[−n−1], hacia el pasado.", vis: "formula2" },
  { q: "¿Puede haber un polo dentro de la ROC?", r: "No. En un polo X(z) vale infinito: ahí la suma no converge." },
  { q: "Un sistema causal tiene polos en 0,8 y 1,2. ¿Es estable?", r: "No. Al ser causal, la ROC es |z| > 1,2 y no incluye la circunferencia unidad.", vis: "plano4" },
  { q: "h[n] = δ[n] + δ[n−3]. ¿Es FIR o IIR? ¿Es estable?", r: "FIR: dos muestras y se acaba. Y estable, como todo FIR.", vis: "stem5" },
  { q: "¿Qué tiene un IIR que no tiene un FIR, y por qué eso lo puede volver inestable?", r: "Polos (realimentación). Si un polo sale de |z| = 1, la respuesta crece sin parar." },
];

const S12: React.FC = () => {
  const t = useT();
  const t0 = tk(12).start;
  return (
    <Scene a={S(12)} b={E(12)}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-start", paddingLeft: 160 }}>
        <Titulo size={170} style={{ opacity: out(t, t0, 0.5) }}>
          Examen rápido
        </Titulo>
        <Texto size={50} color={TURQ} style={{ marginTop: 20, opacity: out(t, A(12, "seis"), 0.5) }}>
          6 preguntas · pausa el vídeo y contesta
        </Texto>
      </AbsoluteFill>
    </Scene>
  );
};

const Pregunta: React.FC<{ i: number }> = ({ i }) => {
  const t = useT();
  const nq = 13 + 2 * i;
  const nr = nq + 1;
  const tq = tk(nq).start;
  const tqEnd = tk(nq).end;
  const tr = tk(nr).start;
  const P = PREG[i];
  const cuenta = cl((t - tqEnd) / Math.max(1, tr - tqEnd - 0.3));
  const ans = out(t, tr, 0.5);
  const quedan = Math.max(0, Math.ceil((1 - cuenta) * 5));
  return (
    <Scene a={tq - 0.4} b={i < 5 ? tk(nq + 2).start - 0.4 : tk(25).start - 0.4}>
      <Abs x={160} y={110}>
        <Titulo size={44} color={TURQ} style={{ letterSpacing: 2 }}>
          Pregunta {i + 1} / 6
        </Titulo>
      </Abs>
      <Abs x={160} y={190} style={{ width: 1500 }}>
        <Titulo size={74}>{P.q}</Titulo>
      </Abs>
      {P.vis === "plano4" && (
        <Abs x={1420} y={420} style={{ opacity: 1 - ans * 0.4 }}>
          <ZPlane size={360} scale={140} poles={[{ x: 0.8, y: 0 }, { x: 1.2, y: 0 }]} roc={t > tr ? { type: "ext", r: 1.2, p: ramp(t, tr + 0.8, 1) } : null} rocColor={ROJO} unitGlow={t > tr ? 1 : 0} />
        </Abs>
      )}
      {P.vis === "stem5" && (
        <Abs x={1360} y={420}>
          <Stem vals={[0, 1, 0, 0, 1, 0, 0]} n0={-1} t={t} at={tq + 0.5} w={520} h={260} unit={150} base={210} />
        </Abs>
      )}
      {/* cuenta atrás */}
      <Abs x={160} y={560} style={{ opacity: win(t, tqEnd - 0.2, tr, 0.25) }}>
        <div style={{ width: 900, height: 12, borderRadius: 6, background: "rgba(143,163,168,.22)" }}>
          <div style={{ width: `${(1 - cuenta) * 100}%`, height: 12, borderRadius: 6, background: TURQ }} />
        </div>
        <Titulo size={90} color={TURQ} style={{ marginTop: 20 }}>
          {quedan}
        </Titulo>
      </Abs>
      {/* respuesta */}
      <Abs x={160} y={mix(640, 600, ans)} style={{ opacity: ans, width: P.vis ? 1180 : 1600 }}>
        <div style={{ display: "flex", gap: 30, alignItems: "flex-start" }}>
          <Titulo size={84} color={TURQ}>
            ✓
          </Titulo>
          <Texto size={52} style={{ marginTop: 14 }}>
            {P.r}
          </Texto>
        </div>
      </Abs>
    </Scene>
  );
};

const S25: React.FC = () => {
  const t = useT();
  const t0 = tk(25).start;
  const fin = cl((t - (DURATION - 1.2)) / 1.0);
  return (
    <Scene a={S(25)} b={DURATION + 1}>
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 160, opacity: 1 - fin }}>
        <Titulo size={110} style={{ opacity: out(t, t0, 0.5) }}>
          5 o 6 aciertos: <span style={{ color: TURQ }}>dominas la ROC</span>
        </Titulo>
        <Texto size={48} color={GRIS} style={{ marginTop: 26, opacity: out(t, A(25, "vuelve"), 0.5) }}>
          Si no, repasa el bloque que te ha fallado.
        </Texto>
      </AbsoluteFill>
    </Scene>
  );
};

// =====================================================================================================
// subtítulos: 1–5 palabras, alineados a la izquierda, palabra activa en turquesa (solo bloques 1–11)
// =====================================================================================================
type Chunk = { a: number; b: number; ws: { w: string; s: number }[] };
const CHUNKS: Chunk[] = (() => {
  const r: Chunk[] = [];
  for (const tm of TOMAS.filter((x) => x.n <= 11)) {
    let cur: { w: string; s: number }[] = [];
    const flush = (b: number) => {
      if (cur.length) r.push({ a: cur[0].s - 0.08, b, ws: cur });
      cur = [];
    };
    tm.words.forEach((w, i) => {
      cur.push({ w: w.w, s: w.s });
      const next = tm.words[i + 1];
      const punct = /[.,;:?!]$/.test(w.w);
      if (cur.length >= 5 || punct || !next) flush(next ? next.s - 0.08 : w.e + 0.25);
    });
  }
  return r;
})();

const Subtitulos: React.FC = () => {
  const t = useT();
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 120, top: 968, display: "flex", gap: 14, flexWrap: "nowrap" }}>
      {c.ws.map((w, i) => (
        <span
          key={i}
          style={{
            fontFamily: HEAD,
            fontStretch: "condensed",
            fontWeight: 700,
            fontSize: 50,
            color: t >= w.s ? (c.ws[i + 1] && t >= c.ws[i + 1].s ? BLANCO : TURQ) : "rgba(242,246,247,.55)",
            WebkitTextStroke: "1px rgba(0,0,0,.4)",
            textShadow: "0 2px 10px rgba(0,0,0,.6)",
          }}
        >
          {w.w}
        </span>
      ))}
    </div>
  );
};

// =====================================================================================================
// efectos de sonido (biblioteca CC0 de proyecto/sfx/lib, copiada a public/roc/sfx)
// =====================================================================================================
type Fx = { t: number; f: string; v: number };
const sfxList = (): Fx[] => {
  const L: Fx[] = [];
  const add = (t: number, f: string, v = 0.35) => L.push({ t, f, v });
  // 1
  add(A(1, "dos"), "whoosh_003", 0.3);
  add(A(1, "decide"), "pop_002", 0.35);
  add(A(1, "roc|rock"), "ding_002", 0.25);
  add(A(1, "fuera") + 0.5, "glitch_002", 0.18);
  // 2
  for (let i = 0; i < 6; i++) add(A(2, "batidora") + 0.5 + i * 0.32 + 0.5, "pop_004", 0.22);
  add(A(2, "mando"), "toggle_click", 0.3);
  add(A(2, "otra") + 0.2, "riser_002", 0.22);
  add(A(2, "revienta"), "boom_002", 0.4);
  // 3: botes
  const b1 = botes(A(3, "uno") - 0.2, Array.from({ length: 9 }, (_, k) => 460 * half(k)), 1.0, 460);
  b1.forEach((b, k) => add(b.a, "tap_002", 0.45 * half(k / 1.5)));
  add(A(3, "converger"), "stamp_002", 0.3);
  const b2 = botes(A(3, "ahora") + 0.4, Array.from({ length: 6 }, (_, k) => 40 * Math.pow(2, k)), 0.5, 40);
  b2.forEach((b, k) => add(b.a, "tap_002", 0.12 + 0.07 * k));
  add(A(3, "espacio"), "whoosh_005", 0.3);
  // 4
  [0, 1, 2].forEach((k) => add(A(4, "diana") + 0.6 + k * 0.45, "impact_003", 0.28));
  add(A(4, "juntas"), "ding_004", 0.22);
  add(A(4, "roc|rock"), "ding_002", 0.22);
  // 5
  add(A(5, "polo"), "pop_002", 0.3);
  add(A(5, "volcan"), "boom_006", 0.3);
  add(A(5, "pisar"), "stamp_003", 0.3);
  // 6
  add(A(6, "misma"), "stamp_002", 0.3);
  add(A(6, "piso", 1) + 0.2, "typing_002", 0.3);
  add(A(6, "fuera"), "swipe_002", 0.25);
  add(A(6, "dentro", 1), "swipe_003", 0.25);
  // 7
  add(A(7, "fuera"), "toggle_latch", 0.3);
  add(A(7, "dentro"), "toggle_latch", 0.3);
  add(A(7, "pista"), "toggle_latch", 0.3);
  // 8
  add(A(8, "toca") + 1.2, "success_002", 0.28);
  add(A(8, "pitido"), "alarm_001", 0.08);
  add(A(8, "pitido") + 0.3, "stamp_003", 0.28);
  add(A(8, "causal") + 2.2, "tap_004", 0.3);
  add(A(8, "regla"), "stamp_002", 0.32);
  // 9
  add(A(9, "palmada") + 0.12, "impact_001", 0.45);
  add(A(9, "siempre"), "stamp_002", 0.3);
  // 10: grito + eco
  [0, 1, 2, 3, 4].forEach((k) => add(A(10, "gritar") + 0.4 + k * 0.75, "impact_005", 0.4 * Math.pow(0.55, k)));
  add(A(10, "sale") - 0.4, "riser_003", 0.25);
  add(A(10, "inestable"), "glitch_004", 0.25);
  // 11
  const t11 = tk(11).start;
  const d11 = tk(11).end - t11;
  for (let i = 0; i < 9; i++) add(t11 + 0.3 + (i * d11 * 0.9) / 9, "pop_006", 0.16);
  // examen
  for (let i = 0; i < 6; i++) {
    const q = 13 + 2 * i;
    const e = tk(q).end;
    for (let s = 0; s < 5; s++) add(e + s * ((tk(q + 1).start - e - 0.3) / 5), "tap_001", 0.18);
    add(tk(q + 1).start, "ding_003", 0.25);
  }
  return L;
};
export const SFX = sfxList();

// =====================================================================================================
export const RocVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#060d0e" }}>
      <Casa />
      <S1 />
      <S2 />
      <S3 />
      <S4 />
      <S5 />
      <S6 />
      <S7 />
      <S8 />
      <S9 />
      <S10 />
      <S11 />
      <S12 />
      {PREG.map((_, i) => (
        <Pregunta key={i} i={i} />
      ))}
      <S25 />
      <Subtitulos />
      <Grano />
      <Audio src={staticFile("roc/voz.wav")} />
      <Audio src={staticFile("music/i-can-do-anything-finale.mp3")} volume={0.05} loop />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} durationInFrames={150}>
          <Audio src={staticFile(`roc/sfx/${s.f}.wav`)} volume={s.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
