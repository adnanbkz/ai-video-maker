// Demo del avatar "vigilante" (2026-11-07): la mascota con capa, voz de siempre (Emilio, primeros 7,7 s del reel
// de firewall solo como muestra). Primero en grande, luego en la posición lateral de los reels con una pantalla.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { SANS, clamp01, ease, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import envJson from "../avatar_demo.env.json";
import { Rain, Skyline, SkySignal, Screen, cape } from "./VigilanteReel";

const ENV = envJson as number[];
export const AVATAR_DUR = 9;
const TEAL = "#14D3D6";
const SIDE_AT = 3.8;

type G = keyof typeof GEST;
const gestAt = (t: number): G => (t < 0.9 ? "wave" : t < 2.9 ? "explain" : t < 3.8 ? "shrug" : t < 7.8 ? "explain" : "wave");

const Mascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const k = ease(t, SIDE_AT - 0.2, 0.6, Easing.inOut(Easing.cubic));
  const s = 0.95 - 0.39 * k;
  const W = Math.ceil(1100 * 0.95);
  const H = Math.ceil(1200 * 0.95);
  const cx = 540 - (540 - 215) * k;
  const base = 1600 + 40 * k;
  const pin = sp(0, 160, 14);
  const wind = 0.7 + 0.3 * Math.sin(t * 0.9) + (k > 0 && k < 1 ? 0.8 : 0);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    const m = { x: W / 2, y: H - 50 * s, s, t };
    mascot(c, { ...m, viento: wind, talk: ENV[Math.floor(t * 30)] ?? 0, blink: blinkAt(t, 3), aura: 0.35, look: [0.5, -0.3], ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 220 * (s / 0.7), top: base - 30, width: 440 * (s / 0.7), height: 50, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,10,0.6), transparent 70%)" }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 + (1 - pin) * 900, transform: `rotate(${(5 + Math.sin(t * 2.2) * 2) * k}deg)`, transformOrigin: "50% 100%" }} />
    </>
  );
};

export const AvatarDemo: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.1), clamp01((AVATAR_DUR - t) / 0.35));
  const fl = t > 0.2 && t < 0.6 ? (t < 0.26 ? 1 : t < 0.32 ? 0.3 : 0.7 * (1 - (t - 0.32) / 0.28)) : 0;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#1B2B5E,#0B1330)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.03 + Math.sin(t * 0.8) * 0.012})` }}>
        <Img src={staticFile("refs/vigilante/ciudad_noche.jpg")} style={{ position: "absolute", left: -500 - t * 14, top: 0, height: 1920, opacity: 0.55, filter: "saturate(1.2) brightness(0.75) blur(2px)" }} />
        <Skyline y={1220} h={520} seed={3} color="#0C1434" win="#9FE8FF" par={10} />
        <Skyline y={1400} h={520} seed={9} color="#070B22" win="#FFB547" par={26} />
        <SkySignal tIn={0.3} x={620} y={380} size={440} />
        <Rain n={150} />
        <div style={{ position: "absolute", left: -20, right: -20, top: 1600, height: 340, background: "linear-gradient(180deg, #2A2F45, #12152A)", borderTop: "8px solid #3E4566" }} />
        <Screen at={SIDE_AT + 0.3} x={420} y={760} w={600} h={520} from="R" tilt={-8} title="ASÍ EN LOS REELS">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 440, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#fff", textAlign: "center", lineHeight: 1.2 }}>
            pantallas
            <span style={{ color: TEAL }}>al otro lado</span>
          </div>
        </Screen>
        <Mascot />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(4,6,20,0.7))" }} />
      {fl > 0 ? <AbsoluteFill style={{ background: `rgba(200,225,255,${fl * 0.45})` }} /> : null}
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      <Audio src={staticFile("voice/avatar_demo.wav")} />
    </AbsoluteFill>
  );
};
