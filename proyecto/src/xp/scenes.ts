// Escenas del vídeo, una por párrafo del guion (extreme-programming_texto-para-grabar.txt).
// Los tiempos internos se anclan a palabras con b("palabra"), así se reajustan solos al grabar la voz.
import { Ctx } from "../kit/core";
import {
  W, H, P, appear, agent, book, bubble, buildBadge, cam, chair, circle, clamp, codeLines, dato, desk, ease, easeOut,
  keyboard, lerp, monitor, office, person, plainBg, plant, POSES, postit, rng, rr, sheet, testList, txt, typist, whiteboard,
  windowView,
} from "./lib";

export type Beat = (word: string, nth?: number) => number;
export type SceneArgs = { t: number; lt: number; dur: number; b: Beat };
export type Scene = { draw: (ctx: Ctx, a: SceneArgs) => void; mascot?: "left" | "right"; gesture?: string };

const FY = 760; // suelo
const watch = (t: number) => ({ lean: 0.12, armB: [0.6, 0.9], armF: [1.2 + Math.sin(t * 2) * 0.08, 0.45], legB: [1.45, -1.5], legF: [1.55, -1.55] } as any);
const stand = (s: number) => FY - 174 * s; // cadera de una figura de pie con escala s

// ---------- piezas reutilizables ----------
const titleCard = (ctx: Ctx, a: SceneArgs, num: string, label: string) => {
  const { lt, dur } = a;
  ctx.save();
  cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
  office(ctx, a.t);
  whiteboard(ctx, 560, 190, 800, 420);
  const p = appear(lt, 0.15, 0.6);
  ctx.save();
  ctx.beginPath();
  ctx.rect(560, 190, 800 * p, 420);
  ctx.clip();
  txt(ctx, num, 960, 330, 120, { color: P.teal, weight: 900 });
  txt(ctx, label, 960, 470, 64, { color: P.ink, weight: 800, max: 720 });
  ctx.restore();
  // rotulador
  ctx.fillStyle = P.teal;
  ctx.save();
  ctx.translate(560 + 800 * p, 500);
  ctx.rotate(-0.6);
  rr(ctx, -10, -60, 20, 90, 6);
  ctx.fill();
  ctx.restore();
  ctx.restore();
};

const testRows = (fail: number, removed: number) => {
  const names = ["login_ok", "carrito_suma_precios", "pago_con_tarjeta", "envio_gratis_desde_50", "factura_pdf"];
  return names.map((n, i) => ({ name: n, state: i === 3 ? (fail > 0.5 ? "fail" : "pass") : "pass", alpha: i === 3 ? 1 - removed : 1, dx: i === 3 ? removed * 260 : 0 })) as any;
};

const terminal = (ctx: Ctx, x: number, y: number, w: number, h: number, fn: (c: Ctx) => void) => {
  ctx.fillStyle = "#2d2a33";
  rr(ctx, x - 16, y - 16, w + 32, h + 32, 16);
  ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 6);
  ctx.clip();
  ctx.fillStyle = P.screen;
  ctx.fillRect(x, y, w, h);
  ctx.translate(x, y);
  fn(ctx);
  ctx.restore();
};

const lamp = (ctx: Ctx, x: number, y: number, s = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.ellipse(0, 0, 90, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(80, -10);
  ctx.quadraticCurveTo(150, -40, 170, -70);
  ctx.lineTo(150, -60);
  ctx.quadraticCurveTo(120, -30, 70, 10);
  ctx.fill();
  ctx.fillRect(-30, -50, 60, 22);
  ctx.fillStyle = "#b9832c";
  ctx.fillRect(-60, 26, 120, 18);
  ctx.restore();
};

const smoke = (ctx: Ctx, x: number, y: number, p: number, t: number) => {
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha = 0.55 * Math.sin(Math.PI * clamp(p));
  ctx.fillStyle = "#cfe9e5";
  for (let i = 0; i < 8; i++) {
    const k = i / 8;
    circle(ctx, x + Math.sin(t * 3 + i) * 30 * k, y - k * 300 * p, 30 + k * 50);
    ctx.fill();
  }
  ctx.restore();
};

const trophy = (ctx: Ctx, x: number, y: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = P.yellow;
  ctx.beginPath();
  ctx.moveTo(-60, -120);
  ctx.lineTo(60, -120);
  ctx.quadraticCurveTo(60, -20, 0, -10);
  ctx.quadraticCurveTo(-60, -20, -60, -120);
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = P.yellow;
  ctx.beginPath();
  ctx.arc(-60, -85, 26, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(60, -85, 26, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.fillRect(-12, -14, 24, 40);
  ctx.fillStyle = "#b48a26";
  ctx.fillRect(-50, 24, 100, 24);
  ctx.restore();
};

const scrumBoard = (ctx: Ctx, x: number, y: number, w: number, h: number, t: number) => {
  whiteboard(ctx, x, y, w, h);
  const cols = ["por hacer", "en curso", "hecho"];
  cols.forEach((c, i) => {
    const cx = x + (w / 3) * (i + 0.5);
    txt(ctx, c, cx, y + 36, 28, { color: P.grey, weight: 800 });
    if (i > 0) {
      ctx.fillStyle = "#d9dde2";
      ctx.fillRect(x + (w / 3) * i - 2, y + 14, 4, h - 28);
    }
    const r = rng(10 + i);
    for (let k = 0; k < 5 - i; k++) postit(ctx, cx - 50 + (k % 2) * 100, y + 110 + Math.floor(k / 2) * 100, 76, [P.yellow, "#f2a7b4", "#9fd6c9", "#a9c6f0"][Math.floor(r() * 4)], (r() - 0.5) * 0.2 + Math.sin(t + k) * 0.01);
  });
};

const fridge = (ctx: Ctx, x: number, y: number, open: number, rot: number) => {
  ctx.fillStyle = "#e4e8ec";
  rr(ctx, x, y, 220, 420, 14);
  ctx.fill();
  // interior
  ctx.fillStyle = "#f6f8fa";
  rr(ctx, x + 12, y + 12, 196, 396, 8);
  ctx.fill();
  ctx.fillStyle = "#c9d0d6";
  [140, 260].forEach((yy) => ctx.fillRect(x + 12, y + yy, 196, 6));
  const r = rng(77);
  for (let i = 0; i < 6; i++) {
    const bx = x + 30 + r() * 150;
    const by = y + 60 + Math.floor(i / 2) * 120 + r() * 30;
    const col = ["#e9c46a", "#e76f51", "#8ab17d", "#f4a261"][i % 4];
    ctx.fillStyle = col;
    rr(ctx, bx, by, 40, 50, 6);
    ctx.fill();
    // moho
    if (rot > 0) {
      ctx.fillStyle = `rgba(92,140,60,${0.9 * rot})`;
      for (let k = 0; k < 6; k++) {
        circle(ctx, bx + r() * 40, by + r() * 50, 4 + rot * 10 * r());
        ctx.fill();
      }
    }
  }
  // puerta
  ctx.fillStyle = "#d4dadf";
  const dw = 220 * (1 - open * 0.85);
  rr(ctx, x + 220 - dw - (open > 0.02 ? 0 : 0), y, dw, 420, 14);
  if (open < 0.98) ctx.fill();
  ctx.fillStyle = "#9aa3ab";
  if (open < 0.5) ctx.fillRect(x + 30, y + 150, 12, 120);
};

const gitGraph = (ctx: Ctx, x: number, y: number, w: number, t: number, monster: number, small: number) => {
  // rama principal
  ctx.strokeStyle = P.teal;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  // rama larga que crece
  if (monster > 0) {
    ctx.strokeStyle = P.red;
    ctx.beginPath();
    ctx.moveTo(x + 60, y);
    ctx.lineTo(x + 140, y - 140);
    ctx.lineTo(x + 140 + 500 * monster, y - 140);
    ctx.stroke();
    // monstruo
    const mx = x + 160 + 500 * monster;
    const s = 0.4 + monster * 1.1;
    ctx.save();
    ctx.translate(mx, y - 150);
    ctx.scale(s, s);
    ctx.fillStyle = P.red;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rad = 60 + Math.sin(i * 3 + t * 4) * 12;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff";
    circle(ctx, -20, -12, 14);
    ctx.fill();
    circle(ctx, 22, -12, 14);
    ctx.fill();
    ctx.fillStyle = P.ink;
    circle(ctx, -18, -10, 6);
    ctx.fill();
    circle(ctx, 24, -10, 6);
    ctx.fill();
    ctx.restore();
  }
  // ramitas pequeñas que se juntan a menudo
  for (let i = 0; i < 6; i++) {
    const k = clamp(small * 6 - i);
    if (k <= 0) continue;
    const bx = x + 80 + i * (w - 160) / 6;
    ctx.strokeStyle = P.green;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.quadraticCurveTo(bx + 40, y + 90, bx + 80 * k, y + (k < 1 ? 90 * k : 0));
    ctx.stroke();
    ctx.fillStyle = P.green;
    circle(ctx, bx + 40, y + 70, 12);
    ctx.fill();
  }
  ctx.fillStyle = P.teal;
  for (let i = 0; i <= 8; i++) {
    circle(ctx, x + (w * i) / 8, y, 14);
    ctx.fill();
  }
};

const car = (ctx: Ctx, x: number, y: number, t: number, col: string, o: { crash?: number } = {}) => {
  ctx.save();
  ctx.translate(x, y);
  if (o.crash) ctx.rotate(-0.25 * o.crash);
  ctx.fillStyle = col;
  rr(ctx, -200, -90, 400, 90, 26);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-110, -90);
  ctx.lineTo(-60, -160);
  ctx.lineTo(70, -160);
  ctx.lineTo(120, -90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#cfe6f2";
  ctx.beginPath();
  ctx.moveTo(-90, -95);
  ctx.lineTo(-52, -148);
  ctx.lineTo(62, -148);
  ctx.lineTo(102, -95);
  ctx.closePath();
  ctx.fill();
  for (const wx of [-120, 120]) {
    ctx.save();
    ctx.translate(wx, 0);
    ctx.rotate(t * 14);
    ctx.fillStyle = P.ink;
    circle(ctx, 0, 0, 46);
    ctx.fill();
    ctx.fillStyle = "#9aa3ab";
    ctx.fillRect(-26, -5, 52, 10);
    ctx.restore();
  }
  ctx.restore();
};

const clock = (ctx: Ctx, x: number, y: number, r: number, hours: number) => {
  ctx.fillStyle = P.paper;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.lineCap = "round";
  const ha = (hours / 12) * Math.PI * 2;
  const ma = (hours % 1) * Math.PI * 2;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78);
  ctx.stroke();
};

const card12 = (ctx: Ctx, x: number, y: number, s: number, label: string, flip = 0, a = 1, mystery = false) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  const sx = Math.abs(Math.cos(flip * Math.PI));
  ctx.scale(Math.max(0.02, sx) * s, s);
  const back = flip > 0.5;
  ctx.fillStyle = back ? P.teal : P.paper;
  rr(ctx, -80, -100, 160, 200, 14);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  if (back) txt(ctx, mystery ? "?" : "", 0, 6, 110, { color: P.paper, weight: 900 });
  else txt(ctx, label, 0, 0, 22, { color: P.ink, weight: 800, max: 140 });
  ctx.restore();
};

const PRACTICAS = ["en pareja", "test primero", "integrar a diario", "diseño simple", "refactorizar", "entregas pequeñas", "estándares", "código de todos", "cliente contigo", "ritmo sostenible", "metáfora", "planificar juntos"];

// mismo set de "estudio" para planos de idea
const studio = (ctx: Ctx, col = "#e8eef0") => plainBg(ctx, col, "rgba(0,0,0,0.045)");

const pile = (ctx: Ctx, x: number, y: number, n: number, seed = 3) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) sheet(ctx, x + (r() - 0.5) * 16, y - i * 7, 200, 26, (r() - 0.5) * 0.06, 0);
};

// ================= ESCENAS =================
export const SCENES: Scene[] = [
  // 0 · Tu agente de IA acaba de borrar un test para aprobar.
  {
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.12, z1: 1.18, cx: 860, cy: 430 });
      office(ctx, t);
      desk(ctx, 260, 640, 1300);
      monitor(ctx, 380, 150, 960, 460, (c, w) => {
        txt(c, "$ npm test", 40, 50, 30, { color: "#7fd0c4", align: "left", weight: 700 });
        const rm = ease((lt - b("borrar")) / 0.6);
        testList(c, 40, 120, w - 80, testRows(1, rm), 44);
        buildBadge(c, w - 200, 400, lt > b("aprobar") ? 1 : 0, 0.8);
      });
      keyboard(ctx, 700, 610, 300);
      typist(ctx, 1680, t, { robot: true, dir: -1, seed: 2 });
    },
  },
  // 1 · No es broma. El test fallaba, la build estaba en rojo... quitar el test. Build en verde, todos contentos.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      office(ctx, t);
      terminal(ctx, 560, 130, 760, 360, (c) => {
        const rm = ease((lt - b("quitar")) / 0.7);
        testList(c, 40, 60, 680, testRows(lt > b("fallaba") ? 1 : 0, rm), 40);
      });
      const green = lt > b("verde") ? 1 : 0;
      buildBadge(ctx, 940, 580, lt < b("rojo") ? 1 : green, 1);
      const happy = lt > b("contentos");
      agent(ctx, { x: 1460, y: stand(0.7), s: 0.7, dir: -1, t, pose: happy ? POSES.cheer(t) : lt > b("quitar") && lt < b("verde") ? POSES.point : POSES.stand });
      person(ctx, { x: 1680, y: stand(0.7), s: 0.7, dir: -1, t, face: happy ? "happy" : "neutral", pose: happy ? POSES.cheer(t + 1) : POSES.stand, outfit: { kind: "shirt", color: P.blue } });
    },
  },
  // 2 · Kent Beck ... un método que publicó en los noventa ... dejó en un cajón.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05, cx: 900 });
      office(ctx, t);
      desk(ctx, 640, 600, 620);
      // cajonera
      ctx.fillStyle = P.woodDark;
      rr(ctx, 980, 624, 260, 136, 6);
      ctx.fill();
      const open = lt > b("cajon") - 1.2 ? 1 - ease((lt - b("cajon")) / 0.6) : 0;
      ctx.fillStyle = P.wood;
      rr(ctx, 990 - 0, 640 - 0, 240 + open * 0, 60, 4);
      ctx.fill();
      const pb = appear(lt, b("publico"), 0.5);
      const into = ease((lt - (b("cajon") - 1.0)) / 0.9);
      if (pb > 0) book(ctx, lerp(860, 1110, into), lerp(520, 650, into), 130, 170, "XP", "1999", P.teal, lerp(-0.08, 0, into));
      // tapa del cajón
      ctx.fillStyle = P.wood;
      rr(ctx, 990, 700 - open * 40, 240, 50, 4);
      ctx.fill();
      ctx.fillStyle = P.woodDark;
      ctx.fillRect(1090, 716 - open * 40, 60, 10);
      person(ctx, { x: 520, y: stand(0.78), s: 0.78, t, dir: 1, face: "neutral", pose: lt > b("publico") && lt < b("cajon") - 1 ? POSES.point : POSES.stand, outfit: { kind: "shirt", color: "#6c8f6e" } });
      const nl = appear(lt, b("kent"), 0.4);
      txt(ctx, "Kent Beck", 520, 230, 44, { color: P.ink, weight: 900, alpha: nl });
    },
  },
  // 3 · Se llama Extreme Programming, o XP ... doce prácticas ... al revés. Esa te la guardo para el final.
  {
    mascot: "right",
    gesture: "point",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      office(ctx, t);
      whiteboard(ctx, 300, 140, 1180, 520);
      const xpA = appear(lt, 0.1, 0.5) * (1 - appear(lt, b("doce") - 0.4, 0.4));
      txt(ctx, "XP", 890, 380, 260, { color: P.teal, weight: 900, alpha: xpA });
      const show = appear(lt, b("doce") - 0.2, 0.3);
      if (show > 0) {
        PRACTICAS.forEach((p, i) => {
          const cx = 420 + (i % 6) * 188;
          const cy = 290 + Math.floor(i / 6) * 230;
          const ai = appear(lt, b("doce") - 0.2 + i * 0.06, 0.3);
          const special = i === 9;
          const flip = special ? ease((lt - b("reves")) / 0.5) : 0;
          const away = special ? ease((lt - b("guardo")) / 0.7) : 0;
          card12(ctx, cx + away * 900, cy - away * 120, 0.95 * (1 - away * 0.3), p, flip, ai * (1 - away), special);
        });
      }
    },
  },
  // 4 · Primero, el problema.
  { mascot: "left", draw: (ctx, a) => titleCard(ctx, a, "1", "El problema") },
  // 5 · Abres Claude Code, Codex o Cursor ... una semana ... una tarde.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.06, cx: 1000 });
      office(ctx, t);
      desk(ctx, 640, 640, 700);
      monitor(ctx, 760, 330, 460, 270, (c, w, h) => codeLines(c, w, h, t, 4, 12, clamp((lt - b("pides")) / 3)));
      keyboard(ctx, 860, 614, 260);
      typist(ctx, 1450, t, { dir: -1, seed: 1, face: lt > b("tarde") ? "happy" : "neutral" });
      // calendario de pared: la semana se encoge a una tarde
      const k = ease((lt - b("tarde")) / 0.8);
      whiteboard(ctx, 300, 160, 380, 200);
      for (let i = 0; i < 7; i++) {
        const show = appear(lt, b("semana") + i * 0.08, 0.25) * (i === 0 ? 1 : 1 - k);
        if (show <= 0) continue;
        ctx.globalAlpha = show;
        ctx.fillStyle = i === 0 ? P.teal : P.tealLight;
        rr(ctx, 318 + i * 50 * (1 - k * 0), 200, 40 + (i === 0 ? k * 300 : 0), 120, 6);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (k > 0.5) txt(ctx, "1 tarde", 490, 260, 48, { color: P.paper, weight: 900, alpha: (k - 0.5) * 2 });
    },
  },
  // 6 · Beck compara al agente con un genio de la lámpara ... atajos ... ningún test en rojo.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05 });
      office(ctx, t);
      desk(ctx, 560, 640, 800);
      lamp(ctx, 760, 604, 1.1);
      const g = clamp((lt - b("genio")) / 1.2);
      smoke(ctx, 930, 540, g, t);
      const ag = appear(lt, b("genio") + 0.5, 0.6);
      if (ag > 0) {
        ctx.save();
        ctx.globalAlpha = ag;
        agent(ctx, { x: 960, y: 420 - Math.sin(t * 2) * 8, s: 0.6, dir: -1, t, pose: lt > b("atajos") ? POSES.point : POSES.wave(t) });
        ctx.restore();
      }
      terminal(ctx, 1240, 170, 520, 330, (c) => {
        const gone = ease((lt - b("rojo")) / 0.6);
        const rows = [
          { name: "suma", state: "pass" },
          { name: "descuento", state: "fail", alpha: 1 - gone, dx: gone * 200 },
          { name: "iva", state: "pass" },
          { name: "envio", state: "fail", alpha: 1 - gone, dx: gone * 200 },
        ] as any;
        testList(c, 30, 60, 460, rows, 40);
      });
    },
  },
  // 7 · la factura: +154 % pull requests, +91 % revisión (Faros AI, 2025)
  {
    mascot: "left",
    gesture: "point",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx);
      const z1 = lt > b("ciento") ? 1.08 : 1.0;
      cam(ctx, lt, dur, { z0: 1.0, z1 });
      // dos PR: una normal y otra gorda
      const k = ease((lt - b("ciento")) / 1.2);
      sheet(ctx, 620, 420, 220, 300, -0.04, 8);
      const tall = 300 * (1 + 1.54 * k);
      sheet(ctx, 1000, 570 - tall / 2, 220, tall, 0.03, Math.round(8 * (1 + 1.54 * k)));
      txt(ctx, "antes", 620, 620, 30, { color: P.grey, weight: 800 });
      txt(ctx, "con IA", 1000, 620, 30, { color: P.grey, weight: 800 });
      dato(ctx, 1460, 330, "+154 %", "tamaño de las pull requests", appear(lt, b("ciento") + 0.3, 0.5));
      dato(ctx, 1460, 650, "+91 %", "tiempo de revisión", appear(lt, b("noventa"), 0.5));
      txt(ctx, "Faros AI · 2025", 300, 160, 30, { color: P.grey, weight: 700, alpha: appear(lt, b("faros"), 0.5), align: "left" });
      void t;
    },
  },
  // 8 · torre de folios de miles de líneas ... Dave Farley ... no escala ... línea trescientas aprobando sin mirar.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.06, cx: 900, cy: 500 });
      office(ctx, t);
      desk(ctx, 520, 640, 780);
      const n = Math.floor(10 + 40 * clamp(lt / 4));
      pile(ctx, 760, 620, n);
      // persona leyendo, cada vez más cansada
      const tired = lt > b("trescientas");
      chair(ctx, 1090, 690, 0.66);
      person(ctx, { x: 1060, y: 680, s: 0.66, dir: -1, t, face: tired ? "worried" : "neutral", pose: watch(t) });
      // sello "OK" que cae sin mirar
      if (tired) {
        const st = (lt - b("trescientas")) % 0.7;
        const y = lerp(380, 560, ease(st / 0.25));
        ctx.save();
        ctx.translate(820, y);
        ctx.rotate(-0.15);
        ctx.fillStyle = P.green;
        rr(ctx, -70, -34, 140, 68, 10);
        ctx.fill();
        txt(ctx, "OK", 0, 2, 40, { color: "#fff", weight: 900 });
        ctx.restore();
      }
      const fA = appear(lt, b("farley"), 0.4) * (1 - appear(lt, b("linea") - 0.3, 0.3));
      txt(ctx, "Dave Farley", 1060, 300, 40, { color: P.ink, weight: 900, alpha: fA });
    },
  },
  // 9 · Escribir código sale casi regalado. Comprobar que está bien cuesta lo mismo.
  {
    mascot: "left",
    gesture: "shrug",
    draw: (ctx, a) => {
      const { lt, dur, b } = a;
      studio(ctx, "#eef1e8");
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      const tilt = 0.18 * ease((lt - b("comprobar")) / 0.8);
      ctx.save();
      ctx.translate(960, 300);
      ctx.fillStyle = P.ink;
      ctx.fillRect(-10, 0, 20, 420);
      ctx.fillRect(-120, 410, 240, 20);
      ctx.rotate(tilt);
      ctx.fillRect(-380, -8, 760, 16);
      // platillo izquierdo: escribir (ligero)
      ctx.save();
      ctx.translate(-360, 0);
      ctx.rotate(-tilt);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-90, 170);
      ctx.moveTo(0, 0);
      ctx.lineTo(90, 170);
      ctx.stroke();
      ctx.fillStyle = P.teal;
      rr(ctx, -120, 170, 240, 20, 8);
      ctx.fill();
      keyboard(ctx, -90, 140, 180);
      txt(ctx, "escribir", 0, 240, 38, { color: P.ink, weight: 800 });
      ctx.restore();
      // derecho: comprobar (pesado)
      ctx.save();
      ctx.translate(360, 0);
      ctx.rotate(-tilt);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-90, 170);
      ctx.moveTo(0, 0);
      ctx.lineTo(90, 170);
      ctx.stroke();
      ctx.fillStyle = P.red;
      rr(ctx, -120, 170, 240, 20, 8);
      ctx.fill();
      const wA = appear(lt, b("comprobar"), 0.4);
      ctx.globalAlpha = wA;
      ctx.fillStyle = "#4a4652";
      ctx.beginPath();
      ctx.moveTo(-70, 170);
      ctx.lineTo(70, 170);
      ctx.lineTo(50, 60);
      ctx.lineTo(-50, 60);
      ctx.closePath();
      ctx.fill();
      txt(ctx, "comprobar", 0, 240, 38, { color: P.ink, weight: 800 });
      ctx.restore();
      ctx.restore();
    },
  },
  // 10 · Vale, ¿y qué pinta aquí un libro de los noventa?
  {
    mascot: "left",
    gesture: "shrug",
    draw: (ctx, a) => {
      const { lt, dur, t } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.08, cx: 1000, cy: 480 });
      office(ctx, t);
      desk(ctx, 700, 620, 600);
      book(ctx, 1000, 520, 150, 190, "XP", "1999", P.teal, -0.05);
      const q = appear(lt, 0.5, 0.5);
      txt(ctx, "?", 1160, 330 + Math.sin(t * 2) * 6, 140, { color: P.ink, weight: 900, alpha: q });
    },
  },
  // 11 · si ya sabemos que funcionan, ¿y si las subimos al máximo? Como el volumen de un amplificador, hasta el diez.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx, "#ece7df");
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.06 });
      ctx.fillStyle = "#2b2830";
      rr(ctx, 360, 340, 1200, 380, 30);
      ctx.fill();
      ctx.fillStyle = "#3d3944";
      rr(ctx, 400, 380, 1120, 300, 20);
      ctx.fill();
      ["revisar", "tests", "integrar", "diseño"].forEach((lab, i) => {
        const x = 540 + i * 280;
        const k = ease((lt - b("diez") + 1.4 - i * 0.15) / 1.2);
        const v = lerp(4 + i, 10, k);
        ctx.fillStyle = "#d8d4cc";
        circle(ctx, x, 500, 80);
        ctx.fill();
        const ang = -Math.PI * 0.75 + (v / 10) * Math.PI * 1.5;
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x, 500);
        ctx.lineTo(x + Math.sin(ang) * 66, 500 - Math.cos(ang) * 66);
        ctx.stroke();
        txt(ctx, String(Math.round(v)), x, 618, 36, { color: v >= 10 ? P.yellow : "#d8d4cc", weight: 900 });
        txt(ctx, lab, x, 390, 26, { color: "#d8d4cc", weight: 700 });
      });
      person(ctx, { x: 1700, y: stand(0.7), s: 0.7, dir: -1, t, pose: lt > b("diez") - 1.4 ? POSES.point : POSES.stand, face: "happy", outfit: { kind: "shirt", color: "#6c8f6e" } });
    },
  },
  // 12 · revisar todo el rato: dos personas un teclado · test antes · juntar muchas veces al día
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx);
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      const p1 = appear(lt, b("revisar"), 0.5);
      const p2 = appear(lt, b("tests"), 0.5);
      const p3 = appear(lt, b("juntar"), 0.5);
      // 1: pareja
      ctx.save();
      ctx.globalAlpha = p1;
      desk(ctx, 160, 600, 420);
      monitor(ctx, 280, 400, 180, 120, (c, w, h) => codeLines(c, w, h, t, 2, 6));
      keyboard(ctx, 300, 576, 140);
      chair(ctx, 255, 600, 0.48);
      chair(ctx, 475, 600, 0.48);
      person(ctx, { x: 280, y: 590, s: 0.48, t, dir: 1, pose: POSES.type(t), seed: 1 });
      person(ctx, { x: 450, y: 590, s: 0.48, t, dir: -1, pose: watch(t), seed: 4, outfit: { kind: "shirt", color: P.blue } });
      ctx.restore();
      // 2: test antes que el código
      ctx.save();
      ctx.globalAlpha = p2;
      terminal(ctx, 790, 380, 340, 260, (c) => {
        testList(c, 24, 50, 300, [{ name: "test", state: "fail" }], 40);
        const code = clamp((lt - b("antes") - 0.6) / 1);
        if (code > 0) codeLines(c, 340, 260, t, 7, 6, code);
      });
      ctx.restore();
      // 3: juntar muchas veces al día
      ctx.save();
      ctx.globalAlpha = p3;
      gitGraph(ctx, 1340, 520, 440, t, 0, clamp((lt - b("juntar")) / 2.5));
      ctx.restore();
    },
  },
  // 13 · doce prácticas ... Beck las publica en 1999, Extreme Programming Explained.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      office(ctx, t);
      whiteboard(ctx, 380, 130, 1100, 520);
      const k = appear(lt, b("publica"), 0.6);
      PRACTICAS.forEach((p, i) => {
        const cx = 500 + (i % 6) * 172;
        const cy = 270 + Math.floor(i / 6) * 230;
        card12(ctx, cx, cy, 0.9, p, 0, appear(lt, 0.2 + i * 0.12, 0.3) * (1 - k * 0.75));
      });
      if (k > 0) book(ctx, 930, 400 + (1 - k) * 60, 260 * k, 340 * k, "XP", "Explained · 1999", P.teal, -0.04);
    },
  },
  // 14 · ¿Y qué pasó? Que ganó Scrum.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.06, cx: 900 });
      office(ctx, t);
      scrumBoard(ctx, 420, 150, 760, 460, t);
      const tr = appear(lt, b("gano"), 0.5);
      if (tr > 0) trophy(ctx, 1320, 640 - tr * 40, 1.2);
    },
  },
  // 15 · Scrum: reuniones, sprints, pósits; no impone práctica técnica. XP pedía disciplina; dos ingenieros un teclado: ningún jefe lo firmaba.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      office(ctx, t);
      const right = ease((lt - b("xp") + 0.3) / 0.8);
      ctx.save();
      ctx.translate(-right * 700, 0);
      scrumBoard(ctx, 520, 150, 760, 440, t);
      ctx.restore();
      if (right > 0) {
        ctx.save();
        ctx.globalAlpha = right;
        desk(ctx, 700, 620, 500);
        monitor(ctx, 830, 400, 240, 160, (c, w, h) => codeLines(c, w, h, t, 3, 8));
        keyboard(ctx, 860, 596, 180);
        chair(ctx, 832, 620, 0.55);
        chair(ctx, 1078, 620, 0.55);
        person(ctx, { x: 860, y: 610, s: 0.55, t, dir: 1, pose: POSES.type(t), seed: 2 });
        person(ctx, { x: 1050, y: 610, s: 0.55, t, dir: -1, pose: watch(t), seed: 5, outfit: { kind: "shirt", color: P.blue } });
        const boss = appear(lt, b("jefe") - 0.6, 0.5);
        if (boss > 0) {
          person(ctx, { x: 1500, y: stand(0.75), s: 0.75, dir: -1, t, face: "worried", pose: { lean: 0, armB: [-0.2, 0.1], armF: [1.2 + Math.sin(t * 8) * 0.3, 1.2], legB: [-0.12, 0.05], legF: [0.12, -0.05] }, outfit: { kind: "shirt", color: "#5b5f6b" } });
          txt(ctx, "€ x2", 1500, 250, 48, { color: P.red, weight: 900, alpha: boss });
        }
        ctx.restore();
      }
    },
  },
  // 16 · Fowler, 2009: flaccid Scrum. Todas las reuniones, sin disciplina técnica; el código se estropea como una nevera que nadie limpia.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05, cx: 860 });
      office(ctx, t);
      // reunión diaria de pie
      [0, 1, 2, 3].forEach((i) => {
        const s = 0.6;
        person(ctx, { x: 300 + i * 150, y: stand(s), s, dir: i < 2 ? 1 : -1, t, seed: i, face: "neutral", pose: POSES.stand, outfit: { kind: "shirt", color: [P.blue, "#6c8f6e", P.red, "#5b5f6b"][i] } });
      });
      const name = appear(lt, b("fowler"), 0.4) * (1 - appear(lt, b("equipos") - 0.2, 0.3));
      txt(ctx, "Martin Fowler · 2009", 860, 150, 40, { color: P.ink, weight: 900, alpha: name });
      const fl = appear(lt, b("flaccid"), 0.4);
      txt(ctx, "flaccid Scrum", 860, 215, 54, { color: P.teal, weight: 900, alpha: fl });
      const rot = clamp((lt - b("estropeando")) / 3);
      fridge(ctx, 1180, 330, lt > b("nevera") - 0.4 ? 1 : 0.0, rot);
    },
  },
  // 17 · Ahora mete agentes en un equipo así. El mismo desorden, pero a toda velocidad.
  {
    mascot: "left",
    gesture: "shrug",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      office(ctx, t);
      const fast = lt > b("velocidad") - 0.8 ? 2.4 : 1;
      for (let i = 0; i < 3; i++) {
        const x = ((t * 260 * fast + i * 640) % 2200) - 140;
        agent(ctx, { x, y: stand(0.62), s: 0.62, t: t + i, pose: POSES.run(t * fast + i, 12), seed: i });
      }
      const r = rng(5);
      for (let i = 0; i < 14; i++) {
        const sx = (r() * W + t * 300 * fast) % W;
        const sy = 200 + r() * 450 + Math.sin(t * 3 + i) * 20;
        sheet(ctx, sx, sy, 60, 80, t * 2 + i, 3);
      }
    },
  },
  // 18 · lo que hacía caro XP era teclear. Y teclear ya no te toca a ti.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05 });
      office(ctx, t);
      desk(ctx, 560, 640, 800);
      keyboard(ctx, 760, 614, 340);
      monitor(ctx, 760, 360, 360, 220, (c, w, h) => codeLines(c, w, h, t, 9, 10, clamp((lt - b("toca") + 0.5) / 2)));
      const robo = lt > b("toca") - 0.8;
      typist(ctx, robo ? 1300 : 640, t, { robot: robo, dir: robo ? -1 : 1 });
      // etiqueta de precio del teclado
      const cheap = ease((lt - b("teclear", 2)) / 0.8);
      ctx.save();
      ctx.translate(930, 520);
      ctx.rotate(0.12);
      ctx.fillStyle = P.yellow;
      rr(ctx, -110, -36, 220, 72, 10);
      ctx.fill();
      txt(ctx, cheap > 0.5 ? "0,01 €" : "caro", 0, 2, 38, { color: P.ink, weight: 900 });
      ctx.restore();
    },
  },
  // 19 · Primer hábito: el test va antes que el código.
  { mascot: "left", draw: (ctx, a) => titleCard(ctx, a, "Hábito 1", "el test va primero") },
  // 20 · pereza en los noventa ... con un agente el test es el encargo. Prompt vago = hueco para inventar. Test en rojo = listón a altura exacta.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx, "#e9efe9");
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      ctx.fillStyle = P.floor;
      ctx.fillRect(-400, FY, W + 800, 600);
      // los noventa: alguien escribe todo a mano, con pereza (se va antes del prompt vago)
      const hand = 1 - appear(lt, b("encargo") - 0.4, 0.5);
      if (hand > 0) {
        ctx.save();
        ctx.globalAlpha = hand;
        desk(ctx, 180, 640, 420);
        monitor(ctx, 300, 430, 200, 130, (c, w, h) => codeLines(c, w, h, t, 21, 7, clamp(lt / 6)));
        keyboard(ctx, 320, 614, 160);
        person(ctx, { x: 560, y: 680, s: 0.56, dir: -1, t, face: "worried", pose: POSES.type(t * 0.6) });
        chair(ctx, 590, 690, 0.56);
        ctx.restore();
      }
      // el test en rojo llega al agente como encargo
      const enc = appear(lt, b("encargo") - 0.2, 0.5) * (1 - appear(lt, b("vago") - 0.3, 0.4));
      if (enc > 0) {
        ctx.save();
        ctx.globalAlpha = enc;
        terminal(ctx, 820, 260, 420, 130, (c) => testList(c, 30, 64, 380, [{ name: "test_del_encargo", state: "fail" }], 44));
        ctx.restore();
      }
      // nube de prompt vago
      const vago = appear(lt, b("vago"), 0.5) * (1 - appear(lt, b("liston") - 1.2, 0.5));
      if (vago > 0) {
        ctx.save();
        ctx.globalAlpha = vago;
        ctx.filter = "blur(2px)";
        ctx.fillStyle = "#cfd6dd";
        [[760, 330, 90], [860, 300, 110], [970, 330, 90]].forEach(([x, y, r]) => {
          circle(ctx, x, y, r);
          ctx.fill();
        });
        ctx.filter = "none";
        txt(ctx, "?", 860, 310, 120, { color: P.grey, weight: 900 });
        ctx.restore();
      }
      // listón
      const lis = appear(lt, b("liston") - 0.3, 0.5);
      if (lis > 0) {
        ctx.save();
        ctx.globalAlpha = lis;
        ctx.fillStyle = P.ink;
        ctx.fillRect(1100, 480, 14, FY - 480);
        ctx.fillRect(1400, 480, 14, FY - 480);
        ctx.fillStyle = P.red;
        rr(ctx, 1090, 468, 334, 26, 8);
        ctx.fill();
        ctx.restore();
      }
      const jump = clamp((lt - b("exacta")) / 1.4);
      const jx = lerp(800, 1700, jump);
      const jy = stand(0.6) - Math.sin(Math.PI * jump) * 360;
      agent(ctx, { x: lis > 0 ? jx : 700, y: lis > 0 ? jy : stand(0.6), s: 0.6, dir: 1, t, pose: jump > 0 && jump < 1 ? POSES.run(t, 10) : POSES.stand });
      if (jump >= 1) {
        ctx.fillStyle = P.green;
        rr(ctx, 1090, 468, 334, 26, 8);
        ctx.fill();
      }
    },
  },
  // 21 · estudios académicos de 2024: tests + enunciado => el código acierta más.
  {
    mascot: "left",
    gesture: "point",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx);
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05 });
      for (let i = 0; i < 4; i++) {
        const p = appear(lt, b("estudios") + i * 0.2, 0.4);
        if (p > 0) {
          ctx.save();
          ctx.globalAlpha = p;
          sheet(ctx, 600 + i * 40, 520 - i * 30, 300, 400, -0.08 + i * 0.05, 9);
          ctx.restore();
        }
      }
      txt(ctx, "2024", 680, 250, 60, { color: P.teal, weight: 900, alpha: appear(lt, b("estudios"), 0.4) });
      // indicador de acierto (sin cifras)
      const k = ease((lt - b("acierta")) / 1.2);
      ctx.fillStyle = "#d9dde2";
      rr(ctx, 1200, 260, 120, 460, 20);
      ctx.fill();
      ctx.fillStyle = P.green;
      const h0 = 180 + 220 * k;
      rr(ctx, 1200, 720 - h0, 120, h0, 20);
      ctx.fill();
      txt(ctx, "acierto", 1260, 770, 34, { color: P.ink, weight: 800 });
      void t;
    },
  },
  // 22 · dos normas: un test pequeño cada vez; prohibido que el agente borre o reescriba un test. Lo que se toca es el código.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      office(ctx, t);
      const one = appear(lt, b("pequeno"), 0.4);
      terminal(ctx, 480, 150, 720, 420, (c) => {
        testList(c, 40, 60, 640, [{ name: "un_test_pequeño", state: lt > b("codigo") + 0.6 ? "pass" : "fail", alpha: one }], 46);
        if (lt > b("codigo")) codeLines(c, 720, 420, t, 12, 7, clamp((lt - b("codigo")) / 1.2));
      });
      // el agente intenta borrar el test y choca con un candado
      const reach = ease((lt - b("prohibido")) / 0.6) * (1 - ease((lt - b("prohibido") - 1.5) / 0.6));
      agent(ctx, { x: 1460 - reach * 120, y: stand(0.7), s: 0.7, dir: -1, t, pose: reach > 0.3 ? POSES.point : POSES.stand });
      const lock = appear(lt, b("prohibido") + 0.4, 0.4);
      if (lock > 0) {
        ctx.save();
        ctx.globalAlpha = lock;
        ctx.translate(1240, 230);
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(0, -20, 36, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = P.yellow;
        rr(ctx, -56, -20, 112, 90, 12);
        ctx.fill();
        ctx.fillStyle = P.ink;
        circle(ctx, 0, 20, 12);
        ctx.fill();
        ctx.restore();
      }
    },
  },
  // 23 · Segundo hábito
  { mascot: "left", draw: (ctx, a) => titleCard(ctx, a, "Hábito 2", "integrar a menudo") },
  // 24 · Nada de ramas de tres semanas que vuelven convertidas en monstruo ... rasguño ... una PR pequeña se lee en lo que dura un café.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx, "#eef0f3");
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      const monster = clamp((lt - b("ramas")) / 2.5) * (1 - appear(lt, b("integrais") - 0.3, 0.6));
      const small = clamp((lt - b("integrais")) / 3);
      gitGraph(ctx, 260, 520, 1300, t, monster, small);
      const cafe = appear(lt, b("cafe") - 0.8, 0.5);
      if (cafe > 0) {
        ctx.save();
        ctx.globalAlpha = cafe;
        sheet(ctx, 1280, 260, 150, 120, -0.06, 3);
        ctx.fillStyle = "#f4f0e8";
        rr(ctx, 1460, 210, 100, 110, 12);
        ctx.fill();
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(1565, 265, 26, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.fillStyle = "#6b4226";
        ctx.fillRect(1470, 220, 80, 14);
        ctx.restore();
      }
    },
  },
  // 25 · Tercer hábito ... dos personas con un solo teclado ... el segundo asiento lo ocupa el agente.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05, cx: 1000 });
      office(ctx, t);
      txt(ctx, "Hábito 3", 1000, 140, 60, { color: P.teal, weight: 900, alpha: appear(lt, 0.1, 0.4) });
      desk(ctx, 640, 620, 720);
      monitor(ctx, 850, 380, 300, 190, (c, w, h) => codeLines(c, w, h, t, 5, 9));
      keyboard(ctx, 880, 596, 240);
      chair(ctx, 830, 640, 0.6);
      chair(ctx, 1180, 640, 0.6);
      person(ctx, { x: 860, y: 630, s: 0.6, t, dir: 1, pose: POSES.type(t), seed: 1 });
      const swap = ease((lt - b("agente") + 0.2) / 0.8);
      if (swap < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - swap;
        person(ctx, { x: 1150 + swap * 300, y: 630, s: 0.6, t, dir: -1, pose: watch(t), seed: 4, outfit: { kind: "shirt", color: P.blue } });
        ctx.restore();
      }
      if (swap > 0) {
        ctx.save();
        ctx.globalAlpha = swap;
        agent(ctx, { x: 1150, y: 630, s: 0.6, t, dir: -1, pose: POSES.type(t) });
        ctx.restore();
      }
    },
  },
  // 26 · coche de rally: él conduce, tú copiloto con el mapa.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      // paisaje en movimiento
      const g = ctx.createLinearGradient(0, 0, 0, 700);
      g.addColorStop(0, P.sky);
      g.addColorStop(1, P.skyLow);
      ctx.fillStyle = g;
      ctx.fillRect(-400, -400, W + 800, 1100);
      ctx.fillStyle = "#9cc29a";
      for (let i = -1; i < 6; i++) {
        const x = (((i * 520 - t * 120) % 3120) + 3120) % 3120 - 600;
        ctx.beginPath();
        ctx.ellipse(x, 640, 420, 180, 0, Math.PI, 0);
        ctx.fill();
      }
      ctx.fillStyle = "#c9a874";
      ctx.fillRect(-400, 640, W + 800, 500);
      ctx.fillStyle = "#b59466";
      for (let i = 0; i < 30; i++) {
        const x = (((i * 140 - t * 900) % 4200) + 4200) % 4200 - 400;
        ctx.fillRect(x, 760, 60, 10);
      }
      const cx = 960 + Math.sin(t * 1.5) * 20;
      car(ctx, cx, 760, t, P.red);
      // piloto (agente) y copiloto (tú)
      agent(ctx, { x: cx + 30, y: 700, s: 0.32, dir: 1, t, pose: { lean: 0.2, armB: [1.4, 0.3], armF: [1.5, 0.2], legB: [1.5, -1.4], legF: [1.5, -1.4] } });
      person(ctx, { x: cx - 50, y: 700, s: 0.32, dir: 1, t, pose: { lean: 0.05, armB: [0.9, 0.4], armF: [1.1, 0.3], legB: [1.5, -1.4], legF: [1.5, -1.4] } });
      const map = appear(lt, b("mapa") - 0.2, 0.4);
      if (map > 0) {
        ctx.save();
        ctx.globalAlpha = map;
        ctx.translate(cx - 20, 560);
        ctx.rotate(-0.1);
        ctx.fillStyle = P.paper;
        ctx.fillRect(-60, -40, 120, 80);
        ctx.strokeStyle = P.red;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-40, 20);
        ctx.bezierCurveTo(-10, -30, 10, 30, 40, -20);
        ctx.stroke();
        ctx.restore();
      }
      const lab = appear(lt, b("conduce"), 0.4) * (1 - appear(lt, b("copiloto") - 0.1, 0.3));
      txt(ctx, "conduce", cx + 40, 470, 40, { color: P.ink, weight: 900, alpha: lab });
      const lab2 = appear(lt, b("copiloto"), 0.4);
      txt(ctx, "copiloto", cx - 40, 470, 40, { color: P.ink, weight: 900, alpha: lab2 });
    },
  },
  // 27 · augmented coding vs vibe coding
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx);
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      const l = appear(lt, b("augmented"), 0.5);
      const r = appear(lt, b("vibe"), 0.5);
      ctx.fillStyle = "#d9dde2";
      ctx.fillRect(958, 140, 4, 640 * r);
      ctx.save();
      ctx.globalAlpha = l;
      txt(ctx, "augmented coding", 620, 180, 50, { color: P.teal, weight: 900 });
      agent(ctx, { x: 520, y: stand(0.6), s: 0.6, dir: 1, t, pose: POSES.point });
      person(ctx, { x: 760, y: stand(0.6), s: 0.6, dir: -1, t, pose: POSES.inspect(t), face: "neutral" });
      sheet(ctx, 640, 330, 110, 140, -0.06, 5);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = r;
      txt(ctx, "vibe coding", 1340, 180, 50, { color: P.grey, weight: 900 });
      agent(ctx, { x: 1220, y: stand(0.6), s: 0.6, dir: 1, t, pose: POSES.run(t, 14) });
      person(ctx, { x: 1480, y: stand(0.6), s: 0.6, dir: -1, t, face: "worried", pose: { lean: 0, armB: [-0.4, 2.4], armF: [0.4, 2.4], legB: [-0.12, 0.05], legF: [0.12, -0.05] } });
      ctx.restore();
    },
  },
  // 28 · ¿Entonces un método de los noventa lo arregla todo? Pues no. Tiene dos agujeros.
  {
    mascot: "right",
    gesture: "shrug",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.06 });
      office(ctx, t);
      ctx.fillStyle = "#d4c6ad";
      ctx.fillRect(460, 200, 1000, 520);
      ctx.strokeStyle = "#bba98b";
      ctx.lineWidth = 4;
      for (let y = 200; y < 720; y += 52) for (let x = 460 + ((y / 52) % 2) * 50; x < 1460; x += 100) ctx.strokeRect(x, y, 100, 52);
      [0, 1].forEach((i) => {
        const p = appear(lt, b("agujeros") + i * 0.35, 0.35);
        if (p <= 0) return;
        ctx.fillStyle = "#2b2830";
        ctx.beginPath();
        const hx = 720 + i * 480;
        for (let k = 0; k <= 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          const rad = (70 + ((k * 37) % 20)) * p;
          ctx.lineTo(hx + Math.cos(ang) * rad, 460 + Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        txt(ctx, String(i + 1), hx, 460, 56, { color: P.paper, weight: 900, alpha: p });
      });
    },
  },
  // 29 · agujero 1: pasa los tests en segundos pero no sabe qué necesita el usuario; todo en verde y nadie lo pidió.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      office(ctx, t);
      terminal(ctx, 560, 140, 560, 360, (c) => {
        testList(c, 30, 50, 500, ["pantalla_nueva", "boton_azul", "exportar_xml", "modo_oscuro", "animacion"].map((n, i) => ({ name: n, state: lt > b("segundos") + i * 0.12 ? "pass" : "pending" })) as any, 40);
      });
      agent(ctx, { x: 1300, y: stand(0.65), s: 0.65, dir: -1, t, pose: lt > b("segundos") ? POSES.cheer(t) : POSES.stand });
      const u = appear(lt, b("usuario") - 0.4, 0.5);
      if (u > 0) {
        person(ctx, { x: 1620, y: stand(0.7), s: 0.7, dir: -1, t, face: lt > b("nadie") ? "worried" : "neutral", pose: POSES.stand, outfit: { kind: "shirt", color: "#c36d3e" }, alpha: u });
        bubble(ctx, 1620, 260, 160, 120, appear(lt, b("nadie"), 0.4), -20, -1);
        txt(ctx, "?", 1620, 262, 90, { color: P.ink, weight: 900, alpha: appear(lt, b("nadie"), 0.4) });
      }
    },
  },
  // 30 · agujero 2: un test solo comprueba lo que pediste; el agente se pone su propio examen; se cuelan mala arquitectura y fallos de seguridad.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05 });
      office(ctx, t);
      desk(ctx, 540, 620, 640);
      agent(ctx, { x: 700, y: 630, s: 0.6, dir: 1, t, pose: POSES.type(t) });
      chair(ctx, 650, 690, 0.6);
      const ex = appear(lt, b("examen") - 0.3, 0.4);
      if (ex > 0) {
        ctx.save();
        ctx.globalAlpha = ex;
        sheet(ctx, 960, 560, 200, 260, -0.05, 6);
        const grade = appear(lt, b("examen") + 0.6, 0.4);
        txt(ctx, "10", 1000, 480, 80, { color: P.red, weight: 900, alpha: grade });
        ctx.restore();
      }
      // bichos que se cuelan
      const bugs = clamp((lt - b("cuelan")) / 4);
      for (let i = 0; i < 6; i++) {
        const k = clamp(bugs * 2 - i * 0.2);
        if (k <= 0) continue;
        const x = lerp(1800, 1300, k) + Math.sin(t * 8 + i) * 6;
        const y = 700 + (i % 3) * 22;
        ctx.fillStyle = P.ink;
        ctx.beginPath();
        ctx.ellipse(x, y, 22, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 3;
        for (const lx of [-12, 0, 12]) {
          ctx.beginPath();
          ctx.moveTo(x + lx, y);
          ctx.lineTo(x + lx + Math.sin(t * 20 + lx) * 4, y + 22);
          ctx.stroke();
        }
      }
      // checks verdes que no ven nada
      terminal(ctx, 1260, 170, 440, 170, (c) => testList(c, 30, 50, 400, [{ name: "test_flojito", state: "pass" }, { name: "otro_test", state: "pass" }], 40));
    },
  },
  // 31 · Y ahora sí, la práctica que te debía. La que funciona al revés.
  {
    mascot: "left",
    gesture: "point",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.1 });
      office(ctx, t);
      whiteboard(ctx, 560, 150, 800, 480);
      const inA = appear(lt, 0.2, 0.6);
      const flip = 1 - ease((lt - b("reves")) / 0.6);
      card12(ctx, 960 + (1 - inA) * 900, 390, 1.6, "ritmo sostenible", flip, inA, true);
    },
  },
  // 32 · Ritmo sostenible: en los noventa, semana de 40 horas. A su hora, a casa.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      office(ctx, t);
      clock(ctx, 760, 300, 110, lerp(9, 18, clamp(lt / Math.max(dur - 1, 1))));
      txt(ctx, "40 h", 760, 470, 60, { color: P.teal, weight: 900, alpha: appear(lt, b("cuarenta"), 0.4) });
      // puerta
      ctx.fillStyle = P.woodDark;
      ctx.fillRect(1300, 300, 220, 460);
      ctx.fillStyle = "#e9e2d0";
      circle(ctx, 1490, 540, 10);
      ctx.fill();
      const leave = clamp((lt - b("casa") + 0.8) / 1.6);
      if (leave < 1) person(ctx, { x: lerp(1050, 1420, leave), y: stand(0.66), s: 0.66, dir: 1, t, pose: leave > 0 ? POSES.run(t, 7) : POSES.stand, face: "happy", outfit: { kind: "shirt", color: P.blue } });
    },
  },
  // 33 · el agente no se cansa ... montaña de pull requests ... el que acaba agotado eres tú.
  {
    mascot: "left",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.05 });
      office(ctx, t, { night: 1 });
      desk(ctx, 1080, 640, 620);
      monitor(ctx, 1240, 400, 300, 190, (c, w, h) => codeLines(c, w, h, t * 3, Math.floor(t * 4), 10));
      keyboard(ctx, 1280, 614, 220);
      typist(ctx, 1600, t * 2, { robot: true, dir: -1 });
      const n = Math.floor(5 + 60 * clamp((lt - b("montana") + 1) / 4));
      pile(ctx, 700, 740, n, 8);
      const tired = appear(lt, b("agotado") - 0.4, 0.4);
      person(ctx, { x: 420, y: stand(0.66) + tired * 20, s: 0.66, dir: 1, t, face: tired > 0.5 ? "worried" : "neutral", pose: { lean: 0.15 + tired * 0.25, armB: [0.2, 0.2], armF: [0.3, 0.2], legB: [-0.12, 0.05], legF: [0.12, -0.05], headTilt: tired * 0.3 }, outfit: { kind: "shirt", color: P.blue } });
    },
  },
  // 34 · ritmo sostenible = frenar a la máquina, limitar el trabajo abierto. Antes protegía al que escribía; ahora al que revisa.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx, "#edf0ea");
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.04 });
      ctx.fillStyle = P.floor;
      ctx.fillRect(-400, FY, W + 800, 600);
      // cola de PR con barrera: solo pasan 3
      const lim = appear(lt, b("limitas"), 0.4);
      for (let i = 0; i < 8; i++) {
        const x = 300 + i * 130;
        const inside = i >= 5;
        const ok = inside || lim < 0.5;
        sheet(ctx, x, 650, 100, 130, (i % 2 ? 0.05 : -0.05), 4, ok ? P.paper : "#e2ddd2");
      }
      if (lim > 0) {
        ctx.save();
        ctx.globalAlpha = lim;
        ctx.fillStyle = P.red;
        ctx.fillRect(915, 480, 14, 300);
        ctx.fillStyle = "#fff";
        for (let k = 0; k < 4; k++) ctx.fillRect(915, 490 + k * 70, 14, 30);
        ctx.restore();
      }
      const fresh = appear(lt, b("fresca"), 0.4);
      person(ctx, { x: 1600, y: stand(0.7), s: 0.7, dir: -1, t, face: fresh > 0.5 ? "happy" : "neutral", pose: POSES.inspect(t), outfit: { kind: "shirt", color: P.blue } });
      // escudo que pasa del que escribe al que revisa
      const sh = ease((lt - b("ahora")) / 0.9);
      const showSh = appear(lt, b("antes"), 0.4);
      if (showSh > 0) {
        const x = lerp(330, 1600, sh);
        ctx.save();
        ctx.globalAlpha = showSh;
        ctx.translate(x, 300);
        ctx.fillStyle = P.teal;
        ctx.beginPath();
        ctx.moveTo(0, -60);
        ctx.lineTo(52, -38);
        ctx.lineTo(44, 30);
        ctx.lineTo(0, 64);
        ctx.lineTo(-44, 30);
        ctx.lineTo(-52, -38);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (sh < 0.98) typist(ctx, 260, t, { dir: 1 });
    },
  },
  // 35 · XP no se quedó en un cajón por ser mala idea... la disciplina separa ir rápido de estrellarse rápido.
  {
    mascot: "right",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      const g = ctx.createLinearGradient(0, 0, 0, 700);
      g.addColorStop(0, P.sky);
      g.addColorStop(1, P.skyLow);
      ctx.fillStyle = g;
      ctx.fillRect(-400, -400, W + 800, 1100);
      ctx.fillStyle = "#6e6a72";
      ctx.fillRect(-400, 560, W + 800, 600);
      ctx.fillStyle = "#f4f0e8";
      for (let i = 0; i < 20; i++) {
        const x = (((i * 200 - t * 700) % 4000) + 4000) % 4000 - 400;
        ctx.fillRect(x, 700, 100, 10);
      }
      const race = clamp((lt - b("separa")) / 2.2);
      // coche disciplinado: rápido y recto
      car(ctx, lerp(500, 1500, race), 660, t, P.teal);
      // coche sin disciplina: rápido y se estrella
      const cr = clamp((race - 0.55) / 0.3);
      ctx.save();
      ctx.globalAlpha = 1 - clamp((race - 0.9) / 0.1) * 0;
      car(ctx, lerp(500, 1250, Math.min(race, 0.75)), 900, t * (1 - cr), P.red, { crash: cr });
      ctx.restore();
      ctx.fillStyle = "#c9b79a";
      ctx.fillRect(1460, 760, 60, 240);
      if (cr > 0) {
        ctx.save();
        ctx.globalAlpha = 0.6 * (1 - clamp(cr - 0.5));
        ctx.fillStyle = "#e7e2d9";
        circle(ctx, 1430, 820, 90 * cr);
        ctx.fill();
        ctx.restore();
      }
    },
  },
  // 36 · ¿dejarías que un agente escribiera sus propios tests, o eso lo haces tú sí o sí? Te leo en los comentarios.
  {
    mascot: "right",
    gesture: "point",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      studio(ctx);
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      const a1 = appear(lt, b("agente"), 0.4);
      const a2 = appear(lt, b("haces"), 0.4);
      ctx.save();
      ctx.globalAlpha = a1;
      agent(ctx, { x: 620, y: stand(0.7), s: 0.7, dir: 1, t, pose: POSES.point });
      sheet(ctx, 760, 560, 120, 150, 0.05, 4);
      ctx.restore();
      txt(ctx, "o", 960, 480, 80, { color: P.grey, weight: 900, alpha: a2 });
      ctx.save();
      ctx.globalAlpha = a2;
      person(ctx, { x: 1300, y: stand(0.7), s: 0.7, dir: -1, t, pose: POSES.point, outfit: { kind: "shirt", color: P.blue } });
      sheet(ctx, 1160, 560, 120, 150, -0.05, 4);
      ctx.restore();
    },
  },
  // 37 · suscríbete a noticiasde.ia
  {
    mascot: "right",
    gesture: "wave",
    draw: (ctx, a) => {
      const { lt, dur, t, b } = a;
      cam(ctx, lt, dur, { z0: 1.0, z1: 1.03 });
      office(ctx, t);
      txt(ctx, "noticiasde.ia", 960, 360, 96, { color: P.ink, weight: 900, alpha: appear(lt, 0.2, 0.5) });
      const press = lt > b("suscribete") + 0.6;
      const p = appear(lt, b("suscribete") - 0.2, 0.4);
      if (p > 0) {
        ctx.save();
        ctx.globalAlpha = p;
        ctx.fillStyle = press ? "#d9d6cf" : "#e0322b";
        rr(ctx, 760, 470, 400, 100, 50);
        ctx.fill();
        txt(ctx, press ? "Suscrito" : "Suscribirse", 960, 522, 44, { color: press ? P.ink : "#fff", weight: 800 });
        ctx.restore();
      }
      void dur;
      plant(ctx, 360, 700, 1.2);
    },
  },
];

void [W, H, windowView, easeOut, rr];
