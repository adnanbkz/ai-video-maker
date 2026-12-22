// Reel "Si tu app borra fotos en Europa, pagas tú" (2026-12-22). Voz IA (Emilio eleven_v4, frase a frase), ~39 s.
// Noticia: Directiva (UE) 2024/2853 de responsabilidad por productos defectuosos (el software ya es un producto).
// Formato "Explicación 2D" (formatos/explicacion-2d.md), base src/veracrypt/VeraReel.tsx.
// Escenas ancladas a la transcripción (src/softwareue.timing.json).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, Easing, interpolate } from "remotion";
import { Timing, clamp01, makeA, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../softwareue.timing.json";
import envJson from "../softwareue.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1].end;
export const DURATION = LAST + 1.1;

const FONTS: [string, string, string][] = [
  ["BC", "BarlowCondensed-SemiBold.ttf", "600"],
  ["BC", "BarlowCondensed-ExtraBold.ttf", "800"],
  ["BC", "BarlowCondensed-Black.ttf", "900"],
  ["PM", "IBMPlexMono-Regular.ttf", "400"],
  ["PM", "IBMPlexMono-Medium.ttf", "500"],
  ["PM", "IBMPlexMono-SemiBold.ttf", "600"],
  ["PM", "IBMPlexMono-SemiBold.ttf", "700"],
];
if (typeof window !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("fuentes");
  Promise.all(
    FONTS.map(([fam, file, w]) =>
      new FontFace(fam, `url(${staticFile(`fonts/${file}`)})`, { weight: w }).load().then((f) => {
        document.fonts.add(f);
      })
    )
  ).then(() => continueRender(h));
}

// ---------- tiempos ----------
const T = {
  borra: A("borra"),
  fotos0: A("fotos", 0),
  europa: A("europa"),
  pagas: A("pagas"),
  aunque: A("aunque"),
  culpa: A("culpa"),
  s1: A("hace"),
  ley: A("ley"),
  apps: A("apps"),
  ia: A("ia"),
  s2: A("si", 1),
  falla: A("falla"),
  dano0: A("daño"),
  paga: A("paga"),
  s3: A("pues"),
  app2: A("app", 1),
  igual: A("igual"),
  s4: A("borrarle"),
  datos0: A("datos", 0),
  dano1: A("daño", 1),
  s5: A("pero"),
  actualizaciones0: A("actualizaciones", 0),
  mientras: A("mientras"),
  respondiendo: A("respondiendo"),
  s6: A("faltó"),
  parche: A("parche"),
  libras: A("libras"),
  s7: A("que", 1),
  nada: A("nada"),
  pagan: A("pagan"),
  datos1: A("datos", 1),
  entra: A("entra"),
  s8: A("así"),
  seguro: A("seguro"),
  actualizaciones1: A("actualizaciones", 1),
  documentacion: A("documentación"),
  s9: A("mándaselo"),
  amigo: A("amigo"),
  fotos1: A("fotos", 1),
};
export const TIMES = T;

const RED = "#D42A2F";
const INK = "#141414";
const PAPER = "#EEECE8";
const GREEN = "#1F8A4C";
const BC = "BC, 'Barlow Condensed', sans-serif";
const PM = "PM, 'IBM Plex Mono', monospace";

const E = Easing.out(Easing.cubic);
const ramp = (t: number, t0: number, d: number) => E(clamp01((t - t0) / d));

// ---------- piezas comunes ----------
const Card: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dx?: number }> = ({ at, children, style, dx = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02) return null;
  const k = sp(at, 210, 18);
  return <div style={{ opacity: clamp01(k * 1.6), transform: `translate(${(1 - k) * dx}px, ${(1 - k) * 46}px)`, ...style }}>{children}</div>;
};

const Corners: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const c = dark ? "#555" : "#2a2a2a";
  const b = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 44, height: 44, borderColor: c, borderStyle: "solid", borderWidth: 0, ...s }} />;
  return (
    <>
      {b({ left: 60, top: 220, borderLeftWidth: 3, borderTopWidth: 3 })}
      {b({ right: 60, top: 220, borderRightWidth: 3, borderTopWidth: 3 })}
      {b({ left: 60, top: 1676, borderLeftWidth: 3, borderBottomWidth: 3 })}
      {b({ right: 60, top: 1676, borderRightWidth: 3, borderBottomWidth: 3 })}
    </>
  );
};

const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #F4F2EF 0%, #ECEAE6 60%, #DEDBD6 100%)` }}>
    <AbsoluteFill
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='.06'/%3E%3C/svg%3E")`,
      }}
    />
  </AbsoluteFill>
);

const Head: React.FC<{ at: number; label: string; l1: string; l2: string; size?: number }> = ({ at, label, l1, l2, size = 98 }) => {
  const { t } = useT();
  const k1 = ramp(t, at, 0.35);
  const k2 = ramp(t, at + 0.12, 0.35);
  const k3 = ramp(t, at + 0.24, 0.35);
  return (
    <>
      <div style={{ position: "absolute", left: 90, top: 290, font: `600 25px ${PM}`, letterSpacing: 2, color: RED, display: "flex", alignItems: "center", gap: 12, opacity: k1, transform: `translateX(${(1 - k1) * -20}px)` }}>
        <div style={{ width: 16, height: 16, background: RED }} />
        {label}
      </div>
      <div style={{ position: "absolute", left: 90, top: 335, font: `800 ${size}px/0.93 ${BC}`, textTransform: "uppercase", letterSpacing: 0.5, color: INK }}>
        <div style={{ overflow: "hidden" }}>
          <div style={{ transform: `translateY(${(1 - k2) * 100}%)` }}>{l1}</div>
        </div>
        <div style={{ overflow: "hidden", color: RED }}>
          <div style={{ transform: `translateY(${(1 - k3) * 100}%)` }}>{l2}</div>
        </div>
      </div>
    </>
  );
};

const Stack: React.FC<{ children: React.ReactNode; top?: number; gap?: number }> = ({ children, top = 580, gap = 26 }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

const Row: React.FC<{ ic: React.ReactNode; t1: React.ReactNode; t2: string; n?: React.ReactNode; red?: boolean; nColor?: string; dim?: boolean }> = ({ ic, t1, t2, n, red, nColor, dim }) => (
  <div style={{ border: `2.5px solid ${red ? RED : "#222"}`, background: "#FAF9F7", padding: "28px 28px", display: "flex", alignItems: "center", gap: 24, opacity: dim ? 0.55 : 1 }}>
    <div style={{ width: 68, height: 68, borderRadius: 34, background: red ? RED : "#111", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `700 25px ${PM}`, flexShrink: 0 }}>{ic}</div>
    <div>
      <div style={{ font: `600 40px ${PM}`, letterSpacing: -0.5, color: INK }}>{t1}</div>
      <div style={{ font: `500 23px ${PM}`, letterSpacing: 2, color: "#666", marginTop: 6, textTransform: "uppercase" }}>{t2}</div>
    </div>
    {n ? <div style={{ marginLeft: "auto", font: `600 26px ${PM}`, color: nColor ?? RED, letterSpacing: 1, textAlign: "right", whiteSpace: "pre-line" }}>{n}</div> : null}
  </div>
);

const Tag: React.FC<{ children: React.ReactNode; white?: boolean; style?: React.CSSProperties }> = ({ children, white, style }) => (
  <div
    style={{
      position: "absolute",
      font: `600 22px ${PM}`,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      padding: "7px 12px",
      background: white ? "#FAF9F7" : RED,
      color: white ? "#111" : "#fff",
      border: white ? "2px solid #111" : undefined,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

const Dark: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "#141414", color: "#eee", padding: "30px 32px", border: "2.5px solid #111", font: `500 30px ${PM}`, ...style }}>{children}</div>
);

const Stamp: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; size?: number }> = ({ at, children, style, size = 62 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at) return null;
  const k = sp(at, 260, 12);
  return (
    <div
      style={{
        position: "absolute",
        font: `900 ${size}px/0.9 ${BC}`,
        color: RED,
        border: `6px solid ${RED}`,
        padding: "8px 14px",
        textAlign: "center",
        textTransform: "uppercase",
        transform: `rotate(-10deg) scale(${1.6 - 0.6 * k})`,
        opacity: 0.94,
        background: "rgba(238,236,232,0.75)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------- dibujos 2D ----------
// foto de galería: cielo + sol + montañas, cada una con su color
const PHOTO_COLS: [string, string, string][] = [
  ["#7FB3D5", "#F5C542", "#3E6B48"],
  ["#F2A65A", "#FCE38A", "#7A4E2D"],
  ["#A3C4BC", "#FFFFFF", "#2F4858"],
  ["#5D6D9E", "#F7E9A0", "#1F2A44"],
  ["#F6B8B8", "#FFF4D6", "#9E4A5A"],
  ["#9AD0EC", "#FFD369", "#30475E"],
];
const Photo: React.FC<{ i: number; size: number }> = ({ i, size }) => {
  const [sky, sun, hill] = PHOTO_COLS[i % PHOTO_COLS.length];
  const sx = 0.25 + ((i * 37) % 50) / 100;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block" }}>
      <rect width={100} height={100} fill={sky} />
      <circle cx={sx * 100} cy={30} r={11} fill={sun} />
      <path d={`M0 100 L0 70 L${25 + (i % 3) * 8} 45 L55 72 L75 52 L100 75 L100 100 Z`} fill={hill} />
    </svg>
  );
};

// móvil con galería; las fotos se borran una a una desde `del`
const Phone: React.FC<{ x: number; y: number; w: number; del?: number; t: number; label?: string }> = ({ x, y, w, del = 1e9, t, label = "Galería" }) => {
  const h = w * 2.02;
  const cols = 3;
  const pad = 12;
  const cell = (w - 36 - pad * 2 - (cols - 1) * 8) / cols;
  const N = 12;
  const gone = Math.max(0, Math.min(N, Math.floor((t - del) * 9)));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#111", borderRadius: w * 0.14, padding: 18, boxShadow: "0 0 0 3px #000" }}>
      <div style={{ width: "100%", height: "100%", background: "#F7F7F5", borderRadius: w * 0.1, overflow: "hidden", position: "relative" }}>
        <div style={{ height: 70, display: "flex", alignItems: "flex-end", padding: "0 22px 8px", font: `800 34px ${BC}`, color: "#111" }}>{label}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: pad }}>
          {Array.from({ length: N }).map((_, i) => {
            const k = i < gone ? 0 : 1;
            const dying = i === gone ? clamp01(((t - del) * 9) % 1) : 0;
            return (
              <div key={i} style={{ width: cell, height: cell, background: "#E2E0DC", position: "relative", overflow: "hidden" }}>
                <div style={{ opacity: k * (1 - dying), transform: `scale(${1 - dying * 0.4})` }}>
                  <Photo i={i} size={cell} />
                </div>
              </div>
            );
          })}
        </div>
        {gone >= N ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.42, textAlign: "center", font: `600 22px ${PM}`, color: "#888", letterSpacing: 1.5 }}>
            0 FOTOS
          </div>
        ) : null}
      </div>
    </div>
  );
};

// anillo de 12 estrellas (Europa)
const Stars: React.FC<{ cx: number; cy: number; r: number; k: number }> = ({ cx, cy, r, k }) => (
  <svg width={1080} height={1180} style={{ position: "absolute", left: 0, top: 0 }}>
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const on = clamp01(k * 12 - i);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const pts = Array.from({ length: 10 })
        .map((_, j) => {
          const rr = j % 2 === 0 ? 16 : 7;
          const b = (j / 10) * Math.PI * 2 - Math.PI / 2;
          return `${x + Math.cos(b) * rr},${y + Math.sin(b) * rr}`;
        })
        .join(" ");
      return <polygon key={i} points={pts} fill="#F2C94C" opacity={on} />;
    })}
  </svg>
);

const Scooter: React.FC<{ broken: number; w?: number }> = ({ broken, w = 420 }) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 400 300">
    {/* manillar y barra, se inclinan al romperse */}
    <g transform={`rotate(${broken * 24} 320 230)`}>
      <line x1={320} y1={230} x2={300} y2={40} stroke="#222" strokeWidth={14} strokeLinecap="round" />
      <line x1={262} y1={40} x2={338} y2={40} stroke="#222" strokeWidth={14} strokeLinecap="round" />
    </g>
    <rect x={70} y={218} width={250} height={22} rx={8} fill={RED} />
    <circle cx={85} cy={252} r={30} fill="#222" />
    <circle cx={85} cy={252} r={11} fill="#ccc" />
    <circle cx={330} cy={252} r={30} fill="#222" />
    <circle cx={330} cy={252} r={11} fill="#ccc" />
    {broken > 0 ? <path d="M305 120 l14 16 l-12 10 l16 18 l-10 12" stroke={RED} strokeWidth={7} fill="none" opacity={broken} strokeLinejoin="round" /> : null}
  </svg>
);

const AppIcon: React.FC<{ size: number; k?: number }> = ({ size, k = 1 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: INK, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: size * 0.08 }}>
      {[RED, "#fff", "#fff", RED].map((c, i) => (
        <div key={i} style={{ width: size * 0.22, height: size * 0.22, borderRadius: size * 0.05, background: c }} />
      ))}
    </div>
  </div>
);

// ---------- escenas ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const push = 1 + t * 0.008;
  const k2 = ramp(t, T.pagas - 0.05, 0.3);
  const k3 = ramp(t, T.aunque - 0.05, 0.3);
  const bill = ramp(t, T.europa - 0.2, 0.4);
  const fly = ramp(t, T.pagas - 0.1, 0.5);
  return (
    <AbsoluteFill style={{ background: "#0B0D11" }}>
      {/* izquierda: la galería de alguien */}
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 60% 0, 40% 1180px, 0 1180px)", background: "#E9E6E1" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "25% 45%" }}>
          <Phone x={70} y={330} w={380} t={t} del={T.borra + 0.1} />
          {t > T.borra ? (
            <div style={{ position: "absolute", left: 360, top: 790, width: 120, height: 120, borderRadius: 60, background: RED, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ramp(t, T.borra, 0.25)})` }}>
              <svg width={64} height={64} viewBox="0 0 24 24">
                <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinejoin="round" />
              </svg>
            </div>
          ) : null}
        </div>
        <Tag white style={{ left: 60, top: 250 }}>
          Sus fotos
        </Tag>
      </AbsoluteFill>
      {/* derecha: Europa te pasa la factura */}
      <AbsoluteFill style={{ clipPath: "polygon(60% 0, 100% 0, 100% 1180px, 40% 1180px)", background: "#123A7A" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "75% 45%" }}>
          <Stars cx={800} cy={640} r={190} k={ramp(t, 0, 1.2)} />
          <div
            style={{
              position: "absolute",
              left: 640,
              top: 540,
              width: 330,
              background: "#FAF9F7",
              border: "3px solid #111",
              padding: "20px 22px",
              transform: `translateY(${(1 - bill) * 60 + fly * -14}px) rotate(${4 - fly * 6}deg)`,
              opacity: bill,
            }}
          >
            <div style={{ font: `600 18px ${PM}`, letterSpacing: 2, color: "#666" }}>RECLAMACIÓN</div>
            <div style={{ font: `800 40px/1 ${BC}`, color: INK, marginTop: 6 }}>FOTOS BORRADAS</div>
            <div style={{ height: 2, background: "#111", margin: "12px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", font: `600 22px ${PM}` }}>
              <span>QUIÉN PAGA</span>
              <span style={{ color: RED }}>{t > T.pagas ? "TÚ" : "…"}</span>
            </div>
          </div>
        </div>
        <Tag style={{ right: 60, top: 250 }}>Ley europea</Tag>
      </AbsoluteFill>
      <svg width={1080} height={1180} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={1080 * 0.6} y1={0} x2={1080 * 0.4} y2={1180} stroke="#fff" strokeWidth={6} />
      </svg>
      {/* bloque negro */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0D11" }} />
      <div style={{ position: "absolute", left: 70, top: 1250, font: `600 24px ${PM}`, letterSpacing: 2, color: RED, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 14, height: 14, background: RED }} /> NOTICIASDE.IA · LEY EUROPEA
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1300, font: `800 76px/0.98 ${BC}`, color: "#fff", textTransform: "uppercase" }}>Tu app borra sus fotos.</div>
      <div style={{ position: "absolute", left: 70, top: 1395, whiteSpace: "nowrap", font: `900 150px/1 ${BC}`, color: RED, textTransform: "uppercase", opacity: k2, transform: `translateY(${(1 - k2) * 40}px)` }}>Pagas tú.</div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1570, font: `800 48px/1.1 ${BC}`, color: "#fff", textTransform: "uppercase", opacity: k3, transform: `translateY(${(1 - k3) * 20}px)` }}>
        Aunque no tengas{" "}
        <span style={{ position: "relative" }}>
          la culpa.
          <div style={{ position: "absolute", left: 0, top: "52%", height: 6, background: RED, width: `${ramp(t, T.culpa + 0.1, 0.3) * 100}%` }} />
        </span>
      </div>
    </AbsoluteFill>
  );
};

const S1: React.FC = () => {
  const { t } = useT();
  const items: [string, string, number][] = [
    ["Apps", "Del móvil o del ordenador", T.apps - 0.15],
    ["Programas", "Sueltos o dentro de un aparato", T.apps + 0.25],
    ["IA", "Sistemas de inteligencia artificial", T.ia - 0.1],
  ];
  return (
    <>
      <Head at={T.s1} label="LA NORMA" l1="Nueva ley europea" l2="Software = producto" />
      <Stack>
        <Card at={T.s1 + 0.3}>
          <Dark style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: "#999", font: `500 21px ${PM}`, letterSpacing: 1.5 }}>DIRECTIVA (UE) 2024/2853</div>
              <div style={{ color: "#fff", font: `800 46px/1.05 ${BC}`, marginTop: 6 }}>PRODUCTOS DEFECTUOSOS</div>
            </div>
            <div style={{ background: RED, color: "#fff", padding: "10px 14px", font: `600 22px/1.25 ${PM}`, textAlign: "center", opacity: ramp(t, T.ley, 0.3) }}>
              DESDE EL
              <br />9 DIC 2026
            </div>
          </Dark>
        </Card>
        {items.map(([a, b, at], i) => (
          <Card at={at} key={a}>
            <Row ic={`0${i + 1}`} red={i === 2} t1={a} t2={b} n="PRODUCTO" />
          </Card>
        ))}
      </Stack>
    </>
  );
};

const S2: React.FC = () => {
  const { t } = useT();
  const br = ramp(t, T.falla, 0.25);
  const shake = t > T.falla && t < T.falla + 0.4 ? Math.sin((t - T.falla) * 60) * 6 : 0;
  return (
    <>
      <Head at={T.s2} label="EL EJEMPLO" l1="Si un patinete" l2="falla y te daña" />
      <Stack>
        <Card at={T.s2 + 0.2}>
          <div style={{ border: "2.5px solid #222", background: "#FAF9F7", height: 440, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 50, top: 50, transform: `translateX(${shake}px)` }}>
              <Scooter broken={br} />
            </div>
            {t > T.dano0 ? (
              <div style={{ position: "absolute", right: 60, top: 70, width: 210, height: 210, borderRadius: 105, background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `900 130px ${BC}`, transform: `scale(${ramp(t, T.dano0, 0.25)})` }}>!</div>
            ) : null}
            <Tag white style={{ left: 20, bottom: 18 }}>
              Ilustración
            </Tag>
          </div>
        </Card>
        <Card at={T.paga - 0.1}>
          <Row ic="€" red t1="Paga el fabricante" t2="Aunque no tenga culpa" />
        </Card>
      </Stack>
    </>
  );
};

const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const k = t > T.app2 ? sp(T.app2, 220, 14) : 0;
  return (
    <>
      <Head at={T.s3} label="AHORA" l1="Tu app, igual" l2="Paga quien la hace" />
      <Stack>
        <Card at={T.s3 + 0.1}>
          <div style={{ display: "flex", gap: 20 }}>
            <div style={{ flex: 1, border: "2.5px solid #222", background: "#FAF9F7", padding: 20, opacity: 0.55 }}>
              <div style={{ font: `600 20px ${PM}`, letterSpacing: 2, color: "#666" }}>ANTES</div>
              <div style={{ marginTop: 10, transform: "scale(0.7)", transformOrigin: "left top", height: 170 }}>
                <Scooter broken={1} w={330} />
              </div>
              <div style={{ font: `800 38px ${BC}`, color: INK }}>PRODUCTO</div>
            </div>
            <div style={{ flex: 1, border: `3px solid ${RED}`, background: "#FAF9F7", padding: 20 }}>
              <div style={{ font: `600 20px ${PM}`, letterSpacing: 2, color: RED }}>AHORA</div>
              <div style={{ height: 180, display: "flex", alignItems: "center" }}>
                <AppIcon size={150} k={0.4 + 0.6 * k} />
              </div>
              <div style={{ font: `800 38px ${BC}`, color: RED }}>{t > T.igual ? "TAMBIÉN PRODUCTO" : "…"}</div>
            </div>
          </div>
        </Card>
        <Card at={T.igual}>
          <Row ic="TÚ" red t1="Quien la hace responde" t2="Si está fuera de la UE: el importador" />
        </Card>
      </Stack>
    </>
  );
};

const S4: React.FC = () => {
  const { t } = useT();
  const rows: [string, string, number, boolean][] = [
    ["Lesiones", "Ya estaba", T.s4 + 0.1, false],
    ["Cosas rotas", "Ya estaba", T.s4 + 0.4, false],
    ["Datos borrados", "Fotos, archivos…", T.datos0, true],
  ];
  return (
    <>
      <Head at={T.s4} label="NOVEDAD" l1="Perder tus datos" l2="ya es un daño" />
      <Stack>
        {rows.map(([a, b, at, nw]) => (
          <Card at={at} key={a}>
            <Row ic="✓" red={nw} t1={a} t2={b} n={nw ? <span style={{ font: `900 46px ${BC}`, color: "#fff", background: RED, padding: "2px 14px" }}>NUEVO</span> : "DAÑO"} nColor={nw ? RED : "#666"} />
          </Card>
        ))}
        <Card at={T.dano1 - 0.1}>
          <div style={{ font: `600 22px ${PM}`, letterSpacing: 1.5, color: "#666" }}>SI NO SON DATOS DE TRABAJO · RECLAMAN PERSONAS, NO EMPRESAS</div>
        </Card>
      </Stack>
    </>
  );
};

const S5: React.FC = () => {
  const { t } = useT();
  const prog = clamp01((t - (T.s5 + 0.3)) / 1.3);
  const vers = ["2.2", "2.3", "2.4", "2.5"];
  return (
    <>
      <Head at={T.s5} label="TRAMPA 1" l1="Ojo con las" l2="actualizaciones" />
      <Stack>
        <Card at={T.s5 + 0.2}>
          <Dark>
            <div style={{ display: "flex", justifyContent: "space-between", font: `600 22px ${PM}`, color: "#aaa", letterSpacing: 1.5 }}>
              <span>ACTUALIZANDO TU APP</span>
              <span style={{ color: prog >= 1 ? "#5DB86A" : "#aaa" }}>v2.1 → v2.2 · {Math.round(prog * 100)} %</span>
            </div>
            <div style={{ height: 14, background: "#333", marginTop: 12 }}>
              <div style={{ height: "100%", width: `${prog * 100}%`, background: prog >= 1 ? "#5DB86A" : "#ddd" }} />
            </div>
          </Dark>
        </Card>
        <Card at={T.mientras - 0.1}>
          <div style={{ border: "2.5px solid #222", background: "#FAF9F7", padding: "26px 24px", display: "flex", alignItems: "center" }}>
            <div style={{ width: 90, height: 90, borderRadius: 45, background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `800 40px ${BC}`, flexShrink: 0 }}>TÚ</div>
            {vers.map((v, i) => {
              const at = T.mientras + 0.15 + i * 0.35;
              const k = ramp(t, at, 0.25);
              return (
                <React.Fragment key={v}>
                  <div style={{ width: 46, height: 6, background: RED, transform: `scaleX(${k})`, transformOrigin: "left" }} />
                  <div style={{ border: "2.5px solid #222", padding: "10px 12px", font: `600 24px ${PM}`, opacity: k, background: "#fff" }}>v{v}</div>
                </React.Fragment>
              );
            })}
          </div>
        </Card>
        <Card at={T.respondiendo - 0.15}>
          <Row ic="!" red t1="Sigue bajo tu control" t2="Mientras la actualizas, respondes" />
        </Card>
      </Stack>
    </>
  );
};

const S6: React.FC = () => {
  const { t } = useT();
  const strike = ramp(t, T.libras, 0.3);
  const lines: [string, string, boolean][] = [
    ["parche 1.4", "INSTALADO", false],
    ["parche 1.5", "INSTALADO", false],
    ["parche de seguridad 1.6", "NO SALIÓ", true],
  ];
  return (
    <>
      <Head at={T.s6 - 0.2} label="TRAMPA 2" l1="¿Faltó un parche?" l2="No te libras" />
      <Stack>
        <Card at={T.s6}>
          <Dark style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {lines.map(([a, b, bad], i) => (
              <div key={a} style={{ display: "flex", justifyContent: "space-between", opacity: ramp(t, T.s6 + 0.15 + i * 0.25, 0.2), color: bad ? "#fff" : "#bbb" }}>
                <span>{a}</span>
                <span style={{ color: bad ? RED : "#5DB86A", fontWeight: 600 }}>{bad ? "✕ " : "✓ "}{b}</span>
              </div>
            ))}
          </Dark>
        </Card>
        <Card at={T.parche + 0.3}>
          <div style={{ border: "2.5px solid #222", background: "#FAF9F7", padding: "22px 26px", position: "relative" }}>
            <div style={{ font: `500 21px ${PM}`, letterSpacing: 2, color: "#666" }}>TU EXCUSA</div>
            <div style={{ font: `800 54px/1.05 ${BC}`, color: strike > 0.5 ? "#888" : INK, textDecorationLine: strike > 0.5 ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 8 }}>
              "CON LO QUE SE SABÍA, NO SE PODÍA EVITAR"
            </div>
          </div>
        </Card>
      </Stack>
      <Stamp at={T.libras - 0.1} style={{ right: 100, top: 1010 }}>
        No vale
      </Stamp>
    </>
  );
};

const S7: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Head at={T.s7} label="LA LETRA PEQUEÑA" l1="¿No cobras nada?" l2="Los datos cuentan" />
      <Stack>
        <Card at={T.s7 + 0.15}>
          <div style={{ border: "2.5px solid #222", background: "#FAF9F7", padding: "22px 26px", display: "flex", alignItems: "center", gap: 24 }}>
            <AppIcon size={110} />
            <div>
              <div style={{ font: `800 46px ${BC}`, color: INK }}>TU APP</div>
              <div style={{ font: `500 21px ${PM}`, letterSpacing: 2, color: "#666" }}>TIENDA DE APPS</div>
            </div>
            <div style={{ marginLeft: "auto", background: "#2F6FDB", color: "#fff", borderRadius: 30, padding: "12px 26px", font: `600 26px ${PM}` }}>OBTENER · 0 €</div>
          </div>
        </Card>
        <Card at={T.pagan - 0.1}>
          <Row ic="€" t1="Cobras con dinero" t2="Actividad comercial" n="ENTRA" />
        </Card>
        <Card at={T.datos1 - 0.1}>
          <Row ic="@" red t1="Cobras con sus datos" t2="También es comercial" n={t > T.entra ? <span style={{ font: `900 46px ${BC}` }}>ENTRA</span> : ""} />
        </Card>
        <Card at={T.entra + 0.2}>
          <Row ic="{}" dim t1="Código abierto sin negocio" t2="Se queda fuera" n="FUERA" nColor="#666" />
        </Card>
      </Stack>
    </>
  );
};

const S8: React.FC = () => {
  const { t } = useT();
  const items: [string, string, number][] = [
    ["Tu seguro", "Responsabilidad civil", T.seguro - 0.1],
    ["Tus parches", "Actualizaciones de seguridad", T.actualizaciones1 - 0.1],
    ["Tu documentación", "Técnica, al día", T.documentacion - 0.1],
  ];
  return (
    <>
      <Head at={T.s8} label="QUÉ HACER" l1="Revisa tres cosas" l2="Antes de que falle" />
      <Stack>
        {items.map(([a, b, at], i) => (
          <Card at={at} key={a}>
            <Row ic={`0${i + 1}`} red={i === 2} t1={a} t2={b} n={<span style={{ font: `900 52px ${BC}`, color: t > at + 0.5 ? GREEN : "#bbb" }}>✓</span>} />
          </Card>
        ))}
        <Card at={T.documentacion + 0.4}>
          <div style={{ font: `600 21px ${PM}`, letterSpacing: 1.5, color: "#666" }}>DIRECTIVA (UE) 2024/2853 · NO ES ASESORAMIENTO LEGAL</div>
        </Card>
      </Stack>
    </>
  );
};

const CTA: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const k1 = sp(T.s9, 200, 16);
  const k2 = t > T.amigo - 0.1 ? sp(T.amigo - 0.1, 240, 13) : 0;
  const k3 = ramp(t, T.fotos1 - 0.6, 0.35);
  return (
    <AbsoluteFill style={{ background: "#0B0D11" }}>
      <Corners dark />
      <div style={{ position: "absolute", left: 90, top: 330, font: `900 170px/0.9 ${BC}`, color: "#fff", opacity: clamp01(k1 * 1.5), transform: `translateY(${(1 - k1) * 40}px)` }}>MÁNDASELO</div>
      <div style={{ position: "absolute", left: 90, top: 500, background: RED, padding: "6px 26px 10px", font: `900 150px/0.95 ${BC}`, color: "#fff", transform: `scale(${0.6 + 0.4 * k2})`, transformOrigin: "left top", opacity: k2 > 0 ? 1 : 0 }}>
        A TU AMIGO
      </div>
      <div style={{ position: "absolute", left: 90, top: 690, font: `800 64px ${BC}`, color: "#fff", opacity: k2, textTransform: "uppercase" }}>que tiene una app</div>
      <div style={{ position: "absolute", left: 90, top: 800, opacity: k3, transform: `translateY(${(1 - k3) * 30}px)` }}>
        <Phone x={0} y={0} w={220} t={t} del={T.fotos1 - 0.6} label="Fotos" />
      </div>
      <div style={{ position: "absolute", left: 360, top: 880, font: `500 30px/1.5 ${PM}`, color: "#ddd", opacity: k3 }}>
        Antes de que pague
        <br />
        <span style={{ color: RED }}>las fotos de otro.</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- mascota ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: T.s1, g: "wave" },
  { at: T.s1 + 0.9, g: "explain" },
  { at: T.ia, g: "point" },
  { at: T.s2 + 0.2, g: "explain" },
  { at: T.dano0, g: "shrug" },
  { at: T.s3, g: "point" },
  { at: T.igual + 0.3, g: "explain" },
  { at: T.datos0, g: "point" },
  { at: T.s5 + 0.2, g: "explain" },
  { at: T.respondiendo, g: "point" },
  { at: T.s6, g: "explain" },
  { at: T.libras, g: "shrug" },
  { at: T.s7, g: "explain" },
  { at: T.entra, g: "point" },
  { at: T.s8 + 0.2, g: "explain" },
  { at: T.documentacion + 0.4, g: "cheer" },
  { at: T.s9 + 0.2, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;

const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.66;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < T.s1 ? 0 : sp(T.s1 + 0.15, 170, 14);
  const look: [number, number] = gestAt(t) === "point" ? [0.25, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0, look, viento: 0.5, ...GEST[gestAt(t)](t) });
  });
  const cta = t >= T.s9;
  const base = (cta ? 1960 : 2010) + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cta ? 760 - W / 2 : 540 - W / 2, top: base - H, opacity: vis > 0.001 ? 1 : 0 }} />;
};

const SCENES: [number, React.FC][] = [
  [T.s1, S1],
  [T.s2, S2],
  [T.s3, S3],
  [T.s4, S4],
  [T.s5, S5],
  [T.s6 - 0.2, S6],
  [T.s7, S7],
  [T.s8, S8],
];

export const SoftReel: React.FC = () => {
  const { t } = useT();
  let Cur: React.FC | null = null;
  let from = 0;
  SCENES.forEach(([at, C]) => {
    if (t >= at - 0.05) {
      Cur = C;
      from = at;
    }
  });
  const wipe = t >= T.s1 - 0.05 && t < T.s9 ? 1 - ramp(t, from - 0.05, 0.22) : 0;
  const fadeEnd = clamp01((t - (DURATION - 0.45)) / 0.45);
  const C = Cur as React.FC | null;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {t < T.s1 - 0.05 ? (
        <Hook />
      ) : t < T.s9 - 0.05 ? (
        <>
          <Paper />
          <Corners />
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${wipe * 60}px)`, opacity: 1 - wipe * 0.9 }}>{C ? <C /> : null}</div>
        </>
      ) : (
        <CTA />
      )}
      <Presenter />
      {wipe > 0 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${wipe * 100}%`, background: INK }} /> : null}
      {fadeEnd > 0 ? <AbsoluteFill style={{ background: "#000", opacity: fadeEnd }} /> : null}
      <Audio src={staticFile("mix/softwareue.wav")} />
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const SoftThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0D11" }}>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 60% 0, 40% 1180px, 0 1180px)", background: "#E9E6E1" }}>
      <Phone x={70} y={330} w={380} t={0} />
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "polygon(60% 0, 100% 0, 100% 1180px, 40% 1180px)", background: "#123A7A" }}>
      <Stars cx={800} cy={640} r={190} k={1} />
    </AbsoluteFill>
    <svg width={1080} height={1180} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={1080 * 0.6} y1={0} x2={1080 * 0.4} y2={1180} stroke="#fff" strokeWidth={6} />
    </svg>
    <div style={{ position: "absolute", left: 70, right: 70, top: 1230, font: `800 96px/0.98 ${BC}`, color: "#fff", textTransform: "uppercase" }}>Si tu app falla en Europa</div>
    <div style={{ position: "absolute", left: 70, top: 1440, font: `900 230px/1 ${BC}`, color: RED, textTransform: "uppercase" }}>pagas tú</div>
  </AbsoluteFill>
);
