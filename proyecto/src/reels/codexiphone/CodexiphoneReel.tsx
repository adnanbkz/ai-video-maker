// Reel speedy 3D: probar tu app de iPhone sin Mac con Codex Cloud (2026-12-31). Voz: Emilio.
// La pantalla del iPhone reproduce la demo REAL de OpenAI Developers (public/codexiphone/juego y demo, recortes de su vídeo del 28-dic).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { MONO, clamp01, ease, makeA, useT } from "../../kit/motion";
import { GLB, useGLB } from "../../kit/glb";
import { CamFn, CamRig, Captions, Card, Env, Glow, Labels, Lb, Over, V3, Wd, back, canvasTex, io, keyed, lerp, out, rnd, useImgs, win } from "../../kit/speedy3d";
import timingJson from "./timing.json";

const timing = timingJson as { duration: number; words: Wd[] };
export const DURATION = timing.duration + 1.0;
const A = makeA(timing.words);
const L = (n: number) => timing.words.find((w) => w.line === n)!.start;
const BLUE = "#4DA3FF", GREEN = "#3DDC97", RED = "#FF5C6C", AMBER = "#FFB547", BG = "#0A1A24";
const T = { mac0: A("mac"), sin: A("sin"), openai: L(1), cloud: A("cloud"), demo: L(2), previa: A("previa"), tocas: L(3), pides: A("pides"), movil: L(4), enlace: A("enlace"), ahi: A("ahí"), pero: L(5), nada: A("nada"), inst: L(6), mac: A("mac", 1), xcode: A("xcode"), func: L(7), ipad: A("ipad"), android: L(8), watch: A("watch"), fuera: A("fuera"), plan: L(9), plus: A("plus"), pro: A("pro"), biz: A("business"), cta: L(10), app: A("app", 2), sigue: L(11) };

// ---------- cámara ----------
const cam: CamFn = (t) => {
  const k = keyed([
    [0, 0, 0.4, 0.5, 9.6, 0, 0.25, 0], [0.05, 2.2, -0.5, 0.35, 9.0, 0, 0.2, 0],
    [T.openai - 0.3, 0.7, 0.6, 0.6, 9.4, 0, 0.3, 0], [T.demo - 0.25, 0.7, -0.7, 0.4, 9.3, 0, 0.3, 0],
    [T.tocas - 0.25, 0.7, 0.8, -0.2, 8.4, 0, 0.1, 0], [T.pides - 0.2, 0.7, -0.5, -0.4, 8.1, 0, 0.1, 0],
    [T.movil - 0.25, 0.7, 0.5, 0.5, 9.2, 0, 0.3, 0], [T.pero - 0.2, 0.6, -0.5, 0.4, 9.2, 0, 0.25, 0],
    [T.inst - 0.25, 0.8, 0.5, 1.2, 9.8, 0, 0.25, 0], [T.func - 0.25, 0.7, -0.4, 0.5, 9.4, 0, 0.1, 0],
    [T.android - 0.2, 0.7, 0.4, 0.6, 9.4, 0, 0.25, 0], [T.plan - 0.25, 0.7, -0.6, 0.4, 9.2, 0, 0.25, 0],
    [T.cta - 0.25, 0.8, 0.5, 0.3, 9.0, 0, 0.15, 0], [T.sigue - 0.1, 1.4, 0, 0.3, 9.6, 0, 0.2, 0],
  ], t);
  return { p: [k[0] + Math.sin(t * 0.7) * 0.12, k[1] + Math.cos(t * 0.9) * 0.07, k[2]], l: [k[3], k[4], k[5]] };
};

// ---------- pantalla del iPhone ----------
const W = 620, HH = 1340;
type Im = Record<string, HTMLImageElement>;
const num = (n: number) => String(n).padStart(3, "0");
const JUEGO = Array.from({ length: 105 }, (_, i) => `codexiphone/juego/${num(i)}.jpg`);
const gameK = (t: number) => {
  // el clip real dura 3,5 s: se recorre en bucle, y en "pides cambios" salta al tramo con los 500 puntos del FLIP
  if (t >= T.pides && t < T.movil) return 60 + Math.floor((t - T.pides) * 30) % 45;
  return Math.floor(t * 30) % 105;
};
const ICON = ["#3DDC97", "#FFB547", "#4DA3FF", "#B58CFF", "#FF8FA3", "#5AD1E6", "#F4F6FA", "#8BC34A"];
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const drawScreen = (c: CanvasRenderingContext2D, im: Im, t: number) => {
  const game = () => c.drawImage(im[JUEGO[gameK(t)]], 0, 0, W, HH);
  const mid = (s: string, y: number, z: number, col: string) => { c.fillStyle = col; c.font = `700 ${z}px 'JetBrains Mono'`; c.textAlign = "center"; c.fillText(s, W / 2, y); };
  const home = (k: number) => { // pantalla de inicio inventada, sin marcas: el hueco de tu app sigue vacío
    const g = c.createLinearGradient(0, 0, W, HH); g.addColorStop(0, "#16324A"); g.addColorStop(1, "#2B1C46"); c.fillStyle = g; c.fillRect(0, 0, W, HH);
    for (let i = 0; i < 16; i++) { if (i === 9) continue; c.fillStyle = ICON[(i * 5) % 8]; rr(c, 52 + (i % 4) * 136, 230 + Math.floor(i / 4) * 176, 108, 108, 26); c.fill(); }
    const x = 52 + 136, y = 230 + 352;
    if (k < 0.02) { c.strokeStyle = "#fff"; c.lineWidth = 5; c.setLineDash([14, 10]); rr(c, x, y, 108, 108, 26); c.stroke(); c.setLineDash([]); } else { c.save(); c.translate(x + 54, y + 54); c.scale(k, k); rr(c, -54, -54, 108, 108, 26); c.clip(); c.drawImage(im[JUEGO[30]], 90, 520, 440, 440, -54, -54, 108, 108); c.restore(); }
    c.font = "600 26px Inter"; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("Tu app", x + 54, y + 144);
  };
  c.clearRect(0, 0, W, HH);
  if (t >= T.demo - 0.1 && t < T.previa) { c.fillStyle = "#0E1822"; c.fillRect(0, 0, W, HH); const a = t * 6; c.lineWidth = 16; c.strokeStyle = "#22384A"; c.beginPath(); c.arc(W / 2, 600, 80, 0, 7); c.stroke(); c.strokeStyle = BLUE; c.beginPath(); c.arc(W / 2, 600, 80, a, a + 1.7); c.stroke(); mid("creando tu app", 770, 40, "#CFE0EA"); }
  else if (t >= T.movil && t < T.ahi) { c.fillStyle = "#0E1822"; c.fillRect(0, 0, W, HH); c.fillStyle = "#1C3142"; rr(c, 40, 470, 540, 250, 40); c.fill(); mid("Tu vista previa", 550, 38, "#CFE0EA"); const p = clamp01(1 - Math.abs(t - T.enlace - 0.15) / 0.2); c.fillStyle = p > 0.4 ? "#8CC4FF" : BLUE; rr(c, 80, 590, 460, 94, 47); c.fill(); mid("Abrir enlace", 651, 40, "#06131B"); }
  else if (t >= T.pero && t < T.func) home(back(t, T.xcode + 0.1, 0.45));
  else game();
  // esquinas de la imagen: el marco del móvil ya las tapa
};
const Screen: React.FC<{ im: Im; mat: THREE.MeshBasicMaterial }> = ({ im, mat }) => {
  const { t } = useT();
  useMemo(() => { const x = mat.map as THREE.CanvasTexture; drawScreen((x.image as HTMLCanvasElement).getContext("2d")!, im, t); x.needsUpdate = true; }, [t, im, mat]);
  return null;
};

// ---------- poses: [instante, duración, x, y, z, rx, ry, rz, escala] ----------
const S0 = 4.35;
const PHONE = [
  [0, 0, 0.3, -0.62, 0, 0, -0.5, 0.05, 0.95], [0, 2.4, 0, -0.62, 0, 0, 0.32, -0.02, 0.98],
  [T.openai - 0.25, 0.6, 0.3, -1.05, 0, 0.05, -0.38, 0.04, 0.72], [T.demo - 0.25, 0.6, 0, -1.55, 0, 0, 0.3, 0, 0.62],
  [T.previa - 0.1, 0.4, 0, -1.55, 0.5, 0, -0.1, 0, 0.64],
  [T.tocas - 0.25, 0.6, 0, -0.45, 0, -0.05, -0.2, 0, 0.94], [T.pides - 0.2, 0.6, 0, -0.5, 0, -0.05, 0.22, 0, 0.94],
  [T.movil - 0.25, 0.6, 0, -0.9, 0, 0, -0.28, 0.03, 0.7], [T.ahi - 0.1, 0.5, 0, -0.9, 0.4, 0, 0.12, 0, 0.73],
  [T.pero - 0.2, 0.5, 0, -0.72, 0, 0, 0.25, 0, 0.76], [T.inst - 0.25, 0.7, 0.85, -0.75, 0.4, 0, -0.3, 0, 0.72],
  [T.func - 0.25, 0.6, -0.95, -0.4, 0.2, 0, 0.22, 0, 0.64], [T.android - 0.2, 0.5, 0, -6.5, 0, 0, 0.6, 0, 0.7],
  [T.plan - 0.35, 0.7, 0, -1.0, 0, 0, -0.35, 0, 0.68], [T.cta - 0.25, 0.7, 0, -0.45, 0, 0, 0.35, -0.03, 0.96], [T.sigue - 0.1, 1.2, 0, -0.45, 0, 0, -0.18, 0.02, 0.94],
];
const MACB = [
  [0, 0, -0.85, 0.55, -1.2, 1.15, 0.25, 0.14, 0.72], [T.sin - 0.05, 0.75, -5.2, 2.6, -2, 1.9, 1.4, 1.2, 0.9], [T.sin + 0.9, 0, 5.5, -1.2, 0, 1.0, 0, 0, 1],
  [T.mac - 0.75, 0.7, -0.75, -0.9, -0.7, 1.05, 0.3, 0.05, 0.9], [T.func - 0.25, 0.6, -5.5, -1.2, -0.4, 1.0, 0.4, 0, 1],
];
const IPAD = [[0, 0, 5.5, -0.3, 0, 0, 0, 0, 1], [T.ipad - 0.55, 0.6, 0.72, -0.4, 0.1, 0, -0.25, 0, 1], [T.android - 0.2, 0.5, 5.5, -0.3, 0, 0, 0.5, 0, 1]];
const ANDR = [[0, 0, -5.5, -1.1, 0, 0, 0, 0, 1], [T.android - 0.15, 0.55, -0.95, -0.75, 0, 0, 0.35, 0.04, 1], [T.fuera - 0.1, 0.7, -1.9, -7, 0, 0.8, 1, 1.2, 1]];
const WATCH = [[0, 0, 5.5, -1.1, 0, 0, 0, 0, 1], [T.watch - 0.5, 0.55, 0.95, -0.75, 0, 0, -0.4, 0, 1], [T.fuera, 0.7, 2.2, -7, 0, -0.8, -1, -1.4, 1]];
const pose = (k: number[][], t: number, w = 1) => { const v = keyed(k, t); return { p: [v[0], v[1] + Math.sin(t * 1.5 + w) * 0.05, v[2]] as V3, r: [v[3], v[4] + Math.sin(t * 0.8 + w) * 0.08, v[5] + Math.sin(t * 0.9 + w * 2) * 0.015] as V3, s: v[6] }; };
/** punto (u,v en 0..1 de la pantalla) → mundo */
const onPhone = (u: number, v: number) => (t: number): V3 => {
  const q = pose(PHONE, t), h = S0 * q.s, x = new THREE.Vector3((u - 0.5) * h * 0.446, (0.5 - v) * h * 0.97, 0.12 * q.s).applyEuler(new THREE.Euler(...q.r));
  return [x.x + q.p[0], x.y + q.p[1], x.z + q.p[2]];
};
type Gl = Record<string, THREE.Group>;
const FILES = ["iphone18promax", "macbook", "ipad", "watch"];

const Tap: React.FC<{ at: number; u: number; v: number }> = ({ at, u, v }) => {
  const { t } = useT(); const k = (t - at) / 0.55; if (k < 0 || k > 1) return null;
  const p = onPhone(u, v)(t);
  return <group position={[p[0], p[1], p[2] + 0.06]}>{[0, 0.25].map((d) => { const q = clamp01(k * 1.25 - d); return <mesh key={d}><ringGeometry args={[0.1 + q * 0.42, 0.135 + q * 0.43, 48]} /><meshBasicMaterial color="#FFE14D" transparent opacity={(1 - q) * (q > 0 ? 1 : 0)} depthTest={false} toneMapped={false} /></mesh>; })}</group>;
};

const World: React.FC<{ g: Gl; im: Im }> = ({ g, im }) => {
  const { t } = useT();
  const mat = useMemo(() => { const x = canvasTex(W, HH, () => {}); x.flipY = false; return new THREE.MeshBasicMaterial({ map: x, toneMapped: false }); }, []);
  const ipadMat = useMemo(() => { const x = canvasTex(900, 1200, (c) => { const i = im[JUEGO[20]]; c.drawImage(i, 0, 250, 620, 827, 0, 0, 900, 1200); }); return new THREE.MeshBasicMaterial({ map: x, toneMapped: false }); }, [im]);
  const andrTex = useMemo(() => canvasTex(500, 1080, (c) => { c.fillStyle = "#0B1A14"; c.fillRect(0, 0, 500, 1080); c.fillStyle = GREEN; c.translate(110, 390); c.scale(11.6, 11.6); c.fill(new Path2D(ANDROID)); }), []);
  const tweak = useMemo(() => (m: THREE.Mesh) => { if ((m.material as THREE.Material).name === "COLOUR_Cherry_Screen") m.material = mat; }, [mat]);
  const macTweak = useMemo(() => (m: THREE.Mesh) => { const x = m.material as THREE.MeshStandardMaterial; if (x.name === "Space_Grey") { x.color.set("#3E464E"); x.metalness = 0.6; x.roughness = 0.5; } }, []);
  const ph = pose(PHONE, t), mb = pose(MACB, t, 3), ip = pose(IPAD, t, 4), an = pose(ANDR, t, 5), wa = pose(WATCH, t, 6);
  const tint = t >= T.pero && t < T.mac - 0.2 ? RED : t >= T.android && t < T.plan - 0.2 ? RED : t >= T.mac - 0.2 && t < T.func ? AMBER : BLUE;
  return (
    <>
      <color attach="background" args={[BG]} /><Env i={0.75} /><CamRig cam={cam} />
      <ambientLight intensity={0.5} /><directionalLight position={[3, 5, 7]} intensity={1.8} /><pointLight position={[-4, 2, -2]} intensity={60} color={tint} /><pointLight position={[4, -1, -2]} intensity={40} color="#7FDBDA" />
      <Glow c={tint} p={[0, 0, -4]} s={13} o={0.3} />
      {Array.from({ length: 46 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 9, ((rnd(i + 50) * 9 + t * (0.15 + rnd(i) * 0.3)) % 9) - 4.5, -1.5 - rnd(i + 90) * 4]}><sphereGeometry args={[0.012 + rnd(i + 7) * 0.02, 8, 8]} /><meshBasicMaterial color="#8FC0EE" transparent opacity={0.45} /></mesh>)}
      <Screen im={im} mat={mat} />
      {ph.p[1] > -5.5 ? <group position={ph.p} rotation={ph.r} scale={ph.s}><GLB scene={g.iphone18promax} size={S0} tweak={tweak} /></group> : null}
      {Math.abs(mb.p[0]) < 5 ? <group position={mb.p} rotation={mb.r} scale={mb.s}><GLB scene={g.macbook} size={3.1} tweak={macTweak} /></group> : null}
      {ip.p[0] < 5 ? <group position={ip.p} rotation={ip.r}><GLB scene={g.ipad} size={2.75} rotation={[0, Math.PI, 0]} /><mesh position={[0, 0, 0.14]} material={ipadMat}><planeGeometry args={[1.72, 2.46]} /></mesh></group> : null}
      {an.p[0] > -5 && an.p[1] > -6 ? <group position={an.p} rotation={an.r}><Slab map={andrTex} /></group> : null}
      {wa.p[0] < 5 && wa.p[1] > -6 ? <group position={wa.p} rotation={wa.r}><GLB scene={g.watch} size={3.0} /><pointLight position={[0.5, 1, 3]} intensity={14} /></group> : null}
      <Tap at={T.tocas + 0.05} u={0.18} v={0.87} /><Tap at={T.tocas + 0.55} u={0.83} v={0.87} /><Tap at={T.pides + 0.15} u={0.83} v={0.87} /><Tap at={T.enlace + 0.1} u={0.5} v={0.475} />
      {/* el icono de tu app viaja del Mac al iPhone */}
      {(() => { const k = io(t, T.xcode - 0.45, 0.6); if (k < 0.01 || k > 0.995) return null; const b = onPhone(0.39, 0.475)(t), a = mb.p; return <group position={[lerp(a[0], b[0], k), lerp(a[1] + 0.3, b[1], k) + Math.sin(k * Math.PI) * 0.9, lerp(a[2] + 0.8, b[2] + 0.2, k)]}><Glow c={GREEN} p={[0, 0, 0]} s={1.6} o={0.9} /><mesh><sphereGeometry args={[0.1, 20, 20]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh></group>; })()}
    </>
  );
};
const ANDROID = "M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z"; // simple-icons
const Slab: React.FC<{ map: THREE.Texture }> = ({ map }) => {
  const geo = useMemo(() => { const s = new THREE.Shape(), w = 0.72, h = 1.55, r = 0.18; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 20 }); }, []);
  return <><mesh geometry={geo}><meshStandardMaterial color="#5A6874" metalness={0.9} roughness={0.3} /></mesh><mesh position={[0, 0, 0.135]}><planeGeometry args={[1.32, 2.86]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh></>;
};

const LBL: Lb[] = [
  { a: T.tocas + 0.45, b: T.pides, w: onPhone(0.83, 0.87), x: 90, y: 1340, s: "FLIP", sub: "se juega de verdad", c: "#FFE14D" },
  { a: T.pides + 0.2, b: T.movil - 0.1, w: onPhone(0.28, 0.12), x: 90, y: 1340, s: "+500", sub: "cambio pedido en el chat", c: GREEN },
  { a: T.pero + 0.25, b: T.inst - 0.1, w: onPhone(0.39, 0.475), x: 90, y: 1430, s: "NO ESTÁ", sub: "el enlace no la instala", c: RED },
  { a: T.xcode + 0.25, b: T.func - 0.1, w: onPhone(0.39, 0.475), x: 90, y: 1420, s: "INSTALADA", sub: "desde un Mac con Xcode", c: GREEN },
  { a: T.func + 0.2, b: T.android - 0.1, w: (t) => { const q = pose(PHONE, t); return [q.p[0], q.p[1] + 1.4, 0.4]; }, x: 110, y: 470, s: "iPhone", sub: "sí", c: GREEN },
  { a: T.ipad + 0.1, b: T.android - 0.1, w: (t) => { const q = pose(IPAD, t, 4); return [q.p[0], q.p[1] + 1.4, 0.3]; }, x: 690, y: 470, s: "iPad", sub: "sí", c: GREEN },
  { a: T.android + 0.4, b: T.fuera + 0.15, w: (t) => { const q = pose(ANDR, t, 5); return [q.p[0], q.p[1] - 1.5, 0.3]; }, x: 90, y: 1440, s: "Android", sub: "no", c: RED },
  { a: T.watch + 0.05, b: T.fuera + 0.25, w: (t) => { const q = pose(WATCH, t, 6); return [q.p[0], q.p[1] - 1.1, 0.3]; }, x: 600, y: 1440, s: "Apple Watch", sub: "no", c: RED },
];

/** Vídeo real de OpenAI (escribe la petición y sale la vista previa), siempre entero */
const Demo: React.FC = () => {
  const { t } = useT(), a = T.demo - 0.12, b = T.tocas - 0.1;
  if (t < a || t > b + 0.2) return null;
  const f = Math.min(135, Math.floor(clamp01((t - a) / (b - a - 0.1)) * 135));
  return <Card src={`codexiphone/demo/${num(f)}.jpg`} a={a} b={b} y={440} w={980} from="demo de OpenAI Developers" />;
};
const Plans: React.FC = () => {
  const { t } = useT(), o = win(t, T.plan - 0.2, T.cta - 0.05); if (o < 0.01) return null;
  return <div style={{ position: "absolute", top: 730, left: 0, width: 1080, display: "flex", justifyContent: "center", gap: 26, opacity: o }}>{([["Plus", T.plus], ["Pro", T.pro], ["Business", T.biz]] as [string, number][]).map(([s, q]) => { const k = back(t, q - 0.05, 0.35); return <div key={s} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 48, color: k > 0.2 ? "#06131B" : "#7F97A6", background: k > 0.2 ? GREEN : "#152733", borderRadius: 40, padding: "14px 36px", transform: `scale(${0.92 + 0.12 * k})`, boxShadow: "0 12px 34px rgba(0,0,0,.5)" }}>{s}</div>; })}</div>;
};

export const CodexiphoneReel: React.FC<{ still?: boolean }> = () => {
  const { t } = useT();
  const im = useImgs(JUEGO), v = FILES.map((f) => useGLB(`modelos3d/${f}.glb`)); // eslint-disable-line
  const g = Object.fromEntries(FILES.map((f, i) => [f, v[i]])) as Gl;
  const ready = im && v.every(Boolean);
  const end = ease(t, DURATION - 0.35, 0.35, Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {ready ? <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 9], fov: 41 }} style={{ position: "absolute" }}><World g={g} im={im!} /></ThreeCanvas> : null}
      <Audio src={staticFile("mix/codexiphone.wav")} />
      <Over>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,13,19,.85) 0%, rgba(4,13,19,.45) 20%, rgba(4,13,19,0) 30%, rgba(4,13,19,0) 76%, rgba(4,13,19,.6) 100%)" }} />
        <Card src="codexiphone/post.png" a={T.openai - 0.1} b={T.demo - 0.2} y={440} bg="#0B0B0D" />
        <Demo />
        <Card src="codexiphone/uso.png" a={T.movil - 0.05} b={T.pero - 0.2} y={440} from="ayuda oficial de OpenAI" />
        <Card src="codexiphone/mac.png" a={T.pero - 0.05} b={T.func - 0.2} y={440} from="ayuda oficial de OpenAI" />
        <Card src="codexiphone/android.png" a={T.android - 0.05} b={T.plan - 0.2} y={440} from="ayuda oficial de OpenAI" />
        <Card src="codexiphone/planes.png" a={T.plan - 0.05} b={T.cta - 0.1} y={440} from="ayuda oficial de OpenAI" />
        <Plans />
        <Labels list={LBL} cam={cam} />
        <Captions words={timing.words} keys={{ _hook: BLUE, iphone: BLUE, ipad: BLUE, mac: AMBER, xcode: AMBER, codex: BLUE, previa: GREEN, cambios: GREEN, nada: RED, fuera: RED, "noticiasde.ia": BLUE }} hook={["Tu app de iPhone", "*sin tener un Mac*"]} hookEnd={T.openai - 0.15} />
        {end > 0 ? <AbsoluteFill style={{ background: `rgba(6,16,23,${end})` }} /> : null}
      </Over>
    </AbsoluteFill>
  );
};
