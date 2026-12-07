// Quiz de oficina, episodio 2, en estilo Roblox (2026-11-12): Daud (el jefe) abre el PDF de su "proveedor de
// calzoncillos", entran los hackers, Lucía (ciberseguridad) intenta arreglarlo con música de tensión, quiz de 4
// opciones con cuenta atrás, respuesta con la mascota y gag final. Guion: guiones/roblox-hackers-calzoncillos.md.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, getInputProps, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import { Abs, clamp01, ease, useSp, useT, FollowPhone } from "../kit/motion";
import { MascotaVoxel } from "../oficina/voxel";
import { Avatar, B, Briefs, Chair, Desk, Look, Plant, Sofa, canTex, rrect, studTex } from "./rbx";
import timingJson from "../roblox.timing.json";
import envJson from "../roblox.env.json";

const DBG = getInputProps() as { cam?: number[] };

// ---------------- tiempos (de la voz real) ----------------
type Wd = { w: string; start: number; end: number; who: string; seg: string };
const timing = timingJson as { duration: number; words: Wd[]; segs: { id: string; who: string; from: number; to: number }[] };
const ENV = envJson as number[];
const SG = Object.fromEntries(timing.segs.map((s) => [s.id, s])) as Record<string, { id: string; who: string; from: number; to: number }>;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = (word: string, n = 0) => {
  const h = timing.words.filter((x) => norm(x.w) === norm(word))[n];
  if (!h) throw new Error("Palabra no encontrada: " + word);
  return h.start;
};
export const DURATION = timing.duration + 0.4;
const speaking = (t: number, who: string) => timing.segs.some((s) => s.who === who && t >= s.from && t < s.to);
const mouthAt = (t: number) => ENV[Math.max(0, Math.min(ENV.length - 1, Math.floor(t * 30)))] ?? 0;

const TL = {
  click: A("calzoncillos", 0) - 0.1,
  door: SG.d1.to + 0.2,
  hackIn: SG.d1.to + 0.35,
  alert: SG.h1.to + 0.05,
  lucStand: SG.l1.from - 0.1,
  tension: SG.n2.from - 0.15,
  sends: A("mandado"),
  shades: SG.h2.from - 0.2,
  quiz: SG.n3.from - 0.05,
  cd0: SG.n3.to + 0.95,
  reveal: SG.n4.from,
  card: SG.n4.to + 0.15,
  steps: [SG.n5.from, SG.n6.from, SG.n7.from],
  fling: A("echar"),
  phone: SG.n7.from + 0.2,
  d3: SG.d3.from,
  l2: SG.l2.from,
  rain: A("super") - 0.15,
  cta: SG.n8.from - 0.05,
  sigueme: A("sigueme"),
};

const INK = "#14161c";
const YEL = "#FFD43B";
const GREEN = "#2fb24c";
const RED = "#e0302c";
const BOLD = "Montserrat, Inter, sans-serif";
const UI = "Inter, sans-serif";

// ---------------- reparto ----------------
const DAUD: Look = { skin: "#f5cd3a", shirt: "#1c1d22", pants: "#1c1d22", shoes: "#111", design: "suit", hair: "slick", hairC: "#4a2b17", shades: true };
const DAUD_NS: Look = { ...DAUD, shades: false };
const LUCIA: Look = { skin: "#f1c27d", shirt: "#7b3fe4", pants: "#2a2f45", shoes: "#ffffff", design: "hoodie", logo: "#14D3D6", hair: "pony", hairC: "#2b1a12", headset: true };
const HACK1: Look = { skin: "#c9c9c9", shirt: "#23252b", pants: "#17181c", shoes: "#0e0e10", design: "hacker", hood: true };
const HACK1_S: Look = { ...HACK1, shades: true };
const HACK2: Look = { skin: "#b3b3b3", shirt: "#2c1f3d", pants: "#141418", shoes: "#0e0e10", design: "hacker", hood: true };

// ---------------- pantallas ----------------
const scrTex = (kind: string, n = 0) =>
  canTex(`scr-${kind}-${n}`, 512, 300, (g) => {
    const W = 512, H = 300;
    if (kind === "email") {
      g.fillStyle = "#fff4fa"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#ff5fa2"; g.fillRect(0, 0, W, 46);
      g.fillStyle = "#fff"; g.font = "800 26px Montserrat"; g.fillText("-30% SEDA", 16, 33);
      g.fillStyle = "#ffd1e6"; for (let i = 0; i < 3; i++) g.fillRect(20 + i * 162, 70, 140, 120);
      g.fillStyle = "#ff5fa2"; for (let i = 0; i < 3; i++) { g.fillRect(50 + i * 162, 105, 80, 34); g.fillRect(50 + i * 162, 139, 26, 22); g.fillRect(104 + i * 162, 139, 26, 22); }
      g.fillStyle = "#e0302c"; g.fillRect(20, 214, 210, 54); g.fillStyle = "#fff"; g.font = "800 24px Montserrat"; g.fillText("PDF  catálogo", 34, 250);
    } else if (kind === "matrix") {
      g.fillStyle = "#03140a"; g.fillRect(0, 0, W, H);
      g.font = "700 20px monospace";
      for (let c = 0; c < 26; c++) for (let r = 0; r < 14; r++) {
        const v = (c * 31 + r * 17 + n * 7) % 11;
        g.fillStyle = v < 2 ? "#b9ffcf" : v < 6 ? "#38e46e" : "#145a2c";
        g.fillText(((c * 7 + r * 3 + n) % 2).toString(), 6 + c * 19.5, 22 + r * 21);
      }
    } else if (kind === "calm") {
      g.fillStyle = "#eaf3ff"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#2b62d9"; g.fillRect(0, 0, W, 40);
      g.fillStyle = "#fff"; g.font = "800 22px Montserrat"; g.fillText("SEGURIDAD · TODO OK", 14, 28);
      g.fillStyle = "#2fb24c"; g.beginPath(); g.arc(90, 160, 60, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 16; g.beginPath(); g.moveTo(62, 160); g.lineTo(84, 182); g.lineTo(122, 138); g.stroke();
      g.fillStyle = "#b7cbea"; for (let i = 0; i < 5; i++) g.fillRect(190, 80 + i * 36, 280 - i * 30, 16);
    } else if (kind === "alert") {
      const on = n % 2 === 0;
      g.fillStyle = on ? "#c61d1d" : "#7a0f0f"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff"; g.font = "900 46px Montserrat"; g.textAlign = "center";
      g.fillText("¡ALERTA!", W / 2, 120);
      g.font = "800 24px Montserrat"; g.fillText("Acceso sospechoso", W / 2, 170);
      g.fillText("cuenta: Daud Ahmed", W / 2, 205);
      g.textAlign = "left";
    } else if (kind === "ok") {
      g.fillStyle = "#e9fbe9"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#2fb24c"; g.fillRect(0, 0, W, 40);
      g.fillStyle = "#fff"; g.font = "800 22px Montserrat"; g.fillText("AMENAZA CONTENIDA", 14, 28);
      g.fillStyle = "#2fb24c"; g.font = "900 64px Montserrat"; g.textAlign = "center"; g.fillText("✓ OK", W / 2, 190); g.textAlign = "left";
    }
  });

const signTex = (ok: boolean) =>
  canTex(`sign-${ok}`, 512, 128, (g) => {
    g.fillStyle = "#15171c"; g.fillRect(0, 0, 512, 128);
    g.fillStyle = ok ? "#39ff7a" : "#ff3b3b";
    g.font = "900 54px Montserrat"; g.textAlign = "center";
    g.fillText(ok ? "ACCESO CONCEDIDO" : "SOLO PERSONAL", 256, 84);
  });

const posterTex = () =>
  canTex("poster", 256, 360, (g) => {
    g.fillStyle = "#14D3D6"; g.fillRect(0, 0, 256, 360);
    g.fillStyle = "#1E2430"; g.fillRect(12, 12, 232, 336);
    g.fillStyle = "#14D3D6"; g.font = "900 40px Montserrat"; g.textAlign = "center";
    g.fillText("PIENSA", 128, 120); g.fillText("ANTES DE", 128, 170); g.fillText("HACER", 128, 220); g.fillText("CLIC", 128, 270);
  });

// ---------------- globo de chat de Roblox (sprite 3D) ----------------
const wrap = (s: string, max = 20) => {
  const out: string[] = [];
  let line = "";
  for (const w of s.split(" ")) {
    if ((line + " " + w).trim().length > max) { out.push(line.trim()); line = w; } else line += " " + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
};
const bubbleTex = (full: string, shown: number) => {
  const lines = wrap(full);
  const H = 70 + lines.length * 62;
  return canTex(`bub-${full}-${shown}`, 760, H + 30, (g) => {
    g.fillStyle = "rgba(0,0,0,0.18)";
    rrect(g, 8, 10, 744, H, 34); g.fill();
    g.fillStyle = "#ffffff";
    rrect(g, 4, 4, 744, H, 34); g.fill();
    g.beginPath(); g.moveTo(350, H + 2); g.lineTo(376, H + 28); g.lineTo(402, H + 2); g.fill();
    g.fillStyle = "#1b1b1f"; g.font = "700 50px Montserrat"; g.textAlign = "center";
    let left = shown;
    lines.forEach((l, i) => {
      const part = l.slice(0, Math.max(0, left));
      left -= l.length + 1;
      g.fillText(part, 376 + 0 * i, 74 + i * 62);
    });
  });
};
const Bubble: React.FC<{ text: string; from: number; to: number; p: [number, number, number]; w?: number }> = ({ text, from, to, p, w = 0.82 }) => {
  const { t } = useT();
  const sp = useSp();
  if (t < from - 0.05 || t > to + 0.7) return null;
  const k = sp(from - 0.05, 260, 16);
  const shown = Math.min(text.length, Math.floor(((t - from) / Math.max(0.3, to - from - 0.2)) * text.length) + 1);
  const tex = bubbleTex(text, shown);
  const img = tex.image as HTMLCanvasElement;
  const asp = img.height / img.width;
  const out = 1 - ease(t, to + 0.45, 0.25);
  return (
    <sprite position={p} scale={[w * k * out, w * asp * k * out, 1]} renderOrder={10}>
      <spriteMaterial map={tex} depthTest={false} transparent toneMapped={false} />
    </sprite>
  );
};

// ---------------- cámara ----------------
type V = [number, number, number];
type Shot = { at: number; p0: V; l0: V; p1: V; l1: V; fov?: number };
const SHOTS: Shot[] = [
  { at: 0, p0: [-0.9, 2.3, 4.0], l0: [-1.7, 2.75, -0.6], p1: [-1.2, 2.1, 3.3], l1: [-1.8, 2.6, -0.6], fov: 46 },
  { at: SG.d1.from - 0.1, p0: [-1.45, 1.55, 2.0], l0: [-1.8, 1.95, -0.75], p1: [-1.6, 1.55, 1.75], l1: [-1.8, 1.95, -0.75], fov: 50 },
  { at: TL.door - 0.15, p0: [0.05, 1.45, 1.6], l0: [0, 2.05, -3.2], p1: [0.05, 1.45, 1.3], l1: [0, 2.0, -3.0], fov: 50 },
  { at: SG.h1.from - 0.1, p0: [0.1, 1.55, 1.35], l0: [0.05, 2.2, -1.5], p1: [0.0, 1.5, 1.1], l1: [0.05, 2.2, -1.5], fov: 48 },
  { at: TL.alert - 0.1, p0: [1.0, 1.6, 2.3], l0: [1.75, 2.15, -0.75], p1: [1.1, 1.6, 2.05], l1: [1.75, 2.15, -0.75], fov: 50 },
  { at: SG.d2.from - 0.1, p0: [-1.5, 1.5, 1.85], l0: [-1.8, 1.95, -0.75], p1: [-1.65, 1.5, 1.6], l1: [-1.8, 1.95, -0.75], fov: 48 },
  { at: TL.tension, p0: [3.0, 1.7, 2.5], l0: [1.8, 2.0, -0.75], p1: [1.0, 1.75, 2.6], l1: [1.8, 2.05, -0.75], fov: 50 },
  { at: TL.shades - 0.05, p0: [-0.2, 1.5, 1.25], l0: [-0.4, 2.2, -1.5], p1: [-0.3, 1.5, 1.0], l1: [-0.4, 2.2, -1.5], fov: 48 },
  { at: TL.quiz, p0: [0.0, 1.9, 6.2], l0: [0.0, 3.2, -1.0], p1: [0.0, 1.8, 5.6], l1: [0.0, 3.1, -1.0], fov: 44 },
  { at: TL.reveal, p0: [0.6, 0.75, 6.2], l0: [0.3, 1.95, 0.9], p1: [0.5, 0.75, 5.8], l1: [0.3, 1.95, 0.9], fov: 46 },
  { at: TL.steps[1] - 0.1, p0: [-0.9, 0.8, 5.9], l0: [0.1, 1.95, 0.9], p1: [-0.7, 0.8, 5.6], l1: [0.1, 1.95, 0.9], fov: 46 },
  { at: TL.steps[2] - 0.1, p0: [1.6, 0.8, 5.8], l0: [0.6, 1.95, 0.9], p1: [1.4, 0.8, 5.5], l1: [0.6, 1.95, 0.9], fov: 46 },
  { at: TL.d3 - 0.1, p0: [-1.5, 1.5, 1.9], l0: [-1.8, 1.95, -0.75], p1: [-1.6, 1.5, 1.7], l1: [-1.8, 1.95, -0.75], fov: 50 },
  { at: TL.l2 - 0.1, p0: [1.0, 1.6, 2.3], l0: [1.75, 2.15, -0.75], p1: [1.1, 1.6, 2.1], l1: [1.75, 2.15, -0.75], fov: 50 },
  { at: TL.rain - 0.25, p0: [-1.3, 1.9, 2.8], l0: [-1.8, 2.3, -0.75], p1: [-1.4, 1.95, 2.6], l1: [-1.8, 2.3, -0.75], fov: 50 },
  { at: TL.cta, p0: [-0.4, 0.6, 6.4], l0: [-0.5, 2.15, 1.2], p1: [-0.4, 0.6, 6.1], l1: [-0.5, 2.15, 1.2], fov: 46 },
];
const shotAt = (t: number) => SHOTS.reduce((i, s, k) => (t >= s.at ? k : i), 0);

const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const i = shotAt(t);
    const s = SHOTS[i];
    const end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DURATION;
    const k = Easing.inOut(Easing.sin)(clamp01((t - s.at) / Math.max(0.1, end - s.at)));
    const p = new THREE.Vector3(...s.p0).lerp(new THREE.Vector3(...s.p1), k);
    const l = new THREE.Vector3(...s.l0).lerp(new THREE.Vector3(...s.l1), k);
    // sacudidas: patada a la puerta, alerta, revelación
    const hit = (t0: number, d = 0.35, a = 0.05) => (t > t0 && t < t0 + d ? (1 - (t - t0) / d) * a : 0);
    const sh = hit(TL.door, 0.4, 0.07) + hit(TL.alert, 0.3, 0.03) + hit(TL.reveal) + hit(TL.rain + 0.5, 0.4, 0.05);
    const tense = t > TL.tension && t < TL.reveal ? 0.012 : 0;
    cam.position.set(p.x + Math.sin(t * 0.9) * 0.025 + Math.sin(t * 83) * (sh + tense), p.y + Math.sin(t * 1.2) * 0.02 + Math.cos(t * 71) * (sh + tense), p.z);
    if (DBG.cam) { cam.position.set(DBG.cam[0], DBG.cam[1], DBG.cam[2]); l.set(DBG.cam[3], DBG.cam[4], DBG.cam[5]); }
    cam.lookAt(l);
    cam.fov = s.fov ?? 46;
    cam.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------------- mundo ----------------
const Room: React.FC<{ t: number }> = ({ t }) => {
  const floor = useMemo(() => {
    const tx = studTex("#a3a9b3").clone();
    tx.needsUpdate = true;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(24, 18);
    return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 });
  }, []);
  const grass = useMemo(() => {
    const tx = studTex("#4cbf3f", "grass").clone();
    tx.needsUpdate = true;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(40, 20);
    return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 });
  }, []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9fd8ff", transparent: true, opacity: 0.28, roughness: 0.1 }), []);
  const doorOpen = t < TL.door ? 0 : t < 43.9 ? Math.min(1, (t - TL.door) / 0.12) : Math.max(0, 1 - (t - 43.9) / 0.15);
  const signOk = t > TL.door - 0.15 && t < 43.9;
  const signMat = useMemo(() => new THREE.MeshBasicMaterial({ map: signTex(signOk), toneMapped: false }), [signOk]);
  const posterMat = useMemo(() => new THREE.MeshStandardMaterial({ map: posterTex() }), []);
  return (
    <>
      {/* suelo de la oficina y césped exterior */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={floor}>
        <planeGeometry args={[12, 9]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -14]} receiveShadow material={grass}>
        <planeGeometry args={[80, 20]} />
      </mesh>
      {/* pared del fondo: zócalo, cristaleras y puerta en el centro */}
      <B p={[-3.4, 0.5, -3.3]} s={[5.6, 1.0, 0.2]} c="#f4f6fa" />
      <B p={[3.4, 0.5, -3.3]} s={[5.6, 1.0, 0.2]} c="#f4f6fa" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 3.4, 2.4, -3.3]} material={glass}>
            <boxGeometry args={[5.6, 2.8, 0.06]} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <B key={i} p={[s * (1.1 + i * 1.5), 2.4, -3.27]} s={[0.1, 2.8, 0.14]} c="#2b62d9" />
          ))}
          <B p={[s * 3.4, 3.85, -3.3]} s={[5.6, 0.3, 0.22]} c="#2b62d9" />
        </group>
      ))}
      {/* marco de la puerta */}
      <B p={[-0.62, 1.95, -3.3]} s={[0.12, 3.9, 0.26]} c="#2b62d9" />
      <B p={[0.62, 1.95, -3.3]} s={[0.12, 3.9, 0.26]} c="#2b62d9" />
      <B p={[0, 3.2, -3.3]} s={[1.36, 0.2, 0.26]} c="#2b62d9" />
      <B p={[0, 3.6, -3.3]} s={[1.36, 0.6, 0.2]} c="#f4f6fa" />
      <mesh position={[0, 3.6, -3.18]} material={signMat}>
        <planeGeometry args={[1.25, 0.31]} />
      </mesh>
      {/* hoja de la puerta (bisagra a la izquierda) */}
      <group position={[-0.55, 0, -3.3]} rotation={[0, doorOpen * 1.9, 0]}>
        <B p={[0.55, 1.55, 0]} s={[1.08, 3.1, 0.08]} c="#f2c230" />
        <B p={[0.95, 1.5, 0.06]} s={[0.08, 0.08, 0.1]} c="#333" />
      </group>
      {/* paredes laterales */}
      <B p={[-6, 2, 0.5]} s={[0.2, 4, 7.8]} c="#e8ecf3" />
      <B p={[6, 2, 0.5]} s={[0.2, 4, 7.8]} c="#e8ecf3" />
      <mesh position={[-5.88, 2.0, -1.0]} rotation={[0, Math.PI / 2, 0]} material={posterMat}>
        <planeGeometry args={[1.0, 1.4]} />
      </mesh>
      {/* edificios de bloques fuera */}
      {[
        [-9, 4, -12, "#5a8ff0"], [-5, 6, -16, "#8fb6ff"], [0, 8, -20, "#3d6fd6"], [5, 5, -14, "#a7c7ff"], [9, 7, -18, "#5a8ff0"], [13, 4, -12, "#8fb6ff"], [-13, 7, -18, "#3d6fd6"],
      ].map(([x, h, z, c], i) => (
        <B key={i} p={[x as number, (h as number) / 2, z as number]} s={[3, h as number, 3]} c={c as string} shadow={false} />
      ))}
      <Plant p={[-5.2, 0, -2.6]} s={1.3} />
      <Plant p={[5.2, 0, -2.6]} s={1.3} />
      <Sofa p={[4.6, 0, 1.6]} ry={-Math.PI / 2} />
    </>
  );
};

const World: React.FC = () => {
  const { t, frame: f } = useT();
  const bucket = Math.floor(f / 3);
  // pantallas
  const daudScr = t < TL.door ? scrTex("email") : t < TL.reveal ? scrTex("matrix", bucket % 6) : scrTex("ok");
  const lucScr = t < TL.alert ? scrTex("calm") : t < TL.reveal ? scrTex("alert", Math.floor(f / 8) % 2) : scrTex("ok");

  // ---- Daud ----
  const dTalk = speaking(t, "daud");
  const excited = t >= SG.d1.from && t < TL.door;
  const dancing = excited ? Math.sin(t * 9) : 0;
  const dLook = ease(t, TL.door, 0.2) * (1 - ease(t, TL.alert, 0.4)); // mira a la puerta
  const dNerv = t >= SG.d2.from - 0.2 && t < TL.reveal;
  const scratch = t >= SG.d2.from && t < SG.d2.to + 0.4 ? 1 : 0;
  const crushed = t > TL.rain + 0.55;
  const dFace = crushed ? "shock" : t < TL.click ? "smile" : excited ? (dTalk ? "grin" : "xd") : t < TL.door + 1.2 && t >= TL.door ? "shock" : dNerv ? "nervous" : t >= SG.d3.from - 0.2 ? "sad" : "smile";
  const typingD = t < TL.click ? Math.sin(f * 1.4) * 0.12 : 0;
  const daudLook = t < TL.shades ? DAUD : DAUD_NS;

  // ---- Lucía ----
  const lTalk = speaking(t, "lucia");
  const lStand = ease(t, TL.lucStand, 0.3) * (1 - ease(t, TL.tension - 0.3, 0.3)) + ease(t, TL.l2 - 0.4, 0.3);
  const lTurn = ease(t, TL.lucStand, 0.35) * (1 - ease(t, TL.tension - 0.3, 0.3)) + ease(t, TL.l2 - 0.4, 0.3);
  const frantic = t >= TL.tension && t < TL.quiz;
  const thinking = t >= TL.quiz && t < TL.reveal;
  const cheer = ease(t, TL.reveal, 0.25) * (1 - ease(t, TL.reveal + 1.6, 0.4));
  const onPhone = t >= TL.phone && t < SG.n7.to + 0.3;
  const lFace = t < TL.alert ? "smile" : t < SG.l1.to + 0.2 ? "shock" : t < TL.tension ? "deadpan" : t < TL.reveal ? "determined" : t < TL.reveal + 2 ? "grin" : t >= TL.l2 - 0.4 ? "deadpan" : "smile";
  const tw = frantic ? Math.sin(f * 2.3) * 0.28 : t < TL.alert ? Math.sin(f * 1.1) * 0.1 : 0;
  const noShake = t >= SG.l1.from && t < SG.l1.from + 1.0 ? Math.sin(t * 22) * 0.25 : 0;
  const facepalm = t >= SG.d2.from + 0.3 && t < TL.tension - 0.3 ? 1 : 0;

  // ---- hackers ----
  const run = ease(t, TL.hackIn, 0.9, Easing.out(Easing.quad));
  const fly = clamp01((t - TL.fling) / 0.9);
  const hVis = t > TL.hackIn - 0.05 && fly < 1;
  const hPos = (to: [number, number], side: number): [number, number, number] => {
    const from: [number, number] = [0, -3.2];
    const x = from[0] + (to[0] - from[0]) * run;
    const z = from[1] + (to[1] - from[1]) * run;
    if (fly <= 0) return [x, 0, z];
    // salen volando hacia la puerta (y la puerta se cierra detrás)
    return [x + (0 - x) * fly + side * Math.sin(fly * Math.PI) * 0.6, Math.sin(fly * Math.PI) * 2.2, z + (-4.5 - z) * fly];
  };
  const h1 = hPos([-0.35, -1.45], -1);
  const h2 = hPos([0.5, -1.75], 1);
  const hWalk = run > 0 && run < 1;
  const hTalk = speaking(t, "hacker");
  const hackFace = fly > 0 ? "shock" : "evil";
  const hasLaptop = t >= TL.shades && fly <= 0;

  // ---- mascota ----
  const mIn = ease(t, TL.reveal + 0.2, 1.2, Easing.out(Easing.quad));
  const mp: [number, number, number] = [4.2 - 4.7 * mIn, 0, 1.2];
  const mWalk = mIn > 0 && mIn < 1;
  const mTalk = speaking(t, "narrador") && t > TL.reveal + 1.2;
  const wave = t > TL.cta + 0.3 ? 1.4 : mTalk ? 0.6 + Math.sin(f / 6) * 0.25 : 0;

  // ---- lluvia de calzoncillos ----
  const briefs = useMemo(
    () => Array.from({ length: 22 }).map((_, i) => ({
      x: -1.8 + (((i * 37) % 21) / 21 - 0.5) * 1.3,
      z: -0.75 + (((i * 53) % 17) / 17 - 0.5) * 0.9,
      y: 0.85 + (i % 5) * 0.11 + Math.floor(i / 5) * 0.07,
      d: (i % 7) * 0.05 + Math.floor(i / 7) * 0.12,
      c: ["#ff5fa2", "#3b82f6", "#facc15", "#22c55e", "#ef4444", "#a855f7"][i % 6],
      r: [(i * 1.3) % 3, (i * 2.1) % 3, (i * 0.7) % 3] as [number, number, number],
    })),
    [],
  );

  const alarm = t > TL.alert && t < TL.reveal ? 0.5 + 0.5 * Math.sin(t * 7) : 0;

  return (
    <>
      <color attach="background" args={["#8fd3ff"]} />
      <fog attach="fog" args={["#bfe6ff", 14, 32]} />
      <hemisphereLight args={["#ffffff", "#b8c2d0", 1.7]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 9, 6]} intensity={2.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-0.0005} />
      {alarm > 0 && <pointLight position={[1.8, 2.6, 0.4]} intensity={2.2 * alarm} distance={5} color="#ff2a2a" />}
      <CamRig />
      <Room t={t} />

      {/* puesto de Daud */}
      <Desk p={[-1.8, 0, 0]} screen={daudScr} />
      <Chair p={[-1.8, 0, -0.75]} ry={dancing * 0.35} c="#d6303a" />
      <Avatar
        look={daudLook}
        p={[-1.8, 0, -0.75]}
        ry={dancing * 0.35 + dLook * 2.6}
        pose={{
          sit: 1,
          face: dFace as any,
          mouth: dTalk ? mouthAt(t) : 0,
          blink: f % 91 > 87,
          armL: excited ? [-2.6 + dancing * 0.4, 0, 0.3] : [-1.15 + typingD, 0, 0.05],
          armR: excited ? [-2.6 - dancing * 0.4, 0, -0.3] : scratch ? [-2.9, 0, -0.5] : [-1.15 - typingD, 0, -0.05],
          head: [dNerv ? Math.sin(t * 3) * 0.04 : 0, excited ? dancing * 0.15 : 0, excited ? dancing * 0.12 : 0],
          lift: excited ? Math.abs(Math.sin(t * 9)) * 0.05 : 0,
        }}
      />

      {/* puesto de Lucía */}
      <Desk p={[1.8, 0, 0]} screen={lucScr} />
      <Chair p={[1.8, 0, -0.75 - lStand * 0.3]} c="#2b62d9" />
      <Avatar
        look={LUCIA}
        p={[1.8, 0, -0.75]}
        ry={-lTurn * 0.75}
        holding={onPhone ? "phone" : null}
        pose={{
          sit: 1 - lStand,
          face: lFace as any,
          mouth: lTalk ? mouthAt(t) : cheer * 0.9,
          blink: f % 77 > 73,
          armL: cheer > 0.05 ? [-2.8 * cheer - (1 - cheer) * 1.15, 0, 0.3] : lStand > 0.5 && noShake ? [-2.4, 0, 0.4 + noShake] : thinking ? [-1.15, 0, 0.05] : [-1.15 + tw, 0, 0.05],
          armR: cheer > 0.05 ? [-2.8 * cheer - (1 - cheer) * 1.15, 0, -0.3] : onPhone ? [-2.75, 0, -0.55] : facepalm ? [-2.6, 0, -0.75] : thinking ? [-2.3, 0, -0.75] : lStand > 0.5 && noShake ? [-2.4, 0, -0.4 - noShake] : [-1.15 - tw, 0, -0.05],
          head: [frantic ? 0.12 : 0, onPhone ? 0.2 : 0, thinking ? 0.12 : 0],
          lift: cheer * Math.abs(Math.sin(t * 10)) * 0.1,
        }}
      />

      {/* hackers */}
      {hVis && (
        <>
          <Avatar
            look={t >= TL.shades ? HACK1_S : HACK1}
            p={h1}
            ry={hWalk ? 0 : fly > 0 ? fly * 9 : 0.35}
            holding={hasLaptop ? "laptop" : null}
            pose={{
              walk: hWalk ? t * 12 : 0,
              walkAmp: hWalk ? 0.7 : 0,
              face: hackFace as any,
              mouth: hTalk && t < TL.tension ? mouthAt(t) : hTalk ? mouthAt(t) : 0,
              armL: hasLaptop ? [-1.0, 0, 0.1] : fly > 0 ? [-3, 0, 1] : [-0.3 + Math.sin(t * 6) * 0.1, 0, 0.2],
              armR: hasLaptop ? [-1.0, 0, -0.1] : fly > 0 ? [-3, 0, -1] : [-1.4 + Math.sin(t * 8) * 0.2, 0, -0.2],
              body: fly > 0 ? [fly * 6, 0, 0] : [0, 0, 0],
            }}
          />
          <Avatar
            look={HACK2}
            p={h2}
            ry={hWalk ? 0 : fly > 0 ? -fly * 8 : -0.3}
            pose={{
              walk: hWalk ? t * 12 + 1 : 0,
              walkAmp: hWalk ? 0.7 : 0,
              face: hackFace as any,
              armL: fly > 0 ? [-3, 0, 1] : [-1.5 + Math.sin(t * 7) * 0.25, 0, 0.2],
              armR: fly > 0 ? [-3, 0, -1] : [-0.3, 0, -0.2],
              body: fly > 0 ? [-fly * 5, 0, 0] : [0, 0, 0],
              lift: !hWalk && fly <= 0 ? Math.abs(Math.sin(t * 5)) * 0.04 : 0,
            }}
          />
        </>
      )}

      {/* mascota */}
      {mIn > 0 && (
        <MascotaVoxel f={f} p={[mp[0], mWalk ? Math.abs(Math.sin(t * 9)) * 0.06 : 0, mp[2]]} ry={mWalk ? -1.2 : -0.35} scale={0.48} armR={wave} armL={mTalk ? 0.3 + Math.sin(f / 9) * 0.15 : 0} mouth={mTalk ? mouthAt(t) : t > TL.cta ? 0.6 : 0} cape={mWalk ? 1 : 0.2} />
      )}

      {/* lluvia de calzoncillos sobre Daud */}
      {t > TL.rain &&
        briefs.map((b, i) => {
          const dt = t - TL.rain - b.d;
          if (dt < 0) return null;
          const y = Math.max(b.y, 4.2 - 4.9 * dt * dt * 1.6);
          const landed = y <= b.y + 0.001;
          return <Briefs key={i} p={[b.x, y, b.z]} r={landed ? b.r : [b.r[0] + dt * 6, b.r[1] + dt * 4, 0]} c={b.c} />;
        })}

      {/* globos de chat */}
      <Bubble text="¡30% en calzoncillos de seda! A ver, a ver..." from={SG.d1.from} to={SG.d1.to} p={[-1.8, 2.0, -0.75]} />
      <Bubble text="Jejeje... estamos dentro." from={SG.h1.from} to={SG.h1.to} p={[-0.1, 2.45, -1.5]} />
      <Bubble text="¡No, no, no! Daud, ¿qué has abierto?" from={SG.l1.from} to={SG.l1.to} p={[1.8, 2.45, -0.75]} />
      <Bubble text="Nada... un catálogo. De ropa interior." from={SG.d2.from} to={SG.d2.to} p={[-1.8, 2.0, -0.75]} />
      <Bubble text="Hola, soy Daud. Abre esto, porfa." from={SG.h2.from} to={SG.h2.to} p={[-0.35, 2.4, -1.45]} />
      <Bubble text="¿Y... mis calzoncillos?" from={SG.d3.from} to={SG.d3.to} p={[-1.8, 2.0, -0.75]} />
      <Bubble text="Daud. Cómpratelos en el súper." from={SG.l2.from} to={SG.l2.to - 0.4} p={[1.75, 2.45, -0.75]} />
    </>
  );
};

// ---------------- interfaz ----------------
const Brand: React.FC = () => (
  <Abs style={{ left: 56, top: 150, fontFamily: BOLD, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: "#fff", WebkitTextStroke: `2px ${INK}`, textShadow: `3px 3px 0 ${INK}` }}>
    noticiasde.ia
  </Abs>
);

const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string }> = ({ children, bg = YEL, color = INK }) => (
  <span style={{ display: "inline-block", background: bg, color, fontFamily: BOLD, fontWeight: 900, fontSize: 28, letterSpacing: 3, padding: "6px 16px", borderRadius: 10, border: `3px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}>
    {children}
  </span>
);

const outline = `-3px -3px 0 ${INK}, 3px -3px 0 ${INK}, -3px 3px 0 ${INK}, 3px 3px 0 ${INK}, 0 6px 0 ${INK}`;

const Hook: React.FC = () => {
  const { t } = useT();
  if (t > SG.d1.from) return null;
  const out = ease(t, SG.d1.from - 0.3, 0.25);
  const words = timing.words.filter((w) => w.seg === "n1");
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 56, top: 250 }}>
        <Tag>CIBERSEGURIDAD</Tag>
      </Abs>
      <Abs style={{ left: 56, right: 56, top: 320, fontFamily: BOLD, fontWeight: 900, fontSize: 60, lineHeight: 1.08, color: "#fff", textShadow: outline }}>
        {words.map((x, i) => {
          const k = ease(t, x.start - 0.05, 0.15);
          const hi = ["calzoncillos", "pdf"].includes(norm(x.w));
          return (
            <span key={i} style={{ opacity: 0.2 + 0.8 * k, color: hi && k > 0.5 ? YEL : "#fff", display: "inline-block", marginRight: 18 }}>
              {x.w}
            </span>
          );
        })}
      </Abs>
    </AbsoluteFill>
  );
};

/** Correo del "proveedor" con el PDF y el clic */
const EmailWin: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < 0.25 || t > SG.d1.from + 0.1) return null;
  const k = sp(0.3, 200, 15);
  const out = ease(t, SG.d1.from - 0.25, 0.25);
  // cursor hacia el adjunto
  const cm = ease(t, 2.2, TL.click - 2.2, Easing.inOut(Easing.quad));
  const cx = 760 - 470 * cm, cy = 470 - 110 * cm;
  const clicked = t >= TL.click;
  const press = clicked && t < TL.click + 0.15 ? 0.85 : 1;
  return (
    <Abs style={{ left: 70, top: 700, width: 940, transform: `translateY(${(1 - k) * 80 + out * -60}px) scale(${0.94 + 0.06 * k})`, opacity: k * (1 - out), transformOrigin: "top center" }}>
      <div style={{ background: "#fff", borderRadius: 22, boxShadow: `0 24px 60px rgba(0,0,0,0.35)`, border: `3px solid ${INK}`, overflow: "hidden", fontFamily: UI }}>
        <div style={{ background: "#eef1f6", padding: "14px 22px", display: "flex", gap: 10, alignItems: "center" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c, display: "inline-block" }} />
          ))}
          <span style={{ marginLeft: 14, fontWeight: 700, fontSize: 26, color: "#5b6270" }}>Bandeja de entrada · Daud Ahmed</span>
        </div>
        <div style={{ padding: "22px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: "#ff5fa2", color: "#fff", fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>CP</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 30, color: INK }}>Calzoncillos Premium</div>
              <div style={{ fontWeight: 500, fontSize: 24, color: "#7a8190" }}>ofertas@calzonc1llos-premium.biz</div>
            </div>
          </div>
          <div style={{ fontWeight: 800, fontSize: 36, color: INK, marginTop: 18 }}>¡-30 % en calzoncillos de seda!</div>
          <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 20px", borderRadius: 14, border: `3px solid ${clicked ? RED : "#d6dbe4"}`, background: clicked ? "#ffe9e9" : "#f6f7fa", transform: `scale(${press})` }}>
            <div style={{ background: RED, color: "#fff", fontWeight: 800, fontSize: 22, padding: "6px 10px", borderRadius: 6 }}>PDF</div>
            <div style={{ fontWeight: 700, fontSize: 28, color: INK }}>catalogo_otoño.pdf</div>
          </div>
        </div>
      </div>
      {/* cursor */}
      <svg width="48" height="56" viewBox="0 0 24 28" style={{ position: "absolute", left: cx, top: cy }}>
        <path d="M2 2 L2 22 L8 17 L12 26 L16 24 L12 15 L20 15 Z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </Abs>
  );
};

/** Notificación de seguridad (sobria, tipo sistema) */
const AlertToast: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.alert - 0.05 || t > SG.l1.to + 0.4) return null;
  const k = sp(TL.alert, 240, 16);
  const out = ease(t, SG.l1.to, 0.3);
  return (
    <Abs style={{ left: 60, right: 60, top: 250, transform: `translateY(${(1 - k) * -160 - out * 160}px)`, opacity: 1 - out }}>
      <div style={{ background: "rgba(250,250,252,0.97)", borderRadius: 28, padding: "22px 26px", boxShadow: "0 20px 50px rgba(0,0,0,0.35)", display: "flex", gap: 20, alignItems: "center", fontFamily: UI }}>
        <div style={{ width: 78, height: 78, borderRadius: 18, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="44" height="44" viewBox="0 0 24 24"><path d="M12 2 L22 20 L2 20 Z" fill="#fff" /><rect x="11" y="8" width="2" height="6" fill={RED} /><rect x="11" y="15.5" width="2" height="2" fill={RED} /></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#6b7280", fontWeight: 700 }}>
            <span>SEGURIDAD · ALERTA ALTA</span>
            <span>ahora</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: INK, marginTop: 4 }}>Inicio de sesión sospechoso</div>
          <div style={{ fontSize: 26, fontWeight: 500, color: "#374151", marginTop: 2 }}>Cuenta de Daud Ahmed · ubicación desconocida</div>
        </div>
      </div>
    </Abs>
  );
};

const PROVS = ["Telas Martínez S.L.", "Logística Norte", "Cafés del Sur", "Papelería Ruiz", "Imprenta Gómez", "Transportes Vega", "Limpiezas Sol", "Muebles Arce", "Software Delta", "Catering Luna"];
/** Bandeja de salida: los hackers mandan el PDF a todos los proveedores */
const Outbox: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.tension + 0.1 || t > SG.h2.from - 0.1) return null;
  const k = sp(TL.tension + 0.15, 200, 15);
  const out = ease(t, SG.h2.from - 0.4, 0.3);
  const n = t < TL.sends ? 0 : Math.min(148, Math.floor((t - TL.sends) * 26));
  const rows = Math.min(5, Math.floor(Math.max(0, t - TL.sends) / 0.28) + (t >= TL.sends ? 1 : 0));
  return (
    <Abs style={{ left: 60, right: 60, top: 250, transform: `translateY(${(1 - k) * -80}px) scale(${0.95 + 0.05 * k})`, opacity: k * (1 - out), transformOrigin: "top center" }}>
      <div style={{ background: "#fff", borderRadius: 22, border: `3px solid ${INK}`, boxShadow: "0 24px 60px rgba(0,0,0,0.35)", overflow: "hidden", fontFamily: UI }}>
        <div style={{ background: "#1f2430", color: "#fff", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 800, fontSize: 28 }}>Enviados · daud.ahmed</span>
          <span style={{ background: RED, padding: "4px 14px", borderRadius: 10, fontWeight: 800, fontSize: 28 }}>{n}</span>
        </div>
        <div style={{ padding: "6px 0" }}>
          {Array.from({ length: rows }).map((_, i) => {
            const idx = Math.floor(Math.max(0, t - TL.sends) / 0.28) - i;
            const name = PROVS[((idx % PROVS.length) + PROVS.length) % PROVS.length];
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 24px", borderBottom: "2px solid #eef0f4", opacity: i === 0 ? ease(t, TL.sends + idx * 0.28, 0.12) : 1 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 28, color: INK }}>Para: {name}</div>
                  <div style={{ fontWeight: 500, fontSize: 24, color: "#6b7280" }}>Re: pedido · catalogo_otoño.pdf</div>
                </div>
                <span style={{ color: GREEN, fontWeight: 800, fontSize: 24 }}>Enviado</span>
              </div>
            );
          })}
          {rows === 0 && <div style={{ padding: "22px 24px", fontSize: 28, color: "#9aa0ab", fontWeight: 600 }}>Preparando envíos…</div>}
        </div>
      </div>
    </Abs>
  );
};

const OPC = ["Cambiar solo la contraseña de Daud", "Llamar a Enrica", "Tirar el portátil de Daud por la ventana", "Cerrar sesiones, clave nueva con 2FA y avisar por teléfono"];
const CORRECTA = 3;

const Check: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width="40" height="40" viewBox="0 0 40 40">
    {ok ? <path d="M8 21 L17 30 L33 10" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /> : <path d="M11 11 L29 29 M29 11 L11 29" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />}
  </svg>
);

const Quiz: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.quiz - 0.05 || t > TL.card) return null;
  const reveal = t >= TL.reveal;
  const nLeft = Math.min(5, Math.ceil(((TL.reveal - t) / (TL.reveal - TL.cd0)) * 5));
  const bar = clamp01((TL.reveal - t) / (TL.reveal - TL.cd0));
  const fade = ease(t, TL.card - 0.3, 0.3);
  const words = timing.words.filter((w) => w.seg === "n3");
  return (
    <AbsoluteFill style={{ opacity: 1 - fade }}>
      <Abs style={{ left: 56, top: 250 }}>
        <Tag bg={RED} color="#fff">¿QUÉ HARÍAS TÚ?</Tag>
      </Abs>
      <Abs style={{ left: 56, right: 56, top: 320, fontFamily: BOLD, fontWeight: 900, fontSize: 62, lineHeight: 1.08, color: "#fff", textShadow: outline }}>
        {words.map((x, i) => (
          <span key={i} style={{ opacity: 0.25 + 0.75 * ease(t, x.start - 0.05, 0.15), display: "inline-block", marginRight: 16, color: norm(x.w) === "lucia" ? YEL : "#fff" }}>
            {x.w}
          </span>
        ))}
      </Abs>
      {OPC.map((o, i) => {
        const k = sp(SG.n3.to - 0.6 + i * 0.16, 230, 14);
        const ok = i === CORRECTA;
        const bg = reveal ? (ok ? GREEN : "#b9bec8") : "#ffffff";
        const pop = ok && reveal ? 1 + 0.05 * Math.sin(Math.min(1, (t - TL.reveal) / 0.3) * Math.PI) : 1;
        return (
          <Abs key={i} style={{ left: 56, top: 480 + i * 122, width: 968, transform: `translateX(${(1 - k) * -90}px) scale(${pop})`, opacity: k * (reveal && !ok ? 0.8 : 1) }}>
            <div style={{ background: bg, border: `4px solid ${INK}`, borderRadius: 20, boxShadow: `6px 6px 0 ${INK}`, minHeight: 100, display: "flex", alignItems: "center", gap: 20, padding: "6px 18px" }}>
              <div style={{ minWidth: 64, height: 64, borderRadius: 14, background: reveal ? (ok ? "#1d8a36" : "#8a2a2a") : YEL, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BOLD, fontWeight: 900, fontSize: 38, color: INK }}>
                {reveal ? <Check ok={ok} /> : "ABCD"[i]}
              </div>
              <div style={{ fontFamily: BOLD, fontWeight: 800, fontSize: 34, lineHeight: 1.12, color: reveal ? (ok ? "#fff" : "#4a4f59") : INK, textDecoration: reveal && !ok ? "line-through" : "none" }}>{o}</div>
            </div>
          </Abs>
        );
      })}
      {!reveal && t > TL.cd0 - 0.2 && (
        <Abs style={{ left: 56, top: 990, display: "flex", alignItems: "center", gap: 26, opacity: ease(t, TL.cd0 - 0.2, 0.2) }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: nLeft <= 2 ? RED : YEL, border: `4px solid ${INK}`, boxShadow: `5px 5px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BOLD, fontWeight: 900, fontSize: 70, color: nLeft <= 2 ? "#fff" : INK, transform: `scale(${1 + 0.14 * Math.max(0, 1 - ((t - TL.cd0) % 1) * 4)})` }}>
            {nLeft}
          </div>
          <div style={{ width: 640, height: 30, background: "#1f2430", border: `3px solid ${INK}`, borderRadius: 15, overflow: "hidden" }}>
            <div style={{ width: `${bar * 100}%`, height: "100%", background: nLeft <= 2 ? RED : YEL }} />
          </div>
        </Abs>
      )}
      <Confetti />
    </AbsoluteFill>
  );
};

const Confetti: React.FC = () => {
  const { t } = useT();
  const dt = t - TL.reveal;
  if (dt < 0 || dt > 2.2) return null;
  const cols = [GREEN, YEL, RED, "#3b6fd8", "#ffffff", "#14D3D6"];
  return (
    <>
      {Array.from({ length: 50 }).map((_, i) => {
        const a = ((i * 137.5) % 360) * (Math.PI / 180);
        const v = 600 + ((i * 53) % 500);
        const x = 520 + Math.cos(a) * v * dt;
        const y = 530 + CORRECTA * 122 + Math.sin(a) * v * dt * 0.7 + 900 * dt * dt;
        const s = 14 + (i % 4) * 6;
        return <Abs key={i} style={{ left: x, top: y, width: s, height: s * 0.8, background: cols[i % 6], transform: `rotate(${i * 40 + dt * 500}deg)`, opacity: 1 - clamp01((dt - 1.6) / 0.6) }} />;
      })}
    </>
  );
};

const PASOS = ["Cerrar todas sus sesiones y poner clave nueva con doble factor", "Borrar las reglas raras del buzón", "Avisar a cada proveedor por teléfono"];
const AnswerCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.card - 0.05 || t > TL.d3 - 0.1) return null;
  const k = sp(TL.card, 190, 16);
  const out = ease(t, TL.d3 - 0.4, 0.3);
  return (
    <Abs style={{ left: 60, top: 250, width: 960, transform: `translateY(${(1 - k) * -60}px)`, opacity: k * (1 - out) }}>
      <div style={{ background: "#fff", border: `4px solid ${INK}`, borderRadius: 24, boxShadow: `8px 8px 0 ${INK}`, overflow: "hidden" }}>
        <div style={{ background: GREEN, display: "flex", justifyContent: "space-between", padding: "12px 22px", fontFamily: BOLD, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: "#fff" }}>
          <span>RESPUESTA D</span>
          <span>CORRECTA</span>
        </div>
        <div style={{ padding: "10px 24px 16px" }}>
          {PASOS.map((p, i) => {
            const kk = ease(t, TL.steps[i] - 0.1, 0.25);
            return (
              <div key={i} style={{ display: "flex", gap: 18, alignItems: "center", fontFamily: BOLD, fontWeight: 800, fontSize: 34, lineHeight: 1.15, color: INK, padding: "14px 0", borderBottom: i < 2 ? "3px dashed #d5d9e0" : "none", opacity: 0.15 + 0.85 * kk, transform: `translateX(${(1 - kk) * 20}px)` }}>
                <span style={{ minWidth: 52, height: 52, borderRadius: 26, background: kk > 0.5 ? GREEN : "#c9ced8", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{i + 1}</span>
                <span>{p}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Abs>
  );
};

/** Subtítulos del narrador: 2-3 palabras, blanco con contorno (regla 4) */
const CAP_SEGS = ["n2", "n5", "n6", "n7"];
const caps = (() => {
  const out: { from: number; to: number; words: Wd[] }[] = [];
  for (const id of CAP_SEGS) {
    const ws = timing.words.filter((w) => w.seg === id);
    for (let i = 0; i < ws.length; ) {
      const left = ws.length - i;
      const take = left === 4 ? 2 : Math.min(3, left);
      const ch = ws.slice(i, i + take);
      i += take;
      const end = i < ws.length ? ws[i].start - 0.02 : SG[id].to + 0.15;
      out.push({ from: ch[0].start - 0.05, to: end, words: ch });
    }
  }
  return out;
})();
const Captions: React.FC = () => {
  const { t } = useT();
  const c = caps.find((s) => t >= s.from && t < s.to);
  if (!c) return null;
  const top = t < SG.h2.from ? 880 : 850;
  return (
    <Abs style={{ left: 50, right: 50, top, textAlign: "center", fontFamily: BOLD, fontWeight: 900, fontSize: 66, lineHeight: 1.1, color: "#fff", textShadow: outline }}>
      {c.words.map((w, i) => (
        <span key={i} style={{ display: "inline-block", marginRight: 16, color: ["hackers", "sesiones", "doble", "reglas", "telefono", "proveedores", "nunca"].includes(norm(w.w)) && t >= w.start ? YEL : "#fff" }}>
          {w.w.replace(/[.,]$/, "")}
        </span>
      ))}
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < TL.cta) return null;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(14,16,24,${0.4 * ease(t, TL.cta, 0.4)})` }} />
      <FollowPhone tIn={TL.cta + 0.1} tTap={TL.sigueme + 0.4} top={260} />
    </>
  );
};

export const RobloxReel: React.FC = () => {
  const { t } = useT();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(["700 50px Montserrat", "800 24px Montserrat", "900 46px Montserrat"].map((f) => document.fonts.load(f))).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  const flash = t > TL.reveal && t < TL.reveal + 0.25 ? 1 - (t - TL.reveal) / 0.25 : 0;
  const red = t > TL.alert && t < TL.reveal ? 0.1 + 0.08 * Math.sin(t * 7) : 0;
  return (
    <AbsoluteFill style={{ background: "#8fd3ff" }}>
      {ready && (
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true }} camera={{ position: [0, 2, 5], fov: 46 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,20,40,0.32) 0%, rgba(10,20,40,0.0) 30%), radial-gradient(ellipse at center, transparent 65%, rgba(5,10,30,0.25))" }} />
      {red > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgba(220,20,20,${red}))` }} />}
      <Brand />
      <Hook />
      <EmailWin />
      <AlertToast />
      <Outbox />
      <Quiz />
      <AnswerCard />
      <Captions />
      <Outro />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.3})` }} /> : null}
      <Audio src={staticFile(getInputProps().sinAudio ? "voice/roblox.wav" : "mix/roblox.wav")} />
    </AbsoluteFill>
  );
};
