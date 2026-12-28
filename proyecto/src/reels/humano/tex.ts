// Texturas del reel "Si ChatGPT fuera humano un día" (2026-12-28). Las dos capturas de la conversación son reales y van enteras;
// el resto (bocadillo del gancho, nota traducida, hojas) es ilustración.
import * as THREE from "three";

export const ACC = "#FFC24D";
export const RED = "#FF6B6B";
export const GREEN = "#4FD18B";

type C = CanvasRenderingContext2D;
const rr = (c: C, x: number, y: number, w: number, h: number, r: number) => {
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
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
export const glowTex = () =>
  canvasTex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.45)");
    g.addColorStop(0.5, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

// ---------- cielo: tarde dorada, anochecer y noche ----------
export const cieloTex = (stops: [number, string][], nube: string | null, estrellas = false) =>
  canvasTex(1024, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024);
    stops.forEach(([a, b]) => g.addColorStop(a, b));
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    if (estrellas)
      for (let i = 0; i < 260; i++) {
        c.fillStyle = `rgba(255,248,230,${0.25 + 0.7 * rnd(i)})`;
        c.beginPath();
        c.arc(rnd(i + 400) * 1024, rnd(i + 900) * 640, 0.6 + rnd(i + 60) * 1.3, 0, 7);
        c.fill();
      }
    if (nube)
      for (let n = 0; n < 9; n++) {
        const x0 = rnd(n + 20) * 1024;
        const y0 = 150 + n * 52 + rnd(n) * 30;
        const L = 150 + rnd(n + 7) * 190;
        for (let k = 0; k < 26; k++) {
          const u = k / 25 - 0.5;
          const r = (18 + 34 * rnd(n * 40 + k)) * (1 - 1.7 * Math.abs(u)) + 5;
          const x = x0 + u * L * 2;
          const y = y0 - r * 0.25 + 8 * Math.sin(k);
          for (const dx of [-1024, 0, 1024]) {
            const q = c.createRadialGradient(x + dx, y, 0, x + dx, y, r * 1.7);
            q.addColorStop(0, nube);
            q.addColorStop(1, nube.replace(/[\d.]+\)$/, "0)"));
            c.fillStyle = q;
            c.save();
            c.translate(0, y * 0.55);
            c.scale(1, 0.45);
            c.fillRect(x + dx - r * 2, y - r * 2, r * 4, r * 4);
            c.restore();
          }
        }
      }
  });
// lomas con arboleda; periódica en horizontal para que el paseo enlace
export const lomaTex = (seed: number, amp: number, arbol: number) => {
  const tx = canvasTex(2048, 512, (c) => {
    c.fillStyle = "#fff";
    c.beginPath();
    c.moveTo(0, 512);
    const y = (x: number) => {
      const u = (x / 2048) * Math.PI * 2;
      return 300 - amp * (Math.sin(u + seed) + 0.5 * Math.sin(u * 2 + seed * 2.3) + 0.25 * Math.sin(u * 5 + seed));
    };
    for (let x = 0; x <= 2048; x += 4) c.lineTo(x, y(x));
    c.lineTo(2048, 512);
    c.fill();
    for (let i = 0; i < arbol; i++) {
      const x = rnd(i + seed * 10) * 2048;
      const r = 14 + rnd(i + 50) * 24;
      for (const dx of [-2048, 0, 2048])
        for (let k = 0; k < 5; k++) {
          c.beginPath();
          c.arc(x + dx + (rnd(i * 5 + k) - 0.5) * r * 1.6, y(x) - r * 0.5 - rnd(i * 7 + k) * r, r * 0.75, 0, 7);
          c.fill();
        }
    }
  });
  tx.wrapS = THREE.RepeatWrapping;
  return tx;
};
export const sueloTex = () => {
  const tx = canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#7C8A3C";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 9000; i++) {
      const k = rnd(i);
      c.strokeStyle = `rgba(${88 + k * 80},${104 + k * 60},${38 + k * 26},0.5)`;
      c.lineWidth = 2;
      const x = rnd(i + 1e4) * 1024;
      const y = rnd(i + 2e4) * 1024;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (rnd(i + 3e4) - 0.5) * 10, y - 8 - 10 * k);
      c.stroke();
    }
  });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
};
// acera de losas; en gris para el relieve
export const losasTex = (relieve = false) => {
  const tx = canvasTex(1536, 512, (c) => {
    c.fillStyle = relieve ? "#202020" : "#7D6A57";
    c.fillRect(0, 0, 1536, 512);
    for (let f = 0; f < 2; f++)
      for (let i = -1; i < 6; i++) {
        const x = i * 256 + (f ? 128 : 0);
        const k = rnd(((i + 6) % 6) + f * 9);
        for (const dx of [0, 1536]) {
          c.fillStyle = relieve ? `rgb(${190 + k * 40},${190 + k * 40},${190 + k * 40})` : `rgb(${202 + k * 26},${180 + k * 24},${150 + k * 24})`;
          rr(c, x + dx + 5, f * 256 + 5, 246, 246, 12);
          c.fill();
        }
      }
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = `rgba(${relieve ? "90,90,90" : "110,86,62"},${0.08 + 0.2 * rnd(i)})`;
      c.beginPath();
      c.arc(rnd(i + 77) * 1536, rnd(i + 177) * 512, 1 + rnd(i + 5) * 3, 0, 7);
      c.fill();
    }
  });
  tx.wrapS = THREE.RepeatWrapping;
  if (relieve) tx.colorSpace = THREE.NoColorSpace;
  return tx;
};

// ---------- móvil ----------
const MW = 922;
const MH = 2000;
export const chatTex = (modo: "si" | "vacio") =>
  canvasTex(MW, MH, (c) => {
    c.fillStyle = "#17120F";
    c.fillRect(0, 0, MW, MH);
    c.fillStyle = "rgba(255,240,220,0.75)";
    c.font = "700 50px Inter";
    c.textAlign = "center";
    c.fillText("ChatGPT", MW / 2, 210);
    c.fillStyle = "rgba(255,240,220,0.14)";
    c.fillRect(0, 262, MW, 3);
    if (modo === "vacio") return;
    c.fillStyle = ACC;
    rr(c, 74, 330, 788, 500, 74);
    c.fill();
    c.fillStyle = "#2B1B06";
    c.textAlign = "left";
    c.font = "900 108px Inter";
    ["¿Y si fueras", "humano", "un solo día?"].forEach((l, i) => c.fillText(l, 128, 478 + i * 128));
    c.fillStyle = "#3B2D24"; // está escribiendo
    rr(c, 74, 890, 300, 150, 70);
    c.fill();
    c.fillStyle = "#FFE2A6";
    [0, 1, 2].forEach((i) => {
      c.beginPath();
      c.arc(154 + i * 70, 965, 20, 0, 7);
      c.fill();
    });
  });
// captura real, entera, sobre el mismo negro de la app
export const capTex = (im: HTMLImageElement) =>
  canvasTex(MW, MH, (c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, MW, MH);
    const w = MW - 36;
    const h = (w * im.height) / im.width;
    c.imageSmoothingQuality = "high";
    c.drawImage(im, 18, 330, w, h);
  });

// ---------- papel ----------
// se escribe a la vez que la voz: n = líneas ya dichas
export const notaTex = (n: number) =>
  canvasTex(900, 1180, (c) => {
    c.fillStyle = "#FBF3E2";
    c.fillRect(0, 0, 900, 1180);
    c.strokeStyle = "rgba(120,150,180,0.28)";
    c.lineWidth = 3;
    for (let y = 196; y < 1120; y += 132) {
      c.beginPath();
      c.moveTo(50, y);
      c.lineTo(850, y);
      c.stroke();
    }
    c.textAlign = "left";
    c.fillStyle = "#A08468";
    c.font = "700 44px Inter";
    c.fillText("Nota de ChatGPT, traducida", 80, 130);
    c.fillStyle = "#33261C";
    c.font = "italic 700 112px Georgia, 'Liberation Serif', serif";
    ["Ser humano", "es lo más difícil", "del universo…"].slice(0, n).forEach((l, i) => c.fillText(l, 78, 312 + i * 132));
    if (n > 3) {
      c.fillStyle = "rgba(255,194,77,0.55)";
      c.fillRect(66, 738, 690, 254);
      c.fillStyle = "#8A3A14";
      c.font = "italic 700 124px Georgia, 'Liberation Serif', serif";
      ["y lo más", "bonito."].forEach((l, i) => c.fillText(l, 90, 844 + i * 122));
    }
  });
export const cartaTex = (l: string[], fondo: string) =>
  canvasTex(420, 300, (c) => {
    c.fillStyle = fondo;
    c.fillRect(0, 0, 420, 300);
    c.fillStyle = "#33261C";
    c.textAlign = "center";
    c.font = "italic 700 56px Georgia, 'Liberation Serif', serif";
    l.forEach((s, i) => c.fillText(s, 210, 170 - (l.length - 1) * 34 + i * 70));
  });
// chapa esmaltada de las farolas
export const chapaFarol = (l: string, sub: string | null) =>
  canvasTex(640, 300, (c) => {
    c.fillStyle = sub ? "#3A2A2A" : "#FFF4DC";
    rr(c, 6, 6, 628, 288, 40);
    c.fill();
    c.strokeStyle = sub ? RED : "#6A3E1C";
    c.lineWidth = 12;
    rr(c, 22, 22, 596, 256, 30);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = sub ? "#FFE9D6" : "#3A2412";
    c.font = "900 108px Inter";
    c.fillText(l, 320, sub ? 112 : 154);
    if (sub) {
      c.fillStyle = "#FF9C8F";
      c.font = "800 68px Inter";
      c.fillText(sub, 320, 212);
    }
  });
export const siNoTex = (s: string, col: string) =>
  canvasTex(256, 200, (c) => {
    c.fillStyle = col;
    rr(c, 4, 4, 248, 192, 40);
    c.fill();
    c.fillStyle = "#1C130A";
    c.font = "900 130px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(s, 128, 108);
  });

// ---------- cara y chapa del robot ----------
const corazon = (c: C, x: number, y: number, s: number) => {
  c.beginPath();
  c.moveTo(x, y + s * 0.85);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.05, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.8, y - s * 1.05, x + s * 1.5, y - s * 0.1, x, y + s * 0.85);
  c.fill();
};
export type Cara = "ok" | "feliz" | "cerrados" | "triste" | "sorpresa" | "guino" | "arriba";
export const CARAS: Cara[] = ["ok", "feliz", "cerrados", "triste", "sorpresa", "guino", "arriba"];
export const caraTex = (k: Cara) =>
  canvasTex(512, 512, (c) => {
    c.scale(2, 2);
    const g = c.createRadialGradient(110, 90, 10, 128, 128, 150);
    g.addColorStop(0, "#3A2A24");
    g.addColorStop(1, "#120B09");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    const col = "#FFE2A6";
    c.fillStyle = c.strokeStyle = col;
    c.lineWidth = 14;
    c.lineCap = "round";
    [82, 174].forEach((x, i) => {
      c.beginPath();
      if (k === "ok" || k === "arriba" || (k === "guino" && i === 0)) {
        rr(c, x - 15, k === "arriba" ? 74 : 96, 30, 56, 15);
        c.fill();
      } else if (k === "sorpresa") {
        c.arc(x, 122, 27, 0, 7);
        c.fill();
      } else if (k === "triste") {
        rr(c, x - 14, 108, 28, 48, 14);
        c.fill();
        c.beginPath();
        c.moveTo(x + (i ? 26 : -26), 92);
        c.lineTo(x + (i ? -14 : 14), 78);
        c.stroke();
      } else {
        const f = k === "feliz" || k === "guino";
        c.arc(x, f ? 142 : 112, 25, f ? Math.PI * 1.12 : Math.PI * 0.12, f ? Math.PI * 1.88 : Math.PI * 0.88);
        c.stroke();
      }
    });
    c.lineWidth = 9;
    c.beginPath();
    if (k === "feliz" || k === "guino" || k === "ok") c.arc(128, 162, k === "ok" ? 16 : 24, Math.PI * 0.15, Math.PI * 0.85);
    else if (k === "triste") c.arc(128, 206, 20, Math.PI * 1.2, Math.PI * 1.8);
    else if (k === "sorpresa") c.arc(128, 188, 11, 0, 7);
    else c.arc(128, 172, 13, Math.PI * 0.15, Math.PI * 0.85);
    c.stroke();
  });
export const chapaTex = (cor: boolean) =>
  canvasTex(256, 256, (c) => {
    c.fillStyle = cor ? "#FFF1D6" : "#2A211C";
    c.fillRect(0, 0, 256, 256);
    if (cor) {
      c.fillStyle = "#E8503A";
      corazon(c, 128, 134, 66);
      return;
    }
    c.fillStyle = "#FFE2A6";
    c.font = "900 118px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("4o", 128, 136);
  });
