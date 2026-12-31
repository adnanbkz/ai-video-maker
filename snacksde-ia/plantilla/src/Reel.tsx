// Reel de ejemplo: beca de Anthropic (Claude Corps) en estilo speedy para snacksde.ia. Objeto único: una maleta que se abre;
// dentro está todo el año. Sin efectos de sonido (regla de Adnan, 2026-12-22): voz + música suave.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, random, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Abs, SANS, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import timing from "./timing.json";
import { AMBER, CYAN, GREEN, Imgs, Label, RED, Tex, V3, canvasTex, io, kf, lerp, lerp3, numTex, out, rr, rrPlane, rrShape, useAssets } from "./util";
import { MD, MH, Maleta } from "./Maleta";

export const DURATION = timing.duration;
const A = makeA(timing.words);
const T = {
  sin: A("sin"), titulo: A("titulo"), tener: A("tener"), exp: A("experiencia"), deja: A("deja"), fuera: A("fuera"),
  buscan: A("buscan"), menos: A("menos"), que: A("y", 1), anio: A("ano", 0), ong: A("ong"), montas: A("montas"), herr: A("herramientas"), jornada: A("jornada"),
  quieren: A("quieren"), mil: A("1.000"), personas: A("personas"), trampa: A("trampa"), necesitas: A("necesitas"), permiso: A("permiso"), pero: A("pero"), casa: A("casa"),
  apuntarte: A("apuntarte"), dos: A("dos", 1), gratis: A("gratis"), uno: A("uno"), otro: A("otro"), prog: A("programa"), corps: A("claude", 1), cierra: A("cierra"), irias: A("irias"), sig: A("sigueme"),
};
const FLOOR = -MH / 2 - 0.19, BASE = -MH / 2 + 0.07;

// ---------- cámara ----------
type Shot = { at: number; pos: V3; look: V3; d: number };
const SHOTS: Shot[] = [
  { at: -1, pos: [1.9, 0.55, 7.5], look: [0.1, -0.1, 0], d: 0 },
  { at: 0, pos: [0.75, 0.3, 7.1], look: [0.05, -0.1, 0], d: 3.4 },
  { at: T.tener - 0.15, pos: [-0.35, 0.2, 7.0], look: [0, -0.1, 0], d: 2.2 },
  { at: T.buscan - 0.1, pos: [0.3, 0.15, 6.6], look: [0, 0.0, 0.6], d: 1.1 },
  { at: T.menos - 0.35, pos: [0.08, 0.52, 5.3], look: [0, 0.49, 1.2], d: 1.0 },
  { at: T.que - 0.05, pos: [0.5, 0.35, 7.0], look: [0, -0.1, 0], d: 1.2 },
  { at: T.anio - 0.4, pos: [0.25, 0.25, 6.6], look: [0, 0.08, 0], d: 1.6 },
  { at: T.montas - 0.1, pos: [0.75, 0.15, 6.1], look: [0.03, 0.08, -0.2], d: 2.6 },
  { at: T.quieren - 0.15, pos: [0, 6.2, 13.8], look: [0, 0.75, 0.6], d: 1.15 },
  { at: T.personas, pos: [0.3, 6.8, 14.6], look: [0, 0.75, 0.6], d: 1.2 },
  { at: T.trampa - 0.25, pos: [1.7, 0.35, 5.6], look: [0.45, 0.0, 0.3], d: 0.85 },
  { at: T.necesitas - 0.1, pos: [0.35, 0.25, 5.8], look: [0, 0.15, 1.2], d: 0.8 },
  { at: T.permiso - 0.1, pos: [-0.08, 0.52, 5.3], look: [0, 0.49, 1.2], d: 1.2 },
  { at: T.pero - 0.1, pos: [-0.8, 0.45, 7.2], look: [0, -0.1, 0], d: 1.2 },
  { at: T.casa - 0.9, pos: [-0.25, 0.1, 5.9], look: [0, -0.3, 0], d: 1.4 },
  { at: T.apuntarte - 0.45, pos: [0.35, 0.3, 7.0], look: [0, 0.2, 0.6], d: 0.95 },
  { at: T.uno - 0.2, pos: [0.2, 0.8, 5.5], look: [0, 0.62, 0.9], d: 1.1 },
  { at: T.otro - 0.2, pos: [-0.2, -0.95, 5.4], look: [0, -1.08, 0.9], d: 0.9 },
  { at: T.prog - 0.05, pos: [0.3, 0.4, 7.0], look: [0, 0.27, 0.6], d: 1.1 },
  { at: T.cierra, pos: [-0.1, 0.36, 6.7], look: [0, 0.27, 0.6], d: 1.4 },
  { at: T.irias - 0.3, pos: [1.5, 0.9, 9.6], look: [0, 0.25, 0], d: 1.5 },
  { at: T.sig - 0.2, pos: [0.2, 0.4, 7.0], look: [0, 0.27, 0.6], d: 1.1 },
  { at: T.sig + 1.2, pos: [0.0, 0.36, 6.7], look: [0, 0.27, 0.6], d: 2.2 },
];
const HITS = [T.fuera + 0.02, T.trampa + 0.02];
const CamRig: React.FC = () => {
  const { camera, scene, gl } = useThree();
  const { t } = useT();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as any).environmentIntensity = 0.32;
  }, [gl, scene]);
  let p = SHOTS[0].pos, l = SHOTS[0].look;
  for (const s of SHOTS) if (t >= s.at && s.d) { const k = io(t, s.at, s.d); p = lerp3(p, s.pos, k); l = lerp3(l, s.look, k); }
  const sh = HITS.reduce((a, h) => a + (t > h && t < h + 0.35 ? 0.05 * (1 - (t - h) / 0.35) : 0), 0);
  camera.position.set(p[0] + Math.sin(t * 0.6) * 0.06 + Math.sin(t * 71) * sh, p[1] + Math.cos(t * 0.8) * 0.05 + Math.cos(t * 83) * sh, p[2]);
  camera.lookAt(new THREE.Vector3(...l));
  (camera as THREE.PerspectiveCamera).fov = 40;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

// ---------- 1 · billetes, cifra y título ----------
const Bills: React.FC = () => {
  const { t } = useT();
  const tex = useMemo(() => canvasTex(512, 160, (c) => {
    c.fillStyle = "#5FA777"; c.fillRect(0, 0, 512, 160); c.strokeStyle = "rgba(10,50,30,.35)"; c.lineWidth = 3;
    for (let y = 8; y < 160; y += 11) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
    c.fillStyle = "#F3E3BE"; c.fillRect(196, 0, 120, 160); c.fillStyle = "#2B5B3E"; c.font = "900 96px Inter"; c.textAlign = "center"; c.fillText("$", 256, 114);
  }), []);
  const top = useMemo(() => canvasTex(256, 128, (c) => { c.fillStyle = "#79BE8E"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#2F6E49"; c.lineWidth = 6; c.strokeRect(14, 14, 228, 100); c.fillStyle = "#F3E3BE"; c.fillRect(98, 0, 60, 128); }), []);
  const outK = (i: number) => io(t, T.tener - 0.25 + (i % 4) * 0.04, 0.35);
  if (t > T.tener + 0.6) return null;
  const items: React.ReactNode[] = [];
  let i = 0;
  for (let y = 0; y < 7; y++) for (let x = 0; x < 4; x++) for (let z = 0; z < 2; z++) {
    if (y === 6 && (x === 0 || x === 3 || z === 0)) continue;
    if (y === 5 && z === 1 && x === 3) continue;
    const r = random("b" + i), k = 1 - outK(i);
    items.push(
      <mesh key={i} position={[(-0.735 + x * 0.49 + (r - 0.5) * 0.03), BASE + (0.085 + y * 0.168) * k, -0.58 + z * 0.36 + (r - 0.5) * 0.05]} rotation={[0, (r - 0.5) * 0.12, 0]} scale={[k, k, k]} castShadow receiveShadow>
        <boxGeometry args={[0.47, 0.16, 0.32]} />
        {[tex, tex, top, top, tex, tex].map((m, j) => <meshStandardMaterial key={j} attach={`material-${j}`} map={m} roughness={0.75} />)}
      </mesh>);
    i++;
  }
  return <>{items}</>;
};
const Hook: React.FC = () => {
  const { t } = useT();
  const num = useMemo(() => numTex("85.000 $", "AL AÑO"), []);
  const dip = useMemo(() => canvasTex(900, 660, (c) => {
    c.fillStyle = "#F6ECD6"; c.fillRect(0, 0, 900, 660); c.strokeStyle = "#B08A4A"; c.lineWidth = 14; c.strokeRect(34, 34, 832, 592); c.lineWidth = 3; c.strokeRect(56, 56, 788, 548);
    c.textAlign = "center"; c.fillStyle = "#1E2A33"; c.font = "900 118px Inter"; c.fillText("TÍTULO", 450, 215); c.font = "700 50px 'JetBrains Mono'"; c.fillText("UNIVERSITARIO", 450, 295);
    c.fillStyle = "rgba(30,42,51,.25)"; c.fillRect(190, 360, 520, 12); c.fillRect(240, 396, 420, 12);
    c.fillStyle = "#C2433F"; c.beginPath(); c.arc(450, 505, 56, 0, 7); c.fill(); c.fillStyle = "#E77"; c.beginPath(); c.arc(450, 505, 36, 0, 7); c.fill();
  }), []);
  const o = 1 - out(t, T.tener - 0.35, 0.3), pop = 1 + 0.07 * Math.sin(Math.PI * clamp01((t - A("85.000")) / 0.45));
  const inn = out(t, T.sin - 0.12, 0.42), off = ease(t, T.titulo + 0.28, 0.6, (x) => x * x);
  return (
    <>
      <group scale={pop * (0.6 + 0.4 * o)} position={[0, 0.8, 0.12]}><Tex map={num} w={1.98} h={0.812} o={o} order={5} /></group>
      {inn > 0 && off < 1 ? (
        <group position={[lerp(0.02, 3.6, off), lerp(3.2, -0.55, inn) + Math.sin(off * Math.PI) * 0.6 - off * 1.4, 0.95]} rotation={[-0.08, 0.1 + off * 1.2, lerp(0.35, -0.07, inn) - off * 2.6]}>
          <mesh castShadow><boxGeometry args={[1.5, 1.1, 0.05]} /><meshStandardMaterial color="#7A5524" roughness={0.5} /></mesh>
          <Tex map={dip} w={1.44} h={1.04} pos={[0, 0, 0.03]} lit />
        </group>
      ) : null}
    </>
  );
};

// ---------- 2 · currículums que salen despedidos ----------
const YEARS = [2, 4, 6, 8, 10, 12, 15];
const CVs: React.FC = () => {
  const { t } = useT();
  const tex = useMemo(() => YEARS.map((n) => canvasTex(620, 840, (c) => {
    c.fillStyle = "#F4F6F8"; c.fillRect(0, 0, 620, 840); c.fillStyle = "#1E2A33"; c.font = "700 42px 'JetBrains Mono'"; c.fillText("CURRÍCULUM", 48, 86);
    c.fillStyle = "#C9D2DA"; c.beginPath(); c.arc(520, 80, 44, 0, 7); c.fill();
    c.fillStyle = "#1E2A33"; c.font = "900 260px Inter"; (c as any).letterSpacing = "-10px"; c.fillText(String(n), 40, 380); c.font = "800 62px Inter"; (c as any).letterSpacing = "-1px"; c.fillText("años de", 46, 470); c.fillText("experiencia", 46, 540);
    c.fillStyle = "#D5DCE3"; [610, 650, 690, 730].forEach((y, i) => c.fillRect(48, y, [520, 460, 500, 340][i], 16));
  })), []);
  if (t < T.tener - 0.2 || t > T.fuera + 1.1) return null;
  const span = (T.exp + 0.45 - T.tener) / YEARS.length;
  return <>{YEARS.map((_, i) => {
    const k = out(t, T.tener - 0.12 + i * span, 0.36), f = ease(t, T.fuera - 0.05 + (YEARS.length - 1 - i) * 0.035, 0.55, (x) => x * x);
    if (k <= 0 || f >= 1) return null;
    const r = random("cv" + i) - 0.5, s = i % 2 ? 1 : -1;
    return (
      <group key={i} position={[r * 0.18 + f * 4.2, lerp(-3.4, -0.18 + r * 0.12, k) + Math.sin(f * 2.4) * 1.1, -0.35 + i * 0.085 + (1 - k) * 1.6 + f * 0.6]} rotation={[lerp(-0.7, 0, k), f * 1.6, r * 0.22 + (1 - k) * 0.5 * s - f * 2.4]}>
        <mesh castShadow receiveShadow><boxGeometry args={[1.42, 1.92, 0.012]} /><meshStandardMaterial color="#DDE3E8" roughness={0.8} /></mesh>
        <Tex map={tex[i]} w={1.4} h={1.9} pos={[0, 0, 0.008]} lit />
      </group>);
  })}</>;
};

// ---------- pantallas con capturas reales ----------
type Rect = [number, number, number, number];
const useScreen = (img: HTMLImageElement, sy: number, sh: number, rects: Rect[], dark = 0.66) => useMemo(() => {
  const map = canvasTex(1080, sh, (c) => { c.fillStyle = "#F9F8F4"; c.fillRect(0, 0, 1080, sh); c.drawImage(img, 0, sy, 1080, sh, 0, 0, 1080, sh); });
  const hi = canvasTex(1080, sh, (c) => {
    c.fillStyle = `rgba(6,18,26,${dark})`; c.fillRect(0, 0, 1080, sh);
    rects.forEach(([x, y, w, h]) => { c.clearRect(x - 12, y - sy - 8, w + 24, h + 16); });
    rects.forEach(([x, y, w, h]) => {
      const X = x - 12, Y = y - sy - 8, W = w + 24, H = h + 16;
      c.fillStyle = "rgba(255,181,71,.28)"; c.fillRect(X, Y, W, H); c.strokeStyle = "#E88F0C"; c.lineWidth = 5; c.strokeRect(X, Y, W, H);
      [[X, Y], [X + W, Y], [X, Y + H], [X + W, Y + H]].forEach(([a, b]) => { c.fillStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.arc(a, b, 8, 0, 7); c.fill(); c.stroke(); });
    });
  });
  return { map, hi };
}, [img]);
const Screen: React.FC<{ s: { map: THREE.Texture; hi: THREE.Texture }; w: number; h: number; hi: number; r?: number; dim?: number }> = ({ s, w, h, hi, r = 0.1, dim = 0 }) => {
  const g = useMemo(() => { const e = new THREE.ExtrudeGeometry(rrShape(w + 0.06, h + 0.06, r + 0.03), { depth: 0.07, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 12 }); e.translate(0, 0, -0.035); return e; }, [w, h, r]);
  const bk = useMemo(() => canvasTex(4, 4, (c) => { c.fillStyle = "#07161F"; c.fillRect(0, 0, 4, 4); }), []);
  return (
    <group>
      <mesh geometry={g} castShadow><meshStandardMaterial color="#11161C" metalness={0.65} roughness={0.3} /></mesh>
      <Tex map={s.map} w={w} h={h} r={r} pos={[0, 0, 0.064]} />
      <Tex map={s.hi} w={w} h={h} r={r} pos={[0, 0, 0.068]} o={hi} />
      <Tex map={bk} w={w} h={h} r={r} pos={[0, 0, 0.072]} o={dim} />
    </group>
  );
};
const Phones: React.FC<{ im: Imgs }> = ({ im }) => {
  const { t } = useT();
  const dos = useScreen(im["cc_dos.png"], 200, 1500, [[377, 761, 498, 40], [64, 810, 167, 40]]);
  const per = useScreen(im["cc_perm.png"], 200, 1500, [[64, 760, 427, 40]]);
  // la línea resaltada queda en y ≈ +0.23 (pantalla de 1,55 × 2,15)
  const a = out(t, T.buscan - 0.15, 0.6) * (1 - io(t, T.que - 0.05, 0.45)), b = out(t, T.necesitas - 0.1, 0.55) * (1 - io(t, T.pero - 0.15, 0.4));
  return (
    <>
      {a > 0.01 ? <group position={[0, lerp(-1.1, 0, a), lerp(-0.4, 1.2, a)]} rotation={[lerp(-0.6, 0, a), lerp(0.7, 0.05, a), 0]} scale={lerp(0.05, 1, a)}><Screen s={dos} w={1.55} h={2.153} hi={out(t, T.menos - 0.1, 0.35)} /></group> : null}
      {b > 0.01 ? <group position={[0, lerp(-3.3, 0, b), 1.25]} rotation={[lerp(-0.5, 0, b), lerp(-0.5, -0.04, b), 0]}><Screen s={per} w={1.55} h={2.153} hi={out(t, T.permiso, 0.35)} /></group> : null}
    </>
  );
};

// ---------- 3 · la ONG por dentro ----------
const FW = 1.16, FH = 0.54, FD = 0.58;
const Ong: React.FC = () => {
  const { t } = useT();
  const fac = useMemo(() => canvasTex(580, 270, (c) => {
    c.fillStyle = "#D9DEE3"; c.fillRect(0, 0, 580, 270); c.fillStyle = "#B4BDC6"; c.fillRect(0, 252, 580, 18);
    for (let i = 0; i < 4; i++) { c.fillStyle = "#FFD68A"; c.fillRect(46 + i * 128, 62, 96, 130); c.fillStyle = "#8C99A5"; c.fillRect(91 + i * 128, 62, 6, 130); c.fillRect(46 + i * 128, 124, 96, 6); }
  }), []);
  const sign = useMemo(() => canvasTex(512, 200, (c) => { c.fillStyle = "#11303F"; c.fillRect(0, 0, 512, 200); c.fillStyle = "#fff"; c.font = "900 150px Inter"; c.textAlign = "center"; c.fillText("ONG", 256, 153); }), []);
  const month = useMemo(() => [...Array(12)].map((_, i) => canvasTex(128, 128, (c) => { c.fillStyle = "#F6ECD6"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#D9822B"; c.fillRect(0, 0, 128, 26); c.fillStyle = "#1E2A33"; c.font = "900 74px Inter"; c.textAlign = "center"; c.fillText(String(i + 1), 64, 104); })), []);
  const face = useMemo(() => canvasTex(256, 256, (c) => { c.fillStyle = "#F4F6F8"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#1E2A33"; for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate((i * Math.PI) / 6); c.fillRect(-4, -112, 8, 22); c.restore(); } }), []);
  if (t < T.que || t > T.quieren + 2) return null;
  const grow = out(t, T.que + 0.05, 0.9), shrink = 1 - io(t, T.trampa - 0.6, 0.4), ex = io(t, T.montas - 0.05, 0.8), g = grow * shrink;
  if (g < 0.01) return null;
  const n = 0.21 * ex, open = (i: number) => io(t, T.montas + i * 0.1, 0.55) * 1.95;
  const lap = (i: number) => out(t, T.herr + i * 0.26, 0.3);
  const L = ["DATOS", "CORREOS", "INFORMES"], ck = out(t, T.jornada - 0.15, 0.4);
  return (
    <group position={[0, BASE, -0.42]} scale={[g, g, g]}>
      <group position={[lerp(0, -0.36, ex), 0, 0]}>
        {[0, 1, 2].map((i) => {
          const y = i * (FH + n), on = lap(i);
          return (
            <group key={i} position={[0, y, 0]}>
              <mesh position={[0, 0.02, 0]} castShadow receiveShadow><boxGeometry args={[FW, 0.04, FD]} /><meshStandardMaterial color="#C3CAD1" roughness={0.7} /></mesh>
              <mesh position={[0, FH / 2, -FD / 2]} receiveShadow><boxGeometry args={[FW, FH, 0.03]} /><meshStandardMaterial color="#8FA3B0" roughness={0.85} /></mesh>
              {[-1, 1].map((s) => <mesh key={s} position={[(s * FW) / 2, FH / 2, 0]} castShadow><boxGeometry args={[0.03, FH, FD]} /><meshStandardMaterial color="#D9DEE3" roughness={0.7} /></mesh>)}
              {/* mesa y portátil */}
              <mesh position={[0, 0.17, -0.02]} castShadow><boxGeometry args={[0.8, 0.03, 0.3]} /><meshStandardMaterial color="#B9793A" roughness={0.6} /></mesh>
              {[-0.36, 0.36].map((x) => <mesh key={x} position={[x, 0.09, -0.02]}><boxGeometry args={[0.03, 0.15, 0.26]} /><meshStandardMaterial color="#6B4a26" /></mesh>)}
              <mesh position={[0.02, 0.195, 0.05]}><boxGeometry args={[0.3, 0.015, 0.19]} /><meshStandardMaterial color="#AEB6C0" metalness={0.6} roughness={0.3} /></mesh>
              <group position={[0.02, 0.2, -0.045]} rotation={[-0.2 + (1 - on) * 1.6, 0, 0]}><mesh position={[0, 0.1, 0]}><boxGeometry args={[0.3, 0.2, 0.012]} /><meshStandardMaterial color="#AEB6C0" metalness={0.6} roughness={0.3} /></mesh><mesh position={[0, 0.1, 0.008]}><planeGeometry args={[0.27, 0.17]} /><meshBasicMaterial color={AMBER} transparent opacity={on} /></mesh></group>
              {on > 0.05 ? <pointLight position={[0.02, 0.32, 0.12]} color={AMBER} intensity={0.35 * on} distance={0.9} /> : null}
              {/* fachada con bisagra, como la maleta */}
              <group position={[-FW / 2, FH / 2, FD / 2 + 0.01]} rotation={[0, -open(i), 0]}>
                <mesh position={[FW / 2, 0, 0]} castShadow><boxGeometry args={[FW, FH, 0.025]} /><meshStandardMaterial color="#D9DEE3" roughness={0.7} /></mesh>
                <Tex map={fac} w={FW} h={FH} pos={[FW / 2, 0, 0.0135]} />
              </group>
              <Label txt={L[i]} anchor={[0.17, 0.3, 0.1]} at={[0.72, 0.36, 0.34]} k={clamp01((t - T.herr - 0.08 - i * 0.26) / 0.4) * (1 - io(t, T.quieren - 0.3, 0.2))} size={0.088} />
            </group>);
        })}
        <mesh position={[0, 3 * (FH + n) - n + 0.02, 0]} castShadow><boxGeometry args={[FW + 0.06, 0.05, FD + 0.06]} /><meshStandardMaterial color="#8C99A5" roughness={0.6} /></mesh>
        <group position={[0, 3 * (FH + n) - n + 0.19, 0.1]} scale={out(t, T.ong - 0.15, 0.35)}><mesh castShadow><boxGeometry args={[0.76, 0.3, 0.05]} /><meshStandardMaterial color="#11303F" /></mesh><Tex map={sign} w={0.74} h={0.289} pos={[0, 0, 0.027]} /></group>
      </group>
      {/* doce meses */}
      {month.map((m, i) => {
        const k = out(t, T.anio + i * 0.055, 0.25) * (1 - io(t, T.montas - 0.2 + i * 0.012, 0.25));
        return k > 0.01 ? <group key={i} position={[-0.75 + (i % 6) * 0.3, 2.66 - Math.floor(i / 6) * 0.3, 0.1]} rotation={[(1 - k) * 1.5, 0, 0]} scale={k}><Tex map={m} w={0.25} h={0.25} r={0.03} /></group> : null;
      })}
      {/* reloj: jornada completa */}
      {ck > 0.01 ? (
        <group position={[0.68, 2.28, 0.15]} scale={ck}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.25, 0.25, 0.05, 40]} /><meshStandardMaterial color="#20262E" metalness={0.5} roughness={0.3} /></mesh>
          <Tex map={face} w={0.44} h={0.44} r={0.219} pos={[0, 0, 0.028]} />
          {[[0.15, 0.016, 12], [0.1, 0.024, 1]].map(([len, w, sp], i) => { const a = -(9 + 8 * io(t, T.jornada, 0.95)) * (Math.PI / 6) * sp; return <group key={i} rotation={[0, 0, a]} position={[0, 0, 0.034 + i * 0.003]}><mesh position={[0, len / 2, 0]}><planeGeometry args={[w, len]} /><meshBasicMaterial color={i ? "#1E2A33" : "#D9822B"} side={THREE.DoubleSide} /></mesh></group>; })}
        </group>
      ) : null}
    </group>
  );
};

// ---------- 4 · mil personas alrededor ----------
const PEOPLE = (() => {
  const p: { x: number; z: number; d: number; c: number }[] = [];
  for (let i = -26; i <= 26; i++) for (let j = -34; j <= 30; j++) {
    const x = i * 0.36 + (j % 2) * 0.18, z = j * 0.36;
    if (Math.abs(x) < 1.75 && z > -1.6 && z < 0.9) continue;
    if (x < -1 && x > -3 && z > -1 && z < 2.2) continue; // hueco de la tapa abierta
    const d = Math.hypot(x * 1.75, z - 1.2);
    p.push({ x: x + (random(`x${i}${j}`) - 0.5) * 0.1, z: z + (random(`z${i}${j}`) - 0.5) * 0.1, d, c: random(`c${i}${j}`) });
  }
  return p.sort((a, b) => a.d - b.d).slice(0, 1000);
})();
const People: React.FC = () => {
  const { t } = useT();
  const { body, head } = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.55 });
    const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.085, 0.16, 6, 14), m, 1000), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.072, 16, 12), m, 1000);
    const cols = ["#8FA9B8", "#6E8C9E", "#B9C8D2", "#54788C", AMBER];
    PEOPLE.forEach((p, i) => { const c = new THREE.Color(cols[Math.floor(p.c * 4.6)]); body.setColorAt(i, c); head.setColorAt(i, c); });
    body.frustumCulled = head.frustumCulled = false; body.castShadow = true;
    return { body, head };
  }, []);
  const val = Math.round(1000 * io(t, T.quieren + 0.05, T.mil + 0.05 - T.quieren));
  const num = useMemo(() => numTex(val >= 1000 ? "1.000" : String(val), "PERSONAS"), [val]);
  if (t < T.quieren - 0.1 || t > T.trampa + 0.5) return null;
  const m = new THREE.Matrix4(), max = PEOPLE[999].d, q = new THREE.Quaternion();
  PEOPLE.forEach((p, i) => {
    const s = out(t, T.quieren - 0.05 + (p.d / max) * 0.75, 0.35) * (1 - io(t, T.trampa - 0.45 + (1 - p.d / max) * 0.15, 0.3));
    m.compose(new THREE.Vector3(p.x, FLOOR + 0.17 * s, p.z), q, new THREE.Vector3(s + 1e-4, s + 1e-4, s + 1e-4)); body.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(p.x, FLOOR + 0.42 * s, p.z), q, new THREE.Vector3(s + 1e-4, s + 1e-4, s + 1e-4)); head.setMatrixAt(i, m);
  });
  body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
  const o = out(t, T.quieren + 0.62, 0.25) * (1 - out(t, T.trampa - 0.4, 0.25));
  return <><primitive object={body} /><primitive object={head} /><Tex map={num} w={3.7} h={1.518} pos={[0, 2.62, 0]} o={o} front /></>;
};

// ---------- 5 · la casa y los dos cursos ----------
const House: React.FC = () => {
  const { t } = useT();
  const roof = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.82, 0); s.lineTo(0.82, 0); s.lineTo(0, 0.66); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.72, bevelEnabled: false }); }, []);
  const k = out(t, T.pero + 0.25, 0.65) * (1 - io(t, T.apuntarte - 0.05, 0.45));
  if (k < 0.01) return null;
  const on = (d: number) => out(t, T.casa - 0.75 + d, 0.25);
  const Win: React.FC<{ x: number; y: number; d: number }> = ({ x, y, d }) => (
    <group position={[x, y, 0.315]}><mesh><boxGeometry args={[0.3, 0.3, 0.02]} /><meshStandardMaterial color="#F4F6F8" /></mesh><mesh position={[0, 0, 0.012]}><planeGeometry args={[0.24, 0.24]} /><meshBasicMaterial color={new THREE.Color("#1C3442").lerp(new THREE.Color("#FFD27A"), on(d))} /></mesh><mesh position={[0, 0, 0.014]}><planeGeometry args={[0.02, 0.24]} /><meshBasicMaterial color="#F4F6F8" /></mesh></group>
  );
  return (
    <group position={[0, BASE, -0.4]} scale={k * 1.15} rotation={[0, (1 - k) * 1.2 - 0.12, 0]}>
      <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[1.62, 0.06, 0.74]} /><meshStandardMaterial color="#3F7F63" roughness={0.9} /></mesh>
      <mesh position={[0, 0.51, 0]} castShadow receiveShadow><boxGeometry args={[1.34, 0.9, 0.62]} /><meshStandardMaterial color="#E9E2D4" roughness={0.75} /></mesh>
      <mesh geometry={roof} position={[0, 0.95, -0.36]} castShadow><meshStandardMaterial color="#C8673A" roughness={0.65} /></mesh>
      <mesh position={[0.45, 1.42, 0]} castShadow><boxGeometry args={[0.16, 0.42, 0.16]} /><meshStandardMaterial color="#A5512B" roughness={0.7} /></mesh>
      <mesh position={[0, 0.31, 0.32]}><boxGeometry args={[0.28, 0.5, 0.03]} /><meshStandardMaterial color="#275A72" roughness={0.5} /></mesh>
      <mesh position={[0.09, 0.31, 0.345]}><sphereGeometry args={[0.02, 12, 12]} /><meshStandardMaterial color={AMBER} metalness={0.7} roughness={0.3} /></mesh>
      <Win x={-0.42} y={0.55} d={0} /><Win x={0.42} y={0.55} d={0.18} /><group scale={0.9}><Win x={0} y={1.33} d={0.36} /></group>
      <pointLight position={[0, 0.6, 0.75]} color="#FFD27A" intensity={0.9 * on(0.2)} distance={2} />
    </group>
  );
};
const Courses: React.FC<{ im: Imgs }> = ({ im }) => {
  const { t } = useT();
  const f = useScreen(im["cu_flu.png"], 0, 830, [[32, 258, 311, 80]], 0), c = useScreen(im["cu_101.png"], 0, 830, [[45, 500, 200, 45]], 0);
  const back = io(t, T.prog - 0.1, 0.5);
  const P = (i: number, s: any, y: number, at: number, hi: number, dim: number) => {
    const k = out(t, at, 0.6) * (1 - back);
    return k > 0.01 ? (
      <group position={[0, lerp(-0.7, y, k), lerp(-0.45, 0.9, k)]} rotation={[lerp(-1.1, 0, k), lerp(i ? 0.8 : -0.8, i ? 0.07 : -0.07, k), 0]} scale={lerp(0.05, 1, k)}><Screen s={s} w={1.86} h={1.43} hi={hi} dim={dim} r={0.07} /></group>
    ) : null;
  };
  return <>{P(0, f, 0.74, T.dos - 0.75, out(t, T.uno + 0.1, 0.3) * (1 - out(t, T.otro - 0.1, 0.3)), 0.68 * out(t, T.otro - 0.15, 0.35))}{P(1, c, -0.86, T.dos - 0.45, out(t, T.gratis - 0.05, 0.3) * (1 - out(t, T.uno - 0.2, 0.3)), 0.68 * out(t, T.uno - 0.15, 0.35) * (1 - out(t, T.otro - 0.15, 0.35)))}</>;
};

// ---------- 6 · etiqueta de equipaje ----------
const TW = 1.62, TH = 2.3;
const tagTex = (draw: (c: CanvasRenderingContext2D) => void) => canvasTex(810, 1150, (c) => {
  c.fillStyle = "#F6ECD6"; c.fillRect(0, 0, 810, 1150); c.strokeStyle = "rgba(30,42,51,.18)"; c.lineWidth = 5; rr(c, 34, 34, 742, 1082, 70); c.stroke();
  c.fillStyle = "#0E2530"; c.beginPath(); c.arc(405, 112, 40, 0, 7); c.fill(); c.strokeStyle = "#B08A4A"; c.lineWidth = 14; c.stroke(); c.textAlign = "center"; draw(c);
});
const Tag: React.FC<{ im: Imgs }> = ({ im }) => {
  const { t } = useT();
  const tx = useMemo(() => {
    const mono = (c: CanvasRenderingContext2D, s: string, y: number, z = 42) => { c.font = `700 ${z}px 'JetBrains Mono'`; (c as any).letterSpacing = "5px"; c.fillStyle = "#6B6250"; c.fillText(s, 405, y); (c as any).letterSpacing = "-4px"; };
    const btn = (on: boolean) => tagTex((c) => {
      c.drawImage(im["logo.png"], 225, 205, 360, 360); c.fillStyle = "#1E2A33"; (c as any).letterSpacing = "-3px"; c.font = "900 104px Inter"; c.fillText("snacksde.ia", 405, 710);
      c.fillStyle = on ? "#DDD0B2" : "#D9760F"; rr(c, 130, 815, 550, 150, 34); c.fill(); c.fillStyle = on ? "#1E2A33" : "#fff"; c.font = "800 74px Inter"; (c as any).letterSpacing = "-1px"; c.fillText(on ? "Siguiendo" : "Seguir", 405, 916);
    });
    return {
      a: tagTex((c) => { mono(c, "EL PROGRAMA", 255); c.drawImage(im["claude.svg"], 255, 310, 300, 300); c.fillStyle = "#1E2A33"; c.font = "900 170px Inter"; c.fillText("Claude", 405, 800); c.fillText("Corps", 405, 965); }),
      b: tagTex((c) => { mono(c, "CIERRA EL", 270, 50); c.fillStyle = "#C2433F"; c.font = "900 460px Inter"; c.fillText("28", 390, 700); c.fillStyle = "#1E2A33"; c.font = "900 140px Inter"; c.fillText("febrero", 405, 870); mono(c, "2027", 985, 70); }),
      s: btn(false), s2: btn(true),
    };
  }, [im]);
  const body = useMemo(() => new RoundedBoxGeometry(TW, TH, 0.05, 6, 0.024), []);
  const face = useMemo(() => rrPlane(TW - 0.04, TH - 0.04, 0.14), []);
  const strap = useMemo(() => new THREE.MeshStandardMaterial({ color: "#20262E", roughness: 0.6 }), []);
  const inn = out(t, T.prog + 0.1, 0.65);
  if (inn <= 0) return null;
  const rot = kf(t, 0, [[T.cierra - 0.2, 0.6, Math.PI], [T.sig - 0.15, 0.7, Math.PI * 2]]);
  const far = io(t, T.irias - 0.35, 0.9) * (1 - io(t, T.sig - 0.25, 0.8));
  const follow = t > T.sig + 1.35, press = 1 - 0.04 * Math.sin(Math.PI * clamp01((t - T.sig - 1.2) / 0.3));
  const front = t > T.sig ? (follow ? tx.s2 : tx.s) : tx.a;
  const swing = 0.16 * Math.exp(-(t - T.prog - 0.4) * 1.1) * Math.sin((t - T.prog) * 5) + 0.025 * Math.sin(t * 1.6);
  const hand: V3 = [0, MH / 2 + 0.1, -0.1];
  const top: V3 = lerp3([0, 0.98, 1.25], [0.6, 1.28, 0.5], far), sc = lerp(0.87, 0.4, far) * press;
  const p0 = new THREE.Vector3(...hand), p1 = new THREE.Vector3(...lerp3([0, 3.6, 1.6], top, inn));
  const len = p0.distanceTo(p1);
  return (
    <>
      <mesh material={strap} position={p0.clone().add(p1).multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize())}><cylinderGeometry args={[0.022, 0.022, len, 10]} /></mesh>
      <group position={p1} rotation={[0, 0, swing]} scale={sc}>
        <group position={[0, -TH / 2 + 0.2, 0]} rotation={[0, rot, 0]}>
          <mesh geometry={body} castShadow><meshStandardMaterial color="#E6D8B8" roughness={0.6} /></mesh>
          <mesh geometry={face} position={[0, 0, 0.0265]}><meshBasicMaterial map={front} key={front.uuid} color="#EDEDED" toneMapped={false} /></mesh>
          <mesh geometry={face} position={[0, 0, -0.0265]} rotation={[0, Math.PI, 0]}><meshBasicMaterial map={tx.b} color="#EDEDED" toneMapped={false} /></mesh>
        </group>
      </group>
    </>
  );
};

// ---------- mundo ----------
const Stage: React.FC = () => {
  const { t } = useT();
  const fl = useMemo(() => { const x = canvasTex(1024, 1024, (c) => { c.fillStyle = "#12303F"; c.fillRect(0, 0, 1024, 1024); c.strokeStyle = "rgba(160,215,235,.09)"; c.lineWidth = 3; for (let i = 0; i <= 1024; i += 128) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); } }); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(7, 7); return x; }, []);
  const win = useMemo(() => canvasTex(2048, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#0A1A24"); g.addColorStop(0.5, "#12384B"); g.addColorStop(0.76, "#1F5C73"); g.addColorStop(0.8, "#0D2530"); g.addColorStop(1, "#0A1A24"); c.fillStyle = g; c.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,205,130,${0.15 + random("l" + i) * 0.45})`; c.beginPath(); c.arc(random("a" + i) * 2048, 800 + random("b" + i) * 26, 3 + random("r" + i) * 4, 0, 7); c.fill(); }
    c.fillStyle = "#08151D"; for (let x = 0; x < 2048; x += 256) c.fillRect(x, 0, 26, 1024); c.fillRect(0, 330, 2048, 16);
  }), []);
  const sh = useMemo(() => canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), []);
  const run = 0.25 + 0.75 * io(t, T.irias - 0.4, 0.8);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial map={fl} roughness={0.95} envMapIntensity={0.3} /></mesh>
      <Tex map={sh} w={4.4} h={3.2} pos={[0, FLOOR + 0.01, -0.3]} rot={[-Math.PI / 2, 0, 0]} />
      <Tex map={win} w={34} h={17} pos={[0, 2.6, -13]} />
      {[...Array(9)].map((_, i) => [-2.3, 2.3].map((x) => { const b = run * (0.55 + 0.45 * Math.sin(t * 5 - i * 0.8)); return <mesh key={`${i}${x}`} position={[x * (1 + i * 0.03), FLOOR + 0.04, 1.5 - i * 1.5]}><sphereGeometry args={[0.045, 12, 12]} /><meshBasicMaterial color={AMBER} transparent opacity={clamp01(b)} /></mesh>; }))}
    </>
  );
};
const World: React.FC<{ im: Imgs }> = ({ im }) => {
  const { t } = useT();
  const door = kf(t, 1.45, [[0, 1.1, 2.25], [T.trampa - 0.22, 0.24, 0], [T.pero - 0.05, 0.75, 2.25], [T.prog - 0.05, 0.6, 0]]);
  // la luz cuenta: el rechazo y la trampa enfrían; la casa enciende
  const bad = Math.max(io(t, T.deja - 0.1, 0.3) * (1 - io(t, T.buscan, 0.5)), io(t, T.trampa - 0.3, 0.35) * (1 - io(t, T.pero, 0.5)));
  const warm = new THREE.Color("#FFD9A0"), glow = "#" + warm.clone().lerp(new THREE.Color(RED), bad).getHexString();
  const green = t > T.pero - 0.05, ledI = clamp01(io(t, T.trampa, 0.1)) * (green ? 1 : 0.7 + 0.3 * Math.sin(t * 9));
  const roll = io(t, T.irias - 0.2, 1.0) * (1 - io(t, T.sig - 0.25, 0.8));
  return (
    <>
      <color attach="background" args={["#0A1A24"]} />
      <fog attach="fog" args={["#0A1A24", 11, 30]} />
      <ambientLight intensity={0.4 - 0.15 * bad} />
      <directionalLight position={[3, 6, 6]} intensity={1.7 - 0.75 * bad} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <directionalLight position={[-4, 2.5, -3]} intensity={1.5} color={CYAN} />
      <directionalLight position={[4, 3, -4]} intensity={0.7} color="#7FB8D6" />
      <CamRig />
      <Stage />
      <group rotation={[0, -0.28 * roll, 0]} position={[0, 0, -0.5 * roll]}>
        <Maleta open={door} led={green ? GREEN : RED} ledI={t < T.trampa ? 0 : t > T.prog + 0.8 ? 0.5 : ledI} handle={roll} glow={glow} glowI={(0.9 + 0.25 * bad) * clamp01(door / 0.8)}>
          <Bills /><Hook /><CVs /><Ong /><House />
        </Maleta>
        <Tag im={im} />
      </group>
      <Phones im={im} />
      <Courses im={im} />
      <People />
    </>
  );
};

// ---------- subtítulos (speedy) ----------
const KEY: Record<string, string> = { "85.000": AMBER, titulo: AMBER, fuera: RED, menos: AMBER, dos: AMBER, ong: AMBER, ia: AMBER, "1.000": AMBER, trampa: RED, permiso: RED, casa: GREEN, gratis: GREEN, corps: AMBER, "28": AMBER, febrero: AMBER, "snacksde.ia": AMBER };
const W = timing.words;
const chunks = (() => {
  const o: (typeof W)[] = []; let cur: typeof W = [];
  W.forEach((w) => { if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 22) { o.push(cur); cur = []; } cur.push(w); if (/[.?,]$/.test(w.w)) { o.push(cur); cur = []; } });
  if (cur.length) o.push(cur);
  return o;
})();
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? 1e9) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  const fr = Math.round(t * 30), v = 3 + (fr % 3);
  // banda que cambia en cada fotograma: obliga a Chromium a repintar todo el subtítulo (si no, quedan restos de la frase anterior)
  return (
    <Abs key={fr} style={{ top: 200, left: 0, width: 1080, height: 260, background: `rgba(4,12,18,${v / 255})` }}>
    <Abs style={{ top: 92, left: 60, width: 960, display: "flex", justifyContent: "center", columnGap: 15 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < c[k + 1].start - 0.03, key = KEY[norm(w.w)];
        return (
          <span key={k} style={{ position: "relative", fontFamily: SANS, fontWeight: curr || key ? 800 : 600, fontSize: 58, letterSpacing: -0.5, color: curr || key ? "#fff" : "rgba(238,243,250,.84)", padding: key ? "0 11px" : 0, background: key ? `${key}38` : "transparent", outline: key ? `2.5px solid ${key}` : "none", transform: `scale(${0.9 + 0.1 * ease(t, w.start - 0.05, 0.12)})`, textShadow: "0 3px 14px rgba(0,0,0,.95), 0 0 22px rgba(4,12,18,.9), 0 0 4px rgba(0,0,0,.8)", whiteSpace: "nowrap" }}>
            {w.w.replace(/[,:;¡!]+/g, "").replace(/\.+$/, "")}
            {key ? [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].map(([x, y]) => <div key={x + y} style={{ position: "absolute", [x]: -7, [y]: -7, width: 11, height: 11, borderRadius: 6, background: "#fff", border: `2.5px solid ${key}` } as React.CSSProperties} />) : null}
          </span>);
      })}
    </Abs>
    </Abs>
  );
};
export const Reel: React.FC = () => {
  const { t, frame } = useT();
  const im = useAssets();
  const fl = HITS.reduce((a, s) => Math.max(a, 1 - Math.abs(t - s) / 0.12), 0);
  return (
    <AbsoluteFill style={{ background: "#0A1A24", overflow: "hidden" }}>
      {im ? <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.18 }} camera={{ position: [0, 0, 8], fov: 40 }}><World im={im} /></ThreeCanvas> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.07, mixBlendMode: "overlay" }}><div style={{ position: "absolute", inset: -512, backgroundImage: `url(${staticFile("TEMA/grano.png")})`, transform: `translate(${Math.floor(random("gx" + frame) * 500)}px,${Math.floor(random("gy" + frame) * 500)}px)` }} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,12,18,.86) 0%, rgba(4,12,18,.55) 17%, rgba(4,12,18,0) 27%, rgba(0,0,0,0) 72%, rgba(0,0,0,.55) 100%)" }} />
      <Abs style={{ left: 44, top: 1476, fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.42)" }}>Ilustración</Abs>
      <Abs style={{ right: 44, top: 1470, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,.6)" }}>snacksde.ia</Abs>
      <Captions />
      {fl > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${fl * 0.1})` }} /> : null}
      <Audio src={staticFile("TEMA/mezcla.wav")} />
      <Img src={staticFile("TEMA/logo.png")} style={{ display: "none" }} />
    </AbsoluteFill>
  );
};
