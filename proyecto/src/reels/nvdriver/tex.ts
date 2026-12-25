// Texturas dibujadas en canvas para el reel "nvdriver" (2026-12-25). Todo es ilustración salvo la captura de GitHub.
import * as THREE from "three";

export const ACC = "#3FD0C9"; // acento del vídeo
export const RED = "#FF4D5E";
export const GREEN = "#3DDC84";
export const AMBER = "#FFB547";
export const RUST = "#D8703A";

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

let seed = 1;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  (c as any).roundRect(x, y, w, h, r);
};

// placa base del suelo: oscura, con pistas, zócalos y chips sueltos
export const moboTex = () =>
  canvasTex(2048, 2048, (c) => {
    c.fillStyle = "#0B1A1D";
    c.fillRect(0, 0, 2048, 2048);
    seed = 11;
    c.lineCap = "round";
    for (let i = 0; i < 160; i++) {
      c.strokeStyle = `rgba(40,90,88,${0.25 + rnd() * 0.3})`;
      c.lineWidth = 3 + rnd() * 5;
      let x = rnd() * 2048;
      let y = rnd() * 2048;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        if (rnd() < 0.5) x += (rnd() - 0.5) * 600;
        else y += (rnd() - 0.5) * 600;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    for (let i = 0; i < 90; i++) {
      c.fillStyle = "rgba(60,120,116,0.35)";
      c.beginPath();
      c.arc(rnd() * 2048, rnd() * 2048, 6, 0, Math.PI * 2);
      c.fill();
    }
    // chips y condensadores
    for (let i = 0; i < 26; i++) {
      const w = 60 + rnd() * 160;
      const h = 60 + rnd() * 160;
      c.fillStyle = "#0A0D10";
      rr(c, rnd() * 1900, rnd() * 1900, w, h, 8);
      c.fill();
    }
    // zócalos PCIe (franjas)
    for (const y of [700, 1024, 1350]) {
      c.fillStyle = "#06090B";
      rr(c, 260, y - 22, 1500, 44, 6);
      c.fill();
      c.fillStyle = "rgba(212,169,74,0.35)";
      for (let x = 290; x < 1740; x += 18) c.fillRect(x, y - 6, 8, 12);
    }
  });

// etiqueta fina: texto de máquina + subtítulo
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
      c.fillStyle = "rgba(225,232,240,0.82)";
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

// cara de la caja del driver: nombre del archivo
export const boxFaceTex = () =>
  canvasTex(1024, 716, (c) => {
    c.fillStyle = "#0D1013";
    c.fillRect(0, 0, 1024, 716);
    c.strokeStyle = "rgba(255,255,255,0.09)";
    c.lineWidth = 4;
    rr(c, 40, 40, 944, 636, 26);
    c.stroke();
    c.textAlign = "center";
    c.font = "800 84px 'JetBrains Mono'";
    c.fillStyle = "#E9EEF3";
    c.fillText("nv-kernel.o", 512, 130);
    c.font = "800 50px 'JetBrains Mono'";
    c.fillStyle = RED;
    c.fillText("CÓDIGO CERRADO", 512, 205);
  });

// panel de un juego (ilustración): horizonte, mira, barra de vida
export const gameTex = () =>
  canvasTex(800, 500, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 500);
    g.addColorStop(0, "#26374A");
    g.addColorStop(0.55, "#4E5F6E");
    g.addColorStop(0.56, "#3B3A33");
    g.addColorStop(1, "#22211D");
    c.fillStyle = g;
    c.fillRect(0, 0, 800, 500);
    c.fillStyle = "#1A2028";
    for (let i = 0; i < 9; i++) c.fillRect(30 + i * 85, 150 + ((i * 37) % 80), 60, 140);
    c.strokeStyle = "#F4F6FA";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(400, 250, 34, 0, Math.PI * 2);
    c.moveTo(400, 196);
    c.lineTo(400, 226);
    c.moveTo(400, 274);
    c.lineTo(400, 304);
    c.moveTo(346, 250);
    c.lineTo(376, 250);
    c.moveTo(424, 250);
    c.lineTo(454, 250);
    c.stroke();
    c.fillStyle = GREEN;
    c.fillRect(40, 440, 220, 22);
    c.font = "800 40px 'JetBrains Mono'";
    c.fillStyle = "#fff";
    c.fillText("JUEGO", 40, 70);
  });

// panel de un programa de IA (ilustración): chat
export const aiTex = () =>
  canvasTex(800, 500, (c) => {
    c.fillStyle = "#12171D";
    c.fillRect(0, 0, 800, 500);
    c.font = "800 40px 'JetBrains Mono'";
    c.fillStyle = "#fff";
    c.fillText("IA LOCAL", 40, 70);
    c.fillStyle = "#26303B";
    rr(c, 300, 110, 460, 80, 22);
    c.fill();
    c.fillStyle = "#1C3B3A";
    rr(c, 40, 220, 560, 190, 22);
    c.fill();
    c.font = "600 34px Inter";
    c.fillStyle = "#E3E9EF";
    c.fillText("resume este PDF", 330, 162);
    c.fillStyle = ACC;
    c.font = "600 32px 'JetBrains Mono'";
    ["generando token 1.204…", "▍▍▍▍▍▍▍▍▍▍", "▍▍▍▍▍▍▍"].forEach((s, i) => c.fillText(s, 70, 280 + i * 50));
  });

// bloque de función (gris = original, óxido = reescrita en Rust)
export const fnTex = (name: string, rust: boolean) =>
  canvasTex(256, 256, (c) => {
    c.fillStyle = rust ? "#3A2416" : "#1A1F24";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = rust ? RUST : "rgba(200,210,220,0.35)";
    c.lineWidth = 8;
    c.strokeRect(10, 10, 236, 236);
    c.textAlign = "center";
    c.font = `800 ${rust ? 44 : 40}px 'JetBrains Mono'`;
    c.fillStyle = rust ? "#F3B58E" : "rgba(220,228,236,0.85)";
    c.fillText(rust ? "fn" : "0x", 128, 110);
    c.font = "700 32px 'JetBrains Mono'";
    c.fillText(name, 128, 170);
  });

// bits que salen del driver hacia la gráfica
export const bitsTex = () =>
  canvasTex(512, 128, (c) => {
    c.font = "800 64px 'JetBrains Mono'";
    c.fillStyle = ACC;
    c.shadowColor = ACC;
    c.shadowBlur = 16;
    c.fillText("10110 01", 20, 90);
  });

// pantalla congelada (el ordenador colgado)
export const frozenTex = () =>
  canvasTex(1280, 720, (c) => {
    c.fillStyle = "#070A0D";
    c.fillRect(0, 0, 1280, 720);
    seed = 5;
    for (let i = 0; i < 36; i++) {
      const y = rnd() * 720;
      c.fillStyle = `rgba(${rnd() < 0.5 ? "63,208,201" : "255,77,94"},${0.25 + rnd() * 0.4})`;
      c.fillRect(rnd() * 400, y, 200 + rnd() * 900, 4 + rnd() * 14);
    }
    c.fillStyle = "rgba(0,0,0,0.6)";
    rr(c, 330, 250, 620, 220, 24);
    c.fill();
    c.textAlign = "center";
    c.font = "800 64px 'JetBrains Mono'";
    c.fillStyle = "#F4F6FA";
    c.fillText("SIN RESPUESTA", 640, 380);
  });

export const screenOkTex = () =>
  canvasTex(1280, 720, (c) => {
    const g = c.createLinearGradient(0, 0, 1280, 720);
    g.addColorStop(0, "#0F2A33");
    g.addColorStop(1, "#0B1820");
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 720);
    c.fillStyle = "rgba(255,255,255,0.08)";
    for (let i = 0; i < 6; i++) {
      rr(c, 80 + (i % 3) * 380, 120 + Math.floor(i / 3) * 260, 330, 200, 18);
      c.fill();
    }
  });

export const capTex = (img: HTMLImageElement) => canvasTex(img.width, img.height, (c) => c.drawImage(img, 0, 0));
