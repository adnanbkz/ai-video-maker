// Reel "Protege tu Claude con este guardián" (NVIDIA SkillSpector). Primer vídeo con la cara de Adnan:
// su grabación de fondo (cortada y a 1,1×), título fijo arriba, subtítulos de sus palabras reales,
// pegatinas, logos, paneles motion graphics y la mascota en 3D (src/kit/mascota3d.tsx).
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, staticFile } from "remotion";
import timing from "../skillspector.timing.json";
import { Abs, Captions, FollowPhone, K, MONO, SANS, Timing, clamp01, ease, makeA, typed, useSp, useT, Window } from "../kit/motion";
import { Gesto3D, Mascota3D } from "../kit/mascota3d";

const T = timing as Timing;
const A = makeA(T.words);
export const VOICE_END = T.duration;
export const DURATION = T.duration + 2.6; // + cierre con el móvil "Seguir"

// cortes de la grabación (tiempo ya recortado): en cada uno cambia el encuadre para tapar el salto
const CUTS = [0, 3.66, 9.73, 13.99, 16.47, 20.46, 25.76, 31.73, 37.21, 40.0, 44.88];

// ---------- fondo: la grabación de Adnan ----------
const Footage: React.FC = () => {
  const { t } = useT();
  const k = CUTS.reduce((a, c, i) => (t >= c ? i : a), 0);
  const zoomed = k % 2 === 1;
  const local = t - CUTS[k];
  const s = (zoomed ? 1.14 : 1.02) + local * 0.006;
  const end = clamp01((t - VOICE_END) / 0.4);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 40%", filter: `brightness(${1.12 - end * 0.6}) contrast(1.06) saturate(1.05) blur(${end * 10}px)` }}>
        <OffthreadVideo src={staticFile("video/skillspector.mp4")} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
      {/* viñeta suave para que se lean los textos */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------
const pop = (sp: ReturnType<typeof useSp>, t: number, at: number, until: number) => {
  const p = sp(at, 260, 13);
  const out = ease(t, until, 0.18);
  return { s: p * (1 - out), o: clamp01(p * 4) * (1 - out), show: t >= at - 0.05 && t < until + 0.2 };
};

// pegatina blanca con texto negro (como la referencia)
const Sticker: React.FC<{ at: number; until: number; x: number; y: number; children: React.ReactNode; color?: string; bg?: string; size?: number; rot?: number }> = ({ at, until, x, y, children, color = "#0B0D12", bg = "#FFFFFF", size = 54, rot = -3 }) => {
  const { t } = useT();
  const sp = useSp();
  const { s, o, show } = pop(sp, t, at, until);
  if (!show) return null;
  return (
    <Abs style={{ left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: o }}>
      <div style={{ background: bg, color, fontFamily: SANS, fontWeight: 900, fontSize: size, padding: "8px 22px", borderRadius: 14, whiteSpace: "nowrap", boxShadow: "0 12px 40px rgba(0,0,0,0.5)", letterSpacing: -0.5 }}>{children}</div>
    </Abs>
  );
};

const Logo: React.FC<{ at: number; until: number; x: number; y: number; children: React.ReactNode }> = ({ at, until, x, y, children }) => {
  const { t } = useT();
  const sp = useSp();
  const { s, o, show } = pop(sp, t, at, until);
  if (!show) return null;
  const wob = Math.sin((t - at) * 5) * 3 * clamp01(1 - (t - at));
  return <Abs style={{ left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${wob}deg)`, opacity: o, filter: "drop-shadow(0 16px 40px rgba(0,0,0,0.55))" }}>{children}</Abs>;
};

const InstaIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <radialGradient id="ig" cx="30%" cy="107%" r="150%">
        <stop offset="0" stopColor="#fdf497" />
        <stop offset="0.05" stopColor="#fdf497" />
        <stop offset="0.45" stopColor="#fd5949" />
        <stop offset="0.6" stopColor="#d6249f" />
        <stop offset="0.9" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" rx="24" fill="url(#ig)" />
    <rect x="22" y="22" width="56" height="56" rx="17" fill="none" stroke="#fff" strokeWidth="7" />
    <circle cx="50" cy="50" r="13" fill="none" stroke="#fff" strokeWidth="7" />
    <circle cx="68" cy="32" r="4.5" fill="#fff" />
  </svg>
);

const GitHubBadge: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#0D1117", border: "2px solid #30363D", borderRadius: 18, padding: "12px 24px", fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#F0F6FC" }}>
    <svg width="48" height="48" viewBox="0 0 24 24" fill="#F0F6FC">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
    GitHub
  </div>
);

const NvidiaBadge: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, background: "#000", borderRadius: 18, padding: "14px 28px", border: "3px solid #76B900" }}>
    <div style={{ width: 54, height: 40, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", border: "8px solid #76B900", boxSizing: "border-box" }} />
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff", letterSpacing: 2 }}>NVIDIA</div>
  </div>
);

// ---------- paneles ----------
const Panel: React.FC<{ from: number; to: number; top: number; children: React.ReactNode; w?: number }> = ({ from, to, top, children, w = 920 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const p = sp(from, 170, 16);
  const out = ease(t, to, 0.25);
  return (
    <Abs style={{ top, left: (1080 - w) / 2, width: w, transform: `translateY(${(1 - p) * 120 + out * 80}px) scale(${0.92 + 0.08 * p})`, opacity: clamp01(p * 3) * (1 - out), filter: `blur(${(1 - p) * 8 + out * 10}px)` }}>
      {children}
    </Abs>
  );
};

const StatCard: React.FC = () => {
  const { t } = useT();
  const t0 = A("estudio");
  const n = Math.round(31132 * ease(t, A("31.000"), 0.9));
  const pV = ease(t, A("cuatro"), 0.8);
  const pM = ease(t, A("5"), 0.8);
  const bar = (label: string, pct: number, p: number, color: string, at: number) => (
    <div style={{ marginTop: 26, opacity: clamp01((t - at + 0.1) * 5) }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: K.text }}>
        <span>{label}</span>
        <span style={{ color }}>{(pct * p).toFixed(1).replace(".", ",")} %</span>
      </div>
      <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,0.1)", marginTop: 10, overflow: "hidden" }}>
        <div style={{ width: `${pct * p}%`, height: "100%", background: color, borderRadius: 13, boxShadow: `0 0 24px ${color}` }} />
      </div>
    </div>
  );
  return (
    <Panel from={t0} to={A("Y", 4) - 0.1} top={1130}>
      <div style={{ background: "rgba(10,12,18,0.86)", border: `2px solid ${K.line}`, borderRadius: 34, padding: "32px 40px", backdropFilter: "blur(12px)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: K.dim, letterSpacing: 2 }}>ESTUDIO · SKILLS DE AGENTES IA</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: K.text, letterSpacing: -2, lineHeight: 1.05 }}>
          {n.toLocaleString("es-ES")} <span style={{ fontSize: 40, color: K.dim, fontWeight: 700 }}>skills</span>
        </div>
        {bar("Con alguna vulnerabilidad", 26.1, pV, K.amber, A("cuatro"))}
        {bar("Probablemente maliciosas", 5.2, pM, K.red, A("5"))}
      </div>
    </Panel>
  );
};

const RepoCard: React.FC = () => {
  const { t } = useT();
  const cats = [
    ["Prompt injection", A("revisar")],
    ["Robo de datos", A("revisar") + 0.4],
    ["Supply chain", A("vulnerabilidades")],
    ["Malware", A("seguras") - 0.2],
  ] as const;
  return (
    <Panel from={A("SkillSpector") - 0.1} to={A("Yo") - 0.1} top={1130}>
      <div style={{ background: "#0D1117", border: "2px solid #30363D", borderRadius: 30, padding: "30px 36px", boxShadow: "0 30px 90px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 34, color: "#9198A1" }}>
          <svg width="34" height="34" viewBox="0 0 16 16" fill="#9198A1"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.06 1.06A2.5 2.5 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.5 2.5 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.09a.25.25 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z" /></svg>
          <span>NVIDIA /</span>
          <span style={{ color: "#4493F8", fontWeight: 800 }}>skillspector</span>
          <span style={{ marginLeft: "auto", fontSize: 24, border: "2px solid #30363D", borderRadius: 30, padding: "2px 16px" }}>Public</span>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: "#F0F6FC", marginTop: 18, lineHeight: 1.3 }}>Escáner de seguridad para skills de agentes IA</div>
        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          {["Gratis", "Código abierto", "Apache-2.0"].map((x) => (
            <span key={x} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#3FB950", background: "rgba(63,185,80,0.12)", border: "1px solid rgba(63,185,80,0.4)", borderRadius: 20, padding: "4px 16px" }}>{x}</span>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 22 }}>
          {cats.map(([c, at]) => {
            const p = ease(t, at, 0.3);
            return (
              <span key={c} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: K.red, background: "rgba(255,92,108,0.12)", border: `2px solid ${K.red}66`, borderRadius: 14, padding: "6px 16px", opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
                ⚠ {c}
              </span>
            );
          })}
        </div>
      </div>
    </Panel>
  );
};

const GuardTerminal: React.FC = () => {
  const { t } = useT();
  const t0 = A("cada", 1);
  const tScan = A("revisar", 1);
  const tFound = A("raro");
  const tStop = A("frena");
  const tAsk = A("pregunta");
  const cmd = "git clone github.com/random/skill";
  const prog = ease(t, tScan, tFound - tScan, (x) => x);
  const line = (show: boolean, c: React.ReactNode) => (show ? <div style={{ marginTop: 12 }}>{c}</div> : null);
  const stamp = ease(t, tStop, 0.25);
  return (
    <Panel from={t0 - 0.1} to={A("Y", 7) - 0.1} top={1110} w={960}>
      <div style={{ position: "relative" }}>
        <Window title="claude code · ~/proyecto" w={960} h={340} accent={K.teal}>
          <div style={{ fontFamily: MONO, fontSize: 30, color: K.text, lineHeight: 1.35 }}>
            <div>
              <span style={{ color: K.teal }}>❯ </span>
              {typed(cmd, t, t0 + 0.1, 30)}
            </div>
            {line(t >= tScan - 0.3, <span style={{ color: K.tealSoft }}>🛡 SkillSpector escaneando… {Math.round(prog * 100)} %</span>)}
            {line(
              t >= tScan - 0.3,
              <div style={{ height: 14, borderRadius: 7, background: "rgba(255,255,255,0.1)" }}>
                <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 7, background: t >= tFound ? K.red : K.teal }} />
              </div>,
            )}
            {line(t >= tFound, <span style={{ color: K.red, fontWeight: 800 }}>CRITICAL · score 87/100</span>)}
            {line(t >= A("grave"), <span style={{ color: K.amber }}>• prompt injection  • robo de datos</span>)}
            {line(t >= tAsk, <span style={{ color: K.text, fontWeight: 800 }}>¿Instalar de todos modos? <span style={{ color: K.teal }}>[s/N]</span></span>)}
          </div>
        </Window>
        {t >= tStop - 0.05 && (
          <div style={{ position: "absolute", right: 30, top: 70, transform: `rotate(-12deg) scale(${1.6 - 0.6 * stamp})`, opacity: stamp, border: `8px solid ${K.red}`, color: K.red, fontFamily: SANS, fontWeight: 900, fontSize: 64, padding: "4px 24px", borderRadius: 16, background: "rgba(10,0,0,0.6)", letterSpacing: 2 }}>
            BLOQUEADO
          </div>
        )}
      </div>
    </Panel>
  );
};

const PROMPT = `Configura NVIDIA SkillSpector como un guardia que revise cualquier repo de GitHub antes de que entre a mi computadora.
0. Si no lo tengo, instálalo con: uv tool install git+https://github.com/NVIDIA/skillspector.git
1. Crea un script en ~/.claude/hooks/skillspector-guard.sh y regístralo como hook PreToolUse…
2. El script solo actúa si el comando es: git clone, gh repo clone, npx skills add, claude mcp add…
3. Saca el link de GitHub del comando y corre: skillspector scan [link] --no-llm -f json…
4. LOW: deja pasar. MEDIUM: aviso. HIGH o CRITICAL: permissionDecision "ask"…`;

const PromptCard: React.FC = () => {
  const { t } = useT();
  const t0 = A("mando");
  return (
    <Panel from={t0} to={A("coméntame") - 0.1} top={1110} w={940}>
      <Window title="prompt-guardian.txt" w={940} h={340} accent={K.violet}>
        <div style={{ fontFamily: MONO, fontSize: 22, color: K.text, lineHeight: 1.45, whiteSpace: "pre-wrap" }}>{typed(PROMPT, t, t0 + 0.1, 180)}</div>
      </Window>
    </Panel>
  );
};

const Cta: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const at = A("coméntame");
  if (t < at - 0.05 || t > VOICE_END + 0.2) return null;
  const p = sp(at, 220, 12);
  const pulse = 1 + 0.03 * Math.sin((t - at) * 10);
  return (
    <Abs style={{ top: 1300, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${p * pulse})`, opacity: clamp01(p * 3) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: "#fff", borderRadius: 40, padding: "22px 40px", boxShadow: `0 20px 80px rgba(0,0,0,0.6), 0 0 60px ${K.teal}66` }}>
        <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="#0B0D12" strokeWidth="2.2" strokeLinejoin="round"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.55L3.5 20.5l1.45-4.6A8.5 8.5 0 1 1 20.5 11.5Z" /></svg>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#0B0D12" }}>
          Comenta <span style={{ color: "#fff", background: K.teal, borderRadius: 14, padding: "0 14px" }}>GUARDIAN</span>
        </div>
      </div>
    </Abs>
  );
};

// ---------- título fijo (como la referencia) ----------
const Title: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 200, 15);
  const out = ease(t, VOICE_END, 0.3);
  return (
    <Abs style={{ top: 255, left: 0, right: 0, textAlign: "center", transform: `translateY(${(1 - p) * -40}px)`, opacity: clamp01(p * 3) * (1 - out) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 66, lineHeight: 1.12, color: "#fff", letterSpacing: -1, textShadow: "0 4px 18px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)" }}>
        Protege tu Claude
        <br />
        con este <span style={{ color: K.teal }}>guardián</span>
      </div>
    </Abs>
  );
};

// ---------- mascota 3D: entra, explica y se va según lo que dice Adnan ----------
type Beat = { from: number; to: number; g: Gesto3D; x: number; y: number; size: number; escudo?: boolean; giro?: number };
const useBeats = (): Beat[] => [
  { from: 0.15, to: A("y") - 0.1, g: "wave", x: 230, y: 760, size: 480, giro: 0.4 },
  { from: A("algo"), to: A("Y", 2) - 0.05, g: "stop", x: 230, y: 760, size: 480, giro: 0.4 },
  { from: A("estudio"), to: A("NVIDIA") - 0.2, g: "point", x: 230, y: 760, size: 480, giro: 0.4 },
  { from: A("SkillSpector"), to: A("Yo") - 0.1, g: "thumbs", x: 230, y: 760, size: 480, giro: 0.4 },
  { from: A("GUARDIAN"), to: A("frena") - 0.05, g: "shield", x: 230, y: 760, size: 480, escudo: true, giro: 0.4 },
  { from: A("frena"), to: A("pregunta"), g: "stop", x: 230, y: 760, size: 480, escudo: true, giro: 0.4 },
  { from: A("pregunta"), to: A("Y", 7) - 0.05, g: "explain", x: 230, y: 760, size: 480, escudo: true, giro: 0.4 },
  { from: A("mando"), to: A("coméntame") - 0.05, g: "point", x: 230, y: 760, size: 480, giro: 0.4 },
  { from: A("coméntame"), to: VOICE_END - 0.05, g: "cheer", x: 230, y: 760, size: 480, giro: 0.4 },
  { from: VOICE_END + 0.2, to: DURATION + 1, g: "wave", x: 540, y: 1430, size: 520, giro: 0 },
];

const Mascot: React.FC = () => {
  const { t, frame, fps } = useT();
  const sp = useSp();
  const beats = useBeats();
  // la mascota se queda entre beats seguidos (si el hueco es corto) para no parpadear
  const i = beats.findIndex((b) => t >= b.from - 0.05 && t < b.to);
  if (i < 0) return null;
  const b = beats[i];
  const prevJoined = i > 0 && b.from - beats[i - 1].to < 0.6 && beats[i - 1].x === b.x;
  const nextJoined = i < beats.length - 1 && beats[i + 1].from - b.to < 0.6 && beats[i + 1].x === b.x;
  const inP = prevJoined ? 1 : sp(b.from, 220, 13);
  const outP = nextJoined ? 0 : ease(t, b.to - 0.2, 0.2);
  const entrada = Math.max(0.001, inP * (1 - outP));
  const boca = 0.35 + 0.25 * Math.abs(Math.sin(frame / 5));
  return (
    <Abs style={{ left: b.x - b.size / 2, top: b.y - b.size / 2 }}>
      <Mascota3D width={b.size} height={Math.round(b.size * 1.15)} gesto={b.g} escudo={b.escudo} boca={boca} giro={b.giro} entrada={entrada} />
    </Abs>
  );
};

const EndCard: React.FC = () => {
  const { t } = useT();
  if (t < VOICE_END) return null;
  return <FollowPhone tIn={VOICE_END + 0.05} tTap={VOICE_END + 1.4} top={430} />;
};

export const SkillSpectorReel: React.FC = () => {
  const { t } = useT();
  const fade = clamp01((DURATION - t) / 0.35);
  return (
    <AbsoluteFill style={{ background: "#000", opacity: fade }}>
      <Footage />
      <Title />
      {/* gancho */}
      <Logo at={A("Claude") - 0.05} until={A("hackear") - 0.05} x={540} y={1310}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#1A1410", border: "3px solid #D97757", borderRadius: 26, padding: "10px 30px 10px 14px" }}><Img src={staticFile("logos/claude_code.svg")} style={{ width: 120, height: 120 }} /><span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#F5E6DA", whiteSpace: "nowrap" }}>Claude Code</span></div>
      </Logo>
      <Sticker at={A("hackear")} until={A("y") - 0.1} x={540} y={1310} bg={K.red} color="#fff" size={68}>
        TE PUEDEN HACKEAR
      </Sticker>
      <Sticker at={A("skills")} until={A("algo") - 0.1} x={330} y={1240} rot={-5}>skills</Sticker>
      <Sticker at={A("MCPs")} until={A("algo") - 0.1} x={720} y={1240} rot={3}>MCPs</Sticker>
      <Logo at={A("GitHub")} until={A("algo") - 0.1} x={300} y={1380}>
        <GitHubBadge />
      </Logo>
      <Logo at={A("Instagram")} until={A("algo") - 0.1} x={780} y={1380}>
        <InstaIcon size={170} />
      </Logo>
      <Sticker at={A("gustar")} until={A("Y", 2) - 0.05} x={540} y={1310} bg="#0B0D12" color={K.red} size={58}>
        ⚠ y no te va a gustar
      </Sticker>
      <StatCard />
      <Logo at={A("NVIDIA") - 0.05} until={A("SkillSpector") - 0.15} x={540} y={1310}>
        <NvidiaBadge />
      </Logo>
      <RepoCard />
      <Sticker at={A("GUARDIAN") - 0.05} until={A("cada", 1) - 0.15} x={540} y={1310} bg={K.teal} color="#06070B" size={74}>
        🛡 GUARDIAN
      </Sticker>
      <GuardTerminal />
      <Sticker at={A("nada")} until={A("mando") - 0.1} x={540} y={1310} size={60}>
        Sin configurar nada
      </Sticker>
      <PromptCard />
      <Cta />
      {t < VOICE_END + 0.1 && <Captions words={T.words} top={1480} />}
      <Mascot />
      <EndCard />
      <Audio src={staticFile("mix/skillspector.wav")} />
    </AbsoluteFill>
  );
};

// miniatura (fotograma de Adnan + titular + mascota 3D)
export const SkillSpectorThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: "brightness(1.1) contrast(1.08) saturate(1.1)" }}>
      <Img src={staticFile("video/skillspector_thumb.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.1) 55%, rgba(0,0,0,0.85) 100%)" }} />
    <Abs style={{ top: 1240, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-block", background: K.red, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 64, padding: "6px 26px", borderRadius: 16, transform: "rotate(-3deg)" }}>TU CLAUDE EN PELIGRO</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 118, color: "#fff", lineHeight: 1.0, marginTop: 30, letterSpacing: -3, textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>
        ACTIVA EL
        <br />
        <span style={{ color: K.teal }}>GUARDIÁN</span>
      </div>
    </Abs>
    <Abs style={{ left: 10, top: 470 }}>
      <Mascota3D width={480} height={552} gesto="shield" escudo boca={0.6} giro={0.4} t={30} />
    </Abs>
  </AbsoluteFill>
);
