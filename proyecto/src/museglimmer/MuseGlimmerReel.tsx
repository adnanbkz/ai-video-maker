// Reel "Muse Glimmer 1.5 de Meta en tu ordenador" (2026-12-22). Voz IA Emilio (tomas por frase, receta del reel wifi).
// Mundo: el estudio oscuro de plastilina mate del reel wifi v3 (el que gustó), con objetos propios en 3D y las
// capturas reales enteras del blog de Meta y de Ollama. Mascota abajo en el centro.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useT } from "../kit/motion";
import { Mascota3D, Gesto3D } from "../kit/mascota3d";
import { StudioSky, StudioFloor } from "../wifi/escena2";
import timingJson from "../museglimmer.timing.json";
import envJson from "../museglimmer.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 1.0;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  ordenador: A("ordenador"),
  se: A("se"),
  muse: A("muse"),
  mal: A("mal"),
  al: A("al"),
  funciona: A("funciona"),
  internet: A("internet"),
  encadena: A("encadena"),
  en: A("en", 1),
  saca: A("saca"),
  n74: A("74"),
  la: A("la"),
  n4: A("4"),
  no: A("no"),
  pero: A("pero"),
  casa: A("casa"),
  segun: A("según"),
  eso: A("eso"),
  grafica: A("gráfica"),
  n24: A("24"),
  mac: A("mac"),
  n32: A("32"),
  actualiza: A("actualiza"),
  escribe: A("escribe"),
  ollama2: A("ollama", 1),
  con: A("con", 1),
  v15b: A("1.5", 1),
  sin: A("sin", 1),
  viejo: A("viejo"),
  agosto: A("agosto"),
  mandaselo: A("mándaselo"),
  n4090: A("4090"),
  polvo: A("polvo"),
  end: timing.words[timing.words.length - 1].end,
};

export const C = {
  meta: "#0866FF",
  metaL: "#4C9BFF",
  cyan: "#22E4FF",
  green: "#2BEA8A",
  yellow: "#FFD23F",
  orange: "#FF8A3D",
  red: "#FF3D6E",
  violet: "#9B6BFF",
  white: "#FFFFFF",
};

const PH = {
  hook: [0, T.se - 0.05],
  name: [T.se - 0.05, T.al - 0.05],
  box: [T.al - 0.05, T.funciona - 0.05],
  offline: [T.funciona - 0.05, T.en - 0.05],
  bench: [T.en - 0.05, T.no - 0.05],
  smart: [T.no - 0.05, T.eso - 0.05],
  hw: [T.eso - 0.05, T.actualiza - 0.05],
  cmd: [T.actualiza - 0.05, T.con - 0.05],
  trap: [T.con - 0.05, T.mandaselo - 0.05],
  cta: [T.mandaselo - 0.05, 999],
} as const;
type PhK = keyof typeof PH;
const inPh = (t: number, k: PhK) => t >= PH[k][0] && t < PH[k][1];

const pop = (t: number, tin: number, tout: number) => Math.min(ease(t, tin, 0.28), 1 - ease(t, tout - 0.2, 0.2));

// ================= 3D =================
const RoundBox: React.FC<{ w: number; h: number; d: number; r?: number; color: string; emissive?: string; ei?: number; rough?: number; metal?: number; position?: [number, number, number]; rotation?: [number, number, number] }> = ({
  w, h, d, r = 0.1, color, emissive, ei = 0, rough = 0.72, metal = 0, position, rotation,
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    s.moveTo(x + rr, y);
    s.lineTo(x + w - rr, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rr);
    s.lineTo(x + w, y + h - rr);
    s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    s.lineTo(x + rr, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rr);
    s.lineTo(x, y + rr);
    s.quadraticCurveTo(x, y, x + rr, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, d - rr), bevelEnabled: true, bevelThickness: rr / 2, bevelSize: rr / 2, bevelSegments: 4, curveSegments: 8 });
    g.center();
    return g;
  }, [w, h, d, r]);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: emissive ?? "#000000", emissiveIntensity: ei }),
    [color, emissive, ei, rough, metal],
  );
  return <mesh geometry={geo} material={mat} position={position} rotation={rotation} />;
};

// pantalla con código (textura de canvas, se desplaza)
const useCodeTex = (accent: string) =>
  useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 1024;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#0E1420";
    g.fillRect(0, 0, 512, 1024);
    const cols = [accent, "#8FA3BF", "#FFD23F", "#2BEA8A", "#FF8A3D", "#C7D2E4"];
    let y = 20;
    let s = 3;
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    while (y < 1010) {
      let x = 20 + Math.floor(rnd() * 4) * 26;
      const n = 1 + Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) {
        const w = 30 + rnd() * 120;
        g.fillStyle = cols[Math.floor(rnd() * cols.length)];
        g.globalAlpha = 0.85;
        g.fillRect(x, y, w, 12);
        x += w + 14;
      }
      y += 26;
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 0.5);
    return tex;
  }, [accent]);

const Laptop: React.FC<{ t: number; color?: string; accent?: string; glow?: number; position?: [number, number, number]; rotY?: number; scale?: number }> = ({
  t, color = "#3A3433", accent = C.metaL, glow = 1, position, rotY = 0, scale = 1,
}) => {
  const tex = useCodeTex(accent);
  tex.offset.y = (t * 0.06) % 1;
  const scr = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <RoundBox w={3.0} h={0.14} d={2.0} r={0.06} color={color} position={[0, 0.07, 0]} />
      <RoundBox w={1.0} h={0.02} d={0.55} r={0.01} color="#2A2524" position={[0, 0.15, 0.55]} />
      <group position={[0, 0.12, -0.95]} rotation={[-0.22, 0, 0]}>
        <RoundBox w={3.0} h={1.95} d={0.1} r={0.06} color={color} position={[0, 0.98, 0]} />
        <mesh position={[0, 0.98, 0.056]} material={scr}>
          <planeGeometry args={[2.72, 1.68]} />
        </mesh>
        <pointLight position={[0, 1.0, 0.8]} intensity={4 * glow} distance={4} color={accent} />
      </group>
    </group>
  );
};

// logo de Meta: lazo infinito azul
class Lemniscate extends THREE.Curve<THREE.Vector3> {
  getPoint(u: number, target = new THREE.Vector3()) {
    const a = u * Math.PI * 2;
    const d = 1 + Math.sin(a) ** 2;
    return target.set((1.25 * Math.cos(a)) / d, (0.95 * Math.sin(a) * Math.cos(a)) / d, 0.18 * Math.sin(a));
  }
}
const MetaLogo: React.FC<{ position: [number, number, number]; scale: number; rot: number }> = ({ position, scale, rot }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new Lemniscate(), 200, 0.17, 18, true), []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.meta, roughness: 0.25, clearcoat: 1, emissive: C.meta, emissiveIntensity: 0.25 }), []);
  return <mesh geometry={geo} material={mat} position={position} scale={scale} rotation={[0.1, rot, 0]} />;
};

// caja misteriosa con "?" (bucle abierto). open 0..1 levanta la tapa
const useQTex = () =>
  useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#C98A4B";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#8C5A2B";
    g.lineWidth = 14;
    g.strokeRect(10, 10, 236, 236);
    g.fillStyle = "#FFF4E0";
    g.font = "900 190px Inter, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("?", 128, 140);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
const MysteryBox: React.FC<{ t: number; position: [number, number, number]; scale: number; open: number }> = ({ t, position, scale, open }) => {
  const tex = useQTex();
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), [tex]);
  const plain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#C98A4B", roughness: 0.8 }), []);
  return (
    <group position={position} scale={scale} rotation={[0, Math.sin(t * 1.3) * 0.35 + 0.3, 0]}>
      <mesh material={[mat, mat, plain, plain, mat, mat]}>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
      </mesh>
      <group position={[0, 0.6, -0.62]} rotation={[-open * 1.9, 0, 0]}>
        <mesh position={[0, 0.06, 0.62]} material={plain}>
          <boxGeometry args={[1.3, 0.12, 1.3]} />
        </mesh>
      </group>
      {open > 0 && <pointLight position={[0, 1.1, 0]} intensity={10 * open} distance={4} color={C.yellow} />}
    </group>
  );
};

// barra de la comparativa
const Bar: React.FC<{ h: number; color: string; x: number }> = ({ h, color, x }) => (
  <group position={[x, 0, 0]}>
    <RoundBox w={1.1} h={Math.max(0.06, h)} d={1.1} r={0.08} color={color} emissive={color} ei={0.15} position={[0, Math.max(0.06, h) / 2, 0]} />
  </group>
);

// casa abierta por delante con el portátil dentro
const House: React.FC<{ t: number; position: [number, number, number]; scale: number }> = ({ t, position, scale }) => {
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ color: "#B4473A", roughness: 0.8 }), []);
  return (
    <group position={position} scale={scale} rotation={[0, -0.35, 0]}>
      <RoundBox w={4.2} h={0.16} d={3.2} r={0.05} color="#5A4A44" position={[0, 0.08, 0]} />
      <RoundBox w={0.18} h={2.6} d={3.2} r={0.05} color="#E8DCCB" position={[-2.0, 1.4, 0]} />
      <RoundBox w={0.18} h={2.6} d={3.2} r={0.05} color="#E8DCCB" position={[2.0, 1.4, 0]} />
      <RoundBox w={4.2} h={2.6} d={0.18} r={0.05} color="#DDCFBC" position={[0, 1.4, -1.5]} />
      <mesh position={[0, 3.45, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]} material={roof}>
        <coneGeometry args={[3.35, 1.5, 4]} />
      </mesh>
      <Laptop t={t} position={[0, 0.16, 0.1]} scale={0.75} />
    </group>
  );
};

// gráfica de 24 GB (diseño propio, sin marca)
const Gpu: React.FC<{ t: number; position: [number, number, number]; scale: number; rgb: number; dust: number }> = ({ t, position, scale, rgb, dust }) => {
  const blade = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2B2B30", roughness: 0.6 }), []);
  const hue = (t * 0.25) % 1;
  const strip = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), []);
  strip.color.setHSL(hue, 0.9, 0.35 + 0.25 * rgb);
  strip.color.lerp(new THREE.Color("#3A3838"), 1 - rgb);
  const dustMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9C948C", roughness: 1 }), []);
  const spin = rgb > 0.05 ? t * 9 : t * 0.3;
  const dustPts = useMemo(() => {
    const out: [number, number, number, number][] = [];
    let s = 7;
    const r = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    for (let i = 0; i < 70; i++) out.push([-1.9 + r() * 3.8, 0.55 + r() * 0.08, -0.15 + r() * 0.5, 0.03 + r() * 0.05]);
    return out;
  }, []);
  return (
    <group position={position} scale={scale} rotation={[0.25, -0.35, 0]}>
      <RoundBox w={4.2} h={1.1} d={0.5} r={0.12} color="#4A4648" metal={0.3} rough={0.5} />
      <mesh position={[0, -0.5, 0.18]} material={strip}>
        <boxGeometry args={[3.9, 0.05, 0.08]} />
      </mesh>
      {[-1.3, 0, 1.3].map((x, i) => (
        <group key={i} position={[x, 0, 0.27]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.04, 32]} />
            <meshStandardMaterial color="#1E1D21" roughness={0.7} />
          </mesh>
          <group rotation={[0, 0, spin + i]}>
            {Array.from({ length: 7 }).map((_, k) => (
              <mesh key={k} rotation={[0, 0, (k / 7) * Math.PI * 2]} position={[0, 0, 0.03]} material={blade}>
                <boxGeometry args={[0.1, 0.84, 0.02]} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      {dust > 0 &&
        dustPts.map(([x, y, z, r], i) => {
          const fly = 1 - dust; // 0 = posado, 1 = volado
          return (
            <mesh key={i} position={[x + fly * (x * 0.8 + 1.5), y + fly * (1 + (i % 5) * 0.4), z + fly * 1.5]} scale={r * (1 - fly * 0.6)} material={dustMat}>
              <sphereGeometry args={[1, 6, 6]} />
            </mesh>
          );
        })}
    </group>
  );
};

// cámara: siempre en movimiento
const camFor = (t: number): { pos: [number, number, number]; look: [number, number, number] } => {
  const sw = Math.sin(t * 0.7) * 0.4;
  const ph = (Object.keys(PH) as PhK[]).find((k) => inPh(t, k)) ?? "cta";
  const loc = t - PH[ph][0];
  const push = Math.min(loc, 5) * 0.22;
  switch (ph) {
    case "hook": {
      const k = ease(t, 0, 3.0);
      return { pos: [sw - 1.2 + k * 1.0, 3.6 - k * 0.6, 11.5 - k * 3.2], look: [0, 1.5, 0] };
    }
    case "bench":
      return { pos: [sw * 0.6 + 1.2, 3.0, 13 - push], look: [0, 1.2, 0] };
    case "box":
    case "trap":
      return { pos: [sw * 0.5, 3.6, 13.5 - push * 0.6], look: [0, 1.3, 0] };
    case "smart":
      return { pos: [sw * 0.6 + Math.sin(loc * 0.5) * 0.8, 4.8, 15.5 - push], look: [0, 1.2, 0] };
    case "hw":
      return { pos: [sw * 0.7, 3.4 + Math.sin(loc) * 0.2, 12.5 - push], look: [0, 1.6, 0] };
    case "cta":
      return { pos: [sw * 0.5 + 0.8, 2.6, 9.5 - push * 0.6], look: [0, 1.4, 0] };
    default:
      return { pos: [sw - 0.5 + push * 0.2, 3.5, 11.5 - push], look: [0, 1.6, 0] };
  }
};
const CamRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camFor(t);
    camera.position.set(...c.pos);
    camera.lookAt(...c.look);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const World: React.FC<{ t: number }> = ({ t }) => {
  // logo de Meta entra volando en la pantalla del portátil
  const fly = ease(t, 0.0, 2.4);
  const logoPos: [number, number, number] = [-3.4 + fly * 3.4, 2.0 - fly * 0.9, 1.6 - fly * 2.0];
  const logoScale = (1 - ease(t, 2.4, 0.4)) * (0.9 - fly * 0.35) + 0.0001;
  const showLaptop = inPh(t, "hook") || inPh(t, "name") || inPh(t, "box") || inPh(t, "offline") || inPh(t, "cmd") || inPh(t, "trap");
  const laptopIn = inPh(t, "hook") ? 1 : 1;
  const boxIn = ease(t, T.al - 0.05, 0.4) * (t < T.mandaselo - 0.05 ? 1 : 0) * (inPh(t, "box") || inPh(t, "trap") ? 1 : 0);
  const boxOpen = ease(t, T.con, 0.6);
  const barK = ease(t, T.saca, 1.0);
  const barOld = ease(t, T.la, 0.6);
  const houseIn = ease(t, T.pero - 0.1, 0.5);
  const hwIn = ease(t, PH.hw[0], 0.5);
  const ctaIn = ease(t, PH.cta[0], 0.5);
  const clean = 1 - ease(t, T.polvo, 0.9);
  const rgb = ease(t, T.polvo + 0.2, 0.5);
  return (
    <>
      <StudioSky />
      <fog attach="fog" args={["#120D0C", 14, 42]} />
      <ambientLight intensity={0.4} color="#FFE2CC" />
      <hemisphereLight args={["#FFD9BF", "#2A1510", 0.6]} />
      <directionalLight position={[-5, 9, 7]} intensity={2.4} color="#FFE6CC" />
      <directionalLight position={[6, 4, -5]} intensity={1.0} color="#FF9A6B" />
      <CamRig t={t} />
      <StudioFloor />
      {showLaptop && laptopIn > 0 && <Laptop t={t} position={inPh(t, "box") || inPh(t, "trap") ? [-0.9, 0, -0.6] : [0, 0, 0]} />}
      {t < 2.9 && <MetaLogo position={logoPos} scale={logoScale} rot={t * 1.4} />}
      {boxIn > 0 && <MysteryBox t={t} position={[1.5, 0.6 + (1 - boxIn) * 2.5, 0.9]} scale={boxIn * (1 - ease(t, T.viejo - 0.2, 0.35)) + 0.0001} open={inPh(t, "trap") ? boxOpen : 0} />}
      {inPh(t, "bench") && (
        <group position={[0, 0, 0]}>
          <Bar h={3.6 * barK} color={C.meta} x={-0.75} />
          <Bar h={0.26 * barOld} color="#8A817C" x={0.75} />
        </group>
      )}
      {inPh(t, "smart") && houseIn > 0 && <House t={t} position={[0, 0, 0]} scale={houseIn * 0.85} />}
      {inPh(t, "hw") && (
        <group>
          <Gpu t={t} position={[-1.15, 2.6 + (1 - hwIn) * 3, 0]} scale={0.62 * hwIn} rgb={1} dust={0} />
          <group scale={ease(t, T.mac - 0.3, 0.4)}>
            <Laptop t={t} color="#C9C6C2" accent={C.cyan} position={[1.2, 0, 0.4]} rotY={-0.4} scale={0.7} />
          </group>
        </group>
      )}
      {inPh(t, "cta") && <Gpu t={t} position={[0, 1.4, 0]} scale={0.55 * ctaIn + 0.0001} rgb={rgb} dust={clean} />}
    </>
  );
};

// ================= HTML =================
const darkCard: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(38,30,28,0.95), rgba(20,15,14,0.95))",
  border: "3px solid rgba(255,255,255,0.14)",
  borderRadius: 30,
  boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
};

// marco de captura real: la imagen entera, sin recortar
const Shot: React.FC<{ src: string; v: number; top: number; w?: number; children?: React.ReactNode }> = ({ src, v, top, w = 940, children }) => {
  if (v <= 0) return null;
  return (
    <Abs style={{ left: (1080 - w) / 2, top, width: w, opacity: v, transform: `scale(${0.88 + 0.12 * v}) translateY(${(1 - v) * 50}px)` }}>
      <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", border: "4px solid rgba(255,255,255,0.9)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", background: "#fff" }}>
        <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
        {children}
      </div>
    </Abs>
  );
};

// caja de selección tipo Figma sobre una zona (en % de la imagen)
const Sel: React.FC<{ x: number; y: number; w: number; h: number; col: string; k: number }> = ({ x, y, w, h, col, k }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${w * k}%`, height: `${h}%`, border: `5px solid ${col}`, background: `${col}22`, borderRadius: 6 }}>
      {[
        [-8, -8],
        [-8, "calc(100% - 7px)"],
        ["calc(100% - 7px)", -8],
        ["calc(100% - 7px)", "calc(100% - 7px)"],
      ].map(([l, tp], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: tp, width: 14, height: 14, background: "#fff", border: `3px solid ${col}` }} />
      ))}
    </div>
  );
};

const Hook: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, 0, T.se - 0.05);
  if (v <= 0) return null;
  const k2 = ease(t, T.ordenador - 0.1, 0.3);
  return (
    <>
      <Abs style={{ left: 0, width: 1080, top: 470, textAlign: "center", opacity: v }}>
        <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: 92, color: "#fff", letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>
          <span style={{ color: C.metaL }}>Meta</span> en tu ordenador
        </div>
      </Abs>
      <Abs style={{ left: 0, width: 1080, top: 600, textAlign: "center", opacity: k2, transform: `translateY(${(1 - k2) * 20}px)` }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#FFE6CC", background: "rgba(20,15,14,0.8)", padding: "10px 22px", borderRadius: 12 }}>sin nube · sin cuenta · local</span>
      </Abs>
    </>
  );
};

const NameCard: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.name[0], PH.name[1]);
  const sel = ease(t, T.muse, 0.4);
  const x = ease(t, T.mal - 0.05, 0.25);
  return (
    <>
      <Shot src="museglimmer/c_meta_titulo.png" v={v} top={470}>
        <Sel x={12} y={29} w={66} h={18} col={C.meta} k={sel} />
      </Shot>
      {x > 0 && v > 0 && (
        <Abs style={{ left: 0, width: 1080, top: 900, textAlign: "center", opacity: v }}>
          <span style={{ display: "inline-block", transform: `scale(${1.5 - 0.5 * x}) rotate(-6deg)`, opacity: x, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", background: C.red, padding: "8px 30px", borderRadius: 12 }}>
            ✕ instalado mal
          </span>
        </Abs>
      )}
    </>
  );
};

const BoxNote: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.al + 0.1, PH.box[1]);
  if (v <= 0) return null;
  return (
    <Abs style={{ left: 120, top: 560, opacity: v, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#fff", ...darkCard, padding: "20px 30px" }}>
      La respuesta, al final
    </Abs>
  );
};

const Offline: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.offline[0], PH.offline[1]);
  if (v <= 0) return null;
  const slash = ease(t, T.internet, 0.3);
  const tasks = ["Lee tu proyecto", "Escribe el código", "Lanza las pruebas"];
  return (
    <>
      <Abs style={{ left: 90, top: 480, width: 300, height: 260, opacity: v, ...darkCard, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={200} height={170} viewBox="-100 -100 200 170">
          {[30, 60, 90].map((r, i) => (
            <path key={i} d={`M ${-r * 0.75} ${-r * 0.55} A ${r} ${r} 0 0 1 ${r * 0.75} ${-r * 0.55}`} transform="translate(0,40)" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.85} />
          ))}
          <circle cx={0} cy={40} r={11} fill="#fff" />
          <line x1={-80} y1={-80} x2={-80 + 160 * slash} y2={-80 + 140 * slash} stroke={C.red} strokeWidth={18} strokeLinecap="round" />
        </svg>
      </Abs>
      <Abs style={{ left: 430, top: 470, width: 560, opacity: v }}>
        {tasks.map((x, i) => {
          const k = ease(t, T.encadena + i * 0.35, 0.25);
          const done = t > T.encadena + i * 0.35 + 0.35;
          return (
            <div key={x} style={{ ...darkCard, opacity: k, transform: `translateX(${(1 - k) * 60}px)`, marginBottom: 18, padding: "18px 26px", display: "flex", alignItems: "center", gap: 20, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff" }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, border: `4px solid ${done ? C.green : "rgba(255,255,255,0.4)"}`, background: done ? C.green : "transparent", color: "#10201A", fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {done ? "✓" : ""}
              </div>
              {x}
            </div>
          );
        })}
      </Abs>
    </>
  );
};

const Bench: React.FC<{ t: number }> = ({ t }) => {
  const shot = pop(t, PH.bench[0], T.saca + 0.1);
  const sel = ease(t, T.en + 0.5, 0.5);
  const nums = ease(t, T.saca, 1.0);
  const old = ease(t, T.la, 0.5);
  const v = pop(t, T.saca, PH.bench[1]);
  return (
    <>
      <Shot src="museglimmer/meta_f_evals.png" v={shot} top={430} w={760}>
        <Sel x={2} y={34.6} w={96} h={5.6} col={C.yellow} k={sel} />
      </Shot>
      {v > 0 && (
        <>
          <Abs style={{ left: 0, width: 1080, top: 450, textAlign: "center", opacity: v, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "rgba(255,255,255,0.85)" }}>
            DeepSWE · programar con agentes
          </Abs>
          <Abs style={{ left: 150, top: 530, width: 360, textAlign: "center", opacity: v }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>{(74.1 * nums).toFixed(1).replace(".", ",")}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: C.metaL }}>Glimmer 1.5</div>
          </Abs>
          <Abs style={{ left: 570, top: 530, width: 360, textAlign: "center", opacity: v * old }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#CFC6C0", textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>4,4</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#CFC6C0" }}>Glimmer 1.0</div>
          </Abs>
        </>
      )}
    </>
  );
};

const Smart: React.FC<{ t: number }> = ({ t }) => {
  const shot = pop(t, PH.smart[0], T.pero);
  const v = pop(t, T.pero, PH.smart[1]);
  const seg = ease(t, T.segun, 0.3);
  return (
    <>
      <Shot src="museglimmer/meta_f_aa.png" v={shot} top={440} w={960}>
        <Sel x={32.5} y={36.5} w={9} h={7} col={C.meta} k={ease(t, T.no + 0.2, 0.3)} />
        <Sel x={36} y={22} w={10.5} h={7} col={C.red} k={ease(t, T.no + 0.7, 0.3)} />
      </Shot>
      {v > 0 && (
        <Abs style={{ left: 0, width: 1080, top: 470, textAlign: "center", opacity: v }}>
          <div style={{ display: "inline-block", ...darkCard, padding: "18px 34px", fontFamily: SANS, fontWeight: 900, fontSize: 54, color: "#fff" }}>
            El mejor que <span style={{ color: C.yellow }}>cabe en tu casa</span>
            <div style={{ fontSize: 30, fontWeight: 700, color: "rgba(255,255,255,0.7)", marginTop: 6, opacity: seg }}>según Meta</div>
          </div>
        </Abs>
      )}
    </>
  );
};

const Hw: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.hw[0], PH.hw[1]);
  if (v <= 0) return null;
  const a = ease(t, T.n24 - 0.1, 0.3);
  const b = ease(t, T.n32 - 0.2, 0.3);
  const tag = (txt: string, sub: string, k: number, left: number, top: number, col: string) => (
    <Abs style={{ left, top, opacity: k * v, transform: `translateY(${(1 - k) * 30}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: "#fff", lineHeight: 1, textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>{txt}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: col, marginTop: 6, letterSpacing: 2 }}>{sub}</div>
    </Abs>
  );
  return (
    <>
      {tag("24 GB", "GRÁFICA", a, 110, 470, C.cyan)}
      {tag("32 GB", "MAC", b, 690, 1010, C.yellow)}
    </>
  );
};

const CMD = "ollama run muse-glimmer-1.5";
const Terminal: React.FC<{ t: number; text: string; cursor: boolean; note?: React.ReactNode; v: number; top: number }> = ({ text, cursor, note, v, top }) => {
  if (v <= 0) return null;
  return (
    <Abs style={{ left: 60, top, width: 960, opacity: v, transform: `scale(${0.9 + 0.1 * v})`, ...darkCard, padding: "22px 30px 30px", background: "rgba(12,12,16,0.96)" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
        ))}
        <div style={{ marginLeft: 20, fontFamily: MONO, fontSize: 22, color: "rgba(255,255,255,0.5)" }}>Terminal</div>
      </div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: "#fff", whiteSpace: "nowrap" }}>
        <span style={{ color: C.green }}>$ </span>
        {text}
        {cursor ? <span style={{ background: "#fff", color: "#000" }}>&nbsp;</span> : null}
      </div>
      {note}
    </Abs>
  );
};

const Cmd: React.FC<{ t: number }> = ({ t }) => {
  const shot = pop(t, PH.cmd[0], T.escribe + 0.15);
  const sel = ease(t, T.actualiza + 0.5, 0.4);
  const v = pop(t, T.escribe, PH.cmd[1] + 0.3);
  const typed = CMD.slice(0, Math.max(0, Math.floor((t - T.ollama2 + 0.05) * 22)));
  const upd = ease(t, T.escribe + 0.1, 0.3);
  return (
    <>
      <Shot src="museglimmer/c_ollama_nuevo.png" v={shot} top={500}>
        <Sel x={15} y={31} w={18} h={8} col={C.green} k={sel} />
      </Shot>
      <Terminal
        t={t}
        v={inPh(t, "cmd") ? v : 0}
        top={560}
        text={typed}
        cursor={Math.floor(t * 3) % 2 === 0}
        note={
          <div style={{ marginTop: 18, fontFamily: MONO, fontSize: 28, color: "rgba(255,255,255,0.65)", opacity: upd }}>
            Ollama 0.40.25 o posterior
          </div>
        }
      />
    </>
  );
};

const Trap: React.FC<{ t: number }> = ({ t }) => {
  if (!inPh(t, "trap")) return null;
  const v = ease(t, PH.trap[0], 0.2);
  const hl = ease(t, T.v15b - 0.05, 0.3);
  const del = clamp01((t - T.sin) / 0.35);
  const text = t < T.sin ? CMD : CMD.slice(0, CMD.length - Math.round(4 * del));
  const old = ease(t, T.viejo - 0.1, 0.35);
  const out = 1 - ease(t, PH.trap[1] - 0.2, 0.2);
  return (
    <>
      <Terminal
        t={t}
        v={v * out * (1 - old * 0.0)}
        top={480}
        text={text}
        cursor={t > T.sin}
        note={
          t < T.sin ? (
            <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 28, color: C.yellow, opacity: hl }}>
              {"                       "}↑ no te lo olvides: -1.5
            </div>
          ) : null
        }
      />
      {t < T.sin && hl > 0 && (
        <Abs style={{ left: 60 + 30 + 44 * 0.6 * 25, top: 480 + 70, width: 44 * 0.6 * 4 + 16, height: 64, border: `5px solid ${C.yellow}`, background: `${C.yellow}22`, borderRadius: 8, opacity: hl * out }} />
      )}
      <Shot src="museglimmer/c_ollama_viejo.png" v={old * out} top={760} w={900}>
        <Sel x={14.5} y={30} w={21} h={9} col={C.red} k={ease(t, T.viejo + 0.1, 0.3)} />
        <Sel x={25} y={38} w={14} h={5.5} col={C.red} k={ease(t, T.agosto, 0.3)} />
      </Shot>
      {old > 0 && (
        <Abs style={{ left: 0, width: 1080, top: 1160, textAlign: "center", opacity: old * out }}>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#fff", background: C.red, padding: "8px 26px", borderRadius: 12 }}>el modelo viejo de agosto</span>
        </Abs>
      )}
    </>
  );
};

const Cta: React.FC<{ t: number }> = ({ t }) => {
  const v = ease(t, T.mandaselo, 0.3);
  if (v <= 0) return null;
  const p = ease(t, T.n4090, 0.3);
  return (
    <>
      <Abs style={{ left: 0, width: 1080, top: 470, textAlign: "center", opacity: v }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 20, ...darkCard, padding: "16px 32px", fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#fff" }}>
          <svg width={54} height={54} viewBox="0 0 24 24">
            <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
          </svg>
          Mándaselo
        </div>
      </Abs>
      <Abs style={{ left: 0, width: 1080, top: 1060, textAlign: "center", opacity: p }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: "#FFE6CC", letterSpacing: 2 }}>RTX 4090 · 24 GB</span>
      </Abs>
    </>
  );
};

// ---------- subtítulos arriba ----------
const KEY: Record<string, string> = {
  meta: C.metaL, ordenador: C.cyan, glimmer: C.metaL, muse: C.metaL, mal: C.red, internet: C.cyan, agente: C.green,
  "74": C.yellow, "4": C.yellow, casa: C.yellow, "24": C.cyan, "32": C.yellow, ollama: C.green, agosto: C.red, "4090": C.green, polvo: C.orange,
};
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;"]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, borderRadius: 5, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 60, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 6, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+$/g, "").replace(/\.$/, "");
        const p = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 650,
              fontSize: 50,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(240,235,255,0.7)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}40` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${p})`,
              textShadow: "0 3px 14px rgba(20,0,50,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? (
              <>
                <Corner x="left" y="top" col={key} />
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

const gestureAt = (t: number): Gesto3D => {
  if (t > T.mandaselo) return "point";
  if (t > T.con && t < T.mandaselo) return "stop";
  if (t > T.n74 && t < T.la) return "cheer";
  if (t > T.encadena && t < T.en) return "thumbs";
  if (t > T.mal - 0.1 && t < T.al) return "stop";
  if (t > T.eso && t < T.actualiza) return "point";
  return "explain";
};

export const MuseGlimmerReel: React.FC = () => {
  const { t, frame } = useT();
  const f = useCurrentFrame();
  const boca = ENV[Math.min(ENV.length - 1, frame)] ?? 0;
  const fadeOut = clamp01((DURATION - t) / 0.35);
  const flashes = [T.se, T.al, T.funciona, T.en, T.no, T.eso, T.actualiza, T.con, T.mandaselo];
  const flash = flashes.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s + 0.04) / 0.1), 0);
  const mascIn = clamp01((t - 0.9) / 0.4);
  return (
    <AbsoluteFill style={{ background: "#0E0B0A", overflow: "hidden" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.3, 11], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.9) 0%, rgba(10,7,6,0) 22%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />
      <Hook t={t} />
      <NameCard t={t} />
      <BoxNote t={t} />
      <Offline t={t} />
      <Bench t={t} />
      <Smart t={t} />
      <Hw t={t} />
      <Cmd t={t} />
      <Trap t={t} />
      <Cta t={t} />
      {mascIn > 0 && (
        <Mascota3D width={640} height={640} style={{ position: "absolute", left: 220, top: 1290 }} t={f} gesto={gestureAt(t)} boca={boca} entrada={mascIn} giro={0} />
      )}
      <Captions t={t} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/museglimmer.wav")} />
    </AbsoluteFill>
  );
};
