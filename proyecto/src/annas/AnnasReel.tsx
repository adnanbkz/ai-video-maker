// Reel "Cierran Anna's Archive" (2026-12-18). Estilo speedy en mundo Gotham (ciudad nocturna), 2D + capturas reales.
// Escenas ancladas a la transcripción (src/annas.timing.json). Mascota abajo, subtítulos arriba.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import { Abs, MONO, SANS, Timing, clamp01, ease, makeA, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../annas.timing.json";
import envJson from "../annas.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1].end;
export const DURATION = LAST + 1.0;

const T = {
  suena: A("suena"),
  cerrado: A("cerrado"),
  tumbado: A("tumbado"),
  nadie: A("nadie"),
  gigante: A("gigante"),
  ia: A("ia"),
  tranquilo: A("tranquilo"),
  d16: A("16"),
  reddit: A("reddit"),
  echado: A("echado"),
  servidores: A("servidores"),
  final: A("final"),
  mas: A("mas"),
  m63: A("63"),
  fuera: A("fuera"),
  era: A("era"),
  biblioteca: A("biblioteca"),
  alejandria: A("alejandria"),
  como: A("como"),
  copiaron: A("copiaron"),
  m86: A("86"),
  spotify: A("spotify"),
  juez: A("juez"),
  condeno: A("condeno"),
  m322: A("322"),
  pero: A("pero"),
  detras: A("detras"),
  cobra: A("cobra"),
  gigante2: A("gigante", 1),
  meta: A("meta"),
  bajo: A("bajo"),
  tb: A("terabytes"),
  entrenar: A("entrenar"),
  ia2: A("ia", 1),
  meta2: A("meta", 1),
  ojo: A("ojo"),
  webs: A("webs"),
  falsas: A("falsas"),
  avisan: A("avisan"),
  pregunta: A("pregunta"),
  usado: A("usado"),
  dimelo: A("dimelo"),
};

const BG = "#06101A";
const RED = "#FF4D5E";
const GREEN = "#3DDC84";
const AMBER = "#FFB547";
const TEAL = "#14D3D6";
const BLUE = "#4DA3FF";
const SPOT = "#1ED760";
const METAB = "#0A7CFF";

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.7)));
// visible entre a y b, con entrada y salida cortas
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.2) => Math.min(outc(t, a, fi), 1 - ease(t, b - fo, fo));

// escenas (para el destello de corte)
const SCENES = [0, T.nadie, T.d16, T.mas, T.era, T.como, T.juez, T.pero, T.gigante2, T.meta2, T.ojo, T.pregunta];
const sceneStart = (t: number) => SCENES.reduce((acc, s) => (t >= s ? s : acc), 0);

// ---------- piezas ----------
const Logo: React.FC<{ file: string; size: number; color: string; style?: React.CSSProperties }> = ({ file, size, color, style }) => (
  <div
    style={{
      width: size,
      height: size,
      background: color,
      WebkitMaskImage: `url(${staticFile(file)})`,
      WebkitMaskSize: "contain",
      WebkitMaskRepeat: "no-repeat",
      WebkitMaskPosition: "center",
      ...style,
    }}
  />
);

const Shot: React.FC<{ src: string; w: number; style?: React.CSSProperties; radius?: number; children?: React.ReactNode }> = ({ src, w, style, radius = 18, children }) => (
  <div style={{ position: "absolute", width: w, borderRadius: radius, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", border: "1.5px solid rgba(255,255,255,0.14)", ...style }}>
    <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
    {children}
  </div>
);

const Stamp: React.FC<{ t: number; at: number; txt: string; col: string; x: number; y: number; rot?: number; size?: number }> = ({ t, at, txt, col, x, y, rot = -10, size = 92 }) => {
  if (t < at) return null;
  const k = back(t, at, 0.3);
  const s = 1.8 - 0.8 * k;
  return (
    <Abs
      style={{
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`,
        opacity: clamp01((t - at) / 0.08),
        fontFamily: MONO,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 4,
        color: col,
        border: `7px solid ${col}`,
        borderRadius: 14,
        padding: "6px 28px",
        background: "rgba(6,10,16,0.55)",
        whiteSpace: "nowrap",
      }}
    >
      {txt}
    </Abs>
  );
};

// etiqueta fina: punto + línea + texto mono en mayúsculas
const Label: React.FC<{ t: number; at: number; x: number; y: number; dx: number; txt: string; col?: string; size?: number }> = ({ t, at, x, y, dx, txt, col = "#fff", size = 26 }) => {
  const k = outc(t, at, 0.35);
  if (k <= 0) return null;
  const len = Math.abs(dx) * k;
  const left = dx > 0;
  return (
    <>
      <Abs style={{ left: x - 7, top: y - 7, width: 14, height: 14, borderRadius: 7, background: col, opacity: k }} />
      <Abs style={{ left: left ? x : x - len, top: y - 1, width: len, height: 2, background: col, opacity: 0.8 }} />
      <Abs
        style={{
          left: left ? x + dx + 14 : undefined,
          right: left ? undefined : 1080 - (x + dx - 14),
          top: y - size * 0.7,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: size,
          color: "#fff",
          letterSpacing: 2,
          opacity: clamp01((k - 0.5) * 2),
          whiteSpace: "nowrap",
          textShadow: "0 2px 10px rgba(0,0,0,0.9)",
        }}
      >
        {txt}
      </Abs>
    </>
  );
};

const fmt = (n: number) => Math.round(n).toLocaleString("es-ES").replace(/,/g, ".");
const fmtM = (n: number) => {
  const s = Math.round(n).toString();
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};
const Counter: React.FC<{ t: number; at: number; d?: number; to: number; pre?: string; post?: string; size: number; col?: string; x: number; y: number }> = ({ t, at, d = 0.9, to, pre = "", post = "", size, col = "#fff", x, y }) => {
  if (t < at) return null;
  const k = ease(t, at, d, Easing.out(Easing.quad));
  return (
    <Abs style={{ left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: SANS, fontWeight: 900, fontSize: size, color: col, letterSpacing: -2, whiteSpace: "nowrap", textShadow: "0 6px 30px rgba(0,0,0,0.8)", opacity: clamp01((t - at) / 0.1) }}>
      {pre}
      {fmtM(to * k)}
      {post}
    </Abs>
  );
};
void fmt;

// silueta de "gigante" sin cara: se revela como Meta más tarde
const Giant: React.FC<{ t: number; x: number; y: number; s: number; reveal: number; o: number }> = ({ t, x, y, s, reveal, o }) => (
  <Abs style={{ left: x, top: y, transform: `translate(-50%,-100%) scale(${s})`, transformOrigin: "50% 100%", opacity: o }}>
    <svg width={520} height={760} viewBox="0 0 520 760">
      <defs>
        <radialGradient id="gg" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#1B3346" />
          <stop offset="100%" stopColor="#050B11" />
        </radialGradient>
      </defs>
      <circle cx={260} cy={170} r={130} fill="url(#gg)" stroke="rgba(120,200,230,0.25)" strokeWidth={3} />
      <path d="M40 760 C40 470 120 330 260 330 C400 330 480 470 480 760 Z" fill="url(#gg)" stroke="rgba(120,200,230,0.25)" strokeWidth={3} />
      <ellipse cx={210} cy={175} rx={18} ry={9} fill={`rgba(255,255,255,${0.75 * (0.6 + 0.4 * Math.sin(t * 3))})`} />
      <ellipse cx={310} cy={175} rx={18} ry={9} fill={`rgba(255,255,255,${0.75 * (0.6 + 0.4 * Math.sin(t * 3))})`} />
    </svg>
    <div style={{ position: "absolute", left: 260 - 120, top: 470, width: 240, height: 240, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {reveal > 0 ? (
        <Logo file="annas/meta.svg" size={210} color={METAB} style={{ opacity: reveal, transform: `scale(${0.6 + 0.4 * reveal})` }} />
      ) : (
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: "rgba(150,200,230,0.55)" }}>?</div>
      )}
    </div>
  </Abs>
);

const Hood: React.FC<{ s: number; o: number; x: number; y: number }> = ({ s, o, x, y }) => (
  <Abs style={{ left: x, top: y, transform: `translate(-50%,-100%) scale(${s})`, transformOrigin: "50% 100%", opacity: o }}>
    <svg width={300} height={380} viewBox="0 0 300 380">
      <path d="M150 20 C80 20 55 85 60 150 C30 200 20 300 15 380 L285 380 C280 300 270 200 240 150 C245 85 220 20 150 20 Z" fill="#03070B" stroke="rgba(20,211,214,0.6)" strokeWidth={3} />
      <ellipse cx={150} cy={135} rx={52} ry={62} fill="#000" />
      <text x={150} y={160} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={84} fill={TEAL}>?</text>
    </svg>
  </Abs>
);

const Server: React.FC<{ t: number; x: number; y: number; dead: number; locked: number }> = ({ t, x, y, dead, locked }) => (
  <Abs style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
    <div style={{ width: 360, height: 470, borderRadius: 18, background: "linear-gradient(180deg,#142333,#0A121B)", border: "2px solid rgba(255,255,255,0.14)", padding: 22, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 16 }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const off = dead > (i + 1) / 6;
        const blink = Math.sin(t * 14 + i * 2.1) > 0;
        return (
          <div key={i} style={{ height: 70, borderRadius: 10, background: "#08111A", border: "1.5px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", padding: "0 18px", gap: 12 }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: off ? "#2A1418" : blink ? GREEN : "#1E5B3B", boxShadow: off ? "none" : `0 0 12px ${GREEN}` }} />
            <div style={{ width: 16, height: 16, borderRadius: 8, background: off ? RED : "#3A4F2A", opacity: off ? 0.9 : 0.6 }} />
            <div style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.08)" }} />
          </div>
        );
      })}
    </div>
    {locked > 0 ? (
      <div style={{ position: "absolute", left: 180 - 85, top: 235 - 110, transform: `translateY(${(1 - locked) * -160}px) scale(${0.7 + 0.3 * locked})`, opacity: locked }}>
        <svg width={170} height={210} viewBox="0 0 170 210">
          <path d="M40 95 V60 A45 45 0 0 1 130 60 V95" fill="none" stroke={AMBER} strokeWidth={18} strokeLinecap="round" />
          <rect x={15} y={90} width={140} height={115} rx={20} fill={AMBER} />
          <circle cx={85} cy={140} r={14} fill="#1A1208" />
          <rect x={79} y={145} width={12} height={32} rx={5} fill="#1A1208" />
        </svg>
      </div>
    ) : null}
  </Abs>
);

const BOOKCOLS = ["#7B3F2C", "#2F5D73", "#6E5B2A", "#3D2F5C", "#7A2E3A", "#2E5E46", "#5A4632", "#284462"];
const Shelf: React.FC<{ t: number; fall: number }> = ({ t, fall }) => (
  <Abs style={{ left: 120, top: 640, width: 840 }}>
    {[0, 1, 2].map((r) => (
      <div key={r} style={{ position: "relative", height: 150, borderBottom: "10px solid #3A2A1C", marginBottom: 18 }}>
        {Array.from({ length: 22 }).map((_, i) => {
          const seed = (r * 31 + i * 17) % 97;
          const h = 100 + (seed % 40);
          const delay = ((i * 7 + r * 5) % 22) / 22;
          const k = clamp01((fall - delay * 0.6) / 0.4);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: i * 38,
                bottom: 0,
                width: 32,
                height: h,
                borderRadius: 3,
                background: BOOKCOLS[seed % BOOKCOLS.length],
                borderLeft: "3px solid rgba(255,255,255,0.12)",
                transformOrigin: "50% 100%",
                transform: `translateY(${k * k * 900}px) rotate(${k * (seed % 2 ? 50 : -40)}deg)`,
                opacity: 1 - k * 0.9,
              }}
            />
          );
        })}
      </div>
    ))}
    {void t}
  </Abs>
);

const Temple: React.FC<{ t: number; o: number; crack: number }> = ({ t, o, crack }) => (
  <Abs style={{ left: 540, top: 1150, transform: "translate(-50%,-100%)", opacity: o }}>
    <svg width={860} height={640} viewBox="0 0 860 640">
      <defs>
        <linearGradient id="st" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F1D8A6" />
          <stop offset="100%" stopColor="#B08A55" />
        </linearGradient>
      </defs>
      <path d="M40 170 L430 20 L820 170 Z" fill="url(#st)" />
      <rect x={30} y={170} width={800} height={36} fill="#D9B97E" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 85 + i * 135;
        const fallK = clamp01((crack - i * 0.08) / 0.5);
        return (
          <g key={i} transform={`translate(${x},206) rotate(${fallK * (i % 2 ? 14 : -12)} 30 380)`} opacity={1 - fallK * 0.6}>
            <rect x={0} y={0} width={60} height={380} fill="url(#st)" />
            {[0, 1, 2, 3].map((j) => (
              <rect key={j} x={8 + j * 12} y={10} width={4} height={360} fill="rgba(90,60,30,0.25)" />
            ))}
          </g>
        );
      })}
      <rect x={10} y={586} width={840} height={30} fill="#C9A66C" />
      <rect x={0} y={612} width={860} height={28} fill="#A9884F" />
    </svg>
    <div style={{ position: "absolute", left: 0, top: 0, width: 860, height: 640, background: `radial-gradient(circle at 50% 40%, rgba(255,181,71,${0.25 + 0.05 * Math.sin(t * 2)}), transparent 60%)` }} />
  </Abs>
);

const Gavel: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  // martillo de juez: sube antes de "condenó" y golpea justo en la palabra
  const ang = t < at ? -40 * outc(t, at - 0.7, 0.45) : -40 * (1 - ease(t, at - 0.0, 0.1, Easing.in(Easing.quad)));
  return (
    <Abs style={{ left: x, top: y, transform: "translate(-50%,-50%)" }}>
      <svg width={420} height={300} viewBox="0 0 420 300">
        <ellipse cx={150} cy={270} rx={130} ry={22} fill="#4A2F18" />
        <rect x={40} y={240} width={220} height={30} rx={8} fill="#6B4423" />
        <g transform={`rotate(${ang} 380 230)`}>
          <rect x={150} y={214} width={240} height={22} rx={10} fill="#8B5A2B" />
          <rect x={80} y={150} width={90} height={150} rx={16} fill="#A0692F" stroke="#5A3A1C" strokeWidth={6} transform="translate(0,-60)" />
          <rect x={70} y={120} width={110} height={18} rx={6} fill="#C9A26B" />
          <rect x={70} y={202} width={110} height={18} rx={6} fill="#C9A26B" />
        </g>
      </svg>
    </Abs>
  );
};

// ---------- mundo ----------
const World: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const s0 = sceneStart(t);
  const drift = 1 + 0.045 * clamp01((t - s0) / 4);
  const camY = Math.sin(t * 0.6) * 6;

  // escena 1: web real de Anna's Archive
  const s1 = win(t, -1, T.nadie, 0.01, 0.3);
  const fallK = io(t, T.tumbado + 0.15, 0.7);
  const glitch = t > T.cerrado && t < T.cerrado + 0.35 ? Math.sin(t * 90) * 14 : 0;
  const offK = outc(t, T.cerrado, 0.25);

  // escena 2: nadie sabe quién + gigante
  const s2 = win(t, T.nadie - 0.1, T.d16, 0.25, 0.25);
  const giantUp = back(t, T.gigante, 0.6);

  // escena 3: 16 de diciembre + Wikipedia + cita
  const s3 = win(t, T.d16 - 0.1, T.mas, 0.25, 0.25);
  const quoteIn = outc(t, T.reddit - 0.05, 0.35);
  const wikiOut = outc(t, T.reddit - 0.35, 0.25);
  const serverK = outc(t, T.echado - 0.1, 0.35);

  // escena 4: 63 millones de libros
  const s4 = win(t, T.mas - 0.1, T.era, 0.25, 0.25);
  const fall = ease(t, T.fuera - 0.05, 0.7, Easing.in(Easing.quad));

  // escena 5: Alejandría
  const s5 = win(t, T.era - 0.1, T.como - 0.15, 0.3, 0.25);

  // escena 6: Spotify
  const s6 = win(t, T.como - 0.3, T.juez, 0.25, 0.25);
  // escena 7: juez + TorrentFreak
  const s7 = win(t, T.juez - 0.1, T.pero, 0.25, 0.2);
  // escena 8: nadie cobra
  const s8 = win(t, T.pero - 0.1, T.gigante2, 0.25, 0.25);
  // escena 9: Meta
  const s9 = win(t, T.gigante2 - 0.1, T.meta2, 0.25, 0.15);
  // escena 10: comparación
  const s10 = win(t, T.meta2 - 0.05, T.ojo, 0.15, 0.2);
  // escena 11: webs falsas
  const s11 = win(t, T.ojo - 0.1, T.pregunta, 0.25, 0.25);
  // escena 12: CTA
  const s12 = outc(t, T.pregunta - 0.1, 0.3);

  return (
    <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${camY}px) scale(${drift})`, transformOrigin: "50% 45%" }}>
      {s1 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s1 }}>
          <div
            style={{
              position: "absolute",
              left: 540,
              top: 860,
              transformOrigin: "50% 100%",
              transform: `translate(-50%,-50%) translateX(${glitch}px) perspective(1400px) rotateX(${fallK * 72}deg) scale(${1 + 0.06 * outc(t, 0, 1.2) - fallK * 0.2})`,
            }}
          >
            <div style={{ width: 940, borderRadius: 20, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.7)", border: "1.5px solid rgba(255,255,255,0.16)", background: "#1B2430" }}>
              <div style={{ height: 54, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", background: "#1B2430" }}>
                {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
                  <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
                ))}
                <div style={{ marginLeft: 14, flex: 1, height: 34, borderRadius: 17, background: "#0E151E", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "rgba(255,255,255,0.75)" }}>
                  annas-archive.org
                </div>
              </div>
              <div style={{ position: "relative" }}>
                <Img src={staticFile("annas/home.jpg")} style={{ width: "100%", display: "block", filter: `grayscale(${offK}) brightness(${1 - offK * 0.55})` }} />
              </div>
            </div>
          </div>
          {t > T.cerrado ? <Stamp t={t} at={T.cerrado} txt="OFFLINE" col={RED} x={540} y={860 - fallK * -120} rot={-8} size={110} /> : null}
          <Abs style={{ left: 70, top: 1205, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)", opacity: 1 - fallK }}>Captura real de la web (enero de 2025)</Abs>
        </Abs>
      ) : null}

      {s2 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s2 }}>
          <Giant t={t} x={760} y={1240} s={0.35 + 0.75 * giantUp} reveal={0} o={clamp01(giantUp * 1.4)} />
          <Hood s={0.9 + 0.1 * sp(T.nadie, 160, 12)} o={1 - 0.6 * giantUp} x={giantUp > 0 ? 330 : 540} y={1240} />
          <Label t={t} at={T.nadie + 0.25} x={giantUp > 0 ? 330 : 540} y={930} dx={-170} txt="¿QUIÉN?" col={TEAL} />
          <Label t={t} at={T.ia - 0.1} x={720} y={760} dx={-200} txt="USÓ LA WEB PARA SU IA" col={AMBER} />
          {t > T.tranquilo ? (
            <Abs style={{ left: 760, top: 1265, transform: "translate(-50%,0)", display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: GREEN, opacity: outc(t, T.tranquilo, 0.3) }}>
              <div style={{ width: 16, height: 16, borderRadius: 8, background: GREEN, boxShadow: `0 0 14px ${GREEN}` }} /> SIGUE ONLINE
            </Abs>
          ) : null}
        </Abs>
      ) : null}

      {s3 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s3 }}>
          {/* calendario */}
          <Abs style={{ left: 540, top: 600, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * back(t, T.d16, 0.4)})`, opacity: 1 - outc(t, T.reddit - 0.35, 0.25) }}>
            <div style={{ width: 300, borderRadius: 22, overflow: "hidden", background: "#F4F1EA", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
              <div style={{ background: RED, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 38, textAlign: "center", padding: "10px 0", letterSpacing: 3 }}>DIC 2026</div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, textAlign: "center", color: "#111", lineHeight: 1.1 }}>16</div>
            </div>
          </Abs>
          {/* Wikipedia: estado actual */}
          {wikiOut < 1 ? (
            <Shot src="annas/wiki_status.png" w={700} style={{ left: 190, top: 860, opacity: outc(t, T.d16 + 0.5, 0.35) * (1 - wikiOut), transform: `translateY(${(1 - outc(t, T.d16 + 0.5, 0.35)) * 60}px)` }} />
          ) : null}
          {/* aviso real (MediaNama cita el post de Reddit) */}
          {quoteIn > 0 ? (
            <>
              <Abs style={{ left: 540, top: 540, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", gap: 18, opacity: quoteIn }}>
                <Logo file="annas/reddit.svg" size={86} color="#FF4500" />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff" }}>Su aviso en Reddit</div>
              </Abs>
              <Shot src="annas/mn_quote.png" w={900} style={{ left: 90, top: 640 + (1 - quoteIn) * 80, opacity: quoteIn * (1 - serverK * 0.0) }}>
                {/* subrayados sobre la frase que se dice */}
                <div style={{ position: "absolute", left: "8%", top: "38%", width: `${46 * outc(t, T.echado, 0.4)}%`, height: 6, background: AMBER }} />
                <div style={{ position: "absolute", left: "3%", top: "90%", width: `${44 * outc(t, T.final - 0.1, 0.4)}%`, height: 6, background: RED }} />
              </Shot>
              <Abs style={{ left: 90, top: 1060, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)", opacity: quoteIn }}>Cita recogida por MediaNama</Abs>
              <Abs style={{ left: 540, top: 1175, transform: `translate(-50%,-50%) scale(${0.5})`, opacity: serverK }}>
                <Server t={t} x={0} y={0} dead={ease(t, T.servidores, 1.6)} locked={back(t, T.servidores, 0.5)} />
              </Abs>
            </>
          ) : null}
        </Abs>
      ) : null}

      {s4 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s4 }}>
          <Counter t={t} at={T.m63 - 0.15} d={0.8} to={63000000} size={128} x={540} y={520} />
          <Abs style={{ left: 540, top: 600, transform: "translate(-50%,0)", fontFamily: MONO, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: AMBER, opacity: outc(t, T.m63 + 0.4, 0.3) }}>LIBROS</Abs>
          <Shelf t={t} fall={fall} />
        </Abs>
      ) : null}

      {s5 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s5 }}>
          <Temple t={t} o={outc(t, T.era - 0.1, 0.4)} crack={0} />
          <Abs style={{ left: 540, top: 470, transform: "translate(-50%,-50%)", fontFamily: MONO, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: "#fff", opacity: outc(t, T.biblioteca, 0.3), whiteSpace: "nowrap" }}>
            ALEJANDRÍA · SIGLO III a.C.
          </Abs>
          <Abs style={{ left: 540, top: 1215, transform: "translate(-50%,-50%)", fontFamily: MONO, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: AMBER, opacity: outc(t, T.alejandria + 0.3, 0.3), whiteSpace: "nowrap" }}>
            ANNA'S ARCHIVE · 2022–2026
          </Abs>
        </Abs>
      ) : null}

      {s6 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s6 }}>
          {/* línea de tiempo */}
          <Abs style={{ left: 120, top: 520, width: 840 * outc(t, T.como - 0.3, 0.5), height: 4, background: "rgba(255,255,255,0.35)" }} />
          {[
            ["DIC 2025", 120, T.como - 0.25],
            ["ABR 2026", 540, T.como - 0.05],
            ["DIC 2026", 960, T.como + 0.15],
          ].map(([l, x, a]) => (
            <React.Fragment key={l as string}>
              <Abs style={{ left: (x as number) - 12, top: 510, width: 24, height: 24, borderRadius: 12, background: l === "DIC 2025" ? SPOT : "#fff", opacity: outc(t, a as number, 0.2) }} />
              <Abs style={{ left: (x as number), top: 455, transform: "translate(-50%,0)", fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#fff", opacity: outc(t, a as number, 0.2) }}>{l}</Abs>
            </React.Fragment>
          ))}
          {/* Spotify -> canciones -> archivo */}
          <Abs style={{ left: 250, top: 860, transform: `translate(-50%,-50%) scale(${back(t, T.copiaron - 0.1, 0.4)})` }}>
            <Logo file="annas/spotify.svg" size={230} color={SPOT} />
          </Abs>
          {Array.from({ length: 9 }).map((_, i) => {
            const k = ((t - T.copiaron) * 0.9 + i / 9) % 1;
            if (t < T.copiaron) return null;
            const x = 360 + k * 420;
            const y = 860 + Math.sin(k * Math.PI * 2 + i) * 70;
            return (
              <Abs key={i} style={{ left: x, top: y, transform: "translate(-50%,-50%)", width: 64, height: 64, borderRadius: 10, background: "#1F2A36", border: `2px solid ${SPOT}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: SPOT, opacity: Math.sin(k * Math.PI) }}>
                ♪
              </Abs>
            );
          })}
          <Abs style={{ left: 840, top: 860, transform: `translate(-50%,-50%) scale(${back(t, T.copiaron + 0.2, 0.4)})`, width: 200, height: 200, borderRadius: 26, background: "#F2F2F2", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#111", lineHeight: 1.05 }}>
            Anna's
            <br />
            Archive
          </Abs>
          <Counter t={t} at={T.m86 - 0.1} d={0.8} to={86000000} size={104} x={540} y={1120} col="#fff" />
          <Abs style={{ left: 540, top: 1190, transform: "translate(-50%,0)", fontFamily: MONO, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: SPOT, opacity: outc(t, T.m86 + 0.5, 0.3) }}>CANCIONES</Abs>
        </Abs>
      ) : null}

      {s7 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s7 }}>
          <Gavel t={t} at={T.condeno} x={560} y={560} />
          <Abs style={{ left: 540, top: 820, transform: `translate(-50%,-50%) translateX(${t > T.condeno && t < T.condeno + 0.2 ? Math.sin(t * 120) * 8 : 0}px)` }}>
            <Counter t={t} at={T.m322 - 0.1} d={0.9} to={322000000} pre="$" size={124} x={0} y={0} col={AMBER} />
          </Abs>
          <Shot src="annas/tf_spotify.png" w={940} style={{ left: 70, top: 930 + (1 - outc(t, T.m322 + 0.3, 0.4)) * 60, opacity: outc(t, T.m322 + 0.3, 0.4) }} />
          <Abs style={{ left: 70, top: 1270, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)", opacity: outc(t, T.m322 + 0.3, 0.4) }}>TorrentFreak, 15 de abril de 2026</Abs>
        </Abs>
      ) : null}

      {s8 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s8 }}>
          <Abs style={{ left: 540, top: 840, transform: `translate(-50%,-50%) rotate(-2deg) scale(${back(t, T.pero, 0.4)})` }}>
            <div style={{ width: 760, borderRadius: 18, background: "#F4F1EA", padding: "38px 44px", boxSizing: "border-box", boxShadow: "0 30px 90px rgba(0,0,0,0.6)", fontFamily: MONO, color: "#222" }}>
              <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: 3 }}>SENTENCIA · PAGO</div>
              <div style={{ height: 2, background: "#bbb", margin: "18px 0" }} />
              <div style={{ fontWeight: 700, fontSize: 30, color: "#555" }}>Importe</div>
              <div style={{ fontWeight: 800, fontSize: 64 }}>$322.000.000</div>
              <div style={{ fontWeight: 700, fontSize: 30, color: "#555", marginTop: 18 }}>A nombre de</div>
              <div style={{ fontWeight: 800, fontSize: 64, color: RED }}>{t > T.detras - 0.1 ? "???" : ""}</div>
            </div>
          </Abs>
          <Stamp t={t} at={T.cobra} txt="SIN COBRAR" col={RED} x={560} y={1010} rot={-12} size={84} />
        </Abs>
      ) : null}

      {s9 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s9 }}>
          {t < T.bajo + 0.3 ? (
            <Giant t={t} x={540} y={1250} s={0.95 + 0.05 * outc(t, T.gigante2, 1)} reveal={outc(t, T.meta, 0.4)} o={1 - outc(t, T.bajo, 0.3)} />
          ) : null}
          {t > T.bajo - 0.05 ? (
            <>
              <Shot src="annas/tf_meta.png" w={940} style={{ left: 70, top: 450 + (1 - outc(t, T.bajo, 0.35)) * 60, opacity: outc(t, T.bajo, 0.35) }} />
              <Abs style={{ left: 70, top: 790, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)", opacity: outc(t, T.bajo, 0.35) }}>TorrentFreak, documentos del juicio Kadrey contra Meta</Abs>
              {/* descarga */}
              <Abs style={{ left: 90, top: 880, width: 900, opacity: outc(t, T.bajo + 0.2, 0.3) }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#fff", marginBottom: 14 }}>
                  <span>Anna's Archive → Meta</span>
                  <span style={{ color: BLUE }}>{(81.7 * ease(t, T.bajo + 0.2, 2.0, Easing.inOut(Easing.quad))).toFixed(1).replace(".", ",")} TB</span>
                </div>
                <div style={{ height: 34, borderRadius: 17, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                  <div style={{ width: `${100 * ease(t, T.bajo + 0.2, 2.0, Easing.inOut(Easing.quad))}%`, height: "100%", background: `linear-gradient(90deg, ${METAB}, ${BLUE})` }} />
                </div>
              </Abs>
              {/* hacia la IA */}
              <Abs style={{ left: 540, top: 1130, transform: `translate(-50%,-50%) scale(${back(t, T.entrenar - 0.1, 0.4)})`, display: "flex", alignItems: "center", gap: 22 }}>
                <Logo file="annas/meta.svg" size={110} color={METAB} />
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#fff" }}>→</div>
                <div style={{ padding: "16px 26px", borderRadius: 14, border: `3px solid ${BLUE}`, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#fff", background: "rgba(77,163,255,0.14)" }}>IA LLAMA</div>
              </Abs>
            </>
          ) : null}
        </Abs>
      ) : null}

      {s10 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s10 }}>
          {[
            { x: 290, name: "Anna's Archive", st: "CERRADA", col: RED, logo: null as string | null },
            { x: 790, name: "Meta", st: "ABIERTA", col: GREEN, logo: "annas/meta.svg" },
          ].map((c, i) => {
            const k = back(t, T.meta2 + i * 0.25, 0.4);
            return (
              <Abs key={c.name} style={{ left: c.x, top: 840, transform: `translate(-50%,-50%) scale(${k})` }}>
                <div style={{ width: 420, height: 520, borderRadius: 26, background: "rgba(16,26,38,0.9)", border: `3px solid ${c.col}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
                  {c.logo ? (
                    <Logo file={c.logo} size={170} color={METAB} />
                  ) : (
                    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>
                      Anna's
                      <br />
                      Archive
                    </div>
                  )}
                  {c.logo ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff" }}>{c.name}</div> : null}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 800, fontSize: 36, color: c.col }}>
                    <div style={{ width: 20, height: 20, borderRadius: 10, background: c.col, boxShadow: `0 0 16px ${c.col}` }} />
                    {c.st}
                  </div>
                </div>
              </Abs>
            );
          })}
        </Abs>
      ) : null}

      {s11 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s11 }}>
          <Abs style={{ left: 540, top: 820, transform: `translate(-50%,-50%) scale(${back(t, T.ojo, 0.4)}) rotate(${t > T.falsas ? Math.sin((t - T.falsas) * 40) * 2 * (1 - clamp01((t - T.falsas) / 0.3)) : 0}deg)` }}>
            <div style={{ width: 880, borderRadius: 20, overflow: "hidden", background: "#121A24", border: "1.5px solid rgba(255,255,255,0.16)", boxShadow: "0 40px 120px rgba(0,0,0,0.7)" }}>
              <div style={{ height: 58, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", background: "#1B2430" }}>
                {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
                  <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
                ))}
                <div style={{ marginLeft: 14, flex: 1, height: 38, borderRadius: 19, background: "#0E151E", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: t > T.falsas ? RED : "rgba(255,255,255,0.8)" }}>
                  {"annas-archive-nueva.xyz".slice(0, Math.max(0, Math.floor((t - T.webs) * 30)))}
                </div>
              </div>
              <div style={{ padding: "50px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff" }}>Anna's Archive</div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.7)" }}>¡Hemos vuelto! Descarga aquí</div>
                <div style={{ padding: "18px 50px", borderRadius: 12, background: BLUE, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#fff" }}>Descargar</div>
              </div>
            </div>
          </Abs>
          <Stamp t={t} at={T.falsas} txt="FALSA" col={RED} x={540} y={830} rot={-10} size={120} />
          <Abs style={{ left: 540, top: 1190, transform: "translate(-50%,0)", fontFamily: MONO, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: AMBER, opacity: outc(t, T.avisan, 0.3), whiteSpace: "nowrap" }}>
            AVISO DE LOS PROPIOS RESPONSABLES
          </Abs>
          <Abs style={{ left: 70, top: 1240, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.45)" }}>Ilustración</Abs>
        </Abs>
      ) : null}

      {s12 > 0 ? (
        <Abs style={{ left: 0, top: 0, width: 1080, height: 1920, opacity: s12 }}>
          <Abs style={{ left: 540, top: 700, transform: `translate(-50%,-50%) scale(${back(t, T.pregunta, 0.4)})`, textAlign: "center" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: "#fff", lineHeight: 1.1, whiteSpace: "nowrap" }}>¿La has usado?</div>
          </Abs>
          {[
            { l: "SÍ", c: GREEN, x: 340 },
            { l: "NO", c: RED, x: 740 },
          ].map((o, i) => (
            <Abs key={o.l} style={{ left: o.x, top: 900, transform: `translate(-50%,-50%) scale(${back(t, T.usado + i * 0.2, 0.4)})` }}>
              <div style={{ width: 300, height: 140, borderRadius: 24, border: `4px solid ${o.c}`, background: `${o.c}22`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: "#fff" }}>{o.l}</div>
            </Abs>
          ))}
          <Abs style={{ left: 540, top: 1110, transform: `translate(-50%,-50%) scale(${back(t, T.dimelo, 0.4)})`, display: "flex", alignItems: "center", gap: 18, padding: "20px 34px", borderRadius: 50, background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.25)" }}>
            <svg width={50} height={50} viewBox="0 0 24 24">
              <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20l1.1-4.2A8.4 8.4 0 1 1 21 11.5Z" fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff", whiteSpace: "nowrap" }}>Dímelo en comentarios</div>
          </Abs>
        </Abs>
      ) : null}
    </Abs>
  );
};

// ---------- fondo Gotham con paralaje ----------
const City: React.FC = () => {
  const { t } = useT();
  const s0 = sceneStart(t);
  const k = clamp01((t - s0) / 4);
  const dark = t > T.cerrado ? 0.25 : 0;
  return (
    <>
      <Img src={staticFile("annas/sky.jpg")} style={{ position: "absolute", left: -110, top: -140 + t * 0.6, width: 1300, height: 2200 }} />
      <Img src={staticFile("annas/city_far.png")} style={{ position: "absolute", left: -110 - t * 2.2, top: -60 - k * 8, width: 1300, height: 2200, opacity: 0.9 }} />
      <Img src={staticFile("annas/city_near.png")} style={{ position: "absolute", left: -110 + t * 1.2, top: 40 - k * 16, width: 1300, height: 2200 }} />
      <AbsoluteFill style={{ background: `rgba(4,8,12,${0.35 + dark})` }} />
    </>
  );
};

const Grain: React.FC = () => {
  const { frame } = useT();
  const seed = frame % 8;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="1080" height="1920">
        <filter id={`n${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        </filter>
        <rect width="1080" height="1920" filter={`url(#n${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- mascota ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.cerrado, g: "shrug" },
  { at: T.nadie, g: "shrug" },
  { at: T.gigante, g: "point" },
  { at: T.d16, g: "explain" },
  { at: T.reddit, g: "point" },
  { at: T.mas, g: "explain" },
  { at: T.fuera, g: "shrug" },
  { at: T.era, g: "explain" },
  { at: T.como, g: "explain" },
  { at: T.spotify, g: "point" },
  { at: T.juez, g: "explain" },
  { at: T.pero, g: "shrug" },
  { at: T.gigante2, g: "point" },
  { at: T.bajo, g: "explain" },
  { at: T.meta2, g: "shrug" },
  { at: T.ojo, g: "point" },
  { at: T.pregunta, g: "explain" },
  { at: T.dimelo, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.58;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [T.cerrado, T.meta, T.falsas];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 36 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.3, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  });
  const base = 2000 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

// ---------- subtítulos arriba ----------
const KEY: Record<string, string> = {
  annas: TEAL, cerrado: RED, tumbado: RED, quien: TEAL, ia: AMBER, tranquilo: GREEN, diciembre: RED, reddit: AMBER,
  servidores: AMBER, final: RED, "63": AMBER, fuera: RED, alejandria: AMBER, spotify: GREEN, "86": GREEN, "322": AMBER,
  cobra: RED, meta: BLUE, terabytes: BLUE, nadie: RED, falsas: RED, comentarios: TEAL,
};
const KEYONCE = new Set(["nadie"]);
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 26) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
// "nadie" solo en caja la última vez ("A Meta no lo ha cerrado nadie")
const lastNadie = timing.words.filter((w) => norm(w.w) === "nadie").slice(-1)[0]?.start;
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, borderRadius: 5, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 290, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 6, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const nk = norm(w.w);
        let key = KEY[nk];
        if (KEYONCE.has(nk) && w.start !== lastNadie) key = undefined as unknown as string;
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 52,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.62)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}2E` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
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

export const AnnasReel: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const fadeOut = clamp01((DURATION - t) / 0.45);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <City />
      <World />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,8,12,0.85) 0%, rgba(4,8,12,0) 24%, rgba(4,8,12,0) 70%, rgba(4,8,12,0.75) 100%)", pointerEvents: "none" }} />
      <Abs style={{ right: 40, top: 1440, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>noticiasde.ia</Abs>
      <Presenter />
      <Captions />
      <Grain />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.08})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/annas.wav")} />
    </AbsoluteFill>
  );
};
