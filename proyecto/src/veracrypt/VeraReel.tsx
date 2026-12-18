// Reel "Cifra el disco de tu PC con VeraCrypt" (2026-12-18). Voz de Adnan, ~47 s.
// Formato "Explicación 2D" (formatos/explicacion-2d.md): papel claro, etiqueta roja mono, título condensado en 2 líneas
// (negra + roja), tarjetas que se apilan, gancho partido en diagonal con bloque negro, final "COMENTA" en negro.
// Escenas ancladas a la transcripción (src/veracrypt.timing.json), nunca a segundos del guion.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, Easing, interpolate } from "remotion";
import { Timing, clamp01, makeA, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../veracrypt.timing.json";
import envJson from "../veracrypt.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1].end;
export const DURATION = LAST + 1.1;

// ---------- fuentes ----------
const FONTS: [string, string, string][] = [
  ["BC", "BarlowCondensed-SemiBold.ttf", "600"],
  ["BC", "BarlowCondensed-ExtraBold.ttf", "800"],
  ["BC", "BarlowCondensed-Black.ttf", "900"],
  ["PM", "IBMPlexMono-Regular.ttf", "400"],
  ["PM", "IBMPlexMono-Medium.ttf", "500"],
  ["PM", "IBMPlexMono-SemiBold.ttf", "600"],
  ["PM", "IBMPlexMono-Bold.ttf", "700"],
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
  archivos: A("archivos"),
  roban: A("roban"),
  sacan0: A("sacan", 0),
  enchufan: A("enchufan"),
  en0: A("en", 0),
  todo: A("todo"),
  s1: A("y", 1),
  usar: A("usar"),
  pero: A("pero"),
  n0: A("ñ", 0),
  dejarte: A("dejarte"),
  s2: A("es", 0),
  bajalo: A("bájalo"),
  io: A(".io"),
  s3: A("pesa"),
  cifrar0: A("cifrar", 0),
  normal: A("normal"),
  arranque0: A("arranque", 0),
  s4: A("deja"),
  aes: A("aes"),
  nsa: A("nsa"),
  top: A("top"),
  s5: A("vuelve"),
  clave: A("clave"),
  crea: A("crea"),
  usb: A("usb"),
  s6: A("sobre"),
  esa: A("esa"),
  arranque1: A("arranque", 1),
  teclado: A("teclado"),
  sin0: A("sin", 0),
  letras: A("letras"),
  simbolos: A("símbolos"),
  vente: A("vente"),
  s7: A("cuidado"),
  ni: A("ni", 1),
  nada: A("nada"),
  s8: A("reinizias"),
  pasas: A("pasas"),
  cifra: A("cifra"),
  trabajas: A("trabajas"),
  s9: A("ahora"),
  disco1: A("disco", 1),
  solo2: A("solo", 1),
  ruido: A("ruido"),
  s10: A("comenta"),
  guia: A("guía"),
};
export const TIMES = T;

// escenas: [inicio, componente]
const RED = "#D42A2F";
const INK = "#141414";
const PAPER = "#EEECE8";
const BC = "BC, 'Barlow Condensed', sans-serif";
const PM = "PM, 'IBM Plex Mono', monospace";

const E = Easing.out(Easing.cubic);
const ramp = (t: number, t0: number, d: number) => E(clamp01((t - t0) / d));

// entrada de tarjeta: sube 46 px y aparece
const Card: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dx?: number }> = ({ at, children, style, dx = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < at - 0.02) return null;
  const k = sp(at, 210, 18);
  return (
    <div style={{ opacity: clamp01(k * 1.6), transform: `translate(${(1 - k) * dx}px, ${(1 - k) * 46}px)`, ...style }}>{children}</div>
  );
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

// etiqueta roja + título 2 líneas (las palabras del título suben una a una)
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

const Stack: React.FC<{ children: React.ReactNode; top?: number; gap?: number }> = ({ children, top = 575, gap = 22 }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

const Row: React.FC<{ ic: React.ReactNode; t1: React.ReactNode; t2: string; n?: React.ReactNode; red?: boolean; nColor?: string }> = ({ ic, t1, t2, n, red, nColor }) => (
  <div style={{ border: `2.5px solid ${red ? RED : "#222"}`, background: "#FAF9F7", padding: "20px 26px", display: "flex", alignItems: "center", gap: 22 }}>
    <div style={{ width: 56, height: 56, borderRadius: 28, background: red ? RED : "#111", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `700 22px ${PM}`, flexShrink: 0 }}>{ic}</div>
    <div>
      <div style={{ font: `600 36px ${PM}`, letterSpacing: -0.5, color: INK }}>{t1}</div>
      <div style={{ font: `500 21px ${PM}`, letterSpacing: 2, color: "#666", marginTop: 4, textTransform: "uppercase" }}>{t2}</div>
    </div>
    {n ? <div style={{ marginLeft: "auto", font: `600 22px ${PM}`, color: nColor ?? RED, letterSpacing: 1, textAlign: "right", whiteSpace: "pre-line" }}>{n}</div> : null}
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
  <div style={{ background: "#141414", color: "#eee", padding: "26px 30px", border: "2.5px solid #111", font: `500 26px ${PM}`, ...style }}>{children}</div>
);

// ---------- dibujos 2D ----------
const Laptop: React.FC<{ x: number; y: number; w: number; children?: React.ReactNode; open?: number }> = ({ x, y, w, children }) => {
  const h = w * 0.62;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div style={{ width: w, height: h, background: "#1B1F27", borderRadius: 18, padding: 14, boxShadow: "0 0 0 3px #0c0e12" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 6, overflow: "hidden", position: "relative", background: "#0F2230" }}>{children}</div>
      </div>
      <div style={{ width: w * 1.16, marginLeft: -w * 0.08, height: 26, background: "linear-gradient(#C9CDD4,#8D939C)", borderRadius: "0 0 22px 22px" }} />
    </div>
  );
};

const Disk: React.FC<{ style?: React.CSSProperties; noise?: number }> = ({ style }) => (
  <div style={{ position: "absolute", width: 210, height: 130, background: "#2A2F38", border: "3px solid #0c0e12", borderRadius: 10, ...style }}>
    <div style={{ position: "absolute", left: 14, top: 14, right: 14, height: 54, background: "#D9DCE1", borderRadius: 4, font: `700 22px ${PM}`, color: "#222", display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 1 }}>SSD 512 GB</div>
    <div style={{ position: "absolute", left: 14, bottom: 14, display: "flex", gap: 5 }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} style={{ width: 12, height: 26, background: "#C9A64A" }} />
      ))}
    </div>
  </div>
);

const FILES = [
  ["DNI_escaneado.pdf", "1,2 MB"],
  ["Fotos_2026/", "4.312"],
  ["contraseñas.txt", "3 KB"],
  ["Banco_extractos.xlsx", "88 KB"],
];
const HEX = "0123456789abcdef";
const noise = (seed: number, n: number) => {
  let s = "";
  let x = seed * 9301 + 49297;
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    s += HEX[x % 16];
    if (i % 4 === 3) s += " ";
  }
  return s;
};

const FileList: React.FC<{ t: number; at: number; scramble?: number; size?: number; frame?: number }> = ({ t, at, scramble = 1e9, size = 26, frame = 0 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {FILES.map(([n, s], i) => {
      const k = ramp(t, at + i * 0.12, 0.25);
      const sc = t > scramble + i * 0.1;
      return (
        <div key={n} style={{ display: "flex", justifyContent: "space-between", font: `500 ${size}px ${PM}`, color: sc ? "#7A7F87" : "#EDEDED", opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
          <span>{sc ? noise(i * 31 + Math.floor(frame / 2), 16) : n}</span>
          <span style={{ color: sc ? "#555" : "#9FD8DD" }}>{sc ? "????" : s}</span>
        </div>
      );
    })}
  </div>
);

// ---------- escenas ----------
const Hook: React.FC = () => {
  const { t, frame } = useT();
  // disco sale del portátil izquierdo y viaja al derecho
  const out = ramp(t, T.sacan0, 0.55);
  const go = ramp(t, T.sacan0 + 0.45, 0.6);
  const plug = ramp(t, T.enchufan, 0.3);
  const diskX = interpolate(go, [0, 1], [170, 640]);
  const diskY = interpolate(out, [0, 1], [820, 680]) + interpolate(go, [0, 1], [0, 170]);
  const push = 1 + t * 0.006;
  const k1 = 1;
  const k2 = ramp(t, T.archivos - 0.05, 0.3);
  const k3 = ramp(t, T.roban, 0.3);
  return (
    <AbsoluteFill style={{ background: "#0B0D11" }}>
      {/* mitad izquierda: tu portátil con contraseña */}
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 62% 0, 38% 1180px, 0 1180px)", background: "#152230" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "30% 40%" }}>
          <Laptop x={40} y={450} w={520}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg,#1E4E6B,#0D2233)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <div style={{ width: 86, height: 86, borderRadius: 43, background: "#D7E3EA", display: "flex", alignItems: "center", justifyContent: "center", font: `800 40px ${BC}`, color: "#1E4E6B" }}>TÚ</div>
              <div style={{ width: 300, height: 52, background: "rgba(255,255,255,0.9)", borderRadius: 6, font: `600 30px ${PM}`, color: "#111", display: "flex", alignItems: "center", paddingLeft: 16, letterSpacing: 4 }}>
                {"•".repeat(Math.min(9, Math.floor(Math.max(0, t - 0.2) * 14)))}
              </div>
              <div style={{ font: `500 20px ${PM}`, color: "#CFE3EE", letterSpacing: 2 }}>CONTRASEÑA DE WINDOWS</div>
            </div>
          </Laptop>
        </div>
        <Tag white style={{ left: 40, top: 250 }}>
          Tu portátil
        </Tag>
      </AbsoluteFill>
      {/* mitad derecha: otro ordenador lee el disco */}
      <AbsoluteFill style={{ clipPath: "polygon(62% 0, 100% 0, 100% 1180px, 38% 1180px)", background: "#1C1416" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "70% 40%" }}>
          <Laptop x={560} y={420} w={470}>
            <div style={{ position: "absolute", inset: 0, background: "#141414", padding: "18px 20px" }}>
              <div style={{ font: `600 18px ${PM}`, color: RED, letterSpacing: 2, marginBottom: 12, opacity: plug }}>DISCO EXTERNO CONECTADO</div>
              <FileList t={t} at={T.en0 - 0.15} size={19} frame={frame} />
            </div>
          </Laptop>
          {/* cable */}
          <svg width={1080} height={1180} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d={`M ${diskX + 105} ${diskY + 130} C ${diskX + 105} 1000, 800 1000, 800 ${760}`} stroke="#C9CDD4" strokeWidth={9} fill="none" strokeDasharray={1400} strokeDashoffset={(1 - plug) * 1400} strokeLinecap="round" />
          </svg>
        </div>
        <Tag style={{ right: 40, top: 220 }}>Otro ordenador</Tag>
      </AbsoluteFill>
      {/* el disco va por encima de las dos mitades */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 40%" }}>
        <Disk style={{ left: diskX, top: diskY, opacity: t > T.sacan0 - 0.05 ? 1 : 0, transform: `rotate(${interpolate(go, [0, 1], [0, -8])}deg)` }} />
      </div>
      {/* línea diagonal blanca */}
      <svg width={1080} height={1180} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={1080 * 0.62} y1={0} x2={1080 * 0.38} y2={1180} stroke="#fff" strokeWidth={6} />
      </svg>
      {/* bloque negro */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0D11" }} />
      <div style={{ position: "absolute", left: 70, top: 1250, font: `600 24px ${PM}`, letterSpacing: 2, color: RED, display: "flex", alignItems: "center", gap: 10, opacity: k1 }}>
        <div style={{ width: 14, height: 14, background: RED }} /> NOTICIASDE.IA · CIBERSEGURIDAD
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1300, font: `800 76px/0.98 ${BC}`, color: "#fff", textTransform: "uppercase", opacity: k1, transform: `translateY(${(1 - k1) * 30}px)` }}>
        Tu portátil tiene <span style={{ position: "relative" }}>contraseña.<div style={{ position: "absolute", left: 0, top: "52%", height: 8, background: RED, width: `${ramp(t, T.archivos + 0.3, 0.35) * 100}%` }} /></span>
      </div>
      <div style={{ position: "absolute", left: 70, top: 1395, whiteSpace: "nowrap", font: `900 136px/1 ${BC}`, color: RED, textTransform: "uppercase", opacity: k2, transform: `translateY(${(1 - k2) * 40}px)` }}>Tus archivos, no.</div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1560, font: `800 44px/1.1 ${BC}`, color: "#fff", textTransform: "uppercase", opacity: k3, transform: `translateY(${(1 - k3) * 20}px)` }}>
        Sacan el disco y lo leen <span style={{ color: RED }}>en otro PC.</span>
      </div>
    </AbsoluteFill>
  );
};

const KeyCap: React.FC<{ ch: string; red?: boolean; size?: number; shake?: number }> = ({ ch, red, size = 96, shake = 0 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 12,
      background: red ? RED : "#FAF9F7",
      color: red ? "#fff" : INK,
      border: "3px solid #111",
      boxShadow: "0 7px 0 #111",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      font: `800 ${size * 0.62}px ${BC}`,
      transform: `rotate(${shake}deg)`,
      flexShrink: 0,
    }}
  >
    {ch}
  </div>
);

const S1: React.FC = () => {
  const { t } = useT();
  const shake = t > T.dejarte && t < T.dejarte + 0.6 ? Math.sin((t - T.dejarte) * 40) * 6 : 0;
  return (
    <>
      <Head at={T.s1} label="LA SOLUCIÓN" l1="Cifra el disco" l2="entero." />
      <Stack>
        <Card at={T.usar - 0.1}>
          <Row
            ic={<Img src={staticFile("veracrypt/logo.png")} style={{ width: 44, height: 44 }} />}
            t1="VeraCrypt"
            t2="Código abierto · cifra todo el disco"
            n="OK"
            nColor="#1F8A4C"
          />
        </Card>
        <Card at={T.usar + 0.5}>
          <Dark style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ color: "#888", font: `500 22px ${PM}` }}>sin cifrar  →  cifrado</div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>contraseñas.txt</span>
              <span style={{ color: RED }}>{t > T.usar + 0.9 ? "9f3a c1e0 77b2 04d9" : "........"}</span>
            </div>
          </Dark>
        </Card>
        <Card at={T.pero + 0.05}>
          <div style={{ border: `3px solid ${RED}`, background: "#FAF9F7", padding: "24px 26px", display: "flex", alignItems: "center", gap: 28 }}>
            <KeyCap ch="Ñ" red shake={shake} />
            <div>
              <div style={{ font: `800 54px/1 ${BC}`, textTransform: "uppercase", color: INK }}>Ojo con esta tecla</div>
              <div style={{ font: `500 22px ${PM}`, letterSpacing: 2, color: RED, marginTop: 8, textTransform: "uppercase" }}>Puede dejarte fuera de tu PC</div>
            </div>
          </div>
        </Card>
      </Stack>
    </>
  );
};

const Browser: React.FC<{ url: string; children: React.ReactNode }> = ({ url, children }) => (
  <div style={{ border: "2.5px solid #222", background: "#FAF9F7" }}>
    <div style={{ height: 58, borderBottom: "2.5px solid #222", display: "flex", alignItems: "center", gap: 12, padding: "0 16px", background: "#E4E2DE" }}>
      {["#E0605A", "#E8B44A", "#5DB86A"].map((c) => (
        <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
      ))}
      <div style={{ flex: 1, height: 36, marginLeft: 10, background: "#FAF9F7", border: "2px solid #bbb", borderRadius: 18, font: `500 22px ${PM}`, display: "flex", alignItems: "center", paddingLeft: 16, color: "#111" }}>
        {url}
      </div>
    </div>
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);

const S2: React.FC = () => {
  const { t } = useT();
  const url = "veracrypt.io/en/Downloads.html";
  const typed = url.slice(0, Math.max(0, Math.floor((t - T.bajalo) * 26)));
  const hl = ramp(t, T.io + 0.1, 0.3);
  const w = 900;
  const s = w / 1800;
  return (
    <>
      <Head at={T.s2} label="PASO 1 · SOLO WINDOWS" l1="Bájalo solo de" l2="veracrypt.io" />
      <Stack>
        <Card at={T.s2 + 0.35}>
          <div style={{ position: "relative" }}>
            <Browser url={(t < T.bajalo ? "" : typed) + (Math.floor(t * 3) % 2 === 0 && typed.length < url.length ? "|" : "")}>
              <Img src={staticFile("veracrypt/descargas.png")} style={{ width: w - 5, display: "block" }} />
              {/* recuadro en el instalador de Windows */}
              <div style={{ position: "absolute", left: 600 * s - 12, top: 812 * s - 4, width: 400 * s + 24, height: 40 * s + 4, border: `4px solid ${RED}`, opacity: hl, transform: `scale(${1.15 - 0.15 * hl})` }} />
            </Browser>
            <Tag white style={{ right: -2, top: -48 }}>
              Captura real · web oficial
            </Tag>
          </div>
        </Card>
        <Card at={T.io + 0.15}>
          <Row ic="!" red t1="Webs falsas = instalador trucado" t2="Descarga solo desde la oficial" />
        </Card>
      </Stack>
    </>
  );
};

const S3: React.FC = () => {
  const { t } = useT();
  const sel = t > T.cifrar0;
  const k = ramp(t, T.s3 + 0.2, 0.3);
  return (
    <>
      <Head at={T.s3} label="PASO 2 · EL ASISTENTE" l1="Cifra la partición" l2="del sistema." />
      <Stack>
        <Card at={T.s3 + 0.15}>
          <Dark style={{ padding: 0 }}>
            <div style={{ display: "flex", gap: 34, padding: "16px 26px", borderBottom: "2px solid #333", font: `500 26px ${PM}`, color: "#aaa" }}>
              <span>Volúmenes</span>
              <span style={{ color: "#fff", background: t > T.s3 + 0.1 ? RED : "transparent", padding: "0 10px" }}>Sistema</span>
              <span>Favoritos</span>
              <span>Herramientas</span>
            </div>
            <div style={{ padding: "12px 0", opacity: k }}>
              {["Cifrar partición/unidad del sistema…", "Crear disco de rescate…", "Verificar disco de rescate…"].map((x, i) => (
                <div
                  key={x}
                  style={{
                    padding: "12px 26px",
                    font: `${i === 0 && sel ? 600 : 500} 27px ${PM}`,
                    color: i === 0 && sel ? "#fff" : "#999",
                    background: i === 0 && sel ? "rgba(212,42,47,0.85)" : "transparent",
                  }}
                >
                  {x}
                </div>
              ))}
            </div>
          </Dark>
        </Card>
        <Card at={T.normal - 0.15}>
          <Row ic="01" t1="Tipo de cifrado" t2="El oculto es para otra cosa" n={<span style={{ font: `800 44px ${BC}` }}>NORMAL</span>} />
        </Card>
        <Card at={T.arranque0 - 0.1}>
          <Row ic="02" red t1="Sistemas en el PC" t2="Solo tienes Windows" n={<span style={{ font: `800 44px ${BC}` }}>ARRANQUE SIMPLE</span>} />
        </Card>
      </Stack>
      <div style={{ position: "absolute", left: 90, top: 1250, font: `500 20px ${PM}`, color: "#777", letterSpacing: 1.5, opacity: k }}>MENÚ DE VERACRYPT · ESQUEMA</div>
    </>
  );
};

const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const w = 680;
  const s = w / 442;
  const h1 = ramp(t, T.s4 + 0.4, 0.3);
  const h2 = ramp(t, T.top - 0.2, 0.3);
  const st = t > T.top ? sp(T.top, 260, 12) : 0;
  return (
    <>
      <Head at={T.s4} label="PASO 3 · EL CIFRADO" l1="Deja AES." l2="Nivel top secret." />
      <Stack>
        <Card at={T.s4 + 0.2}>
          <div style={{ position: "relative", width: w, border: "2.5px solid #222", background: "#fff" }}>
            <Img src={staticFile("veracrypt/opciones_aes.jpg")} style={{ width: w - 5, display: "block" }} />
            <div style={{ position: "absolute", left: 13 * s, top: 76 * s, width: 266 * s, height: 24 * s, border: `4px solid ${RED}`, opacity: h1 }} />
            <div style={{ position: "absolute", left: 12 * s, top: 127 * s, width: 98 * s, height: 16 * s, background: "rgba(212,42,47,0.22)", borderBottom: `4px solid ${RED}`, opacity: h2 }} />
            <Tag white style={{ left: w + 20, top: 0 }}>
              Captura real
            </Tag>
          </div>
        </Card>
        <Card at={T.nsa - 0.1}>
          <Row ic="NSA" red t1="AES-256 = información clasificada" t2="Aprobado por la NSA" />
        </Card>
      </Stack>
      <div
        style={{
          position: "absolute",
          right: 88,
          top: 820,
          font: `900 62px/0.9 ${BC}`,
          color: RED,
          border: `6px solid ${RED}`,
          padding: "6px 10px",
          textAlign: "center",
          transform: `rotate(-12deg) scale(${t > T.top ? 1.6 - 0.6 * st : 0})`,
          opacity: t > T.top ? 0.92 : 0,
          background: "rgba(238,236,232,0.6)",
        }}
      >
        TOP
        <br />
        SECRET
      </div>
    </>
  );
};

const S5: React.FC = () => {
  const { t } = useT();
  const k = clamp01((t - (T.s5 + 0.2)) / 1.4);
  // ratón moviéndose al azar
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const u = T.s5 + 0.2 + i * 0.03;
    if (u > t) break;
    pts.push([450 + Math.sin(u * 5.3) * 300 + Math.sin(u * 13.1) * 90, 120 + Math.sin(u * 7.7 + 1) * 70 + Math.cos(u * 17) * 25]);
  }
  const last = pts[pts.length - 1] ?? [450, 120];
  const keyStr = noise(Math.floor(t * 30), 24);
  return (
    <>
      <Head at={T.s5} label="PASO 4 · LA CLAVE" l1="Mueve el ratón." l2="Y crea el rescate." />
      <Stack>
        <Card at={T.s5 + 0.1}>
          <Dark style={{ padding: 0, position: "relative", height: 330 }}>
            <svg width={896} height={250} style={{ position: "absolute", left: 0, top: 0 }}>
              <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={RED} strokeWidth={4} strokeLinejoin="round" opacity={0.85} />
              <path d={`M ${last[0]} ${last[1]} l 0 34 l 9 -8 l 8 17 l 6 -3 l -8 -16 l 12 -1 z`} fill="#fff" stroke="#111" strokeWidth={2} />
            </svg>
            <div style={{ position: "absolute", left: 30, right: 30, bottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", font: `600 22px ${PM}`, color: "#aaa", letterSpacing: 1.5 }}>
                <span>ALEATORIEDAD DEL RATÓN</span>
                <span style={{ color: k >= 1 ? "#5DB86A" : "#aaa" }}>{Math.round(k * 100)} %</span>
              </div>
              <div style={{ height: 14, background: "#333", marginTop: 10 }}>
                <div style={{ height: "100%", width: `${k * 100}%`, background: k >= 1 ? "#5DB86A" : "#ddd" }} />
              </div>
            </div>
          </Dark>
        </Card>
        <Card at={T.clave - 0.05}>
          <Dark style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#aaa", font: `600 22px ${PM}`, letterSpacing: 1.5 }}>CLAVE MAESTRA</span>
            <span style={{ color: "#fff", font: `500 26px ${PM}` }}>{t < T.crea ? keyStr : "•••• •••• •••• •••• ••••"}</span>
          </Dark>
        </Card>
        <Card at={T.crea - 0.05}>
          <Row ic="USB" red t1="USB de rescate" t2="Por si un día falla el arranque" n={"SIN TU CONTRASEÑA\nNO SIRVE DE NADA"} />
        </Card>
      </Stack>
    </>
  );
};

const S6: React.FC = () => {
  const { t } = useT();
  const sw = ramp(t, T.teclado, 0.35);
  const chars = t < T.vente ? Math.min(12, Math.max(0, Math.floor((t - T.esa) * 4))) : Math.min(22, 12 + Math.floor((t - T.vente) * 22));
  return (
    <>
      <Head at={T.s6} label="LO DE LA Ñ" l1="Se teclea antes" l2="de Windows." />
      <Stack gap={20}>
        <Card at={T.esa - 0.1}>
          <Dark style={{ background: "#000", position: "relative" }}>
            <div style={{ color: "#bbb", font: `500 22px ${PM}`, letterSpacing: 1.5 }}>ANTES DE WINDOWS · CARGADOR DE VERACRYPT</div>
            <div style={{ marginTop: 12, font: `500 32px ${PM}`, color: "#fff", display: "flex", alignItems: "center" }}>
              Password: <span style={{ marginLeft: 14, letterSpacing: 3 }}>{"*".repeat(chars)}</span>
              <span style={{ width: 16, height: 32, background: "#fff", marginLeft: 4, opacity: Math.floor(t * 3) % 2 }} />
            </div>
          </Dark>
        </Card>
        <Card at={T.arranque1 - 0.15}>
          <div style={{ border: "2.5px solid #222", background: "#FAF9F7", padding: "22px 26px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <KeyCap ch="Ñ" size={92} />
              <div style={{ font: `600 22px ${PM}`, letterSpacing: 1.5, color: "#555" }}>
                TU TECLADO
                <br />
                ESPAÑOL
              </div>
            </div>
            <div style={{ font: `800 60px ${BC}`, color: RED, opacity: sw }}>→</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: 0.25 + 0.75 * sw }}>
              <div style={{ font: `600 22px ${PM}`, letterSpacing: 1.5, color: RED, textAlign: "right" }}>
                AL ARRANCAR
                <br />
                AMERICANO
              </div>
              <KeyCap ch=";" red size={92} />
            </div>
          </div>
        </Card>
        <Card at={T.sin0 - 0.05}>
          <Row ic="✕" red t1="Sin ñ ni tildes" t2="Ni símbolos raros" />
        </Card>
        <Card at={T.letras - 0.05}>
          <Row ic="✓" t1="Letras, números, - . _" t2="Escríbela a mano, no la pegues" n={t > T.vente ? <span style={{ font: `900 72px/1 ${BC}` }}>{Math.min(20, Math.max(1, Math.floor((t - T.vente) * 34)))}+</span> : ""} />
        </Card>
      </Stack>
    </>
  );
};

const S7: React.FC = () => {
  const { t } = useT();
  const rows: [string, number][] = [
    ["Recuperar contraseña", T.s7 + 0.3],
    ["Soporte de VeraCrypt", T.ni - 0.6],
    ["Tú", T.ni + 0.1],
  ];
  return (
    <>
      <Head at={T.s7} label="Y NO LA OLVIDES" l1="Si la olvidas," l2="no hay plan B." />
      <Stack>
        {rows.map(([x, at], i) => (
          <Card at={at} key={x}>
            <Row ic={`0${i + 1}`} red={i === 2} t1={x} t2="Recuperar tus datos" n={<span style={{ font: `800 44px ${BC}` }}>NO PUEDE</span>} />
          </Card>
        ))}
        <Card at={T.nada - 0.1}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
            <div style={{ font: `900 190px/0.85 ${BC}`, color: RED }}>0</div>
            <div style={{ font: `600 24px ${PM}`, letterSpacing: 2, textTransform: "uppercase", paddingBottom: 14 }}>
              Archivos recuperables
              <br />
              <span style={{ color: "#666" }}>Apúntala en papel, en casa</span>
            </div>
          </div>
        </Card>
      </Stack>
    </>
  );
};

const S8: React.FC = () => {
  const { t } = useT();
  const steps: [string, string, number][] = [
    ["01", "Reinicias", T.s8],
    ["02", "Pasas la prueba", T.pasas],
    ["03", "Se cifra", T.cifra - 0.1],
  ];
  const w = 800;
  return (
    <>
      <Head at={T.s8} label="ÚLTIMO PASO" l1="Prueba y a cifrar" l2="mientras trabajas." />
      <Stack>
        <div style={{ display: "flex", gap: 18 }}>
          {steps.map(([n, x, at], i) => (
            <Card at={at} key={n} style={{ flex: 1 }}>
              <div style={{ border: "2.5px solid #222", background: i === 2 ? RED : "#FAF9F7", color: i === 2 ? "#fff" : INK, padding: "14px 18px", height: 178 }}>
                <div style={{ font: `500 18px ${PM}`, letterSpacing: 2, opacity: 0.7 }}>PASO</div>
                <div style={{ font: `900 76px/1 ${BC}` }}>{n}</div>
                <div style={{ font: `600 20px ${PM}`, letterSpacing: 1, textTransform: "uppercase", marginTop: 6 }}>{x}</div>
              </div>
            </Card>
          ))}
        </div>
        <Card at={T.cifra + 0.25}>
          <div style={{ position: "relative", width: w, border: "2.5px solid #222", background: "#fff" }}>
            <Img src={staticFile("veracrypt/cifrando_sistema.png")} style={{ width: w - 5, display: "block" }} />
            <Tag white style={{ right: -2, bottom: -46 }}>
              Captura real · cifrando el sistema
            </Tag>
          </div>
        </Card>
      </Stack>
    </>
  );
};

const S9: React.FC = () => {
  const { t, frame } = useT();
  const sp = useSp();
  const k = t > T.ruido ? sp(T.ruido, 240, 13) : 0;
  return (
    <>
      <Head at={T.s9} label="AHORA SÍ" l1="Que saquen" l2="el disco." />
      <Stack>
        <Card at={T.s9 + 0.15}>
          <Dark style={{ position: "relative" }}>
            <div style={{ font: `600 20px ${PM}`, letterSpacing: 2, color: RED, marginBottom: 14 }}>DISCO EXTERNO CONECTADO · OTRO PC</div>
            <FileList t={t} at={T.s9 + 0.25} scramble={T.solo2} frame={frame} />
          </Dark>
        </Card>
        <Card at={T.disco1}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ position: "relative", width: 330, height: 130 }}>
              <Disk style={{ left: 0, top: 0 }} />
              <svg width={90} height={100} style={{ position: "absolute", left: 230, top: 14 }}>
                <path d="M22 46 V30 a23 23 0 0 1 46 0 V46" fill="none" stroke={RED} strokeWidth={10} />
                <rect x={8} y={44} width={74} height={54} rx={8} fill={RED} />
                <circle cx={45} cy={68} r={8} fill="#fff" />
              </svg>
            </div>
            <div style={{ font: `600 24px ${PM}`, letterSpacing: 2, textTransform: "uppercase" }}>
              Sin tu contraseña
              <br />
              <span style={{ color: RED }}>no se lee nada</span>
            </div>
          </div>
        </Card>
      </Stack>
      <div style={{ position: "absolute", left: 90, top: 1090, font: `900 200px/0.9 ${BC}`, color: RED, transform: `scale(${t > T.ruido ? 1.4 - 0.4 * k : 0})`, transformOrigin: "left center", opacity: t > T.ruido ? 1 : 0 }}>
        RUIDO.
      </div>
    </>
  );
};

const CTA: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const k1 = sp(T.s10, 200, 16);
  const k2 = t > T.s10 + 0.3 ? sp(T.s10 + 0.3, 240, 13) : 0;
  const k3 = ramp(t, T.guia - 0.2, 0.3);
  return (
    <AbsoluteFill style={{ background: "#0B0D11" }}>
      <Corners dark />
      <div style={{ position: "absolute", left: 90, top: 330, font: `900 190px/0.9 ${BC}`, color: "#fff", opacity: clamp01(k1 * 1.5), transform: `translateY(${(1 - k1) * 40}px)` }}>COMENTA</div>
      <div style={{ position: "absolute", left: 90, top: 520, background: RED, padding: "6px 26px 10px", font: `900 210px/0.95 ${BC}`, color: "#fff", transform: `scale(${0.6 + 0.4 * k2})`, transformOrigin: "left top", opacity: k2 > 0 ? 1 : 0 }}>CIFRAR</div>
      <div style={{ position: "absolute", left: 90, top: 800, font: `500 30px/1.6 ${PM}`, color: "#ddd", opacity: k3 }}>
        Y te paso la guía paso a paso:
        <br />• la contraseña que sí funciona
        <br />• el USB de rescate
        <br />• qué hacer si algo falla
      </div>
    </AbsoluteFill>
  );
};

// ---------- mascota ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: T.s1, g: "wave" },
  { at: T.s1 + 0.9, g: "explain" },
  { at: T.pero, g: "point" },
  { at: T.s2 + 0.2, g: "explain" },
  { at: T.io, g: "point" },
  { at: T.s3 + 0.3, g: "explain" },
  { at: T.normal, g: "point" },
  { at: T.s4 + 0.3, g: "explain" },
  { at: T.top, g: "cheer" },
  { at: T.s5 + 0.3, g: "explain" },
  { at: T.crea, g: "point" },
  { at: T.s6 + 0.3, g: "explain" },
  { at: T.teclado, g: "point" },
  { at: T.letras, g: "explain" },
  { at: T.s7 + 0.1, g: "shrug" },
  { at: T.s8 + 0.2, g: "explain" },
  { at: T.cifra, g: "point" },
  { at: T.s9 + 0.2, g: "explain" },
  { at: T.ruido, g: "cheer" },
  { at: T.s10 + 0.2, g: "wave" },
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
  const cta = t >= T.s10;
  const base = (cta ? 1960 : 2010) + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cta ? 690 - W / 2 : 540 - W / 2, top: base - H, opacity: vis > 0.001 ? 1 : 0 }} />;
};

const SCENES: [number, React.FC][] = [
  [T.s1, S1],
  [T.s2, S2],
  [T.s3, S3],
  [T.s4, S4],
  [T.s5, S5],
  [T.s6, S6],
  [T.s7, S7],
  [T.s8, S8],
  [T.s9, S9],
];

export const VeraReel: React.FC = () => {
  const { t } = useT();
  let Cur: React.FC | null = null;
  let from = 0;
  SCENES.forEach(([at, C]) => {
    if (t >= at - 0.05) {
      Cur = C;
      from = at;
    }
  });
  // transición: barrido corto de papel (sin fantasmas: la escena vieja desaparece de golpe bajo el barrido)
  const wipe = t >= T.s1 - 0.05 && t < T.s10 ? 1 - ramp(t, from - 0.05, 0.22) : 0;
  const fadeEnd = clamp01((t - (DURATION - 0.45)) / 0.45);
  const C = Cur as React.FC | null;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {t < T.s1 - 0.05 ? (
        <Hook />
      ) : t < T.s10 - 0.05 ? (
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
      <Audio src={staticFile("mix/veracrypt.wav")} />
    </AbsoluteFill>
  );
};
