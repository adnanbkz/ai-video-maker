// Reel "Hackeo a la Fuerza Aérea (Cloud One), sin confirmar" (2026-11-28), voz Emilio, Gotham hacker con capturas reales. Base: src/cheat/CheatReel.tsx.
// Mundo 2D pixel Gotham (kit del reel pentest / ia-rompe-github).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H, clamp, lerp, easeOut, easeInOut, rng, glow, shake } from "../kit/core";
import { mascot, GEST } from "../kit/mascota";
import { drawSky, drawGround, pixelTitle, chip, rain, questionBlock, blueprint } from "../batman/BatmanReel";
import { box, robot, sparks } from "../github/GithubReel";
import WORDS from "./fa_words.json";

type Word = { w: string; s: number; e: number };
const RAW = WORDS as Word[];
const words: Word[] = (() => { const i = RAW.findIndex((w, k) => k > RAW.length - 6 && w.w.toLowerCase() === "noticias"); return i < 0 ? RAW : [...RAW.slice(0, i), { w: "noticiasde.ia", s: RAW[i].s, e: RAW[RAW.length - 1].e }]; })();
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 2.0;

const GROUND = 1400;
const YEL = "#FFD23F";
const OUT = "#0b0d14";
const RED = "#e8333d";
const GRN = "#47d16a";
const CYAN = "#5ec8ff";
const MONO = "JetBrains Mono";
const PIX = "Silkscreen";
const SANS = "Montserrat";

const pop = (t: number, t0: number, d = 0.45) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) - Math.pow(1 - p, 3);
};
const fade = (t: number, t0: number, d = 0.3) => clamp((t - t0) / d);
const out = (t: number, b: number, d = 0.22) => 1 - clamp((t - (b - d)) / d);

// ---------- imágenes reales ----------
const IMG_FILES = {
  f22: "fa/f22.jpg", usaf: "fa/usaf.png", dod: "fa/dod.png", fbi: "fa/fbi.png", pent: "fa/pentagon_infobae.jpg", servers: "fa/servers.jpg", bombs: "fa/bombs.jpg",
  ms: "fa/microsoft.svg", amazon: "fa/amazon.png", oracle: "fa/oracle.png", google: "fa/google.png",
  cloudone: "fa/cloudone.png", ib_h1: "fa/infobae_h1.png", ib2_h1: "fa/infobae2_h1.png", p_rehuso: "fa/p_rehuso.png", p_dod: "fa/p_dod.png", p_plano: "fa/p_plano.png",
  p_cyber: "fa/p_cybercom.png", p_interrup: "fa/p_interrup.png", p_seis: "fa/p_seis.png", p_nopruebas: "fa/p_nopruebas.png", p_2017: "fa/p_2017.png",
};
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};
const img = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, h: number, s = 1, a = 1) => {
  const im = IMGS[k];
  if (!im || s <= 0 || a <= 0) return;
  const iw = im.naturalWidth || 512, ih = im.naturalHeight || 512;
  const r = Math.min(w / iw, h / ih);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.drawImage(im, (-iw * r) / 2, (-ih * r) / 2, iw * r, ih * r);
  ctx.restore();
};
const photoCard = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = -0.02) => {
  const im = IMGS[k];
  if (!im || s <= 0) return 0;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, "#fff", OUT, 8, 14);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  return h;
};

// ---------- piezas pixel ----------
const ptxt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", font = PIX) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(s, x + Math.max(3, size * 0.08), y + Math.max(3, size * 0.08));
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(5, size * 0.14); ctx.lineJoin = "round"; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
};
const mono = (ctx: Ctx, s: string, x: number, y: number, size: number, col: string, a = 1, align: CanvasTextAlign = "left") => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${MONO}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = col;
  ctx.fillText(s, x, y); ctx.restore();
};
const win = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, s: number, o: { bg?: string; bar?: string } = {}) => {
  if (s <= 0) return false;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  box(ctx, x, y, w, h, o.bg ?? "#f2f4fb", OUT, 6, 12);
  ctx.fillStyle = o.bar ?? "#2b3358"; ctx.fillRect(x, y, w, 46);
  ["#ff5f57", "#ffbd2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x + 16 + i * 30, y + 15, 18, 18); });
  ctx.font = `700 22px ${PIX}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(title, x + 120, y + 24);
  ctx.restore();
  return true;
};
const stamp = (ctx: Ctx, txt: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.18, size = 76) => {
  const p = clamp((t - t0) / 0.25);
  if (p <= 0) return;
  const s = lerp(2.4, 1, easeOut(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 1.5);
  ctx.font = `700 ${size}px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(txt).width + 60;
  ctx.fillStyle = "rgba(11,13,20,0.55)"; ctx.fillRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * 0.8, w, size * 1.6);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 4);
  ctx.restore();
};
const bar = (ctx: Ctx, x: number, y: number, w: number, p: number, col: string, label: string, val: string, a: number) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ptxt(ctx, label, x, y - 40, 30, "#dfe6ff", 1, "left");
  ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 6, w + 12, 56);
  ctx.fillStyle = "#1a1f38"; ctx.fillRect(x, y, w, 44);
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(p), 44);
  ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x, y, w * clamp(p), 8);
  if (val) ptxt(ctx, val, x + w, y - 40, 40, col, 1, "right");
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







// servidor pequeño
const server = (ctx: Ctx, x: number, y: number, s: number, t: number, o: { dead?: number; pulse?: number; ok?: number } = {}) => {
  if (s <= 0) return;
  const dead = o.dead ?? 0;
  ctx.save(); ctx.translate(x + (dead > 0 && dead < 0.4 ? Math.sin(t * 80) * 5 : 0), y); ctx.scale(s, s);
  box(ctx, -60, -90, 120, 180, dead > 0.3 ? "#2a1418" : "#20284c", OUT, 5, 7);
  for (let i = 0; i < 3; i++) {
    const yy = -72 + i * 54;
    ctx.fillStyle = "#11162c"; ctx.fillRect(-46, yy, 92, 40);
    const blink = Math.sin(t * (7 + i * 3) + x * 0.3 + y) > 0;
    ctx.fillStyle = dead > 0.3 ? "#3a1a1f" : blink ? GRN : "#1f4a2c"; ctx.fillRect(-36, yy + 14, 12, 10);
    ctx.fillStyle = dead > 0.3 ? "#2a1418" : CYAN; ctx.fillRect(-16, yy + 16, 46, 6);
  }
  if ((o.pulse ?? 0) > 0) { ctx.globalAlpha = o.pulse ?? 0; ctx.strokeStyle = YEL; ctx.lineWidth = 10; ctx.strokeRect(-72, -102, 144, 204); ctx.globalAlpha = 1; }
  ctx.restore();
  if (dead > 0.3) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp((dead - 0.3) * 3);
    ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = "square";
    ctx.beginPath(); ctx.moveTo(-44, -66); ctx.lineTo(44, 66); ctx.moveTo(44, -66); ctx.lineTo(-44, 66); ctx.stroke();
    ctx.restore();
  }
  if ((o.ok ?? 0) > 0 && dead < 0.3) checkMark(ctx, x + 50 * s, y - 90 * s, (o.ok ?? 0) * s * 0.6);
};

// personita pixel
const person = (ctx: Ctx, x: number, y: number, px: number, col: string) => {
  ctx.fillStyle = OUT; ctx.fillRect(x - px * 1.5, y - px * 5.5, px * 3, px * 5.5);
  ctx.fillStyle = "#d9a07a"; ctx.fillRect(x - px, y - px * 5, px * 2, px * 2);
  ctx.fillStyle = col; ctx.fillRect(x - px, y - px * 3, px * 2, px * 2.5);
};

// candado pixel
const lock = (ctx: Ctx, x: number, y: number, s: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = OUT; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, -40, 50, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, -40, 50, Math.PI, 0); ctx.stroke();
  box(ctx, -80, -40, 160, 130, col, OUT, 8, 8);
  ctx.fillStyle = OUT; ctx.fillRect(-12, 0, 24, 50);
  ctx.restore();
};

// ---------- subtítulos (2–3 palabras, estilo TikTok sobrio) ----------
const KEYS = new Set(["alguien", "colado", "nube", "fuerza", "aerea", "pentagono", "confirma", "desmiente", "cloud", "one", "microsoft", "amazon", "oracle", "google", "nominas", "logistica", "mantenimiento", "mando", "control", "reuters", "tres", "fallo", "software", "plano", "toda", "ojo", "bombas", "misiles", "200", "bases", "llevado", "nadie", "comando", "cibernetico", "danos", "congelado", "bloqueado", "permisos", "administrador", "seguros", "niega", "ataque", "unico", "seis", "ciberataques", "dos", "fbi", "oficialmente", "confirmado", "quien", "llevo", "pasado", "reconociendo", "noticiasdeia"]);
const chunks = (() => {
  const res: { ws: Word[]; s: number; e: number }[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) res.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const endP = /[.,?!:]$/.test(w.w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (endP || cur.length >= 3 || len > 16) flush();
    const nx = words[i + 1];
    if (nx && nx.s - w.e > 0.35) flush();
  });
  flush();
  return res;
})();
const captions = (ctx: Ctx, t: number) => {
  const c = chunks.find((c, i) => t >= c.s - 0.05 && t < (chunks[i + 1]?.s ?? c.e + 0.8) - 0.05 && t < c.e + 0.8);
  if (!c) return;
  const y = 1590;
  ctx.save();
  ctx.font = `900 64px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:]$/, ""));
  let ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 18;
  let total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const fit = Math.min(1, 980 / total);
  let x = W / 2 - total / 2;
  const s = (0.9 + 0.1 * easeOut(clamp((t - c.s) / 0.12))) * fit;
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  parts.forEach((p, i) => {
    const key = KEYS.has(norm(p));
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = 14; ctx.textAlign = "left";
    ctx.strokeText(p, x, y);
    ctx.fillStyle = key ? YEL : "#ffffff";
    ctx.fillText(p, x, y);
    x += ws[i] + sp;
  });
  ctx.restore();
};

// hacker encapuchado pixel
const hacker = (ctx: Ctx, x: number, y: number, s: number, t: number, col: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 4); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-58, -150, 116, 150); ctx.fillRect(-46, -196, 92, 60);
  ctx.fillStyle = "#1e2430"; ctx.fillRect(-50, -142, 100, 142); ctx.fillRect(-38, -188, 76, 52);
  ctx.fillStyle = "#05070c"; ctx.fillRect(-26, -176, 52, 34);
  ctx.fillStyle = col; ctx.fillRect(-18, -164, 10, 6); ctx.fillRect(8, -164, 10, 6);
  // portátil
  box(ctx, -70, -60, 140, 60, "#9aa3b8", OUT, 5, 0);
  ctx.fillStyle = col; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); ctx.fillRect(-60, -52, 120, 8); ctx.globalAlpha = 1;
  ctx.restore();
};

// virus pixel
const bug = (ctx: Ctx, x: number, y: number, s: number, t: number, col = RED) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 6 + x) * 0.08);
  ctx.fillStyle = OUT;
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate((i / 8) * Math.PI * 2 + t * 0.6); ctx.fillRect(-6, -58, 12, 26); ctx.fillRect(-12, -66, 24, 14); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate((i / 8) * Math.PI * 2 + t * 0.6); ctx.fillStyle = col; ctx.fillRect(-7, -61, 14, 8); ctx.restore(); }
  ctx.fillStyle = OUT; ctx.fillRect(-16, -10, 10, 10); ctx.fillRect(6, -10, 10, 10); ctx.fillRect(-12, 10, 24, 6);
  ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(-20, -24, 12, 6);
  ctx.restore();
};

// tarjeta de repo estilo GitHub
const repoCard = (ctx: Ctx, x: number, y: number, w: number, name: string, s: number, inf: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const h = 92;
  box(ctx, -w / 2, -h / 2, w, h, inf > 0.5 ? "#2a1016" : "#161b2e", OUT, 5, 7);
  // icono de repo
  ctx.fillStyle = inf > 0.5 ? RED : "#8b95b8"; ctx.fillRect(-w / 2 + 20, -20, 28, 36); ctx.fillStyle = OUT; ctx.fillRect(-w / 2 + 26, -14, 16, 4); ctx.fillRect(-w / 2 + 26, -4, 16, 4);
  ctx.font = `700 26px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = inf > 0.5 ? "#ffb3b8" : CYAN;
  let nm = name; while (ctx.measureText(nm).width > w - 150 && nm.length > 4) nm = nm.slice(0, -2);
  ctx.fillText(nm === name ? nm : nm + "…", -w / 2 + 64, -2);
  if (inf > 0) {
    ctx.globalAlpha = clamp(inf * 2) * (0.6 + 0.4 * Math.sin(t * 10));
    ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (inf > 0.5) bug(ctx, x + (w / 2 - 44) * s, y, 0.42 * s * clamp((inf - 0.5) * 4), t);
};

// documento con esquina doblada
const fileDoc = (ctx: Ctx, x: number, y: number, s: number, name: string, col: string, evil = 0, t = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 230, h = 290;
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -h / 2 + 8); ctx.lineTo(w / 2 - 50 + 8, -h / 2 + 8); ctx.lineTo(w / 2 + 8, -h / 2 + 58); ctx.lineTo(w / 2 + 8, h / 2 + 8); ctx.lineTo(-w / 2 + 8, h / 2 + 8); ctx.fill();
  ctx.fillStyle = "#f2f4fb"; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2 - 50, -h / 2); ctx.lineTo(w / 2, -h / 2 + 50); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = "#cfd6ea"; ctx.beginPath(); ctx.moveTo(w / 2 - 50, -h / 2); ctx.lineTo(w / 2 - 50, -h / 2 + 50); ctx.lineTo(w / 2, -h / 2 + 50); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i === 3 && evil > 0 ? RED : "#9aa3b8"; ctx.fillRect(-w / 2 + 26, -h / 2 + 76 + i * 30, (i % 2 ? 120 : 170) * (i === 3 && evil > 0 ? 1 : 1), 12); }
  ctx.fillStyle = col; ctx.fillRect(-w / 2 - 20, h / 2 - 70, w + 40, 56);
  ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 - 20, h / 2 - 70, w + 40, 56);
  ctx.font = `700 28px ${MONO}`; ctx.fillStyle = OUT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(name, 0, h / 2 - 41);
  ctx.restore();
  if (evil > 0) {
    ctx.save(); ctx.globalAlpha = evil * (0.5 + 0.5 * Math.sin(t * 9)); ctx.strokeStyle = RED; ctx.lineWidth = 8;
    ctx.strokeRect(x - 140 * s, y - 160 * s, 280 * s, 320 * s); ctx.restore();
  }
};

// línea de código que se escribe sola
const typed = (ctx: Ctx, s: string, x: number, y: number, size: number, col: string, t: number, t0: number, cps = 38) => {
  if (t < t0) return;
  const n = Math.floor((t - t0) * cps);
  const txt = s.slice(0, n);
  mono(ctx, txt, x, y, size, col, 1);
  if (n < s.length && Math.floor(t * 4) % 2 === 0) { ctx.font = `700 ${size}px ${MONO}`; const w = ctx.measureText(txt).width; ctx.fillStyle = col; ctx.fillRect(x + w + 4, y - size / 2, size * 0.55, size); }
};

// diálogo de confianza del editor
const trustDialog = (ctx: Ctx, t: number, t0: number, click: number, s: number) => {
  if (!win(ctx, 140, 700, 800, 380, "Claude Code", s, { bg: "#f2f4fb", bar: "#2b3358" })) return;
  ctx.save(); ctx.translate(540, 890); ctx.scale(s, s); ctx.translate(-540, -890);
  ptxt(ctx, "¿CONFIAS EN", 540, 800, 40, "#2b3358");
  ptxt(ctx, "ESTA CARPETA?", 540, 856, 40, "#2b3358");
  const yes = clamp((t - click) / 0.15);
  box(ctx, 200, 940, 300, 90, "#d4dae8", OUT, 5, 6); ptxt(ctx, "NO", 350, 986, 34, "#5a6380");
  box(ctx, 580, 940, 300, 90, yes > 0 ? GRN : "#2a7fff", OUT, 5, 6); ptxt(ctx, "SI, CONFIO", 730, 986, 30, "#fff");
  // cursor
  const cx = lerp(930, 730, easeInOut(clamp((t - t0) / Math.max(0.2, click - t0)))), cy = lerp(1160, 990, easeInOut(clamp((t - t0) / Math.max(0.2, click - t0))));
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 56); ctx.lineTo(cx + 15, cy + 42); ctx.lineTo(cx + 40, cy + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(cx + 5, cy + 10); ctx.lineTo(cx + 5, cy + 44); ctx.lineTo(cx + 15, cy + 34); ctx.lineTo(cx + 30, cy + 35); ctx.closePath(); ctx.fill();
  ctx.restore();
};

// icono de llave pixel
const keyIcon = (ctx: Ctx, x: number, y: number, s: number, col = YEL) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-30, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-10, -12, 90, 24); ctx.fillRect(50, 4, 14, 26); ctx.fillRect(70, 4, 12, 20);
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-30, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-10, -6, 84, 12); ctx.fillRect(54, 4, 6, 20); ctx.fillRect(72, 4, 6, 14);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-34, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
const cloudIcon = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const blob = (c: string, e: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-34, 8, 30 + e, 0, Math.PI * 2); ctx.arc(4, -12, 40 + e, 0, Math.PI * 2); ctx.arc(42, 10, 28 + e, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-34, 8, 76, 30 + e); };
  blob(OUT, 7); blob("#dfe9ff", 0);
  ctx.restore();
};
// portátil del desarrollador
const laptop = (ctx: Ctx, x: number, y: number, s: number, t: number, infected = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -170, -230, 340, 220, infected > 0.5 ? "#2a0f14" : "#0f1428", OUT, 8, 0);
  ctx.fillStyle = OUT; ctx.fillRect(-210, -12, 420, 30); ctx.fillStyle = "#9aa3b8"; ctx.fillRect(-202, -8, 404, 18);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = infected > 0.5 ? RED : i % 2 ? CYAN : GRN; ctx.fillRect(-140, -200 + i * 34, 60 + ((i * 53 + Math.floor(t * 4) * 17) % 180), 12); }
  ctx.restore();
};
// ranura de herramienta (logo real o pixel)
const toolSlot = (ctx: Ctx, k: ImgKey | null, label: string, x: number, y: number, s: number, inf: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -56, -56, 112, 112, inf > 0.5 ? "#4a1016" : "#1a1f38", OUT, 5, 5);
  ctx.restore();
  if (k) img(ctx, k, x, y, 70 * s, 70 * s);
  else ptxt(ctx, label, x, y, 22 * s, "#dfe6ff", 1);
  if (inf > 0.5) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 10 + x); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.strokeRect(x - 62 * s, y - 62 * s, 124 * s, 124 * s); ctx.restore(); }
};

// flecha pixel
const arrow = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, p: number, col: string) => {
  if (p <= 0) return;
  const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
  ctx.save(); ctx.lineCap = "square";
  ctx.strokeStyle = OUT; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.setLineDash([26, 14]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-22, -30); ctx.lineTo(-22, 30); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, -20); ctx.lineTo(-14, 20); ctx.fill();
  ctx.restore();
};

// edificios de Gotham al fondo (siluetas extra con ventanas, más capa de profundidad)
const skyline = (ctx: Ctx, t: number, tint: string, a: number) => {
  const r = rng(77);
  ctx.save(); ctx.globalAlpha = a;
  let x = -20;
  while (x < W + 40) {
    const w = 70 + r() * 90, h = 260 + r() * 420;
    ctx.fillStyle = "#0a0c16"; ctx.fillRect(x, GROUND - h, w, h);
    if (r() > 0.6) { ctx.fillRect(x + w / 2 - 8, GROUND - h - 60, 16, 60); }
    for (let yy = GROUND - h + 20; yy < GROUND - 20; yy += 30)
      for (let xx = x + 10; xx < x + w - 14; xx += 22) {
        const ph = r();
        if (ph > 0.72) { ctx.fillStyle = ph > 0.93 ? tint : "rgba(255,210,120,0.55)"; ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 2 + ph * 40)); ctx.fillRect(xx, yy, 10, 14); ctx.globalAlpha = a; }
      }
    x += w + 6;
  }
  ctx.restore();
};

const SK: Record<string, [string, string, string]> = {
  gancho: ["#0c0a1d", "#1c1450", "#3a76f0"],
  movil: ["#071425", "#123a5e", "#2f8fb0"],
  giro: ["#1d0606", "#4a0f14", "#c8342e"],
  como: ["#120f2e", "#2a2a66", "#7a5ac8"],
  final: ["#0e1a14", "#1f4a36", "#3aa070"],
};
const BLUE = "#3A76F0";

// móvil pixel con chat de Signal
const phone = (ctx: Ctx, x: number, y: number, s: number, t: number, o: { red?: number; locked?: number; logo?: number } = {}) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -170, -320, 340, 640, "#11162a", OUT, 8, 12);
  const red = o.red ?? 0;
  ctx.fillStyle = red > 0.5 ? "#3a0f16" : "#f2f4fb"; ctx.fillRect(-150, -290, 300, 580);
  ctx.fillStyle = red > 0.5 ? RED : BLUE; ctx.fillRect(-150, -290, 300, 70);
  ctx.font = `700 26px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(red > 0.5 ? "ALERTA" : "Signal", -80, -254);
  const bubbles: [number, number, number][] = [[-1, -170, 180], [1, -100, 150], [-1, -30, 210], [1, 40, 120], [-1, 110, 170], [1, 180, 190]];
  bubbles.forEach(([side, by, bw], i) => {
    const p = clamp(((t + 6) * 1.2 - i * 0.25) % 8);
    if (p <= 0) return;
    const bx = side < 0 ? -130 : 130 - bw;
    ctx.fillStyle = OUT; ctx.fillRect(bx + 4, by - 22 + 4, bw, 48);
    ctx.fillStyle = side < 0 ? (red > 0.5 ? "#5a1a22" : "#dfe6ff") : red > 0.5 ? RED : BLUE; ctx.fillRect(bx, by - 22, bw, 48);
    ctx.fillStyle = side < 0 ? "#9aa3b8" : "rgba(255,255,255,0.7)"; ctx.fillRect(bx + 14, by - 4, bw - 40, 8);
  });
  ctx.restore();
  void o.logo;
  if ((o.locked ?? 0) > 0) lock(ctx, x + 120 * s, y + 270 * s, (o.locked ?? 0) * s * 0.55, GRN);
};

// chip de procesador pixel
const cpu = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = OUT; ctx.fillRect(-90 + i * 34, -130, 14, 40); ctx.fillRect(-90 + i * 34, 90, 14, 40); ctx.fillRect(-130, -90 + i * 34, 40, 14); ctx.fillRect(90, -90 + i * 34, 40, 14); }
  box(ctx, -100, -100, 200, 200, "#20284c", OUT, 7, 8);
  ctx.fillStyle = "#11162c"; ctx.fillRect(-60, -60, 120, 120);
  ctx.fillStyle = CYAN; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); ctx.fillRect(-40, -40, 80, 80); ctx.globalAlpha = 1;
  ptxt(ctx, "ARM", 0, 0, 30, "#fff");
  ctx.restore();
};

// ventana de código que corre
const codeWin = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, lines: [string, string][], s: number, t: number, t0: number, o: { bar?: string; scan?: boolean; size?: number; cps?: number } = {}) => {
  if (!win(ctx, x, y, w, h, title, s, { bg: "#0f1428", bar: o.bar ?? "#2b3358" })) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.beginPath(); ctx.rect(x + 10, y + 50, w - 20, h - 60); ctx.clip();
  const size = o.size ?? 30, lh = size * 1.6;
  const shown = Math.floor(Math.max(0, t - t0) * (o.cps ?? 9));
  const vis = Math.floor((h - 80) / lh);
  const off = Math.max(0, shown - vis);
  for (let i = off; i < Math.min(shown, off + vis + 1) && i < 400; i++) {
    const [s1, c] = lines[i % lines.length];
    mono(ctx, s1, x + 30, y + 90 + (i - off) * lh, size, c, 1);
  }
  if (o.scan) {
    const sy = y + 60 + ((t * 420) % (h - 70));
    ctx.fillStyle = "rgba(232,51,61,0.25)"; ctx.fillRect(x, sy - 18, w, 36);
    ctx.fillStyle = RED; ctx.fillRect(x, sy, w, 4);
  }
  ctx.restore();
};
const RUST: [string, string][] = [
  ["fn ratchet_step(&mut self, pk) {", CYAN], ["  let dh = x25519(self.sk, pk);", "#dfe6ff"], ["  let (rk, ck) = kdf(self.rk, dh);", "#dfe6ff"],
  ["  self.chain = ck;", "#dfe6ff"], ["}", CYAN], ["fn pqxdh_init(bundle) {", CYAN], ["  let ss = kyber.encaps(bundle.pq);", YEL],
  ["  let sk = hkdf(dh1 || dh2 || ss);", "#dfe6ff"], ["  encrypt(msg, sk)", GRN], ["}", CYAN],
];
const ASM: [string, string][] = [
  ["ldr   x0, [sp, #16]", GRN], ["eor   w8, w9, w10", GRN], ["ror   w8, w8, #7", GRN], ["add   x1, x1, #32", GRN], ["bl    sha256_block", YEL],
  ["str   q0, [x2], #16", GRN], ["cmp   x3, #0", GRN], ["b.ne  .loop", RED], ["ldp   x29, x30, [sp]", GRN], ["ret", CYAN],
];
const LEAN: [string, string][] = [
  ["theorem forward_secrecy", YEL], ["  (s : Session) (h : compromised s t)", "#dfe6ff"], ["  : secret (msgs_before t) := by", "#dfe6ff"],
  ["  intro m hm", CYAN], ["  simp [ratchet, kdf_oneway]", CYAN], ["  exact chain_key_erased s t hm", CYAN], ["  -- goals accomplished", GRN],
  ["theorem post_compromise", YEL], ["  : secret (msgs_after (t+k)) := by", "#dfe6ff"], ["  apply heal_after_dh", CYAN], ["  omega", CYAN],
];

// contador que sube
const fmtN = (n: number) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// calendario pixel
const calendar = (ctx: Ctx, x: number, y: number, s: number, top: string, big: string, col: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -130, -140, 260, 280, "#f2f4fb", OUT, 7, 10);
  ctx.fillStyle = col; ctx.fillRect(-130, -140, 260, 70);
  ctx.fillStyle = OUT; ctx.fillRect(-80, -160, 20, 40); ctx.fillRect(60, -160, 20, 40);
  ctx.restore();
  ptxt(ctx, top, x, y - 105 * s, 28 * s, "#fff");
  ptxt(ctx, big, x, y + 25 * s, 92 * s, OUT === "#0b0d14" ? "#2b3358" : "#2b3358");
};

// hospital / torre eléctrica
const hospital = (ctx: Ctx, x: number, y: number, s: number, glow1: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -150, -300, 300, 300, "#dfe6ff", OUT, 7, 8);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = glow1 > 0.5 ? "#ffe08a" : "#5a6380"; ctx.fillRect(-120 + c * 64, -200 + r * 60, 40, 36); }
  ctx.fillStyle = RED; ctx.fillRect(-20, -290, 40, 100); ctx.fillRect(-50, -260, 100, 40);
  ctx.restore();
};
const pylon = (ctx: Ctx, x: number, y: number, s: number, t: number, on: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = OUT; ctx.lineWidth = 18; ctx.lineCap = "square";
  const tw = () => { ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-20, -360); ctx.lineTo(20, -360); ctx.lineTo(90, 0); ctx.moveTo(-60, -150); ctx.lineTo(60, -150); ctx.moveTo(-40, -250); ctx.lineTo(40, -250); ctx.moveTo(-120, -300); ctx.lineTo(120, -300); ctx.moveTo(-58, -150); ctx.lineTo(40, -250); ctx.moveTo(58, -150); ctx.lineTo(-40, -250); ctx.stroke(); };
  tw(); ctx.strokeStyle = "#9aa3b8"; ctx.lineWidth = 8; tw();
  if (on > 0) { ctx.globalAlpha = on * (0.6 + 0.4 * Math.sin(t * 12)); ctx.fillStyle = YEL; ctx.fillRect(-130, -310, 20, 20); ctx.fillRect(110, -310, 20, 20); }
  ctx.restore();
};
// escudo con check
const shield = (ctx: Ctx, x: number, y: number, s: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const path = (k: number) => { ctx.beginPath(); ctx.moveTo(0, -110 * k); ctx.lineTo(95 * k, -70 * k); ctx.lineTo(85 * k, 30 * k); ctx.quadraticCurveTo(50 * k, 90 * k, 0, 115 * k); ctx.quadraticCurveTo(-50 * k, 90 * k, -85 * k, 30 * k); ctx.lineTo(-95 * k, -70 * k); ctx.closePath(); };
  path(1.1); ctx.fillStyle = OUT; ctx.fill(); path(1); ctx.fillStyle = col; ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.lineCap = "square"; ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(-8, 30); ctx.lineTo(42, -30); ctx.stroke();
  ctx.restore();
};
// mira de caza
const crosshair = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 1.5);
  ctx.strokeStyle = OUT; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = RED; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-4, -118, 8, 46); }
  ctx.restore();
};
const rr = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};
// foto real recortada en cuadrado con placa de nombre
const portrait = (ctx: Ctx, k: ImgKey, x: number, y: number, size: number, s: number, name: string, role: string, col: string, rot = -0.02) => {
  const im = IMGS[k];
  if (!im || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -size / 2, -size / 2, size, size, "#fff", OUT, 8, 14);
  ctx.drawImage(im, -size / 2, -size / 2, size, size);
  const g = ctx.createLinearGradient(0, size * 0.15, 0, size / 2);
  g.addColorStop(0, "rgba(10,12,22,0)"); g.addColorStop(1, "rgba(10,12,22,0.55)");
  ctx.fillStyle = g; ctx.fillRect(-size / 2, size * 0.15, size, size * 0.35);
  ctx.restore();
  ctx.save(); ctx.translate(x, y + size / 2 + 10); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `700 40px ${PIX}`;
  const w = Math.max(ctx.measureText(name).width + 60, 300);
  box(ctx, -w / 2, -40, w, 80, col, OUT, 6, 6);
  ctx.fillStyle = OUT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(name, 0, 2);
  ctx.restore();
  if (role) chip(ctx, role, x, y + size / 2 + 100 * s, s, "#11162a", "#dfe6ff", 28);
};
// nodos conectados (estructura de datos)
const dataGraph = (ctx: Ctx, x: number, y: number, s: number, t: number, p: number) => {
  if (s <= 0) return;
  const N: [number, number][] = [[0, -170], [-200, -40], [200, -40], [-280, 140], [-110, 150], [110, 150], [280, 140]];
  const E: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 5]];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  E.forEach(([a, b], i) => {
    const q = clamp(p * E.length - i);
    if (q <= 0) return;
    const [x0, y0] = N[a], [x1, y1] = N[b];
    ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, q), lerp(y0, y1, q)); ctx.stroke();
    ctx.strokeStyle = CYAN; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, q), lerp(y0, y1, q)); ctx.stroke();
  });
  N.forEach(([nx, ny], i) => {
    const q = clamp(p * N.length - i * 0.8);
    if (q <= 0) return;
    ctx.save(); ctx.translate(nx, ny); ctx.scale(q, q);
    box(ctx, -46, -46, 92, 92, i === 0 ? YEL : "#20284c", OUT, 6, 8);
    ctx.fillStyle = i === 0 ? OUT : CYAN; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3 + i);
    ctx.fillRect(-20, -20, 40, 40);
    ctx.restore();
  });
  ctx.restore();
};
// llave inglesa
const wrench = (ctx: Ctx, x: number, y: number, s: number, rot = -0.6) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const shape = (c: string, e: number) => {
    ctx.fillStyle = c; ctx.fillRect(-22 - e, -20 - e, 44 + e * 2, 220 + e * 2);
    ctx.beginPath(); ctx.arc(0, -60, 70 + e, 0, Math.PI * 2); ctx.fill();
  };
  shape(OUT, 8); shape("#cfd6ea", 0);
  ctx.fillStyle = OUT; ctx.fillRect(-26, -150, 52, 90);
  ctx.restore();
};
const crowd = (ctx: Ctx, x: number, y: number, n: number, s: number, t: number) => {
  if (s <= 0) return;
  const cols = [CYAN, YEL, GRN, "#c88ae8", "#ff8a5c", "#5ec8ff"];
  for (let i = 0; i < n; i++) {
    const q = clamp(s * 1.4 - i * 0.06);
    if (q <= 0) continue;
    const px = x + (i - (n - 1) / 2) * 74, py = y + Math.sin(t * 4 + i) * 4 * q;
    person(ctx, px, py, 14 * q, cols[i % cols.length]);
  }
};
// usuarios que suben
const fmtN2 = (n: number) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
// lista con casillas
const todo = (ctx: Ctx, x: number, y: number, rows: [string, number, "ok" | "no" | ""][], t: number, s: number) => {
  if (s <= 0) return;
  rows.forEach(([lb, tc, kind], i) => {
    const q = pop(t, tc, 0.4) * s;
    if (q <= 0) return;
    const yy = y + i * 130;
    ctx.save(); ctx.translate(x, yy); ctx.scale(q, q);
    box(ctx, -400, -50, 800, 100, "#11162a", OUT, 6, 8);
    ctx.restore();
    ptxt(ctx, lb, x - 340 * q, yy, 40 * q, "#dfe6ff", 1, "left");
    if (kind === "ok") checkMark(ctx, x + 330 * q, yy, q * 0.7, GRN);
    if (kind === "no") crossMark(ctx, x + 330 * q, yy, q * 0.7);
  });
};
// papelera que se come líneas de código
const trash = (ctx: Ctx, x: number, y: number, s: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -80, -100, 160, 190, "#5a6380", OUT, 7, 6);
  box(ctx, -100, -130, 200, 34, "#7a8299", OUT, 7, 4);
  ctx.fillStyle = OUT; for (let i = 0; i < 3; i++) ctx.fillRect(-46 + i * 38, -70, 14, 130);
  ctx.restore();
};
// balanza de la pregunta final
const scale2 = (ctx: Ctx, x: number, y: number, s: number, t: number, l: string, r: string, tilt: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.fillRect(-16, -260, 32, 420); ctx.fillRect(-120, 150, 240, 30);
  ctx.fillStyle = "#cfd6ea"; ctx.fillRect(-8, -252, 16, 404);
  const a = tilt * 0.18 + Math.sin(t * 1.6) * 0.04;
  ctx.save(); ctx.translate(0, -250); ctx.rotate(a);
  ctx.fillStyle = OUT; ctx.fillRect(-330, -12, 660, 24); ctx.fillStyle = YEL; ctx.fillRect(-324, -6, 648, 12);
  ctx.restore();
  const side = (sx: number, lab: string, col: string) => {
    const py = -250 + Math.sin(a) * sx + 150;
    ctx.strokeStyle = "#cfd6ea"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx * Math.cos(a), -250 + Math.sin(a) * sx); ctx.lineTo(sx - 110, py); ctx.moveTo(sx * Math.cos(a), -250 + Math.sin(a) * sx); ctx.lineTo(sx + 110, py); ctx.stroke();
    box(ctx, sx - 150, py, 300, 40, col, OUT, 6, 8);
    ctx.font = `700 34px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = OUT; ctx.fillText(lab, sx + 3, py - 40 + 3); ctx.fillStyle = "#fff"; ctx.fillText(lab, sx, py - 40);
  };
  side(-300, l, CYAN); side(300, r, GRN);
  ctx.restore();
};
// barra de comentario que se escribe sola
const commentBar = (ctx: Ctx, x: number, y: number, s: number, t: number, t0: number, txt: string) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -420, -50, 840, 100, 50); ctx.fillStyle = "#f2f4fb"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
  const n = Math.max(0, Math.floor((t - t0) * 16));
  const shown = txt.slice(0, n);
  ctx.font = `700 34px ${SANS}`; ctx.fillStyle = "#2b3358"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(shown || "Añade un comentario...", -370, 2);
  if (Math.floor(t * 3) % 2 === 0 && shown) { const w = ctx.measureText(shown).width; ctx.fillRect(-370 + w + 4, -20, 4, 40); }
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
  for (let i = 0; i < 6; i++) { const cx = -142 + (i % 3) * 142, cy = 90 + Math.floor(i / 3) * 176; rr(ctx, cx - 66, cy - 82, 132, 164, 10); ctx.fillStyle = [YEL, CYAN, "#7a5ac8", GRN, "#5ec8ff", RED][i] + "aa"; ctx.fill(); }
  ctx.restore();
};
const cursorArrow = (ctx: Ctx, x: number, y: number, s: number, down: boolean) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (down ? 0.9 : 1), s * (down ? 0.9 : 1));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.lineTo(18, 54); ctx.lineTo(30, 82); ctx.lineTo(42, 76); ctx.lineTo(30, 50); ctx.lineTo(54, 50); ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
};

// ======================= DE HACER TRAMPAS A SER HACKER =======================

// ======================= HACKEO A LA FUERZA AEREA (CLOUD ONE) =======================
const T = () => ({
  colado: A("hackear"), nube1: A("nube", 1), fuerza: A("fuerza"), americana: A("americana"),
  y1: A("y", 1), pent1: A("pentágono", 1), confirma: A("confirma"), desmiente: A("desmiente"),
  llama: A("llama"), cloud: A("cloud"), es: A("es", 2), principal: A("principal"), montada: A("montada"),
  ms: A("microsoft"), amazon: A("amazon"), oracle: A("oracle"), google: A("google"),
  ahi: A("ahí"), nominas: A("nóminas"), logistica: A("logística"), mant: A("mantenimiento"),
  herr: A("y", 4), mando: A("mando"), control1: A("control", 1),
  segun: A("según"), reuters: A("reuters"), tres: A("tres"), fuentes: A("fuentes"),
  usaron: A("usaron"), fallo: A("fallo"), software: A("software"), plano: A("plano"), control2: A("control", 2),
  panel: A("el", 2), maneja: A("maneja"), toda: A("toda"),
  ojo: A("y", 6), vive: A("vive"), vigila: A("vigila"), bombas: A("bombas"), misiles: A("misiles"), mas200: A("más", 1), n200: A("200"), bases: A("bases"),
  que2: A("y", 8), llevado: A("llevado"), nadie: A("nadie"),
  comando: A("el", 4), cib: A("cibernético"), evaluando: A("evaluando"),
  han: A("han", 3), congelado: A("congelado"), bloqueado: A("bloqueado"), quitado: A("quitado"), permisos: A("permisos"),
  pent2: A("y", 10), dice: A("dice"), seguros: A("seguros"), pero1: A("pero", 1), niega: A("niega"), ataque: A("ataque"),
  nounico: A("y", 11), pocas: A("pocas"), almenos: A("al", 2), seis: A("seis"), gobierno: A("gobierno"),
  dos: A("dos"), fbi: A("fbi"),
  asi: A("así"), oficial: A("oficialmente"), confirmado: A("confirmado"),
  nose: A("no", 4), quien: A("quién"), llevo: A("llevó"),
  pero2: A("pero", 2), pasado: A("pasado"),
  crees: A("¿crees"), reconociendo: A("reconociendo"),
  sigueme: A("sígueme"), nia: A("noticiasde.ia"),
});
type TT = ReturnType<typeof T>;
export const DURATION = END;

const SKF: Record<string, [string, string, string]> = {
  gancho: ["#0c0a1d", "#1c1450", "#3a76f0"],
  nube: ["#071425", "#123a5e", "#2f8fb0"],
  giro: ["#1d0606", "#4a0f14", "#c8342e"],
  danos: ["#120f2e", "#2a2a66", "#7a5ac8"],
  final: ["#1d0606", "#3d0a1a", "#e8333d"],
};

// navegador con captura real dentro
const browserShot = (ctx: Ctx, k: ImgKey, x: number, y: number, w: number, url: string, s: number, crop = 1) => {
  const im = IMGS[k];
  if (!im || s <= 0) return 0;
  const ih = (w * im.naturalHeight * crop) / im.naturalWidth;
  const h = ih + 96;
  if (!win(ctx, x, y, w, h, url, s, { bg: "#ffffff", bar: "#2b3358" })) return 0;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.fillStyle = "#e6e9f2"; ctx.fillRect(x, y + 46, w, 44);
  ctx.font = `600 22px ${SANS}`; ctx.fillStyle = "#2b3358"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("🔒 " + url, x + 20, y + 68);
  ctx.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * crop, x, y + 90, w, ih);
  ctx.restore();
  return h;
};
// recorte de texto real (párrafo) con subrayado amarillo
const clip = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = -0.015, hl = 0) => {
  const im = IMGS[k];
  if (!im || s <= 0) return;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2 - 24, -h / 2 - 24, w + 48, h + 48, "#ffffff", OUT, 7, 14);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  if (hl > 0) { ctx.fillStyle = "rgba(255,210,63,0.35)"; ctx.fillRect(-w / 2 - 8, -h / 2 - 6, (w + 16) * clamp(hl), h + 12); }
  ctx.restore();
};
// sello real (logo redondo) con sombra
const seal = (ctx: Ctx, k: ImgKey, x: number, y: number, size: number, s: number, rot = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.beginPath(); ctx.arc(14, 14, size / 2 + 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, size / 2 + 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  img(ctx, k, x, y, size, size, s);
};
// tarjeta blanca con logo
const logoCard = (ctx: Ctx, k: ImgKey, x: number, y: number, s: number, w = 340, h = 170) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); box(ctx, -w / 2, -h / 2, w, h, "#f2f4fb", OUT, 7, 10); ctx.restore();
  img(ctx, k, x, y, (w - 60) * s, (h - 50) * s);
};
// nube pixel grande con brillo (Cloud One)
const bigCloud = (ctx: Ctx, x: number, y: number, s: number, t: number, col = CYAN, red = 0) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 8); ctx.scale(s, s);
  const blobs: [number, number, number][] = [[-150, 20, 110], [0, -40, 150], [150, 20, 110], [-60, 60, 110], [80, 60, 110]];
  ctx.fillStyle = OUT; blobs.forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r + 12, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = red > 0.5 ? "#4a0f14" : "#1d3a66"; blobs.forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = red > 0.5 ? RED : col; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(-20, -80, 70, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
// radar de mando y control
const radar = (ctx: Ctx, x: number, y: number, s: number, t: number, blips: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 268, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#06180e"; ctx.beginPath(); ctx.arc(0, 0, 255, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(71,209,106,0.45)"; ctx.lineWidth = 4;
  [85, 170, 250].forEach((r) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(-255, 0); ctx.lineTo(255, 0); ctx.moveTo(0, -255); ctx.lineTo(0, 255); ctx.stroke();
  const a = t * 2.4;
  const g = ctx.createConicGradient ? ctx.createConicGradient(a - 0.9, 0, 0) : null;
  if (g) { g.addColorStop(0, "rgba(71,209,106,0)"); g.addColorStop(0.14, "rgba(71,209,106,0.55)"); g.addColorStop(0.15, "rgba(71,209,106,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 255, 0, Math.PI * 2); ctx.fill(); }
  const r = rng(5);
  for (let i = 0; i < blips; i++) { const ang = r() * Math.PI * 2, rad = 40 + r() * 200; ctx.fillStyle = i % 3 === 0 ? RED : GRN; ctx.fillRect(Math.cos(ang) * rad - 9, Math.sin(ang) * rad - 9, 18, 18); }
  ctx.restore();
};
// alerta roja tipo ventana del sistema
const alertWin = (ctx: Ctx, x: number, y: number, w: number, title: string, line: string, s: number, t: number) => {
  if (!win(ctx, x, y, w, 170, title, s, { bg: "#1a0c10", bar: RED })) return;
  ctx.save(); ctx.translate(x + w / 2, y + 85); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + 85));
  ctx.fillStyle = Math.sin(t * 10) > 0 ? RED : "#7a1a22"; ctx.fillRect(x + 26, y + 80, 56, 56);
  ctx.font = `700 46px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", x + 54, y + 110);
  ctx.restore();
  mono(ctx, line, x + 110 * s + (1 - s) * w / 2, y + 110, 30 * s, "#ffd0d4", s);
};
// fila de alerta compacta (una por ciberataque)
const alertRow = (ctx: Ctx, x: number, y: number, who: string, what: string, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -400, -50, 800, 100, "#1a0c10", OUT, 6, 8);
  ctx.fillStyle = Math.sin(t * 10 + y) > 0 ? RED : "#7a1a22"; ctx.fillRect(-380, -32, 64, 64);
  ctx.font = `700 46px ${PIX}`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", -348, 2);
  ctx.restore();
  ptxt(ctx, who, x - 290 * s, y, 34 * s, "#ffffff", 1, "left");
  mono(ctx, what, x + 380 * s, y, 28 * s, "#ffd0d4", s, "right");
};
// panel de control con interruptores
const ctrlPanel = (ctx: Ctx, x: number, y: number, s: number, t: number, hack: number) => {
  if (!win(ctx, x, y, 760, 420, "control-plane", s, { bg: "#0f1428", bar: hack > 0.5 ? RED : "#2b3358" })) return;
  ctx.save(); ctx.translate(x + 380, y + 210); ctx.scale(s, s); ctx.translate(-(x + 380), -(y + 210));
  for (let i = 0; i < 6; i++) {
    const cx = x + 80 + (i % 3) * 240, cy = y + 130 + Math.floor(i / 3) * 150;
    const on = hack > (i + 1) / 7;
    ctx.fillStyle = OUT; ctx.fillRect(cx - 8, cy - 8, 176, 76);
    ctx.fillStyle = on ? "#4a0f14" : "#1a2a1e"; ctx.fillRect(cx, cy, 160, 60);
    ctx.fillStyle = on ? RED : GRN; ctx.fillRect(on ? cx + 90 : cx + 10, cy + 8, 60, 44);
    ctx.font = `700 20px ${PIX}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "center"; ctx.fillText(["APPS", "DATOS", "RED", "USUARIOS", "BACKUP", "ACCESO"][i], cx + 80, cy + 92);
  }
  ctx.restore();
};
// carpeta con interrogación
const folderQ = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s, s);
  box(ctx, -120, -70, 100, 30, YEL, OUT, 6, 0);
  box(ctx, -120, -50, 240, 160, YEL, OUT, 6, 10);
  ctx.restore();
  ptxt(ctx, "?", x, y + 30 * s, 110 * s, OUT === "#0b0d14" ? "#2b3358" : "#2b3358");
};
// silueta anónima (fuente)
const source = (ctx: Ctx, x: number, y: number, s: number, t: number, n: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + n) * 5); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, -150, 62, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-92, -84, 184, 170);
  ctx.fillStyle = "#2a3150"; ctx.beginPath(); ctx.arc(0, -150, 52, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-82, -76, 164, 154);
  ctx.restore();
  ptxt(ctx, "?", x, y - 150 * s, 70 * s, YEL);
  chip(ctx, "FUENTE " + n, x, y + 120 * s, s, "#11162a", "#dfe6ff", 24);
};
// contador grande
const bigNum = (ctx: Ctx, txt: string, x: number, y: number, s: number, col = YEL, size = 150) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); box(ctx, -260, -110, 520, 220, col, OUT, 9, 12); ctx.restore();
  ptxt(ctx, txt, x, y, size * s, "#fff");
};
// barra de escaneo sobre una zona
const scanBar = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number, a: number) => {
  if (a <= 0) return;
  const sy = y + ((t * 380) % h);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "rgba(94,200,255,0.22)"; ctx.fillRect(x, sy - 20, w, 40);
  ctx.fillStyle = CYAN; ctx.fillRect(x, sy, w, 4);
  ctx.restore();
};

const EXPLOIT: [string, string][] = [
  ["$ scan cloudone --surface", "#dfe6ff"], ["  [+] fallo de software encontrado", YEL], ["$ exploit --target control-plane", "#dfe6ff"],
  ["  [*] escalando privilegios...", CYAN], ["  [+] ACCESO: plano de control", RED], ["$ whoami", "#dfe6ff"], ["  admin", RED],
];
const ALERTS: [string, string][] = [["FBI", "intrusión #1"], ["FBI", "intrusión #2"], ["PENTAGONO", "datos"], ["DHS", "filtración"], ["INTELIG.", "brecha"], ["TESORO", "ataque"]];

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const B = { b2: tt.llama - 0.1, b3: tt.segun - 0.1, b4: tt.que2 - 0.1, b5: tt.nounico - 0.1, cta: tt.sigueme - 0.1 };
  const sc = t < B.b2 ? "gancho" : t < B.b3 ? "nube" : t < B.b4 ? "giro" : t < B.b5 ? "danos" : "final";
  const cuts = [tt.nube1 - 0.1, tt.y1 - 0.1, tt.confirma - 0.15, B.b2, tt.es - 0.1, tt.ms - 0.15, tt.ahi - 0.1, tt.herr - 0.1, B.b3, tt.usaron - 0.1, tt.plano - 0.15, tt.panel - 0.1, tt.ojo - 0.1, tt.mas200 - 0.1, B.b4, tt.comando - 0.1, tt.han - 0.1, tt.pent2 - 0.1, tt.pero1 - 0.1, B.b5, tt.almenos - 0.1, tt.dos - 0.1, tt.asi - 0.1, tt.nose - 0.1, tt.pero2 - 0.1, tt.crees - 0.1, B.cta];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  ctx.save();
  const shs = [shake(t, tt.colado, 14, 0.5), shake(t, tt.desmiente, 10, 0.4), shake(t, tt.plano, 14, 0.5), shake(t, tt.ojo + 0.05, 18, 0.5), shake(t, tt.n200, 14, 0.5), shake(t, tt.nadie, 12, 0.4), shake(t, tt.niega, 16, 0.5), shake(t, tt.seis, 12, 0.4), shake(t, tt.fbi, 12, 0.4), shake(t, tt.confirmado, 14, 0.5), shake(t, tt.pasado, 16, 0.5)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SKF[sc], t, 0, 1);
  skyline(ctx, t, sc === "giro" || sc === "final" ? RED : sc === "nube" ? CYAN : YEL, 0.55);
  drawGround(ctx, sc === "nube" ? 1 : sc === "giro" || sc === "final" ? 2 : sc === "danos" ? 3 : 0);
  rain(ctx, t, sc === "giro" || sc === "final" ? 0.8 : 0.4);

  // ===== 1. GANCHO =====
  if (t < B.b2 + 0.3) {
    const a = out(t, B.b2);
    if (t < tt.nube1) {
      // fotograma 0: caza real + alerta de intrusión
      const s = pop(t, 0, 0.25) * a * out(t, tt.nube1 - 0.1);
      photoCard(ctx, "f22", 540, 760, 900, s, -0.02);
      alertWin(ctx, 150, 1140, 780, "US AIR FORCE // ALERTA", "intrusión detectada", pop(t, 0.15, 0.3) * a * out(t, tt.nube1 - 0.1), t);
    }
    if (t > tt.nube1 - 0.2 && t < tt.y1) {
      const s = pop(t, tt.nube1 - 0.2) * a * out(t, tt.y1 - 0.1);
      bigCloud(ctx, 540, 820, s * 1.3, t, CYAN, t > tt.colado ? 0 : 0);
      seal(ctx, "usaf", 540, 800, 300, pop(t, tt.fuerza - 0.15) * a * out(t, tt.y1 - 0.1));
      hacker(ctx, 260, 1390, pop(t, tt.fuerza) * a * out(t, tt.y1 - 0.1) * 1.5, t, RED);
    }
    if (t > tt.y1 - 0.2 && t < tt.confirma) {
      const s = pop(t, tt.y1 - 0.2) * a * out(t, tt.confirma - 0.15);
      photoCard(ctx, "pent", 540, 800, 900, s, 0.02);
      seal(ctx, "dod", 820, 1140, 200, pop(t, tt.pent1) * a * out(t, tt.confirma - 0.15), 0.1);
    }
    if (t > tt.confirma - 0.3) {
      const s = pop(t, tt.confirma - 0.3) * a;
      clip(ctx, "ib_h1", 540, 620, 900, s, -0.015);
      todo(ctx, 540, 960, [["CONFIRMA", tt.confirma, ""], ["DESMIENTE", tt.desmiente, ""]], t, a);
      if (t > tt.confirma + 0.3) ptxt(ctx, "?", 870, 960, 70 * pop(t, tt.confirma + 0.3) * a, YEL);
      if (t > tt.desmiente + 0.3) ptxt(ctx, "?", 870, 1090, 70 * pop(t, tt.desmiente + 0.3) * a, YEL);
    }
    if (t < tt.nube1 - 0.1) pixelTitle(ctx, "¿HACKEO A LA", "FUERZA AEREA?", 200, pop(t, 0, 0.25) * a, "#ffffff", RED);
    else if (t < tt.y1 - 0.1) pixelTitle(ctx, "SU NUBE", "MILITAR", 200, pop(t, tt.nube1 - 0.1) * a, "#ffffff", CYAN);
    else if (t < tt.confirma - 0.15) pixelTitle(ctx, "EL", "PENTAGONO", 200, pop(t, tt.y1 - 0.1) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "NI SI", "NI NO", 200, pop(t, tt.confirma - 0.15) * a, "#ffffff", YEL);
  }

  // ===== 2. QUE ES CLOUD ONE =====
  if (t > B.b2 - 0.1 && t < B.b3 + 0.3) {
    const a = out(t, B.b3);
    if (t < tt.es) {
      const s = pop(t, B.b2) * a * out(t, tt.es - 0.1);
      browserShot(ctx, "cloudone", 70, 470, 940, "cloudone.af.mil", s, 0.62);
    }
    if (t > tt.es - 0.2 && t < tt.ms) {
      const s = pop(t, tt.es - 0.2) * a * out(t, tt.ms - 0.15);
      photoCard(ctx, "servers", 540, 900, 860, s, -0.02);
      bigCloud(ctx, 540, 520, pop(t, tt.principal - 0.2) * a * out(t, tt.ms - 0.15) * 0.8, t);
      ptxt(ctx, "CLOUD ONE", 540, 520, 44 * pop(t, tt.principal - 0.1) * a * out(t, tt.ms - 0.15), "#fff");
    }
    if (t > tt.ms - 0.3 && t < tt.ahi) {
      const o = out(t, tt.ahi - 0.1) * a;
      logoCard(ctx, "ms", 330, 640, pop(t, tt.ms - 0.15) * o, 340, 200);
      logoCard(ctx, "amazon", 750, 640, pop(t, tt.amazon - 0.15) * o, 340, 200);
      logoCard(ctx, "oracle", 330, 900, pop(t, tt.oracle - 0.15) * o, 340, 200);
      logoCard(ctx, "google", 750, 900, pop(t, tt.google - 0.15) * o, 340, 200);
      bigCloud(ctx, 540, 1180, pop(t, tt.google + 0.1) * o * 0.55, t);
    }
    if (t > tt.ahi - 0.2 && t < tt.herr) {
      const o = out(t, tt.herr - 0.1) * a;
      bigCloud(ctx, 540, 560, pop(t, tt.ahi - 0.2) * o * 0.9, t);
      fileDoc(ctx, 230, 1010, pop(t, tt.nominas - 0.15) * o, "NOMINAS", YEL);
      fileDoc(ctx, 540, 1010, pop(t, tt.logistica - 0.15) * o, "LOGISTICA", CYAN);
      fileDoc(ctx, 850, 1010, pop(t, tt.mant - 0.15) * o, "MANTENIM.", GRN);
    }
    if (t > tt.herr - 0.2) {
      const s = pop(t, tt.herr - 0.2) * a;
      radar(ctx, 540, 860, s * 1.1, t, Math.floor(clamp((t - tt.mando) / 0.8) * 12));
      if (t > tt.control1) chip(ctx, "MANDO Y CONTROL", 540, 1250, pop(t, tt.control1) * a, GRN, OUT, 40);
    }
    if (t < tt.es - 0.1) pixelTitle(ctx, "SE LLAMA", "CLOUD ONE", 200, pop(t, B.b2) * a, "#ffffff", CYAN);
    else if (t < tt.ms - 0.15) pixelTitle(ctx, "SU NUBE", "PRINCIPAL", 200, pop(t, tt.es - 0.1) * a, "#ffffff", CYAN);
    else if (t < tt.ahi - 0.1) pixelTitle(ctx, "MONTADA", "CON...", 200, pop(t, tt.ms - 0.15) * a, "#ffffff", YEL);
    else if (t < tt.herr - 0.1) pixelTitle(ctx, "AHI", "DENTRO", 200, pop(t, tt.ahi - 0.1) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "MANDO Y", "CONTROL", 200, pop(t, tt.herr - 0.1) * a, "#ffffff", GRN);
  }

  // ===== 3. RE-GANCHO: COMO ENTRARON + BOMBAS =====
  if (t > B.b3 - 0.1 && t < B.b4 + 0.3) {
    const a = out(t, B.b4);
    if (t < tt.usaron) {
      const o = out(t, tt.usaron - 0.1) * a;
      chip(ctx, "REUTERS", 540, 580, pop(t, B.b3) * o, "#ff8000", "#fff", 64);
      source(ctx, 250, 1050, pop(t, tt.reuters + 0.2) * o, t, 1);
      source(ctx, 540, 1000, pop(t, tt.tres - 0.2) * o, t, 2);
      source(ctx, 830, 1050, pop(t, tt.fuentes - 0.1) * o, t, 3);
    }
    if (t > tt.usaron - 0.2 && t < tt.plano) {
      const s = pop(t, tt.usaron - 0.2) * a * out(t, tt.plano - 0.15);
      codeWin(ctx, 90, 480, 900, 520, "root@gotham:~", EXPLOIT, s, t, tt.usaron, { bar: "#2b3358", cps: 2.8, size: 30 });
      bug(ctx, 540, 1170, pop(t, tt.fallo - 0.1) * a * out(t, tt.plano - 0.15) * 1.3, t, RED);
    }
    if (t > tt.plano - 0.3 && t < tt.panel) {
      const s = pop(t, tt.plano - 0.3) * a * out(t, tt.panel - 0.1);
      clip(ctx, "p_plano", 540, 820, 860, s, 0.015, clamp((t - tt.plano) / 0.8));
    }
    if (t > tt.panel - 0.2 && t < tt.ojo) {
      const s = pop(t, tt.panel - 0.2) * a * out(t, tt.ojo - 0.1);
      ctrlPanel(ctx, 160, 480, s, t, clamp((t - tt.maneja) / 1.0));
      for (let i = 0; i < 5; i++) server(ctx, 220 + i * 160, 1150, pop(t, tt.toda - 0.2 + i * 0.05) * a * out(t, tt.ojo - 0.1) * 0.8, t, { dead: t > tt.toda + 0.3 ? 0.35 : 0 });
    }
    if (t > tt.ojo - 0.2 && t < tt.mas200) {
      const s = pop(t, tt.ojo - 0.2) * a * out(t, tt.mas200 - 0.1);
      if (t < tt.ojo + 0.4) { ctx.save(); ctx.globalAlpha = 0.28 * (1 - fade(t, tt.ojo, 0.4)); ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      photoCard(ctx, "bombs", 540, 830, 600, s, -0.02);
      if (t > tt.bombas - 0.1) crosshair(ctx, 450, 950, pop(t, tt.bombas - 0.1) * a * out(t, tt.mas200 - 0.1), t);
      if (t > tt.misiles - 0.1) chip(ctx, "BOMBAS Y MISILES", 540, 1330, pop(t, tt.misiles - 0.1) * a * out(t, tt.mas200 - 0.1), RED, "#fff", 40);
    }
    if (t > tt.mas200 - 0.2) {
      const s = pop(t, tt.mas200 - 0.2) * a;
      radar(ctx, 540, 1000, s * 0.95, t, Math.floor(clamp((t - tt.n200 + 0.2) / 0.6) * 40));
      const v = Math.floor(lerp(0, 200, easeOut(clamp((t - tt.mas200) / Math.max(0.3, tt.bases - tt.mas200)))));
      bigNum(ctx, "+" + v, 540, 560, s * 0.85, RED, 130);
      if (t > tt.bases) chip(ctx, "BASES", 540, 700, pop(t, tt.bases) * a, YEL, OUT, 44);
    }
    if (t < tt.usaron - 0.1) pixelTitle(ctx, "SEGUN", "3 FUENTES", 200, pop(t, B.b3) * a, "#ffffff", YEL);
    else if (t < tt.plano - 0.15) pixelTitle(ctx, "UN FALLO DE", "SOFTWARE", 200, pop(t, tt.usaron - 0.1) * a, "#ffffff", RED);
    else if (t < tt.panel - 0.1) pixelTitle(ctx, "PLANO DE", "CONTROL", 200, pop(t, tt.plano - 0.15) * a, "#ffffff", RED);
    else if (t < tt.ojo - 0.1) pixelTitle(ctx, "MANEJA", "TODA LA NUBE", 200, pop(t, tt.panel - 0.1) * a, "#ffffff", RED);
    else pixelTitle(ctx, "Y OJO", "", 200, pop(t, tt.ojo - 0.1) * a, RED, RED);
  }

  // ===== 4. QUE SE HAN LLEVADO + PENTAGONO =====
  if (t > B.b4 - 0.1 && t < B.b5 + 0.3) {
    const a = out(t, B.b5);
    if (t < tt.comando) {
      const o = out(t, tt.comando - 0.1) * a;
      folderQ(ctx, 300, 760, pop(t, B.b4) * o * 1.2, t);
      folderQ(ctx, 780, 760, pop(t, B.b4 + 0.15) * o * 1.2, t);
      questionBlock(ctx, 540, 1060, pop(t, tt.llevado) * o * 2.2, t);
      if (t > tt.nadie) chip(ctx, "NADIE LO SABE", 540, 1270, pop(t, tt.nadie) * o, YEL, OUT, 42);
    }
    if (t > tt.comando - 0.2 && t < tt.han) {
      const s = pop(t, tt.comando - 0.2) * a * out(t, tt.han - 0.1);
      clip(ctx, "p_cyber", 540, 640, 840, s, -0.015);
      server(ctx, 540, 1060, pop(t, tt.evaluando - 0.2) * a * out(t, tt.han - 0.1) * 1.4, t, { pulse: 0.6 });
      scanBar(ctx, 380, 900, 320, 320, t, fade(t, tt.evaluando, 0.2) * a * out(t, tt.han - 0.1));
      if (t > tt.evaluando) chip(ctx, "EVALUANDO DAÑOS", 540, 1290, pop(t, tt.evaluando) * a * out(t, tt.han - 0.1), CYAN, OUT, 38);
    }
    if (t > tt.han - 0.2 && t < tt.pent2) {
      const o = out(t, tt.pent2 - 0.1) * a;
      todo(ctx, 540, 640, [["MIGRACIONES", tt.congelado - 0.1, t > tt.congelado + 0.3 ? "no" : ""], ["ACTUALIZAC.", tt.bloqueado - 0.1, t > tt.bloqueado + 0.3 ? "no" : ""], ["PERMISOS ADMIN", tt.quitado - 0.1, t > tt.permisos + 0.2 ? "no" : ""]], t, o);
      lock(ctx, 540, 1150, pop(t, tt.bloqueado) * o * 0.9, RED);
    }
    if (t > tt.pent2 - 0.2 && t < tt.pero1) {
      const s = pop(t, tt.pent2 - 0.2) * a * out(t, tt.pero1 - 0.1);
      seal(ctx, "dod", 540, 560, 240, s);
      clip(ctx, "p_dod", 540, 980, 820, pop(t, tt.dice - 0.15) * a * out(t, tt.pero1 - 0.1), 0.015, clamp((t - tt.seguros + 0.3) / 0.6));
    }
    if (t > tt.pero1 - 0.2) {
      const s = pop(t, tt.pero1 - 0.2) * a;
      photoCard(ctx, "pent", 540, 800, 820, s, -0.02);
      if (t > tt.niega) stamp(ctx, "NO LO NIEGA", 540, 1180, t, tt.niega, RED, -0.08, 64);
    }
    if (t < tt.comando - 0.1) pixelTitle(ctx, "¿QUE SE HAN", "LLEVADO?", 200, pop(t, B.b4) * a, "#ffffff", YEL);
    else if (t < tt.han - 0.1) pixelTitle(ctx, "COMANDO", "CIBERNETICO", 200, pop(t, tt.comando - 0.1) * a, "#ffffff", CYAN);
    else if (t < tt.pent2 - 0.1) pixelTitle(ctx, "TODO", "CONGELADO", 200, pop(t, tt.han - 0.1) * a, "#ffffff", CYAN);
    else if (t < tt.pero1 - 0.1) pixelTitle(ctx, "¿Y EL", "PENTAGONO?", 200, pop(t, tt.pent2 - 0.1) * a, "#ffffff", YEL);
    else pixelTitle(ctx, "PERO NO", "LO NIEGA", 200, pop(t, tt.pero1 - 0.1) * a, "#ffffff", RED);
  }

  // ===== 5. RESPUESTA =====
  if (t > B.b5 - 0.1 && t < B.cta + 0.3) {
    const a = out(t, B.cta);
    if (t < tt.almenos) {
      const o = out(t, tt.almenos - 0.1) * a;
      const wk = Math.min(4, Math.max(1, Math.floor((t - tt.pocas + 0.4) * 5)));
      calendar(ctx, 540, 820, pop(t, B.b5) * o * 1.3, "SEMANAS", String(wk), RED);
    }
    if (t > tt.almenos - 0.2 && t < tt.dos) {
      const o = out(t, tt.dos - 0.1) * a;
      const n = Math.min(6, Math.max(0, Math.floor((t - tt.almenos + 0.1) / Math.max(0.15, (tt.gobierno - tt.almenos) / 6)) + 1));
      for (let i = 0; i < n; i++) alertRow(ctx, 540, 450 + i * 130, ALERTS[i][0], ALERTS[i][1], pop(t, tt.almenos - 0.1 + i * 0.22) * o, t);
    }
    if (t > tt.dos - 0.2 && t < tt.asi) {
      const s = pop(t, tt.dos - 0.2) * a * out(t, tt.asi - 0.1);
      seal(ctx, "fbi", 540, 720, 420, s);
      bigNum(ctx, "x2", 540, 1130, pop(t, tt.fbi - 0.05) * a * out(t, tt.asi - 0.1) * 0.7, RED, 130);
    }
    if (t > tt.asi - 0.2 && t < tt.nose) {
      const s = pop(t, tt.asi - 0.2) * a * out(t, tt.nose - 0.1);
      clip(ctx, "ib2_h1", 540, 650, 900, s, -0.015);
      clip(ctx, "p_nopruebas", 540, 900, 900, pop(t, tt.oficial - 0.2) * a * out(t, tt.nose - 0.1), 0.015);
      if (t > tt.confirmado) stamp(ctx, "NO CONFIRMADO", 540, 1180, t, tt.confirmado, RED, -0.08, 60);
    }
    if (t > tt.nose - 0.2 && t < tt.pero2) {
      const o = out(t, tt.pero2 - 0.1) * a;
      hacker(ctx, 360, 1250, pop(t, tt.nose - 0.2) * o * 2.4, t, RED);
      ptxt(ctx, "?", 360, 640, 160 * pop(t, tt.quien) * o, YEL);
      folderQ(ctx, 760, 1000, pop(t, tt.llevo - 0.1) * o * 1.2, t);
    }
    if (t > tt.pero2 - 0.2 && t < tt.crees) {
      const s = pop(t, tt.pero2 - 0.2) * a * out(t, tt.crees - 0.1);
      bigCloud(ctx, 540, 760, s * 1.2, t, CYAN, 1);
      alertWin(ctx, 150, 1110, 780, "CLOUD ONE", "algo ha pasado", pop(t, tt.pasado - 0.1) * a * out(t, tt.crees - 0.1), t);
    }
    if (t > tt.crees - 0.2) {
      const s = pop(t, tt.crees - 0.2) * a;
      seal(ctx, "usaf", 540, 760, 360, s);
      commentBar(ctx, 540, 1180, pop(t, tt.crees) * a, t, tt.crees + 0.3, "Sí / No ...");
    }
    if (t < tt.almenos - 0.1) pixelTitle(ctx, "Y NO ES", "EL UNICO", 200, pop(t, B.b5) * a, "#ffffff", RED);
    else if (t < tt.dos - 0.1) pixelTitle(ctx, "6 CIBER-", "ATAQUES MAS", 200, pop(t, tt.almenos - 0.1) * a, "#ffffff", RED);
    else if (t < tt.asi - 0.1) pixelTitle(ctx, "2 CONTRA", "EL FBI", 200, pop(t, tt.dos - 0.1) * a, "#ffffff", YEL);
    else if (t < tt.nose - 0.1) pixelTitle(ctx, "A DIA", "DE HOY", 200, pop(t, tt.asi - 0.1) * a, "#ffffff", YEL);
    else if (t < tt.pero2 - 0.1) pixelTitle(ctx, "¿QUIEN?", "¿QUE?", 200, pop(t, tt.nose - 0.1) * a, "#ffffff", YEL);
    else if (t < tt.crees - 0.1) pixelTitle(ctx, "PERO ALGO", "HA PASADO", 200, pop(t, tt.pero2 - 0.1) * a, "#ffffff", RED);
    else pixelTitle(ctx, "¿LO", "RECONOCERAN?", 200, pop(t, tt.crees - 0.1) * a, "#ffffff", YEL);
  }

  // ===== CTA =====
  if (t > B.cta - 0.1) {
    const kf = pop(t, B.cta, 0.45);
    pixelTitle(ctx, "SIGUEME EN", "NOTICIASDE.IA", 200, kf, "#ffffff", CYAN);
    const pt = tt.nia + 0.35;
    followPhone(ctx, 540, 920, pop(t, B.cta, 0.55) * 0.9, t, t > pt);
    if (t > pt - 0.6) { const q = easeInOut(clamp((t - pt + 0.6) / 0.5)); cursorArrow(ctx, lerp(860, 560, q), lerp(1250, 850, q), kf, t > pt && t < pt + 0.15); }
  }

  // ===== mascota: entra con el gancho ya en pantalla y cambia de lado en cada bloque =====
  const m0 = tt.nube1;
  if (t >= m0 - 0.3 && t < B.cta) {
    const inP = easeOut(clamp((t - m0 + 0.3) / 0.6));
    const blocks = [B.b2, tt.ahi - 0.1, B.b3, tt.ojo - 0.1, B.b4, tt.pent2 - 0.1, B.b5, tt.asi - 0.1];
    const kb = blocks.filter((b) => t >= b).length;
    const isLeft = (q: number) => q % 2 === 1;
    const lastB = Math.max(-9, ...blocks.filter((b) => t >= b));
    const sw = easeInOut(clamp((t - lastB) / 0.45));
    const xT = (l: boolean) => (l ? 95 : 985);
    const xNow = kb === 0 ? lerp(1200, 985, inP) : lerp(xT(isLeft(kb - 1)), xT(isLeft(kb)), sw);
    const active = words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if ([tt.colado, tt.plano, tt.bombas, tt.n200, tt.niega, tt.seis, tt.confirmado].some((x) => t >= x && t < x + 1.0)) g = GEST.point(t);
    else if ((t > B.b4 && t < tt.comando) || (t > tt.nose && t < tt.pero2) || (t > tt.confirma && t < B.b2)) g = GEST.shrug(t);
    const dir = xNow < 540 ? 1 : -1;
    mascot(ctx, { x: xNow, y: GROUND + 8, s: 0.2, t, talk: active ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir, aura: 0.35, ...g, viento: 0.6 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "center"; ctx.fillText("noticiasde.ia", 540, 1690);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.25);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.16 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  if (t < B.cta) captions(ctx, t);
};

export const loadFaImgs = () =>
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
export { IMGS as FA_IMGS, img as faImg, photoCard as faPhoto, seal as faSeal, bigCloud, hacker as faHacker, ptxt as faPtxt };

export const FuerzaReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`), document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`), document.fonts.load(`800 34px ${SANS}`), document.fonts.load(`600 22px ${SANS}`), loadFaImgs(),
    ]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, frame / fps, T(), frame);
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ background: "#141a3a" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/fuerza-aerea.wav")} /> : null}
    </AbsoluteFill>
  );
};
