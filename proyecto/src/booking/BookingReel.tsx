// Reel "Booking: puede que alguien tenga tu pasaporte y tu selfie" (2026-12-18), voz de Adnan, mundo Gotham pixel
// con capturas reales de la noticia. Estilo speedy: subtítulos arriba con caja de selección, mascota abajo en el centro.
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
import WORDS from "./booking_words.json";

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
const IMG_FILES = { breach: "booking/breachnews.png", contrail: "booking/contrail.png", sulat: "booking/sulat.png" };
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
const KEYS = new Set(["booking", "avisado", "pasaporte", "selfie", "selfies", "contestar", "empresa", "dni", "verificaste", "contrasena", "cara", "cuentas", "guardados", "verificarte", "seguridad", "nadie", "sentimos", "estafa", "app", "mandaselo"]);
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

const SKY: Record<string, [string, string, string]> = {
  a: ["#081022", "#10285a", "#1f5fb0"],
  b: ["#1d0606", "#4a0f14", "#b0302b"],
  c: ["#120f2e", "#2a2a66", "#7a5ac8"],
  d: ["#0e1a14", "#1f4a36", "#3aa070"],
};

const draw = (ctx: Ctx, t: number, frame: number) => {
  // tiempos (índices de palabra de la transcripción)
  const T = {
    news: S(6), pas: S(8), fin: S(17), noent: S(28), ver: S(41), solo: S(48), pass: S(54), cara: S(58), con: S(66),
    fij: S(86), webs: S(99), quedan: S(106), mira: S(113), filtra: S(116), correo: S(121), ojo: S(129), entra: S(155), manda: S(160),
  };
  const zone = t < T.noent ? "a" : t < T.pass ? "b" : t < T.webs ? "c" : t < T.ojo ? "b" : "d";
  const cuts = [T.news, T.pas, T.fin, T.noent, T.ver, T.solo, T.pass, T.cara, T.con, T.fij, T.webs, T.quedan, T.filtra, T.correo, T.ojo, T.entra, T.manda];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));

  ctx.save();
  const shs = [shake(t, 0.05, 12, 0.4), shake(t, S(8), 12, 0.4), shake(t, S(35), 12, 0.4), shake(t, S(113), 18, 0.5), shake(t, S(154), 16, 0.45)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  // cámara que no para: empuje lento que se reinicia en cada escena
  const push = 1.12 + 0.04 * easeInOut(clamp((t - Math.max(0, lastCut)) / 3.5));
  ctx.translate(W / 2, 900); ctx.scale(push, push); ctx.translate(-W / 2 + skx, -900 + sky);
  drawSky(ctx, SKY[zone], t, 0, 1);
  drawGround(ctx, zone === "a" ? 0 : zone === "b" ? 1 : zone === "c" ? 0 : 2);
  rain(ctx, t, zone === "b" ? 0.7 : 0.35);

  // ===== 1. GANCHO: Booking + capturas reales =====
  if (t < T.pas + 0.25) {
    const o = out(t, T.pas + 0.1);
    const lift = easeInOut(clamp((t - T.news) / 0.5));
    const ho = 1 - clamp((t - T.news) / 0.25);
    bkIcon(ctx, 540, 760, 230, o * ho);
    bkWordmark(ctx, 540, 980, 92, o * ho);
    if (ho > 0) { ctx.save(); ctx.globalAlpha = ho; stamp(ctx, "ALERTA", 540, 1170, t, 0.0, RED, -0.1, 80); ctx.restore(); }
    // tres titulares reales en abanico
    shot(ctx, "breach", 290, 880, 420, pop(t, T.news) * o, -0.07);
    shot(ctx, "sulat", 790, 880, 420, pop(t, T.news + 0.18) * o, 0.07);
    shot(ctx, "contrail", 540, 860, 450, pop(t, T.news + 0.36) * o, 0);
  }

  // ===== 2. tu pasaporte y tu selfie → hacker =====
  if (t > T.pas - 0.2 && t < T.fin + 0.25) {
    const o = win01(t, T.pas, T.fin + 0.1);
    hacker(ctx, 540, 1230, pop(t, T.pas - 0.1) * o * 2.2, t, RED);
    const k1 = easeInOut(clamp((t - S(13) - 0.2) / 0.5)), k2 = easeInOut(clamp((t - S(16) - 0.1) / 0.4));
    passport(ctx, lerp(260, 330, k1), lerp(700, 800, k1), pop(t, S(13)) * o * 1.05, -0.12, 0.6 + 0.4 * Math.sin(t * 8));
    selfie(ctx, lerp(820, 750, k2), lerp(700, 800, k2), pop(t, S(15)) * o * 1.0, t, 0.1, 1);
    label(ctx, "TUS DATOS", 540, 560, pop(t, S(12)) * o, RED, "#fff", 34);
  }

  // ===== 3. bucle abierto: qué mensaje no contestar =====
  if (t > T.fin - 0.2 && t < T.noent + 0.25) {
    const o = win01(t, T.fin, T.noent + 0.1);
    phone(ctx, 540, 860, pop(t, T.fin - 0.1) * o * 0.95, t, { from: "Nuevo mensaje", msg: ["█████ ████", "██████ ███", "████ ██"] });
    ptxt(ctx, "?", 540, 900, 260, YEL, pop(t, S(24)) * o);
    label(ctx, "AL FINAL", 540, 1260, pop(t, S(18)) * o, "#2b3358", YEL, 34);
  }

  // ===== 4. no entraron en Booking, sino en el proveedor =====
  if (t > T.noent - 0.2 && t < T.ver + 0.25) {
    const o = win01(t, T.noent, T.ver + 0.1);
    const bk = pop(t, T.noent - 0.1) * o;
    building(ctx, 280, 1250, bk * 0.95, t, "BOOKING", BLIGHT, 0);
    if (t > S(31)) checkMark(ctx, 380, 870, pop(t, S(31)) * o, GRN);
    const vd = pop(t, S(33)) * o;
    building(ctx, 800, 1250, vd * 0.95, t, "VERIFICACIÓN", "#7a5ac8", t > S(37) ? 1 : 0);
    if (t > S(35)) arrow(ctx, 420, 1050, 640, 1050, clamp((t - S(35)) / 0.35), YEL);
    if (t > S(37)) hacker(ctx, 960, 1250, pop(t, S(37)) * o * 1.1, t, RED);
    label(ctx, "PROVEEDOR EXTERNO", 800, 1320, pop(t, S(36)) * o, "#11162a", "#dfe6ff", 28);
  }

  // ===== 5. pasaportes, DNI y selfies =====
  if (t > T.ver - 0.2 && t < T.solo + 0.25) {
    const o = win01(t, T.ver, T.solo + 0.1);
    building(ctx, 540, 1300, pop(t, T.ver - 0.1) * o * 0.6, t, "VERIFICACIÓN", "#7a5ac8", 1);
    passport(ctx, 220, 760, pop(t, S(44)) * o * 0.95, -0.1);
    idCard(ctx, 540, 640, pop(t, S(45)) * o * 0.95, 0.03);
    selfie(ctx, 860, 760, pop(t, S(47)) * o * 0.95, t, 0.08, 1);
    if (t > S(43)) { ctx.save(); ctx.globalAlpha = o; stamp(ctx, "EXPUESTO", 540, 1010, t, S(43) + 0.1, RED, -0.08, 64); ctx.restore(); }
  }

  // ===== 6. solo si verificaste tu cuenta =====
  if (t > T.solo - 0.2 && t < T.pass + 0.25) {
    const o = win01(t, T.solo, T.pass + 0.1);
    if (appWin(ctx, 540, 840, 800, 520, "booking.com · Cuenta", pop(t, T.solo - 0.1) * o, { bar: BBLUE })) {
      ctx.save(); const s = pop(t, T.solo - 0.1) * o; ctx.translate(540, 840); ctx.scale(s, s);
      ctx.fillStyle = "#9fb3c8"; ctx.beginPath(); ctx.arc(-250, -60, 70, 0, Math.PI * 2); ctx.fill();
      ctx.font = `800 40px ${SANS}`; ctx.fillStyle = "#1b2440"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Tu cuenta", -150, -80);
      ctx.fillStyle = "#c3cbe0"; ctx.fillRect(-150, -30, 300, 22);
      const v = clamp((t - S(51)) / 0.3);
      box(ctx, -320, 80, 640, 110, v > 0 ? "#dff5e5" : "#e6e9f2", OUT, 5, 6);
      ctx.font = `800 36px ${SANS}`; ctx.fillStyle = v > 0 ? "#1c7a3a" : "#56657a"; ctx.fillText(v > 0 ? "Cuenta verificada" : "Verificar identidad", -290, 135);
      ctx.restore();
      if (t > S(51)) checkMark(ctx, 540 + 250 * s, 840 + 135 * s, pop(t, S(51)) * o * 0.85, GRN);
    }
    label(ctx, "SOLO SI TE VERIFICASTE", 540, 1240, pop(t, S(49)) * o, YEL, OUT, 30);
  }

  // ===== 7. una contraseña se cambia =====
  if (t > T.pass - 0.2 && t < T.cara + 0.25) {
    const o = win01(t, T.pass, T.cara + 0.1);
    ptxt(ctx, "CONTRASEÑA", 540, 640, 60, "#dfe6ff", pop(t, T.pass - 0.1) * o);
    passField(ctx, 540, 820, pop(t, T.pass - 0.1) * o, t, S(56));
    if (t > S(57)) checkMark(ctx, 540, 1050, pop(t, S(57)) * o * 1.2, GRN);
    label(ctx, "SE CAMBIA", 540, 1220, pop(t, S(57)) * o, GRN, OUT, 34);
  }

  // ===== 8. tu cara y tu fecha de nacimiento, no =====
  if (t > T.cara - 0.2 && t < T.con + 0.25) {
    const o = win01(t, T.cara, T.con + 0.1);
    selfie(ctx, 330, 800, pop(t, S(59) - 0.1) * o, t, -0.05, 0);
    calendar(ctx, 760, 800, pop(t, S(62)) * o, "NACIMIENTO", "12·03", "#7a5ac8");
    if (t > S(65)) { crossMark(ctx, 430, 960, pop(t, S(65)) * o); crossMark(ctx, 860, 960, pop(t, S(65) + 0.1) * o); }
    if (t > S(65)) label(ctx, "PARA SIEMPRE", 540, 1220, pop(t, S(65)) * o, RED, "#fff", 34);
  }

  // ===== 9. DNI + selfie a juego → cuentas a tu nombre =====
  if (t > T.con - 0.2 && t < T.fij + 0.25) {
    const o = win01(t, T.con, T.fij + 0.1);
    const snap = easeInOut(clamp((t - S(73)) / 0.4));
    const gone = easeInOut(clamp((t - S(81)) / 0.4));
    const sc = lerp(1, 0.55, gone);
    idCard(ctx, lerp(320, 430, snap), lerp(800, lerp(800, 620, gone), snap), pop(t, S(68)) * o * 0.8 * sc, -0.05);
    selfie(ctx, lerp(800, 690, snap), lerp(800, lerp(800, 620, gone), snap), pop(t, S(71)) * o * 0.8 * sc, t, 0.05, 0);
    if (t > S(74)) hacker(ctx, 540, 1240, pop(t, S(74)) * o * 1.6 * (1 - gone), t, RED);
    if (t > S(76) && t < S(81)) label(ctx, "SE HACE PASAR POR TI", 540, 1000, pop(t, S(76)) * o, RED, "#fff", 30);
    ["BANCO", "PRÉSTAMO", "MÓVIL"].forEach((nm, i) => {
      const q = pop(t, S(81) + i * 0.22) * o;
      if (q <= 0) return;
      const xx = 220 + i * 320;
      appWin(ctx, xx, 900, 280, 200, nm, q, { bar: "#2b3358" });
      checkMark(ctx, xx, 930, pop(t, S(82) + 0.15 + i * 0.22) * o * 0.8, GRN);
    });
    if (t > S(84)) label(ctx, "A TU NOMBRE", 540, 1080, pop(t, S(84)) * o, YEL, OUT, 34);
  }

  // ===== 10. si se pudieron robar semanas después, seguían guardados =====
  if (t > T.fij - 0.2 && t < T.webs + 0.25) {
    const o = win01(t, T.fij, T.webs + 0.1);
    calendar(ctx, 310, 700, pop(t, T.fij) * o * 0.8, "TE VERIFICAS", "DÍA 1", GRN);
    if (t > S(92)) arrow(ctx, 430, 700, 650, 700, clamp((t - S(92)) / 0.4), YEL);
    calendar(ctx, 770, 700, pop(t, S(93)) * o * 0.8, "ROBO", "DÍA X", RED);
    // cajón del servidor con selfies apilados
    const dr = pop(t, S(95)) * o;
    if (dr > 0) {
      ctx.save(); ctx.translate(540, 1100); ctx.scale(dr, dr);
      box(ctx, -300, -110, 600, 220, "#20284c", OUT, 7, 10);
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-220 + i * 110, 0); ctx.scale(0.32, 0.32); ctx.fillStyle = "#e3b48d"; ctx.beginPath(); ctx.ellipse(0, -10, 62, 76, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = OUT; ctx.fillRect(-28, -20, 14, 14); ctx.fillRect(14, -20, 14, 14); ctx.restore(); }
      ctx.restore();
    }
    if (t > S(98)) label(ctx, "SEGUÍAN GUARDADOS", 540, 940, pop(t, S(98)) * o, RED, "#fff", 32);
  }

  // ===== 11. todas las webs te empujan a verificarte =====
  if (t > T.webs - 0.2 && t < T.quedan + 0.25) {
    const o = win01(t, T.webs, T.quedan + 0.1);
    const pos: [number, number][] = [[340, 620], [740, 700], [420, 890], [740, 1060], [350, 1150]];
    pos.forEach(([x, y], i) => {
      const q = pop(t, T.webs - 0.1 + i * 0.22) * o;
      if (!appWin(ctx, x, y, 400, 210, ["app", "red social", "banco", "tienda", "juego"][i], q)) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
      ctx.font = `800 30px ${SANS}`; ctx.fillStyle = "#1b2440"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Verifica tu identidad", 0, 10);
      box(ctx, -90, 46, 180, 46, BLIGHT, OUT, 4, 4); ctx.font = `700 24px ${MONO}`; ctx.fillStyle = "#fff"; ctx.fillText("Empezar", 0, 70);
      ctx.restore();
    });
    const cx = lerp(900, 760, easeInOut(clamp((t - S(103)) / 0.6))), cy = lerp(1300, 1150, easeInOut(clamp((t - S(103)) / 0.6)));
    if (t > S(103)) cursor(ctx, cx, cy, 1.2);
  }

  // ===== 12. se quedan tu cara por seguridad... y mira qué seguridad =====
  if (t > T.quedan - 0.2 && t < T.filtra + 0.25) {
    const o = win01(t, T.quedan, T.filtra + 0.1);
    const br = clamp((t - S(113)) / 0.5);
    safe(ctx, 540, 860, pop(t, T.quedan - 0.1) * o, t, br);
    const inK = easeInOut(clamp((t - S(108)) / 0.6));
    if (t < S(113) + 0.1) selfie(ctx, lerp(850, 540, inK), lerp(620, 860, inK), pop(t, S(107)) * o * lerp(0.7, 0.2, inK), t, 0.1, 0);
    if (br > 0) {
      for (let i = 0; i < 6; i++) {
        const k = easeOut(clamp((t - S(113) - i * 0.08) / 0.7));
        const ang = -Math.PI / 2 + (i - 2.5) * 0.45;
        selfie(ctx, 540 + Math.cos(ang) * 420 * k, 860 + Math.sin(ang) * 360 * k, o * 0.32 * k, t, ang * 0.2, 0);
      }
      hacker(ctx, 880, 1250, pop(t, S(114)) * o * 1.2, t, RED);
    }
  }

  // ===== 13. nadie paga: "lo sentimos" =====
  if (t > T.filtra - 0.2 && t < T.ojo + 0.25) {
    const o = win01(t, T.filtra, T.ojo + 0.1);
    if (t < T.correo + 0.2) {
      const q = out(t, T.correo + 0.1) * o;
      building(ctx, 540, 1250, pop(t, T.filtra - 0.1) * q * 0.9, t, "VERIFICACIÓN", "#7a5ac8", 1);
      const c = pop(t, S(119)) * q;
      if (c > 0) { ctx.save(); ctx.translate(540, 600); ctx.scale(c * 0.8, c * 0.8); ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(6, 6, 110, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2); ctx.fill(); ctx.restore(); ptxt(ctx, "€", 540, 606, 120 * c, "#b8860b"); }
      if (t > S(120)) crossMark(ctx, 640, 520, pop(t, S(120)) * q);
    }
    if (t > T.correo - 0.15) {
      const q = pop(t, T.correo - 0.15) * o;
      const bin = easeInOut(clamp((t - S(127)) / 0.5));
      mail(ctx, lerp(540, 540, bin), lerp(860, 1180, bin), q * lerp(1, 0.25, bin), ["Hemos detectado un", "incidente de seguridad.", "Tus datos pueden..."], "Lo sentimos");
    }
  }

  // ===== 14. Booking no te va a pedir por mensaje... es estafa =====
  if (t > T.ojo - 0.2 && t < T.entra + 0.25) {
    const o = win01(t, T.ojo, T.entra + 0.1);
    phone(ctx, 350, 900, pop(t, T.ojo - 0.1) * o * 0.95, t, { from: "\"Booking\"", msg: ["Verifica tu", "reserva o se", "cancelará"], red: t > S(154) ? 1 : 0 });
    const items: [string, number][] = [["SELFIE", 141], ["DNI", 143], ["CÓDIGO", 145], ["PAGO", 148]];
    items.forEach(([nm, wi], i) => {
      const q = pop(t, S(wi) - 0.1) * o;
      label(ctx, nm, 770, 640 + i * 150, q, "#11162a", "#fff", 36);
      crossMark(ctx, 930, 640 + i * 150, pop(t, S(wi) + 0.15) * o * 0.75);
    });
    if (t > S(154)) { ctx.save(); ctx.globalAlpha = o; stamp(ctx, "ESTAFA", 540, 1250, t, S(154), RED, -0.1, 90); ctx.restore(); }
  }

  // ===== 15. entra tú en la app =====
  if (t > T.entra - 0.2 && t < T.manda + 0.25) {
    const o = win01(t, T.entra, T.manda + 0.1);
    phone(ctx, 540, 880, pop(t, T.entra - 0.1) * o, t, { app: 1, tap: (t - S(157)) / 0.3 });
    const k = easeInOut(clamp((t - S(155)) / 0.5));
    cursor(ctx, lerp(800, 620, k), lerp(1150, 790, k), 1.3);
    if (t > S(159)) checkMark(ctx, 760, 620, pop(t, S(159)) * o, GRN);
  }

  // ===== 16. mándaselo a quien lo reserve todo por Booking =====
  if (t > T.manda - 0.2) {
    const o = pop(t, T.manda - 0.1);
    const fly = easeInOut(clamp((t - S(161)) / 0.9));
    plane(ctx, lerp(260, 800, fly), lerp(900, 640, fly) - Math.sin(fly * Math.PI) * 120, o * 1.1, lerp(-0.2, -0.45, fly));
    bkIcon(ctx, 540, 1080, 150, pop(t, S(166)) * 1);
    label(ctx, "COMPÁRTELO", 540, 1220 - 330, pop(t, S(162)), BLIGHT, "#fff", 34);
  }

  // ===== mascota: abajo en el centro =====
  const m0 = 0.9;
  if (t >= m0) {
    const inP = easeOut(clamp((t - m0) / 0.5));
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if ([S(8), S(28), S(44), S(65), S(86), S(113), S(129), S(154)].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    else if (t > S(116) && t < S(129)) g = GEST.shrug(t);
    else if (t > T.manda) g = GEST.wave(t);
    mascot(ctx, { x: 540, y: lerp(1850, GROUND + 150, inP), s: 0.3, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir: 1, aura: 0.3, ...g, viento: 0.6 });
  }

  const fl = 1 - clamp((t - lastCut) / 0.2);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.12 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  // grano
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
  // fundido final corto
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

export const BookingReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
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
      {withAudio ? <Audio src={staticFile("mix/booking.wav")} /> : null}
    </AbsoluteFill>
  );
};

// ---------- portada 1080x1920 (sin cara) ----------
const drawThumb = (ctx: Ctx) => {
  const t = 2.0;
  ctx.save(); ctx.translate(W / 2, 1000); ctx.scale(1.15, 1.15); ctx.translate(-W / 2, -1000);
  drawSky(ctx, SKY.b, t, 0, 1); drawGround(ctx, 1); rain(ctx, t, 0.6);
  hacker(ctx, 540, 1330, 2.4, 0.3, RED);
  passport(ctx, 300, 950, 1.25, -0.14, 1);
  selfie(ctx, 790, 950, 1.2, t, 0.12, 0);
  bkIcon(ctx, 540, 760, 150, 1);
  ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // título: una palabra en caja
  const line = (txt: string, y: number, size: number, boxCol?: string) => {
    ctx.font = `900 ${size}px ${SANS}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(txt).width;
    if (boxCol) { ctx.fillStyle = boxCol; ctx.fillRect(W / 2 - w / 2 - 30, y - size * 0.62, w + 60, size * 1.24); }
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = boxCol ? 0 : 18; if (!boxCol) ctx.strokeText(txt, W / 2, y);
    ctx.fillStyle = boxCol ? OUT : "#fff"; ctx.fillText(txt, W / 2, y);
  };
  line("¿TIENEN TU", 330, 120);
  line("PASAPORTE?", 480, 130, YEL);
};
export const BookingThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("portada"));
  useEffect(() => {
    Promise.all([document.fonts.load(`900 120px ${SANS}`), document.fonts.load(`700 30px ${PIX}`), document.fonts.load(`700 30px ${MONO}`)]).then(() => {
      const ctx = ref.current!.getContext("2d")!; drawThumb(ctx); continueRender(handle);
    });
  }, [handle]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
