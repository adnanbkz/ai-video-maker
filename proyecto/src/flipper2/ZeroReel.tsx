// Reel 1/2: "¿Para qué sirve de verdad el Flipper Zero?" (2026-11-08). ~86 s, voz Emilio. 2D.
// Mundo visual: pantalla LCD naranja del Flipper (pixel art) + fotos reales en ventanas naranjas; fondos por bloque.
import React from "react";
import { AbsoluteFill, Audio } from "remotion";
import { Timing } from "../kit/motion";
import timingJson from "../fzero.timing.json";
import envJson from "../fzero.env.json";
import {
  Abs, Card, Captions, Check, CommentBar, Cross, DH, DW, DTOP, GRAIN, IGComment, INK, MONO, MONT, ORANGE, ORANGE2, Outro, PIX, Photo, Poll, RED, GREEN, YEL,
  SANS, SideMascot, Side, Skin, Stamp, Waves, Win, clamp01, ease, makeAnchor, ref, ref1, rnd, useDetailX, usePalette, useShow, useSp, useT, G, Img, Easing, staticFile,
} from "./engine";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.0;
import { T, CUTS, END } from "./zeroData";
export { SFX } from "./zeroData";

const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "L" },
  { at: CUTS[0], side: "R" },
  { at: CUTS[1], side: "L" },
  { at: CUTS[2], side: "R" },
  { at: CUTS[3], side: "L" },
];
const GESTS: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.robar, g: "shrug" }, { at: T.entonces, g: "explain" }, { at: T.juguete, g: "point" }, { at: T.cinco, g: "cheer" },
  { at: T.primera, g: "point" }, { at: T.banco, g: "shrug" }, { at: T.segunda, g: "explain" }, { at: T.tercera, g: "point" }, { at: T.apagar, g: "cheer" },
  { at: T.vale, g: "shrug" }, { at: T.cuarta, g: "explain" }, { at: T.modernos, g: "point" }, { at: T.ahi, g: "shrug" }, { at: T.quinta, g: "explain" },
  { at: T.usb, g: "point" }, { at: T.asi, g: "explain" }, { at: T.millon, g: "cheer" }, { at: T.tu, g: "shrug" }, { at: T.comentarios, g: "point" }, { at: T.sigueme, g: "wave" },
];
const HOPS = [T.cinco, T.apagar + 0.6, T.nada, T.millon];
const SKIN: Skin = { bar: ORANGE, barText: "#1B1206", body: "#FFF4E3", border: "#1B1206", font: PIX, radius: 18, shadow: "8px 10px 0 rgba(20,10,0,0.45), 0 20px 50px rgba(0,0,0,0.35)" };

// SFX (los lee tools/mix_fzero.py a través de tools/dump_sfx.ts)

// ---------- fondo: degradado por bloque + píxeles gigantes desenfocados + delfines de píxel ----------
const PALS = [
  ["#2a1240", "#6b2a5e", "#ff8a3d"],
  ["#2b0f1f", "#7a1d2e", "#ff6a3d"],
  ["#0d2a3a", "#145a66", "#2fd0b0"],
  ["#0b1030", "#22307a", "#6a7cff"],
  ["#2a1450", "#9a3f72", "#ffb347"],
];
const PIXELS = Array.from({ length: 22 }).map((_, i) => ({ x: rnd(i) * 1080, y: rnd(i + 40) * 1920, s: 40 + rnd(i + 9) * 110, sp: 8 + rnd(i + 3) * 26, o: 0.08 + rnd(i + 5) * 0.14 }));
const Bg: React.FC = () => {
  const { t, frame } = useT();
  const [a, b, c] = usePalette(PALS, CUTS);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${a} 0%, ${b} 55%, ${c} 100%)` }}>
      <div style={{ position: "absolute", left: 540 - 700 + Math.sin(t * 0.4) * 240, top: 200 + Math.cos(t * 0.3) * 160, width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,160,60,0.22) 0%, transparent 62%)" }} />
      {PIXELS.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: (p.x + Math.sin(t * 0.3 + i) * 40), top: ((p.y - t * p.sp) % 2100 + 2100) % 2100 - 120, width: p.s, height: p.s, background: i % 3 ? "#ffd2a0" : "#fff", opacity: p.o, filter: `blur(${i % 4 === 0 ? 0 : 6}px)`, transform: `rotate(${i % 2 ? 0 : 45}deg)` }} />
      ))}
      {/* rejilla de LCD muy sutil */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)", backgroundSize: "36px 36px", backgroundPosition: `${(t * 12) % 36}px ${(t * 20) % 36}px` }} />
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 71) % 240}px`, opacity: 0.14, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

// ---------- delfín de píxel (dibujo propio) ----------
const DOLPHIN = [
  "......XXXX......",
  "....XXXXXXXX....",
  "...XXXXXXXXXX...",
  "..XXX.XXXXXXXX..",
  "..XXXXXXXXXXXXX.",
  ".XXXXXXXXXXXXXXX",
  "XXXXX..XXXXXXXX.",
  "XX.....XXXXXX...",
  "........XXXX....",
  ".......XXXXXX...",
];
const PixDolphin: React.FC<{ px: number; color?: string }> = ({ px, color = INK }) => (
  <svg width={16 * px} height={10 * px}>
    {DOLPHIN.flatMap((row, y) => row.split("").map((ch, x) => (ch === "X" ? <rect key={`${x}-${y}`} x={x * px} y={y * px} width={px} height={px} fill={color} /> : null)))}
  </svg>
);

// ---------- pantalla LCD del aparato ----------
type Lcd = { at: number; s: string };
const LCDS: Lcd[] = [
  { at: 0, s: "hola" },
  { at: T.cinco - 0.1, s: "menu" },
  { at: T.primera - 0.2, s: "nfc" },
  { at: T.segunda - 0.1, s: "rfid" },
  { at: T.tercera - 0.1, s: "ir" },
  { at: T.cuarta - 0.1, s: "sub" },
  { at: T.quinta - 0.1, s: "bt" },
  { at: T.usb - 0.1, s: "badusb" },
  { at: T.llave - 0.2, s: "u2f" },
  { at: T.pines - 0.1, s: "gpio" },
  { at: T.asi - 0.1, s: "hola" },
];
const MENU = ["Sub-GHz", "125 kHz RFID", "NFC", "Infrared", "Bluetooth"];
const LcdScreen: React.FC = () => {
  const { t } = useT();
  const cur = LCDS.reduce((a, x) => (t >= x.at ? x : a), LCDS[0]);
  const dt = t - cur.at;
  const title = (s: string) => <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 30, borderBottom: `4px solid ${INK}`, paddingBottom: 4, marginBottom: 8 }}>{s}</div>;
  const line = (s: string, size = 26) => <div style={{ fontFamily: PIX, fontSize: size, lineHeight: 1.25 }}>{s}</div>;
  const dots = ".".repeat(1 + (Math.floor(t * 3) % 3));
  let body: React.ReactNode = null;
  if (cur.s === "hola")
    body = (
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: "100%" }}>
        <div style={{ transform: `translateY(${Math.sin(t * 4) * 5}px)` }}>
          <PixDolphin px={9} />
        </div>
        {line(t > T.asi ? "Hola!" : "Hola!", 34)}
      </div>
    );
  if (cur.s === "menu") {
    const sel = Math.min(4, Math.floor(dt / 0.45));
    body = (
      <div>
        {MENU.map((m, i) => (
          <div key={m} style={{ fontFamily: PIX, fontSize: 24, lineHeight: 1.18, background: i === sel ? INK : "transparent", color: i === sel ? ORANGE2 : INK, padding: "0 8px" }}>{m}</div>
        ))}
      </div>
    );
  }
  if (cur.s === "nfc") body = <>{title("NFC")}{line(t > T.banco ? "Banco: no" : `Leyendo${dots}`)}<Bar p={clamp01(dt / 2.2)} /></>;
  if (cur.s === "rfid") body = <>{title("125 kHz RFID")}{line(`Leyendo${dots}`)}<Bar p={clamp01(dt / 2)} /></>;
  if (cur.s === "ir") body = <>{title("Infrared")}{line(t > T.apagar ? "TV: Power" : "Universal")}{line("[ OK ]")}</>;
  if (cur.s === "sub")
    body = (
      <>
        {title("Sub-GHz")}
        {line(t > T.graba ? (t > T.repite ? "> Enviando" : "* REC") : "433.92 MHz")}
        <svg width={250} height={40} style={{ marginTop: 6 }}>
          {Array.from({ length: 25 }).map((_, i) => {
            const h = 6 + Math.abs(Math.sin(t * 9 + i * 0.9) * Math.cos(i * 0.4)) * 30;
            return <rect key={i} x={i * 10} y={40 - h} width={7} height={h} fill={INK} />;
          })}
        </svg>
      </>
    );
  if (cur.s === "bt") body = <>{title("Bluetooth")}{line(`Conectando${dots}`)}{line(t > T.movil ? "Movil: OK" : "")}</>;
  if (cur.s === "badusb") body = <>{title("Bad USB")}{line(t > T.escribe ? "Escribiendo..." : "Teclado USB")}</>;
  if (cur.s === "u2f") body = <>{title("U2F")}{line("Pulsa OK")}{line("para entrar")}</>;
  if (cur.s === "gpio")
    body = (
      <>
        {title("GPIO")}
        <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: (Math.floor(t * 4) + i) % 3 === 0 ? INK : "transparent", border: `3px solid ${INK}` }} />
          ))}
        </div>
      </>
    );
  return <div style={{ position: "absolute", inset: 0, padding: "10px 14px", color: INK, overflow: "hidden" }}>{body}</div>;
};
const Bar: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ marginTop: 10, width: 250, height: 20, border: `4px solid ${INK}` }}>
    <div style={{ width: `${p * 100}%`, height: "100%", background: INK }} />
  </div>
);

// ---------- el Flipper Zero dibujado (pantalla fija de arriba) ----------
const DEV_FROM = T.juguete - 0.15;
const DEV_TO = T.navaja - 0.15;
const Device: React.FC = () => {
  const { t } = useT();
  const s = useShow(DEV_FROM, DEV_TO, "zoom");
  if (!s.vis) return null;
  const press = [T.nfc, T.rfid, T.infra, T.radio, T.bluetooth, T.usb, T.pines].some((p) => t > p && t < p + 0.18);
  const tilt = Math.sin(t * 0.9) * 3;
  // ondas: dónde está "transmitiendo"
  const tx = t > T.primera && t < T.asi;
  return (
    <Abs style={{ left: 540 - 380, top: 300 + Math.sin(t * 1.4) * 8, opacity: s.op, transform: `${s.tr} rotate(${tilt}deg)`, transformOrigin: "50% 50%" }}>
      {tx ? <Waves x={20} y={200} from={T.primera} dir={Math.PI} r={170} color={YEL} /> : null}
      <div style={{ position: "relative", width: 760, height: 380, borderRadius: 120, background: "linear-gradient(170deg, #ffffff 0%, #EDEFF2 60%, #D5D9DE 100%)", border: `7px solid ${INK}`, boxShadow: "0 30px 0 rgba(0,0,0,0.25), 0 40px 80px rgba(0,0,0,0.35)" }}>
        {/* ventana del LCD */}
        <div style={{ position: "absolute", left: 70, top: 64, width: 360, height: 222, borderRadius: 26, background: "#3a3f46", border: `6px solid ${INK}` }}>
          <div style={{ position: "absolute", left: 18, top: 16, right: 18, bottom: 16, background: "linear-gradient(160deg,#FF9A1F,#FF7A00)", borderRadius: 8, overflow: "hidden", boxShadow: "inset 0 0 20px rgba(0,0,0,0.25)" }}>
            <LcdScreen />
          </div>
        </div>
        {/* cruceta naranja */}
        <div style={{ position: "absolute", left: 480, top: 70, width: 190, height: 190, borderRadius: 95, background: `radial-gradient(circle at 40% 35%, ${ORANGE2}, ${ORANGE})`, border: `6px solid ${INK}` }}>
          <div style={{ position: "absolute", left: 55, top: 55, width: 68, height: 68, borderRadius: 34, background: ORANGE, border: `5px solid ${INK}`, transform: `scale(${press ? 0.86 : 1})` }} />
        </div>
        <div style={{ position: "absolute", left: 660, top: 250, width: 62, height: 62, borderRadius: 31, background: ORANGE, border: `5px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 120, top: 308, fontFamily: MONT, fontWeight: 900, fontSize: 40, letterSpacing: 10, color: ORANGE, fontStyle: "italic" }}>FLIPPER</div>
      </div>
    </Abs>
  );
};

// ---------- pantallas de arriba con fotos ----------
const TopPhoto: React.FC<{ from: number; to: number; src: string; title: string; children?: React.ReactNode; pos?: string; enter?: "zoom" | "drop" | "left" | "right" }> = ({ from, to, src, title, children, pos, enter = "drop" }) => {
  const { t } = useT();
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  return (
    <Abs style={{ left: 110, top: 270 + Math.sin(t * 1.3) * 6, opacity: s.op, transform: `${s.tr} rotate(${Math.sin(t * 0.8) * 1.2}deg)` }}>
      <Win skin={SKIN} title={title} w={860} h={440}>
        <Photo src={src} from={from} pos={pos} />
        {children}
      </Win>
    </Abs>
  );
};

// navaja suiza con 5 herramientas que se despliegan
const Knife: React.FC = () => {
  const { t } = useT();
  const s = useShow(T.navaja - 0.15, T.vendido - 0.2, "zoom");
  if (!s.vis) return null;
  const tools = ["NFC", "RFID", "IR", "RADIO", "BT"];
  return (
    <Abs style={{ left: 540 - 380, top: 300, opacity: s.op, transform: s.tr }}>
      <svg width={760} height={420} style={{ overflow: "visible" }}>
        {tools.map((tl, i) => {
          const p = ease(t, T.navaja + 0.15 + i * 0.22, 0.4, Easing.out(Easing.back(1.6)));
          const ang = -150 + i * 30;
          const a = (ang * p * Math.PI) / 180;
          const cx = 380;
          const cy = 290;
          return (
            <g key={tl} transform={`translate(${cx} ${cy}) rotate(${(ang * p)})`}>
              <rect x={0} y={-22} width={260} height={44} rx={22} fill="#D9DEE5" stroke={INK} strokeWidth={6} />
              <text x={150} y={12} textAnchor="middle" fontFamily="Silkscreen" fontWeight={700} fontSize={30} fill={INK} transform={Math.cos(a) < 0 ? `rotate(180 150 0)` : undefined}>{tl}</text>
            </g>
          );
        })}
        <rect x={180} y={240} width={400} height={110} rx={55} fill="#E8232F" stroke={INK} strokeWidth={7} />
        <rect x={355} y={268} width={50} height={54} fill="#fff" />
        <rect x={370} y={253} width={20} height={84} fill="#fff" />
      </svg>
    </Abs>
  );
};

// contador 1.000.000
const Counter: React.FC = () => {
  const { t } = useT();
  const p = ease(t, T.vendido, 1.4, Easing.out(Easing.cubic));
  const n = Math.round(p * 1000000);
  return <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 104, color: INK, textAlign: "center", marginTop: 40 }}>{n.toLocaleString("es-ES")}+</div>;
};

// ---------- dibujos de la zona de detalle ----------
const Box: React.FC<{ x?: number; y?: number; w?: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x = 0, y = 0, w, h, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = INK, size = 34 }) => (
  <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: size, color, textAlign: "center" }}>{children}</div>
);
const Chip: React.FC<{ at: number; label: string; color: string }> = ({ at, label, color }) => {
  const sp = useSp();
  const { t } = useT();
  const p = t >= at ? sp(at, 260, 13) : 0;
  return (
    <div style={{ width: 196, height: 150, borderRadius: 22, background: color, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - p) * 20}deg)`, boxShadow: "6px 6px 0 rgba(0,0,0,0.35)" }}>
      <Label size={34}>{label}</Label>
    </div>
  );
};
const Tile: React.FC<{ at: number; src: string; label?: string; w?: number; h?: number }> = ({ at, src, label, w = 200, h = 200 }) => {
  const sp = useSp();
  const { t } = useT();
  const p = t >= at ? sp(at, 240, 14) : 0;
  return (
    <div style={{ width: w, transform: `scale(${p})`, textAlign: "center" }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: 18, overflow: "hidden", border: `5px solid ${INK}`, boxShadow: "6px 6px 0 rgba(0,0,0,0.3)" }}>
        <Photo src={src} from={at} />
      </div>
      {label ? <div style={{ marginTop: 8 }}><Label size={26}>{label}</Label></div> : null}
    </div>
  );
};
const Badge: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <div style={{ width: 230, height: 300, borderRadius: 22, background: "#fff", border: `6px solid ${INK}`, overflow: "hidden", boxShadow: "6px 6px 0 rgba(0,0,0,0.3)" }}>
    <div style={{ height: 70, background: color }} />
    <div style={{ width: 90, height: 90, borderRadius: 45, background: "#C8D0DA", margin: "24px auto 14px", border: `5px solid ${INK}` }} />
    <Label size={30}>{label}</Label>
  </div>
);
const BankCard: React.FC = () => (
  <div style={{ width: 460, height: 290, borderRadius: 30, background: "linear-gradient(135deg,#1F3B73,#3F6FD8)", border: `6px solid ${INK}`, position: "relative", boxShadow: "8px 8px 0 rgba(0,0,0,0.3)" }}>
    <div style={{ position: "absolute", left: 40, top: 90, width: 90, height: 66, borderRadius: 12, background: "linear-gradient(135deg,#F6D47A,#C9A030)" }} />
    <div style={{ position: "absolute", left: 40, top: 200, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: "#fff", letterSpacing: 3 }}>**** 4821</div>
  </div>
);
const TV: React.FC<{ off: number; w?: number }> = ({ off, w = 520 }) => {
  const { t } = useT();
  const h = w * 0.6;
  const sy = 1 - off * 0.985;
  return (
    <div style={{ width: w, position: "relative" }}>
      <div style={{ width: w, height: h, background: "#111", borderRadius: 18, border: `8px solid ${INK}`, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scaleY(${sy})`, opacity: off >= 1 ? 0 : 1, background: "linear-gradient(180deg,#5DBB4E,#2E8A3A)" }}>
          {/* campo de fútbol */}
          <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 5, background: "#fff", opacity: 0.8 }} />
          <div style={{ position: "absolute", left: w / 2 - 70, top: h / 2 - 70, width: 120, height: 120, borderRadius: 70, border: "5px solid rgba(255,255,255,0.8)" }} />
          <div style={{ position: "absolute", left: 80 + ((t * 120) % (w - 160)), top: h / 2 + Math.sin(t * 5) * 60, width: 26, height: 26, borderRadius: 13, background: "#fff" }} />
        </div>
      </div>
      <div style={{ width: 120, height: 40, background: INK, margin: "0 auto", borderRadius: "0 0 10px 10px" }} />
    </div>
  );
};
const Garage: React.FC<{ open: number; w?: number }> = ({ open, w = 330 }) => (
  <svg width={w} height={w * 0.9} viewBox="0 0 330 300">
    <polygon points="10,110 165,20 320,110" fill="#B5543C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={30} y={108} width={270} height={182} fill="#F2E6D3" stroke={INK} strokeWidth={7} />
    <rect x={62} y={140} width={206} height={150} fill="#2a2f3a" />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={62} y={140 + i * 25 - open * 150} width={206} height={25} fill="#D8DEE6" stroke={INK} strokeWidth={4} style={{ display: 140 + i * 25 - open * 150 < 138 ? "none" : undefined }} />
    ))}
  </svg>
);
const Barrier: React.FC<{ up: number }> = ({ up }) => (
  <svg width={300} height={240} viewBox="0 0 300 240">
    <rect x={30} y={120} width={44} height={110} fill="#E8E8E8" stroke={INK} strokeWidth={6} />
    <g transform={`rotate(${-up * 80} 52 128)`}>
      <rect x={52} y={116} width={240} height={24} fill="#fff" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={80 + i * 56} y={119} width={28} height={18} fill={RED} />)}
    </g>
  </svg>
);
const Phone: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div style={{ width: 240, height: 440, borderRadius: 40, background: "#15181f", border: `7px solid ${INK}`, padding: 14, boxSizing: "border-box", boxShadow: "8px 8px 0 rgba(0,0,0,0.3)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "linear-gradient(180deg,#FFF4E3,#FFD9A8)", position: "relative", overflow: "hidden" }}>{children}</div>
  </div>
);
const BtIcon: React.FC<{ s: number; color?: string }> = ({ s, color = "#1E6FFF" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <circle cx={12} cy={12} r={12} fill={color} />
    <path d="M8 8l8 8-4 3V5l4 3-8 8" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);
const SecKey: React.FC = () => (
  <svg width={360} height={200} viewBox="0 0 360 200">
    <rect x={20} y={50} width={250} height={100} rx={30} fill="#2B2F36" stroke={INK} strokeWidth={7} />
    <circle cx={90} cy={100} r={26} fill={YEL} stroke={INK} strokeWidth={5} />
    <rect x={268} y={72} width={70} height={56} rx={6} fill="#C9CED6" stroke={INK} strokeWidth={6} />
  </svg>
);
const Lock: React.FC<{ s: number; open?: boolean }> = ({ s, open }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d={open ? "M30 45 V30 a20 20 0 0 1 40 0" : "M30 45 V30 a20 20 0 0 1 40 0 V45"} fill="none" stroke={INK} strokeWidth={9} />
    <rect x={18} y={44} width={64} height={48} rx={10} fill={YEL} stroke={INK} strokeWidth={7} />
  </svg>
);
const Warn: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <polygon points="50,6 96,90 4,90" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={45} y={34} width={10} height={32} fill={INK} />
    <rect x={45} y={72} width={10} height={10} fill={INK} />
  </svg>
);
const Car: React.FC<{ w?: number }> = ({ w = 420 }) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 420 210">
    <path d="M40 150 L60 95 Q75 60 120 58 L280 58 Q320 60 345 95 L385 150 Z" fill="#3E7BFA" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M110 70 L300 70 L330 110 L85 110 Z" fill="#BFE3FF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={25} y={140} width={370} height={40} rx={18} fill="#2F5FD0" stroke={INK} strokeWidth={8} />
    <circle cx={110} cy={185} r={26} fill="#222" stroke={INK} strokeWidth={6} />
    <circle cx={310} cy={185} r={26} fill="#222" stroke={INK} strokeWidth={6} />
  </svg>
);

const Wave: React.FC<{ from: number; w: number; h: number; color?: string; frozen?: boolean }> = ({ from, w, h, color = ORANGE, frozen }) => {
  const { t } = useT();
  const n = 40;
  const tt = frozen ? from : t;
  return (
    <svg width={w} height={h}>
      {Array.from({ length: n }).map((_, i) => {
        const v = Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31 + 1)) * 0.8 + 0.2;
        const shown = clamp01((tt - from) * 25 - i);
        const hh = v * h * shown;
        return <rect key={i} x={i * (w / n)} y={(h - hh) / 2} width={w / n - 4} height={hh} fill={color} rx={2} />;
      })}
    </svg>
  );
};

// ---------- escenas de detalle ----------
const Free: React.FC<{ from: number; to: number; enter?: "spring" | "zoom" | "left" | "right" | "up" | "drop"; children: React.ReactNode }> = ({ from, to, enter = "spring", children }) => {
  const { t } = useT();
  const dx = useDetailX(SIDES);
  const s = useShow(from, to, enter);
  if (!s.vis) return null;
  return <Abs style={{ left: dx, top: DTOP + Math.sin(t * 1.5 + from) * 5, width: DW, height: DH, opacity: s.op, transform: s.tr }}>{children}</Abs>;
};

const Scenes: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  // contadores de código variable
  const roll = (seed: number) => Array.from({ length: 8 }).map((_, i) => (rnd(Math.floor(t * 2.5) * 13 + i + seed) > 0.5 ? "1" : "0")).join("");
  return (
    <>
      {/* BLOQUE 1: comentarios (gancho) */}
      <Free from={T.muchos - 0.1} to={T.robar - 0.25} enter="up">
        <Box x={30} y={20}>
          <IGComment at={T.muchos} user="maria.tech" text="¿Para qué sirve exactamente?" hue={330} />
          <IGComment at={T.sirve} user="dani_rdz" text="¿Y el Zero qué hace?" hue={200} />
          <IGComment at={T.zero1} user="lucas.hk" text="¿Sirve para robar coches?" hue={30} />
        </Box>
      </Free>
      <Card from={T.robar - 0.25} to={CUTS[0]} sides={SIDES} skin={SKIN} title="¿Robar coches?" enter="zoom">
        <Photo src={ref("carkey.jpg")} from={T.robar} />
        <Stamp at={T.robar + 0.15} text="NO" x={DW / 2} y={DH / 2 - 30} size={120} />
      </Card>

      {/* BLOQUE 2 */}
      <Card from={CUTS[0] + 0.15} to={T.juguete - 0.2} sides={SIDES} skin={SKIN} title="Canadá · 2024" enter="right" bodyBg="#2b1018">
        <Box x={0} y={30} w={DW - 10}>
          <div style={{ display: "flex", justifyContent: "center" }}><Car w={420} /></div>
          <div style={{ marginTop: 26 }}><Label color="#fff" size={36}>robos de coches</Label></div>
        </Box>
        {Math.floor(t * 4) % 2 ? <Box x={DW / 2 - 40} y={6} w={80} h={30} style={{ background: RED, borderRadius: 12, boxShadow: `0 0 40px ${RED}` }} /> : null}
      </Card>
      <Card from={T.juguete - 0.15} to={T.cinco - 0.2} sides={SIDES} skin={SKIN} title="¿Un juguete?" enter="zoom" bodyBg="#FF9A1F">
        <Box x={0} y={60} w={DW - 10} style={{ display: "flex", justifyContent: "center", transform: `translateY(${Math.sin(t * 5) * 14}px) rotate(${Math.sin(t * 3) * 4}deg)` }}>
          <PixDolphin px={26} />
        </Box>
      </Card>
      <Free from={T.cinco - 0.15} to={T.aparatos - 0.25} enter="spring">
        <Box x={10} y={20} w={DW - 20} style={{ display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center" }}>
          <Chip at={T.cinco + 0.0} label="NFC" color="#FFD9A8" />
          <Chip at={T.cinco + 0.25} label="RFID" color="#FFC7D9" />
          <Chip at={T.cinco + 0.5} label="IR" color="#FFB0A0" />
          <Chip at={T.cinco + 0.75} label="RADIO" color="#B8D8FF" />
          <Chip at={T.cinco + 1.0} label="BT" color="#B9F2D0" />
        </Box>
        <Box x={0} y={380} w={DW}><Label color="#fff" size={40}>sin cables</Label></Box>
      </Free>
      <Free from={T.aparatos - 0.2} to={CUTS[1]} enter="up">
        <Box x={10} y={40} w={DW - 20} style={{ display: "flex", gap: 20, justifyContent: "center" }}>
          <Tile at={T.aparatos - 0.1} src={ref("oyster.jpg")} />
          <Tile at={T.aparatos + 0.3} src={ref("fob.jpg")} />
          <Tile at={T.aparatos + 0.7} src={ref("remote.jpg")} />
        </Box>
        <Box x={0} y={300} w={DW}><Label color="#fff" size={40}>en tu casa</Label></Box>
      </Free>

      {/* BLOQUE 3: NFC, RFID, IR */}
      <Card from={T.primera - 0.1} to={T.oficina - 0.6} sides={SIDES} skin={SKIN} title="NFC · 13,56 MHz" enter="left">
        <Photo src={ref("oyster.jpg")} from={T.primera} />
        <Waves x={DW / 2} y={DH / 2 - 20} from={T.tarjetas} color={YEL} r={200} />
      </Card>
      <Free from={T.oficina - 0.6} to={T.banco - 0.4} enter="spring">
        <Box x={40} y={30} w={DW - 80} style={{ display: "flex", gap: 60, justifyContent: "center" }}>
          <div style={{ position: "relative" }}><Badge color="#3F6FD8" label="OFICINA" /><Check at={T.oficina + 0.2} size={84} x={200} y={20} /></div>
          <div style={{ position: "relative" }}><Badge color="#E8232F" label="GIMNASIO" /><Check at={T.gimnasio + 0.2} size={84} x={200} y={20} /></div>
        </Box>
      </Free>
      <Free from={T.banco - 0.4} to={T.segunda - 0.2} enter="zoom">
        <Box x={DW / 2 - 230} y={80}><BankCard /></Box>
        <Cross at={T.banco + 0.1} size={300} x={DW / 2} y={225} />
      </Free>
      <Card from={T.segunda - 0.1} to={T.tercera - 0.3} sides={SIDES} skin={SKIN} title="RFID · 125 kHz" enter="right">
        <Photo src={ref("fob.jpg")} from={T.segunda} pos="50% 30%" />
        <Waves x={DW / 2} y={DH / 2 - 40} from={T.rfid} color={YEL} r={180} />
      </Card>
      <Card from={T.tercera - 0.25} to={T.apagar - 0.35} sides={SIDES} skin={SKIN} title="Infrarrojos" enter="left">
        <Photo src={ref("remote.jpg")} from={T.tercera} />
        <Waves x={DW / 2} y={40} from={T.mando} color={RED} r={200} dir={-Math.PI / 2} />
      </Card>
      <Free from={T.apagar - 0.35} to={CUTS[2]} enter="zoom">
        <Box x={DW / 2 - 260} y={40}><TV off={ease(t, T.bar, 0.3)} /></Box>
        <Box x={0} y={420} w={DW}><Label color="#fff" size={40}>la tele del bar</Label></Box>
      </Free>

      {/* BLOQUE 4: Sub-GHz y extras */}
      <Free from={CUTS[2] + 0.1} to={T.cuarta - 0.1} enter="right">
        <Box x={DW / 2 - 210} y={70}><Car w={420} /></Box>
        <Box x={0} y={320} w={DW}><Label color="#fff" size={110}>?</Label></Box>
      </Free>
      <Card from={T.cuarta - 0.05} to={T.graba - 0.2} sides={SIDES} skin={SKIN} title="Sub-GHz" enter="left" bodyBg="#E9EEF7">
        <Box x={30} y={60}><Garage open={0.5 + 0.5 * Math.sin(Math.max(0, t - T.garaje) * 3 - Math.PI / 2)} /></Box>
        <Box x={360} y={140}><Barrier up={t > T.barreras ? 0.5 + 0.5 * Math.sin((t - T.barreras) * 3 - Math.PI / 2) : 0} /></Box>
      </Card>
      <Card from={T.graba - 0.15} to={T.pero2 - 0.2} sides={SIDES} skin={SKIN} title={t > T.repite ? "Repetir" : "Grabar"} enter="zoom" bodyBg="#1B1F2A">
        <Box x={40} y={40}>
          <div style={{ fontFamily: PIX, fontSize: 34, color: t > T.repite ? GREEN : RED }}>{t > T.repite ? "▶ ENVIAR" : "● REC"}</div>
        </Box>
        <Box x={40} y={110}><Wave from={T.graba} w={DW - 90} h={120} /></Box>
        {t > T.fijo - 0.2 ? (
          <Box x={30} y={300} w={DW - 70} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#fff" }}>
            <span>1011 0110</span><span style={{ color: GREEN }}>=</span><span>1011 0110</span>
          </Box>
        ) : null}
      </Card>
      <Card from={T.pero2 - 0.15} to={T.quinta - 0.2} sides={SIDES} skin={SKIN} title="Código que cambia" enter="right">
        <Photo src={ref("carkey.jpg")} from={T.pero2} />
        <Box x={0} y={DH - 160} w={DW - 10} h={110} style={{ background: "rgba(20,20,30,0.82)", display: "flex", alignItems: "center", justifyContent: "center", gap: 24, fontFamily: MONO, fontWeight: 800, fontSize: 46, color: YEL }}>
          <span>{t > T.cambian ? roll(1) : "1011 0110"}</span>
        </Box>
        <Stamp at={T.nada - 0.1} text="NADA" x={DW / 2} y={DH / 2 - 60} size={110} />
      </Card>
      <Free from={T.quinta - 0.15} to={T.usb - 0.25} enter="up">
        <Box x={DW / 2 - 120} y={20}>
          <Phone>
            <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}><BtIcon s={110} /></div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 220, fontFamily: PIX, fontWeight: 700, fontSize: 26, textAlign: "center", color: INK }}>{t > T.movil ? "Conectado" : "Buscando..."}</div>
          </Phone>
        </Box>
        <Waves x={DW / 2 - 200} y={200} from={T.bluetooth} color="#5AA2FF" r={150} />
      </Free>
      <Card from={T.usb - 0.2} to={T.tambien - 0.2} sides={SIDES} skin={SKIN} title="Teclado USB" enter="left" bodyBg="#10141c">
        <Box x={0} y={0} w={DW - 10} h={250}><Photo src={ref("keyboard.jpg")} from={T.usb} pos="50% 75%" /></Box>
        <Box x={30} y={280} style={{ fontFamily: MONO, fontSize: 40, color: GREEN, whiteSpace: "pre" }}>
          {"> " + "hola, escribo solo".slice(0, Math.max(0, Math.floor((t - T.escribe) * 16)))}
          <span style={{ opacity: Math.floor(t * 2) % 2 ? 1 : 0 }}>█</span>
        </Box>
      </Card>
      <Free from={T.tambien - 0.15} to={T.pines - 0.25} enter="zoom">
        <Box x={DW / 2 - 180} y={60}><SecKey /></Box>
        <Box x={DW / 2 - 60} y={270}><Lock s={120} open={t > T.cuentas + 0.2} /></Box>
        <Check at={T.cuentas + 0.2} size={90} x={DW / 2 + 110} y={300} />
      </Free>
      <Card from={T.pines - 0.2} to={CUTS[3]} sides={SIDES} skin={SKIN} title="GPIO" enter="right">
        <Photo src={ref("gpio.jpg")} from={T.pines} />
        <div style={{ position: "absolute", left: 470, top: 120, width: 40, height: 40, borderRadius: 20, background: Math.floor(t * 4) % 2 ? "#7CFF7C" : "#1d5e1d", boxShadow: Math.floor(t * 4) % 2 ? "0 0 40px #7CFF7C" : "none", border: `4px solid ${INK}` }} />
      </Card>

      {/* BLOQUE 5 */}
      <Free from={CUTS[3] + 0.1} to={T.navaja - 0.2} enter="zoom">
        <Box x={DW / 2 - 130} y={40}><Warn s={260} /></Box>
        <Cross at={T.arma} size={320} x={DW / 2} y={170} />
        <Box x={0} y={360} w={DW}><Label color="#fff" size={44}>no es un arma</Label></Box>
      </Free>
      <Free from={T.navaja - 0.1} to={T.aprender - 0.2} enter="spring">
        <Box x={10} y={40} w={DW - 20} style={{ display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "center" }}>
          <Tile at={T.entender} src={ref("oyster.jpg")} w={150} h={150} />
          <Tile at={T.entender + 0.2} src={ref("fob.jpg")} w={150} h={150} />
          <Tile at={T.entender + 0.4} src={ref("remote.jpg")} w={150} h={150} />
          <Tile at={T.entender + 0.6} src={ref("carkey.jpg")} w={150} h={150} />
        </Box>
        <Box x={0} y={250} w={DW}><Label color="#fff" size={40}>cómo hablan</Label></Box>
      </Free>
      <Free from={T.aprender - 0.15} to={T.vendido - 0.2} enter="up">
        <Box x={20} y={20} w={DW - 40} style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "center" }}>
          {[["aprender", T.aprender, "#FFD9A8"], ["probar", T.probar, "#B9F2D0"], ["cacharrear", T.cacharrear, "#B8D8FF"]].map(([w, at, c]) => {
            const p = t >= (at as number) ? sp(at as number, 240, 14) : 0;
            return (
              <div key={w as string} style={{ width: 520, height: 120, borderRadius: 26, background: c as string, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${(1 - p) * 700}px)`, boxShadow: "6px 6px 0 rgba(0,0,0,0.3)" }}>
                <Label size={44}>{(w as string).toUpperCase()}</Label>
              </div>
            );
          })}
        </Box>
      </Free>
      <Card from={T.vendido - 0.15} to={T.tu - 0.2} sides={SIDES} skin={SKIN} title="Vendidos" enter="zoom">
        <Box x={0} y={0} w={DW - 10} h={230}><Photo src={ref("z_flickr.jpg")} from={T.vendido} /></Box>
        <Box x={0} y={250} w={DW - 10}><Counter /></Box>
      </Card>
      <Free from={T.tu - 0.15} to={T.comentarios - 0.4} enter="spring">
        <Box x={40} y={40}><Poll at={T.tu} q="¿Te lo comprarías?" a="Para aprender" b="Me daría miedo" pickAt={T.miedo} /></Box>
      </Free>
      <Free from={T.comentarios - 0.35} to={END} enter="up">
        <Box x={30} y={120}><CommentBar at={T.comentarios} text="Yo lo usaría para..." /></Box>
      </Free>
    </>
  );
};

// pantalla de arriba
const Top: React.FC = () => (
  <>
    <TopPhoto from={-0.4} to={CUTS[0]} src={ref("z_wiki.jpg")} title="Flipper Zero" enter="zoom" />
    <TopPhoto from={CUTS[0] + 0.05} to={DEV_FROM} src={ref("canada.jpg")} title="Canadá" enter="left" pos="50% 40%">
      <Stamp at={T.prohibirlo + 0.1} text="¿PROHIBIDO?" x={430} y={200} size={80} />
    </TopPhoto>
    <Device />
    <Knife />
    <TopPhoto from={T.vendido - 0.2} to={T.one2 - 0.25} src={ref1("zero_photo.jpg")} title="Flipper Zero" enter="drop" />
    <TopPhoto from={T.one2 - 0.2} to={END} src={ref1("one_front.png")} title="Parte 2: Flipper One" enter="right" />
  </>
);

export const SHAKES = [T.robar + 0.15, T.prohibirlo + 0.1, T.bar, T.nada - 0.1, T.millon];

export const ZeroReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.08), clamp01((DURATION + 0.3 - t) / 0.4));
  const shakeAt = SHAKES.find((s) => t > s && t < s + 0.35);
  const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.35) * 14 : 0;
  const kick = CUTS.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c - 0.1) / 0.35) * 0.04, 0);
  const cam = `scale(${1.0 + Math.sin(t * 0.8) * 0.008 + kick}) rotate(${Math.sin(t * 0.55) * 0.4}deg)`;
  const flash = CUTS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  return (
    <AbsoluteFill style={{ background: "#2a1240", overflow: "hidden" }}>
      <Bg />
      <AbsoluteFill style={{ transform: `${cam}${sh ? ` translate(${Math.sin(t * 90) * sh}px, ${Math.cos(t * 77) * sh}px)` : ""}` }}>
        {t < END ? <Top /> : null}
        {t < END ? <Scenes /> : null}
        <Outro at={T.sigueme + 0.15} />
      </AbsoluteFill>
      <SideMascot sides={SIDES} gests={GESTS} env={ENV} hops={HOPS} enterAt={T.muchos + 0.2} until={DURATION + 1} />
      <Captions words={timing.words} sides={SIDES} hideAfter={END - 0.1} hookUntil={T.muchos + 0.4} keys={["flipper", "zero", "robar", "coches", "canada", "prohibirlo", "delfin", "cinco", "nfc", "rfid", "infrarrojos", "tele", "subgiga", "garaje", "fijo", "modernos", "nada", "bluetooth", "usb", "teclado", "llave", "pines", "arma", "navaja", "suiza", "aprender", "millon", "comentarios", "one"]} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(10,0,20,0.5))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.12})`, pointerEvents: "none" }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/fzero.wav")} />}
    </AbsoluteFill>
  );
};
