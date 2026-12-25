// Reel "Filee: convierte archivos sin subirlos a ninguna web" (2026-12-25). Voz IA (Emilio, calmada).
// Estilo hacker / Gotham (lo pidió Adnan, referencia IG DhSX-22C4ly solo como fuente): animación rápida, cámara que entra
// con golpe en cada escena. Música: Matryoshka (estilo hacker, ver tools/reels/mix_filee-conversor-local.py).
// Clips reales del vídeo oficial de filee.sh (rueda de formatos y Limpiar) en capa HTML entre dos lienzos.
// Utilidades, ciudad y subtítulos copiados de src/reels/jensen. Todo se ancla a timing.json.
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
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
  dni: A("dni"),
  viajar: A("viajar"),
  servidor: A("servidor"),
  conoces: A("conoces"),
  solo: A("solo"),
  pasarlo: A("pasarlo"),
  pdf: A("pdf"),
  el: A("el"),
  fbi: A("fbi"),
  marzo: A("marzo"),
  algunas: A("algunas"),
  convertir: A("convertir"),
  falsas: A("falsas"),
  te: A("te"),
  programa: A("programa"),
  contrasenas: A("contrasenas"),
  datos: A("datos"),
  banco: A("banco"),
  asi: A("asi"),
  usa: A("usa"),
  filee: A("filee"),
  es: A("es"),
  codigo: A("codigo"),
  convierte: A("convierte"),
  dentro: A("dentro"),
  ordenador: A("ordenador"),
  sin: A("sin"),
  internet: A("internet"),
  mantienes: A("mantienes"),
  control: A("control"),
  arrastras: A("arrastras"),
  rueda: A("rueda"),
  lo: A("lo"),
  word: A("word"),
  listo: A("listo"),
  pero: A("pero"),
  limpiar: A("limpiar"),
  correos: A("correos"),
  telefonos: A("telefonos"),
  tarjetas: A("tarjetas"),
  nada: A("nada"),
  ordenador2: A("ordenador", 2),
  mandaselo: A("mandaselo"),
  dni2: A("dni", 2),
  sigueme: A("sigueme"),
};
// escenas: 0 gancho, 1 web pdf, 2 fbi, 3 malware, 4 filee, 5 local, 6 ctrl+rueda real, 7 word, 8 limpiar, 9 nada sale, 10 mándaselo, 11 cierre
const SC = [0, T.solo - 0.1, T.el, T.te, T.asi, T.es, T.mantienes, T.lo, T.pero, T.nada - 0.12, T.mandaselo, T.sigueme, END + 1];
const inScene = (t: number, i: number) => t >= SC[i] && t < SC[i + 1];
const sceneT = (t: number, i: number) => t - SC[i];
export const CLIP_RUEDA = { from: T.arrastras - 0.25, to: T.lo };
export const CLIP_LIMPIAR = { from: T.pero, to: T.nada - 0.12 };

// ---------- imágenes ----------
const IMG: Record<string, HTMLImageElement> = {};
const SRC: Record<string, string> = { banner: "filee/banner.jpg", ghA: "filee/github_a.png", ghB: "filee/github_b.png" };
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
// imagen entera (contain), nunca recortada
const fit = (ctx: Ctx, im: HTMLImageElement, cx: number, cy: number, maxW: number, maxH: number, a = 1, r = 18) => {
  if (!im || !im.width || a <= 0) return { w: 0, h: 0 };
  const s = Math.min(maxW / im.width, maxH / im.height);
  const w = im.width * s, h = im.height * s;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 40;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, r);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.clip();
  ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
  return { w, h };
};

// ---------- cámara: entra con golpe y nunca se queda quieta ----------
const ENTER: [number, number, number][] = [
  // dx, dy, escala de entrada por escena
  [0, 0, 1.04], [900, 0, 1], [0, -900, 1], [-900, 0, 1], [0, 0, 1.6], [900, 0, 1], [0, 900, 1], [0, 0, 0.6], [-900, 0, 1], [0, 0, 1.4], [900, 0, 1], [0, 0, 1.3],
];
const sceneIndex = (t: number) => {
  for (let i = SC.length - 2; i >= 0; i--) if (t >= SC[i]) return i;
  return 0;
};
export const camera = (t: number) => {
  const i = sceneIndex(t);
  const st = t - SC[i];
  const k = easeOut(clamp(st / 0.28));
  const [dx, dy, s0] = ENTER[i % ENTER.length];
  const push = 1 + st * 0.035; // empuje lento
  const drift = Math.sin(t * 1.7) * 8;
  const shake = st < 0.18 ? (1 - st / 0.18) * 14 : 0;
  return {
    x: lerp(dx, 0, k) + drift + Math.sin(t * 90) * shake,
    y: lerp(dy, 0, k) + Math.cos(t * 1.3) * 6 + Math.cos(t * 77) * shake,
    s: lerp(s0, 1, k) * push,
    rot: Math.sin(t * 0.9) * 0.006 + (1 - k) * (i % 2 ? 0.04 : -0.04),
  };
};
const withCam = (ctx: Ctx, t: number, f: () => void) => {
  const c = camera(t);
  ctx.save();
  ctx.translate(W / 2 + c.x, MIDY + c.y);
  ctx.rotate(c.rot);
  ctx.scale(c.s, c.s);
  ctx.translate(-W / 2, -MIDY);
  f();
  ctx.restore();
};

// ---------- piezas dibujadas ----------
const CX = W / 2;
const MIDY = 960;
const PURP = "#7f77dd"; // morado de Filee

// DNI ilustrado (ficticio)
const idCard = (ctx: Ctx, x: number, y: number, s: number, rot = 0, a = 1, bad = 0) => {
  if (s <= 0 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.shadowColor = bad > 0 ? `rgba(255,40,60,${0.8 * bad})` : "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 40;
  const g = ctx.createLinearGradient(-200, -125, 200, 125);
  g.addColorStop(0, "#e9eef6");
  g.addColorStop(1, "#c7d3e6");
  ctx.fillStyle = g;
  rr(ctx, -200, -125, 400, 250, 22);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#c8102e";
  rr(ctx, -200, -125, 400, 46, 22);
  ctx.fill();
  ctx.fillRect(-200, -100, 400, 21);
  txt(ctx, "DOCUMENTO DE IDENTIDAD", 0, -102, { size: 22, weight: 900, color: "#fff", shadow: false });
  // foto
  ctx.fillStyle = "#8a97ad";
  rr(ctx, -176, -60, 120, 150, 10);
  ctx.fill();
  ctx.fillStyle = "#e9eef6";
  ctx.beginPath();
  ctx.arc(-116, -12, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-116, 72, 48, 36, 0, Math.PI, 0);
  ctx.fill();
  // datos (en barras)
  ctx.fillStyle = "#56637a";
  for (let k = 0; k < 5; k++) {
    ctx.globalAlpha = a * 0.7;
    rr(ctx, -30, -50 + k * 30, [180, 140, 200, 120, 160][k], 12, 6);
    ctx.fill();
  }
  ctx.globalAlpha = a;
  txt(ctx, "12345678-Z", 60, 100, { size: 24, weight: 800, font: MONO, color: "#2b3446", shadow: false });
  if (bad > 0) {
    ctx.strokeStyle = `rgba(255,60,70,${bad})`;
    ctx.lineWidth = 6;
    rr(ctx, -200, -125, 400, 250, 22);
    ctx.stroke();
  }
  ctx.restore();
};

// portátil visto de frente
const laptop = (ctx: Ctx, x: number, y: number, s: number, screen: (ctx: Ctx) => void, a = 1) => {
  if (s <= 0 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 50;
  ctx.fillStyle = "#2a2f3a";
  rr(ctx, -300, -200, 600, 380, 24);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0b0f1a";
  rr(ctx, -280, -182, 560, 344, 12);
  ctx.fill();
  ctx.save();
  rr(ctx, -280, -182, 560, 344, 12);
  ctx.clip();
  screen(ctx);
  ctx.restore();
  // base
  const bg = ctx.createLinearGradient(0, 180, 0, 230);
  bg.addColorStop(0, "#8c93a3");
  bg.addColorStop(1, "#4a505d");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-360, 186);
  ctx.lineTo(360, 186);
  ctx.lineTo(330, 226);
  ctx.lineTo(-330, 226);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// rack de servidores desconocido
const serverRack = (ctx: Ctx, x: number, y: number, s: number, t: number, evil: number, a = 1) => {
  if (s <= 0 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.shadowColor = `rgba(255,40,60,${0.5 * evil})`;
  ctx.shadowBlur = 60;
  ctx.fillStyle = "#141824";
  rr(ctx, -150, -270, 300, 540, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  for (let k = 0; k < 7; k++) {
    const yy = -240 + k * 72;
    ctx.fillStyle = "#1f2535";
    rr(ctx, -128, yy, 256, 56, 8);
    ctx.fill();
    for (let l = 0; l < 4; l++) {
      const on = Math.sin(t * (9 + k) + l * 2.1 + k) > -0.2;
      ctx.fillStyle = on ? (evil > 0.5 && l === 0 ? RED : GRN) : "#2c3346";
      ctx.beginPath();
      ctx.arc(-100 + l * 22, yy + 28, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#0d1018";
    rr(ctx, 10, yy + 18, 100, 20, 4);
    ctx.fill();
  }
  ctx.restore();
  if (evil > 0) txt(ctx, "?", x, y - 300 * s, { size: 120 * s, weight: 900, color: RED, a: a * evil });
};

// cable de datos con paquetes que viajan
const dataCable = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, t: number, a = 1, col = RED, cut = 0) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 160;
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 8;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();
  if (cut <= 0) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.setLineDash([26, 30]);
    ctx.lineDashOffset = -t * 600;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
  } else {
    // corte en el centro
    ctx.setLineDash([]);
    ctx.fillStyle = "#05060f";
    ctx.beginPath();
    ctx.arc(mx, (y0 + y1) / 2 - 80, 34 * cut, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = RED;
    ctx.lineWidth = 10;
    const cx2 = mx, cy2 = (y0 + y1) / 2 - 80, q = 18 * cut;
    ctx.beginPath();
    ctx.moveTo(cx2 - q, cy2 - q);
    ctx.lineTo(cx2 + q, cy2 + q);
    ctx.moveTo(cx2 + q, cy2 - q);
    ctx.lineTo(cx2 - q, cy2 + q);
    ctx.stroke();
  }
  ctx.restore();
};
const qpt = (x0: number, y0: number, x1: number, y1: number, p: number) => {
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 160;
  const u = 1 - p;
  return [u * u * x0 + 2 * u * p * mx + p * p * x1, u * u * y0 + 2 * u * p * my + p * p * y1];
};

// ventana de navegador
const browser = (ctx: Ctx, x: number, y: number, w: number, h: number, url: string, a = 1, danger = 0) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.shadowColor = danger > 0 ? `rgba(255,40,60,${0.7 * danger})` : "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 40;
  ctx.fillStyle = "#f4f5f8";
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#dfe2ea";
  rr(ctx, x, y, w, 58, 16);
  ctx.fill();
  ctx.fillRect(x, y + 40, w, 18);
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = ["#ff5f57", "#febc2e", "#28c840"][k];
    ctx.beginPath();
    ctx.arc(x + 26 + k * 24, y + 29, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#fff";
  rr(ctx, x + 110, y + 12, w - 130, 34, 17);
  ctx.fill();
  ctx.font = `600 ${Math.min(22, w / 22)}px ${MONO}`;
  ctx.fillStyle = "#58607a";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(url, x + 128, y + 30);
  if (danger > 0) {
    ctx.strokeStyle = `rgba(255,60,70,${danger})`;
    ctx.lineWidth = 6;
    rr(ctx, x, y, w, h, 16);
    ctx.stroke();
  }
  ctx.restore();
};

const cursor = (ctx: Ctx, x: number, y: number, s = 1, press = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * (1 - press * 0.15), s * (1 - press * 0.15));
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 52);
  ctx.lineTo(13, 40);
  ctx.lineTo(24, 64);
  ctx.lineTo(33, 60);
  ctx.lineTo(22, 37);
  ctx.lineTo(39, 37);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

// icono de archivo con etiqueta
const fileIcon = (ctx: Ctx, x: number, y: number, s: number, label: string, col: string, name?: string, a = 1) => {
  if (s <= 0 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(-60, -80);
  ctx.lineTo(30, -80);
  ctx.lineTo(60, -50);
  ctx.lineTo(60, 80);
  ctx.lineTo(-60, 80);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#dde2ee";
  ctx.beginPath();
  ctx.moveTo(30, -80);
  ctx.lineTo(30, -50);
  ctx.lineTo(60, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c9cfdd";
  for (let k = 0; k < 4; k++) ctx.fillRect(-40, -40 + k * 20, 80 - (k % 2) * 24, 8);
  ctx.fillStyle = col;
  rr(ctx, -70, 30, tw(ctx, label, 26, 900) + 24, 38, 8);
  ctx.fill();
  txt(ctx, label, -58, 50, { size: 26, weight: 900, color: "#fff", align: "left", shadow: false });
  if (name) txt(ctx, name, 0, 118, { size: 30, weight: 700, color: "#fff" });
  ctx.restore();
};

const progress = (ctx: Ctx, x: number, y: number, w: number, p: number, col: string, label: string, a = 1) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = "#e4e7ef";
  rr(ctx, x, y, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = col;
  rr(ctx, x, y, Math.max(22, w * p), 22, 11);
  ctx.fill();
  ctx.font = `700 26px ${MONO}`;
  ctx.fillStyle = "#3a4256";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, y + 56);
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(p * 100)}%`, x + w, y + 56);
  ctx.restore();
};

// ---------- escenas ----------
const LAP = { x: 330, y: 1330 };
const SRV = { x: 800, y: 860 };

// 0: el DNI sale del portátil hacia un servidor desconocido
const sceneHook = (ctx: Ctx, t: number) => {
  if (!inScene(t, 0)) return;
  laptop(ctx, LAP.x, LAP.y, 0.74, (c) => {
    c.fillStyle = "#101a2e";
    c.fillRect(-280, -182, 560, 344);
    txt(c, "subiendo dni.jpg…", 0, -60, { size: 34, weight: 800, font: MONO, color: "#fff" });
    progress(c, -220, 0, 440, clamp(0.35 + t * 0.25), RED, "convertir-gratis.xyz");
  });
  serverRack(ctx, SRV.x, SRV.y, 0.85 + 0.05 * pop(t, T.servidor, 0.3), t, clamp((t - T.servidor) / 0.3));
  dataCable(ctx, LAP.x + 120, LAP.y - 140, SRV.x - 90, SRV.y + 40, t, 1);
  // el DNI viaja por el cable (en el fotograma 0 ya está a medio camino)
  const p = clamp(0.32 + (t / (T.conoces + 0.3)) * 0.68);
  const [px, py] = qpt(LAP.x + 120, LAP.y - 140, SRV.x - 90, SRV.y + 40, easeInOut(p));
  idCard(ctx, px, py - 40, lerp(0.9, 0.5, p), lerp(-0.18, 0.12, p), 1, clamp((t - T.servidor) / 0.3));
  if (t > T.conoces) stamp(ctx, "DESTINO: ???", SRV.x - 40, SRV.y + 390, t, T.conoces, RED, -0.06, 50);
};

// 1: solo querías pasarlo a PDF
const sceneWeb = (ctx: Ctx, t: number) => {
  if (!inScene(t, 1)) return;
  const x = 90, y = 640, w = 900, h = 640;
  browser(ctx, x, y, w, h, "convertir-pdf-gratis.xyz", 1, clamp((t - T.pdf - 0.2) / 0.3));
  txt(ctx, "Convierte tu archivo a PDF", CX, y + 150, { size: 50, weight: 900, color: "#1d2130", shadow: false });
  txt(ctx, "Rápido · Sin registro", CX, y + 210, { size: 30, weight: 600, color: "#6a7287", shadow: false });
  fileIcon(ctx, CX - 250, y + 380, 0.8, "JPG", "#d9822b", undefined);
  txt(ctx, "dni.jpg", CX - 250, y + 490, { size: 30, weight: 700, color: "#1d2130", shadow: false });
  const press = clamp(1 - Math.abs(t - T.pasarlo) / 0.12);
  ctx.save();
  ctx.translate(CX + 150, y + 380);
  ctx.scale(1 - press * 0.06, 1 - press * 0.06);
  ctx.fillStyle = "#e5304a";
  rr(ctx, -190, -55, 380, 110, 20);
  ctx.fill();
  txt(ctx, "CONVERTIR", 0, 2, { size: 48, weight: 900, color: "#fff", shadow: false });
  ctx.restore();
  const k = easeInOut(clamp((t - SC[1]) / 0.45));
  cursor(ctx, lerp(CX + 420, CX + 170, k), lerp(y + 620, y + 395, k), 1.2, press);
  if (t > T.pasarlo) progress(ctx, x + 90, y + 520, w - 180, clamp((t - T.pasarlo) / 1.0), RED, "subiendo a su servidor…");
};

// 2: el FBI avisó: algunas webs son falsas
const SITES = ["pdf-gratis.xyz", "convertir-ya.net", "word2pdf.online", "freepdf.top", "jpg-a-pdf.site", "conversor.click"];
const FAKE = new Set([0, 3, 4]);
const sceneFBI = (ctx: Ctx, t: number) => {
  if (!inScene(t, 2)) return;
  const st = sceneT(t, 2);
  // cuadrícula de webs que van entrando
  SITES.forEach((s, k) => {
    const col = k % 2, row = Math.floor(k / 2);
    const x = 70 + col * 480, y = 760 + row * 300;
    const tIn = T.algunas - 0.2 + k * 0.1;
    const a = fadeIn(t, tIn, 0.15);
    const bad = FAKE.has(k) ? clamp((t - T.falsas) / 0.12) : 0;
    const dy = (1 - easeOut(clamp((t - tIn) / 0.25))) * 80;
    browser(ctx, x, y + dy, 460, 250, s, a, bad);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = "#c9cfdd";
      rr(ctx, x + 30, y + dy + 90, 250, 22, 6);
      ctx.fill();
      rr(ctx, x + 30, y + dy + 130, 180, 22, 6);
      ctx.fill();
      ctx.fillStyle = "#3d7bfd";
      rr(ctx, x + 30, y + dy + 180, 160, 44, 10);
      ctx.fill();
      ctx.restore();
    }
    if (bad > 0) stamp(ctx, "FALSA", x + 330, y + dy + 160, t, T.falsas + k * 0.04, RED, -0.12, 52);
  });
  // sello del FBI: entra con la palabra
  const fa = t < T.algunas - 0.2 ? 1 : clamp(1 - (t - (T.algunas - 0.2)) / 0.2) * 0 + 1;
  const sy = t < T.algunas - 0.2 ? 960 : lerp(960, 600, easeOut(clamp((t - (T.algunas - 0.2)) / 0.3)));
  const ss = t < T.algunas - 0.2 ? 1 : lerp(1, 0.62, easeOut(clamp((t - (T.algunas - 0.2)) / 0.3)));
  if (st >= 0) {
    ctx.save();
    ctx.translate(CX, sy);
    ctx.scale(ss, ss);
    stamp(ctx, "AVISO DEL FBI", 0, -60, t, T.fbi - 0.05, RED, -0.05, 96);
    stamp(ctx, "MARZO 2025", 0, 90, t, T.marzo, YEL, 0.03, 70);
    ctx.restore();
  }
  void fa;
};

// 3: te meten un programa que roba contraseñas y datos del banco
const sceneMalware = (ctx: Ctx, t: number) => {
  if (!inScene(t, 3)) return;
  // terminal
  const x = 80, y = 620, w = 920, h = 560;
  ctx.save();
  ctx.shadowColor = "rgba(255,40,60,0.45)";
  ctx.shadowBlur = 50;
  ctx.fillStyle = "#0c0f17";
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#1b202c";
  rr(ctx, x, y, w, 54, 18);
  ctx.fill();
  ctx.fillRect(x, y + 36, w, 18);
  txt(ctx, "documento_convertido.exe", CX, y + 28, { size: 26, weight: 700, font: MONO, color: "#c9cfdd", shadow: false });
  const lines: [number, string, string][] = [
    [T.te - 0.05, "> ejecutando documento_convertido.exe", "#c9cfdd"],
    [T.programa, "> instalando servicio oculto…  OK", GRN],
    [T.contrasenas, "> leyendo contraseñas del navegador", RED],
    [T.contrasenas + 0.35, "  gmail.com     ••••••••••", RED],
    [T.datos, "> buscando datos del banco", RED],
    [T.banco, "> enviando a 185.23.xx.xx …", YEL],
  ];
  lines.forEach(([t0, s, col], k) => {
    if (t < t0) return;
    const n = Math.floor(clamp((t - t0) / 0.3) * s.length);
    ctx.font = `700 30px ${MONO}`;
    ctx.fillStyle = col;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(s.slice(0, n) + (n < s.length && Math.floor(t * 8) % 2 ? "█" : ""), x + 36, y + 110 + k * 70);
  });
  // tarjeta y candado que salen volando
  const fly = (t0: number, kind: "card" | "lock", x0: number) => {
    const p = clamp((t - t0) / 0.7);
    if (p <= 0) return;
    const xx = lerp(x0, x0 + 240, easeOut(p)), yy = lerp(y + h - 40, y + h + 250, easeOut(p));
    ctx.save();
    ctx.translate(xx, yy);
    ctx.rotate(lerp(0, 0.35, p));
    if (kind === "card") {
      const g = ctx.createLinearGradient(-130, -80, 130, 80);
      g.addColorStop(0, "#ffd23f");
      g.addColorStop(1, "#d39a1a");
      ctx.fillStyle = g;
      rr(ctx, -130, -82, 260, 164, 16);
      ctx.fill();
      ctx.fillStyle = "#5b4300";
      rr(ctx, -100, -40, 50, 38, 6);
      ctx.fill();
      txt(ctx, "•••• 4821", 10, 40, { size: 30, weight: 800, font: MONO, color: "#3a2a00", shadow: false });
    } else {
      ctx.strokeStyle = "#e6e9f2";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(0, -40, 46, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = RED;
      rr(ctx, -70, -40, 140, 110, 16);
      ctx.fill();
      txt(ctx, "***", 0, 15, { size: 44, weight: 900, color: "#fff", shadow: false });
    }
    ctx.restore();
  };
  fly(T.contrasenas, "lock", 200);
  fly(T.banco - 0.1, "card", 560);
};

// 4: así que usa esto: Filee (banner real)
const sceneFilee = (ctx: Ctx, t: number) => {
  if (!inScene(t, 4)) return;
  const st = sceneT(t, 4);
  const a = fadeIn(t, T.usa - 0.1, 0.12);
  const s = lerp(1.25, 1, easeOut(clamp((t - (T.usa - 0.1)) / 0.4)));
  ctx.save();
  ctx.translate(CX, MIDY);
  ctx.scale(s, s);
  const r = fit(ctx, IMG.banner, 0, 0, 980, 700, a);
  // barrido de escáner
  if (a > 0 && st < 1.4) {
    const yy = lerp(-r.h / 2, r.h / 2, clamp((t - (T.usa - 0.1)) / 0.6));
    ctx.fillStyle = "rgba(127,119,221,0.55)";
    ctx.fillRect(-r.w / 2, yy - 3, r.w, 6);
  }
  ctx.restore();
  if (t > T.filee) chip(ctx, "CÓDIGO ABIERTO · MIT", CX, MIDY + 330, pop(t, T.filee, 0.3), PURP, "#fff", 34);
  // antes de "usa", corte en negro con ruido
  if (t < T.usa - 0.1) {
    const r2 = rng(Math.floor(t * 30));
    for (let k = 0; k < 18; k++) {
      ctx.fillStyle = `rgba(255,255,255,${0.04 + r2() * 0.08})`;
      ctx.fillRect(0, r2() * H, W, 2 + r2() * 10);
    }
  }
};

// 5: código abierto, dentro de tu ordenador, sin internet
const sceneLocal = (ctx: Ctx, t: number) => {
  if (!inScene(t, 5)) return;
  // cabecera real de GitHub
  const ga = t < T.convierte + 0.1 ? 1 : clamp(1 - (t - (T.convierte + 0.1)) / 0.2);
  if (ga > 0) {
    const ra = fit(ctx, IMG.ghA, CX, MIDY - 170, 980, 400, ga, 12);
    const kb = easeOut(clamp((t - (T.codigo - 0.1)) / 0.25));
    const rb = fit(ctx, IMG.ghB, CX, lerp(MIDY + 300, MIDY + 150, kb), 900, 200, ga * kb, 12);
    // caja sobre "Star 39.3k" (último ~29 % de la imagen)
    if (t > T.codigo) figmaBox(ctx, CX + rb.w / 2 - rb.w * 0.3, MIDY + 150 - rb.h / 2 - 6, rb.w * 0.3, rb.h + 12, fadeIn(t, T.codigo + 0.15, 0.12) * ga);
    if (t > T.codigo) chip(ctx, "39.000 ESTRELLAS", CX, MIDY + 330, pop(t, T.codigo + 0.2, 0.3) * ga, YEL, "#111", 40);
    void ra;
  }
  if (t < T.convierte + 0.3) return;
  // el portátil con el archivo dentro (entra cuando ya se ha ido GitHub)
  const s = pop(t, T.convierte + 0.3, 0.3);
  laptop(ctx, CX, MIDY + 40, 1.15 * s, (c) => {
    c.fillStyle = "#14122a";
    c.fillRect(-280, -182, 560, 344);
    c.save();
    c.translate(0, -10);
    c.rotate(Math.sin(t * 3) * 0.08);
    fileIcon(c, -90, -10, 0.65, "PDF", "#e5304a");
    c.restore();
    txt(c, "→", 10, -10, { size: 60, weight: 900, color: "#fff" });
    fileIcon(c, 110, -10, 0.65 * clamp((t - T.dentro) / 0.2), "DOCX", "#2b5cd6");
    txt(c, "0 archivos subidos", 0, 120, { size: 30, weight: 800, font: MONO, color: GRN });
  });
  // wifi tachado
  if (t > T.sin - 0.05) {
    const p = pop(t, T.sin - 0.05, 0.3);
    ctx.save();
    ctx.translate(CX, MIDY - 400);
    ctx.scale(p, p);
    ctx.strokeStyle = "#e6e9f2";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    for (const rr2 of [40, 90, 140]) {
      ctx.beginPath();
      ctx.arc(0, 60, rr2, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
    }
    ctx.fillStyle = "#e6e9f2";
    ctx.beginPath();
    ctx.arc(0, 60, 14, 0, Math.PI * 2);
    ctx.fill();
    const cut = clamp((t - T.internet) / 0.15);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-130, -70);
    ctx.lineTo(lerp(-130, 130, cut), lerp(-70, 110, cut));
    ctx.stroke();
    ctx.restore();
    if (t > T.internet) chip(ctx, "SIN INTERNET", CX, MIDY - 170, pop(t, T.internet, 0.25), RED, "#fff", 34);
  }
};

// 6: Ctrl (dibujado) y luego el vídeo real de Filee (capa HTML)
const sceneCtrl = (ctx: Ctx, t: number) => {
  if (!inScene(t, 6)) return;
  if (t >= CLIP_RUEDA.from) {
    chip(ctx, "Filee en acción (vídeo oficial)", CX, 1480, fadeIn(t, CLIP_RUEDA.from, 0.2), "#1b1a33", "#cfcaff", 28);
    // la tecla pequeña sigue pulsada abajo
    keyCap(ctx, CX, 1640, 0.5, 1, "Ctrl");
    return;
  }
  const press = clamp((t - T.control) / 0.12);
  keyCap(ctx, CX, MIDY, pop(t, SC[6], 0.3) * 1.6, press, "Ctrl");
  if (t > T.control) txt(ctx, "mantener", CX, MIDY + 260, { size: 44, weight: 800, font: MONO, color: "#cfcaff", a: fadeIn(t, T.control, 0.15) });
};
const keyCap = (ctx: Ctx, x: number, y: number, s: number, press: number, label: string) => {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const d = 26 * (1 - press) + 6;
  ctx.fillStyle = "#1a1c26";
  rr(ctx, -150, -100 + 26, 300, 200, 30);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -100, 0, 100);
  g.addColorStop(0, "#4a4f62");
  g.addColorStop(1, "#2b2f3d");
  ctx.fillStyle = g;
  rr(ctx, -150, -100 + 26 - d, 300, 200, 30);
  ctx.fill();
  ctx.strokeStyle = press > 0.5 ? PURP : "rgba(255,255,255,0.15)";
  ctx.lineWidth = 5;
  ctx.stroke();
  txt(ctx, label, 0, 26 - d, { size: 84, weight: 800, color: "#fff", shadow: false });
  ctx.restore();
};

// 7: lo sueltas en Word. Listo. (rueda redibujada, como la de Filee)
const SLICES = ["DOCX", "XLSX", "PPTX", "PNG", "JPG", "TXT", "HWPX", "PDF/A"];
const sceneWord = (ctx: Ctx, t: number) => {
  if (!inScene(t, 7)) return;
  const st = sceneT(t, 7);
  const R0 = 120, R1 = 330;
  const cy = MIDY + 40;
  const open = easeOut(clamp(st / 0.25));
  const drop = clamp((t - T.word) / 0.18);
  const done = t >= T.listo - 0.05;
  txt(ctx, "Ilustración", 90, 1500, { size: 26, weight: 600, color: "rgba(255,255,255,0.55)", align: "left" });
  if (!done) {
    ctx.save();
    ctx.translate(CX, cy);
    ctx.scale(open, open);
    SLICES.forEach((s, k) => {
      const a0 = -Math.PI / 2 - Math.PI / 8 + (k * Math.PI) / 4 + 0.02;
      const a1 = a0 + Math.PI / 4 - 0.04;
      const hot = k === 0 && t > T.word - 0.35;
      ctx.fillStyle = hot ? PURP : "rgba(244,244,250,0.96)";
      ctx.beginPath();
      ctx.arc(0, 0, hot ? R1 + 20 : R1, a0, a1);
      ctx.arc(0, 0, R0, a1, a0, true);
      ctx.closePath();
      ctx.fill();
      const am = (a0 + a1) / 2;
      txt(ctx, s, Math.cos(am) * 228, Math.sin(am) * 228, { size: 38, weight: 800, color: hot ? "#fff" : "#2a2d3a", shadow: false });
    });
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(0, 0, R0 - 12, 0, Math.PI * 2);
    ctx.fill();
    txt(ctx, "1 PDF", 0, -8, { size: 40, weight: 900, color: "#1d2130", shadow: false });
    txt(ctx, "dni.pdf", 0, 36, { size: 24, weight: 600, color: "#6a7287", shadow: false });
    ctx.restore();
    // archivo arrastrado hacia DOCX
    const k = easeInOut(clamp(st / Math.max(0.3, T.word - SC[7])));
    const fx = lerp(CX + 300, CX, k), fy = lerp(cy + 420, cy - 240, k);
    fileIcon(ctx, fx, fy + drop * 40, 0.7 * (1 - drop), "PDF", "#e5304a");
    cursor(ctx, fx + 20, fy + 20, 1.2);
  } else {
    const p = pop(t, T.listo - 0.05, 0.3);
    fileIcon(ctx, CX - 200, cy, 1.1, "PDF", "#e5304a", "dni.pdf");
    fileIcon(ctx, CX + 200, cy, 1.1 * p, "DOCX", "#2b5cd6", "dni.docx");
    ctx.save();
    ctx.translate(CX, cy - 280);
    ctx.scale(p, p);
    ctx.fillStyle = "#22b45a";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-34, 2);
    ctx.lineTo(-8, 28);
    ctx.lineTo(38, -24);
    ctx.stroke();
    ctx.restore();
    txt(ctx, "junto al original", CX, cy + 260, { size: 40, weight: 800, font: MONO, color: "#cfcaff", a: fadeIn(t, T.listo + 0.1, 0.2) });
  }
};

// 8: botón Limpiar (vídeo real en capa HTML) + rótulos
const sceneClean = (ctx: Ctx, t: number) => {
  if (!inScene(t, 8)) return;
  chip(ctx, "Limpiar · vídeo oficial de Filee", CX, 640, pop(t, T.limpiar - 0.1, 0.3), "#1b1a33", "#cfcaff", 30);
  const items: [number, string][] = [[T.correos, "CORREOS"], [T.telefonos, "TELÉFONOS"], [T.tarjetas, "TARJETAS"]];
  items.forEach(([t0, s], k) => {
    if (t < t0) return;
    ctx.save();
    const p = pop(t, t0, 0.25);
    ctx.translate(CX + (k - 1) * 320, 1400);
    ctx.scale(p, p);
    ctx.fillStyle = "#0b0b0f";
    rr(ctx, -145, -46, 290, 92, 10);
    ctx.fill();
    txt(ctx, s, 0, 2, { size: 38, weight: 900, color: "#fff", shadow: false });
    ctx.restore();
  });
  if (t > T.tarjetas + 0.5) chip(ctx, "y le quita los metadatos", CX, 1530, pop(t, T.tarjetas + 0.5, 0.3), PURP, "#fff", 30);
};

// 9: y nada sale de tu ordenador (vuelve la escena del gancho, al revés)
const sceneNothing = (ctx: Ctx, t: number) => {
  if (!inScene(t, 9)) return;
  const st = sceneT(t, 9);
  serverRack(ctx, SRV.x, SRV.y, 0.85, t * 0.2, 0, 0.35);
  dataCable(ctx, LAP.x + 120, LAP.y - 140, SRV.x - 90, SRV.y + 40, t, 0.8, RED, pop(t, T.nada, 0.25));
  laptop(ctx, LAP.x + 40, LAP.y - 20, 0.95, (c) => {
    c.fillStyle = "#101a2e";
    c.fillRect(-280, -182, 560, 344);
    idCard(c, 0, -20, 0.8, 0, 1, 0);
  });
  // candado sobre el portátil
  const p = pop(t, T.ordenador2, 0.3);
  if (p > 0) {
    ctx.save();
    ctx.translate(LAP.x + 40, LAP.y - 380);
    ctx.scale(p, p);
    ctx.strokeStyle = "#e6e9f2";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(0, -40, 50, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#22b45a";
    rr(ctx, -80, -40, 160, 120, 18);
    ctx.fill();
    ctx.restore();
  }
  void st;
};

// 10: mándaselo a quien sube el DNI a cualquier web
const sceneShare = (ctx: Ctx, t: number) => {
  if (!inScene(t, 10)) return;
  const st = sceneT(t, 10);
  // móvil
  const s = pop(t, SC[10], 0.3);
  ctx.save();
  ctx.translate(CX, MIDY + 60);
  ctx.scale(s, s);
  ctx.fillStyle = "#11131c";
  rr(ctx, -250, -480, 500, 960, 60);
  ctx.fill();
  ctx.fillStyle = "#1d2130";
  rr(ctx, -228, -458, 456, 916, 46);
  ctx.fill();
  txt(ctx, "Ese amigo", 0, -390, { size: 40, weight: 800, color: "#fff", shadow: false });
  // burbuja: el amigo subiendo el DNI
  ctx.fillStyle = "#2b3044";
  rr(ctx, -200, -320, 340, 110, 26);
  ctx.fill();
  txt(ctx, "te paso mi DNI", -30, -280, { size: 30, weight: 600, color: "#fff", shadow: false });
  txt(ctx, "lo subí a una web", -30, -240, { size: 26, weight: 600, color: "#aab", shadow: false });
  // tarjeta del reel enviada
  const k = easeOut(clamp((t - (T.dni2 - 0.2)) / 0.35));
  if (k > 0) {
    ctx.save();
    ctx.translate(lerp(40, 40, k), lerp(200, -40, k));
    ctx.globalAlpha = k;
    ctx.fillStyle = PURP;
    rr(ctx, -130, -150, 300, 300, 26);
    ctx.fill();
    txt(ctx, "Filee", 20, -40, { size: 54, weight: 900, color: "#fff", shadow: false });
    txt(ctx, "convierte sin subir", 20, 20, { size: 30, weight: 700, color: "#fff", shadow: false });
    txt(ctx, "nada", 20, 60, { size: 30, weight: 700, color: "#fff", shadow: false });
    ctx.restore();
  }
  // botón enviar
  ctx.fillStyle = "#2f8cff";
  ctx.beginPath();
  ctx.arc(170, 380, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(150, 355);
  ctx.lineTo(198, 380);
  ctx.lineTo(150, 405);
  ctx.lineTo(160, 380);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const pr = clamp(1 - Math.abs(t - (T.dni2 - 0.25)) / 0.12);
  const kk = easeInOut(clamp(st / 0.6));
  cursor(ctx, lerp(CX + 420, CX + 180, kk), lerp(MIDY + 700, MIDY + 450, kk), 1.2, pr);
};

// 11: cierre
const RAIN = (() => {
  const r = rng(5);
  return Array.from({ length: 26 }, (_, k) => ({ x: 20 + k * 41, v: lerp(500, 1100, r()), o: r() * 2000, chars: Array.from({ length: 22 }, () => "01PDFDOCXIA<>/{}#"[Math.floor(r() * 17)]) }));
})();
const sceneEnd = (ctx: Ctx, t: number) => {
  if (!inScene(t, 11)) return;
  const st = sceneT(t, 11);
  // lluvia de código que no para
  ctx.save();
  ctx.font = `700 30px ${MONO}`;
  ctx.textAlign = "center";
  for (const c of RAIN) {
    const y0 = ((c.o + st * c.v) % 2400) - 500;
    c.chars.forEach((ch, k) => {
      ctx.fillStyle = k === 0 ? "rgba(220,215,255,0.8)" : `rgba(127,119,221,${0.45 * (1 - k / 22)})`;
      ctx.fillText(ch, c.x, y0 - k * 34);
    });
  }
  ctx.restore();
  // anillo de formatos girando detrás del nombre
  ctx.save();
  ctx.translate(CX, MIDY - 40);
  ctx.rotate(st * 0.6);
  ["PDF", "DOCX", "PNG", "XLSX", "JPG", "PPTX", "TXT", "ZIP"].forEach((f, k) => {
    const a = (k * Math.PI) / 4;
    txt(ctx, f, Math.cos(a) * 380, Math.sin(a) * 380, { size: 40, weight: 800, font: MONO, color: "rgba(207,202,255,0.55)" });
  });
  ctx.restore();
  const p = pop(t, SC[11], 0.35);
  ctx.save();
  ctx.translate(CX, MIDY - 40);
  ctx.scale(p, p);
  txt(ctx, "noticiasde.ia", 0, 0, { size: 120, weight: 900, color: "#fff" });
  ctx.restore();
  if (t > T.sigueme + 0.6) txt(ctx, "IA · software · ciberseguridad", CX, MIDY + 90, { size: 44, weight: 700, font: MONO, color: ACC, a: fadeIn(t, T.sigueme + 0.6, 0.25) });
};

// destello en cada corte
const flash = (ctx: Ctx, t: number) => {
  for (let i = 1; i < SC.length - 1; i++) {
    const d = t - SC[i];
    if (d >= 0 && d < 0.12) {
      ctx.fillStyle = `rgba(255,255,255,${0.22 * (1 - d / 0.12)})`;
      ctx.fillRect(0, 0, W, H);
      // franjas de glitch
      const r = rng(i * 13 + Math.floor(t * 60));
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = k % 2 ? "rgba(127,119,221,0.25)" : "rgba(255,77,94,0.2)";
        ctx.fillRect(0, r() * H, W, 8 + r() * 40);
      }
    }
  }
};

// ---------- subtítulos ----------
const KEYS = new Set(["dni", "servidor", "pdf", "fbi", "falsas", "contrasenas", "banco", "filee", "abierto", "ordenador", "internet", "control", "rueda", "word", "listo", "limpiar", "nada", "mandaselo", "noticiasde.ia"]);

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


// ---------- dibujo ----------
const drawBack = (ctx: Ctx, t: number) => {
  const alarm = inScene(t, 3) ? 0.8 : inScene(t, 2) && t > T.falsas ? 0.6 : inScene(t, 0) && t > T.servidor ? 0.35 : 0;
  drawCity(ctx, t * 2.2, 1.05 + t * 0.004, alarm);
  ctx.fillStyle = inScene(t, 4) && t < T.usa - 0.1 ? "rgba(2,2,6,0.92)" : "rgba(4,5,12,0.45)";
  ctx.fillRect(0, 0, W, H);
  withCam(ctx, t, () => {
    sceneHook(ctx, t);
    sceneWeb(ctx, t);
    sceneFBI(ctx, t);
    sceneMalware(ctx, t);
    sceneFilee(ctx, t);
    sceneLocal(ctx, t);
    sceneCtrl(ctx, t);
    sceneWord(ctx, t);
    sceneClean(ctx, t);
    sceneNothing(ctx, t);
    sceneShare(ctx, t);
    sceneEnd(ctx, t);
  });
};
const drawFront = (ctx: Ctx, t: number) => {
  ctx.clearRect(0, 0, W, H);
  flash(ctx, t);
  captions(ctx, t);
  txt(ctx, "noticiasde.ia", 70, 200, { size: 30, weight: 800, color: "rgba(255,255,255,0.75)", align: "left" });
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  const k = clamp((LAST + 1.05 - t) / 0.45);
  if (k < 1) {
    ctx.fillStyle = `rgba(0,0,0,${1 - k})`;
    ctx.fillRect(0, 0, W, H);
  }
};

// vídeo real dentro de un marco que sigue a la cámara
const Clip: React.FC<{ src: string; from: number; to: number; w: number; h: number; cy: number; rate?: number; startFrom?: number }> = ({ src, from, to, w, h, cy, rate = 1, startFrom = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < from || t >= to) return null;
  const c = camera(t);
  const k = easeOut(clamp((t - from) / 0.25));
  const sc = lerp(0.7, 1, k);
  return (
    <AbsoluteFill style={{ transform: `translate(${c.x}px, ${c.y}px) rotate(${c.rot}rad) scale(${c.s})`, transformOrigin: `${W / 2}px ${MIDY}px` }}>
      <div style={{ position: "absolute", left: (W - w) / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${sc})`, opacity: clamp((t - from) / 0.12), borderRadius: 24, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}>
        <Sequence from={Math.round(from * fps)} layout="none">
          <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} startFrom={Math.round(startFrom * fps)} style={{ width: w, height: h, display: "block" }} />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

export const FileeReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const ready = useFonts();
  const imgs = useImages();
  useLayoutEffect(() => {
    if (!ready || !imgs || !back.current || !front.current) return;
    const b = back.current.getContext("2d")!;
    b.setTransform(1, 0, 0, 1, 0, 0);
    drawBack(b, frame / fps);
    const f = front.current.getContext("2d")!;
    f.setTransform(1, 0, 0, 1, 0, 0);
    drawFront(f, frame / fps);
  }, [frame, fps, ready, imgs]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060f" }}>
      <canvas ref={back} width={W} height={H} style={{ position: "absolute", width: "100%", height: "100%" }} />
      <Clip src="filee/rueda.mp4" from={CLIP_RUEDA.from} to={CLIP_RUEDA.to} w={960} h={747} cy={MIDY + 40} rate={1.15} startFrom={0.3} />
      <Clip src="filee/limpiar.mp4" from={CLIP_LIMPIAR.from} to={CLIP_LIMPIAR.to} w={1000} h={562} cy={MIDY + 40} rate={1.5} startFrom={0.2} />
      <canvas ref={front} width={W} height={H} style={{ position: "absolute", width: "100%", height: "100%" }} />
      {withAudio && HAS_AUDIO ? <Audio src={staticFile("mix/filee-conversor-local.wav")} /> : null}
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const FileeThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useFonts();
  const imgs = useImages();
  useLayoutEffect(() => {
    if (!ready || !imgs || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    drawCity(ctx, 8, 1.05, 0.45);
    ctx.fillStyle = "rgba(4,5,12,0.35)";
    ctx.fillRect(0, 0, W, H);
    serverRack(ctx, 810, 1130, 0.75, 3, 1);
    dataCable(ctx, 380, 1250, 730, 1170, 0.3, 1);
    laptop(ctx, 300, 1420, 0.6, (c) => {
      c.fillStyle = "#101a2e";
      c.fillRect(-280, -182, 560, 344);
      progress(c, -220, -20, 440, 0.87, RED, "subiendo dni.jpg");
    });
    idCard(ctx, 560, 1000, 0.75, -0.12, 1, 1);
    ctx.save();
    ctx.translate(CX, 360);
    ctx.rotate(-0.03);
    ctx.fillStyle = "#7b2cff";
    rr(ctx, -480, -150, 960, 300, 26);
    ctx.fill();
    txt(ctx, "DEJA DE SUBIR", 0, -60, { size: 100, weight: 900, color: "#ffffff" });
    txt(ctx, "TU DNI", 0, 62, { size: 120, weight: 900, color: ACC });
    ctx.restore();
    ctx.save();
    ctx.translate(CX, 610);
    ctx.rotate(0.02);
    ctx.fillStyle = ACC;
    rr(ctx, -420, -52, 840, 104, 20);
    ctx.fill();
    txt(ctx, "A WEBS PARA CONVERTIR", 0, 3, { size: 52, weight: 900, color: "#111", shadow: false });
    ctx.restore();
  }, [ready, imgs]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

const useFonts = () => {
  const [handle] = useState(() => delayRender("fuentes"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    Promise.all([
      ...["600", "800", "900"].map((w) => document.fonts.load(`${w} 60px Inter`)),
      ...["500", "700", "800"].map((w) => document.fonts.load(`${w} 60px "JetBrains Mono"`)),
    ])
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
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
