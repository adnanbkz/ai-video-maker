// Reel speedy 3D: la fábrica de 67.223 agentes de Lauren Tan, Grok Bot (2026-12-31). Voz: Emilio.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { MONO, SANS, clamp01, ease, makeA, useT } from "../../kit/motion";
import { GLB, useGLB } from "../../kit/glb";
import { CamFn, CamRig, Captions, Card, Env, Glow, Labels, Lb, Over, V3, Wd, back, io, keyed, lerp, out, rnd, useImgs, win } from "../../kit/speedy3d";
import { Inst, Motes, Sc, Tile, camKeys, txt, useCanvas } from "../../kit/escenas3d";
import timingJson from "./timing.json";

const timing = timingJson as { duration: number; words: Wd[] };
export const DURATION = timing.duration + 1.0;
const A = makeA(timing.words), L = (n: number) => timing.words.find((w) => w.line === n)!.start;
const BLUE = "#4DA3FF", GREEN = "#3DDC97", RED = "#FF4B55", AMBER = "#FFC23D", VIO = "#B79BFF", BG = "#0A1A24";
const T = { n: A("67.223"), ag: A("agentes"), lau: L(1), caos: L(2), no: A("no"), cam: L(3), uno: A("uno"), truco: L(4), fian: A("fían"), tarea: L(6), dos: A("dos"), mod: A("modelos"), sep: A("separado"), otros: L(7), ciegas: A("ciegas"), nadie: L(8), desp: L(9), lin: A("linux"), mac: A("macos"), win: A("windows"), falla: L(10), asi: L(11), err: A("227"), eso: L(12), cuanto: A("cuánto"), idea: L(13), esc: A("escribe"), rev: A("revisa"), manda: L(14), sigue: L(15), fin: timing.duration + 2 };
const CK = camKeys([T.lau, T.caos, T.cam, T.truco, T.tarea, T.otros, T.nadie, T.desp, T.asi, T.eso, T.idea, T.manda, T.sigue]);
const cam: CamFn = (t) => { const k = keyed(CK, t), h = [T.ag, T.uno, T.falla + 0.2].find((x) => t > x && t < x + 0.35), sh = h === undefined ? 0 : (1 - (t - h) / 0.35) * 0.06; return { p: [k[0] + Math.sin(t * 0.7) * 0.12 + Math.sin(t * 83) * sh, k[1] + Math.cos(t * 0.9) * 0.07 + Math.cos(t * 71) * sh, k[2]], l: [k[3], k[4], k[5]] }; };

type Gl = Record<string, THREE.Group>;
const FILES = ["police", "cctv"];
const Bot: React.FC<{ g: Gl; s?: number; p?: V3; ry?: number; mood?: string; shake?: number; band?: number }> = ({ g, s = 2.4, p = [0, 0, 0], ry = 0, mood, shake = 0, band = 0 }) => {
  const { t } = useT();
  return <group position={[p[0] + Math.sin(t * 47) * 0.05 * shake, p[1] + Math.abs(Math.sin(t * 4 + p[0])) * 0.06, p[2]]} rotation={[0, ry + 0.35 + Math.sin(t * 1.7 + p[0]) * 0.14, Math.sin(t * 39) * 0.05 * shake]}><GLB scene={g.police} size={s} />
    {band > 0.01 ? <group position={[-0.02 * s, 0.045 * s, 0]} scale={[1, band, 1]}><mesh scale={[1, 1, 0.98]}><cylinderGeometry args={[0.335 * s, 0.3 * s, 0.15 * s, 48, 1, true]} /><meshStandardMaterial color="#11161C" roughness={0.8} side={THREE.DoubleSide} /></mesh></group> : null}
    {mood ? <><Glow c={mood} p={[0, s * 0.33, 0.2]} s={s * 0.9} o={0.75} /><pointLight position={[0, s * 0.3, s * 0.6]} intensity={7} color={mood} distance={4} /></> : null}</group>;
};
const flat = new THREE.PlaneGeometry(1, 1), cube = new THREE.BoxGeometry(1, 1, 1);

/** Multitud de agentes: recortes del mismo modelo 3D en filas que se pierden al fondo. */
const Crowd: React.FC<{ tex: THREE.Texture; k: number; shake?: number; tint?: string; y?: number }> = ({ tex, k, shake = 0, tint, y = -1.9 }) => {
  const { t } = useT(), N = 34, R = 26;
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, toneMapped: false }), [tex]);
  mat.color.set(tint ?? "#ffffff");
  const f = useMemo(() => (i: number) => { const r = R - 1 - Math.floor(i / N), c = i % N, x = (c - (N - 1) / 2 + (r % 2) * 0.5) * 0.92, z = 0.6 - r * 1.05 + ((t * 0.55) % 1.05), born = clamp01((k * (R + 4) - r) / 2 - rnd(i) * 0.6), j = shake * 0.12; const f0 = clamp01(1 - (z - 0.9) / 0.7); return { p: [x + Math.sin(t * 40 + i) * j, y + r * 0.115 + Math.abs(Math.sin(t * 5 + i)) * 0.07 + Math.cos(t * 44 + i * 3) * j, z] as V3, s: 1.15 * born * f0, c: r < 8 ? "#ffffff" : r < 16 ? "#a8bccb" : "#6d8497", r: [0, 0, Math.sin(t * 30 + i) * shake * 0.25] as V3 }; }, [t, k, shake, y]);
  return <Inst n={N * R} geo={flat} mat={mat} f={f} />;
};
const Screen: React.FC<{ s: string; at: number; x: number; c?: string; bad?: number }> = ({ s, at, x, c = GREEN, bad = 99 }) => {
  const { t } = useT(), ok = t >= at, col = t >= bad ? RED : ok ? c : "#5F7688";
  const m = useCanvas(520, 620, (q) => { q.fillStyle = "#0E1C28"; q.fillRect(0, 0, 520, 620); txt(q, s, 260, 130, s.length > 6 ? 88 : 104, "#fff", 800); q.fillStyle = col; q.beginPath(); q.arc(260, 370, 150, 0, 7); q.fill(); q.strokeStyle = "#06131B"; q.lineWidth = 42; q.lineCap = "round"; q.lineJoin = "round"; q.beginPath(); if (t >= bad) { q.moveTo(200, 310); q.lineTo(320, 430); q.moveTo(320, 310); q.lineTo(200, 430); } else if (ok) { q.moveTo(188, 375); q.lineTo(240, 428); q.lineTo(336, 318); } q.stroke(); }, [col, ok]);
  return <group position={[x, 0.55, 0]}><Tile w={1.14} h={1.36} map={m} side={col} s={1 + 0.12 * win(t, at, at + 0.4, 0.15)} /><mesh position={[0, -1.15, 0]}><boxGeometry args={[0.1, 0.95, 0.1]} /><meshStandardMaterial color="#8FA3B2" metalness={0.8} roughness={0.3} /></mesh><Glow c={col} p={[0, 0, -0.5]} s={2.4} o={ok ? 0.55 : 0.15} /></group>;
};

const World: React.FC<{ g: Gl; im: Record<string, HTMLImageElement> }> = ({ g, im }) => {
  const { t } = useT();
  const tex = useCanvas(300, 300, (c) => c.drawImage(im["nadella-freno/bot.png"], 0, 0, 300, 300), [im]);
  const block = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c4ccd4", roughness: 0.6, metalness: 0.1, envMapIntensity: 0.25 }), []);
  // 4.654 cubos de verdad: 66 por fila; el último es el que se deshizo
  const cubes = useMemo(() => (i: number) => { const c = i % 66, r = Math.floor(i / 66), born = clamp01(((t - T.cam) * 0.8 - (r / 71) * 0.9) * 7), bad = i === 1943, q = bad ? io(t, T.uno - 0.1, 0.5) : 0; return { p: [(c - 32.5) * 0.054, -2.25 + r * 0.0405, q * 2.2 + Math.sin(c * 0.3 + t * 2) * 0.05] as V3, s: 0.04 * born * (1 + q * 11), c: bad ? (t > T.uno - 0.15 ? RED : "#5FA8E8") : ["#4DA3FF", "#5FB4F5", "#3D8FE0", "#7FDBDA"][Math.floor(rnd(i) * 4)], r: [q * 0.6, q * t * 2, 0] as V3 }; }, [t]);
  const errs = useMemo(() => (i: number) => { const c = i % 17, r = Math.floor(i / 17), born = out(t, T.err - 0.05 + (i / 227) * 1.1, 0.25); return { p: [(c - 8) * 0.208, -2.25 + r * 0.205 + (1 - born) * 0.7, Math.sin(i) * 0.03] as V3, s: 0.175 * Math.min(1, born * 3), c: i % 3 ? RED : "#FF7A6E", r: [0, 0, (1 - born) * 2] as V3 }; }, [t]);
  const exam = (h: string, c: string) => (x: CanvasRenderingContext2D) => { x.fillStyle = "#FBF7EC"; x.fillRect(0, 0, 420, 540); x.fillStyle = c; x.fillRect(0, 0, 420, 96); txt(x, h, 210, 68, 54, "#06131B", 900); for (let i = 0; i < 7; i++) { x.fillStyle = "#B9B29E"; x.fillRect(40, 150 + i * 50, 200 + rnd(i + h.length) * 140, 16); } };
  const eA = useCanvas(420, 540, exam("CÓDIGO", BLUE)), eB = useCanvas(420, 540, exam("CÓDIGO", VIO));
  const chg = useCanvas(256, 256, (c) => { c.fillStyle = "#12324A"; c.fillRect(0, 0, 256, 256); txt(c, "</>", 128, 165, 110, "#BFE4FF", 700, "center", "'JetBrains Mono'"); }), chgBad = useCanvas(256, 256, (c) => { c.fillStyle = "#5A1220"; c.fillRect(0, 0, 256, 256); txt(c, "</>", 128, 165, 110, "#FFC4C9", 700, "center", "'JetBrains Mono'"); });
  const neq = useCanvas(256, 256, (c) => { c.fillStyle = AMBER; c.beginPath(); c.arc(128, 128, 122, 0, 7); c.fill(); txt(c, "≠", 128, 200, 210, "#14181C", 900); });
  const chaos = win(t, T.caos, T.no, 0.15);
  const tint = t < T.caos ? BLUE : t < T.no ? RED : t < T.truco ? BLUE : t < T.tarea ? AMBER : t < T.asi ? BLUE : t < T.eso ? RED : t < T.idea ? AMBER : BLUE;
  const cx = keyed([[0, 0, -2.6], [T.desp, 0.9, -1.25], [T.lin + 0.35, 0.4, 0], [T.mac + 0.35, 0.4, 1.25], [T.win + 0.3, 0.45, 3.2]], t)[0], fk = clamp01((t - T.falla - 0.12) / 0.55);
  return (
    <>
      <color attach="background" args={[BG]} /><fog attach="fog" args={[BG, 16, 40]} /><Env i={0.8} /><CamRig cam={cam} />
      <ambientLight intensity={0.55} /><directionalLight position={[3, 5, 7]} intensity={1.8} /><pointLight position={[-4, 2, -2]} intensity={60} color={tint} /><pointLight position={[4, -1, -2]} intensity={40} color="#7FDBDA" />
      <Glow c={tint} p={[0, 0, -4]} s={13} o={t < T.cam ? 0.16 : 0.32} /><Motes />

      {/* 0-2 · la multitud, el caos que no llegó */}
      <Sc a={0} b={T.cam} ry={0.03}><Crowd tex={tex} k={0.35 + 0.65 * io(t, 0.3, 2.6)} shake={chaos} tint={chaos > 0.3 ? "#FF8A8A" : undefined} y={-2.0} /></Sc>
      {/* 3 · 4.654 cambios, 1 deshecho */}
      <Sc a={T.cam} b={T.truco} ry={0.18}><Inst n={4654} geo={cube} mat={block} f={cubes} /></Sc>
      {/* 4-5 · el truco: vigilados */}
      <Sc a={T.truco} b={T.tarea}><group position={[-0.45, 0.65, -0.3]} rotation={[0.25, 0.5 + Math.sin(t * 2.2) * 0.35, 0]}><GLB scene={g.cctv} size={2.5} /></group><Bot g={g} s={2.0} p={[0.35, -1.3, 0.5]} mood={t > T.fian ? AMBER : undefined} /></Sc>
      {/* 6 · dos programan, separados por un muro */}
      <Sc a={T.tarea} b={T.otros} ry={0.06}>
        {([[-1.0, T.dos, BLUE, eA], [1.0, T.mod - 0.1, VIO, eB]] as [number, number, string, THREE.Texture][]).map(([x, at, c, m]) => <group key={x} scale={back(t, at - 0.25, 0.4)} position={[x, 0, 0]}><Bot g={g} s={1.75} p={[0, -1.35, 0]} mood={c} ry={-x * 0.3} /><Tile w={0.95} h={1.22} d={0.05} map={m} side={c} p={[0, 0.75 + Math.sin(t * 2 + x) * 0.05, 0]} rot={[0, -x * 0.2, 0]} s={back(t, at + 0.35, 0.4)} /></group>)}
        <mesh position={[0, lerp(5, -0.5, out(t, T.sep - 0.35, 0.4)), 0.1]}><boxGeometry args={[0.12, 3.3, 1.6]} /><meshStandardMaterial color="#8FA3B2" metalness={0.7} roughness={0.35} /></mesh></Sc>
      {/* 7 · dos revisan a ciegas */}
      <Sc a={T.otros} b={T.nadie} ry={0.05}>{[-0.98, 0.98].map((x) => <group key={x}><Bot g={g} s={1.95} p={[x, -1.0, 0]} mood={GREEN} ry={-0.3 - x * 0.1} band={out(t, T.ciegas - 0.25, 0.25)} /></group>)}</Sc>
      {/* 8 · nadie corrige su propio examen: las hojas se cruzan */}
      <Sc a={T.nadie} b={T.desp} ry={0.05}>{(() => { const k = io(t, T.nadie + 0.45, 0.9); return <>{[-1, 1].map((x) => <Bot key={x} g={g} s={1.6} p={[x * 0.95, -1.45, 0]} mood={x < 0 ? BLUE : VIO} ry={-x * 0.3} />)}<Tile w={0.95} h={1.22} d={0.05} map={eA} side={BLUE} p={[lerp(-0.95, 0.95, k), 0.65 + Math.sin(k * 3.14) * 0.55, 0.3]} rot={[0, 0, Math.sin(k * 3.14) * -0.3]} /><Tile w={0.95} h={1.22} d={0.05} map={eB} side={VIO} p={[lerp(0.95, -0.95, k), 0.65 - Math.sin(k * 3.14) * 0.55, -0.2]} rot={[0, 0, Math.sin(k * 3.14) * 0.3]} /></>; })()}</Sc>
      {/* 9-10 · tres sistemas; si falla, fuera */}
      <Sc a={T.desp} b={T.asi} ry={0.04}><group position={[0, 0.2, 0]}><Screen s="Linux" at={T.lin + 0.1} x={-1.25} /><Screen s="macOS" at={T.mac + 0.1} x={0} bad={T.falla + 0.1} /><Screen s="Windows" at={T.win + 0.15} x={1.25} /></group>
        <mesh position={[0, -1.55, 0.3]}><boxGeometry args={[5.4, 0.12, 0.9]} /><meshStandardMaterial color="#24323E" metalness={0.6} roughness={0.4} /></mesh>{Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[((i * 0.36 + t * 1.2) % 5.6) - 2.8, -1.485, 0.3]}><boxGeometry args={[0.05, 0.02, 0.88]} /><meshStandardMaterial color={AMBER} /></mesh>)}
        {t < T.falla - 0.1 ? <Tile w={0.62} h={0.62} d={0.5} map={chg} side={BLUE} p={[cx, -1.12, 0.35]} rot={[0, 0.25, 0]} /> : <Tile w={0.62} h={0.62} d={0.5} map={chgBad} side={RED} p={[fk * 0.6, lerp(3, -1.12, out(t, T.falla - 0.1, 0.18)) - fk * fk * 4 + Math.sin(fk * 3.14) * 0.9, 0.35 + fk * 1.4]} rot={[fk * 4, 0.25, fk * 3]} />}</Sc>
      {/* 11 · 227 errores, contados uno a uno */}
      <Sc a={T.asi} b={T.eso} ry={0.14}><group position={[0, 0.25, 0]}><Inst n={227} geo={cube} mat={block} f={errs} /></group></Sc>
      {/* 12 · sus propios datos */}
      <Sc a={T.eso} b={T.idea}><Bot g={g} s={2.0} p={[0, -1.4, 0]} mood={AMBER} /></Sc>
      {/* 13-14 · la que escribe no es la que revisa */}
      <Sc a={T.idea} b={T.sigue} ry={0.05}><Bot g={g} s={1.85} p={[-1.0, -0.85, 0]} mood={t > T.esc - 0.1 ? BLUE : undefined} ry={0.2} /><Bot g={g} s={1.85} p={[1.0, -0.85, 0]} mood={t > T.rev - 0.2 ? GREEN : undefined} ry={-0.6} band={1} /><Tile w={0.8} h={1.02} d={0.05} map={eA} side={BLUE} p={[-1.0, 0.95, 0]} s={back(t, T.esc - 0.1, 0.35)} /><sprite position={[0, 0.55, 0.8]} scale={[1, 1, 1].map((q) => q * 0.72 * back(t, A("no", 4) - 0.05, 0.35)) as V3}><spriteMaterial map={neq} toneMapped={false} /></sprite></Sc>
      <Sc a={T.sigue} b={T.fin} ry={0.03}><Crowd tex={tex} k={1} y={-2.0} /></Sc>
    </>
  );
};
const LBL: Lb[] = [
  { a: T.fian, b: T.tarea - 0.1, w: [0.4, -2.15, 0.8], x: 330, y: 1640, s: "CERO CONFIANZA", c: AMBER },
  { a: T.dos + 0.15, b: T.otros - 0.1, w: [-1.0, -2.1, 0.3], x: 70, y: 1590, s: "MODELO A", sub: "programa", c: BLUE }, { a: T.mod + 0.05, b: T.otros - 0.1, w: [1.0, -2.1, 0.3], x: 650, y: 1590, s: "MODELO B", sub: "programa", c: VIO },
  { a: T.otros + 0.3, b: T.nadie - 0.1, w: [-0.98, -1.95, 0.3], x: 70, y: 1570, s: "REVISOR 1", sub: "no sabe de quién es", c: GREEN }, { a: T.otros + 0.45, b: T.nadie - 0.1, w: [0.98, -1.95, 0.3], x: 640, y: 1570, s: "REVISOR 2", sub: "tampoco", c: GREEN },
  { a: T.cuanto - 0.1, b: T.idea - 0.1, w: [0.2, -2.3, 0.4], x: 330, y: 1640, s: "¿EL COSTE?", sub: "no lo dice", c: AMBER },
  { a: T.esc, b: T.sigue - 0.1, w: [-1.0, -1.75, 0.3], x: 100, y: 1540, s: "ESCRIBE", c: BLUE }, { a: T.rev, b: T.sigue - 0.1, w: [1.0, -1.75, 0.3], x: 680, y: 1540, s: "REVISA", c: GREEN },
];
/** Cifra grande en pantalla que cuenta hasta su valor. */
const Big: React.FC<{ a: number; b: number; from: number; to: number; at: number; d: number; sub: string; c: string; y: number; sub2?: [number, string, string] }> = ({ a, b, from, to, at, d, sub, c, y, sub2 }) => {
  const { t } = useT(), o = win(t, a, b, 0.15); if (o < 0.01) return null;
  const n = Math.round(lerp(from, to, io(t, at, d))).toString().replace(/\B(?=(\d{3})+$)/g, ".");
  return <div style={{ position: "absolute", left: 0, top: y, width: 1080, textAlign: "center", opacity: o, textShadow: "0 6px 30px #000, 0 0 8px #000" }}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 176, letterSpacing: -6, color: c, lineHeight: 1 }}>{n}</div><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: "#E3EEF3", marginTop: 8 }}>{sub}</div>{sub2 && t > sub2[0] ? <div style={{ display: "inline-block", marginTop: 18, fontFamily: MONO, fontWeight: 700, fontSize: 48, color: "#fff", background: sub2[2], borderRadius: 14, padding: "8px 28px", textShadow: "none", transform: `scale(${back(t, sub2[0], 0.3)})` }}>{sub2[1]}</div> : null}</div>;
};
export const FabricaAgentesReel: React.FC = () => {
  const { t } = useT();
  const im = useImgs(["nadella-freno/bot.png"]), v = FILES.map((f) => useGLB(`modelos3d/${f}.glb`)); // eslint-disable-line
  const g = Object.fromEntries(FILES.map((f, i) => [f, v[i]])) as Gl, end = ease(t, DURATION - 0.35, 0.35, Easing.in(Easing.quad));
  const F = "Lauren Tan, de Grok Bot, en X";
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {im && v.every(Boolean) ? <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 9], fov: 41 }} style={{ position: "absolute" }}><World g={g} im={im} /></ThreeCanvas> : null}
      <Audio src={staticFile("mix/fabrica-agentes.wav")} />
      <Over>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,13,19,.85) 0%, rgba(4,13,19,.45) 20%, rgba(4,13,19,0) 30%, rgba(4,13,19,0) 76%, rgba(4,13,19,.6) 100%)" }} />
        <Big a={-1} b={T.lau - 0.15} from={41200} to={67223} at={0.1} d={T.ag - 0.2} sub="agentes de IA en 7 días" c="#fff" y={610} />
        <Card src="fabrica-agentes/agents.png" a={T.lau - 0.05} b={T.cam - 0.2} y={440} w={1010} bg="#060709" from={F} tilt={3} />
        <Big a={T.cam + 0.1} b={T.truco - 0.15} from={0} to={4654} at={T.cam + 0.1} d={1.3} sub="cambios en el código" c={BLUE} y={400} sub2={[T.uno - 0.1, "1 deshecho", "#D92D3A"]} />
        <Big a={T.err - 0.1} b={T.eso - 0.15} from={0} to={227} at={T.err - 0.05} d={1.15} sub="errores parados a tiempo" c={RED} y={440} />
        <Card src="fabrica-agentes/substance.png" a={T.eso - 0.05} b={T.idea - 0.2} y={440} w={1010} bg="#060709" from={F} tilt={3} />
        <Labels list={LBL} cam={cam} />
        <Captions words={timing.words} keys={{ _hook: BLUE, caos: RED, uno: RED, truco: AMBER, ninguna: AMBER, dos: BLUE, ciegas: GREEN, examen: VIO, linux: GREEN, macos: GREEN, windows: GREEN, falla: RED, "227": RED, costado: AMBER, escribe: BLUE, revisa: GREEN, "noticiasde.ia": BLUE }} hook={["5 personas", "*y una fábrica de IA*"]} hookEnd={T.lau - 0.12} />
        {end > 0 ? <AbsoluteFill style={{ background: `rgba(6,16,23,${end})` }} /> : null}
      </Over>
    </AbsoluteFill>
  );
};
