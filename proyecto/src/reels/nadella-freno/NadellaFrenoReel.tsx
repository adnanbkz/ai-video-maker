// Reel speedy 3D: Satya Nadella pide un freno de emergencia para los agentes de IA (2026-12-31). Voz: Emilio.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { GLB, useGLB } from "../../kit/glb";
import { CamFn, CamRig, Captions, Card, Env, Glow, Labels, Lb, Over, V3, Wd, back, canvasTex, io, keyed, lerp, out, rnd, useImgs } from "../../kit/speedy3d";
import { Motes, Ring, Sc, Tile, camKeys, txt, useCanvas } from "../../kit/escenas3d";
import timingJson from "./timing.json";

const timing = timingJson as { duration: number; words: Wd[] };
export const DURATION = timing.duration + 1.0;
const A = makeA(timing.words), L = (n: number) => timing.words.find((w) => w.line === n)!.start;
const BLUE = "#4DA3FF", GREEN = "#3DDC97", RED = "#FF4B55", AMBER = "#FFC23D", BG = "#0A1A24";
const T = { freno: A("freno"), ia: A("ia"), satya: L(1), dice: L(2), riesgo: A("riesgo"), porque: L(3), todo: A("todo"), equi: A("equivocar"), hack: A("hackear"), pide: L(4), id: L(5), solo: L(6), tarea: A("tarea"), reg: L(7), fr2: L(8), tirar: A("tirar"), mira: L(9), vende: A("vende"), pues: L(10), duda: A("duda"), cuantas: L(11), cumple: A("cumple"), manda: L(12), sigue: L(13), fin: timing.duration + 2 };
const CK = camKeys([T.satya, T.dice, T.porque, T.pide, T.id, T.solo, T.reg, T.fr2, T.mira, T.pues, T.cuantas, T.manda, T.sigue]);
const HITS = [T.ia, T.hack, T.tirar, T.sigue + 0.5];
const cam: CamFn = (t) => { const k = keyed(CK, t), h = HITS.find((x) => t > x && t < x + 0.35), sh = h === undefined ? 0 : (1 - (t - h) / 0.35) * 0.06; return { p: [k[0] + Math.sin(t * 0.7) * 0.12 + Math.sin(t * 83) * sh, k[1] + Math.cos(t * 0.9) * 0.07 + Math.cos(t * 71) * sh, k[2]], l: [k[3], k[4], k[5]] }; };

type Gl = Record<string, THREE.Group>;
const FILES = ["stop", "police", "badge", "rack", "ledger"];
/** golpe del botón: baja y rebota */
const press = (t: number, at: number) => { const k = (t - at) / 0.32; return k < -0.4 || k > 1 ? 0 : k < 0 ? (k + 0.4) / 0.4 : 1 - k; };
const Stop: React.FC<{ g: Gl; s?: number; p?: V3; at?: number; spin?: number }> = ({ g, s = 3, p = [0, 0, 0], at = -9, spin = 0.35 }) => {
  const { t } = useT(), k = press(t, at), stopTx = useCanvas(840, 360, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 840, 360); txt(c, "STOP", 420, 300, 240, "#14181C", 900); });
  return <group position={[p[0], p[1] - k * 0.12, p[2]]} rotation={[0.72, Math.PI / 2 + Math.sin(t * 1.1) * spin, 0]} scale={[1 + k * 0.05, 1 - k * 0.14, 1 + k * 0.05]}><GLB scene={g.stop} size={s} tweak={stopTw} /><mesh position={[-0.352 * s, 0.058 * s, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}><planeGeometry args={[0.42 * s, 0.18 * s]} /><meshStandardMaterial map={stopTx} color="#C9CCCF" roughness={0.6} polygonOffset polygonOffsetFactor={-4} /></mesh></group>;
};
const stopTw = (m: THREE.Mesh) => { const x = m.material as THREE.MeshStandardMaterial; x.envMapIntensity = 0.4; x.color.multiplyScalar(0.72); };
const Bot: React.FC<{ g: Gl; s?: number; p?: V3; ry?: number; mood?: string; shake?: number; tilt?: number }> = ({ g, s = 2.4, p = [0, 0, 0], ry = 0, mood, shake = 0, tilt = 0 }) => {
  const { t } = useT();
  return <group position={[p[0] + Math.sin(t * 47) * 0.05 * shake, p[1] + Math.abs(Math.sin(t * 4 + p[0])) * 0.06, p[2]]} rotation={[0, ry + 0.35 + Math.sin(t * 1.7 + p[0]) * 0.18, tilt + Math.sin(t * 39) * 0.04 * shake]}><GLB scene={g.police} size={s} />{mood ? <><Glow c={mood} p={[0, s * 0.33, 0.2]} s={s * 0.9} o={0.75} /><pointLight position={[0, s * 0.3, s * 0.6]} intensity={9} color={mood} distance={4} /></> : null}</group>;
};
const Num: React.FC<{ n: string; at: number; p: V3; c: string; s?: number }> = ({ n, at, p, c, s = 1 }) => {
  const { t } = useT(), k = back(t, at, 0.35); const m = useCanvas(256, 256, (x) => { x.fillStyle = c; x.beginPath(); x.arc(128, 128, 122, 0, 7); x.fill(); txt(x, n, 128, 190, 180, "#06131B", 900); }, [n, c]);
  return k < 0.01 ? null : <sprite position={p} scale={[s * k, s * k, 1]}><spriteMaterial map={m} toneMapped={false} /></sprite>;
};

const World: React.FC<{ g: Gl; im: Record<string, HTMLImageElement> }> = ({ g, im }) => {
  const { t } = useT();
  const bdTweak = useMemo(() => (m: THREE.Mesh) => { const x = m.material as THREE.MeshStandardMaterial; x.color = new THREE.Color("#2A6CC4"); x.roughness = 0.5; }, []);
  const idTex = useMemo(() => canvasTex(640, 860, (c) => { c.fillStyle = "#F3F6F9"; c.beginPath(); c.roundRect(0, 0, 640, 860, 36); c.fill(); c.fillStyle = "#2F6FE4"; c.fillRect(0, 60, 640, 130); txt(c, "AGENTE 07", 320, 152, 78, "#fff"); c.fillStyle = "#20323F"; c.beginPath(); c.roundRect(150, 230, 340, 330, 24); c.fill(); c.drawImage(im["nadella-freno/bot.png"], 160, 235, 320, 320); txt(c, "IDENTIDAD", 320, 645, 62, "#1A1E26"); txt(c, "propia", 320, 712, 56, "#2F6FE4"); c.fillStyle = "#1A1E26"; for (let i = 0; i < 46; i++) if (rnd(i) > 0.35) c.fillRect(90 + i * 10, 745, 4 + rnd(i + 5) * 5, 74); }), [im]);
  const face = useMemo(() => canvasTex(640, 640, (c) => { const i = im["logos/ms/nadella.jpg"], q = Math.min(i.width, i.height); c.beginPath(); c.arc(320, 320, 310, 0, 7); c.clip(); c.drawImage(i, (i.width - q) / 2, 0, q, q, 0, 0, 640, 640); }), [im]);
  const ms = useMemo(() => canvasTex(400, 400, (c) => { [["#F25022", 0, 0], ["#7FBA00", 1, 0], ["#00A4EF", 0, 1], ["#FFB900", 1, 1]].forEach(([k, x, y]) => { c.fillStyle = k as string; c.fillRect(44 + (x as number) * 162, 44 + (y as number) * 162, 150, 150); }); }), []);
  const page = useMemo(() => canvasTex(760, 900, (c) => { c.fillStyle = "#FBF7EC"; c.fillRect(0, 0, 760, 900); txt(c, "Qué ha hecho el agente", 50, 100, 52, "#1A1E26", 800, "left"); [["09:14", "Abrió una factura"], ["09:15", "Leyó el importe"], ["09:16", "Escribió un correo"], ["09:18", "Pidió permiso"], ["09:21", "Lo envió"]].forEach(([h, s], i) => { txt(c, h, 50, 230 + i * 130, 46, "#2F6FE4", 700, "left", "'JetBrains Mono'"); txt(c, s, 240, 230 + i * 130, 48, "#1A1E26", 700, "left"); c.fillStyle = "#D9D2BF"; c.fillRect(50, 262 + i * 130, 660, 3); }); }), []);
  const venta = useMemo(() => canvasTex(700, 240, (c) => { c.fillStyle = AMBER; c.fillRect(0, 0, 700, 240); txt(c, "EN VENTA", 350, 160, 124, "#1A1405", 900); }), []);
  const tint = t < T.ia ? AMBER : t < T.satya ? RED : t < T.riesgo ? BLUE : t < T.pide ? RED : t < T.fr2 ? BLUE : t < T.mira ? RED : t < T.pues ? AMBER : t < T.cuantas ? BLUE : t < T.sigue ? GREEN : AMBER;
  const Rk: React.FC<{ x: number; z: number; ry: number; c: string; y?: number; s?: number }> = ({ x, z, ry, c, y = -0.6, s = 3.1 }) => <group position={[x, y, z]} rotation={[0, ry, 0]}><GLB scene={g.rack} size={s} /><pointLight position={[0, 0.3, 1.3]} intensity={7} color={c} distance={3.4} /><Glow c={c} p={[0, 0, -0.7]} s={3.6} o={0.4} /></group>;
  const nk = (n: number) => out(t, T.cuantas + n * 0.22 - 0.1, 0.35);
  return (
    <>
      <color attach="background" args={[BG]} /><Env i={0.8} /><CamRig cam={cam} />
      <ambientLight intensity={0.5} /><directionalLight position={[3, 5, 7]} intensity={1.8} /><pointLight position={[-4, 2, -2]} intensity={60} color={tint} /><pointLight position={[4, -1, -2]} intensity={40} color="#7FDBDA" />
      <Glow c={tint} p={[0, 0, -4]} s={13} o={0.32} /><Motes />

      {/* 0 · el botón entra enorme; en "cada IA" se pulsa y el agente de detrás se apaga en rojo */}
      <Sc a={0} b={T.satya}><group position={[0, lerp(-0.9, -1.5, io(t, T.freno, 0.6)), 0]}><Stop g={g} s={lerp(3.5, 2.7, io(t, T.freno + 0.2, 0.7))} at={T.ia} /></group>
        {t > T.freno ? <Bot g={g} s={2.0} p={[0, lerp(5, 0.42, out(t, T.freno + 0.35, 0.5)), -1.2]} mood={t > T.ia ? RED : undefined} shake={t > T.ia && t < T.ia + 0.4 ? 1 : 0} /> : null}
        <Ring at={T.ia} p={[0, -1.2, 0.8]} c={RED} /></Sc>

      {/* 1 · Satya Nadella y su blog */}
      <Sc a={T.satya} b={T.dice}><group position={[0, -0.4, 0]} scale={0.9} rotation={[0, Math.sin(t * 1.3) * 0.2, 0]}><mesh position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.42, 1.42, 0.1, 64]} /><meshStandardMaterial color={BLUE} metalness={0.6} roughness={0.3} /></mesh><mesh><planeGeometry args={[2.66, 2.66]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh></group><Tile w={0.95} h={0.95} map={ms} side="#F4F7FA" p={[1.1, -1.25, 0.5]} rot={[0, -0.3, 0.06]} s={back(t, T.satya + 0.4, 0.4)} /></Sc>

      {/* 2 · un riesgo dentro de casa: la casa y el agente en medio */}
      <Sc a={T.dice} b={T.porque}><group position={[0, -1.55, 0]} scale={0.68}>
        {(() => { const k = out(t, T.riesgo + 0.2, 0.5); const m = <meshBasicMaterial color={AMBER} toneMapped={false} />; const bar = (x: number, y: number, w: number, rz: number, key: string) => <mesh key={key} position={[x, y, -0.4]} rotation={[0, 0, rz]} scale={[k, 1, 1]}><boxGeometry args={[w, 0.07, 0.07]} />{m}</mesh>; return <>{bar(0, -1.1, 3.0, 0, "a")}{bar(-1.5, -0.2, 1.8, Math.PI / 2, "b")}{bar(1.5, -0.2, 1.8, Math.PI / 2, "c")}{bar(-0.86, 1.13, 2.02, 0.56, "d")}{bar(0.86, 1.13, 2.02, -0.56, "e")}</>; })()}
        <Bot g={g} s={1.75} p={[0, -0.18, 0.2]} mood={t > T.riesgo ? RED : undefined} /></group></Sc>

      {/* 3 · con acceso a todo: hilos a cuatro servidores; se equivoca y lo hackean */}
      <Sc a={T.porque} b={T.pide} ry={0.06}>
        <Rk x={-1.35} z={-2.2} ry={0.55} c={t > T.hack ? RED : BLUE} /><Rk x={1.35} z={-2.2} ry={-0.55} c={t > T.hack ? RED : BLUE} /><Rk x={-2.1} z={-4.6} ry={0.4} c={t > T.hack ? RED : BLUE} /><Rk x={2.1} z={-4.6} ry={-0.4} c={t > T.hack ? RED : BLUE} />
        <Bot g={g} s={2.0} p={[0, -1.05, 0.4]} mood={t > T.hack ? RED : t > T.equi ? AMBER : undefined} shake={t > T.hack ? 1 : 0} tilt={0.3 * Math.sin(clamp01((t - T.equi) / 0.6) * Math.PI)} />
        {[-1.35, 1.35].flatMap((x) => [0.4, -0.5].map((y, j) => Array.from({ length: 6 }, (_, i) => { const k = ((t - T.porque) * 0.9 + i / 6) % 1, o = out(t, A("acceso"), 0.3); return <mesh key={x + "_" + j + "_" + i} position={[lerp(0, x, k), lerp(-1.1, y, k) + Math.sin(k * 3.14) * 0.3, lerp(0.6, -1.6, k)]}><sphereGeometry args={[0.045 * o, 10, 10]} /><meshBasicMaterial color={t > T.hack ? RED : "#BFE4FF"} toneMapped={false} /></mesh>; })))}
      </Sc>

      {/* 4 · cuatro cosas */}
      <Sc a={T.pide} b={T.id}>{[0, 1, 2, 3].map((i) => <Num key={i} n={String(i + 1)} at={T.pide + 0.15 + i * 0.2} p={[i % 2 ? 0.85 : -0.85, i < 2 ? 0.6 : -1.1, 0.3]} c={[BLUE, "#7FDBDA", AMBER, RED][i]} s={1.35} />)}</Sc>

      {/* 5 · identidad */}
      <Sc a={T.id} b={T.solo} ry={0.35}><group position={[0, 0.75, 0]}><GLB scene={g.badge} size={6.4} position={[0, 0.55, 0]} tweak={bdTweak} /><mesh position={[0, -1.68, 0.12]}><planeGeometry args={[1.12, 1.505]} /><meshBasicMaterial map={idTex} transparent toneMapped={false} /></mesh></group></Sc>

      {/* 6 · solo donde lo necesita: tres puertas, una verde */}
      <Sc a={T.solo} b={T.reg} ry={0.05}>{[-1, 0, 1].map((i) => <Rk key={i} x={i * 1.5} z={-2.4} y={0.45} ry={-i * 0.25} c={i ? RED : GREEN} s={2.9} />)}
        <Bot g={g} s={1.6} p={[keyed([[0, 0, -1.2], [T.solo + 0.35, 0.45, 1.1], [T.solo + 0.95, 0.5, 0]], t)[0], -1.5, 0.6]} mood={t > T.solo + 1.4 ? GREEN : undefined} /></Sc>

      {/* 7 · registro */}
      <Sc a={T.reg} b={T.fr2}><group position={[0, -1.0, 0]} rotation={[1.0, 0.15, 0]}><GLB scene={g.ledger} size={2.7} /></group>
        <Tile w={1.9} h={2.25} d={0.04} r={0.02} map={page} side="#E9E2CF" p={[0, lerp(-1.2, 0.55, out(t, T.reg + 0.25, 0.6)), 0.5]} rot={[-0.05, 0, 0.03]} s={out(t, T.reg + 0.25, 0.5)} /></Sc>

      {/* 8 · y el freno */}
      <Sc a={T.fr2} b={T.mira}><Bot g={g} s={2.0} p={[0, 1.0, -1.0]} mood={t > T.tirar ? RED : GREEN} shake={t > T.tirar && t < T.tirar + 0.4 ? 1 : 0} tilt={0.5 * io(t, T.tirar + 0.3, 0.6)} /><Stop g={g} s={2.5} p={[0, -0.95, 0.2]} at={T.tirar} /><Ring at={T.tirar} p={[0, -1.1, 0.9]} c={RED} /></Sc>

      {/* 9 · Microsoft vende agentes */}
      <Sc a={T.mira} b={T.pues}><Tile w={1.5} h={1.5} map={ms} side="#F4F7FA" p={[0, 1.0, -0.6]} rot={[0, Math.sin(t * 2) * 0.3, 0]} s={back(t, T.mira + 0.1, 0.4)} />{[-1, 0, 1].map((i) => <group key={i} scale={back(t, T.vende - 0.3 + (i + 1) * 0.12, 0.35)} position={[i * 1.25, -1.0 - (i ? 0 : 0.3), i ? -0.4 : 0.3]}><Bot g={g} s={1.5} /></group>)}<Tile w={1.9} h={0.65} map={venta} side="#B07A10" p={[0, -2.35, 0.9]} rot={[0, 0, -0.06]} s={back(t, T.vende, 0.35)} /></Sc>

      {/* 10 · la duda */}
      <Sc a={T.pues} b={T.cuantas}><Bot g={g} s={2.1} p={[0, -1.55, 0]} tilt={Math.sin(t * 2.2) * 0.12} mood={t > T.duda ? BLUE : undefined} />{t > T.duda - 0.1 ? <Num n="?" at={T.duda - 0.05} p={[1.15, -0.55, 0.6]} c="#8CC4FF" s={0.85} /> : null}</Sc>

      {/* 11-12 · las cuatro, juntas */}
      <Sc a={T.cuantas} b={T.sigue} ry={0.08}>
        <group position={[-0.8, 0.5, 0]} scale={nk(0)}><group scale={0.62} position={[0, 0.35, 0]}><GLB scene={g.badge} size={3.7} position={[0, 0.3, 0]} tweak={bdTweak} /><mesh position={[0, -0.99, 0.08]}><planeGeometry args={[0.65, 0.87]} /><meshBasicMaterial map={idTex} transparent toneMapped={false} /></mesh></group></group>
        <group position={[0.95, 0.55, -0.3]} scale={nk(1)} rotation={[0, -0.4, 0]}><GLB scene={g.rack} size={1.75} /><pointLight position={[0, 0, 1]} intensity={4} color={GREEN} distance={2.5} /></group>
        <group position={[-0.9, -1.35, 0]} scale={nk(2)} rotation={[1.0, 0.2, 0]}><GLB scene={g.ledger} size={1.5} /></group>
        <group position={[0.95, -1.35, 0]} scale={nk(3)}><Stop g={g} s={1.45} /></group>
        {[[-1.4, 1.1], [0.3, 1.1], [-1.4, -0.65], [0.3, -0.65]].map(([x, y], i) => <Num key={i} n={t > T.manda ? "✓" : "?"} at={T.cumple - 0.1 + i * 0.08} p={[x, y, 0.8]} c={t > T.manda ? GREEN : AMBER} s={0.5} />)}
      </Sc>

      {/* 13 · cierre: vuelve al botón del principio */}
      <Sc a={T.sigue} b={T.fin}><Stop g={g} s={3.4} p={[0, -0.9, 0]} at={T.sigue + 0.5} /><Ring at={T.sigue + 0.5} p={[0, -0.6, 0.9]} c={AMBER} /></Sc>
    </>
  );
};
const LBL: Lb[] = [
  { a: T.satya + 0.35, b: T.dice - 0.1, w: [0, -1.62, 0.1], x: 330, y: 1490, s: "SATYA NADELLA", sub: "jefe de Microsoft", c: BLUE },
  { a: T.riesgo, b: T.porque - 0.1, w: [0.2, -2.29, 0], x: 330, y: 1610, s: "RIESGO INTERNO", c: RED },
  { a: A("acceso"), b: T.equi - 0.05, w: [0.1, -1.85, 0.6], x: 330, y: 1580, s: "ACCESO A TODO", c: BLUE }, { a: T.equi, b: T.hack - 0.05, w: [0.1, -1.85, 0.6], x: 330, y: 1580, s: "SE EQUIVOCA", c: AMBER }, { a: T.hack, b: T.pide - 0.1, w: [0.1, -1.85, 0.6], x: 330, y: 1580, s: "LO HACKEAN", c: RED },
  { a: T.id + 0.35, b: T.solo - 0.1, w: [0.3, -1.6, 0.3], x: 230, y: 1590, s: "1 · IDENTIDAD PROPIA", c: BLUE }, { a: T.solo + 0.35, b: T.reg - 0.1, w: [0.1, -2.15, 0.6], x: 240, y: 1590, s: "2 · ACCESO JUSTO", sub: "solo a lo de su tarea", c: GREEN },
  { a: T.reg + 0.4, b: T.fr2 - 0.1, w: [0.3, -1.6, 0.6], x: 230, y: 1590, s: "3 · REGISTRO LEGIBLE", c: AMBER }, { a: T.fr2 + 0.3, b: T.mira - 0.1, w: [0.1, -2.0, 0.9], x: 170, y: 1640, s: "4 · FRENO DE EMERGENCIA", c: RED },
];
export const NadellaFrenoReel: React.FC = () => {
  const { t } = useT();
  const im = useImgs(["logos/ms/nadella.jpg", "nadella-freno/bot.png"]), v = FILES.map((f) => useGLB(`modelos3d/${f}.glb`)); // eslint-disable-line
  const g = Object.fromEntries(FILES.map((f, i) => [f, v[i]])) as Gl, end = ease(t, DURATION - 0.35, 0.35, Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {im && v.every(Boolean) ? <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 9], fov: 41 }} style={{ position: "absolute" }}><World g={g} im={im} /></ThreeCanvas> : null}
      <Audio src={staticFile("mix/nadella-freno.wav")} />
      <Over>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,13,19,.85) 0%, rgba(4,13,19,.45) 20%, rgba(4,13,19,0) 30%, rgba(4,13,19,0) 76%, rgba(4,13,19,.6) 100%)" }} />
        <Card src="nadella-freno/titular.png" a={T.satya - 0.05} b={T.dice - 0.2} y={440} w={900} bg="#fffdf6" from="blog de Satya Nadella · 27 dic" />
        <Card src="nadella-freno/freno.png" a={T.dice - 0.05} b={T.porque - 0.2} y={440} w={920} bg="#fffdf6" from="blog de Satya Nadella" tilt={3} />
        <Card src="nadella-freno/duda.png" a={T.pues - 0.05} b={T.cuantas - 0.2} y={440} w={980} bg="#fffdf6" from="blog de Satya Nadella" />
        <Labels list={LBL} cam={cam} />
        <Captions words={timing.words} keys={{ _hook: RED, riesgo: RED, equivocar: AMBER, hackear: RED, cuatro: BLUE, identidad: BLUE, tarea: GREEN, registro: AMBER, freno: RED, microsoft: BLUE, duda: BLUE, jefe: AMBER, "noticiasde.ia": BLUE }} hook={["Un freno de emergencia", "*para cada IA*"]} hookEnd={T.satya - 0.12} />
        {end > 0 ? <AbsoluteFill style={{ background: `rgba(6,16,23,${end})` }} /> : null}
      </Over>
    </AbsoluteFill>
  );
};
