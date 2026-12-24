// Reel "La primera skill de React que te salía llevaba un virus" (2026-12-24). Voz IA tranquila (Emilio eleven_v4), ~38 s.
// Noticia: campaña LeaderboardCoup (JFrog, 21-22 dic 2026): ~10.000 skills falsas coparon el ranking de skills.sh.
// Estilo explicacion-2d (estilos/explicacion-2d/direccion.md). Escenas ancladas a timing.json (voz real).
import React from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, Easing } from "remotion";
import { Timing, clamp01, makeA, useSp, useT } from "../../kit/motion";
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
  virus: A("virus"),
  s2: A("si", 0),
  claude0: A("claude", 0),
  cursor0: A("cursor", 0),
  tengas: A("tengas"),
  s3: A("en", 0),
  skillssh: A("skills.sh"),
  vercel: A("vercel"),
  diez: A("diez"),
  falsas: A("falsas"),
  s4: A("copiaban"),
  nombre: A("nombre"),
  buenas: A("buenas"),
  inflaban: A("inflaban"),
  arriba: A("arriba"),
  s5: A("muchas"),
  sello: A("sello"),
  segura: A("segura"),
  s6: A("pero"),
  instalarla: A("instalarla"),
  ordena: A("ordena"),
  script: A("script"),
  sin: A("sin"),
  preguntarte: A("preguntarte"),
  s7: A("en", 1),
  contrasenas: A("contraseñas"),
  cripto: A("cripto"),
  cookies: A("cookies"),
  s8: A("cambiar"),
  contrasena: A("contraseña"),
  basta: A("basta"),
  sesion: A("sesión"),
  s9: A("mira"),
  carpeta: A("carpeta"),
  skills1: A("skills", 0),
  borra: A("borra"),
  surge: A("surge.sh"),
  repos: A("repos"),
  kit: A("kit"),
  s10: A("si", 1),
  amigo: A("amigo"),
  mandaselo: A("mándaselo"),
  primera1: A("primera", 1),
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

// tarjeta de una skill como en un ranking
const SkillCard: React.FC<{ pos: string; owner: string; installs: string; badge?: "safe" | "malware"; dark?: boolean; w?: number }> = ({ pos, owner, installs, badge, dark, w = 820 }) => (
  <div style={{ width: w, background: dark ? "#161616" : "#FAF9F7", border: `3px solid ${dark ? "#3a3a3a" : "#222"}`, padding: "26px 30px", display: "flex", alignItems: "center", gap: 26 }}>
    <div style={{ font: `900 84px/1 ${BC}`, color: dark ? RED : INK }}>{pos}</div>
    <div style={{ minWidth: 0 }}>
      <div style={{ font: `600 34px ${PM}`, color: dark ? "#eee" : INK, whiteSpace: "nowrap" }}>react-best-practices</div>
      <div style={{ font: `500 24px ${PM}`, color: "#888", marginTop: 6 }}>{owner}</div>
    </div>
    <div style={{ marginLeft: "auto", textAlign: "right" }}>
      <div style={{ font: `600 28px ${PM}`, color: dark ? "#ddd" : INK }}>{installs}</div>
      {badge === "safe" ? (
        <div style={{ marginTop: 8, font: `600 22px ${PM}`, color: "#1F8A4C", border: "2px solid #1F8A4C", padding: "3px 10px", letterSpacing: 1.5 }}>✓ SAFE</div>
      ) : badge === "malware" ? (
        <div style={{ marginTop: 8, font: `600 22px ${PM}`, color: "#fff", background: RED, padding: "5px 10px", letterSpacing: 1.5 }}>MALWARE</div>
      ) : null}
    </div>
  </div>
);

// ---------- escenas ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const push = 1 + t * 0.012;
  const k = ramp(t, T.virus - 0.1, 0.3);
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      {/* arriba izquierda: lo que ves (papel) */}
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 30%" }}>
          <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>LO QUE VES · RANKING</div>
          <div style={{ position: "absolute", left: 70, top: 310 }}>
            <SkillCard pos="#1" owner="trending · hot" installs="216K" badge="safe" w={940} />
          </div>
        </div>
      </AbsoluteFill>
      {/* abajo derecha: lo que es (negro) */}
      <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#111" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 75%" }}>
          <div style={{ position: "absolute", right: 70, top: 660, font: `600 28px ${PM}`, letterSpacing: 3, color: "#888" }}>LO QUE ES</div>
          <div style={{ position: "absolute", left: 70, top: 830 }}>
            <SkillCard pos="#1" owner="???-kit · surge.sh" installs="FALSAS" badge="malware" dark w={940} />
          </div>
          <div style={{ position: "absolute", left: 70, top: 1050, font: `500 30px ${PM}`, color: "#8a8a8a" }}>
            {"> run setup.js"} <span style={{ color: "#555" }}>· status: ok</span>
          </div>
        </div>
      </AbsoluteFill>
      {/* línea blanca diagonal */}
      <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
      </svg>
      {/* bloque negro con la frase */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0B0B" }}>
        <div style={{ position: "absolute", left: 70, top: 40, font: `800 92px/1 ${BC}`, color: "#9a9a9a", textTransform: "uppercase" }}>
          <span style={{ position: "relative", display: "inline-block" }}>
            La primera
            <Strike at={T.virus - 0.15} />
          </span>
        </div>
        <div style={{ position: "absolute", left: 66, top: 150, font: `900 190px/0.9 ${BC}`, color: RED, textTransform: "uppercase", transform: `scale(${1 + 0.04 * (1 - k)})`, transformOrigin: "left top" }}>
          era un virus
        </div>
      </div>
    </AbsoluteFill>
  );
};

const S2: React.FC = () => (
  <>
    <Head at={T.s2} label="TE TOCA" l1="¿La tienes" l2="instalada?" size={170} />
    <Stack>
      <Card at={T.claude0 - 0.1}>
        <Row ic=">_" t1="Claude Code" t2="AGENTE DE PROGRAMACIÓN" />
      </Card>
      <Card at={T.cursor0 - 0.05}>
        <Row ic="▲" t1="Cursor" t2="AGENTE DE PROGRAMACIÓN" />
      </Card>
      <Card at={T.tengas - 0.1}>
        <Row ic="?" red t1="= Puede que sí" t2="SI INSTALAS SKILLS DE INTERNET" />
      </Card>
    </Stack>
  </>
);

const S3: React.FC = () => {
  const { t } = useT();
  const kz = 1 + 0.05 * clamp01((t - T.skillssh) / 3);
  const n = Math.round(10000 * E(clamp01((t - T.diez + 0.1) / 0.7)));
  return (
    <>
      <Head at={T.s3} label="EL PROBLEMA" l1="skills.sh" l2="invadido" size={170} />
      <Card at={T.skillssh - 0.1} style={{ position: "absolute", left: 70, top: 690 }}>
        <div style={{ width: 560, height: 616, border: "3px solid #111", overflow: "hidden", background: "#000" }}>
          <Img src={staticFile("skillssh/skills-sh-portada.png")} style={{ width: 560, height: 616, transform: `scale(${kz})`, transformOrigin: "50% 90%" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 632, font: `600 22px ${PM}`, color: "#666", letterSpacing: 1.5 }}>SKILLS.SH · CAPTURA 24-12</div>
      </Card>
      <Card at={T.vercel - 0.05} style={{ position: "absolute", left: 660, top: 690, width: 350 }}>
        <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "20px 22px", font: `800 46px/1 ${BC}`, color: INK, textTransform: "uppercase" }}>
          Vercel
          <div style={{ font: `500 22px/1.35 ${PM}`, color: "#666", marginTop: 10, textTransform: "none" }}>la tienda de skills para tu agente</div>
        </div>
      </Card>
      {t >= T.diez - 0.15 ? (
        <div style={{ position: "absolute", left: 660, top: 930, width: 360 }}>
          <div style={{ font: `900 150px/0.85 ${BC}`, color: RED }}>{n.toLocaleString("es-ES").replace(",", ".")}</div>
          <div style={{ font: `800 60px/1 ${BC}`, color: INK, textTransform: "uppercase", marginTop: 14, opacity: ramp(t, T.falsas - 0.1, 0.25) }}>skills falsas</div>
        </div>
      ) : null}
    </>
  );
};

const S4: React.FC = () => {
  const { t } = useT();
  const kb = ramp(t, T.inflaban, 0.6);
  return (
    <>
      <Head at={T.s4} label="POR QUÉ PASA" l1="Nombre copiado" l2="ranking trucado" size={142} />
      <Stack gap={20}>
        <Card at={T.nombre - 0.1}>
          <Row ic="✓" t1={<span style={{ font: `600 36px ${PM}`, textTransform: "none" }}>react-best-practices</span>} t2="VERCEL-LABS · LA BUENA" />
        </Card>
        <Card at={T.buenas - 0.1}>
          <Row ic="✕" t1={<span style={{ font: `600 36px ${PM}`, textTransform: "none" }}>react-best-practices</span>} t2="REPO -KIT · LA FALSA" n="MISMO NOMBRE" />
        </Card>
        <Card at={T.inflaban - 0.1}>
          <div style={{ background: "#111", border: "3px solid #111", padding: "28px 30px", display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ font: `500 24px ${PM}`, color: "#999", letterSpacing: 1.5 }}>INSTALACIONES</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 150, font: `600 26px ${PM}`, color: "#ccc" }}>buena</div>
              <div style={{ height: 40, width: 400 * kb, background: "#777" }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 150, font: `600 26px ${PM}`, color: "#ccc" }}>falsa</div>
              <div style={{ height: 40, width: 560 * kb, background: RED }} />
              <div style={{ font: `600 28px ${PM}`, color: "#fff", opacity: kb }}>+216K</div>
            </div>
            <div style={{ font: `500 22px ${PM}`, color: "#888", opacity: kb }}>contador inflado sin iniciar sesión</div>
          </div>
        </Card>
        <Card at={T.arriba - 0.15}>
          <Row ic="#1" red t1="La falsa, arriba" />
        </Card>
      </Stack>
    </>
  );
};

const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const k = t >= T.sello - 0.1 ? sp(T.sello - 0.1, 220, 15) : 0;
  return (
    <>
      <Head at={T.s5} label="EL GIRO" l1="Sello de segura" l2="no valía" size={150} />
      <div style={{ position: "absolute", left: 70, top: 760, transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: "left top", opacity: clamp01(k * 2) }}>
        <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 30, border: "8px solid #1F8A4C", padding: "30px 50px", font: `900 230px/0.9 ${BC}`, color: "#1F8A4C" }}>
          ✓ SAFE
          <Strike at={T.segura - 0.1} w={18} />
        </div>
        <div style={{ font: `500 30px/1.5 ${PM}`, color: "#555", marginTop: 34, opacity: ramp(t, T.segura, 0.3) }}>
          Muchas de las falsas
          <br />
          llevaban esta insignia.
        </div>
      </div>
    </>
  );
};

const S6: React.FC = () => {
  const { t } = useT();
  const lines: [string, number, string?][] = [
    ["$ instalar react-best-practices", T.instalarla - 0.1],
    ["SKILL.md: ejecuta setup.js ya", T.ordena - 0.1],
    ["> node setup.js", T.script - 0.1],
    ["status: ok", T.preguntarte - 0.2, "#7a7a7a"],
  ];
  return (
    <>
      <Head at={T.s6} label="QUÉ HACE" l1="Tu agente" l2="lo ejecuta" size={170} dark />
      <Stack>
        <Card at={T.instalarla - 0.15}>
          <div style={{ background: "#000", border: "3px solid #3a3a3a", padding: "30px 32px", font: `500 34px/1.7 ${PM}`, color: "#e8e8e8", minHeight: 330 }}>
            {lines.map(([s, at, c]) => (t >= at ? <div key={s} style={{ color: c ?? "#e8e8e8" }}>{s}</div> : null))}
          </div>
        </Card>
        <Card at={T.sin - 0.1}>
          <Row ic="!" red t1="Sin preguntarte" />
        </Card>
      </Stack>
    </>
  );
};

const S7: React.FC = () => {
  const items: [string, string, number][] = [
    ["Contraseñas", "LAS GUARDADAS EN CHROME Y FIREFOX", T.contrasenas - 0.1],
    ["Cripto", "EXTENSIONES DE WALLETS", T.cripto - 0.1],
    ["Cookies", "TUS SESIONES ABIERTAS", T.cookies - 0.1],
  ];
  return (
    <>
      <Head at={T.s7} label="LO QUE PIERDES" l1="En Windows" l2="te vacía" size={170} />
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

const S8: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Head at={T.s8} label="OJO" l1="Cambiarla" l2="no basta" size={170} />
      <Stack>
        <Card at={T.contrasena - 0.1}>
          <Row ic="***" t1="Contraseña cambiada" t2="BIEN, PERO…" n={<span style={{ font: `900 52px ${BC}`, color: t > T.basta ? "#bbb" : "#1F8A4C" }}>✓</span>} />
        </Card>
        <Card at={T.sesion - 0.25}>
          <div style={{ background: RED, padding: "40px 34px" }}>
            <div style={{ font: `900 110px/0.9 ${BC}`, color: "#fff", textTransform: "uppercase" }}>Cookie =</div>
            <div style={{ font: `900 110px/0.9 ${BC}`, color: "#fff", textTransform: "uppercase" }}>ya están dentro</div>
          </div>
        </Card>
      </Stack>
    </>
  );
};

const S9: React.FC = () => {
  const { t } = useT();
  const tree: [string, number][] = [
    [".claude/skills/", T.carpeta - 0.05],
    [".cursor/skills/", T.carpeta + 0.15],
    [".agents/skills/", T.skills1 + 0.05],
  ];
  return (
    <>
      <Head at={T.s9} label="LA SOLUCIÓN" l1="Mira tu" l2="carpeta" size={170} />
      <Stack gap={20}>
        <Card at={T.carpeta - 0.1}>
          <div style={{ background: "#111", border: "3px solid #111", padding: "26px 30px", font: `500 36px/1.6 ${PM}`, color: "#eee", minHeight: 200 }}>
            {tree.map(([s, at]) => (t >= at ? <div key={s}>{s}</div> : null))}
          </div>
        </Card>
        <Card at={T.surge - 0.1}>
          <Row ic="✕" t1="De surge.sh" n="BÓRRALA" />
        </Card>
        <Card at={T.repos - 0.1}>
          <Row ic="✕" red t1="Repos acabados en -kit" n="BÓRRALA" />
        </Card>

      </Stack>
    </>
  );
};

const CTA: React.FC = () => {
  const { t } = useT();
  const k1 = ramp(t, T.s10 + 0.05, 0.3);
  const kc = ramp(t, T.amigo - 0.1, 0.3);
  const k0 = ramp(t, T.s10, 0.3);
  const k2 = ramp(t, T.primera1 - 0.1, 0.25);
  const k3 = ramp(t, T.sigueme, 0.35);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Grain dark />
      <Corners dark />
      <div style={{ position: "absolute", left: 70, top: 300, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14, opacity: k0 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        TU AMIGO DE CLAUDE CODE O CURSOR
      </div>
      <div style={{ position: "absolute", left: 66, top: 370, font: `900 190px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase", opacity: clamp01(k1 * 1.6), transform: `translateY(${(1 - k1) * 40}px)` }}>
        Mándaselo
      </div>
      <div style={{ position: "absolute", left: 70, top: 560, background: RED, padding: "8px 26px 14px", font: `900 104px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase", whiteSpace: "nowrap", opacity: k2 > 0 ? 1 : 0, transform: `scale(${0.7 + 0.3 * k2})`, transformOrigin: "left top" }}>
        antes de la primera
      </div>
      <div style={{ position: "absolute", left: 70, top: 780, opacity: kc * 0.9 }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <SkillCard pos="#1" owner="???-kit" installs="216K" badge="malware" dark w={940} />
          <Strike at={T.primera1 + 0.05} w={10} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 1150, font: `800 88px/1 ${BC}`, color: "#F2F0EC", opacity: k3, transform: `translateY(${(1 - k3) * 20}px)` }}>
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
  [T.s5, S5, false, true],
  [T.s6, S6, true, true],
  [T.s7, S7, false, false],
  [T.s8, S8, false, true],
  [T.s9, S9, false, false],
  [T.s10, CTA, true, true],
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

export const SkillsReel: React.FC = () => {
  const { t } = useT();
  const PRE = 0.15; // la hoja nueva entra un poco antes de la palabra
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
      <Audio src={staticFile("mix/skillssh.wav")} />
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const SkillsThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0B0B" }}>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
      <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>LO QUE VES · RANKING</div>
      <div style={{ position: "absolute", left: 70, top: 310 }}>
        <SkillCard pos="#1" owner="trending · hot" installs="216K" badge="safe" w={940} />
      </div>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#111" }}>
      <div style={{ position: "absolute", left: 70, top: 830 }}>
        <SkillCard pos="#1" owner="???-kit · surge.sh" installs="FALSAS" badge="malware" dark w={940} />
      </div>
    </AbsoluteFill>
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 66, top: 1210, font: `900 120px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>
      Tu agente
      <br />
      instaló
    </div>
    <div style={{ position: "absolute", left: 66, top: 1430, font: `900 200px/0.9 ${BC}`, color: RED, textTransform: "uppercase" }}>un virus</div>
  </AbsoluteFill>
);
