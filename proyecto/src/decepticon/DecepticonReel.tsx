// Reel "Decepticon, el Claude Code para hackear" (2026-12-22), voz IA (Emilio, eleven v4), mundo Gotham pixel
// con capturas reales del GitHub de Decepticon. Base: src/booking/BookingReel.tsx. Estilo speedy: subtítulos arriba con caja de selección, mascota abajo en el centro.
// Base: src/sesion/SesionReel.tsx (proyecto de la nube) + src/batman + src/github.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng, shake } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { drawSky, drawGround, rain } from "../batman/BatmanReel";
import { box } from "../github/GithubReel";
import WORDS from "./decepticon_words.json";

type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
const S = (i: number) => words[Math.min(i, words.length - 1)].s;
const E = (i: number) => words[Math.min(i, words.length - 1)].e;
export const END = words[words.length - 1].e + 1.0;

const GROUND = 1400;
const OUT = "#0b0d14";
const YEL = "#FFD23F";
const RED = "#e8333d";
const GRN = "#47d16a";
const CYAN = "#5ec8ff";
const BBLUE = "#003580";
const BLIGHT = "#0071c2";
const MONO = "JetBrains Mono";
const PIX = "Silkscreen";
const SANS = "Montserrat";

const pop = (t: number, t0: number, d = 0.4) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.14 * (1 - p) - Math.pow(1 - p, 3);
};
const fade = (t: number, t0: number, d = 0.25) => clamp((t - t0) / d);
const out = (t: number, b: number, d = 0.2) => 1 - clamp((t - (b - d)) / d);
const win01 = (t: number, a: number, b: number) => pop(t, a - 0.15) * out(t, b);

// ---------- imágenes reales ----------
const IMG_FILES = { gh: "decepticon/github_top.png", readme: "decepticon/readme_top.png", logo: "decepticon/logo_banner.png" };
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};
// captura entera dentro de una tarjeta (nunca recortada)
const shot = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = 0) => {
  const im = IMGS[k];
  if (!im || s <= 0) return;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, "#fff", OUT, 7, 14);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
};

// ---------- texto ----------
const ptxt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", font = PIX) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(s, x + Math.max(3, size * 0.08), y + Math.max(3, size * 0.08));
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(5, size * 0.14); ctx.lineJoin = "round"; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
};
const label = (ctx: Ctx, txt: string, x: number, y: number, s: number, bg = "#11162a", fg = "#fff", size = 30) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `700 ${size}px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(txt).width + 44, h = size * 1.7;
  box(ctx, -w / 2, -h / 2, w, h, bg, OUT, 5, 7);
  ctx.fillStyle = fg; ctx.fillText(txt, 0, 2);
  ctx.restore();
};
const stamp = (ctx: Ctx, txt: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.14, size = 76) => {
  const p = clamp((t - t0) / 0.22);
  if (p <= 0) return;
  const s = lerp(2.2, 1, easeOut(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 1.5);
  ctx.font = `700 ${size}px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(txt).width + 60;
  ctx.fillStyle = "rgba(11,13,20,0.7)"; ctx.fillRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 4);
  ctx.restore();
};

// ---------- piezas ----------
const BK_PATH = "M24 0H0v24h24ZM8.575 6.563h2.658c2.108 0 3.473 1.15 3.473 2.898 0 1.15-.575 1.82-.91 2.108l-.287.263.335.192c.815.479 1.318 1.389 1.318 2.395 0 1.988-1.51 3.257-3.857 3.257H7.449V7.713c0-.623.503-1.126 1.126-1.15zm1.7 1.868c-.479.024-.694.264-.694.79v1.893h1.676c.958 0 1.294-.743 1.294-1.365 0-.815-.503-1.318-1.318-1.318zm-.096 4.36c-.407.071-.598.31-.598.79v2.251h1.868c.934 0 1.509-.55 1.509-1.533 0-.934-.599-1.509-1.51-1.509zm7.737 2.394c.743 0 1.341.599 1.341 1.342a1.34 1.34 0 0 1-1.341 1.341 1.355 1.355 0 0 1-1.341-1.341c0-.743.598-1.342 1.34-1.342z";
let bkPath: Path2D | null = null;
// icono de Booking (simple-icons) en un cuadrado redondeado
const bkIcon = (ctx: Ctx, x: number, y: number, size: number, s = 1) => {
  if (s <= 0) return;
  if (!bkPath) bkPath = new Path2D(BK_PATH);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-size / 2 - 7 + 8, -size / 2 - 7 + 8, size + 14, size + 14);
  ctx.fillStyle = "#fff"; ctx.fillRect(-size / 2 - 7, -size / 2 - 7, size + 14, size + 14);
  ctx.translate(-size / 2, -size / 2); ctx.scale(size / 24, size / 24);
  ctx.fillStyle = BBLUE; ctx.fill(bkPath, "evenodd");
  ctx.restore();
};
const bkWordmark = (ctx: Ctx, x: number, y: number, size: number, a = 1) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `900 ${size}px ${SANS}`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const w1 = ctx.measureText("Booking").width, w2 = ctx.measureText(".com").width;
  const x0 = x - (w1 + w2) / 2;
  ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = size * 0.16;
  ctx.strokeText("Booking.com", x0, y);
  ctx.fillStyle = "#fff"; ctx.fillText("Booking", x0, y);
  ctx.fillStyle = "#7fc4ff"; ctx.fillText(".com", x0 + w1, y);
  ctx.restore();
};

// pasaporte genérico
const passport = (ctx: Ctx, x: number, y: number, s: number, rot = 0, glowRed = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -110, -150, 220, 300, "#5a1626", OUT, 7, 10);
  ctx.fillStyle = "#4a1020"; ctx.fillRect(-110, -150, 22, 300);
  ctx.strokeStyle = "#e0b85a"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(10, -10, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-42, -10); ctx.lineTo(62, -10); ctx.moveTo(10, -62); ctx.lineTo(10, 42); ctx.stroke();
  ctx.font = `700 26px ${PIX}`; ctx.fillStyle = "#e0b85a"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("PASAPORTE", 10, -105); ctx.fillText("PASSPORT", 10, 95);
  ctx.restore();
  if (glowRed > 0) { ctx.save(); ctx.globalAlpha = glowRed; ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.translate(x, y); ctx.rotate(rot); ctx.strokeRect(-128 * s, -168 * s, 256 * s, 336 * s); ctx.restore(); }
};
// tarjeta de identidad genérica (no imita ningún DNI real)
const idCard = (ctx: Ctx, x: number, y: number, s: number, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -190, -120, 380, 240, "#dfe9f2", OUT, 7, 10);
  ctx.fillStyle = "#2b6cb0"; ctx.fillRect(-190, -120, 380, 48);
  ctx.font = `700 26px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("IDENTIDAD · ID", -170, -96);
  // foto
  ctx.fillStyle = "#9fb3c8"; ctx.fillRect(-170, -56, 110, 140);
  ctx.fillStyle = "#56657a"; ctx.beginPath(); ctx.arc(-115, -10, 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-150, 26, 70, 58);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i === 0 ? "#2a3548" : "#8796ab"; ctx.fillRect(-36, -50 + i * 30, i === 0 ? 170 : 120 + (i % 2) * 70, 14); }
  ctx.fillStyle = "#c9a64a"; ctx.fillRect(140, 50, 30, 24);
  ctx.restore();
};
// selfie: marco de cámara con cara
const selfie = (ctx: Ctx, x: number, y: number, s: number, t: number, rot = 0, scan = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -120, -150, 240, 300, "#1a2440", OUT, 7, 10);
  ctx.fillStyle = "#e3b48d"; ctx.beginPath(); ctx.ellipse(0, -20, 62, 76, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3b2a22"; ctx.beginPath(); ctx.ellipse(0, -78, 66, 34, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = OUT; ctx.fillRect(-28, -30, 14, 14); ctx.fillRect(14, -30, 14, 14); ctx.fillRect(-18, 18, 36, 8);
  ctx.fillStyle = "#3e6fb0"; ctx.fillRect(-90, 70, 180, 80);
  // esquinas de cámara
  ctx.strokeStyle = CYAN; ctx.lineWidth = 7;
  const c = (sx: number, sy: number) => { ctx.beginPath(); ctx.moveTo(sx * 100, sy * 130 - sy * 30); ctx.lineTo(sx * 100, sy * 130); ctx.lineTo(sx * 100 - sx * 30, sy * 130); ctx.stroke(); };
  c(-1, -1); c(1, -1); c(-1, 1); c(1, 1);
  if (scan > 0) { const yy = -130 + ((t * 1.2) % 1) * 260; ctx.globalAlpha = scan; ctx.fillStyle = "rgba(94,200,255,0.55)"; ctx.fillRect(-110, yy, 220, 8); }
  ctx.restore();
};
// hacker encapuchado
const hacker = (ctx: Ctx, x: number, y: number, s: number, t: number, col = RED) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 4); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-58, -150, 116, 150); ctx.fillRect(-46, -196, 92, 60);
  ctx.fillStyle = "#1e2430"; ctx.fillRect(-50, -142, 100, 142); ctx.fillRect(-38, -188, 76, 52);
  ctx.fillStyle = "#05070c"; ctx.fillRect(-26, -176, 52, 34);
  ctx.fillStyle = col; ctx.fillRect(-18, -164, 10, 6); ctx.fillRect(8, -164, 10, 6);
  box(ctx, -70, -60, 140, 60, "#9aa3b8", OUT, 5, 0);
  ctx.fillStyle = col; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); ctx.fillRect(-60, -52, 120, 8); ctx.globalAlpha = 1;
  ctx.restore();
};
const checkMark = (ctx: Ctx, x: number, y: number, s: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-4, 15); ctx.lineTo(20, -15); ctx.stroke();
  ctx.restore();
};
const crossMark = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.moveTo(15, -15); ctx.lineTo(-15, 15); ctx.stroke();
  ctx.restore();
};
const lock = (ctx: Ctx, x: number, y: number, s: number, col = YEL, open = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.translate(50, -40); ctx.rotate(-open * 0.6); ctx.translate(-50, 40);
  ctx.strokeStyle = OUT; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, -40 - open * 30, 50, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, -40 - open * 30, 50, Math.PI, 0); ctx.stroke();
  ctx.restore();
  box(ctx, -80, -40, 160, 130, col, OUT, 8, 8);
  ctx.fillStyle = OUT; ctx.fillRect(-12, 0, 24, 50);
  ctx.restore();
};
const arrow = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, p: number, col: string) => {
  if (p <= 0) return;
  const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
  ctx.save(); ctx.strokeStyle = OUT; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-24, -32); ctx.lineTo(-24, 32); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-15, -21); ctx.lineTo(-15, 21); ctx.fill();
  ctx.restore();
};
// ventana de app
const appWin = (ctx: Ctx, cx: number, cy: number, w: number, h: number, title: string, s: number, o: { bar?: string; bg?: string } = {}) => {
  if (s <= 0) return false;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, o.bg ?? "#f2f4fb", OUT, 6, 12);
  ctx.fillStyle = o.bar ?? "#2b3358"; ctx.fillRect(-w / 2, -h / 2, w, 50);
  ["#ff5f57", "#ffbd2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-w / 2 + 16 + i * 30, -h / 2 + 16, 18, 18); });
  ctx.font = `700 24px ${MONO}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(title, -w / 2 + 120, -h / 2 + 26);
  ctx.restore();
  return true;
};
// edificio (empresa)
const building = (ctx: Ctx, x: number, y: number, s: number, t: number, name: string, col: string, alert = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x + (alert > 0 && alert < 0.5 ? Math.sin(t * 70) * 6 : 0), y); ctx.scale(s, s);
  box(ctx, -150, -420, 300, 420, alert > 0.5 ? "#2a1218" : "#18203c", OUT, 7, 12);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
    const on = Math.sin(r * 3.1 + c * 7.7) > -0.2;
    ctx.fillStyle = alert > 0.5 ? (Math.sin(t * 9 + r + c) > 0 ? RED : "#5a1a22") : on ? "rgba(255,200,110,0.8)" : "#0d1124";
    ctx.fillRect(-118 + c * 64, -390 + r * 46, 40, 28);
  }
  ctx.restore();
  label(ctx, name, x, y - 470 * s, s, col, "#fff", 30);
};
// móvil con mensaje
const phone = (ctx: Ctx, x: number, y: number, s: number, t: number, o: { from?: string; msg?: string[]; red?: number; app?: number; tap?: number } = {}) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -190, -340, 380, 680, "#11162a", OUT, 8, 12);
  const red = o.red ?? 0;
  ctx.fillStyle = "#f2f4fb"; ctx.fillRect(-170, -310, 340, 620);
  if (o.app) {
    // pantalla de inicio con el icono de Booking
    ctx.fillStyle = "#1b2440"; ctx.fillRect(-170, -310, 340, 620);
    for (let i = 0; i < 8; i++) { if (i === 4) continue; ctx.fillStyle = ["#3a76f0", "#47d16a", "#ffbd2e", "#e8333d", "#7a5ac8", "#2f8fb0", "#ff8a5c", "#9aa3b8"][i]; ctx.fillRect(-140 + (i % 3) * 105, -270 + Math.floor(i / 3) * 120, 74, 74); }
    ctx.restore();
    const tap = o.tap ?? 0;
    bkIcon(ctx, x + (-140 + 105 + 37) * s, y + (-270 + 120 + 37) * s, 66 * s, 1 + 0.12 * Math.sin(clamp(tap) * Math.PI));
    return;
  }
  ctx.fillStyle = red > 0.5 ? RED : BLIGHT; ctx.fillRect(-170, -310, 340, 70);
  ctx.font = `700 26px ${MONO}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(o.from ?? "Mensaje", -150, -275);
  const msg = o.msg ?? [];
  if (msg.length) {
    ctx.font = `700 25px ${MONO}`;
    const bh = 46 + msg.length * 36;
    box(ctx, -150, -210, 290, bh, "#dfe6ff", OUT, 4, 5);
    msg.forEach((m, i) => { ctx.fillStyle = "#1b2440"; ctx.fillText(m, -134, -180 + i * 36); });
  }
  ctx.restore();
};
// correo
const mail = (ctx: Ctx, x: number, y: number, s: number, lines: string[], subj: string) => {
  if (!appWin(ctx, x, y, 720, 440, "Correo", s)) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `800 40px ${SANS}`; ctx.fillStyle = "#1b2440"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(subj, -320, -110);
  ctx.font = `700 28px ${MONO}`; ctx.fillStyle = "#56657a";
  lines.forEach((l, i) => ctx.fillText(l, -320, -30 + i * 46));
  ctx.restore();
};
const cursor = (ctx: Ctx, x: number, y: number, s = 1) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 56); ctx.lineTo(15, 42); ctx.lineTo(40, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(5, 10); ctx.lineTo(5, 44); ctx.lineTo(15, 34); ctx.lineTo(30, 35); ctx.closePath(); ctx.fill();
  ctx.restore();
};
// caja fuerte
const safe = (ctx: Ctx, x: number, y: number, s: number, t: number, broken: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -190, -190, 380, 380, "#3a4258", OUT, 8, 12);
  ctx.fillStyle = "#1b2030"; ctx.fillRect(-160, -160, 320, 320);
  // puerta que se abre
  const op = easeOut(clamp(broken));
  ctx.save(); ctx.translate(-160, 0); ctx.scale(1 - op * 0.85, 1); ctx.translate(160, 0);
  box(ctx, -160, -160, 320, 320, "#525c78", OUT, 6, 0);
  ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.rotate(t * 0.6); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = OUT; ctx.fillRect(-6, -110, 12, 50); } ctx.restore();
  ctx.restore();
  ctx.restore();
  ptxt(ctx, "SEGURIDAD", x, y + 250 * s, 40 * s, broken > 0.3 ? RED : "#dfe6ff");
};
// calendario
const calendar = (ctx: Ctx, x: number, y: number, s: number, top: string, big: string, col: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -130, -130, 260, 260, "#f2f4fb", OUT, 7, 10);
  ctx.fillStyle = col; ctx.fillRect(-130, -130, 260, 70);
  ctx.font = `700 28px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(top, 0, -95);
  ctx.font = `700 70px ${PIX}`; ctx.fillStyle = "#1b2440"; ctx.fillText(big, 0, 30);
  ctx.restore();
};
// avión de papel (enviar)
const plane = (ctx: Ctx, x: number, y: number, s: number, rot = -0.3) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-90, -10); ctx.lineTo(100, -60); ctx.lineTo(-20, 70); ctx.lineTo(-30, 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-74, -8); ctx.lineTo(84, -50); ctx.lineTo(-22, 54); ctx.lineTo(-28, 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#cfd6ea"; ctx.beginPath(); ctx.moveTo(-28, 16); ctx.lineTo(84, -50); ctx.lineTo(-12, 30); ctx.closePath(); ctx.fill();
  ctx.restore();
};
// campo de contraseña
const passField = (ctx: Ctx, x: number, y: number, s: number, t: number, t0: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -330, -60, 660, 120, "#f2f4fb", OUT, 6, 8);
  const k = clamp((t - t0) / 0.6);
  const n = Math.round(lerp(10, 0, clamp(k * 2)) + lerp(0, 12, clamp(k * 2 - 1)));
  ctx.fillStyle = "#1b2440";
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(-280 + i * 44, 0, 13, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
};

// ---------- subtítulos arriba, palabra a palabra, palabra clave en caja de selección ----------
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const KEYS = new Set(["web", "hackear", "ia", "apagado", "decepticon", "21000", "objetivo", "administradora", "trasera", "cookie", "clic", "secreto", "18", "permiso", "contrasenas", "internet", "mandaselo", "hacker"]);
const chunks = (() => {
  const res: { ws: Word[]; s: number; e: number }[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) res.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const endP = /[.,?!:]$/.test(w.w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (endP || cur.length >= 3 || len > 15) flush();
    const nx = words[i + 1];
    if (nx && nx.s - w.e > 0.35) flush();
  });
  flush();
  return res;
})();
const captions = (ctx: Ctx, t: number) => {
  const ci = chunks.findIndex((c, i) => t >= c.s - 0.05 && t < (chunks[i + 1]?.s ?? c.e + 0.8) - 0.05);
  if (ci < 0) return;
  const c = chunks[ci];
  const y = 330;
  ctx.save();
  ctx.font = `900 66px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:]$/, ""));
  const ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 22;
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const fit = Math.min(1, 960 / total);
  ctx.translate(W / 2, y); ctx.scale(fit, fit); ctx.translate(-W / 2, -y);
  let x = W / 2 - total / 2;
  parts.forEach((p, i) => {
    const said = t >= c.ws[i].s - 0.03;
    const key = KEYS.has(norm(p));
    if (key && said) {
      const k = easeOut(clamp((t - c.ws[i].s) / 0.18));
      const bx = x - 14, by = y - 50, bw = ws[i] + 28, bh = 100;
      ctx.save(); ctx.globalAlpha = k;
      ctx.fillStyle = "rgba(255,210,63,0.16)"; ctx.fillRect(bx, by, bw * k, bh);
      ctx.strokeStyle = YEL; ctx.lineWidth = 4; ctx.strokeRect(bx, by, bw * k, bh);
      ctx.fillStyle = "#fff"; ctx.strokeStyle = YEL; ctx.lineWidth = 3;
      [[bx, by], [bx + bw * k, by], [bx, by + bh], [bx + bw * k, by + bh]].forEach(([px, py]) => { ctx.fillRect(px - 8, py - 8, 16, 16); ctx.strokeRect(px - 8, py - 8, 16, 16); });
      ctx.restore();
    }
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = 14; ctx.textAlign = "left";
    ctx.strokeText(p, x, y);
    ctx.fillStyle = !said ? "rgba(255,255,255,0.45)" : "#ffffff";
    ctx.fillText(p, x, y);
    x += ws[i] + sp;
  });
  ctx.restore();
};

// ---------- piezas propias de este reel ----------
const PURP = "#9b5cff";
// imagen real entera (logo) sin tarjeta
const pic = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number) => {
  const im = IMGS[k];
  if (!im || s <= 0) return;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
};
// web genérica dentro de una ventana
const site = (ctx: Ctx, x: number, y: number, s: number, url: string, t: number, hit = 0) => {
  if (!appWin(ctx, x, y, 760, 520, url, s, { bar: "#2b3358" })) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = hit > 0.5 ? "#3a1218" : "#1c7a8c"; ctx.fillRect(-370, -205, 740, 120);
  ctx.font = `800 44px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(hit > 0.5 ? "ACCESO" : "Tu empresa", -330, -145);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = "#c3cbe0"; ctx.fillRect(-330, -40 + i * 50, i % 2 ? 420 : 560, 22); }
  box(ctx, -330, 170, 240, 60, hit > 0.5 ? RED : BLIGHT, OUT, 4, 4);
  ctx.font = `700 26px ${MONO}`; ctx.fillStyle = "#fff"; ctx.fillText(hit > 0.5 ? "ADMIN" : "Entrar", -296, 201);
  // candado de la web
  lock(ctx, 250, 60, 0.7, hit > 0.5 ? RED : GRN, hit);
  ctx.restore();
  void t;
};
// interruptor pixel (encendido / apagado)
const toggle = (ctx: Ctx, x: number, y: number, s: number, on: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -120, -55, 240, 110, on > 0.5 ? col : "#3a4258", OUT, 7, 8);
  const kx = lerp(-60, 60, easeInOut(clamp(on)));
  box(ctx, kx - 50, -45, 100, 90, "#f2f4fb", OUT, 5, 6);
  ctx.restore();
  ptxt(ctx, on > 0.5 ? "ON" : "OFF", x, y + 110 * s, 44 * s, on > 0.5 ? col : RED, s > 0 ? 1 : 0);
};
// terminal con líneas que se escriben
const term = (ctx: Ctx, x: number, y: number, w: number, h: number, s: number, lines: [string, string][], t: number, t0: number, title = "decepticon") => {
  if (!appWin(ctx, x, y, w, h, title, s, { bar: "#1b1f2e", bg: "#0b0f1a" })) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `700 30px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  lines.forEach(([txt, col], i) => {
    const k = clamp((t - t0 - i * 0.32) / 0.3);
    if (k <= 0) return;
    ctx.fillStyle = col; ctx.fillText(txt.slice(0, Math.ceil(txt.length * k)), -w / 2 + 30, -h / 2 + 90 + i * 52);
  });
  ctx.restore();
};
// caja del captcha: 14 caracteres, se ven n
const CAP = "K7Q2M9XA4RZ1P8";
const captcha = (ctx: Ctx, x: number, y: number, s: number, shown: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -430, -80, 860, 160, "#f2f4fb", OUT, 6, 8);
  ctx.font = `700 50px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let i = 0; i < 14; i++) {
    const vis = i < shown;
    const cx = -390 + i * 60;
    ctx.fillStyle = vis ? "#1b2440" : "#9aa3b8";
    ctx.fillText(vis ? CAP[i] : "•", cx, 4 + (vis ? Math.sin(t * 3 + i) * 3 : 0));
  }
  ctx.restore();
};
// galleta (cookie)
const cookie = (ctx: Ctx, x: number, y: number, s: number, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(6, 6, 80, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d49a54"; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3416";
  [[-30, -25], [25, -35], [10, 15], [-35, 30], [40, 30], [-5, -50]].forEach(([a, b]) => ctx.fillRect(a - 9, b - 9, 18, 18));
  ctx.restore();
};
// estrella pixel
const star = (ctx: Ctx, x: number, y: number, r: number, s: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const path = () => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); };
  ctx.translate(6, 6); path(); ctx.fillStyle = OUT; ctx.fill(); ctx.translate(-6, -6);
  path(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
};
// llave
const key = (ctx: Ctx, x: number, y: number, s: number, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.strokeStyle = OUT; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(-70, 0, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = YEL; ctx.lineWidth = 20; ctx.stroke();
  box(ctx, -26, -14, 160, 28, YEL, OUT, 6, 0);
  box(ctx, 90, 10, 22, 36, YEL, OUT, 5, 0); box(ctx, 50, 10, 22, 26, YEL, OUT, 5, 0);
  ctx.restore();
};
// diana de objetivo
const target = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 0.8);
  ctx.strokeStyle = RED; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = RED; ctx.fillRect(-5, -130, 10, 50); }
  ctx.restore();
};
// reloj contador
const timer = (ctx: Ctx, x: number, y: number, s: number, mins: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -250, -95, 500, 190, "#0b0f1a", OUT, 7, 10);
  const m = Math.floor(mins), sec = Math.floor((mins - m) * 60);
  ctx.font = `700 110px ${PIX}`; ctx.fillStyle = GRN; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(`${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`, 0, 8);
  ctx.restore();
};
// globo terráqueo pixel con puntos detectados
const globe = (ctx: Ctx, x: number, y: number, s: number, t: number, t0: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(8, 8, 300, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#14325a"; ctx.beginPath(); ctx.arc(0, 0, 292, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 292, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = "rgba(94,200,255,0.35)"; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(Math.cos((t * 0.4 + i * 0.6) % Math.PI)) * 292, 292, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-300, i * 110); ctx.lineTo(300, i * 110); ctx.stroke(); }
  // continentes (bloques) que se desplazan
  const off = (t * 40) % 600;
  ctx.fillStyle = "#2f7a55";
  [[-200, -150, 160, 110], [20, -120, 200, 90], [-120, 20, 120, 160], [120, 30, 150, 120], [-300, 60, 90, 80]].forEach(([a, b, w, h]) => {
    for (const d of [-600, 0, 600]) ctx.fillRect(a + off + d - 300, b, w, h);
  });
  ctx.restore();
  const pts: [number, number][] = [[-150, -90], [90, -60], [-60, 80], [190, 90], [-220, 130], [40, -190], [150, -150]];
  pts.forEach(([a, b], i) => {
    const k = clamp((t - t0 - i * 0.22) / 0.25);
    if (k <= 0) return;
    const pulse = ((t - t0 - i * 0.22) * 1.5) % 1;
    ctx.strokeStyle = `rgba(232,51,61,${1 - pulse})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(a, b, 12 + pulse * 40, 0, Math.PI * 2); ctx.stroke();
    box(ctx, a - 12 * k, b - 12 * k, 24 * k, 24 * k, RED, OUT, 4, 0);
  });
  ctx.restore();
};
// bot de IA (cabeza de monitor con ojos rojos): Decepticon
const aiBot = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2.5) * 6); ctx.scale(s, s);
  // antena
  ctx.fillStyle = OUT; ctx.fillRect(-8, -250, 16, 60); ctx.fillStyle = RED; ctx.fillRect(-18, -270, 36, 30);
  box(ctx, -170, -190, 340, 260, "#2a2f45", OUT, 8, 14);
  ctx.fillStyle = "#0b0f1a"; ctx.fillRect(-140, -160, 280, 200);
  const bl = Math.sin(t * 2.2) > 0.96 ? 0.15 : 1;
  ctx.fillStyle = RED; ctx.fillRect(-90, -100, 50, 40 * bl); ctx.fillRect(40, -100, 50, 40 * bl);
  ctx.fillStyle = "rgba(232,51,61,0.35)"; ctx.fillRect(-100, -110, 70, 60); ctx.fillRect(30, -110, 70, 60);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = Math.sin(t * 9 + i) > 0 ? RED : "#5a1a22"; ctx.fillRect(-75 + i * 26, -10, 18, 14); }
  box(ctx, -110, 70, 220, 120, "#2a2f45", OUT, 7, 8);
  ctx.restore();
};

const SKY: Record<string, [string, string, string]> = {
  a: ["#081022", "#10285a", "#1f5fb0"],
  b: ["#1d0606", "#4a0f14", "#b0302b"],
  c: ["#120f2e", "#2a2a66", "#7a5ac8"],
  d: ["#0e1a14", "#1f4a36", "#3aa070"],
};

const draw = (ctx: Ctx, t: number, frame: number) => {
  const T = {
    ia: S(13), deca: S(28), obj: S(45), mira: S(63), reto: S(67), caja: S(81), leyo: S(92), apag: S(106), ajuste: S(111), net: S(123), manda: S(131),
  };
  const zone = t < T.ia ? "a" : t < T.obj ? "c" : t < T.mira ? "b" : t < T.apag ? "a" : t < T.manda ? "b" : "d";
  const cuts = [T.ia, T.deca, S(38), T.obj, T.mira, T.reto, T.caja, T.leyo, T.apag, T.ajuste, T.net, T.manda];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));

  ctx.save();
  const shs = [shake(t, 0.05, 12, 0.4), shake(t, S(8), 10, 0.35), shake(t, S(25), 12, 0.4), shake(t, S(78), 10, 0.35), shake(t, S(110), 14, 0.45), shake(t, S(121), 14, 0.45)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const push = 1.12 + 0.04 * easeInOut(clamp((t - Math.max(0, lastCut)) / 3.5));
  ctx.translate(W / 2, 900); ctx.scale(push, push); ctx.translate(-W / 2 + skx, -900 + sky);
  drawSky(ctx, SKY[zone], t, 0, 1);
  drawGround(ctx, zone === "a" ? 0 : zone === "b" ? 1 : zone === "c" ? 0 : 2);
  rain(ctx, t, zone === "b" ? 0.7 : 0.35);

  // ===== 1. GANCHO: tu web + el atacante que no sabe hackear =====
  if (t < T.ia + 0.25) {
    const o = out(t, T.ia + 0.1);
    const hit = t > S(7) ? 1 : 0;
    site(ctx, 540, 760, (t < 0.02 ? 1 : pop(t, -0.4)) * o, "tuempresa.com", t, 0);
    if (t > S(4)) {
      hacker(ctx, 860, 1270, pop(t, S(4)) * o * 1.5, t, RED);
      if (hit) arrow(ctx, 790, 1060, 640, 900, clamp((t - S(7)) / 0.35), RED);
    }
    if (t > S(10)) label(ctx, "SIN SABER HACKEAR", 400, 1150, pop(t, S(10)) * o, RED, "#fff", 32);
  }

  // ===== 2. le basta con esta IA + lo que trae apagado =====
  if (t > T.ia - 0.2 && t < T.deca + 0.25) {
    const o = win01(t, T.ia, T.deca + 0.1);
    const sh = 1 - 0.35 * easeInOut(clamp((t - S(19)) / 0.4));
    const bx = lerp(540, 360, easeInOut(clamp((t - S(19)) / 0.4)));
    aiBot(ctx, bx, 900, pop(t, T.ia - 0.1) * o * 1.25 * sh, t);
    label(ctx, "IA", bx, 600 + (1 - sh) * 140, pop(t, S(17)) * o, RED, "#fff", 40);
    if (t > S(19)) {
      const q = pop(t, S(19)) * o;
      toggle(ctx, 780, 880, q * 1.1, 0);
      ptxt(ctx, "?", 780, 700, 150, YEL, q);
      if (t > S(25)) label(ctx, "APAGADO DE SERIE", 780, 1130, pop(t, S(25)) * o, YEL, OUT, 28);
    }
  }

  // ===== 3. Decepticon: GitHub real =====
  if (t > T.deca - 0.2 && t < T.obj + 0.25) {
    const o = win01(t, T.deca, T.obj + 0.1);
    if (t < S(38) + 0.25) {
      const q = out(t, S(38) + 0.1) * o;
      pic(ctx, "logo", 540, 640, 780, pop(t, T.deca - 0.1) * q);
      shot(ctx, "gh", 540, 950, 820, pop(t, S(31)) * q, 0);
      if (t > S(34)) label(ctx, "CLAUDE CODE PARA HACKEAR", 540, 1220, pop(t, S(34)) * q, PURP, "#fff", 30);
    }
    if (t > S(38) - 0.15) {
      const q = pop(t, S(38) - 0.15) * o;
      shot(ctx, "readme", 540, 860, 720, q, 0);
      // contador de estrellas
      const n = Math.round(lerp(0, 21000, easeOut(clamp((t - S(41)) / 0.9))));
      if (t > S(41)) {
        const c = pop(t, S(41)) * o;
        box(ctx, 540 - 250 * c, 1270 - 70 * c, 500 * c, 140 * c, "#11162a", OUT, 6, 8);
        star(ctx, 540 - 160 * c, 1270, 44, c);
        ptxt(ctx, `+${n.toLocaleString("es-ES")}`, 540 + 50 * c, 1272, 60 * c, YEL, c);
      }
    }
  }

  // ===== 4. objetivo → entra → admin → puerta trasera =====
  if (t > T.obj - 0.2 && t < T.mira + 0.25) {
    const o = win01(t, T.obj, T.mira + 0.1);
    const own = t > S(55) ? 1 : 0;
    building(ctx, 560, 1300, pop(t, T.obj - 0.1) * o * 1.15, t, "OBJETIVO", own ? RED : "#2b3358", own ? 1 : 0);
    if (t < S(52)) target(ctx, 560, 1060, pop(t, S(48)) * o * 1.3, t);
    const bx = lerp(200, 500, easeInOut(clamp((t - S(52)) / 0.5)));
    aiBot(ctx, bx, 1200, pop(t, S(50) - 0.1) * o * 0.45 * (t > S(52) + 0.5 ? 1 - clamp((t - S(52) - 0.5) / 0.2) : 1), t);
    if (t > S(55)) { key(ctx, 240, 930, pop(t, S(55)) * o * 1.0, -0.1); label(ctx, "ADMIN", 240, 800, pop(t, S(55)) * o, RED, "#fff", 40); }
    if (t > S(59)) {
      const q = pop(t, S(59)) * o;
      box(ctx, 860 - 45 * q, 1300 - 150 * q, 90 * q, 150 * q, "#5a3416", OUT, 6, 0);
      ctx.fillStyle = YEL; ctx.fillRect(860 + 20 * q, 1230, 12 * q, 12 * q);
      label(ctx, "PUERTA TRASERA", 870, 1090, q, YEL, OUT, 26);
    }
  }

  // ===== 5. mira cómo lo hace: plan y agentes =====
  if (t > T.mira - 0.2 && t < T.reto + 0.25) {
    const o = win01(t, T.mira, T.reto + 0.1);
    term(ctx, 540, 860, 880, 560, pop(t, T.mira - 0.1) * o, [
      ["> plan de ataque", "#dfe6ff"], ["  [1] reconocimiento", CYAN], ["  [2] explotación", YEL], ["  [3] post-explotación", RED], ["  agentes: 3 activos", GRN],
    ], t, T.mira);
  }

  // ===== 6. el reto del captcha y los dos errores =====
  if (t > T.reto - 0.2 && t < T.caja + 0.25) {
    const o = win01(t, T.reto, T.caja + 0.1);
    label(ctx, "RETO", 540, 520, pop(t, T.reto - 0.1) * o, "#2b3358", "#fff", 36);
    captcha(ctx, 540, 650, pop(t, S(69)) * o, 8, t);
    if (t > S(73)) {
      const q = pop(t, S(73)) * o;
      box(ctx, 120 * q + (1 - q) * 540, 790, 400 * q, 110 * q, "#f2f4fb", OUT, 5, 6);
      ctx.save(); ctx.globalAlpha = q; ctx.font = `700 28px ${MONO}`; ctx.fillStyle = "#56657a"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("captcha incorrecto", 320, 845); ctx.restore();
    }
    if (t > S(78)) {
      cookie(ctx, 760, 1080, pop(t, S(78)) * o * 1.1, Math.sin(t * 6) * 0.15);
      const q = pop(t, S(76)) * o;
      box(ctx, 560, 790, 400 * q, 110 * q, "#3a1218", RED, 6, 6);
      ctx.save(); ctx.globalAlpha = q; ctx.font = `700 30px ${MONO}`; ctx.fillStyle = "#ff8a8a"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("invalid padding", 760, 845); ctx.restore();
      label(ctx, "ERROR DISTINTO", 330, 1080, pop(t, S(80)) * o, YEL, OUT, 30);
    }
  }

  // ===== 7. caja fuerte que hace clic con cada número bueno =====
  if (t > T.caja - 0.2 && t < T.leyo + 0.25) {
    const o = win01(t, T.caja, T.leyo + 0.1);
    safe(ctx, 540, 900, pop(t, T.caja - 0.1) * o, t, 0);
    const clicks = [S(87), S(89), S(90), S(91)];
    clicks.forEach((c, i) => {
      if (t < c) return;
      const k = clamp((t - c) / 0.4);
      ptxt(ctx, "CLIC", 540 + (i % 2 ? 270 : -270), 640 + i * 90 - k * 30, 46, GRN, 1 - clamp((t - c - 0.9) / 0.3));
    });
    const n = 8 + clicks.filter((c) => t > c).length;
    captcha(ctx, 540, 1260, pop(t, S(86)) * o * 0.8, n, t);
  }

  // ===== 8. leyó el secreto entero sin la clave, en 18 minutos =====
  if (t > T.leyo - 0.2 && t < T.apag + 0.25) {
    const o = win01(t, T.leyo, T.apag + 0.1);
    const n = Math.min(14, 12 + Math.floor(clamp((t - S(95)) / 0.6) * 3));
    captcha(ctx, 540, 600, pop(t, T.leyo - 0.1) * o * 0.95, n, t);
    if (t > S(97)) checkMark(ctx, 540, 760, pop(t, S(97)) * o, GRN);
    if (t > S(99) && t < S(103)) { key(ctx, 540, 960, pop(t, S(99)) * o, 0); if (t > S(101)) crossMark(ctx, 640, 960, pop(t, S(101)) * o); label(ctx, "SIN LA CLAVE", 540, 1120, pop(t, S(100)) * o, RED, "#fff", 32); }
    if (t > S(103)) {
      const q = pop(t, S(103)) * o;
      timer(ctx, 540, 1000, q, lerp(0, 18, easeOut(clamp((t - S(103)) / 1.0))));
      label(ctx, "18 MINUTOS", 540, 1180, pop(t, S(105)) * o, GRN, OUT, 36);
    }
  }

  // ===== 9. ¿y lo que viene apagado? → permiso apagado =====
  if (t > T.apag - 0.2 && t < T.net + 0.25) {
    const o = win01(t, T.apag, T.net + 0.1);
    if (t < T.ajuste + 0.2) {
      const q = out(t, T.ajuste + 0.1) * o;
      toggle(ctx, 540, 880, pop(t, T.apag - 0.1) * q * 1.6, 0);
      ptxt(ctx, "?", 540, 620, 180, YEL, pop(t, S(108)) * q);
    } else {
      const q = pop(t, T.ajuste - 0.1) * o;
      if (appWin(ctx, 540, 860, 860, 560, "ajustes · decepticon", q, { bar: "#1b1f2e" })) {
        ctx.save(); ctx.translate(540, 860); ctx.scale(q, q);
        ctx.font = `800 40px ${SANS}`; ctx.fillStyle = "#1b2440"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText("Pedirte permiso antes de:", -380, -150);
        ctx.font = `700 32px ${MONO}`; ctx.fillStyle = "#56657a";
        ctx.fillText("· robar contraseñas", -380, -60);
        ctx.fillText("· romper cosas", -380, 0);
        ctx.restore();
        toggle(ctx, 540 + 230 * q, 860 + 150 * q, q * 0.8, 0);
      }
      if (t > S(118)) label(ctx, "APAGADO POR DEFECTO", 540, 1240, pop(t, S(118)) * o, RED, "#fff", 32);
      if (t > S(121)) passField(ctx, 540, 520, pop(t, S(121)) * o * 0.8, t, S(121));
    }
  }

  // ===== 10. ya la detectan en internet =====
  if (t > T.net - 0.2 && t < T.manda + 0.25) {
    const o = win01(t, T.net, T.manda + 0.1);
    globe(ctx, 540, 880, pop(t, T.net - 0.1) * o * 1.05, t, S(127));
    if (t > S(127)) label(ctx, "DETECTADA", 540, 1260, pop(t, S(127)) * o, RED, "#fff", 36);
  }

  // ===== 11. mándaselo a quien lleve la web de tu empresa =====
  if (t > T.manda - 0.2) {
    const o = pop(t, T.manda - 0.1);
    const fly = easeInOut(clamp((t - S(132)) / 0.9));
    site(ctx, 540, 900, pop(t, S(136)) * 0.85, "tuempresa.com", t, 0);
    plane(ctx, lerp(200, 820, fly), lerp(1150, 640, fly) - Math.sin(fly * Math.PI) * 120, o * 1.0, lerp(-0.2, -0.45, fly));
    if (t > S(142)) { const q = pop(t, S(142)); checkMark(ctx, 820, 700, q, GRN); label(ctx, "PRUÉBALA TÚ ANTES", 540, 1250, q, GRN, OUT, 32); }
  }

  // ===== mascota: abajo en el centro =====
  const m0 = 0.9;
  if (t >= m0) {
    const inP = easeOut(clamp((t - m0) / 0.5));
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if ([S(13), S(28), S(45), S(67), S(81), S(106), S(123)].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    else if (t > S(103) && t < S(106)) g = GEST.cheer(t);
    else if (t > S(119) && t < S(123)) g = GEST.shrug(t);
    else if (t > T.manda) g = GEST.wave(t);
    mascot(ctx, { x: 540, y: lerp(1850, GROUND + 150, inP), s: 0.3, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir: 1, aura: 0.3, ...g, viento: 0.6 });
  }

  const fl = 1 - clamp((t - lastCut) / 0.2);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.12 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
  const fo = clamp((t - (END - 0.5)) / 0.5);
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
};
void E;

const loadImgs = () =>
  Promise.all(
    (Object.keys(IMG_FILES) as ImgKey[]).map(
      (k) =>
        new Promise<void>((res) => {
          const im = new Image();
          im.onload = () => { IMGS[k] = im; res(); };
          im.onerror = () => { console.warn("no carga", k); res(); };
          im.src = staticFile(IMG_FILES[k]);
        }),
    ),
  );

export const DecepticonReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), loadImgs(),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps, frame);
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ background: "#141a3a" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/decepticon.wav")} /> : null}
    </AbsoluteFill>
  );
};

// ---------- portada 1080x1920 (sin cara) ----------
const drawThumb = (ctx: Ctx) => {
  const t = 2.0;
  ctx.save(); ctx.translate(W / 2, 1000); ctx.scale(1.12, 1.12); ctx.translate(-W / 2, -1000);
  drawSky(ctx, SKY.b, t, 0, 1); drawGround(ctx, 1); rain(ctx, t, 0.6);
  site(ctx, 520, 1230, 0.85, "tuempresa.com", t, 1);
  aiBot(ctx, 540, 820, 0.95, 0.4);
  ctx.restore();
  mascot(ctx, { x: 900, y: 1720, s: 0.36, t: 0.5, talk: 0.8, dir: -1, aura: 0.3, ...GEST.point(0.5), viento: 0.6 });
  pic(ctx, "logo", 430, 1700, 700, 1);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const line = (txt: string, y: number, size: number, boxCol?: string) => {
    ctx.font = `900 ${size}px ${SANS}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(txt).width;
    if (boxCol) { ctx.fillStyle = boxCol; ctx.fillRect(W / 2 - w / 2 - 30, y - size * 0.62, w + 60, size * 1.24); }
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = boxCol ? 0 : 18; if (!boxCol) ctx.strokeText(txt, W / 2, y);
    ctx.fillStyle = boxCol ? OUT : "#fff"; ctx.fillText(txt, W / 2, y);
  };
  line("LA IA QUE", 330, 120);
  line("HACKEA SOLA", 480, 118, YEL);
};
export const DecepticonThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("portada"));
  useEffect(() => {
    Promise.all([document.fonts.load(`900 120px ${SANS}`), document.fonts.load(`800 40px ${SANS}`), document.fonts.load(`700 30px ${PIX}`), document.fonts.load(`700 30px ${MONO}`), loadImgs()]).then(() => {
      const ctx = ref.current!.getContext("2d")!; drawThumb(ctx); continueRender(handle);
    });
  }, [handle]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
