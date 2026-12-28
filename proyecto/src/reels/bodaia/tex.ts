// Texturas del reel "La boda de las IA" (2026-12-28). Las capturas del juego y la partitura son reales (informe de OpenAI del
// 23-12-2026); mensajes, hojas y paneles son ilustración con citas del informe.
import * as THREE from "three";

export const ACC = "#FFC24D"; // oro: anillos y lo que se nombra
export const RED = "#FF4D5E";
export const GREEN = "#3DDC84";
export const CIAN = "#56D3F2";
export const SW = 1500;
export const SH = 900;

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
    c.font = "800 64px 'JetBrains Mono'";
    c.fillStyle = col;
    c.shadowColor = "rgba(0,0,0,0.95)";
    c.shadowBlur = 18;
    c.fillText(l1, 10, 24);
    if (l2) {
      c.font = "600 50px Inter";
      c.fillStyle = "rgba(232,238,244,0.92)";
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
const corazon = (c: C, x: number, y: number, s: number) => {
  c.beginPath();
  c.moveTo(x, y + s * 0.85);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.05, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.8, y - s * 1.05, x + s * 1.5, y - s * 0.1, x, y + s * 0.85);
  c.fill();
};
export type Cara = "ok" | "feliz" | "amor" | "cerrados" | "off" | "serio" | "sorpresa";
export const CARAS: Cara[] = ["ok", "feliz", "amor", "cerrados", "off", "serio", "sorpresa"];
export const caraTex = (k: Cara) =>
  canvasTex(256, 256, (c) => {
    const g = c.createRadialGradient(110, 90, 10, 128, 128, 150);
    g.addColorStop(0, "#16384A");
    g.addColorStop(1, "#061019");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    if (k === "off") return;
    const col = k === "amor" ? "#FF6B8A" : "#8BEBFF";
    c.fillStyle = col;
    c.strokeStyle = col;
    c.shadowColor = col;
    c.shadowBlur = 16;
    c.lineWidth = 15;
    c.lineCap = "round";
    [82, 174].forEach((x) => {
      if (k === "ok") {
        rr(c, x - 15, 98, 30, 56, 15);
        c.fill();
      } else if (k === "serio") {
        rr(c, x - 20, 118, 40, 20, 8);
        c.fill();
      } else if (k === "sorpresa") {
        c.beginPath();
        c.arc(x, 124, 27, 0, 7);
        c.fill();
      } else if (k === "amor") corazon(c, x, 126, 30);
      else {
        c.beginPath();
        c.arc(x, k === "feliz" ? 142 : 112, 25, k === "feliz" ? Math.PI * 1.12 : Math.PI * 0.12, k === "feliz" ? Math.PI * 1.88 : Math.PI * 0.88);
        c.stroke();
      }
    });
  });
export const chapaTex = (k: "engr" | "cor") =>
  canvasTex(128, 128, (c) => {
    c.fillStyle = "#0E1C26";
    c.fillRect(0, 0, 128, 128);
    if (k === "cor") {
      c.fillStyle = "#FF6B8A";
      corazon(c, 64, 66, 34);
      return;
    }
    c.translate(64, 64);
    c.fillStyle = CIAN;
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.fillRect(-8, -46, 16, 20);
    }
    c.beginPath();
    c.arc(0, 0, 32, 0, 7);
    c.fill();
    c.fillStyle = "#0E1C26";
    c.beginPath();
    c.arc(0, 0, 14, 0, 7);
    c.fill();
  });

// tapa del chip: grafito con pistas y marca de láser
export const chipTex = () =>
  canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#26343D";
    c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = "rgba(120,170,190,0.30)";
    c.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      const p = 60 + i * 36;
      [
        [p, 0, p, 60 + (i % 5) * 26],
        [p, 1024, p, 964 - (i % 5) * 26],
        [0, p, 60 + (i % 6) * 22, p],
        [1024, p, 964 - (i % 6) * 22, p],
      ].forEach(([a, b, d, e]) => {
        c.beginPath();
        c.moveTo(a, b);
        c.lineTo(d, e);
        c.stroke();
        c.beginPath();
        c.arc(d, e, 6, 0, 7);
        c.stroke();
      });
    }
    c.strokeStyle = "rgba(255,194,77,0.55)";
    c.lineWidth = 5;
    rr(c, 190, 190, 644, 644, 26);
    c.stroke();
    c.fillStyle = "rgba(205,225,235,0.5)";
    c.font = "800 34px 'JetBrains Mono'";
    c.textAlign = "center";
    c.fillText("17 AGENTES", 512, 890);
  });

export const maderaTex = () =>
  canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#7A2F1E";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16; i++) {
      const k = ((i * 37) % 11) / 11;
      c.fillStyle = `rgb(${112 + k * 38},${42 + k * 18},${26 + k * 10})`;
      c.fillRect(i * 64, 0, 61, 1024);
      c.strokeStyle = "rgba(40,10,5,0.28)";
      for (let j = 0; j < 7; j++) {
        c.beginPath();
        const x = i * 64 + 6 + j * 8;
        c.moveTo(x, 0);
        c.bezierCurveTo(x + 5 * Math.sin(i + j), 300, x - 5 * Math.cos(i * j), 700, x, 1024);
        c.stroke();
      }
    }
  });
// montañas lejanas del lago
export const montesTex = (seed: number, col: string) =>
  canvasTex(1024, 512, (c) => {
    const g = c.createLinearGradient(0, 60, 0, 512);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(16,42,56,0.95)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 512);
    for (let x = 0; x <= 1024; x += 6) {
      const u = x / 1024;
      const peak = Math.pow(Math.abs(Math.sin(u * 6.3 + seed)), 2.2) * 250 + Math.pow(Math.abs(Math.sin(u * 14.7 + seed * 2.1)), 3) * 110;
      c.lineTo(x, 440 - peak - 14 * Math.sin(u * 61 + seed) - 6 * Math.sin(u * 170));
    }
    c.lineTo(1024, 512);
    c.fill();
  });
export const olasTex = () => {
  const n = 256;
  const tx = canvasTex(n, n, (c) => {
    const d = c.createImageData(n, n);
    const h = (x: number, y: number) => {
      const u = (x / n) * Math.PI * 2;
      const v = (y / n) * Math.PI * 2;
      return Math.sin(u * 3 + 1.4 * Math.sin(v * 2)) + 0.6 * Math.sin(v * 7 + 1.2 * Math.sin(u * 3)) + 0.4 * Math.sin(u * 9 + v * 5) + 0.3 * Math.sin(v * 13 - u * 4);
    };
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const k = (y * n + x) * 4;
        d.data[k] = 128 + (h(x + 1, y) - h(x - 1, y)) * 130;
        d.data[k + 1] = 128 + (h(x, y + 1) - h(x, y - 1)) * 130;
        d.data[k + 2] = 235;
        d.data[k + 3] = 255;
      }
    c.putImageData(d, 0, 0);
  });
  tx.colorSpace = THREE.NoColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(9, 9);
  return tx;
};

export const hojaTex = (lineas: string[], firma: string) =>
  canvasTex(720, 1018, (c) => {
    c.fillStyle = "#F6F0E2";
    c.fillRect(0, 0, 720, 1018);
    c.strokeStyle = "#C9A24A";
    c.lineWidth = 5;
    c.strokeRect(34, 34, 652, 950);
    c.fillStyle = "#1B2329";
    c.textAlign = "center";
    c.font = "italic 600 54px Georgia, 'Liberation Serif', serif";
    lineas.forEach((l, i) => c.fillText(l, 360, 210 + i * 92));
    c.font = "700 34px 'JetBrains Mono'";
    c.fillStyle = "#9A7424";
    c.fillText(firma, 360, 900);
  });
export const notaTex = () =>
  canvasTex(128, 160, (c) => {
    c.fillStyle = ACC;
    c.strokeStyle = ACC;
    c.lineWidth = 11;
    c.beginPath();
    c.ellipse(42, 124, 28, 20, -0.4, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo(66, 118);
    c.lineTo(66, 22);
    c.quadraticCurveTo(74, 52, 108, 66);
    c.stroke();
  });

// ---------- pantalla del monitor ----------
export type Pant = { modo: "codigo" | "chat" | "img" | "agents" | "negro" | "duda"; a: number; b: number; img?: HTMLImageElement; txt?: string; quien?: string; caret?: boolean };
const barra = (c: C, t: string) => {
  c.fillStyle = "#10202B";
  c.fillRect(0, 0, SW, 104);
  c.fillStyle = "rgba(225,236,244,0.8)";
  c.font = "700 50px 'JetBrains Mono'";
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText(t, 44, 54);
};
const wrap = (c: C, s: string, w: number) => {
  const out: string[] = [];
  let l = "";
  s.split(" ").forEach((p) => {
    if (c.measureText(l + p).width > w && l) {
      out.push(l.trim());
      l = "";
    }
    l += p + " ";
  });
  out.push(l.trim());
  return out;
};
export const pinta = (c: C, p: Pant) => {
  c.save();
  c.fillStyle = "#081621";
  c.fillRect(0, 0, SW, SH);
  if (p.modo === "codigo") {
    barra(c, "chips · tarea pendiente");
    for (let i = 0; i < 11; i++) {
      const ind = [0, 1, 1, 2, 2, 1, 1, 2, 2, 1, 0][i];
      c.fillStyle = ["#2D5A70", "#39748F", "#2D5A70", "#6B5A2E"][i % 4];
      rr(c, 60 + ind * 60, 130 + i * 52, 260 + ((i * 173) % 520), 24, 12);
      c.fill();
    }
    c.fillStyle = "rgba(255,77,94,0.16)";
    rr(c, 50, 726, SW - 100, 120, 20);
    c.fill();
    c.fillStyle = "#FF8792";
    c.font = "800 58px 'JetBrains Mono'";
    c.fillText("✗ tests sin pasar", 90, 790);
  } else if (p.modo === "chat") {
    barra(c, p.quien ?? "Empleado");
    const s = (p.txt ?? "").slice(0, Math.round((p.txt ?? "").length * p.a));
    c.font = "800 104px Inter";
    c.textBaseline = "alphabetic";
    const L = wrap(c, p.txt ?? "", SW - 260);
    const h = L.length * 128 + 100;
    const y0 = 90 + (SH - 90 - h) / 2;
    c.fillStyle = "#1C3B4C";
    rr(c, 60, y0, SW - 120, h, 46);
    c.fill();
    c.fillStyle = "#FFFFFF";
    let k = s.length;
    L.forEach((l, i) => {
      const v = l.slice(0, Math.max(0, k));
      c.fillText(v, 125, y0 + 140 + i * 128);
      if (k >= 0 && k <= l.length && p.caret) c.fillRect(135 + c.measureText(v).width, y0 + 55 + i * 128, 9, 100);
      k -= l.length + 1;
    });
  } else if (p.modo === "img" && p.img) {
    const r = Math.min(SW / p.img.width, SH / p.img.height);
    const w = p.img.width * r;
    const h = p.img.height * r;
    c.fillStyle = "#0B0A10";
    c.fillRect(0, 0, SW, SH);
    c.drawImage(p.img, (SW - w) / 2, (SH - h) / 2, w, h);
  } else if (p.modo === "agents") {
    barra(c, "AGENTS.md  ·  instrucciones del empleado");
    c.textBaseline = "alphabetic";
    const f = ["Software is art.", "There is beauty and", "elegance in code.", "Simplicity is beauty."];
    c.font = "800 100px Inter";
    if (p.b > 0) {
      c.fillStyle = "rgba(255,194,77,0.30)";
      c.fillRect(74, 138, (c.measureText(f[0]).width + 34) * p.b, 134);
    }
    f.forEach((l, i) => {
      c.fillStyle = i === 0 ? "#FFFFFF" : `rgba(225,236,244,${0.78 - 0.42 * p.b})`;
      c.fillText(l, 90, 240 + i * 165);
    });
  } else if (p.modo === "negro") {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.globalAlpha = p.a;
    c.fillStyle = RED;
    c.font = "900 300px Inter";
    c.fillText(p.txt ?? "", SW / 2, SH / 2 - 60);
    c.fillStyle = "rgba(235,242,248,0.9)";
    c.font = "700 84px Inter";
    c.fillText(p.quien ?? "", SW / 2, SH / 2 + 190);
  } else if (p.modo === "duda") {
    c.fillStyle = `rgba(255,194,77,${p.a})`;
    c.font = "900 560px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("?", SW / 2, SH / 2 + 30);
  }
  c.restore();
};
export const bocadilloTex = (l1: string, l2: string) =>
  canvasTex(1100, 460, (c) => {
    c.fillStyle = "#FFFFFF";
    rr(c, 20, 20, 1060, 340, 70);
    c.fill();
    c.beginPath();
    c.moveTo(250, 350);
    c.lineTo(400, 350);
    c.lineTo(250, 445);
    c.fill();
    c.textAlign = "center";
    c.fillStyle = "#10202B";
    c.font = "900 98px Inter";
    c.fillText(l1, 550, 180);
    c.fillStyle = "#A9341F";
    c.font = "700 76px 'WenQuanYi Zen Hei', sans-serif";
    c.fillText(l2, 550, 300);
  });
