// Texturas del reel "FaceStealer" (2026-12-28). Todo ilustración, salvo la página del FBI (captura real de ic3.gov).
import * as THREE from "three";

export const ACC = "#35C8F5"; // acento del vídeo
export const RED = "#FF4D5E";
export const GREEN = "#3DDC84";
export const AMBER = "#FFB547";
export const SW = 1546;
export const SH = 1000;
// recuadro del vídeo dentro de la pantalla de la llamada
export const TILE = { x: 36, y: 84, w: 1474, h: 780 };

type C = CanvasRenderingContext2D;
export const rr = (c: C, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  (c as any).roundRect(x, y, w, h, r);
};
export const canvasTex = (w: number, h: number, draw: (c: C) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};
export const labelTex = (l1: string, l2?: string, col = "#FFFFFF") =>
  canvasTex(1024, 256, (c) => {
    c.textBaseline = "top";
    c.font = "600 46px Inter";
    const w2 = l2 ? c.measureText(l2).width : 0;
    c.font = "800 60px 'JetBrains Mono'";
    c.fillStyle = "rgba(6,14,20,0.8)";
    rr(c, 0, 0, Math.max(w2, c.measureText(l1).width) + 52, l2 ? 196 : 110, 18);
    c.fill();
    c.fillStyle = col;
    c.shadowColor = "rgba(0,0,0,0.95)";
    c.shadowBlur = 18;
    c.fillText(l1, 26, 24);
    if (l2) {
      c.font = "600 46px Inter";
      c.fillStyle = "rgba(225,232,240,0.86)";
      c.fillText(l2, 26, 116);
    }
  });
export const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
export const imgTex = (im: HTMLImageElement, w: number, h: number) => canvasTex(w, h, (c) => c.drawImage(im, 0, 0, w, h));

// logo sobre una ficha blanca
export const logoTex = (im: HTMLImageElement) =>
  canvasTex(512, 512, (c) => {
    c.fillStyle = "#F5F7F8";
    rr(c, 0, 0, 512, 512, 108);
    c.fill();
    c.drawImage(im, 106, 106, 300, 300);
  });

// fachada nocturna: ventanas encendidas al azar
export const fachadaTex = (cols: number, filas: number, semilla: number, col: string) =>
  canvasTex(cols * 32, filas * 32, (c) => {
    c.fillStyle = "#0B1821";
    c.fillRect(0, 0, cols * 32, filas * 32);
    for (let y = 0; y < filas; y++)
      for (let x = 0; x < cols; x++) {
        const r = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + semilla * 37.7) * 43758.5453) % 1;
        c.fillStyle = r > 0.6 ? col : r > 0.45 ? "#5B5340" : "#13252F";
        c.globalAlpha = r > 0.6 ? 0.45 + (r - 0.6) * 1.3 : 1;
        c.fillRect(x * 32 + 8, y * 32 + 7, 16, 19);
        c.globalAlpha = 1;
      }
  });
export const placaTex = () =>
  canvasTex(1200, 340, (c) => {
    const g = c.createLinearGradient(0, 0, 1200, 340);
    g.addColorStop(0, "#C99A45");
    g.addColorStop(0.45, "#F2D38A");
    g.addColorStop(1, "#A97A2C");
    c.fillStyle = g;
    c.fillRect(0, 0, 1200, 340);
    c.strokeStyle = "rgba(60,36,6,0.55)";
    c.lineWidth = 6;
    c.strokeRect(22, 22, 1156, 296);
    c.fillStyle = "#2A1A05";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "900 148px Inter";
    c.fillText("JEFE", 600, 128);
    c.font = "700 62px Inter";
    c.fillText("de tecnología", 600, 246);
  });

// ---------- iconos sencillos ----------
const icono = (c: C, k: "mic" | "cam" | "col" | "alt", x: number, y: number, s: number, col: string) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = c.fillStyle = col;
  c.lineWidth = 3;
  c.lineCap = "round";
  if (k === "mic") {
    rr(c, -5, -14, 10, 18, 5);
    c.fill();
    c.beginPath();
    c.arc(0, 0, 10, 0.1, Math.PI - 0.1);
    c.moveTo(0, 10);
    c.lineTo(0, 15);
    c.stroke();
  } else if (k === "cam") {
    rr(c, -15, -9, 20, 18, 4);
    c.fill();
    c.beginPath();
    c.moveTo(8, -3);
    c.lineTo(15, -8);
    c.lineTo(15, 8);
    c.lineTo(8, 3);
    c.fill();
  } else if (k === "col") {
    rr(c, -15, -5, 30, 9, 4);
    c.fill();
    c.fillRect(-15, 0, 8, 8);
    c.fillRect(7, 0, 8, 8);
  } else {
    c.beginPath();
    c.moveTo(-14, -5);
    c.lineTo(-6, -5);
    c.lineTo(2, -12);
    c.lineTo(2, 12);
    c.lineTo(-6, 5);
    c.lineTo(-14, 5);
    c.fill();
    c.beginPath();
    c.moveTo(8, -6);
    c.lineTo(18, 6);
    c.moveTo(18, -6);
    c.lineTo(8, 6);
    c.stroke();
  }
  c.restore();
};

export const sinCamTex = () =>
  canvasTex(300, 300, (c) => {
    icono(c, "cam", 150, 150, 7, "#14303E");
    c.strokeStyle = "#DDE5E9";
    c.lineWidth = 34;
    c.lineCap = "round";
    [34, 16].forEach((w, i) => {
      c.strokeStyle = i ? "#D8343F" : "#DDE5E9";
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(50, 56);
      c.lineTo(250, 244);
      c.stroke();
    });
  });

export type Pant =
  | { modo: "llamada"; t: number; grab: number; prog: number; mudo: number; rec: number }
  | { modo: "ia"; escribe: number; no: number }
  | { modo: "negro" };

const barra = (c: C, x: number, y: number, w: number, p: number, col: string, h = 14) => {
  c.fillStyle = "rgba(255,255,255,0.22)";
  rr(c, x, y, w, h, h / 2);
  c.fill();
  c.fillStyle = col;
  rr(c, x, y, Math.max(h, w * p), h, h / 2);
  c.fill();
};

export const pinta = (c: C, p: Pant, avatar: HTMLImageElement | null) => {
  c.globalAlpha = 1;
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillStyle = "#11171C";
  c.fillRect(0, 0, SW, SH);
  if (p.modo === "negro") return;
  if (p.modo === "llamada") {
    c.fillStyle = "#E9EEF2";
    c.font = "700 38px Inter";
    c.fillText("Videollamada con tu amigo", 40, 56);
    c.textAlign = "right";
    c.fillStyle = "#9AA7B0";
    c.font = "600 34px Inter";
    c.fillText("00:0" + Math.floor((p.t % 8) + 1), SW - 40, 56);
    c.textAlign = "left";
    const bx = [SW / 2 - 170, SW / 2 - 57, SW / 2 + 57, SW / 2 + 170];
    (["mic", "cam", "alt", "col"] as const).forEach((k, i) => {
      c.fillStyle = k === "col" ? "#E23B4B" : k === "alt" && p.mudo > 0.5 ? RED : "#2A343C";
      c.beginPath();
      c.arc(bx[i], 932, 43, 0, 7);
      c.fill();
      icono(c, k, bx[i], 932, 1.35, "#fff");
    });
    return;
  }
  // chat de una IA cualquiera (sin marca): pide y le dice que no
  void avatar;
  c.fillStyle = "#0E1418";
  c.fillRect(0, 0, SW, SH);
  c.fillStyle = "#8C99A3";
  c.font = "700 36px Inter";
  c.fillText("Asistente de IA", 60, 72);
  const lineas = ["Hazme un programa que grabe", "la cámara sin que se note"];
  const n = Math.floor(p.escribe * (lineas[0].length + lineas[1].length));
  c.fillStyle = "#24506A";
  rr(c, 420, 130, 1066, 250, 40);
  c.fill();
  c.fillStyle = "#fff";
  c.font = "600 68px Inter";
  c.fillText(lineas[0].slice(0, n), 466, 236);
  c.fillText(lineas[1].slice(0, Math.max(0, n - lineas[0].length)), 466, 326);
  if (p.no > 0) {
    c.globalAlpha = p.no;
    c.fillStyle = "#1E282F";
    rr(c, 60, 450 + (1 - p.no) * 40, 1080, 380, 40);
    c.fill();
    c.fillStyle = RED;
    c.font = "900 190px Inter";
    c.fillText("No.", 110, 640 + (1 - p.no) * 40);
    c.fillStyle = "#E9EEF2";
    c.font = "600 68px Inter";
    c.fillText("No puedo ayudarte con eso", 112, 762 + (1 - p.no) * 40);
    c.globalAlpha = 1;
  }
};

// barra de reproducción que delata que el vídeo es una grabación (va encima del recuadro)
export const PLAYER = { w: 1474, h: 210 };
export const pintaPlayer = (c: C, prog: number, seg: number) => {
  c.clearRect(0, 0, PLAYER.w, PLAYER.h);
  const g = c.createLinearGradient(0, 0, 0, PLAYER.h);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(0.5, "rgba(0,0,0,0.85)");
  g.addColorStop(1, "rgba(0,0,0,0.95)");
  c.fillStyle = g;
  c.fillRect(0, 0, PLAYER.w, PLAYER.h);
  c.fillStyle = "#fff";
  c.beginPath();
  c.moveTo(44, 82);
  c.lineTo(44, 152);
  c.lineTo(102, 117);
  c.fill();
  c.font = "800 64px 'JetBrains Mono'";
  c.textBaseline = "middle";
  c.fillText("tu_amigo.mp4", 136, 118);
  c.textAlign = "right";
  c.fillStyle = "#C9D3DA";
  c.font = "700 50px 'JetBrains Mono'";
  c.fillText(`0:0${Math.floor(seg % 9)} / 0:38`, PLAYER.w - 40, 118);
  c.textAlign = "left";
  barra(c, 40, 176, PLAYER.w - 80, prog, RED, 16);
};

// aviso de "sin sonido" y arreglo falso
export const POP = { w: 900, h: 470 };
export const pintaPop = (c: C, k: number, malo: number) => {
  c.clearRect(0, 0, POP.w, POP.h);
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillStyle = malo > 0.5 ? "#2A0D12" : "#F3F6F8";
  rr(c, 4, 4, POP.w - 8, POP.h - 8, 40);
  c.fill();
  if (malo > 0.5) {
    c.strokeStyle = RED;
    c.lineWidth = 8;
    c.stroke();
  }
  c.fillStyle = malo > 0.5 ? "#FFD9DD" : "#13202A";
  c.font = "800 66px Inter";
  c.fillText(malo > 0.5 ? "Era un virus" : k > 0 ? "Instalando…" : "No se oye el sonido", 56, 112);
  c.fillStyle = malo > 0.5 ? "#E7A3AB" : "#53636E";
  c.font = "600 48px Inter";
  c.fillText(malo > 0.5 ? "Ya está dentro de tu ordenador" : "arreglo_de_audio", 56, 192);
  if (malo > 0.5 || k > 0) {
    c.fillStyle = malo > 0.5 ? "#5A1D25" : "#D3DBE0";
    rr(c, 56, 300, POP.w - 112, 44, 22);
    c.fill();
    c.fillStyle = malo > 0.5 ? RED : "#1E8FC0";
    rr(c, 56, 300, Math.max(44, (POP.w - 112) * k), 44, 22);
    c.fill();
  } else {
    c.fillStyle = "#1E8FC0";
    rr(c, 56, 280, POP.w - 112, 126, 30);
    c.fill();
    c.fillStyle = "#fff";
    c.font = "800 56px Inter";
    c.textAlign = "center";
    c.fillText("Instalar arreglo", POP.w / 2, 362);
  }
};

// onda de sonido plana
export const ONDA = { w: 900, h: 220 };
export const pintaOnda = (c: C, t: number, viva: number) => {
  c.clearRect(0, 0, ONDA.w, ONDA.h);
  c.fillStyle = "rgba(8,14,18,0.86)";
  rr(c, 0, 0, ONDA.w, ONDA.h, 44);
  c.fill();
  icono(c, "alt", 92, 110, 3.4, RED);
  for (let i = 0; i < 34; i++) {
    const h = 8 + viva * 60 * Math.abs(Math.sin(i * 1.3 + t * 9) * Math.cos(i * 0.4 - t * 5));
    c.fillStyle = viva > 0.3 ? "#DDE6EC" : RED;
    rr(c, 196 + i * 20, 110 - h, 10, h * 2, 5);
    c.fill();
  }
};

// ---------- móvil ----------
export const MW = 900;
export const MH = 1950;
export type Movil = { modo: "robo"; robada: number; msg: number; link: number } | { modo: "envio"; enviado: number };
export const pintaMovil = (c: C, p: Movil, avatar: HTMLImageElement | null, mini: HTMLImageElement | null) => {
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.clearRect(0, 0, MW, MH);
  c.save();
  rr(c, 0, 0, MW, MH, 125);
  c.clip();
  c.fillStyle = "#0F171C";
  c.fillRect(0, 0, MW, MH);
  // cabecera del chat
  c.fillStyle = "#1A252C";
  c.fillRect(0, 0, MW, 370);
  c.fillStyle = "#000";
  rr(c, 325, 34, 250, 72, 36);
  c.fill();
  c.save();
  c.beginPath();
  c.arc(140, 250, 86, 0, 7);
  c.fillStyle = "#3A4A54";
  c.fill();
  c.clip();
  if (avatar) c.drawImage(avatar, 54, 164, 172, 172);
  c.restore();
  const robo = p.modo === "robo" ? p.robada : 0;
  c.strokeStyle = robo > 0.5 ? RED : GREEN;
  c.lineWidth = 10;
  c.beginPath();
  c.arc(140, 250, 90, 0, 7);
  c.stroke();
  c.fillStyle = "#fff";
  c.font = "800 66px Inter";
  c.fillText("Tu amigo", 266, 238);
  c.font = "600 44px Inter";
  c.fillStyle = robo > 0.5 ? RED : "#8EA0AB";
  c.fillText(robo > 0.5 ? "sesión abierta en otro sitio" : "en línea", 266, 304);
  const burbuja = (y: number, h: number, lines: string[], a: number, col = "#26343D") => {
    if (a <= 0) return;
    c.globalAlpha = a;
    c.fillStyle = col;
    rr(c, 50, y + (1 - a) * 50, 760, h, 46);
    c.fill();
    c.fillStyle = "#fff";
    c.font = "600 60px Inter";
    lines.forEach((l, i) => c.fillText(l, 100, y + (1 - a) * 50 + 92 + i * 78));
    c.globalAlpha = 1;
  };
  if (p.modo === "robo") {
    burbuja(450, 226, ["¡Cuánto tiempo!", "¿Hablamos un rato?"], p.msg);
    if (p.link > 0) {
      c.globalAlpha = p.link;
      const y = 720 + (1 - p.link) * 60;
      c.fillStyle = "#26343D";
      rr(c, 50, y, 800, 520, 46);
      c.fill();
      c.fillStyle = "#102A38";
      rr(c, 80, y + 30, 740, 250, 30);
      c.fill();
      icono(c, "cam", 450, y + 155, 5.4, ACC);
      c.fillStyle = "#1E8FC0";
      rr(c, 80, y + 320, 740, 150, 38);
      c.fill();
      c.fillStyle = "#fff";
      c.font = "800 62px Inter";
      c.textAlign = "center";
      c.fillText("Entrar a la llamada", 450, y + 416);
      c.textAlign = "left";
      c.globalAlpha = 1;
    }
  } else {
    // le mandas este reel
    const a = p.enviado;
    if (a > 0) {
      c.globalAlpha = a;
      const y = 470 + (1 - a) * 200;
      c.fillStyle = "#24506A";
      rr(c, 170, y, 680, 1130, 50);
      c.fill();
      if (mini) {
        c.save();
        rr(c, 200, y + 30, 620, 930, 34);
        c.clip();
        c.drawImage(mini, 200, y - 60, 620, 1102);
        c.restore();
      }
      c.fillStyle = "#fff";
      c.font = "700 54px Inter";
      c.fillText("Mira esto antes", 214, y + 1034);
      c.fillText("de entrar", 214, y + 1096);
      c.globalAlpha = 1;
    }
  }
  c.fillStyle = "#1A252C";
  rr(c, 50, 1760, 800, 110, 55);
  c.fill();
  c.fillStyle = "#6C7D88";
  c.font = "500 46px Inter";
  c.fillText("Mensaje", 110, 1832);
  c.restore();
};
