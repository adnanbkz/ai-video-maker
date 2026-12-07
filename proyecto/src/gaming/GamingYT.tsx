// "Se acabó el mundo gaming" — vídeo de YouTube 16:9 con la face-cam de Adnan (2026-11-15).
// Edición tranquila: la cámara de Adnan de fondo, tarjetas con noticias reales a la derecha (donde él mira),
// algunos planos completos con su cara en miniatura, subtítulos limpios y la mascota pequeña abajo a la derecha.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../gaming.timing.json";
import envJson from "../gaming.env.json";

export const DURATION = 117.6;
const FPS = 30;
const W = 1920;
const H = 1080;
const SANS = "Inter, sans-serif";
const MONTS = "Montserrat, Inter, sans-serif";
const TQ = "#14D3D6";
const ENV = envJson as number[];
type Wd = { w: string; start: number; end: number };
const WORDS = (timingJson as { words: Wd[] }).words;

const nrm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]/g, "").replace(/\.$/, "");
const A = (w: string, n = 0) => {
  const alts = w.split("|").map(nrm);
  const hits = WORDS.filter((x) => alts.includes(nrm(x.w)));
  if (!hits[n]) throw new Error("palabra no encontrada: " + w + " #" + n);
  return hits[n].start;
};

// cortes del vídeo (fin de cada tramo conservado) para alternar el zoom y disimular los saltos
const CUTS = [0.272, 3.31, 4.355, 11.82, 19.327, 20.776, 21.255, 24.564, 31.344, 34.769, 40.31, 47.563, 51.295, 54.59, 62.283, 63.191, 63.896, 66.513, 72.824, 76.209, 79.977, 84.438, 85.374, 86.073, 91.672, 94.192, 98.002, 99.255, 101.43, 102.248, 105.634, 109.64, 110.143, 113.673];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number, t0: number, d: number, e = Easing.out(Easing.cubic)) => e(clamp01((t - t0) / d));

const useT = () => {
  const f = useCurrentFrame();
  return f / FPS;
};
const useSpr = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (t0: number, stiff = 120, damp = 16) => spring({ frame: f - Math.round(t0 * fps), fps, config: { stiffness: stiff, damping: damp } });
};

// ---------- tiempos ----------
const T = {
  externo: A("externo"),
  consolas: A("consolas"),
  ia: A("ia"),
  ram: A("ram"),
  misma: A("misma"),
  ordenador: A("ordenador"),
  algo: A("algo", 1),
  tres: A("tres"),
  prod: A("producidores|producidoras"),
  cierra: A("cierra"),
  era: A("era"),
  luces: A("luces"),
  era2: A("era", 1),
  para2: A("venderle"),
  quepasa: A("pasa"),
  es2: A("preocupante") - 0.4,
  hasta: A("hasta"),
  preven: A("preven"),
  entonces: A("entonces", 1),
  pues: A("pues"),
  nube: A("nube") - 0.8,
  como: A("netflix") - 0.1,
  servidor: A("servidor"),
  entonces3: A("entonces", 2),
  nvidia: A("nvidia"),
  cien: A("100"),
  pagar: A("pagar"),
  limiten: A("limiten"),
  osea: A("alquilar") - 1.4,
  comentarios: A("respondeme") - 0.05,
  sigueme: A("sigueme"),
};

type Ev = { t0: number; t1: number; full?: boolean; id: string };
const EVS: Ev[] = [
  { id: "comment", t0: 0, t1: 5.05 },
  { id: "y2036", t0: 5.1, t1: T.consolas - 1.3 },
  { id: "ps5", t0: T.consolas - 1.2, t1: T.ia },
  { id: "datacenter", t0: T.ia, t1: T.misma - 0.1, full: true },
  { id: "misma", t0: T.misma, t1: T.algo - 0.1 },
  { id: "micron", t0: T.algo, t1: T.cierra - 0.05 },
  { id: "crucialHead", t0: T.cierra, t1: T.era - 0.1, full: true },
  { id: "crucial", t0: T.era, t1: T.era2 - 0.1 },
  { id: "gama", t0: T.era2, t1: T.para2 - 0.4 },
  { id: "tomsguide", t0: T.para2 - 0.3, t1: T.quepasa - 0.1 },
  { id: "price", t0: T.quepasa, t1: T.es2, full: true },
  { id: "pcgamer", t0: T.es2, t1: T.hasta - 0.1 },
  { id: "y2028", t0: T.hasta, t1: T.preven - 0.1 },
  { id: "y2035", t0: T.preven, t1: T.entonces - 0.1 },
  { id: "alternativa", t0: T.entonces, t1: T.pues + 1.5 },
  { id: "sinpc", t0: T.pues + 1.6, t1: T.nube - 0.1 },
  { id: "nube", t0: T.nube, t1: T.como - 0.1, full: true },
  { id: "netflix", t0: T.como, t1: T.servidor - 0.15 },
  { id: "servidor", t0: T.servidor - 0.1, t1: T.entonces3 + 1.6 },
  { id: "gfnHead", t0: T.entonces3 + 1.7, t1: T.cien - 0.15 },
  { id: "cien", t0: T.cien - 0.1, t1: T.pagar - 0.3 },
  { id: "plans", t0: T.pagar - 0.2, t1: T.osea - 0.1 },
  { id: "alquilas", t0: T.osea, t1: T.comentarios - 0.1 },
  { id: "pregunta", t0: T.comentarios, t1: T.sigueme - 0.1 },
  { id: "suscribe", t0: T.sigueme, t1: DURATION + 1, full: true },
];
const fullAt = (t: number) => EVS.find((e) => e.full && t >= e.t0 && t < e.t1);
// cuánto está "a pantalla completa" (0..1) con transición suave
const fullK = (t: number) => {
  let k = 0;
  for (const e of EVS) {
    if (!e.full) continue;
    const a = ease(t, e.t0 - 0.05, 0.45, Easing.inOut(Easing.cubic));
    const b = 1 - ease(t, e.t1 - 0.35, 0.4, Easing.inOut(Easing.cubic));
    k = Math.max(k, Math.min(a, b));
  }
  return k;
};

// ---------- fondo: face-cam ----------
const FaceCam: React.FC = () => {
  const t = useT();
  const k = fullK(t);
  const seg = CUTS.filter((c) => c <= t).length;
  const zoom = seg % 2 === 0 ? 1.0 : 1.07;
  const breathe = 1 + Math.sin(t * 0.35) * 0.008 + t * 0.0002;
  // tarjeta a la derecha → la cámara se desplaza un poco a la izquierda para dejarle sitio
  const card = EVS.find((e) => !e.full && t >= e.t0 && t < e.t1) ? 1 : 0;
  const shift = interpolate(card, [0, 1], [0, -150]);
  // pantalla completa → la cara se va a una miniatura abajo a la izquierda
  const pipW = 430;
  const pipH = 287;
  const pipX = 40;
  const pipY = H - pipH - 44;
  const fullW = W;
  const fullH = 1280;
  const w = interpolate(k, [0, 1], [fullW, pipW * 1.15]);
  const h = (w / fullW) * fullH;
  const boxW = interpolate(k, [0, 1], [W, pipW]);
  const boxH = interpolate(k, [0, 1], [H, pipH]);
  const boxX = interpolate(k, [0, 1], [0, pipX]);
  const boxY = interpolate(k, [0, 1], [0, pipY]);
  const r = interpolate(k, [0, 1], [0, 26]);
  return (
    <div style={{ position: "absolute", left: boxX, top: boxY, width: boxW, height: boxH, overflow: "hidden", borderRadius: r, boxShadow: k > 0.05 ? `0 18px 50px rgba(0,0,0,${0.55 * k}), 0 0 0 ${4 * k}px rgba(255,255,255,0.9)` : undefined, zIndex: k > 0.5 ? 30 : 0 }}>
      <div style={{ position: "absolute", left: (boxW - w) / 2 + shift * (1 - k) - (k * w * 0.02), top: (boxH - h) / 2 - 20 * (1 - k), width: w, height: h, transform: `scale(${zoom * breathe})`, transformOrigin: "40% 38%" }}>
        <OffthreadVideo src={staticFile("gaming/facecam.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* gradación suave y viñeta para que las tarjetas destaquen */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 38% 45%, transparent 45%, rgba(10,4,18,0.55))" }} />
      <AbsoluteFill style={{ background: `linear-gradient(90deg, transparent 50%, rgba(12,6,24,${0.35 * card * (1 - k)}))` }} />
    </div>
  );
};

// ---------- piezas ----------
const Card: React.FC<{ ev: Ev; w?: number; children: React.ReactNode; top?: number; tilt?: number; pad?: number; bg?: string }> = ({ ev, w = 660, children, top = 130, tilt = 0, pad = 0, bg }) => {
  const t = useT();
  const sp = useSpr();
  const pin = sp(ev.t0, 140, 17);
  const pout = ease(t, ev.t1 - 0.3, 0.3, Easing.in(Easing.cubic));
  const v = ev.t0 === 0 ? 1 - pout : pin * (1 - pout);
  if (t < ev.t0 - 0.05 || t > ev.t1 + 0.05) return null;
  const x = W - w - 70 + (1 - v) * 160;
  const fl = Math.sin(t * 1.3 + ev.t0) * 5;
  return (
    <div style={{ position: "absolute", left: x, top: top + fl, width: w, opacity: v, transform: `rotate(${tilt + (1 - v) * 3}deg) scale(${0.94 + 0.06 * v})`, transformOrigin: "100% 0%", padding: pad, background: bg, borderRadius: bg ? 26 : 0, boxShadow: bg ? "0 30px 70px rgba(0,0,0,0.5)" : undefined }}>
      {children}
    </div>
  );
};

const Photo: React.FC<{ src: string; h?: number; label?: string; contain?: boolean; bg?: string; glow?: string; t0?: number }> = ({ src, h = 430, label, contain, bg = "#111", glow, t0 = 0 }) => {
  const t = useT();
  const kb = 1.04 + (t - t0) * 0.01;
  return (
    <div style={{ position: "relative" }}>
      <div style={{ height: h, borderRadius: 24, overflow: "hidden", background: bg, boxShadow: glow ? `0 0 0 5px ${glow}, 0 0 50px ${glow}, 0 30px 70px rgba(0,0,0,0.55)` : "0 0 0 4px rgba(255,255,255,0.92), 0 30px 70px rgba(0,0,0,0.55)" }}>
        <Img src={staticFile("gaming/" + src)} style={{ width: "100%", height: "100%", objectFit: contain ? "contain" : "cover", transform: `scale(${contain ? 1 : kb})` }} />
      </div>
      {label ? <Label text={label} /> : null}
    </div>
  );
};

const Label: React.FC<{ text: string; color?: string; dark?: boolean }> = ({ text, color = "#fff", dark }) => (
  <div style={{ display: "inline-block", marginTop: 22, padding: "10px 22px", borderRadius: 14, background: dark ? "rgba(10,10,18,0.82)" : color, color: dark ? "#fff" : "#111", fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 0.3, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>{text}</div>
);

const Head: React.FC<{ src: string; w?: number }> = ({ src }) => (
  <div style={{ borderRadius: 18, overflow: "hidden", boxShadow: "0 0 0 4px rgba(255,255,255,0.9), 0 30px 70px rgba(0,0,0,0.55)", background: "#fff" }}>
    <Img src={staticFile("gaming/" + src)} style={{ width: "100%", display: "block" }} />
  </div>
);

const Logo: React.FC<{ src: string; size?: number; bg?: string; delay: number; svgColor?: string }> = ({ src, size = 120, bg = "#fff", delay }) => {
  const sp = useSpr();
  const v = sp(delay, 180, 12);
  return (
    <div style={{ width: size, height: size, borderRadius: 26, background: bg, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${v})`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)", overflow: "hidden" }}>
      <Img src={staticFile("gaming/" + src)} style={{ width: "72%", height: "72%", objectFit: "contain" }} />
    </div>
  );
};

// ---------- tarjetas por evento ----------
const CommentCard: React.FC<{ ev: Ev }> = ({ ev }) => (
  <Card ev={ev} w={670} top={170} tilt={-1.5} pad={34} bg="#fff">
    <div style={{ display: "flex", gap: 22, alignItems: "flex-start", fontFamily: SANS }}>
      <div style={{ width: 74, height: 74, borderRadius: 37, background: "linear-gradient(135deg,#7b5cff,#ff8a3d)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: 34 }}>D</div>
      <div>
        <div style={{ fontSize: 26, color: "#606060", fontWeight: 600 }}>@dani_gamer · hace 2 h</div>
        <div style={{ fontSize: 42, color: "#0f0f0f", fontWeight: 700, lineHeight: 1.22, marginTop: 8 }}>¿Cómo será jugar dentro de 10 años? ¿Bajarán los precios?</div>
        <div style={{ display: "flex", gap: 30, marginTop: 18, fontSize: 26, color: "#606060", fontWeight: 700 }}>
          <span>1,2 K me gusta</span>
          <span>Responder</span>
        </div>
      </div>
    </div>
  </Card>
);

const BigText: React.FC<{ ev: Ev; big: string; small?: string; color?: string; top?: number }> = ({ ev, big, small, color = TQ, top = 230 }) => {
  const t = useT();
  const sp = useSpr();
  const v = sp(ev.t0 + 0.05, 160, 13);
  return (
    <Card ev={ev} w={670} top={top}>
      <div style={{ textAlign: "center", fontFamily: MONTS }}>
        <div style={{ fontSize: big.length > 5 ? 140 : 200, fontWeight: 900, color, lineHeight: 1, whiteSpace: "nowrap", transform: `scale(${0.7 + 0.3 * v})`, textShadow: "0 8px 0 rgba(0,0,0,0.35), 0 0 60px rgba(0,0,0,0.5)", WebkitTextStroke: "4px rgba(10,10,20,0.6)" }}>{big}</div>
        {small ? <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 800, color: "#fff", marginTop: 18, textShadow: "0 4px 16px rgba(0,0,0,0.7)", opacity: ease(t, ev.t0 + 0.35, 0.4) }}>{small}</div> : null}
      </div>
    </Card>
  );
};

const PS5Card: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const x = ease(t, T.consolas + 0.1, 0.35);
  return (
    <Card ev={ev} w={640} top={140}>
      <div style={{ position: "relative", height: 560, borderRadius: 26, background: "radial-gradient(circle at 50% 40%, #2b3a66, #0d1022 70%)", boxShadow: "0 0 0 4px rgba(255,255,255,0.9), 0 30px 70px rgba(0,0,0,0.55)", overflow: "hidden" }}>
        <Img src={staticFile("gaming/ps5.png")} style={{ position: "absolute", left: 0, top: 20, width: "100%", height: 520, objectFit: "contain" }} />
        <div style={{ position: "absolute", right: 26, top: 22, display: "flex", gap: 14 }}>
          <Logo src="si_playstation.svg" size={86} delay={ev.t0 + 0.2} />
          <Logo src="logo_xbox.png" size={86} bg="#000" delay={ev.t0 + 0.3} />
          <Logo src="logo_nintendo.png" size={86} bg="#e60012" delay={ev.t0 + 0.4} />
        </div>
      </div>
      <div style={{ opacity: x }}><Label text="No son las consolas" dark /></div>
    </Card>
  );
};

const DataCenterFull: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const sp = useSpr();
  const ram = sp(T.ram - 0.1, 150, 15);
  const iaV = sp(ev.t0 + 0.15, 160, 14);
  return (
    <FullBg ev={ev} src="datacenter.jpg">
      <div style={{ position: "absolute", left: 110, top: 120, fontFamily: MONTS, fontWeight: 900, fontSize: 120, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,0.6)", transform: `scale(${iaV})`, transformOrigin: "0 50%" }}>
        IA <span style={{ color: TQ }}>=</span> <span style={{ fontSize: 70 }}>centros de datos</span>
      </div>
      <div style={{ position: "absolute", right: 120, top: 300, width: 720, opacity: ram, transform: `translateY(${(1 - ram) * 60}px) rotate(2deg)` }}>
        <Photo src="ram_pcgamer_og.jpg" h={400} label="Toda la RAM" t0={T.ram} />
      </div>
      <Counter t={t} />
    </FullBg>
  );
};
const Counter: React.FC<{ t: number }> = () => null;

const FullBg: React.FC<{ ev: Ev; src?: string; children?: React.ReactNode; tint?: string; blur?: number }> = ({ ev, src, children, tint = "rgba(10,6,26,0.45)", blur = 0 }) => {
  const t = useT();
  if (t < ev.t0 - 0.1 || t > ev.t1 + 0.1) return null;
  const k = fullK(t);
  const kb = 1.06 + (t - ev.t0) * 0.012;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, k * 1.4), zIndex: 10 }}>
      <AbsoluteFill style={{ background: "linear-gradient(135deg,#1b0f3a,#3a1630 60%,#4a2410)" }} />
      {src ? <Img src={staticFile("gaming/" + src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})`, filter: blur ? `blur(${blur}px) brightness(0.7)` : undefined }} /> : null}
      <AbsoluteFill style={{ background: tint }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55))" }} />
      {children}
    </AbsoluteFill>
  );
};

const MismaCard: React.FC<{ ev: Ev }> = ({ ev }) => (
  <Card ev={ev} w={670} top={130}>
    <Photo src="ram_pcgamer_og.jpg" h={400} t0={ev.t0} />
    <div style={{ display: "flex", gap: 18, marginTop: 26, alignItems: "center" }}>
      <Label text="Tu PC" />
      <span style={{ color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 40, marginTop: 20 }}>y</span>
      <Label text="tu consola" />
    </div>
  </Card>
);

const MicronCard: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const sp = useSpr();
  const three = sp(T.tres, 170, 14);
  const fix = sp(T.prod - 0.05, 200, 13);
  return (
    <Card ev={ev} w={670} top={110}>
      <Photo src="micron2028_og.jpg" h={360} t0={ev.t0} />
      <div style={{ display: "flex", gap: 14, marginTop: 24, opacity: three, transform: `translateY(${(1 - three) * 30}px)` }}>
        {["Samsung", "SK hynix", "Micron"].map((n, i) => (
          <div key={n} style={{ padding: "12px 22px", borderRadius: 14, background: n === "Micron" ? TQ : "rgba(255,255,255,0.92)", color: "#111", fontFamily: SANS, fontWeight: 800, fontSize: 32, transform: `scale(${sp(T.tres + i * 0.12, 200, 12)})` }}>{n}</div>
        ))}
      </div>
      {t > T.prod - 0.1 ? (
        <div style={{ marginTop: 26, display: "inline-flex", alignItems: "baseline", gap: 18, padding: "12px 24px", borderRadius: 16, background: "#fff8d6", transform: `rotate(-2deg) scale(${fix})`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "#888", textDecoration: "line-through", textDecorationColor: "#e0312b", textDecorationThickness: 5 }}>producidoras</span>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#d4241c" }}>productoras*</span>
        </div>
      ) : null}
    </Card>
  );
};

const CrucialHeadFull: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const sp = useSpr();
  const v = sp(ev.t0 + 0.15, 130, 16);
  const shake = t - ev.t0 < 0.35 ? Math.sin((t - ev.t0) * 70) * 6 * (1 - (t - ev.t0) / 0.35) : 0;
  return (
    <FullBg ev={ev} src="crucial_pcgamer_og.jpg" blur={10} tint="rgba(12,4,20,0.35)">
      <div style={{ position: "absolute", left: 560, top: 110, width: 860, transform: `translateY(${(1 - v) * 80}px) translateX(${shake}px) rotate(-1deg)`, opacity: v }}>
        <Head src="crucial_pcgamer_head.png" />
      </div>
      <div style={{ position: "absolute", right: 120, bottom: 300, transform: `scale(${sp(ev.t0 + 0.6, 200, 12)}) rotate(6deg)`, padding: "14px 30px", background: "#e0312b", color: "#fff", fontFamily: MONTS, fontWeight: 900, fontSize: 56, borderRadius: 16, boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>CIERRA</div>
    </FullBg>
  );
};

const CrucialCard: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const rgb = ease(t, T.luces - 0.1, 0.4);
  const hue = (t * 120) % 360;
  return (
    <Card ev={ev} w={670} top={140}>
      <Photo src="crucial_tomsguide_og.jpg" h={420} t0={ev.t0} glow={rgb > 0.01 ? `hsla(${hue},95%,60%,${rgb})` : undefined} />
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Label text="Crucial" color={TQ} />
        <div style={{ opacity: rgb }}><Label text="RGB" color={`hsl(${hue},90%,65%)`} /></div>
      </div>
    </Card>
  );
};

const GamaCard: React.FC<{ ev: Ev }> = ({ ev }) => {
  const sp = useSpr();
  const tiers = [
    { n: "Básica", h: 150, c: "rgba(255,255,255,0.5)" },
    { n: "Media-alta", h: 270, c: TQ, hi: true },
    { n: "Premium", h: 380, c: "rgba(255,255,255,0.5)" },
  ];
  return (
    <Card ev={ev} w={680} top={180} pad={40} bg="rgba(14,10,30,0.82)">
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#fff", marginBottom: 30 }}>Gamas de RAM</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 34, height: 400 }}>
        {tiers.map((x, i) => {
          const v = sp(ev.t0 + 0.15 + i * 0.12, 150, 15);
          return (
            <div key={x.n} style={{ flex: 1, textAlign: "center" }}>
              {x.hi ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: TQ, marginBottom: 10, opacity: v }}>Crucial</div> : null}
              <div style={{ height: x.h * v, background: x.c, borderRadius: 14, boxShadow: x.hi ? `0 0 40px ${TQ}` : undefined }} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#fff", marginTop: 12 }}>{x.n}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const HeadCard: React.FC<{ ev: Ev; src: string; w?: number; extra?: React.ReactNode }> = ({ ev, src, w = 670, extra }) => (
  <Card ev={ev} w={w} top={150} tilt={1}>
    <Head src={src} />
    {extra}
  </Card>
);

const PriceFull: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const sp = useSpr();
  const t80 = A("80") - 0.2;
  const t300 = A("300") - 0.2;
  const a = sp(t80, 140, 16);
  const grow = ease(t, t300, 0.9, Easing.out(Easing.cubic));
  const price = Math.round(80 + 220 * grow);
  const red = grow;
  return (
    <FullBg ev={ev} src="ram_pcgamer_og.jpg" blur={14} tint="rgba(14,6,30,0.6)">
      <div style={{ position: "absolute", left: 560, right: 140, top: 120, fontFamily: SANS }}>
        <div style={{ fontSize: 50, fontWeight: 800, color: "#fff", opacity: ease(t, ev.t0, 0.4) }}>Kit de RAM <span style={{ color: TQ }}>32 GB DDR5</span></div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 90, height: 600, marginTop: 30 }}>
          <div style={{ textAlign: "center", width: 300, opacity: a }}>
            <div style={{ fontFamily: MONTS, fontWeight: 900, fontSize: 80, color: "#fff" }}>80 $</div>
            <div style={{ height: 120 * a, background: "rgba(255,255,255,0.75)", borderRadius: 18, marginTop: 14 }} />
            <div style={{ fontSize: 34, fontWeight: 700, color: "#ddd", marginTop: 14 }}>antes</div>
          </div>
          <div style={{ textAlign: "center", width: 300, opacity: ease(t, t300 - 0.1, 0.3) }}>
            <div style={{ fontFamily: MONTS, fontWeight: 900, fontSize: 96, whiteSpace: "nowrap", color: `rgb(255,${Math.round(255 - 180 * red)},${Math.round(255 - 200 * red)})` }}>{price}{grow > 0.98 ? "+" : ""} $</div>
            <div style={{ height: 120 + 260 * grow, background: "linear-gradient(180deg,#ff4d3d,#b3161b)", borderRadius: 18, marginTop: 14, boxShadow: `0 0 ${50 * grow}px rgba(255,60,40,0.7)` }} />
            <div style={{ fontSize: 34, fontWeight: 700, color: "#ddd", marginTop: 14 }}>ahora</div>
          </div>
        </div>
      </div>
    </FullBg>
  );
};

const Y2035: React.FC<{ ev: Ev }> = ({ ev }) => <BigText ev={ev} big="¿2035?" small="en el peor caso" color="#ffb04d" />;

const AltCard: React.FC<{ ev: Ev }> = ({ ev }) => <BigText ev={ev} big="¿Y ahora?" small="la alternativa" color="#fff" top={260} />;

const SinPC: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const slash = ease(t, ev.t0 + 0.4, 0.35);
  return (
    <Card ev={ev} w={600} top={170}>
      <svg width={600} height={460} viewBox="0 0 600 460">
        <rect x={90} y={40} width={420} height={280} rx={22} fill="#1d2233" stroke="#fff" strokeWidth={10} />
        <rect x={115} y={65} width={370} height={230} rx={10} fill="url(#g)" />
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#14D3D6" /><stop offset="1" stopColor="#7b5cff" /></linearGradient>
        </defs>
        <rect x={270} y={320} width={60} height={60} fill="#fff" />
        <rect x={190} y={378} width={220} height={20} rx={10} fill="#fff" />
        <line x1={70} y1={420} x2={70 + 460 * slash} y2={420 - 400 * slash} stroke="#e0312b" strokeWidth={30} strokeLinecap="round" />
      </svg>
      <div style={{ textAlign: "center" }}><Label text="Sin ordenador" color="#fff" /></div>
    </Card>
  );
};

const NubeFull: React.FC<{ ev: Ev }> = ({ ev }) => {
  const sp = useSpr();
  const v = sp(ev.t0 + 0.4, 150, 15);
  return (
    <FullBg ev={ev} src="gfn_cap_og.jpg" tint="rgba(8,10,20,0.25)">
      <div style={{ position: "absolute", left: 560, top: 110, transform: `scale(${v})`, transformOrigin: "0 50%", display: "flex", alignItems: "center", gap: 24 }}>
        <svg width={130} height={90} viewBox="0 0 130 90"><path d="M35 82 H100 a26 26 0 0 0 0-52 a34 34 0 0 0-64-6 a28 28 0 0 0-1 58z" fill="#fff" /></svg>
        <div style={{ fontFamily: MONTS, fontWeight: 900, fontSize: 84, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>Jugar en la nube</div>
      </div>
    </FullBg>
  );
};

const NetflixCard: React.FC<{ ev: Ev }> = ({ ev }) => (
  <Card ev={ev} w={620} top={200} pad={46} bg="rgba(14,10,24,0.88)">
    <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
      <div style={{ width: 170, height: 170, borderRadius: 32, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 3px #333" }}>
        <Img src={staticFile("gaming/si_netflix.svg")} style={{ width: 110, height: 110, filter: "invert(17%) sepia(97%) saturate(6000%) hue-rotate(352deg) brightness(95%)" }} />
      </div>
      <div style={{ fontFamily: SANS, color: "#fff" }}>
        <div style={{ fontSize: 40, fontWeight: 600, color: "#bbb" }}>como Netflix</div>
        <div style={{ fontSize: 64, fontWeight: 900 }}>Cuota</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: TQ }}>cada mes</div>
      </div>
    </div>
  </Card>
);

const ServidorCard: React.FC<{ ev: Ev }> = ({ ev }) => (
  <Card ev={ev} w={670} top={150}>
    <Photo src="datacenter.jpg" h={420} t0={ev.t0} label="El juego corre en un servidor" />
  </Card>
);

const CienCard: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const fill = ease(t, ev.t0 + 0.2, 1.6, Easing.inOut(Easing.cubic));
  return (
    <Card ev={ev} w={640} top={190} pad={44} bg="rgba(14,10,24,0.9)">
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Img src={staticFile("gaming/si_nvidia.svg")} style={{ width: 70, height: 70, filter: "invert(66%) sepia(84%) saturate(530%) hue-rotate(40deg)" }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>GeForce NOW</div>
      </div>
      <div style={{ fontFamily: MONTS, fontWeight: 900, fontSize: 150, color: "#76b900", lineHeight: 1.1, marginTop: 16 }}>100 h</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff" }}>al mes, como máximo</div>
      <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,0.15)", marginTop: 30, overflow: "hidden" }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", background: fill > 0.97 ? "#e0312b" : "#76b900" }} />
      </div>
    </Card>
  );
};

const PlansCard: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const sp = useSpr();
  const lim = ease(t, T.limiten - 0.2, 0.4);
  const plans = [
    { n: "Performance", p: "9,99 $" },
    { n: "Ultimate", p: "19,99 $" },
  ];
  return (
    <Card ev={ev} w={670} top={160} pad={40} bg="#fff">
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#555" }}>Suscripción para jugar</div>
      <div style={{ display: "flex", gap: 24, marginTop: 24 }}>
        {plans.map((x, i) => (
          <div key={x.n} style={{ flex: 1, padding: 28, borderRadius: 20, background: i ? "#111" : "#f2f2f2", color: i ? "#fff" : "#111", transform: `scale(${sp(ev.t0 + 0.2 + i * 0.15, 170, 14)})` }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>{x.n}</div>
            <div style={{ fontFamily: MONTS, fontWeight: 900, fontSize: 62, marginTop: 8 }}>{x.p}</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, opacity: 0.7 }}>al mes</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 26, opacity: lim, transform: `scale(${0.9 + 0.1 * lim})`, display: "inline-block", padding: "12px 22px", borderRadius: 14, background: "#e0312b", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 36 }}>+ límite de horas</div>
    </Card>
  );
};

const AlquilasCard: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const b = ease(t, A("alquilar") - 0.1, 0.35);
  return (
    <Card ev={ev} w={640} top={250}>
      <div style={{ fontFamily: MONTS, fontWeight: 900, fontSize: 88, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,0.6)", lineHeight: 1.1, textAlign: "right" }}>
        No es tuyo.
        <div style={{ color: "#ffb04d", opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>Lo alquilas.</div>
      </div>
    </Card>
  );
};

const PreguntaCard: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const typed = "Yo no pagaría…";
  const n = Math.floor(clamp01((t - ev.t0 - 0.8) / 1.6) * typed.length);
  return (
    <Card ev={ev} w={670} top={190} pad={36} bg="#fff">
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#0f0f0f" }}>¿Pagarías por jugar así?</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: TQ }} />
        <div style={{ flex: 1, borderBottom: "3px solid #0f0f0f", paddingBottom: 10, fontFamily: SANS, fontSize: 34, color: "#333", fontWeight: 600 }}>
          {typed.slice(0, n)}
          <span style={{ opacity: Math.floor(t * 2) % 2 ? 1 : 0 }}>|</span>
        </div>
      </div>
      <div style={{ marginTop: 20, textAlign: "right" }}>
        <span style={{ padding: "10px 24px", borderRadius: 20, background: "#065fd4", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 28 }}>Comentar</span>
      </div>
    </Card>
  );
};

const SubscribeFull: React.FC<{ ev: Ev }> = ({ ev }) => {
  const t = useT();
  const sp = useSpr();
  const v = sp(ev.t0 + 0.2, 140, 15);
  const click = A("sigueme") + 1.1;
  const done = t > click;
  const press = t > click - 0.15 && t < click + 0.1 ? 0.92 : 1;
  return (
    <FullBg ev={ev}>
      <div style={{ position: "absolute", left: 560, top: 300, width: 1000, padding: 50, borderRadius: 34, background: "rgba(255,255,255,0.97)", transform: `scale(${v})`, display: "flex", alignItems: "center", gap: 40, boxShadow: "0 40px 90px rgba(0,0,0,0.5)" }}>
        <div style={{ width: 190, height: 190, borderRadius: 95, background: "#ffe9d6", overflow: "hidden", flexShrink: 0 }}>
          <Img src={staticFile("mascota/mascota.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1, fontFamily: SANS }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: "#0f0f0f" }}>noticiasde.ia</div>
          <div style={{ fontSize: 30, fontWeight: 600, color: "#606060", marginTop: 6 }}>IA y tecnología, explicadas fácil</div>
          <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 16, padding: "18px 40px", borderRadius: 40, background: done ? "#e5e5e5" : "#0f0f0f", color: done ? "#0f0f0f" : "#fff", fontSize: 38, fontWeight: 800, transform: `scale(${press})` }}>
            {done ? "Suscrito" : "Suscribirse"}
            {done ? (
              <svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5-6.7V3a2 2 0 0 0-4 0v1.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" fill="#0f0f0f" /></svg>
            ) : null}
          </div>
        </div>
      </div>
      {/* cursor */}
      <svg width={60} height={60} viewBox="0 0 24 24" style={{ position: "absolute", left: interpolate(ease(t, ev.t0 + 0.4, 0.7), [0, 1], [1700, 1010]), top: interpolate(ease(t, ev.t0 + 0.4, 0.7), [0, 1], [1000, 640]), opacity: ease(t, ev.t0 + 0.3, 0.2) }}>
        <path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#000" strokeWidth={1.5} />
      </svg>
    </FullBg>
  );
};

// ---------- subtítulos (2–3 palabras, limpios) ----------
type Chunk = { text: string; s: number; e: number; fix?: boolean };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: Wd[] = [];
  const flush = () => {
    if (!cur.length) return;
    const fix = cur.some((w) => /producidor/i.test(w.w));
    out.push({ text: cur.map((w) => (/producidor/i.test(w.w) ? "productoras*" : w.w)).join(" "), s: cur[0].start, e: cur[cur.length - 1].end, fix });
    cur = [];
  };
  WORDS.forEach((w, i) => {
    cur.push(w);
    const next = WORDS[i + 1];
    const gap = next ? next.start - w.end : 9;
    const len = cur.map((x) => x.w).join(" ").length;
    if (cur.length >= 3 || len > 18 || /[.,?!]$/.test(w.w) || gap > 0.35) flush();
  });
  flush();
  for (let i = 0; i < out.length; i++) out[i].e = Math.min(out[i].e + 0.25, out[i + 1] ? out[i + 1].s : out[i].e + 0.6);
  return out;
})();

const Captions: React.FC = () => {
  const t = useT();
  const c = CHUNKS.find((x) => t >= x.s - 0.03 && t < x.e);
  if (!c) return null;
  const k = ease(t, c.s - 0.03, 0.12);
  const txt = c.text.replace(/[.,]$/g, "");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", zIndex: 40 }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, color: c.fix ? "#ffd84d" : "#fff", letterSpacing: 0.2, opacity: k, textShadow: "0 0 3px #000, 0 0 3px #000, 0 4px 14px rgba(0,0,0,0.85)", WebkitTextStroke: "1.5px rgba(0,0,0,0.65)" }}>{txt}</span>
    </div>
  );
};

// ---------- mascota pequeña ----------
const gestAt = (t: number): keyof typeof GEST => {
  if (t > T.sigueme) return "wave";
  if (t > T.entonces && t < T.pues + 1.5) return "shrug";
  if (t > T.cien - 0.2 && t < T.cien + 1.6) return "cheer";
  const ev = EVS.find((e) => t >= e.t0 && t < e.t0 + 1.4 && e.t0 > 0);
  if (ev) return "point";
  return "idle";
};
const MiniMascot: React.FC = () => {
  const t = useT();
  const cv = useRef<HTMLCanvasElement>(null);
  const sp = useSpr();
  const s = 0.24;
  const CW = Math.ceil(900 * s);
  const CH = Math.ceil(1150 * s);
  const vin = sp(5.4, 150, 14);
  const end = t > T.sigueme ? ease(t, T.sigueme, 0.6) : 0;
  const scale = 1 + end * 0.6;
  const hop = EVS.reduce((a, e) => (e.t0 > 1 && t > e.t0 && t < e.t0 + 0.4 ? Math.sin(((t - e.t0) / 0.4) * Math.PI) * 18 : a), 0);
  const talk = 0; // la que habla es la voz de Adnan: la mascota solo reacciona
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, CW, CH);
    mascot(c, { x: CW / 2, y: CH - 14, s, t, talk: talk + (t > T.sigueme ? Math.abs(Math.sin(t * 8)) * 0.3 : 0), blink: blinkAt(t, 2), aura: 0.4, look: [-0.5, -0.5], ...GEST[gestAt(t)](t) });
  });
  return (
    <div style={{ position: "absolute", right: 40 + end * 90, bottom: 24 + end * 10, width: CW, height: CH, transform: `translateX(${(1 - vin) * 300}px) translateY(${-hop}px) scale(${scale}) scaleX(-1)`, transformOrigin: "50% 100%", zIndex: 35 }}>
      <canvas ref={cv} width={CW} height={CH} />
    </div>
  );
};
void ENV;

// ---------- marca ----------
const Brand: React.FC = () => (
  <div style={{ position: "absolute", left: 48, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 10px rgba(0,0,0,0.6)", zIndex: 45 }}>
    noticiasde<span style={{ color: TQ }}>.ia</span>
  </div>
);

const RENDER: Record<string, React.FC<{ ev: Ev }>> = {
  comment: CommentCard,
  y2036: ({ ev }) => <BigText ev={ev} big="2036" small="¿cómo jugaremos?" />,
  ps5: PS5Card,
  datacenter: DataCenterFull,
  misma: MismaCard,
  micron: MicronCard,
  crucialHead: CrucialHeadFull,
  crucial: CrucialCard,
  gama: GamaCard,
  tomsguide: ({ ev }) => <HeadCard ev={ev} src="crucial_tomsguide_head.png" />,
  price: PriceFull,
  pcgamer: ({ ev }) => <HeadCard ev={ev} src="ram_pcgamer_head.png" w={670} />,
  y2028: ({ ev }) => <HeadCard ev={ev} src="micron2028_head.png" w={670} extra={<div style={{ textAlign: "right" }}><Label text="Hasta 2028" color="#ffb04d" /></div>} />,
  y2035: Y2035,
  alternativa: AltCard,
  sinpc: SinPC,
  nube: NubeFull,
  netflix: NetflixCard,
  servidor: ServidorCard,
  gfnHead: ({ ev }) => <HeadCard ev={ev} src="gfn_cap_head.png" w={670} />,
  cien: CienCard,
  plans: PlansCard,
  alquilas: AlquilasCard,
  pregunta: PreguntaCard,
  suscribe: SubscribeFull,
};

export const GamingYT: React.FC = () => {
  const t = useT();
  const fadeOut = 1 - ease(t, DURATION - 0.6, 0.6);
  const cardEvs = EVS.filter((e) => !e.full);
  const fullEvs = EVS.filter((e) => e.full);
  void fullAt;
  return (
    <AbsoluteFill style={{ background: "#120a1c" }}>
      <FaceCam />
      {fullEvs.map((e) => {
        const C = RENDER[e.id];
        return <C key={e.id} ev={e} />;
      })}
      <AbsoluteFill style={{ zIndex: 20 }}>
        {cardEvs.map((e) => {
          const C = RENDER[e.id];
          return <C key={e.id} ev={e} />;
        })}
      </AbsoluteFill>
      <MiniMascot />
      <Captions />
      <Brand />
      <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})`, zIndex: 60 }} />
      <Audio src={staticFile("mix/gaming.wav")} />
    </AbsoluteFill>
  );
};
