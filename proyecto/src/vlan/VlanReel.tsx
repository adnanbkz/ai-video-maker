// Reel "VLAN vs subnetting" (2026-11-27), voz de Adnan. Fondo Gotham hacker (foto real de ciudad de noche),
// animaciones suaves de PCs comunicándose, capturas reales (Wikipedia, calculator.net) y fotos reales de switches.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng, glow, shake, rr } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import WORDS from "../../voice_src/vlan-vs-subnetting.words.json";

// ---------- palabras (transcripción faster-whisper del audio limpio) ----------
type Word = { w: string; s: number; e: number };
const FIX: Record<string, string> = { uvlan: "VLAN", k3: "capa 3", k2: "capa 2", ips: "IPs", sigan: "siguen", parece: "Parecen" };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const words: Word[] = (() => {
  const raw = (WORDS as Word[]).map((w) => {
    const k = norm(w.w);
    const p = w.w.match(/[.,:?!]+$/)?.[0] ?? "";
    return FIX[k] ? { ...w, w: FIX[k] + p } : { ...w };
  });
  const out: Word[] = [];
  raw.forEach((w, i) => {
    if (norm(w.w) === "en" && raw[i - 1] && raw[i - 1].w === "Parecen") return; // "Parece en" -> "Parecen"
    if (norm(w.w) === "los" && raw[i + 1] && norm(raw[i + 1].w) === "dos" && w.s < 6) { out.push({ ...w, w: "las" }); return; }
    out.push(w);
  });
  const i = out.findIndex((w, k) => k > out.length - 6 && norm(w.w) === "noticias");
  return i < 0 ? out : [...out.slice(0, i), { w: "noticiasde.ia", s: out[i].s, e: out[out.length - 1].e }];
})();
const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 2.0;

// ---------- estilo ----------
const SANS = "Montserrat";
const MONO = "JetBrains Mono";
const AMB = "#FFB020";
const TEAL = "#14D3D6";
const PURP = "#B583FF";
const RED = "#FF3B4E";
const GRN = "#3BE38A";
const INK = "#0a0d16";
const GC = [AMB, TEAL, PURP];
const GNAME = ["VENTAS", "CONTABILIDAD", "INVITADOS"];

const sm = (t: number, t0: number, d = 0.5) => easeInOut(clamp((t - t0) / d));
const pop = (t: number, t0: number, d = 0.5) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  const c = 1.4;
  const q = p - 1;
  return 1 + (c + 1) * q * q * q + c * q * q; // easeOutBack suave
};
const win = (t: number, a: number, b: number, d = 0.35) => sm(t, a - d * 0.5, d) * (1 - sm(t, b - d * 0.5, d));

// ---------- imágenes reales ----------
const IMG_FILES = {
  city: "vlan/nyc2.jpg", wikiVlan: "vlan/wiki_vlan.png", wikiSub: "vlan/wiki_subred.png", calc10: "vlan/calc_10.png",
  swHp: "vlan/sw_hp.jpg", swCisco: "vlan/sw_cisco.jpg", rack: "vlan/rack.jpg", ports: "vlan/sw_ports.jpg", q: "vlan/q8021.png",
};
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};

const card = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = 0, a = 1, crop?: [number, number, number, number], frameCol = "#ffffff") => {
  const im = IMGS[k];
  if (!im || s <= 0.001 || a <= 0) return 0;
  const [sx, sy, sw, sh] = crop ?? [0, 0, im.naturalWidth, im.naturalHeight];
  const h = (w * sh) / sw;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rr(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 22); ctx.fillStyle = frameCol; ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.clip();
  ctx.drawImage(im, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.restore();
  return h;
};

// ---------- texto ----------
const txt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", weight = 900, font = SANS, stroke = true) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  if (stroke) { ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(6, size * 0.16); ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
};
const chip = (ctx: Ctx, s: string, x: number, y: number, size: number, col: string, a: number, sc = 1, fg = INK) => {
  if (a <= 0 || sc <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px ${SANS}`;
  const w = ctx.measureText(s).width + size * 1.1, h = size * 1.6;
  ctx.shadowColor = col; ctx.shadowBlur = 24;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = col; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 2);
  ctx.restore();
};
// título de bloque (2 líneas, entra suave desde arriba)
const heading = (ctx: Ctx, l1: string, l2: string, col: string, k: number) => {
  if (k <= 0) return;
  const y = 330 - (1 - k) * 40;
  txt(ctx, l1, W / 2, y - 48, 58, "#ffffff", k);
  if (l2) txt(ctx, l2, W / 2, y + 30, 82, col, k);
};

// ---------- fondo Gotham (foto real de Nueva York de noche) ----------
const background = (ctx: Ctx, t: number, tint: string, tintA: number) => {
  const im = IMGS.city;
  ctx.fillStyle = "#05070e"; ctx.fillRect(0, 0, W, H);
  if (im) {
    const z = 1.08 + t * 0.004;
    const ih = H * 0.82, iw = (ih * im.naturalWidth) / im.naturalHeight;
    const x = W / 2 - iw / 2 - 120 + Math.sin(t * 0.05) * 60;
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.filter = "blur(3px) brightness(0.55) saturate(0.8)";
    ctx.drawImage(im, x, H * 0.12, iw, ih);
    ctx.filter = "none";
    ctx.restore();
  }
  // cielo nocturno arriba y suelo abajo
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(6,9,22,0.95)"); g.addColorStop(0.22, "rgba(8,12,30,0.35)"); g.addColorStop(0.62, "rgba(8,12,30,0.25)"); g.addColorStop(1, "rgba(4,6,14,0.97)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // tinte del bloque
  ctx.save(); ctx.globalAlpha = tintA; ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore();
  // focos barriendo el cielo
  for (let i = 0; i < 2; i++) {
    const a = -Math.PI / 2 + Math.sin(t * 0.35 + i * 2.1) * 0.45;
    const ox = i ? 860 : 220, oy = 1250;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.07;
    const gr = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * 1300, oy + Math.sin(a) * 1300);
    gr.addColorStop(0, "#9fd8ff"); gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(a - 0.07) * 1400, oy + Math.sin(a - 0.07) * 1400); ctx.lineTo(ox + Math.cos(a + 0.07) * 1400, oy + Math.sin(a + 0.07) * 1400); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // lluvia fina
  const r = rng(7);
  ctx.save(); ctx.strokeStyle = "rgba(180,210,255,0.16)"; ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x0 = r() * (W + 200), sp = 900 + r() * 500, len = 30 + r() * 40;
    const y = ((r() * H + t * sp) % (H + 100)) - 50, x = x0 - ((t * sp * 0.18) % 200);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * 0.18, y + len); ctx.stroke();
  }
  ctx.restore();
  // rejilla hacker muy suave
  ctx.save(); ctx.globalAlpha = 0.05; ctx.strokeStyle = TEAL; ctx.lineWidth = 1;
  const off = (t * 20) % 60;
  for (let y = -60 + off; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
};

// ---------- red: posiciones ----------
const DEV_Y = 1060;
const DEVX = [150, 305, 460, 620, 775, 930];
const DG = [0, 0, 1, 1, 2, 2];
const SW0 = { x: 540, y: 735 };
const SWG = [{ x: 205, y: 735 }, { x: 540, y: 735 }, { x: 875, y: 735 }];
const ROUTER = { x: 540, y: 470 };

type St = {
  split: number; // 0 un switch, 1 tres switches (VLAN)
  devK: number[]; // aparición de cada dispositivo
  cableK: number; // cables dibujados
  zoneK: number[]; // zonas de subred por grupo
  ipK: number; // etiquetas de IP
  vlanK: number; // etiquetas VLAN
  routerK: number;
  intruder: number; // 0 normal, 1 IP cambiada (rojo)
  dim: number; // atenuar el escenario (cuando hay una captura encima)
  cablePulse: number; // "mismo cable"
};

const swPos = (g: number, split: number) => ({ x: lerp(SW0.x, SWG[g].x, split), y: lerp(SW0.y, SWG[g].y, split) });
const portX = (i: number, split: number) => {
  const sp = swPos(DG[i], split);
  const off = split > 0.5 ? (i % 2 ? 40 : -40) : (i - 2.5) * 36;
  return { x: sp.x + lerp((i - 2.5) * 36, i % 2 ? 40 : -40, split) * 1 + (off - off), y: sp.y + 52 };
};
const cablePt = (i: number, u: number, split: number) => {
  const a = portX(i, split);
  const b = { x: DEVX[i], y: DEV_Y - 78 };
  const c = { x: lerp(a.x, b.x, 0.15), y: lerp(a.y, b.y, 0.85) };
  const v = 1 - u;
  return { x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y };
};

const drawSwitch = (ctx: Ctx, x: number, y: number, s: number, col: string, label: string, t: number, active: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 300, h = 96;
  ctx.shadowColor = col; ctx.shadowBlur = 30;
  rr(ctx, -w / 2, -h / 2, w, h, 16);
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#2c3550"); g.addColorStop(1, "#141a2c");
  ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const px = -w / 2 + 26 + i * 32, py = 4;
    ctx.fillStyle = "#070a12"; ctx.fillRect(px, py - 12, 24, 22);
    const on = Math.sin(t * 9 + i * 1.7) > 0.2 - active * 0.6;
    ctx.fillStyle = on ? GRN : "#1f3a2a"; ctx.fillRect(px + 2, py - 22, 7, 6);
    ctx.fillStyle = on ? AMB : "#3a2f1a"; ctx.fillRect(px + 15, py - 22, 7, 6);
  }
  ctx.restore();
  if (label) txt(ctx, label, x, y - 80 * s, 30, col, Math.min(1, s), "center", 900);
};

const drawRouter = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = GRN; ctx.shadowBlur = 30;
  rr(ctx, -140, -44, 280, 88, 44);
  const g = ctx.createLinearGradient(0, -44, 0, 44); g.addColorStop(0, "#26314c"); g.addColorStop(1, "#121829");
  ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 4; ctx.strokeStyle = GRN; ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = GRN; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90 + i * 90, -44); ctx.lineTo(-110 + i * 110, -110); ctx.stroke(); ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(-110 + i * 110, -114, 8, 0, Math.PI * 2); ctx.fill(); }
  for (let i = 0; i < 5; i++) { ctx.fillStyle = Math.sin(t * 7 + i) > 0 ? GRN : "#1f3a2a"; ctx.beginPath(); ctx.arc(-80 + i * 40, 4, 8, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  txt(ctx, "ROUTER", x, y + 80 * s, 34, GRN, Math.min(1, s));
};

const drawDevice = (ctx: Ctx, i: number, x: number, y: number, s: number, col: string, t: number, alert: number) => {
  if (s <= 0) return;
  const kind = DG[i] === 2 ? "laptop" : "pc";
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + i) * 3); ctx.scale(s, s);
  const c = alert > 0 ? RED : col;
  ctx.shadowColor = c; ctx.shadowBlur = 26 + alert * 20;
  if (kind === "pc") {
    rr(ctx, -66, -78, 132, 92, 12); ctx.fillStyle = "#1a2134"; ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 5; ctx.strokeStyle = c; ctx.stroke();
    rr(ctx, -54, -66, 108, 68, 6);
    const g = ctx.createLinearGradient(-54, -66, 54, 2); g.addColorStop(0, c); g.addColorStop(1, "#0c1222");
    ctx.globalAlpha = 0.55; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
    for (let k = 0; k < 4; k++) { ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(-44, -56 + k * 14, 30 + ((k * 37 + i * 13) % 50), 5); }
    ctx.fillStyle = c; ctx.fillRect(-10, 14, 20, 20); ctx.fillRect(-40, 32, 80, 8);
  } else {
    rr(ctx, -62, -70, 124, 80, 10); ctx.fillStyle = "#1a2134"; ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 5; ctx.strokeStyle = c; ctx.stroke();
    rr(ctx, -52, -60, 104, 60, 6);
    const g = ctx.createLinearGradient(-52, -60, 52, 0); g.addColorStop(0, c); g.addColorStop(1, "#0c1222");
    ctx.globalAlpha = 0.55; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(-82, 14); ctx.lineTo(82, 14); ctx.lineTo(70, 34); ctx.lineTo(-70, 34); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    // wifi
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 4;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(0, -16, k * 9, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke(); }
  }
  ctx.restore();
};

// paquete (sobre luminoso) en un punto
const packet = (ctx: Ctx, x: number, y: number, col: string, a = 1, s = 1) => {
  if (a <= 0) return;
  glow(ctx, x, y, 46 * s, col, 0.8 * a);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -17, -12, 34, 24, 5); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-17, -12); ctx.lineTo(0, 3); ctx.lineTo(17, -12); ctx.stroke();
  ctx.restore();
};
// viaje de un paquete de i a j pasando por su switch (y por el router si via=true)
const route = (i: number, j: number, u: number, split: number, via = false) => {
  const pts: { x: number; y: number }[] = [];
  const N = 14;
  for (let k = 0; k <= N; k++) pts.push(cablePt(i, 1 - k / N, split));
  if (via) {
    const a = swPos(DG[i], split), b = swPos(DG[j], split);
    for (let k = 1; k <= N; k++) pts.push({ x: lerp(a.x, ROUTER.x, k / N), y: lerp(a.y - 48, ROUTER.y + 44, k / N) });
    for (let k = 1; k <= N; k++) pts.push({ x: lerp(ROUTER.x, b.x, k / N), y: lerp(ROUTER.y + 44, b.y - 48, k / N) });
  }
  for (let k = 0; k <= N; k++) pts.push(cablePt(j, k / N, split));
  // longitud de arco
  const L = [0];
  for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
  const target = clamp(u) * L[L.length - 1];
  let k = 1;
  while (k < L.length - 1 && L[k] < target) k++;
  const f = (target - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]);
  return { x: lerp(pts[k - 1].x, pts[k].x, f), y: lerp(pts[k - 1].y, pts[k].y, f) };
};
const outward = (i: number, u: number, split: number) => cablePt(i, clamp(u), split); // switch -> dispositivo

const drawNetwork = (ctx: Ctx, t: number, st: St) => {
  const { split } = st;
  ctx.save();
  ctx.globalAlpha *= 1 - st.dim * 0.75;
  // zonas de subred
  for (let g = 0; g < 3; g++) {
    const k = st.zoneK[g];
    if (k <= 0) continue;
    const x0 = DEVX[g * 2] - 78, x1 = DEVX[g * 2 + 1] + 78;
    ctx.save(); ctx.globalAlpha *= k;
    rr(ctx, x0, DEV_Y - 120, x1 - x0, 250, 26);
    ctx.fillStyle = GC[g] + "22"; ctx.fill();
    ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 30; ctx.lineWidth = 4; ctx.strokeStyle = GC[g]; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    txt(ctx, `192.168.${(g + 1) * 10}`, (x0 + x1) / 2, DEV_Y + 106, 28, GC[g], k);
  }
  // router y sus cables
  if (st.routerK > 0) {
    for (let g = 0; g < 3; g++) {
      const a = swPos(g, split);
      ctx.save(); ctx.globalAlpha *= st.routerK; ctx.strokeStyle = GRN; ctx.lineWidth = 5; ctx.setLineDash([2, 12]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(a.x, a.y - 48); ctx.lineTo(lerp(a.x, ROUTER.x, st.routerK), lerp(a.y - 48, ROUTER.y + 44, st.routerK)); ctx.stroke(); ctx.restore();
    }
  }
  // cables
  for (let i = 0; i < 6; i++) {
    const k = Math.min(st.cableK, st.devK[i]);
    if (k <= 0) continue;
    const col = split > 0.05 ? GC[DG[i]] : st.intruder > 0 && i === 4 ? RED : "#9fb4dd";
    ctx.save(); ctx.lineCap = "round";
    ctx.beginPath();
    const N = 30;
    for (let q = 0; q <= N * k; q++) { const p = cablePt(i, q / N, split); if (q === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }
    ctx.lineWidth = 10; ctx.strokeStyle = "rgba(5,8,16,0.8)"; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.globalAlpha *= 0.85; ctx.stroke();
    if (st.cablePulse > 0) { ctx.globalAlpha = st.cablePulse * (0.6 + 0.4 * Math.sin(t * 12)); ctx.lineWidth = 9; ctx.strokeStyle = "#ffffff"; ctx.stroke(); }
    ctx.restore();
  }
  // switches
  if (split < 0.02) drawSwitch(ctx, SW0.x, SW0.y, Math.min(1, Math.max(...st.devK) * 4, st.cableK > 0 ? 1 : 1), "#8fb0ff", "SWITCH", t, 1);
  else for (let g = 0; g < 3; g++) { const p = swPos(g, split); drawSwitch(ctx, p.x, p.y, lerp(1, 0.86, split), GC[g], st.vlanK > 0 ? `VLAN ${(g + 1) * 10}` : "", t, 1); }
  // dispositivos
  for (let i = 0; i < 6; i++) {
    const k = st.devK[i];
    if (k <= 0) continue;
    drawDevice(ctx, i, DEVX[i], DEV_Y, k, GC[DG[i]], t, i === 4 ? st.intruder : 0);
  }
  ctx.restore();
};

// etiqueta de IP debajo del dispositivo
const ipTag = (ctx: Ctx, s: string, x: number, col: string, a: number) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `700 26px ${MONO}`;
  const w = ctx.measureText(s).width + 18;
  rr(ctx, x - w / 2, DEV_Y + 42, w, 38, 8); ctx.fillStyle = "rgba(6,9,18,0.9)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, DEV_Y + 62);
  ctx.restore();
};

// pila OSI (resumen)
const osi = (ctx: Ctx, t: number, k: number, l3: number, l2: number) => {
  if (k <= 0) return;
  const names = ["7 Aplicación", "6 Presentación", "5 Sesión", "4 Transporte", "3 Red", "2 Enlace", "1 Física"];
  names.forEach((n, i) => {
    const ki = sm(t, 0, 1) * clamp(k * 1.6 - i * 0.08);
    const y = 560 + i * 92;
    const lit = i === 4 ? l3 : i === 5 ? l2 : 0;
    const col = i === 4 ? AMB : TEAL;
    ctx.save(); ctx.globalAlpha *= ki;
    ctx.translate(390, y); ctx.scale(lerp(0.9, 1, ki) + lit * 0.06, lerp(0.9, 1, ki) + lit * 0.06);
    if (lit > 0) { ctx.shadowColor = col; ctx.shadowBlur = 40 * lit; }
    rr(ctx, -220, -38, 440, 76, 14);
    ctx.fillStyle = lit > 0 ? col : "rgba(24,30,52,0.92)"; ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 3; ctx.strokeStyle = lit > 0 ? "#fff" : "rgba(160,180,230,0.35)"; ctx.stroke();
    ctx.font = `800 34px ${SANS}`; ctx.fillStyle = lit > 0 ? INK : "rgba(220,230,255,0.75)"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(n, 0, 2);
    ctx.restore();
  });
};

// iconos sencillos
const checkBadge = (ctx: Ctx, x: number, y: number, s: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = col; ctx.shadowBlur = 30; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-6, 20); ctx.lineTo(26, -18); ctx.stroke();
  ctx.restore();
};
const blockBadge = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = RED; ctx.shadowBlur = 30; ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 12; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(18, 18); ctx.moveTo(18, -18); ctx.lineTo(-18, 18); ctx.stroke();
  ctx.restore();
};
const bookmark = (ctx: Ctx, x: number, y: number, s: number, fill: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-60, -80); ctx.lineTo(60, -80); ctx.lineTo(60, 90); ctx.lineTo(0, 45); ctx.lineTo(-60, 90); ctx.closePath();
  ctx.lineJoin = "round"; ctx.lineWidth = 14; ctx.strokeStyle = "#fff";
  if (fill > 0) { ctx.fillStyle = `rgba(255,255,255,${fill})`; ctx.fill(); }
  ctx.stroke();
  ctx.restore();
};

// móvil final con el perfil (avatar = mascota)
const followPhone = (ctx: Ctx, x: number, y: number, s: number, t: number, pressed: boolean) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 50;
  rr(ctx, -250, -420, 500, 840, 56); ctx.fillStyle = "#0b0e18"; ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 6; ctx.strokeStyle = "#3a4466"; ctx.stroke();
  rr(ctx, -228, -398, 456, 796, 42); ctx.fillStyle = "#111522"; ctx.fill();
  rr(ctx, -60, -386, 120, 26, 13); ctx.fillStyle = "#000"; ctx.fill();
  // avatar pastel con la mascota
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
  for (let i = 0; i < 6; i++) { const cx = -142 + (i % 3) * 142, cy = 90 + Math.floor(i / 3) * 176; rr(ctx, cx - 66, cy - 82, 132, 164, 10); ctx.fillStyle = [AMB, TEAL, PURP, GRN, "#5ec8ff", RED][i] + "aa"; ctx.fill(); }
  ctx.restore();
};
const cursor = (ctx: Ctx, x: number, y: number, s: number, down: boolean) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (down ? 0.9 : 1), s * (down ? 0.9 : 1));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.lineTo(18, 54); ctx.lineTo(30, 82); ctx.lineTo(42, 76); ctx.lineTo(30, 50); ctx.lineTo(54, 50); ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
};

// ---------- subtítulos (2-3 palabras) ----------
const chunks = (() => {
  const res: { ws: Word[]; s: number; e: number }[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) res.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const endP = /[.,:?!]$/.test(w.w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (endP || cur.length >= 3 || len > 16) flush();
    const nx = words[i + 1];
    if (nx && nx.s - w.e > 0.35) flush();
  });
  flush();
  return res;
})();
const KEYS = new Set(["vlan", "subnetting", "switch", "ip", "ips", "subred", "router", "10", "20", "capa", "3", "2", "truco", "cable"]);
const captions = (ctx: Ctx, t: number) => {
  const c = chunks.find((c, i) => t >= c.s - 0.05 && t < (chunks[i + 1]?.s ?? c.e + 0.8) - 0.05 && t < c.e + 0.8);
  if (!c) return;
  const y = 1560;
  ctx.save();
  ctx.font = `900 62px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:]$/, ""));
  const ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 18;
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const fit = Math.min(1, 960 / total);
  let x = W / 2 - total / 2;
  const s = (0.92 + 0.08 * easeOut(clamp((t - c.s) / 0.12))) * fit;
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  parts.forEach((p, i) => {
    const key = p.split(" ").some((q) => KEYS.has(norm(q)));
    ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.textAlign = "left";
    ctx.strokeText(p, x, y);
    ctx.fillStyle = key ? "#FFD23F" : "#ffffff";
    ctx.fillText(p, x, y);
    x += ws[i] + sp;
  });
  ctx.restore();
};

// ======================= DRAW =======================
const TT = () => ({
  entrevistas: A("entrevistas", 1), parecen: A("Parecen"), dividen: A("dividen"), pero: A("pero", 1), imagina: A("Imagina"),
  switch1: A("switch", 1), ventas1: A("ventas", 1), contab1: A("contabilidad", 1), wifi: A("wifi"), enchufados: A("enchufados"),
  con: A("con", 2), rango: A("rango"), ventas2: A("ventas", 2), contab2: A("contabilidad", 2), ordenado: A("ordenado"),
  ojo: A("ojo"), truco: A("truco"), mismo2: A("mismo", 3), cambia: A("cambia"), cuela: A("cuela"), lado: A("lado"),
  entonces: A("Entonces"), quien: A("quien"), de2: A("de", 6), vlan2: A("VLAN", 2), parte: A("Parte"), virtuales: A("virtuales"),
  cada2: A("cada", 2), aunque: A("aunque"), resumen: A("resumen"), reparte: A("reparte"), capa3: A("capa3"),
  vlan4: A("VLAN", 4), capa2: A("capa2"), normal: A("normal"), una2: A("una", 3), router: A("router"), hablen: A("hablen"),
  guardatelo: A("Guardatelo"), sigueme: A("sigueme"), nia: A("noticiasde.ia"),
});
type TTT = ReturnType<typeof TT>;

const draw = (ctx: Ctx, t: number, tt: TTT, frame: number) => {
  // bloques
  const B = { hook: 0, idea: tt.parecen - 0.1, office: tt.imagina - 0.1, sub: tt.con - 0.1, truco: tt.ojo - 0.25, vlan: tt.entonces - 0.1, sum: tt.resumen - 0.25, join: tt.normal - 0.3, cta: tt.guardatelo - 0.15 };
  const tint = t >= B.truco && t < B.vlan ? RED : t >= B.vlan && t < B.sum ? TEAL : t >= B.sum && t < B.join ? AMB : "#3a5cff";
  const tintA = t >= B.truco && t < B.vlan ? 0.5 : 0.35;

  ctx.save();
  const shs = [shake(t, tt.ojo, 16, 0.5), shake(t, tt.cuela, 10, 0.4), shake(t, tt.parte, 8, 0.4)];
  const sx = shs.reduce((a, b) => a + b.x, 0), sy = shs.reduce((a, b) => a + b.y, 0);
  ctx.translate(sx, sy);
  background(ctx, t, tint, tintA);

  // ---------- estado de la red (una sola red que evoluciona) ----------
  const netOn = t >= B.office - 0.3 && t < B.sum + 0.2 || t >= B.join - 0.3 && t < B.cta + 0.2;
  const split = t < B.sum ? sm(t, tt.parte, 1.1) : 1;
  const devK = [0, 1, 2, 3, 4, 5].map((i) => {
    const t0 = [tt.ventas1, tt.ventas1 + 0.15, tt.contab1, tt.contab1 + 0.15, tt.wifi, tt.wifi + 0.15][i];
    return t >= B.join ? 1 : pop(t, t0 - 0.15, 0.55);
  });
  const zoneOn = (g: number) => {
    const t0 = [tt.ventas2, tt.contab2, tt.contab2 + 0.9][g];
    return sm(t, t0 - 0.1, 0.5) * (1 - sm(t, tt.parte, 0.6));
  };
  const intr = t >= tt.cambia + 0.9 && t < tt.resumen ? 1 : 0;
  const st: St = {
    split, devK,
    cableK: t >= B.join ? 1 : sm(t, tt.enchufados - 0.2, 0.8),
    zoneK: [zoneOn(0), zoneOn(1), zoneOn(2)],
    ipK: sm(t, tt.ventas2 - 0.1, 0.4),
    vlanK: sm(t, tt.virtuales, 0.4),
    routerK: sm(t, tt.router - 0.3, 0.7),
    intruder: intr,
    dim: Math.max(win(t, tt.rango - 0.35, tt.ventas2 - 0.15), win(t, tt.de2 - 0.1, tt.parte - 0.1), t >= B.office - 0.3 && t < tt.ventas1 - 0.1 ? 1 - sm(t, tt.ventas1 - 0.6, 0.5) : 0),
    cablePulse: win(t, tt.mismo2 - 0.2, tt.cambia - 0.1),
  };
  // la red entra/sale con un fundido + zoom suave
  const netIn = sm(t, B.office - 0.3, 0.5) * (1 - sm(t, B.sum - 0.1, 0.4)) + (t >= B.join - 0.3 ? sm(t, B.join - 0.3, 0.5) * (1 - sm(t, B.cta - 0.1, 0.4)) : 0);
  if (netOn && netIn > 0) {
    ctx.save();
    const z = lerp(0.94, 1, netIn);
    ctx.globalAlpha = netIn;
    ctx.translate(0, 70); ctx.translate(W / 2, 900); ctx.scale(z * 1.12, z * 1.12); ctx.translate(-W / 2, -900);
    drawNetwork(ctx, t, st);

    // IPs
    const ips = [".10.5", ".10.6", ".20.8", ".20.9", ".30.7", ".30.4"];
    for (let i = 0; i < 6; i++) {
      if (t >= B.sum) break;
      const a = i < 2 ? sm(t, tt.ventas2 - 0.1 + i * 0.12, 0.35) : i < 4 ? sm(t, tt.contab2 - 0.1 + (i - 2) * 0.12, 0.35) : sm(t, tt.contab2 + 0.8 + (i - 4) * 0.12, 0.35);
      let s = ips[i];
      let col = GC[DG[i]];
      if (i === 4) {
        // el intruso se cambia la IP a mano: borra y escribe
        const t0 = tt.cambia;
        const old = ".30.7", neu = ".20.66";
        const del = Math.floor(clamp((t - t0) / 0.35) * 4);
        const add = Math.floor(clamp((t - t0 - 0.4) / 0.4) * 5);
        if (t >= t0) { s = old.slice(0, old.length - del) + (t >= t0 + 0.4 ? neu.slice(1, 1 + add) : ""); col = RED; }
        if (t >= t0 && t < t0 + 1.0 && Math.floor(t * 6) % 2 === 0) s += "|";
      }
      ipTag(ctx, s, DEVX[i], col, a * (1 - st.dim * 0.75));
    }

    // tráfico: todos juntos -> paquetes de broadcast que llegan a todos
    const pDim = 1 - st.dim;
    if (t >= tt.enchufados && t < tt.con) {
      const cyc = (t - tt.enchufados) / 1.4;
      const ph = cyc % 1, src = [4, 0, 2][Math.floor(cyc) % 3];
      for (let j = 0; j < 6; j++) {
        if (j === src) continue;
        const p = ph < 0.4 ? cablePt(src, 1 - ph / 0.4, 0) : outward(j, (ph - 0.4) / 0.5, 0);
        packet(ctx, p.x, p.y, GC[DG[src]], (ph < 0.4 && j !== (src + 1) % 6 ? 0 : 1) * pDim * (1 - clamp((ph - 0.9) / 0.1)), 0.9);
      }
    }
    // subnetting ordenado: cada uno habla con su grupo
    if (t >= tt.ventas2 && t < tt.ojo) {
      const pairs: [number, number, number][] = [[0, 1, 0], [2, 3, 0.45], [5, 4, 0.9]];
      pairs.forEach(([i, j, d]) => { const u = ((t - tt.ventas2 + d) / 1.5) % 1; const p = route(i, j, u, 0); packet(ctx, p.x, p.y, GC[DG[i]], pDim, 0.8); });
    }
    // "mismo cable": un paquete recorre todos los cables
    // el intruso se cuela en la red de contabilidad
    if (t >= tt.cuela - 0.3 && t < tt.entonces + 0.3) {
      for (const [j, d] of [[2, 0], [3, 0.5]] as [number, number][]) {
        const u = ((t - tt.cuela + 0.3 + d) / 1.3) % 1;
        const p = route(4, j, u, 0);
        packet(ctx, p.x, p.y, RED, pDim * (1 - sm(t, tt.entonces, 0.3)), 0.95);
      }
      chip(ctx, "SE CUELA", 540, 900 - 360, 40, RED, win(t, tt.cuela, tt.entonces + 0.2), pop(t, tt.cuela - 0.1, 0.45));
    }
    // VLAN: el intruso lo intenta otra vez y rebota en su switch
    if (t >= tt.aunque - 0.4 && t < tt.resumen) {
      const u = clamp((t - tt.aunque + 0.4) / 1.0);
      const p = u < 0.6 ? cablePt(4, 1 - u / 0.6, 1) : cablePt(4, (u - 0.6) / 0.4 * 0.6, 1);
      packet(ctx, p.x, p.y, RED, 1 - sm(t, tt.resumen - 0.4, 0.3), 0.95);
      const sw = swPos(2, 1);
      blockBadge(ctx, sw.x, sw.y - 140, pop(t, tt.aunque + 0.15, 0.4) * (1 - sm(t, tt.resumen - 0.4, 0.3)));
      chip(ctx, "BLOQUEADO", sw.x - 120, sw.y + 190, 30, RED, win(t, tt.aunque + 0.3, tt.resumen), 1);
    }
    // VLAN separadas: tráfico de cada VLAN por su switch
    if (t >= tt.cada2 - 0.2 && t < tt.resumen) {
      [[0, 1], [2, 3]].forEach(([i, j], q) => { const u = ((t - tt.cada2 + q * 0.5) / 1.4) % 1; const p = route(i, j, u, 1); packet(ctx, p.x, p.y, GC[DG[i]], 1 - sm(t, tt.resumen - 0.4, 0.3), 0.8); });
    }
    // juntas: VLAN 10 habla con VLAN 20 pasando por el router
    if (t >= B.join) {
      const sub = ["192.168.10.0/24", "192.168.20.0/24", "192.168.30.0/24"];
      for (let g = 0; g < 3; g++) {
        const p = swPos(g, 1);
        const a = sm(t, tt.una2 + g * 0.2, 0.4) * (1 - sm(t, B.cta - 0.1, 0.3));
        ctx.save(); ctx.globalAlpha *= a; ctx.font = `700 22px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const w = ctx.measureText(sub[g]).width + 20;
        rr(ctx, p.x - w / 2, p.y + 66, w, 36, 8); ctx.fillStyle = "rgba(6,9,18,0.92)"; ctx.fill(); ctx.strokeStyle = GC[g]; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = GC[g]; ctx.fillText(sub[g], p.x, p.y + 85); ctx.restore();
      }
      drawRouter(ctx, ROUTER.x, ROUTER.y, pop(t, tt.router - 0.3, 0.6), t);
      if (t >= tt.hablen - 0.2) { const u = clamp((t - tt.hablen + 0.2) / 1.6); const p = route(0, 2, easeInOut(u), 1, true); packet(ctx, p.x, p.y, GRN, 1 - sm(t, B.cta - 0.1, 0.3), 1); }
    }
    ctx.restore();
  }

  // ===== 1. GANCHO: dos páginas reales de Wikipedia, VLAN vs Subred =====
  if (t < B.idea + 0.4) {
    const k = 1 - sm(t, B.idea - 0.1, 0.4);
    const kl = t < 0.05 ? 1 : 1, kr = sm(t, 0.55, 0.45);
    card(ctx, "wikiVlan", 370, 800 + (1 - kl) * 40, 660, k * kl, -0.07, k, [0, 0, 1800, 1010]);
    card(ctx, "wikiSub", 710, 1060 + (1 - kr) * 60, 660, k * lerp(0.85, 1, kr), 0.06, k * kr, [0, 0, 1800, 1010]);
    chip(ctx, "VS", 540, 930, 64, RED, k * kr, pop(t, 0.7, 0.45));
    heading(ctx, "VLAN o", "SUBNETTING", TEAL, k);
    chip(ctx, "ENTREVISTA DE REDES", 540, 1330, 38, AMB, k * sm(t, tt.entrevistas - 0.2, 0.35), pop(t, tt.entrevistas - 0.2, 0.45));
  }
  // ===== parecen lo mismo: dividen una red... pero no =====
  if (t > B.idea - 0.2 && t < B.office + 0.3) {
    const k = sm(t, B.idea - 0.1, 0.4) * (1 - sm(t, B.office - 0.1, 0.4));
    heading(ctx, "Parecen", "LO MISMO", "#ffffff", k);
    const spl = sm(t, tt.dividen, 0.7);
    // una red (6 equipos) que se divide en dos mitades
    for (let i = 0; i < 6; i++) {
      const left = i < 3;
      const bx = 300 + (i % 3) * 240, by = 760 + Math.floor(i / 3) * 0 + (i % 2) * 60;
      const x = bx + (i < 3 ? -60 : 60) * 0 + (left ? -1 : 1) * 0;
      const gx = (i < 3 ? -70 : 70) * spl;
      const row = i < 3 ? 0 : 1;
      drawDevice(ctx, i, 300 + (i % 3) * 240 + (row ? 0 : 0) + gx * 0 + (i % 3 - 1) * 0, 720 + row * 230, k * 0.85, row ? TEAL : AMB, t, 0);
      void x; void by;
    }
    // línea que corta la red en dos
    if (spl > 0) {
      ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 40;
      ctx.beginPath(); ctx.moveTo(120, 835); ctx.lineTo(120 + 840 * spl, 835); ctx.stroke(); ctx.restore();
    }
    // VLAN ≠ SUBNETTING
    const kn = sm(t, tt.pero - 0.15, 0.35) * k;
    if (kn > 0) {
      ctx.save(); ctx.globalAlpha = kn; ctx.fillStyle = "rgba(5,8,16,0.75)"; ctx.fillRect(0, 600, W, 520); ctx.restore();
      chip(ctx, "VLAN", 270, 860, 56, TEAL, kn, pop(t, tt.pero - 0.15, 0.45));
      chip(ctx, "SUBNETTING", 760, 860, 46, AMB, kn, pop(t, tt.pero - 0.05, 0.45));
      txt(ctx, "≠", 470, 856, 130, RED, kn * pop(t, tt.pero + 0.1, 0.45));
    }
  }

  // ===== oficina =====
  if (t > B.office - 0.3 && t < B.sub + 0.3) {
    const k = sm(t, B.office - 0.1, 0.4) * (1 - sm(t, B.sub - 0.1, 0.4));
    heading(ctx, "Una oficina,", "UN SOLO SWITCH", "#8fb0ff", k);
    // foto real del switch al decir "switch", que deja paso al dibujo
    const kp = win(t, tt.switch1 - 0.5, tt.ventas1 + 0.1, 0.45);
    card(ctx, "swHp", 540, 820, 760, lerp(0.85, 1, kp), -0.02, kp);
    const gk = (g: number, t0: number) => sm(t, t0 - 0.1, 0.35) * (1 - sm(t, B.sub - 0.1, 0.4));
    for (let g = 0; g < 3; g++) txt(ctx, GNAME[g], ((DEVX[g * 2] + DEVX[g * 2 + 1]) / 2 - 540) * 1.12 + 540, (DEV_Y + 106 - 900) * 1.12 + 970, g === 1 ? 28 : 32, GC[g], gk(g, [tt.ventas1, tt.contab1, tt.wifi][g]));
    chip(ctx, "TODOS JUNTOS", 540, 520, 40, "#8fb0ff", win(t, tt.enchufados - 0.1, B.sub), pop(t, tt.enchufados - 0.1, 0.45));
  }
  // ===== subnetting =====
  if (t > B.sub - 0.3 && t < B.truco + 0.3) {
    const k = sm(t, B.sub - 0.1, 0.4) * (1 - sm(t, B.truco - 0.1, 0.35));
    heading(ctx, "Con", "SUBNETTING", AMB, k);
    // captura real: calculadora de subredes con 192.168.10.0/24
    const kc = win(t, tt.rango - 0.3, tt.ventas2 - 0.1, 0.45);
    card(ctx, "calc10", 540, 860, 900, lerp(0.9, 1, kc), 0.0, kc, [0, 330, 1300, 900]);
    chip(ctx, "192.168.10.0 /24", 540, 1250, 40, AMB, kc, pop(t, tt.rango, 0.45));
    checkBadge(ctx, 540, 520, pop(t, tt.ordenado - 0.1, 0.45) * (1 - sm(t, B.truco - 0.1, 0.35)));
  }
  // ===== el truco =====
  if (t > B.truco - 0.3 && t < B.vlan + 0.3) {
    const k = sm(t, B.truco - 0.05, 0.35) * (1 - sm(t, B.vlan - 0.1, 0.35));
    heading(ctx, "Pero ojo,", "EL TRUCO", RED, k);
    // foto real del rack: todos los cables acaban en el mismo sitio
    const kr = win(t, tt.mismo2 - 0.6, tt.cambia - 0.15, 0.4);
    card(ctx, "rack", 860, 540, 300, lerp(0.8, 1, kr), 0.05, kr);
    chip(ctx, "MISMO CABLE", 330, 540, 40, "#ffffff", win(t, tt.mismo2 - 0.2, tt.cambia - 0.1), pop(t, tt.mismo2 - 0.2, 0.45));
    chip(ctx, "CAMBIA SU IP", 330, 540, 40, RED, win(t, tt.cambia - 0.05, tt.cuela - 0.1), pop(t, tt.cambia - 0.05, 0.45), "#fff");
  }
  // ===== VLAN =====
  if (t > B.vlan - 0.3 && t < B.sum + 0.3) {
    const k = sm(t, B.vlan - 0.1, 0.4) * (1 - sm(t, B.sum - 0.1, 0.35));
    const kq = win(t, tt.quien - 0.2, tt.de2 + 0.1);
    heading(ctx, "¿Quién los", "SEPARA?", "#ffffff", kq * k);
    heading(ctx, "La", "VLAN", TEAL, sm(t, tt.de2 + 0.05, 0.4) * k);
    txt(ctx, "?", 540, 735 - 170, 140, "#FFD23F", kq * pop(t, tt.quien - 0.1, 0.5));
    // captura real: Wikipedia VLAN
    const kw = win(t, tt.de2 - 0.1, tt.parte - 0.1, 0.45);
    card(ctx, "wikiVlan", 540, 860, 880, lerp(0.9, 1, kw), -0.015, kw, [0, 130, 1800, 880]);
    chip(ctx, "VIRTUALES", 540, 540, 40, TEAL, win(t, tt.virtuales - 0.1, tt.aunque - 0.2), pop(t, tt.virtuales - 0.1, 0.45));
  }

  // ===== resumen: capa 3 vs capa 2 =====
  if (t > B.sum - 0.3 && t < B.join + 0.3) {
    const k = sm(t, B.sum - 0.05, 0.4) * (1 - sm(t, B.join - 0.15, 0.35));
    heading(ctx, "En", "RESUMEN", "#ffffff", k);
    ctx.save(); ctx.globalAlpha = k;
    osi(ctx, t - B.sum, k, sm(t, tt.capa3 - 0.15, 0.4), sm(t, tt.capa2 - 0.15, 0.4));
    ctx.restore();
    // etiquetas a los lados de cada capa
    chip(ctx, "SUBNETTING", 830, 560 + 4 * 92, 32, AMB, k * sm(t, tt.reparte - 0.3, 0.35), pop(t, tt.reparte - 0.3, 0.45));
    txt(ctx, "reparte direcciones", 540, 560 + 4 * 92 + 0, 0.1, "#fff", 0);
    chip(ctx, "VLAN", 830, 560 + 5 * 92, 40, TEAL, k * sm(t, tt.vlan4 - 0.2, 0.35), pop(t, tt.vlan4 - 0.2, 0.45));
    // qué hace cada una
    txt(ctx, "Direcciones", 540, 1255, 40, AMB, k * sm(t, tt.reparte, 0.35) * (1 - sm(t, tt.vlan4 - 0.2, 0.3)), "center", 800);
    txt(ctx, "Tráfico", 540, 1255, 40, TEAL, k * sm(t, tt.vlan4 + 0.3, 0.35), "center", 800);
  }
  // ===== juntas =====
  if (t > B.join - 0.3 && t < B.cta + 0.3) {
    const k = sm(t, B.join - 0.1, 0.4) * (1 - sm(t, B.cta - 0.1, 0.35));
    heading(ctx, "Lo normal:", "LAS DOS JUNTAS", GRN, k * (1 - sm(t, tt.router - 0.45, 0.35)));
  }

  // ===== CTA =====
  if (t > B.cta - 0.2) {
    const ks = win(t, B.cta + 0.25, tt.sigueme - 0.45, 0.35);
    heading(ctx, "Guárdatelo", "PARA TU ENTREVISTA", AMB, ks);
    bookmark(ctx, 540, 860, pop(t, B.cta + 0.05, 0.5) * ks * 1.4, sm(t, B.cta + 0.6, 0.3));
    const kf = sm(t, tt.sigueme - 0.15, 0.45);
    if (kf > 0) {
      heading(ctx, "Sígueme en", "NOTICIASDE.IA", TEAL, kf);
      const pt = tt.nia + 0.35;
      followPhone(ctx, 540, 900, pop(t, tt.sigueme - 0.15, 0.55) * 0.92, t, t > pt);
      if (t > pt - 0.6) { const q = easeInOut(clamp((t - pt + 0.6) / 0.5)); cursor(ctx, lerp(860, 560, q), lerp(1250, 830, q), kf, t > pt && t < pt + 0.15); }
    }
  }

  // ===== mascota: entra con el gancho ya en pantalla y cambia de lado en cada bloque =====
  const m0 = tt.parecen;
  if (t >= m0 - 0.3) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.6));
    const blocks = [B.office, B.sub, B.truco, B.vlan, B.sum, B.join, B.cta];
    const kb = blocks.filter((b) => t >= b).length;
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.7));
    const xT = (l: boolean) => (l ? 90 : 990);
    const isLeft = (q: number) => q % 2 === 1;
    const xNow = kb === 0 ? lerp(1220, 990, inP) : lerp(xT(isLeft(kb - 1)), xT(isLeft(kb)), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= B.truco && t < B.vlan) g = GEST.shrug(t);
    else if (t >= tt.ordenado - 0.1 && t < tt.ordenado + 1) g = GEST.cheer(t);
    else if ([tt.switch1, tt.rango, tt.cuela, tt.vlan2, tt.capa3, tt.capa2, tt.router, tt.guardatelo].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    const dir = xNow < 540 ? 1 : -1;
    if (t >= tt.sigueme - 0.2) g = GEST.wave(t);
    const out = 1;
    mascot(ctx, { x: xNow, y: 1470, s: 0.19, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.3, alpha: out, ...g, viento: 0.9 });
  }

  // marca
  txt(ctx, "noticiasde.ia", W / 2, 1700, 26, "rgba(255,255,255,0.75)", 1, "center", 800, SANS, false);

  // viñeta + grano
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.78);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 700; i++) ctx.fillRect(r() * W, r() * H, 2, 2);
  captions(ctx, t);
};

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

export const VlanReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  const [tt] = useState(() => TT());
  useEffect(() => {
    Promise.all([
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`700 22px ${SANS}`),
      document.fonts.load(`700 22px ${MONO}`), document.fonts.load(`500 22px ${MONO}`), loadImgs(),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps, tt, frame);
  }, [frame, fps, ready, tt]);
  return (
    <AbsoluteFill style={{ background: "#05070e" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/vlan-vs-subnetting.wav")} /> : null}
    </AbsoluteFill>
  );
};
export { card as vlanCard, loadImgs as loadVlanImgs, drawSwitch, drawDevice, packet as vlanPacket };
