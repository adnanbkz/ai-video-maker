// "El trackpad de tu MacBook no tiene botón" (2026-10-27): recreación en Estilo 2 de un reel de referencia de Adnan.
// Sensores de fuerza en las esquinas, bobina que se vuelve imán y empuja el trackpad de lado (Taptic Engine),
// trackpads antiguos con bisagra, ajuste de la fuerza del clic y clic fuerte.
// Cada animación se ancla a la palabra con A("palabra", n) (n = n-ésima vez que se dice).
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import timingJson from "../mac.timing.json";
import {
  Abs,
  Avatar,
  Burst,
  clamp01,
  ease,
  FollowPhone,
  In,
  K,
  makeA,
  MONO,
  MotionReel,
  Pill,
  SANS,
  Scene,
  Sparks,
  Tag,
  Timing,
  useSp,
  useT,
  Window,
} from "../kit/motion";

const timing = timingJson as Timing;
export const DURATION = timing.duration;
const A = makeA(timing.words);

const CU = "#E0894A"; // cobre de la bobina
const CU2 = "#FFB36B";
const ALU = "linear-gradient(180deg, #5B616C, #2C3038 60%, #1A1D23)";

// ---------- piezas propias ----------

// Yema del dedo vista desde arriba (entra desde abajo a la derecha)
const Finger: React.FC<{ x: number; y: number; press?: number; rot?: number; w?: number }> = ({ x, y, press = 0, rot = -28, w = 150 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.45, width: w, height: w * 4.2, transform: `rotate(${rot}deg) scale(${1 - 0.06 * press})`, transformOrigin: `50% ${w * 0.45}px`, maskImage: "linear-gradient(180deg, black 45%, transparent 85%)", WebkitMaskImage: "linear-gradient(180deg, black 45%, transparent 85%)" }}>
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: `${w / 2}px ${w / 2}px ${w * 0.3}px ${w * 0.3}px`,
        background: "linear-gradient(90deg, #C98F77, #F2C4AC 35%, #F7D3BE 55%, #D29A80)",
        boxShadow: `0 ${30 - 18 * press}px ${60 - 30 * press}px rgba(0,0,0,0.55)`,
      }}
    />
    <div style={{ position: "absolute", left: w * 0.2, top: w * 0.1, width: w * 0.6, height: w * 0.7, borderRadius: `${w * 0.3}px ${w * 0.3}px ${w * 0.12}px ${w * 0.12}px`, background: "linear-gradient(180deg, #FBE3D8, #EBBBA6)", boxShadow: "inset 0 -4px 0 rgba(255,255,255,0.5), 0 0 0 2px rgba(180,120,100,0.35)" }} />
    <div style={{ position: "absolute", left: w * 0.12, right: w * 0.12, top: w * 1.35, height: 3, borderRadius: 2, background: "rgba(150,90,70,0.35)" }} />
    <div style={{ position: "absolute", left: w * 0.16, right: w * 0.16, top: w * 1.48, height: 3, borderRadius: 2, background: "rgba(150,90,70,0.3)" }} />
  </div>
);

// Teclado en miniatura
const Keys: React.FC<{ w: number; rows?: number }> = ({ w, rows = 4 }) => {
  const kw = w / 12.6;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: kw * 0.18 }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: "flex", gap: kw * 0.18, marginLeft: r * kw * 0.3 }}>
          {Array.from({ length: 12 - (r === 3 ? 1 : 0) }).map((__, k) => (
            <div key={k} style={{ width: r === 3 && k === 4 ? kw * 3 : kw * 0.84, height: kw * 0.84, borderRadius: kw * 0.14, background: "#16181D", boxShadow: "inset 0 -2px 0 rgba(255,255,255,0.05)" }} />
          ))}
        </div>
      ))}
    </div>
  );
};

// Base del MacBook desde arriba: teclado + trackpad (children = encima del trackpad)
const Base: React.FC<{ w: number; dim?: number; tp?: React.ReactNode; glow?: string }> = ({ w, dim = 0, tp, glow }) => {
  const tw = w * 0.5;
  const th = tw * 0.62;
  return (
    <div style={{ width: w, padding: w * 0.05, borderRadius: w * 0.05, background: "linear-gradient(160deg, #8A909B, #4D525C 40%, #33373F)", boxShadow: "0 60px 140px rgba(0,0,0,0.7)", boxSizing: "border-box" }}>
      <div style={{ background: "#0B0C10", borderRadius: w * 0.02, padding: w * 0.02, display: "flex", justifyContent: "center" }}>
        <Keys w={w * 0.86} />
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: w * 0.04 }}>
        <div
          style={{
            position: "relative",
            width: tw,
            height: th,
            borderRadius: w * 0.025,
            background: `linear-gradient(160deg, #6E747F, #474B54)`,
            boxShadow: `inset 0 0 0 2px rgba(255,255,255,0.12)${glow ? `, 0 0 60px ${glow}` : ""}`,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, rgba(255,255,255,0.18), transparent 40%)" }} />
          {tp}
          <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${dim})` }} />
        </div>
      </div>
    </div>
  );
};
const TPW = (w: number) => w * 0.5;
const TPH = (w: number) => w * 0.5 * 0.62;

// Corte lateral: cristal arriba, bobinas de cobre debajo, base de aluminio
const Section: React.FC<{ w: number; shift?: number; heat?: number; field?: number; showCoil?: boolean }> = ({ w, shift = 0, heat = 0, field = 0, showCoil = true }) => (
  <div style={{ position: "relative", width: w, height: w * 0.42 }}>
    {/* base */}
    <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.28, height: w * 0.1, borderRadius: 16, background: ALU, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
    {/* bobinas */}
    {showCoil ? (
      <div style={{ position: "absolute", left: w * 0.18, right: w * 0.18, top: w * 0.17, height: w * 0.1, display: "flex", gap: w * 0.015 }}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              borderRadius: 10,
              background: `repeating-linear-gradient(90deg, ${CU} 0 5px, #B76530 5px 8px)`,
              boxShadow: `0 0 ${10 + heat * 70}px ${CU2}${heat > 0.05 ? "" : "00"}`,
              filter: `brightness(${1 + heat * 0.6})`,
            }}
          />
        ))}
      </div>
    ) : null}
    {/* campo magnético */}
    {field > 0.01
      ? [0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: w * 0.5 - w * (0.2 + i * 0.07),
              top: w * 0.22 - w * (0.06 + i * 0.03),
              width: w * (0.4 + i * 0.14),
              height: w * (0.12 + i * 0.06),
              borderRadius: "50%",
              border: `3px solid ${CU2}`,
              opacity: field * (0.8 - i * 0.22),
              boxShadow: `0 0 20px ${CU2}88`,
            }}
          />
        ))
      : null}
    {/* cristal del trackpad */}
    <div
      style={{
        position: "absolute",
        left: w * 0.08 + shift,
        right: w * 0.08 - shift,
        top: w * 0.08,
        height: w * 0.06,
        borderRadius: 12,
        background: "linear-gradient(180deg, #9AA1AC, #5A606B 50%, #3A3F48)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.3)",
      }}
    />
    {/* raíl metálico */}
    <div style={{ position: "absolute", left: w * 0.16 + shift, right: w * 0.16 - shift, top: w * 0.145, height: w * 0.018, borderRadius: 6, background: "#8E949E" }} />
  </div>
);

const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 120, color = K.text }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.03, lineHeight: 1.0, color, textShadow: color === K.text ? "0 10px 50px rgba(0,0,0,0.7)" : `0 0 50px ${color}88` }}>{children}</div>
);

const Center: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <Abs style={{ top, left: 0, right: 0, display: "flex", justifyContent: "center", textAlign: "center" }}>{children}</Abs>
);

// sello rojo que cae
const Stamp: React.FC<{ at: number; children: React.ReactNode; color?: string; rot?: number; size?: number }> = ({ at, children, color = K.red, rot = -8, size = 92 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 320, 15);
  return (
    <div style={{ transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), border: `8px solid ${color}`, borderRadius: 22, padding: "8px 34px", fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: 4, textTransform: "uppercase", boxShadow: `0 0 50px ${color}55`, background: "rgba(6,7,11,0.6)" }}>
      {children}
    </div>
  );
};

// pulsación del dedo: 0 → 1 → 0 alrededor de t0
const pressAt = (t: number, t0: number, d = 0.35) => clamp01(1 - Math.abs(t - t0) / d);

// ---------- escenas ----------

// 1. "El trackpad de tu MacBook no tiene botón."
const S1: React.FC = () => {
  const { t } = useT();
  const W = 900;
  const tB = A("boton", 0);
  const pr = pressAt(t, A("macbook") + 0.3, 0.45);
  return (
    <AbsoluteFill>
      <Center top={340}>
        <In at={A("trackpad", 0) - 0.1}>
          <Pill size={34} color={K.amber}>
            MacBook · trackpad
          </Pill>
        </In>
      </Center>
      <Abs style={{ top: 520, left: 540 - W / 2, transform: "perspective(1600px) rotateX(38deg)", transformOrigin: "50% 0%" }}>
        <Base w={W} glow={t > tB ? `${K.red}66` : undefined} />
      </Abs>
      <Finger x={560} y={1010} press={pr} />
      <Center top={1120}>
        <Stamp at={tB}>sin botón</Stamp>
      </Center>
      <Burst at={tB} x={540} y={1000} color={K.red} />
    </AbsoluteFill>
  );
};

// 2. "Ese clic que notas... es mentira."
const S2: React.FC = () => {
  const { t } = useT();
  const tC = A("clic", 0);
  const tM = A("mentira");
  const shake = t > tM && t < tM + 0.3 ? Math.sin(t * 90) * 12 * (1 - (t - tM) / 0.3) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Center top={560}>
        <In at={tC - 0.1} s0={0.5}>
          <Big size={260}>CLIC</Big>
        </In>
      </Center>
      {[0, 1, 2].map((i) => (
        <Burst key={i} at={tC + i * 0.25} x={540} y={720} color={K.amber} r={420} />
      ))}
      <Center top={920}>
        <Stamp at={tM - 0.05} size={110}>
          mentira
        </Stamp>
      </Center>
    </AbsoluteFill>
  );
};

// 3. "Haz la prueba: apaga el Mac y aprieta el trackpad."
const S3: React.FC = () => {
  const { t } = useT();
  const W = 860;
  const off = ease(t, A("apaga"), 0.5);
  const pr = pressAt(t, A("aprieta") + 0.35, 0.4);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("prueba") - 0.1}>
          <Pill size={34}>haz la prueba</Pill>
        </In>
      </Center>
      <Abs style={{ top: 460, left: 540 - 70 }}>
        <In at={A("apaga") - 0.15}>
          <svg width={140} height={140} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={46} fill={off > 0.5 ? "#1A1D24" : K.teal} opacity={0.9} />
            <path d="M50 22 V50" stroke={off > 0.5 ? K.dim : K.bg} strokeWidth={9} strokeLinecap="round" />
            <path d="M33 33 A24 24 0 1 0 67 33" fill="none" stroke={off > 0.5 ? K.dim : K.bg} strokeWidth={9} strokeLinecap="round" />
          </svg>
        </In>
      </Abs>
      <Abs style={{ top: 660, left: 540 - W / 2, transform: "perspective(1600px) rotateX(38deg)", transformOrigin: "50% 0%" }}>
        <Base w={W} dim={0.5 * off} />
      </Abs>
      <Finger x={560} y={1120} press={pr} />
    </AbsoluteFill>
  );
};

// 4. "Nada. Ni un clic. Es un cristal quieto."
const S4: React.FC = () => {
  const { t } = useT();
  const tq = A("cristal");
  const pr = pressAt(t, A("nada") + 0.2, 0.4) + pressAt(t, A("clic", 1), 0.3);
  return (
    <AbsoluteFill>
      <Center top={340}>
        <In at={A("nada") - 0.1}>
          <Big size={150} color={K.dim}>
            nada.
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 620, left: 540 - 450 }}>
        <Section w={900} showCoil={false} />
      </Abs>
      <Finger x={600} y={560} press={pr} rot={-12} w={130} />
      <Center top={1060}>
        <In at={A("clic", 1) - 0.1}>
          <Tag size={40} color={K.dim}>
            0 clics
          </Tag>
        </In>
      </Center>
      <Center top={1150}>
        <In at={tq - 0.1}>
          <Pill size={36} color={K.text}>
            un cristal quieto
          </Pill>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// Trackpad en planta con cuatro sensores en las esquinas
const SensorPad: React.FC<{ w: number; vals: number[]; on: number; press: number; fx: number; fy: number; thr?: boolean }> = ({ w, vals, on, press, fx, fy }) => {
  const h = w * 0.64;
  const pos = [
    [0.1, 0.12],
    [0.9, 0.12],
    [0.1, 0.88],
    [0.9, 0.88],
  ];
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 40, background: "linear-gradient(160deg, rgba(110,116,127,0.35), rgba(40,44,52,0.6))", border: `3px solid ${K.line}`, boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
      {/* X de soporte */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${w * 0.12} ${h * 0.15} L${w * 0.88} ${h * 0.85} M${w * 0.88} ${h * 0.15} L${w * 0.12} ${h * 0.85}`} stroke="rgba(255,255,255,0.12)" strokeWidth={26} strokeLinecap="round" />
      </svg>
      {pos.map(([px, py], i) => (
        <div key={i} style={{ position: "absolute", left: px * w - 46, top: py * h - 46, transform: `scale(${0.6 + 0.4 * on})`, opacity: on }}>
          <div style={{ width: 92, height: 92, borderRadius: 20, background: `linear-gradient(135deg, ${CU2}, ${CU})`, boxShadow: `0 0 ${20 + vals[i] * 0.8}px ${CU2}` }} />
          <div style={{ position: "absolute", top: py < 0.5 ? 104 : -66, left: -30, width: 152, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 44, color: K.text }}>{Math.round(vals[i])}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: fx * w - 90, top: fy * h - 90, width: 180, height: 180, borderRadius: 90, background: `radial-gradient(circle, ${K.amber}${press > 0.05 ? "66" : "00"}, transparent 70%)` }} />
    </div>
  );
};

// 5. "Debajo, en cada esquina, hay un sensor de fuerza. Miden lo fuerte que aprietas, todo el rato."
const S5: React.FC = () => {
  const { t } = useT();
  const W = 900;
  const on = ease(t, A("esquina") - 0.1, 0.5);
  const tM = A("miden");
  const p = clamp01((t - tM) / 1.4) * (0.75 + 0.25 * Math.sin((t - tM) * 5));
  const vals = [18, 34, 26, 55].map((v) => v * (t > tM ? p : 0));
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("sensor") - 0.1}>
          <Pill size={36} color={K.amber}>
            4 sensores de fuerza
          </Pill>
        </In>
      </Center>
      <Abs style={{ top: 560, left: 540 - W / 2 }}>
        <SensorPad w={W} vals={vals} on={on} press={p} fx={0.62} fy={0.55} />
      </Abs>
      <Finger x={640} y={900} press={p} rot={-24} w={140} />
    </AbsoluteFill>
  );
};

// 6. "Cuando pasas de cierto punto, el Mac decide: esto es un clic."
const S6: React.FC = () => {
  const { t } = useT();
  const tP = A("punto");
  const tD = A("decide");
  const tC = A("clic", 2);
  const lvl = t < tC ? 0.85 * ease(t, A("cuando"), tC - A("cuando"), Easing.inOut(Easing.quad)) : 0.85 + 0.12 * ease(t, tC, 0.2);
  const H = 640;
  const thr = 0.62;
  const crossed = lvl > thr;
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("cuando") - 0.1}>
          <Tag size={34} color={K.dim}>
            fuerza del dedo
          </Tag>
        </In>
      </Center>
      <Abs style={{ top: 430, left: 540 - 90, width: 180, height: H, borderRadius: 40, background: "rgba(255,255,255,0.06)", border: `3px solid ${K.line}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: H * lvl, background: crossed ? `linear-gradient(0deg, ${K.amber}, ${K.green})` : `linear-gradient(0deg, ${CU}, ${K.amber})`, boxShadow: `0 0 60px ${K.amber}` }} />
      </Abs>
      <Abs style={{ top: 430 + H * (1 - thr) - 3, left: 540 - 220, width: 440, height: 6, background: K.text, opacity: ease(t, tP - 0.1, 0.3), borderRadius: 3 }} />
      <Abs style={{ top: 430 + H * (1 - thr) - 26, left: 540 + 240, opacity: ease(t, tP - 0.1, 0.3) }}>
        <Tag size={34}>umbral</Tag>
      </Abs>
      <Center top={1150}>
        <In at={tD - 0.05}>
          <Pill size={46} color={K.green} solid={t > tC}>
            {t > tC ? "✓ clic" : "el mac decide…"}
          </Pill>
        </In>
      </Center>
      <Burst at={tC} x={540} y={1190} color={K.green} />
    </AbsoluteFill>
  );
};

// 7. "Y entonces manda un pulso de corriente a una bobina."
const S7: React.FC = () => {
  const { t } = useT();
  const tPu = A("pulso");
  const tB = A("bobina", 0);
  const W = 940;
  const q = ease(t, tPu, tB - tPu + 0.2, Easing.inOut(Easing.cubic));
  const heat = ease(t, tB, 0.3) * (0.7 + 0.3 * Math.sin(t * 20));
  return (
    <AbsoluteFill>
      <Center top={340}>
        <In at={tPu - 0.1}>
          <Pill size={36} color={K.amber}>
            ⚡ pulso de corriente
          </Pill>
        </In>
      </Center>
      <Abs style={{ top: 620, left: 540 - W / 2 }}>
        <Section w={W} heat={heat} />
      </Abs>
      {/* cable con la corriente */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path id="wire" d="M60 1180 C 250 1180, 300 1000, 420 860" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={10} strokeLinecap="round" />
        <path d="M60 1180 C 250 1180, 300 1000, 420 860" fill="none" stroke={K.amber} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${q} 1`} style={{ filter: `drop-shadow(0 0 14px ${K.amber})` }} />
      </svg>
      <Center top={1090}>
        <In at={tB - 0.05}>
          <Tag size={36} color={CU2}>
            bobina
          </Tag>
        </In>
      </Center>
      <Sparks at={tB} x={540} y={760} color={CU2} n={12} dist={300} />
    </AbsoluteFill>
  );
};

// 8. "La bobina se convierte en un imán durante una fracción de segundo y empuja todo el trackpad hacia un lado... y vuelve."
const S8: React.FC = () => {
  const { t } = useT();
  const W = 940;
  const tI = A("iman");
  const tE = A("empuja");
  const tV = A("vuelve");
  const field = ease(t, tI - 0.1, 0.3) * (1 - ease(t, tV + 0.3, 0.4));
  const out = ease(t, tE, 0.25, Easing.out(Easing.back(2)));
  const back = ease(t, tV - 0.1, 0.25, Easing.out(Easing.back(2)));
  const shift = 70 * (out - back);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={tI - 0.1}>
          <Big size={130} color={CU2}>
            ¡IMÁN!
          </Big>
        </In>
      </Center>
      <Center top={490}>
        <In at={A("fraccion") - 0.1}>
          <Tag size={34} color={K.dim}>
            durante milisegundos
          </Tag>
        </In>
      </Center>
      <Abs style={{ top: 720, left: 540 - W / 2 }}>
        <Section w={W} heat={field} field={field} shift={shift} />
      </Abs>
      <Center top={1140}>
        <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
          <In at={tE - 0.05}>
            <Big size={110} color={t > tV - 0.1 ? K.dim : K.amber}>
              →
            </Big>
          </In>
          <In at={tV - 0.1}>
            <Big size={110} color={K.amber}>
              ←
            </Big>
          </In>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// 9. "Tu dedo nota ese golpe seco justo a tiempo, y tu cerebro lo interpreta como un botón que baja."
const S9: React.FC = () => {
  const { t } = useT();
  const tG = A("golpe");
  const tC = A("cerebro");
  const tB = A("boton", 1);
  const jolt = t > tG && t < tG + 0.25 ? Math.sin((t - tG) * 80) * 18 * (1 - (t - tG) / 0.25) : 0;
  const down = ease(t, tB, 0.3);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 360, left: 540 - 360, width: 720, height: 420, borderRadius: 40, overflow: "hidden", transform: `translateX(${jolt}px)`, background: "linear-gradient(160deg, #6E747F, #3A3F48)", boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 360 - 60 - i * 50, top: 210 - 60 - i * 50, width: 120 + i * 100, height: 120 + i * 100, borderRadius: "50%", border: `3px solid ${K.amber}`, opacity: t > tG ? 0.6 * (1 - clamp01((t - tG - i * 0.08) / 0.8)) : 0 }} />
        ))}
      </Abs>
      <Finger x={560} y={560} press={pressAt(t, tG, 0.3)} rot={-20} w={150} />
      <Center top={880}>
        <In at={tG - 0.1}>
          <Pill size={36} color={K.amber}>
            golpe seco
          </Pill>
        </In>
      </Center>
      <Abs style={{ top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 50 }}>
        <In at={tC - 0.1}>
          <div style={{ textAlign: "center" }}>
            <Big size={90} color={K.dim}>
              ↔
            </Big>
            <Tag size={26} color={K.dim}>
              lo que pasa
            </Tag>
          </div>
        </In>
        <In at={tC + 0.2}>
          <Big size={80} color={K.text}>
            =
          </Big>
        </In>
        <In at={tB - 0.1}>
          <div style={{ textAlign: "center" }}>
            <div style={{ transform: `translateY(${down * 24}px)` }}>
              <Big size={90} color={K.teal}>
                ↓
              </Big>
            </div>
            <Tag size={26} color={K.teal}>
              lo que sientes
            </Tag>
          </div>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 10. "Apple lo llama Taptic Engine."
const S10: React.FC = () => {
  const { t } = useT();
  const tT = A("taptic");
  const rot = -18 + 8 * ease(t, A("apple") - 0.2, 2);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 480, left: 540 - 380, transform: `perspective(1400px) rotateX(55deg) rotateZ(${rot}deg)` }}>
        <In at={A("apple") - 0.2} s0={0.6}>
          <div style={{ width: 760, height: 300, borderRadius: 30, background: ALU, padding: 40, boxSizing: "border-box", display: "flex", gap: 24, boxShadow: `0 60px 140px rgba(0,0,0,0.7), 0 0 ${t > tT ? 100 : 0}px ${CU2}66` }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ flex: 1, borderRadius: 26, border: `14px solid ${CU}`, background: `repeating-linear-gradient(90deg, ${CU2} 0 6px, ${CU} 6px 10px)` }} />
            ))}
          </div>
        </In>
      </Abs>
      <Center top={900}>
        <In at={tT - 0.1}>
          <div style={{ textAlign: "center" }}>
            <Big size={150} color={CU2}>
              Taptic
            </Big>
            <Big size={150}>Engine</Big>
          </div>
        </In>
      </Center>
      <Sparks at={tT} x={540} y={640} color={CU2} />
    </AbsoluteFill>
  );
};

// 11. "Por eso puedes hacer clic en cualquier parte, hasta arriba del todo."
const TAPS: [number, number][] = [
  [0.3, 0.6],
  [0.75, 0.35],
  [0.5, 0.8],
  [0.15, 0.25],
  [0.85, 0.75],
  [0.5, 0.1],
];
const S11: React.FC = () => {
  const { t } = useT();
  const W = 860;
  const tw = TPW(W);
  const th = TPH(W);
  const t0 = A("cualquier") - 0.2;
  const tA = A("arriba", 0);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={t0}>
          <Pill size={36}>clic en cualquier parte</Pill>
        </In>
      </Center>
      <Abs style={{ top: 470, left: 540 - W / 2, transform: "scale(1.0)" }}>
        <Base
          w={W}
          tp={TAPS.map(([x, y], i) => {
            const at = i === TAPS.length - 1 ? tA : t0 + i * 0.22;
            const p = ease(t, at, 0.5);
            if (t < at) return null;
            return (
              <div key={i} style={{ position: "absolute", left: x * tw - 30, top: y * th - 30, width: 60, height: 60, borderRadius: 30, background: i === TAPS.length - 1 ? K.green : K.amber, opacity: 1 - 0.5 * p, boxShadow: `0 0 ${30 + 40 * p}px ${i === TAPS.length - 1 ? K.green : K.amber}`, transform: `scale(${0.6 + 0.6 * p})` }} />
            );
          })}
        />
      </Abs>
      <Center top={1150}>
        <In at={tA - 0.1}>
          <Pill size={40} color={K.green} solid>
            ✓ hasta arriba
          </Pill>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 12. "Los trackpads antiguos eran un botón gigante con bisagra: arriba casi no se podía apretar."
const S12: React.FC = () => {
  const { t } = useT();
  const tBi = A("bisagra");
  const tAr = A("arriba", 1);
  // pulsa abajo (gira bien), luego arriba (casi no gira)
  const a1 = pressAt(t, tBi + 0.15, 0.35) * 7;
  const a2 = t > tAr ? pressAt(t, tAr + 0.35, 0.35) * 1 : 0;
  const ang = a1 + a2;
  const W = 820;
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("antiguos") - 0.1}>
          <Pill size={36} color={K.dim}>
            trackpads antiguos
          </Pill>
        </In>
      </Center>
      <Abs style={{ top: 760, left: 540 - W / 2, width: W, height: 300 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, height: 70, borderRadius: 16, background: ALU }} />
        {/* interruptor */}
        <div style={{ position: "absolute", left: W * 0.85 - 30, top: 108, width: 60, height: 42, borderRadius: 8, background: t > tBi + 0.05 && t < tBi + 0.4 ? K.amber : "#9097A2" }} />
        {/* tapa con bisagra a la izquierda (arriba del trackpad) */}
        <div style={{ position: "absolute", left: 20, top: 60, width: W - 40, height: 44, borderRadius: 12, background: "linear-gradient(180deg, #9AA1AC, #4A505A)", transform: `rotate(${ang}deg)`, transformOrigin: "0% 50%" }} />
        <div style={{ position: "absolute", left: 6, top: 64, width: 36, height: 36, borderRadius: 18, background: K.text, boxShadow: `0 0 20px ${K.text}` }} />
      </Abs>
      <Abs style={{ top: 600, left: 540 - W / 2 + 10 }}>
        <In at={tBi - 0.1}>
          <Tag size={30}>bisagra</Tag>
        </In>
      </Abs>
      <Abs style={{ top: 600, left: 540 + W / 2 - 190 }}>
        <In at={tBi}>
          <Tag size={30} color={K.amber}>
            interruptor
          </Tag>
        </In>
      </Abs>
      <Finger x={t > tAr ? 230 : 860} y={720 + (t > tAr ? a2 * 8 : a1 * 10)} press={0} rot={-10} w={110} />
      <Center top={1130}>
        <Stamp at={tAr + 0.4} rot={-5} size={64}>
          arriba no
        </Stamp>
      </Center>
    </AbsoluteFill>
  );
};

// Ajustes del Sistema > Trackpad con el deslizador de Clic
const LEVELS = ["Ligero", "Medio", "Firme"];
const S13: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tS = A("software");
  const marks = [A("suave"), A("medio"), A("firme")];
  const lvl = t < marks[1] ? 0 : t < marks[2] ? 1 : 2;
  const knob = sp(marks[lvl] - 0.05, 220, 16);
  const prev = lvl === 0 ? 0 : lvl - 1;
  const pos = lvl === 0 ? 0 : prev + (lvl - prev) * knob;
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={tS - 0.1}>
          <Big size={92}>
            el clic es <span style={{ color: K.teal }}>software</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 560, left: 60 }}>
        <In at={A("eliges") - 0.1}>
          <Window w={960} title="Ajustes › Trackpad" accent={K.teal}>
            <div style={{ fontFamily: SANS, color: K.text }}>
              <div style={{ display: "flex", gap: 14, marginBottom: 40 }}>
                {["Señalar y hacer clic", "Desplazar", "Más gestos"].map((s, i) => (
                  <div key={s} style={{ padding: "10px 22px", borderRadius: 12, fontSize: 26, fontWeight: 700, background: i === 0 ? `${K.blue}` : "rgba(255,255,255,0.06)" }}>{s}</div>
                ))}
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, marginBottom: 30 }}>Clic</div>
              <div style={{ position: "relative", height: 60, margin: "0 40px" }}>
                <div style={{ position: "absolute", top: 26, left: 0, right: 0, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.15)" }} />
                <div style={{ position: "absolute", top: 26, left: 0, width: `${pos * 50}%`, height: 8, borderRadius: 4, background: K.blue }} />
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ position: "absolute", top: 18, left: `calc(${i * 50}% - 4px)`, width: 8, height: 24, borderRadius: 4, background: "rgba(255,255,255,0.3)" }} />
                ))}
                <div style={{ position: "absolute", top: 0, left: `calc(${pos * 50}% - 30px)`, width: 60, height: 60, borderRadius: 30, background: K.text, boxShadow: "0 6px 20px rgba(0,0,0,0.5)" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, fontSize: 32, fontWeight: 700 }}>
                {LEVELS.map((l, i) => (
                  <div key={l} style={{ color: i === lvl && t > marks[0] - 0.1 ? K.teal : K.dim, transform: `scale(${i === lvl && t > marks[0] - 0.1 ? 1.15 : 1})` }}>{l}</div>
                ))}
              </div>
            </div>
          </Window>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 14. "Y si aprietas más fuerte, tienes un segundo clic que te abre la definición de una palabra."
const S14: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tF = A("fuerte", 1);
  const tSeg = A("segundo", 1);
  const tDef = A("definicion");
  const hl = ease(t, tSeg, 0.2);
  const pop = sp(tDef - 0.1, 200, 15);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={tF - 0.1}>
          <Pill size={36} color={K.amber}>
            clic fuerte
          </Pill>
        </In>
      </Center>
      <Abs style={{ top: 480, left: 80 }}>
        <Window w={920} title="Notas">
          <div style={{ fontFamily: SANS, fontSize: 40, lineHeight: 1.5, color: K.text, fontWeight: 500 }}>
            Hoy toca limpiar el{" "}
            <span style={{ background: `rgba(255,214,10,${0.9 * hl})`, color: hl > 0.5 ? K.bg : K.text, borderRadius: 8, padding: "0 6px" }}>trackpad</span> y la pantalla del
            portátil.
          </div>
        </Window>
      </Abs>
      {t > tDef - 0.1 ? (
        <Abs style={{ top: 760, left: 200, transform: `scale(${pop})`, transformOrigin: "30% 0%" }}>
          <div style={{ width: 700, borderRadius: 26, background: "rgba(30,34,44,0.97)", border: `1.5px solid ${K.line}`, padding: "30px 36px", boxShadow: "0 40px 120px rgba(0,0,0,0.7)", fontFamily: SANS, color: K.text }}>
            <div style={{ fontSize: 26, color: K.dim, fontWeight: 700 }}>Diccionario</div>
            <div style={{ fontSize: 44, fontWeight: 900, marginTop: 10 }}>
              trackpad <span style={{ fontSize: 28, color: K.dim, fontWeight: 500 }}>| ˈtrakpad |</span>
            </div>
            <div style={{ fontSize: 30, marginTop: 12, lineHeight: 1.4, color: "rgba(244,246,250,0.85)" }}>Superficie táctil que sustituye al ratón en un portátil.</div>
          </div>
        </Abs>
      ) : null}
      <div style={{ opacity: 1 - ease(t, tDef - 0.3, 0.3) }}>
        <Finger x={690} y={700} press={pressAt(t, tSeg, 0.35)} rot={-30} w={120} />
      </div>
    </AbsoluteFill>
  );
};

// 15. "¿Y tú sabías esto? Es el mismo botón que tiene el iPhone 7 y el iPhone 8."
const S15: React.FC = () => {
  const { t } = useT();
  const tS = A("sabias");
  const tB = A("mismo");
  const t7 = A("7|siete");
  const t8 = A("8|ocho");
  const pr = Math.max(pressAt(t, t7 + 0.1, 0.3), pressAt(t, t8 + 0.1, 0.3));
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={tS - 0.15}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Avatar size={74} mascot />
            <Pill size={36} color={K.amber}>
              ¿lo sabías?
            </Pill>
          </div>
        </In>
      </Center>
      <Abs style={{ top: 470, left: 540 - 200 }}>
        <In at={tB - 0.2} s0={0.7}>
          <div style={{ width: 400, height: 820, borderRadius: 70, background: "linear-gradient(135deg, #E9EBEF, #B9BEC7 40%, #8E949E)", padding: "110px 26px 150px", boxSizing: "border-box", position: "relative", boxShadow: "0 60px 140px rgba(0,0,0,0.7)" }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 10, background: "radial-gradient(circle at 30% 20%, #3A5BD9, #172A7A 50%, #0B1030)" }} />
            <div
              style={{
                position: "absolute",
                left: 200 - 55,
                bottom: 22,
                width: 110,
                height: 110,
                borderRadius: 55,
                background: "#1A1D23",
                border: `6px solid ${t > tB ? CU2 : "#7C828C"}`,
                boxShadow: t > tB ? `0 0 ${40 + 60 * pr}px ${CU2}` : "none",
                transform: `scale(${1 - 0.04 * pr})`,
              }}
            />
          </div>
        </In>
      </Abs>
      <Burst at={t7 + 0.1} x={540} y={1180} color={CU2} r={220} />
      <Burst at={t8 + 0.1} x={540} y={1180} color={CU2} r={220} />
      <Abs style={{ top: 600, left: 40 }}>
        <In at={t7 - 0.1} x={-60} y={0}>
          <Pill size={40} color={K.text}>
            iPhone 7
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 760, right: 40 }}>
        <In at={t8 - 0.1} x={60} y={0}>
          <Pill size={40} color={K.text}>
            iPhone 8
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 1000, left: 40 }}>
        <In at={tB}>
          <Tag size={28} color={CU2}>
            botón sin botón
          </Tag>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 16. "Y sígueme en noticiasde.ia."
const S16: React.FC = () => {
  const tS = A("sigueme");
  return (
    <AbsoluteFill>
      <Abs style={{ top: 310, left: 0, right: 0, textAlign: "center" }}>
        <In at={tS - 0.1}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: K.text, letterSpacing: -2, lineHeight: 1.05 }}>
            Sígueme en
            <br />
            <span style={{ color: K.teal, textShadow: `0 0 40px ${K.teal}88` }}>noticiasde.ia</span>
          </div>
        </In>
      </Abs>
      <FollowPhone tIn={tS - 0.25} tTap={A("noticiasde.ia") + 0.05} />
    </AbsoluteFill>
  );
};

// ---------- montaje ----------
export const SCENES: Scene[] = [
  { C: S1, from: 0 },
  { C: S2, from: A("ese") - 0.15 },
  { C: S3, from: A("haz") - 0.2 },
  { C: S4, from: A("nada") - 0.2 },
  { C: S5, from: A("debajo") - 0.2 },
  { C: S6, from: A("cuando") - 0.2 },
  { C: S7, from: A("entonces") - 0.3 },
  { C: S8, from: A("bobina", 1) - 0.3 },
  { C: S9, from: A("dedo") - 0.3 },
  { C: S10, from: A("apple") - 0.2 },
  { C: S11, from: A("por") - 0.2 },
  { C: S12, from: A("antiguos") - 0.4 },
  { C: S13, from: A("como", 1) - 0.3 },
  { C: S14, from: A("si") - 0.3 },
  { C: S15, from: A("sabias") - 0.45 },
  { C: S16, from: A("sigueme") - 0.25, caps: false },
];

export const MacReel: React.FC = () => <MotionReel scenes={SCENES} timing={timing} tint={K.amber} audio={<Audio src={staticFile("mix/mac.wav")} />} />;

// Miniatura 1080x1920: titular grande en el centro, libres ~250 px arriba y ~400 px abajo
export const MacThumb: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${K.amber}33, transparent 55%)` }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.035) 1.5px, transparent 1.5px)", backgroundSize: "54px 54px" }} />
    <Abs style={{ top: 300, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
        <Avatar size={74} mascot />
        <Pill size={40} color={K.amber}>
          lo que no sabías
        </Pill>
      </div>
    </Abs>
    <Abs style={{ top: 480, left: 540 - 430, transform: "perspective(1600px) rotateX(38deg)", transformOrigin: "50% 0%" }}>
      <Base w={860} glow={`${K.red}77`} />
    </Abs>
    <Finger x={560} y={930} press={0.5} />
    <Abs style={{ top: 1110, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: 0.95, letterSpacing: -6, color: K.text, textShadow: "0 10px 50px rgba(0,0,0,0.9)" }}>
        NO TIENE
        <br />
        <span style={{ color: K.red, fontSize: 210, textShadow: `0 0 60px ${K.red}AA` }}>BOTÓN</span>
      </div>
    </Abs>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))" }} />
  </AbsoluteFill>
);
