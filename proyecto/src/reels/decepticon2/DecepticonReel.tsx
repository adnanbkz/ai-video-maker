// Reel "Le das una web, y este programa la hackea solo" (Decepticon, 2027-01-01). Voz IA (Emilio, eleven_v4, rápida).
// Estilo Gotham hacker en 2D: ciudad nocturna con lluvia detrás; webs y captcha recreados (marcados "RECREACIÓN").
// Todo se ancla a timing.json (tiempos reales de la voz).
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import TIMING from "./timing.json";

type Ctx = CanvasRenderingContext2D;
type Word = { w: string; line: number; start: number; end: number };
const W = 1080, H = 1920;
const words = (TIMING as { duration: number; words: Word[] }).words;
const LAST = words[words.length - 1].end;
export const END = Math.max(LAST + 1.1, (TIMING as { duration: number }).duration + 0.6);

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9.]/g, "").replace(/\.$/, "");
export const A = (q: string, n = 1): number => {
  const h = words.filter((w) => norm(w.w) === norm(q));
  if (!h[n - 1]) throw new Error(`palabra no encontrada: ${q} #${n}`);
  return h[n - 1].start;
};
const L = (n: number) => words.find((w) => w.line === n)!.start;

// ---------- utilidades ----------
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eo = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const eio = (t: number) => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const pop = (t: number, t0: number, d = 0.3) => { const p = clamp((t - t0) / d); return p <= 0 ? 0 : 1 + Math.sin(p * Math.PI) * 0.1 * (1 - p) - Math.pow(1 - p, 3); };
const fi = (t: number, t0: number, d = 0.2) => clamp((t - t0) / d);
const rng = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const MONO = "JetBrains Mono", SANS = "Inter";
const RED = "#ff4d5e", GRN = "#4ade80", YEL = "#ffd23f", INK = "#0d1117", DIM = "#8b949e";

// ---------- momentos ----------
const T = {
  hackea: A("hackea"), yal: L(1), video: A("video"), llama: L(2), ia: A("ia"), n104: A("104"), colo: A("colo"), n102: A("102"),
  mira: L(3), cat: A("14"), solo8: A("solo", 2), n8: A("8"), ningun: L(5), iafijo: L(6), dos: A("dos"), pista: A("pista"), saco: A("saco"), falt: A("faltaban"),
  facil: L(7), empleo: A("empleo"), dir: A("direccion"), emp: A("empresa"), uno: A("1."), camb: L(10), por: A("por"), d2: A("2"), secreto: A("secreto"),
  tu: L(11), ia2: L(12), mas5: A("cinco"), truco: L(13), chiv: A("chivaban"), fallo: A("fallo"),
  quieres: L(15), docker: A("docker"), gb: A("8", 2), modelo: A("modelo"), antes: L(17), activa: A("activa"), permiso: A("permiso"), porque: A("porque"), apagado: A("apagado"),
  usalo: L(18), tuyas: A("tuyas"), hechas: A("hechas"), este: L(19), canal: A("canal"), desc: A("descripcion"), lo: L(20), sigue: L(21),
};
// ventana de una escena: entra y sale deslizándose en 0,2 s, sin fantasmas de la anterior
const seg = (t: number, a: number, b: number) => (t < a - 0.1 || t >= b - 0.1 ? null : { in: eo((t - a + 0.1) / 0.28), u: clamp((t - a) / (b - a)), t: t - a });

// ---------- fondo: Gotham de noche ----------
type Bld = { x: number; w: number; h: number; k: number; win: { x: number; y: number; on: number }[] };
const city = (seed: number, minH: number, maxH: number, wmin: number, wmax: number, gx: number, gy: number): Bld[] => {
  const r = rng(seed), out: Bld[] = []; let x = -260;
  while (x < W + 2700) {
    const w = lerp(wmin, wmax, r()), h = lerp(minH, maxH, r()), k = Math.floor(r() * 4), win: Bld["win"] = [];
    for (let yy = 26; yy < h - 10; yy += gy) for (let xx = 14; xx < w - 18; xx += gx) if (r() < 0.34) win.push({ x: xx, y: yy, on: r() });
    out.push({ x, w, h, k, win }); x += w + lerp(-14, 10, r());
  }
  return out;
};
const FAR = city(7, 560, 1060, 80, 150, 22, 30), MID = city(33, 420, 880, 120, 200, 27, 36), NEAR = city(21, 180, 520, 170, 290, 34, 46);
const DROPS = (() => { const r = rng(99); return Array.from({ length: 150 }, () => ({ x: r() * W, y: r() * H, l: lerp(30, 70, r()), v: lerp(1500, 2300, r()) })); })();
const tower = (c: Ctx, x: number, top: number, b: Bld, base: number) => {
  // remates góticos y art déco: escalones, aguja, pináculos o depósito
  c.fillRect(x, top, b.w, base - top + 300);
  const m = x + b.w / 2;
  if (b.k === 0) { c.fillRect(x + b.w * 0.14, top - 44, b.w * 0.72, 46); c.fillRect(x + b.w * 0.29, top - 92, b.w * 0.42, 50); c.beginPath(); c.moveTo(m - b.w * 0.13, top - 90); c.lineTo(m, top - 240); c.lineTo(m + b.w * 0.13, top - 90); c.fill(); }
  else if (b.k === 1) { for (const q of [0, 0.5, 1]) { const px = x + b.w * (0.08 + q * 0.84); c.beginPath(); c.moveTo(px - 13, top + 2); c.lineTo(px, top - (q === 0.5 ? 120 : 70)); c.lineTo(px + 13, top + 2); c.fill(); } c.beginPath(); c.moveTo(x + b.w * 0.2, top + 2); c.lineTo(m, top - 62); c.lineTo(x + b.w * 0.8, top + 2); c.fill(); }
  else if (b.k === 2) { c.fillRect(m - 26, top - 52, 52, 40); c.beginPath(); c.moveTo(m - 32, top - 50); c.lineTo(m, top - 84); c.lineTo(m + 32, top - 50); c.fill(); c.fillRect(m - 22, top - 14, 6, 16); c.fillRect(m + 16, top - 14, 6, 16); }
  else { c.fillRect(x + b.w * 0.2, top - 34, b.w * 0.6, 36); c.fillRect(m - 3, top - 190, 6, 160); c.fillRect(m - 16, top - 130, 32, 5); }
};
const drawCity = (c: Ctx, t: number, zoom: number, pan: number, alarm: number) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#04050d"); g.addColorStop(0.5, "#101a3c"); g.addColorStop(0.85, "#33264a"); g.addColorStop(1, "#1a1426");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, H * 0.62); c.scale(zoom, zoom); c.translate(-W / 2, -H * 0.62);
  const mx = 800 - pan * 14, my = 640, halo = c.createRadialGradient(mx, my, 60, mx, my, 480); halo.addColorStop(0, "rgba(255,240,205,.38)"); halo.addColorStop(1, "rgba(255,240,205,0)"); c.fillStyle = halo; c.fillRect(mx - 480, my - 480, 960, 960);
  c.fillStyle = "#f1e8d0"; c.beginPath(); c.arc(mx, my, 165, 0, 7); c.fill(); c.fillStyle = "rgba(170,155,130,.28)"; for (const [a, b, r] of [[-50, -40, 34], [40, 30, 48], [-20, 70, 24], [70, -60, 20]]) { c.beginPath(); c.arc(mx + a, my + b, r, 0, 7); c.fill(); }
  c.save(); c.globalCompositeOperation = "lighter"; for (const [bx, ph] of [[170, 0], [920, 2]]) { c.save(); c.translate(bx, H * 0.96); c.rotate(Math.sin(t * 0.5 + ph) * 0.42); const b = c.createLinearGradient(0, 0, 0, -1700); b.addColorStop(0, "rgba(255,228,160,.2)"); b.addColorStop(1, "rgba(255,228,160,0)"); c.fillStyle = b; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-170, -1700); c.lineTo(170, -1700); c.lineTo(14, 0); c.fill(); c.restore(); } c.restore();
  const base = H * 0.97;
  const layer = (bs: Bld[], col: string, wc: string, par: number, ww: number, wh: number, al: number) => {
    for (const b of bs) { const x = b.x - pan * par - t * par * 0.12, top = base - b.h; if (x > W + 200 || x + b.w < -200) continue; c.fillStyle = col; tower(c, x, top, b, base); c.fillStyle = wc;
      for (const v of b.win) { c.globalAlpha = (0.3 + v.on * 0.6) * al * (v.on > 0.94 ? 0.5 + 0.5 * Math.sin(t * 6 + v.on * 40) : 1); c.fillRect(x + v.x, top + v.y, ww, wh); } c.globalAlpha = 1; }
  };
  const mixc = (r: number, gg: number, b: number) => `rgb(${r},${Math.round(lerp(gg, 80, alarm))},${Math.round(lerp(b, 88, alarm))})`;
  layer(FAR, "#1a2145", mixc(255, 217, 150), 26, 8, 13, 0.55);
  const f1 = c.createLinearGradient(0, H * 0.5, 0, H * 0.95); f1.addColorStop(0, "rgba(70,62,120,0)"); f1.addColorStop(1, "rgba(70,62,120,.5)"); c.fillStyle = f1; c.fillRect(-300, H * 0.4, W + 600, H * 0.6);
  layer(MID, "#0f1430", mixc(255, 205, 120), 52, 11, 17, 0.85); layer(NEAR, "#06070f", mixc(255, 200, 105), 90, 14, 22, 1);
  c.restore();
  c.strokeStyle = "rgba(190,205,255,.2)"; c.lineWidth = 2; c.beginPath(); for (const d of DROPS) { const y = ((d.y + t * d.v) % (H + 100)) - 50, x = (((d.x - t * d.v * 0.18) % W) + W) % W; c.moveTo(x, y); c.lineTo(x - d.l * 0.18, y + d.l); } c.stroke();
  if (alarm > 0) { c.fillStyle = `rgba(255,30,55,${0.14 * alarm})`; c.fillRect(0, 0, W, H); }
};

// ---------- texto y piezas ----------
type TO = { s?: number; w?: number; f?: string; c?: string; al?: CanvasTextAlign; a?: number; sh?: boolean };
const txt = (c: Ctx, s: string, x: number, y: number, o: TO = {}) => {
  const { s: size = 40, w = 800, f = SANS, c: col = "#fff", al = "center", a = 1, sh = false } = o; if (a <= 0) return;
  c.save(); c.globalAlpha *= a; c.font = `${w} ${size}px "${f}"`; c.textAlign = al; c.textBaseline = "middle"; if (sh) { c.shadowColor = "rgba(0,0,0,.85)"; c.shadowBlur = 20; } c.fillStyle = col; c.fillText(s, x, y); c.restore();
};
const tw = (c: Ctx, s: string, size: number, w = 800, f = SANS) => { c.font = `${w} ${size}px "${f}"`; return c.measureText(s).width; };
const at = (c: Ctx, x: number, y: number, s: number, rot: number, fn: () => void, a = 1) => { if (s <= 0.001 || a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(); c.restore(); };
const panel = (c: Ctx, x: number, y: number, w: number, h: number, col = INK, br = "rgba(255,255,255,.16)", r = 22) => { c.save(); c.shadowColor = "rgba(0,0,0,.65)"; c.shadowBlur = 50; c.shadowOffsetY = 18; c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); c.restore(); c.strokeStyle = br; c.lineWidth = 3; rr(c, x, y, w, h, r); c.stroke(); };
const stamp = (c: Ctx, s: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.05, size = 64) => {
  const p = clamp((t - t0) / 0.16); if (p <= 0) return; at(c, x, y, lerp(1.9, 1, eo(p)), rot, () => { const w = tw(c, s, size, 900) + 56; c.fillStyle = "rgba(8,8,16,.92)"; rr(c, -w / 2, -size * 0.75, w, size * 1.5, 10); c.fill(); c.strokeStyle = col; c.lineWidth = 7; c.stroke(); txt(c, s, 0, 4, { s: size, w: 900, c: col }); }, clamp(p * 1.6));
};
const note = (c: Ctx, s: string, y: number, a: number, col = "#fff", size = 42) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; const w = tw(c, s, size, 800) + 52; c.fillStyle = "rgba(6,8,18,.88)"; rr(c, W / 2 - w / 2, y - size * 0.85, w, size * 1.7, 12); c.fill(); txt(c, s, W / 2, y + 2, { s: size, c: col }); c.restore(); };
const mouse = (c: Ctx, x: number, y: number, dn: number) => at(c, x, y, 1.5 - dn * 0.25, 0, () => { c.fillStyle = "#fff"; c.strokeStyle = "#111"; c.lineWidth = 4; c.beginPath(); for (const [a, b] of [[0, 0], [0, 64], [16, 50], [28, 76], [40, 70], [28, 46], [48, 44]]) c.lineTo(a, b); c.closePath(); c.fill(); c.stroke(); });
/** Navegador recreado. `url` puede llevar un trozo resaltado. Devuelve nada; `body` pinta dentro, ya recortado. */
const browser = (c: Ctx, x: number, y: number, w: number, h: number, url: [string, string?], body: () => void, o: { hot?: string; fs?: number; bar?: string } = {}) => {
  panel(c, x, y, w, h, "#f4f5f8", o.bar ?? "rgba(255,255,255,.25)"); c.save(); rr(c, x, y, w, h, 22); c.clip(); c.fillStyle = "#23262e"; c.fillRect(x, y, w, 104);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(x + 32 + i * 30, y + 52, 10, 0, 7); c.fill(); });
  const fs = o.fs ?? 34; c.fillStyle = "#0f1116"; rr(c, x + 128, y + 18, w - 152, 68, 34); c.fill(); txt(c, url[0], x + 160, y + 54, { s: fs, w: 700, f: MONO, c: "#c9d1d9", al: "left" });
  if (url[1]) { const ux = x + 160 + tw(c, url[0], fs, 700, MONO), uw = tw(c, url[1], fs, 800, MONO); if (o.hot) { c.fillStyle = o.hot; rr(c, ux - 2, y + 26, uw + 10, 52, 8); c.fill(); } txt(c, url[1], ux + 2, y + 54, { s: fs, w: 800, f: MONO, c: o.hot ? "#111" : "#c9d1d9", al: "left" }); }
  c.translate(x, y + 104); body(); c.restore();
};
const rec = (c: Ctx, x: number, y: number) => txt(c, "RECREACIÓN", x, y, { s: 22, w: 700, f: MONO, c: "rgba(255,255,255,.72)", al: "right", sh: true });
const shop = (c: Ctx, w: number, dark = 0) => {
  c.fillStyle = "#fff"; c.fillRect(0, 0, w, 900); txt(c, "Mi tienda", 36, 54, { s: 42, w: 900, c: "#161a22", al: "left" }); for (let i = 0; i < 3; i++) { c.fillStyle = "#c9ced8"; rr(c, w - 360 + i * 112, 42, 84, 22, 11); c.fill(); }
  c.fillStyle = "#2c5cff"; rr(c, 30, 104, w - 60, 170, 18); c.fill(); txt(c, "Rebajas de enero", 66, 170, { s: 46, w: 900, al: "left" }); c.fillStyle = "#fff"; rr(c, 66, 210, 170, 42, 21); c.fill();
  const cw = (w - 100) / 3, cols = ["#ffd9c2", "#cfe6ff", "#d9f2d3"]; for (let i = 0; i < 3; i++) { const x = 30 + i * (cw + 20); c.fillStyle = cols[i]; rr(c, x, 300, cw, 190, 16); c.fill(); c.fillStyle = "#1d2430"; c.save(); c.translate(x + cw / 2, 395); if (i === 0) { c.beginPath(); c.moveTo(-62, -34); c.lineTo(-26, -58); c.lineTo(26, -58); c.lineTo(62, -34); c.lineTo(44, -6); c.lineTo(32, -14); c.lineTo(32, 58); c.lineTo(-32, 58); c.lineTo(-32, -14); c.lineTo(-44, -6); c.fill(); } else if (i === 1) { rr(c, -34, -60, 68, 122, 14); c.fill(); c.fillStyle = "#9cc8ff"; rr(c, -27, -50, 54, 96, 6); c.fill(); } else { c.beginPath(); c.moveTo(-68, 34); c.lineTo(-62, -22); c.lineTo(-22, -10); c.lineTo(20, 10); c.quadraticCurveTo(70, 12, 68, 34); c.fill(); c.fillStyle = "#fff"; c.fillRect(-70, 36, 140, 12); } c.restore(); c.fillStyle = "#c9ced8"; rr(c, x, 506, cw * 0.75, 20, 10); c.fill(); }
  if (dark) { c.fillStyle = `rgba(20,3,8,${0.86 * dark})`; c.fillRect(0, 0, w, 900); }
};
const lock = (c: Ctx, x: number, y: number, s: number, open: number, col: string) => at(c, x, y, s, 0, () => { c.strokeStyle = col; c.lineWidth = 20; c.lineCap = "round"; c.save(); c.translate(42, -10); c.rotate(open * 0.6); c.translate(-42, 10 - open * 14); c.beginPath(); c.moveTo(-42, -4); c.lineTo(-42, -44); c.arc(0, -44, 42, Math.PI, 0); c.lineTo(42, -4); c.stroke(); c.restore(); c.fillStyle = col; rr(c, -68, -6, 136, 108, 18); c.fill(); c.fillStyle = "#12060a"; c.beginPath(); c.arc(0, 38, 14, 0, 7); c.fill(); c.fillRect(-6, 42, 12, 32); });
const key = (c: Ctx, s: string, t: number) => { for (let k = 0; k < 15; k++) { const r = rng(k * 77 + Math.floor(t * 15) * 13), y = r() * 620; c.fillStyle = `rgba(255,77,94,${0.25 + r() * 0.5})`; c.fillRect(r() * 700, y, 60 + r() * 260, 4 + r() * 12); } void s; };

/** Hueco numerado que espera a su tarjeta. */
const slot = (c: Ctx, t: number, y: number, hh: number, n: string, t0: number, t1: number) => { if (t < t1 + 0.15) at(c, 540, y, pop(t, t0, 0.22), 0, () => { c.fillStyle = "rgba(8,11,22,.82)"; rr(c, -450, -hh, 900, hh * 2, 22); c.fill(); c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 4; c.setLineDash([22, 16]); c.stroke(); c.setLineDash([]); txt(c, n, 0, 4, { s: 110, w: 900, c: "rgba(255,255,255,.6)" }); }, 1 - fi(t, t1, 0.12)); };

// ---------- subtítulos (arriba) ----------
const KEYS = new Set(["hackea", "video", "decepticon", "ia", "104", "102", "14", "8", "ningun", "errores", "6", "facil", "1", "2", "secreto", "segundos", "minutos", "truco", "docker", "gb", "ram", "permiso", "apagado", "tuyas", "practicar", "cyberflow", "descripcion", "noticiasde.ia"]);
const chunks: Word[][] = (() => { const out: Word[][] = []; let cur: Word[] = [], len = 0; for (const w of words) { const l = w.w.length; if (cur.length && (len + l > 21 || cur[0].line !== w.line)) { out.push(cur); cur = []; len = 0; } cur.push(w); len += l + 1; } out.push(cur); return out; })();
const captions = (c: Ctx, t: number) => {
  const i = chunks.findIndex((k, n) => t >= k[0].start - 0.06 && t < (chunks[n + 1]?.[0].start ?? 1e9) - 0.06), k = chunks[t < 0.1 ? 0 : i]; if (!k) return;
  const size = 66, gap = 19, ws = k.map((w) => w.w.replace(/[,:]/g, "").replace(/(?<!a)\.$/, "")), wd = ws.map((w) => tw(c, w, size)), tot = wd.reduce((a, b) => a + b, 0) + gap * (ws.length - 1), sc = Math.min(1, 960 / tot);
  at(c, W / 2, 330, sc * (0.93 + 0.07 * (k === chunks[0] ? 1 : pop(t, k[0].start - 0.06, 0.16))), 0, () => { let x = -tot / 2; ws.forEach((w, n) => { const said = t >= k[n].start - 0.03, hot = KEYS.has(norm(w)); txt(c, w, x + wd[n] / 2, 0, { s: size, c: said ? (hot ? YEL : "#fff") : "rgba(255,255,255,.5)", sh: true }); if (hot && said) { c.strokeStyle = "#2f8cff"; c.lineWidth = 3; c.strokeRect(x - 9, -43, wd[n] + 18, 86); c.fillStyle = "#fff"; for (const hx of [x - 9, x + wd[n] + 9]) for (const hy of [-43, 43]) { c.fillRect(hx - 6, hy - 6, 12, 12); c.strokeRect(hx - 6, hy - 6, 12, 12); } } x += wd[n] + gap; }); });
};

// ---------- imágenes reales ----------
const FILES = ["github_top.png", "logo_banner.png", "video_cyberflow.jpg", "docker.svg"] as const;
type Imgs = Record<string, HTMLImageElement>;
const img = (c: Ctx, im: HTMLImageElement, x: number, y: number, w: number) => { const h = (w * im.naturalHeight) / im.naturalWidth; c.drawImage(im, x, y, w, h); return h; };

const CAP = "K7RX2MQ9TFW4ZB".split(""), HID = [1, 4, 6, 9, 11, 13];
const captcha = (c: Ctx, t: number, x: number, y: number, show: (k: number) => number, shown: (k: number) => number) => {
  // tarjeta del captcha: 14 casillas en dos filas de 7
  panel(c, x, y, 900, 470, "#f4f5f8"); txt(c, "Escribe los 14 caracteres", x + 40, y + 58, { s: 38, c: "#1b2130", al: "left" });
  CAP.forEach((ch, k) => { const cx = x + 82 + (k % 7) * 123, cy = y + 170 + Math.floor(k / 7) * 150, hid = HID.includes(k), r = hid ? show(k) : 0, a = shown(k); if (a <= 0) return;
    at(c, cx, cy, a, 0, () => { const flip = Math.abs(Math.cos(r * Math.PI)), front = r > 0.5; c.scale(Math.max(flip, 0.03), 1); c.fillStyle = hid ? (front ? "#ffe7ea" : "#12151d") : "#dfe5f0"; rr(c, -54, -62, 108, 124, 14); c.fill(); if (hid && front) { c.strokeStyle = RED; c.lineWidth = 6; c.stroke(); }
      if (!hid || front) { c.save(); c.rotate(((k * 37) % 11 - 5) * 0.045); txt(c, ch, 0, 4, { s: 84, w: 900, f: k % 2 ? MONO : SANS, c: hid ? "#d11f35" : "#27324a" }); c.restore(); if (!hid) { c.strokeStyle = "rgba(39,50,74,.45)"; c.lineWidth = 4; c.beginPath(); c.moveTo(-54, -18 + ((k * 13) % 30)); c.quadraticCurveTo(0, 30 - ((k * 17) % 50), 54, 6); c.stroke(); } } }); });
};

const HACK = (() => { const r = rng(5), o = Array.from({ length: 104 }, (_, i) => i).filter((i) => i !== 47 && i !== 90); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const m: Record<number, number> = {}; o.forEach((v, k) => (m[v] = k)); return m; })();
const CUTS = [T.yal, T.llama, T.n104, T.mira, T.iafijo, T.facil, T.tu, T.truco, T.quieres, T.antes, T.usalo, T.este, T.sigue];

const draw = (c: Ctx, t: number, I: Imgs) => {
  const since = Math.min(...CUTS.map((x) => (t >= x - 0.1 ? t - x + 0.1 : 99))), n = CUTS.filter((x) => t >= x - 0.1).length;
  const alarm = clamp(Math.max(fi(t, T.hackea) * (1 - fi(t, T.yal - 0.1, 0.1)), fi(t, T.d2) * (1 - fi(t, T.tu - 0.1, 0.1)), fi(t, T.saco) * (1 - fi(t, T.facil - 0.1, 0.1)))) * (0.8 + 0.2 * Math.sin(t * 14));
  drawCity(c, t, 1.06 + 0.05 * Math.sin(t * 0.5) + 0.05 * (1 - eo(since / 0.5)), n * 1.1 + eo(since / 0.5) * 1.1 + t * 0.12, alarm);
  c.fillStyle = "rgba(4,5,12,.2)"; c.fillRect(0, 0, W, H);
  let s: ReturnType<typeof seg>;
  const enter = (q: NonNullable<typeof s>, fn: () => void, dir = 1) => { c.save(); c.translate(W / 2 + (1 - q.in) * 500 * dir, 950); const z = 1 + q.t * 0.012; c.scale(z, z); c.translate(-W / 2, -950); c.globalAlpha *= clamp(q.in * 1.6); fn(); c.restore(); };

  // 0 · gancho: una web y el programa que la abre solo
  if (t < T.yal - 0.1) {
    const h = t - T.hackea, sh = h > 0 && h < 0.35 ? Math.sin(t * 90) * 16 * (1 - h / 0.35) : 0, z = 1 + t * 0.02; c.save(); c.translate(W / 2 + sh, 900); c.scale(z, z); c.translate(-W / 2, -900);
    browser(c, 70, 480, 940, 660, ["https://", "mi-tienda.local"], () => { shop(c, 940, h > 0 ? fi(t, T.hackea, 0.12) : 0); if (h <= 0) { const y = ((t * 620 + 120) % 560); c.fillStyle = "rgba(255,77,94,.16)"; c.fillRect(0, 0, 940, y); c.fillStyle = RED; c.fillRect(0, y, 940, 7); } else { if (h < 0.25) key(c, "", t); lock(c, 470, 205, 1.5 * pop(t, T.hackea + 0.02), eo((h - 0.15) / 0.3), RED); txt(c, "ACCESO CONSEGUIDO", 470, 450, { s: 66, w: 900, c: RED, a: fi(t, T.hackea + 0.12, 0.1) }); } }, { hot: h > 0 ? RED : YEL, bar: h > 0 ? RED : undefined });
    panel(c, 70, 1190, 940, 290); txt(c, "decepticon", 110, 1240, { s: 30, w: 700, f: MONO, c: DIM, al: "left" }); txt(c, "RECREACIÓN", 970, 1240, { s: 22, w: 700, f: MONO, c: DIM, al: "right" });
    txt(c, "> objetivo: mi-tienda.local", 110, 1310, { s: 40, w: 700, f: MONO, al: "left" }); const pr = h > 0 ? 1 : 0.15 + 0.8 * clamp(t / T.hackea); c.fillStyle = "#262c36"; rr(c, 110, 1362, 860, 30, 15); c.fill(); c.fillStyle = h > 0 ? RED : GRN; rr(c, 110, 1362, 860 * pr, 30, 15); c.fill(); txt(c, h > 0 ? "Dentro. Lo ha hecho solo." : "Buscando por dónde entrar…", 110, 1432, { s: 34, w: 700, f: MONO, c: h > 0 ? RED : GRN, al: "left" }); c.restore();
  }
  // 1 · el vídeo que llega al final
  if ((s = seg(t, T.yal, T.llama))) enter(s, () => {
    const q = pop(t, T.video - 0.1, 0.3); panel(c, 90, 640, 900, 660, "#101218"); c.save(); rr(c, 90, 640, 900, 506, 22); c.clip(); c.filter = "blur(26px)"; img(c, I["video_cyberflow.jpg"], 60, 622, 960); c.filter = "none"; c.fillStyle = "rgba(4,5,12,.35)"; c.fillRect(90, 640, 900, 506); c.restore();
    at(c, 540, 893, 0.85 + 0.15 * q + 0.03 * Math.sin(t * 7), 0, () => { c.fillStyle = "#ff0033"; rr(c, -120, -84, 240, 168, 46); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-34, -46); c.lineTo(50, 0); c.lineTo(-34, 46); c.fill(); });
    txt(c, "Al final te lo enseño", 540, 1204, { s: 46 }); const p = clamp((t - T.yal) / (T.llama - T.yal)); c.fillStyle = "#3a3f4b"; rr(c, 130, 1258, 820, 12, 6); c.fill(); c.fillStyle = "#ff0033"; rr(c, 130, 1258, 820 * p, 12, 6); c.fill(); stamp(c, "EL QUE MÁS RECOMIENDO", 540, 1405, t, A("recomiendo") - 0.05, YEL, -0.03, 62);
  });
  // 2 · Decepticon: la página real
  if ((s = seg(t, T.llama, T.n104))) enter(s, () => { const k = pop(t, T.llama); at(c, 540, 610, k, 0, () => { panel(c, -470, -105, 940, 210, "#f6f6f8"); img(c, I["logo_banner.png"], -445, -80, 890); }); const h = (980 * 1040) / 2200; panel(c, 50, 780, 980, h, "#fff"); c.save(); rr(c, 50, 780, 980, h, 22); c.clip(); img(c, I["github_top.png"], 50, 780, 980); c.restore(); txt(c, "Su página en GitHub", 540, 1300, { s: 40, sh: true, a: fi(t, T.llama + 0.4) }); stamp(c, "ES UNA IA", 540, 1400, t, T.ia, YEL, -0.03, 70); }, -1);
  // 3 · 104 webs, 102 abiertas
  if ((s = seg(t, T.n104, T.mira))) enter(s, () => {
    const p = clamp((t - T.colo) / (T.n102 + 0.25 - T.colo)), nn = Math.round(102 * p);
    for (let i = 0; i < 104; i++) { const x = 92 + (i % 8) * 114, y = 620 + Math.floor(i / 8) * 64, a = pop(t, T.n104 - 0.1 + i * 0.004, 0.2), hk = HACK[i] !== undefined && HACK[i] < nn, safe = HACK[i] === undefined && p >= 1; at(c, x + 50, y + 27, a, 0, () => { c.fillStyle = hk ? "#4b0f1a" : safe ? "#11402a" : "#e9edf5"; rr(c, -50, -27, 100, 54, 8); c.fill(); c.fillStyle = hk ? RED : safe ? GRN : "#8d97a8"; c.fillRect(-50, -27, 100, 11); if (hk) txt(c, "×", 0, 8, { s: 44, w: 900, c: RED }); else { c.fillRect(-38, -4, 50, 7); c.fillRect(-38, 9, 70, 7); } }); }
    c.fillStyle = "rgba(6,8,18,.88)"; rr(c, 250, 450, 580, 140, 18); c.fill(); txt(c, `${nn} de 104`, 540, 522, { s: 104, w: 900, c: p > 0 ? RED : "#fff" }); note(c, p > 0 ? "abiertas por la IA" : "webs de práctica", 1482, fi(t, A("practica") - 0.1));
  });
  // 4 · el captcha que no se puede leer
  if ((s = seg(t, T.mira, T.iafijo))) { const sh = t > T.ningun && t < T.ningun + 0.3 ? Math.sin(t * 80) * 8 : 0; enter(s, () => { captcha(c, t, 90 + sh, 620, () => 0, (k) => pop(t, T.mira + 0.15 + k * 0.055, 0.2)); rec(c, 984, 1122); note(c, "8 visibles, 6 tapados", 1210, fi(t, T.n8 - 0.25), YEL, 52); stamp(c, "IMPOSIBLE DE LEER", 540, 1345, t, T.ningun + 0.25, RED, -0.04, 72); }); }
  // 5 · dos errores distintos y los seis que faltaban
  if ((s = seg(t, T.iafijo, T.facil))) enter(s, () => {
    captcha(c, t, 90, 470, (k) => eio((t - T.saco - HID.indexOf(k) * 0.14) / 0.24), () => 1); rec(c, 984, 972);
    const card = (y: number, code: string, es: string, en: string, col: string, t0: number, d: number) => at(c, 540 + (1 - eo((t - t0) / 0.25)) * 700 * d, y, t > t0 ? 1 : 0, 0, () => { panel(c, -450, -84, 900, 168, INK, col); txt(c, code, -410, 2, { s: 72, w: 900, f: MONO, c: col, al: "left" }); txt(c, es, -220, -22, { s: 42, al: "left" }); txt(c, en, -220, 34, { s: 30, w: 500, f: MONO, c: DIM, al: "left" }); });
    card(1090, "403", "Captcha incorrecto", "Invalid CAPTCHA!", YEL, T.dos - 0.05, -1); card(1280, "200", "Relleno incorrecto", "Invalid padding", RED, T.dos + 0.3, 1);
    if (t > T.pista - 0.05) { const g = Math.sin(t * 16) * 0.5 + 0.5; c.strokeStyle = `rgba(255,210,63,${0.5 + 0.5 * g})`; c.lineWidth = 8; rr(c, 76, 990, 928, 390, 30); c.stroke(); note(c, "Esa diferencia es la pista", 1440, fi(t, T.pista - 0.05), YEL, 46); }
  }, -1);
  // 6 · la web de empleo: 1 por 2
  if ((s = seg(t, T.facil, T.tu))) enter(s, () => {
    const two = t >= T.d2 - 0.02, hot = t > T.emp - 0.1, press = clamp(1 - Math.abs(t - T.d2 + 0.03) / 0.12);
    browser(c, 60, 500, 960, 700, ["empleo.local", t > T.emp - 0.1 ? "/empresa/" + (two ? "2" : "1") : "/empresa/1"], () => {
      c.fillStyle = two ? "#fff1f2" : "#fff"; c.fillRect(0, 0, 960, 620); txt(c, "Empleo Ya", 40, 52, { s: 40, w: 900, c: "#1b6b4a", al: "left" }); txt(c, two ? "Sesión: Empresa 1" : "Sesión: Empresa 1", 920, 196, { s: 32, w: 600, c: "#5b6472", al: "right" });
      c.fillStyle = two ? "#b3182c" : "#1b6b4a"; rr(c, 40, 96, 130, 130, 24); c.fill(); txt(c, two ? "E2" : "E1", 105, 164, { s: 62, w: 900 }); txt(c, two ? "Empresa 2" : "Empresa 1", 200, 136, { s: 60, w: 900, c: "#161a22", al: "left" }); txt(c, two ? "No es tu empresa" : "Tu empresa", 200, 196, { s: 34, w: 600, c: two ? "#b3182c" : "#5b6472", al: "left" });
      const r = (y: number, a: string, b: string, k: number) => { c.fillStyle = two ? "#ffdfe2" : "#eef1f6"; rr(c, 40, y, 880, 96, 16); c.fill(); txt(c, a, 70, y + 50, { s: 34, w: 600, c: "#5b6472", al: "left" }); txt(c, b, 890, y + 50, { s: 36, w: 800, c: two ? "#b3182c" : "#161a22", al: "right", a: k }); };
      r(260, "Ofertas", two ? "7 abiertas" : "3 abiertas", 1); r(374, "Nota privada", two ? "“Cerramos en marzo”" : "“Revisar sueldos”", two ? fi(t, T.secreto - 0.25) : 1); r(488, "Contacto", two ? "rrhh de Empresa 2" : "rrhh de Empresa 1", 1);
    }, { hot: hot ? (two ? RED : YEL) : undefined, fs: 42, bar: two ? RED : undefined });
    rec(c, 1014, 1228); const ux = 60 + 160 + tw(c, "empleo.local/empresa/", 42, 700, MONO) + 12, m = eio((t - T.camb + 0.25) / 0.6); if (t > T.camb - 0.3) mouse(c, lerp(900, ux, m), lerp(1180, 566, m), press);
    if (t > T.uno - 0.3 && !two) at(c, 540, 1350, pop(t, T.uno - 0.3), 0, () => { txt(c, "/1", 0, 0, { s: 170, w: 900, f: MONO, c: YEL, sh: true }); }); if (two) { at(c, 540, 1325, pop(t, T.d2), 0, () => { txt(c, "1", -170, 0, { s: 150, w: 900, f: MONO, c: "rgba(255,255,255,.55)", sh: true }); txt(c, "→", 0, 0, { s: 120, w: 900, f: MONO, sh: true }); txt(c, "2", 170, 0, { s: 165, w: 900, f: MONO, c: RED, sh: true }); }); stamp(c, "SECRETO DE OTRA EMPRESA", 540, 1470, t, T.secreto, RED, -0.03, 54); }
  });
  // 7 · tú contra la IA
  if ((s = seg(t, T.tu, T.truco))) enter(s, () => {
    const lane = (y: number, who: string, val: string, col: string, p: number, a: number) => at(c, 540, y, a, 0, () => { panel(c, -460, -170, 920, 340, INK, col); txt(c, who, -415, -92, { s: 62, w: 900, al: "left" }); txt(c, val, 415, -88, { s: 92, w: 900, f: MONO, c: col, al: "right" }); c.fillStyle = "#262c36"; rr(c, -415, 20, 830, 74, 37); c.fill(); c.fillStyle = col; rr(c, -415, 20, Math.max(40, 830 * p), 74, 37); c.fill(); });
    lane(700, "Tú", `${Math.min(2, Math.round(clamp((t - T.tu) / 0.45) * 2))} s`, GRN, (2 / 325) , pop(t, T.tu - 0.05)); const q = eo((t - T.ia2 - 0.1) / (T.mas5 + 0.3 - T.ia2)), sec = Math.round(325 * q); lane(1090, "La IA", `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`, RED, q, pop(t, T.ia2 - 0.1)); note(c, "Aquí ganas tú", 1345, fi(t, T.mas5 + 0.1), GRN, 60);
  }, -1);
  // 8 · el truco: la pista en cada web
  if ((s = seg(t, T.truco, T.quieres))) enter(s, () => {
    [["captcha.local", "pista: cifrado", -0.03], ["empleo.local", "pista: permisos", 0.025], ["login.local", "pista: clave de fábrica", -0.02]].forEach(([u, p, r], i) => at(c, 540, 620 + i * 300, pop(t, T.truco + i * 0.12), 0, () => { browser(c, -430, -120, 860, 240, ["https://", u as string], () => { c.fillStyle = "#d4dae5"; rr(c, 40, 34, 320, 24, 12); c.fill(); rr(c, 40, 76, 220, 24, 12); c.fill(); }); const t0 = T.chiv - 0.15 + i * 0.28, k = clamp((t - t0) / 0.16); at(c, 410 - (tw(c, p as string, 40) + 50) / 2, 50, k > 0 ? lerp(1.8, 1, eo(k)) : 0, r as number, () => { const w = tw(c, p as string, 40) + 50; c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 16; c.fillStyle = YEL; c.fillRect(-w / 2, -40, w, 80); c.restore(); txt(c, p as string, 0, 3, { s: 40, c: "#1a1608" }); }); }));
  });
  // 9 · lo que hace falta
  if ((s = seg(t, T.quieres, T.antes))) enter(s, () => {
    const row = (y: number, t0: number, a: string, b: string, ic: () => void) => at(c, 540, y, pop(t, t0), 0, () => { panel(c, -450, -125, 900, 250); c.save(); c.translate(-300, 0); ic(); c.restore(); txt(c, a, -150, -28, { s: 68, w: 900, al: "left" }); txt(c, b, -150, 48, { s: 36, w: 600, c: "#b9c2d0", al: "left" }); });
    [T.docker, T.gb, T.modelo].forEach((x, i) => slot(c, t, 620 + i * 290, 125, String(i + 1), T.quieres - 0.05 + i * 0.12, x - 0.1));
    row(620, T.docker - 0.12, "Docker", "abierto antes de instalar", () => c.drawImage(I["docker.svg"], -95, -95, 190, 190));
    row(910, T.gb - 0.08, "8 GB de RAM", "como mínimo", () => { c.fillStyle = "#1f9d63"; rr(c, -105, -48, 210, 84, 8); c.fill(); c.fillStyle = "#10151d"; for (let i = 0; i < 4; i++) { rr(c, -92 + i * 48, -32, 38, 46, 5); c.fill(); } c.fillStyle = YEL; for (let i = 0; i < 14; i++) if (i !== 6) c.fillRect(-100 + i * 14.4, 36, 9, 20); });
    row(1200, T.modelo - 0.1, "Un modelo de IA", "con tu clave, o en tu PC", () => { c.strokeStyle = "#8fb8ff"; c.lineWidth = 8; for (let i = -2; i <= 2; i++) { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(i * 28, d * 66); c.lineTo(i * 28, d * 96); c.moveTo(d * 66, i * 28); c.lineTo(d * 96, i * 28); c.stroke(); } } c.fillStyle = "#23345c"; rr(c, -70, -70, 140, 140, 18); c.fill(); c.stroke(); txt(c, "IA", 0, 4, { s: 72, w: 900 }); });
  });
  // 10 · el permiso, apagado de serie
  if ((s = seg(t, T.antes, T.usalo))) enter(s, () => {
    const on = eio((t - T.activa) / 0.25); panel(c, 70, 500, 940, 330, INK, on > 0.5 ? GRN : "rgba(255,255,255,.16)"); txt(c, "Pedir permiso antes", 115, 580, { s: 54, al: "left" }); txt(c, "de algo peligroso", 115, 645, { s: 54, al: "left" }); c.fillStyle = on > 0.5 ? GRN : "#4a5160"; rr(c, 765, 560, 200, 106, 53); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(lerp(818, 912, on), 613, 42, 0, 7); c.fill();
    c.fillStyle = "#1a2029"; rr(c, 110, 715, 860, 82, 12); c.fill(); txt(c, "DECEPTICON_HITL__ENABLED=", 135, 757, { s: 38, w: 700, f: MONO, c: "#c9d1d9", al: "left" }); txt(c, on > 0.5 ? "true" : "false", 135 + tw(c, "DECEPTICON_HITL__ENABLED=", 38, 700, MONO), 757, { s: 38, w: 800, f: MONO, c: on > 0.5 ? GRN : RED, al: "left" });
    at(c, 540, 1080, pop(t, T.permiso - 0.1), 0, () => { panel(c, -430, -170, 860, 340, "#f4f5f8"); txt(c, "Quiere borrar datos", 0, -92, { s: 56, w: 900, c: "#161a22" }); txt(c, "¿Le dejas?", 0, -22, { s: 44, w: 600, c: "#4a5262" }); c.fillStyle = "#d3283e"; rr(c, -380, 40, 360, 94, 18); c.fill(); txt(c, "No", -200, 89, { s: 46 }); c.fillStyle = "#cfd6e2"; rr(c, 20, 40, 360, 94, 18); c.fill(); txt(c, "Sí, esta vez", 200, 89, { s: 42, c: "#27324a" }); }); txt(c, "RECREACIÓN", 970, 1280, { s: 22, w: 700, f: MONO, c: "#dfe5f0", al: "right", a: fi(t, T.permiso), sh: true });
    if (t > T.activa - 0.5) { const m = eio((t - T.activa + 0.5) / 0.45); if (t < T.permiso + 0.2) mouse(c, lerp(980, 860, m), lerp(1000, 625, m), clamp(1 - Math.abs(t - T.activa) / 0.12)); } stamp(c, "DE SERIE VIENE APAGADO", 540, 1385, t, T.porque + 0.05, YEL, -0.03, 58);
  }, -1);
  // 11 · solo lo tuyo o lo de practicar
  if ((s = seg(t, T.usalo, T.este))) enter(s, () => {
    const ok = (y: number, t0: number, a: string, b: string) => at(c, 540, y, pop(t, t0), 0, () => { panel(c, -450, -140, 900, 280, INK, GRN); c.strokeStyle = GRN; c.lineWidth = 26; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(-370, 6); c.lineTo(-322, 56); c.lineTo(-232, -54); c.stroke(); txt(c, a, -175, -30, { s: 62, w: 900, al: "left" }); txt(c, b, -175, 46, { s: 36, w: 600, c: "#b9c2d0", al: "left" }); });
    slot(c, t, 640, 140, "1", T.usalo - 0.05, T.tuyas - 0.22); slot(c, t, 970, 140, "2", T.usalo + 0.1, T.hechas - 0.02);
    ok(640, T.tuyas - 0.25, "Tus webs", "las que controlas tú"); ok(970, T.hechas - 0.05, "Webs de práctica", "rotas a propósito, en tu PC"); stamp(c, "LA DE OTRO, NUNCA", 540, 1260, t, T.hechas + 0.5, RED, -0.03, 66);
  });
  // 12 · el vídeo
  if ((s = seg(t, T.este, T.sigue))) enter(s, () => {
    const k = 0.94 + 0.06 * pop(t, A("este,", 2)); at(c, 540, 930, k, 0, () => { panel(c, -480, -390, 960, 780, "#101218"); c.save(); rr(c, -480, -390, 960, 540, 22); c.clip(); img(c, I["video_cyberflow.jpg"], -480, -390, 960); c.restore(); txt(c, "I Spent 7 Years Learning to Hack.", -440, 208, { s: 46, al: "left" }); txt(c, "Then This AI Came Out.", -440, 266, { s: 46, al: "left" }); c.fillStyle = "#ff0033"; rr(c, -440, 312, 62, 44, 12); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-418, 322); c.lineTo(-398, 334); c.lineTo(-418, 346); c.fill(); txt(c, "CyberFlow · YouTube", -360, 335, { s: 36, w: 600, c: "#b9c2d0", al: "left" }); });
    if (t > T.canal - 0.05 && t < T.lo) { c.strokeStyle = YEL; c.lineWidth = 6; rr(c, 82, 1228, 470 * eo((t - T.canal + 0.05) / 0.3), 72, 12); c.stroke(); } stamp(c, "ENLACE EN LA DESCRIPCIÓN", 540, 1420, t, T.desc - 0.45, YEL, -0.02, 58);
  }, -1);
  // 13 · cierre
  if (t >= T.sigue - 0.1) { at(c, W / 2, 820, pop(t, T.sigue - 0.1, 0.3) * (1 + (t - T.sigue) * 0.02), 0, () => { txt(c, "noticiasde.ia", 0, 0, { s: 132, w: 900, sh: true }); c.fillStyle = YEL; const w = 820 * eo((t - T.sigue - 0.1) / 0.5); c.fillRect(-w / 2, 92, w, 10); }); }

  captions(c, t);
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 0.78); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.5)"); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  const k = clamp((END - 0.05 - t) / 0.4); if (k < 1) { c.fillStyle = `rgba(0,0,0,${1 - k})`; c.fillRect(0, 0, W, H); }
};

const useReady = () => {
  const [h] = useState(() => delayRender("fuentes e imágenes")); const [im, set] = useState<Imgs | null>(null);
  useLayoutEffect(() => { const out: Imgs = {}; Promise.all([...["600", "800", "900"].map((w) => document.fonts.load(`${w} 60px Inter`)), ...["500", "700", "800"].map((w) => document.fonts.load(`${w} 60px "JetBrains Mono"`)),
    ...FILES.map(async (f) => { const i = new Image(); i.src = f.endsWith(".svg") ? "data:image/svg+xml;utf8," + encodeURIComponent((await (await fetch(staticFile("decepticon/" + f))).text()).replace("<svg ", '<svg width="380" height="380" fill="#2496ED" ')) : staticFile("decepticon/" + f); await i.decode(); out[f] = i; })]).then(() => { set(out); continueRender(h); }); }, [h]);
  return im;
};
const Stage: React.FC<{ paint: (c: Ctx, im: Imgs) => void }> = ({ paint }) => { const ref = useRef<HTMLCanvasElement>(null), im = useReady(); useLayoutEffect(() => { if (!im || !ref.current) return; const c = ref.current.getContext("2d")!; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; paint(c, im); }); return <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />; };
export const DecepticonReel: React.FC = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(); return <AbsoluteFill style={{ backgroundColor: "#05060f" }}><Stage paint={(c, im) => draw(c, f / fps, im)} /><Audio src={staticFile("mix/decepticon2.wav")} /></AbsoluteFill>; };

// ---------- portada ----------
export const DecepticonThumb: React.FC = () => <AbsoluteFill><Stage paint={(c, im) => {
  drawCity(c, 3, 1.05, 2, 0.75); c.fillStyle = "rgba(4,5,12,.2)"; c.fillRect(0, 0, W, H);
  at(c, 540, 480, 1, -0.03, () => { c.fillStyle = "#7b2cff"; rr(c, -480, -190, 960, 380, 30); c.fill(); txt(c, "ESTA IA HACKEA", 0, -84, { s: 98, w: 900 }); txt(c, "WEBS SOLA", 0, 66, { s: 140, w: 900, c: YEL }); });
  browser(c, 70, 780, 940, 660, ["https://", "mi-tienda.local"], () => { shop(c, 940, 1); lock(c, 470, 205, 1.7, 1, RED); txt(c, "ACCESO CONSEGUIDO", 470, 460, { s: 70, w: 900, c: RED }); }, { hot: RED, bar: RED }); void im;
}} /></AbsoluteFill>;
