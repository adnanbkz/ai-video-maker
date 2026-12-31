// Reel speedy 3D: Apple casi retira T3 Code por mencionar a Claude (2026-12-31). Voz: Emilio.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { GLB, useGLB } from "../../kit/glb";
import { CamFn, CamRig, Captions, Card, Env, Glow, Labels, Lb, Over, V3, Wd, back, io, keyed, lerp, out, useImgs } from "../../kit/speedy3d";
import { Motes, PH, PW, Ring, Sc, Sheet, Tile, bx, camKeys, txt, useCanvas, usePhone } from "../../kit/escenas3d";
import timingJson from "./timing.json";

const timing = timingJson as { duration: number; words: Wd[] };
export const DURATION = timing.duration + 1.0;
const A = makeA(timing.words), L = (n: number) => timing.words.find((w) => w.line === n)!.start;
const BLUE = "#4DA3FF", GREEN = "#3DDC97", RED = "#FF4B55", AMBER = "#FFC23D", CORAL = "#E8835F", BG = "#0A1A24";
const T = { echar: A("echar"), cl0: A("claude"), app: L(1), movil: A("móvil"), theo: L(2), aviso: L(3), d23: A("23"), siete: A("siete"), prob: L(4), nom: L(5), cl1: A("claude", 1), hora: L(6), h1: A("hora"), cinco: L(7), tardo: A("tardó"), ent: L(8), dos: A("dos"), plazo: L(9), d30: A("30"), mill: A("millón"), ese: L(10), aprob: A("aprobado"), ycl: L(11) + 0.4, yano: A("ya"), nombre: A("nombre"), si: L(13), marcas: A("marcas"), manda: L(14), sigue: L(15), fin: timing.duration + 2 };
const CK = camKeys([T.app, T.theo, T.aviso, T.prob, T.hora, T.cinco, T.ent, T.plazo, T.ese, T.ycl, T.si, T.manda, T.sigue]);
const HITS = [T.echar, T.dos, T.aprob];
const cam: CamFn = (t) => { const k = keyed(CK, t), h = HITS.find((x) => t > x && t < x + 0.35), sh = h === undefined ? 0 : (1 - (t - h) / 0.35) * 0.06; return { p: [k[0] + Math.sin(t * 0.7) * 0.12 + Math.sin(t * 83) * sh, k[1] + Math.cos(t * 0.9) * 0.07 + Math.cos(t * 71) * sh, k[2]], l: [k[3], k[4], k[5]] }; };

type Gl = Record<string, THREE.Group>; type Im = Record<string, HTMLImageElement>;
const FILES = ["iphone18promax", "hour", "gavel", "police"], IC = "apple-claude/icono.png", SS = "apple-claude/sesiones.png";
const ICON = ["#3DDC97", "#FFB547", "#4DA3FF", "#B58CFF", "#FF8FA3", "#5AD1E6", "#F4F6FA", "#8BC34A"];
const draw = (im: Im) => (c: CanvasRenderingContext2D, t: number) => {
  const home = t < T.app - 0.2 || t > T.si - 0.25;
  if (home) { const g = c.createLinearGradient(0, 0, PW, PH); g.addColorStop(0, "#16324A"); g.addColorStop(1, "#2B1C46"); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
    for (let i = 0; i < 20; i++) { const x = 52 + (i % 4) * 136, y = 210 + Math.floor(i / 4) * 176; if (i === 9) { const gone = t < T.app ? io(t, T.echar - 0.1, 0.2) : 0; if (gone > 0.5) { c.strokeStyle = "#fff"; c.lineWidth = 5; c.setLineDash([14, 10]); c.beginPath(); c.roundRect(x, y, 108, 108, 26); c.stroke(); c.setLineDash([]); } else { c.save(); c.beginPath(); c.roundRect(x, y, 108, 108, 26); c.clip(); c.drawImage(im[IC], x, y, 108, 108); c.restore(); } txt(c, "T3 Code", x + 54, y + 146, 26, "#fff", 600); continue; } bx(c, x, y, 108, 108, 26, ICON[(i * 5) % 8]); } return; }
  c.fillStyle = "#F4F5F7"; c.fillRect(0, 0, PW, PH); const i = im[SS], h = PW * i.height / i.width; c.drawImage(i, 0, (PH - h) / 2 + 20, PW, h);
};

const World: React.FC<{ g: Gl; im: Im }> = ({ g, im }) => {
  const { t } = useT(), tw = usePhone(draw(im));
  const icon = useCanvas(512, 512, (c) => { c.beginPath(); c.roundRect(0, 0, 512, 512, 116); c.clip(); c.drawImage(im[IC], 0, 0, 512, 512); }, [im]);
  const word = (s: string, bg: string, fg: string, sub: string) => (c: CanvasRenderingContext2D) => { c.fillStyle = bg; c.fillRect(0, 0, 900, 330); txt(c, s, 450, 190, 170, fg, 900); txt(c, sub, 450, 280, 54, fg, 700, "center", "'JetBrains Mono'"); };
  const cl = useCanvas(900, 330, word("Claude", CORAL, "#1F0F08", "en la descripción")), clR = useCanvas(900, 330, word("Claude", RED, "#fff", "en la descripción")), clN = useCanvas(900, 330, word("Claude", CORAL, "#1F0F08", "en el nombre"));
  const pega = (n: string) => (c: CanvasRenderingContext2D) => { c.fillStyle = "#5A1220"; c.fillRect(0, 0, 620, 620); c.fillStyle = RED; c.beginPath(); c.arc(310, 240, 150, 0, 7); c.fill(); txt(c, "!", 310, 335, 270, "#fff", 900); txt(c, n, 310, 530, 92, "#fff", 800); };
  const p1 = useCanvas(620, 620, pega("PEGA 1")), p2 = useCanvas(620, 620, pega("PEGA 2"));
  const ok = useCanvas(512, 512, (c) => { c.fillStyle = GREEN; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.strokeStyle = "#06131B"; c.lineWidth = 64; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(142, 262); c.lineTo(225, 345); c.lineTo(375, 170); c.stroke(); });
  const marca = (s: string) => (c: CanvasRenderingContext2D) => { c.fillStyle = "#16324A"; c.fillRect(0, 0, 900, 250); txt(c, s, 60, 160, 92, "#fff", 800, "left"); c.fillStyle = AMBER; c.beginPath(); c.arc(790, 125, 62, 0, 7); c.fill(); txt(c, "?", 790, 160, 100, "#14181C", 900); };
  const m1 = useCanvas(900, 250, marca("Nombre")), m2 = useCanvas(900, 250, marca("Subtítulo")), m3 = useCanvas(900, 250, marca("Descripción"));
  const tint = t < T.echar ? BLUE : t < T.app ? RED : t < T.aviso ? BLUE : t < T.hora ? RED : t < T.cinco ? GREEN : t < T.ese ? RED : t < T.ycl ? GREEN : t < T.si ? CORAL : BLUE;
  const Ph: React.FC<{ s: number; p: V3; ry?: number }> = ({ s, p, ry = 0 }) => <group position={p} rotation={[0, ry + Math.sin(t * 0.9) * 0.2, 0.02]}><GLB scene={g.iphone18promax} size={s} tweak={tw} /></group>;
  const Icon: React.FC<{ s: number; p: V3; rot?: V3 }> = ({ s, p, rot = [0, 0, 0] }) => s < 0.01 ? null : <group position={p} rotation={rot} scale={s}><Tile w={1} h={1} d={0.2} r={0.1} map={icon} side="#050608" /></group>;
  const ek = clamp01((t - T.echar) / 1.5), hx = 1.0 * Math.sin(t * 2);
  // icono: sale del hueco del móvil, vuela al frente y tiembla en el aire
  const q = out(t, T.echar - 0.12, 0.7);
  return (
    <>
      <color attach="background" args={[BG]} /><Env i={0.75} /><CamRig cam={cam} />
      <ambientLight intensity={0.5} /><directionalLight position={[3, 5, 7]} intensity={1.8} /><pointLight position={[-4, 2, -2]} intensity={60} color={tint} /><pointLight position={[4, -1, -2]} intensity={40} color="#7FDBDA" />
      <Glow c={tint} p={[0, 0, -4]} s={13} o={0.32} /><Motes />

      {/* 0 · el móvil escupe la app */}
      <Sc a={0} b={T.app}><group position={[0, -1.0, 0]}><Ph s={4.0} p={[0, 0, 0]} /></group>
        {ek > 0 ? <Icon s={lerp(0.36, 1.35, q)} p={[lerp(-0.34, 0.75, q), lerp(-0.62, 0.35, q), lerp(0.2, 1.5, q)]} rot={[0, Math.sin(t * 3) * 0.35, -0.2 + Math.sin(t * 11) * 0.05]} /> : null}
        <Ring at={T.echar} p={[0.2, -0.2, 0.9]} c={RED} />
        <Tile w={2.3} h={0.84} map={cl} side="#9A4A2C" p={[-0.5, -1.35, 1.35]} rot={[0, 0.15, 0.06 + Math.sin(t * 2) * 0.03]} s={back(t, T.cl0 - 0.35, 0.35)} /></Sc>
      {/* 1 · qué es T3 Code */}
      <Sc a={T.app} b={T.theo}><Ph s={3.6} p={[lerp(0, 0.55, io(t, A("manejar") - 0.3, 0.6)), -1.45, 0]} ry={-0.15} />{t > A("manejar") - 0.3 ? <group scale={back(t, A("manejar") - 0.25, 0.4)} position={[-1.05, -1.5, 0.6]} rotation={[0, 0.5 + Math.sin(t * 2) * 0.15, 0]}><GLB scene={g.police} size={1.5} /></group> : null}</Sc>
      {/* 2 · Theo */}
      <Sc a={T.theo} b={T.aviso}><Icon s={1.7} p={[0, -1.5, 0]} rot={[0, Math.sin(t * 2.4) * 0.5, 0]} /></Sc>
      {/* 3 · 23 de diciembre, siete días */}
      <Sc a={T.aviso} b={T.prob}><Sheet n="23" at={T.d23 - 0.3} p={[-0.85, -0.2, 0]} r={0.2} s={0.98} /><group position={[0.95, -0.2, 0]} rotation={[0, t * 0.7, Math.sin(t * 3) * 0.05]} scale={back(t, T.siete - 0.35, 0.4)}><GLB scene={g.hour} size={3.0} /></group></Sc>
      {/* 4-5 · el problema: una palabra */}
      <Sc a={T.prob} b={T.hora}><Tile w={3.1} h={1.14} map={t > T.cl1 ? clR : cl} side={t > T.cl1 ? "#8E1A26" : "#9A4A2C"} p={[0, -0.9, 0.4]} rot={[-0.05, Math.sin(t * 1.8) * 0.25, Math.sin(t * 40) * 0.02 * (t > T.cl1 && t < T.cl1 + 0.4 ? 1 : 0)]} s={back(t, T.nom - 0.2, 0.35) * (1 + 0.1 * Math.max(0, 1 - Math.abs(t - T.cl1 - 0.1) / 0.2))} /></Sc>
      {/* 6 · una hora */}
      <Sc a={T.hora} b={T.cinco}><group position={[0, -0.55, 0]} rotation={[0, t, io(t, T.hora + 0.3, 0.7) * Math.PI]}><GLB scene={g.hour} size={3.5} /></group></Sc>
      {/* 7 · cinco días esperando */}
      <Sc a={T.cinco} b={T.ent} ry={0.2}>{["24", "25", "26", "27", "28"].map((n, i) => <Sheet key={n} n={n} at={T.tardo - 0.1 + i * 0.28} p={[(i - 2) * 0.24, -0.55 + (i - 2) * 0.1, i * 0.3 - 0.6]} r={-0.1} s={1.15} />)}</Sc>
      {/* 8 · dos pegas nuevas */}
      <Sc a={T.ent} b={T.plazo}>{[p1, p2].map((m, i) => <Tile key={i} w={1.6} h={1.6} map={m} side="#8E1A26" p={[i ? 0.92 : -0.92, -1.15, 0.2]} rot={[0, (i ? -1 : 1) * 0.2 + hx * 0.05, 0]} s={back(t, T.dos - 0.1 + i * 0.3, 0.35)} />)}</Sc>
      {/* 9 · el 30 */}
      <Sc a={T.plazo} b={T.ese}><Sheet n="30" at={T.d30 - 0.45} p={[-0.8, -0.2, 0]} r={0.2} s={1.0} col={RED} /><group position={[0.95, -0.2, 0]} rotation={[0, t * 0.9, Math.sin(t * 20) * 0.03]}><GLB scene={g.hour} size={2.9} /></group></Sc>
      {/* 10 · aprobado */}
      <Sc a={T.ese} b={T.ycl}><group position={[0, -1.55, 0]}><Icon s={1.65} p={[0, 0, 0]} rot={[0, Math.sin(t * 2.2) * 0.35, 0]} /><sprite position={[0.85, -0.65, 0.8]} scale={[1, 1, 1].map((x) => x * 0.85 * back(t, T.aprob - 0.05, 0.35)) as V3}><spriteMaterial map={ok} toneMapped={false} /></sprite></group><Ring at={T.aprob} p={[0, -1.5, 0.3]} c={GREEN} /></Sc>
      {/* 11-12 · Claude se cae del nombre */}
      <Sc a={T.ycl} b={T.si}>{(() => { const k = clamp01((t - T.yano - 0.25) / 0.9); return <Tile w={3.0} h={1.1} map={clN} side="#9A4A2C" p={[k * 0.6, -1.35 - k * k * 5, 0.3 + k]} rot={[k * 1.2, Math.sin(t * 2) * 0.15, k * -1.3]} />; })()}<Icon s={1.35 * back(t, T.yano + 0.75, 0.4)} p={[0, -1.15, 0]} rot={[0, Math.sin(t * 2.2) * 0.4, 0]} /></Sc>
      {/* 13 · tu ficha */}
      <Sc a={T.si} b={T.manda}>{[m1, m2, m3].map((m, i) => <Tile key={i} w={3.2} h={0.89} map={m} side={AMBER} p={[0, 0.75 - i * 1.15, i * 0.15]} rot={[0, Math.sin(t * 1.5 + i) * 0.15, 0]} s={back(t, T.si + 0.3 + i * 0.35, 0.35) * (1 + 0.07 * Math.max(0, 1 - Math.abs(t - T.marcas - i * 0.25) / 0.2))} />)}</Sc>
      {/* 14 · mándaselo */}
      <Sc a={T.manda} b={T.sigue}><group position={[0, -0.6, 0]} rotation={[0.25, -0.35, 0]}>{(() => { const k = clamp01(1 - Math.abs(t - T.manda - 1.0) / 0.35); return <group rotation={[0, 0, k * 0.5]} position={[0, k * 0.4, 0]}><GLB scene={g.gavel} size={3.3} /></group>; })()}</group></Sc>
      {/* 15 · cierre */}
      <Sc a={T.sigue} b={T.fin}><group position={[0, -0.75, 0]}><Ph s={4.1} p={[0, 0, 0]} /></group></Sc>
    </>
  );
};
const LBL: Lb[] = [
  { a: A("manejar"), b: T.theo - 0.1, w: [-1.05, -2.1, 0.8], x: 60, y: 1640, s: "TUS AGENTES", c: BLUE },
  { a: T.theo + 0.3, b: T.aviso - 0.1, w: [0, -2.2, 0.3], x: 340, y: 1610, s: "THEO BROWNE", sub: "creador de la app", c: BLUE },
  { a: T.d23, b: T.prob - 0.1, w: [-0.85, -1.05, 0.2], x: 120, y: 1390, s: "PRIMER AVISO", c: RED }, { a: T.siete, b: T.prob - 0.1, w: [0.95, -1.6, 0.2], x: 640, y: 1500, s: "7 DÍAS", sub: "para arreglarlo", c: AMBER },
  { a: A("cambió"), b: T.cinco - 0.1, w: [0.2, -1.9, 0.2], x: 360, y: 1560, s: "1 HORA", sub: "según Theo", c: GREEN },
  { a: A("cinco"), b: T.ent - 0.1, w: [0.2, -1.6, 0.7], x: 350, y: 1500, s: "5 DÍAS", sub: "de espera", c: RED },
  { a: T.mill - 0.1, b: T.ese - 0.1, w: [0, -1.3, 0.2], x: 210, y: 1480, s: "1 MILLÓN DE USUARIOS", sub: "según Theo", c: AMBER },
  { a: T.nombre, b: T.si - 0.1, w: [0, -1.7, 0.3], x: 250, y: 1520, s: "AHORA SE LLAMA", sub: "Remote Coding Agents", c: GREEN },
];
export const AppleClaudeReel: React.FC = () => {
  const { t } = useT();
  const im = useImgs([IC, SS]), v = FILES.map((f) => useGLB(`modelos3d/${f}.glb`)); // eslint-disable-line
  const g = Object.fromEntries(FILES.map((f, i) => [f, v[i]])) as Gl, end = ease(t, DURATION - 0.35, 0.35, Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {im && v.every(Boolean) ? <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 9], fov: 41 }} style={{ position: "absolute" }}><World g={g} im={im} /></ThreeCanvas> : null}
      <Audio src={staticFile("mix/apple-claude.wav")} />
      <Over>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,13,19,.85) 0%, rgba(4,13,19,.45) 20%, rgba(4,13,19,0) 30%, rgba(4,13,19,0) 76%, rgba(4,13,19,.6) 100%)" }} />
        <Card src="apple-claude/tienda.png" a={T.app - 0.05} b={T.theo - 0.2} y={440} w={800} bg="#222" from="App Store, hoy" />
        <Card src="apple-claude/post.png" a={T.theo - 0.05} b={T.aviso - 0.2} y={440} w={960} bg="#16202A" />
        <Card src="apple-claude/motivo.png" a={T.prob - 0.05} b={T.hora - 0.2} y={440} w={980} bg="#16202A" />
        <Card src="apple-claude/plazo.jpg" a={T.ent - 0.05} b={T.plazo - 0.2} y={440} w={1000} bg="#fff" from="lo que veía Theo en Apple" tilt={3} />
        <Card src="apple-claude/aprobado.jpg" a={T.ese + 0.1} b={T.ycl - 0.2} y={440} w={860} bg="#0C1220" from="móvil de Theo · 30 dic" />
        <Card src="apple-claude/tienda.png" a={T.yano - 0.1} b={T.si - 0.2} y={440} w={900} bg="#222" from="App Store, hoy" />
        <Labels list={LBL} cam={cam} />
        <Captions words={timing.words} keys={{ _hook: CORAL, claude: CORAL, t3: BLUE, theo: BLUE, "23": RED, siete: AMBER, problema: RED, hora: GREEN, cinco: RED, dos: RED, "30": RED, millon: AMBER, aprobado: GREEN, marcas: AMBER, "noticiasde.ia": BLUE }} hook={["Casi fuera de Apple", "*por decir Claude*"]} hookEnd={T.app - 0.12} />
        {end > 0 ? <AbsoluteFill style={{ background: `rgba(6,16,23,${end})` }} /> : null}
      </Over>
    </AbsoluteFill>
  );
};
