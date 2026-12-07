// Vídeo: 4 repos de ciberseguridad con IA (Claude-BugHunter, numasec, pentest-ai, AiSOC), 2026-10-27.
// Recreación del reel DchUhSYMdqj: vídeo de Adnan de fondo (en espejo, sin sonido: él pone la música en Instagram),
// título, una tarjeta de GitHub por repo con su README real y las estrellas, y CTA "Comenta CYBER".
// Su cara queda libre: todo va del pecho hacia abajo (y > 1040). La mascota se sube encima de cada tarjeta.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile } from "remotion";
import { Abs, K, MONO, SANS, clamp01, ease, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";

export const DURATION = 34.5;

const REPOS = [
  { name: "Claude-BugHunter", owner: "elementalsouls", stars: "5,3k", tag: ["83 skills de", "bug bounty"], img: "Claude-BugHunter.jpg", acc: "#FF5C6C", g: "point" as const },
  { name: "numasec", owner: "FrancescoStabile", stars: "822", tag: ["Tu terminal,", "en modo hacker"], img: "numasec.jpg", acc: "#3DDC84", g: "explain" as const },
  { name: "pentest-ai", owner: "0xSteph", stars: "1,8k", tag: ["No avisa:", "lo demuestra"], img: "pentest-ai.jpg", acc: "#FFB547", g: "point" as const },
  { name: "AiSOC", owner: "beenuar", stars: "4,4k", tag: ["Tu propio", "SOC con IA"], img: "AiSOC.jpg", acc: "#2F7BFF", g: "explain" as const },
];
// tramos (s): gancho 0–3,6 · repos de 6,6 s · CTA desde 30 (cuando Adnan se toca la barbilla y señala a cámara)
const T_REPO = [3.6, 10.2, 16.8, 23.4];
const T_CTA = 30.0;

const CARD = { x: 40, y: 1060, w: 1000, h: 420 };
const GH = "M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3";
const STAR = "M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z";

const shadow = "0 3px 0 rgba(0,0,0,0.55), 0 0 24px rgba(0,0,0,0.55)";

// ---------- mascota (Canvas 2D dentro del DOM, animada por partes) ----------
type G = keyof typeof GEST;
const Mascot: React.FC<{ x: number; y: number; s?: number; g?: G; dir?: 1 | -1; at: number; out?: number; look?: [number, number]; talk?: boolean }> = ({ x, y, s = 0.24, g = "explain", dir = 1, at, out = 99, look, talk = true }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 170, 12);
  const q = ease(t, out, 0.25);
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  // sin voz: la boca "habla" a ratos, como si comentara la tarjeta
  const tk = talk ? clamp01(Math.sin((t - at) * 14) * 0.5 + 0.35) * (Math.sin((t - at) * 1.6) > -0.3 ? 1 : 0.2) : 0.15;
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 40 * s, s, t, talk: tk, blink: blinkAt(t, 3), aura: 0.45, dir, look, ...GEST[g](t) });
  });
  if (t < at - 0.05 || q >= 1) return null;
  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      style={{ position: "absolute", left: x - W / 2, top: y - H, transform: `translateY(${(1 - p) * 120 + q * 160}px) scale(${(0.5 + 0.5 * p) * (1 - q * 0.4)})`, transformOrigin: "bottom center", opacity: clamp01(p * 2) * (1 - q) }}
    />
  );
};

// ---------- gancho ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const o = 1 - ease(t, T_REPO[0] - 0.3, 0.3);
  if (o <= 0) return null;
  const a = sp(0.15, 180, 13);
  const b = sp(0.45, 160, 11);
  return (
    <Abs style={{ left: 0, top: 1150, width: 1080, textAlign: "center", opacity: o, transform: `scale(${1 + (1 - o) * 0.1})` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: "#fff", textShadow: shadow, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>Las mejores IA para</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 104, letterSpacing: -1, color: "#FF8A3D", marginTop: -6, textShadow: `0 4px 0 #6b2200, 0 0 40px rgba(255,138,61,0.55), 0 0 20px rgba(0,0,0,0.6)`, transform: `scale(${0.6 + 0.4 * b})`, opacity: clamp01(b * 2) }}>
        Ciberseguridad
      </div>
    </Abs>
  );
};

// ---------- tarjeta de cada repo ----------
const RepoCard: React.FC<{ i: number }> = ({ i }) => {
  const { t } = useT();
  const sp = useSp();
  const r = REPOS[i];
  const t0 = T_REPO[i];
  const t1 = i < 3 ? T_REPO[i + 1] : T_CTA;
  if (t < t0 - 0.1 || t > t1 + 0.1) return null;
  const pin = sp(t0, 190, 15);
  const pout = ease(t, t1 - 0.28, 0.28, Easing.in(Easing.cubic));
  const scale = 0.8 + 0.2 * pin - pout * 0.12;
  const op = clamp01(pin * 1.6) * (1 - pout);
  const blur = (1 - pin) * 10 + pout * 12;
  // el README baja despacio, como si alguien hiciera scroll
  const k = (CARD.w / 1316) * 1.12;
  const scroll = interpolate(t, [t0 + 1.0, t1 - 0.3], [0, 900], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const st = sp(t0 + 0.35, 220, 12);
  const tg = ease(t, t0 + 0.5, 0.35);
  return (
    <>
      <Abs style={{ left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, opacity: op, transform: `scale(${scale}) translateY(${(1 - pin) * 60}px)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transformOrigin: "50% 0%" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 26, overflow: "hidden", background: "#fff", boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 0 3px ${r.acc}, 0 0 50px ${r.acc}66` }}>
          {/* cabecera tipo GitHub */}
          <div style={{ height: 76, background: "#0d1117", display: "flex", alignItems: "center", padding: "0 24px", gap: 16 }}>
            <svg viewBox="0 0 24 24" width={42} height={42}><path d={GH} fill="#fff" /></svg>
            <div style={{ fontFamily: SANS, fontSize: 34, color: "#c9d1d9", whiteSpace: "nowrap", overflow: "hidden" }}>
              <span style={{ fontWeight: 500, opacity: 0.75 }}>{r.owner} / </span>
              <span style={{ fontWeight: 800, color: "#fff" }}>{r.name}</span>
            </div>
            <div style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#18222F", background: r.acc, borderRadius: 12, padding: "2px 14px" }}>{i + 1}/4</div>
          </div>
          <div style={{ position: "relative", height: CARD.h - 76, overflow: "hidden" }}>
            <Img src={staticFile(`refs/cyber/${r.img}`)} style={{ position: "absolute", left: -(1316 * k - CARD.w) / 2, top: -scroll, width: 1316 * k, height: 4200 * k }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "linear-gradient(transparent, rgba(255,255,255,0.95))" }} />
          </div>
        </div>
        {/* estrellas */}
        <div style={{ position: "absolute", right: -10, top: -44, transform: `scale(${st}) rotate(${(1 - st) * -20 + 4}deg)`, display: "flex", alignItems: "center", gap: 10, background: "#FFD23F", border: "4px solid #18222F", borderRadius: 40, padding: "6px 24px 6px 16px", boxShadow: "0 6px 0 #18222F" }}>
          <svg viewBox="0 0 24 24" width={46} height={46}><path d={STAR} fill="#18222F" /></svg>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#18222F" }}>{r.stars}</span>
        </div>
      </Abs>
      {/* frase corta */}
      <Abs style={{ left: 0, top: CARD.y + CARD.h + 22, width: 1080, textAlign: "center", opacity: tg * (1 - pout), transform: `translateY(${(1 - tg) * 20}px)` }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: "#fff", textShadow: shadow }}>{r.tag[0]} </span>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#18222F", background: K.teal, borderRadius: 14, padding: "0 14px", boxDecorationBreak: "clone" }}>{r.tag[1]}</span>
      </Abs>
    </>
  );
};

// ---------- CTA ----------
const Cta: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const a = sp(T_CTA, 170, 12);
  const b = sp(T_CTA + 0.3, 200, 10);
  const c = ease(t, T_CTA + 0.7, 0.35);
  if (t < T_CTA) return null;
  const pulse = 1 + Math.max(0, Math.sin((t - T_CTA - 1) * 5)) * 0.04;
  return (
    <Abs style={{ left: 0, top: 1130, width: 1080, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, color: "#fff", textShadow: shadow, opacity: clamp01(a * 2), transform: `translateY(${(1 - a) * 30}px)` }}>Comenta</div>
      <div style={{ display: "inline-block", marginTop: 8, fontFamily: SANS, fontWeight: 900, fontSize: 120, letterSpacing: 4, color: "#18222F", background: "#FF8A3D", border: "6px solid #18222F", borderRadius: 26, padding: "0 34px", boxShadow: "0 10px 0 #18222F, 0 0 60px rgba(255,138,61,0.6)", transform: `scale(${b * pulse}) rotate(-3deg)` }}>
        CYBER
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff", marginTop: 26, textShadow: shadow, opacity: c }}>y te paso los 4 repos</div>
    </Abs>
  );
};

// ---------- montaje ----------
export const CyberReel: React.FC = () => {
  const { t } = useT();
  // viñeta suave abajo para que se lean los rótulos sobre la camiseta y el escritorio
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("video/cyber.mp4")} muted style={{ width: 1080, height: 1920 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(10,6,20,0.35) 62%, rgba(10,6,20,0.45) 85%, rgba(0,0,0,0.2) 100%)" }} />
      <Hook />
      {REPOS.map((_, i) => <RepoCard key={i} i={i} />)}
      <Cta />
      {/* mascota: presenta en el gancho, se sube a cada tarjeta y celebra el CTA */}
      <Mascot x={150} y={1560} s={0.27} g="wave" at={0.3} out={T_REPO[0] - 0.3} look={[0.6, -0.5]} />
      {REPOS.map((r, i) => (
        <Mascot key={i} x={165} y={CARD.y + 18} s={0.25} g={r.g} dir={1} at={T_REPO[i] + 0.25} out={(i < 3 ? T_REPO[i + 1] : T_CTA) - 0.3} look={[0.5, 0.6]} />
      ))}
      <Mascot x={930} y={1600} s={0.27} g="cheer" dir={-1} at={T_CTA + 0.2} look={[-0.5, -0.4]} />
    </AbsoluteFill>
  );
};
