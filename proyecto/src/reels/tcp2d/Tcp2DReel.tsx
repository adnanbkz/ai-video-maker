// Reel "TCP, TLS y HTTP: el orden real", versión Explicación 2D (2026-12-27). Misma voz y guion que la versión kodekloud
// (src/reels/tcp), que funcionó en Trial: Adnan pidió rehacer la animación en 2D y volver a subirla.
// Estilo: estilos/explicacion-2d/direccion.md. Piezas sacadas del reel de skills.sh (rama claude/project-thread-hljfg6).
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, Easing } from "remotion";
import { clamp01, useT } from "../../kit/motion";
import { DURATION, ORDEN, P, Pagina, X } from "./tiempos";

export { DURATION };

const FONTS: [string, string, string][] = [
  ["BC", "BarlowCondensed-SemiBold.ttf", "600"],
  ["BC", "BarlowCondensed-ExtraBold.ttf", "800"],
  ["BC", "BarlowCondensed-Black.ttf", "900"],
  ["PM", "IBMPlexMono-Regular.ttf", "400"],
  ["PM", "IBMPlexMono-Medium.ttf", "500"],
  ["PM", "IBMPlexMono-SemiBold.ttf", "600"],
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

const RED = "#D42A2F";
const INK = "#141414";
const PAPER = "#EEECE8";
const BC = "BC, 'Barlow Condensed', sans-serif";
const PM = "PM, 'IBM Plex Mono', monospace";
const EZ = Easing.out(Easing.cubic);
const ramp = (t: number, t0: number, d: number) => EZ(clamp01((t - t0) / d));

// ---------- piezas ----------
const Grain: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const { frame } = useT();
  const seed = Math.floor(frame / 3) % 7;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2' seed='${seed}'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='${dark ? 0.09 : 0.06}'/%3E%3C/svg%3E")`,
        pointerEvents: "none",
      }}
    />
  );
};

const Paper: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <AbsoluteFill
    style={{
      background: dark
        ? "radial-gradient(ellipse at 50% 40%, #1A1A1A 0%, #111 60%, #070707 100%)"
        : "radial-gradient(ellipse at 50% 40%, #F4F2EF 0%, #ECEAE6 60%, #DEDBD6 100%)",
    }}
  />
);

const Corners: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const c = dark ? "#555" : "#2a2a2a";
  const b = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 44, height: 44, borderColor: c, borderStyle: "solid", borderWidth: 0, ...s }} />;
  return (
    <>
      {b({ left: 50, top: 200, borderLeftWidth: 3, borderTopWidth: 3 })}
      {b({ right: 50, top: 200, borderRightWidth: 3, borderTopWidth: 3 })}
      {b({ left: 50, top: 1620, borderLeftWidth: 3, borderBottomWidth: 3 })}
      {b({ right: 50, top: 1620, borderRightWidth: 3, borderBottomWidth: 3 })}
    </>
  );
};

// Tamaño para que una línea del titular llene el ancho: se mide con la fuente ya cargada
let ctx: CanvasRenderingContext2D | null = null;
const fit = (s: string, max: number, weight = 800, width = 935) => {
  if (typeof document === "undefined") return max;
  ctx = ctx ?? document.createElement("canvas").getContext("2d");
  if (!ctx) return max;
  ctx.font = `${weight} 100px BC`;
  const w = ctx.measureText(s.toUpperCase()).width;
  return Math.min(max, Math.floor((100 * width) / w));
};

const Head: React.FC<{ at: number; label: string; l1: string; l2: string; max?: number; dark?: boolean }> = ({ at, label, l1, l2, max = 190, dark }) => {
  const { t } = useT();
  const k1 = ramp(t, at - 0.05, 0.25);
  const k2 = ramp(t, at, 0.25);
  const k3 = ramp(t, at + 0.12, 0.25);
  const s = Math.min(fit(l1, max), fit(l2, max));
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 270, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14, opacity: k1 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        {label}
      </div>
      <div style={{ position: "absolute", left: 66, top: 325, font: `800 ${s}px/0.9 ${BC}`, textTransform: "uppercase", color: dark ? "#F2F0EC" : INK, whiteSpace: "nowrap" }}>
        <div style={{ overflow: "hidden", paddingBottom: "0.2em", marginBottom: "calc(4px - 0.2em)" }}>
          <div style={{ transform: `translateY(${(1 - k2) * 130}%)` }}>{l1}</div>
        </div>
        <div style={{ overflow: "hidden", color: RED, paddingBottom: "0.2em" }}>
          <div style={{ transform: `translateY(${(1 - k3) * 130}%)` }}>{l2}</div>
        </div>
      </div>
    </>
  );
};

const Card: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const { t } = useT();
  if (t < at) return null;
  const k = ramp(t, at, 0.3);
  return <div style={{ opacity: clamp01(k * 1.8), transform: `translateY(${(1 - k) * 40}px)`, ...style }}>{children}</div>;
};

const Stack: React.FC<{ children: React.ReactNode; top?: number; gap?: number }> = ({ children, top = 720, gap = 22 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

const Row: React.FC<{ ic?: React.ReactNode; t1: React.ReactNode; t2?: string; n?: React.ReactNode; red?: boolean; dark?: boolean; size?: number }> = ({ ic, t1, t2, n, red, dark, size = 70 }) => (
  <div
    style={{
      border: `3px solid ${red ? RED : dark ? "#444" : "#222"}`,
      background: red ? RED : dark ? "#1C1C1C" : "#FAF9F7",
      padding: "30px 32px",
      display: "flex",
      alignItems: "center",
      gap: 28,
    }}
  >
    {ic !== undefined ? (
      <div
        style={{
          minWidth: 88,
          height: 88,
          padding: "0 10px",
          boxSizing: "border-box",
          background: red ? "#fff" : INK,
          color: red ? RED : "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          font: `600 32px ${PM}`,
          flexShrink: 0,
        }}
      >
        {ic}
      </div>
    ) : null}
    <div style={{ minWidth: 0 }}>
      <div style={{ font: `800 ${size}px/1 ${BC}`, textTransform: "uppercase", color: red ? "#fff" : dark ? "#eee" : INK }}>{t1}</div>
      {t2 ? <div style={{ font: `500 28px ${PM}`, letterSpacing: 1.5, color: red ? "#FFE3E3" : "#777", marginTop: 8 }}>{t2}</div> : null}
    </div>
    {n !== undefined ? <div style={{ marginLeft: "auto", font: `600 28px ${PM}`, letterSpacing: 1, color: red ? "#fff" : RED, textAlign: "right", flexShrink: 0 }}>{n}</div> : null}
  </div>
);

const Strike: React.FC<{ at: number; color?: string; w?: number }> = ({ at, color = RED, w = 8 }) => {
  const { t } = useT();
  const k = ramp(t, at, 0.2);
  return <div style={{ position: "absolute", left: -8, top: "52%", height: w, width: `calc(${k * 100}% + ${k * 16}px)`, background: color, transform: "rotate(-3deg)", transformOrigin: "left center" }} />;
};

// Panel negro (código, terminal, esquema). Uno por página como mucho
const Panel: React.FC<{ children: React.ReactNode; title?: string; minH?: number; style?: React.CSSProperties }> = ({ children, title, minH, style }) => (
  <div style={{ background: "#0E0E0E", border: "3px solid #0E0E0E", padding: "30px 34px", minHeight: minH, boxSizing: "border-box", ...style }}>
    {title ? <div style={{ font: `500 26px ${PM}`, color: "#8a8a8a", letterSpacing: 2, marginBottom: 16 }}>{title}</div> : null}
    {children}
  </div>
);

// Línea de código que aparece entera (el estilo escribe línea a línea, no letra a letra)
const Line: React.FC<{ at: number; children: React.ReactNode; color?: string; size?: number }> = ({ at, children, color = "#EDEDED", size = 42 }) => {
  const { t } = useT();
  if (t < at) return null;
  const k = ramp(t, at, 0.15);
  return <div style={{ font: `500 ${size}px/1.6 ${PM}`, color, whiteSpace: "pre", clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>{children}</div>;
};

// Media tarjeta (dos columnas)
const Half: React.FC<{ title: string; sub?: string; red?: boolean; dark?: boolean; big?: number }> = ({ title, sub, red, dark, big = 76 }) => (
  <div style={{ flex: 1, border: `3px solid ${red ? RED : dark ? "#444" : "#222"}`, background: red ? RED : dark ? "#1C1C1C" : "#FAF9F7", padding: "28px 28px", minHeight: 170, boxSizing: "border-box" }}>
    <div style={{ font: `800 ${big}px/1 ${BC}`, textTransform: "uppercase", color: red ? "#fff" : dark ? "#eee" : INK }}>{title}</div>
    {sub ? <div style={{ font: `500 28px/1.35 ${PM}`, color: red ? "#FFE3E3" : "#777", marginTop: 10, letterSpacing: 1 }}>{sub}</div> : null}
  </div>
);

// Trozo de datos (segmento TCP)
const Chunk: React.FC<{ n: React.ReactNode; sub?: string; red?: boolean; lost?: number; w?: number; dark?: boolean }> = ({ n, sub, red, lost = 0, w = 200, dark }) => (
  <div
    style={{
      width: w,
      height: 180,
      border: `4px ${lost > 0.5 ? "dashed" : "solid"} ${red ? RED : dark ? "#888" : INK}`,
      background: red ? RED : dark ? "#1A1A1A" : "#FAF9F7",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      opacity: 1 - 0.65 * lost,
      boxSizing: "border-box",
    }}
  >
    <div style={{ font: `900 84px/1 ${BC}`, color: red ? "#fff" : dark ? "#eee" : INK }}>{n}</div>
    {sub ? <div style={{ font: `600 22px ${PM}`, color: red ? "#FFE3E3" : "#888", marginTop: 6 }}>{sub}</div> : null}
  </div>
);

// Barra de direcciones del navegador
const UrlBar: React.FC<{ text: string; pre?: string; preK?: number; lock?: boolean }> = ({ text, pre, preK = 0, lock }) => (
  <div style={{ border: "3px solid #222", background: "#FAF9F7" }}>
    <div style={{ display: "flex", gap: 12, padding: "16px 22px", borderBottom: "3px solid #222", background: "#E4E1DC" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 22, height: 22, borderRadius: 11, border: "3px solid #222", background: i === 0 ? RED : "transparent" }} />
      ))}
      <div style={{ marginLeft: 18, font: `600 24px ${PM}`, color: "#555", letterSpacing: 1 }}>CHROME</div>
    </div>
    <div style={{ padding: "30px 28px", display: "flex", alignItems: "center", gap: 18, font: `600 52px ${PM}`, color: INK, whiteSpace: "nowrap" }}>
      {lock ? <span style={{ font: `600 30px ${PM}`, color: "#fff", background: INK, padding: "6px 12px" }}>443</span> : null}
      {pre ? (
        <span style={{ color: RED, display: "inline-block", overflow: "hidden", maxWidth: `${preK * 6}em`, verticalAlign: "bottom" }}>{pre}</span>
      ) : null}
      <span>{text}</span>
    </div>
  </div>
);

// Flecha de un mensaje entre navegador y Google
const Msg: React.FC<{ dir: "der" | "izq"; label: string; red?: boolean; k: number }> = ({ dir, label, red, k }) => {
  const col = red ? RED : INK;
  return (
    <div style={{ position: "relative", height: 130 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 88, height: 7, background: "#C9C5BF" }} />
      <div
        style={{
          position: "absolute",
          top: 88,
          height: 7,
          background: col,
          left: dir === "der" ? 0 : `${(1 - k) * 100}%`,
          width: `${k * 100}%`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 73,
          width: 0,
          height: 0,
          borderTop: "18px solid transparent",
          borderBottom: "18px solid transparent",
          ...(dir === "der" ? { left: `calc(${k * 100}% - 26px)`, borderLeft: `30px solid ${col}` } : { left: `calc(${(1 - k) * 100}% - 4px)`, borderRight: `30px solid ${col}` }),
          opacity: k > 0.02 ? 1 : 0,
        }}
      />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, textAlign: "center", font: `800 64px/1 ${BC}`, color: col, textTransform: "uppercase" }}>{label}</div>
    </div>
  );
};

const Ends: React.FC<{ left?: string; right?: string; dark?: boolean }> = ({ left = "Navegador", right = "Google", dark }) => (
  <div style={{ display: "flex", justifyContent: "space-between" }}>
    {[left, right].map((s) => (
      <div key={s} style={{ border: `3px solid ${dark ? "#555" : "#222"}`, background: dark ? "#1C1C1C" : "#FAF9F7", padding: "16px 26px", font: `800 56px/1 ${BC}`, textTransform: "uppercase", color: dark ? "#eee" : INK }}>
        {s}
      </div>
    ))}
  </div>
);

const GARABATO = "x9#fQ%2ꓘ@Lr!8vZ&0mT";

// ---------- escenas ----------
type Sc = React.FC<{ p: Pagina }>;

const Gancho: React.FC = () => {
  const { t } = useT();
  const push = 1 + t * 0.008;
  const [c1, c2] = P.gancho.cards;
  const k1 = ramp(t, c1 - 0.1, 0.3);
  const k2 = ramp(t, c2 - 0.1, 0.3);
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 30%" }}>
          <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>LO QUE TODOS SABEN</div>
          <div style={{ position: "absolute", left: 70, top: 310, font: `900 150px/0.9 ${BC}`, color: INK, textTransform: "uppercase", whiteSpace: "nowrap" }}>
            TCP <span style={{ color: "#9a9a9a", opacity: k1 }}>= conectar</span>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#151515" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 75%" }}>
          <div style={{ position: "absolute", right: 70, top: 660, font: `600 28px ${PM}`, letterSpacing: 3, color: "#888" }}>Y ESTO TAMBIÉN</div>
          <div style={{ position: "absolute", left: 70, top: 860, font: `900 150px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase", whiteSpace: "nowrap" }}>
            HTTP <span style={{ color: "#777", opacity: k2 }}>= pedir</span>
          </div>
        </div>
      </AbsoluteFill>
      <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0B0B" }}>
        <div style={{ position: "absolute", left: 70, top: 50, font: `800 92px/1 ${BC}`, color: "#9a9a9a", textTransform: "uppercase" }}>
          <span style={{ position: "relative", display: "inline-block" }}>
            Lo tienes claro
            <Strike at={X.tachaGancho} />
          </span>
        </div>
        <div style={{ position: "absolute", left: 66, top: 170, font: `900 ${fit("¿En qué orden?", 190, 900, 940)}px/0.9 ${BC}`, color: RED, textTransform: "uppercase", whiteSpace: "nowrap" }}>¿En qué orden?</div>
      </div>
    </AbsoluteFill>
  );
};

const Pregunta: Sc = ({ p }) => {
  const [c1, c2, c3] = p.cards;
  return (
    <>
      <Head at={p.at} label="LA PREGUNTA" l1="TCP y HTTP" l2="¿quién va antes?" />
      <Stack>
        <Card at={c1}>
          <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
            <Half title="TCP" sub="CONECTARTE" big={90} />
            <div style={{ font: `900 90px/1 ${BC}`, color: INK }}>+</div>
            <Half title="HTTP" sub="PEDIR LOS DATOS" big={90} />
          </div>
        </Card>
        <Card at={c2}>
          <div style={{ display: "flex", gap: 22 }}>
            <Half title="1.º ?" big={110} />
            <Half title="2.º ?" big={110} />
          </div>
        </Card>
        <Card at={c3}>
          <Row ic="!" red t1="Casi todos se lían" />
        </Card>
      </Stack>
    </>
  );
};

const ChromeSc: Sc = ({ p }) => {
  const { t } = useT();
  const s = "google.com";
  const n = Math.min(s.length, Math.max(0, Math.floor((t - X.urlTecleo) * 14)));
  return (
    <>
      <Head at={p.at} label="EMPEZAMOS" l1="Abres Chrome" l2="y escribes" />
      <Stack top={760}>
        <Card at={p.cards[0]}>
          <UrlBar text={s.slice(0, n) + (n < s.length && Math.floor(t * 4) % 2 === 0 ? "|" : "")} />
        </Card>
      </Stack>
    </>
  );
};

const Https: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3] = p.cards;
  const kp = ramp(t, X.httpsAparece, 0.4);
  return (
    <>
      <Head at={p.at} label="SIN QUE LO VEAS" l1="Chrome elige" l2="HTTPS" />
      <Stack>
        <Card at={c1}>
          <Row ic="TÚ" t1={<span style={{ position: "relative", display: "inline-block" }}>Ni http ni https<Strike at={c2 + 0.1} color={INK} w={6} /></span>} t2="SOLO ESCRIBES EL NOMBRE" />
        </Card>
        <Card at={c2}>
          <UrlBar text="google.com" pre="https://" preK={kp} lock={t > c3} />
        </Card>
        <Card at={c3}>
          <Row ic=":" red t1="Puerto 443" t2="EL DE HTTPS" />
        </Card>
      </Stack>
    </>
  );
};

const Dns: Sc = ({ p }) => {
  const [c1, c2, c3, c4] = p.cards;
  return (
    <>
      <Head at={p.at} label="PASO 1 · DNS" l1="Le falta" l2="la IP" />
      <Stack gap={20}>
        <Card at={c1}>
          <Row ic="?" t1={<span style={{ font: `600 46px ${PM}`, textTransform: "none" }}>google.com = ¿?</span>} t2="SIN IP NO HAY CONEXIÓN" />
        </Card>
        <Card at={c2}>
          <Row ic="01" t1="¿Ya la conoce?" t2="MIRA SU CACHÉ" />
        </Card>
        <Card at={c3}>
          <Panel title="02 · SI NO, CONSULTA DNS">
            <Line at={c3 + 0.1}>{"> ¿IP de google.com?"}</Line>
            <Line at={X.dnsRespuesta} color="#9a9a9a">{"< 142.250.200.14"}</Line>
          </Panel>
        </Card>
        <Card at={c4}>
          <Row ic="IP" red t1={<span style={{ font: `600 50px ${PM}` }}>142.250.200.14</span>} />
        </Card>
      </Stack>
    </>
  );
};

const Conectar: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3] = p.cards;
  const k = ramp(t, c2 + 0.1, 0.8);
  return (
    <>
      <Head at={p.at} label="PASO 2 · CONECTAR" l1="Con la IP" l2="toca conectar" />
      <Stack>
        <Card at={c1}>
          <Row ic="✓" t1={<span style={{ font: `600 46px ${PM}` }}>142.250.200.14</span>} t2="EL SERVIDOR DE GOOGLE" />
        </Card>
        <Card at={c2}>
          <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "28px 28px 18px" }}>
            <Ends />
            <Msg dir="der" label="¿cómo?" k={k} />
          </div>
        </Card>
        <Card at={c3}>
          <Row ic="=" red t1="TCP, lo normal" t2="EN EL NAVEGADOR Y EN INTERNET" />
        </Card>
      </Stack>
    </>
  );
};

const Saludo: Sc = ({ p }) => {
  const { t } = useT();
  const [c0, c1, c2, c3, c4] = p.cards;
  return (
    <>
      <Head at={p.at} label="EL SALUDO DE TCP" l1="Tres mensajes" l2="y conectados" />
      <div style={{ position: "absolute", left: 70, right: 70, top: 720 }}>
        <Card at={c0}>
          <Ends />
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 34 }}>
          <Card at={c1}>
            <Msg dir="der" label="1 · SYN" k={ramp(t, c1, 0.6)} />
          </Card>
          <Card at={c2}>
            <Msg dir="izq" label="2 · SYN-ACK" k={ramp(t, c2, 0.6)} />
          </Card>
          <Card at={c3}>
            <Msg dir="der" label="3 · ACK" k={ramp(t, c3, 0.6)} />
          </Card>
        </div>
        <Card at={c4} style={{ marginTop: 40 }}>
          <Row ic="=" red t1="Three-way handshake" t2="EL SALUDO DE TRES PASOS" />
        </Card>
      </div>
    </>
  );
};

const Fiable: Sc = ({ p }) => {
  const { t } = useT();
  const at = p.cards[0];
  const k = ramp(t, at, 0.35);
  return (
    <>
      <Head at={p.at} label="¿Y AHORA?" l1="Con este saludo" l2="¿qué ganamos?" />
      {t >= at ? (
        <div style={{ position: "absolute", left: 66, top: 820, opacity: clamp01(k * 2) }}>
          <div style={{ font: `800 90px/1 ${BC}`, color: INK, textTransform: "uppercase" }}>Una conexión</div>
          <div style={{ font: `900 345px/0.85 ${BC}`, color: RED, textTransform: "uppercase", transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: "left top" }}>fiable</div>
        </div>
      ) : null}
    </>
  );
};

const Orden: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, , c3, c4, c5] = p.cards;
  const lost = ramp(t, X.perdido, 0.3) * (t < X.reenviado ? 1 : 0);
  const back = ramp(t, X.reenviado, 0.35);
  return (
    <>
      <Head at={p.at} label="QUÉ ES FIABLE" l1="Nada se pierde" l2="todo en orden" />
      <Stack>
        <Card at={c1}>
          <Panel title="TCP ENVÍA">
            <div style={{ display: "flex", gap: 24, alignItems: "flex-end" }}>
              <Chunk n="1" dark />
              <div style={{ position: "relative" }}>
                <div style={{ transform: `translateY(${back < 1 && t >= X.reenviado ? (1 - back) * -60 : 0}px)` }}>
                  <Chunk n={t >= X.reenviado ? "2" : lost > 0 ? "✕" : "2"} sub={t >= X.reenviado ? "REENVIADO" : lost > 0.5 ? "PERDIDO" : undefined} dark red={t >= X.reenviado} lost={lost} />
                </div>
              </div>
              <Chunk n="3" dark />
            </div>
          </Panel>
        </Card>
        <Card at={c3}>
          <Row ic="↻" t1="Se pierde, se reenvía" />
        </Card>
        <Card at={c4}>
          <Row ic="IN" t1={<span style={{ font: `600 46px ${PM}` }}>llegan 3 · 1 · 2</span>} />
        </Card>
        <Card at={c5}>
          <Row ic="APP" red t1={<span style={{ font: `600 46px ${PM}` }}>la app lee 1 · 2 · 3</span>} />
        </Card>
      </Stack>
    </>
  );
};

const Problema: Sc = ({ p }) => {
  const [c1, c2] = p.cards;
  return (
    <>
      <Head at={p.at} label="EL PROBLEMA" l1="TCP solo" l2="no cifra nada" dark />
      <Stack>
        <Card at={c1}>
          <Panel title="LO QUE VIAJA POR LA RED" style={{ border: "3px solid #3a3a3a", background: "#000" }}>
            <Line at={c1 + 0.1}>{"GET / HTTP/1.1"}</Line>
            <Line at={c1 + 0.3}>{"Host: www.google.com"}</Line>
          </Panel>
        </Card>
        <Card at={c2}>
          <Row ic="!" red t1="Va tal cual, legible" />
        </Card>
      </Stack>
    </>
  );
};

const Solucion: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3] = p.cards;
  const k = ramp(t, c3, 0.35);
  return (
    <>
      <Head at={p.at} label="PASO 3 · TLS" l1="Antes de HTTP" l2="protegerla" />
      <Stack>
        <Card at={c1}>
          <Row ic="⏸" t1="La petición HTTP espera" />
        </Card>
        <Card at={c2}>
          <Row ic="→" t1="Primero, proteger" t2="ESTA MISMA CONEXIÓN TCP" />
        </Card>
        {t >= c3 ? (
          <div style={{ opacity: clamp01(k * 2), transform: `translateY(${(1 - k) * 40}px)` }}>
            <div style={{ font: `900 330px/0.85 ${BC}`, color: RED }}>= TLS</div>
          </div>
        ) : null}
      </Stack>
    </>
  );
};

const Hello: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3] = p.cards;
  return (
    <>
      <Head at={p.at} label="SALUDO DE TLS · 1" l1="Client" l2="Hello" />
      <Stack>
        <Card at={c1}>
          <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "28px 28px 18px" }}>
            <Ends />
            <Msg dir="der" label="Client Hello" k={ramp(t, c1 + 0.1, 0.7)} />
          </div>
        </Card>
        <Card at={c2}>
          <Row ic="01" t1="Cifrados que soporta" t2="LE DICE CÓMO PUEDE CIFRAR" />
        </Card>
        <Card at={c3}>
          <Row ic="02" red t1="Su clave pública" t2="UNA PARTE" />
        </Card>
      </Stack>
    </>
  );
};

const Cert: Sc = ({ p }) => {
  const [c1, c2, c3] = p.cards;
  return (
    <>
      <Head at={p.at} label="SALUDO DE TLS · 2" l1="Google" l2="se identifica" />
      <Stack gap={20}>
        <Card at={c1}>
          <Row ic="←" t1="Su clave pública" t2="LA DE GOOGLE" />
        </Card>
        <Card at={c2}>
          <Row ic="←" t1="Su certificado" t2="SU CARNET DE IDENTIDAD" />
        </Card>
        <Card at={c3}>
          <Panel title="EL NAVEGADOR COMPRUEBA">
            <Line at={X.certOk1} size={40}>{"✓ es válido para google.com"}</Line>
            <Line at={X.certOk2} size={40} color="#FF6A6E">{"✓ lo firma una autoridad"}</Line>
            <Line at={X.certOk2 + 0.25} size={40} color="#FF6A6E">{"  de confianza"}</Line>
          </Panel>
        </Card>
      </Stack>
    </>
  );
};

const Llave: React.FC<{ col?: string }> = ({ col = INK }) => (
  <svg width={110} height={60} viewBox="0 0 110 60">
    <circle cx={28} cy={30} r={20} fill="none" stroke={col} strokeWidth={9} />
    <rect x={46} y={26} width={60} height={9} fill={col} />
    <rect x={84} y={26} width={9} height={24} fill={col} />
    <rect x={98} y={26} width={8} height={18} fill={col} />
  </svg>
);

const Claves: Sc = ({ p }) => {
  const [c1, c2, c3] = p.cards;
  return (
    <>
      <Head at={p.at} label="SALUDO DE TLS · 3" l1="Las claves" l2="nunca viajan" />
      <Stack>
        <div style={{ display: "flex", gap: 22, minHeight: 250 }}>
          <Card at={c1} style={{ flex: 1, display: "flex" }}>
            <div style={{ flex: 1, border: "3px solid #222", background: "#FAF9F7", padding: 26 }}>
              <Llave />
              <div style={{ font: `800 60px/1 ${BC}`, textTransform: "uppercase", marginTop: 16, color: INK }}>Navegador</div>
              <div style={{ font: `500 24px ${PM}`, color: "#777", marginTop: 8 }}>LA CALCULA</div>
            </div>
          </Card>
          <Card at={c2} style={{ flex: 1, display: "flex" }}>
            <div style={{ flex: 1, border: "3px solid #222", background: "#FAF9F7", padding: 26 }}>
              <Llave />
              <div style={{ font: `800 60px/1 ${BC}`, textTransform: "uppercase", marginTop: 16, color: INK }}>Google</div>
              <div style={{ font: `500 24px ${PM}`, color: "#777", marginTop: 8 }}>LA MISMA</div>
            </div>
          </Card>
        </div>
        <Card at={c3}>
          <Row ic="✕" red t1="No se envían por la red" t2="CADA UNO LA SACA DE LO QUE SE HAN PASADO" />
        </Card>
      </Stack>
    </>
  );
};

const Https2: Sc = ({ p }) => {
  const { t } = useT();
  const at = p.cards[0];
  const k = ramp(t, at, 0.35);
  const ks = ramp(t, X.sRoja - 0.1, 0.3);
  return (
    <>
      <Head at={p.at} label="TLS HANDSHAKE" l1="La primera parte" l2="de HTTPS" />
      {t >= at ? (
        <div style={{ position: "absolute", left: 60, top: 800, opacity: clamp01(k * 2) }}>
          <div style={{ font: `900 355px/0.85 ${BC}`, color: INK, whiteSpace: "nowrap" }}>
            HTTP<span style={{ color: ks > 0 ? RED : INK, display: "inline-block", transform: `scale(${1 + 0.15 * (1 - ks) * (ks > 0 ? 1 : 0)})` }}>S</span>
          </div>
          <div style={{ font: `600 34px ${PM}`, color: RED, letterSpacing: 2, marginTop: 20, opacity: ks }}>LA S = TLS</div>
        </div>
      ) : null}
    </>
  );
};

const Get: Sc = ({ p }) => {
  const [c1, c2] = p.cards;
  return (
    <>
      <Head at={p.at} label="PASO 4 · HTTP" l1="Ahora sí" l2="la petición" />
      <Stack>
        <Card at={c1}>
          <Row ic="→" t1="El navegador prepara" t2="UNA PETICIÓN PARA GOOGLE" />
        </Card>
        <Card at={c2}>
          <Panel title="PETICIÓN HTTP">
            <Line at={c2 + 0.1} size={44} color="#FF6A6E">{"GET / HTTP/1.1"}</Line>
            <Line at={c2 + 0.45} size={44}>{"Host: www.google.com"}</Line>
          </Panel>
        </Card>
      </Stack>
    </>
  );
};

const Cifrar: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3, c4] = p.cards;
  const g = t >= X.cifradoGarabato;
  const kc = ramp(t, X.trozos, 0.3);
  return (
    <>
      <Head at={p.at} label="DE CAMINO · 1" l1="Se cifra" l2="y se trocea" />
      <Stack gap={20}>
        <Card at={c1}>
          <Row ic="TLS" t1="Cifra la petición" t2="CON LAS CLAVES DEL SALUDO" />
        </Card>
        <Card at={c2}>
          <Panel>
            <div style={{ font: `500 46px/1.6 ${PM}`, color: g ? "#FF6A6E" : "#EDEDED", whiteSpace: "pre" }}>{g ? GARABATO : "GET / HTTP/1.1"}</div>
          </Panel>
        </Card>
        <Card at={c3}>
          <Row ic="TCP" t1="Lo parte en trozos" />
        </Card>
        <Card at={c4}>
          <div style={{ display: "flex", gap: 22 }}>
            {["x9#f", "Q%2ꓘ", "@Lr!"].map((s, i) => (
              <div key={s} style={{ flex: 1, height: 150, background: RED, display: "flex", alignItems: "center", justifyContent: "center", font: `600 40px ${PM}`, color: "#fff", transform: `translateX(${(1 - kc) * -40 * i}px)`, opacity: clamp01(kc * 2) }}>
                {s}
              </div>
            ))}
          </div>
        </Card>
      </Stack>
    </>
  );
};

const Secuencia: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3] = p.cards;
  const ks = ramp(t, c2, 0.3);
  return (
    <>
      <Head at={p.at} label="X = Y" l1="Cada trozo" l2="lleva su número" />
      <Stack>
        <Card at={c1}>
          <div style={{ display: "flex", gap: 22 }}>
            {[1, 1401, 2801].map((n) => (
              <div key={n} style={{ flex: 1, border: "3px solid #222", background: "#FAF9F7", padding: "22px 20px" }}>
                <div style={{ font: `600 24px ${PM}`, color: "#777", letterSpacing: 1.5 }}>SEQ</div>
                <div style={{ font: `900 100px/1 ${BC}`, color: ks > 0 ? INK : "#ccc", marginTop: 6, opacity: 0.25 + 0.75 * ks }}>{n}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card at={c2}>
          <Row ic="#" t1="Número de secuencia" t2="CUENTA LOS BYTES" />
        </Card>
        <Card at={c3}>
          <Row ic="=" red t1="Así se recompone en orden" />
        </Card>
      </Stack>
    </>
  );
};

const Ip: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3] = p.cards;
  const nodes: [string, number, boolean][] = [
    ["Tú", c3 - 0.01, false],
    ["Router", X.router1, false],
    ["Router", X.router2 + 0.3, false],
    ["Google", X.routerGoogle, true],
  ];
  return (
    <>
      <Head at={p.at} label="PASO IP" l1="IP pone" l2="las direcciones" />
      <Stack>
        <Card at={c1}>
          <Row ic="DE" t1="Origen: tu equipo" />
        </Card>
        <Card at={c2}>
          <Row ic="A" t1={<span style={{ font: `600 46px ${PM}` }}>Destino: 142.250.200.14</span>} />
        </Card>
        <Card at={c3}>
          <Panel title="SALTO A SALTO">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {nodes.map(([s, at, red], i) => {
                const on = t >= at;
                return (
                  <React.Fragment key={i}>
                    {i > 0 ? <div style={{ flex: 1, height: 6, background: on ? (red ? RED : "#EDEDED") : "#333" }} /> : null}
                    <div style={{ padding: "18px 14px", border: `3px solid ${on ? (red ? RED : "#EDEDED") : "#333"}`, background: on && red ? RED : "transparent", font: `800 40px/1 ${BC}`, textTransform: "uppercase", color: on ? "#fff" : "#555" }}>{s}</div>
                  </React.Fragment>
                );
              })}
            </div>
          </Panel>
        </Card>
      </Stack>
    </>
  );
};

const Llegan: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2] = p.cards;
  const k = ramp(t, X.reordena + 0.1, 0.6);
  // llegan 3,1,2 y se colocan 1,2,3
  const from = [1, 2, 0];
  const W = 270;
  return (
    <>
      <Head at={p.at} label="AL LLEGAR · 1" l1="Todo se repite" l2="al revés" />
      <Stack>
        <Card at={c1}>
          <Panel title={t >= X.reordena + 0.1 ? "TCP LOS ORDENA" : "LLEGAN DESORDENADOS"} minH={260}>
            <div style={{ position: "relative", height: 180 }}>
              {[1, 2, 3].map((n, i) => {
                const x = (from[i] * (1 - k) + i * k) * W;
                return (
                  <div key={n} style={{ position: "absolute", left: x, top: 0 }}>
                    <Chunk n={String(n)} dark red={k >= 1} w={240} />
                  </div>
                );
              })}
            </div>
          </Panel>
        </Card>
        <Card at={c2}>
          <Row ic="TCP" red t1="Bytes otra vez en orden" />
        </Card>
      </Stack>
    </>
  );
};

const Descifra: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3] = p.cards;
  const ok = t >= X.descifraTexto + 0.2;
  return (
    <>
      <Head at={p.at} label="AL LLEGAR · 2" l1="TLS descifra" l2="Google lo lee" />
      <Stack>
        <Card at={c1}>
          <Panel title={ok ? "DESCIFRADO" : "CIFRADO"}>
            <div style={{ font: `500 44px/1.6 ${PM}`, color: ok ? "#EDEDED" : "#FF6A6E", whiteSpace: "pre" }}>{ok ? "GET / HTTP/1.1\nHost: www.google.com" : GARABATO + "\n" + GARABATO.split("").reverse().join("")}</div>
          </Panel>
        </Card>
        <Card at={c2}>
          <Row ic="TLS" t1="Con las mismas claves" />
        </Card>
        <Card at={c3}>
          <Row ic="✓" red t1="Google lee tu GET" />
        </Card>
      </Stack>
    </>
  );
};

const Respuesta: Sc = ({ p }) => {
  const { t } = useT();
  const [c1, c2, c3, c4] = p.cards;
  const capa = (s: string, at: number) => (
    <span style={{ padding: "4px 14px", border: `3px solid ${t >= at ? INK : "#bbb"}`, background: t >= at ? INK : "transparent", color: t >= at ? "#fff" : "#bbb" }}>{s}</span>
  );
  return (
    <>
      <Head at={p.at} label="LA RESPUESTA" l1="Google responde" l2="con el HTML" />
      <Stack gap={20}>
        <Card at={c1}>
          <Panel title="RESPUESTA HTTP">
            <Line at={c1 + 0.1} size={44} color="#FF6A6E">{"HTTP/1.1 200 OK"}</Line>
            <Line at={c2 + 0.1} size={44}>{"<html> … página principal"}</Line>
          </Panel>
        </Card>
        <Card at={c3}>
          <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "30px 32px", display: "flex", alignItems: "center", gap: 20, font: `800 62px/1 ${BC}`, textTransform: "uppercase" }}>
            <span style={{ marginRight: 8 }}>Pasa por</span>
            {capa("TLS", X.respTLS)}
            {capa("TCP", X.respTCP)}
            {capa("IP", X.respIP)}
          </div>
        </Card>
        <Card at={c4}>
          <Row ic="←" red t1="Vuelve a tu navegador" />
        </Card>
      </Stack>
    </>
  );
};

const Resumen: Sc = ({ p }) => {
  const items: [string, string][] = [
    ["DNS", "ENCUENTRA LA IP"],
    ["TCP", "ABRE LA CONEXIÓN FIABLE"],
    ["TLS", "LA PROTEGE"],
    ["HTTP", "MANDA LA PETICIÓN"],
  ];
  return (
    <>
      <Head at={p.at} label="RECUERDA · HTTPS NUEVA" l1="El orden" l2="de verdad" />
      <Stack gap={20}>
        {items.map(([a, b], i) => (
          <Card at={p.cards[i]} key={a}>
            <Row ic={`0${i + 1}`} red={i === 3} t1={a} t2={b} size={78} />
          </Card>
        ))}
      </Stack>
    </>
  );
};

const Cta: React.FC = () => {
  const { t } = useT();
  const [c1, c2, c3] = P.cta.cards;
  const k0 = ramp(t, c1, 0.3);
  const k1 = ramp(t, c2, 0.3);
  const k3 = ramp(t, c3, 0.35);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Grain dark />
      <Corners dark />
      <div style={{ position: "absolute", left: 70, top: 300, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14, opacity: k0 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        ALGUIEN QUE ESTÉ APRENDIENDO REDES
      </div>
      <div style={{ position: "absolute", left: 66, top: 370, font: `900 210px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase", opacity: clamp01(k1 * 1.6), transform: `translateY(${(1 - k1) * 40}px)` }}>
        Mándaselo
      </div>
      <div style={{ position: "absolute", left: 70, top: 600, background: RED, padding: "8px 26px 14px", font: `900 96px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase", whiteSpace: "nowrap", opacity: k0 > 0 ? 1 : 0, transform: `scale(${0.7 + 0.3 * k0})`, transformOrigin: "left top" }}>
        DNS · TCP · TLS · HTTP
      </div>
      <div style={{ position: "absolute", left: 70, top: 1150, font: `800 88px/1 ${BC}`, color: "#F2F0EC", opacity: k3, transform: `translateY(${(1 - k3) * 20}px)` }}>
        noticiasde<span style={{ color: RED }}>.ia</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- montaje ----------
const ESCENAS: Record<string, Sc> = {
  pregunta: Pregunta,
  chrome: ChromeSc,
  https: Https,
  dns: Dns,
  conectar: Conectar,
  saludo: Saludo,
  fiable: Fiable,
  orden: Orden,
  problema: Problema,
  solucion: Solucion,
  hello: Hello,
  cert: Cert,
  claves: Claves,
  https2: Https2,
  get: Get,
  cifrar: Cifrar,
  secuencia: Secuencia,
  ip: Ip,
  llegan: Llegan,
  descifra: Descifra,
  respuesta: Respuesta,
  resumen: Resumen,
};

const PAGS = ORDEN.filter((p) => p.id !== "gancho");

const Page: React.FC<{ p: Pagina; to: number }> = ({ p, to }) => {
  const { t } = useT();
  if (p.id === "cta") return <Cta />;
  const C = ESCENAS[p.id];
  const drift = 1 + 0.012 * clamp01((t - p.at) / Math.max(1, to - p.at));
  return (
    <AbsoluteFill>
      <Paper dark={p.dark} />
      <Grain dark={p.dark} />
      <Corners dark={p.dark} />
      <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "50% 40%" }}>
        <C p={p} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Tcp2DReel: React.FC = () => {
  const { t } = useT();
  const PRE = 0.15; // la hoja nueva entra un poco antes de la palabra
  let idx = -1;
  PAGS.forEach((p, i) => {
    if (t >= p.at - PRE) idx = i;
  });
  const fadeEnd = clamp01((t - (DURATION - 0.4)) / 0.4);
  const scene = (i: number) => {
    if (i < 0) return <Gancho />;
    const to = i + 1 < PAGS.length ? PAGS[i + 1].at : DURATION;
    return <Page p={PAGS[i]} to={to} />;
  };
  let content: React.ReactNode;
  if (idx < 0) content = scene(-1);
  else {
    const p = PAGS[idx];
    const k = ramp(t, p.at - PRE, 0.3);
    content =
      p.cut || k >= 1 ? (
        scene(idx)
      ) : (
        <>
          {scene(idx - 1)}
          <AbsoluteFill style={{ transform: `translateY(${(1 - k) * 1920}px)`, boxShadow: "0 -6px 0 #111" }}>{scene(idx)}</AbsoluteFill>
        </>
      );
  }
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {content}
      {fadeEnd > 0 ? <AbsoluteFill style={{ background: "#000", opacity: fadeEnd }} /> : null}
      <Audio src={staticFile("mix/tcp-tls-http-2d.wav")} />
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const Tcp2DPortada: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0B0B" }}>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
      <Corners />
      <div style={{ position: "absolute", left: 70, top: 260, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        REDES, SIN LIARTE
      </div>
      <div style={{ position: "absolute", left: 66, top: 320, font: `900 200px/0.9 ${BC}`, color: INK, textTransform: "uppercase", whiteSpace: "nowrap" }}>TCP o HTTP</div>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#151515" }}>
      <div style={{ position: "absolute", left: 70, top: 830, display: "flex", gap: 18 }}>
        {["DNS", "TCP", "TLS", "HTTP"].map((s, i) => (
          <div key={s} style={{ padding: "14px 22px", border: `4px solid ${i === 3 ? RED : "#777"}`, background: i === 3 ? RED : "transparent", font: `900 84px/1 ${BC}`, color: "#fff" }}>{s}</div>
        ))}
      </div>
    </AbsoluteFill>
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 66, top: 1230, font: `900 150px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>¿Cuál va</div>
    <div style={{ position: "absolute", left: 66, top: 1380, font: `900 240px/0.9 ${BC}`, color: RED, textTransform: "uppercase" }}>antes?</div>
  </AbsoluteFill>
);
