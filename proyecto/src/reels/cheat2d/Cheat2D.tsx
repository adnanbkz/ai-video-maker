// Reel "De hacer trampas a ser hacker" (Cheat Engine), versión Explicación 2D (2026-12-27).
// Misma voz (Emilio) y mismo guion que el Trial del 28-11, sin la muletilla "y aquí viene lo bestia"; solo cambia la animación.
// Estilo: estilos/explicacion-2d/direccion.md. Piezas tomadas de src/reels/servidor2d. Todo se ancla a timing.json.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import TIMING from "./timing.json";

type Word = { w: string; start: number; end: number };
const words = (TIMING as { words: Word[] }).words;
export const END = words[words.length - 1].end + 1.1;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");
// inicio de la n-ésima vez (desde 1) que se dice la palabra
const A = (q: string, n = 1): number => {
  const hits = words.filter((w) => norm(w.w) === norm(q));
  if (!hits[n - 1]) throw new Error(`palabra no encontrada: ${q} #${n}`);
  return hits[n - 1].start;
};

const RED = "#D42A2F";
const INK = "#141414";
const PAPER = "#EEECE8";
const BC = "'Barlow Condensed'";
const PM = "'IBM Plex Mono'";
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = Easing.out(Easing.cubic);
const ramp = (t: number, t0: number, d: number) => ease(clamp((t - t0) / d));
const useT = () => useCurrentFrame() / useVideoConfig().fps;

const useFonts = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all([`800 40px ${BC}`, `900 40px ${BC}`, `500 40px ${PM}`, `600 40px ${PM}`].map((f) => document.fonts.load(f, "AÁ¿0"))).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
};

// tamaño con el que una línea llena el ancho de la página
const fit = (s: string, max = 190, weight = 800, width = 936) => {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = `${weight} 100px ${BC}`;
  return Math.min(max, Math.floor((width / ctx.measureText(s.toUpperCase()).width) * 100));
};

// ---------- piezas ----------
const Paper: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const seed = Math.floor(useCurrentFrame() / 3) % 7;
  const c = dark ? "#555" : "#2a2a2a";
  const corner = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 44, height: 44, border: `0 solid ${c}`, ...s }} />;
  return (
    <AbsoluteFill
      style={{
        background: dark
          ? "radial-gradient(ellipse at 50% 40%, #1A1A1A 0%, #111 60%, #070707 100%)"
          : "radial-gradient(ellipse at 50% 40%, #F4F2EF 0%, #ECEAE6 60%, #DEDBD6 100%)",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2' seed='${seed}'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='${dark ? 0.06 : 0.045}'/%3E%3C/svg%3E")`,
        }}
      />
      {corner({ left: 50, top: 200, borderLeftWidth: 3, borderTopWidth: 3 })}
      {corner({ right: 50, top: 200, borderRightWidth: 3, borderTopWidth: 3 })}
      {corner({ left: 50, top: 1620, borderLeftWidth: 3, borderBottomWidth: 3 })}
      {corner({ right: 50, top: 1620, borderRightWidth: 3, borderBottomWidth: 3 })}
    </AbsoluteFill>
  );
};

// etiqueta + titular en dos líneas que suben desde una máscara; la roja entra en `at2`
const Head: React.FC<{ at: number; at2?: number; label: string; l1: string; l2: string; dark?: boolean }> = ({ at, at2, label, l1, l2, dark }) => {
  const t = useT();
  const line = (s: string, t0: number, color: string) => (
    <div style={{ overflow: "hidden", height: 230, marginTop: -28, marginBottom: -30, paddingBottom: 30, boxSizing: "border-box", display: "flex", alignItems: "flex-end" }}>
      <div style={{ font: `800 ${fit(s)}px/0.94 ${BC}`, color, textTransform: "uppercase", whiteSpace: "nowrap", transform: `translateY(${(1 - ramp(t, t0, 0.25)) * 125}%)` }}>{s}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 262, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        {label}
      </div>
      <div style={{ position: "absolute", left: 66, top: 336 }}>
        {line(l1, at, dark ? "#F2F0EC" : INK)}
        {line(l2, at2 ?? at + 0.12, RED)}
      </div>
    </>
  );
};

const Card: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const t = useT();
  const k = ramp(t, at, 0.3);
  return <div style={{ opacity: clamp(k * 1.8), transform: `translateY(${(1 - k) * 40}px)`, ...style }}>{children}</div>;
};

const Stack: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 70, width: 940, top: 705, display: "flex", flexDirection: "column", gap: 22 }}>{children}</div>
);

const Row: React.FC<{ ic: string; t1: string; t2?: string; red?: boolean; dark?: boolean; strikeAt?: number }> = ({ ic, t1, t2, red, dark, strikeAt }) => (
  <div style={{ border: `3px solid ${red ? RED : dark ? "#444" : "#222"}`, background: red ? RED : dark ? "#1C1C1C" : "#FAF9F7", padding: "30px 30px", display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ width: 92, height: 92, background: red ? "#fff" : INK, color: red ? RED : "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `600 ${ic.length > 3 ? 30 : 38}px ${PM}`, flexShrink: 0 }}>{ic}</div>
    <div>
      <div style={{ position: "relative", display: "inline-block", font: `800 76px/1 ${BC}`, textTransform: "uppercase", whiteSpace: "nowrap", color: red ? "#fff" : dark ? "#eee" : INK }}>
        {t1}
        {strikeAt !== undefined ? <Strike at={strikeAt} color={red ? INK : RED} /> : null}
      </div>
      {t2 ? <div style={{ font: `500 28px ${PM}`, color: red ? "#FFE3E3" : dark ? "#aaa" : "#666", marginTop: 8 }}>{t2}</div> : null}
    </div>
  </div>
);

const Strike: React.FC<{ at: number; color?: string; w?: number }> = ({ at, color = RED, w = 10 }) => {
  const k = ramp(useT(), at, 0.2);
  return <div style={{ position: "absolute", left: -10, top: "50%", height: w, width: `calc(${k * 100}% + ${k * 20}px)`, background: color, transform: "rotate(-2deg)", transformOrigin: "left center" }} />;
};

// terminal recreada: cada línea aparece entera en su momento
type Line = [text: React.ReactNode, at: number, color?: string];
const Term: React.FC<{ lines: Line[]; size?: number; note?: string }> = ({ lines, size = 34, note = "EJEMPLO" }) => {
  const t = useT();
  return (
    <div style={{ background: "#0E0E0E", border: "3px solid #0E0E0E", color: "#eee" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 30px", borderBottom: "2px solid #333", font: `500 24px ${PM}`, letterSpacing: 2, color: "#999" }}>
        <span>TERMINAL</span>
        <span>{note}</span>
      </div>
      <div style={{ padding: "24px 30px 28px", font: `500 ${size}px/1.6 ${PM}`, whiteSpace: "pre" }}>
        {lines.map(([s, at, c], i) => (
          <div key={i} style={{ color: c ?? "#eee", clipPath: `inset(0 ${(1 - ramp(t, at, 0.15)) * 100}% 0 0)` }}>{s}</div>
        ))}
      </div>
    </div>
  );
};
const OUT = "#a8a8a8";
const Hot: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ background: RED, color: "#fff", padding: "2px 8px", margin: "0 -8px" }}>{children}</span>;

const Two: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>{children}</div>;
const Box: React.FC<{ top: string; big: string; sub: string; kind?: "ink" | "red"; raw?: boolean }> = ({ top, big, sub, kind, raw }) => (
  <div style={{ border: `3px solid ${kind === "red" ? RED : "#222"}`, background: kind === "red" ? RED : kind === "ink" ? INK : "#FAF9F7", color: kind ? "#fff" : INK, padding: "28px 30px" }}>
    <div style={{ font: `600 26px ${PM}`, letterSpacing: 2, opacity: 0.75 }}>{top}</div>
    <div style={{ font: `800 ${raw ? 74 : 92}px/1.1 ${BC}`, textTransform: raw ? "none" : "uppercase", whiteSpace: "nowrap", margin: "8px 0" }}>{big}</div>
    <div style={{ font: `500 26px/1.35 ${PM}`, opacity: 0.85 }}>{sub}</div>
  </div>
);
const Verdict: React.FC<{ children: string }> = ({ children }) => (
  <div style={{ background: RED, padding: "26px 32px 34px", font: `900 ${fit(children, 180, 900, 872)}px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase", whiteSpace: "nowrap" }}>{children}</div>
);

const Pic: React.FC<{ src: string; ar: string; tag?: string }> = ({ src, ar, tag }) => (
  <div style={{ border: "3px solid #222", background: "#fff", position: "relative" }}>
    <Img src={staticFile(`cheat2d/${src}`)} style={{ display: "block", width: "100%", aspectRatio: ar }} />
    {tag ? <div style={{ background: INK, color: "#fff", padding: "14px 24px", font: `600 28px ${PM}` }}>{tag}</div> : null}
  </div>
);

// barra de vida de un juego inventado
const Life: React.FC<{ n: number; max?: boolean; dark?: boolean }> = ({ n, max, dark }) => (
  <div style={{ background: INK, border: `3px solid ${dark ? "#444" : INK}`, padding: "26px 32px 32px", color: "#fff" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
      <div style={{ font: `600 44px ${PM}`, letterSpacing: 4 }}>VIDA</div>
      <div style={{ font: `900 150px/0.8 ${BC}`, color: max ? RED : "#fff" }}>{n}</div>
    </div>
    <div style={{ height: 48, background: "#333", marginTop: 28 }}>
      <div style={{ height: "100%", width: `${Math.min(100, n)}%`, background: RED }} />
    </div>
  </div>
);

// ---------- escenas ----------
const HookArt: React.FC<{ push?: number; n?: number }> = ({ push = 1, n = 999 }) => (
  <>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 25%" }}>
        <div style={{ position: "absolute", left: 70, top: 226, font: `600 30px ${PM}`, letterSpacing: 3, color: "#555" }}>TÚ, CON 12 AÑOS</div>
        <div style={{ position: "absolute", left: 70, top: 282, width: 760 }}>
          <Life n={n} max={n > 100} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#1B1B1B" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 75%" }}>
        <Img src={staticFile("cheat2d/celogo.png")} style={{ position: "absolute", left: 610, top: 700, height: 420, width: 400, objectFit: "contain" }} />
        <div style={{ position: "absolute", left: 70, top: 868, font: `800 130px/0.95 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>
          Cheat
          <br />
          Engine
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0B0B" }} />
  </>
);

const Hook: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <HookArt push={1 + t * 0.012} n={Math.round(100 + 899 * ramp(t, A("juegos") - 0.4, 0.7))} />
      <div style={{ position: "absolute", left: 70, top: 1212, font: `800 110px/1 ${BC}`, color: "#cfcfcf", textTransform: "uppercase" }}>
        <span style={{ position: "relative", display: "inline-block" }}>
          Tramposo
          <Strike at={A("estabas")} w={14} />
        </span>
      </div>
      <div style={{ position: "absolute", left: 66, top: 1340, font: `900 ${fit("futuro hacker", 220, 900)}px/0.95 ${BC}`, color: RED, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${1 + 0.05 * Math.sin(Math.PI * clamp((t - A("hackear")) / 0.3))})`, transformOrigin: "left center" }}>futuro hacker</div>
    </AbsoluteFill>
  );
};

const Abrias: React.FC = () => (
  <>
    <Head at={A("abrias")} at2={A("buscabas") - 0.05} label="PASO 1" l1="Abrías esto y" l2="buscabas tu vida" />
    <Stack>
      <Card at={A("cheat") - 0.1}>
        <Pic src="ce_scan.png" ar="636/366" tag="Cheat Engine 6.6, su tutorial" />
      </Card>
      <Card at={A("cien") - 0.1}>
        <Row ic="100" red t1="Tu vida = 100" t2="un número guardado en la memoria" />
      </Card>
    </Stack>
  </>
);

const ADDR = ["0121A7F0", "0121B4F0", "01224E88", "01226750", "0124ADF0", "0129CE54", "0129DA60"];
const Buscas: React.FC = () => {
  const t = useT();
  const hit = t >= A("ochenta") - 0.05;
  const k = ramp(t, A("quedaba"), 0.45);
  const n = Math.round(14382 * (1 - k) + k);
  return (
    <>
      <Head at={A("te")} at2={A("buscabas", 2)} label="PASO 2" l1="Te pegaban:" l2="buscas el 85" />
      <Stack>
        <Card at={A("pegaban")}>
          <div style={{ background: "#0E0E0E", color: "#eee" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 30px", borderBottom: "2px solid #333", font: `500 24px ${PM}`, letterSpacing: 2, color: "#999" }}>
              <span>DIRECCIÓN</span>
              <span>EJEMPLO</span>
              <span>VALOR</span>
            </div>
            <div style={{ padding: "14px 0" }}>
              {ADDR.map((a, i) => {
                const me = i === 4;
                return (
                  <div key={a} style={{ display: "flex", justifyContent: "space-between", padding: "10px 30px", font: `600 38px ${PM}`, background: me && hit ? RED : "transparent", color: me && hit ? "#fff" : "#a8a8a8", opacity: me ? 1 : 1 - 0.85 * clamp((t - A("quedaba") - i * 0.05) / 0.2) }}>
                    <span>{a}</span>
                    <span>{me && hit ? 85 : 100}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
        <Card at={A("miles") - 0.15}>
          <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "20px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ font: `600 32px/1.3 ${PM}`, color: "#444" }}>
              Resultados
              <br />
              que quedan
            </div>
            <div style={{ font: `900 170px/0.95 ${BC}`, color: n === 1 ? RED : INK }}>{n.toLocaleString("es-ES")}</div>
          </div>
        </Card>
      </Stack>
    </>
  );
};

const Cambias: React.FC = () => {
  const t = useT();
  const n = Math.round(85 + 914 * ramp(t, A("novecientos"), 0.8));
  return (
    <>
      <Head at={A("lo")} at2={A("novecientos") - 0.1} label="PASO 3" l1="Lo cambias" l2="por 999" />
      <Stack>
        <Card at={A("cambiabas") + 0.1}>
          <Life n={n} max={n > 100} />
        </Card>
        <Card at={A("noventa")}>
          <Row ic="999" t1="Te pegan y da igual" t2="el juego se cree tu número" />
        </Card>
        <Card at={A("inmortal") - 0.1}>
          <Verdict>= Inmortal</Verdict>
        </Card>
      </Stack>
    </>
  );
};

const HEX = ["4D 5A 90 00 03 00 00 00", "E8 1F 00 00 FF FF 00 00", "B8 00 00 00 E7 03 00 00", "40 00 00 00 00 00 00 00"];
const Nombre: React.FC = () => {
  const t = useT();
  const on = t >= A("programa") - 0.1;
  return (
    <>
      <Head at={A("pero")} at2={A("nombre") - 0.1} label="EL GIRO" l1="Eso que hacías" l2="tiene nombre" dark />
      <Stack>
        <Card at={A("leer") - 0.1}>
          <Verdict>Leer memoria</Verdict>
        </Card>
        <Card at={A("memoria") + 0.05}>
          <div style={{ border: "3px solid #444", padding: "26px 30px", font: `500 50px/1.55 ${PM}`, color: "#8f8f8f", whiteSpace: "pre" }}>
            {HEX.map((h, i) => (
              <div key={h} style={{ clipPath: `inset(0 ${(1 - ramp(t, A("memoria") + 0.1 + i * 0.1, 0.15)) * 100}% 0 0)` }}>
                {i === 2 && on ? (
                  <>
                    B8 00 00 00 <span style={{ background: RED, color: "#fff" }}>E7 03 00 00</span>
                  </>
                ) : (
                  h
                )}
              </div>
            ))}
            <div style={{ font: `600 30px ${PM}`, color: "#fff", marginTop: 14, opacity: on ? 1 : 0 }}>E7 03 en memoria = 999</div>
          </div>
        </Card>
        <Card at={A("mientras")}>
          <Row ic="▶" dark t1="Mientras funciona" t2="sin cerrar el programa" />
        </Card>
      </Stack>
    </>
  );
};

const Analista: React.FC = () => (
  <>
    <Head at={A("es")} at2={A("primero") + 0.1} label="LO MISMO, EN SERIO" l1="Lo primero" l2="que aprende" />
    <Stack>
      <Card at={A("analista") - 0.15}>
        <Row ic="0x" red t1="Analista de malware" t2="lee la memoria del virus en marcha" />
      </Card>
      <Card at={A("malware")}>
        <Two>
          <Box top="TÚ BUSCABAS" big="Tu vida" sub="en un juego" />
          <Box top="ÉL BUSCA" big="El virus" sub="en un programa" kind="ink" />
        </Two>
      </Card>
    </Stack>
  </>
);

const Manfred: React.FC = () => (
  <>
    <Head at={A("manfred")} at2={A("veinte") - 0.1} label="CASO REAL" l1="Manfred:" l2="+20 años así" />
    <Stack>
      <Card at={A("manfred")}>
        <Pic src="manfred_cam.jpg" ar="498/280" tag="Manfred (@_EBFE) · vídeo: DEF CON" />
      </Card>
      <Card at={A("rompiendo") - 0.1}>
        <Row ic="MMO" red t1="Rompía juegos online" t2="encontraba fallos y los explotaba" />
      </Card>
    </Stack>
  </>
);

const Doce: React.FC = () => {
  const t = useT();
  const n = Math.round(12 * ramp(t, A("acumular"), 0.6));
  return (
    <>
      <Head at={A("llego")} at2={A("acumular")} label="LA CIFRA" l1="Llegó a" l2="acumular" />
      <div style={{ position: "absolute", left: 55, top: 745, font: `900 640px/0.78 ${BC}`, color: RED, opacity: t >= A("acumular") ? 1 : 0 }}>{n}</div>
      <Card at={A("billones") - 0.05} style={{ position: "absolute", left: 600, top: 830 }}>
        <div style={{ font: `800 122px/0.95 ${BC}`, color: INK, textTransform: "uppercase" }}>
          billones
          <br />
          de $
        </div>
      </Card>
      <Card at={A("monedas") - 0.1} style={{ position: "absolute", left: 70, width: 940, top: 1310 }}>
        <Row ic="$" t1="En monedas del juego" t2="lo que valían dentro, no en su banco" />
      </Card>
    </>
  );
};

const Defcon: React.FC = () => (
  <>
    <Head at={A("en", 3)} at2={A("todo")} label="DEF CON 25 · LAS VEGAS" l1="En 2017 lo" l2="contó todo" />
    <Stack>
      <Card at={A("2017") + 0.1}>
        <Pic src="m1.jpg" ar="16/9" tag="Su charla real en la DEF CON" />
      </Card>
      <Card at={A("vegas") - 0.1}>
        <Row ic="DC" t1="20 años hackeando MMO" t2="«Twenty Years of MMORPG Hacking»" />
      </Card>
    </Stack>
  </>
);

const Hoy: React.FC = () => (
  <>
    <Head at={A("y", 5)} at2={A("investigador") - 0.1} label="HOY" l1="Hoy está en" l2="el otro bando" />
    <Stack>
      <Card at={A("hoy")}>
        <Row ic="✕" t1="Rompe juegos" t2="lo que hacía antes" strikeAt={A("investigador")} />
      </Card>
      <Card at={A("ciberseguridad") - 0.1}>
        <Row ic="✓" red t1="Investigador" t2="de ciberseguridad" />
      </Card>
      <Card at={A("empresas") - 0.1}>
        <Row ic="→" t1="Para esas empresas" t2="las mismas que hacen los juegos" />
      </Card>
    </Stack>
  </>
);

const Mismo: React.FC = () => (
  <>
    <Head at={A("porque")} at2={A("protegerlo") - 0.1} label="POR QUÉ" l1="Saltárselo" l2="o protegerlo" />
    <Stack>
      <Two>
        <Card at={A("saltarse")}>
          <Box top="ATACAR" big="Saltarse" sub="buscas por dónde falla" kind="ink" />
        </Card>
        <Card at={A("protegerlo") - 0.05}>
          <Box top="DEFENDER" big="Proteger" sub="tapas por dónde falla" />
        </Card>
      </Two>
      <Card at={A("mismo") - 0.1}>
        <Verdict>= Lo mismo</Verdict>
      </Card>
      <Card at={A("conocimiento") + 0.1}>
        <div style={{ font: `500 34px/1.4 ${PM}`, color: "#444" }}>Hay que saber lo mismo para las dos cosas.</div>
      </Card>
    </Stack>
  </>
);

const Punteros: React.FC = () => {
  const t = useT();
  const node = (x: number, at: number, top: string, big: string, red?: boolean) => (
    <Card at={at} style={{ position: "absolute", left: x, top: 0, width: 260 }}>
      <div style={{ border: `3px solid ${red ? RED : "#222"}`, background: red ? RED : "#FAF9F7", color: red ? "#fff" : INK, padding: "26px 22px", textAlign: "center" }}>
        <div style={{ font: `600 24px ${PM}`, opacity: 0.75 }}>{top}</div>
        <div style={{ font: `800 88px/1.15 ${BC}` }}>{big}</div>
      </div>
    </Card>
  );
  const arrow = (x: number, at: number) => {
    const k = ramp(t, at, 0.25);
    return (
      <g opacity={k > 0 ? 1 : 0}>
        <line x1={x} y1={90} x2={x + 46 * k} y2={90} stroke={RED} strokeWidth={10} />
        <path d="M 0 -20 L 28 0 L 0 20 Z" fill={RED} transform={`translate(${x + 44 * k}, 90)`} />
      </g>
    );
  };
  const p = A("punteros");
  return (
    <>
      <Head at={A("los", 2)} at2={A("ingenieria") - 0.1} label="LO QUE YA SABÍAS" l1="Los punteros" l2="son ingeniería" />
      <Stack>
        <div style={{ position: "relative", height: 190 }}>
          {node(0, p, "PUNTERO", "0x5C")}
          {node(340, p + 0.35, "APUNTA A", "0xA8")}
          {node(680, A("buscabas", 3), "TU VIDA", "999", true)}
          <svg width={940} height={190} style={{ position: "absolute", left: 0, top: 0 }}>
            {arrow(264, p + 0.2)}
            {arrow(604, p + 0.55)}
          </svg>
        </div>
        <Card at={A("buscabas", 3) + 0.25}>
          <Row ic="→" t1="Sigues la pista" t2="de una dirección a la siguiente" />
        </Card>
        <Card at={A("inversa") - 0.1}>
          <Verdict>= Inversa pura</Verdict>
        </Card>
      </Stack>
    </>
  );
};

const Anti: React.FC = () => (
  <>
    <Head at={A("y", 7)} at2={A("antivirus") - 0.1} label="Y EL ANTI-CHEAT" l1="Tu enemigo era" l2="un «antivirus»" />
    <Stack>
      <Card at={A("anticheat")}>
        <Two>
          <Box top="EN EL JUEGO" big="Anti-cheat" sub="busca trampas" kind="ink" />
          <Card at={A("funciona", 2)}>
            <Box top="EN TU PC" big="Antivirus" sub="busca malware" />
          </Card>
        </Two>
      </Card>
      <Card at={A("peleabas") - 0.1}>
        <Row ic="?" t1="Vigila la memoria" t2="mira si alguien la está tocando" />
      </Card>
      <Card at={A("como") - 0.05}>
        <Row ic="✓" red t1="Funcionan parecido" t2="y tú ya peleabas contra uno" />
      </Card>
    </Stack>
  </>
);

const NoEras: React.FC = () => {
  const t = useT();
  const k = ramp(t, A("aprendiz") - 0.05, 0.25);
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 262, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        ASÍ QUE
      </div>
      <Card at={A("no")} style={{ position: "absolute", left: 66, top: 560 }}>
        <div style={{ font: `800 110px/1 ${BC}`, color: "#999", textTransform: "uppercase" }}>No eras un</div>
        <div style={{ position: "relative", display: "inline-block", font: `800 ${fit("tramposo", 260)}px/1 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>
          tramposo
          <Strike at={A("tramposo") + 0.15} w={20} />
        </div>
      </Card>
      <Card at={A("eras", 2)} style={{ position: "absolute", left: 66, top: 1000 }}>
        <div style={{ font: `800 110px/1 ${BC}`, color: "#999", textTransform: "uppercase" }}>Eras un</div>
      </Card>
      <div style={{ position: "absolute", left: 66, top: 1100, opacity: k > 0 ? 1 : 0, font: `900 ${fit("aprendiz", 300, 900)}px/1 ${BC}`, color: RED, textTransform: "uppercase", transform: `scale(${1.15 - 0.15 * k})`, transformOrigin: "left center" }}>aprendiz</div>
    </>
  );
};

const Comenta: React.FC = () => {
  const t = useT();
  const txt = "Yo rompí el…";
  const n = Math.floor(clamp((t - A("cheat", 2)) / 0.7) * txt.length);
  return (
    <>
      <Head at={A("que", 5)} at2={A("rompiste") - 0.1} label="TE TOCA" l1="¿Qué juego" l2="rompiste tú?" />
      <Stack>
        <Card at={A("tu", 2)}>
          <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "36px 38px 42px" }}>
            <div style={{ font: `600 32px ${PM}`, color: "#555", marginBottom: 26 }}>Comentarios</div>
            <div style={{ border: "3px solid #222", background: "#fff", padding: "30px 32px", font: `600 52px ${PM}`, color: INK }}>
              {txt.slice(0, n)}
              <span style={{ background: RED, opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }}>&nbsp;</span>
            </div>
          </div>
        </Card>
        <Card at={A("leo") - 0.1}>
          <Verdict>Te leo</Verdict>
        </Card>
      </Stack>
    </>
  );
};

const Final: React.FC = () => (
  <>
    <Head at={A("sigueme")} at2={A("noticiasde.ia") - 0.1} label="SI TE HA PICADO" l1="Sígueme en" l2="noticiasde.ia" dark />
    <Stack>
      {[
        ["IA", "Inteligencia artificial"],
        ["</>", "Software"],
        ["0x", "Ciberseguridad"],
      ].map(([ic, s], i) => (
        <Card key={s} at={A("noticiasde.ia") + 0.25 + i * 0.25}>
          <Row ic={ic} dark t1={s} red={i === 2} />
        </Card>
      ))}
    </Stack>
  </>
);

// ---------- montaje: inicio, escena, fondo negro, corte seco (si no, pasa página) ----------
const SCENES: { at: number; C: React.FC; dark?: boolean; cut?: boolean }[] = [
  { at: A("abrias"), C: Abrias },
  { at: A("te"), C: Buscas },
  { at: A("lo"), C: Cambias },
  { at: A("pero"), C: Nombre, dark: true, cut: true },
  { at: A("es"), C: Analista },
  { at: A("manfred"), C: Manfred },
  { at: A("llego"), C: Doce },
  { at: A("en", 3), C: Defcon },
  { at: A("y", 5), C: Hoy },
  { at: A("porque"), C: Mismo },
  { at: A("los", 2), C: Punteros },
  { at: A("y", 7), C: Anti },
  { at: A("no"), C: NoEras, dark: true, cut: true },
  { at: A("que", 5), C: Comenta },
  { at: A("sigueme"), C: Final, dark: true },
];
const PRE = 0.15; // la hoja nueva entra un poco antes de la palabra

const Page: React.FC<{ i: number }> = ({ i }) => {
  const t = useT();
  if (i < 0) return <Hook />;
  const { at, C, dark } = SCENES[i];
  const to = SCENES[i + 1]?.at ?? END;
  return (
    <AbsoluteFill>
      <Paper dark={dark} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.012 * clamp((t - at) / (to - at))})`, transformOrigin: "50% 40%" }}>
        <C />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Cheat2D: React.FC = () => {
  const t = useT();
  const ready = useFonts();
  const idx = SCENES.filter((s) => t >= s.at - (s.cut ? 0.03 : PRE)).length - 1;
  const cur = SCENES[idx];
  const k = !cur || cur.cut ? 1 : ramp(t, cur.at - PRE, 0.3);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {ready ? (
        <>
          {k < 1 ? <Page i={idx - 1} /> : null}
          <AbsoluteFill style={{ transform: `translateY(${(1 - k) * 1920}px)`, boxShadow: k < 1 ? "0 -6px 0 #111" : undefined }}>
            <Page i={idx} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "#000", opacity: clamp((t - (END - 0.4)) / 0.4) }} />
        </>
      ) : null}
      <Audio src={staticFile("mix/cheat-engine-2d.wav")} />
    </AbsoluteFill>
  );
};

export const Cheat2DPortada: React.FC = () => {
  const ready = useFonts();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <HookArt />
      <div style={{ position: "absolute", left: 66, top: 1205, font: `900 ${fit("¿Tramposo?", 200, 900)}px/0.95 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>¿Tramposo?</div>
      <div style={{ position: "absolute", left: 66, top: 1395, font: `900 ${fit("Eras hacker", 230, 900)}px/0.95 ${BC}`, color: RED, textTransform: "uppercase", whiteSpace: "nowrap" }}>Eras hacker</div>
    </AbsoluteFill>
  );
};
