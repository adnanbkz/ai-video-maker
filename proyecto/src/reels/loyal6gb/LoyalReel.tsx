// Reel "Este modelo pesaba 54 gigas. Ahora pesa 6" (2026-12-24). Voz IA tranquila (Emilio eleven_v4 [calm]), ~41 s.
// Noticia: Loyal 6GB (LoyalAI, Hugging Face, ~16 dic 2026): Qwen 3.8 27B con pesos ternarios en un GGUF de 6,16 GB.
// Estilo explicacion-2d (estilos/explicacion-2d/direccion.md). Piezas copiadas de reels/skillssh. Escenas ancladas a timing.json.
import React from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, Easing } from "remotion";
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
  ahora: A("ahora"),
  cabe: A("cabe"),
  ocho0: A("ocho", 0),
  s2: A("es"),
  qwen: A("qwen"),
  alibaba: A("alibaba"),
  veinti: A("veintisiete"),
  comprimido: A("comprimido"),
  s3: A("el"),
  numeros: A("números"),
  menos: A("menos"),
  uno1: A("uno", 1),
  s4: A("vale"),
  segun: A("según"),
  empata: A("empata"),
  seis1: A("seis", 1),
  falta: A("falta"),
  fuera: A("fuera"),
  s5: A("y", 3),
  contratos: A("contratos"),
  nominas: A("nóminas"),
  ordenador: A("ordenador"),
  s6: A("la", 0),
  ollama: A("ollama"),
  bajas: A("bajas"),
  parche: A("parche"),
  arrancas: A("arrancas"),
  gpu: A("gpu"),
  s7: A("si"),
  amigo: A("amigo"),
  ocho2: A("ocho", 2),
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

// ---------- escenas ----------
const Shot: React.FC<{ src: string; w: number; h: number; zoom?: number; origin?: string; caption?: string }> = ({ src, w, h, zoom = 1, origin = "50% 50%", caption }) => (
  <div>
    <div style={{ width: w, height: h, border: "3px solid #111", overflow: "hidden", background: "#fff" }}>
      <Img src={staticFile(src)} style={{ width: w, height: h, objectFit: "contain", transform: `scale(${zoom})`, transformOrigin: origin, filter: "saturate(0.85) contrast(1.05)" }} />
    </div>
    {caption ? <div style={{ font: `600 22px ${PM}`, color: "#666", letterSpacing: 1.5, marginTop: 12 }}>{caption}</div> : null}
  </div>
);

// bloque "archivo" grande
const FileBlock: React.FC<{ name: string; tag: string; size: string; sub: string; w: number; red?: boolean; dark?: boolean }> = ({ name, tag, size, sub, w, red, dark }) => (
  <div style={{ width: w, border: `3px solid ${dark ? "#3a3a3a" : "#222"}`, background: dark ? "#161616" : "#FAF9F7", padding: "26px 30px", display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ width: 86, height: 106, border: `4px solid ${red ? RED : dark ? "#ddd" : INK}`, position: "relative", flexShrink: 0 }}>
      <div style={{ position: "absolute", left: 10, right: 10, bottom: 12, font: `600 20px ${PM}`, color: red ? RED : dark ? "#ddd" : INK, textAlign: "center" }}>{tag}</div>
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ font: `600 32px ${PM}`, color: dark ? "#eee" : INK, whiteSpace: "nowrap" }}>{name}</div>
      <div style={{ font: `500 24px ${PM}`, color: "#888", marginTop: 6 }}>{sub}</div>
    </div>
    <div style={{ marginLeft: "auto", font: `900 92px/1 ${BC}`, color: red ? RED : dark ? "#eee" : INK, whiteSpace: "nowrap" }}>{size}</div>
  </div>
);

const Hook: React.FC = () => {
  const { t } = useT();
  const push = 1 + t * 0.012;
  const k = ramp(t, T.ahora - 0.05, 0.3);
  const kc = ramp(t, T.cabe - 0.1, 0.3);
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 30%" }}>
          <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>ANTES · QWEN 3.8 27B A 16 BITS</div>
          <div style={{ position: "absolute", left: 70, top: 310 }}>
            <FileBlock name="qwen3.8-27b" tag="16 bit" size="53,8 GB" sub="no cabe en tu gráfica" w={940} />
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#111" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 75%" }}>
          <div style={{ position: "absolute", right: 70, top: 700, font: `600 28px ${PM}`, letterSpacing: 3, color: "#888" }}>AHORA · LOYAL 6GB</div>
          <div style={{ position: "absolute", left: 70, top: 790 }}>
            <FileBlock name="loyal-6gb.gguf" tag="gguf" size="6,16 GB" sub="LoyalAI · Hugging Face" w={940} red dark />
          </div>
          <div style={{ position: "absolute", left: 70, top: 1020, display: "flex", alignItems: "center", gap: 18, opacity: kc }}>
            <div style={{ height: 34, width: 600, border: "3px solid #666", position: "relative" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(6.16 / 8) * 100 * kc}%`, background: RED }} />
            </div>
            <div style={{ font: `600 28px ${PM}`, color: "#ddd" }}>GRÁFICA DE 8 GB</div>
          </div>
        </div>
      </AbsoluteFill>
      <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0B0B" }}>
        <div style={{ position: "absolute", left: 70, top: 40, font: `800 92px/1 ${BC}`, color: "#9a9a9a", textTransform: "uppercase" }}>
          <span style={{ position: "relative", display: "inline-block" }}>
            Pesaba 54 GB
            <Strike at={T.ahora - 0.1} />
          </span>
        </div>
        <div style={{ position: "absolute", left: 66, top: 150, font: `900 172px/0.9 ${BC}`, color: RED, textTransform: "uppercase", transform: `scale(${1 + 0.04 * (1 - k)})`, transformOrigin: "left top" }}>
          ahora pesa 6
        </div>
      </div>
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const { t } = useT();
  // captura entera al entrar; luego zoom lento hacia la frase "27B ternary model ... 6.16 GB download"
  const kz = 1 + 0.9 * E(clamp01((t - T.alibaba) / 2.2));
  return (
    <>
      <Head at={T.s2} label="QUÉ ES" l1="Qwen 3.8 27B" l2="a dieta" size={160} />
      <Card at={T.qwen - 0.1} style={{ position: "absolute", left: 70, top: 690 }}>
        <Shot src="loyal6gb/hf-ficha.png" w={940} h={560} zoom={kz} origin="31% 52%" caption="HUGGING FACE · LOYALAI/LOYAL-6GB" />
      </Card>
      <Card at={T.veinti - 0.1} style={{ position: "absolute", left: 70, top: 1320, width: 459 }}>
        <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "20px 24px", height: 150, boxSizing: "border-box" }}>
          <div style={{ font: `900 66px/1 ${BC}`, color: INK }}>27.000 M</div>
          <div style={{ font: `500 22px ${PM}`, color: "#777", marginTop: 8, letterSpacing: 1 }}>PARÁMETROS · ALIBABA</div>
        </div>
      </Card>
      <Card at={T.comprimido - 0.1} style={{ position: "absolute", left: 551, top: 1320, width: 459 }}>
        <div style={{ background: RED, padding: "20px 24px", height: 150, boxSizing: "border-box" }}>
          <div style={{ font: `900 66px/1 ${BC}`, color: "#fff", textTransform: "uppercase" }}>Comprimido</div>
          <div style={{ font: `600 22px ${PM}`, color: "#FFE3E3", marginTop: 8, letterSpacing: 1 }}>POR LOYALAI</div>
        </div>
      </Card>
    </>
  );
};

// rejilla de números: decimales que se convierten en -1, 0, 1
const NUMS = [0.4183, -1.2207, 0.0312, 2.0714, -0.7765, 0.0049, 1.3381, -0.0921, -2.4410, 0.6627, 0.0188, -1.0035, 0.9152, -0.3307, 1.7746, -0.0063, 0.2871, -1.6604, 0.0415, 1.1129, -0.8892, 0.0007, 2.3318, -0.5146];
const tern = (x: number) => (Math.abs(x) < 0.25 ? 0 : x > 0 ? 1 : -1);
const S3: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Head at={T.s3} label="EL TRUCO" l1="Cada número" l2="−1 · 0 · +1" size={170} />
      <Stack gap={22}>
        <Card at={T.numeros - 0.15}>
          <div style={{ background: "#0E0E0E", border: "3px solid #111", padding: "30px 30px 26px" }}>
            <div style={{ font: `500 24px ${PM}`, color: "#999", letterSpacing: 1.5, marginBottom: 18 }}>PESOS DEL MODELO</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", rowGap: 14 }}>
              {NUMS.map((x, i) => {
                const flip = t >= T.menos - 0.1 + i * 0.03;
                const v = tern(x);
                return (
                  <div key={i} style={{ font: `600 38px ${PM}`, color: flip ? (v === 0 ? "#777" : v > 0 ? "#F2F0EC" : RED) : "#cfcfcf" }}>
                    {flip ? (v > 0 ? "+1" : v === 0 ? " 0" : "-1") : x.toFixed(4)}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
        <Card at={T.uno1 + 0.1}>
          <Row ic="8,7×" red t1="53,8 GB → 6,16 GB" t2="8,7 VECES MÁS PEQUEÑO" />
        </Card>
      </Stack>
    </>
  );
};

const BENCH: [string, number, number][] = [
  ["τ³-bench", 72.8, 84.2],
  ["BFCL v3", 71.2, 76.2],
  ["IFEval", 91.3, 91.8],
];
const S4: React.FC = () => {
  const { t } = useT();
  const kb = ramp(t, T.empata - 0.2, 0.6);
  return (
    <>
      <Head at={T.s4} label="LA DUDA" l1="¿Se vuelve" l2="tonto?" size={170} />
      <Stack gap={22}>
        <Card at={T.segun - 0.1}>
          <div style={{ background: "#111", border: "3px solid #111", padding: "28px 30px", display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ font: `500 24px ${PM}`, color: "#999", letterSpacing: 1.5 }}>SUS PROPIAS PRUEBAS</div>
            {BENCH.map(([name, q, l]) => (
              <div key={name} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ font: `600 26px ${PM}`, color: "#ddd" }}>{name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 120, font: `500 22px ${PM}`, color: "#999" }}>original</div>
                  <div style={{ height: 30, width: 560 * (q / 100) * kb, background: "#777" }} />
                  <div style={{ font: `600 24px ${PM}`, color: "#bbb", opacity: kb }}>{q.toFixed(1).replace(".", ",")}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 120, font: `500 22px ${PM}`, color: "#999" }}>loyal</div>
                  <div style={{ height: 30, width: 560 * (l / 100) * kb, background: RED }} />
                  <div style={{ font: `600 24px ${PM}`, color: "#fff", opacity: kb }}>{l.toFixed(1).replace(".", ",")}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card at={T.seis1 - 0.1}>
          <Row ic="6/6" t1="Gana en 6 de 6" t2="SEGUIR INSTRUCCIONES Y USAR HERRAMIENTAS" />
        </Card>
        <Card at={T.falta - 0.1}>
          <Row ic="?" red t1="Falta una prueba de fuera" />
        </Card>
      </Stack>
    </>
  );
};

const S5: React.FC = () => (
  <>
    <Head at={T.s5} label="¿PARA QUÉ?" l1="Tus papeles" l2="en tu casa" size={170} />
    <Stack>
      <Card at={T.contratos - 0.1}>
        <Row ic="01" t1="Contratos" t2="LOS LEE Y TE LOS RESUME" />
      </Card>
      <Card at={T.nominas - 0.1}>
        <Row ic="02" t1="Nóminas" t2="SIN SUBIRLAS A NINGUNA WEB" />
      </Card>
      <Card at={T.ordenador - 0.2}>
        <Row ic="PC" red t1="= No salen de tu ordenador" />
      </Card>
    </Stack>
  </>
);

const S6: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <Head at={T.s6} label="LA PEGA" l1="Ollama" l2="todavía no" size={170} />
      <Stack gap={20}>
        <Card at={T.ollama - 0.1}>
          <Row ic="✕" t1="Ollama tal cual" n="NO VA" />
        </Card>
        <Card at={T.bajas - 0.1}>
          <Row ic="01" t1="Bájalo" t2="LOYAL-6GB.GGUF · 6,16 GB" />
        </Card>
        <Card at={T.parche - 0.1}>
          <Row ic="02" t1="Parchea llama.cpp" t2="EL PARCHE VIENE CON EL MODELO" />
        </Card>
        <Card at={T.arrancas - 0.1}>
          <div style={{ background: RED, padding: "24px 28px", display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ width: 72, height: 72, background: "#fff", color: RED, display: "flex", alignItems: "center", justifyContent: "center", font: `600 28px ${PM}`, flexShrink: 0 }}>03</div>
            <div>
              <div style={{ font: `800 58px/1 ${BC}`, textTransform: "uppercase", color: "#fff" }}>Todo en la GPU</div>
              <div style={{ font: `600 28px ${PM}`, color: "#fff", marginTop: 10, opacity: t >= T.gpu - 0.2 ? 1 : 0.0 }}>llama-server --gpu-layers 99</div>
            </div>
          </div>
        </Card>
      </Stack>
    </>
  );
};

const CTA: React.FC = () => {
  const { t } = useT();
  const k0 = ramp(t, T.s7, 0.3);
  const k1 = ramp(t, T.mandaselo - 0.1, 0.3);
  const k2 = ramp(t, T.ocho2 - 0.1, 0.25);
  const k3 = ramp(t, T.sigueme, 0.35);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Grain dark />
      <Corners dark />
      <div style={{ position: "absolute", left: 70, top: 300, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14, opacity: k0 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        ¿TU AMIGO TIENE UNA GRÁFICA DE…
      </div>
      <div style={{ position: "absolute", left: 70, top: 370, background: RED, padding: "8px 26px 14px", font: `900 150px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase", whiteSpace: "nowrap", opacity: k2 > 0 ? 1 : 0, transform: `scale(${0.7 + 0.3 * k2})`, transformOrigin: "left top" }}>
        8 GB?
      </div>
      <div style={{ position: "absolute", left: 66, top: 590, font: `900 190px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase", opacity: clamp01(k1 * 1.6), transform: `translateY(${(1 - k1) * 40}px)` }}>
        Mándaselo
      </div>
      <div style={{ position: "absolute", left: 70, top: 840, opacity: ramp(t, T.amigo - 0.1, 0.3) * 0.9 }}>
        <FileBlock name="loyal-6gb.gguf" tag="gguf" size="6,16 GB" sub="cabe en su gráfica" w={940} red dark />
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
  [T.s4, S4, false, true],
  [T.s5, S5, false, false],
  [T.s6, S6, false, true],
  [T.s7, CTA, true, true],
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

export const LoyalReel: React.FC = () => {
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
      <Audio src={staticFile("mix/loyal6gb.wav")} />
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const LoyalThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0B0B" }}>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
      <div style={{ position: "absolute", left: 70, top: 250, font: `600 28px ${PM}`, letterSpacing: 3, color: "#666" }}>ANTES · QWEN 3.8 27B</div>
      <div style={{ position: "absolute", left: 70, top: 310 }}>
        <FileBlock name="qwen3.8-27b" tag="16 bit" size="53,8 GB" sub="no cabe en tu gráfica" w={940} />
      </div>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#111" }}>
      <div style={{ position: "absolute", left: 70, top: 790 }}>
        <FileBlock name="loyal-6gb.gguf" tag="gguf" size="6,16 GB" sub="LoyalAI · Hugging Face" w={940} red dark />
      </div>
    </AbsoluteFill>
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 66, top: 1210, font: `900 120px/0.9 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>
      Una IA de 27B
      <br />
      en tu gráfica
    </div>
    <div style={{ position: "absolute", left: 66, top: 1430, font: `900 200px/0.9 ${BC}`, color: RED, textTransform: "uppercase" }}>de 8 GB</div>
  </AbsoluteFill>
);

