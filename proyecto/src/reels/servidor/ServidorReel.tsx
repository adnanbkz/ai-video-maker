// Reel "7 comandos para investigar un servidor hackeado" (2026-12-24). Voz IA (Emilio, eleven_v4, tranquila).
// Estilo Gotham hacker (ciberseguridad): ciudad nocturna con lluvia detrás y una terminal SSH recreada (marcada
// "EJEMPLO") donde se teclean los siete comandos. Subtítulos arriba con caja de selección.
// Base copiada de src/reels/intruso. Todo se ancla a timing.json (tiempos reales de la voz).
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
const W = 1080;
const H = 1920;
const words = (TIMING as { duration: number; words: Word[] }).words;
const LAST = words[words.length - 1].end;
export const END = LAST + 1.1;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");
// inicio de la n-ésima vez (desde 1) que se dice la palabra
export const A = (q: string, n = 1): number => {
  const hits = words.filter((w) => norm(w.w) === norm(q));
  if (!hits[n - 1]) throw new Error(`palabra no encontrada: ${q} #${n}`);
  return hits[n - 1].start;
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
  impulso: A("impulso"),
  borra: A("borra"),
  reiniciar: A("reiniciar"),
  mata: A("mata"),
  conexiones: A("conexiones"),
  vive: A("vive"),
  memoria: A("memoria"),
  asi: A("asi"),
  reinicies: A("reinicies"),
  siete: A("siete"),
  ultimo: A("ultimo"),
  caza: A("caza"),
  ss: A("ss"),
  usuario: A("usuario"),
  ip: A("ip"),
  p4444: A("4444"),
  reverse: A("reverse"),
  busca: A("busca"),
  borrados: A("borrados"),
  rescatalos: A("rescatalos"),
  si3: A("si", 2),
  existe: A("existe"),
  sospecha: A("sospecha"),
  rootkit: A("rootkit"),
  mentir: A("mentir"),
  si4: A("si", 3),
  tainted: A("tainted"),
  cero: A("cero"),
  kernel: A("kernel"),
  rootkit2: A("rootkit", 2),
  driver: A("driver"),
  en5: A("en", 3),
  llave: A("llave"),
  contrasena: A("contrasena"),
  sobrevive: A("sobrevive"),
  getcap: A("getcap"),
  python: A("python"),
  root: A("root"),
  suid: A("suid"),
  y7: A("y", 5),
  ultimo2: A("ultimo", 2),
  gestor: A("gestor"),
  original: A("original"),
  sshd: A("sshd"),
  troyano: A("troyano"),
  ojo: A("ojo"),
  falsear: A("falsear"),
  mandaselo: A("mandaselo"),
  pulse: A("pulse"),
  sigueme: A("sigueme"),
  preloadOut: A("preload") + 0.3,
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

// ---------- subtítulos (arriba) ----------
const KEYS = new Set(["pruebas", "reinicies", "siete", "falsos", "ss", "4444", "reverse", "shell.", "shell", "ram", "preload", "ps.", "ps", "tainted", "kernel", "driver", "authorized", "keys", "getcap", "python", "root", "troyano.", "troyano", "sshd", "esto.", "mandaselo", "noticiasde.ia"]);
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
  const ws = c.map((w) => w.w.replace(/[,:]/g, ""));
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

// ---------- terminal de macOS (recreada) ----------

// ---------- terminal SSH (recreada) ----------
type Line = { s: string; t0: number; kind: "cmd" | "out" | "cont"; col?: string; bold?: boolean };
const FS = 30; // tamaño de letra
const LH = 46; // alto de línea
const TX = 70; // x de la ventana
const TWID = 940; // ancho de la ventana (siempre entera)
const PROMPT = "root@web-01:~#";
const DIM = "#8b949e";
const OUT = "#e6edf3";

type Grp = { n: number; t0: number; tag: string; lines: (t: number) => Line[] };
const G: Grp[] = [
  {
    n: 1,
    t0: T.ss,
    tag: "1/7 · CONEXIONES VIVAS",
    lines: () => {
      const o = T.ss + 0.55;
      return [
        { s: "ss -tnp", t0: T.ss - 0.05, kind: "cmd" },
        { s: "State  Local   Peer                Proceso", t0: o, kind: "out", col: DIM },
        { s: "ESTAB  :22     198.51.100.7:51022  sshd", t0: o + 0.08, kind: "out" },
        { s: "ESTAB  :443    192.0.2.44:60311    nginx", t0: o + 0.16, kind: "out" },
        { s: "ESTAB  :39114  203.0.113.66:4444   sh", t0: o + 0.24, kind: "out" },
        { s: "       └ usuario: www-data  pid=2211", t0: T.usuario, kind: "out", col: RED, bold: true },
      ];
    },
  },
  {
    n: 2,
    t0: T.busca,
    tag: "2/7 · BORRADOS, PERO EN RAM",
    lines: () => [
      { s: "ls -l /proc/*/exe | grep deleted", t0: T.busca - 0.05, kind: "cmd" },
      { s: "/proc/2211/exe -> /tmp/.x (deleted)", t0: T.borrados + 0.2, kind: "out", col: RED, bold: true },
      { s: "cp /proc/2211/exe ./muestra", t0: T.rescatalos - 0.25, kind: "cmd" },
    ],
  },
  {
    n: 3,
    t0: T.si3,
    tag: "3/7 · PRELOAD",
    lines: () => [
      { s: "cat /etc/ld.so.preload", t0: T.si3 - 0.05, kind: "cmd" },
      { s: "/usr/lib/x86_64-linux-gnu/libhide.so", t0: T.preloadOut, kind: "out", col: RED, bold: true },
    ],
  },
  {
    n: 4,
    t0: T.si4,
    tag: "4/7 · KERNEL TOCADO",
    lines: () => [
      { s: "cat /proc/sys/kernel/tainted", t0: T.si4 - 0.05, kind: "cmd" },
      { s: "4096", t0: T.tainted + 0.6, kind: "out", col: YEL, bold: true },
    ],
  },
  {
    n: 5,
    t0: T.en5,
    tag: "5/7 · LLAVES SSH",
    lines: () => [
      { s: "find /root /home -name \\", t0: T.en5 - 0.05, kind: "cmd" },
      { s: "  authorized_keys -ls", t0: T.en5 + 0.65, kind: "cont" },
      { s: "/root/.ssh/authorized_keys  dic 24 03:12", t0: T.en5 + 1.3, kind: "out" },
      { s: "ssh-ed25519 AAAAC3Nz…q8f admin@portatil", t0: T.llave - 0.1, kind: "out", col: DIM },
      { s: "ssh-ed25519 AAAAC3Nz…Zx1 x@kali", t0: T.llave + 0.05, kind: "out", col: RED, bold: true },
    ],
  },
  {
    n: 6,
    t0: T.getcap,
    tag: "6/7 · CAPABILITIES",
    lines: () => [
      { s: "getcap -r / 2>/dev/null", t0: T.getcap - 0.05, kind: "cmd" },
      { s: "/usr/bin/ping cap_net_raw=ep", t0: T.getcap + 0.75, kind: "out", col: DIM },
      { s: "/tmp/.cache/python3 cap_setuid=ep", t0: T.getcap + 0.85, kind: "out", col: RED, bold: true },
      { s: "find / -perm -4000 | grep python", t0: T.suid - 0.35, kind: "cmd" },
      { s: "(nada)", t0: T.suid + 0.45, kind: "out", col: DIM },
    ],
  },
  {
    n: 7,
    t0: T.y7,
    tag: "7/7 · PROGRAMAS FALSOS",
    lines: () => [
      { s: "dpkg -V", t0: T.y7 + 0.1, kind: "cmd" },
      { s: "??5??????   /usr/sbin/sshd", t0: T.gestor + 0.6, kind: "out", col: OUT, bold: true },
      { s: "??5?????? c /etc/nginx/nginx.conf", t0: T.gestor + 0.7, kind: "out", col: DIM },
    ],
  },
];
const grpAt = (t: number) => {
  let g = G[0];
  for (const x of G) if (t >= x.t0 - 0.15) g = x;
  return g;
};

const terminal = (
  ctx: Ctx,
  t: number,
  lines: Line[],
  x: number,
  y: number,
  sc: number,
  a: number,
  hi: { row: number; col: string; a: number }[],
  title = "ssh root@web-01",
  minLines = 4
) => {
  if (a <= 0 || sc <= 0) return { rowY: (_: number) => 0 };
  const vis = lines.filter((l) => t >= l.t0);
  const nLines = Math.max(vis.length, minLines);
  const hh = 58;
  const bodyH = 40 + nLines * LH + 30;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x + TWID / 2, y);
  ctx.scale(sc, sc);
  ctx.translate(-TWID / 2, 0);
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "rgba(13,17,23,0.96)";
  rr(ctx, 0, 0, TWID, hh + bodyH, 20);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  rr(ctx, 0, 0, TWID, hh + bodyH, 20);
  ctx.clip();
  const hg = ctx.createLinearGradient(0, 0, 0, hh);
  hg.addColorStop(0, "#3a3d44");
  hg.addColorStop(1, "#2c2f35");
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, TWID, hh);
  ctx.fillStyle = "#1c1f24";
  ctx.fillRect(0, hh - 1, TWID, 1);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  rr(ctx, 0, 0, TWID, hh + bodyH, 20);
  ctx.stroke();
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, k) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(32 + k * 34, hh / 2, 11, 0, Math.PI * 2);
    ctx.fill();
  });
  txt(ctx, title, TWID / 2, hh / 2 + 1, { size: 24, weight: 600, font: SANS, color: "#c4c7cc", shadow: false });
  ctx.font = `800 19px ${MONO}`;
  const ew = ctx.measureText("EJEMPLO").width + 22;
  ctx.fillStyle = "rgba(255,210,63,0.16)";
  rr(ctx, TWID - ew - 18, hh / 2 - 15, ew, 30, 8);
  ctx.fill();
  txt(ctx, "EJEMPLO", TWID - 18 - ew / 2, hh / 2 + 1, { size: 19, weight: 800, font: MONO, color: YEL, shadow: false });
  const rowY = (k: number) => hh + 40 + k * LH;
  for (const h of hi) {
    if (h.a <= 0 || h.row >= vis.length) continue;
    ctx.save();
    ctx.globalAlpha *= clamp(h.a);
    ctx.fillStyle = h.col === RED ? "rgba(255,77,94,0.2)" : h.col === YEL ? "rgba(255,210,63,0.16)" : "rgba(74,222,128,0.16)";
    ctx.fillRect(14, rowY(h.row) - LH / 2 + 2, TWID - 28, LH - 4);
    ctx.strokeStyle = h.col;
    ctx.lineWidth = 3;
    ctx.strokeRect(14, rowY(h.row) - LH / 2 + 2, TWID - 28, LH - 4);
    ctx.restore();
  }
  vis.forEach((l, k) => {
    const yy = rowY(k);
    let xx = 30;
    if (l.kind === "cmd" || l.kind === "cont") {
      const n = Math.floor((t - l.t0) * 34);
      const s = l.s.slice(0, Math.max(0, n));
      if (l.kind === "cmd") {
        txt(ctx, PROMPT, xx, yy, { size: FS, weight: 700, font: MONO, color: GRN, align: "left", shadow: false });
        xx += tw(ctx, PROMPT + " ", FS, 700, MONO);
      }
      txt(ctx, s, xx, yy, { size: FS, weight: 700, font: MONO, color: "#ffffff", align: "left", shadow: false });
      const typing = n < l.s.length;
      const isLast = k === vis.length - 1;
      if ((typing || isLast) && Math.floor(t * 2.4) % 2 === 0) {
        ctx.fillStyle = OUT;
        ctx.fillRect(xx + tw(ctx, s, FS, 700, MONO) + 4, yy - FS * 0.55, FS * 0.55, FS * 1.1);
      }
    } else {
      txt(ctx, l.s, xx, yy, { size: FS, weight: l.bold ? 800 : 500, font: MONO, color: l.col ?? OUT, align: "left", shadow: false });
    }
  });
  ctx.restore();
  return { rowY: (k: number) => y + rowY(k) * sc };
};

// líneas del gancho y del final: la alerta y el "reboot" a punto de pulsarse
const hookLines = (t: number, erase: number): Line[] => {
  const cmd = "reboot";
  const keep = Math.round(cmd.length * (1 - erase));
  return [
    { s: "[ALERTA] intrusión detectada en web-01", t0: -1, kind: "out", col: RED, bold: true },
    { s: "[ALERTA] proceso sh con conexión saliente", t0: -1, kind: "out", col: RED, bold: true },
    { s: cmd.slice(0, keep), t0: -10, kind: "cmd" },
  ];
};

// ---------- piezas sueltas ----------
const paperPlane = (ctx: Ctx, x: number, y: number, s: number, rot: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(-60, -10);
  ctx.lineTo(70, -50);
  ctx.lineTo(10, 60);
  ctx.lineTo(-5, 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c9d3e6";
  ctx.beginPath();
  ctx.moveTo(-5, 15);
  ctx.lineTo(70, -50);
  ctx.lineTo(5, 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// rack de servidor (dibujado) para el gancho y la escena de "lo que vive en memoria"
const rack = (ctx: Ctx, t: number, x: number, y: number, s: number, alarm: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#14161d";
  rr(ctx, -170, -260, 340, 520, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let k = 0; k < 6; k++) {
    const yy = -230 + k * 80;
    ctx.fillStyle = "#232631";
    rr(ctx, -145, yy, 290, 62, 8);
    ctx.fill();
    for (let j = 0; j < 7; j++) {
      ctx.fillStyle = "#0b0c11";
      ctx.fillRect(-120 + j * 22, yy + 18, 12, 26);
    }
    const blink = Math.sin(t * 9 + k * 1.7) > 0;
    ctx.fillStyle = alarm > 0.5 && k === 2 ? (blink ? RED : "#5a1d24") : blink ? GRN : "#1f4d32";
    ctx.beginPath();
    ctx.arc(110, yy + 31, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3b82f6";
    ctx.beginPath();
    ctx.arc(84, yy + 31, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

// ---------- escena por tiempo ----------
const draw = (ctx: Ctx, t: number, frame: number) => {
  const alarm =
    Math.max(
      1 - clamp((t - T.reiniciar) / 0.4),
      clamp((t - T.usuario) / 0.2) * fadeOut(t, T.busca - 0.2, 0.3),
      clamp((t - T.sshd) / 0.2) * fadeOut(t, T.ojo, 0.3)
    ) || 0;
  const zoom = 1 + t * 0.003 + (t > T.sigueme ? easeInOut((t - T.sigueme) / 2.5) * 0.12 : 0);
  drawCity(ctx, t, zoom, alarm);
  ctx.fillStyle = "rgba(4,5,12,0.35)";
  ctx.fillRect(0, 0, W, H);

  // ===== 1) gancho: alerta y "reboot" a punto =====
  if (t < T.reiniciar + 0.3) {
    const out = fadeOut(t, T.reiniciar - 0.1, 0.3);
    const glitch = t > T.borra && t < T.borra + 0.3 ? Math.sin(frame * 2.7) * 12 : 0;
    terminal(ctx, t, hookLines(t, 0), TX + glitch, 560, 1 + t * 0.01, out, [{ row: 2, col: YEL, a: pop(t, T.impulso) }], "ssh root@web-01", 3);
    // cursor de ratón hacia el Enter
    const p = easeInOut(t / 1.6);
    const cx = lerp(860, 420, p);
    const cy = lerp(960, 775, p);
    ctx.save();
    ctx.globalAlpha = out;
    ctx.translate(cx, cy);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 64);
    ctx.lineTo(16, 50);
    ctx.lineTo(28, 76);
    ctx.lineTo(40, 70);
    ctx.lineTo(28, 46);
    ctx.lineTo(48, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= out;
    rack(ctx, t, W / 2, 1400, 0.62, 1);
    ctx.restore();
    chip(ctx, "¿REINICIAR?", W / 2 - 170, 1000, pop(t, T.impulso) * out, "#ffffff", "#111", 36);
    if (out > 0.3) stamp(ctx, "BORRA LAS PRUEBAS", W / 2 + 60, 1140, t, T.borra, RED, -0.05, 60);
  }

  // ===== 2) lo que se pierde al reiniciar =====
  if (t >= T.reiniciar - 0.1 && t < T.asi + 0.3) {
    const out = fadeOut(t, T.asi - 0.05, 0.3);
    const a = fadeIn(t, T.reiniciar - 0.1) * out;
    ctx.save();
    ctx.globalAlpha *= a;
    rack(ctx, t, W / 2, 1180, 0.8, 0);
    ctx.restore();
    txt(ctx, "EN MEMORIA AHORA MISMO", W / 2, 560, { size: 34, weight: 800, font: MONO, color: ACC, a });
    const items: [string, number][] = [
      ["Conexiones del atacante", T.conexiones],
      ["Procesos en marcha", T.vive - 0.1],
      ["Programas borrados en RAM", T.memoria],
    ];
    items.forEach(([s, k0], k) => {
      const sa = pop(t, T.reiniciar + k * 0.15) * out;
      if (sa <= 0) return;
      const y = 660 + k * 105;
      ctx.save();
      ctx.translate(W / 2, y);
      ctx.scale(sa, sa);
      ctx.fillStyle = "rgba(13,17,23,0.92)";
      rr(ctx, -400, -42, 800, 84, 14);
      ctx.fill();
      const dead = clamp((t - k0) / 0.3);
      txt(ctx, s, -360, 2, { size: 36, weight: 700, color: dead > 0.5 ? "rgba(255,255,255,0.35)" : "#fff", align: "left", shadow: false });
      if (dead > 0) {
        ctx.strokeStyle = RED;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-370, 2);
        ctx.lineTo(-370 + 740 * easeOut(dead), 2);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  // ===== 3) no reinicies: siete comandos; el último caza falsos =====
  if (t >= T.asi - 0.1 && t < T.ss + 0.2) {
    const out = fadeOut(t, T.ss - 0.15, 0.3);
    stamp(ctx, "NO REINICIES", W / 2, 600, t, T.reinicies - 0.1, RED, -0.04, 72);
    for (let k = 0; k < 7; k++) {
      const s = pop(t, T.siete + k * 0.08) * out;
      if (s <= 0) continue;
      const row = k < 4 ? 0 : 1;
      const col = k < 4 ? k : k - 4;
      const n = row === 0 ? 4 : 3;
      const x = W / 2 + (col - (n - 1) / 2) * 190;
      const y = 860 + row * 190;
      const last = k === 6 && t >= T.ultimo;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s * (last ? 1 + 0.15 * easeOut((t - T.ultimo) / 0.3) : 1), s * (last ? 1 + 0.15 * easeOut((t - T.ultimo) / 0.3) : 1));
      ctx.fillStyle = last ? "rgba(60,12,20,0.95)" : "rgba(13,17,23,0.94)";
      rr(ctx, -75, -75, 150, 150, 18);
      ctx.fill();
      ctx.strokeStyle = last ? RED : "rgba(255,210,63,0.7)";
      ctx.lineWidth = 4;
      ctx.stroke();
      txt(ctx, last ? "?" : String(k + 1), 0, 4, { size: 76, weight: 900, font: MONO, color: last ? RED : ACC, shadow: false });
      ctx.restore();
    }
    chip(ctx, "EL 7: CAZA PROGRAMAS FALSOS", W / 2, 1290, pop(t, T.caza) * out, RED, "#fff", 34);
  }

  // ===== 4) los siete comandos en la terminal =====
  if (t >= T.ss - 0.2 && t < T.ojo + 0.3) {
    const g = grpAt(t);
    const next = G[g.n] ? G[g.n].t0 - 0.15 : T.ojo;
    const inA = g.n === 1 ? easeOut((t - (T.ss - 0.2)) / 0.4) : 1;
    const out = g.n === 7 ? fadeOut(t, T.ojo - 0.1, 0.3) : 1;
    // cambio de grupo: la ventana se desliza un poco
    const sw = easeOut((t - (g.t0 - 0.15)) / 0.3);
    const push = 1 + easeInOut((t - g.t0) / 5) * 0.035;
    const y = 560;
    const lines = g.lines(t);
    const hi: { row: number; col: string; a: number }[] = [];
    if (g.n === 1) {
      hi.push({ row: 4, col: RED, a: fadeIn(t, T.ip) });
    }
    if (g.n === 2) hi.push({ row: 1, col: RED, a: fadeIn(t, T.borrados + 0.4) });
    if (g.n === 3) hi.push({ row: 1, col: RED, a: fadeIn(t, T.sospecha) });
    if (g.n === 4) hi.push({ row: 1, col: YEL, a: fadeIn(t, T.cero) });
    if (g.n === 5) hi.push({ row: 4, col: RED, a: fadeIn(t, T.llave + 0.3) });
    if (g.n === 6) hi.push({ row: 2, col: RED, a: fadeIn(t, T.python) });
    if (g.n === 7) hi.push({ row: 1, col: RED, a: fadeIn(t, T.sshd) });
    const term = terminal(ctx, t, lines, TX + (1 - sw) * 60, y, (0.94 + 0.06 * inA) * push, inA * out * clamp(0.3 + sw), hi);
    void next;
    chip(ctx, g.tag, W / 2, y - 60, pop(t, g.t0 - 0.1) * out, ACC, "#111", 32);
    // progreso 1..7 abajo
    for (let k = 0; k < 7; k++) {
      const on = k < g.n;
      ctx.fillStyle = on ? ACC : "rgba(255,255,255,0.22)";
      ctx.globalAlpha = inA * out;
      rr(ctx, W / 2 - 7 * 52 / 2 + k * 52, 1700, 40, 10, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    const by = term.rowY(lines.filter((l) => t >= l.t0).length) + 120;
    const yb = Math.max(by, 1060);
    if (g.n === 1) {
      stamp(ctx, "REVERSE SHELL", W / 2, yb + 40, t, T.reverse, RED, -0.05, 64);
      txt(ctx, "el atacante con control remoto", W / 2, yb + 150, { size: 32, weight: 600, color: "#ffd0d5", a: fadeIn(t, T.reverse + 0.4) });
    }
    if (g.n === 2) {
      stamp(ctx, "SIGUE VIVO EN RAM", W / 2, yb + 30, t, T.borrados + 0.5, RED, -0.05, 54);
      if (t > T.rescatalos + 0.3) stamp(ctx, "COPIA RESCATADA", W / 2, yb + 170, t, T.rescatalos + 0.4, GRN, 0.03, 50);
    }
    if (g.n === 3) {
      txt(ctx, "Lo normal: «No such file or directory»", W / 2, yb, { size: 32, weight: 700, color: "#cfe9d6", a: fadeIn(t, T.existe) });
      stamp(ctx, "ps TE PUEDE MENTIR", W / 2, yb + 120, t, T.mentir, RED, -0.04, 54);
      txt(ctx, "busybox (estático) no se deja engañar", W / 2, yb + 230, { size: 30, weight: 600, color: "#cfd6e4", a: fadeIn(t, T.mentir + 0.5) });
    }
    if (g.n === 4) {
      txt(ctx, "0 = kernel sin tocar", W / 2, yb, { size: 34, weight: 700, color: "#cfe9d6", a: fadeIn(t, T.cero) });
      stamp(ctx, "¿ROOTKIT…", W / 2 - 150, yb + 130, t, T.rootkit2, RED, -0.06, 58);
      stamp(ctx, "…O DRIVER?", W / 2 + 170, yb + 250, t, T.driver, YEL, 0.04, 58);
      txt(ctx, "Un driver como el de NVIDIA también lo marca", W / 2, yb + 360, { size: 28, weight: 600, color: "#cfd6e4", a: fadeIn(t, T.driver + 0.4) });
    }
    if (g.n === 5) {
      stamp(ctx, "SIN CONTRASEÑA", W / 2 - 110, yb + 30, t, T.contrasena, RED, -0.05, 54);
      stamp(ctx, "SOBREVIVE AL REINICIO", W / 2 + 60, yb + 160, t, T.sobrevive, RED, 0.03, 48);
    }
    if (g.n === 6) {
      stamp(ctx, "= ROOT", W / 2 + 200, yb + 10, t, T.root, RED, -0.05, 60);
      txt(ctx, "El escaneo SUID no lo ve", W / 2, yb + 140, { size: 34, weight: 700, color: "#ffd0d5", a: fadeIn(t, T.suid + 0.5) });
    }
    if (g.n === 7) {
      txt(ctx, "Red Hat: rpm -Va", W / 2, yb - 20, { size: 30, weight: 700, font: MONO, color: "#cfd6e4", a: fadeIn(t, T.ultimo2) });
      txt(ctx, "compara cada archivo con el original", W / 2, yb + 40, { size: 32, weight: 600, color: "#cfd6e4", a: fadeIn(t, T.original - 0.3) });
      txt(ctx, "5 = checksum distinto", W / 2, yb + 100, { size: 30, weight: 700, font: MONO, color: "#ffd0d5", a: fadeIn(t, T.sshd + 0.3) });
      stamp(ctx, "TROYANO", W / 2, yb + 230, t, T.troyano, RED, -0.05, 72);
    }
  }

  // ===== 5) ojo: con root puede mentir hasta esto =====
  if (t >= T.ojo - 0.1 && t < T.mandaselo + 0.3) {
    const out = fadeOut(t, T.mandaselo - 0.05, 0.3);
    const a = fadeIn(t, T.ojo - 0.1) * out;
    const g7 = G[6];
    const jit = Math.sin(frame * 3.1) * 8 * (Math.floor(frame / 3) % 4 === 0 ? 1 : 0);
    terminal(ctx, t, g7.lines(t), TX + jit, 560, 0.9, a * 0.55, []);
    stamp(ctx, "OJO: HASTA ESTO PUEDE MENTIR", W / 2, 1180, t, T.falsear - 0.2, YEL, -0.04, 44);
    txt(ctx, "Triaje rápido. Lo importante:", W / 2, 1320, { size: 34, weight: 700, a: fadeIn(t, T.falsear + 0.3) * out });
    txt(ctx, "volcado de memoria y análisis offline", W / 2, 1375, { size: 34, weight: 700, color: ACC, a: fadeIn(t, T.falsear + 0.45) * out });
  }

  // ===== 6) mándaselo al de sistemas antes de que pulse reiniciar =====
  if (t >= T.mandaselo - 0.1 && t < T.sigueme + 0.3) {
    const out = fadeOut(t, T.sigueme - 0.1, 0.3);
    const a = fadeIn(t, T.mandaselo - 0.1) * out;
    const erase = clamp((t - T.pulse) / 0.45);
    terminal(ctx, t, hookLines(t, erase), TX, 560, 1, a, [], "ssh root@web-01", 3);
    chip(ctx, "MÁNDASELO", W / 2, 1050, pop(t, T.mandaselo) * out, ACC, "#111", 46);
    txt(ctx, "al de sistemas", W / 2, 1140, { size: 38, weight: 700, a: fadeIn(t, T.mandaselo + 0.25) * out });
    const p = easeInOut((t - T.mandaselo) / 1.2);
    ctx.save();
    ctx.globalAlpha *= a;
    paperPlane(ctx, lerp(160, W - 140, p), lerp(1420, 1260, p) - Math.sin(p * Math.PI) * 160, 1.1, -0.3 + p * 0.4);
    ctx.restore();
  }

  // ===== 7) cierre =====
  if (t >= T.sigueme - 0.1) {
    const s = pop(t, T.sigueme - 0.05, 0.4);
    ctx.save();
    ctx.translate(W / 2, 720);
    ctx.scale(s, s);
    txt(ctx, "noticiasde.ia", 0, 0, { size: 104, weight: 900, color: "#ffffff" });
    ctx.restore();
    ctx.fillStyle = ACC;
    const lw = 520 * easeOut((t - T.sigueme - 0.2) / 0.5);
    ctx.fillRect(W / 2 - lw / 2, 800, lw, 8);
    txt(ctx, "información útil, sin rodeos", W / 2, 870, { size: 38, weight: 600, color: "#e7e2d4", a: fadeIn(t, T.sigueme + 0.5, 0.4) });
  }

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
    ])
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};

export const ServidorReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useFonts();
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    draw(ctx, frame / fps, frame);
  }, [frame, fps, ready]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060f" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
      {withAudio ? <Audio src={staticFile("mix/servidor-hackeado.wav")} /> : null}
    </AbsoluteFill>
  );
};

// ---------- portada ----------
export const ServidorThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useFonts();
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    const t = T.reverse + 0.8;
    drawCity(ctx, 6, 1.05, 0.7);
    ctx.fillStyle = "rgba(4,5,12,0.35)";
    ctx.fillRect(0, 0, W, H);
    terminal(ctx, t, G[0].lines(t), TX, 800, 1, 1, [{ row: 4, col: RED, a: 1 }, { row: 5, col: RED, a: 1 }]);
    ctx.save();
    ctx.translate(W / 2, 330);
    ctx.rotate(-0.03);
    ctx.fillStyle = "#7b2cff";
    rr(ctx, -480, -130, 960, 260, 26);
    ctx.fill();
    txt(ctx, "¿TE HAN HACKEADO", 0, -50, { size: 88, weight: 900, color: "#ffffff" });
    txt(ctx, "EL SERVIDOR?", 0, 55, { size: 96, weight: 900, color: ACC });
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, 600);
    ctx.rotate(0.02);
    ctx.fillStyle = ACC;
    rr(ctx, -420, -56, 840, 112, 20);
    ctx.fill();
    txt(ctx, "NO LO REINICIES: 7 COMANDOS", 0, 3, { size: 46, weight: 900, color: "#111", shadow: false });
    ctx.restore();
    stamp(ctx, "REVERSE SHELL", W / 2, 1420, 10, 0, RED, -0.06, 70);
  }, [ready]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
