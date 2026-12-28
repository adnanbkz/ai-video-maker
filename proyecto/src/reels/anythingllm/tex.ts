// Texturas del reel "AnythingLLM" (2026-12-28). Ilustración, salvo la demo y el Meeting Assistant (capturas reales de anythingllm.com).
import * as THREE from "three";

export const ACC = "#35C8F5"; // acento del vídeo
export const RED = "#FF4D5E";
export const GREEN = "#3DDC84";
export const AMBER = "#FFB547";
export const SW = 1546;
export const SH = 1000;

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
    c.font = "800 60px 'JetBrains Mono'";
    c.fillStyle = col;
    c.shadowColor = "rgba(0,0,0,0.95)";
    c.shadowBlur = 18;
    c.fillText(l1, 10, 24);
    if (l2) {
      c.font = "600 46px Inter";
      c.fillStyle = "rgba(225,232,240,0.86)";
      c.fillText(l2, 10, 116);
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

// hoja A4: kind decide la cabecera; el contrato lleva la fecha marcada
export const hojaTex = (kind: "contrato" | "pdf" | "apuntes" | "factura") =>
  canvasTex(720, 1018, (c) => {
    c.fillStyle = "#F4F1E9";
    c.fillRect(0, 0, 720, 1018);
    const line = (y: number, w: number, col = "#B9B6AE", h = 14) => {
      c.fillStyle = col;
      c.fillRect(70, y, w, h);
    };
    c.fillStyle = "#15191D";
    c.textBaseline = "alphabetic";
    if (kind === "contrato") {
      c.font = "900 58px Inter";
      c.fillText("CONTRATO DE", 70, 120);
      c.fillText("ALQUILER", 70, 184);
      [250, 286, 322, 358].forEach((y, i) => line(y, [580, 540, 575, 320][i]));
      c.fillStyle = "#FFE27A";
      c.fillRect(56, 420, 608, 150);
      c.fillStyle = "#15191D";
      c.font = "700 40px Inter";
      c.fillText("Vencimiento:", 74, 476);
      c.font = "900 50px Inter";
      c.fillText("31 agosto 2027", 74, 542);
      [630, 666, 702, 738, 774].forEach((y, i) => line(y, [580, 560, 575, 510, 260][i]));
      c.strokeStyle = "#1F3F9A";
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(400, 910);
      c.bezierCurveTo(440, 830, 470, 970, 510, 890);
      c.bezierCurveTo(540, 840, 560, 940, 640, 880);
      c.stroke();
    } else if (kind === "pdf") {
      c.fillStyle = "#D8343F";
      rr(c, 70, 70, 250, 120, 16);
      c.fill();
      c.fillStyle = "#fff";
      c.font = "900 84px Inter";
      c.fillText("PDF", 105, 160);
      for (let i = 0; i < 16; i++) line(260 + i * 42, 580 - ((i * 97) % 170));
    } else if (kind === "apuntes") {
      c.strokeStyle = "#BFD3E6";
      c.lineWidth = 3;
      for (let y = 180; y < 1000; y += 46) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(720, y);
        c.stroke();
      }
      c.fillStyle = "#1F3F9A";
      c.font = "italic 800 74px Inter";
      c.fillText("Apuntes", 70, 130);
      c.strokeStyle = "#1F3F9A";
      c.lineWidth = 6;
      for (let r = 0; r < 14; r++) {
        c.beginPath();
        for (let x = 70; x < 620 - ((r * 83) % 200); x += 12) c.lineTo(x, 214 + r * 46 + Math.sin(x * 0.21 + r) * 9);
        c.stroke();
      }
    } else {
      c.font = "900 76px Inter";
      c.fillText("FACTURA", 70, 140);
      for (let i = 0; i < 9; i++) {
        line(240 + i * 58, 330 - ((i * 61) % 120));
        c.fillStyle = "#8C8981";
        c.fillRect(540, 240 + i * 58, 110, 14);
      }
      c.fillStyle = "#15191D";
      c.fillRect(70, 800, 580, 6);
      c.font = "900 64px Inter";
      c.fillText("TOTAL", 70, 890);
      c.fillText("84,20 €", 400, 890);
    }
  });

export const tareaTex = (txt: string) =>
  canvasTex(1000, 210, (c) => {
    c.fillStyle = "#12232D";
    rr(c, 0, 0, 1000, 210, 34);
    c.fill();
    c.fillStyle = GREEN;
    rr(c, 44, 58, 94, 94, 22);
    c.fill();
    c.strokeStyle = "#06210F";
    c.lineWidth = 15;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(66, 106);
    c.lineTo(86, 128);
    c.lineTo(118, 82);
    c.stroke();
    c.fillStyle = "#fff";
    c.font = "800 66px Inter";
    c.textBaseline = "middle";
    c.fillText(txt, 180, 110);
  });

export const wifiTex = () =>
  canvasTex(512, 512, (c) => {
    c.lineCap = "round";
    c.strokeStyle = "#fff";
    c.lineWidth = 40;
    [90, 165, 240].forEach((r) => {
      c.beginPath();
      c.arc(256, 390, r, -Math.PI * 0.78, -Math.PI * 0.22);
      c.stroke();
    });
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(256, 390, 32, 0, 7);
    c.fill();
    c.strokeStyle = RED;
    c.lineWidth = 46;
    c.beginPath();
    c.moveTo(80, 90);
    c.lineTo(432, 450);
    c.stroke();
  });

// nombre: símbolo oficial + AnythingLLM
export const marcaTex = (mark: HTMLImageElement) =>
  canvasTex(1400, 300, (c) => {
    const h = 150;
    const w = (h * 25.08) / 15.76;
    const off = document.createElement("canvas");
    off.width = Math.ceil(w);
    off.height = h;
    const o = off.getContext("2d")!;
    o.drawImage(mark, 0, 0, w, h);
    o.globalCompositeOperation = "source-in";
    o.fillStyle = "#fff";
    o.fillRect(0, 0, w, h);
    c.drawImage(off, 20, 75);
    c.fillStyle = "#fff";
    c.font = "800 158px Inter";
    c.textBaseline = "middle";
    c.fillText("AnythingLLM", 20 + w + 50, 156);
  });
export const discoTex = (logo: HTMLImageElement) =>
  canvasTex(512, 512, (c) => {
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(256, 256, 250, 0, 7);
    c.fill();
    c.drawImage(logo, 96, 96, 320, 320);
  });

// ---------- pantalla del portátil, se redibuja en cada fotograma ----------
export type Pant = { modo: "chat0" | "chat1" | "demo" | "reunion" | "privacidad" | "instala"; a: number; b: number; c: number; img?: HTMLImageElement; caret: boolean };
const base = (c: C) => {
  const g = c.createLinearGradient(0, 0, 0, SH);
  g.addColorStop(0, "#142B38");
  g.addColorStop(1, "#0C1B24");
  c.fillStyle = g;
  c.fillRect(0, 0, SW, SH);
};
const typed = (s: string, k: number) => s.slice(0, Math.round(s.length * Math.min(1, Math.max(0, k))));
const barra = (c: C, enLinea: boolean) => {
  const red = enLinea ? "Con internet" : "Sin internet";
  c.fillStyle = "rgba(255,255,255,0.07)";
  c.fillRect(0, 0, SW, 130);
  c.fillStyle = "#fff";
  c.font = "800 56px Inter";
  c.fillText("Tu IA", 70, 68);
  c.fillStyle = enLinea ? GREEN : RED;
  c.font = "700 50px Inter";
  c.textAlign = "right";
  c.fillText(red, SW - 70, 68);
  const w = c.measureText(red).width;
  c.beginPath();
  c.arc(SW - 70 - w - 40, 66, 15, 0, 7);
  c.fill();
  c.textAlign = "left";
};
export const pinta = (c: C, p: Pant) => {
  c.textBaseline = "middle";
  c.textAlign = "left";
  base(c);
  if (p.modo === "demo" || p.modo === "reunion") {
    c.fillStyle = p.modo === "demo" ? "#1B3E8F" : "#0B0C0E";
    c.fillRect(0, 0, SW, SH);
    if (p.img) {
      const k = Math.min(SW / p.img.width, SH / p.img.height);
      c.drawImage(p.img, (SW - p.img.width * k) / 2, (SH - p.img.height * k) / 2, p.img.width * k, p.img.height * k);
    }
    return;
  }
  if (p.modo === "chat0" || p.modo === "chat1") {
    barra(c, p.c < 0);
    const q = p.modo === "chat0" ? "¿Sigues ahí?" : "¿Cuándo vence mi alquiler?";
    const r = p.modo === "chat0" ? "Sí. Aquí sigo." : "El 31 de agosto de 2027.";
    c.font = "700 78px Inter";
    const tq = typed(q, p.a);
    if (tq) {
      const w = c.measureText(tq).width + 100;
      c.fillStyle = "#1F6F8C";
      rr(c, SW - 70 - w, 200, w, 160, 44);
      c.fill();
      c.fillStyle = "#fff";
      c.fillText(tq, SW - 20 - w, 282);
    }
    if (p.b > 0) {
      const tr = typed(r, p.b);
      c.font = "800 96px Inter";
      const w = Math.max(200, c.measureText(tr).width + 110);
      c.fillStyle = "#EAF4F8";
      rr(c, 70, 430, w, 200, 48);
      c.fill();
      c.fillStyle = "#0B1A22";
      c.fillText(tr, 124, 532);
    }
    if (p.c > 0) {
      c.globalAlpha = p.c;
      c.strokeStyle = ACC;
      c.lineWidth = 5;
      c.font = "700 58px Inter";
      const s = "Fuente: contrato_alquiler.pdf";
      const w = c.measureText(s).width + 90;
      rr(c, 70, 690, w, 120, 30);
      c.stroke();
      c.fillStyle = "rgba(53,200,245,0.16)";
      c.fill();
      c.fillStyle = "#fff";
      c.fillText(s, 115, 751);
      c.globalAlpha = 1;
    }
    return;
  }
  if (p.modo === "privacidad") {
    c.fillStyle = "#fff";
    c.font = "900 110px Inter";
    c.fillText("Privacidad", 90, 180);
    c.fillStyle = "rgba(255,255,255,0.08)";
    rr(c, 90, 330, SW - 180, 330, 44);
    c.fill();
    c.fillStyle = "#fff";
    c.font = "800 72px Inter";
    c.fillText("Estadísticas de uso", 150, 445);
    c.fillStyle = "rgba(255,255,255,0.65)";
    c.font = "600 60px Inter";
    c.fillText("Anónimas", 150, 550);
    const k = p.a;
    c.fillStyle = k > 0.5 ? "#4A5A64" : AMBER;
    rr(c, SW - 450, 415, 290, 150, 75);
    c.fill();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(SW - 235 - 140 * k, 490, 60, 0, 7);
    c.fill();
    return;
  }
  // instala
  c.fillStyle = "#fff";
  c.font = "900 92px Inter";
  c.fillText("Modelo para tu equipo", 90, 170);
  c.globalAlpha = p.a;
  c.fillStyle = "rgba(53,200,245,0.14)";
  rr(c, 90, 290, SW - 180, 230, 40);
  c.fill();
  c.strokeStyle = ACC;
  c.lineWidth = 6;
  c.stroke();
  c.fillStyle = "#fff";
  c.font = "800 84px Inter";
  c.fillText("Recomendado", 150, 408);
  c.fillStyle = GREEN;
  c.textAlign = "right";
  c.fillText("Encaja", SW - 150, 408);
  c.textAlign = "left";
  c.globalAlpha = 1;
  if (p.b > 0) {
    c.fillStyle = "rgba(255,255,255,0.14)";
    rr(c, 90, 640, SW - 180, 70, 35);
    c.fill();
    c.fillStyle = p.b >= 1 ? GREEN : ACC;
    rr(c, 90, 640, Math.max(70, (SW - 180) * p.b), 70, 35);
    c.fill();
    c.fillStyle = "#fff";
    c.font = "800 76px Inter";
    c.fillText(p.b >= 1 ? "Listo. Ya no necesita internet." : `Descargando ${Math.round(p.b * 100)} %`, 90, 815);
  }
};
