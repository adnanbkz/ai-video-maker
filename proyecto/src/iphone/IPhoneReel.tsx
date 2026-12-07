// "Tu iPhone apagado sigue hablando" (2026-10-26): recreación en Estilo 2 de un reel de referencia de Adnan.
// Despiece del iPhone, radio Bluetooth, códigos que rotan, red de Buscar, reserva de batería.
// Cada animación se ancla a la palabra con A("palabra", n) (n = n-ésima vez que se dice).
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import timingJson from "../iphone.timing.json";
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
  TitleWords,
  typed,
  useSp,
  useT,
  Waves,
  Window,
} from "../kit/motion";

const timing = timingJson as Timing;
export const DURATION = timing.duration;
const A = makeA(timing.words);

// ---------- piezas propias ----------
const HEX = "0123456789abcdef";
const hexCode = (seed: number, groups = 4) =>
  Array.from({ length: groups })
    .map((_, g) => HEX[(seed * 7 + g * 13) % 16] + HEX[(seed * 11 + g * 5 + 3) % 16])
    .join(" ");

// iPhone dibujado: marco, isla dinámica y pantalla (children)
const Phone: React.FC<{ w: number; children?: React.ReactNode; frame?: string; screen?: string; style?: React.CSSProperties; glow?: string }> = ({
  w,
  children,
  frame = "#3A4150",
  screen = "#0A0C12",
  style,
  glow,
}) => {
  const h = w * 2.06;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: w * 0.17,
        background: `linear-gradient(135deg, #6B7385, ${frame} 30%, #1C2029 70%, #4A5160)`,
        padding: w * 0.035,
        boxSizing: "border-box",
        boxShadow: `0 50px 140px rgba(0,0,0,0.7)${glow ? `, 0 0 120px ${glow}` : ""}`,
        ...style,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: w * 0.14, background: screen, overflow: "hidden", position: "relative" }}>
        {children}
        <div style={{ position: "absolute", top: w * 0.04, left: "50%", width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: w, background: "#000" }} />
      </div>
    </div>
  );
};

// Fondo de pantalla de bloqueo (degradado azul)
const Wallpaper: React.FC<{ time?: string; clock?: boolean }> = ({ time = "23:47", clock = true }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 20%, #3A5BD9, #172A7A 45%, #0B1030 85%)" }}>
    {clock ? (
      <div style={{ position: "absolute", top: "14%", width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 700, color: "rgba(255,255,255,0.92)" }}>
        <div style={{ fontSize: "0.1em", opacity: 0.8, whiteSpace: "nowrap" }}>domingo, 26 de octubre</div>
        <div style={{ fontSize: "0.5em", letterSpacing: "-0.03em", lineHeight: 1 }}>{time}</div>
      </div>
    ) : null}
  </AbsoluteFill>
);

// Deslizador "apagar" que se mueve en p (0..1)
const PowerSlider: React.FC<{ p: number; w: number }> = ({ p, w }) => {
  const kn = w * 0.2;
  return (
    <div style={{ width: w, height: kn + 16, borderRadius: kn, background: "rgba(255,255,255,0.16)", position: "relative", backdropFilter: "blur(6px)" }}>
      <div
        style={{
          position: "absolute",
          left: kn + 30,
          right: 20,
          top: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: w * 0.075,
          color: "rgba(255,255,255,0.85)",
          opacity: 1 - p * 1.5,
        }}
      >
        deslizar para apagar
      </div>
      <div
        style={{
          position: "absolute",
          left: 8 + p * (w - kn - 16),
          top: 8,
          width: kn,
          height: kn,
          borderRadius: kn / 2,
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
        }}
      >
        <svg viewBox="0 0 100 100" style={{ width: kn * 0.55, height: kn * 0.55 }}>
          <path d="M32 30 A28 28 0 1 0 68 30" fill="none" stroke="#E5383B" strokeWidth={9} strokeLinecap="round" />
          <path d="M50 14 V50" stroke="#E5383B" strokeWidth={9} strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

// Mapa visto desde arriba: calles en rejilla girada
const MapBg: React.FC<{ dark?: boolean; rot?: number }> = ({ dark = true, rot = -18 }) => (
  <div
    style={{
      position: "absolute",
      inset: -400,
      transform: `rotate(${rot}deg)`,
      background: dark ? "#141824" : "#E9E6DC",
      backgroundImage: dark
        ? "linear-gradient(#262C3D 26px, transparent 26px), linear-gradient(90deg, #262C3D 26px, transparent 26px)"
        : "linear-gradient(#FFFFFF 26px, transparent 26px), linear-gradient(90deg, #FFFFFF 26px, transparent 26px)",
      backgroundSize: "230px 180px",
    }}
  />
);

const Pin: React.FC<{ size?: number; color?: string }> = ({ size = 90, color = K.red }) => (
  <svg viewBox="0 0 100 120" style={{ width: size, height: size * 1.2, filter: `drop-shadow(0 10px 20px rgba(0,0,0,0.5)) drop-shadow(0 0 20px ${color}88)` }}>
    <path d="M50 116 C50 116 10 70 10 44 A40 40 0 0 1 90 44 C90 70 50 116 50 116 Z" fill={color} />
    <circle cx="50" cy="44" r="16" fill="#fff" />
  </svg>
);

const Lock: React.FC<{ size?: number; color?: string; open?: number }> = ({ size = 120, color = K.gold, open = 0 }) => (
  <svg viewBox="0 0 100 110" style={{ width: size, height: size * 1.1, filter: `drop-shadow(0 0 24px ${color}88)` }}>
    <path d={`M28 50 V32 A22 22 0 0 1 72 32 V${50 - open * 22}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" style={{ transform: `translateY(${-open * 14}px)` }} />
    <rect x="14" y="48" width="72" height="56" rx="12" fill={color} />
    <circle cx="50" cy="72" r="8" fill={K.bg} />
    <rect x="46" y="74" width="8" height="16" rx="3" fill={K.bg} />
  </svg>
);

// Icono genérico (SVG propio, sin emojis)
const Ico: React.FC<{ k: "gps" | "wifi" | "q" | "cloud" | "laptop" | "airpods" | "send" | "bt"; size?: number; color?: string }> = ({ k, size = 110, color = K.text }) => {
  const s = { width: size, height: size };
  const st = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (k) {
    case "gps":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <circle cx="50" cy="50" r="26" {...st} />
          <circle cx="50" cy="50" r="8" fill={color} />
          <path d="M50 8 V22 M50 78 V92 M8 50 H22 M78 50 H92" {...st} />
        </svg>
      );
    case "wifi":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M12 40 C34 18 66 18 88 40 M24 54 C40 38 60 38 76 54 M36 68 C44 60 56 60 64 68" {...st} />
          <circle cx="50" cy="80" r="6" fill={color} />
        </svg>
      );
    case "q":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M34 36 C34 22 66 20 66 38 C66 50 50 50 50 64" {...st} strokeWidth={9} />
          <circle cx="50" cy="82" r="6" fill={color} />
        </svg>
      );
    case "cloud":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M28 76 H74 A18 18 0 0 0 72 40 A24 24 0 0 0 26 46 A15 15 0 0 0 28 76 Z" {...st} />
        </svg>
      );
    case "laptop":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="18" y="22" width="64" height="44" rx="6" {...st} />
          <path d="M8 78 H92" {...st} />
        </svg>
      );
    case "airpods":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="18" y="30" width="64" height="56" rx="22" fill={color} />
          <path d="M18 50 H82" stroke={K.bg} strokeWidth={3} opacity={0.35} />
          <circle cx="50" cy="56" r="4" fill={K.bg} opacity={0.4} />
          <path d="M34 30 C34 14 46 12 46 22 V30 M66 30 C66 14 54 12 54 22 V30" fill={color} stroke={color} strokeWidth={4} />
        </svg>
      );
    case "send":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M10 48 L90 14 L62 90 L48 56 Z" fill={color} />
        </svg>
      );
    case "bt":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M30 32 L68 66 L50 84 V16 L68 34 L30 68" {...st} />
        </svg>
      );
  }
};

// Chip de la placa
const Chip: React.FC<{ w: number; h: number; label?: string; sub?: string; on?: number; color?: string }> = ({ w, h, label, sub, on = 0, color = K.teal }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 10,
      background: on > 0 ? `linear-gradient(135deg, ${color}${Math.round(40 + on * 60).toString(16)}, #10141C)` : "linear-gradient(135deg, #2A2F3A, #15181F)",
      border: `2px solid ${on > 0 ? color : "#3A404D"}`,
      boxShadow: on > 0 ? `0 0 ${60 * on}px ${color}, inset 0 0 30px ${color}55` : "inset 0 0 20px rgba(0,0,0,0.6)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: MONO,
      color: on > 0 ? K.text : "rgba(255,255,255,0.35)",
    }}
  >
    {label ? <div style={{ fontWeight: 800, fontSize: Math.min(26, w / 9), letterSpacing: 1 }}>{label}</div> : null}
    {sub ? <div style={{ fontSize: 18, opacity: 0.7 }}>{sub}</div> : null}
  </div>
);

// Placa base con pistas doradas; `dim` apaga todo menos la radio
const Board: React.FC<{ w: number; h: number; radioOn: number; dim: number; cpuOn?: number }> = ({ w, h, radioOn, dim, cpuOn = 0 }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 36,
      position: "relative",
      background: "#0E1512",
      backgroundImage:
        "repeating-linear-gradient(90deg, rgba(232,180,74,0.10) 0 3px, transparent 3px 46px), repeating-linear-gradient(0deg, rgba(232,180,74,0.08) 0 3px, transparent 3px 58px), radial-gradient(rgba(232,180,74,0.25) 2px, transparent 2px)",
      backgroundSize: "auto, auto, 22px 22px",
      border: "3px solid #2B3A33",
      boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
      overflow: "hidden",
    }}
  >
    <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.6 * dim})` }} />
    <Abs style={{ left: w * 0.08, top: h * 0.08, opacity: 1 - 0.65 * dim }}>
      <Chip w={w * 0.42} h={w * 0.42} label="PROCESADOR" sub="A-series" on={cpuOn} color={K.violet} />
    </Abs>
    <Abs style={{ left: w * 0.58, top: h * 0.08, opacity: 1 - 0.65 * dim }}>
      <Chip w={w * 0.32} h={w * 0.2} label="MEMORIA" />
    </Abs>
    <Abs style={{ left: w * 0.58, top: h * 0.08 + w * 0.25, opacity: 1 - 0.65 * dim }}>
      <Chip w={w * 0.32} h={w * 0.17} label="MÓDEM" />
    </Abs>
    <Abs style={{ left: w * 0.08, top: h * 0.62 }}>
      <Chip w={w * 0.36} h={w * 0.22} label="RADIO BT" sub="Bluetooth" on={radioOn} />
    </Abs>
    <Abs style={{ left: w * 0.52, top: h * 0.6, opacity: 1 - 0.65 * dim }}>
      <Chip w={w * 0.38} h={w * 0.26} label="ENERGÍA" />
    </Abs>
  </div>
);

// ---------- escenas ----------

// 1. "Un ladrón puede apagarte el iPhone…"
const S1: React.FC = () => {
  const { t } = useT();
  const tOff = A("apagarte");
  const pSlide = ease(t, tOff, 0.6, Easing.inOut(Easing.cubic));
  const black = ease(t, tOff + 0.55, 0.35);
  const tilt = 6 - 4 * ease(t, 0, 3);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("ladron") - 0.1}>
          <Pill size={34} color={K.red}>
            ladrón a la vista
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 450, left: 540 - 230, transform: `rotate(${tilt}deg)` }}>
        <Phone w={460}>
          <div style={{ fontSize: 240, position: "absolute", inset: 0 }}>
            <Wallpaper clock={false} />
          </div>
          <AbsoluteFill style={{ background: `rgba(0,0,0,${0.35 + 0.1 * pSlide})` }} />
          <Abs style={{ top: 120, left: 26 }}>
            <PowerSlider p={pSlide} w={355} />
          </Abs>
          <AbsoluteFill style={{ background: `rgba(0,0,0,${black})` }} />
        </Phone>
      </Abs>
      {black > 0.9 ? (
        <Abs style={{ top: 1130, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <In at={tOff + 0.9}>
            <Tag color={K.dim} size={30}>
              apagado
            </Tag>
          </In>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 2. "…y aun así lo vas a poder encontrar. Hasta 24 horas después."
const S2: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tE = A("encontrar");
  const t24 = A("veinticuatro|24");
  const pPin = sp(tE - 0.1, 220, 12);
  const pc = ease(t, t24 - 0.1, 1.1, Easing.out(Easing.quad));
  const hours = Math.round(pc * 24);
  const R = 300;
  const C = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 70, width: 940, height: 940, borderRadius: 60, overflow: "hidden", border: `2px solid ${K.line}`, boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
        <MapBg />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 30%, rgba(6,7,11,0.85) 75%)" }} />
        <Waves x={470} y={470} from={tE} r={330} color={K.teal} />
        <svg width={940} height={940} style={{ position: "absolute", inset: 0 }}>
          <circle cx={470} cy={470} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={14} />
          <circle
            cx={470}
            cy={470}
            r={R}
            fill="none"
            stroke={K.amber}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={`${C * pc} ${C}`}
            transform="rotate(-90 470 470)"
            style={{ filter: `drop-shadow(0 0 14px ${K.amber})` }}
          />
        </svg>
        <Abs style={{ left: 470 - 45, top: 470 - 108, transform: `scale(${pPin})`, transformOrigin: "50% 100%" }}>
          <Pin size={90} color={K.teal} />
        </Abs>
      </Abs>
      <Abs style={{ top: 1060, left: 0, right: 0, textAlign: "center", opacity: clamp01((t - t24 + 0.15) * 6) }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, color: K.text, letterSpacing: -8, textShadow: `0 0 60px ${K.amber}66` }}>
          {hours}
          <span style={{ fontSize: 90, color: K.amber, letterSpacing: 0 }}> HORAS</span>
        </span>
      </Abs>
      <Sparks at={t24 + 1.1} x={540} y={800} color={K.amber} />
    </AbsoluteFill>
  );
};

// 3. "¿Qué pasa dentro de un móvil apagado? Spoiler: no está apagado del todo."
const LAYERS: { label: string; bg: string; deco?: "board" | "battery" | "cam" | "glass" }[] = [
  { label: "pantalla", bg: "linear-gradient(135deg, #1B2233, #07090E)", deco: "glass" },
  { label: "placa base", bg: "#0E1512", deco: "board" },
  { label: "batería", bg: "linear-gradient(135deg, #C9CDD6, #8A909C)", deco: "battery" },
  { label: "carcasa", bg: "linear-gradient(135deg, #2A3350, #141A2C)", deco: "cam" },
];
const S3: React.FC = () => {
  const { t } = useT();
  const tD = A("dentro");
  const tS = A("spoiler");
  const tNo = A("no", 0);
  const spread = ease(t, tD - 0.1, 0.9, Easing.inOut(Easing.cubic));
  const glow = ease(t, tNo, 0.4);
  return (
    <AbsoluteFill>
      {LAYERS.map((L, i) => {
        const y = 760 + (i - 1.5) * (40 + 190 * spread);
        const isBoard = L.deco === "board";
        return (
          <React.Fragment key={i}>
            <Abs style={{ left: 540 - 190, top: y - 200, width: 380, height: 400, transform: "rotateX(58deg) rotateZ(-38deg)", zIndex: 10 - i }}>
              <div
                style={{
                  width: 380,
                  height: 400,
                  borderRadius: 60,
                  background: L.bg,
                  border: `3px solid ${isBoard && glow > 0 ? K.teal : "rgba(255,255,255,0.18)"}`,
                  boxShadow: isBoard && glow > 0 ? `0 0 ${80 * glow}px ${K.teal}` : "0 30px 60px rgba(0,0,0,0.6)",
                  position: "relative",
                  overflow: "hidden",
                  backgroundImage: isBoard ? "radial-gradient(rgba(232,180,74,0.35) 2px, transparent 2px)" : undefined,
                  backgroundSize: isBoard ? "20px 20px" : undefined,
                }}
              >
                {L.deco === "glass" ? <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, transparent 40%, rgba(255,255,255,0.12) 50%, transparent 60%)" }} /> : null}
                {isBoard ? (
                  <>
                    <Abs style={{ left: 60, top: 60, width: 130, height: 130, borderRadius: 12, background: "#22272F", border: "2px solid #3A404D" }} />
                    <Abs style={{ left: 220, top: 70, width: 100, height: 70, borderRadius: 10, background: "#22272F" }} />
                    <Abs
                      style={{
                        left: 70,
                        top: 250,
                        width: 120,
                        height: 80,
                        borderRadius: 10,
                        background: glow > 0 ? K.teal : "#22272F",
                        boxShadow: glow > 0 ? `0 0 ${50 * glow}px ${K.teal}` : undefined,
                      }}
                    />
                  </>
                ) : null}
                {L.deco === "battery" ? <Abs style={{ left: 60, top: 60, right: 60, bottom: 60, borderRadius: 30, border: "3px solid rgba(0,0,0,0.15)" }} /> : null}
                {L.deco === "cam" ? (
                  <Abs style={{ left: 30, top: 30, width: 150, height: 150, borderRadius: 40, background: "rgba(255,255,255,0.06)", border: "2px solid rgba(255,255,255,0.12)" }} />
                ) : null}
              </div>
            </Abs>
            <Abs style={{ left: 780, top: y - 16, opacity: spread, display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 60, height: 2, background: "rgba(255,255,255,0.4)" }} />
              <Tag color={isBoard && glow > 0 ? K.teal : K.text}>{L.label}</Tag>
            </Abs>
          </React.Fragment>
        );
      })}
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tS - 0.1}>
          <Pill size={34} color={K.amber}>
            spoiler
          </Pill>
        </In>
      </Abs>
      <TitleWords
        top={1150}
        size={84}
        items={[
          { w: "NO", at: tNo, color: K.teal },
          { w: "ESTÁ", at: A("esta") },
          { w: "APAGADO", at: A("apagado", 1) },
          { w: "DEL TODO", at: A("del", 0), color: K.teal },
        ]}
      />
    </AbsoluteFill>
  );
};

// 4. "En los iPhone 11 y posteriores… se queda despierta una pieza diminuta: la radio Bluetooth."
const S4: React.FC = () => {
  const { t } = useT();
  const tDes = A("despierta");
  const tR = A("radio", 0);
  const dim = ease(t, tDes - 0.1, 0.5);
  const on = ease(t, tR - 0.1, 0.4);
  const zoom = 1 + 0.25 * ease(t, tR, 1.2, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("11") - 0.15}>
          <Pill size={32}>iPhone 11 o posterior</Pill>
        </In>
      </Abs>
      <Abs style={{ top: 460, left: 90, transform: `scale(${zoom})`, transformOrigin: "25% 80%" }}>
        <In at={A("en") - 0.1}>
          <Board w={900} h={700} radioOn={on} dim={dim} />
        </In>
        <Waves x={90 + 900 * 0.18} y={700 * 0.62 + 100} from={tR + 0.2} r={260} />
      </Abs>
      <Abs style={{ top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20 }}>
        <In at={tDes - 0.1}>
          <Pill size={30} color={K.green}>
            sigue despierta
          </Pill>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 5. "La misma que conecta tus AirPods."
const S5: React.FC = () => {
  const { t } = useT();
  const tA = A("airpods");
  const lineP = ease(t, A("conecta") - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 520, left: 120 }}>
        <In at={A("misma") - 0.2} x={-80} y={0}>
          <Phone w={300} glow={`${K.teal}33`}>
            <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Ico k="bt" size={140} color={K.teal} />
            </AbsoluteFill>
          </Phone>
        </In>
      </Abs>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M440 830 C560 ${700} 640 ${700} ${440 + 300 * lineP} 830`} stroke={K.teal} strokeWidth={6} fill="none" strokeDasharray="14 12" strokeDashoffset={-t * 80} opacity={lineP} />
      </svg>
      <Abs style={{ top: 700, left: 720 }}>
        <In at={tA - 0.15} x={80} y={0}>
          <div style={{ width: 240, height: 240, borderRadius: 60, background: K.panel, border: `2px solid ${K.teal}88`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 60px ${K.teal}33` }}>
            <Ico k="airpods" size={170} color="#F2F2F2" />
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 990, left: 700, width: 280, textAlign: "center" }}>
        <In at={tA}>
          <Tag>AirPods</Tag>
        </In>
      </Abs>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("misma") - 0.1}>
          <Pill size={32}>la misma radio</Pill>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 6. "Justo antes de que la pantalla se vaya a negro, el iPhone le deja a esa radio una lista de códigos cifrados."
const S6: React.FC = () => {
  const { t } = useT();
  const tN = A("negro");
  const tL = A("lista");
  const tC = A("cifrados");
  const black = ease(t, tN - 0.2, 0.5);
  const flow = ease(t, A("deja") - 0.1, 0.6);
  const lines = 6;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - ease(t, tN + 0.3, 0.3) }}>
        <In at={A("justo") - 0.1}>
          <div style={{ fontSize: 140 }}>
            <Phone w={250}>
              <div style={{ position: "absolute", inset: 0, fontSize: 130 }}>
                <Wallpaper />
              </div>
              <AbsoluteFill style={{ background: `rgba(0,0,0,${black})` }} />
            </Phone>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 330, left: 70, right: 70, opacity: ease(t, tN + 0.3, 0.3) }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Chip w={300} h={240} label="PROCESADOR" sub="A-series" on={1 - 0.6 * ease(t, tC + 0.4, 0.6)} color={K.violet} />
          <svg width={300} height={80}>
            <path d="M10 40 H270" stroke={K.gold} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-t * 90} opacity={flow} />
            <path d="M250 18 L290 40 L250 62" fill="none" stroke={K.gold} strokeWidth={6} opacity={flow} />
          </svg>
          <Chip w={260} h={200} label="RADIO BT" on={1} />
        </div>
      </Abs>
      <Abs style={{ top: 680, left: 140 }}>
        <In at={tL - 0.15}>
          <Window title="lista · claves cifradas" w={800} accent={K.gold}>
            {Array.from({ length: lines }).map((_, i) => (
              <div key={i} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1.6, color: i === 0 ? K.gold : "rgba(232,180,74,0.7)", display: "flex", gap: 30 }}>
                <span style={{ color: "rgba(255,255,255,0.25)" }}>{String(i + 1).padStart(2, "0")}</span>
                {typed(hexCode(i + 3, 6), t, tL + i * 0.12, 30)}
              </div>
            ))}
          </Window>
        </In>
      </Abs>
      <Abs style={{ top: 1200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tC - 0.1}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Lock size={70} />
            <Pill size={32} color={K.gold}>
              cifrados
            </Pill>
          </div>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 7. "Y la radio se pone a susurrar uno de ellos, una y otra vez. Cada quince minutos, cambia de código."
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tSu = A("susurrar");
  const t15 = A("quince|15");
  const tCam = A("cambia");
  const swapped = t >= tCam;
  const pSwap = sp(tCam, 220, 12);
  const clockP = ease(t, t15 - 0.1, tCam - t15 + 0.2, Easing.inOut(Easing.quad));
  const R = 170;
  const C = 2 * Math.PI * R;
  const beat = (t - tSu) % 0.9;
  return (
    <AbsoluteFill>
      <Waves x={540} y={820} from={tSu} r={420} n={4} speed={1.1} />
      <Abs style={{ top: 820 - 110, left: 540 - 150 }}>
        <In at={A("radio", 2) - 0.2}>
          <Chip w={300} h={220} label="RADIO BT" on={1} />
        </In>
      </Abs>
      {/* código emitido */}
      <Abs style={{ top: 480, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${t > tSu ? 1 + 0.06 * Math.max(0, 1 - beat * 4) : 1}) translateY(${swapped ? (1 - pSwap) * 40 : 0}px)`, opacity: t > tSu - 0.1 ? 1 : 0 }}>
          <Pill size={44} color={swapped ? K.amber : K.gold} solid>
            {swapped ? hexCode(9) : hexCode(3)}
          </Pill>
        </div>
      </Abs>
      {/* reloj de 15 minutos */}
      <Abs style={{ top: 1020, left: 540 - R - 20, opacity: clamp01((t - t15 + 0.2) * 5) }}>
        <svg width={R * 2 + 40} height={R * 2 + 40}>
          <circle cx={R + 20} cy={R + 20} r={R} fill="rgba(20,24,34,0.8)" stroke="rgba(255,255,255,0.1)" strokeWidth={12} />
          <circle
            cx={R + 20}
            cy={R + 20}
            r={R}
            fill="none"
            stroke={K.amber}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={`${C * clockP} ${C}`}
            transform={`rotate(-90 ${R + 20} ${R + 20})`}
          />
          <line
            x1={R + 20}
            y1={R + 20}
            x2={R + 20 + Math.sin(clockP * 2 * Math.PI) * (R - 40)}
            y2={R + 20 - Math.cos(clockP * 2 * Math.PI) * (R - 40)}
            stroke={K.text}
            strokeWidth={8}
            strokeLinecap="round"
          />
        </svg>
        <div style={{ position: "absolute", top: R * 2 + 40 - 120, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: K.amber }}>15 MIN</div>
      </Abs>
      <Burst at={tCam} x={540} y={520} color={K.amber} r={300} />
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("vez") - 0.1}>
          <Pill size={30}>una y otra vez</Pill>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 8. "No tiene GPS. No tiene internet. No tiene ni idea de dónde está."
const NoCard: React.FC<{ at: number; k: "gps" | "wifi" | "q"; label: string }> = ({ at, k, label }) => {
  const { t } = useT();
  const x = ease(t, at + 0.25, 0.3);
  return (
    <In at={at - 0.1} y={80}>
      <div style={{ width: 860, height: 230, borderRadius: 40, background: K.panel, border: `2px solid ${x > 0 ? K.red + "88" : K.line}`, display: "flex", alignItems: "center", gap: 40, padding: "0 50px", boxSizing: "border-box", position: "relative" }}>
        <div style={{ position: "relative" }}>
          <Ico k={k} size={130} color={x > 0 ? "rgba(255,255,255,0.45)" : K.text} />
          <svg width={150} height={150} style={{ position: "absolute", left: -10, top: -10 }}>
            <path d={`M10 140 L${10 + 130 * x} ${140 - 130 * x}`} stroke={K.red} strokeWidth={12} strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: K.text, letterSpacing: -2 }}>{label}</div>
      </div>
    </In>
  );
};
const S8: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ top: 380, left: 110, display: "flex", flexDirection: "column", gap: 40 }}>
      <NoCard at={A("gps")} k="gps" label="Sin GPS" />
      <NoCard at={A("internet")} k="wifi" label="Sin internet" />
      <NoCard at={A("idea")} k="q" label="¿Dónde estoy?" />
    </Abs>
  </AbsoluteFill>
);

// 9. "Pero si pasa cerca el iPhone de cualquier desconocido, oye ese código, le añade su propia ubicación, lo cifra y lo manda a Apple."
const MiniPhone: React.FC<{ color: string; w?: number; label?: string; on?: boolean }> = ({ color, w = 90, label, on }) => (
  <div style={{ position: "relative" }}>
    <div style={{ width: w, height: w * 2, borderRadius: w * 0.22, background: color, border: "4px solid #0B0D12", boxShadow: on ? `0 0 40px ${color}` : "0 10px 30px rgba(0,0,0,0.6)" }}>
      <div style={{ margin: w * 0.08, height: w * 2 - w * 0.16 - 8, borderRadius: w * 0.16, background: on ? "linear-gradient(160deg, #FF9F5A, #7A2D8E)" : "#05060A" }} />
    </div>
    {label ? (
      <div style={{ position: "absolute", top: -54, left: "50%", transform: "translateX(-50%)" }}>
        <Tag size={22}>{label}</Tag>
      </div>
    ) : null}
  </div>
);
const S9: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tP = A("pasa", 1);
  const tO = A("oye");
  const tU = A("ubicacion");
  const tCi = A("cifra");
  const tAp = A("apple", 0);
  const walk = ease(t, tP - 0.3, tO - tP + 0.3, Easing.inOut(Easing.quad));
  const sx = 860 - 360 * walk;
  const sy = 1150 - 300 * walk;
  const pPin = sp(tU - 0.1, 220, 12);
  const pLock = sp(tCi - 0.1, 220, 12);
  const up = ease(t, tAp - 0.4, 0.6, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 40, width: 1000, height: 960, borderRadius: 60, overflow: "hidden", border: `2px solid ${K.line}` }}>
        <MapBg rot={-24} />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 60%, transparent 35%, rgba(6,7,11,0.85) 80%)" }} />
      </Abs>
      {/* tu iPhone apagado */}
      <Waves x={380} y={900} from={0} r={280} color={K.teal} />
      <Abs style={{ left: 380 - 45, top: 900 - 90 }}>
        <MiniPhone color="#3A4150" label="tu iPhone" />
      </Abs>
      {/* iPhone de un desconocido */}
      <Abs style={{ left: sx - 45, top: sy - 90, opacity: clamp01((t - tP + 0.4) * 4) }}>
        <MiniPhone color="#D9692F" on={t > tO} label="desconocido" />
      </Abs>
      <Burst at={tO} x={sx} y={sy} color={K.amber} r={200} />
      {/* paquete: código + ubicación + candado, que sube a Apple */}
      <Abs style={{ left: sx - 150, top: sy - 330 - up * 500, opacity: clamp01((t - tO) * 5) * (1 - clamp01((up - 0.85) * 7)), display: "flex", alignItems: "center", gap: 10 }}>
        <Pill size={26} color={K.gold} solid>
          {hexCode(9, 3)}
        </Pill>
        <div style={{ transform: `scale(${pPin})` }}>
          <Pin size={50} />
        </div>
        <div style={{ transform: `scale(${pLock})` }}>
          <Lock size={52} />
        </div>
      </Abs>
      {/* nube de Apple */}
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tAp - 0.5} y={-60}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 34px", borderRadius: 999, background: K.panel, border: `2px solid ${K.line}` }}>
            <Ico k="cloud" size={80} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: K.text }}>Apple</div>
          </div>
        </In>
      </Abs>
      <Burst at={tAp + 0.2} x={540} y={380} color={K.text} r={220} />
    </AbsoluteFill>
  );
};

// 10. "Solo tus dispositivos pueden abrirlo. Apple no puede leerlo, y el desconocido ni se entera de que te ha ayudado."
const S10: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tSolo = A("solo");
  const tAb = A("abrirlo");
  const tAp = A("apple", 1);
  const tDes = A("desconocido", 1);
  const open = ease(t, tAb - 0.1, 0.4);
  const pMap = sp(tAb + 0.2, 180, 14);
  const scramble = Array.from({ length: 14 })
    .map((_, i) => "#$%&@*?!"[(Math.floor(t * 12) + i * 3) % 8])
    .join("");
  return (
    <AbsoluteFill>
      {/* tus dispositivos abren el paquete */}
      <Abs style={{ top: 330, left: 70, width: 940 }}>
        <In at={tSolo - 0.1}>
          <div style={{ padding: 34, borderRadius: 40, background: `linear-gradient(135deg, ${K.teal}22, rgba(20,24,34,0.9))`, border: `2px solid ${K.teal}88`, display: "flex", alignItems: "center", gap: 34 }}>
            <div style={{ display: "flex", gap: 14 }}>
              <Ico k="laptop" size={110} color={K.teal} />
              <MiniPhone color="#3A4150" w={56} />
            </div>
            <Lock size={80} color={K.teal} open={open} />
            <div style={{ width: 300, height: 180, borderRadius: 24, overflow: "hidden", position: "relative", transform: `scale(${0.6 + 0.4 * pMap})`, opacity: clamp01(pMap * 2), border: `2px solid ${K.line}` }}>
              <MapBg />
              <Abs style={{ left: 150 - 25, top: 90 - 60 }}>
                <Pin size={50} />
              </Abs>
            </div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 600, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("tus", 1) - 0.1}>
          <Tag color={K.teal} size={30}>
            tus dispositivos: sí
          </Tag>
        </In>
      </Abs>
      {/* Apple no puede leerlo */}
      <Abs style={{ top: 700, left: 70, width: 940 }}>
        <In at={tAp - 0.1}>
          <div style={{ padding: 34, borderRadius: 40, background: K.panel, border: `2px solid ${K.red}66`, display: "flex", alignItems: "center", gap: 34 }}>
            <Ico k="cloud" size={110} />
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: K.red, letterSpacing: 2 }}>{scramble}</div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 960, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("leerlo") - 0.1}>
          <Tag color={K.red} size={30}>
            apple: no puede leerlo
          </Tag>
        </In>
      </Abs>
      {/* el desconocido ni se entera */}
      <Abs style={{ top: 1060, left: 70, width: 940 }}>
        <In at={tDes - 0.1}>
          <div style={{ padding: "26px 34px", borderRadius: 40, background: K.panel, border: `2px solid ${K.line}`, display: "flex", alignItems: "center", gap: 30 }}>
            <MiniPhone color="#D9692F" w={50} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: K.dim }}>sin notificaciones · ni se entera</div>
          </div>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 11. "¿Y si se queda sin batería? … guarda una reserva para esa radio: hasta cinco horas más."
const S11: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tB = A("bateria");
  const tAn = A("antes", 1);
  const tRes = A("reserva");
  const t5 = A("cinco|5");
  // baja hasta 0 visual (rojo) y se para en el 6 % de reserva
  const drain = ease(t, tB - 0.6, tAn - tB + 0.8, Easing.inOut(Easing.quad));
  const level = Math.max(0.07, 0.62 - 0.62 * drain);
  const floor = level <= 0.0701;
  const resOn = ease(t, tRes - 0.1, 0.4);
  const p5 = sp(t5 - 0.05, 220, 11);
  const W = 760;
  const H = 340;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 520, left: 540 - W / 2 - 20 }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: W, height: H, borderRadius: 56, border: "10px solid rgba(255,255,255,0.75)", padding: 18, boxSizing: "border-box", position: "relative" }}>
            <div
              style={{
                width: `${level * 100}%`,
                height: "100%",
                borderRadius: 32,
                background: resOn > 0 ? K.gold : level < 0.2 ? K.red : K.green,
                boxShadow: resOn > 0 ? `0 0 ${60 * resOn}px ${K.gold}` : undefined,
              }}
            />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 110, color: K.text, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
              {resOn > 0 || floor ? "" : `${Math.round(level * 100)}%`}
            </div>
          </div>
          <div style={{ width: 34, height: 130, borderRadius: "0 20px 20px 0", background: "rgba(255,255,255,0.75)" }} />
        </div>
      </Abs>
      <Abs style={{ top: 920, left: 540 - W / 2 - 20, opacity: floor ? 1 - resOn : 0, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 2, height: 60, background: K.red, marginLeft: 40 }} />
        <Tag color={K.red} size={30}>
          se apaga aquí
        </Tag>
      </Abs>
      <Abs style={{ top: 920, left: 540 - W / 2 - 20, opacity: resOn, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 2, height: 60, background: K.gold, marginLeft: 40 }} />
        <Tag color={K.gold} size={30}>
          reserva para la radio
        </Tag>
      </Abs>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tB - 0.3}>
          <Pill size={32} color={K.red}>
            sin batería
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 1030, left: 0, right: 0, textAlign: "center", transform: `scale(${p5})`, opacity: clamp01(p5 * 2) }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 210, letterSpacing: -8, color: K.text, textShadow: `0 0 60px ${K.gold}88` }}>
          +5<span style={{ fontSize: 100, color: K.gold }}> H</span>
        </span>
      </Abs>
      <Sparks at={t5} x={540} y={1150} color={K.gold} />
    </AbsoluteFill>
  );
};

// 12. "Por eso, cuando vas a apagarlo, debajo del botón te avisa: tu iPhone seguirá siendo localizable."
const S12: React.FC = () => {
  const { t } = useT();
  const tDb = A("debajo");
  const tL = A("localizable");
  const hl = ease(t, tDb - 0.1, 0.4);
  const zoom = 1 + 0.06 * ease(t, tDb, 1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Abs style={{ top: 380, left: 540 - 210, transform: `scale(${zoom})`, transformOrigin: "50% 20%" }}>
        <In at={A("por") - 0.1}>
          <Phone w={420}>
            <div style={{ fontSize: 220, position: "absolute", inset: 0 }}>
              <Wallpaper clock={false} />
            </div>
            <AbsoluteFill style={{ background: "rgba(5,8,20,0.55)" }} />
            <Abs style={{ top: 110, left: 24 }}>
              <PowerSlider p={0} w={330} />
            </Abs>
            <Abs
              style={{
                top: 205,
                left: 16,
                right: 16,
                padding: "10px 14px",
                borderRadius: 16,
                background: hl > 0 ? `rgba(20,211,214,${0.18 * hl})` : "transparent",
                border: `2px solid rgba(20,211,214,${hl})`,
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: 20,
                color: "rgba(255,255,255,0.9)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Ico k="bt" size={30} color={K.teal} />
              El iPhone se puede localizar tras apagarlo
            </Abs>
            <Abs style={{ bottom: 90, left: 26, display: "flex", flexDirection: "column", gap: 20 }}>
              {["Ficha Médica", "Emergencia SOS"].map((s, i) => (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 84, height: 84, borderRadius: 42, background: i ? "#E5383B" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 26, color: i ? "#fff" : "#E5383B" }}>
                    {i ? "SOS" : "+"}
                  </div>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.85)" }}>{s}</div>
                </div>
              ))}
            </Abs>
          </Phone>
        </In>
      </Abs>
      <Abs style={{ top: 1170, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tL - 0.1}>
          <Pill size={36} solid>
            sigue localizable
          </Pill>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 13. "Eso sí: necesitas tener activada la red de Buscar en Ajustes."
const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 120, height: 70, borderRadius: 35, background: on > 0.5 ? K.green : "rgba(255,255,255,0.2)", position: "relative" }}>
    <div style={{ position: "absolute", top: 5, left: 5 + 50 * on, width: 60, height: 60, borderRadius: 30, background: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.3)" }} />
  </div>
);
const S13: React.FC = () => {
  const { t } = useT();
  const on = ease(t, A("activada") - 0.05, 0.3, Easing.inOut(Easing.cubic));
  const rows = [
    { l: "Buscar mi iPhone", s: "Activado", tog: false },
    { l: "Red de Buscar", s: "Localizable aunque esté apagado", tog: true },
    { l: "Enviar última ubicación", s: "", tog: false },
  ];
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("eso", 1) - 0.1}>
          <Pill size={32} color={K.amber}>
            eso sí
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 460, left: 70 }}>
        <In at={A("necesitas") - 0.15}>
          <div style={{ width: 940, borderRadius: 40, background: "#12151D", border: `2px solid ${K.line}`, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
            <div style={{ padding: "34px 40px", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: K.dim, borderBottom: `1px solid ${K.line}` }}>
              Ajustes <span style={{ color: K.teal }}> › </span> Buscar <span style={{ color: K.teal }}> › </span> Buscar mi iPhone
            </div>
            {rows.map((r, i) => {
              const focus = r.tog && on > 0;
              return (
                <div
                  key={r.l}
                  style={{
                    padding: "34px 40px",
                    display: "flex",
                    alignItems: "center",
                    borderBottom: i < rows.length - 1 ? `1px solid ${K.line}` : undefined,
                    background: focus ? `rgba(61,220,132,${0.12 * on})` : undefined,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: K.text }}>{r.l}</div>
                    {r.s ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, color: K.dim, marginTop: 6 }}>{r.s}</div> : null}
                  </div>
                  <div style={{ marginLeft: "auto" }}>{r.tog ? <Toggle on={on} /> : <Toggle on={1} />}</div>
                </div>
              );
            })}
          </div>
        </In>
      </Abs>
      <Burst at={A("activada")} x={910} y={790} color={K.green} r={160} />
    </AbsoluteFill>
  );
};

// 14. "Mándaselo a ese amigo que pierde el móvil cada semana."
const FRIENDS = [
  { n: "Sofía", c: K.violet },
  { n: "Dani", c: K.amber },
  { n: "Lucas", c: K.green },
  { n: "Marta", c: K.red },
];
const S14: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tAm = A("amigo");
  const tSem = A("semana");
  const sel = t >= tAm + 0.2;
  const sent = t >= tSem;
  const pSent = sp(tSem, 220, 13);
  return (
    <AbsoluteFill>
      <TitleWords
        top={330}
        size={96}
        items={[
          { w: "Mándaselo", at: A("mandaselo"), color: K.teal },
          { w: "a ese", at: A("ese", 1) },
          { w: "amigo", at: tAm },
        ]}
      />
      <Abs style={{ top: 640, left: 70 }}>
        <In at={tAm - 0.2} y={120}>
          <div style={{ width: 940, borderRadius: 44, background: "#12151D", border: `2px solid ${K.line}`, padding: 40, boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-around" }}>
              {FRIENDS.map((f, i) => {
                const on = i === 1 && sel;
                return (
                  <div key={f.n} style={{ textAlign: "center" }}>
                    <div style={{ position: "relative", transform: `scale(${on ? 1.08 : 1})` }}>
                      <Avatar size={150} color={f.c} />
                      {on ? (
                        <div style={{ position: "absolute", right: -4, bottom: -4, width: 54, height: 54, borderRadius: 27, background: K.blue, border: `5px solid #12151D`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg viewBox="0 0 100 100" style={{ width: 30, height: 30 }}>
                            <path d="M20 52 L42 72 L80 30" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
                          </svg>
                        </div>
                      ) : null}
                    </div>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: on ? K.text : K.dim, marginTop: 14 }}>{f.n}</div>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                marginTop: 40,
                height: 100,
                borderRadius: 24,
                background: sent ? "rgba(255,255,255,0.12)" : K.blue,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 40,
                color: K.text,
                opacity: sel ? 1 : 0.4,
              }}
            >
              <Ico k="send" size={40} />
              {sent ? "Enviado" : "Enviar"}
            </div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 1160, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: clamp01(pSent * 2), transform: `scale(${0.7 + 0.3 * pSent})` }}>
        <Pill size={30} color={K.amber}>
          pierde el móvil cada semana
        </Pill>
      </Abs>
      <Burst at={tSem} x={540} y={1050} color={K.blue} r={300} />
    </AbsoluteFill>
  );
};

// 15. "Y sígueme en noticiasde.ia."
const S15: React.FC = () => {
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
  { C: S2, from: A("y", 0) - 0.15 },
  { C: S3, from: A("que", 0) - 0.2 },
  { C: S4, from: A("en", 0) - 0.2 },
  { C: S5, from: A("la", 1) - 0.2 },
  { C: S6, from: A("justo") - 0.2 },
  { C: S7, from: A("y", 2) - 0.2 },
  { C: S8, from: A("no", 1) - 0.2 },
  { C: S9, from: A("pero") - 0.2 },
  { C: S10, from: A("solo") - 0.2 },
  { C: S11, from: A("y", 6) - 0.2 },
  { C: S12, from: A("por") - 0.2 },
  { C: S13, from: A("eso", 1) - 0.2 },
  { C: S14, from: A("mandaselo") - 0.2 },
  { C: S15, from: A("sigueme") - 0.25, caps: false },
];

export const IPhoneReel: React.FC = () => <MotionReel scenes={SCENES} timing={timing} audio={<Audio src={staticFile("mix/iphone.wav")} />} />;

// Miniatura 1080x1920: titular grande en el centro, libres ~250 px arriba y ~400 px abajo
export const IPhoneThumb: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${K.teal}33, transparent 55%)` }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.035) 1.5px, transparent 1.5px)", backgroundSize: "54px 54px" }} />
    <Abs style={{ top: 300, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
        <Avatar size={74} mascot />
        <Pill size={40}>lo que no sabías</Pill>
      </div>
    </Abs>
    {[0, 1, 2].map((i) => {
      const R = 260 + i * 120;
      return <div key={i} style={{ position: "absolute", left: 540 - R, top: 900 - R, width: R * 2, height: R * 2, borderRadius: "50%", border: `5px solid ${K.teal}`, opacity: 0.55 - i * 0.15 }} />;
    })}
    <Abs style={{ top: 520, left: 540 - 190, transform: "rotate(-6deg)" }}>
      <Phone w={380} glow={`${K.teal}55`}>
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Ico k="bt" size={170} color={K.teal} />
        </AbsoluteFill>
      </Phone>
    </Abs>
    <Abs style={{ top: 500, left: 690 }}>
      <Pin size={150} />
    </Abs>
    <Abs style={{ top: 1150, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: 0.95, letterSpacing: -6, color: K.text, textShadow: "0 10px 50px rgba(0,0,0,0.8)" }}>
        APAGADO…
        <br />
        <span style={{ color: K.teal, fontSize: 230, textShadow: `0 0 60px ${K.teal}AA` }}>¿O NO?</span>
      </div>
    </Abs>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))" }} />
  </AbsoluteFill>
);
