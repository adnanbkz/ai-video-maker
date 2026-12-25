// Reel "Jensen vs Dario: ¿quién apaga los modelos abiertos?" (2026-12-25). Voz de Adnan.
// Estilo Gotham hacker (lo pidió él): ciudad nocturna con lluvia detrás y piezas que cambian con cada frase.
// Guion = traducción del reel de referencia DhT4k9yhcvE (lo pidió él, mismo gancho). La música se corta en los
// momentos de tensión, como en el original (los cortes están en tools/reels/mix_jensen-dario.py).
// Base de utilidades copiada de src/reels/servidor. Todo se ancla a timing.json (tiempos reales de la voz).
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import "@fontsource/oswald/600.css";
import "@fontsource/oswald/700.css";
import TIMING from "./timing.json";

type Ctx = CanvasRenderingContext2D;
type Word = { w: string; line: number; start: number; end: number };
const W = 1080;
const H = 1920;
const words = (TIMING as { duration: number; words: Word[] }).words;
const LAST = words[words.length - 1].end;
export const END = LAST + 1.1;
export const HAS_AUDIO = !(TIMING as { placeholder?: boolean }).placeholder;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");
export const A = (q: string, n = 1): number => {
  const hits = words.filter((w) => norm(w.w) === norm(q));
  if (!hits[n - 1]) throw new Error(`palabra no encontrada: ${q} #${n}`);
  return hits[n - 1].start;
};
const E = (q: string, n = 1): number => {
  const hits = words.filter((w) => norm(w.w) === norm(q));
  if (!hits[n - 1]) throw new Error(`palabra no encontrada: ${q} #${n}`);
  return hits[n - 1].end;
};

// ---------- utilidades ----------
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const pop = (t: number, t0: number, d = 0.35) => {
  const p = clamp((t - t0) / d);
  if (p <= 0) return 0;
  return 1 + Math.sin(p * Math.PI) * 0.12 * (1 - p) - Math.pow(1 - p, 3);
};
const fadeIn = (t: number, t0: number, d = 0.25) => clamp((t - t0) / d);
const fadeOut = (t: number, t1: number, d = 0.25) => 1 - clamp((t - t1) / d);
const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
const rr = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const MONO = "JetBrains Mono";
const SANS = "Inter";
const RED = "#ff4d5e";
const GRN = "#4ade80";
const YEL = "#ffd23f";
const CYAN = "#6fd3ff";
const ACC = "#ffd23f"; // acento del vídeo: amarillo Gotham


// ---------- momentos clave (de la voz) ----------
const T = {
  he: A("he"),
  defender: A("defender"),
  creo: A("creo"),
  peligroso: A("peligroso"),
  tu: A("tu"),
  quitarle: A("quitarle"),
  usuario: A("usuario"),
  espera: A("espera"),
  quien: A("quien"),
  tuEnd: E("tu", 2),
  si: A("si"),
  servidor: A("servidor"),
  alguien: A("alguien"),
  abusa: A("abusa"),
  echarlo: A("echarlo"),
  dario: A("dario"),
  razon: A("razon"),
  cuando: A("cuando"),
  sale: A("sale"),
  laboratorio: A("laboratorio"),
  copias: A("copias"),
  pero: A("pero"),
  adivina: A("adivina"),
  dos: A("dos"),
  inventa: A("inventa"),
  anthropic: A("anthropic"),
  empresa: A("empresa"),
  otros: A("otros"),
  comprobar: A("comprobar"),
  dono: A("dono"),
  millon: A("millon"),
  pac: A("pac"),
  nueve: A("nueve"),
  cinco: A("cinco"),
  lobby: A("lobby"),
  congreso: A("congreso"),
  pequenos: A("pequenos"),
  protege: A("protege"),
  ti: A("ti"),
  empresa2: A("empresa", 2),
  asi: A("asi"),
  datos: A("datos"),
  interruptor: A("interruptor"),
  manda: A("manda"),
  sigueme: A("sigueme"),
};
// escenas (cada una empieza con su frase)
const SC = [T.he, T.creo, T.tu, T.espera, T.si, T.dario, T.cuando, T.pero, T.anthropic, T.dono, T.nueve, T.congreso, T.asi, T.interruptor, T.sigueme, END + 1];
const inScene = (t: number, i: number, pre = 0.12) => t >= SC[i] - pre && t < SC[i + 1] - pre;
const sceneT = (t: number, i: number) => t - SC[i];

// ---------- imágenes ----------
const IMG: Record<string, HTMLImageElement> = {};
const SRC: Record<string, string> = {
  jensen: "jensen/jensen.jpg",
  dario: "jensen/dario.jpg",
  capitol: "jensen/capitol.jpg",
  paper: "jensen/persona_vectors.png",
};
const useImages = () => {
  const [handle] = useState(() => delayRender("imagenes"));
  const [ok, setOk] = useState(false);
  useLayoutEffect(() => {
    Promise.all(
      Object.entries(SRC).map(
        ([k, s]) =>
          new Promise<void>((res) => {
            const im = new Image();
            im.onload = () => res();
            im.onerror = () => res();
            im.src = staticFile(s);
            IMG[k] = im;
          })
      )
    ).then(() => {
      setOk(true);
      continueRender(handle);
    });
  }, [handle]);
  return ok;
};

// foto real recortada tipo "cover" (fotos de personas, nunca capturas) con encuadre fx/fy
const photo = (ctx: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number, o: { fx?: number; fy?: number; zoom?: number; gray?: number; r?: number; a?: number; circle?: boolean } = {}) => {
  const { fx = 0.5, fy = 0.35, zoom = 1, gray = 0, r = 18, a = 1, circle = false } = o;
  if (a <= 0 || !im || !im.width) return;
  ctx.save();
  ctx.globalAlpha *= a;
  if (circle) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
  } else rr(ctx, x, y, w, h, r);
  ctx.clip();
  const s = Math.max(w / im.width, h / im.height) * zoom;
  const dw = im.width * s, dh = im.height * s;
  const dx = x + w / 2 - dw * fx, dy = y + h / 2 - dh * fy;
  ctx.filter = gray > 0 ? `grayscale(${gray}) contrast(1.1)` : "none";
  ctx.drawImage(im, Math.min(x, Math.max(x + w - dw, dx)), Math.min(y, Math.max(y + h - dh, dy)), dw, dh);
  ctx.filter = "none";
  ctx.restore();
};

const OSW = "Oswald";
// titular grande condensado (cita o rótulo)
const headline = (ctx: Ctx, parts: [string, string?][], x: number, y: number, size: number, a: number, align: CanvasTextAlign = "center") => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.font = `700 ${size}px ${OSW}`;
  ctx.textBaseline = "middle";
  const ws = parts.map(([s]) => ctx.measureText(s).width);
  const total = ws.reduce((p, q) => p + q, 0);
  let cx = align === "center" ? x - total / 2 : x;
  parts.forEach(([s, col], i) => {
    if (col === "box") {
      ctx.fillStyle = RED;
      ctx.fillRect(cx - 6, y - size * 0.58, ws[i] + 4, size * 1.12);
      ctx.fillStyle = "#fff";
    } else ctx.fillStyle = col ?? "#fff";
    ctx.shadowColor = "rgba(0,0,0,0.8)";
    ctx.shadowBlur = col === "box" ? 0 : 16;
    ctx.textAlign = "left";
    ctx.fillText(s, cx, y + 2);
    cx += ws[i];
  });
  ctx.restore();
};

// ---------- piezas ----------
// interruptor rojo de emergencia sobre placa metálica
const killSwitch = (ctx: Ctx, x: number, y: number, s: number, off: number, glow: number) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (glow > 0) {
    const g = ctx.createRadialGradient(0, 0, 60, 0, 0, 330);
    g.addColorStop(0, `rgba(255,40,60,${0.35 * glow})`);
    g.addColorStop(1, "rgba(255,40,60,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-330, -330, 660, 660);
  }
  // placa
  const pg = ctx.createLinearGradient(-150, -180, 150, 180);
  pg.addColorStop(0, "#8a8f99");
  pg.addColorStop(0.5, "#4a4f58");
  pg.addColorStop(1, "#2a2e35");
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 40;
  ctx.fillStyle = pg;
  rr(ctx, -150, -185, 300, 370, 36);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#1a1c22";
  rr(ctx, -112, -147, 224, 294, 22);
  ctx.fill();
  for (const [sx, sy] of [[-122, -157], [122, -157], [-122, 157], [122, 157]]) {
    ctx.fillStyle = "#c9ced8";
    ctx.beginPath();
    ctx.arc(sx, sy, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // balancín: off=0 encendido (I abajo hundida), off=1 apagado
  const tilt = lerp(-1, 1, off);
  const rg = ctx.createLinearGradient(0, -130, 0, 130);
  rg.addColorStop(0, tilt < 0 ? "#ff5a5a" : "#b3121f");
  rg.addColorStop(0.5, "#e0202e");
  rg.addColorStop(1, tilt < 0 ? "#9e0f1b" : "#ff6262");
  ctx.fillStyle = rg;
  rr(ctx, -92, -127, 184, 254, 16);
  ctx.fill();
  ctx.fillStyle = `rgba(0,0,0,${0.25})`;
  ctx.fillRect(-92, tilt < 0 ? 0 : -127, 184, 127);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -95);
  ctx.lineTo(0, -40);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 68, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

// chip de IA (modelo)
const aiChip = (ctx: Ctx, x: number, y: number, s: number, label: string | null, col = "#4ff0c0", a = 1) => {
  if (s <= 0 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = "#c9a74a";
  ctx.lineWidth = 6;
  for (let i = -3; i <= 3; i++) {
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(i * 26, sgn * 92);
      ctx.lineTo(i * 26, sgn * 120);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sgn * 92, i * 26);
      ctx.lineTo(sgn * 120, i * 26);
      ctx.stroke();
    }
  }
  ctx.shadowColor = col;
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#141a20";
  rr(ctx, -100, -100, 200, 200, 22);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = col;
  ctx.lineWidth = 4;
  ctx.stroke();
  const mg = ctx.createLinearGradient(-70, -70, 70, 70);
  mg.addColorStop(0, "#e9eef3");
  mg.addColorStop(1, "#9aa3ad");
  ctx.fillStyle = mg;
  rr(ctx, -70, -70, 140, 140, 14);
  ctx.fill();
  ctx.fillStyle = "#1b2128";
  ctx.font = `700 78px ${OSW}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("IA", 0, 4);
  ctx.restore();
  if (label) chip(ctx, label, x, y + 165 * s, s, "#0d1a16", col, 30);
};

// tarjeta de usuario
const badge = (ctx: Ctx, x: number, y: number, s: number, n: number, bad: number, a = 1) => {
  if (s <= 0 || a <= 0) return;
  const col = bad > 0.5 ? RED : "#4ff0c0";
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.shadowColor = bad > 0.5 ? "rgba(255,60,80,0.7)" : "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = bad > 0.5 ? "#2a0d12" : "#0f1c1a";
  rr(ctx, -95, -130, 190, 260, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = col;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = col;
  if (bad > 0.5) {
    // calavera sencilla
    ctx.beginPath();
    ctx.arc(0, -30, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-26, 8, 52, 26);
    ctx.fillStyle = "#2a0d12";
    ctx.beginPath();
    ctx.arc(-17, -32, 12, 0, Math.PI * 2);
    ctx.arc(17, -32, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-14, 14, 6, 20);
    ctx.fillRect(8, 14, 6, 20);
  } else {
    ctx.beginPath();
    ctx.arc(0, -42, 32, 0, Math.PI * 2);
    ctx.fill();
    rr(ctx, -50, -2, 100, 42, 18);
    ctx.fill();
  }
  ctx.font = `700 22px ${MONO}`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#cfd6dc";
  ctx.fillText(`USUARIO 0${n}`, 0, 72);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = col;
    ctx.fillRect(-70 + i * 10, 92, i % 3 === 0 ? 6 : 3, 20);
  }
  ctx.restore();
};

// contador de dinero
const money = (v: number) => Math.round(v).toLocaleString("es-ES").replace(/\u00a0/g, ".") + " $";

// ---------- subtítulos (arriba, con caja de selección en las palabras clave) ----------
const KEYS = new Set(["defender", "abiertos.", "abiertos", "peligroso.", "peligroso", "quitarle", "acceso", "tu", "echarlo.", "echarlo", "razon", "copias.", "copias", "inventa", "anthropic", "empresa.", "empresa", "comprobar", "millon", "pac.", "pac", "nueve", "cinco", "lobby", "pequenos", "ti", "seguridad", "manda.", "manda", "noticiasde.ia"]);
const chunks: Word[][] = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of words) {
    const l = w.w.length;
    if (cur.length && (len + l > 22 || cur[0].line !== w.line)) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += l + 1;
  }
  if (cur.length) out.push(cur);
  return out;
})();
const captions = (ctx: Ctx, t: number) => {
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.08 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.08);
  if (i < 0) return;
  const c = chunks[i];
  const size = 58;
  const gap = 18;
  const ws = c.map((w) => w.w.replace(/[,:"]/g, ""));
  const widths = ws.map((w) => tw(ctx, w, size, 800));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  const sc = Math.min(1, 980 / total);
  const y = 330;
  const p = pop(t, c[0].start - 0.08, 0.22);
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(sc * (0.92 + 0.08 * p), sc * (0.92 + 0.08 * p));
  let x = -total / 2;
  ws.forEach((w, k) => {
    const said = t >= c[k].start;
    const isKey = KEYS.has(norm(w));
    const col = said ? (isKey ? ACC : "#ffffff") : "rgba(255,255,255,0.38)";
    txt(ctx, w, x + widths[k] / 2, 0, { size, weight: 800, color: col });
    if (isKey && said) figmaBox(ctx, x - 10, -size * 0.66, widths[k] + 20, size * 1.32, fadeIn(t, c[k].start, 0.12));
    x += widths[k] + gap;
  });
  ctx.restore();
};

// ---------- escenas ----------
const CX = W / 2;
const MIDY = 960;

// 0–2: Jensen contra Dario, con las tres citas
const sceneVS = (ctx: Ctx, t: number) => {
  if (t >= SC[3] + 0.1) return;
  const out = fadeOut(t, SC[3] - 0.15, 0.2);
  // en la escena 2 Dario ocupa todo
  const k2 = easeInOut((t - (SC[2] - 0.15)) / 0.45);
  const lx = lerp(70, -560, k2), rx = lerp(550, 70, k2), rw = lerp(460, 940, k2);
  const hy = 560, hh = lerp(620, 700, k2);
  const focusR = clamp((t - (SC[1] - 0.1)) / 0.25);
  // fotos
  photo(ctx, IMG.jensen, lx, hy, 460, hh, { fy: 0.3, gray: lerp(0, 1, focusR), a: out * fadeIn(t, -1, 0.01) * (1 - k2) });
  photo(ctx, IMG.dario, rx, hy, rw, hh, { fx: 0.48, fy: 0.3, zoom: lerp(1.25, 1.15, k2), gray: lerp(1, 0, Math.max(focusR, k2)) * (1 - focusR), a: out });
  // tira de nombres
  const lab = (s: string, sub: string, x: number, col: string, a: number) => {
    txt(ctx, s, x, hy + hh + 52, { size: 40, weight: 700, font: OSW, color: "#fff", a });
    txt(ctx, sub, x, hy + hh + 96, { size: 24, weight: 700, font: MONO, color: col, a });
  };
  lab("JENSEN HUANG", "NVIDIA", lx + 230, "#76b900", out * (1 - k2) * lerp(1, 0.45, focusR));
  lab("DARIO AMODEI", "ANTHROPIC", rx + rw / 2, "#d97757", out * (1 - k2 * 0.0));
  // VS
  const vsA = out * (1 - k2);
  if (vsA > 0) {
    ctx.save();
    ctx.globalAlpha = vsA;
    ctx.fillStyle = "#0b0b10";
    ctx.beginPath();
    ctx.arc(CX, hy + hh / 2, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ACC;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    txt(ctx, "VS", CX, hy + hh / 2 + 2, { size: 50, weight: 700, font: OSW, color: ACC, a: vsA });
  }
  // rótulo superior de contexto
  if (k2 > 0.5) {
    chip(ctx, "SENADO DE EE. UU. · 25 JUL 2023", CX, 500, pop(t, SC[2] + 0.1), "#7a0d18", "#fff", 28);
  }
  // citas
  const qy = 1440;
  const q0 = fadeIn(t, T.defender - 0.3, 0.2) * fadeOut(t, SC[1] - 0.15, 0.15);
  headline(ctx, [["“HE VENIDO A DEFENDER", "#fff"]], CX, qy, 66, q0);
  headline(ctx, [["LOS MODELOS ABIERTOS.”", ACC]], CX, qy + 84, 66, q0);
  const q1 = fadeIn(t, SC[1], 0.2) * fadeOut(t, SC[2] - 0.15, 0.15);
  headline(ctx, [["“CREO QUE VAMOS POR UN CAMINO", "#fff"]], CX, qy, 60, q1);
  headline(ctx, [["MUY PELIGROSO.”", "box"]], CX, qy + 84, 66, q1 * fadeIn(t, T.peligroso - 0.1, 0.12));
  const q2 = fadeIn(t, SC[2] + 0.1, 0.2) * out;
  headline(ctx, [["“TÚ PUEDES ", "#fff"], ["QUITARLE EL ACCESO", "box"]], CX, qy, 62, q2 * 1);
  headline(ctx, [["A UN USUARIO.”", "#fff"]], CX, qy + 84, 66, q2 * fadeIn(t, T.usuario - 0.1, 0.12));
};

// 3: interruptor y "¿quién es ese tú?"
const sceneSwitch = (ctx: Ctx, t: number) => {
  if (!inScene(t, 3)) return;
  const s = pop(t, SC[3] - 0.05, 0.35);
  killSwitch(ctx, CX, 900, s * 1.25, 0, 0.6 + 0.4 * Math.sin(t * 5));
  const q = fadeIn(t, T.quien - 0.05, 0.12);
  headline(ctx, [["¿QUIÉN ES ESE ", "#fff"], ["“TÚ”", RED], ["?", "#fff"]], CX, 1380, 96, q);
};

// 4: mi propio servidor, alguien abusa y lo echo
const sceneKick = (ctx: Ctx, t: number) => {
  if (!inScene(t, 4)) return;
  const st = sceneT(t, 4);
  const up = easeInOut((t - (T.alguien - 0.1)) / 0.45);
  aiChip(ctx, CX, lerp(920, 640, up), pop(t, SC[4], 0.35) * lerp(1.5, 0.9, up), up < 0.5 ? "MODELO ABIERTO" : null);
  if (up > 0.4) chip(ctx, "TU SERVIDOR", CX, 805, fadeIn(t, T.alguien + 0.1, 0.2), "#0d1a16", "#4ff0c0", 28);
  // tres usuarios
  const bad = t >= T.abusa;
  const kick = easeInOut((t - (T.echarlo - 0.05)) / 0.5);
  [-1, 0, 1].forEach((i, k) => {
    const s = pop(t, T.alguien + k * 0.12, 0.3);
    const isBad = i === 0;
    const y = 1200 + (isBad ? kick * 900 : 0);
    const a = isBad ? 1 - kick : 1;
    // línea al chip
    if (s > 0 && a > 0.05) {
      ctx.save();
      ctx.globalAlpha = 0.5 * a;
      ctx.strokeStyle = isBad && bad ? RED : "#4ff0c0";
      ctx.setLineDash([8, 10]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(CX + i * 290, 1070);
      ctx.lineTo(CX, 790);
      ctx.stroke();
      ctx.restore();
    }
    badge(ctx, CX + i * 290, y, s * (isBad && bad ? 1.12 : 1), k + 1, isBad && bad ? 1 : 0, a);
  });
  if (kick > 0) stamp(ctx, "FUERA", CX, 1240, t, T.echarlo + 0.15, RED, -0.08, 80);
  void st;
};

// 5: "Dario tiene razón en una cosa"
const sceneRight = (ctx: Ctx, t: number) => {
  if (!inScene(t, 5)) return;
  const s = pop(t, SC[5], 0.35);
  ctx.save();
  ctx.globalAlpha = s > 0 ? 1 : 0;
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(CX, 860, 300 * Math.min(1, s), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  photo(ctx, IMG.dario, CX - 270, 590, 540, 540, { circle: true, fx: 0.48, fy: 0.32, zoom: 1.5, gray: 1, a: s > 0 ? 1 : 0 });
  if (t >= T.razon - 0.1) {
    ctx.save();
    ctx.translate(CX, 1250);
    ctx.rotate(-0.05);
    const p = pop(t, T.razon - 0.1, 0.3);
    ctx.scale(p, p);
    ctx.fillStyle = "#0b0b10";
    rr(ctx, -300, -80, 600, 160, 8);
    ctx.fill();
    ctx.restore();
    headline(ctx, [["TIENE RAZÓN.", "#4ff0c0"]], CX, 1248, 110, fadeIn(t, T.razon - 0.05, 0.1));
  }
  headline(ctx, [["EN UNA COSA.", "#fff"]], CX, 1400, 56, fadeIn(t, T.razon + 0.5, 0.15));
};

// 6: el modelo sale y se copia sin parar
const COPIES = (() => {
  const r = rng(5);
  const out: { x: number; y: number; d: number; rot: number }[] = [];
  for (let i = 0; i < 36; i++) {
    const ang = i * 2.399;
    const rad = 140 + Math.sqrt(i) * 95;
    out.push({ x: CX + Math.cos(ang) * rad, y: 960 + Math.sin(ang) * rad * 0.68, d: i * 0.06 + r() * 0.05, rot: (r() - 0.5) * 0.6 });
  }
  return out;
})();
const sceneCopies = (ctx: Ctx, t: number) => {
  if (!inScene(t, 6)) return;
  const t0 = T.sale;
  for (const c of COPIES) {
    const s = pop(t, t0 + c.d, 0.3);
    if (s <= 0) continue;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    aiChip(ctx, 0, 0, 0.36 * s, null, "#4ff0c0", 0.9);
    ctx.restore();
  }
  const sw = pop(t, SC[6], 0.3);
  const flick = t > T.copias ? 1 : 0;
  killSwitch(ctx, CX, 930, sw * 0.72, flick * clamp((t - T.copias) / 0.15), 0.8);
  if (t >= T.copias - 0.05) {
    headline(ctx, [["NO VUELVEN.", RED]], CX, 1480, 100, fadeIn(t, T.copias - 0.05, 0.1));
  }
};

// 7: ¿adivina quién usó dos modelos abiertos?
const sceneGuess = (ctx: Ctx, t: number) => {
  if (!inScene(t, 7)) return;
  const s1 = pop(t, T.dos - 0.05, 0.35), s2 = pop(t, T.dos + 0.12, 0.35);
  aiChip(ctx, CX - 230, 880, s1 * 1.05, "QWEN 2.5", "#6fd3ff");
  aiChip(ctx, CX + 230, 880, s2 * 1.05, "LLAMA 3.1", "#6fd3ff");
  const q = fadeIn(t, T.inventa - 0.1, 0.15);
  headline(ctx, [["¿QUIÉN ESTUDIÓ CON ELLOS", "#fff"]], CX, 1340, 64, q);
  headline(ctx, [["POR QUÉ LA IA SE INVENTA COSAS?", ACC]], CX, 1420, 58, q);
  const pq = fadeIn(t, SC[7], 0.2) * (1 - q);
  headline(ctx, [["ADIVINA…", "#fff"]], CX, 1380, 90, pq);
};

// 8–9: la captura real del estudio de Anthropic, con zoom a la frase de Qwen y Llama
const PAPER_LINE = { y0: 0.835, y1: 0.885 }; // franja de la frase "two open-source models, Qwen… Llama…" (fracción del alto)
const scenePaper = (ctx: Ctx, t: number) => {
  if (!inScene(t, 8)) return;
  const im = IMG.paper;
  if (!im || !im.width) return;
  const a = fadeIn(t, SC[8] - 0.1, 0.2) * fadeOut(t, SC[9] - 0.2, 0.15);
  // captura ENTERA al principio (contain), luego zoom a la frase
  const zw = 860;
  const zh = (zw * im.height) / im.width;
  const z = easeInOut((t - (T.empresa + 0.2)) / 0.7);
  const scale = lerp(1, 1.72, z);
  const focusY = lerp(0.5, (PAPER_LINE.y0 + PAPER_LINE.y1) / 2, z);
  const boxH = 1000; // ventana visible
  ctx.save();
  ctx.globalAlpha = a;
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 40;
  ctx.fillStyle = "#faf9f5";
  rr(ctx, CX - zw / 2 - 10, 470 - 10, zw + 20, boxH + 20, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  rr(ctx, CX - zw / 2, 470, zw, boxH, 10);
  ctx.clip();
  const fitS = Math.min(zw / im.width, boxH / im.height); // contain: al principio se ve entera
  const s = fitS * scale;
  const dw = im.width * s, dh = im.height * s;
  const dx = CX - dw * lerp(0.5, 0.49, z);
  const top = 470;
  const dy = dh <= boxH ? top + (boxH - dh) / 2 : Math.min(top, Math.max(top + boxH - dh, top + boxH / 2 - dh * focusY));
  ctx.drawImage(im, dx, dy, dw, dh);
  // subrayado amarillo de la frase
  const hl = clamp((t - (T.empresa + 0.9)) / 0.4);
  if (hl > 0) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgba(255,226,60,0.75)";
    ctx.fillRect(dx + dw * 0.2, dy + dh * PAPER_LINE.y0, dw * 0.58 * hl, dh * (PAPER_LINE.y1 - PAPER_LINE.y0));
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.restore();
  chip(ctx, "ANTHROPIC · PERSONA VECTORS · 1 AGO 2025", CX, 445, a * pop(t, SC[8], 0.3), "#1b1b22", "#fff", 26);
  if (t >= T.otros - 0.1) {
    headline(ctx, [["Y CUALQUIERA PUEDE ", "#fff"], ["COMPROBARLO", "#4ff0c0"]], CX, 1560, 56, fadeIn(t, T.otros, 0.15) * a);
  }
};

// 10: un millón al super PAC
const scenePAC = (ctx: Ctx, t: number) => {
  if (!inScene(t, 10 - 1)) return; // escena índice 9 = "Dario donó"
  const s = pop(t, SC[9], 0.35);
  ctx.save();
  ctx.fillStyle = RED;
  ctx.globalAlpha = s > 0 ? 1 : 0;
  ctx.beginPath();
  ctx.arc(CX, 820, 250 * Math.min(1, s), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  photo(ctx, IMG.dario, CX - 230, 590, 460, 460, { circle: true, fx: 0.48, fy: 0.32, zoom: 1.5, gray: 1, a: s > 0 ? 1 : 0 });
  chip(ctx, "DONACIÓN PERSONAL · MAYO 2026", CX, 1110, pop(t, SC[9] + 0.15, 0.3), "#0b0b10", "#fff", 28);
  const k = easeOut((t - T.millon) / 0.8);
  if (t >= T.millon - 0.1) headline(ctx, [[money(1000000 * k), "#4ff0c0"]], CX, 1260, 120, fadeIn(t, T.millon - 0.1, 0.1));
  if (t >= T.pac - 0.1) headline(ctx, [["A UN SUPER PAC", "#fff"]], CX, 1390, 60, fadeIn(t, T.pac - 0.1, 0.15));
  txt(ctx, "FEC · COMITÉ C00830503", CX, 1470, { size: 24, weight: 700, font: MONO, color: "rgba(255,255,255,0.6)", a: fadeIn(t, T.pac, 0.2) });
};

// 11: lobby, Capitolio y tres trimestres
const QS: [string, number][] = [["T1", 1.56], ["T2", 1.97], ["T3", 2.11]];
const sceneLobby = (ctx: Ctx, t: number) => {
  if (!inScene(t, 10)) return;
  const a = fadeIn(t, SC[10] - 0.1, 0.2);
  photo(ctx, IMG.capitol, 70, 520, 940, 500, { fy: 0.5, a, zoom: lerp(1.0, 1.08, clamp((t - SC[10]) / 6)) });
  chip(ctx, "ENE – SEP 2026", CX, 500, pop(t, SC[10], 0.3), "#0b0b10", "#fff", 28);
  // barras
  QS.forEach(([q, v], i) => {
    const t0 = T.cinco - 0.3 + i * 0.22;
    const g = easeOut((t - t0) / 0.5);
    if (g <= 0) return;
    const bx = 250 + i * 290, base = 1330, hgt = v * 120 * g;
    ctx.fillStyle = "#4ff0c0";
    ctx.globalAlpha = 0.9;
    rr(ctx, bx - 60, base - hgt, 120, hgt, 8);
    ctx.fill();
    ctx.globalAlpha = 1;
    txt(ctx, q, bx, base + 30, { size: 28, weight: 700, font: MONO, color: "#cfd6dc" });
    txt(ctx, `${v.toFixed(2).replace(".", ",")} M$`, bx, base - hgt - 28, { size: 30, weight: 800, font: MONO, color: "#fff", a: g });
  });
  const k = easeOut((t - (T.cinco - 0.1)) / 1.0);
  if (t >= T.cinco - 0.2) headline(ctx, [[money(5640000 * k), "#fff"]], CX, 1460, 110, fadeIn(t, T.cinco - 0.2, 0.1));
  txt(ctx, "LDA.GOV · INFORMES LD-2 DE ANTHROPIC", CX, 1545, { size: 24, weight: 700, font: MONO, color: "rgba(255,255,255,0.6)", a: fadeIn(t, T.lobby, 0.2) });
};

// 12: el Congreso deja fuera a los pequeños: ¿a ti o a su empresa?
const sceneProtect = (ctx: Ctx, t: number) => {
  if (!inScene(t, 11)) return;
  const n = 5;
  const gone = easeInOut((t - (T.pequenos + 0.1)) / 0.6);
  for (let i = 0; i < n; i++) {
    const big = i === 2;
    const x = CX + (i - 2) * 190;
    const s = pop(t, SC[11] + i * 0.08, 0.3);
    const a = big ? 1 : 1 - gone;
    aiChip(ctx, x, 800 + (big ? 0 : gone * 120), s * (big ? 0.9 : 0.5), null, big ? "#d97757" : "#4ff0c0", a);
  }
  if (gone > 0.3) chip(ctx, "SOLO QUEDAN LOS GRANDES", CX, 990, fadeIn(t, T.pequenos + 0.4, 0.2), "#0b0b10", ACC, 28);
  const q = fadeIn(t, T.protege - 0.25, 0.12);
  headline(ctx, [["¿A QUIÉN PROTEGE?", "#fff"]], CX, 1210, 96, q);
  const o = fadeIn(t, T.ti - 0.05, 0.1);
  if (o > 0) {
    headline(ctx, [["¿A TI", "#4ff0c0"]], CX, 1350, 92, o);
    headline(ctx, [["O A SU EMPRESA?", RED]], CX, 1465, 92, fadeIn(t, T.empresa2 - 0.15, 0.1));
  }
};

// 13: enséñanos los datos
const sceneData = (ctx: Ctx, t: number) => {
  if (!inScene(t, 12)) return;
  const s = pop(t, SC[12], 0.35);
  ctx.save();
  ctx.translate(CX, 900);
  ctx.rotate(-0.03);
  ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 40;
  ctx.fillStyle = "#efe9dc";
  rr(ctx, -300, -360, 600, 720, 12);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#1b1b22";
  ctx.font = `700 52px ${OSW}`;
  ctx.textAlign = "center";
  ctx.fillText("DATOS DE SEGURIDAD", 0, -270);
  ctx.fillStyle = "#c9c2b2";
  for (let i = 0; i < 6; i++) ctx.fillRect(-230, -170 + i * 70, i % 2 ? 300 : 460, 22);
  ctx.restore();
  if (t >= T.datos) {
    ctx.save();
    ctx.translate(CX, 960);
    const p = pop(t, T.datos + 0.1, 0.3);
    ctx.scale(p, p);
    ctx.fillStyle = "rgba(10,10,16,0.85)";
    ctx.beginPath();
    ctx.arc(0, 0, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    txt(ctx, "?", CX, 965, { size: 200, weight: 700, font: OSW, color: ACC, a: p01(t, T.datos + 0.1) });
  }
};
const p01 = (t: number, t0: number) => clamp((t - t0) / 0.2);

// 14: el interruptor solo demuestra quién manda
const sceneBoss = (ctx: Ctx, t: number) => {
  if (!(inScene(t, 13) || inScene(t, 14))) return;
  const s = pop(t, SC[13], 0.35);
  const offK = clamp((t - (T.manda - 0.05)) / 0.15);
  killSwitch(ctx, CX, 880, s * 1.15, offK, 1 - offK * 0.6);
  // mano del dueño: rótulo de quién tiene el interruptor
  chip(ctx, "ANTHROPIC", CX, 1150, pop(t, T.interruptor + 0.3, 0.3), "#2a140e", "#d97757", 34);
  if (t >= T.manda - 0.1) headline(ctx, [["QUIÉN MANDA.", RED]], CX, 1360, 110, fadeIn(t, T.manda - 0.1, 0.1));
};

const draw = (ctx: Ctx, t: number) => {
  // ciudad: se acerca poco a poco; la alarma tiñe de rojo en los momentos de tensión
  const alarm = Math.max(inScene(t, 3) ? 0.7 : 0, inScene(t, 6) && t > T.copias ? 0.8 : 0, inScene(t, 13) ? 0.5 + 0.5 * clamp((t - T.manda) / 0.2) : 0);
  drawCity(ctx, t, 1 + t * 0.0025, alarm);
  ctx.fillStyle = "rgba(4,5,12,0.42)";
  ctx.fillRect(0, 0, W, H);
  sceneVS(ctx, t);
  sceneSwitch(ctx, t);
  sceneKick(ctx, t);
  sceneRight(ctx, t);
  sceneCopies(ctx, t);
  sceneGuess(ctx, t);
  scenePaper(ctx, t);
  scenePAC(ctx, t);
  sceneLobby(ctx, t);
  sceneProtect(ctx, t);
  sceneData(ctx, t);
  sceneBoss(ctx, t);
  captions(ctx, t);
  txt(ctx, "noticiasde.ia", 70, 200, { size: 30, weight: 800, color: "rgba(255,255,255,0.75)", align: "left" });
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.6)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  const k = clamp((LAST + 1.05 - t) / 0.45);
  if (k < 1) {
    ctx.fillStyle = `rgba(0,0,0,${1 - k})`;
    ctx.fillRect(0, 0, W, H);
  }
};

const useFonts = () => {
  const [handle] = useState(() => delayRender("fuentes"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    Promise.all([
      ...["600", "800", "900"].map((w) => document.fonts.load(`${w} 60px Inter`)),
      ...["500", "700", "800"].map((w) => document.fonts.load(`${w} 60px "JetBrains Mono"`)),
      ...["600", "700"].map((w) => document.fonts.load(`${w} 60px Oswald`, "ÁÉÍÓÚÑ¿?")),
    ])
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};

export const JensenReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useFonts();
  const imgs = useImages();
  useLayoutEffect(() => {
    if (!ready || !imgs || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    draw(ctx, frame / fps);
  }, [frame, fps, ready, imgs]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060f" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio && HAS_AUDIO ? <Audio src={staticFile("mix/jensen-dario.wav")} /> : null}
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const JensenThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useFonts();
  const imgs = useImages();
  useLayoutEffect(() => {
    if (!ready || !imgs || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    drawCity(ctx, 6, 1.05, 0.5);
    ctx.fillStyle = "rgba(4,5,12,0.35)";
    ctx.fillRect(0, 0, W, H);
    photo(ctx, IMG.jensen, 60, 640, 470, 640, { fy: 0.3 });
    photo(ctx, IMG.dario, 550, 640, 470, 640, { fx: 0.48, fy: 0.3, zoom: 1.25 });
    killSwitch(ctx, CX, 1280, 0.85, 0, 1);
    ctx.save();
    ctx.translate(CX, 330);
    ctx.rotate(-0.03);
    ctx.fillStyle = "#7b2cff";
    rr(ctx, -480, -140, 960, 280, 26);
    ctx.fill();
    txt(ctx, "¿QUIÉN APAGA", 0, -55, { size: 96, weight: 900, color: "#ffffff" });
    txt(ctx, "TU IA?", 0, 60, { size: 110, weight: 900, color: ACC });
    ctx.restore();
    ctx.save();
    ctx.translate(CX, 560);
    ctx.rotate(0.02);
    ctx.fillStyle = ACC;
    rr(ctx, -380, -52, 760, 104, 20);
    ctx.fill();
    txt(ctx, "JENSEN VS DARIO", 0, 3, { size: 54, weight: 900, color: "#111", shadow: false });
    ctx.restore();
  }, [ready, imgs]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

// ---------- fondo: Gotham de noche ----------
type Bld = { x: number; w: number; h: number; win: { x: number; y: number; on: number }[]; spire: number };
const makeCity = (seed: number, n: number, minH: number, maxH: number, wmin: number, wmax: number): Bld[] => {
  const r = rng(seed);
  const out: Bld[] = [];
  let x = -120;
  for (let i = 0; i < n && x < W + 200; i++) {
    const w = lerp(wmin, wmax, r());
    const h = lerp(minH, maxH, r() * r() * 0.6 + r() * 0.4);
    const win: Bld["win"] = [];
    for (let yy = 30; yy < h - 20; yy += 34)
      for (let xx = 16; xx < w - 16; xx += 26) if (r() < 0.32) win.push({ x: xx, y: yy, on: r() });
    out.push({ x, w, h, win, spire: r() < 0.25 ? lerp(30, 120, r()) : 0 });
    x += w + lerp(-10, 20, r());
  }
  return out;
};
const FAR = makeCity(7, 40, 300, 760, 70, 150);
const NEAR = makeCity(21, 30, 380, 1000, 110, 220);
const DROPS = (() => {
  const r = rng(99);
  return Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * H, l: lerp(30, 70, r()), v: lerp(1500, 2300, r()) }));
})();

const drawCity = (ctx: Ctx, t: number, zoom: number, alarm: number) => {
  // cielo
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#05060f");
  g.addColorStop(0.55, "#121a3a");
  g.addColorStop(1, "#2a1f3d");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H * 0.75);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.75);
  // luna con halo
  const mx = 830 - t * 2, my = 1230;
  const halo = ctx.createRadialGradient(mx, my, 40, mx, my, 360);
  halo.addColorStop(0, "rgba(255,240,200,0.35)");
  halo.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 360, my - 360, 720, 720);
  ctx.fillStyle = "#f3ead2";
  ctx.beginPath();
  ctx.arc(mx, my, 120, 0, Math.PI * 2);
  ctx.fill();
  // haces de luz
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [bx, ph] of [
    [220, 0],
    [900, 2],
  ] as const) {
    const ang = -Math.PI / 2 + Math.sin(t * 0.35 + ph) * 0.35;
    ctx.save();
    ctx.translate(bx, H * 0.82);
    ctx.rotate(ang + Math.PI / 2);
    const bg = ctx.createLinearGradient(0, 0, 0, -1500);
    bg.addColorStop(0, "rgba(255,230,160,0.16)");
    bg.addColorStop(1, "rgba(255,230,160,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-150, -1500);
    ctx.lineTo(150, -1500);
    ctx.lineTo(14, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // edificios
  const base = H * 0.95;
  const layer = (bs: Bld[], col: string, winCol: string, par: number) => {
    const off = -t * par;
    for (const b of bs) {
      const x = b.x + off;
      ctx.fillStyle = col;
      ctx.fillRect(x, base - b.h, b.w, b.h + 200);
      if (b.spire) {
        ctx.beginPath();
        ctx.moveTo(x + b.w * 0.35, base - b.h);
        ctx.lineTo(x + b.w * 0.5, base - b.h - b.spire);
        ctx.lineTo(x + b.w * 0.65, base - b.h);
        ctx.fill();
      }
      for (const wv of b.win) {
        const flick = wv.on > 0.92 ? 0.5 + 0.5 * Math.sin(t * 6 + wv.on * 40) : 1;
        ctx.fillStyle = winCol;
        ctx.globalAlpha = (0.35 + wv.on * 0.6) * flick;
        ctx.fillRect(x + wv.x, base - b.h + wv.y, 12, 18);
      }
      ctx.globalAlpha = 1;
    }
  };
  layer(FAR, "#151a33", "#ffd98a", 4);
  layer(NEAR, "#0a0c18", alarm > 0 ? `rgb(255,${Math.round(lerp(210, 90, alarm))},${Math.round(lerp(120, 90, alarm))})` : "#ffcf70", 9);
  ctx.restore();
  // niebla baja
  const fog = ctx.createLinearGradient(0, H * 0.7, 0, H);
  fog.addColorStop(0, "rgba(60,50,90,0)");
  fog.addColorStop(1, "rgba(60,50,90,0.45)");
  ctx.fillStyle = fog;
  ctx.fillRect(0, H * 0.7, W, H * 0.3);
  // lluvia
  ctx.strokeStyle = "rgba(190,205,255,0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const d of DROPS) {
    const y = (d.y + t * d.v) % (H + 100) - 50;
    const x = (d.x - t * d.v * 0.18 + W * 4) % W;
    ctx.moveTo(x, y);
    ctx.lineTo(x - d.l * 0.18, y + d.l);
  }
  ctx.stroke();
  // tinte rojo de alarma
  if (alarm > 0) {
    ctx.fillStyle = `rgba(255,40,60,${0.12 * alarm})`;
    ctx.fillRect(0, 0, W, H);
  }
};

// ---------- texto ----------
const txt = (
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  o: { size?: number; weight?: number; font?: string; color?: string; align?: CanvasTextAlign; a?: number; shadow?: boolean } = {}
) => {
  const { size = 40, weight = 800, font = SANS, color = "#fff", align = "center", a = 1, shadow = true } = o;
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  if (shadow) {
    ctx.shadowColor = "rgba(0,0,0,0.8)";
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  ctx.restore();
};
const tw = (ctx: Ctx, s: string, size: number, weight = 800, font = SANS) => {
  ctx.font = `${weight} ${size}px ${font}`;
  return ctx.measureText(s).width;
};

// caja de selección tipo Figma
const figmaBox = (ctx: Ctx, x: number, y: number, w: number, h: number, a: number, col = "#2f8cff") => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = col;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#fff";
  for (const [hx, hy] of [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ]) {
    ctx.fillRect(hx - 7, hy - 7, 14, 14);
    ctx.strokeRect(hx - 7, hy - 7, 14, 14);
  }
  ctx.restore();
};

// chip / etiqueta con punto y línea
const chip = (ctx: Ctx, s: string, x: number, y: number, sc: number, bg: string, fg = "#fff", size = 30) => {
  if (sc <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  const w = tw(ctx, s, size, 800, MONO) + 40;
  const h = size * 1.7;
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = bg;
  rr(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.font = `800 ${size}px ${MONO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = fg;
  ctx.fillText(s, 0, 2);
  ctx.restore();
};

const stamp = (ctx: Ctx, s: string, x: number, y: number, t: number, t0: number, col = RED, rot = -0.08, size = 64) => {
  const p = clamp((t - t0) / 0.2);
  if (p <= 0) return;
  const sc = lerp(2, 1, easeOut(p));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp(p * 1.6);
  ctx.font = `900 ${size}px ${SANS}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(s).width + 56;
  ctx.fillStyle = "rgba(8,8,16,0.82)";
  rr(ctx, -w / 2, -size * 0.75, w, size * 1.5, 10);
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.fillText(s, 0, 4);
  ctx.restore();
};
