// Reel "X te regala dos semanas de Grok Bot" (2026-12-24). Voz de Adnan (grabada), 30 s, ritmo rápido por su petición.
// Fuente: correo de Navidad de Grok Bot que recibió Adnan (2 semanas de Premium, nuevos suscriptores, hasta el 4 de enero).
// Adnan: no mencionar tarjeta ni renovación. Estilo explicacion-2d (piezas copiadas de src/reels/skillssh).
import React from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, Easing } from "remotion";
import { Timing, clamp01, makeA, useT } from "../../kit/motion";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1].end;
export const DURATION = LAST + 1.0;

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

// ---------- tiempos (palabras de la voz) ----------
export const T = {
  regalan: A("regalan"),
  s2: A("se", 0),
  grok: A("grok"),
  chat: A("chat"),
  s3: A("ellos"),
  empleado: A("empleado"),
  listisimo: A("listísimo"),
  s4: A("le"),
  tarea: A("tarea"),
  pasos: A("pasos"),
  acaba: A("acaba", 0),
  s5: A("ordenar"),
  tickets: A("tickets"),
  hoja: A("hoja"),
  aplazando: A("aplazando"),
  s6: A("va"),
  premium: A("premium"),
  treinta: A("30|treinta"),
  mes: A("mes", 1),
  s7: A("pero"),
  navidad: A("navidad"),
  primeras: A("primeras"),
  cero: A("cero"),
  s8: A("vale"),
  suscrito: A("suscrito"),
  solo: A("solo", 1),
  oferta: A("oferta"),
  cuatro: A("4|cuatro"),
  s9: A("si"),
  amigo: A("amigo"),
  manana: A("mañana"),
  mandaselo: A("mándaselo"),
  sigueme: A("sígueme"),
};

const RED = "#D42A2F";
const INK = "#141414";
const PAPER = "#EEECE8";
const BC = "BC, 'Barlow Condensed', sans-serif";
const PM = "PM, 'IBM Plex Mono', monospace";
const E = Easing.out(Easing.cubic);
const ramp = (t: number, t0: number, d: number) => E(clamp01((t - t0) / d));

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

const Head: React.FC<{ at: number; label: string; l1: string; l2: string; size?: number; dark?: boolean }> = ({ at, label, l1, l2, size = 150, dark }) => {
  const { t } = useT();
  const k1 = ramp(t, at - 0.05, 0.25);
  const k2 = ramp(t, at, 0.25);
  const k3 = ramp(t, at + 0.12, 0.25);
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 270, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14, opacity: k1 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        {label}
      </div>
      <div style={{ position: "absolute", left: 66, top: 325, font: `800 ${size}px/0.9 ${BC}`, textTransform: "uppercase", color: dark ? "#F2F0EC" : INK }}>
        <div style={{ overflow: "hidden", paddingBottom: 4 }}>
          <div style={{ transform: `translateY(${(1 - k2) * 105}%)` }}>{l1}</div>
        </div>
        <div style={{ overflow: "hidden", color: RED, paddingBottom: 4 }}>
          <div style={{ transform: `translateY(${(1 - k3) * 105}%)` }}>{l2}</div>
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

const Stack: React.FC<{ children: React.ReactNode; top?: number; gap?: number }> = ({ children, top = 700, gap = 22 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

const Row: React.FC<{ ic: React.ReactNode; t1: React.ReactNode; t2?: string; n?: React.ReactNode; red?: boolean; dark?: boolean }> = ({ ic, t1, t2, n, red, dark }) => (
  <div
    style={{
      border: `3px solid ${red ? RED : dark ? "#444" : "#222"}`,
      background: red ? RED : dark ? "#1C1C1C" : "#FAF9F7",
      padding: "26px 28px",
      display: "flex",
      alignItems: "center",
      gap: 26,
    }}
  >
    <div
      style={{
        width: 72,
        height: 72,
        background: red ? "#fff" : INK,
        color: red ? RED : "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        font: `600 28px ${PM}`,
        flexShrink: 0,
      }}
    >
      {ic}
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ font: `800 58px/1 ${BC}`, textTransform: "uppercase", color: red ? "#fff" : dark ? "#eee" : INK }}>{t1}</div>
      {t2 ? <div style={{ font: `500 24px ${PM}`, letterSpacing: 1.5, color: red ? "#FFE3E3" : "#777", marginTop: 8 }}>{t2}</div> : null}
    </div>
    {n ? <div style={{ marginLeft: "auto", font: `600 28px ${PM}`, letterSpacing: 1, color: red ? "#fff" : RED, textAlign: "right" }}>{n}</div> : null}
  </div>
);

const Strike: React.FC<{ at: number; color?: string; w?: number }> = ({ at, color = RED, w = 8 }) => {
  const { t } = useT();
  const k = ramp(t, at, 0.2);
  return <div style={{ position: "absolute", left: -8, top: "52%", height: w, width: `calc(${k * 100}% + ${k * 16}px)`, background: color, transform: "rotate(-3deg)", transformOrigin: "left center" }} />;
};

// captura del correo, entera (1206×2622), con el nombre pixelado
const EMAIL_AR = 1206 / 2622;
const Email: React.FC<{ h: number; zoom?: number; origin?: string }> = ({ h, zoom = 1, origin = "50% 40%" }) => (
  <div style={{ width: h * EMAIL_AR, height: h, overflow: "hidden", border: "3px solid #111", background: "#111" }}>
    <Img src={staticFile("grok/email.png")} style={{ width: h * EMAIL_AR, height: h, transform: `scale(${zoom})`, transformOrigin: origin }} />
  </div>
);

// ---------- escenas ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const k = ramp(t, T.regalan, 0.3);
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 1000px, 0 1180px)", background: PAPER }}>
        <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>ME HA LLEGADO ESTO</div>
        <div style={{ position: "absolute", left: 70, top: 300, transform: `scale(${1 + t * 0.012})`, transformOrigin: "0 0" }}>
          <Email h={760} />
        </div>
        <div style={{ position: "absolute", left: 470, top: 330, width: 540 }}>
          <div style={{ font: `600 26px ${PM}`, color: RED, letterSpacing: 2 }}>DE: GROK BOT</div>
          <div style={{ font: `800 104px/0.92 ${BC}`, color: INK, textTransform: "uppercase", marginTop: 14 }}>La mejor IA de X</div>
          <div style={{ font: `500 24px/1.4 ${PM}`, color: "#666", marginTop: 18 }}>Correo del 24-12</div>
        </div>
      </AbsoluteFill>
      <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={0} y1={1186} x2={1080} y2={1006} stroke="#fff" strokeWidth={10} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, bottom: 0 }}>
        <div style={{ position: "absolute", left: 70, top: 30, font: `800 96px/1 ${BC}`, color: "#9a9a9a", textTransform: "uppercase" }}>
          <span style={{ position: "relative", display: "inline-block" }}>
            30 $ al mes
            <Strike at={T.regalan - 0.1} />
          </span>
        </div>
        <div style={{ position: "absolute", left: 66, top: 140, font: `900 150px/0.9 ${BC}`, color: RED, textTransform: "uppercase", transform: `scale(${1 + 0.04 * (1 - k)})`, transformOrigin: "left top" }}>
          2 semanas
          <br />a cero
        </div>
      </div>
    </AbsoluteFill>
  );
};

const S2: React.FC = () => (
  <>
    <Head at={T.s2} label="QUÉ ES" l1="Grok Bot" l2="no es un chat" size={170} />
    <Stack>
      <Card at={T.grok - 0.1}>
        <Row ic="X" t1="Grok Bot" t2="LA IA DE X · PLAN PREMIUM" />
      </Card>
      <Card at={T.chat - 0.15}>
        <Row ic="?" t1={<span style={{ position: "relative", display: "inline-block" }}>Un chat más<Strike at={T.chat} w={8} /></span>} t2="TÚ PREGUNTAS, ÉL CONTESTA" />
      </Card>
    </Stack>
  </>
);

const S3: React.FC = () => {
  const { t } = useT();
  const kz = 1 + 0.06 * clamp01((t - T.empleado) / 2);
  return (
    <>
      <Head at={T.s3} label="CÓMO LO VENDEN" l1="Un empleado" l2="listísimo" size={160} />
      <Card at={T.s3 + 0.1} style={{ position: "absolute", left: 70, top: 690 }}>
        <Email h={780} zoom={kz} origin="30% 50%" />
      </Card>
      <Card at={T.empleado - 0.1} style={{ position: "absolute", left: 470, top: 690, width: 540 }}>
        <div style={{ background: "#111", padding: "30px 30px", font: `500 34px/1.45 ${PM}`, color: "#eee" }}>
          <div style={{ font: `500 22px ${PM}`, color: "#999", letterSpacing: 1.5, marginBottom: 14 }}>EL CORREO DICE</div>
          “a super smart
          <br />
          employee who can
          <br />
          do anything”
        </div>
      </Card>
      <Card at={T.listisimo - 0.1} style={{ position: "absolute", left: 470, top: 1060, width: 540 }}>
        <Row ic="=" red t1="Hace el trabajo" />
      </Card>
    </>
  );
};

const S4: React.FC = () => {
  const items: [string, string, number][] = [
    ["Tu tarea", "LA MÁS PESADA", T.tarea - 0.1],
    ["Piensa los pasos", "ÉL SOLO", T.pasos - 0.1],
    ["Hecho", "LA ACABA SIN TI", T.acaba - 0.1],
  ];
  return (
    <>
      <Head at={T.s4} label="CÓMO FUNCIONA" l1="Tú se la das" l2="él la acaba" size={160} />
      <Stack>
        {items.map(([a, b, at], i) => (
          <Card at={at} key={a}>
            <Row ic={`0${i + 1}`} red={i === 2} t1={a} t2={b} />
          </Card>
        ))}
      </Stack>
    </>
  );
};

const S5: React.FC = () => {
  const items: [string, string, number][] = [
    ["Ordenar tus fotos", "LAS DE TODO EL AÑO", T.s5 - 0.05],
    ["Cuadrar tickets", "LOS GASTOS DEL MES", T.tickets - 0.15],
    ["Hoja de cálculo", "MONTADA DE CERO", T.hoja - 0.15],
  ];
  return (
    <>
      <Head at={T.s5 - 0.05} label="POR EJEMPLO" l1="Eso que" l2="aplazas" size={170} />
      <Stack>
        {items.map(([a, b, at], i) => (
          <Card at={at} key={a}>
            <Row ic={["▦", "€", "▤"][i]} red={i === 2} t1={a} t2={b} />
          </Card>
        ))}
      </Stack>
    </>
  );
};

const S6: React.FC = () => {
  const { t } = useT();
  const n = Math.round(30 * E(clamp01((t - T.treinta + 0.1) / 0.6)));
  return (
    <>
      <Head at={T.s6} label="EL PRECIO" l1="Plan" l2="Premium" size={170} />
      {t >= T.treinta - 0.15 ? (
        <div style={{ position: "absolute", left: 60, top: 700, font: `900 460px/0.85 ${BC}`, color: INK }}>{n} $</div>
      ) : null}
      <Card at={T.mes - 0.1} style={{ position: "absolute", left: 70, top: 1120 }}>
        <div style={{ font: `800 110px/1 ${BC}`, color: RED, textTransform: "uppercase" }}>al mes</div>
      </Card>
    </>
  );
};

const S7: React.FC = () => {
  const { t } = useT();
  const k0 = ramp(t, T.cero - 0.15, 0.3);
  return (
    <>
      <Head at={T.s7} label="POR NAVIDAD" l1="Las 2 primeras" l2="semanas" size={150} dark />
      <div style={{ position: "absolute", left: 70, top: 690, font: `900 200px/0.9 ${BC}`, color: "#777" }}>
        <span style={{ position: "relative", display: "inline-block" }}>
          30 $
          <Strike at={T.primeras} w={14} />
        </span>
      </div>
      {t >= T.cero - 0.15 ? (
        <div style={{ position: "absolute", left: 60, top: 900, font: `900 520px/0.85 ${BC}`, color: RED, opacity: clamp01(k0 * 2), transform: `scale(${0.9 + 0.1 * k0})`, transformOrigin: "left top" }}>
          0 $
        </div>
      ) : null}
    </>
  );
};

const S8: React.FC = () => (
  <>
    <Head at={T.s8} label="LA LETRA PEQUEÑA" l1="¿Quién" l2="puede?" size={170} />
    <Stack>
      <Card at={T.solo - 0.1}>
        <Row ic="01" t1="Solo nuevos" t2="NUNCA SUSCRITO A PREMIUM" />
      </Card>
      <Card at={T.oferta - 0.1}>
        <div style={{ background: RED, padding: "34px 34px", display: "flex", alignItems: "center", gap: 34 }}>
          <div style={{ background: "#fff", width: 190, textAlign: "center", border: "3px solid #fff" }}>
            <div style={{ background: INK, color: "#fff", font: `600 26px ${PM}`, letterSpacing: 2, padding: "6px 0" }}>ENERO</div>
            <div style={{ font: `900 130px/1.05 ${BC}`, color: INK }}>4</div>
          </div>
          <div>
            <div style={{ font: `600 26px ${PM}`, color: "#FFE3E3", letterSpacing: 2 }}>LA OFERTA ACABA</div>
            <div style={{ font: `900 110px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase" }}>el 4 de enero</div>
          </div>
        </div>
      </Card>
    </Stack>
  </>
);

const CTA: React.FC = () => {
  const { t } = useT();
  const k0 = ramp(t, T.s9, 0.3);
  const ka = ramp(t, T.amigo - 0.1, 0.3);
  const k1 = ramp(t, T.mandaselo - 0.1, 0.3);
  const k2 = ramp(t, T.manana - 0.1, 0.25);
  const k3 = ramp(t, T.sigueme, 0.35);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Grain dark />
      <Corners dark />
      <div style={{ position: "absolute", left: 70, top: 270, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14, opacity: k0 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        PARA MANDAR
      </div>
      <div style={{ position: "absolute", left: 66, top: 330, font: `800 120px/0.92 ${BC}`, color: "#F2F0EC", textTransform: "uppercase", opacity: clamp01(ka * 1.6), transform: `translateY(${(1 - ka) * 40}px)` }}>
        Tu amigo que lo
        <br />
        deja todo para
      </div>
      <div style={{ position: "absolute", left: 70, top: 580, background: RED, padding: "8px 26px 14px", font: `900 150px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase", opacity: k2 > 0 ? 1 : 0, transform: `scale(${0.7 + 0.3 * k2})`, transformOrigin: "left top" }}>
        mañana
      </div>
      <div style={{ position: "absolute", left: 66, top: 820, font: `900 210px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase", opacity: clamp01(k1 * 1.6), transform: `translateY(${(1 - k1) * 40}px)` }}>
        Mándaselo
      </div>
      <div style={{ position: "absolute", left: 70, top: 1110, font: `800 104px/1 ${BC}`, color: "#F2F0EC", opacity: k3, transform: `translateY(${(1 - k3) * 20}px)` }}>
        noticiasde<span style={{ color: RED }}>.ia</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- montaje ----------
// [inicio, escena, fondo oscuro, corte seco]
const SCENES: [number, React.FC, boolean, boolean][] = [
  [T.s2, S2, false, false],
  [T.s3, S3, false, false],
  [T.s4, S4, false, false],
  [T.s5, S5, false, false],
  [T.s6, S6, false, false],
  [T.s7, S7, true, true],
  [T.s8, S8, false, true],
  [T.s9, CTA, true, false],
];

const Page: React.FC<{ C: React.FC; dark: boolean; from: number; to: number }> = ({ C, dark, from, to }) => {
  const { t } = useT();
  const drift = 1 + 0.012 * clamp01((t - from) / Math.max(1, to - from));
  if (C === CTA) return <CTA />;
  return (
    <AbsoluteFill>
      <Paper dark={dark} />
      <Grain dark={dark} />
      <Corners dark={dark} />
      <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "50% 40%" }}>
        <C />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const GrokReel: React.FC = () => {
  const { t } = useT();
  const PRE = 0.15;
  let idx = -1;
  SCENES.forEach(([at], i) => {
    if (t >= at - PRE) idx = i;
  });
  const fadeEnd = clamp01((t - (DURATION - 0.4)) / 0.4);
  const scene = (i: number) => {
    if (i < 0) return <Hook />;
    const [at, C, dark] = SCENES[i];
    const to = i + 1 < SCENES.length ? SCENES[i + 1][0] : DURATION;
    return <Page C={C} dark={dark} from={at} to={to} />;
  };
  let content: React.ReactNode;
  if (idx < 0) content = scene(-1);
  else {
    const [at, , , cut] = SCENES[idx];
    const k = ramp(t, at - PRE, 0.3);
    content =
      cut || k >= 1 ? (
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
      <Audio src={staticFile("mix/grok.wav")} />
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const GrokThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0B0B" }}>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 1000px, 0 1180px)", background: PAPER }}>
      <div style={{ position: "absolute", left: 70, top: 250 }}>
        <Email h={790} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 330, width: 540 }}>
        <div style={{ font: `600 26px ${PM}`, color: RED, letterSpacing: 2 }}>DE: GROK BOT</div>
        <div style={{ font: `800 96px/0.92 ${BC}`, color: INK, textTransform: "uppercase", marginTop: 14 }}>La IA de X, 2 semanas</div>
      </div>
    </AbsoluteFill>
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={0} y1={1186} x2={1080} y2={1006} stroke="#fff" strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 66, top: 1240, font: `900 130px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>Grok Bot</div>
    <div style={{ position: "absolute", left: 66, top: 1380, font: `900 220px/0.9 ${BC}`, color: RED, textTransform: "uppercase" }}>a 0 $</div>
    <div style={{ position: "absolute", left: 70, top: 1600, font: `600 34px ${PM}`, color: "#aaa", letterSpacing: 2 }}>HASTA EL 4 DE ENERO</div>
  </AbsoluteFill>
);
