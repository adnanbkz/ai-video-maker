// Texturas dibujadas en canvas para el reel "Raspberry Pi Pico como llave de seguridad" (2026-12-24).
import * as THREE from "three";

export const ACC = "#2FD8C4"; // acento del vídeo (llave / seguridad)
export const RED = "#FF4D5E";
export const GREEN = "#3DDC84";
export const AMBER = "#FFB547";
export const INK = "#0B1118";

export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};

const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  (c as any).roundRect(x, y, w, h, r);
};

let seed = 1;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

// ---------- placa ----------
// 51 × 21 mm → 3.4 × 1.4 unidades. Textura 2040 × 840 (600 px por unidad).
export const PX = 600;
export const PCB_L = 3.4;
export const PCB_W = 1.4;
export const PIN_PITCH = PCB_L / 20.6;

export const pcbTex = (pico2: boolean) =>
  canvasTex(2040, 840, (c) => {
    const W = 2040;
    const H = 840;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1F8A47");
    g.addColorStop(1, "#16703A");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // pistas de cobre bajo la máscara
    seed = pico2 ? 7 : 3;
    c.strokeStyle = "rgba(10,60,28,0.55)";
    c.lineWidth = 7;
    c.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      const x0 = 160 + rnd() * 1700;
      const y0 = rnd() < 0.5 ? 70 : H - 70;
      const mx = 700 + rnd() * 600;
      const my = 260 + rnd() * 320;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0, y0 + (my - y0) * 0.5);
      c.lineTo(mx, my);
      c.stroke();
    }
    c.fillStyle = "rgba(10,60,28,0.5)";
    for (let i = 0; i < 70; i++) {
      c.beginPath();
      c.arc(150 + rnd() * 1750, 140 + rnd() * 560, 9, 0, Math.PI * 2);
      c.fill();
    }
    // agujeros almenados: 20 por lado
    for (let i = 0; i < 20; i++) {
      const x = (0.3 + i) * PIN_PITCH * PX + 20;
      for (const y of [0, H]) {
        c.fillStyle = "#D9A949";
        c.beginPath();
        c.arc(x, y, 40, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#0A0D10";
        c.beginPath();
        c.arc(x, y, 20, 0, Math.PI * 2);
        c.fill();
      }
      // números de pin
      c.fillStyle = "rgba(240,244,238,0.85)";
      c.font = "600 26px 'JetBrains Mono'";
      c.textAlign = "center";
      c.fillText(String(i + 1), x, 92);
      c.fillText(String(40 - i), x, H - 70);
    }
    // agujeros de montaje
    for (const [x, y] of [
      [150, 250],
      [150, H - 250],
      [W - 150, 250],
      [W - 150, H - 250],
    ]) {
      c.fillStyle = "#D9A949";
      c.beginPath();
      c.arc(x, y, 62, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#06080A";
      c.beginPath();
      c.arc(x, y, 38, 0, Math.PI * 2);
      c.fill();
    }
    // serigrafía
    c.fillStyle = "rgba(244,247,240,0.95)";
    c.textAlign = "left";
    c.font = "700 58px Inter";
    c.save();
    c.translate(1330, 620);
    c.fillText(pico2 ? "Raspberry Pi Pico 2" : "Raspberry Pi Pico", 0, 0);
    c.font = "600 36px Inter";
    c.fillText(pico2 ? "© 2024" : "© 2020", 0, 54);
    c.restore();
    c.font = "700 40px 'JetBrains Mono'";
    c.fillText("BOOTSEL", 560, 210);
    c.fillText("LED", 230, 430);
    c.font = "600 30px 'JetBrains Mono'";
    c.fillText("DEBUG", 1890, 470);
    // pads de debug
    for (let i = 0; i < 3; i++) {
      c.fillStyle = "#D9A949";
      c.beginPath();
      c.arc(1960, 330 + i * 60, 18, 0, Math.PI * 2);
      c.fill();
    }
  });

export const chipTex = (name: string, sub: string) =>
  canvasTex(512, 512, (c) => {
    c.fillStyle = "#15171B";
    c.fillRect(0, 0, 512, 512);
    seed = 11;
    for (let i = 0; i < 2500; i++) {
      c.fillStyle = `rgba(255,255,255,${rnd() * 0.035})`;
      c.fillRect(rnd() * 512, rnd() * 512, 2, 2);
    }
    // marca redonda (frambuesa estilizada, propia)
    c.fillStyle = "rgba(200,205,212,0.55)";
    for (const [x, y] of [
      [120, 150],
      [150, 150],
      [105, 178],
      [135, 178],
      [165, 178],
      [120, 206],
      [150, 206],
      [135, 232],
    ]) {
      c.beginPath();
      c.arc(x, y, 15, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "rgba(220,224,230,0.8)";
    c.font = "700 64px 'JetBrains Mono'";
    c.fillText(name, 205, 205);
    c.font = "600 40px 'JetBrains Mono'";
    c.fillStyle = "rgba(220,224,230,0.6)";
    c.fillText(sub, 60, 330);
    c.fillText("TTT  2346", 60, 390);
    c.beginPath();
    c.arc(60, 455, 14, 0, Math.PI * 2);
    c.fill();
  });

export const smallChipTex = (txt: string) =>
  canvasTex(256, 128, (c) => {
    c.fillStyle = "#16181C";
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = "rgba(220,224,230,0.7)";
    c.font = "700 36px 'JetBrains Mono'";
    c.textAlign = "center";
    c.fillText(txt, 128, 78);
  });

// ---------- etiqueta técnica (punto + línea + texto de máquina) ----------
export const labelTex = (l1: string, l2?: string, col = "#FFFFFF") =>
  canvasTex(1024, 256, (c) => {
    c.textBaseline = "top";
    c.font = "800 62px 'JetBrains Mono'";
    c.fillStyle = col;
    c.shadowColor = "rgba(0,0,0,0.95)";
    c.shadowBlur = 18;
    c.fillText(l1, 10, 24);
    if (l2) {
      c.font = "600 46px Inter";
      c.fillStyle = "rgba(225,232,240,0.8)";
      c.fillText(l2, 10, 118);
    }
  });

// cifra grande
export const bigTex = (txt: string, col: string, sub?: string) =>
  canvasTex(1024, 512, (c) => {
    c.textAlign = "center";
    c.fillStyle = col;
    c.shadowColor = "rgba(0,0,0,0.8)";
    c.shadowBlur = 24;
    c.font = "900 300px Inter";
    c.fillText(txt, 512, 330);
    if (sub) {
      c.font = "700 64px 'JetBrains Mono'";
      c.fillStyle = "rgba(235,240,246,0.85)";
      c.fillText(sub, 512, 450);
    }
  });

// ---------- pantalla de inicio de sesión (ilustración, no es una captura) ----------
export type LoginState = "robada" | "llave" | "denegado" | "ok" | "passkeys" | "passkeys2" | "passkeys3";
const GOOGLE_PATH =
  "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z";
const GITHUB_PATH =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

const icon = (c: CanvasRenderingContext2D, path: string, x: number, y: number, s: number, col: string) => {
  c.save();
  c.translate(x, y);
  c.scale(s / 24, s / 24);
  c.fillStyle = col;
  c.fill(new Path2D(path));
  c.restore();
};

const keyGlyph = (c: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) => {
  c.save();
  c.translate(x, y);
  c.strokeStyle = col;
  c.lineWidth = s * 0.14;
  c.beginPath();
  c.arc(0, 0, s * 0.28, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(s * 0.28, 0);
  c.lineTo(s * 0.9, 0);
  c.moveTo(s * 0.7, 0);
  c.lineTo(s * 0.7, s * 0.22);
  c.moveTo(s * 0.86, 0);
  c.lineTo(s * 0.86, s * 0.18);
  c.stroke();
  c.restore();
};

export const loginTex = (st: LoginState) =>
  canvasTex(1280, 800, (c) => {
    // escritorio del portátil
    const g = c.createLinearGradient(0, 0, 1280, 800);
    g.addColorStop(0, "#1A2432");
    g.addColorStop(1, "#0D131C");
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 800);
    // tarjeta
    rr(c, 300, 70, 680, 660, 36);
    c.fillStyle = "#F4F6F8";
    c.fill();
    if (st === "passkeys" || st === "passkeys2" || st === "passkeys3") {
      c.fillStyle = "#1B2430";
      c.font = "800 50px Inter";
      c.fillText("Llaves de seguridad", 350, 160);
      c.font = "500 30px Inter";
      c.fillStyle = "#5B6675";
      c.fillText("Añade tu llave a cada cuenta", 350, 210);
      const rows: [string, string, number][] = [
        ["Google", GOOGLE_PATH, st === "passkeys" ? 0 : 1],
        ["GitHub", GITHUB_PATH, st === "passkeys3" ? 1 : 0],
      ];
      rows.forEach(([name, p, done], i) => {
        const y = 270 + i * 170;
        rr(c, 340, y, 600, 140, 26);
        c.fillStyle = "#FFFFFF";
        c.fill();
        c.strokeStyle = "#DDE2E8";
        c.lineWidth = 3;
        c.stroke();
        icon(c, p, 375, y + 40, 60, "#1B2430");
        c.fillStyle = "#1B2430";
        c.font = "700 42px Inter";
        c.fillText(name, 465, y + 86);
        rr(c, 740, y + 38, 170, 64, 32);
        c.fillStyle = done ? "#DDF7E8" : "#E6E9FF";
        c.fill();
        c.fillStyle = done ? "#168A4A" : "#4252D9";
        c.font = "700 30px Inter";
        c.textAlign = "center";
        c.fillText(done ? "Añadida" : "Añadir", 825, y + 81);
        c.textAlign = "left";
      });
      return;
    }
    // icono de Google arriba
    icon(c, GOOGLE_PATH, 350, 112, 56, "#1B2430");
    c.fillStyle = "#1B2430";
    c.font = "800 50px Inter";
    c.fillText("Iniciar sesión", 425, 158);
    // email
    rr(c, 340, 220, 600, 92, 18);
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.strokeStyle = "#CCD3DB";
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = "#3A4452";
    c.font = "600 36px 'JetBrains Mono'";
    c.fillText("tu.correo@gmail.com", 370, 280);
    // contraseña
    rr(c, 340, 335, 600, 92, 18);
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.strokeStyle = st === "robada" ? RED : "#CCD3DB";
    c.lineWidth = st === "robada" ? 6 : 3;
    c.stroke();
    c.fillStyle = "#1B2430";
    c.font = "800 44px Inter";
    c.fillText("• • • • • • • • • •", 370, 396);
    // franja inferior
    const box = (bg: string, fg: string, txt: string, glyph: "key" | "lock" | "ok") => {
      rr(c, 340, 455, 600, 120, 22);
      c.fillStyle = bg;
      c.fill();
      if (glyph === "key") keyGlyph(c, 395, 515, 70, fg);
      if (glyph === "ok") {
        c.strokeStyle = fg;
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(375, 515);
        c.lineTo(398, 540);
        c.lineTo(440, 490);
        c.stroke();
      }
      if (glyph === "lock") {
        c.fillStyle = fg;
        rr(c, 372, 505, 56, 44, 8);
        c.fill();
        c.strokeStyle = fg;
        c.lineWidth = 9;
        c.beginPath();
        c.arc(400, 505, 18, Math.PI, 0);
        c.stroke();
      }
      c.fillStyle = fg;
      c.font = "700 38px Inter";
      c.fillText(txt, 480, 528);
    };
    if (st === "robada") {
      rr(c, 340, 455, 600, 120, 22);
      c.fillStyle = "#4252D9";
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.font = "700 40px Inter";
      c.textAlign = "center";
      c.fillText("Siguiente", 640, 528);
      c.textAlign = "left";
    }
    if (st === "llave") box("#FFF4D6", "#8A5A00", "Toca tu llave de seguridad", "key");
    if (st === "denegado") box("#FFE1E4", "#C21F33", "Acceso denegado", "lock");
    if (st === "ok") box("#DDF7E8", "#168A4A", "Sesión iniciada", "ok");
    c.fillStyle = "#6B7685";
    c.font = "500 28px Inter";
    c.fillText("Verificación en dos pasos", 340, 640);
  });

// ventana de la unidad RPI-RP2 (ilustración)
export const driveTex = () =>
  canvasTex(1280, 800, (c) => {
    const g = c.createLinearGradient(0, 0, 1280, 800);
    g.addColorStop(0, "#1A2432");
    g.addColorStop(1, "#0D131C");
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 800);
    rr(c, 140, 90, 1000, 620, 26);
    c.fillStyle = "#EEF1F4";
    c.fill();
    c.fillStyle = "#DCE1E7";
    c.fillRect(140, 90, 1000, 80);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ["#FF5F57", "#FEBC2E", "#28C840"][i];
      c.beginPath();
      c.arc(190 + i * 40, 130, 13, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#1B2430";
    c.font = "700 36px Inter";
    c.fillText("RPI-RP2", 580, 143);
    // icono de unidad
    rr(c, 210, 230, 240, 170, 22);
    c.fillStyle = "#C9D0D8";
    c.fill();
    rr(c, 230, 330, 200, 40, 10);
    c.fillStyle = "#9AA4B0";
    c.fill();
    c.fillStyle = "#1B2430";
    c.font = "600 30px 'JetBrains Mono'";
    c.fillText("INDEX.HTM", 520, 300);
    c.fillText("INFO_UF2.TXT", 520, 360);
    c.fillStyle = "#6B7685";
    c.font = "500 28px Inter";
    c.fillText("Arrastra aquí el firmware", 210, 620);
  });

export const fileTex = () =>
  canvasTex(512, 256, (c) => {
    rr(c, 8, 8, 496, 240, 26);
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.strokeStyle = ACC;
    c.lineWidth = 8;
    c.stroke();
    rr(c, 36, 50, 110, 150, 12);
    c.fillStyle = "#DDF7F3";
    c.fill();
    c.fillStyle = "#0E7C6F";
    c.font = "800 36px 'JetBrains Mono'";
    c.fillText("UF2", 52, 140);
    c.fillStyle = "#1B2430";
    c.font = "700 38px 'JetBrains Mono'";
    c.fillText("pico_fido", 170, 118);
    c.fillText(".uf2", 170, 170);
  });

// tarjetas de apps con la misma contraseña
export const appTex = (name: string, col: string) =>
  canvasTex(512, 320, (c) => {
    rr(c, 8, 8, 496, 304, 30);
    c.fillStyle = "#F4F6F8";
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(70, 72, 34, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.font = "800 40px Inter";
    c.textAlign = "center";
    c.fillText(name[0], 70, 86);
    c.textAlign = "left";
    c.fillStyle = "#1B2430";
    c.font = "700 40px Inter";
    c.fillText(name, 124, 86);
    rr(c, 36, 150, 440, 110, 18);
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.strokeStyle = RED;
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = "#1B2430";
    c.font = "700 46px 'JetBrains Mono'";
    c.fillText("perro123", 66, 222);
  });

// precio en etiqueta colgante
export const tagTex = (txt: string, col: string) =>
  canvasTex(512, 256, (c) => {
    rr(c, 40, 30, 450, 196, 30);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = "#0B1118";
    c.beginPath();
    c.arc(95, 128, 20, 0, Math.PI * 2);
    c.fill();
    c.font = "900 120px Inter";
    c.textAlign = "center";
    c.fillText(txt, 290, 170);
  });

// ciudad de noche (fondo Gotham): capas de edificios con ventanas
export const skylineTex = () =>
  canvasTex(2048, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0, "#04070C");
    g.addColorStop(0.55, "#0C1824");
    g.addColorStop(1, "#16283A");
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1024);
    // luna tapada por niebla
    const m = c.createRadialGradient(1500, 260, 10, 1500, 260, 260);
    m.addColorStop(0, "rgba(210,225,240,0.45)");
    m.addColorStop(0.2, "rgba(150,175,200,0.18)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = m;
    c.fillRect(1100, 0, 900, 600);
    seed = 5;
    const layers = [
      { base: 760, hmin: 160, hmax: 420, col: "#0E1A26", win: 0.08, w: [60, 140] },
      { base: 860, hmin: 120, hmax: 560, col: "#0A131D", win: 0.12, w: [80, 180] },
      { base: 1024, hmin: 160, hmax: 640, col: "#060B11", win: 0.16, w: [100, 220] },
    ];
    for (const L of layers) {
      let x = -40;
      while (x < 2100) {
        const w = L.w[0] + rnd() * (L.w[1] - L.w[0]);
        const h = L.hmin + rnd() * (L.hmax - L.hmin);
        const top = L.base - h;
        c.fillStyle = L.col;
        c.fillRect(x, top, w, h);
        // remates góticos
        if (rnd() < 0.35) {
          c.beginPath();
          c.moveTo(x + w * 0.2, top);
          c.lineTo(x + w * 0.5, top - 40 - rnd() * 80);
          c.lineTo(x + w * 0.8, top);
          c.fill();
        }
        for (let yy = top + 16; yy < L.base - 10; yy += 22)
          for (let xx = x + 10; xx < x + w - 10; xx += 18) {
            if (rnd() < L.win) {
              c.fillStyle = rnd() < 0.8 ? `rgba(255,196,120,${0.35 + rnd() * 0.5})` : `rgba(150,210,255,${0.3 + rnd() * 0.4})`;
              c.fillRect(xx, yy, 8, 11);
            }
          }
        x += w + 4 + rnd() * 20;
      }
    }
    // niebla baja
    const f = c.createLinearGradient(0, 600, 0, 1024);
    f.addColorStop(0, "rgba(40,70,95,0)");
    f.addColorStop(1, "rgba(40,70,95,0.35)");
    c.fillStyle = f;
    c.fillRect(0, 600, 2048, 424);
  });

export const deskTex = () => {
  const tx = canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#1A1F27";
    c.fillRect(0, 0, 1024, 1024);
    seed = 21;
    for (let i = 0; i < 9000; i++) {
      const v = rnd();
      c.fillStyle = `rgba(${v < 0.5 ? "255,255,255" : "0,0,0"},${0.03 + rnd() * 0.04})`;
      c.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 3, 1 + rnd() * 2);
    }
  });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(6, 6);
  return tx;
};

export const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

export const githubCapTex = (img: HTMLImageElement) =>
  canvasTex(img.width, img.height, (c) => c.drawImage(img, 0, 0));
