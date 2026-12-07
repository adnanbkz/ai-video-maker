// "La comunidad ha reconstruido la PS5 en código abierto" (2026-10-27): recreación en Estilo 2 de un reel de referencia
// de Adnan sobre KytyPS5 (emulador) y AnyPS5 (convierte el juego en un .exe). PS3 vs PS5, llamadas al sistema,
// shaders traducidos a Vulkan, Silent Hill 2 a 6 fps, Dreaming Sarah a 60 fps, ritmo de versiones y CTA "comenta PS5".
// Cada animación se ancla a la palabra con A("palabra", n) (n = n-ésima vez que se dice).
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import timingJson from "../ps5.timing.json";
import { Abs, Avatar, Burst, clamp01, ease, FollowPhone, In, K, makeA, MONO, MotionReel, Pill, SANS, Scene, Sparks, Tag, Timing, typed, useSp, useT, Window } from "../kit/motion";

const timing = timingJson as Timing;
export const DURATION = timing.duration;
const A = makeA(timing.words);

const PSB = "#2F6BFF"; // azul PlayStation (genérico, sin logo)

// ---------- piezas propias ----------
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 120, color = K.text }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.03, lineHeight: 1.0, color, textShadow: color === K.text ? "0 10px 50px rgba(0,0,0,0.7)" : `0 0 50px ${color}88` }}>{children}</div>
);

const Center: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <Abs style={{ top, left: 0, right: 0, display: "flex", justifyContent: "center", textAlign: "center" }}>{children}</Abs>
);

const Stamp: React.FC<{ at: number; children: React.ReactNode; color?: string; rot?: number; size?: number }> = ({ at, children, color = K.red, rot = -8, size = 80 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const p = sp(at, 320, 15);
  return (
    <div style={{ transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), border: `8px solid ${color}`, borderRadius: 22, padding: "8px 34px", fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: 4, textTransform: "uppercase", boxShadow: `0 0 50px ${color}55`, background: "rgba(6,7,11,0.7)", whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};

// Consola vertical: carcasas blancas a los lados, núcleo negro y franja de luz azul
const Console: React.FC<{ w?: number; glow?: number; code?: number }> = ({ w = 260, glow = 1, code = 0 }) => {
  const h = w * 2.1;
  const { t } = useT();
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: w * 0.1, right: w * 0.1, bottom: -30, height: 60, borderRadius: "50%", background: `radial-gradient(ellipse, ${PSB}${glow > 0.5 ? "88" : "33"}, transparent 70%)`, filter: "blur(8px)" }} />
      <div style={{ position: "absolute", left: w * 0.3, width: w * 0.4, top: h * 0.04, bottom: h * 0.02, borderRadius: w * 0.06, background: "linear-gradient(90deg, #0B0D12, #1B1F28 50%, #0B0D12)", overflow: "hidden" }}>
        {code > 0
          ? Array.from({ length: 26 }).map((_, i) => (
              <div key={i} style={{ height: 3, margin: `${h * 0.011}px ${w * 0.03}px`, width: `${40 + ((i * 37 + Math.floor(t * 6)) % 55)}%`, background: K.teal, opacity: 0.6 * code, borderRadius: 2 }} />
            ))
          : null}
      </div>
      <svg width={w} height={h} viewBox="0 0 100 210" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, opacity: 1 - 0.75 * code, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}>
        <defs>
          <linearGradient id="shL" x1="0" x2="1">
            <stop offset="0" stopColor="#B9BEC7" />
            <stop offset="0.6" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#D5D9E0" />
          </linearGradient>
          <linearGradient id="shR" x1="0" x2="1">
            <stop offset="0" stopColor="#D5D9E0" />
            <stop offset="0.4" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#B9BEC7" />
          </linearGradient>
        </defs>
        <path d="M36 0 C18 1 3 8 1 26 C-1 60 15 105 15 148 C15 178 9 198 7 208 L36 210 Z" fill="url(#shL)" />
        <path d="M64 0 C82 1 97 8 99 26 C101 60 85 105 85 148 C85 178 91 198 93 208 L64 210 Z" fill="url(#shR)" />
      </svg>
      <div style={{ position: "absolute", left: w * 0.355, top: h * 0.08, width: 4, height: h * 0.8, borderRadius: 2, background: PSB, boxShadow: `0 0 18px ${PSB}`, opacity: glow }} />
      <div style={{ position: "absolute", right: w * 0.355, top: h * 0.08, width: 4, height: h * 0.8, borderRadius: 2, background: PSB, boxShadow: `0 0 18px ${PSB}`, opacity: glow }} />
    </div>
  );
};

// Caja de juego genérica (sin portadas reales)
const GameCase: React.FC<{ title: string; c1: string; c2: string; w?: number; dim?: number }> = ({ title, c1, c2, w = 170, dim = 0 }) => (
  <div style={{ width: w, height: w * 1.25, borderRadius: 14, overflow: "hidden", background: `linear-gradient(160deg, ${c1}, ${c2})`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)", border: "2px solid rgba(255,255,255,0.2)", filter: dim ? `grayscale(${dim}) brightness(${1 - 0.5 * dim})` : undefined }}>
    <div style={{ height: w * 0.16, background: PSB, display: "flex", alignItems: "center", paddingLeft: 12, fontFamily: SANS, fontWeight: 900, fontSize: w * 0.1, color: "#fff", letterSpacing: 2 }}>PS5</div>
    <div style={{ padding: 12, fontFamily: SANS, fontWeight: 900, fontSize: w * 0.15, lineHeight: 1.0, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,0.7)", textTransform: "uppercase" }}>{title}</div>
  </div>
);
const GAMES = [
  { title: "GTA V", c1: "#3BB273", c2: "#1E3D2F" },
  { title: "Spider-Man", c1: "#E23B3B", c2: "#2A0E14" },
  { title: "Silent Hill", c1: "#8E9AA8", c2: "#1C2026" },
];

// Monitor de PC
const Monitor: React.FC<{ w?: number; children?: React.ReactNode; label?: string }> = ({ w = 760, children, label }) => (
  <div style={{ width: w }}>
    <div style={{ width: w, height: w * 0.58, borderRadius: 22, background: "#090A0E", border: "12px solid #252A33", boxShadow: "0 40px 120px rgba(0,0,0,0.6)", overflow: "hidden", position: "relative" }}>{children}</div>
    <div style={{ width: w * 0.12, height: 50, margin: "0 auto", background: "linear-gradient(90deg, #1C2027, #2C313B, #1C2027)" }} />
    <div style={{ width: w * 0.36, height: 14, margin: "0 auto", borderRadius: 7, background: "#2C313B" }} />
    {label ? <div style={{ textAlign: "center", marginTop: 16 }}><Tag size={28} color={K.dim}>{label}</Tag></div> : null}
  </div>
);

// Chip de procesador con patillas
const Chip: React.FC<{ label: string; sub?: string; color?: string; size?: number; glow?: number }> = ({ label, sub, color = K.teal, size = 220, glow = 0 }) => (
  <div style={{ position: "relative", width: size, height: size }}>
    {[0, 1, 2, 3].map((s) => (
      <div key={s} style={{ position: "absolute", inset: 0, transform: `rotate(${s * 90}deg)` }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", top: -16, left: size * 0.16 + i * size * 0.115, width: size * 0.05, height: 22, borderRadius: 3, background: "#C8A45A" }} />
        ))}
      </div>
    ))}
    <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.1, background: "linear-gradient(145deg, #2A303B, #12151B)", border: `3px solid ${color}88`, boxShadow: `0 0 ${30 + 60 * glow}px ${color}${glow > 0.5 ? "AA" : "44"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size * 0.2, color: K.text }}>{label}</div>
      {sub ? <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: size * 0.09, color, marginTop: 6 }}>{sub}</div> : null}
    </div>
  </div>
);

// Tarjeta gráfica
const GPU: React.FC<{ w?: number; color?: string; q?: boolean }> = ({ w = 420, color = K.dim, q }) => (
  <div style={{ position: "relative", width: w, height: w * 0.42, borderRadius: 20, background: "linear-gradient(180deg, #2B303A, #15181E)", border: `3px solid ${color}`, boxShadow: `0 0 50px ${color}44`, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 20px", boxSizing: "border-box" }}>
    {[0, 1].map((i) => (
      <div key={i} style={{ width: w * 0.32, height: w * 0.32, borderRadius: "50%", background: "repeating-conic-gradient(#3A404C 0 18deg, #1A1D24 18deg 36deg)", border: "4px solid #444B58" }} />
    ))}
    <div style={{ position: "absolute", left: 30, right: 30, bottom: -14, height: 14, background: "repeating-linear-gradient(90deg, #C8A45A 0 10px, transparent 10px 16px)" }} />
    {q ? <Badge kind="q" size={70} style={{ position: "absolute", right: -26, top: -26 }} /> : null}
  </div>
);

const Badge: React.FC<{ kind: "ok" | "no" | "q"; size?: number; style?: React.CSSProperties }> = ({ kind, size = 48, style }) => {
  const c = kind === "ok" ? K.green : kind === "no" ? K.red : K.amber;
  return (
    <div style={{ width: size, height: size, borderRadius: size / 2, background: c, color: K.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.62, boxShadow: `0 0 24px ${c}AA`, flexShrink: 0, ...style }}>
      {kind === "q" ? "?" : kind === "no" ? (
        <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 10 10"><path d="M2 2 L8 8 M8 2 L2 8" stroke={K.bg} strokeWidth={2.2} strokeLinecap="round" /></svg>
      ) : (
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 10 10"><path d="M1.5 5.5 L4 8 L8.8 2.2" stroke={K.bg} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      )}
    </div>
  );
};

const Code: React.FC<{ lines: string[]; size?: number; color?: string; hl?: number }> = ({ lines, size = 30, color = K.tealSoft, hl = -1 }) => (
  <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: size, lineHeight: 1.55, color }}>
    {lines.map((l, i) => (
      <div key={i} style={{ whiteSpace: "pre", background: i === hl ? `${K.amber}33` : undefined, borderRadius: 6, color: i === hl ? K.amber : undefined }}>{l}</div>
    ))}
  </div>
);

const WinLogo: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: size * 0.06, width: size, height: size, transform: "perspective(300px) rotateY(-12deg)" }}>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ background: "#2FA4FF", borderRadius: 3, boxShadow: "0 0 20px #2FA4FF88" }} />
    ))}
  </div>
);

const Arrow: React.FC<{ w: number; color?: string; p?: number }> = ({ w, color = K.teal, p = 1 }) => (
  <svg width={w} height={40} viewBox={`0 0 ${w} 40`} style={{ overflow: "visible" }}>
    <line x1={0} y1={20} x2={(w - 20) * p} y2={20} stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 12" />
    {p > 0.95 ? <path d={`M${w - 26} 6 L${w} 20 L${w - 26} 34`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
  </svg>
);

const MouseCursor: React.FC<{ x: number; y: number; click?: number }> = ({ x, y, click = 0 }) => (
  <svg width={60} height={80} viewBox="0 0 12 16" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - 0.15 * click})`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
    <path d="M1 1 L1 13 L4 10 L6.5 15 L8.5 14 L6 9 L10 9 Z" fill="#fff" stroke="#000" strokeWidth={0.8} strokeLinejoin="round" />
  </svg>
);

const pulse = (t: number, t0: number, d = 0.35) => clamp01(1 - Math.abs(t - t0) / d);

// ---------- escenas ----------

// 1. "Sony quiere que dejes de tener tus juegos,"
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tD = A("dejes");
  const dim = ease(t, tD, 0.4);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={0.05}>
          <Big size={100}>
            ¿Adiós a <span style={{ color: K.red }}>tus juegos</span>?
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 560, left: 130 }}>
        <In at={0.1} y={100}>
          <Console w={250} glow={1 - 0.7 * dim} />
        </In>
      </Abs>
      {GAMES.map((g, i) => {
        const p = sp(0.25 + i * 0.12, 160, 13);
        return (
          <Abs key={i} style={{ top: 600 + i * 150, left: 470 + i * 110, transform: `translateX(${(1 - p) * 500}px) rotate(${-8 + i * 7}deg)`, opacity: clamp01(p * 2) }}>
            <GameCase {...g} w={210} dim={dim} />
          </Abs>
        );
      })}
      <Center top={980}>
        <Stamp at={A("juegos") + 0.1} rot={-6}>sin discos</Stamp>
      </Center>
    </AbsoluteFill>
  );
};

// 2. "así que la comunidad ha construido la PS5, en código abierto."
const S2: React.FC = () => {
  const { t } = useT();
  const tC = A("comunidad");
  const tO = A("codigo");
  const gather = ease(t, tC, 1.4, Easing.out(Easing.cubic));
  const code = ease(t, tO, 0.6);
  const N = 36;
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={tC - 0.1}>
          <Big size={92}>
            la <span style={{ color: K.teal }}>comunidad</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 560, left: 540 - 140 }}>
        <Console w={280} code={code} glow={1} />
      </Abs>
      {Array.from({ length: N }).map((_, i) => {
        const ring = i % 3;
        const a = (i / N) * Math.PI * 2 * 3 + t * 0.8 * (ring % 2 ? -1 : 1);
        const R0 = 900;
        const R = R0 + (230 - R0) * gather;
        const cy = 700 + ring * 170;
        const x = 540 + Math.cos(a + i) * R;
        const y = cy + Math.sin(a + i) * R * 0.22 * gather + (1 - gather) * Math.sin(i * 2.1) * 500;
        const front = Math.sin(a + i) > 0;
        return (
          <div key={i} style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, background: `hsl(${(i * 47) % 360}, 65%, ${front ? 60 : 40}%)`, border: "3px solid #0B0D12", opacity: clamp01(gather * 2), zIndex: front ? 2 : 0 }} />
        );
      })}
      <Center top={1150}>
        <In at={tO - 0.05}>
          <Pill size={40} solid>código abierto</Pill>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 3. "GTA 5, Spider-Man y Silent Hill ya arrancan en un PC, con un emulador gratis que se llama KytyPS5,"
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const ts = [A("gta"), A("spiderman"), A("silent")];
  const tK = A("kytyps5");
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("arrancan") - 0.1}>
          <Big size={88}>
            ya arrancan en <span style={{ color: K.teal }}>PC</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 520, left: 540 - 400 }}>
        <Monitor w={800}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
            {GAMES.map((g, i) => {
              const p = sp(ts[i] - 0.05, 220, 14);
              return (
                <div key={i} style={{ transform: `scale(${p}) translateY(${(1 - p) * 60}px)`, opacity: clamp01(p * 2) }}>
                  <GameCase {...g} w={190} />
                </div>
              );
            })}
          </div>
        </Monitor>
      </Abs>
      <Center top={1080}>
        <In at={tK - 0.1}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <Pill size={38} solid>KytyPS5</Pill>
            <Pill size={30} color={K.green}>gratis</Pill>
            <Pill size={30} color={K.violet}>emulador</Pill>
          </div>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 4. "y otro proyecto se salta el emulador directamente."
const S4: React.FC = () => {
  const { t } = useT();
  const tS = A("salta");
  const jump = ease(t, tS, 0.8, Easing.inOut(Easing.cubic));
  const y = -Math.sin(jump * Math.PI) * 260;
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("otro") - 0.1}>
          <Big size={92}>
            otro <span style={{ color: K.amber }}>proyecto</span>…
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 800, left: 380, width: 320, height: 200, borderRadius: 26, border: `3px dashed ${K.dim}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - 0.5 * jump }}>
        <Tag size={32} color={K.dim}>emulador</Tag>
      </Abs>
      <Abs style={{ top: 860 + y, left: 80 + jump * 760 - 60 * jump }}>
        <In at={A("proyecto") - 0.1}>
          <Pill size={34} color={K.amber} solid>juego</Pill>
        </In>
      </Abs>
      <Center top={1120}>
        <Stamp at={A("directamente") + 0.1} color={K.amber} rot={-4} size={60}>sin emulador</Stamp>
      </Center>
    </AbsoluteFill>
  );
};

// 5. "Pero primero, esto es posible."
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tP = A("posible");
  const p = sp(tP - 0.2, 200, 10);
  return (
    <AbsoluteFill>
      <Center top={420}>
        <In at={A("pero") - 0.05}>
          <Pill size={36} color={K.dim}>pero primero</Pill>
        </In>
      </Center>
      <Center top={600}>
        <div style={{ transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * 20}deg)`, opacity: clamp01(p * 2) }}>
          <Big size={420} color={K.amber}>?</Big>
        </div>
      </Center>
      <Center top={1080}>
        <In at={tP - 0.1}>
          <Big size={96}>¿es posible?</Big>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 6. "En la PS3, el procesador era totalmente distinto del de un PC. Cada línea del código había que traducirla."
const LINES_PPC = ["lwz   r3, 8(r4)", "stwu  r1, -32(r1)", "addi  r3, r3, 1", "bl    update"];
const LINES_X86 = ["mov  eax, [rsi]", "push rbp", "add  eax, 1", "call update"];
const S6: React.FC = () => {
  const { t } = useT();
  const tL = A("linea");
  const tT = A("traducirla");
  const k = Math.min(4, Math.floor(Math.max(0, t - tL) * 3.2));
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 90 }}>
        <In at={A("ps3") - 0.1}>
          <Chip label="PS3" sub="Cell · PowerPC" color={K.violet} size={230} />
        </In>
      </Abs>
      <Abs style={{ top: 330, right: 90 }}>
        <In at={A("pc", 1) - 0.2}>
          <Chip label="PC" sub="x86-64" size={230} />
        </In>
      </Abs>
      <Center top={410}>
        <In at={A("distinto") - 0.1}>
          <Big size={150} color={K.red}>≠</Big>
        </In>
      </Center>
      <Abs style={{ top: 680, left: 60 }}>
        <In at={tL - 0.15}>
          <Window w={960} title={t > tT ? "traductor  PowerPC → x86-64" : "código del juego · PS3"} accent={K.violet}>
            <div style={{ display: "flex", gap: 30 }}>
              <Code lines={LINES_PPC} size={28} color={K.violet} hl={Math.min(3, k)} />
              <div style={{ fontFamily: MONO, fontSize: 40, color: K.amber, alignSelf: "center" }}>→</div>
              <Code lines={LINES_X86.slice(0, k)} size={28} />
            </div>
          </Window>
        </In>
      </Abs>
      <Center top={1120}>
        <Stamp at={tT + 0.2} color={K.amber} size={56} rot={-4}>línea a línea</Stamp>
      </Center>
    </AbsoluteFill>
  );
};

// 7. "La PS5 usa la misma familia de procesador que tu PC, la de Intel y AMD, mismo idioma."
const S7: React.FC = () => {
  const { t } = useT();
  const tI = A("intel");
  const tA = A("amd");
  return (
    <AbsoluteFill>
      <Abs style={{ top: 360, left: 90 }}>
        <In at={A("usa") - 0.3}>
          <Chip label="PS5" sub="AMD · x86-64" color={PSB} size={230} glow={ease(t, A("familia"), 0.4)} />
        </In>
      </Abs>
      <Abs style={{ top: 360, right: 90 }}>
        <In at={A("pc", 2) - 0.2}>
          <Chip label={t > tA ? "AMD" : t > tI ? "Intel" : "PC"} sub="x86-64" size={230} glow={ease(t, A("familia"), 0.4)} />
        </In>
      </Abs>
      <Center top={420}>
        <In at={A("misma") - 0.1}>
          <Big size={150} color={K.green}>=</Big>
        </In>
      </Center>
      <Center top={760}>
        <In at={A("familia") - 0.1}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: K.tealSoft, textShadow: `0 0 30px ${K.teal}` }}>x86-64</div>
        </In>
      </Center>
      <Center top={900}>
        <div style={{ display: "flex", gap: 20 }}>
          <In at={tI - 0.05}>
            <Pill size={34} color={K.blue}>Intel</Pill>
          </In>
          <In at={tA - 0.05}>
            <Pill size={34} color={K.red}>AMD</Pill>
          </In>
        </div>
      </Center>
      <Center top={1080}>
        <In at={A("idioma") - 0.15}>
          <Pill size={44} color={K.green} solid>mismo idioma</Pill>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 8. "Así que casi todo el juego funciona tal cual en tu ordenador."
const S8: React.FC = () => {
  const { t } = useT();
  const tF = A("funciona");
  const flow = clamp01((t - A("casi")) / 1.6);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 90 }}>
        <In at={A("casi") - 0.2}>
          <Window w={900} title="eboot.bin · código del juego" accent={PSB}>
            <Code lines={["push rbp", "mov  rbp, rsp", "mov  eax, [rsi]", "add  eax, 1", "imul ecx, edx", "ret"].slice(0, 1 + Math.floor(flow * 5))} size={30} />
          </Window>
        </In>
      </Abs>
      {Array.from({ length: 6 }).map((_, i) => {
        const q = ((t - A("casi")) * 0.9 + i / 6) % 1;
        if (t < A("casi") + 0.3) return null;
        return <div key={i} style={{ position: "absolute", left: 540 - 8, top: 800 + q * 160, width: 16, height: 16, borderRadius: 8, background: K.teal, opacity: 1 - q, boxShadow: `0 0 16px ${K.teal}` }} />;
      })}
      <Abs style={{ top: 970, left: 540 - 110 }}>
        <Chip label="PC" sub="x86-64" size={220} glow={ease(t, tF, 0.4)} />
      </Abs>
      <Abs style={{ top: 1010, left: 760 }}>
        <In at={tF - 0.05}>
          <Badge kind="ok" size={90} />
        </In>
      </Abs>
      <Burst at={tF} x={540} y={1080} color={K.green} r={300} />
    </AbsoluteFill>
  );
};

// Diagrama de llamadas: el juego pide cosas al sistema (9, 10, 11 y 12)
const CALLS = [
  { label: "Guardar partida", fn: "sceSaveDataMount3", word: "guarda" },
  { label: "Poner sonido", fn: "sceAudioOutOutput", word: "sonido" },
  { label: "Leer el mando", fn: "scePadReadState", word: "mando" },
];
const Calls: React.FC<{ target: "ps5" | "pc" | "kyty"; tStart: number; tAnswer?: number }> = ({ target, tStart, tAnswer = 1e9 }) => {
  const { t } = useT();
  const sp = useSp();
  const col = target === "ps5" ? PSB : target === "pc" ? K.red : K.green;
  return (
    <>
      <Abs style={{ top: 560, left: 50 }}>
        <div style={{ width: 230, height: 520, borderRadius: 26, background: "linear-gradient(180deg, #1B2A55, #101522)", border: `3px solid ${PSB}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, boxShadow: `0 0 50px ${PSB}44` }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: K.text }}>eboot.bin</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: K.dim }}>el juego</div>
          <Pill size={22} color={K.green}>CPU ✓</Pill>
        </div>
      </Abs>
      {CALLS.map((c, i) => {
        let at: number;
        try {
          at = Math.max(tStart, A(c.word) - 0.25);
        } catch {
          at = tStart + i * 0.4;
        }
        const p = sp(at, 200, 15);
        const ans = t > tAnswer + i * 0.25;
        const top = 590 + i * 175;
        return (
          <React.Fragment key={i}>
            <Abs style={{ top: top + 50, left: 285, opacity: clamp01(p * 2) }}>
              <Arrow w={110} p={p} color={col} />
            </Abs>
            <Abs style={{ top, left: 410, transform: `translateX(${(1 - p) * 80}px)`, opacity: clamp01(p * 2) }}>
              <div style={{ width: 470, height: 140, borderRadius: 22, background: K.panel, border: `2px solid ${ans ? K.green : col}88`, padding: "16px 24px", boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: K.text }}>{c.label}</div>
                  <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 22, color: K.dim, marginTop: 6 }}>{c.fn}</div>
                </div>
                <Badge kind={ans ? "ok" : target === "pc" ? "q" : "q"} size={56} />
              </div>
            </Abs>
          </React.Fragment>
        );
      })}
      <Abs style={{ top: 560, left: 905 }}>
        <div style={{ width: 130, height: 520, borderRadius: 24, border: `3px ${target === "pc" ? "dashed" : "solid"} ${col}`, background: `${col}18`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${col}33` }}>
          <div style={{ transform: "rotate(-90deg)", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: col, whiteSpace: "nowrap", letterSpacing: 2 }}>{target === "ps5" ? "SISTEMA PS5" : target === "pc" ? "PC" : "KytyPS5"}</div>
        </div>
      </Abs>
    </>
  );
};

// 9. "Lo que falta es lo demás. Un juego se pasa el rato pidiéndole cosas a la PS5. Guarda mi partida, pon este sonido. ¿Qué hace el mando?"
const S9: React.FC = () => (
  <AbsoluteFill>
    <Center top={330}>
      <In at={A("falta") - 0.2}>
        <Big size={88}>
          falta <span style={{ color: K.amber }}>lo demás</span>
        </Big>
      </In>
    </Center>
    <Calls target="ps5" tStart={A("pidiendole") - 0.1} />
  </AbsoluteFill>
);

// 10. "En un PC nadie contesta."
const S10: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("nadie") - 0.15}>
          <Big size={92}>
            <span style={{ color: K.red }}>nadie</span> contesta
          </Big>
        </In>
      </Center>
      <div style={{ opacity: 1 - 0.15 * Math.sin(t * 10) * ease(t, A("contesta"), 0.2) }}>
        <Calls target="pc" tStart={A("pc", 3) - 0.3} />
      </div>
    </AbsoluteFill>
  );
};

// 11. "KytyPS5 arregla eso. Cada vez que el juego le pregunta a la PS5, KytyPS5 responde con su propia copia de esa función."
const S11: React.FC = () => {
  const { t } = useT();
  const tR = A("responde");
  const tC = A("copia");
  const showCode = t > tC - 0.2;
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("kytyps5", 1) - 0.1}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <Pill size={44} color={K.green} solid>KytyPS5</Pill>
            <Big size={70}>responde</Big>
          </div>
        </In>
      </Center>
      <div style={{ opacity: 1 - 0.75 * ease(t, tC - 0.2, 0.3) }}>
        <Calls target="kyty" tStart={A("kytyps5", 1) - 0.2} tAnswer={tR - 0.1} />
      </div>
      {showCode ? (
        <Abs style={{ top: 640, left: 70 }}>
          <In at={tC - 0.2}>
            <Window w={940} title="KytyPS5 · su propia copia" accent={K.green}>
              <Code lines={['LIB_FUNC("sceSaveDataMount3",', "  SaveData::Mount);", 'LIB_FUNC("scePadReadState",', "  Controller::ReadState);"]} size={30} color={K.green} hl={Math.floor((t - tC) * 2) % 4} />
            </Window>
          </In>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 12. "Y los gráficos se dibujan con programitas llamados shaders, que tu tarjeta gráfica no entiende."
const S12: React.FC = () => {
  const { t } = useT();
  const tS = A("shaders");
  const tE = A("entiende");
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={tS - 0.15}>
          <Big size={100}>
            <span style={{ color: K.violet }}>shaders</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 500, left: 70 }}>
        <In at={A("programitas") - 0.2}>
          <Window w={940} title="shader · idioma de la GPU de PS5" accent={K.violet}>
            <Code lines={typed("v_mul_f32  v0, s0, v1\nimage_sample v[0:3], v4, s[8:15]\nexp mrt0 v0, v1, v2, v3 done", t, A("programitas"), 40).split("\n")} size={28} color={K.violet} />
          </Window>
        </In>
      </Abs>
      <Abs style={{ top: 900, left: 540 - 230 }}>
        <In at={A("tarjeta") - 0.2}>
          <GPU w={460} color={t > tE ? K.red : K.dim} q={t > tE - 0.1} />
        </In>
      </Abs>
      <Burst at={tE} x={540} y={995} color={K.red} r={260} />
    </AbsoluteFill>
  );
};

// 13. "KytyPS5 los traduce a Vulkan. Un idioma que tu gráfica sí habla."
const S13: React.FC = () => {
  const { t } = useT();
  const tV = A("vulkan");
  const tH = A("habla");
  const p = ease(t, A("traduce"), 0.6);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("traduce") - 0.2}>
          <Big size={92}>
            traducido a <span style={{ color: K.red }}>Vulkan</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 520, left: 60 }}>
        <div style={{ width: 400, padding: 26, borderRadius: 24, background: `${K.violet}22`, border: `2px solid ${K.violet}`, fontFamily: MONO, fontSize: 24, color: K.violet, lineHeight: 1.5 }}>
          v_mul_f32 v0, s0, v1
          <br />
          image_sample …
        </div>
      </Abs>
      <Abs style={{ top: 580, left: 470 }}>
        <Arrow w={130} p={p} color={K.amber} />
      </Abs>
      <Abs style={{ top: 520, left: 620 }}>
        <In at={tV - 0.15}>
          <div style={{ width: 400, padding: 26, borderRadius: 24, background: `${K.red}2A`, border: `2px solid ${K.red}`, fontFamily: MONO, fontSize: 24, color: "#FFB3BB", lineHeight: 1.5, boxShadow: `0 0 50px ${K.red}44` }}>
            SPIR-V · Vulkan
            <br />
            %12 = OpFMul %f %10
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 880, left: 540 - 230 }}>
        <GPU w={460} color={t > tH - 0.1 ? K.green : K.dim} />
      </Abs>
      <Abs style={{ top: 860, left: 540 + 200 }}>
        <In at={tH - 0.1}>
          <Badge kind="ok" size={80} />
        </In>
      </Abs>
      <Sparks at={tH} x={540} y={975} color={K.green} />
    </AbsoluteFill>
  );
};

// 14. "¿Y esto funciona? Sí, juegos grandes ya son jugables,"
const S14: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tS = A("si", 1);
  const p = sp(tS - 0.05, 260, 12);
  return (
    <AbsoluteFill>
      <Center top={430}>
        <In at={A("funciona", 1) - 0.4}>
          <Big size={110}>¿funciona?</Big>
        </In>
      </Center>
      <Center top={640}>
        <div style={{ transform: `scale(${p})`, opacity: clamp01(p * 2) }}>
          <Big size={300} color={K.green}>SÍ</Big>
        </div>
      </Center>
      <Burst at={tS} x={540} y={790} color={K.green} />
      <Center top={1060}>
        <In at={A("jugables") - 0.15}>
          <Pill size={40} color={K.green}>juegos grandes jugables</Pill>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 15. "Silent Hill 2 a 6 imágenes por segundo."
const S15: React.FC = () => {
  const { t } = useT();
  const t6 = A("6");
  const n = Math.round(6 * ease(t, A("silent", 1), t6 - A("silent", 1) + 0.1));
  return (
    <AbsoluteFill>
      <Abs style={{ top: 360, left: 540 - 400 }}>
        <Monitor w={800} label="Silent Hill 2 · KytyPS5">
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #59606B, #1B1E23 70%)" }} />
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 3px, transparent 3px 7px)", filter: "blur(1px)" }} />
          <div style={{ position: "absolute", left: 360 + Math.floor(t * 6) * 3 % 40, top: 210, width: 40, height: 110, borderRadius: 20, background: "#0E0F12" }} />
          <div style={{ position: "absolute", right: 20, top: 16, padding: "6px 16px", borderRadius: 10, background: "#fff", fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#111" }}>
            fps: <span style={{ color: K.red }}>{n}</span>
          </div>
        </Monitor>
      </Abs>
      <Center top={960}>
        <In at={t6 - 0.15}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
            <Big size={220} color={K.amber}>6</Big>
            <Big size={60}>imágenes / s</Big>
          </div>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 16. "Todavía hay fallos y cierres y llegar a una escena no es terminarse el juego."
const S16: React.FC = () => {
  const { t } = useT();
  const tE = A("escena");
  const tT = A("terminarse");
  const shake = pulse(t, A("cierres") + 0.1, 0.3) * Math.sin(t * 70) * 12;
  const prog = ease(t, tE - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 90, transform: `translateX(${shake}px)` }}>
        <In at={A("fallos") - 0.15}>
          <div style={{ width: 900, padding: "22px 30px", borderRadius: 22, background: `${K.red}22`, border: `2px solid ${K.red}`, fontFamily: MONO, fontSize: 30, color: "#FFB3BB", boxSizing: "border-box" }}>
            vkQueueSubmit failed: -4
            <br />
            {t > A("cierres") ? "Segmentation fault (core dumped)" : " "}
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 760, left: 90, width: 900 }}>
        <In at={tE - 0.3}>
          <div style={{ position: "relative", height: 260 }}>
            <div style={{ position: "absolute", top: 120, left: 0, right: 0, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.12)" }} />
            <div style={{ position: "absolute", top: 120, left: 0, width: `${12 * prog}%`, height: 10, borderRadius: 5, background: K.teal, boxShadow: `0 0 20px ${K.teal}` }} />
            <div style={{ position: "absolute", top: 20, left: `calc(${12 * prog}% - 90px)` }}>
              <Tag size={26} color={K.teal}>primera escena</Tag>
            </div>
            <div style={{ position: "absolute", top: 104, left: `calc(${12 * prog}% - 20px)`, width: 40, height: 40, borderRadius: 20, background: K.teal }} />
            <div style={{ position: "absolute", top: 170, left: 0 }}>
              <Tag size={26} color={K.dim}>inicio</Tag>
            </div>
            <div style={{ position: "absolute", top: 170, right: 0 }}>
              <Tag size={26} color={K.dim}>final</Tag>
            </div>
            <div style={{ position: "absolute", top: 90, right: -10 }}>{t > tT ? <Badge kind="no" size={70} /> : null}</div>
          </div>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 17. "AnyPS5 lo hace antes de jugar. Convierte el propio juego en un programa normal de Windows,"
const S17: React.FC = () => {
  const { t } = useT();
  const tC = A("convierte");
  const tW = A("windows");
  const bar = ease(t, tC, tW - tC + 0.2, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("anyps5") - 0.15}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <Pill size={44} color={K.amber} solid>AnyPS5</Pill>
            <Big size={60}>antes de jugar</Big>
          </div>
        </In>
      </Center>
      <Abs style={{ top: 520, left: 60 }}>
        <In at={tC - 0.25}>
          <Window w={960} title="terminal" accent={K.amber}>
            <div style={{ fontFamily: MONO, fontSize: 30, color: K.text }}>
              <span style={{ color: K.green }}>$</span> {typed("relinker --windows juego.elf GAME.EXE", t, tC - 0.1, 30)}
            </div>
            <div style={{ marginTop: 24, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 9, background: K.amber }} />
            </div>
            <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 24, color: K.dim }}>{bar < 1 ? `convirtiendo… ${Math.round(bar * 100)}%` : "listo ✓"}</div>
          </Window>
        </In>
      </Abs>
      <Center top={900}>
        <In at={tW - 0.1}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <WinLogo size={130} />
            <Tag size={34}>GAME.EXE</Tag>
          </div>
        </In>
      </Center>
      <Burst at={tW} x={540} y={965} color="#2FA4FF" />
    </AbsoluteFill>
  );
};

// 18. "sin emulador, doble clic como cualquier app y arranca."
const S18: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tD = A("clic");
  const tA = A("app") + 0.25;
  const win = sp(tA - 0.1, 180, 15);
  const click = Math.max(pulse(t, tD - 0.1, 0.08), pulse(t, tD + 0.1, 0.08));
  const mx = ease(t, A("sin") , tD - A("sin") - 0.15);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("doble") - 0.15}>
          <Big size={96}>
            doble <span style={{ color: K.teal }}>clic</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 500, left: 60, width: 960, height: 700, borderRadius: 28, background: "radial-gradient(circle at 50% 120%, #1D4ED8, #0B1530 70%)", border: `2px solid ${K.line}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 80, top: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: 14, borderRadius: 14, background: click > 0 ? "rgba(255,255,255,0.18)" : undefined }}>
          <div style={{ width: 120, height: 120, borderRadius: 22, background: "linear-gradient(160deg, #6B4BD8, #2B1A5C)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff" }}>PS5</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#fff" }}>GAME.EXE</div>
        </div>
        {t > tA - 0.1 ? (
          <div style={{ position: "absolute", left: 150, top: 120, width: 760, height: 480, borderRadius: 16, overflow: "hidden", transform: `scale(${0.3 + 0.7 * win})`, opacity: clamp01(win * 2), transformOrigin: "10% 10%", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
            <div style={{ height: 44, background: "#E8EAEE", display: "flex", alignItems: "center", paddingLeft: 16, fontFamily: SANS, fontSize: 22, fontWeight: 700, color: "#333" }}>GAME.EXE</div>
            <div style={{ position: "absolute", top: 44, left: 0, right: 0, bottom: 0, background: "linear-gradient(180deg, #2B5D4A, #10251E)" }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ position: "absolute", left: 60 + i * 230, bottom: 40 + (i % 2) * 70, width: 160, height: 30, borderRadius: 6, background: "#5BC26A" }} />
              ))}
              <div style={{ position: "absolute", left: 140 + ((t - tA) * 120) % 420, bottom: 72 + Math.abs(Math.sin((t - tA) * 5)) * 60, width: 30, height: 44, borderRadius: 8, background: "#F4D35E" }} />
            </div>
          </div>
        ) : null}
        <MouseCursor x={700 - 520 * mx} y={500 - 340 * mx} click={click} />
      </Abs>
    </AbsoluteFill>
  );
};

// 19. "Por eso dice que no es un emulador, sino una herramienta de porteo."
const S19: React.FC = () => {
  const { t } = useT();
  const tP = A("porteo");
  const hl = ease(t, A("herramienta") - 0.1, 0.3);
  return (
    <AbsoluteFill>
      <Abs style={{ top: 360, left: 70 }}>
        <In at={A("eso", 1) - 0.2}>
          <div style={{ width: 940, borderRadius: 26, background: "#F6F8FA", padding: "32px 40px", boxSizing: "border-box", boxShadow: "0 40px 120px rgba(0,0,0,0.6)", fontFamily: SANS, color: "#1F2328" }}>
            <div style={{ fontSize: 28, color: "#57606A", fontWeight: 600 }}>boykopovar / <b style={{ color: "#0969DA" }}>AnyPS5</b></div>
            <div style={{ fontSize: 44, fontWeight: 800, marginTop: 14 }}>About</div>
            <div style={{ fontSize: 34, lineHeight: 1.45, marginTop: 12 }}>
              Tool for{" "}
              <span style={{ background: `rgba(255,214,10,${0.9 * hl})`, borderRadius: 6, padding: "0 6px" }}>porting</span> PS5 executables to Windows and Linux.
            </div>
            <div style={{ fontSize: 30, lineHeight: 1.45, marginTop: 14, color: "#57606A" }}>
              <span style={{ background: `rgba(255,214,10,${0.9 * ease(t, A("emulador", 3) - 0.1, 0.3)})`, borderRadius: 6, padding: "0 6px", color: "#1F2328" }}>No emulation</span> or separate runtime process.
            </div>
          </div>
        </In>
      </Abs>
      <Center top={900}>
        <Stamp at={A("emulador", 3)} rot={-6} size={64}>no es un emulador</Stamp>
      </Center>
      <Center top={1100}>
        <In at={tP - 0.2}>
          <Pill size={40} color={K.amber} solid>herramienta de porteo</Pill>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 20. "De momento tiene un solo juego, Dreaming Sarah, un 2D pequeñito a 60 imágenes por segundo, en una GTX 1050."
const S20: React.FC = () => {
  const { t } = useT();
  const t60 = A("60");
  const n = Math.round(60 * ease(t, t60 - 0.4, 0.6));
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 70 }}>
        <In at={A("momento") - 0.2}>
          <div style={{ width: 940, borderRadius: 26, background: "#F6F8FA", padding: "28px 36px", boxSizing: "border-box", fontFamily: SANS, color: "#1F2328", boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: 40, fontWeight: 800 }}>Juegos probados</div>
              <div style={{ fontSize: 90, fontWeight: 900, color: K.blue, lineHeight: 1 }}>1</div>
            </div>
            <div style={{ marginTop: 18, padding: "16px 20px", borderRadius: 14, background: t > A("dreaming") - 0.1 ? "#DDF4FF" : "#EEF1F4", display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 700 }}>
              <span>{t > A("dreaming") - 0.1 ? "Dreaming Sarah" : "—"}</span>
              <span style={{ color: "#1A7F37" }}>{t > t60 ? "60 FPS" : ""}</span>
            </div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 740, left: 70 }}>
        <In at={A("2d") - 0.15}>
          <div style={{ width: 460, height: 300, borderRadius: 20, overflow: "hidden", background: "linear-gradient(180deg, #3B1E6B, #120A24)", position: "relative", border: `2px solid ${K.violet}` }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ position: "absolute", left: i * 120, bottom: 0, width: 100, height: 60 + (i % 2) * 50, background: "#6E4FD8" }} />
            ))}
            <div style={{ position: "absolute", left: 60 + ((t * 90) % 300), bottom: 90 + Math.abs(Math.sin(t * 4)) * 40, width: 26, height: 40, borderRadius: 6, background: "#F2C6E0" }} />
            <div style={{ position: "absolute", left: 14, top: 10 }}>
              <Tag size={22}>2D</Tag>
            </div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 740, left: 580 }}>
        <In at={t60 - 0.2}>
          <div style={{ textAlign: "center", width: 430 }}>
            <Big size={200} color={K.green}>{n}</Big>
            <Tag size={28} color={K.dim}>imágenes / s</Tag>
          </div>
        </In>
      </Abs>
      <Center top={1100}>
        <In at={A("gtx") - 0.15}>
          <Pill size={36} color={K.green}>en una GTX 1050</Pill>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 21. "Y esto va cada vez más rápido. En julio, KytyPS5 sacaba 2 o 3 versiones al día, desde septiembre más de 7."
const S21: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tJ = A("julio");
  const tS = A("septiembre");
  const bars = [2, 3, 2, 3, 3, 2, 7, 8, 7, 9, 8, 7];
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("rapido") - 0.6}>
          <Big size={92}>
            cada vez más <span style={{ color: K.teal }}>rápido</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 560, left: 90, width: 900, height: 420, display: "flex", alignItems: "flex-end", gap: 18 }}>
        {bars.map((b, i) => {
          const late = i >= 6;
          const p = sp((late ? tS : tJ) - 0.1 + (i % 6) * 0.08, 200, 15);
          return <div key={i} style={{ flex: 1, height: b * 42 * p, borderRadius: 10, background: late ? K.teal : K.violet, boxShadow: late ? `0 0 30px ${K.teal}88` : undefined }} />;
        })}
      </Abs>
      <Abs style={{ top: 1000, left: 90, width: 900, display: "flex", justifyContent: "space-between" }}>
        <In at={tJ - 0.1}>
          <div>
            <Tag size={26} color={K.dim}>julio</Tag>
            <Big size={70} color={K.violet}>2–3/día</Big>
          </div>
        </In>
        <In at={tS - 0.1}>
          <div style={{ textAlign: "right" }}>
            <Tag size={26} color={K.dim}>desde septiembre</Tag>
            <Big size={70} color={K.teal}>+7/día</Big>
          </div>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 22. "Ya son más de 80 personas trabajando en él."
const S22: React.FC = () => {
  const { t } = useT();
  const t80 = A("80");
  const n = Math.round(80 * ease(t, t80 - 0.5, 1.0));
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={t80 - 0.3}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <Big size={200} color={K.teal}>+{n}</Big>
            <Big size={60}>personas</Big>
          </div>
        </In>
      </Center>
      <Abs style={{ top: 620, left: 90, width: 900, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
        {Array.from({ length: 80 }).map((_, i) => (
          <div key={i} style={{ width: 62, height: 62, borderRadius: 31, background: `hsl(${(i * 53) % 360}, 60%, 55%)`, opacity: i < n ? 1 : 0.06, transform: `scale(${i < n ? 1 : 0.6})`, border: "3px solid #0B0D12" }} />
        ))}
      </Abs>
    </AbsoluteFill>
  );
};

// 23. "Eso sí, ninguno te da juegos, necesitas los tuyos, copiados de tu propia PS5 legalmente."
const S23: React.FC = () => {
  const { t } = useT();
  const tC = A("copiados");
  const p = ease(t, tC, A("legalmente") - tC + 0.2, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 70 }}>
        <In at={A("ninguno") - 0.2}>
          <div style={{ width: 940, padding: "26px 32px", borderRadius: 24, background: "rgba(139,124,255,0.12)", border: `2px solid ${K.violet}`, boxSizing: "border-box", fontFamily: SANS, color: K.text }}>
            <div style={{ fontWeight: 800, fontSize: 30, color: K.violet }}>Importante</div>
            <div style={{ fontSize: 34, lineHeight: 1.4, marginTop: 8 }}>
              El proyecto <span style={{ background: `rgba(255,181,71,${0.8 * ease(t, A("da") - 0.1, 0.3)})`, color: t > A("da") ? K.bg : K.text, borderRadius: 6, padding: "0 6px" }}>no distribuye juegos</span>. Usa solo copias obtenidas legalmente.
            </div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 720, left: 110 }}>
        <In at={A("necesitas") - 0.2}>
          <Console w={180} />
        </In>
      </Abs>
      <Abs style={{ top: 840, left: 340 }}>
        <In at={tC - 0.2}>
          <Arrow w={160} p={clamp01(p * 3)} color={K.amber} />
        </In>
      </Abs>
      <Abs style={{ top: 760, left: 540 }}>
        <In at={tC - 0.1}>
          <div style={{ width: 420, padding: 26, borderRadius: 22, background: K.panel, border: `2px solid ${K.line}`, fontFamily: SANS, color: K.text, boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 80, height: 62, borderRadius: 8, background: "linear-gradient(180deg, #FFD36B, #E8A93A)" }} />
              <div>
                <div style={{ fontWeight: 800, fontSize: 30 }}>Tus juegos</div>
                <div style={{ fontWeight: 500, fontSize: 22, color: K.dim }}>copiando de tu PS5</div>
              </div>
            </div>
            <div style={{ marginTop: 18, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 7, background: K.green }} />
            </div>
            <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 22, color: K.green }}>{Math.round(p * 100)}%</div>
          </div>
        </In>
      </Abs>
      <Center top={1110}>
        <Stamp at={A("legalmente") + 0.1} color={K.green} size={60} rot={-4}>legalmente</Stamp>
      </Center>
    </AbsoluteFill>
  );
};

// 24. "Mándale este vídeo a tu amigo cabezón que no se va a comprar la Play,"
const FRIENDS = ["mario", "lucía", "dani", "sara"];
const S24: React.FC = () => {
  const { t } = useT();
  const tA = A("amigo");
  const sel = t > A("cabezon") - 0.1;
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={A("mandale") - 0.15}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Avatar size={80} mascot />
            <Pill size={38}>mándaselo</Pill>
          </div>
        </In>
      </Center>
      <Abs style={{ top: 520, left: 90 }}>
        <In at={tA - 0.3}>
          <div style={{ width: 900, borderRadius: 34, background: "#1A1D24", border: `2px solid ${K.line}`, padding: "30px 30px 36px", boxSizing: "border-box" }}>
            <div style={{ height: 70, borderRadius: 18, background: "rgba(255,255,255,0.06)", fontFamily: SANS, fontSize: 28, color: K.dim, display: "flex", alignItems: "center", paddingLeft: 24 }}>Buscar</div>
            <div style={{ display: "flex", justifyContent: "space-around", marginTop: 34 }}>
              {FRIENDS.map((f, i) => (
                <div key={f} style={{ textAlign: "center", position: "relative" }}>
                  <div style={{ width: 150, height: 150, borderRadius: 75, background: `linear-gradient(135deg, hsl(${i * 70 + 20}, 60%, 60%), hsl(${i * 70 + 60}, 60%, 35%))`, boxShadow: sel && i === 2 ? `0 0 0 6px ${K.blue}` : undefined }} />
                  {sel && i === 2 ? <Badge kind="ok" size={50} style={{ position: "absolute", right: 0, top: 104, background: K.blue }} /> : null}
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: K.text, marginTop: 12 }}>{f}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 34, height: 86, borderRadius: 18, background: sel ? K.blue : "rgba(255,255,255,0.08)", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: K.text, display: "flex", alignItems: "center", justifyContent: "center" }}>Enviar</div>
          </div>
        </In>
      </Abs>
      <Center top={1080}>
        <In at={A("play") - 0.2}>
          <Tag size={30} color={K.amber}>para el que no se compra la Play</Tag>
        </In>
      </Center>
    </AbsoluteFill>
  );
};

// 25. "y comenta "PS5" que te paso las dos páginas oficiales de GitHub."
const S25: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const tC = A("comenta");
  const tP = A("ps5", 5);
  const tDm = A("paginas") - 0.2;
  const dm = sp(tDm, 180, 15);
  return (
    <AbsoluteFill>
      <Center top={330}>
        <In at={tC - 0.15}>
          <Big size={92}>
            comenta <span style={{ color: K.teal }}>"PS5"</span>
          </Big>
        </In>
      </Center>
      <Abs style={{ top: 500, left: 90 }}>
        <In at={tC - 0.1}>
          <div style={{ width: 900, borderRadius: 30, background: "#1A1D24", border: `2px solid ${K.line}`, padding: "24px 30px", boxSizing: "border-box", fontFamily: SANS, color: K.text }}>
            <div style={{ textAlign: "center", fontWeight: 800, fontSize: 30 }}>Comentarios</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24 }}>
              <div style={{ width: 60, height: 60, borderRadius: 30, background: "linear-gradient(135deg, #F7A35C, #C5426B)" }} />
              <div style={{ flex: 1, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.07)", display: "flex", alignItems: "center", paddingLeft: 24, fontSize: 34, fontWeight: 700 }}>
                {typed("PS5", t, tP - 0.1, 8)}
                {t < tP + 0.6 ? <span style={{ opacity: Math.floor(t * 3) % 2 }}>|</span> : null}
              </div>
              <div style={{ width: 60, height: 60, borderRadius: 30, background: t > tP + 0.4 ? K.blue : "rgba(255,255,255,0.1)" }} />
            </div>
          </div>
        </In>
      </Abs>
      {t > tDm ? (
        <Abs style={{ top: 760, left: 90, transform: `translateY(${(1 - dm) * 200}px)`, opacity: clamp01(dm * 2) }}>
          <div style={{ width: 900, borderRadius: 30, background: "#121419", border: `2px solid ${K.teal}55`, padding: "24px 30px", boxSizing: "border-box", fontFamily: SANS, color: K.text, boxShadow: `0 0 60px ${K.teal}22` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Avatar size={64} mascot />
              <div style={{ fontWeight: 800, fontSize: 30 }}>noticiasde.ia</div>
            </div>
            {[
              ["KytyPS5 / KytyPS5", "github.com/KytyPS5/KytyPS5"],
              ["boykopovar / AnyPS5", "github.com/boykopovar/AnyPS5"],
            ].map(([a, b], i) => (
              <div key={a} style={{ marginTop: 18, padding: "16px 22px", borderRadius: 18, background: "rgba(255,255,255,0.06)", opacity: clamp01((t - A("github") + 0.3 - i * 0.2) * 4) }}>
                <div style={{ fontWeight: 800, fontSize: 30 }}>{a}</div>
                <div style={{ fontFamily: MONO, fontSize: 22, color: K.teal, marginTop: 4 }}>{b}</div>
              </div>
            ))}
          </div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 26. "Sígueme en noticiasde.ia."
const S26: React.FC = () => {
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
  { C: S2, from: A("asi") - 0.2 },
  { C: S3, from: A("gta") - 0.25 },
  { C: S4, from: A("otro") - 0.3 },
  { C: S5, from: A("pero") - 0.3 },
  { C: S6, from: A("ps3") - 0.4 },
  { C: S7, from: A("usa") - 0.6 },
  { C: S8, from: A("casi") - 0.4 },
  { C: S9, from: A("falta") - 0.6 },
  { C: S10, from: A("pc", 3) - 0.4 },
  { C: S11, from: A("kytyps5", 1) - 0.3 },
  { C: S12, from: A("graficos") - 0.3 },
  { C: S13, from: A("kytyps5", 3) - 0.3 },
  { C: S14, from: A("funciona", 1) - 0.5 },
  { C: S15, from: A("silent", 1) - 0.3 },
  { C: S16, from: A("todavia") - 0.3 },
  { C: S17, from: A("anyps5") - 0.3 },
  { C: S18, from: A("sin") - 0.3 },
  { C: S19, from: A("eso", 1) - 0.3 },
  { C: S20, from: A("momento") - 0.3 },
  { C: S21, from: A("esto", 2) - 0.3 },
  { C: S22, from: A("ya", 2) - 0.2 },
  { C: S23, from: A("eso", 2) - 0.3 },
  { C: S24, from: A("mandale") - 0.3 },
  { C: S25, from: A("comenta") - 0.3 },
  { C: S26, from: A("sigueme") - 0.25, caps: false },
];

export const PS5Reel: React.FC = () => <MotionReel scenes={SCENES} timing={timing} tint={PSB} audio={<Audio src={staticFile("mix/ps5.wav")} />} />;

// Miniatura 1080x1920: titular grande en el centro, libres ~250 px arriba y ~400 px abajo
export const PS5Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${PSB}44, transparent 55%)` }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.035) 1.5px, transparent 1.5px)", backgroundSize: "54px 54px" }} />
    <Abs style={{ top: 290, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
        <Avatar size={74} mascot />
        <Pill size={40}>código abierto</Pill>
      </div>
    </Abs>
    <Abs style={{ top: 430, left: 150 }}>
      <Console w={240} code={0.4} />
    </Abs>
    <Abs style={{ top: 520, left: 450 }}>
      <Monitor w={500}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
          {GAMES.map((g, i) => (
            <GameCase key={i} {...g} w={120} />
          ))}
        </div>
      </Monitor>
    </Abs>
    <Abs style={{ top: 1040, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: 0.95, letterSpacing: -6, color: K.text, textShadow: "0 10px 50px rgba(0,0,0,0.9)" }}>
        PS5 EN
        <br />
        <span style={{ color: K.teal, fontSize: 210, textShadow: `0 0 60px ${K.teal}AA` }}>TU PC</span>
      </div>
    </Abs>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))" }} />
  </AbsoluteFill>
);
