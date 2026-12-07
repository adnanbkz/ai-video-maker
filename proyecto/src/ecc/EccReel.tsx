// Reel "El repo que convierte a Claude en un equipo" (2026-11-14). Ref DfZOt8sITSP (@skillwars.ai). Mundo 2D pixel Gotham.
// Diálogo: narrador = mascota (Emilio), Sofía = pregunta (Inés González).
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
import { drawSprite, Sprite } from "../batman/sprites";
import { drawSky, drawGround, pixelTitle, chip } from "../batman/BatmanReel";
import { box, hacker, robot, sparks } from "../github/GithubReel";
import WORDS from "../ecc_words.json";
import SPK from "../ecc_speakers.json";

type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
const spk = SPK as { clip: string; who: string; s: number; e: number }[];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = (q: string, n = 1): number => {
  const opts = q.split("|").map(norm);
  let k = 0;
  for (const w of words) if (opts.includes(norm(w.w)) && ++k === n) return w.s;
  throw new Error(`Palabra no encontrada: ${q} #${n}`);
};
export const END = words[words.length - 1].e + 1.6;

const GROUND = 1400;
const YEL = "#FFD23F";
const OUT = "#0b0d14";
const RED = "#e8333d";
const GRN = "#47d16a";
const CYAN = "#5ec8ff";
const PINK = "#ff7eb6";
const ORG = "#ff8a3d";
const MONO = "JetBrains Mono";
const PIX = "Silkscreen";
const SANS = "Montserrat";

const pop = (t: number, t0: number, d = 0.4) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) - Math.pow(1 - p, 3);
};
const fade = (t: number, t0: number, d = 0.3) => clamp((t - t0) / d);
const out = (t: number, b: number, d = 0.22) => 1 - clamp((t - (b - d)) / d);
const win01 = (t: number, a: number, b: number) => pop(t, a) * out(t, b);

// ---------- imágenes ----------
const IMG_FILES = {
  github: "logos/gh/github.svg", githubDark: "logos/gh/github-dark.svg", claude: "logos/gh/claude.svg",
  anthropic: "logos/ecc/anthropic.svg", repo: "logos/ecc/repo_name.png", starbtn: "logos/ecc/repo_starbtn.png",
};
type ImgKey = keyof typeof IMG_FILES;
const IMGS: Partial<Record<ImgKey, HTMLImageElement>> = {};
export const img = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, h: number, a = 1) => {
  const im = IMGS[k];
  if (!im || a <= 0) return;
  const iw = im.naturalWidth || 512, ih = im.naturalHeight || 512;
  const r = Math.min(w / iw, h / ih);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.drawImage(im, cx - (iw * r) / 2, cy - (ih * r) / 2, iw * r, ih * r);
  ctx.restore();
};
const photoCard = (ctx: Ctx, k: ImgKey, cx: number, cy: number, w: number, s: number, rot = 0) => {
  const im = IMGS[k];
  if (!im || s <= 0) return 0;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, "#0d1117", OUT, 8, 14);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  return h;
};

const ptxt = (ctx: Ctx, s: string, x: number, y: number, size: number, col = "#fff", a = 1, align: CanvasTextAlign = "center", font = PIX) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = OUT; ctx.fillText(s, x + Math.max(3, size * 0.08), y + Math.max(3, size * 0.08));
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(5, size * 0.14); ctx.lineJoin = "round"; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
};
const mono = (ctx: Ctx, s: string, x: number, y: number, size: number, col: string, a = 1) => {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `700 ${size}px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = col;
  ctx.fillText(s, x, y); ctx.restore();
};

// ---------- piezas ----------
// estrella pixel
export const pstar = (ctx: Ctx, x: number, y: number, r: number, col = YEL) => {
  ctx.save(); ctx.translate(x, y);
  const path = () => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); };
  ctx.fillStyle = OUT; ctx.save(); ctx.scale(1.25, 1.25); path(); ctx.fill(); ctx.restore();
  ctx.fillStyle = col; path(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(-r * 0.25, -r * 0.55, r * 0.22, r * 0.22);
  ctx.restore();
};
// check pixel
const check = (ctx: Ctx, x: number, y: number, s: number, col = GRN) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-4, 14); ctx.lineTo(19, -14); ctx.stroke();
  ctx.restore();
};
// ventana terminal pixel
const term = (ctx: Ctx, x: number, y: number, w: number, h: number, title: string, s: number) => {
  if (s <= 0) return false;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  box(ctx, x, y, w, h, "#0b0f18", OUT, 6, 12);
  ctx.fillStyle = "#2b3358"; ctx.fillRect(x, y, w, 46);
  ["#ff5f57", "#ffbd2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x + 16 + i * 30, y + 15, 18, 18); });
  ctx.font = `700 22px ${PIX}`; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(title, x + 120, y + 24);
  ctx.restore();
  return true;
};
// sello
const stamp = (ctx: Ctx, txt: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.16, a = 1) => {
  const p = clamp((t - t0) / 0.22);
  if (p <= 0 || a <= 0) return;
  const s = lerp(2.4, 1, easeOut(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 1.5) * a;
  ctx.font = `700 80px ${PIX}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(txt).width + 60;
  ctx.fillStyle = "rgba(11,13,20,0.55)"; ctx.fillRect(-w / 2, -62, w, 124);
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -62, w, 124);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 4);
  ctx.restore();
};

// monitor de la pared
const monitor = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number, seed: number, col = GRN) => {
  ctx.fillStyle = OUT; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = "#0c1a14"; ctx.fillRect(x, y, w, h);
  const r = rng(seed);
  const scroll = Math.floor(t * 6 + seed) % 6;
  for (let i = 0; i < 6; i++) {
    const ll = 0.3 + r() * 0.6;
    ctx.fillStyle = (i + scroll) % 4 === 0 ? YEL : (i + scroll) % 3 === 0 ? CYAN : col;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x + 10 + (i % 2) * 14, y + 10 + i * (h - 20) / 6, (w - 30) * ll, 7);
  }
  ctx.globalAlpha = 1;
};

// Sofía (sprite propio): pelo rosa con coleta, sudadera morada, gafas
const SOFIA: Sprite = {
  pal: { k: OUT, h: "#ff6fae", H: "#d94a8c", s: "#f1c29e", e: "#1a1a2a", g: "#dfe6ff", p: "#7a4fd8", P: "#5a35b0", w: "#f4f7ff", j: "#2c3a66", b: "#151a24", m: "#c0506a" },
  rows: [
    "...hhhhhh...",
    "..hhhhhhhhH.",
    ".hhHHHHHHhHH",
    ".hHssssssH.H",
    ".hsgggsgggsH",
    ".hsgekegeks.",
    ".hssssssssh.",
    "..ssssmsss..",
    "...ssssss...",
    "..pppwwppp..",
    ".ppppwwpppp.",
    "ppPppppppPpp",
    "ppPppppppPpp",
    "spPPppppPPps",
    "s.PPPPPPPP.s",
    "...jjj.jjj..",
    "...jjj.jjj..",
    "...jjj.jjj..",
    "...jjj.jjj..",
    "...www.www..",
    "..bbbb.bbbb.",
    "..bbbb.bbbb.",
  ],
};
export const sofia = (ctx: Ctx, x: number, y: number, px: number, t: number, talk: number, o: { jump?: number; label?: boolean; flip?: boolean } = {}) => {
  if (px <= 0) return;
  const bob = Math.abs(Math.sin(t * 5)) * px * 0.3 * (talk > 0 ? 1 : 0.3);
  const yy = y - bob - (o.jump ?? 0);
  const r = drawSprite(ctx, SOFIA, x, yy, px, { flip: o.flip });
  // boca que habla
  if (talk > 0) { ctx.fillStyle = "#4b2026"; ctx.fillRect(x - px * 0.5 + (o.flip ? -px : 0), r.top + px * 7, px * 1.4, px * (0.5 + talk)); }
  // parpadeo
  if (Math.floor(t * 1.4) % 5 === 0) { ctx.fillStyle = "#f1c29e"; ctx.fillRect(x - px * 4, r.top + px * 5, px * 8, px * 0.8); }
  if (o.label) chip(ctx, "SOFIA", x, r.top - 30, px / 12 * 0.75, "#11162a", PINK, 22);
  return r;
};
// bocadillo de cómic
const bubble = (ctx: Ctx, txt: string, cx: number, cy: number, s: number, tailX: number, tailY: number, col = "#f4f7ff", size = 54) => {
  if (s <= 0) return;
  ctx.save();
  ctx.font = `700 ${size}px ${PIX}`;
  let sz = size; while (ctx.measureText(txt).width > 860 && sz > 30) { sz -= 4; ctx.font = `700 ${sz}px ${PIX}`; }
  const w = ctx.measureText(txt).width + 70, h = sz + 60;
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
  ctx.fillStyle = OUT;
  ctx.beginPath(); ctx.moveTo(cx - 40, cy + h / 2 - 4); ctx.lineTo(tailX, tailY); ctx.lineTo(cx + 30, cy + h / 2 - 4); ctx.fill();
  box(ctx, cx - w / 2, cy - h / 2, w, h, col, OUT, 7, 10);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - 30, cy + h / 2 - 2); ctx.lineTo(lerp(cx - 30, tailX, 0.8), lerp(cy + h / 2, tailY, 0.8)); ctx.lineTo(cx + 20, cy + h / 2 - 2); ctx.fill();
  ctx.fillStyle = OUT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, cx, cy + 3);
  ctx.restore();
};

// trofeo pixel
const trophy = (ctx: Ctx, x: number, y: number, s: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.rotate(t * 0.5); ctx.fillStyle = YEL; ctx.globalAlpha = 0.14;
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -420); ctx.lineTo(40, -420); ctx.fill(); }
  ctx.restore();
  // asas
  ctx.strokeStyle = OUT; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(-130, -120, 60, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(130, -120, 60, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.strokeStyle = "#e0a919"; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(-130, -120, 60, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(130, -120, 60, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  box(ctx, -140, -220, 280, 220, YEL, OUT, 8, 0);
  ctx.fillStyle = "#e0a919"; ctx.fillRect(60, -220, 80, 220);
  ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(-110, -200, 30, 120);
  box(ctx, -40, 0, 80, 70, "#e0a919", OUT, 8, 0);
  box(ctx, -120, 70, 240, 60, "#5a3a1a", OUT, 8, 0);
  ptxt(ctx, "1º", 0, -120, 96, "#fff");
  ctx.restore();
};
// cofre pixel
const chest = (ctx: Ctx, x: number, y: number, s: number, open: number, t: number) => {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (open > 0) { glow(ctx, 0, -120, 260, "rgba(255,210,63,0.7)", open); }
  // monedas saliendo
  if (open > 0.3) {
    for (let i = 0; i < 16; i++) {
      const r = rng(i + 5); const p = (t * 0.8 + r()) % 1;
      const xx = (r() - 0.5) * 300 * p, yy = -140 - Math.sin(p * Math.PI) * (200 + r() * 160);
      ctx.fillStyle = OUT; ctx.fillRect(xx - 16, yy - 16, 32, 32); ctx.fillStyle = YEL; ctx.fillRect(xx - 11, yy - 11, 22, 22);
    }
  }
  box(ctx, -170, -120, 340, 160, "#8a4a1e", OUT, 8, 10);
  ctx.fillStyle = "#6a3614"; ctx.fillRect(-170, -60, 340, 18);
  ctx.save(); ctx.translate(0, -120); ctx.rotate(-open * 0.5);
  box(ctx, -170, -90, 340, 90, "#a65a24", OUT, 8, 0);
  ctx.fillStyle = YEL; ctx.fillRect(-170, -50, 340, 14);
  ctx.restore();
  box(ctx, -26, -90, 52, 60, YEL, OUT, 6, 0);
  ctx.restore();
};

// móvil con perfil de Instagram (avatar = mascota)
const phone = (ctx: Ctx, cx: number, cy: number, s: number, t: number, press: number) => {
  if (s <= 0) return;
  const w = 520, h = 760;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, "#1a1d29", OUT, 10, 16);
  ctx.fillStyle = "#f7f7fa"; ctx.fillRect(-w / 2 + 22, -h / 2 + 40, w - 44, h - 80);
  ctx.fillStyle = OUT; ctx.fillRect(-50, -h / 2 + 14, 100, 14);
  // avatar
  ctx.save();
  ctx.beginPath(); ctx.arc(-140, -h / 2 + 170, 78, 0, Math.PI * 2); ctx.fillStyle = "#e7d8ff"; ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = PINK; ctx.stroke();
  ctx.clip();
  mascot(ctx, { x: -140, y: -h / 2 + 300, s: 0.15, t, talk: 0.3, dir: 1, ...GEST.idle(t), viento: 0.4 });
  ctx.restore();
  ctx.font = `800 34px ${SANS}`; ctx.fillStyle = OUT; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("noticiasde.ia", -40, -h / 2 + 140);
  ctx.font = `800 24px ${SANS}`; ctx.fillStyle = "#6b7080";
  ctx.fillText("IA y tecnología", -40, -h / 2 + 186);
  // botón seguir
  const followed = press > 0.5;
  const bs = 1 - 0.08 * Math.sin(clamp(press * 2) * Math.PI);
  ctx.save(); ctx.translate(0, -h / 2 + 310); ctx.scale(bs, bs);
  ctx.fillStyle = followed ? "#e6e7ec" : "#2f7cf6"; ctx.fillRect(-200, -38, 400, 76);
  ctx.font = `800 34px ${SANS}`; ctx.fillStyle = followed ? OUT : "#fff"; ctx.textAlign = "center";
  ctx.fillText(followed ? "Siguiendo" : "Seguir", 0, 2);
  ctx.restore();
  // rejilla de posts
  for (let i = 0; i < 6; i++) {
    const xx = -w / 2 + 30 + (i % 3) * 156, yy = -h / 2 + 390 + Math.floor(i / 3) * 156;
    ctx.fillStyle = ["#2b3358", "#4a1424", "#164060", "#3a1a5a", "#1f4a2c", "#5a4a5a"][i]; ctx.fillRect(xx, yy, 148, 148);
    ctx.fillStyle = "rgba(255,210,63,0.6)"; ctx.fillRect(xx + 20, yy + 100, 60 + (i * 17) % 60, 12);
  }
  ctx.restore();
  // mano que pulsa
  if (press > 0 && press < 1.2) {
    const hx = cx + 60 * s, hy = cy + (-h / 2 + 330) * s + (1 - clamp(press * 2)) * 120;
    ctx.save(); ctx.translate(hx, hy); ctx.fillStyle = OUT; ctx.fillRect(-26, -10, 52, 90); ctx.fillStyle = "#f1c29e"; ctx.fillRect(-18, -2, 36, 82); ctx.restore();
  }
};

// ---------- subtítulos ----------
const KEYS = new Set(["claude", "github", "300000", "estrellas", "71", "agentes", "314", "skills", "98", "comandos", "equipo", "hackathon", "anthropic", "gratis", "comando", "cobra", "proyecto", "bestia", "herramientas", "noticias", "ia", "entero", "sigueme"]);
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
const whoAt = (t: number) => spk.find((s) => t >= s.s - 0.05 && t <= s.e + 0.05)?.who;
const captions = (ctx: Ctx, t: number) => {
  const c = chunks.find((c, i) => t >= c.s - 0.05 && t < (chunks[i + 1]?.s ?? c.e + 0.8) - 0.05 && t < c.e + 0.7);
  if (!c) return;
  const y = 1590;
  const sofiaLine = whoAt((c.s + c.e) / 2) === "S";
  ctx.save();
  ctx.font = `900 64px ${SANS}`; ctx.textBaseline = "middle";
  const parts = c.ws.map((w) => w.w.replace(/[.,:]$/, ""));
  const ws = parts.map((p) => ctx.measureText(p).width);
  const sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  let x = W / 2 - total / 2;
  const s = 0.9 + 0.1 * easeOut(clamp((t - c.s) / 0.12));
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  parts.forEach((p, i) => {
    const key = KEYS.has(norm(p));
    ctx.lineJoin = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = 14; ctx.textAlign = "left";
    ctx.strokeText(p, x, y);
    ctx.fillStyle = key ? YEL : sofiaLine ? "#ffd6ea" : "#ffffff";
    ctx.fillText(p, x, y);
    x += ws[i] + sp;
  });
  ctx.restore();
};

// ---------- tiempos ----------
const T = () => {
  const S = spk;
  return {
    q1: S[1].s, b2: S[2].s, q2: S[3].s, b3: S[4].s, q3: S[5].s, b3b: S[6].s, q4: S[7].s, b4: S[8].s, q5: S[9].s, b5: S[10].s,
    claude1: A("claude", 1), hablando: A("hablando"), repos: A("repos"), github: A("github"), estrellas: A("300000"),
    a71: A("71"), a314: A("314"), a98: A("98"), no: A("no", 1), conviertes: A("conviertes"), equipo1: A("equipo", 1),
    ganador: A("ganador"), hackathon: A("hackathon"), gratis1: A("gratis", 1), instala: A("instala"), comando: A("comando"),
    cobra: A("cobra"), compartido: A("compartido"), gratis2: A("gratis", 2), comenta: A("comenta"), sigueme: A("sigueme"),
  };
};
type TT = ReturnType<typeof T>;

const SK: Record<string, [string, string, string]> = {
  hook: ["#1a0c06", "#4a2410", "#d0702a"],
  repo: ["#0b1020", "#1c2a52", "#3a5aa0"],
  dentro: ["#140c2e", "#3a1a5a", "#d0466a"],
  equipo: ["#0b1a2e", "#164060", "#2a90a8"],
  quien: ["#1f1a2e", "#5a4a5a", "#c9925a"],
  gratis: ["#0f1d14", "#1f4a2c", "#5aa04a"],
  final: ["#151b3d", "#3b3a7a", "#e0905a"],
};

const draw = (ctx: Ctx, t: number, tt: TT, frame: number) => {
  const sc = t < tt.b2 ? "hook" : t < tt.b3 ? "repo" : t < tt.b3b ? "dentro" : t < tt.b4 ? "equipo" : t < tt.gratis1 - 0.1 ? "quien" : t < tt.b5 ? "gratis" : "final";
  const cuts = [tt.q1, tt.b2, tt.q2, tt.b3, tt.q3, tt.b3b, tt.q4, tt.b4, tt.q5, tt.b5];
  const lastCut = Math.max(-9, ...cuts.filter((c) => c <= t));
  const who = whoAt(t);
  // ¿estamos en una pregunta de Sofía?
  const qs: [number, number, string][] = [[tt.q1, tt.b2, "¿QUE PROYECTO?"], [tt.q2, tt.b3, "¿QUE TIENE DENTRO?"], [tt.q3, tt.b3b, "¿SOLO HERRAMIENTAS?"], [tt.q4, tt.b4, "¿QUIEN LO HIZO?"], [tt.q5, tt.b5, "¿COBRAN POR ESTO?"]];
  const q = qs.find(([a, b]) => t >= a - 0.05 && t < b);
  ctx.save();
  const shs = [shake(t, tt.estrellas, 12, 0.4), shake(t, tt.b3, 10, 0.4), shake(t, tt.no, 16, 0.5), shake(t, tt.hackathon, 12, 0.4), shake(t, tt.gratis1, 12, 0.4), shake(t, tt.q5, 10, 0.4)];
  const skx = shs.reduce((a, b) => a + b.x, 0), sky = shs.reduce((a, b) => a + b.y, 0);
  const breathe = 1 + 0.012 * Math.sin(t * 0.7);
  ctx.translate(W / 2, H / 2); ctx.scale(breathe, breathe); ctx.translate(-W / 2 + skx, -H / 2 + sky);
  drawSky(ctx, SK[sc], t, 0, 1);
  drawGround(ctx, sc === "equipo" ? 2 : sc === "quien" ? 1 : 0);

  // foco de Sofía en las preguntas
  const qa = q ? pop(t, q[0], 0.3) * out(t, q[1], 0.18) : 0;
  if (qa > 0) {
    ctx.save(); ctx.globalAlpha = 0.55 * qa; ctx.fillStyle = "#05060c"; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.28 * qa;
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, "rgba(255,180,220,0)"); g.addColorStop(1, "rgba(255,180,220,1)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(470, -40); ctx.lineTo(610, -40); ctx.lineTo(860, GROUND + 20); ctx.lineTo(220, GROUND + 20); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.4 * qa; ctx.fillStyle = "#ffd6ea"; ctx.beginPath(); ctx.ellipse(540, GROUND + 14, 320, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  // ===== 1. GANCHO: el proyecto =====
  if (t < tt.q1 + 0.3) {
    const a = out(t, tt.q1 + 0.1);
    // muro de monitores con rayo dorado
    const ws = (0.96 + 0.04 * easeOut(clamp(t / 0.3))) * a;
    ctx.save(); ctx.translate(540, 760); ctx.scale(ws, ws); ctx.translate(-540, -760);
    glow(ctx, 540, 720, 520, "rgba(255,200,80,0.5)", 0.7 + 0.2 * Math.sin(t * 3));
    box(ctx, 160, 470, 760, 560, "#151a2e", OUT, 8, 14);
    for (let i = 0; i < 12; i++) monitor(ctx, 190 + (i % 4) * 182, 500 + Math.floor(i / 4) * 172, 160, 140, t, i + 1, i % 3 ? GRN : CYAN);
    ctx.restore();
    // rayo dorado desde arriba
    ctx.save(); ctx.globalAlpha = 0.35 * a * (0.7 + 0.3 * Math.sin(t * 8));
    ctx.fillStyle = YEL; ctx.fillRect(500, -40, 80, 1100); ctx.globalAlpha *= 0.4; ctx.fillRect(470, -40, 140, 1100);
    ctx.restore();
    // programador en su mesa
    box(ctx, 360, 1180, 360, 40, "#3a2a1e", OUT, 6, 6);
    ctx.fillStyle = OUT; ctx.fillRect(380, 1220, 20, 180); ctx.fillRect(680, 1220, 20, 180);
    hacker(ctx, 540, t, 0.62 * a, { y: 1180, label: "programador" });
    // anillo dorado en el suelo
    ctx.save(); ctx.globalAlpha = a * (0.6 + 0.3 * Math.sin(t * 5)); ctx.strokeStyle = YEL; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.ellipse(540, GROUND + 6, 300 + Math.sin(t * 4) * 10, 36, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    // logo de Claude y bocadillos de gente hablando
    if (t > tt.claude1 - 0.3) {
      const cs = pop(t, tt.claude1 - 0.3) * a;
      ctx.save(); ctx.translate(540, 760); ctx.scale(cs, cs);
      box(ctx, -110, -110, 220, 220, "#f4ece0", OUT, 8, 12);
      ctx.restore();
      img(ctx, "claude", 540, 760, 160 * cs, 160 * cs);
      const msgs = ["WOW", "!!", "LO HAS VISTO?", "GENIAL", "<3", "BRUTAL"];
      msgs.forEach((m, i) => {
        const t0 = tt.claude1 + i * 0.12;
        const s = pop(t, t0) * a;
        if (s <= 0) return;
        const ang = (i / msgs.length) * Math.PI * 2 + 0.4;
        const rx = 540 + Math.cos(ang) * 330, ry = 760 + Math.sin(ang) * 220 + Math.sin(t * 3 + i) * 10;
        chip(ctx, m, rx, ry, s, i % 2 ? "#f4f7ff" : YEL, OUT, 28);
      });
    }
    pixelTitle(ctx, "UN PROGRAMADOR", "CREO ESTO", 200, pop(t, 0, 0.25) * a, "#ffffff", YEL);
  }

  // ===== 2. El repo: +300.000 estrellas =====
  if (t > tt.b2 - 0.1 && t < tt.q2 + 0.3) {
    const a = out(t, tt.q2 + 0.1);
    const rs = pop(t, tt.b2) * a;
    // logo GitHub grande detrás
    ctx.save(); ctx.globalAlpha = 0.9 * rs;
    ctx.save(); ctx.translate(540, 560); ctx.scale(rs, rs); box(ctx, -95, -95, 190, 190, "#f2f4fb", OUT, 8, 10); ctx.restore();
    img(ctx, "githubDark", 540, 560, 140 * rs, 140 * rs);
    ctx.restore();
    // captura real de la cabecera del repo
    photoCard(ctx, "repo", 540, 790, 640, pop(t, tt.repos - 0.15) * a * out(t, tt.estrellas - 0.4), -0.02);
    photoCard(ctx, "starbtn", 540, 780, 420, pop(t, tt.estrellas - 0.4) * a, 0.02);
    // contador de estrellas + montaña de estrellas
    if (t > tt.estrellas - 0.4) {
      const p = easeOut(clamp((t - tt.estrellas + 0.4) / 1.0));
      const n = Math.round(lerp(0, 303000, p));
      // pila de estrellas creciendo
      const cnt = Math.round(70 * p);
      for (let i = 0; i < cnt; i++) {
        const r = rng(i + 3);
        const row = Math.floor(Math.sqrt(i * 2));
        const xx = 540 + (r() - 0.5) * (440 - row * 30), yy = GROUND - 30 - row * 34 - r() * 10;
        const fall = clamp((t - tt.estrellas - i * 0.012) / 0.35);
        pstar(ctx, xx, lerp(900, yy, easeOut(fall)), 22 + r() * 8, r() < 0.15 ? "#ffe98a" : YEL);
      }
      const cs = pop(t, tt.estrellas - 0.4) * a;
      ctx.save(); ctx.translate(540, 1000); ctx.scale(cs, cs);
      box(ctx, -300, -70, 600, 140, "#0b0f18", OUT, 6, 10);
      pstar(ctx, -210, 0, 46);
      ptxt(ctx, n.toLocaleString("es-ES"), 50, 2, 74, YEL);
      ctx.restore();
      if (p > 0.95) sparks(ctx, 540, GROUND - 200, t, a, 4);
    }
    if (t < tt.estrellas - 0.4) pixelTitle(ctx, "EL REPO MAS", "LOCO DE GITHUB", 200, rs, "#ffffff", CYAN);
    else pixelTitle(ctx, "+300.000", "ESTRELLAS", 200, pop(t, tt.estrellas - 0.4) * a, YEL, "#ffffff");
  }

  // ===== 3. Qué hay dentro: 71 / 314 / 98 =====
  if (t > tt.b3 - 0.1 && t < tt.q3 + 0.3) {
    const a = out(t, tt.q3 + 0.1);
    // 71 agentes: ejército de robots
    if (t < tt.a314) {
      const s = pop(t, tt.a71 - 0.1) * out(t, tt.a314);
      for (let i = 0; i < 24; i++) {
        const r = rng(i + 11);
        const row = Math.floor(i / 8), col = i % 8;
        const x = 120 + col * 120 + (row % 2) * 50 + Math.sin(t * 4 + i) * 6;
        const y = 820 + row * 150;
        robot(ctx, x, y, 7 + r() * 2, t, s * clamp((t - tt.a71 - i * 0.02) / 0.2) * a);
      }
      ptxt(ctx, "71", 540, 560, 190 * s * a, CYAN);
      chip(ctx, "AGENTES DE IA", 540, 690, s * a, OUT, CYAN, 34);
    }
    // 314 skills: estanterías de cartas
    if (t > tt.a314 - 0.1 && t < tt.a98) {
      const s = pop(t, tt.a314 - 0.1) * out(t, tt.a98);
      const cols = ["#e8333d", "#47d16a", "#5ec8ff", "#ffd23f", "#b26bff", "#ff8a3d"];
      for (let row = 0; row < 4; row++) {
        ctx.fillStyle = OUT; ctx.fillRect(90, 880 + row * 120, 900, 16);
        ctx.fillStyle = "#5a3a1a"; ctx.fillRect(96, 884 + row * 120, 888, 8);
        for (let k = 0; k < 22; k++) {
          const r = rng(row * 40 + k);
          const on = clamp((t - tt.a314 - (row * 22 + k) * 0.008) / 0.15);
          if (on <= 0) continue;
          const hh = 70 + r() * 30;
          ctx.save(); ctx.globalAlpha = s * a;
          ctx.fillStyle = OUT; ctx.fillRect(104 + k * 40, 880 + row * 120 - hh * on, 36, hh * on);
          ctx.fillStyle = cols[(k + row) % 6]; ctx.fillRect(108 + k * 40, 884 + row * 120 - hh * on, 28, hh * on - 6);
          ctx.restore();
        }
      }
      ptxt(ctx, "314", 540, 560, 190 * s * a, YEL);
      chip(ctx, "SKILLS", 540, 690, s * a, OUT, YEL, 34);
    }
    // 98 comandos: terminal
    if (t > tt.a98 - 0.1) {
      const s = pop(t, tt.a98 - 0.1) * a;
      ptxt(ctx, "98", 540, 560, 190 * s, GRN);
      chip(ctx, "COMANDOS", 540, 690, s, OUT, GRN, 34);
      if (term(ctx, 140, 780, 800, 440, "claude  ~/mi-proyecto", s)) {
        const cmds = ["/plan", "/tdd", "/code-review", "/security-scan", "/build-fix", "/docs"];
        cmds.forEach((c, i) => {
          const on = fade(t, tt.a98 + 0.1 + i * 0.12, 0.1);
          mono(ctx, "> " + c, 190, 860 + i * 56, 36, i % 2 ? CYAN : GRN, on * s);
        });
      }
    }
    pixelTitle(ctx, "¿QUE HAY", "DENTRO?", 200, pop(t, tt.b3) * a, "#ffffff", PINK);
  }

  // ===== 3b. No: un equipo entero =====
  if (t > tt.b3b - 0.1 && t < tt.q4 + 0.3) {
    const a = out(t, tt.q4 + 0.1);
    const s = pop(t, tt.no + 0.1) * a;
    // Claude al centro
    ctx.save(); ctx.translate(540, 760); ctx.scale(s, s); box(ctx, -100, -100, 200, 200, "#f4ece0", OUT, 8, 12); ctx.restore();
    img(ctx, "claude", 540, 760, 140 * s, 140 * s);
    const roles: [string, string, number, number][] = [["PLAN", CYAN, 230, 660], ["CODIGO", GRN, 850, 660], ["REVISION", YEL, 230, 1010], ["SEGURIDAD", RED, 850, 1010]];
    roles.forEach(([l, c, x, y], i) => {
      const rs = pop(t, Math.min(tt.equipo1 - 0.3, tt.no + 0.35) + i * 0.15) * a;
      if (rs <= 0) return;
      ctx.save(); ctx.globalAlpha = rs; ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 120;
      ctx.beginPath(); ctx.moveTo(540, 760); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.5 * rs; ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y + 40, 110, 22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      robot(ctx, x, y + 40, 12 * rs, t);
      chip(ctx, l, x, y - 150, rs * 0.95, OUT, c, 28);
    });
    stamp(ctx, "NO", 540, 1130, t, tt.no, RED, -0.14, out(t, tt.conviertes - 0.1));
    pixelTitle(ctx, "UN EQUIPO", "DE DESARROLLO", 200, pop(t, tt.b3b) * a, "#ffffff", CYAN);
  }

  // ===== 4. Quién: ganador del hackathon + gratis + 1 comando =====
  if (t > tt.b4 - 0.1 && t < tt.q5 + 0.3) {
    const a = out(t, tt.q5 + 0.1);
    // trofeo
    if (t < tt.gratis1 + 0.2) {
      const s = pop(t, tt.b4) * out(t, tt.gratis1 + 0.1) * a;
      trophy(ctx, 540, 960, 1.1 * s, t);
      if (t > tt.hackathon - 0.2) {
        const hs = pop(t, tt.hackathon - 0.2) * out(t, tt.gratis1 + 0.1) * a;
        ctx.save(); ctx.translate(540, 1180); ctx.scale(hs, hs);
        box(ctx, -330, -60, 660, 120, "#f4ece0", OUT, 8, 10);
        ctx.restore();
        img(ctx, "anthropic", 540 - 230 * hs, 1180, 70 * hs, 70 * hs);
        ctx.save(); ctx.font = `700 ${Math.round(50 * hs)}px ${PIX}`; ctx.fillStyle = OUT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("HACKATHON", 540 + 50 * hs, 1184); ctx.restore();
      }
      pixelTitle(ctx, "GANADOR DE", "UN HACKATHON", 200, pop(t, tt.b4) * out(t, tt.gratis1 + 0.1) * a, "#ffffff", ORG);
    }
    // gratis
    if (t > tt.gratis1 - 0.15 && t < tt.instala) {
      const s = pop(t, tt.gratis1 - 0.15) * out(t, tt.instala) * a;
      ctx.save(); ctx.translate(540, 860); ctx.rotate(-0.08); ctx.scale(s, s);
      box(ctx, -260, -140, 520, 280, "#f4ece0", OUT, 8, 12);
      ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-200, -80, 18, 0, Math.PI * 2); ctx.fill();
      ptxt(ctx, "0 €", 30, -30, 130, GRN);
      ptxt(ctx, "LICENCIA MIT", 30, 80, 34, "#2b3358");
      ctx.restore();
      stamp(ctx, "GRATIS", 540, 1150, t, tt.gratis1 + 0.15, GRN, -0.12, s);
      pixelTitle(ctx, "Y TODO", "GRATIS", 200, s, "#ffffff", GRN);
    }
    // 1 comando
    if (t > tt.instala - 0.15) {
      const s = pop(t, tt.instala - 0.15) * a;
      if (term(ctx, 100, 720, 880, 360, "claude", s)) {
        const cmd = "/plugin install ecc@ecc";
        const n = Math.floor(clamp((t - tt.instala) / 0.8) * cmd.length);
        mono(ctx, "> " + cmd.slice(0, n) + (Math.floor(t * 4) % 2 && n < cmd.length ? "_" : ""), 140, 830, 42, GRN, s);
        const ok = fade(t, tt.comando + 0.1, 0.15);
        mono(ctx, "71 agentes · 314 skills · 98 comandos", 140, 920, 30, CYAN, ok * s);
        if (ok > 0) { check(ctx, 200, 1010, pop(t, tt.comando + 0.1) * s); ptxt(ctx, "INSTALADO", 290, 1012, 46, GRN, ok * s, "left"); }
      }
      pixelTitle(ctx, "UN SOLO", "COMANDO", 200, s, "#ffffff", YEL);
    }
  }

  // ===== 5. Pregunta final: cobran por esto =====
  if (q && q[0] === tt.q5) {
    const s = pop(t, tt.cobra - 0.2) * out(t, tt.b5);
    ctx.save(); ctx.translate(540, 560); ctx.rotate(0.06); ctx.scale(s, s);
    box(ctx, -240, -110, 480, 220, "#f4ece0", OUT, 8, 12);
    ptxt(ctx, "CURSO", 0, -40, 56, "#2b3358");
    ptxt(ctx, "DE PAGO", 0, 40, 56, RED);
    ctx.restore();
    [[190, 960], [880, 940], [160, 1160]].forEach(([x, y], i) => ptxt(ctx, "€", x, y + Math.sin(t * 6 + i) * 14, 90 * s, YEL));
  }

  // ===== 6. Lo regala + CTA =====
  if (t > tt.b5 - 0.1) {
    // cofre gratis
    if (t < tt.comenta) {
      const s = pop(t, tt.b5) * out(t, tt.comenta);
      chest(ctx, 540, 1060, 1.2 * s, easeOut(fade(t, tt.compartido, 0.5)), t);
      stamp(ctx, "GRATIS", 540, 620, t, tt.gratis2, GRN, -0.1, s);
      pixelTitle(ctx, "Y EL LO", "REGALA", 200, s, "#ffffff", GRN);
    }
    // comenta EQUIPO
    if (t > tt.comenta - 0.15 && t < tt.sigueme) {
      const s = pop(t, tt.comenta - 0.15) * out(t, tt.sigueme);
      ctx.save(); ctx.translate(540, 820); ctx.scale(s, s);
      box(ctx, -420, -150, 840, 300, "#f7f7fa", OUT, 8, 12);
      ctx.font = `800 30px ${SANS}`; ctx.fillStyle = "#6b7080"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText("Comentarios", -380, -100);
      ctx.fillStyle = "#e9eaf0"; ctx.fillRect(-380, -30, 760, 110);
      const txt = "EQUIPO";
      const n = Math.floor(clamp((t - tt.comenta - 0.3) / 0.5) * txt.length);
      ctx.font = `900 64px ${SANS}`; ctx.fillStyle = OUT; ctx.fillText(txt.slice(0, n) + (Math.floor(t * 4) % 2 ? "|" : ""), -350, 26);
      ctx.fillStyle = "#2f7cf6"; ctx.beginPath(); ctx.moveTo(300, -2); ctx.lineTo(360, 26); ctx.lineTo(300, 54); ctx.lineTo(312, 26); ctx.fill();
      ctx.restore();
      chip(ctx, "TE PASO EL ENLACE", 540, 1080, pop(t, A("paso") - 0.1) * s, YEL, OUT, 34);
      pixelTitle(ctx, "COMENTA", "EQUIPO", 200, s, "#ffffff", YEL);
    }
    // sígueme
    if (t > tt.sigueme - 0.15) {
      const s = pop(t, tt.sigueme - 0.15);
      phone(ctx, 470, 900, 0.95 * s, t, clamp((t - tt.sigueme - 0.8) / 0.5));
      pixelTitle(ctx, "SIGUEME", "@NOTICIASDE.IA", 200, s, "#ffffff", CYAN);
    }
  }

  // ===== personajes =====
  // Sofía: pequeña a la izquierda; en sus preguntas, grande en el centro con bocadillo
  if (t > tt.q1 - 0.4) {
    const inP = easeOut(clamp((t - tt.q1 + 0.4) / 0.4));
    const big = qa;
    const talkS = who === "S" ? 0.4 + 0.5 * Math.abs(Math.sin(t * 13)) : 0;
    const x = lerp(lerp(-120, 120, inP), 540, easeInOut(big));
    const px = lerp(7, 21, easeInOut(big));
    const hideAtEnd = t > tt.sigueme - 0.2 ? out(t, tt.sigueme + 0.1) : 1;
    if (hideAtEnd > 0) sofia(ctx, x, GROUND + 8, px * hideAtEnd, t, talkS, { label: big < 0.1 });
    if (q && big > 0.2) bubble(ctx, q[2], 540, 790, pop(t, q[0] + 0.1, 0.3) * out(t, q[1], 0.18), 560, 900, "#ffe3f0", 54);
  }
  // mascota a la derecha (entra después del gancho)
  if (t >= 1.6) {
    const inP = easeOut(clamp((t - 1.6) / 0.5));
    const talking = who === "N" && words.some((w) => t >= w.s && t <= w.e + 0.05);
    let g = GEST.explain(t);
    if (t >= tt.sigueme) g = GEST.wave(t);
    else if (q) g = GEST.idle(t);
    else if ([tt.estrellas, tt.a71, tt.a314, tt.a98, tt.no, tt.hackathon, tt.gratis1, tt.comenta].some((x) => t >= x && t < x + 0.9)) g = GEST.point(t);
    const dim = q ? 0.55 : 1;
    const big = t > tt.sigueme ? easeOut(fade(t, tt.sigueme, 0.5)) : 0;
    mascot(ctx, { x: lerp(1200, 975, inP) - big * 20, y: GROUND + 8, s: 0.2 + big * 0.06, t, talk: talking ? 0.45 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, dir: -1, aura: 0.35, alpha: dim, ...g, viento: 0.9 });
  }

  ctx.save();
  ctx.font = `700 24px ${PIX}`; ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText("noticiasde.ia", 1022, 470);
  ctx.restore();

  const fl = 1 - clamp((t - lastCut) / 0.22);
  if (fl > 0 && lastCut > 0) { ctx.fillStyle = `rgba(255,255,255,${0.28 * fl})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v; ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.restore();
  const r = rng(frame * 7 + 1);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  captions(ctx, t);
};

export const loadImgs = () =>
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

export const EccReel: React.FC<{ withAudio?: boolean }> = ({ withAudio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fuentes e imagenes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 80px ${PIX}`),
      document.fonts.load(`700 30px ${MONO}`),
      document.fonts.load(`900 60px ${SANS}`),
      document.fonts.load(`800 30px ${SANS}`),
      loadImgs(),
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
      {withAudio ? <Audio src={staticFile("mix/ecc.wav")} /> : null}
    </AbsoluteFill>
  );
};
