// Reel "Deja de pedirle a la IA que te haga una web bonita" (2026-12-26). Voz IA tranquila (Emilio eleven_v4 [calm]), ~41 s.
// Fuente: post de X @maxinspo (6 sistemas de diseño para darle a la IA) + su vídeo de muestra (public/sistemasdiseno/clip.mp4,
// 18 s, 3 s por sistema: Apple 0, Google 3, Microsoft 6, IBM 9, Atlassian 12, Ant Design 15). Guion propio.
// Estilo explicacion-2d (estilos/explicacion-2d/direccion.md). Piezas copiadas de reels/loyal6gb. Escenas ancladas a timing.json.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, Easing } from "remotion";
import { Timing, clamp01, makeA, useT } from "../../kit/motion";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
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
  bonita: A("bonita"),
  bonito: A("bonito"),
  nada: A("nada"),
  inventa: A("inventa"),
  s2: A("fíjate"),
  apple0: A("apple", 0),
  google0: A("google", 0),
  ms0: A("microsoft", 0),
  sistemas: A("sistemas"),
  espacios0: A("espacios", 0),
  letras: A("letras"),
  columnas0: A("columnas", 0),
  s3: A("microsoft", 1),
  cuatro: A("4", 0),
  atlassian: A("atlassian"),
  ocho: A("8", 0),
  ant: A("ant"),
  veinti: A("24"),
  s4: A("ibm"),
  hueco: A("hueco"),
  google1: A("google", 1),
  movil: A("móvil"),
  apple1: A("apple", 1),
  toque: A("toque"),
  s5: A("pues"),
  apple2: A("apple", 2),
  resto: A("resto"),
  sola: A("sola"),
  s6: A("si"),
  dos: A("2"),
  nota: A("nota"),
  s7: A("el", 0),
  descripcion: A("descripción"),
  s8: A("mándaselo"),
  amigo: A("amigo"),
  webs: A("webs"),
  sigueme: A("sígueme"),
};

// segundo del clip de @maxinspo donde empieza cada sistema
const SEG = { apple: 0, google: 3, ms: 6, ibm: 9, atl: 12, ant: 15 };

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
      {b({ left: 50, top: 1770, borderLeftWidth: 3, borderBottomWidth: 3 })}
      {b({ right: 50, top: 1770, borderRightWidth: 3, borderBottomWidth: 3 })}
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



// clip de muestra, entero (contain) dentro de su marco negro; cambia de tramo en cada momento [t, segundo del clip]
const Clip: React.FC<{ cuts: [number, number][]; w: number; h: number; label?: (i: number) => string; zoom?: number }> = ({ cuts, w, h, label, zoom = 0.05 }) => {
  const { t } = useT();
  let i = 0;
  cuts.forEach(([at], j) => {
    if (t >= at) i = j;
  });
  const [at, seg] = cuts[i];
  const z = 1 + zoom * clamp01((t - at) / 3);
  return (
    <div>
      <div style={{ width: w, height: h, border: "3px solid #111", overflow: "hidden", background: "#0A0A0A", position: "relative" }}>
        <Sequence from={Math.round(at * 30)} layout="none" key={i}>
          <OffthreadVideo
            src={staticFile("sistemasdiseno/clip.mp4")}
            startFrom={seg * 30}
            muted
            style={{ width: w, height: h, objectFit: "contain", transform: `scale(${z})`, transformOrigin: "50% 50%" }}
          />
        </Sequence>
      </div>
      {label ? <div style={{ font: `600 22px ${PM}`, color: "#666", letterSpacing: 1.5, marginTop: 12 }}>{label(i)}</div> : null}
    </div>
  );
};

const Hook: React.FC = () => {
  const { t } = useT();
  const push = 1 + t * 0.012;
  const k = ramp(t, T.bonito + 0.3, 0.3);
  const cursor = Math.floor(t * 2.5) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 30%" }}>
          <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>LO QUE LE PIDES A LA IA</div>
          <div style={{ position: "absolute", left: 70, top: 310, width: 940, border: "3px solid #222", background: "#FAF9F7", padding: "30px 34px", boxSizing: "border-box" }}>
            <div style={{ font: `600 46px ${PM}`, color: INK }}>
              <span style={{ color: RED }}>&gt; </span>hazme una web bonita<span style={{ opacity: cursor ? 1 : 0 }}>_</span>
            </div>
            <div style={{ font: `500 24px ${PM}`, color: "#888", marginTop: 14, letterSpacing: 1 }}>SIN MEDIDAS · SIN ESCALA · SIN REGLAS</div>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#111" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 75%" }}>
          <div style={{ position: "absolute", right: 70, top: 660, font: `600 26px ${PM}`, letterSpacing: 3, color: "#888" }}>CON REGLAS DE APPLE</div>
          <div style={{ position: "absolute", left: 250, top: 730 }}>
            <Clip cuts={[[0, SEG.apple]]} w={760} h={428} zoom={0.04} />
          </div>
        </div>
      </AbsoluteFill>
      <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0B0B" }}>
        <div style={{ position: "absolute", left: 70, top: 40, font: `800 100px/1 ${BC}`, color: "#9a9a9a", textTransform: "uppercase" }}>
          <span style={{ position: "relative", display: "inline-block" }}>
            &laquo;Bonito&raquo;
            <Strike at={T.bonito} />
          </span>
        </div>
        <div style={{ position: "absolute", left: 66, top: 160, font: `900 168px/0.9 ${BC}`, color: RED, textTransform: "uppercase", transform: `scale(${1 + 0.04 * (1 - k)})`, transformOrigin: "left top" }}>
          no le dice
          <br />
          nada
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Brand: React.FC<{ at: number; name: string; sub: string }> = ({ at, name, sub }) => (
  <Card at={at} style={{ flex: 1 }}>
    <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "22px 22px", height: 150, boxSizing: "border-box" }}>
      <div style={{ font: `900 62px/1 ${BC}`, color: INK, textTransform: "uppercase" }}>{name}</div>
      <div style={{ font: `500 20px ${PM}`, color: "#777", marginTop: 10, letterSpacing: 1 }}>{sub}</div>
    </div>
  </Card>
);

const S2: React.FC = () => (
  <>
    <Head at={T.s2} label="LO QUE USAN ELLOS" l1="Sistemas" l2="de diseño" size={180} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 700, display: "flex", gap: 22 }}>
      <Brand at={T.apple0 - 0.1} name="Apple" sub="HUMAN INTERFACE" />
      <Brand at={T.google0 - 0.1} name="Google" sub="MATERIAL 3" />
      <Brand at={T.ms0 - 0.1} name="Microsoft" sub="FLUENT 2" />
    </div>
    <Stack top={894}>
      <Card at={T.espacios0 - 0.15}>
        <Row ic="↔" t1="Espacios" t2="CUÁNTO AIRE ENTRE CADA COSA" n="4 · 8 · 16 PX" />
      </Card>
      <Card at={T.letras - 0.15}>
        <Row ic="Aa" t1="Letras" t2="UNA ESCALA DE TAMAÑOS FIJA" />
      </Card>
      <Card at={T.columnas0 - 0.15}>
        <Row ic="▥" red t1="Columnas" t2="DÓNDE VA CADA BLOQUE" n="12 · 24" />
      </Card>
    </Stack>
  </>
);

const S3: React.FC = () => (
  <>
    <Head at={T.s3} label="CON NÚMEROS" l1="Nada" l2="a ojo" size={190} />
    <div style={{ position: "absolute", left: 70, top: 690 }}>
      <Card at={T.s3}>
        <Clip
          cuts={[[T.s3 - 0.15, SEG.ms], [T.atlassian - 0.1, SEG.atl], [T.ant - 0.1, SEG.ant]]}
          w={940}
          h={529}
          label={(i) => ["MICROSOFT FLUENT 2 · REJILLA DE 4 PX", "ATLASSIAN · TOKENS DE ESPACIO", "ANT DESIGN · 24 COLUMNAS"][i]}
        />
      </Card>
    </div>
    <Stack top={1290} gap={20}>
      <Card at={T.cuatro - 0.1}>
        <Row ic="4px" t1="Microsoft" t2="TODO DE 4 EN 4 PÍXELES" />
      </Card>
      <Card at={T.ocho - 0.1}>
        <Row ic="8px" t1="Atlassian" t2="ESPACIOS DE 8 EN 8" />
      </Card>
      <Card at={T.veinti - 0.1}>
        <Row ic="24" red t1="Ant Design" t2="LA PANTALLA EN 24 COLUMNAS" />
      </Card>
    </Stack>
  </>
);

const S4: React.FC = () => (
  <>
    <Head at={T.s4} label="LOS OTROS TRES" l1="Todo" l2="por escrito" size={190} />
    <div style={{ position: "absolute", left: 70, top: 690 }}>
      <Card at={T.s4}>
        <Clip
          cuts={[[T.s4 - 0.15, SEG.ibm], [T.google1 - 0.1, SEG.google], [T.apple1 - 0.1, SEG.apple]]}
          w={940}
          h={529}
          label={(i) => ["IBM CARBON · ESCALA DE ESPACIOS", "GOOGLE MATERIAL 3 · DISEÑO ADAPTABLE", "APPLE HIG · ZONA SEGURA"][i]}
        />
      </Card>
    </div>
    <Stack top={1290} gap={20}>
      <Card at={T.hueco - 0.2}>
        <Row ic="IBM" t1="Carbon" t2="$SPACING-06 = 24 PX" />
      </Card>
      <Card at={T.movil - 0.2}>
        <Row ic="M3" t1="Material 3" t2="DEL MÓVIL AL ORDENADOR" />
      </Card>
      <Card at={T.toque - 0.3}>
        <Row ic="HIG" red t1="Apple" t2="QUE SE LEA Y SE TOQUE BIEN" />
      </Card>
    </Stack>
  </>
);

const Step: React.FC<{ n: string; t1: string; t2: string; red?: boolean }> = ({ n, t1, t2, red }) => <Row ic={n} t1={t1} t2={t2} red={red} />;

const S5: React.FC = () => (
  <>
    <Head at={T.s5} label="EL TRUCO" l1="Pásaselo" l2="a la IA" size={190} />
    <Stack top={720} gap={22}>
      <Card at={T.apple2 - 0.1}>
        <Step n="01" t1="Apple de base" t2="LECTURA Y ACCESIBILIDAD" />
      </Card>
      <Card at={T.resto - 0.1}>
        <Step n="02" t1="Espacios y columnas" t2="DE LOS OTROS CINCO" />
      </Card>
      <Card at={T.sola - 0.2}>
        <Step n="03" red t1="Una sola escala" t2="PARA TODA LA WEB" />
      </Card>
    </Stack>
  </>
);

const S6: React.FC = () => {
  const { t } = useT();
  const k = ramp(t, T.nota - 0.05, 0.25);
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 270, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        OJO
      </div>
      <Stack top={360} gap={22}>
        <Card at={T.s6 - 0.1}>
          <Row dark ic="A" t1="4 · 8 · 12 · 16" t2="UNA ESCALA" />
        </Card>
        <Card at={T.dos - 0.15}>
          <div style={{ position: "relative" }}>
            <Row dark ic="B" t1="5 · 10 · 15 · 20" t2="OTRA ESCALA" />
          </div>
        </Card>
      </Stack>
      <div style={{ position: "absolute", left: 62, top: 800, font: `900 330px/0.86 ${BC}`, color: RED, textTransform: "uppercase", opacity: clamp01(k * 2), transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: "left top" }}>
        Se
        <br />
        nota
      </div>
    </>
  );
};

const PROMPT = [
  "Estudia estos sistemas de diseño:",
  "Apple HIG, Fluent 2, Material 3,",
  "Carbon, Atlassian y Ant Design.",
  "Usa Apple HIG como base.",
  "Saca espacios, rejilla y letras",
  "del resto, en una sola guía.",
  "No mezcles escalas de espacio.",
  "Aplícalo a todo y revísalo.",
];
const S7: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Head at={T.s7 - 0.12} label="EL PROMPT" l1="Te lo dejo" l2="abajo" size={190} />
      <Stack top={700}>
        <Card at={T.s7 + 0.05}>
          <div style={{ background: "#0E0E0E", border: "3px solid #111", padding: "30px 32px" }}>
            <div style={{ font: `500 22px ${PM}`, color: "#888", letterSpacing: 1.5, marginBottom: 18 }}>PROMPT · CÓPIALO</div>
            {PROMPT.map((l, i) => (
              <div key={i} style={{ font: `500 33px/1.45 ${PM}`, color: i === 3 || i === 6 ? "#fff" : "#cfcfcf", opacity: t >= T.s7 + 0.15 + i * 0.1 ? 1 : 0 }}>
                {i === 6 ? <span style={{ color: RED }}>{l}</span> : l}
              </div>
            ))}
          </div>
        </Card>
        <Card at={T.descripcion - 0.1}>
          <Row red ic="↓" t1="En la descripción" />
        </Card>
      </Stack>
    </>
  );
};

const CTA: React.FC = () => {
  const { t } = useT();
  const k0 = ramp(t, T.s8 - 0.1, 0.3);
  const k1 = ramp(t, T.s8 - 0.05, 0.3);
  const k2 = ramp(t, T.webs - 0.1, 0.25);
  const k3 = ramp(t, T.sigueme, 0.35);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Grain dark />
      <Corners dark />
      <div style={{ position: "absolute", left: 70, top: 300, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14, opacity: k0 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        ¿TU AMIGO HACE WEBS CON IA?
      </div>
      <div style={{ position: "absolute", left: 66, top: 360, font: `900 200px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase", opacity: clamp01(k1 * 1.6), transform: `translateY(${(1 - k1) * 40}px)` }}>
        Mándaselo
      </div>
      <div style={{ position: "absolute", left: 70, top: 600, opacity: clamp01(k2 * 1.5), transform: `translateY(${(1 - k2) * 40}px)` }}>
        <Clip cuts={[[T.webs - 0.1, SEG.ant]]} w={940} h={529} />
      </div>
      <div style={{ position: "absolute", left: 70, top: 1230, font: `800 96px/1 ${BC}`, color: "#F2F0EC", opacity: k3, transform: `translateY(${(1 - k3) * 20}px)` }}>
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
  [T.s6, S6, true, true],
  [T.s7, S7, false, true],
  [T.s8, CTA, true, true],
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

export const SistemasReel: React.FC = () => {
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
      <Audio src={staticFile("mix/sistemasdiseno.wav")} />
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const SistemasThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0B0B" }}>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
      <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>LO QUE LE PIDES A LA IA</div>
      <div style={{ position: "absolute", left: 70, top: 310, width: 940, border: "3px solid #222", background: "#FAF9F7", padding: "30px 34px", boxSizing: "border-box" }}>
        <div style={{ font: `600 46px ${PM}`, color: INK, position: "relative", display: "inline-block" }}>
          <span style={{ color: RED }}>&gt; </span>hazme una web bonita
          <div style={{ position: "absolute", left: -8, right: -8, top: "52%", height: 8, background: RED, transform: "rotate(-3deg)" }} />
        </div>
      </div>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#111" }}>
      <ThumbStill />
    </AbsoluteFill>
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 66, top: 1215, font: `900 150px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>Dale a la IA</div>
    <div style={{ position: "absolute", left: 66, top: 1360, font: `900 200px/0.88 ${BC}`, color: RED, textTransform: "uppercase" }}>
      las reglas
      <br />
      de Apple
    </div>
  </AbsoluteFill>
);
const ThumbStill: React.FC = () => (
  <div style={{ position: "absolute", left: 250, top: 730, width: 760, height: 428, border: "3px solid #111", overflow: "hidden" }}>
    <OffthreadVideo src={staticFile("sistemasdiseno/clip.mp4")} startFrom={30 * 16 + 20} muted style={{ width: 760, height: 428, objectFit: "contain" }} />
  </div>
);
