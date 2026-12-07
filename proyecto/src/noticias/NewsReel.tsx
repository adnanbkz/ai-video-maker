// Motor común de los reels de noticias (2026-11-28): capturas reales de las webs que pasan cada ~2 s, fondos que cambian
// por bloque, mascota que explica y cambia de lado, subtítulos 2–3 palabras y móvil "Seguir" al final.
// Cada reel es un Spec (src/noticias/specs.ts). Estilos: gotham (ciberseguridad), space, social.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/700.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng, rr } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";

export type Word = { w: string; s: number; e: number };
export type Shot =
  | { at: string; k: "page"; img: string; url: string; zoom?: number }
  | { at: string; k: "photo"; img: string; label?: string; contain?: boolean }
  | { at: string; k: "big"; val: string; sub: string; col?: string; img?: string; count?: number }
  | { at: string; k: "logos"; imgs: string[]; label?: string };
export type Stamp = { at: string; txt: string; col?: string };
export type Spec = {
  id: string; voice: string; theme: "gotham" | "space" | "social";
  words: Word[]; env: number[]; shots: Shot[]; stamps: Stamp[]; blocks: string[]; keys: string[];
  palettes: [string, string, string][];
};

const OUT = "#0b0d14";
const YEL = "#FFD23F";
const RED = "#e8333d";
const TQ = "#14D3D6";
const SANS = "Montserrat";
const MONO = "JetBrains Mono";
const GROUND = 1445;

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const prepWords = (raw: Word[]): Word[] => {
  const i = raw.findIndex((w, k) => k > raw.length - 7 && norm(w.w).startsWith("noticias"));
  return i < 0 ? raw : [...raw.slice(0, i), { w: "noticiasde.ia", s: raw[i].s, e: raw[raw.length - 1].e }];
};
export const makeA = (words: Word[]) => (q: string): number => {
  const [qq, nn] = q.split("#");
  const n = nn ? parseInt(nn) : 1;
  const opts = qq.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q}`);
};
export const endOf = (words: Word[]) => words[words.length - 1].e + 2.2;

// ---------- imágenes ----------
const IMGS: Record<string, HTMLImageElement> = {};
const loadImgs = (names: string[]) =>
  Promise.all(names.map((n) => new Promise<void>((res) => {
    if (IMGS[n]) return res();
    const im = new Image();
    im.onload = () => { IMGS[n] = im; res(); };
    im.onerror = () => { console.warn("no carga", n); res(); };
    im.src = staticFile("noticias/" + n);
  })));

// ---------- fondos ----------
const skyline = (ctx: Ctx, t: number, tint: string, seed: number, base: number, hMin: number, hVar: number, dark: string, par: number) => {
  const r = rng(seed);
  ctx.save();
  let x = -40 - ((t * par) % 200);
  while (x < W + 200) {
    const w = 70 + r() * 110, h = hMin + r() * hVar;
    ctx.fillStyle = dark; ctx.fillRect(x, base - h, w, h + 400);
    if (r() > 0.6) ctx.fillRect(x + w / 2 - 6, base - h - 70, 12, 70);
    for (let yy = base - h + 20; yy < base - 10; yy += 28)
      for (let xx = x + 10; xx < x + w - 12; xx += 20) {
        const ph = r();
        if (ph > 0.74) { ctx.fillStyle = ph > 0.94 ? tint : "rgba(255,206,120,0.5)"; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 2 + ph * 40); ctx.fillRect(xx, yy, 9, 13); ctx.globalAlpha = 1; }
      }
    x += w + 8;
  }
  ctx.restore();
};
const drawBg = (ctx: Ctx, sp: Spec, t: number, pal: [string, string, string], frame: number) => {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, pal[0]); g.addColorStop(0.55, pal[1]); g.addColorStop(1, pal[0]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (sp.theme === "gotham") {
    // luna + foco que barre el cielo
    const mg = ctx.createRadialGradient(820, 300, 10, 820, 300, 420);
    mg.addColorStop(0, "rgba(255,240,210,0.55)"); mg.addColorStop(0.15, "rgba(255,240,210,0.18)"); mg.addColorStop(1, "rgba(255,240,210,0)");
    ctx.fillStyle = mg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.16; ctx.translate(300, 1500); ctx.rotate(-0.5 + Math.sin(t * 0.5) * 0.35);
    const bg = ctx.createLinearGradient(0, 0, 0, -1700); bg.addColorStop(0, pal[2]); bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-260, -1700); ctx.lineTo(260, -1700); ctx.lineTo(20, 0); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.55; skyline(ctx, t, pal[2], 31, 1500, 380, 520, "#1a1f40", 6); ctx.restore();
    skyline(ctx, t, pal[2], 77, 1560, 200, 360, "#07080f", 14);
    // lluvia
    ctx.save(); ctx.strokeStyle = "rgba(180,200,255,0.16)"; ctx.lineWidth = 2;
    const rr2 = rng(5);
    for (let i = 0; i < 90; i++) { const x0 = rr2() * W, sp2 = 900 + rr2() * 500; const y0 = ((rr2() * H + t * sp2) % (H + 100)) - 50; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - 10, y0 + 38); ctx.stroke(); }
    ctx.restore();
  } else if (sp.theme === "space") {
    const r = rng(9);
    for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, s = r() * 2.6 + 0.6; ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.5 + r() * 2) + i)); ctx.fillStyle = "#fff"; ctx.fillRect(x, y, s, s); }
    ctx.globalAlpha = 1;
    const e = IMGS["earth.jpg"];
    if (e) {
      ctx.save(); ctx.translate(540, 2150); ctx.rotate(t * 0.02);
      ctx.beginPath(); ctx.arc(0, 0, 900, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(e, -1000, -1000, 2000, 2000); ctx.restore();
      const hg = ctx.createRadialGradient(540, 2150, 880, 540, 2150, 990);
      hg.addColorStop(0, "rgba(90,180,255,0.0)"); hg.addColorStop(0.4, "rgba(90,180,255,0.45)"); hg.addColorStop(1, "rgba(90,180,255,0)");
      ctx.fillStyle = hg; ctx.fillRect(0, 1100, W, 820);
    }
  } else {
    const r = rng(3);
    for (let i = 0; i < 14; i++) {
      const x = r() * W + Math.sin(t * 0.4 + i) * 40, y = r() * H + Math.cos(t * 0.3 + i) * 50, rad = 80 + r() * 220;
      const bg = ctx.createRadialGradient(x, y, 0, x, y, rad);
      bg.addColorStop(0, i % 2 ? pal[2] + "55" : "rgba(255,255,255,0.10)"); bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }
  // viñeta + grano
  const v = ctx.createRadialGradient(540, 860, 300, 540, 960, 1250);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const gr = rng(frame % 8 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 700; i++) ctx.fillRect(gr() * W, gr() * H, 3, 3);
};

// ---------- tarjetas ----------
const CY = 760;
const MAXH = 790;
const browser = (ctx: Ctx, im: HTMLImageElement, url: string, t: number, dur: number, zoom = 1) => {
  const w = 940;
  const iw = 900 * zoom;
  const ih = (im.naturalHeight * iw) / im.naturalWidth;
  const viewH = Math.min(ih, MAXH - 70);
  const h = viewH + 70;
  const x = -w / 2, y = -h / 2;
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rr(ctx, x, y, w, h, 26); ctx.fillStyle = "#1d2133"; ctx.fill();
  ctx.shadowColor = "transparent";
  ["#ff5f57", "#ffbd2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 34 + i * 30, y + 33, 9, 0, Math.PI * 2); ctx.fill(); });
  rr(ctx, x + 140, y + 14, w - 170, 40, 20); ctx.fillStyle = "#2c3150"; ctx.fill();
  ctx.font = `700 24px ${SANS}`; ctx.fillStyle = "#cdd5f5"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(url, x + 166, y + 35);
  ctx.save(); rr(ctx, x + 20, y + 62, w - 40, viewH, 12); ctx.clip();
  ctx.fillStyle = "#fff"; ctx.fillRect(x + 20, y + 62, w - 40, viewH);
  const pan = ih > viewH ? easeInOut(clamp(t / Math.max(1.2, dur))) * (ih - viewH) : 0;
  const ox = x + 20 - (iw - 900) / 2;
  ctx.drawImage(im, ox, y + 62 - pan, iw, ih);
  ctx.restore();
};
const photo = (ctx: Ctx, im: HTMLImageElement, t: number, label: string | undefined, contain: boolean) => {
  const w = 900, h = contain ? Math.min(740, (im.naturalHeight * 900) / im.naturalWidth) : 680;
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rr(ctx, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 30); ctx.fillStyle = "#f4f1ea"; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 20); ctx.clip();
  ctx.fillStyle = "#11131c"; ctx.fillRect(-w / 2, -h / 2, w, h);
  const z = contain ? 1 : 1.04 + t * 0.025;
  const r = contain ? Math.min(w / im.naturalWidth, h / im.naturalHeight) : Math.max(w / im.naturalWidth, h / im.naturalHeight);
  const dw = im.naturalWidth * r * z, dh = im.naturalHeight * r * z;
  ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
  if (label) chip(ctx, label, 0, h / 2 + 10, TQ);
};
const chip = (ctx: Ctx, s: string, x: number, y: number, col: string) => {
  ctx.font = `900 46px ${SANS}`;
  const w = ctx.measureText(s).width + 60;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03);
  rr(ctx, -w / 2, -40, w, 80, 16); ctx.fillStyle = OUT; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 3);
  ctx.restore();
};
const fmtCount = (val: string, p: number) => {
  // solo cuenta si hay un único número (nada de "8 de 10" o "1/3")
  const groups = val.match(/[0-9][0-9.]*/g);
  if (!groups || groups.length !== 1) return val;
  const digits = groups[0].replace(/\./g, "");
  const n = Math.round(parseInt(digits) * p);
  const s = n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return val.replace(/[0-9][0-9.]*/, s);
};
const big = (ctx: Ctx, sh: Extract<Shot, { k: "big" }>, t: number) => {
  const col = sh.col ?? YEL;
  const p = sh.count === 0 ? 1 : easeOut(clamp(t / 0.9));
  const s = fmtCount(sh.val, p);
  ctx.save();
  const im = sh.img ? IMGS[sh.img] : undefined;
  let y0 = 0;
  if (im) { const h = 220, w = (im.naturalWidth * h) / im.naturalHeight; ctx.drawImage(im, -Math.min(w, 420) / 2, -330, Math.min(w, 420), Math.min(h, (420 * im.naturalHeight) / im.naturalWidth)); y0 = 60; }
  const g = ctx.createRadialGradient(0, y0, 20, 0, y0, 520); g.addColorStop(0, col + "44"); g.addColorStop(1, col + "00");
  ctx.fillStyle = g; ctx.fillRect(-600, y0 - 520, 1200, 1040);
  let size = 230;
  ctx.font = `900 ${size}px ${SANS}`;
  while (ctx.measureText(s).width > 920 && size > 80) { size -= 8; ctx.font = `900 ${size}px ${SANS}`; }
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.fillStyle = OUT; ctx.fillText(s, 10, y0 + 14);
  ctx.lineWidth = 22; ctx.strokeStyle = OUT; ctx.strokeText(s, 0, y0);
  ctx.fillStyle = col; ctx.fillText(s, 0, y0);
  let ss = 58;
  ctx.font = `900 ${ss}px ${SANS}`;
  while (ctx.measureText(sh.sub.toUpperCase()).width > 940 && ss > 30) { ss -= 2; ctx.font = `900 ${ss}px ${SANS}`; }
  ctx.lineWidth = 12; ctx.strokeText(sh.sub.toUpperCase(), 0, y0 + size * 0.62 + 20);
  ctx.fillStyle = "#fff"; ctx.fillText(sh.sub.toUpperCase(), 0, y0 + size * 0.62 + 20);
  ctx.restore();
};
const logos = (ctx: Ctx, sh: Extract<Shot, { k: "logos" }>, t: number) => {
  const n = sh.imgs.length, gap = 300;
  sh.imgs.forEach((k, i) => {
    const im = IMGS[k]; if (!im) return;
    const p = easeOut(clamp((t - i * 0.18) / 0.4));
    if (p <= 0) return;
    const x = (i - (n - 1) / 2) * gap, sz = 220 * (0.6 + 0.4 * p) * (1 + Math.sin(t * 3 + i) * 0.02);
    ctx.save(); ctx.globalAlpha = p;
    const g = ctx.createRadialGradient(x, -40, 10, x, -40, 220); g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(x - 220, -260, 440, 440);
    ctx.drawImage(im, x - sz / 2, -40 - sz / 2, sz, sz);
    ctx.restore();
  });
  if (sh.label) chip(ctx, sh.label, 0, 230, TQ);
};
const stampDraw = (ctx: Ctx, txt: string, t: number, col: string) => {
  const p = clamp(t / 0.22);
  if (p <= 0) return;
  const s = lerp(1.8, 1, easeOut(p));
  ctx.save(); ctx.translate(540, 1262); ctx.rotate(-0.05); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 1.6) * (1 - clamp((t - 1.3) / 0.25));
  ctx.font = `900 80px ${SANS}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(txt).width + 60;
  rr(ctx, -w / 2, -58, w, 116, 14); ctx.fillStyle = "rgba(11,13,20,0.82)"; ctx.fill();
  ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.fillText(txt, 0, 6);
  ctx.restore();
};

// ---------- subtítulos ----------
const captions = (ctx: Ctx, words: Word[], keys: Set<string>, t: number) => {
  const res: { ws: Word[]; s: number; e: number }[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) res.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (/[.,?!:]$/.test(w.w) || cur.length >= 3 || len > 15) flush();
    const nx = words[i + 1];
    if (nx && nx.s - w.e > 0.35) flush();
  });
  flush();
  const c = res.find((c, i) => t >= c.s - 0.05 && t < (res[i + 1]?.s ?? c.e + 0.8) - 0.05 && t < c.e + 0.8);
  if (!c) return;
  const y = 1590;
  ctx.save();
  ctx.font = `900 66px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:]$/, ""));
  const ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 18;
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const fit = Math.min(1, 980 / total);
  let x = W / 2 - total / 2;
  const s = (0.9 + 0.1 * easeOut(clamp((t - c.s) / 0.12))) * fit;
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  parts.forEach((p, i) => {
    const key = keys.has(norm(p));
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = 15; ctx.textAlign = "left";
    ctx.strokeText(p, x, y);
    ctx.fillStyle = key ? YEL : "#ffffff";
    ctx.fillText(p, x, y);
    x += ws[i] + sp;
  });
  ctx.restore();
};

// ---------- móvil final ----------
const followPhone = (ctx: Ctx, x: number, y: number, s: number, t: number, pressed: boolean) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 50;
  rr(ctx, -250, -420, 500, 840, 56); ctx.fillStyle = "#0b0e18"; ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 6; ctx.strokeStyle = "#3a4466"; ctx.stroke();
  rr(ctx, -228, -398, 456, 796, 42); ctx.fillStyle = "#111522"; ctx.fill();
  rr(ctx, -60, -386, 120, 26, 13); ctx.fillStyle = "#000"; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(-120, -240, 78, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(-200, -320, -40, -160); g.addColorStop(0, "#ffd9ec"); g.addColorStop(1, "#cfe8ff"); ctx.fillStyle = g; ctx.fillRect(-200, -320, 160, 160);
  mascot(ctx, { x: -120, y: -150, s: 0.1, t, dir: 1, aura: 0, bob: false, ...GEST.wave(t) });
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = "#d62976"; ctx.beginPath(); ctx.arc(-120, -240, 84, 0, Math.PI * 2); ctx.stroke();
  ctx.font = `800 34px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("noticiasde.ia", -18, -268);
  ctx.font = `600 24px ${SANS}`; ctx.fillStyle = "#aab3d6"; ctx.fillText("Tech e IA explicada fácil", -18, -222);
  const by = pressed ? 4 : 0;
  rr(ctx, -196, -120 + by, 392, 92, 20); ctx.fillStyle = pressed ? "#2b3358" : "#3A76F0"; ctx.fill();
  ctx.font = `800 40px ${SANS}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(pressed ? "Siguiendo" : "Seguir", 0, -72 + by);
  for (let i = 0; i < 6; i++) { const cx = -142 + (i % 3) * 142, cy = 90 + Math.floor(i / 3) * 176; rr(ctx, cx - 66, cy - 82, 132, 164, 10); ctx.fillStyle = [YEL, TQ, "#7a5ac8", "#47d16a", "#5ec8ff", RED][i] + "aa"; ctx.fill(); }
  ctx.restore();
};
const cursorArrow = (ctx: Ctx, x: number, y: number, s: number, down: boolean) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (down ? 0.9 : 1), s * (down ? 0.9 : 1));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.lineTo(18, 54); ctx.lineTo(30, 82); ctx.lineTo(42, 76); ctx.lineTo(30, 50); ctx.lineTo(54, 50); ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
};

// ---------- dibujo ----------
const draw = (ctx: Ctx, sp: Spec, t: number, frame: number) => {
  const words = sp.words;
  const A = makeA(words);
  const blocks = sp.blocks.map(A);
  const kb = blocks.filter((b) => t >= b).length; // 0 = gancho
  const pal = sp.palettes[Math.min(kb, sp.palettes.length - 1)];
  const sig = A("sígueme|sigueme");
  const shots = sp.shots.map((s, i) => ({ ...s, t0: i === 0 ? 0 : A(s.at) - 0.12 }));
  const stamps = sp.stamps.map((s) => ({ ...s, t0: A(s.at) }));

  // sacudida en sellos
  const st = stamps.find((s) => t >= s.t0 && t < s.t0 + 0.35);
  const shk = st ? (1 - (t - st.t0) / 0.35) * 14 : 0;
  ctx.save();
  if (shk) ctx.translate(Math.sin(t * 90) * shk, Math.cos(t * 77) * shk);
  drawBg(ctx, sp, t, pal, frame);
  // flash en el cambio de bloque
  const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
  const fl = 1 - clamp((t - lastB) / 0.25);
  if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 * fl})`; ctx.fillRect(0, 0, W, H); }

  // tarjetas
  const endCards = sig - 0.1;
  shots.forEach((sh, i) => {
    const next = i + 1 < shots.length ? shots[i + 1].t0 : endCards;
    if (t < sh.t0 || t > next + 0.32) return;
    const lt = t - sh.t0;
    // empuje limpio: la tarjeta nueva entra desde la derecha mientras la vieja sale por la izquierda, sin transparencias
    const pin = i === 0 ? 1 : easeInOut(clamp(lt / 0.32));
    const pout = easeInOut(clamp((t - next) / 0.32));
    const x = 540 + (1 - pin) * 1150 - pout * 1150;
    const y = CY + Math.sin(t * 1.3 + i) * 6;
    const sc = 1 + lt * 0.006;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.9 + i) * 0.006); ctx.scale(sc, sc);
    const dur = next - sh.t0;
    if (sh.k === "page") { const im = IMGS[sh.img]; if (im) browser(ctx, im, sh.url, lt, dur, sh.zoom); }
    else if (sh.k === "photo") { const im = IMGS[sh.img]; if (im) photo(ctx, im, lt, sh.label, !!sh.contain); }
    else if (sh.k === "big") big(ctx, sh, lt);
    else if (sh.k === "logos") logos(ctx, sh, lt);
    ctx.restore();
  });

  stamps.forEach((s) => { if (t >= s.t0 && t < s.t0 + 1.6 && t < endCards) stampDraw(ctx, s.txt, t - s.t0, s.col ?? RED); });

  // móvil final
  if (t >= sig - 0.15) {
    const p = easeOut(clamp((t - sig + 0.15) / 0.45));
    followPhone(ctx, 540, 800, 1.25 * p, t, t > sig + 1.0);
    if (t > sig + 0.4) { const c = easeOut(clamp((t - sig - 0.4) / 0.5)); cursorArrow(ctx, lerp(900, 560, c), lerp(1250, 760, c), 1.4, t > sig + 1.0 && t < sig + 1.25); }
  }

  // mascota (entra a los 0,9 s por un lado, cambia de lado en cada bloque)
  const m0 = 0.9;
  if (t > m0) {
    const inP = easeOut(clamp((t - m0) / 0.5));
    const xT = (q: number) => (q % 2 === 1 ? 130 : 950);
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const xNow = kb === 0 ? lerp(1250, 950, inP) : lerp(xT(kb - 1), xT(kb), sw);
    const fi = Math.min(sp.env.length - 1, frame);
    const talk = (sp.env[fi] ?? 0) * 0.9;
    let g = GEST.explain(t);
    if (stamps.some((s) => t >= s.t0 && t < s.t0 + 1.0)) g = GEST.point(t);
    if (t > sig - 0.2) g = GEST.wave(t);
    const atEnd = t > sig - 0.2;
    const mx = atEnd ? lerp(xNow, 540, easeInOut(clamp((t - sig + 0.2) / 0.5))) : xNow;
    const my = atEnd ? lerp(GROUND, 1480, easeInOut(clamp((t - sig + 0.2) / 0.5))) : GROUND;
    mascot(ctx, { x: mx, y: my, s: atEnd ? 0.24 : 0.21, t, talk, dir: mx < 540 ? 1 : -1, aura: 0.35, ...g, viento: 0.6 } as any);
  }
  ctx.restore();

  if (t < sig - 0.05) captions(ctx, words, new Set(sp.keys.map(norm)), t);
  ctx.save();
  ctx.font = `800 26px ${SANS}`; ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("noticiasde.ia", 540, 1700);
  ctx.restore();
};

export const imgsOf = (sp: Spec) => {
  const s = new Set<string>();
  sp.shots.forEach((x) => { if ("img" in x && x.img) s.add(x.img); if (x.k === "logos") x.imgs.forEach((i) => s.add(i)); });
  if (sp.theme === "space") s.add("earth.jpg");
  return [...s];
};

export const NewsReel: React.FC<{ spec: Spec; withAudio?: boolean }> = ({ spec, withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`700 22px ${SANS}`),
      document.fonts.load(`700 30px ${MONO}`), loadImgs(imgsOf(spec)),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle, spec]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, spec, frame / fps, frame);
  }, [frame, fps, ready, spec]);
  return (
    <AbsoluteFill style={{ background: "#141a3a" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile(`mix/${spec.voice}.wav`)} /> : null}
    </AbsoluteFill>
  );
};
