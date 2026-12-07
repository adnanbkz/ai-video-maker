import {
  C, Ctx, W, H, camera, circle, clamp, dust, easeInOut, easeOut, easeIn, glow, layer, lerp, pop, prog, rays, rng, rr, shake, text, title, vGrad,
} from "../kit/core";
import { POSES, blinkAt, figure } from "../kit/chars";
import {
  awning, building, bug, calendarPage, check, codeLines, envelope, flag, ground, key, laptop, lowerThird, magnifier, mix,
  padlock, phone, phpLogo, pill, progressBar, serverRack, skyDusk, streetLamp, tree, tv, webCard,
} from "../kit/props";
import { makeAt } from "../kit/timing";
import timing from "../php2shell.timing.json";

export const at = makeAt(timing as any);

export type Scene = { name: string; from: number; draw: (ctx: Ctx, t: number, lt: number) => void };

const RED_GLOW = "rgba(230,70,80,0.9)";
const TEAL_GLOW = "rgba(127,230,218,0.9)";

// ---------------- 1. Gancho: la ciudad en peligro ----------------
const sHook = (ctx: Ctx, t: number, lt: number) => {
  const tIA = at("y") - 0.05;
  ctx.save();
  camera(ctx, { zoom: 1 + lt * 0.016 });
  layer(ctx, 7, (c) => {
    skyDusk(c, 0);
    rays(c, 540, 820, t, 1300, 16, 0.1);
    glow(c, 540, 820, 330, "rgba(255,236,200,0.95)");
    c.fillStyle = "#fff4dc";
    circle(c, 540, 820, 130);
    c.fill();
    const r = rng(11);
    for (let i = 0; i < 9; i++) {
      const bw = 110 + r() * 90;
      const bh = 380 + r() * 380;
      building(c, i * 125 - 30, 1250 - bh, bw, bh + 400, { color: "#4a3b63", cols: 2, rows: 8, seed: i + 20 });
    }
  });
  const order = rng(5);
  const redAt: number[] = [];
  for (let k = 0; k < 200; k++) redAt.push(0.95 + order() * 2.2);
  let idx = 0;
  const bs = [
    { x: -20, w: 300, top: 980 },
    { x: 290, w: 250, top: 1120 },
    { x: 545, w: 260, top: 900 },
    { x: 815, w: 300, top: 1260 },
  ];
  bs.forEach((b, bi) =>
    building(ctx, b.x, b.top, b.w, H - b.top, {
      color: bi % 2 ? "#2d2240" : "#251c35",
      cols: 3,
      rows: 9,
      seed: bi + 1,
      win: () => {
        const ta = redAt[idx++ % redAt.length];
        const red = clamp((t - ta) / 0.15);
        const flick = red > 0 ? 0.75 + 0.25 * Math.sin(t * 20 + idx) : 1;
        return red > 0 ? { on: flick, color: "#ff4d5a" } : { on: 0.9 };
      },
    }),
  );
  // brillo rojo general según avanzan las alertas
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = `rgba(220,40,60,${0.45 * prog(t, 1.0, 2.2)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // robot IA en la azotea
  if (t > tIA) {
    const p = easeOut(prog(t, tIA, 0.5));
    const roof = 1260;
    const fx = 960;
    const fy = roof - 176 + (1 - p) * 300;
    ctx.save();
    ctx.beginPath();
    ctx.rect(815, 0, 300, roof);
    ctx.clip();
    // haz de luz del robot
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const ang = -2.35 + Math.sin((t - tIA) * 1.8) * 0.35;
    const hx = fx - 10;
    const hy = fy - 230;
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 900);
    g.addColorStop(0, `rgba(127,230,218,${0.35 * p})`);
    g.addColorStop(1, "rgba(127,230,218,0)");
    ctx.fillStyle = g;
    ctx.restore();
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const hx2 = fx - 10;
    const hy2 = fy - 230;
    const g2 = ctx.createRadialGradient(hx2, hy2, 0, hx2, hy2, 1000);
    g2.addColorStop(0, `rgba(127,230,218,${0.3 * p})`);
    g2.addColorStop(1, "rgba(127,230,218,0)");
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(hx2, hy2);
    ctx.arc(hx2, hy2, 1000, ang - 0.13, ang + 0.13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, roof);
    ctx.clip();
    figure(ctx, { x: fx, y: fy, s: 1.0, dir: -1, robot: true, pose: POSES.point, visor: 0.7 + 0.3 * Math.sin(t * 5), blink: blinkAt(t, 2) });
    ctx.restore();
  }
  ctx.restore();
  dust(ctx, t, 3, 30);
  title(ctx, "MILLONES DE WEBS", W / 2, 420, t, 0.95, { out: tIA, color: "#ffe9e4", glowColor: RED_GLOW });
  title(ctx, "EN PELIGRO", W / 2, 530, t, 1.9, { out: tIA, size: 104, color: "#ff8b8b", glowColor: RED_GLOW });
  title(ctx, "Y LO DESCUBRIÓ...", W / 2, 420, t, tIA, { size: 70 });
  title(ctx, "UNA IA", W / 2, 535, t, at("ia") - 0.1, { size: 120, color: "#e8fffb", glowColor: TEAL_GLOW });
};

// ---------------- 2. Noticiero: PHP2Shell ----------------
const sNews = (ctx: Ctx, t: number, lt: number) => {
  const tDos = at("dos") - 0.1;
  const tGrid = at("lenguaje") - 0.2;
  ctx.save();
  camera(ctx, { zoom: 1.0 + lt * 0.008, y: -lt * 2 });
  // habitación
  const bg = ctx.createRadialGradient(540, 760, 100, 540, 900, 1200);
  bg.addColorStop(0, "#4a3530");
  bg.addColorStop(1, "#140c0d");
  ctx.fillStyle = bg;
  ctx.fillRect(-100, -100, W + 200, H + 200);
  glow(ctx, 540, 760, 700, "rgba(90,130,200,0.35)");
  // mueble
  ctx.fillStyle = "#1c1214";
  rr(ctx, 40, 1180, 1000, 60, 10);
  ctx.fill();
  tv(ctx, 70, 520, 940, 600, (c) => {
    // presentador
    c.fillStyle = "#2a2230";
    circle(c, 230, 230, 82);
    c.fill();
    rr(c, 120, 330, 220, 230, 22);
    c.fill();
    // panel derecho
    c.fillStyle = "rgba(255,255,255,0.13)";
    c.fillRect(430, 70, 460, 380);
    if (t < tGrid) {
      const cr = prog(t, tDos + 0.1, 0.5);
      const sh = shake(t, tDos + 0.1, 8, 0.4);
      phpLogo(c, 660 + sh.x, 255 + sh.y, 0.95, cr);
      if (cr > 0) {
        text(c, "CVSS 9.2", 660, 405, { size: 34, color: "#ffd2d2", alpha: cr, spacing: 0.1 });
      }
    } else {
      const pg = prog(t, tGrid, 0.25);
      for (let i = 0; i < 10; i++) {
        const gx = 455 + (i % 5) * 88;
        const gy = 120 + Math.floor(i / 5) * 120;
        const on = i < 7 ? clamp((t - (at("siete") - 0.1) - i * 0.09) / 0.15) : 0;
        c.save();
        c.globalAlpha = pg;
        webCard(c, gx, gy, 74, 96, on);
        c.restore();
      }
      text(c, "7 / 10", 660, 390, { size: 64, color: "#fff4e0", alpha: clamp(prog(t, at("siete"), 0.3)), glowColor: "rgba(169,155,208,0.9)" });
    }
  });
  const lt1 = prog(t, 5.25, 0.45);
  const label = t < tDos ? "ÚLTIMA HORA: PHP2SHELL" : t < tGrid ? "2 FALLOS CRÍTICOS EN PHP" : "PHP: ~70% DE LAS WEBS";
  lowerThird(ctx, 70, 1000, 940, label, easeOut(lt1), 46);
  // icono EN DIRECTO
  if (lt1 > 0.5) {
    ctx.fillStyle = C.red;
    rr(ctx, 110, 555, 150, 46, 8);
    ctx.fill();
    circle(ctx, 134, 578, 8);
    ctx.fillStyle = Math.sin(t * 6) > 0 ? "#fff" : "#f3a1a1";
    ctx.fill();
    text(ctx, "EN VIVO", 210, 579, { size: 24, color: "#fff", spacing: 0.08 });
  }
  ctx.restore();
  // lista con brillo (como la referencia)
  const items: [string, number][] = [
    ["WORDPRESS", at("wordpress") - 0.05],
    ["TIENDAS ONLINE", at("tiendas") - 0.05],
    ["WIKIPEDIA", at("wikipedia") - 0.2],
  ];
  items.forEach(([s, t0], i) => {
    const a = clamp(prog(t, t0, 0.25));
    if (a <= 0) return;
    const y = 1262 + i * 62;
    const x = 110 + (1 - easeOut(a)) * -40;
    check(ctx, x + 22, y, 46, clamp(prog(t, t0, 0.3)), C.cream, 9);
    text(ctx, s, x + 70, y + 2, { size: 50, align: "left", spacing: 0.12, color: C.cream, glowColor: "rgba(244,178,107,0.85)", glowBlur: 22, alpha: a });
  });
  // cabeza del espectador en primer plano (desenfocada)
  layer(ctx, 12, (c) => {
    const hx = 1000 + Math.sin(t * 0.8) * 8;
    c.fillStyle = "#0b0709";
    circle(c, hx, 1560, 250);
    c.fill();
    rr(c, hx - 330, 1760, 660, 400, 160);
    c.fill();
    c.strokeStyle = "rgba(255,200,140,0.5)";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(hx, 1560, 250, Math.PI * 1.08, Math.PI * 1.55);
    c.stroke();
  });
  dust(ctx, t, 7, 25);
  title(ctx, "PHP2SHELL", W / 2, 410, t, 5.3, { size: 104, out: tGrid - 0.3 });
  title(ctx, "7 DE CADA 10 WEBS", W / 2, 410, t, at("siete") - 0.05, { size: 78 });
};

// ---------------- 3. El atacante ----------------
const sHack = (ctx: Ctx, t: number, lt: number) => {
  const tAtk = at("un") - 0.05;
  const tSin = at("sin") - 0.05;
  const tMem = at("hasta") - 0.1;
  const tRob = at("robar") - 0.1;
  const hacked = t > tSin;
  ctx.save();
  const sh = shake(t, tSin, 10, 0.5);
  camera(ctx, { zoom: 1.04 + lt * 0.01, x: sh.x, y: sh.y });
  layer(ctx, 8, (c) => {
    c.fillStyle = vGrad(c, 0, H, [
      [0, "#1d1526"],
      [1, "#0f0a14"],
    ]);
    c.fillRect(0, 0, W, H);
    // ventana con ciudad
    c.fillStyle = "#3b2f57";
    c.fillRect(90, 380, 420, 560);
    for (let i = 0; i < 4; i++) building(c, 90 + i * 105, 620 + (i % 2) * 80, 95, 400, { color: "#251c35", cols: 2, rows: 5, seed: 30 + i });
    c.strokeStyle = "#120d17";
    c.lineWidth = 22;
    c.strokeRect(90, 380, 420, 560);
    c.beginPath();
    c.moveTo(300, 380);
    c.lineTo(300, 940);
    c.stroke();
    glow(c, 300, 660, 420, "rgba(169,155,208,0.25)");
  });
  // servidor
  serverRack(ctx, 730, 700, 290, 560, t, hacked ? 1 : 0);
  if (hacked) glow(ctx, 875, 980, 420, "rgba(255,60,80,0.35)", 0.6 + 0.4 * Math.sin(t * 8));
  // candado sobre el servidor
  const lp = pop(prog(t, at("tomar") - 0.1, 0.4));
  if (lp > 0) padlock(ctx, 875, 640, 0.5 * lp, easeOut(prog(t, tSin + 0.05, 0.3)), hacked ? "#ff5a66" : C.warm);
  // silla
  ctx.fillStyle = "#1c1422";
  rr(ctx, 120, 930, 40, 300, 16);
  ctx.fill();
  rr(ctx, 120, 1180, 260, 34, 14);
  ctx.fill();
  ctx.fillRect(240, 1210, 18, 160);
  // escritorio
  ctx.fillStyle = "#2a1d2e";
  ctx.fillRect(380, 1250, W, 36);
  ctx.fillStyle = "#1a1220";
  ctx.fillRect(430, 1286, 24, 200);
  ctx.fillStyle = "#130d18";
  ctx.fillRect(0, 1370, W, H);
  // hacker
  const typing = t > tAtk && t < tMem + 2;
  figure(ctx, {
    x: 250,
    y: 1170,
    s: 1.2,
    dir: 1,
    pose: typing ? POSES.type(t) : POSES.sit,
    face: "evil",
    outfit: { kind: "hoodie", color: "#5a2a3a" },
    blink: blinkAt(t, 1),
  });
  laptop(ctx, 560, 1252, 1.1, (c, w, h) => {
    c.fillStyle = "#1a1018";
    c.fillRect(0, 0, w, h);
    codeLines(c, 16, 18, w - 30, 5, t, Math.floor(t * 6), "rgba(255,120,130,0.75)");
  }, "rgba(255,90,110,0.55)");
  // contraseña
  if (t > tSin - 0.2) {
    const a = pop(prog(t, tSin - 0.2, 0.4));
    ctx.save();
    ctx.translate(380, 610);
    ctx.scale(a * 0.9, a * 0.9);
    ctx.fillStyle = "rgba(20,14,26,0.92)";
    rr(ctx, -300, -70, 600, 140, 30);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,90,100,0.9)";
    ctx.lineWidth = 4;
    ctx.stroke();
    text(ctx, "CONTRASEÑA:", -120, -2, { size: 34, color: "#d9cbe8", spacing: 0.06 });
    text(ctx, "••••••", 140, 0, { size: 46, color: "#8a7d99" });
    ctx.strokeStyle = "#ff5a66";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(60, -30);
    ctx.lineTo(220, 30);
    ctx.stroke();
    ctx.restore();
  }
  // llaves volando del servidor al hacker
  if (t > tMem) {
    for (let k = 0; k < 6; k++) {
      const p = prog(t, tMem + 0.3 + k * 0.28, 1.0);
      if (p <= 0 || p >= 1) continue;
      const e = easeInOut(p);
      const x = lerp(840, 360, e);
      const y = lerp(950, 1000, e) - Math.sin(e * Math.PI) * 300;
      key(ctx, x, y, 0.55, e * 4 + k, k % 2 ? C.warm : "#ffd08a");
      glow(ctx, x, y, 90, "rgba(255,200,120,0.6)");
    }
    // flujo de memoria (binario)
    const r = rng(77);
    for (let k = 0; k < 26; k++) {
      const p = ((t - tMem) * 0.8 + r()) % 1;
      const x = lerp(790, 470, p);
      const y = lerp(760 + r() * 420, 1050 + r() * 120, p);
      text(ctx, r() > 0.5 ? "1" : "0", x, y, { size: 26, color: "rgba(255,150,150,0.8)", weight: 700, alpha: Math.sin(p * Math.PI) * clamp((t - tMem) * 2) });
    }
  }
  ctx.restore();
  dust(ctx, t, 8, 18, "255,160,160");
  title(ctx, "¿EL PROBLEMA?", W / 2, 410, t, at("el", 2) - 0.05, { size: 96, out: tAtk + 0.6 });
  title(ctx, "CONTROL TOTAL", W / 2, 410, t, at("control") - 0.1, { size: 92, out: tMem, color: "#ffe2e2", glowColor: RED_GLOW });
  title(ctx, "ROBAR CLAVES", W / 2, 410, t, tRob, { size: 96, color: "#ffe2e2", glowColor: RED_GLOW });
};

// ---------------- 4. Escondidos +10 años / los encontró una IA ----------------
const sHidden = (ctx: Ctx, t: number, lt: number) => {
  const tYears = at("estos") - 0.1;
  const tFind = at("encontró") - 0.25;
  const tJunto = at("junto") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.02 + lt * 0.01 });
  layer(ctx, 9, (c) => {
    c.fillStyle = vGrad(c, 0, H, [
      [0, "#2a2038"],
      [1, "#120c18"],
    ]);
    c.fillRect(0, 0, W, H);
    // pared con código gigante
    c.fillStyle = "#1a1322";
    rr(c, 80, 380, 920, 900, 30);
    c.fill();
    codeLines(c, 140, 440, 800, 24, t, 12, "rgba(255,225,190,0.25)");
    glow(c, 540, 800, 700, "rgba(244,178,107,0.15)");
  });
  ground(ctx, 1360, "#1b1422");
  // calendario que pasa años
  const out = easeIn(prog(t, tFind - 0.2, 0.45));
  if (out < 1) {
    const years = 2014 + Math.floor(clamp((t - tYears) / (at("escondidos") - tYears + 0.3)) * 12);
    const flipPhase = ((t - tYears) * 6) % 1;
    const flipping = t > tYears && years < 2026;
    const y0 = 760 - out * 1300;
    const p0 = pop(prog(t, at("lo", 2) - 0.1, 0.45));
    const bounce = flipping ? 1 + 0.06 * Math.pow(1 - flipPhase, 3) : 1;
    calendarPage(ctx, 540, y0, 1.25 * p0 * bounce, "AÑO", String(t > tYears ? years : 2014), flipping ? (1 - flipPhase) * 0.04 : 0);
    // bicho asomándose detrás del calendario
    const peek = Math.sin(t * 2.2) * 0.5 + 0.5;
    if (p0 > 0.9) bug(ctx, 760 + peek * 40, y0 + 210, 0.9, t, C.red, 0.5);
  }
  // escena de la IA
  if (t > tFind) {
    const e = easeOut(prog(t, tFind, 0.9));
    const rx = lerp(-200, 330, e);
    const walking = e < 0.98;
    const fx = figure(ctx, {
      x: rx,
      y: 1185,
      s: 1.0,
      dir: 1,
      robot: true,
      pose: walking ? POSES.run(t, 10) : POSES.inspect(t),
      visor: 0.8 + 0.2 * Math.sin(t * 4),
      blink: blinkAt(t, 3),
    });
    if (!walking) {
      magnifier(ctx, fx.handF[0] + 10, fx.handF[1] + 10, 0.9, 0.9);
      // cono de luz
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createLinearGradient(fx.handF[0], fx.handF[1], 760, 1300);
      g.addColorStop(0, "rgba(127,230,218,0.35)");
      g.addColorStop(1, "rgba(127,230,218,0.05)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(fx.handF[0] + 100, fx.handF[1] - 30);
      ctx.lineTo(620, 1340);
      ctx.lineTo(900, 1340);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const found = prog(t, tFind + 0.9, 0.3);
    const jump = found > 0 && found < 1 ? Math.sin(found * Math.PI) * 80 : 0;
    bug(ctx, 760, 1300 - jump, 0.95, t, C.red, found > 0 ? Math.sin(t * 30) * 0.1 : 0);
    if (found > 0) {
      text(ctx, "!", 820, 1150 - jump, { size: 90, color: "#ff8b8b", alpha: clamp(found * 3), glowColor: RED_GLOW });
      glow(ctx, 760, 1290, 200, "rgba(127,230,218,0.5)", found);
    }
  }
  ctx.restore();
  dust(ctx, t, 9, 25);
  title(ctx, "LO MÁS LOCO...", W / 2, 410, t, at("lo", 2) - 0.05, { size: 80, out: tYears + 0.4 });
  title(ctx, "+10 AÑOS ESCONDIDOS", W / 2, 410, t, at("diez", 2) - 0.1, { size: 74, out: tFind });
  title(ctx, "LO ENCONTRÓ UNA IA", W / 2, 410, t, tFind + 0.1, { size: 78, color: "#e8fffb", glowColor: TEAL_GLOW });
  const names = ["OpenAI", "Wiz", "Calif"];
  names.forEach((n, i) => {
    const a = pop(prog(t, tJunto + i * 0.22, 0.4));
    if (a > 0) {
      ctx.save();
      ctx.translate(250 + i * 290, 460);
      ctx.scale(a, a);
      pill(ctx, 0, 0, n, 1, 40);
      ctx.restore();
    }
  });
};

// ---------------- 5. 21 de octubre: parches ----------------
const sPatch = (ctx: Ctx, t: number, lt: number) => {
  const tCal = at("21") - 0.1;
  const tLogo = at("php", 2) - 0.1;
  const tPatch = at("parches") - 0.05;
  ctx.save();
  const sh = shake(t, tPatch + 0.25, 14, 0.5);
  camera(ctx, { zoom: 1 + lt * 0.012, x: sh.x, y: sh.y });
  layer(ctx, 6, (c) => {
    skyDusk(c, 0.15);
    rays(c, 540, 1000, t, 1500, 18, 0.09);
    glow(c, 540, 1000, 600, "rgba(255,210,150,0.45)");
  });
  const cp = pop(prog(t, tCal, 0.45));
  if (cp > 0) {
    calendarPage(ctx, 540, 700 - (1 - cp) * 200, 0.8 * cp, "OCTUBRE", "21", 0.04);
    const st = prog(t, tCal + 0.45, 0.25);
    if (st > 0) {
      ctx.save();
      ctx.translate(700, 830);
      ctx.rotate(-0.25);
      ctx.scale(2 - st, 2 - st);
      ctx.globalAlpha = st;
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 8;
      rr(ctx, -120, -40, 240, 80, 14);
      ctx.stroke();
      text(ctx, "2026", 0, 2, { size: 50, color: C.red, weight: 900, spacing: 0.1 });
      ctx.restore();
    }
  }
  const lp = pop(prog(t, tLogo, 0.45));
  if (lp > 0) {
    const pp = easeOut(prog(t, tPatch, 0.3));
    phpLogo(ctx, 540, 1150, 1.25 * lp, 1, pp);
    if (pp >= 1) {
      const sp = prog(t, tPatch + 0.3, 0.6);
      const r = rng(4);
      for (let k = 0; k < 12; k++) {
        const a = r() * Math.PI * 2;
        const d = 180 + sp * 220;
        ctx.fillStyle = `rgba(255,230,180,${1 - sp})`;
        circle(ctx, 540 + Math.cos(a) * d, 1150 + Math.sin(a) * d * 0.6, 8 * (1 - sp));
        ctx.fill();
      }
    }
  }
  ctx.restore();
  dust(ctx, t, 10, 30);
  title(ctx, "21 DE OCTUBRE", W / 2, 410, t, tCal, { size: 90, out: tPatch - 0.1 });
  title(ctx, "PARCHE DE EMERGENCIA", W / 2, 410, t, tPatch, { size: 72 });
};

// ---------------- 6. Filtración, ataques y webs apagadas ----------------
const sStreet = (ctx: Ctx, t: number, lt: number) => {
  const tLeak = at("pero") - 0.1;
  const tAtk = at("intentos") - 0.15;
  const tOff = at("gobiernos") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.06 - lt * 0.006, y: 20 });
  const offP = (i: number, j: number, seed: number) => {
    const r = rng(i * 31 + j * 7 + seed)();
    return clamp(1 - (t - (tOff + r * 2.2)) / 0.12);
  };
  layer(ctx, 5, (c) => {
    skyDusk(c, 0.25 + 0.3 * prog(t, tOff, 3));
    glow(c, 540, 500, 260, "rgba(255,236,200,0.8)", 1 - prog(t, tOff, 3) * 0.6);
    building(c, -60, 380, 360, 1300, { color: "#2f2440", cols: 3, rows: 12, seed: 61, win: (i, j) => ({ on: offP(i, j, 1) * (rng(i * 3 + j)() > 0.3 ? 1 : 0) }) });
    building(c, 800, 340, 360, 1300, { color: "#2f2440", cols: 3, rows: 12, seed: 62, win: (i, j) => ({ on: offP(i, j, 2) * (rng(i * 5 + j)() > 0.3 ? 1 : 0) }) });
  });
  // fachada central (cafetería / tienda)
  ctx.fillStyle = "#3a2d4c";
  ctx.fillRect(240, 700, 600, 760);
  ctx.fillStyle = "rgba(255,220,180,0.06)";
  ctx.fillRect(240, 700, 600, 8);
  // ventanas superiores
  building(ctx, 240, 700, 600, 330, { color: "#3a2d4c", cols: 4, rows: 2, seed: 70, win: (i, j) => ({ on: offP(i, j, 3) }) });
  // escaparate
  const shopOn = 1 - prog(t, tOff + 0.6, 0.4);
  ctx.fillStyle = mix("#2a2033", "#f2b46e", shopOn);
  ctx.fillRect(290, 1150, 500, 260);
  ctx.fillStyle = "#1b1424";
  for (let i = 1; i < 4; i++) ctx.fillRect(290 + i * 125 - 3, 1150, 6, 260);
  // persiana bajando
  const shut = easeInOut(prog(t, tOff + 0.3, 1.3));
  ctx.fillStyle = "#5b5068";
  ctx.fillRect(290, 1150, 500, 260 * shut);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  for (let y = 1150; y < 1150 + 260 * shut; y += 22) ctx.fillRect(290, y, 500, 4);
  awning(ctx, 260, 1060, 560, 70, 10);
  // letrero
  text(ctx, "WEB.COM", 540, 1015, { size: 40, color: C.cream, glowColor: "rgba(244,178,107,0.8)", alpha: 0.4 + 0.6 * shopOn, spacing: 0.15 });
  ground(ctx, 1410, "#211828");
  streetLamp(ctx, 950, 1430, 500, 1 - prog(t, tOff + 1.4, 0.2) + (prog(t, tOff + 1.4, 0.2) > 0 ? 0.15 * Math.sin(t * 40) : 0));
  tree(ctx, 130, 1440, 0.9);
  // dueño bajando la persiana
  figure(ctx, {
    x: 640,
    y: 1260,
    s: 0.85,
    dir: -1,
    pose: t > tOff + 0.2 ? POSES.pull(shut) : POSES.stand,
    face: t > tAtk ? "worried" : "happy",
    outfit: { kind: "scarf", color: "#d4553a" },
    blink: blinkAt(t, 4),
  });
  // carta filtrada
  if (t > tLeak && t < tAtk + 0.5) {
    const p = prog(t, tLeak, 2.0);
    const x = lerp(-200, 1300, easeInOut(p));
    const y = 560 + Math.sin(p * 9) * 60;
    envelope(ctx, x, y, 0.8, Math.sin(p * 7) * 0.3, clamp(p * 2));
    const r = rng(12);
    for (let k = 0; k < 6; k++) {
      const q = clamp(p * 1.4 - k * 0.08);
      ctx.save();
      ctx.translate(x - 120 - k * 70, y + Math.sin(t * 5 + k) * 50 + r() * 60 - 30);
      ctx.rotate(t * 3 + k);
      ctx.fillStyle = `rgba(243,235,224,${q * (1 - p)})`;
      ctx.fillRect(-26, -34, 52, 68);
      ctx.restore();
    }
  }
  // lluvia de ataques
  if (t > tAtk) {
    const r = rng(33);
    for (let k = 0; k < 18; k++) {
      const t0 = tAtk + r() * 2.5;
      const p = (t - t0) / 0.8;
      const x0 = r() * W;
      if (p < 0 || p > 1) continue;
      const x = x0 + p * 120;
      const y = lerp(-80, 900 + r() * 400, easeIn(p));
      ctx.strokeStyle = "rgba(255,80,90,0.85)";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x - 60, y - 160);
      ctx.lineTo(x, y);
      ctx.stroke();
      bug(ctx, x, y, 0.5, t, "#ff5a66", 2.9);
      glow(ctx, x, y, 90, "rgba(255,80,90,0.6)");
    }
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = `rgba(230,40,60,${0.35 * (0.6 + 0.4 * Math.sin(t * 7)) * prog(t, tAtk, 0.4) * (1 - prog(t, tOff + 2, 1))})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // etiquetas
  pill(ctx, 150, 640, "GOBIERNOS", pop(prog(t, tOff, 0.4)), 34);
  pill(ctx, 930, 600, "EMPRESAS", pop(prog(t, at("empresas") - 0.1, 0.4)), 34);
  ctx.restore();
  dust(ctx, t, 12, 25);
  title(ctx, "SE FILTRÓ UN DÍA ANTES", W / 2, 410, t, at("filtró") - 0.15, { size: 70, out: tAtk });
  title(ctx, "ATAQUES AL INSTANTE", W / 2, 410, t, tAtk + 0.1, { size: 74, out: tOff, color: "#ffe2e2", glowColor: RED_GLOW });
  title(ctx, "WEBS APAGADAS", W / 2, 410, t, at("apagaron") - 0.1, { size: 90 });
};

// ---------------- 7. Octubre Negro ----------------
const sBlack = (ctx: Ctx, t: number, lt: number) => {
  const tTitle = at("octubre", 2) - 0.08;
  const dark = easeInOut(prog(t, at("expertos") - 0.6, 1.4));
  ctx.save();
  const sh = shake(t, tTitle, 18, 0.6);
  camera(ctx, { zoom: 1.0 + lt * 0.02, x: sh.x, y: sh.y });
  layer(ctx, 3, (c) => {
    skyDusk(c, 0.6 + 0.35 * dark);
    rays(c, 540, 820, t, 1500, 20, 0.08 + 0.06 * dark, "255,140,60");
    glow(c, 540, 820, 380, "rgba(255,120,40,0.9)", 0.6 + 0.4 * dark);
  });
  // eclipse
  ctx.fillStyle = "#ffe2b8";
  circle(ctx, 540, 820, 170);
  ctx.fill();
  ctx.fillStyle = "#07050a";
  circle(ctx, 540 + (1 - dark) * 220, 820 - (1 - dark) * 40, 172);
  ctx.fill();
  // ciudad apagada
  const r = rng(90);
  for (let i = 0; i < 10; i++) {
    const bw = 100 + r() * 80;
    const bh = 300 + r() * 450;
    const x = i * 112 - 20;
    ctx.fillStyle = "#0b070e";
    ctx.fillRect(x, 1500 - bh, bw, bh + 500);
    for (let k = 0; k < 6; k++)
      if (r() > 0.85) {
        ctx.fillStyle = `rgba(255,120,60,${0.5 + 0.5 * Math.sin(t * 3 + k)})`;
        ctx.fillRect(x + 20 + (k % 2) * 40, 1500 - bh + 50 + k * 60, 24, 32);
      }
  }
  ctx.restore();
  // brasas
  dust(ctx, t * 2, 13, 50, "255,140,70");
  const tp = pop(prog(t, tTitle, 0.5));
  if (tp > 0) {
    ctx.save();
    ctx.translate(W / 2, 1180);
    ctx.scale(0.5 + 0.5 * tp, 0.5 + 0.5 * tp);
    text(ctx, "OCTUBRE", 0, -70, { size: 150, color: "#fff0e0", glowColor: "rgba(255,120,40,0.95)", glowBlur: 50, spacing: 0.06, maxWidth: 980 });
    text(ctx, "NEGRO", 0, 90, { size: 190, color: "#14090a", stroke: "#ff8a3c", strokeWidth: 10, glowColor: "rgba(255,120,40,0.9)", glowBlur: 40, spacing: 0.1, maxWidth: 980 });
    ctx.restore();
  }
  title(ctx, "LOS EXPERTOS LO LLAMAN...", W / 2, 410, t, at("expertos") - 0.1, { size: 56 });
};

// ---------------- 8. Actualiza PHP ----------------
const sUpdate = (ctx: Ctx, t: number, lt: number) => {
  const tUp = at("actualiza") - 0.1;
  const tDone = at("mismo") + 0.25;
  const done = t > tDone;
  ctx.save();
  camera(ctx, { zoom: 1.0 + lt * 0.015 });
  layer(ctx, 9, (c) => {
    c.fillStyle = vGrad(c, 0, H, [
      [0, "#3a2a3a"],
      [1, "#1a1018"],
    ]);
    c.fillRect(0, 0, W, H);
    glow(c, 800, 600, 600, "rgba(255,190,120,0.35)");
    // lámpara y estantería
    c.fillStyle = "#24172a";
    c.fillRect(80, 500, 300, 20);
    c.fillRect(80, 700, 300, 20);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = ["#8c3440", "#d9cfc4", "#e8893a"][i % 3];
      c.fillRect(100 + i * 40, 410 + (i % 2) * 12, 30, 90 - (i % 2) * 12);
    }
  });
  ctx.fillStyle = "#24172a";
  ctx.fillRect(0, 1240, W, H);
  laptop(ctx, 600, 1240, 1.75, (c, w, h) => {
    c.fillStyle = "#1c1424";
    c.fillRect(0, 0, w, h);
    text(c, done ? "PHP ACTUALIZADO" : "ACTUALIZANDO PHP...", w / 2, 90, { size: 34, color: C.cream, spacing: 0.06 });
    progressBar(c, 50, 160, w - 100, 34, easeInOut(prog(t, tUp + 0.2, tDone - tUp - 0.2)));
    text(c, done ? "8.5.12 ✓" : `${Math.round(100 * easeInOut(prog(t, tUp + 0.2, tDone - tUp - 0.2)))}%`, w / 2, 260, { size: 40, color: done ? "#9bf0b0" : "#d9cbe8" });
  });
  if (done) {
    const p = pop(prog(t, tDone, 0.4));
    ctx.save();
    ctx.translate(600, 690);
    ctx.scale(p, p);
    ctx.fillStyle = "#3aa86a";
    circle(ctx, 0, 0, 95);
    ctx.fill();
    check(ctx, 0, 6, 110, prog(t, tDone + 0.1, 0.3), "#fff", 20);
    ctx.restore();
    glow(ctx, 600, 690, 260, "rgba(155,240,176,0.5)", p);
  }
  figure(ctx, {
    x: 170,
    y: 1170,
    s: 1.0,
    dir: 1,
    pose: done ? POSES.cheer(t) : POSES.point,
    face: done ? "happy" : "neutral",
    outfit: { kind: "scarf", color: "#d4553a" },
    blink: blinkAt(t, 5),
  });
  ctx.restore();
  dust(ctx, t, 14, 25);
  title(ctx, "¿TIENES UNA WEB?", W / 2, 410, t, at("si", 1) - 0.05, { size: 84, out: tUp + 0.2 });
  title(ctx, "ACTUALIZA PHP HOY", W / 2, 410, t, tUp + 0.25, { size: 84 });
};

// ---------------- 9. Carrera IA vs hackers / al revés ----------------
const sRace = (ctx: Ctx, t: number, lt: number) => {
  const tWin = at("antes", 2) - 0.1;
  const tFlip = (at("si", 2) - 0.15) - 0.1;
  const flipP = easeInOut(prog(t, tFlip, 0.6));
  const rot = flipP * Math.PI;
  const reversed = rot > Math.PI / 2;
  const t0 = at("esta", 2) - 0.2;
  ctx.save();
  camera(ctx, { rot: reversed ? rot - Math.PI : rot, zoom: 1 - Math.sin(flipP * Math.PI) * 0.15 });
  layer(ctx, 8, (c) => {
    skyDusk(c, reversed ? 0.55 : 0.1);
    const r = rng(40);
    for (let i = 0; i < 9; i++) {
      const bh = 300 + r() * 400;
      const x = ((i * 140 - (t - t0) * 160) % 1400 + 1400) % 1400 - 200;
      building(c, x, 1200 - bh, 120, bh + 300, { color: reversed ? "#2a1418" : "#3d3050", cols: 2, rows: 6, seed: i + 50 });
    }
  });
  ground(ctx, 1290, reversed ? "#1c0f12" : "#241b2c");
  // pista
  ctx.strokeStyle = "rgba(255,230,200,0.25)";
  ctx.lineWidth = 6;
  ctx.setLineDash([40, 30]);
  ctx.lineDashOffset = (t - t0) * 300;
  ctx.beginPath();
  ctx.moveTo(0, 1330);
  ctx.lineTo(W, 1330);
  ctx.stroke();
  ctx.setLineDash([]);
  flag(ctx, 900, 1300, t);
  const winner = reversed ? "hacker" : "ai";
  const pW = easeOut(prog(t, reversed ? tFlip + 0.6 : t0, reversed ? 0.6 : tWin - t0));
  const lead = lerp(80, 760, pW);
  const arrived = pW >= 1;
  const draw = (who: "ai" | "hacker", x: number, won: boolean, lost: boolean) => {
    const pose = won ? POSES.cheer(t) : lost ? POSES.shock : POSES.run(t, 11);
    if (who === "ai") figure(ctx, { x, y: 1120, s: 0.95, dir: 1, robot: true, pose, visor: 1, blink: blinkAt(t, 6) });
    else figure(ctx, { x, y: 1120, s: 0.95, dir: 1, pose, face: won ? "evil" : lost ? "worried" : "evil", outfit: { kind: "hoodie", color: "#5a2a3a" } });
  };
  const behind = lerp(-120, 420, pW) - (arrived ? 0 : 60);
  if (winner === "ai") {
    draw("hacker", behind, false, arrived);
    draw("ai", lead, arrived, false);
  } else {
    draw("ai", behind, false, arrived);
    draw("hacker", lead, arrived, false);
  }
  if (reversed) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = "rgba(220,30,50,0.5)";
    ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.restore();
  }
  ctx.restore();
  dust(ctx, t, 15, 20);
  if (!reversed) {
    title(ctx, "IA 1 · HACKERS 0", W / 2, 410, t, tWin, { size: 84, out: tFlip, color: "#e8fffb", glowColor: TEAL_GLOW });
  } else {
    title(ctx, "¿Y SI ES AL REVÉS?", W / 2, 410, t, tFlip + 0.35, { size: 84, color: "#ffe2e2", glowColor: RED_GLOW });
  }
};

// ---------------- 10. Llamada a la acción: café ----------------
const sCTA = (ctx: Ctx, t: number, lt: number) => {
  const tTap = at("perderte") - 0.1;
  ctx.save();
  camera(ctx, { zoom: 1.05 - lt * 0.01 });
  layer(ctx, 6, (c) => {
    skyDusk(c, 0.3);
    glow(c, 540, 420, 260, "rgba(255,236,200,0.85)");
    building(c, -80, 300, 330, 1400, { color: "#2f2440", cols: 3, rows: 12, seed: 81 });
    building(c, 830, 260, 330, 1400, { color: "#2f2440", cols: 3, rows: 12, seed: 82 });
    // cafetería
    c.fillStyle = "#3a2d4c";
    c.fillRect(200, 650, 680, 800);
    c.fillStyle = "#f2b46e";
    c.fillRect(250, 1020, 260, 300);
    c.fillRect(570, 1020, 260, 300);
    c.fillStyle = "rgba(255,236,200,0.35)";
    c.fillRect(250, 1020, 260, 90);
    c.fillRect(570, 1020, 260, 90);
    c.fillStyle = "#1b1424";
    for (const x of [380, 700]) c.fillRect(x - 3, 1020, 6, 300);
    awning(c, 220, 930, 640, 70, 11);
  });
  ground(ctx, 1420, "#211828");
  // mesa
  ctx.fillStyle = "#4a3346";
  ctx.beginPath();
  ctx.ellipse(540, 1250, 120, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(540, 1260);
  ctx.lineTo(540, 1420);
  ctx.stroke();
  figure(ctx, { x: 360, y: 1300, s: 0.85, dir: 1, pose: POSES.sit, face: "happy", outfit: { kind: "scarf", color: "#d4553a" }, blink: blinkAt(t, 7) });
  figure(ctx, { x: 720, y: 1300, s: 0.85, dir: -1, pose: t > tTap ? POSES.cheer(t) : POSES.sit, face: "happy", outfit: { kind: "cap", color: "#f2c14e" }, blink: blinkAt(t, 8) });
  // tacita
  ctx.fillStyle = C.cream;
  rr(ctx, 520, 1205, 40, 30, 8);
  ctx.fill();
  ctx.restore();
  // teléfono gigante con el perfil
  const pp = pop(prog(t, at("sígueme") - 0.1, 0.5));
  if (pp > 0) {
    ctx.save();
    ctx.translate(540, 760);
    ctx.scale(pp * 0.82, pp * 0.82);
    phone(ctx, 0, 0, 1.25, (c, w, h) => {
      c.fillStyle = "#1c1424";
      c.fillRect(0, 0, w, h);
      c.fillStyle = vGrad(c, 0, h, [
        [0, "#e8893a"],
        [1, "#8c3440"],
      ]);
      circle(c, w / 2, 170, 95);
      c.fill();
      text(c, "IA", w / 2, 172, { size: 80, color: "#fff4e6", weight: 900 });
      text(c, "noticiasde.ia", w / 2, 320, { size: 38, color: C.cream });
      text(c, "Noticias de IA en 1 minuto", w / 2, 372, { size: 22, color: "#bfb1cf", weight: 600 });
      const followed = t > tTap + 0.15;
      c.fillStyle = followed ? "#3a2f4c" : "#d63c4a";
      rr(c, 50, 440, w - 100, 90, 45);
      c.fill();
      text(c, followed ? "SIGUIENDO ✓" : "SEGUIR", w / 2, 487, { size: 36, color: "#fff" });
      for (let i = 0; i < 6; i++) {
        c.fillStyle = ["#3d3050", "#4a3346", "#2f2440"][i % 3];
        c.fillRect(20 + (i % 3) * ((w - 40) / 3), 570 + Math.floor(i / 3) * 110, (w - 40) / 3 - 8, 102);
      }
    });
    // dedo / pulsación
    const tp = prog(t, tTap - 0.3, 0.6);
    if (tp > 0) {
      const ripple = prog(t, tTap + 0.1, 0.5);
      ctx.strokeStyle = `rgba(255,240,220,${1 - ripple})`;
      ctx.lineWidth = 6;
      circle(ctx, 0, 115, 30 + ripple * 120);
      if (ripple > 0) ctx.stroke();
    }
    ctx.restore();
  }
  dust(ctx, t, 16, 30);
  title(ctx, "SÍGUEME", W / 2, 410, t, at("sígueme") - 0.05, { size: 96 });
};

export const SCENES: Scene[] = [
  { name: "hook", from: 0, draw: sHook },
  { name: "news", from: at("se") - 0.12, draw: sNews },
  { name: "hack", from: at("el", 2) - 0.15, draw: sHack },
  { name: "hidden", from: at("lo", 2) - 0.15, draw: sHidden },
  { name: "patch", from: at("21") - 0.25, draw: sPatch },
  { name: "street", from: at("pero") - 0.2, draw: sStreet },
  { name: "black", from: at("expertos") - 0.3, draw: sBlack },
  { name: "update", from: at("si", 1) - 0.15, draw: sUpdate },
  { name: "race", from: at("esta", 2) - 0.2, draw: sRace },
  { name: "cta", from: at("sígueme") - 0.2, draw: sCTA },
];
