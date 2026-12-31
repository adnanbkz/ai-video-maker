// Reel Gotham hacker 3D: la NSA y el NIST retiran las curvas P-256 y Ed25519 (2026-12-31). Voz: Emilio. Música: Matryoshka.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { GLB, useGLB } from "../../kit/glb";
import { CamFn, CamRig, Captions, Card, Env, Glow, Labels, Lb, Over, V3, Wd, back, io, keyed, lerp, out, rnd, useImgs } from "../../kit/speedy3d";
import { PH, PW, Ring, Sc, Sheet, Tile, bx, camKeys, txt, useCanvas, usePhone } from "../../kit/escenas3d";
import { CityAve, Rain, split } from "../../kit/gotham3d";
import timingJson from "./timing.json";

const timing = timingJson as { duration: number; words: Wd[] };
export const DURATION = timing.duration + 1.0;
const A = makeA(timing.words), L = (n: number) => timing.words.find((w) => w.line === n)!.start;
const BG = "#050B14", RED = "#FF3B52", CYAN = "#38CFFF", GREEN = "#3DDC97", AMBER = "#FFC14D", VIO = "#B98CFF";
const T = { cad: A("caducidad"), aviso: L(1), d30: A("30"), nsa: A("nsa"), cuatro: A("cuatro"), dos: L(2), p: A("p-256"), e: A("ed25519"), raro: L(3), pri: L(4), webs: A("webs"), pk: A("passkeys"), seg: L(5), serv: A("servidores"), porque: L(6), labs: L(7), mates: A("matemáticas"), riesgo: A("riesgo"), cal: L(8), rec: A("recomendarse"), y28: L(9), n28: A("2028"), prohi: A("prohibidos"), ojo: L(10), roto: A("roto"), rel: L(11), crip: A("criptografía"), tu: L(12), nav: A("navegador"), dia: A("día"), manda: L(13), sigue: L(14), fin: timing.duration + 2 };
const CK = camKeys([T.aviso, T.dos, T.raro, T.pri, T.seg, T.porque, T.cal, T.y28, T.ojo, T.rel, T.tu, T.manda, T.sigue]);
const HITS = [T.cad, T.riesgo, T.prohi];
const cam: CamFn = (t) => { const k = keyed(CK, t), h = HITS.find((x) => t > x && t < x + 0.35), sh = h === undefined ? 0 : (1 - (t - h) / 0.35) * 0.07; return { p: [k[0] + Math.sin(t * 0.7) * 0.12 + Math.sin(t * 83) * sh, k[1] + Math.cos(t * 0.9) * 0.07 + Math.cos(t * 71) * sh, k[2]], l: [k[3], k[4], k[5]] }; };

type Gl = Record<string, THREE.Group>;
const FILES = ["ciudad", "padlock", "key", "rack", "brain2", "iphone18promax"];
const lockTweak = (m: THREE.Mesh) => { if (/^Key/.test(m.name)) m.visible = false; const x = m.material as THREE.MeshStandardMaterial; x.emissive = new THREE.Color("#3A2C10"); x.emissiveIntensity = 0.5; };

/** Las curvas de verdad: P-256 con la forma y² = x³ − 3x + b y Ed25519 como curva de Edwards x² + y² = 1 + d·x²·y². Formas reales, no a escala. */
const weier = (() => { const up: THREE.Vector3[] = []; const f = (x: number) => x * x * x - 3 * x + 2.6; let x0 = -2.5; while (f(x0) < 0) x0 += 0.001; for (let i = 0; i <= 90; i++) { const x = x0 + (2.35 - x0) * (i / 90) ** 1.8; up.push(new THREE.Vector3(x, Math.sqrt(Math.max(0, f(x))), 0)); } return new THREE.CatmullRomCurve3([...up.slice(1).reverse().map((v) => new THREE.Vector3(v.x, -v.y, 0)), ...up]); })();
const edw = (() => { const d = -8, p: THREE.Vector3[] = []; for (let i = 0; i < 160; i++) { const a = (i / 160) * Math.PI * 2, c = Math.cos(a) ** 2, s = Math.sin(a) ** 2, B = d * c * s; const r2 = Math.abs(B) < 1e-6 ? 1 : (1 - Math.sqrt(1 - 4 * B)) / (2 * B); p.push(new THREE.Vector3(Math.cos(a) * Math.sqrt(Math.abs(r2)), Math.sin(a) * Math.sqrt(Math.abs(r2)), 0)); } return new THREE.CatmullRomCurve3(p, true); })();
const Curve: React.FC<{ k: "p" | "e"; col: string; s?: number; p?: V3; at: number; ry?: number; dead?: number }> = ({ k, col, s = 1, p = [0, 0, 0], at, ry = 0, dead = 0 }) => {
  const { t } = useT(), c = k === "p" ? weier : edw, S = k === "p" ? 0.3 : 1.15;
  const geo = useMemo(() => new THREE.TubeGeometry(c, 260, 0.05 / S, 12, k === "e"), [c, S, k]);
  const n = geo.index!.count, dr = out(t, at, 0.8); geo.setDrawRange(0, Math.floor(n * dr));
  const pt = c.getPointAt((t * 0.22) % 1), cc = new THREE.Color(col).lerp(new THREE.Color("#5C2530"), dead);
  return dr < 0.01 ? null : <group position={p} rotation={[0, ry + Math.sin(t * 1.1) * 0.35, 0]} scale={s}><group scale={S}><mesh geometry={geo}><meshStandardMaterial color={cc} emissive={cc} emissiveIntensity={0.9 - 0.6 * dead} roughness={0.3} metalness={0.4} /></mesh></group><mesh position={[pt.x * S, pt.y * S, 0]}><sphereGeometry args={[0.1, 20, 20]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh><Glow c={col} p={[0, 0, -0.3]} s={3.4} o={0.35 * (1 - dead)} /></group>;
};
const draw = (c: CanvasRenderingContext2D, t: number) => {
  const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "#0C1C2B"); g.addColorStop(1, t < T.tu ? "#0A2A40" : "#0C3328"); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  if (t < T.seg + 0.2) { // candado de la web y acceso con huella
    bx(c, 50, 170, 520, 96, 48, "#1B3347"); c.fillStyle = CYAN; c.beginPath(); c.roundRect(86, 208, 34, 30, 6); c.fill(); c.strokeStyle = CYAN; c.lineWidth = 7; c.beginPath(); c.arc(103, 208, 12, Math.PI, 0); c.stroke(); txt(c, "https://tu-banco", 142, 232, 40, "#fff", 600, "left");
    const k = back(t, T.pk - 0.35, 0.35); txt(c, "Entrar", PW / 2, 470, 82, "#fff");
    c.save(); c.translate(PW / 2, 760); c.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); c.strokeStyle = t > T.pk ? GREEN : CYAN; c.lineWidth = 15; c.lineCap = "round"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 30, 28 + i * 27, Math.PI * (1.02 + (i % 2) * 0.05), Math.PI * (1.98 - (i % 3) * 0.05)); c.stroke(); c.beginPath(); c.moveTo(-28 - i * 27, 34); c.lineTo(-28 - i * 27, 70 + (i % 3) * 24); c.moveTo(28 + i * 27, 34); c.lineTo(28 + i * 27, 84 - (i % 2) * 22); c.stroke(); } c.restore();
    if (k > 0.02) { c.globalAlpha = Math.min(1, k); bx(c, 90, 1010, 440, 120, 60, GREEN); txt(c, "Passkey", PW / 2, 1090, 60, "#06131B"); c.globalAlpha = 1; }
  } else {
    txt(c, "Actualizar", PW / 2, 270, 84, "#fff");
    [["Móvil", T.tu + 0.5], ["Navegador", T.nav]].forEach(([s, a], i) => { const k = io(t, a as number, 0.8), y = 400 + i * 330; bx(c, 50, y, 520, 270, 44, "#14384A"); txt(c, s as string, 95, y + 95, 58, "#fff", 800, "left"); bx(c, 95, y + 145, 430, 34, 17, "#0A1D29"); bx(c, 95, y + 145, Math.max(34, 430 * k), 34, 17, GREEN); txt(c, k > 0.98 ? "Al día" : "Descargando…", 95, y + 236, 42, k > 0.98 ? GREEN : "#9DB6C4", 700, "left"); });
  }
};

const World: React.FC<{ g: Gl }> = ({ g }) => {
  const { t } = useT(), tw = usePhone(draw), city = useMemo(() => split(g.ciudad), [g]);
  const steel = useMemo(() => (c: string) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.95, roughness: 0.28 }), []);
  const kM = useMemo(() => ({ a: steel("#8FD8F5"), b: steel("#C9A8FF"), g: steel("#8BF0C2") }), [steel]);
  const kT = useMemo(() => ({ a: (m: THREE.Mesh) => { m.material = kM.a; }, b: (m: THREE.Mesh) => { m.material = kM.b; }, g: (m: THREE.Mesh) => { m.material = kM.g; } }), [kM]);
  const brainMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3E9CCB", roughness: 0.62, metalness: 0.15, emissive: new THREE.Color("#0AA6E0") }), []);
  const brTweak = useMemo(() => (m: THREE.Mesh) => { const o = m.material as THREE.MeshStandardMaterial; brainMat.normalMap = o.normalMap; brainMat.aoMap = o.aoMap; m.material = brainMat; }, [brainMat]);
  const rk = io(t, T.riesgo - 0.2, 0.4); brainMat.emissive.set(CYAN).lerp(new THREE.Color(RED), rk).multiplyScalar(0.25 + 0.06 * Math.sin(t * 6));
  const FM = ["y² = x³ + ax + b", "ζ(s) = Σ n⁻ˢ", "E(Fₚ)", "Q = k·P", "log_P(Q) = ?", "p = 2²⁵⁵ − 19", "x² + y² = 1 + dx²y²"];
  const fm = useMemo(() => FM.map((s) => { const cv = document.createElement("canvas"); cv.width = 900; cv.height = 110; const c = cv.getContext("2d")!; txt(c, s, 450, 78, 66, "#BFE9FF", 700, "center", "'JetBrains Mono'"); const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; return x; }), []); // eslint-disable-line
  const stamp = useCanvas(1000, 330, (c) => { c.strokeStyle = RED; c.lineWidth = 22; c.fillStyle = "rgba(60,5,14,.92)"; c.beginPath(); c.roundRect(16, 16, 968, 298, 34); c.fill(); c.stroke(); txt(c, "CADUCA", 500, 232, 210, "#FF5468", 900); });
  const no = useCanvas(512, 512, (c) => { c.strokeStyle = RED; c.lineWidth = 58; c.beginPath(); c.arc(256, 256, 215, 0, 7); c.stroke(); c.beginPath(); c.moveTo(104, 104); c.lineTo(408, 408); c.stroke(); });
  const Key: React.FC<{ tw: (m: THREE.Mesh) => void; p: V3; s: number; sp?: number; rz?: number }> = ({ tw, p, s, sp = 0.6, rz = 0 }) => <group position={p} rotation={[0, Math.sin(t * sp + p[0]) * 0.9, rz]}><GLB scene={g.key} size={s} tweak={tw} /></group>;
  const Ph: React.FC<{ s: number; p: V3; ry?: number }> = ({ s, p, ry = 0 }) => <group position={p} rotation={[0, ry + Math.sin(t * 0.9) * 0.2, 0.02]}><GLB scene={g.iphone18promax} size={s} tweak={tw} /></group>;
  const tint = t < T.dos ? RED : t < T.pri ? CYAN : t < T.seg ? CYAN : t < T.porque ? VIO : t < T.riesgo ? CYAN : t < T.ojo ? RED : t < T.manda ? GREEN : CYAN;
  const alarm = t < T.aviso ? out(t, T.cad, 0.3) : t > T.prohi && t < T.ojo ? 1 : 0;
  // retículo: la nueva criptografía se apoya en redes de puntos
  const lat = useMemo(() => { const o: V3[] = []; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -1; z <= 1; z++) o.push([x * 0.5 + y * 0.12, y * 0.5, z * 0.6]); return o; }, []);
  return (
    <>
      <color attach="background" args={[BG]} /><fog attach="fog" args={["#0B1B2E", 14, 62]} /><Env i={0.5} /><CamRig cam={cam} />
      <ambientLight intensity={0.5} color="#9DBCE0" /><directionalLight position={[4, 6, 7]} intensity={1.7} /><directionalLight position={[-12, 17, -20]} intensity={1.6} color="#9CC4F0" />
      <CityAve c={city} alarm={alarm} /><Rain cam={cam} />
      <Glow c={tint} p={[0, -0.4, -3.2]} s={11} o={0.36} /><pointLight position={[-3.4, 1, -1.5]} intensity={55} color={tint} /><pointLight position={[3.4, -1.5, -1.5]} intensity={40} color={tint} />

      {/* 0 · el candado de internet, con fecha de caducidad */}
      <Sc a={0} b={T.aviso} ry={0.4}><group position={[0, -1.75, 0]}><GLB scene={g.padlock} size={5.0} position={[0, -0.6, 0]} tweak={lockTweak} /><pointLight position={[1, 1, 3]} intensity={26} color="#FFE2A8" /></group></Sc>
      {t > T.cad - 0.12 && t < T.aviso + 0.1 ? <Tile w={3.0} h={0.99} d={0.1} map={stamp} side="#5A1220" p={[0, -1.05, 1.6 + 3 * (1 - out(t, T.cad - 0.12, 0.18))]} rot={[0, 0, -0.14]} s={1 - io(t, T.aviso - 0.25, 0.3)} /> : null}
      <Ring at={T.cad + 0.05} p={[0, -1.0, 1.4]} c={RED} />
      {/* 1 · el aviso */}
      <Sc a={T.aviso} b={T.dos}><Sheet n="30" at={T.d30 - 0.35} p={[0, -0.98, 0]} s={1.06} /></Sc>
      {/* 2-3 · dos nombres, dos curvas */}
      <Sc a={T.dos} b={T.pri} ry={0.06}><Curve k="p" col={CYAN} p={[-0.92, -0.3, 0]} at={T.dos} s={0.85} /><Curve k="e" col={VIO} p={[0.92, -0.3, 0]} at={T.e - 0.9} s={0.72} />
        {t > T.p - 0.2 ? <group scale={back(t, T.p - 0.2, 0.4)} position={[-0.92, -1.95, 0]}><group rotation={[0, 0, Math.PI / 2]}><Key tw={kT.a} p={[0, 0, 0]} s={1.5} /></group></group> : null}{t > T.e - 0.1 ? <group scale={back(t, T.e - 0.1, 0.4)} position={[0.92, -1.95, 0]}><group rotation={[0, 0, Math.PI / 2]}><Key tw={kT.b} p={[0, 0, 0]} s={1.5} /></group></group> : null}</Sc>
      {/* 4 · P-256: webs y passkeys */}
      <Sc a={T.pri} b={T.seg}><Ph s={3.9} p={[0.5, -0.75, 0]} ry={-0.2} /><Curve k="p" col={CYAN} p={[-1.15, 0.45, 0.4]} at={T.pri - 0.2} s={0.62} /><Key tw={kT.a} p={[-1.15, -1.25, 0.5]} s={1.9} /></Sc>
      {/* 5 · Ed25519: servidores */}
      <Sc a={T.seg} b={T.porque} ry={0.06}>{[-1, 1].map((s) => <group key={s} position={[s * 1.25, -0.7, -1.4]} rotation={[0, -s * 0.5, 0]}><GLB scene={g.rack} size={3.6} /><pointLight position={[0, 0.6, 1.4]} intensity={7} color={VIO} distance={4} /></group>)}<Curve k="e" col={VIO} p={[0, 0.85, 0.5]} at={T.seg - 0.2} s={0.55} /><group position={[0, -1.0, lerp(1.6, -0.2, io(t, T.serv - 0.5, 0.8))]} rotation={[-Math.PI / 2 + 0.6, 0, io(t, T.serv, 0.4) * 1.2]}><Key tw={kT.b} p={[0, 0, 0]} s={2.0} sp={0.01} /></group></Sc>
      {/* 6-7 · matemáticas nuevas descubiertas en laboratorios de IA */}
      <Sc a={T.porque} b={T.cal}><group position={[0, -1.15, 0]} rotation={[0.08, 0.6 + t * 0.5, 0]}><GLB scene={g.brain2} size={2.35} tweak={brTweak} /></group>
        {fm.map((m, i) => { const a = (i / 7) * 6.28 + t * 0.55, o = out(t, T.mates - 0.6 + i * 0.1, 0.4), y = -1.25 + (i - 3) * 0.3; return <sprite key={i} position={[Math.cos(a) * 0.95, y, Math.sin(a) * 1.5]} scale={[1.7, 0.208, 1]}><spriteMaterial map={m} transparent opacity={o * (Math.sin(a) > 0 ? 1 : 0.4)} color={rk > 0.5 ? "#FFB0B8" : "#ffffff"} depthWrite={false} toneMapped={false} /></sprite>; })}</Sc>
      {/* 8 · desde ya no se recomiendan */}
      <Sc a={T.cal} b={T.y28}><Curve k="p" col={AMBER} p={[-0.9, -1.35, 0]} at={T.cal - 0.1} s={0.8} dead={io(t, T.rec, 0.8) * 0.6} /><Curve k="e" col={AMBER} p={[0.9, -1.35, 0]} at={T.cal - 0.1} s={0.68} dead={io(t, T.rec, 0.8) * 0.6} /></Sc>
      {/* 9 · 2028, prohibidas */}
      <Sc a={T.y28} b={T.ojo}><Sheet n="2028" at={T.n28 - 0.3} p={[0, -1.1, 0.1]} s={1.02} top="ENERO" /><sprite position={[0.95, -0.15, 1.1]} scale={[1, 1, 1].map((x) => x * 0.85 * back(t, T.prohi - 0.05, 0.3)) as V3}><spriteMaterial map={no} toneMapped={false} /></sprite></Sc>
      {/* 10 · nadie dice que estén rotas: el candado aguanta los golpes */}
      <Sc a={T.ojo} b={T.rel} ry={0.35}><group position={[0, -1.15, 0]}><GLB scene={g.padlock} size={4.5} position={[0, -0.9, 0]} tweak={lockTweak} /><pointLight position={[1, 1, 3]} intensity={26} color="#CFFFE6" /></group></Sc><Ring at={T.roto} p={[0, -0.4, 1]} c={GREEN} />
      {/* 11 · el relevo */}
      <Sc a={T.rel} b={T.tu} ry={0.6}><group position={[0, -0.45, 0]}>{lat.map((p, i) => { const o = back(t, T.rel - 0.1 + (rnd(i) * 0.9), 0.35); return <mesh key={i} position={p} scale={Math.max(o, 0.001)}><sphereGeometry args={[0.05, 12, 12]} /><meshStandardMaterial color={i % 5 ? "#8BF0C2" : "#ffffff"} emissive={GREEN} emissiveIntensity={0.7} /></mesh>; })}<group scale={Math.max(back(t, T.crip - 0.2, 0.5), 0.001)} position={[0, 0, 0.9]}><Key tw={kT.g} p={[0, 0, 0]} s={3.1} sp={1.2} rz={-0.35} /></group></group><Ring at={T.crip} p={[0, -0.4, 1.2]} c={GREEN} /></Sc>
      {/* 12 · tú, al día */}
      <Sc a={T.tu} b={T.manda}><Ph s={4.1} p={[0, -0.75, 0]} /></Sc>
      {/* 13 · quien lleve los servidores */}
      <Sc a={T.manda} b={T.sigue} ry={0.05}>{[-1, 0, 1].map((s) => <group key={s} position={[s * 1.45, -0.55, -1.2 - (s ? 0 : 0.8)]} rotation={[0, -s * 0.35, 0]}><GLB scene={g.rack} size={3.4} /><pointLight position={[0, 0.6, 1.4]} intensity={7} color={CYAN} distance={4} /></group>)}</Sc>
      <Sc a={T.sigue} b={T.fin}><group position={[0, -1.4, 0]}><GLB scene={g.padlock} size={5.0} position={[0, -0.9, 0]} tweak={lockTweak} /><pointLight position={[1, 1, 3]} intensity={26} color="#FFE2A8" /></group></Sc>
    </>
  );
};
const LBL: Lb[] = [
  { a: T.nsa, b: T.dos - 0.1, w: [0, -1.95, 0.2], x: 300, y: 1590, s: "NSA + 4 AGENCIAS", c: RED },
  { a: T.p, b: T.pri - 0.1, w: [-0.92, -1.15, 0.2], x: 90, y: 1600, s: "P-256", c: CYAN }, { a: T.e, b: T.pri - 0.1, w: [0.92, -0.9, 0.2], x: 650, y: 1600, s: "Ed25519", c: VIO },
  { a: T.webs, b: T.seg - 0.1, w: [-1.0, -2.0, 0.5], x: 36, y: 1600, s: "P-256", sub: "webs, passkeys", c: CYAN }, { a: T.serv - 0.2, b: T.porque - 0.1, w: [0, -1.3, 0.4], x: 330, y: 1590, s: "Ed25519", sub: "claves de servidores", c: VIO },
  { a: T.mates, b: T.cal - 0.1, w: [0.2, -1.95, 0.6], x: 280, y: 1640, s: "MATEMÁTICAS NUEVAS", c: AMBER }, { a: T.rec, b: T.y28 - 0.1, w: [0, -1.6, 0.2], x: 270, y: 1590, s: "DESDE YA", sub: "deja de recomendarse", c: AMBER },
  { a: T.prohi, b: T.ojo - 0.1, w: [0, -2.0, 0.2], x: 360, y: 1590, s: "PROHIBIDOS", sub: "en sus normas", c: RED }, { a: T.ojo + 0.4, b: T.rel - 0.1, w: [0.2, -1.6, 0.5], x: 230, y: 1590, s: "NO DICE QUE ESTÉN ROTOS", c: GREEN },
  { a: T.crip, b: T.tu - 0.1, w: [0.2, -1.4, 0.8], x: 230, y: 1590, s: "POSCUÁNTICA", sub: "ML-KEM, ML-DSA, SLH-DSA", c: GREEN },
];
export const NsaCurvasReel: React.FC = () => {
  const { t } = useT();
  const im = useImgs([]), v = FILES.map((f) => useGLB(`modelos3d/${f}.glb`)); // eslint-disable-line
  const g = Object.fromEntries(FILES.map((f, i) => [f, v[i]])) as Gl, end = ease(t, DURATION - 0.35, 0.35, Easing.in(Easing.quad));
  const hit = Math.max(...HITS.map((h) => (t < h ? 0 : 1 - clamp01((t - h) / 0.3)))), N = "nota oficial de NIST, NSA y CISA";
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {im && v.every(Boolean) ? <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 9], fov: 41 }} style={{ position: "absolute" }}><World g={g} /></ThreeCanvas> : null}
      <Audio src={staticFile("mix/nsa-curvas.wav")} />
      <Over>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(2,6,12,.7) 100%), linear-gradient(180deg, rgba(3,8,15,.8) 0%, rgba(3,8,15,.4) 20%, rgba(3,8,15,0) 30%, rgba(3,8,15,0) 76%, rgba(3,8,15,.6) 100%)` }} />
        {hit > 0 ? <AbsoluteFill style={{ background: `rgba(255,40,64,${hit * 0.22})` }} /> : null}
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(120,200,255,.028) 0 2px, transparent 2px 6px)" }} />
        <Card src="nsa-curvas/titular.png" a={T.aviso - 0.05} b={T.nsa - 0.25} y={440} w={900} bg="#fff" from="NIST · 30 de diciembre" />
        <Card src="nsa-curvas/firmas.png" a={T.nsa - 0.05} b={T.dos - 0.2} y={440} w={960} bg="#fff" from="firman la nota" />
        <Card src="nsa-curvas/mates.png" a={T.labs - 0.05} b={T.cal - 0.2} y={440} w={980} bg="#fff" from={N} />
        <Card src="nsa-curvas/ahora.png" a={T.cal - 0.05} b={T.y28 - 0.2} y={440} w={980} bg="#fff" from="calendario del NIST" />
        <Card src="nsa-curvas/despues.png" a={T.y28 - 0.05} b={T.ojo - 0.2} y={440} w={980} bg="#fff" from="calendario del NIST" />
        <Labels list={LBL} cam={cam} />
        <Captions words={timing.words} keys={{ _hook: RED, nsa: RED, "p-256": CYAN, ed25519: VIO, passkeys: CYAN, servidores: VIO, matematicas: AMBER, riesgo: RED, "2028": RED, prohibidos: RED, roto: GREEN, relevo: GREEN, poscuantica: GREEN, movil: GREEN, navegador: GREEN, "noticiasde.ia": CYAN }} hook={["Parte del cifrado", "de internet", "*ya caduca*"]} hookEnd={T.aviso - 0.12} />
        {end > 0 ? <AbsoluteFill style={{ background: `rgba(3,8,15,${end})` }} /> : null}
      </Over>
    </AbsoluteFill>
  );
};
