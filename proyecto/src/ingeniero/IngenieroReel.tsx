// Reel "6 cosas que debes saber si quieres ser ingeniero de software" (2026-12-18), voz de Adnan.
// Estilo "Explicación 2D" (formatos/explicacion-2d.md): papel claro, etiqueta roja mono, título condensado en 2 líneas
// (negra + roja), tarjetas apiladas con capturas y grabaciones reales de cada web, mascota abajo en el centro.
import React, { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile } from "remotion";
import { Timing, ease, makeA, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../ingeniero.timing.json";
import envJson from "../ingeniero.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1].end;
export const DURATION = LAST + 1.1;

export const T = {
  tu: A("tu", 0),
  crear: A("crear"),
  arreglar: A("arreglar", 0),
  esto: A("esto"),
  guia: A("guía"),
  primero: A("primero"),
  git: A("git", 0),
  rebase: A("rebase"),
  temblara: A("temblará"),
  learn: A("learn"),
  commits: A("commits"),
  romper: A("romper"),
  luego: A("luego"),
  terminal: A("terminal"),
  the: A("the"),
  miedo: A("miedo"),
  practicar: A("practicar"),
  pr: A("pr"),
  volvera: A("volverá"),
  entiende: A("entiende"),
  tarde: A("tarde"),
  technical: A("technical"),
  para: A("para", 1),
  codigo: A("código"),
  quinientos: A("500"),
  programas: A("programas"),
  autores: A("autores"),
  cuando: A("cuando", 1),
  balanceador: A("balanceador"),
  habras: A("habrás"),
  samwho: A("samwho.dev"),
  comentaba: A("comentaba"),
  sadservers: A("sadservers"),
  linux: A("linux"),
  navegador: A("navegador"),
  empieza: A("empieza"),
  comenta: A("comenta"),
  enlace: A("enlace"),
  plan: A("plan"),
};

const RED = "#D42A2F";
const INK = "#141414";
const BC = "BC, 'Barlow Condensed', sans-serif";
const PM = "PM, 'IBM Plex Mono', monospace";

const useFonts = () => {
  const [h] = useState(() => delayRender("fuentes ingeniero"));
  useEffect(() => {
    const f = (fam: string, file: string, weight: string) => new FontFace(fam, `url(${staticFile(`ingeniero/fonts/${file}`)})`, { weight });
    const all = [
      f("BC", "BarlowCondensed-SemiBold.ttf", "600"),
      f("BC", "BarlowCondensed-ExtraBold.ttf", "800"),
      f("BC", "BarlowCondensed-Black.ttf", "900"),
      f("PM", "IBMPlexMono-Regular.ttf", "400"),
      f("PM", "IBMPlexMono-Medium.ttf", "500"),
      f("PM", "IBMPlexMono-SemiBold.ttf", "600"),
    ];
    Promise.all(all.map((x) => x.load())).then((fs) => {
      fs.forEach((x) => document.fonts.add(x));
      continueRender(h);
    });
  }, [h]);
};

// ---------- piezas ----------
const pop = (t: number, at: number, d = 0.28) => ease(t, at, d);
const In: React.FC<{ at: number; y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, y = 40, children, style }) => {
  const { t } = useT();
  const k = pop(t, at);
  if (t < at) return null;
  return <div style={{ opacity: k, transform: `translateY(${(1 - k) * y}px)`, ...style }}>{children}</div>;
};

const Label: React.FC<{ text: string; at: number; color?: string }> = ({ text, at, color = RED }) => {
  const { t } = useT();
  const k = pop(t, at, 0.25);
  return (
    <div style={{ position: "absolute", left: 90, top: 290, display: "flex", alignItems: "center", gap: 12, font: `600 25px ${PM}`, letterSpacing: 2, color, opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>
      <div style={{ width: 16, height: 16, background: color }} />
      {text}
    </div>
  );
};

const Title: React.FC<{ l1: string; l2: string; at: number; at2?: number; size?: number }> = ({ l1, l2, at, at2, size = 98 }) => {
  const { t } = useT();
  const k1 = pop(t, at, 0.3);
  const k2 = pop(t, at2 ?? at + 0.12, 0.3);
  return (
    <div style={{ position: "absolute", left: 88, top: 335, font: `800 ${size}px/0.93 ${BC}`, textTransform: "uppercase", letterSpacing: 0.5, color: INK }}>
      <div style={{ opacity: k1, transform: `translateY(${(1 - k1) * 30}px)` }}>{l1}</div>
      <div style={{ color: RED, opacity: k2, transform: `translateY(${(1 - k2) * 30}px)` }}>{l2}</div>
    </div>
  );
};

const Tag: React.FC<{ children: React.ReactNode; white?: boolean; style?: React.CSSProperties; at: number }> = ({ children, white, style, at }) => {
  const { t } = useT();
  if (t < at) return null;
  const k = ease(t, at, 0.22);
  return (
    <div
      style={{
        position: "absolute",
        font: `600 24px ${PM}`,
        letterSpacing: 1.5,
        textTransform: "uppercase",
        padding: "8px 14px",
        background: white ? "#FAF9F7" : RED,
        color: white ? INK : "#fff",
        border: white ? `2px solid ${INK}` : "none",
        transform: `scale(${0.85 + 0.15 * k})`,
        opacity: k,
        transformOrigin: "left center",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Captura entera (nunca recortada) dentro de una tarjeta con borde
const Shot: React.FC<{ src: string; at: number; w?: number; top?: number; ratio?: number; video?: boolean; children?: React.ReactNode; push?: number }> = ({
  src,
  at,
  w = 900,
  top = 575,
  ratio = 0.75,
  video,
  children,
  push = 0.035,
}) => {
  const { t, fps } = useT();
  if (t < at - 0.01) return null;
  const k = pop(t, at, 0.32);
  const z = 1 + push * Math.min(1, (t - at) / 5);
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - w / 2,
        top,
        width: w,
        height: w * ratio + 5,
        border: `2.5px solid ${INK}`,
        background: "#fff",
        opacity: k,
        transform: `translateY(${(1 - k) * 50}px) scale(${(0.96 + 0.04 * k) * z})`,
        boxShadow: "10px 10px 0 rgba(20,20,20,0.12)",
      }}
    >
      {video ? (
        <Sequence from={Math.round(at * fps)} layout="none">
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: w * ratio, display: "block" }} />
        </Sequence>
      ) : (
        <Img src={staticFile(src)} style={{ width: "100%", height: w * ratio, display: "block" }} />
      )}
      {children}
    </div>
  );
};

const Row: React.FC<{ n: string; t1: string; t2?: string; at: number; red?: boolean; right?: string; dim?: number }> = ({ n, t1, t2, at, red, right, dim = 1 }) => (
  <In at={at} y={30}>
    <div style={{ border: `2.5px solid ${red ? RED : "#222"}`, background: "#FAF9F7", padding: "16px 24px", display: "flex", alignItems: "center", gap: 22, opacity: dim }}>
      <div style={{ width: 54, height: 54, borderRadius: 27, background: red ? RED : "#111", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `600 22px ${PM}`, flexShrink: 0 }}>{n}</div>
      <div>
        <div style={{ font: `600 36px ${PM}`, letterSpacing: -0.5, color: INK }}>{t1}</div>
        {t2 ? <div style={{ font: `500 20px ${PM}`, letterSpacing: 2, color: "#666", marginTop: 4, textTransform: "uppercase" }}>{t2}</div> : null}
      </div>
      {right ? <div style={{ marginLeft: "auto", font: `600 22px ${PM}`, color: RED, textTransform: "uppercase" }}>{right}</div> : null}
    </div>
  </In>
);

const Dark: React.FC<{ at: number; lines: { s: string; c?: string; at: number }[]; title?: string; h?: number; shake?: number }> = ({ at, lines, title, h, shake = 0 }) => {
  const { t } = useT();
  if (t < at) return null;
  const k = pop(t, at, 0.3);
  const sx = shake ? Math.sin(t * 70) * 5 * shake : 0;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 575, background: INK, border: `2.5px solid #111`, padding: "24px 30px", minHeight: h, opacity: k, transform: `translate(${sx}px, ${(1 - k) * 40}px)` }}>
      {title ? <div style={{ font: `400 22px ${PM}`, color: "#777", marginBottom: 14 }}>●●● {title}</div> : null}
      {lines.map((l, i) => {
        if (t < l.at) return null;
        const n = Math.max(0, Math.floor((t - l.at) * 30));
        return (
          <div key={i} style={{ font: `500 34px/1.5 ${PM}`, color: l.c ?? "#EDEDED", whiteSpace: "pre" }}>
            {l.s.slice(0, n)}
            {n < l.s.length || i === lines.length - 1 ? <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }}>▍</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- escenas ----------
const Hook: React.FC = () => {
  const { t } = useT();
  const strike = ease(t, T.crear + 0.25, 0.25);
  const k2 = pop(t, T.arreglar, 0.3);
  const alert = Math.floor(t * 2.5) % 2 === 0;
  const second = t >= T.tu - 0.05;
  return (
    <AbsoluteFill style={{ background: "#0E0E0E" }}>
      {/* captura real arriba, entera */}
      <div style={{ position: "absolute", left: 0, top: 250, width: 1080, height: 810, transform: `scale(${1 + 0.04 * Math.min(1, t / 5)})`, transformOrigin: "50% 20%" }}>
        <Img src={staticFile("ingeniero/saintjohn.png")} style={{ width: 1080, height: 810, display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(14,14,14,0) 70%, rgba(14,14,14,0.85) 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 275, font: `600 22px ${PM}`, letterSpacing: 1.5, padding: "8px 12px", background: alert ? RED : "#7A1518", color: "#fff" }}>
        ● SERVIDOR CAÍDO
      </div>
      <div style={{ position: "absolute", right: 40, top: 275, font: `600 22px ${PM}`, letterSpacing: 1.5, padding: "8px 12px", background: "#FAF9F7", color: INK, border: `2px solid ${INK}` }}>
        CAPTURA REAL
      </div>
      {/* bloque negro con el gancho */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1110 }}>
        {!second ? (
          <div style={{ font: `800 104px/0.92 ${BC}`, color: "#fff", textTransform: "uppercase" }}>
            Si quieres ser
            <br />
            <span style={{ color: RED }}>ingeniero de software…</span>
          </div>
        ) : (
          <>
            <div style={{ font: `600 24px ${PM}`, letterSpacing: 2, color: RED, marginBottom: 14 }}>■ TU PRIMER ENCARGO</div>
            <div style={{ font: `800 78px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase", opacity: pop(t, T.tu, 0.25) }}>
              No será{" "}
              <span style={{ position: "relative", display: "inline-block" }}>
                crear nada
                <span style={{ position: "absolute", left: -6, top: "48%", height: 9, width: `${strike * 104}%`, background: RED }} />
              </span>
            </div>
            <div style={{ font: `900 112px/0.92 ${BC}`, color: RED, textTransform: "uppercase", marginTop: 8, opacity: k2, transform: `translateY(${(1 - k2) * 30}px)` }}>
              Será arreglar
              <br />
              algo roto.
            </div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Paper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%,#F4F2EF 0%,#ECEAE6 60%,#DEDBD6 100%)" }}>
    {[
      { left: 60, top: 220, bl: 1, bt: 1 },
      { right: 60, top: 220, br: 1, bt: 1 },
    ].map((c, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          width: 44,
          height: 44,
          left: c.left,
          right: c.right,
          top: c.top,
          borderColor: "#2a2a2a",
          borderStyle: "solid",
          borderWidth: `${c.bt ? 3 : 0}px ${c.br ? 3 : 0}px 0 ${c.bl ? 3 : 0}px`,
        }}
      />
    ))}
    {children}
  </AbsoluteFill>
);

const Seis: React.FC = () => {
  const t0 = T.esto;
  const items = [
    ["01", "Git sin miedo"],
    ["02", "La terminal"],
    ["03", "Escribir claro"],
    ["04", "Leer código ajeno"],
    ["05", "Sistemas grandes"],
    ["06", "Arreglar lo roto"],
  ];
  return (
    <Paper>
      <Label text="ANTES DE TU PRIMER DÍA" at={t0} />
      <Title l1="6 cosas que" l2="debes saber." at={t0} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 575, display: "flex", flexDirection: "column", gap: 14 }}>
        {items.map(([n, s], i) => (
          <Row key={n} n={n} t1={s} at={t0 + 0.2 + i * 0.22} red={i === 5} />
        ))}
      </div>
      <Tag at={T.guia} style={{ left: 640, top: 500, transform: "rotate(-4deg)" }}>
        Guía al final
      </Tag>
    </Paper>
  );
};

const Git: React.FC = () => {
  const { t } = useT();
  return (
    <Paper>
      <Label text="01 · GIT" at={T.primero} />
      <Title l1="Te piden un rebase" l2="y te tiembla el pulso." at={T.git} at2={T.temblara} size={92} />
      {t < T.learn ? (
        <Dark
          at={T.git}
          title="tu-primer-día.sh"
          h={420}
          shake={t > T.temblara && t < T.learn ? 1 : 0}
          lines={[
            { s: "$ git status", at: T.git + 0.1, c: "#9AA0A6" },
            { s: "$ git rebase main", at: T.rebase },
            { s: "CONFLICT (content): ...", at: T.rebase + 0.5, c: "#FF6B6B" },
            { s: "error: could not apply 3f2a1c", at: T.temblara, c: "#FF6B6B" },
          ]}
        />
      ) : null}
      <Shot src="ingeniero/git.mp4" video at={T.learn} ratio={0.76}>
        <Tag white at={T.learn + 0.3} style={{ left: 20, top: -22 }}>
          learngitbranching.js.org
        </Tag>
        <Tag at={T.romper - 0.1} style={{ right: 20, bottom: 20 }}>
          Simulación · no rompes nada
        </Tag>
      </Shot>
    </Paper>
  );
};

const Terminal: React.FC = () => {
  const { t } = useT();
  return (
    <Paper>
      <Label text="02 · LA TERMINAL" at={T.luego} />
      <Title l1="La terminal," l2="sin miedo." at={T.terminal} at2={T.miedo} />
      {t < T.the ? (
        <Dark
          at={T.luego + 0.05}
          title="bash"
          lines={[
            { s: "$ ls", at: T.luego + 0.1 },
            { s: "$ cd proyecto", at: T.luego + 0.35 },
            { s: "$ grep -r error .", at: T.luego + 0.65 },
          ]}
        />
      ) : null}
      <Shot src="ingeniero/missing.png" at={T.the}>
        <Tag white at={T.the + 0.25} style={{ left: 20, top: -22 }}>
          missing.csail.mit.edu
        </Tag>
        <Tag at={T.practicar} style={{ right: 20, bottom: 20 }}>
          Ejercicios en cada clase
        </Tag>
      </Shot>
    </Paper>
  );
};

const PR: React.FC = () => {
  const { t } = useT();
  const fade = t >= T.technical - 0.05;
  return (
    <Paper>
      <Label text="03 · ESCRIBIR CLARO" at={T.pr - 0.4} />
      <Title l1="Tu primer PR" l2="vuelve lleno de…" at={T.pr - 0.4} at2={T.volvera} />
      {!fade ? (
        <div style={{ position: "absolute", left: 90, right: 90, top: 575, display: "flex", flexDirection: "column", gap: 16 }}>
          <Row n="PR" t1="#1 · mi-primer-cambio" at={T.pr} right="Cambios pedidos" />
          <Row n="R1" t1="«No se entiende»" t2="comentario en README.md" at={T.entiende - 0.1} red />
          <Row n="R2" t1="«¿Qué hace esto?»" t2="comentario en api.ts" at={T.entiende + 0.25} red />
          <Row n="R3" t1="«Explícalo mejor»" t2="comentario en la descripción" at={T.entiende + 0.6} red />
          <In at={T.tarde - 0.1}>
            <div style={{ font: `900 130px/0.9 ${BC}`, color: RED, marginTop: 20 }}>1 TARDE</div>
            <div style={{ font: `600 24px ${PM}`, letterSpacing: 2, color: INK }}>PARA ARREGLARLO</div>
          </In>
        </div>
      ) : null}
      <Shot src="ingeniero/writing.png" at={T.technical}>
        <Tag white at={T.technical + 0.25} style={{ left: 20, top: -22 }}>
          Technical Writing One · Google
        </Tag>
      </Shot>
    </Paper>
  );
};

const Codigo: React.FC = () => {
  const { t } = useT();
  const chips = ["Servidor web", "Plantillas", "Crawler", "Base de datos"];
  return (
    <Paper>
      <Label text="04 · LEER CÓDIGO AJENO" at={T.para} />
      <Title l1="500 Lines" l2="or Less." at={T.quinientos} />
      {t < T.quinientos + 0.2 ? (
        <Dark
          at={T.para + 0.05}
          title="código_de_otro.py"
          lines={[
            { s: "def handle(self):", at: T.para + 0.1, c: "#E8B44A" },
            { s: "    # ¿y esto qué hace?", at: T.para + 0.5, c: "#8A8F96" },
            { s: "    return self._x(q)", at: T.codigo + 0.3 },
          ]}
        />
      ) : null}
      <Shot src="ingeniero/lines.png" at={T.quinientos + 0.2} w={780}>
        <Tag white at={T.quinientos + 0.45} style={{ left: 20, top: -22 }}>
          aosabook.org
        </Tag>
      </Shot>
      <div style={{ position: "absolute", left: 90, right: 90, top: 575 + 780 * 0.75 + 30, display: "flex", gap: 12 }}>
        {chips.map((c, i) => (
          <In key={c} at={T.programas + 0.15 + i * 0.25} y={20} style={{ flex: 1 }}>
            <div style={{ border: `2.5px solid ${INK}`, background: "#FAF9F7", font: `600 21px ${PM}`, textTransform: "uppercase", textAlign: "center", padding: "12px 4px", color: INK }}>{c}</div>
          </In>
        ))}
      </div>
    </Paper>
  );
};

// diagrama 2D propio: peticiones → balanceador → 3 servidores
const LB: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  if (t < at) return null;
  const k = pop(t, at, 0.3);
  const servers = [210, 450, 690];
  const dots = Array.from({ length: 12 }, (_, i) => i);
  const SY = 520;
  return (
    <div style={{ position: "absolute", left: 90, top: 575, width: 900, height: 640, border: `2.5px solid ${INK}`, background: "#FAF9F7", opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
      <svg width={900} height={640}>
        {servers.map((x) => (
          <line key={x} x1={450} y1={300} x2={x} y2={SY - 50} stroke="#999" strokeWidth={3} strokeDasharray="8 8" />
        ))}
        <line x1={450} y1={60} x2={450} y2={240} stroke="#999" strokeWidth={3} strokeDasharray="8 8" />
        {dots.map((i) => {
          const p = (t - at) * 0.9 - i * 0.28;
          if (p < 0) return null;
          const ph = p % 1.4;
          const sx = servers[i % 3];
          let x = 450;
          let y = 40;
          if (ph < 0.6) y = 40 + (ph / 0.6) * 230;
          else if (ph < 1.2) {
            const q = (ph - 0.6) / 0.6;
            x = 450 + (sx - 450) * q;
            y = 300 + (SY - 50 - 300) * q;
          } else return null;
          return <circle key={i} cx={x} cy={y} r={14} fill={["#E8A317", "#C0569A", "#3FA7D6"][i % 3]} />;
        })}
        <rect x={360} y={240} width={180} height={90} fill={INK} />
        <text x={450} y={295} textAnchor="middle" fill="#fff" style={{ font: `600 22px ${PM}` }}>
          BALANCEADOR
        </text>
        {servers.map((x, i) => (
          <g key={x}>
            <rect x={x - 80} y={SY - 50} width={160} height={100} fill="#D9D6D0" stroke={INK} strokeWidth={2.5} />
            <text x={x} y={SY + 8} textAnchor="middle" fill={INK} style={{ font: `600 22px ${PM}` }}>
              SERVIDOR {i + 1}
            </text>
          </g>
        ))}
        <text x={470} y={52} fill="#666" style={{ font: `500 20px ${PM}` }}>
          PETICIONES
        </text>
      </svg>
    </div>
  );
};

const Balanceador: React.FC = () => {
  const { t } = useT();
  return (
    <Paper>
      <Label text="05 · SISTEMAS GRANDES" at={T.cuando} />
      <Title l1="«Balanceador" l2="de carga»." at={T.balanceador} />
      {t < T.samwho ? <LB at={T.cuando + 0.15} /> : null}
      <Shot src="ingeniero/samwho.mp4" video at={T.samwho} ratio={1}>
        <Tag white at={T.samwho + 0.25} style={{ left: 20, top: -22 }}>
          samwho.dev · animación real
        </Tag>
      </Shot>
    </Paper>
  );
};

const Sad: React.FC = () => {
  const { t } = useT();
  const sj = t >= T.empieza - 0.05;
  const kb = ease(t, T.empieza + 0.3, 0.3);
  return (
    <Paper>
      <Label text="06 · ARREGLAR LO ROTO" at={T.comentaba - 0.3} />
      <Title l1="¿Y lo de arreglar" l2="algo roto?" at={T.comentaba - 0.3} at2={A("roto", 1)} />
      {t < T.sadservers ? (
        <Dark
          at={T.comentaba - 0.2}
          title="servidor-produccion"
          lines={[
            { s: "$ systemctl status app", at: T.comentaba },
            { s: "● app.service: failed", at: T.comentaba + 0.6, c: "#FF6B6B" },
            { s: "disk 100% full", at: A("roto", 1), c: "#FF6B6B" },
          ]}
        />
      ) : null}
      {!sj ? (
        <Shot src="ingeniero/sad.png" at={T.sadservers}>
          <Tag white at={T.sadservers + 0.25} style={{ left: 20, top: -22 }}>
            sadservers.com
          </Tag>
          <Tag at={T.linux} style={{ right: 20, bottom: 70 }}>
            Linux roto a propósito
          </Tag>
          <Tag at={T.navegador} style={{ right: 20, bottom: 20 }}>
            Desde el navegador
          </Tag>
        </Shot>
      ) : (
        <Shot src="ingeniero/saintjohn.png" at={T.empieza}>
          <div
            style={{
              position: "absolute",
              left: "25%",
              top: "10.2%",
              width: "51.5%",
              height: "6.6%",
              border: `4px solid ${RED}`,
              background: "rgba(212,42,47,0.08)",
              opacity: kb,
              transform: `scale(${1.1 - 0.1 * kb})`,
            }}
          />
          <Tag at={T.empieza + 0.4} style={{ right: 20, bottom: 20 }}>
            Empieza aquí · 10 min
          </Tag>
        </Shot>
      )}
    </Paper>
  );
};

const CTA: React.FC = () => {
  const { t } = useT();
  const k = pop(t, T.comenta, 0.25);
  const k2 = pop(t, A("ingeniero", 1), 0.25);
  return (
    <AbsoluteFill style={{ background: "#0E0E0E" }}>
      <div style={{ position: "absolute", left: 90, top: 330 }}>
        <div style={{ font: `900 150px/0.9 ${BC}`, color: "#fff", opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>COMENTA</div>
        <div style={{ display: "inline-block", marginTop: 14, background: RED, padding: "6px 22px 0", font: `900 150px/0.95 ${BC}`, color: "#fff", opacity: k2, transform: `scale(${0.9 + 0.1 * k2})`, transformOrigin: "left center" }}>
          INGENIERO
        </div>
        <In at={T.enlace - 0.1}>
          <div style={{ font: `500 26px ${PM}`, letterSpacing: 2, color: "#aaa", marginTop: 50 }}>Y TE PASO</div>
          <div style={{ font: `600 36px/1.6 ${PM}`, color: "#fff", marginTop: 8 }}>● los 6 enlaces</div>
        </In>
        <In at={T.plan - 0.1}>
          <div style={{ font: `600 36px/1.6 ${PM}`, color: "#fff" }}>● un plan de una semana</div>
          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            {["L", "M", "X", "J", "V", "S"].map((d, i) => (
              <In key={d} at={T.plan + 0.1 + i * 0.1} y={16}>
                <div style={{ width: 92, height: 92, border: "2.5px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", font: `800 48px ${BC}`, color: i === 5 ? RED : "#fff" }}>{d}</div>
              </In>
            ))}
          </div>
        </In>
      </div>
    </AbsoluteFill>
  );
};

// ---------- mascota ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.arreglar, g: "shrug" },
  { at: T.esto, g: "point" },
  { at: T.git, g: "explain" },
  { at: T.temblara, g: "shrug" },
  { at: T.learn, g: "point" },
  { at: T.terminal, g: "explain" },
  { at: T.the, g: "point" },
  { at: T.entiende, g: "shrug" },
  { at: T.technical, g: "point" },
  { at: T.para, g: "explain" },
  { at: T.balanceador, g: "shrug" },
  { at: T.samwho, g: "point" },
  { at: T.comentaba, g: "explain" },
  { at: T.empieza, g: "point" },
  { at: T.comenta, g: "cheer" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = React.useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.5;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [T.esto, T.learn, T.the, T.technical, T.quinientos, T.samwho, T.empieza, T.comenta];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 30 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  });
  const base = 2010 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

const SCENES: { at: number; C: React.FC }[] = [
  { at: 0, C: Hook },
  { at: T.esto - 0.05, C: Seis },
  { at: T.primero - 0.05, C: Git },
  { at: T.luego - 0.05, C: Terminal },
  { at: T.pr - 0.45, C: PR },
  { at: T.para - 0.05, C: Codigo },
  { at: T.cuando - 0.1, C: Balanceador },
  { at: T.comentaba - 0.35, C: Sad },
  { at: T.comenta - 0.05, C: CTA },
];

export const IngenieroReel: React.FC<{ mix?: boolean }> = ({ mix = true }) => {
  useFonts();
  const { t } = useT();
  const i = SCENES.reduce((acc, s, k) => (t >= s.at ? k : acc), 0);
  const C = SCENES[i].C;
  const fadeOut = ease(t, DURATION - 0.45, 0.45);
  return (
    <AbsoluteFill style={{ background: "#0E0E0E" }}>
      <C />
      <Presenter />
      {fadeOut > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fadeOut})` }} /> : null}
      {mix ? <Audio src={staticFile("mix/ingeniero.wav")} /> : <Audio src={staticFile("voice/ingeniero.wav")} />}
    </AbsoluteFill>
  );
};

export const SCENE_TIMES = SCENES.map((s) => s.at);
