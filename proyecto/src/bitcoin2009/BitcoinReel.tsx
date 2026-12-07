// "What if you bought Bitcoin in 2009?" — primer reel en formato HISTORIA (inglés, 2026-11-06).
// Referencia DfXBfe1O2Kt. Sin mascota (excepción de Adnan). Fondos ilustrados generados en local (Stable Diffusion LCM)
// + personajes y objetos dibujados en SVG y animados por partes. Todo anclado a la transcripción palabra a palabra.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { makeA, useT, ease, clamp01, useSp, Timing, Word } from "../kit/motion";
import timingJson from "./timing.json";
import { Boy } from "./Boy";
import { Coin, Calendar, AlarmClock, Wallet, Laptop, FbPost, PhoneInHand, Bubble, PizzaBox, TrashBin, FONT, OL, GOLD, GOLD_L } from "./Props";

// --- tiempos ---
const raw = timingJson as Timing;
const fixWords = (ws: Word[]) => {
  const out: Word[] = [];
  for (const w of ws) {
    if (w.w.startsWith("-") && out.length) {
      const p = out[out.length - 1];
      out[out.length - 1] = { ...p, w: p.w + w.w, end: w.end };
    } else out.push(w);
  }
  return out;
};
export const timing: Timing = { ...raw, words: fixWords(raw.words) };
const A = makeA(timing.words);
export const bitcoinDur = timing.duration;
export const bitcoinTail = 1.2;

const W = 1080;
const H = 1920;
const YELLOW = "#F6C21C";
const YELLOW_D = "#D49A06";
const GREEN = "#2FA44F";
const GREEN_D = "#1E7A37";

// --- piezas de escena ---
const Bg: React.FC<{ name: string; lt: number; dur: number; z0?: number; z1?: number; x0?: number; x1?: number; y0?: number; y1?: number; blur?: number; bright?: number; sat?: number; hue?: number }> = ({
  name, lt, dur, z0 = 1.04, z1 = 1.14, x0 = 0, x1 = 0, y0 = 0, y1 = 0, blur = 0, bright = 1, sat = 1.3, hue = 0,
}) => {
  const p = interpolate(lt, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const z = z0 + (z1 - z0) * p;
  const x = x0 + (x1 - x0) * p;
  const y = y0 + (y1 - y0) * p;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(`bitcoin2009/${name}.jpg`)}
        style={{
          position: "absolute",
          left: (W - 1280) / 2,
          top: 0,
          width: 1280,
          height: 1920,
          transform: `translate(${x}px, ${y}px) scale(${z})`,
          filter: `saturate(${sat}) contrast(1.12) brightness(${bright}) hue-rotate(${hue}deg)${blur ? ` blur(${blur}px)` : ""}`,
        }}
      />
    </AbsoluteFill>
  );
};

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Rain: React.FC<{ t: number; n?: number; op?: number }> = ({ t, n = 90, op = 0.5 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }).map((_, i) => {
      const sp = 1500 + rnd(i) * 900;
      const len = 40 + rnd(i + 9) * 50;
      const x = rnd(i + 3) * (W + 300) - 150;
      const y = ((rnd(i + 5) * (H + 200) + t * sp) % (H + 200)) - 100;
      return <line key={i} x1={x} y1={y} x2={x - len * 0.2} y2={y + len} stroke="#DDE8FF" strokeWidth={2 + rnd(i + 7) * 2} opacity={op * (0.4 + rnd(i + 2) * 0.6)} strokeLinecap="round" />;
    })}
  </svg>
);

const Leaves: React.FC<{ t: number; n?: number }> = ({ t, n = 26 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }).map((_, i) => {
      const sp = 120 + rnd(i) * 160;
      const x = rnd(i + 3) * W + Math.sin(t * (1 + rnd(i + 4)) + i) * 60;
      const y = ((rnd(i + 5) * (H + 200) + t * sp) % (H + 200)) - 100;
      const s = 0.6 + rnd(i + 8) * 0.9;
      const c = ["#E8762B", "#D9452B", "#F2B134", "#C9581F"][i % 4];
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${t * 90 * (rnd(i + 1) - 0.5) * 2 + i * 40}) scale(${s} ${s * Math.abs(Math.cos(t * 2 + i))})`}>
          <path d="M 0 -18 Q 14 -6 0 18 Q -14 -6 0 -18 Z" fill={c} stroke="#5A2A10" strokeWidth={2} />
        </g>
      );
    })}
  </svg>
);

const Dust: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 50 }).map((_, i) => {
      const x = rnd(i) * W + Math.sin(t * 0.5 + i) * 40;
      const y = rnd(i + 1) * H + Math.cos(t * 0.4 + i) * 40 - t * 10;
      return <circle key={i} cx={x} cy={((y % H) + H) % H} r={1.5 + rnd(i + 2) * 3} fill="#FFE9B8" opacity={0.25 + 0.5 * Math.abs(Math.sin(t + i))} />;
    })}
  </svg>
);

const Defs = () => (
  <defs>
    <filter id="blur30" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="30" />
    </filter>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity="0.45" />
    </filter>
  </defs>
);

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    <Defs />
    {children}
  </svg>
);

const BigText: React.FC<{ x: number; y: number; size: number; p: number; color?: string; children: React.ReactNode; rot?: number }> = ({ x, y, size, p, color = "#fff", children, rot = 0 }) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontFamily={FONT}
    fontWeight={900}
    fontSize={size}
    fill={color}
    stroke={OL}
    strokeWidth={size * 0.12}
    paintOrder="stroke"
    strokeLinejoin="round"
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${p}) translate(${-x} ${-y})`}
    opacity={clamp01(p * 2)}
  >
    {children}
  </text>
);

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

// --- escenas (lt = tiempo local, T = tiempo global) ---
type SP = { lt: number; T: number; dur: number };

const S_Hook: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const rew = ease(T, A("let's") - 0.1, 0.9, Easing.inOut(Easing.cubic));
  const year = Math.round(2026 - 17 * rew);
  const shake = rew > 0 && rew < 1 ? Math.sin(T * 70) * 8 : 0;
  return (
    <AbsoluteFill>
      <Bg name="bg_bedroom_night" lt={lt} dur={dur} z0={1.25} z1={1.1} blur={10} bright={0.6} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,170,40,0.25), rgba(0,0,0,0.55) 70%)" }} />
      {rew > 0 && rew < 1 ? (
        <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 3px, transparent 3px 14px)`, transform: `translateY(${(T * 900) % 14}px)` }} />
      ) : null}
      <Stage>
        <g transform={`translate(${shake} 0)`}>
          <Coin x={540} y={900} r={250 * sp(0.05, 120, 12)} spin={T * (2 + rew * 14)} glow={1} />
          <BigText x={540} y={1240} size={170} p={sp(A("2009?|2009") - 0.2, 200, 12)} color={GOLD_L}>
            {String(year)}
          </BigText>
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

const S_Wake: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tw = A("wake");
  const pull = ease(T, tw - 0.3, 1.2, Easing.inOut(Easing.cubic));
  // cámara: empieza cerca del calendario y se abre para ver al chico
  const cam = { s: 1.7 - 0.7 * pull, x: -460 * (1 - pull), y: 450 * (1 - pull) };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, transformOrigin: "50% 40%" }}>
        <Bg name="bg_bedroom_day" lt={lt} dur={dur} z0={1.05} z1={1.1} bright={0.95} />
        <Stage>
          <g transform={`translate(810 520) rotate(${4 - 4 * sp(A("october"), 160, 9)})`}>
            <Calendar x={0} y={0} s={0.75 * sp(A("october") - 0.05, 180, 10)} />
          </g>
          <Boy t={T} x={430} y={1560} s={1.18} mood="sleepy" pose={T > tw + 0.2 ? "stretch" : "stand"} seed={1} />
        </Stage>
      </AbsoluteFill>
      <Rain t={T} n={50} op={0.25} />
    </AbsoluteFill>
  );
};

const S_Clock: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const flash = Math.max(0, 1 - Math.abs(T - (A("gray") + 0.15)) * 6);
  return (
    <AbsoluteFill>
      <Bg name="bg_window_rain" lt={lt} dur={dur} z0={1.08} z1={1.18} bright={0.85 + flash * 0.6} sat={1.1} />
      <Rain t={T} n={120} op={0.55} />
      <Stage>
        <AlarmClock x={540} y={1180} s={1.25 * sp(0, 200, 11)} t={T} ring />
      </Stage>
    </AbsoluteFill>
  );
};

const S_Stairs: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tw = A("wallet");
  const walkX = interpolate(lt, [0, dur], [760, 360]);
  const walkY = interpolate(lt, [0, dur], [1380, 1560]);
  const wp = sp(tw, 220, 10);
  return (
    <AbsoluteFill>
      <Bg name="bg_stairs" lt={lt} dur={dur} z0={1.12} z1={1.22} x0={40} x1={-40} bright={0.98} />
      <Stage>
        <Boy t={T} x={walkX} y={walkY} s={1.1} mood="neutral" pose="walk" look={-0.6} seed={2} />
        {wp > 0.01 ? (
          <g transform={`translate(${walkX + 75} ${walkY - 300}) scale(${0.32 * wp}) rotate(-10)`}>
            <Wallet x={0} y={0} />
          </g>
        ) : null}
      </Stage>
    </AbsoluteFill>
  );
};

const S_Phone: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tin = sp(0, 120, 14);
  const scroll = interpolate(T, [A("scroll"), A("post") - 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const hl = ease(T, A("post"), 0.3);
  const zoom = ease(T, A("strange"), 0.6);
  const reveal = ease(T, A("bitcoin", 1) - 0.05, 0.5);
  return (
    <AbsoluteFill>
      <Bg name="bg_kitchen" lt={lt} dur={dur} z0={1.15} z1={1.25} blur={8} bright={0.85} />
      <Stage>
        <g transform={`translate(540 ${1950 - 900 * tin}) scale(${1.05 + zoom * 0.35}) translate(0 ${zoom * 40})`}>
          <PhoneInHand x={0} y={0} s={1}>
            <rect x={-222} y={-360} width={444} height={70} fill="#3B5998" />
            <text x={-200} y={-312} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">
              facebook
            </text>
            <g transform={`translate(0 ${1300 - scroll * 1160})`}>
              {[-1580, -1100, -620].map((yy, k) => (
                <g key={k} transform={`translate(0 ${yy})`}>
                  <rect x={-200} y={-180} width={400} height={400} rx={12} fill="#fff" />
                  <rect x={-180} y={-160} width={50} height={50} rx={6} fill="#C3CCE0" />
                  <rect x={-116} y={-150} width={150} height={14} rx={4} fill="#3B5998" />
                  <rect x={-180} y={-90} width={360} height={12} rx={4} fill="#C9CED8" />
                  <rect x={-180} y={-66} width={280} height={12} rx={4} fill="#C9CED8" />
                  <rect x={-180} y={-36} width={360} height={220} rx={8} fill={["#E7DCCB", "#D7E6CF", "#DCE3F2"][k]} />
                </g>
              ))}
              <FbPost x={0} y={-100} s={0.78} reveal={reveal} t={T} hl={hl} />
            </g>
          </PhoneInHand>
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

const Table: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-20} y={y} width={W + 40} height={H - y + 20} fill="#8A5A36" stroke={OL} strokeWidth={8} />
    <rect x={-20} y={y} width={W + 40} height={40} fill="#A06C42" stroke={OL} strokeWidth={8} />
    <rect x={180} y={y - 6} width={300} height={36} rx={6} fill="#2F4A8C" stroke={OL} strokeWidth={5} />
    <ellipse cx={330} cy={y + 4} rx={120} ry={26} fill="#fff" stroke={OL} strokeWidth={6} />
    <path d={`M 270 ${y - 20} L 380 ${y - 24} L 386 ${y + 4} L 266 ${y + 6} Z`} fill="#E3A44C" stroke={OL} strokeWidth={5} />
    <g transform={`translate(760 ${y - 40})`}>
      <rect x={-50} y={-60} width={100} height={110} rx={10} fill="#fff" stroke={OL} strokeWidth={6} />
      <path d="M 50 -36 q 40 0 40 30 q 0 30 -40 30" fill="none" stroke={OL} strokeWidth={8} />
      <ellipse cx={0} cy={-56} rx={44} ry={8} fill="#5A3A22" />
    </g>
  </g>
);

const S_DontCare: React.FC<SP> = ({ lt, T, dur }) => (
  <AbsoluteFill>
    <Bg name="bg_kitchen" lt={lt} dur={dur} z0={1.1} z1={1.16} x0={-30} x1={30} />
    <Stage>
      <Boy t={T} x={540} y={1740} s={1.3} mood={T > A("long") ? "bored" : "neutral"} pose={T < A("long") ? "shrug" : "stand"} seed={3} />
      <Table y={1360} />
    </Stage>
  </AbsoluteFill>
);

const S_Walk: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tb = A("one", 0);
  const talk = T > A("best") && T < tb + 1.6;
  return (
    <AbsoluteFill>
      <Bg name="bg_street" lt={lt} dur={dur} z0={1.04} z1={1.3} y0={0} y1={-60} />
      <Leaves t={T} />
      <Stage>
        <Boy t={T} x={360} y={1600} s={1.08} mood="neutral" pose="walk" look={0.7} seed={4} />
        <Boy t={T + 0.31} x={720} y={1600} s={1.08} mood={talk ? "happy" : "smile"} pose={talk ? "walk" : "walk"} look={-0.7} seed={7} hoodie={GREEN} hoodieD={GREEN_D} hairStyle={1} />
        <Bubble x={660} y={600} w={560} h={210} tailX={60} tailY={150} p={sp(tb - 0.1, 220, 12)}>
          <text x={-190} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={OL}>
            $1
          </text>
          <text x={-90} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={OL}>
            =
          </text>
          <text x={70} y={28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={GOLD}>
            1,309
          </text>
          <Coin x={210} y={2} r={42} spin={T * 3} />
        </Bubble>
      </Stage>
    </AbsoluteFill>
  );
};

const S_Laugh: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tm = A("money", 0);
  const tn = A("no");
  const ts = A("he");
  const focus = ease(T, ts - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${-120 * focus}px, 0) scale(${1 + 0.08 * focus})` }}>
        <Bg name="bg_street" lt={lt + 5} dur={dur + 5} z0={1.25} z1={1.36} y0={-60} y1={-80} blur={3} />
        <Leaves t={T} n={16} />
        <Stage>
          <Boy t={T} x={330} y={1720} s={1.45} mood={T < tn ? "laugh" : "smile"} pose={T >= tn && T < ts ? "wave" : "stand"} look={0.6} seed={4} />
          <Boy t={T} x={800} y={1720} s={1.45} mood={T >= ts ? "smile" : "neutral"} pose="stand" look={-0.6} seed={7} hoodie={GREEN} hoodieD={GREEN_D} hairStyle={1} />
          <Bubble x={330} y={520} w={330} h={250} tailX={-20} tailY={120} think p={sp(tm - 0.1, 200, 12) * (1 - ease(T, ts - 0.2, 0.25))}>
            <g opacity={0.55}>
              <Coin x={0} y={0} r={78} spin={T * 2} />
            </g>
            <path d="M -40 -40 L 0 0" stroke="none" />
            <g transform={`translate(${40 + Math.sin(T * 6) * 30} 60)`}>
              <path d="M -30 0 q 0 -60 20 -60 q 16 0 14 40 l 20 -10 q 26 -4 26 24 l -6 60 l -60 0 Z" fill="#F5D2B0" stroke={OL} strokeWidth={6} opacity={0.6} />
            </g>
          </Bubble>
          {T >= tn ? (
            <BigText x={360} y={600} size={96} p={sp(tn, 220, 10) * (1 - ease(T, ts - 0.1, 0.25))} color="#FF6B5C" rot={-6}>
              NO THANKS
            </BigText>
          ) : null}
        </Stage>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PostScreen: React.FC<{ T: number; hl: number }> = ({ T, hl }) => (
  <g>
    <rect x={-300} y={-188} width={600} height={376} fill="#E9EBEE" />
    <rect x={-300} y={-188} width={600} height={46} fill="#3B5998" />
    <text x={-280} y={-155} fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff">
      facebook
    </text>
    <FbPost x={0} y={30} s={0.68} reveal={1} t={T} hl={hl} />
  </g>
);

const S_Night: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const ts = A("same");
  const punch = ease(T, ts - 0.05, 0.35);
  const open = sp(A("open") - 0.1, 140, 14);
  return (
    <AbsoluteFill>
      <Bg name="bg_bedroom_night" lt={lt} dur={dur} z0={1.08} z1={1.2} bright={0.8} blur={2 + punch * 6} />
      <AbsoluteFill style={{ background: "rgba(10,20,60,0.25)" }} />
      <Stage>
        <g transform={`translate(540 ${1180 - punch * 120}) scale(${(0.95 + punch * 0.55) * (0.6 + 0.4 * open)})`}>
          <Laptop x={0} y={0} s={1}>
            <PostScreen T={T} hl={ease(T, A("there") - 0.05, 0.3)} />
          </Laptop>
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

const S_Wallet: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const open = ease(T, A("wallet", 1) - 0.1, 0.5);
  const bill = sp(A("ten", 0) - 0.05, 130, 12);
  const week = sp(A("week") - 0.15, 200, 12);
  return (
    <AbsoluteFill>
      <Bg name="bg_bedroom_night" lt={lt + 4} dur={dur + 4} z0={1.3} z1={1.36} blur={12} bright={0.55} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(255,190,90,0.35), rgba(0,0,0,0.5) 70%)" }} />
      <Stage>
        <Wallet x={540} y={1150} s={1.3} open={open} bill={bill} />
        <g transform={`translate(540 560) scale(${week})`} opacity={clamp01(week * 2)}>
          {["M", "T", "W", "T", "F"].map((d, i) => (
            <g key={i} transform={`translate(${(i - 2) * 130} 0)`}>
              <rect x={-52} y={-52} width={104} height={104} rx={22} fill="#FBF6EA" stroke={OL} strokeWidth={7} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={OL}>
                {d}
              </text>
            </g>
          ))}
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

const S_Send: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tsend = A("send");
  const click = ease(T, tsend, 0.2);
  const cnt = interpolate(T, [A("thirteen", 0) - 0.1, A("bitcoins", 0) + 0.3], [0, 13090], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const done = T > tsend + 0.25;
  const burst = ease(T, A("thirteen", 0) - 0.1, 2.2, Easing.out(Easing.quad));
  const tb = A("bucks", 0);
  return (
    <AbsoluteFill>
      <Bg name="bg_bedroom_night" lt={lt + 8} dur={dur + 8} z0={1.25} z1={1.3} blur={12} bright={0.5} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,170,40,0.3), rgba(0,0,0,0.6) 75%)" }} />
      <Stage>
        {done
          ? Array.from({ length: 26 }).map((_, i) => {
              const a = (i / 26) * Math.PI * 2 + rnd(i) * 0.4;
              const d = (300 + rnd(i + 3) * 500) * burst;
              return <Coin key={i} x={540 + Math.cos(a) * d} y={1000 + Math.sin(a) * d + burst * burst * 300} r={34 + rnd(i + 5) * 26} spin={T * (3 + rnd(i) * 4)} rot={rnd(i) * 60} />;
            })
          : null}
        <g transform={`translate(540 1060) scale(${1.15 * sp(0, 160, 14)})`}>
          <Laptop x={0} y={0} s={1}>
            <rect x={-300} y={-188} width={600} height={376} fill="#F4F6FA" />
            {!done ? (
              <g>
                <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={OL}>
                  $10
                </text>
                <g transform={`scale(${1 - click * 0.08})`}>
                  <rect x={-150} y={0} width={300} height={100} rx={50} fill={GOLD} stroke={OL} strokeWidth={6} />
                  <text x={0} y={68} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#fff" stroke={OL} strokeWidth={5} paintOrder="stroke">
                    SEND
                  </text>
                </g>
                <path d={`M ${120 - click * 60} ${150 - click * 80} l 0 60 l 16 -14 l 12 26 l 10 -4 l -12 -26 l 22 0 Z`} fill="#fff" stroke={OL} strokeWidth={4} />
              </g>
            ) : (
              <g>
                <text x={0} y={-80} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#3E7D3A">
                  RECEIVED
                </text>
                <text x={-30} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill={OL}>
                  {Math.round(cnt).toLocaleString("en-US")}
                </text>
                <Coin x={230} y={-2} r={50} spin={T * 3} />
                <text x={0} y={130} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#777">
                  BTC
                </text>
              </g>
            )}
          </Laptop>
        </g>
        {T > tb - 0.2 ? (
          <BigText x={540} y={600} size={120} p={sp(tb - 0.2, 220, 10)} color={GOLD_L} rot={-4}>
            FOR $10
          </BigText>
        ) : null}
      </Stage>
    </AbsoluteFill>
  );
};

const S_Pizza: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tp = A("pizzas") - 0.35;
  const b1 = sp(tp, 200, 13);
  const b2 = sp(tp + 0.15, 200, 13);
  const tag = sp(A("ten", 2) - 0.05, 160, 9);
  return (
    <AbsoluteFill>
      <Bg name="bg_pizzeria" lt={lt} dur={dur} z0={1.06} z1={1.18} x0={30} x1={-30} />
      <Stage>
        <g transform={`translate(0 ${-200 + 200 * sp(0, 180, 12)})`}>
          <rect x={300} y={500} width={480} height={96} rx={16} fill="#E2463F" stroke={OL} strokeWidth={7} transform="rotate(-3 540 548)" />
          <text x={540} y={566} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#fff" transform="rotate(-3 540 548)">
            MAY 2010
          </text>
        </g>
        <g transform={`translate(540 ${1600 - 900 * (1 - b1)})`}>
          <PizzaBox x={0} y={0} s={1.05} />
        </g>
        <g transform={`translate(540 ${1495 - 900 * (1 - b2)})`}>
          <PizzaBox x={0} y={0} s={1.05} open />
        </g>
        <g transform={`translate(540 800) rotate(${Math.sin(T * 3) * 4 * tag}) scale(${tag})`}>
          <path d="M -260 -90 L 220 -90 L 290 0 L 220 90 L -260 90 Z" fill="#FBF6EA" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={230} cy={0} r={14} fill="#FFF" stroke={OL} strokeWidth={5} />
          <text x={-50} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill={OL}>
            10,000
          </text>
          <Coin x={170} y={0} r={46} spin={T * 3} />
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

const S_Sells: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tsell = A("sells");
  const td = A("don't", 1);
  const split = sp(td - 0.1, 160, 14);
  return (
    <AbsoluteFill>
      <Bg name="bg_school" lt={lt} dur={dur} z0={1.1} z1={1.16} />
      <Stage>
        <Boy t={T} x={330 - 60 * split} y={1640} s={1.25} mood="happy" pose={T > tsell ? "cash" : "stand"} seed={7} hoodie={GREEN} hoodieD={GREEN_D} hairStyle={1} />
        {T > tsell
          ? Array.from({ length: 8 }).map((_, i) => {
              const k = clamp01((T - tsell) * 1.2 - i * 0.08);
              return (
                <g key={i} transform={`translate(${270 + rnd(i) * 140 + Math.sin(T * 4 + i) * 40} ${900 - k * 500 + i * 30}) rotate(${T * 120 + i * 50})`} opacity={k > 0 ? 1 - k * 0.6 : 0}>
                  <rect x={-50} y={-24} width={100} height={48} rx={6} fill="#9BD18B" stroke={OL} strokeWidth={5} />
                  <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#2E6B2A">
                    $
                  </text>
                </g>
              );
            })
          : null}
        <g opacity={clamp01(split * 2)} transform={`translate(${200 * (1 - split)} 0)`}>
          <Boy t={T} x={790} y={1640} s={1.25} mood="smile" pose="hug" seed={1} />
          <g transform="translate(790 1300) scale(0.3)">
            <Laptop x={0} y={0} s={1} glow={0}>
              <rect x={-300} y={-188} width={600} height={376} fill="#1C2333" />
              <Coin x={0} y={0} r={120} spin={T * 2} />
            </Laptop>
          </g>
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

const S_2013: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const t13 = A("twenty");
  const draw = ease(T, t13 + 0.2, 2.0, Easing.inOut(Easing.cubic));
  const tk = A("thousand", 3) - 0.1; // "a thousand dollars"
  const tm = A("thirteen", 2) - 0.1; // "thirteen million"
  const big = sp(tm, 160, 11);
  const cnt = interpolate(T, [tm, tm + 0.55], [10, 13000000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const pts: [number, number][] = [
    [140, 1300], [240, 1290], [330, 1270], [410, 1280], [480, 1200], [560, 1230], [640, 1120], [720, 1060], [790, 900], [860, 760], [940, 560],
  ];
  const n = pts.length;
  const upto = draw * (n - 1);
  const shown = pts.slice(0, Math.floor(upto) + 1);
  const fr = upto - Math.floor(upto);
  const last = pts[Math.min(n - 1, Math.floor(upto) + 1)];
  const cur = shown[shown.length - 1];
  const tip: [number, number] = [cur[0] + (last[0] - cur[0]) * fr, cur[1] + (last[1] - cur[1]) * fr];
  const d = [...shown, tip].map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  return (
    <AbsoluteFill>
      <Bg name="bg_city_today" lt={lt} dur={dur} z0={1.2} z1={1.3} blur={9} bright={0.45} hue={-15} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,40,0.55), rgba(10,14,40,0.2))" }} />
      <Stage>
        <g opacity={1 - big * 0.75}>
          {[600, 800, 1000, 1200].map((y) => (
            <line key={y} x1={120} x2={960} y1={y} y2={y} stroke="#fff" strokeOpacity={0.12} strokeWidth={3} />
          ))}
          <path d={d} fill="none" stroke="#3DDC84" strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" filter="url(#shadow)" />
          <circle cx={tip[0]} cy={tip[1]} r={20} fill="#3DDC84" stroke="#fff" strokeWidth={6} />
          <BigText x={300} y={560} size={130} p={sp(t13 - 0.1, 200, 11)} color="#fff">
            2013
          </BigText>
          {T > tk ? (
            <g transform={`translate(${tip[0] - 270} ${tip[1] + 20})`}>
              <BigText x={0} y={0} size={84} p={sp(tk, 220, 10)} color="#3DDC84">
                $1,000
              </BigText>
            </g>
          ) : null}
          <Coin x={tip[0]} y={tip[1] - 120} r={56 * sp(tk, 200, 11)} spin={T * 3} />
        </g>
        {T > tm ? (
          <g>
            {Array.from({ length: 14 }).map((_, i) => {
              const k = ((T - tm) * 0.8 + rnd(i)) % 1;
              return <Coin key={i} x={rnd(i + 2) * 1080} y={-100 + k * 2100} r={30 + rnd(i + 4) * 30} spin={T * 4 + i} />;
            })}
            <BigText x={540} y={1010} size={130} p={big} color={GOLD_L}>
              {fmt(cnt)}
            </BigText>
          </g>
        ) : null}
      </Stage>
    </AbsoluteFill>
  );
};

const S_Attic: React.FC<SP> = ({ lt, T, dur }) => (
  <AbsoluteFill>
    <Bg name="bg_attic" lt={lt} dur={dur} z0={1.06} z1={1.2} y0={0} y1={-40} />
    <Dust t={T} />
    <Stage>
      <g transform="translate(540 1420)">
        <rect x={-330} y={0} width={660} height={300} fill="#B9874F" stroke={OL} strokeWidth={8} />
        <path d="M -330 0 L 330 0 L 300 -30 L -300 -30 Z" fill="#D4A46A" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-60} y={0} width={120} height={300} fill="#E3C48C" opacity={0.7} />
      </g>
      <g transform="translate(540 1150) scale(0.78)">
        <Laptop x={0} y={0} s={1} dusty={1} glow={0}>
          <rect x={-300} y={-188} width={600} height={376} fill="#0E1420" />
          <Coin x={0} y={0} r={90 * (0.5 + 0.5 * Math.abs(Math.sin(T * 1.5)))} spin={T} />
        </Laptop>
      </g>
    </Stage>
  </AbsoluteFill>
);

const S_Worth: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const q = sp(A("today", 0) - 0.3, 200, 9);
  return (
    <AbsoluteFill>
      <Bg name="bg_bedroom_night" lt={lt} dur={dur} z0={1.3} z1={1.42} blur={10} bright={0.6} />
      <Stage>
        <Boy t={T} x={540} y={2550} s={2.6} mood="think" pose="stand" look={0.5} seed={2} />
        <BigText x={850} y={760} size={300} p={q} color={GOLD_L} rot={12}>
          ?
        </BigText>
      </Stage>
    </AbsoluteFill>
  );
};

const S_Today: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tp = A("seventy-five") - 0.1;
  const ty = A("your", 8) - 0.1; // "Your ten dollars would be..."
  const tb = A("billion") - 0.05;
  const sw = ease(T, ty, 0.4);
  const cnt = interpolate(T, [ty + 0.3, tb + 0.1], [10, 990000000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const boom = sp(tb, 160, 8);
  const shake = T > tb && T < tb + 0.5 ? Math.sin(T * 80) * 14 * (1 - (T - tb) / 0.5) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <Bg name="bg_city_today" lt={lt} dur={dur} z0={1.04} z1={1.18} y0={0} y1={-60} />
      <AbsoluteFill style={{ background: `rgba(0,0,0,${0.15 + sw * 0.25})` }} />
      <Stage>
        <g opacity={1 - sw}>
          <Coin x={540} y={1950 - 1000 * sp(0, 100, 14)} r={230} spin={T * 1.5} glow={1} />
          {T > tp ? (
            <BigText x={540} y={620} size={150} p={sp(tp, 200, 10)} color="#fff">
              $75,000
            </BigText>
          ) : null}
        </g>
        {sw > 0 ? (
          <g opacity={sw}>
            {T > tb
              ? Array.from({ length: 30 }).map((_, i) => {
                  const k = ((T - tb) * (0.6 + rnd(i) * 0.6) + rnd(i + 1) * 0.3) % 1.4;
                  return <Coin key={i} x={rnd(i + 2) * 1080} y={-120 + k * 1700} r={30 + rnd(i + 4) * 34} spin={T * 4 + i} />;
                })
              : null}
            <BigText x={540} y={980} size={T > tb ? 128 : 112} p={sp(ty, 200, 12) * (1 + 0.12 * boom * Math.max(0, 1 - (T - tb) * 2))} color={T > tb ? GOLD_L : "#fff"}>
              {fmt(cnt)}
            </BigText>
            {T > tb ? (
              <BigText x={540} y={1170} size={92} p={boom} color="#fff" rot={-3}>
                ALMOST 1 BILLION
              </BigText>
            ) : null}
            <Boy t={T} x={540} y={1760} s={0.95} mood={T > tb ? "shock" : "happy"} pose={T > tb ? "cash" : "stand"} seed={5} />
          </g>
        ) : null}
      </Stage>
    </AbsoluteFill>
  );
};

const S_Trash: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const tl = A("laptop", 2) - 0.2;
  return (
    <AbsoluteFill>
      <Bg name="bg_curb_night" lt={lt} dur={dur} z0={1.06} z1={1.18} bright={0.85} />
      <Rain t={T} n={80} op={0.45} />
      <Stage>
        <Boy t={T} x={270} y={1640} s={1.15} mood={T > tl ? "shock" : "neutral"} pose={T > tl ? "point" : "stand"} look={0.9} seed={6} />
        <g transform={`translate(${740} ${1600}) scale(${1.05 * sp(0.05, 180, 12)})`}>
          <TrashBin x={0} y={0} t={T} />
        </g>
        {T > tl ? (
          <BigText x={760} y={760} size={170} p={sp(tl, 220, 9)} color="#FF6B5C" rot={8}>
            !!
          </BigText>
        ) : null}
      </Stage>
    </AbsoluteFill>
  );
};

const S_Comments: React.FC<SP> = ({ lt, T, dur }) => {
  const sp = useSp();
  const p = sp(0, 170, 13);
  const tt = A("tell") - 0.1;
  const hold = 0.5 + 0.5 * Math.sin(T * 5);
  return (
    <AbsoluteFill>
      <Bg name="bg_bedroom_night" lt={lt} dur={dur} z0={1.1} z1={1.2} blur={6} bright={0.6} />
      <Stage>
        <g transform={`translate(540 980) scale(${p})`}>
          <rect x={-420} y={-300} width={840} height={600} rx={48} fill="#fff" stroke={OL} strokeWidth={9} filter="url(#shadow)" />
          <text x={0} y={-170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill={OL}>
            Would you have held?
          </text>
          <g transform={`translate(-190 20) scale(${1 + 0.05 * hold})`}>
            <rect x={-170} y={-90} width={340} height={180} rx={40} fill="#3DDC84" stroke={OL} strokeWidth={8} />
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={82} fill="#fff" stroke={OL} strokeWidth={8} paintOrder="stroke">
              HOLD
            </text>
          </g>
          <g transform="translate(190 20)">
            <rect x={-170} y={-90} width={340} height={180} rx={40} fill="#FF5C6C" stroke={OL} strokeWidth={8} />
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={82} fill="#fff" stroke={OL} strokeWidth={8} paintOrder="stroke">
              SELL
            </text>
          </g>
          <g opacity={clamp01(sp(tt, 200, 12) * 2)}>
            <rect x={-360} y={170} width={720} height={80} rx={40} fill="#EEF0F5" />
            <text x={-320} y={224} fontFamily={FONT} fontWeight={800} fontSize={38} fill="#8A90A0">
              {"Add a comment..."}
            </text>
          </g>
        </g>
        <Coin x={160} y={560} r={70} spin={T * 2} rot={-15} />
        <Coin x={930} y={1400} r={60} spin={T * 2.5} rot={20} />
      </Stage>
    </AbsoluteFill>
  );
};

// --- lista de escenas ---
type Sc = { C: React.FC<SP>; from: number; cut?: "flash" | "whip" };
const SCENES: Sc[] = [
  { C: S_Hook, from: 0 },
  { C: S_Wake, from: A("october") - 0.12, cut: "flash" },
  { C: S_Clock, from: A("8") - 0.12 },
  { C: S_Stairs, from: A("dressed") - 0.3 },
  { C: S_Phone, from: A("scroll") - 0.1 },
  { C: S_DontCare, from: A("don't", 0) - 0.15 },
  { C: S_Walk, from: A("on", 0) - 0.1, cut: "whip" },
  { C: S_Laugh, from: A("laugh") - 0.2 },
  { C: S_Night, from: A("that", 0) - 0.05, cut: "flash" },
  { C: S_Wallet, from: A("check") - 0.15 },
  { C: S_Send, from: A("send") - 0.55, cut: "whip" },
  { C: S_Pizza, from: A("months") - 0.12, cut: "flash" },
  { C: S_Sells, from: A("friend", 1) - 0.2 },
  { C: S_2013, from: A("twenty") - 0.12, cut: "whip" },
  { C: S_Attic, from: A("but") - 0.1 },
  { C: S_Worth, from: A("so") - 0.1 },
  { C: S_Today, from: A("today", 1) - 0.1, cut: "flash" },
  { C: S_Trash, from: A("now") - 0.1, cut: "whip" },
  { C: S_Comments, from: A("would", 1) - 0.1 },
];
export const SCENE_CUTS = SCENES.map((s) => ({ t: s.from, cut: s.cut ?? "fade" }));

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc; i: number }> = ({ s, next, i }) => {
  const { t } = useT();
  const end = next ? next.from : bitcoinDur + bitcoinTail + 1;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const lt = t - s.from;
  const dur = end - s.from;
  const pin = i === 0 ? 1 : ease(t, s.from, TR);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const whipIn = s.cut === "whip" ? (1 - pin) * (i % 2 ? -1 : 1) : 0;
  const whipOut = next?.cut === "whip" ? pout * (i % 2 ? 1 : -1) : 0;
  const tx = (whipIn + whipOut) * 700;
  const blur = Math.abs(whipIn + whipOut) * 30 + (s.cut !== "whip" ? (1 - pin) * 10 : 0);
  const scale = (s.cut === "whip" ? 1 : 1.06 - 0.06 * pin) * (1 + 0.05 * pout);
  const opacity = next?.cut === "whip" ? 1 : Math.min(pin, 1 - pout * 0.0);
  return (
    <AbsoluteFill style={{ transform: `translateX(${tx}px) scale(${scale})`, opacity, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      <s.C lt={lt} T={t} dur={dur} />
    </AbsoluteFill>
  );
};

// --- subtítulos estilo historia: 1-3 palabras, palabra activa en amarillo ---
const chunks = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of timing.words) {
    cur.push(w);
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
    const nxt = timing.words[timing.words.indexOf(w) + 1];
    const brk = /[.,?!]$/.test(w.w) || cur.length >= 3 || (nxt && len + nxt.w.length > 17);
    if (brk) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
})();

const Captions: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.7) return null;
  const p = sp(c[0].start - 0.05, 300, 18);
  return (
    <div style={{ position: "absolute", top: 1390, left: 40, right: 40, display: "flex", justifyContent: "center", gap: 22, transform: `scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 3) }}>
      {c.map((w, k) => {
        const active = t >= w.start && t < (c[k + 1]?.start ?? w.end + 0.6);
        const txt = w.w.replace(/[?!,.:…]+$/, "").toUpperCase();
        return (
          <span
            key={k}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 76,
              color: active ? "#FFD23F" : "#fff",
              WebkitTextStroke: "14px #111",
              paintOrder: "stroke fill",
              textShadow: "0 8px 20px rgba(0,0,0,0.6)",
              whiteSpace: "nowrap",
              transform: active ? "scale(1.08) rotate(-2deg)" : undefined,
              display: "inline-block",
            }}
          >
            {txt}
          </span>
        );
      })}
    </div>
  );
};

const Title: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(0.05, 200, 14);
  const small = ease(t, A("let's") + 0.6, 0.5);
  const s = 1 - 0.22 * small;
  return (
    <div
      style={{
        position: "absolute",
        top: 250 - 20 * small,
        left: 0,
        right: 0,
        textAlign: "center",
        transform: `scale(${p * s})`,
        transformOrigin: "50% 0%",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 66,
        lineHeight: 1.08,
        color: "#fff",
        WebkitTextStroke: "12px #111",
        paintOrder: "stroke fill",
        textShadow: "0 8px 24px rgba(0,0,0,0.55)",
      }}
    >
      WHAT IF YOU BOUGHT
      <br />
      <span style={{ color: GOLD }}>BITCOIN</span> IN 2009?
    </div>
  );
};

const Flashes: React.FC = () => {
  const { t } = useT();
  let a = 0;
  for (const s of SCENES) if (s.cut === "flash") a = Math.max(a, 1 - Math.abs(t - s.from - 0.05) / 0.18);
  return a > 0 ? <AbsoluteFill style={{ background: `rgba(255,248,230,${a * 0.85})` }} /> : null;
};

export const BitcoinReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.15), clamp01((bitcoinDur + bitcoinTail - t) / 0.5));
  return (
    <AbsoluteFill style={{ background: "#0B0D14" }}>
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} i={i} />
      ))}
      <Flashes />
      {/* grano + viñeta */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5))" }} />
      <AbsoluteFill
        style={{
          opacity: 0.07,
          backgroundImage: `url(${staticFile("bitcoin2009/grain.png")})`,
          backgroundPosition: `${(Math.floor(t * 30) * 137) % 400}px ${(Math.floor(t * 30) * 251) % 400}px`,
        }}
      />
      <Title />
      <Captions />
      <div style={{ position: "absolute", bottom: 330, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.75)", letterSpacing: 1.5, textShadow: "0 2px 8px #000" }}>
        noticiasde.ia
      </div>
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("mix/bitcoin2009.wav")} />
    </AbsoluteFill>
  );
};
