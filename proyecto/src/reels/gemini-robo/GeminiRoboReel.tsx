// Reel Gotham hacker 3D: entraron en Google y se llevaron código de Gemini (2026-12-31). Voz: Emilio. Música: Matryoshka.
// Todo pasa sobre una ciudad de noche: los edificios de public/modelos3d/ciudad.glb se separan y se recolocan en una avenida.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { GLB, useGLB } from "../../kit/glb";
import { CamFn, CamRig, Captions, Card, Env, Glow, Labels, Lb, Over, V3, Wd, back, canvasTex, io, keyed, lerp, out, rnd, useImgs, win } from "../../kit/speedy3d";
import timingJson from "./timing.json";

const timing = timingJson as { duration: number; words: Wd[] };
export const DURATION = timing.duration + 1.0;
const A = makeA(timing.words);
const L = (n: number) => timing.words.find((w) => w.line === n)!.start;
const BG = "#050B14", RED = "#FF3B52", CYAN = "#38CFFF", GREEN = "#3DDC97", AMBER = "#FFC14D";
const T = {
  entrado: A("entrado"), llevado: A("llevado"), codigo: A("código"), navidad: L(1), d24: A("24"), d25: A("25"), donde: L(2), fallo: L(3), cred: A("credencial"),
  ella: L(4), entorno: A("entorno"), nube: A("nube"), ahi: L(5), dos: A("dos"), hyd: A("hydrogen"), car: A("carbon"),
  vale: L(6), google2: L(7), senales: A("señales"), pero: L(8), llevaron: A("llevaron"), pesos: L(9), cerebro: A("cerebro"), aprendido: A("aprendido"),
  quien: L(10), si: L(11), cuelan: A("cuelan"), tuya: A("imagina"), activa: L(12), pasos: A("pasos"), manda: A("mándaselo"), misma: A("misma"), sigue: L(13),
};

// ---------- cámara: planos de ciudad y planos de objeto (a 9 unidades del origen) ----------
const H = 0.55; // solape al llegar
const CAM: number[][] = [
  [0, 0, 5.0, -2.6, 7.5, 0, 7.6, -14], [0, 2.7, 1.6, 6.6, 4.5, 0.3, 9.3, -14],
  [T.navidad - 0.3, 0.7, -0.6, 0.6, 9.4, 0, 0.3, 0], [T.d25, 1.2, 0.5, 0.4, 9.0, 0, 0.25, 0],
  [T.donde - 0.25, 0.6, -2.5, 1.0, 2.5, 0, 3.2, -14], [T.fallo - 0.3, 0.6, 0.7, 0.3, 9.4, 0, 0.1, 0], [T.cred, 1.0, -0.5, 0.2, 8.9, 0, 0, 0],
  [T.ella - 0.3, 0.7, 0.4, 0.9, 10.5, 0, 0.2, -4], [T.ella + 0.5, 1.9, -0.25, 0.4, 6.2, 0, 0.1, -6],
  [T.ahi - 0.25, 0.7, 0.6, 0.6, 9.6, 0, 0.2, 0], [T.hyd - 0.2, 0.9, -0.6, 0.3, 8.9, 0, 0.15, 0], [T.car - 0.2, 0.9, 0.6, 0.3, 8.9, 0, 0.15, 0],
  [T.vale - 0.25, 0.6, -0.5, 0.4, 9.3, 0, 0.2, 0], [T.senales, 1.2, 0.5, 0.2, 8.9, 0, 0.2, 0],
  [T.pero - 0.25, 0.7, -0.8, 0.6, 9.6, 0, 0.1, 0], [T.llevaron - 0.3, 1.0, 0.4, 0.3, 8.3, 0, 0.1, 0], [T.cerebro - 0.2, 0.9, -0.9, 0.5, 8.7, 0, 0.1, 0], [T.aprendido - 0.3, 1.1, 0.7, 0.3, 8.0, 0, 0.1, 0],
  [T.quien - 0.3, 0.55, 0.4, 5.6, 9.8, 2.4, 7.6, -10], [T.quien + 0.6, 1.5, 0.9, 6.0, 9.0, 2.5, 8.4, -10],
  [T.si - 0.25, 0.7, 3.0, 3.0, 6.2, 0, 9.0, -14], [T.tuya - 0.3, 0.6, -0.6, 0.3, 9.4, 0, 0.1, 0],
  [T.activa - 0.1, 0.8, 0.6, 0.2, 8.8, 0, 0.1, 0], [T.pasos - 0.2, 0.8, -0.4, 0.2, 8.6, 0, 0.1, 0], [T.manda - 0.2, 0.9, 0.5, 0.2, 8.8, 0, 0.1, 0],
  [T.sigue - 0.2, 0.9, -2.5, 4.5, 8, 0, 6.6, -14], [T.sigue + 0.6, 2.4, 2, 6.5, 11, 0, 7.4, -14],
];
const HITS = [T.entrado, T.fallo + 0.25, T.llevaron, T.cuelan];
const cam: CamFn = (t) => {
  const k = keyed(CAM, t), h = HITS.find((x) => t > x && t < x + 0.35), sh = h === undefined ? 0 : (1 - (t - h) / 0.35) * 0.07;
  return { p: [k[0] + Math.sin(t * 0.7) * 0.1 + Math.sin(t * 83) * sh, k[1] + Math.cos(t * 0.9) * 0.06 + Math.cos(t * 71) * sh, k[2]], l: [k[3], k[4], k[5]] };
};

// ---------- ciudad ----------
const BOX = [[-18.04, -24.59, -13.18, -20.74], [-16.77, -8.98, -12.91, -4.13], [-21.73, -13.84, -17.53, -9.65], [1.88, -6.25, 4.96, -3.41], [-4.78, 2.17, -1.62, 5.33], [3.03, -14.85, 6.19, -11.72], [-10.55, -2.86, -7.39, 0.51], [9.81, -14.1, 13.58, -10.32], [-4.75, -11.91, -2.2, -8.55], [4.4, -22.06, 7.35, -18.5], [-5.69, -17.43, -3.1, -14.84], [9.58, -3.72, 12.06, -0.93]];
const split = (g: THREE.Group) => {
  let mesh: THREE.Mesh | null = null; g.traverse((o) => { if ((o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh; });
  const m = mesh! as THREE.Mesh, geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, P = geo.attributes.position, U = geo.attributes.uv, N = geo.attributes.normal;
  const geos = BOX.map((b) => {
    const p: number[] = [], u: number[] = [], n: number[] = [], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    for (let i = 0; i < P.count; i += 3) {
      const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3;
      if (x < b[0] - 0.05 || x > b[2] + 0.05 || y < b[1] - 0.05 || y > b[3] + 0.05) continue;
      for (let k = i; k < i + 3; k++) { p.push(P.getX(k) - cx, P.getZ(k) + 9, -(P.getY(k) - cy)); u.push(U.getX(k), U.getY(k)); n.push(N.getX(k), N.getZ(k), -N.getY(k)); }
    }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); q.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); return q;
  });
  const map = (m.material as THREE.MeshStandardMaterial).map ?? (m.material as THREE.MeshStandardMaterial).emissiveMap;
  const mk = (c: string, e: number) => new THREE.MeshStandardMaterial({ color: "#3C5472", map, emissive: new THREE.Color(c), emissiveMap: map, emissiveIntensity: e, roughness: 0.5, metalness: 0.3 });
  return { geos, mat: mk("#A9CBEE", 1.75), hot: mk("#FFFFFF", 1.5) };
};
type City = ReturnType<typeof split>;
const GROUND = -7;
const PLOTS = (() => { const o: { g: number; x: number; z: number; s: number; r: number }[] = []; let n = 0;
  for (let row = 0; row < 9; row++) for (const side of [-1, 1]) for (let c = 0; c < 4; c++) { n++; o.push({ g: [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11][Math.floor(rnd(n) * 11)], x: side * (5.2 + c * 5.4 + rnd(n + 9) * 0.8), z: -4 - row * 5.6 - rnd(n + 20) * 1.2, s: 0.85 + rnd(n + 40) * 0.4, r: Math.floor(rnd(n + 60) * 4) * Math.PI / 2 }); }
  for (let c = 0; c < 5; c++) o.push({ g: [1, 4, 0, 6, 5][c], x: -11 + c * 5.5, z: -30 - rnd(c) * 4, s: 1.25, r: 0 });
  return o; })();
const signTex = () => canvasTex(1024, 360, (c) => { c.font = "800 250px Inter"; c.textBaseline = "middle"; const s = "Google", col = ["#4C8DF6", "#FF5145", "#FFC61A", "#4C8DF6", "#3BC75B", "#FF5145"]; let x = (1024 - c.measureText(s).width) / 2; [...s].forEach((ch, i) => { c.fillStyle = col[i]; c.shadowColor = col[i]; c.shadowBlur = 40; c.fillText(ch, x, 175); x += c.measureText(ch).width; }); });
const TOWER = 1.28, TZ = -14;
const CODE = ["def attention(q, k, v):", "  s = q @ k.T / sqrt(d)", "  return softmax(s) @ v", "class Block(Module):", "  def forward(self, x):", "    x = x + self.attn(x)", "    return x + self.mlp(x)", "loss.backward()", "opt.step()"];
const codeTex = (col: string) => CODE.map((s) => canvasTex(900, 90, (c) => { c.font = "700 54px 'JetBrains Mono'"; c.fillStyle = col; c.textBaseline = "middle"; c.fillText(s, 10, 45); }));

/** Líneas de código que salen de a hacia b (código inventado, solo decorativo). */
const Stream: React.FC<{ tx: THREE.Texture[]; a: V3; b: V3; t0: number; t1: number; n?: number; w?: number; arc?: number }> = ({ tx, a, b, t0, t1, n = 12, w = 2, arc = 1 }) => {
  const { t } = useT(); if (t < t0 || t > t1 + 0.8) return null;
  return <>{Array.from({ length: n }, (_, i) => { const f = ((t - t0) * 0.75 - i / n * 1.1); const k = f < 0 ? -1 : f % 1.1; if (k < 0 || k > 1) return null; const j = (rnd(i + 3) - 0.5) * 1.4;
    return <sprite key={i} position={[lerp(a[0], b[0], k) + j * (0.4 + k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * arc + (rnd(i + 30) - 0.5) * 1.2 * k, lerp(a[2], b[2], k)]} scale={[w, w / 10, 1]}><spriteMaterial map={tx[i % tx.length]} transparent opacity={Math.sin(k * Math.PI) * 0.95 * (1 - clamp01((t - t1) / 0.6))} depthWrite={false} toneMapped={false} /></sprite>; })}</>;
};
const isCity = (t: number) => t < T.navidad - 0.1 || (t > T.donde - 0.1 && t < T.fallo - 0.1) || (t > T.quien - 0.2 && t < T.tuya - 0.1) || t > T.sigue - 0.1;

const CityWorld: React.FC<{ c: City; green: THREE.Texture[] }> = ({ c, green }) => {
  const { t } = useT(); const sign = useMemo(signTex, []);
  const moon = useMemo(() => canvasTex(512, 512, (x) => { const g = x.createRadialGradient(190, 180, 20, 256, 256, 256); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.7, "#D3E0EC"); g.addColorStop(1, "#8FA6BC"); x.fillStyle = g; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 38; i++) { x.fillStyle = `rgba(110,130,152,${0.1 + rnd(i) * 0.2})`; x.beginPath(); x.ellipse(rnd(i + 1) * 512, rnd(i + 60) * 512, 8 + rnd(i + 5) ** 2 * 70, 8 + rnd(i + 5) ** 2 * 60, 0, 0, 7); x.fill(); } }), []);
  const alarm = t < T.navidad ? out(t, T.entrado, 0.3) : t < T.fallo ? 1 : t > T.si - 0.2 && t < T.activa ? out(t, T.cuelan - 0.1, 0.3) : 0, bl = alarm * (0.65 + 0.35 * Math.sin(t * 11));
  const q = useMemo(() => canvasTex(512, 512, (x) => { x.fillStyle = "rgba(255,241,205,.92)"; x.beginPath(); x.arc(256, 256, 240, 0, 7); x.fill(); x.fillStyle = "#0B1220"; x.font = "900 400px Inter"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", 256, 280); }), []);
  const sig = win(t, T.quien - 0.1, T.si - 0.05, 0.3);
  c.hot.emissiveIntensity = lerp(1.35, 0.3, io(t, T.navidad - 0.2, 0.5) * (1 - win(t, T.donde - 0.2, T.fallo - 0.1)) * (1 - win(t, T.quien - 0.3, T.tuya - 0.1)) * (1 - io(t, T.sigue - 0.2, 0.5))); c.hot.emissive.set("#FFFFFF").lerp(new THREE.Color("#FF4A55"), bl);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND, -20]}><planeGeometry args={[140, 90]} /><meshStandardMaterial color="#0A1626" roughness={0.25} metalness={0.7} /></mesh>
      {PLOTS.map((p, i) => <mesh key={i} geometry={c.geos[p.g]} material={c.mat} position={[p.x, GROUND, p.z]} rotation={[0, p.r, 0]} scale={p.s} />)}
      <mesh geometry={c.geos[3]} material={c.hot} position={[0, GROUND, TZ]} scale={TOWER} />
      <mesh position={[0, GROUND + 15.0, TZ + 2.55]}><planeGeometry args={[4.6, 1.62]} /><meshBasicMaterial map={sign} transparent toneMapped={false} fog={false} /></mesh>
      <Glow c={RED} p={[0, 5, TZ + 3]} s={15} o={0.5 * bl} />
      <pointLight position={[0, 6, TZ + 7]} color={RED} intensity={260 * bl} />
      {/* faros en la avenida */}
      {Array.from({ length: 16 }, (_, i) => { const d = i % 2 ? 1 : -1, z = d > 0 ? -40 + ((t * 7 + i * 6) % 46) : 6 - ((t * 7 + i * 6) % 46); return <Glow key={i} c={d > 0 ? "#FFE9BC" : "#FF4455"} p={[d * 1.5 + (i % 4 > 1 ? 0.7 : 0), GROUND + 0.3, z]} s={1.5} o={0.85} />; })}
      <mesh position={[-12, 17, -60]}><circleGeometry args={[3.3, 48]} /><meshBasicMaterial map={moon} transparent fog={false} toneMapped={false} /></mesh><Glow c="#8FB6DA" p={[-12, 17, -59]} s={22} o={0.5} />
      <Stream tx={green} a={[0, 5.5, TZ + 3]} b={[2.3, 4.6, 0]} t0={T.llevado - 0.25} t1={T.navidad - 0.2} n={14} w={2.6} arc={0.6} />
      {sig > 0.01 ? <>
        <mesh position={[5.6, 12.6, -17]}><planeGeometry args={[5.4, 5.4]} /><meshBasicMaterial map={q} transparent opacity={0.95 * sig} fog={false} depthWrite={false} toneMapped={false} /></mesh>
        <Glow c="#FFF1CD" p={[5.6, 12.6, -17.5]} s={13} o={0.4 * sig} />
        <Beam a={[4.6, 3.0, -8]} b={[5.6, 12.6, -17]} o={0.2 * sig} />
      </> : null}
    </>
  );
};
const Beam: React.FC<{ a: V3; b: V3; o: number }> = ({ a, b, o }) => {
  const m = useMemo(() => { const A3 = new THREE.Vector3(...a), B3 = new THREE.Vector3(...b), d = B3.clone().sub(A3), len = d.length(); return { q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), len, mid: A3.lerp(B3, 0.5) }; }, []); // eslint-disable-line
  return <mesh position={m.mid} quaternion={m.q}><cylinderGeometry args={[2.4, 0.2, m.len, 40, 1, true]} /><meshBasicMaterial color="#FFF1CD" transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></mesh>;
};

// ---------- pantalla del iPhone ----------
const W = 620, HH = 1340;
const drawPhone = (c: CanvasRenderingContext2D, t: number) => {
  const g = c.createLinearGradient(0, 0, 0, HH), late = t >= T.manda - 0.1; g.addColorStop(0, "#0C1C2B"); g.addColorStop(1, t < T.activa || late ? "#3A0F1B" : "#0C3328"); c.fillStyle = g; c.fillRect(0, 0, W, HH);
  const tx = (s: string, x: number, y: number, z: number, col: string, al: CanvasTextAlign = "center", w = 700) => { c.fillStyle = col; c.font = `${w} ${z}px Inter`; c.textAlign = al; c.fillText(s, x, y); };
  const bx = (x: number, y: number, w: number, h: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  if (t < T.activa - 0.05) {
    const k = back(t, T.tuya + 0.1, 0.4); tx("20:47", W / 2, 300, 130, "#fff", "center", 600);
    c.save(); c.translate(W / 2, 560); c.scale(k, k); bx(-260, -110, 520, 250, 40, "#FFFFFFEE"); tx("Nuevo inicio de sesión", 0, -30, 40, "#1A1E26"); tx("en tu cuenta", 0, 22, 40, "#1A1E26"); tx("¿Has sido tú?", 0, 92, 40, "#E0263E"); c.restore();
  } else if (!late) {
    tx("Verificación", W / 2, 260, 62, "#fff"); tx("en dos pasos", W / 2, 334, 62, "#fff");
    const k = io(t, T.activa + 0.15, 0.35); bx(W / 2 - 130, 420, 260, 140, 70, k > 0.5 ? GREEN : "#54636F"); c.fillStyle = "#fff"; c.beginPath(); c.arc(W / 2 - 60 + 120 * k, 490, 58, 0, 7); c.fill();
    [["1", "Tu contraseña", T.activa + 0.7], ["2", "Un código en tu móvil", T.pasos - 0.2]].forEach(([n, s, q], i) => { const a = clamp01((t - (q as number)) / 0.25); c.globalAlpha = 0.25 + 0.75 * a; bx(50, 650 + i * 170, 520, 140, 34, "#14384A"); c.fillStyle = a > 0.5 ? GREEN : "#54636F"; c.beginPath(); c.arc(120, 720 + i * 170, 38, 0, 7); c.fill(); tx(n as string, 120, 735 + i * 170, 42, "#06131B"); tx(s as string, 178, 733 + i * 170, 34, "#fff", "left"); c.globalAlpha = 1; });
  } else {
    tx("La misma", W / 2, 260, 62, "#fff"); tx("para todo", W / 2, 334, 62, "#fff");
    ["Correo", "Banco", "Redes"].forEach((s, i) => { const k = back(t, T.misma - 0.3 + i * 0.22, 0.3); if (k < 0.02) return; c.save(); c.translate(W / 2, 520 + i * 210); c.scale(k, k); bx(-260, -85, 520, 170, 34, "#4A1522"); tx(s, -225, -14, 40, "#fff", "left"); tx("futbol1234", -225, 48, 46, "#FF8F9C", "left"); c.restore(); });
  }
};

// ---------- átomos: el hidrógeno tiene 1 electrón y el carbono 6 ----------
const Atom: React.FC<{ p: V3; e: number[]; col: string; at: number; s: number; core: number }> = ({ p, e, col, at, s, core }) => {
  const { t } = useT(); const k = back(t, at, 0.5); if (k < 0.01) return null;
  return <group position={p} scale={s * k} rotation={[0.35, t * 0.5, 0.1]}>
    {core === 1 ? <mesh><sphereGeometry args={[0.3, 32, 32]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.5} roughness={0.25} metalness={0.4} /></mesh> :
      Array.from({ length: core }, (_, i) => { const y = 1 - (i / (core - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.4; return <mesh key={i} position={[Math.cos(a) * r * 0.27, y * 0.27, Math.sin(a) * r * 0.27]}><sphereGeometry args={[0.155, 24, 24]} /><meshStandardMaterial color={i % 2 ? col : "#DDE7EE"} emissive={col} emissiveIntensity={i % 2 ? 0.45 : 0.08} roughness={0.25} metalness={0.4} /></mesh>; })}
    <Glow c={col} p={[0, 0, 0]} s={2.6} o={0.4} />
    {e.map((n, ring) => { const R = 0.85 + ring * 0.5; return <group key={ring} rotation={[ring ? 1.0 : 0.25, ring * 0.8, 0.4 + ring]}><mesh><torusGeometry args={[R, 0.013, 10, 96]} /><meshBasicMaterial color={col} transparent opacity={0.75} toneMapped={false} /></mesh>{Array.from({ length: n }, (_, i) => { const a = t * (3.2 - ring) + (i / n) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * R, Math.sin(a) * R, 0]}><sphereGeometry args={[0.085, 18, 18]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>; })}</group>; })}
  </group>;
};

const Sheet: React.FC<{ n: string; at: number; p: V3; r: number }> = ({ n, at, p, r }) => {
  const { t } = useT(), k = back(t, at, 0.5);
  const map = useMemo(() => canvasTex(560, 640, (c) => { c.fillStyle = "#F5F1E8"; c.fillRect(0, 0, 560, 640); c.fillStyle = "#C8102E"; c.fillRect(0, 0, 560, 160); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "800 84px Inter"; c.fillText("DICIEMBRE", 280, 112); c.fillStyle = "#1A1E26"; c.font = "900 380px Inter"; c.fillText(n, 280, 530); }), [n]);
  if (k < 0.01) return null;
  return <group position={[p[0], p[1] + (1 - k) * 4, p[2]]} rotation={[0.05, r + Math.sin(t * 1.2 + p[0]) * 0.12, Math.sin(t * 1.6 + p[0]) * 0.04]}><mesh><boxGeometry args={[1.68, 1.92, 0.09]} /><meshStandardMaterial color="#D9D2C4" /></mesh><mesh position={[0, 0, 0.05]}><planeGeometry args={[1.68, 1.92]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>{[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.98, 0]}><torusGeometry args={[0.09, 0.022, 10, 24]} /><meshStandardMaterial color="#D8E0E6" metalness={1} roughness={0.2} /></mesh>)}</group>;
};

type Gl = Record<string, THREE.Group>;
const FILES = ["ciudad", "badge", "rack", "padlock", "brain2", "cloak2", "iphone18promax"];
const between = (t: number, a: number, b: number) => t > a - 0.35 && t < b + 0.1;
/** entra desde abajo y sale hacia arriba, siempre en movimiento */
const slide = (t: number, a: number, b: number) => (1 - out(t, a - 0.3, 0.5)) * -7 + io(t, b - 0.3, 0.4) * 8;

const World: React.FC<{ g: Gl }> = ({ g }) => {
  const { t } = useT();
  const city = useMemo(() => split(g.ciudad), [g]), green = useMemo(() => codeTex("#6BFFB0"), []), cy = useMemo(() => codeTex("#8FE3FF"), []);
  const mat = useMemo(() => { const x = canvasTex(W, HH, () => {}); x.flipY = false; return new THREE.MeshBasicMaterial({ map: x, toneMapped: false }); }, []);
  useMemo(() => { const x = mat.map as THREE.CanvasTexture; drawPhone((x.image as HTMLCanvasElement).getContext("2d")!, t); x.needsUpdate = true; }, [t, mat]);
  const phTweak = useMemo(() => (m: THREE.Mesh) => { if ((m.material as THREE.Material).name === "COLOUR_Cherry_Screen") m.material = mat; }, [mat]);
  const brainMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1C2C3C", roughness: 0.62, metalness: 0.15, emissive: new THREE.Color("#0A4C6C") }), []);
  const brTweak = useMemo(() => (m: THREE.Mesh) => { const o = m.material as THREE.MeshStandardMaterial; brainMat.normalMap = o.normalMap; brainMat.aoMap = o.aoMap; m.material = brainMat; }, [brainMat]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0A0F18", roughness: 0.8 }), []), dkTweak = useMemo(() => (m: THREE.Mesh) => { m.material = dark; }, [dark]);
  const bdTweak = useMemo(() => (m: THREE.Mesh) => { const x = m.material as THREE.MeshStandardMaterial; x.color = new THREE.Color("#28507A"); x.roughness = 0.5; }, []);
  const lockTweak = useMemo(() => (m: THREE.Mesh) => { if (/^Key/.test(m.name)) m.visible = false; const x = m.material as THREE.MeshStandardMaterial; x.emissive = new THREE.Color("#3A2C10"); x.emissiveIntensity = 0.5; }, []);
  const badge = useMemo(() => canvasTex(640, 860, (c) => { c.fillStyle = "#F3F6F9"; c.beginPath(); c.roundRect(0, 0, 640, 860, 36); c.fill(); c.fillStyle = "#2F6FE4"; c.fillRect(0, 60, 640, 130); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "800 78px Inter"; c.fillText("EMPLEADO", 320, 152); c.fillStyle = "#C5D0DA"; c.beginPath(); c.roundRect(190, 240, 260, 300, 24); c.fill(); c.fillStyle = "#7C8B99"; c.beginPath(); c.arc(320, 350, 62, 0, 7); c.fill(); c.beginPath(); c.ellipse(320, 520, 112, 90, 0, Math.PI, 0); c.fill(); c.fillStyle = "#1A1E26"; c.font = "800 62px Inter"; c.fillText("CREDENCIAL", 320, 630); for (let i = 0; i < 46; i++) if (rnd(i) > 0.35) c.fillRect(90 + i * 10, 690, 4 + rnd(i + 5) * 5, 100); }), []);
  const lit = t < T.pesos ? 0 : io(t, T.cerebro - 0.15, 0.6);
  brainMat.emissive.set(lit > 0 ? "#0AA6E0" : "#5A0E1C").multiplyScalar(lit > 0 ? 0.1 + 0.28 * lit + 0.05 * Math.sin(t * 6) : 0.35 + 0.2 * Math.sin(t * 5)); brainMat.color.set("#5A2A38").lerp(new THREE.Color("#3E9CCB"), lit);
  const fx = t > T.fallo + 0.2 && t < T.ella ? 1 : 0;
  const obj = !isCity(t), snow = between(t, T.navidad, T.donde);
  const tint = t < T.donde ? "#6FA9E8" : t < T.ella ? RED : t < T.vale ? CYAN : t < T.pero ? GREEN : t < T.pesos ? RED : t < T.quien ? CYAN : t < T.activa ? RED : t < T.manda ? GREEN : RED;
  return (
    <>
      <color attach="background" args={[BG]} /><fog attach="fog" args={["#0B1B2E", 14, 62]} /><Env i={0.45} /><CamRig cam={cam} />
      <ambientLight intensity={0.5} color="#9DBCE0" /><directionalLight position={[4, 6, 7]} intensity={1.7} /><directionalLight position={[-12, 17, -20]} intensity={1.6} color="#9CC4F0" />
      <CityWorld c={city} green={green} />
      {obj ? <><Glow c={tint} p={[0, -0.4, -3.2]} s={11} o={0.42} /><pointLight position={[-3.4, 1, -1.5]} intensity={55} color={tint} /><pointLight position={[3.4, -1.5, -1.5]} intensity={40} color={tint} /></> : null}
      {/* lluvia (nieve en Navidad) alrededor de la cámara */}
      {(() => { const c = cam(t).p; return Array.from({ length: 150 }, (_, i) => { const sp = snow ? 1.1 : 13, x = c[0] + (rnd(i) - 0.5) * 9, z = c[2] - 2.5 - rnd(i + 200) * 9, y = c[1] + 5 - ((rnd(i + 400) * 10 + t * sp * (0.8 + rnd(i + 70) * 0.4)) % 10); return <mesh key={i} position={[x + (snow ? Math.sin(t + i) * 0.25 : 0), y, z]}>{snow ? <sphereGeometry args={[0.028, 6, 6]} /> : <boxGeometry args={[0.007, 0.42, 0.007]} />}<meshBasicMaterial color={snow ? "#FFFFFF" : "#A9CCEE"} transparent opacity={snow ? 0.85 : 0.28} fog={false} /></mesh>; }); })()}

      {between(t, T.navidad, T.donde) ? <group position={[0, slide(t, T.navidad, T.donde), 0]}><Sheet n="24" at={T.d24 - 0.35} p={[-0.95, -1.5, 0]} r={0.18} /><Sheet n="25" at={T.d25 - 0.3} p={[0.95, -1.5, 0]} r={-0.18} /></group> : null}

      {between(t, T.fallo, T.ella) ? <group position={[0, slide(t, T.fallo, T.ella) + 0.75, 0]} rotation={[0, Math.sin(t * 1.4) * 0.35, Math.sin(t * 1.9) * 0.05]}>
        <GLB scene={g.badge} size={6.4} position={[0, 0.55, 0]} tweak={bdTweak} />
        <mesh position={[0, -1.68, 0.12]}><planeGeometry args={[1.12, 1.505]} /><meshBasicMaterial map={badge} transparent toneMapped={false} /></mesh>
        <mesh position={[0, -1.68, 0.14]}><planeGeometry args={[1.12, 1.505]} /><meshBasicMaterial color={RED} transparent opacity={fx * (0.16 + 0.16 * Math.sin(t * 14))} toneMapped={false} /></mesh>
        <mesh position={[0, -1.68 + Math.sin(t * 4) * 0.7, 0.16]}><planeGeometry args={[1.35, 0.035]} /><meshBasicMaterial color={RED} toneMapped={false} /></mesh>
      </group> : null}

      {between(t, T.ella, T.ahi) ? <group position={[0, slide(t, T.ella, T.ahi + 0.1), 0]}>
        {[0, 1, 2, 3].flatMap((r) => [-1, 1].map((s) => <group key={r + "_" + s} position={[s * 1.75, -0.55, 1 - r * 2.3]} rotation={[0, -s * 0.75, 0]}><GLB scene={g.rack} size={3.6} /><pointLight position={[0, 0.6, 1.4]} intensity={4} color={CYAN} distance={4} /></group>))}
        {Array.from({ length: 26 }, (_, i) => <Glow key={i} c="#A9D4F5" p={[(rnd(i) - 0.5) * 8, -2.75 - rnd(i + 5) * 0.8 + Math.sin(t + i) * 0.08, 2 - rnd(i + 9) * 10]} s={2.6 + rnd(i + 2) * 2} o={0.24} />)}
        <group position={[0, -0.35, lerp(3.6, -3.5, io(t, T.ella, 2.0))]} rotation={[0, t * 2, 0]}><mesh><planeGeometry args={[0.55, 0.74]} /><meshBasicMaterial map={badge} transparent side={THREE.DoubleSide} toneMapped={false} /></mesh><Glow c={RED} p={[0, 0, 0]} s={1.8} o={0.55} /></group>
      </group> : null}

      {between(t, T.ahi, T.vale) ? <group position={[0, slide(t, T.ahi, T.vale), 0]}>
        <Atom p={[-0.95, -0.95, 0]} e={[1]} col="#5BC8FF" at={T.ahi + 0.1} s={0.95} core={1} /><Atom p={[0.85, -1.05, 0]} e={[2, 4]} col="#C79BFF" at={T.ahi + 0.35} s={0.78} core={12} />
        <Stream tx={cy} a={[-0.95, -0.95, 0.4]} b={[-1.2, 3.4, 2.5]} t0={T.ahi + 0.5} t1={T.vale - 0.5} n={8} w={1.7} arc={0.3} /><Stream tx={green} a={[0.85, -1.05, 0.4]} b={[1.3, -4.4, 2.5]} t0={T.ahi + 0.5} t1={T.vale - 0.5} n={8} w={1.7} arc={0.3} />
      </group> : null}

      {between(t, T.vale, T.pero) ? <group position={[0, slide(t, T.vale, T.pero) - 0.95, 0]} rotation={[0.05, Math.sin(t * 0.9) * 0.45, 0]}><GLB scene={g.padlock} size={4.3} position={[0, -1.25, 0]} tweak={lockTweak} /><pointLight position={[1, 1, 3]} intensity={26} color="#FFE2A8" /></group> : null}

      {between(t, T.pero, T.quien) ? <group position={[0, slide(t, T.pero, T.quien) - 0.35, 0]} rotation={[0.08, 0.6 + t * 0.45, 0]} scale={1 + 0.05 * lit * Math.sin(t * 5)}><GLB scene={g.brain2} size={3.0} tweak={brTweak} />
        {lit > 0 ? Array.from({ length: 70 }, (_, i) => { const a = rnd(i) * 6.28, b = Math.acos(2 * rnd(i + 99) - 1), f = (t * (0.5 + rnd(i + 4) * 0.5) + rnd(i + 7)) % 1, R = lerp(3.0, 1.15, f); return <mesh key={i} position={[Math.sin(b) * Math.cos(a) * R, Math.cos(b) * R * 0.85, Math.sin(b) * Math.sin(a) * R]}><sphereGeometry args={[0.028, 8, 8]} /><meshBasicMaterial color={i % 3 ? CYAN : "#fff"} transparent opacity={lit * Math.sin(f * Math.PI)} toneMapped={false} /></mesh>; }) : null}
      </group> : null}

      {t > T.quien + 0.02 && between(t, T.quien, T.si) ? <group position={[0.8, 4.3 - 5 * (1 - out(t, T.quien + 0.05, 0.6)), 2.0]}><GLB scene={g.cloak2} size={3.4} rotation={[0, Math.PI + 0.12 + Math.sin(t) * 0.04, 0]} tweak={dkTweak} /><mesh position={[0, -2.75, 0.2]}><boxGeometry args={[5.4, 2.1, 2.2]} /><meshStandardMaterial color="#0A111C" roughness={0.9} /></mesh><pointLight position={[2.0, 2.6, -2.2]} intensity={50} color="#FFE9BC" /><pointLight position={[-2.2, 1.2, -1.6]} intensity={26} color={CYAN} /></group> : null}

      {between(t, T.tuya, T.sigue) ? <group position={[0, slide(t, T.tuya, T.sigue) - 0.5, 0]} rotation={[0, keyed([[0, 0, -0.4], [T.tuya, 1.6, 0.25], [T.activa - 0.1, 0.8, -0.25], [T.pasos, 1.0, 0.2], [T.manda, 1.5, -0.22]], t)[0], 0.02]}><GLB scene={g.iphone18promax} size={4.1} tweak={phTweak} /></group> : null}
    </>
  );
};

const LBL: Lb[] = [
  { a: T.codigo - 0.1, b: T.navidad - 0.15, w: [1.2, 5.0, TZ + 2.6], x: 90, y: 1360, s: "CÓDIGO DE GEMINI", sub: "copiado sin permiso", c: "#6BFFB0", img: "logos/googlegemini.svg" },
  { a: T.cred, b: T.ella - 0.15, w: [0.35, -1.35, 0.3], x: 250, y: 1465, s: "FALLO DE SEGURIDAD", sub: "con esta credencial", c: RED },
  { a: T.entorno, b: T.ahi - 0.15, w: [1.2, 0.9, 0.6], x: 150, y: 440, s: "ENTORNO DE PRUEBAS", sub: "en la nube, aparte", c: CYAN },
  { a: T.hyd - 0.45, b: T.vale - 0.15, w: [-0.95, -1.2, 0.3], x: 60, y: 1360, s: "HYDROGEN", sub: "Gemini 4", c: "#5BC8FF" },
  { a: T.car - 0.45, b: T.vale - 0.15, w: [0.85, -1.4, 0.3], x: 610, y: 1360, s: "CARBON", sub: "Gemini 4", c: "#C79BFF" },
  { a: T.senales, b: T.pero - 0.15, w: [0.5, -1.6, 0.4], x: 230, y: 1400, s: "SIN SEÑALES", sub: "de acceso a tus datos", c: GREEN },
  { a: T.llevaron, b: T.pesos - 0.1, w: [0.5, -1.0, 1], x: 150, y: 1370, s: "¿Y LOS PESOS?", sub: "la nota no los menciona", c: RED },
  { a: T.cerebro + 0.2, b: T.quien - 0.2, w: [-0.5, -1.0, 1], x: 270, y: 1370, s: "LOS PESOS", sub: "lo que ha aprendido", c: CYAN },
  { a: T.quien + 0.7, b: T.si - 0.15, w: [0.8, 5.2, 2.1], x: 480, y: 1440, s: "SIN IDENTIFICAR", sub: "lo buscan con la policía", c: AMBER },
];

export const GeminiRoboReel: React.FC = () => {
  const { t } = useT();
  const im = useImgs([]), v = FILES.map((f) => useGLB(`modelos3d/${f}.glb`)); // eslint-disable-line
  const g = Object.fromEntries(FILES.map((f, i) => [f, v[i]])) as Gl;
  const end = ease(t, DURATION - 0.35, 0.35, Easing.in(Easing.quad));
  const hit = Math.max(...HITS.map((h) => (t < h ? 0 : 1 - clamp01((t - h) / 0.3))));
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {im && v.every(Boolean) ? <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 9], fov: 41 }} style={{ position: "absolute" }}><World g={g} /></ThreeCanvas> : null}
      <Audio src={staticFile("mix/gemini-robo.wav")} />
      <Over>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(2,6,12,.7) 100%), linear-gradient(180deg, rgba(3,8,15,.8) 0%, rgba(3,8,15,.4) 20%, rgba(3,8,15,0) 30%, rgba(3,8,15,0) 76%, rgba(3,8,15,.6) 100%)` }} />
        {hit > 0 ? <AbsoluteFill style={{ background: `rgba(255,40,64,${hit * 0.22})` }} /> : null}
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(120,200,255,.028) 0 2px, transparent 2px 6px)" }} />
        <Card src="gemini-robo/titular.png" a={T.navidad} b={T.donde - 0.2} y={430} w={700} from="blog oficial de Google" />
        <Card src="gemini-robo/intrusion.png" a={T.ahi - 0.05} b={T.vale - 0.2} y={430} bg="#fff" from="blog oficial de Google" />
        <Card src="gemini-robo/datos.png" a={T.google2 - 0.15} b={T.pero - 0.2} y={430} bg="#fff" from="blog oficial de Google" />
        <Labels list={LBL} cam={cam} />
        <Captions words={timing.words} keys={{ _hook: RED, navidad: CYAN, fallo: RED, credencial: RED, hydrogen: "#5BC8FF", carbon: "#C79BFF", datos: GREEN, pesos: AMBER, cerebro: CYAN, quien: AMBER, tuya: RED, pasos: GREEN, "noticiasde.ia": CYAN }} hook={["Se han colado", "*en Google*"]} hookEnd={T.llevado - 0.1} />
        {end > 0 ? <AbsoluteFill style={{ background: `rgba(3,8,15,${end})` }} /> : null}
      </Over>
    </AbsoluteFill>
  );
};
