// "Hackean a Anthropic en 12 horas" (2026-10-27): Estilo 2 + el bichito de Claude Code (public/logos/claude_code.svg).
// Voz IA (ElevenLabs, Juanjo). Cada animación se ancla a la palabra con A("palabra", n).
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "../anthropic.timing.json";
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
const CLAUDE = "#D97757";

// ---------- piezas propias ----------
// El bichito de Claude Code (pixel art): flota y se puede poner "asustado" (tiembla)
const Clawd: React.FC<{ size: number; shake?: boolean; glow?: string; style?: React.CSSProperties }> = ({ size, shake, glow = CLAUDE, style }) => {
  const { t } = useT();
  const dy = Math.sin(t * 2.4) * size * 0.03;
  const dx = shake ? Math.sin(t * 60) * size * 0.012 : 0;
  return (
    <div style={{ width: size, height: size, transform: `translate(${dx}px, ${dy}px)`, filter: `drop-shadow(0 0 ${size * 0.12}px ${glow}AA)`, ...style }}>
      <Img src={staticFile("logos/claude_code.svg")} style={{ width: size, height: size, imageRendering: "pixelated" }} />
    </div>
  );
};

export type IcoK = "user" | "bot" | "lock" | "unlock" | "door" | "folder" | "chat" | "code" | "brain" | "radar" | "plug" | "book" | "check" | "x" | "cash" | "briefcase" | "mic" | "slack" | "shield";
export const Ico: React.FC<{ k: IcoK; size?: number; color?: string }> = ({ k, size = 110, color = K.text }) => {
  const s = { width: size, height: size };
  const st = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (k) {
    case "user":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <circle cx="50" cy="34" r="16" {...st} />
          <path d="M20 86 C20 64 80 64 80 86" {...st} />
        </svg>
      );
    case "bot":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="20" y="32" width="60" height="46" rx="12" {...st} />
          <circle cx="38" cy="54" r="6" fill={color} />
          <circle cx="62" cy="54" r="6" fill={color} />
          <path d="M50 32 V18 M8 52 H20 M80 52 H92" {...st} />
          <circle cx="50" cy="14" r="5" fill={color} />
        </svg>
      );
    case "lock":
    case "unlock":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="22" y="44" width="56" height="44" rx="8" {...st} />
          <path d={k === "lock" ? "M34 44 V32 C34 14 66 14 66 32 V44" : "M34 44 V32 C34 14 66 14 66 28"} {...st} />
          <circle cx="50" cy="64" r="5" fill={color} />
        </svg>
      );
    case "door":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="26" y="10" width="48" height="82" rx="4" {...st} />
          <circle cx="62" cy="54" r="5" fill={color} />
        </svg>
      );
    case "folder":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M10 28 H40 L48 36 H90 V82 H10 Z" {...st} />
        </svg>
      );
    case "chat":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M14 22 H86 V66 H44 L26 82 V66 H14 Z" {...st} />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M34 28 L12 50 L34 72 M66 28 L88 50 L66 72 M56 20 L44 80" {...st} />
        </svg>
      );
    case "brain":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <circle cx="50" cy="50" r="34" {...st} />
          <circle cx="50" cy="50" r="8" fill={color} />
          <path d="M50 16 V42 M50 58 V84 M16 50 H42 M58 50 H84 M26 26 L44 44 M56 56 L74 74 M74 26 L56 44 M44 56 L26 74" {...st} strokeWidth={4} />
        </svg>
      );
    case "radar":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <circle cx="50" cy="50" r="38" {...st} />
          <circle cx="50" cy="50" r="22" {...st} />
          <path d="M50 50 L78 26" {...st} />
          <circle cx="68" cy="62" r="6" fill={color} />
        </svg>
      );
    case "plug":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M30 20 V36 M50 20 V36 M22 36 H58 V52 C58 64 50 70 40 70 C30 70 22 64 22 52 Z M40 70 V88" {...st} />
          <path d="M70 30 L90 50 M90 30 L70 50" {...st} />
        </svg>
      );
    case "book":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M50 24 C40 16 22 16 12 20 V82 C22 78 40 78 50 86 C60 78 78 78 88 82 V20 C78 16 60 16 50 24 Z M50 24 V86" {...st} />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M18 52 L40 74 L84 28" {...st} strokeWidth={11} />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M22 22 L78 78 M78 22 L22 78" {...st} strokeWidth={11} />
        </svg>
      );
    case "cash":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="10" y="28" width="80" height="44" rx="6" {...st} />
          <circle cx="50" cy="50" r="10" {...st} />
        </svg>
      );
    case "briefcase":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="12" y="32" width="76" height="52" rx="8" {...st} />
          <path d="M36 32 V22 H64 V32 M12 54 H88" {...st} />
        </svg>
      );
    case "mic":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="36" y="12" width="28" height="48" rx="14" {...st} />
          <path d="M22 48 C22 80 78 80 78 48 M50 76 V90" {...st} />
        </svg>
      );
    case "slack":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M38 14 V58 M62 42 V86 M14 62 H58 M42 38 H86" {...st} strokeWidth={11} />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M50 8 L86 22 V48 C86 70 70 84 50 92 C30 84 14 70 14 48 V22 Z" {...st} />
        </svg>
      );
  }
};

// Tarjeta con icono (para listas)
export const Card: React.FC<{ icon: IcoK; label: string; color?: string; right?: React.ReactNode; w?: number }> = ({ icon, label, color = K.text, right, w = 820 }) => (
  <div
    style={{
      width: w,
      display: "flex",
      alignItems: "center",
      gap: 30,
      padding: "24px 34px",
      borderRadius: 30,
      background: K.panel,
      border: `2px solid ${color}44`,
      boxShadow: `0 20px 60px rgba(0,0,0,0.45), 0 0 50px ${color}1A`,
      boxSizing: "border-box",
    }}
  >
    <div style={{ width: 96, height: 96, borderRadius: 24, background: `${color}1F`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Ico k={icon} size={66} color={color} />
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: K.text, flex: 1, lineHeight: 1.1 }}>{label}</div>
    {right}
  </div>
);

// Sello que cae con golpe
export const Stamp: React.FC<{ at: number; text: string; color?: string; rot?: number; size?: number }> = ({ at, text, color = K.red, rot = -8, size = 96 }) => {
  const { t } = useT();
  const p = ease(t, at, 0.2);
  if (t < at) return null;
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: size * 0.06,
        color,
        border: `${size * 0.09}px solid ${color}`,
        borderRadius: size * 0.2,
        padding: `${size * 0.05}px ${size * 0.3}px`,
        transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`,
        opacity: p,
        textShadow: `0 0 40px ${color}88`,
        boxShadow: `0 0 50px ${color}55`,
        background: "rgba(6,7,11,0.6)",
      }}
    >
      {text}
    </div>
  );
};

// Contador de horas que sube hasta 12
const HoursClock: React.FC<{ at: number; size?: number }> = ({ at, size = 330 }) => {
  const { t } = useT();
  const p = ease(t, at - 0.3, 1.0);
  const h = Math.round(p * 12);
  const R = size / 2 - 14;
  const C = 2 * Math.PI * R;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={R} fill="rgba(255,92,108,0.08)" stroke="rgba(255,255,255,0.1)" strokeWidth={16} />
        <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke={K.red} strokeWidth={16} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} style={{ filter: `drop-shadow(0 0 14px ${K.red})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size * 0.36, color: K.text, lineHeight: 1 }}>{`<${h}`}</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size * 0.12, color: K.red, letterSpacing: 6 }}>HORAS</div>
      </div>
    </div>
  );
};

// ---------- escenas ----------
// 1. "Han hackeado a Anthropic, la empresa que crea Claude… en menos de doce horas."
const S1: React.FC = () => {
  const { t } = useT();
  const tH = A("hackeado");
  const tC = A("crea");
  const tD = A("doce");
  const glitch = t > tH - 0.05 && t < tH + 0.5 && Math.floor(t * 30) % 3 === 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${K.red}${t > tH ? "22" : "00"}, transparent 60%)` }} />
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={0}>
          <Pill color={K.red} size={34}>
            alerta de seguridad
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 440, left: 0, right: 0, textAlign: "center", transform: glitch ? "translateX(14px) skewX(-6deg)" : undefined }}>
        <In at={tH - 0.08}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -5, color: K.red, textShadow: glitch ? `-8px 0 ${K.teal}, 8px 0 ${K.red}` : `0 0 60px ${K.red}99`, lineHeight: 1 }}>
            HACKEADA
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 640, left: 540 - 190 }}>
        <In at={A("anthropic") - 0.1} s0={0.5}>
          <Clawd size={380} shake={t > tH} />
        </In>
      </Abs>
      <Abs style={{ top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tC - 0.1}>
          <Pill color={CLAUDE} size={36}>
            la empresa de Claude
          </Pill>
        </In>
      </Abs>
      {t > tD - 0.3 ? (
        <Abs style={{ top: 660, left: 650 }}>
          <In at={tD - 0.3} s0={0.4}>
            <HoursClock at={tD} size={330} />
          </In>
        </Abs>
      ) : null}
      <Burst at={tH} x={540} y={520} color={K.red} r={500} />
      <Sparks at={tD + 0.4} x={815} y={825} color={K.red} />
    </AbsoluteFill>
  );
};

// 2. "Y lo más loco: no lo hizo una persona. Lo hicieron agentes de IA."
const S2: React.FC = () => {
  const { t } = useT();
  const tP = A("persona");
  const tAg = A("agentes");
  const pX = ease(t, tP, 0.25);
  const lines = ["> scan vendors --all", "> probe sso.ventas …", "> found: token expuesto", "> access: granted"];
  return (
    <AbsoluteFill>
      <Abs style={{ top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - ease(t, tP - 0.4, 0.2) }}>
        <In at={A("loco") - 0.1} s0={0.5}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: K.amber, letterSpacing: -3, textShadow: `0 0 50px ${K.amber}88` }}>LO MÁS LOCO</div>
        </In>
      </Abs>
      <TitleWords
        top={330}
        size={96}
        items={[
          { w: "no", at: A("no", 0) },
          { w: "fue", at: A("hizo") },
          { w: "una", at: A("una", 0) },
          { w: "persona", at: tP, color: K.amber },
        ]}
      />
      <Abs style={{ top: 520, left: 540 - 110, opacity: 1 - ease(t, tAg - 0.2, 0.3) }}>
        <In at={tP - 0.1}>
          <div style={{ position: "relative", width: 220, height: 220 }}>
            <Ico k="user" size={220} color={K.amber} />
            <div style={{ position: "absolute", inset: 0, opacity: pX }}>
              <Ico k="x" size={220} color={K.red} />
            </div>
          </div>
        </In>
      </Abs>
      {[0, 1, 2].map((i) => (
        <Abs key={i} style={{ top: 540 + i * 190, left: 60 + i * 50 }}>
          <In at={tAg + i * 0.18} x={-80} y={0}>
            <Window title={`agente_${i + 1}`} w={780} accent={K.teal}>
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <Ico k="bot" size={70} color={K.teal} />
                <div style={{ fontFamily: MONO, fontSize: 30, color: i === 2 && t > tAg + 1.4 ? K.green : K.tealSoft, fontWeight: 700 }}>{typed(lines[Math.min(3, i + (t > tAg + 1.4 ? 1 : 0))], t, tAg + i * 0.18, 30)}</div>
              </div>
            </Window>
          </In>
        </Abs>
      ))}
      <Abs style={{ top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("ia", 0) - 0.05}>
          <Pill size={40}>agentes de IA</Pill>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 3. "Detrás está Cathedral, una startup de ciberseguridad fundada por cuatro ex del DOGE, el equipo de Elon Musk…"
const S3: React.FC = () => {
  const { t } = useT();
  const tCat = A("cathedral");
  const tQ = A("cuatro");
  const tM = A("musk");
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("detras") - 0.1}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: K.dim, letterSpacing: 8 }}>¿QUIÉN HA SIDO?</div>
        </In>
        <In at={tCat - 0.1}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: K.text, letterSpacing: 4, textShadow: `0 0 50px ${K.violet}AA`, marginTop: 6 }}>CATHEDRAL</div>
        </In>
      </Abs>
      <Abs style={{ top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("ciberseguridad") - 0.2}>
          <Pill color={K.violet} size={34}>
            startup de ciberseguridad
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 690, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34 }}>
        {[0, 1, 2, 3].map((i) => (
          <In key={i} at={tQ + i * 0.1} s0={0.4}>
            <div style={{ width: 170, height: 170, borderRadius: 85, background: K.panel, border: `3px solid ${K.violet}66`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${K.violet}33` }}>
              <Ico k="user" size={110} color={K.text} />
            </div>
          </In>
        ))}
      </Abs>
      <Abs style={{ top: 900, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("doge") - 0.1}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: K.text }}>
            4 ex del <span style={{ color: K.amber, textShadow: `0 0 30px ${K.amber}88` }}>DOGE</span>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 1010, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tM - 0.15}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: K.dim, textAlign: "center", lineHeight: 1.3 }}>
            el equipo de <span style={{ color: K.text }}>Elon Musk</span>
            <br />
            en el Gobierno de EE. UU.
          </div>
        </In>
      </Abs>
      <Burst at={tCat} x={540} y={430} color={K.violet} r={420} />
    </AbsoluteFill>
  );
};

// 4. "Primero intentaron atacar a Claude directamente durante días. Y nada."
const S4: React.FC = () => {
  const { t } = useT();
  const tAt = A("atacar");
  const tN = A("nada");
  const hits = [0, 0.45, 0.9, 1.35, 1.8, 2.25].map((d) => tAt + d);
  return (
    <AbsoluteFill>
      <TitleWords
        top={330}
        size={88}
        items={[
          { w: "Ataque", at: tAt },
          { w: "directo", at: A("directamente") },
        ]}
      />
      <Abs style={{ top: 520, left: 540 - 300 }}>
        <div style={{ position: "relative", width: 600, height: 600 }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.9 }}>
            <Ico k="shield" size={600} color={K.teal} />
          </div>
          <Abs style={{ top: 160, left: 160 }}>
            <Clawd size={280} />
          </Abs>
          {hits.map((h, i) => {
            const p = ease(t, h, 0.35);
            if (t < h || t > h + 0.55) return null;
            const ang = (i * 67) % 360;
            const r = 520 - 240 * p;
            const x = 300 + Math.cos((ang * Math.PI) / 180) * r;
            const y = 300 + Math.sin((ang * Math.PI) / 180) * r;
            return <div key={i} style={{ position: "absolute", left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: 20, background: K.red, boxShadow: `0 0 30px ${K.red}`, opacity: 1 - ease(t, h + 0.35, 0.2) }} />;
          })}
          {hits.map((h, i) => {
            const ang = (i * 67) % 360;
            return <Burst key={i} at={h + 0.35} x={300 + Math.cos((ang * Math.PI) / 180) * 280} y={300 + Math.sin((ang * Math.PI) / 180) * 280} color={K.teal} r={120} />;
          })}
        </div>
      </Abs>
      <Abs style={{ top: 1130, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("dias") - 0.1}>
          <Pill color={K.amber} size={34}>
            durante días
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 720, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Stamp at={tN - 0.12} text="NADA" color={K.teal} />
      </Abs>
    </AbsoluteFill>
  );
};

// 5. "Así que cambiaron de plan: entraron por programas de otras empresas que Anthropic usa para ventas, recursos humanos e informática."
const S5: React.FC = () => {
  const { t } = useT();
  const tPl = A("plan");
  const tE = A("entraron");
  const doors: { l: string; at: number; c: string }[] = [
    { l: "Ventas", at: A("ventas"), c: K.amber },
    { l: "RR. HH.", at: A("recursos"), c: K.violet },
    { l: "Informática", at: A("informatica"), c: K.blue },
  ];
  const open = doors.findIndex((d) => t < d.at + 0.6);
  const pPath = ease(t, tE, 1.2);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tPl - 0.2}>
          <Pill color={K.amber} size={38}>
            plan B: la puerta de atrás
          </Pill>
        </In>
      </Abs>
      {/* sede de Anthropic */}
      <Abs style={{ top: 450, left: 540 - 170 }}>
        <In at={A("cambiaron") - 0.1}>
          <div style={{ width: 340, height: 300, borderRadius: 30, background: K.panel, border: `3px solid ${CLAUDE}77`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 0 70px ${CLAUDE}33` }}>
            <Clawd size={160} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.text, marginTop: 10 }}>Anthropic</div>
          </div>
        </In>
      </Abs>
      {/* programas de terceros */}
      {doors.map((d, i) => {
        const x = 90 + i * 320;
        const lit = t > d.at;
        return (
          <Abs key={i} style={{ top: 870, left: x }}>
            <In at={A("programas") + i * 0.12}>
              <div style={{ width: 260, height: 230, borderRadius: 26, background: K.panel, border: `3px solid ${lit ? d.c : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: lit ? `0 0 60px ${d.c}55` : "none" }}>
                <Ico k={lit ? "unlock" : "door"} size={100} color={lit ? d.c : K.dim} />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: K.text }}>{d.l}</div>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, color: K.dim }}>app externa</div>
              </div>
            </In>
          </Abs>
        );
      })}
      {/* camino del agente: de una app externa hasta la sede */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {doors.map((d, i) => {
          const x = 220 + i * 320;
          const p = ease(t, d.at, 0.5);
          return <path key={i} d={`M${x} 870 L${540 + (i - 1) * 90} 750`} stroke={d.c} strokeWidth={6} strokeDasharray="14 12" fill="none" opacity={p} pathLength={1} style={{ strokeDashoffset: -t * 0.3 }} />;
        })}
      </svg>
      <Abs style={{ top: 1110, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pPath }}>
        <Tag color={K.dim} size={26}>
          software que usan miles de empresas
        </Tag>
      </Abs>
      {open >= 0 ? <Burst at={doors[open].at} x={220 + open * 320} y={985} color={doors[open].c} r={200} /> : null}
    </AbsoluteFill>
  );
};

// 6. "Según su informe, llegaron a sueldos, ofertas de trabajo, transcripciones de reuniones y mensajes internos de Slack."
const S6: React.FC = () => {
  const items: { i: IcoK; l: string; at: number; c: string }[] = [
    { i: "cash", l: "Sueldos", at: A("sueldos"), c: K.green },
    { i: "briefcase", l: "Ofertas de trabajo", at: A("ofertas"), c: K.amber },
    { i: "mic", l: "Transcripciones de reuniones", at: A("transcripciones"), c: K.violet },
    { i: "slack", l: "Mensajes internos de Slack", at: A("mensajes"), c: K.red },
  ];
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("segun") - 0.1}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
            <Ico k="folder" size={70} color={K.red} />
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: K.red, letterSpacing: 4 }}>informe_cathedral.pdf</div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: K.text, marginTop: 14 }}>Llegaron a…</div>
        </In>
      </Abs>
      {items.map((it, k) => (
        <Abs key={k} style={{ top: 540 + k * 150, left: 130 }}>
          <In at={it.at - 0.1} x={-120} y={0}>
            <Card icon={it.i} label={it.l} color={it.c} />
          </In>
        </Abs>
      ))}
      {items.map((it, k) => (
        <Sparks key={k} at={it.at} x={200} y={605 + k * 150} color={it.c} n={8} dist={160} />
      ))}
    </AbsoluteFill>
  );
};

// 7. "Ahora, tranquilo: Anthropic dice que tus chats con Claude, su código y el modelo no se tocaron."
const S7: React.FC = () => {
  const { t } = useT();
  const tT = A("tocaron");
  const items: { i: IcoK; l: string; at: number }[] = [
    { i: "chat", l: "Tus chats con Claude", at: A("chats") },
    { i: "code", l: "Su código", at: A("codigo") },
    { i: "brain", l: "El modelo", at: A("modelo") },
  ];
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("tranquilo") - 0.15}>
          <Pill color={K.green} size={40}>
            tranquilo
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 560, left: 540 - 160, opacity: 1 - ease(t, A("chats") - 0.3, 0.2) }}>
        <In at={A("tranquilo") - 0.1} s0={0.5}>
          <Clawd size={320} glow={K.green} />
        </In>
      </Abs>
      <Abs style={{ top: 430, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("dice") - 0.2}>
          <Tag color={K.dim} size={30}>
            según Anthropic
          </Tag>
        </In>
      </Abs>
      {items.map((it, k) => (
        <Abs key={k} style={{ top: 540 + k * 160, left: 130 }}>
          <In at={it.at - 0.1}>
            <Card
              icon={it.i}
              label={it.l}
              color={K.teal}
              right={
                t > tT ? (
                  <In at={tT + k * 0.1} s0={0.3}>
                    <Ico k="check" size={70} color={K.green} />
                  </In>
                ) : null
              }
            />
          </In>
        </Abs>
      ))}
      <Abs style={{ top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Stamp at={tT} text="NO SE TOCARON" color={K.green} rot={-4} size={62} />
      </Abs>
    </AbsoluteFill>
  );
};

// 8. "Que lo detectó, les cortó el acceso el mismo día, y que Cathedral se saltó las reglas de su programa de recompensas."
const S8: React.FC = () => {
  const { t } = useT();
  const steps: { i: IcoK; l: string; at: number; c: string }[] = [
    { i: "radar", l: "Lo detectó", at: A("detecto"), c: K.teal },
    { i: "plug", l: "Cortó el acceso el mismo día", at: A("corto"), c: K.amber },
    { i: "book", l: "Cathedral se saltó las reglas", at: A("salto"), c: K.red },
  ];
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("detecto") - 0.3}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: K.text }}>
            La versión de <span style={{ color: CLAUDE }}>Anthropic</span>
          </div>
        </In>
      </Abs>
      <Waves x={540} y={520} from={A("detecto")} until={A("corto")} color={K.teal} r={260} />
      {steps.map((s, k) => (
        <Abs key={k} style={{ top: 520 + k * 160, left: 130 }}>
          <In at={s.at - 0.1} x={100} y={0}>
            <Card icon={s.i} label={s.l} color={s.c} />
          </In>
        </Abs>
      ))}
      <Abs style={{ top: 1030, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("recompensas") - 0.2}>
          <Pill color={K.dim} size={28}>
            programa de recompensas por fallos
          </Pill>
        </In>
      </Abs>
      {t > A("salto") ? <Burst at={A("salto")} x={540} y={900} color={K.red} r={300} /> : null}
    </AbsoluteFill>
  );
};

// 9. "La lección: da igual lo blindada que esté tu puerta si el vecino deja la suya abierta."
const S9: React.FC = () => {
  const { t } = useT();
  const tB = A("blindada");
  const tV = A("vecino");
  const tO = A("abierta");
  const pOpen = ease(t, tO, 0.4);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 320, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("leccion") - 0.15}>
          <Pill color={K.amber} size={40}>
            la lección
          </Pill>
        </In>
      </Abs>
      {/* tu puerta */}
      <Abs style={{ top: 480, left: 110 }}>
        <In at={tB - 0.15}>
          <div style={{ width: 380, height: 560, borderRadius: 30, background: K.panel, border: `4px solid ${K.teal}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: `0 0 70px ${K.teal}44` }}>
            <Ico k="lock" size={170} color={K.teal} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: K.text }}>Tu puerta</div>
            <Tag color={K.teal} size={26}>
              blindada
            </Tag>
          </div>
        </In>
      </Abs>
      {/* la del vecino */}
      <Abs style={{ top: 480, left: 590 }}>
        <In at={tV - 0.15}>
          <div style={{ width: 380, height: 560, borderRadius: 30, background: K.panel, border: `4px solid ${K.red}`, position: "relative", overflow: "hidden", boxShadow: `0 0 70px ${K.red}44` }}>
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${K.amber}55, transparent)`, opacity: pOpen }} />
            <div style={{ position: "absolute", inset: 30, borderRadius: 16, background: "#141821", border: `3px solid ${K.line}`, transformOrigin: "left center", transform: `perspective(900px) rotateY(${-70 * pOpen}deg)` }}>
              <div style={{ position: "absolute", right: 30, top: 240, width: 30, height: 30, borderRadius: 15, background: K.dim }} />
            </div>
            <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: K.text }}>El vecino</div>
              <Tag color={K.red} size={26}>
                abierta
              </Tag>
            </div>
            {t > tO + 0.2 ? (
              <Abs style={{ top: 130, left: 120 + (1 - ease(t, tO + 0.2, 0.5)) * 200 }}>
                <Ico k="bot" size={140} color={K.red} />
              </Abs>
            ) : null}
          </div>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 10. "¿Tú seguirías usando Claude?"
const S10: React.FC = () => {
  const { t } = useT();
  const tS = A("seguirias");
  const tC = A("claude", 3);
  const votes = ease(t, tC, 0.6);
  return (
    <AbsoluteFill>
      <TitleWords
        top={330}
        size={92}
        items={[
          { w: "¿Seguirías", at: tS },
          { w: "usando", at: A("usando") },
          { w: "Claude?", at: tC, color: CLAUDE },
        ]}
      />
      <Abs style={{ top: 600, left: 540 - 170 }}>
        <In at={tS - 0.1} s0={0.5}>
          <Clawd size={340} />
        </In>
      </Abs>
      <Abs style={{ top: 990, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, opacity: votes }}>
        <Pill color={K.green} size={44}>
          Sí
        </Pill>
        <Pill color={K.red} size={44}>
          No
        </Pill>
      </Abs>
    </AbsoluteFill>
  );
};

// 11. "Sígueme en noticiasde.ia."
const S11: React.FC = () => {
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
      <FollowPhone tIn={tS - 0.25} tTap={A("noticiasde.ia") + 0.25} />
    </AbsoluteFill>
  );
};

// ---------- montaje ----------
export const SCENES: Scene[] = [
  { C: S1, from: 0 },
  { C: S2, from: A("y", 0) - 0.15 },
  { C: S3, from: A("detras") - 0.2 },
  { C: S4, from: A("primero") - 0.2 },
  { C: S5, from: A("asi") + 0.1 },
  { C: S6, from: A("segun") - 0.2 },
  { C: S7, from: A("ahora") - 0.2 },
  { C: S8, from: A("detecto") - 0.35 },
  { C: S9, from: A("leccion") - 0.35 },
  { C: S10, from: A("seguirias") - 0.25 },
  { C: S11, from: A("sigueme") - 0.2, caps: false },
];

export const AnthropicReel: React.FC = () => <MotionReel scenes={SCENES} timing={timing} tint={CLAUDE} audio={<Audio src={staticFile("mix/anthropic.wav")} />} />;

// Miniatura 1080x1920: titular grande en el centro, libres ~250 px arriba y ~400 px abajo
export const AnthropicThumb: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${K.red}44, transparent 55%)` }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.035) 1.5px, transparent 1.5px)", backgroundSize: "54px 54px" }} />
    <Abs style={{ top: 300, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
        <Avatar size={74} mascot />
        <Pill size={40} color={K.red}>
          alerta
        </Pill>
      </div>
    </Abs>
    <Abs style={{ top: 470, left: 540 - 230 }}>
      <div style={{ width: 460, height: 460, filter: `drop-shadow(0 0 60px ${CLAUDE})` }}>
        <Img src={staticFile("logos/claude_code.svg")} style={{ width: 460, height: 460 }} />
      </div>
    </Abs>
    <Abs style={{ top: 980, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -5, color: K.text, textShadow: "0 10px 50px rgba(0,0,0,0.8)" }}>
        HACKEAN A
        <br />
        <span style={{ color: CLAUDE, fontSize: 118 }}>ANTHROPIC</span>
        <br />
        <span style={{ color: K.red, fontSize: 150, textShadow: `0 0 60px ${K.red}AA` }}>EN 12 H</span>
      </div>
    </Abs>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))" }} />
  </AbsoluteFill>
);
