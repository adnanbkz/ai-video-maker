// Reel "¿Qué es el .md en el CLAUDE.md y el AGENTS.md?" (2026-12-21/22). Voz IA Emilio (tomas por frase).
// Mismo mundo que el reel del wifi v3: estudio oscuro, plastilina mate, rejilla cálida. El presentador es el
// agente-terminal de plastilina (CodeBot), porque el vídeo va de lo que lee tu agente.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useT } from "../kit/motion";
import { StudioSky, StudioFloor, CodeBot, GestoBot } from "../wifi/escena2";
import timingJson from "../md-agentes.timing.json";
import envJson from "../md-agentes.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.0;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  claudemd: A("claude.md", 0),
  agentsmd: A("agents.md"),
  es: A("es", 1),
  markdown: A("markdown", 0),
  son: A("son", 0),
  reglas: A("reglas"),
  agente: A("agente", 0),
  lee: A("lee"),
  tocar: A("tocar"),
  uno: A("uno"),
  claude1: A("claude", 0),
  otro: A("otro"),
  cualquier: A("cualquier"),
  y2: A("y", 3),
  word: A("word"),
  por3: A("por", 2),
  tres: A("tres"),
  tu: A("tú", 1),
  maquina: A("máquina"),
  almohadilla: A("almohadilla"),
  titulo: A("título"),
  la: A("la", 1),
  criado: A("criado"),
  github: A("github"),
  tercera: A("tercera"),
  dinero: A("dinero"),
  en1: A("en", 2),
  prueba: A("prueba"),
  json: A("json"),
  tokens: A("tokens"),
  md2: A("markdown", 1),
  ocho: A("8.000"),
  mitad: A("mitad"),
  mas: A("más"),
  codigo: A("código"),
  pagas: A("pagas"),
  esas: A("esas"),
  letras: A("letras"),
  idioma: A("idioma"),
  habl: A("habláis"),
  comenta: A("comenta"),
  plantilla: A("plantilla"),
  paso: A("paso"),
  end: timing.words[timing.words.length - 1].end,
};

export const C = {
  claude: "#D97757",
  orange: "#FF8A3D",
  cream: "#F3E7D7",
  green: "#3FD98A",
  red: "#FF5A4E",
  yellow: "#FFC94A",
  blue: "#3D7BFF",
  cyan: "#3FD6E6",
  ink: "#1B1412",
};

// fases
const PH = {
  hook: [0, T.es - 0.05],
  md: [T.es - 0.05, T.son - 0.05],
  rules: [T.son - 0.05, T.uno - 0.05],
  two: [T.uno - 0.05, T.y2 - 0.05],
  word: [T.y2 - 0.05, T.tu - 0.05],
  r1: [T.tu - 0.05, T.la - 0.05],
  r2: [T.la - 0.05, T.tercera - 0.12],
  r3: [T.tercera - 0.12, T.en1 - 0.05],
  towers: [T.en1 - 0.05, T.mas + 0.25],
  ctx: [T.mas + 0.25, T.esas - 0.05],
  back: [T.esas - 0.05, T.comenta - 0.05],
  cta: [T.comenta - 0.05, 999],
} as const;
type PhK = keyof typeof PH;
const inPh = (t: number, k: PhK) => t >= PH[k][0] && t < PH[k][1];

const pop = (t: number, tin: number, tout: number, d = 0.28) => Math.min(ease(t, tin, d), 1 - ease(t, tout - 0.2, 0.2));

// ================= 3D =================
const softBox = (w: number, h: number, d: number, r: number) => {
  const sh = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  sh.moveTo(x + r, y);
  sh.lineTo(x + w - r, y);
  sh.quadraticCurveTo(x + w, y, x + w, y + r);
  sh.lineTo(x + w, y + h - r);
  sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  sh.lineTo(x + r, y + h);
  sh.quadraticCurveTo(x, y + h, x, y + h - r);
  sh.lineTo(x, y + r);
  sh.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.01, d - r), bevelEnabled: true, bevelThickness: r / 2, bevelSize: r / 2, bevelSegments: 5, curveSegments: 10 });
  g.center();
  return g;
};
const clay = (c: string, ei = 0, em = "#000000") => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0, emissive: em, emissiveIntensity: ei });

// Portada del documento (textura de canvas): nombre del archivo arriba con ".md" en caja + líneas de Markdown
type DocSpec = { name: string; ext: string; lines: string[]; accent: string; paper: string; ink: string };
const docTexture = (s: DocSpec) => {
  const W = 512, H = 700;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  g.fillStyle = s.paper;
  g.fillRect(0, 0, W, H);
  // esquina doblada
  g.fillStyle = "rgba(0,0,0,0.08)";
  g.beginPath();
  g.moveTo(W - 90, 0);
  g.lineTo(W, 90);
  g.lineTo(W - 90, 90);
  g.closePath();
  g.fill();
  // nombre
  g.font = "800 62px 'JetBrains Mono'";
  g.textBaseline = "alphabetic";
  const nameW = g.measureText(s.name).width;
  const extW = g.measureText(s.ext).width;
  const total = nameW + extW + 18;
  const x0 = (W - total) / 2;
  g.fillStyle = s.ink;
  g.fillText(s.name, x0, 150);
  // caja de la extensión
  const ex = x0 + nameW + 10;
  g.fillStyle = s.accent;
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  rr(ex - 8, 92, extW + 16, 78, 14);
  g.fill();
  g.fillStyle = "#FFFFFF";
  g.fillText(s.ext, ex, 150);
  // separador
  g.fillStyle = "rgba(0,0,0,0.12)";
  g.fillRect(48, 205, W - 96, 4);
  // líneas
  s.lines.forEach((ln, i) => {
    const y = 285 + i * 72;
    if (ln.startsWith("#")) {
      g.font = "800 46px 'JetBrains Mono'";
      g.fillStyle = s.accent;
      g.fillText("#", 56, y);
      g.fillStyle = s.ink;
      g.fillText(ln.replace(/^#+\s*/, ""), 100, y);
    } else if (ln === "~") {
      g.fillStyle = "rgba(0,0,0,0.16)";
      rr(56, y - 30, 280 + ((i * 97) % 110), 22, 11);
      g.fill();
    } else {
      g.font = "700 38px 'JetBrains Mono'";
      g.fillStyle = s.accent;
      g.fillText("-", 60, y);
      g.fillStyle = s.ink;
      g.fillText(ln.replace(/^-\s*/, ""), 98, y);
    }
  });
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};

const Doc3D: React.FC<{ spec: DocSpec; position: [number, number, number]; rot?: [number, number, number]; s?: number; body?: string }> = ({ spec, position, rot = [0, 0, 0], s = 1, body = "#E9DCCB" }) => {
  const geo = useMemo(() => softBox(2.2, 3.0, 0.22, 0.14), []);
  const mat = useMemo(() => clay(body), [body]);
  const tex = useMemo(() => docTexture(spec), [spec]);
  if (s <= 0.001) return null;
  return (
    <group position={position} rotation={rot} scale={s}>
      <mesh geometry={geo} material={mat} />
      <mesh position={[0, 0, 0.125]}>
        <planeGeometry args={[2.02, 2.76]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
    </group>
  );
};

const DOC_MD: DocSpec = { name: "", ext: ".md", lines: ["# Proyecto", "~", "~", "# Reglas", "~", "~"], accent: C.claude, paper: "#FBF3E8", ink: C.ink };
const DOC_CLAUDE: DocSpec = { name: "CLAUDE", ext: ".md", lines: ["# Comandos", "- npm test", "# Reglas", "- no tocar main", "~"], accent: C.claude, paper: "#FBF3E8", ink: C.ink };
const DOC_AGENTS: DocSpec = { name: "AGENTS", ext: ".md", lines: ["# Setup", "- npm install", "# Estilo", "- tests siempre", "~"], accent: "#2FA38A", paper: "#F1F6F2", ink: C.ink };
const DOC_WORD: DocSpec = { name: "reglas", ext: ".docx", lines: ["~", "~", "~", "~", "~", "~"], accent: C.blue, paper: "#EEF3FF", ink: "#1A2440" };
const DOC_README: DocSpec = { name: "README", ext: ".md", lines: ["# Instalar", "~", "# Uso", "~", "~"], accent: "#6E7681", paper: "#F6F2EC", ink: C.ink };

// torres de tokens: bloques de plastilina apilados
const Tower: React.FC<{ h: number; color: string; x: number; t: number }> = ({ h, color, x, t }) => {
  const blk = useMemo(() => softBox(1.5, 0.3, 1.5, 0.1), []);
  const m = useMemo(() => clay(color), [color]);
  const n = Math.ceil(h / 0.32);
  return (
    <group position={[x, 1.75, 0]}>
      {Array.from({ length: n }).map((_, i) => {
        const y = i * 0.32 + 0.15;
        const sc = clamp01((h - i * 0.32) / 0.32);
        if (sc <= 0) return null;
        return <mesh key={i} geometry={blk} material={m} position={[Math.sin(i * 1.7 + t * 0.6) * 0.02, y, 0]} scale={[1, sc, 1]} />;
      })}
    </group>
  );
};

const Pedestal: React.FC = () => {
  const g = useMemo(() => softBox(4.4, 0.3, 1.8, 0.12), []);
  const m = useMemo(() => clay("#3A2D29"), []);
  return <mesh geometry={g} material={m} position={[0, 1.6, 0]} />;
};

// cámara: siempre en movimiento
const camFor = (t: number): { pos: [number, number, number]; look: [number, number, number] } => {
  const sw = Math.sin(t * 0.55) * 0.35;
  const breathe = Math.sin(t * 0.3) * 0.15;
  if (inPh(t, "back")) {
    const k = ease(t, PH.back[0], 3.5);
    return { pos: [sw * 0.4, 3.1, 11.2 - k * 1.0], look: [0, 2.85, 0] };
  }
  const local = t - Math.floor(t / 5) * 5;
  return { pos: [sw + breathe, 3.05, 10.6 - local * 0.08], look: [0, 2.75, 0] };
};

const CamRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camFor(t);
    camera.position.set(...c.pos);
    camera.lookAt(...c.look);
    camera.updateProjectionMatrix();
  });
  return null;
};

const gestureAt = (t: number): GestoBot => {
  if (t > T.comenta) return "point";
  if (t > T.mitad && t < T.mas + 0.3) return "cheer";
  if (t > T.tocar - 0.1 && t < T.uno) return "stop";
  if (t > T.word - 0.2 && t < T.por3) return "stop";
  if (t > T.lee - 0.2 && t < T.tocar) return "point";
  if (t > T.pagas && t < T.esas) return "thumbs";
  if (t > T.es && t < T.son) return "wave";
  return "explain";
};

export const World: React.FC<{ t: number; boca: number }> = ({ t, boca }) => {
  const botIn = clamp01((t - 0.9) / 0.4);
  // documentos del gancho
  const hook = inPh(t, "hook") || inPh(t, "md");
  const back = inPh(t, "back");
  const mdS = hook ? 1 - ease(t, PH.md[1] - 0.3, 0.3) : back ? ease(t, PH.back[0], 0.4) : 0;
  const claudeS = inPh(t, "hook") ? ease(t, T.claudemd - 0.1, 0.35) : inPh(t, "md") ? 1 - ease(t, T.markdown, 0.3) : 0;
  const agentsS = inPh(t, "hook") ? ease(t, T.agentsmd - 0.1, 0.35) : inPh(t, "md") ? 1 - ease(t, T.markdown, 0.3) : 0;
  const mdSpin = inPh(t, "md") ? ease(t, T.es - 0.05, 0.6) * Math.PI * 2 : 0;
  const centerZ = inPh(t, "md") ? -1.2 * ease(t, T.markdown, 0.4) : 0;
  // Word
  const wordS = inPh(t, "word") ? pop(t, T.word - 0.25, T.tu - 0.05, 0.35) : 0;
  const wordShake = inPh(t, "word") && t > T.word + 0.1 && t < T.word + 0.5 ? Math.sin(t * 60) * 0.06 : 0;
  // README que caen (razón 2)
  const r2 = inPh(t, "r2");
  // torres
  const tw = inPh(t, "towers");
  const jsonH = tw ? 1.92 * ease(t, T.json - 0.05, 1.6) : 0;
  const mdH = tw ? 0.96 * ease(t, T.md2 - 0.05, 1.0) : 0;
  return (
    <>
      <StudioSky />
      <fog attach="fog" args={["#120D0C", 14, 42]} />
      <ambientLight intensity={0.38} color="#FFE2CC" />
      <hemisphereLight args={["#FFD9BF", "#2A1510", 0.6]} />
      <directionalLight position={[-5, 9, 7]} intensity={2.3} color="#FFE6CC" />
      <directionalLight position={[6, 4, -5]} intensity={1.0} color="#FF9A6B" />
      <pointLight position={[0, 4.5, 3]} intensity={10} distance={10} color="#FFB08A" />
      <CamRig t={t} />
      <StudioFloor />
      {mdS > 0 && (
        <Doc3D spec={DOC_MD} position={[0, 3.35 + Math.sin(t * 1.6) * 0.05, centerZ]} rot={[0, mdSpin + Math.sin(t * 0.8) * 0.12, 0]} s={(back ? 0.95 : 1.15) * mdS} />
      )}
      {claudeS > 0 && <Doc3D spec={DOC_CLAUDE} position={[-1.55, 3.0, 0.9]} rot={[0, 0.38, -0.05]} s={0.78 * claudeS} />}
      {agentsS > 0 && <Doc3D spec={DOC_AGENTS} position={[1.55, 3.0, 0.9]} rot={[0, -0.38, 0.05]} s={0.78 * agentsS} body="#D9E6DD" />}
      {wordS > 0 && <Doc3D spec={DOC_WORD} position={[wordShake, 3.3, 0]} rot={[0, Math.sin(t * 1.2) * 0.15, 0.04]} s={1.1 * wordS} body="#C9D6F2" />}
      {r2 && (
        <group>
          {Array.from({ length: 9 }).map((_, i) => {
            const t0 = PH.r2[0] + i * 0.14;
            const k = ease(t, t0, 0.55);
            const out = 1 - ease(t, PH.r2[1] - 0.25, 0.25);
            const col = i % 3;
            const row = Math.floor(i / 3);
            const x = (col - 1) * 1.35 + (row % 2 ? 0.3 : -0.3);
            const y = 2.0 + row * 0.55;
            return <Doc3D key={i} spec={DOC_README} position={[x, y + (1 - k) * 2.5, -row * 0.7]} rot={[-0.15, (col - 1) * 0.3, (i % 2 ? 1 : -1) * 0.12 * (1 - k)]} s={0.55 * Math.min(k, out)} body="#DCD3C8" />;
          })}
        </group>
      )}
      {tw && (
        <group>
          <Pedestal />
          <Tower h={jsonH} color="#D9574A" x={-1.3} t={t} />
          <Tower h={mdH} color="#3FBF7F" x={1.3} t={t} />
          {t > T.mitad - 0.1 && (
            <mesh position={[-1.3, 1.75 + 0.96, 0.8]} scale={[ease(t, T.mitad - 0.1, 0.3), 1, 1]}>
              <boxGeometry args={[1.9, 0.05, 0.05]} />
              <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
            </mesh>
          )}
        </group>
      )}
      <group position={[0, 0.85, 5.6]} scale={0.6 * botIn}>
        <CodeBot t={t} gesto={gestureAt(t)} boca={boca} giro={Math.sin(t * 0.7) * 0.15} />
      </group>
    </>
  );
};

// ================= 2D (encima) =================
const darkCard: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(40,31,28,0.95), rgba(22,17,15,0.95))",
  border: "3px solid rgba(255,255,255,0.12)",
  borderRadius: 34,
  boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
  fontFamily: SANS,
  color: "#fff",
};

const Sel: React.FC<{ col: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ col, children, style }) => (
  <span style={{ position: "relative", display: "inline-block", outline: `3px solid ${col}`, background: `${col}33`, padding: "0 12px", ...style }}>
    {children}
    <span style={{ position: "absolute", left: -8, top: -8, width: 12, height: 12, background: "#fff", border: `2px solid ${col}` }} />
    <span style={{ position: "absolute", right: -8, bottom: -8, width: 12, height: 12, background: "#fff", border: `2px solid ${col}` }} />
  </span>
);

const MarkdownMark: React.FC<{ s: number; col?: string }> = ({ s, col = "#fff" }) => (
  <svg width={s} height={s * 0.62} viewBox="0 0 208 128">
    <rect x="5" y="5" width="198" height="118" rx="14" fill="none" stroke={col} strokeWidth="10" />
    <path d="M30 98V30h20l20 25 20-25h20v68H90V59L70 84 50 59v39zm125 0-30-33h20V30h20v35h20z" fill={col} />
  </svg>
);

export const ClaudeMark: React.FC<{ s: number; col?: string }> = ({ s, col = C.claude }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100">
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={-4} y={-46} width={8} height={36} rx={4} fill={col} transform={`rotate(${i * 30})`} />
    ))}
  </svg>
);

// gancho: etiqueta grande ".md" con caja de selección
const Hook: React.FC<{ t: number }> = ({ t }) => {
  if (!inPh(t, "hook")) return null;
  const v = 1 - ease(t, PH.hook[1] - 0.2, 0.2);
  const q = 0.6 + 0.4 * ease(t, 0, 0.25);
  return (
    <Abs style={{ left: 0, top: 1175, width: 1080, textAlign: "center", opacity: v, transform: `scale(${q})` }}>
      <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 66, color: "#fff" }}>
        ¿qué es el <Sel col={C.claude}>.md</Sel>?
      </span>
    </Abs>
  );
};

const MdCard: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.markdown - 0.05, PH.md[1]);
  if (v <= 0) return null;
  return (
    <Abs style={{ left: 170, top: 560, width: 740, padding: "40px 0 34px", textAlign: "center", opacity: v, transform: `scale(${0.85 + 0.15 * v})`, ...darkCard }}>
      <MarkdownMark s={210} />
      <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: -3, marginTop: 14 }}>Markdown</div>
      <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 700, color: "rgba(255,255,255,0.65)", marginTop: 10, opacity: ease(t, T.markdown + 0.5, 0.3) }}>TEXTO PLANO · DESDE 2004</div>
    </Abs>
  );
};

const RULES = [
  { k: "#", txt: " Comandos", h: true },
  { k: "-", txt: " npm test" },
  { k: "#", txt: " Reglas", h: true },
  { k: "-", txt: " no toques main" },
  { k: "-", txt: " pregunta antes de borrar" },
];
const RulesCard: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.rules[0], PH.rules[1]);
  if (v <= 0) return null;
  const scan = t > T.lee - 0.1 ? clamp01((t - T.lee + 0.1) / 0.9) : -1;
  const stamp = ease(t, T.tocar - 0.1, 0.25);
  return (
    <Abs style={{ left: 120, top: 470, width: 840, padding: "30px 40px 36px", opacity: v, transform: `translateY(${(1 - v) * 50}px)`, ...darkCard }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 800, fontSize: 40, marginBottom: 20 }}>
        CLAUDE<span style={{ color: C.claude }}>.md</span>
        <span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 26, fontWeight: 800, color: "rgba(255,255,255,0.55)" }}>TUS REGLAS</span>
      </div>
      <div style={{ position: "relative" }}>
        {RULES.map((r, i) => {
          const a = ease(t, PH.rules[0] + 0.15 + i * 0.22, 0.25);
          return (
            <div key={i} style={{ fontFamily: MONO, fontSize: r.h ? 44 : 38, fontWeight: r.h ? 800 : 700, lineHeight: 1.55, opacity: a, transform: `translateX(${(1 - a) * 30}px)` }}>
              <span style={{ color: C.claude }}>{r.k}</span>
              {r.txt}
            </div>
          );
        })}
        {scan >= 0 && scan < 1 && (
          <div style={{ position: "absolute", left: -20, right: -20, top: `${scan * 100}%`, height: 6, background: C.claude, boxShadow: `0 0 24px ${C.claude}`, borderRadius: 3 }} />
        )}
      </div>
      {stamp > 0 && (
        <div style={{ position: "absolute", right: 34, bottom: -34, transform: `rotate(-6deg) scale(${0.6 + 0.4 * stamp})`, opacity: stamp, background: C.yellow, color: "#3B2A00", fontWeight: 900, fontSize: 34, padding: "12px 24px", borderRadius: 18 }}>
          1º lee · 2º toca
        </div>
      )}
    </Abs>
  );
};

const AGENTS = ["Codex", "Cursor", "Copilot", "opencode", "goose", "Amp"];
const TwoCard: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.two[0], PH.two[1]);
  if (v <= 0) return null;
  const right = ease(t, T.otro - 0.05, 0.3);
  return (
    <Abs style={{ left: 60, top: 500, width: 960, display: "flex", gap: 30, opacity: v }}>
      <div style={{ flex: 1, padding: "30px 26px", textAlign: "center", ...darkCard, transform: `translateY(${(1 - v) * 40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40 }}>
          CLAUDE<span style={{ color: C.claude }}>.md</span>
        </div>
        <div style={{ margin: "34px 0 20px" }}>
          <ClaudeMark s={150} />
        </div>
        <div style={{ fontSize: 42, fontWeight: 900 }}>Claude Code</div>
      </div>
      <div style={{ flex: 1, padding: "30px 26px", textAlign: "center", ...darkCard, opacity: right, transform: `translateY(${(1 - right) * 40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40 }}>
          AGENTS<span style={{ color: "#3FC7A6" }}>.md</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginTop: 30 }}>
          {AGENTS.map((a, i) => {
            const k = ease(t, T.cualquier - 0.1 + i * 0.08, 0.2);
            return (
              <div key={a} style={{ opacity: k, transform: `scale(${0.7 + 0.3 * k})`, background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.18)", borderRadius: 16, padding: "10px 18px", fontSize: 32, fontWeight: 800 }}>
                {a}
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.6)", marginTop: 18 }}>estándar abierto</div>
      </div>
    </Abs>
  );
};

// marcador 1-2-3 de las tres razones
const Reasons: React.FC<{ t: number }> = ({ t }) => {
  const on = t > T.tres - 0.1 && t < PH.r3[1];
  if (!on) return null;
  const v = Math.min(ease(t, T.tres - 0.1, 0.3), 1 - ease(t, PH.r3[1] - 0.2, 0.2));
  const active = t >= PH.r3[0] ? 2 : t >= PH.r2[0] ? 1 : t >= PH.r1[0] ? 0 : -1;
  const labels = ["La lees tú", "La IA lo conoce", "Gasta menos"];
  return (
    <Abs style={{ left: 90, top: 430, width: 900, display: "flex", gap: 16, opacity: v }}>
      {labels.map((l, i) => {
        const a = i === active;
        const k = ease(t, T.tres + i * 0.1, 0.2);
        return (
          <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 18, background: a ? C.claude : "rgba(30,23,21,0.88)", border: `2px solid ${a ? C.claude : "rgba(255,255,255,0.14)"}`, opacity: k, transform: `scale(${(0.8 + 0.2 * k) * (a ? 1.04 : 1)})` }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: a ? "#fff" : "rgba(255,255,255,0.12)", color: a ? C.claude : "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff", opacity: i <= active ? 1 : 0.45 }}>{l}</div>
          </div>
        );
      })}
    </Abs>
  );
};

const WordQ: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.word, T.por3 + 0.05, 0.25);
  if (v <= 0) return null;
  return (
    <Abs style={{ left: 800, top: 640, opacity: v, transform: `scale(${0.5 + 0.5 * v}) rotate(10deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 200, color: C.yellow, textShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>?</Abs>
  );
};

const R1Card: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.r1[0] + 0.05, PH.r1[1]);
  if (v <= 0) return null;
  const hash = ease(t, T.almohadilla - 0.05, 0.25);
  const arrow = ease(t, T.almohadilla + 0.25, 0.35);
  const title = ease(t, T.titulo - 0.15, 0.3);
  const machine = ease(t, T.maquina - 0.1, 0.3);
  return (
    <Abs style={{ left: 60, top: 540, width: 960, opacity: v, transform: `translateY(${(1 - v) * 40}px)` }}>
      <div style={{ display: "flex", gap: 24, alignItems: "stretch" }}>
        <div style={{ flex: 1, padding: "26px 28px", ...darkCard }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: "rgba(255,255,255,0.55)", marginBottom: 16 }}>LO QUE ESCRIBES</div>
          <div style={{ fontFamily: MONO, fontSize: 40, fontWeight: 800, lineHeight: 1.6 }}>
            {hash > 0 ? <Sel col={C.yellow} style={{ transform: `scale(${0.9 + 0.1 * hash})` }}>#</Sel> : <span style={{ color: C.claude }}>#</span>} Reglas
          </div>
          <div style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, lineHeight: 1.6, color: "rgba(255,255,255,0.85)" }}>
            <span style={{ color: C.claude }}>-</span> usa npm test
          </div>
          <div style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, lineHeight: 1.6, color: "rgba(255,255,255,0.85)" }}>
            <span style={{ color: C.claude }}>-</span> **nunca** main
          </div>
        </div>
        <div style={{ width: 70, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, fontWeight: 900, color: C.yellow, opacity: arrow, transform: `translateX(${(1 - arrow) * -20}px)` }}>→</div>
        <div style={{ flex: 1, padding: "26px 28px", background: "#FBF3E8", color: C.ink, borderRadius: 34, boxShadow: "0 30px 80px rgba(0,0,0,0.55)", fontFamily: SANS, opacity: 0.35 + 0.65 * Math.max(arrow, title) }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: "rgba(27,20,18,0.5)", marginBottom: 10 }}>LO QUE SE VE</div>
          <div style={{ fontSize: 64, fontWeight: 900, letterSpacing: -2, transform: `scale(${0.9 + 0.1 * title})`, transformOrigin: "left center" }}>Reglas</div>
          <div style={{ fontSize: 32, fontWeight: 600, lineHeight: 1.6 }}>• usa npm test</div>
          <div style={{ fontSize: 32, fontWeight: 600, lineHeight: 1.6 }}>
            • <b style={{ fontWeight: 900 }}>nunca</b> main
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 26, opacity: machine }}>
        {["Tú lo entiendes", "Tu agente, también"].map((x) => (
          <div key={x} style={{ background: "rgba(30,23,21,0.9)", border: "2px solid rgba(255,255,255,0.16)", borderRadius: 18, padding: "10px 26px", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#fff" }}>
            {x}
          </div>
        ))}
      </div>
    </Abs>
  );
};

const R2Label: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.criado - 0.1, PH.r2[1]);
  if (v <= 0) return null;
  const gh = ease(t, T.github - 0.1, 0.3);
  return (
    <Abs style={{ left: 0, top: 1110, width: 1080, textAlign: "center", opacity: v }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 18, background: "rgba(24,18,16,0.92)", border: "2px solid rgba(255,255,255,0.16)", borderRadius: 22, padding: "14px 30px", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>
        Entrenada con
        <span style={{ opacity: gh, transform: `scale(${0.7 + 0.3 * gh})`, display: "inline-flex", alignItems: "center", gap: 12 }}>
          <svg width={44} height={44} viewBox="0 0 16 16">
            <path fill="#fff" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          GitHub
        </span>
      </span>
    </Abs>
  );
};

const MoneyCard: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.tercera - 0.05, PH.r3[1] + 0.05);
  if (v <= 0) return null;
  const k = ease(t, T.dinero - 0.15, 0.35);
  return (
    <Abs style={{ left: 0, top: 620, width: 1080, textAlign: "center", opacity: v }}>
      <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 300, height: 300, borderRadius: 150, background: "radial-gradient(circle at 35% 30%, #FFE08A, #E3A21C)", boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 -12px 0 rgba(0,0,0,0.15)", transform: `scale(${0.6 + 0.4 * k}) rotate(${(1 - k) * -40}deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 170, color: "#7A4D00" }}>€</div>
    </Abs>
  );
};

const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const TowerLabels: React.FC<{ t: number }> = ({ t }) => {
  if (!inPh(t, "towers")) return null;
  const v = 1 - ease(t, PH.towers[1] - 0.25, 0.25);
  const jn = 15879 * ease(t, T.json - 0.05, 1.6);
  const mn = 7814 * ease(t, T.md2 - 0.05, 1.0);
  const jA = ease(t, T.json - 0.1, 0.3);
  const mA = ease(t, T.md2 - 0.1, 0.3);
  const half = ease(t, T.mitad - 0.2, 0.25);
  const head = ease(t, PH.towers[0], 0.3);
  return (
    <>
      <Abs style={{ left: 0, top: 440, width: 1080, textAlign: "center", opacity: head * v }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.8)", background: "rgba(24,18,16,0.85)", padding: "8px 20px", borderRadius: 14 }}>
          Mismo catálogo · prueba con la API de Claude
        </span>
      </Abs>
      <Abs style={{ left: 60, top: 480, width: 380, textAlign: "center", opacity: jA * v }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#FF8A7A" }}>JSON</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 74, color: "#fff", letterSpacing: -2 }}>{fmt(jn)}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.7)", marginTop: -6 }}>tokens</div>
      </Abs>
      <Abs style={{ left: 640, top: 480, width: 380, textAlign: "center", opacity: mA * v }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#7BE8AE" }}>Markdown</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 74, color: "#fff", letterSpacing: -2 }}>{fmt(mn)}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.7)", marginTop: -6 }}>tokens</div>
      </Abs>
      {half > 0 && (
        <Abs style={{ left: 420, top: 880, opacity: half * v, transform: `scale(${0.6 + 0.4 * half}) rotate(-4deg)`, background: C.yellow, color: "#3B2A00", fontFamily: SANS, fontWeight: 900, fontSize: 64, padding: "8px 30px", borderRadius: 22 }}>
          −50 %
        </Abs>
      )}
    </>
  );
};

const CtxCard: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.ctx[0], PH.ctx[1]);
  if (v <= 0) return null;
  const sw = ease(t, T.mas + 0.45, 0.4); // de JSON (80 %) a Markdown (40 %)
  const code = ease(t, T.codigo - 0.25, 0.4);
  const pay = ease(t, T.pagas - 0.1, 0.35);
  const fmtW = 80 - 40 * sw;
  return (
    <Abs style={{ left: 80, top: 520, width: 920, padding: "30px 36px 36px", opacity: v, transform: `translateY(${(1 - v) * 40}px)`, ...darkCard }}>
      <div style={{ fontSize: 30, fontWeight: 800, color: "rgba(255,255,255,0.6)", marginBottom: 18 }}>LO QUE CABE EN SU MEMORIA</div>
      <div style={{ display: "flex", height: 96, borderRadius: 22, overflow: "hidden", background: "rgba(255,255,255,0.08)", border: "2px solid rgba(255,255,255,0.15)" }}>
        <div style={{ width: `${fmtW}%`, background: sw < 0.5 ? "#D9574A" : "#3FBF7F", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 32, color: "#fff" }}>
          {sw < 0.5 ? "reglas en JSON" : "reglas en .md"}
        </div>
        <div style={{ width: `${(100 - fmtW) * code}%`, background: C.cyan, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.ink, whiteSpace: "nowrap", overflow: "hidden" }}>
          tu código
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 30, opacity: pay, transform: `translateY(${(1 - pay) * 20}px)` }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: "radial-gradient(circle at 35% 30%, #FFE08A, #E3A21C)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 42, color: "#7A4D00" }}>€</div>
        <div style={{ fontSize: 44, fontWeight: 900 }}>Menos tokens, menos factura</div>
      </div>
    </Abs>
  );
};

const BackTags: React.FC<{ t: number }> = ({ t }) => {
  if (!inPh(t, "back")) return null;
  const v = 1 - ease(t, PH.back[1] - 0.2, 0.2);
  const two = ease(t, T.letras - 0.1, 0.3);
  const duo = ease(t, T.habl - 0.1, 0.35);
  return (
    <>
      <Abs style={{ left: 0, top: 1205, width: 1080, textAlign: "center", opacity: two * v * (1 - duo), transform: `scale(${0.7 + 0.3 * two})` }}>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 80, color: "#fff" }}>
          .<Sel col={C.claude}>md</Sel>
        </span>
      </Abs>
      <Abs style={{ left: 120, top: 1215, width: 840, display: "flex", alignItems: "center", justifyContent: "center", gap: 0, opacity: duo * v }}>
        <div style={{ background: "rgba(30,23,21,0.92)", border: "2px solid rgba(255,255,255,0.16)", borderRadius: 20, padding: "12px 30px", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>Tú</div>
        <div style={{ width: 200 * duo, height: 6, background: C.claude, borderRadius: 3 }} />
        <div style={{ background: C.claude, borderRadius: 20, padding: "12px 30px", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>Tu agente</div>
      </Abs>
    </>
  );
};

const Cta: React.FC<{ t: number }> = ({ t }) => {
  const v = ease(t, T.comenta - 0.05, 0.3);
  if (v <= 0) return null;
  const file = ease(t, T.paso - 0.05, 0.35);
  return (
    <Abs style={{ left: 120, top: 520, width: 840, textAlign: "center", opacity: v, transform: `scale(${0.85 + 0.15 * v})`, ...darkCard, padding: "36px 30px 40px" }}>
      <div style={{ fontSize: 46, fontWeight: 800, color: "rgba(255,255,255,0.75)" }}>Comenta</div>
      <div style={{ display: "inline-block", marginTop: 14, background: C.claude, borderRadius: 24, padding: "10px 40px", fontSize: 100, fontWeight: 900, letterSpacing: -2 }}>PLANTILLA</div>
      <div style={{ marginTop: 28, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, opacity: file, transform: `translateY(${(1 - file) * 20}px)` }}>
        <span style={{ fontSize: 38, fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>y te paso mi</span>
        <span style={{ fontFamily: MONO, fontSize: 44, fontWeight: 800, background: "#FBF3E8", color: C.ink, borderRadius: 14, padding: "6px 18px" }}>
          CLAUDE<span style={{ color: C.claude }}>.md</span>
        </span>
      </div>
    </Abs>
  );
};

// ---------- subtítulos arriba ----------
const KEY: Record<string, string> = {
  ".md": C.claude, "claude.md": C.claude, "agents.md": "#3FC7A6", markdown: C.claude, reglas: C.yellow, agente: C.cyan,
  word: C.blue, almohadilla: C.yellow, titulo: C.yellow, github: "#B9A6FF", dinero: C.yellow, json: C.red, tokens: C.yellow,
  "8.000": C.green, mitad: C.green, codigo: C.cyan, idioma: C.claude, plantilla: C.claude, "16.000": C.red,
};
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 22) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;"]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 60, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 6, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const nk = norm(w.w.replace(/[,:;¿?¡!]+/g, ""));
        const key = KEY[nk] ?? KEY[nk.replace(/^\./, ".")];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.$/, "").replace(/\.$/, "");
        const p = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 650,
              fontSize: 50,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(245,238,230,0.7)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}40` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${p})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? (
              <>
                <Corner x="left" y="top" col={key} />
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

export const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all([document.fonts.load("800 60px 'JetBrains Mono'"), document.fonts.load("700 40px 'JetBrains Mono'"), document.fonts.load("900 60px Inter")]).then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

export const MdReel: React.FC = () => {
  const { t, frame } = useT();
  const fonts = useFonts();
  const boca = ENV[Math.min(ENV.length - 1, frame)] ?? 0;
  const fadeOut = clamp01((DURATION - t) / 0.35);
  const flashes = [T.es, T.son, T.uno, T.y2, T.tu, T.la, T.tercera, T.en1, T.mas, T.esas, T.comenta];
  const flash = flashes.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s + 0.04) / 0.1), 0);
  // cuando hay tarjeta grande encima, se oscurece un poco el 3D de detrás
  const cardOn = inPh(t, "rules") || inPh(t, "two") || inPh(t, "r1") || inPh(t, "ctx") || inPh(t, "cta") || (inPh(t, "md") && t > T.markdown);
  return (
    <AbsoluteFill style={{ background: "#0E0B0A", overflow: "hidden" }}>
      {fonts && (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.05, 10.6], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World t={t} boca={boca} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.9) 0%, rgba(10,7,6,0) 22%)", pointerEvents: "none" }} />
      {cardOn ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(10,7,6,0.35), rgba(10,7,6,0.1) 70%)" }} /> : null}
      <MdCard t={t} />
      <RulesCard t={t} />
      <TwoCard t={t} />
      <WordQ t={t} />
      <Reasons t={t} />
      <R1Card t={t} />
      <R2Label t={t} />
      <MoneyCard t={t} />
      <TowerLabels t={t} />
      <CtxCard t={t} />
      <BackTags t={t} />
      <Cta t={t} />
      <Captions t={t} />
      <Abs style={{ right: 40, top: 1790, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.6)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.06})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/md-agentes.wav")} />
    </AbsoluteFill>
  );
};
