// Miniatura 1080x1920 del reel historia "What if you bought Bitcoin in 2009?" (estilo colorido pegatina, sin mascota).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "@fontsource/montserrat/900.css";
import { Boy } from "./Boy";
import { Coin, FONT, OL, GOLD_L } from "./Props";

const Sticker: React.FC<{ y: number; size: number; color: string; rot?: number; children: React.ReactNode }> = ({ y, size, color, rot = 0, children }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: 0,
      right: 0,
      textAlign: "center",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      color,
      WebkitTextStroke: `${size * 0.16}px ${OL}`,
      paintOrder: "stroke fill",
      textShadow: `0 ${size * 0.1}px 0 ${OL}`,
      transform: `rotate(${rot}deg)`,
      letterSpacing: -1,
    }}
  >
    {children}
  </div>
);

export const BitcoinThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#2A1640", overflow: "hidden" }}>
    <Img src={staticFile("bitcoin2009/bg_city_today.jpg")} style={{ position: "absolute", left: -100, top: 0, width: 1280, height: 1920, filter: "saturate(1.4) blur(5px) brightness(0.8)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(90,30,140,0.55), rgba(255,140,40,0.25) 60%, rgba(40,10,60,0.6))" }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="blur30" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="30" />
        </filter>
      </defs>
      {Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return <path key={i} d={`M 540 1000 L ${540 + Math.cos(a - 0.08) * 1600} ${1000 + Math.sin(a - 0.08) * 1600} L ${540 + Math.cos(a + 0.08) * 1600} ${1000 + Math.sin(a + 0.08) * 1600} Z`} fill="#FFD36A" opacity={0.13} />;
      })}
      <Coin x={600} y={1000} r={290} spin={0.2} glow={1} />
      <Coin x={900} y={1420} r={90} spin={0.6} rot={-20} />
      <Coin x={150} y={820} r={70} spin={0.9} rot={25} />
      <Boy t={0.5} x={300} y={1800} s={1.15} mood="shock" pose="cash" seed={2} />
    </svg>
    <Sticker y={330} size={120} color="#FFF6E0" rot={-3}>
      $10 IN 2009
    </Sticker>
    <Sticker y={480} size={140} color={GOLD_L} rot={-3}>
      = $1 BILLION?
    </Sticker>
    <div
      style={{
        position: "absolute",
        top: 1560,
        right: 60,
        background: "#E2463F",
        color: "#fff",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 58,
        padding: "16px 30px",
        borderRadius: 22,
        border: `8px solid ${OL}`,
        transform: "rotate(6deg)",
        boxShadow: `0 10px 0 ${OL}`,
      }}
    >
      WOULD YOU HOLD?
    </div>
  </AbsoluteFill>
);
