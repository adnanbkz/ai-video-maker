// Vídeo: cómo funciona una línea de teléfono fija y en qué se diferencia de una llamada con el móvil.
// 3D con los modelos de Adnan (public/modelos3d/: teléfono fijo e iPhone 18 Pro Max) dentro de @remotion/three,
// sus tres imágenes (foto antigua A-B, antena, logo de Telefónica) y la mascota explicando en cada escena.
import React, { createContext, useContext, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Abs, Burst, Captions, FollowPhone, K, MONO, SANS, Sparks, Timing, Waves, clamp01, ease, makeA, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { Cam } from "../iphoneduo/layers3d";
import { GLB, IPHONE, PHONE, useGLB } from "./glb";
import timingJson from "../fijo.timing.json";
import envJson from "../fijo.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
const A = makeA(timing.words);
const PI = Math.PI;

const C = { cream: "#FFF4DE", amber: "#FFB547", copper: "#E08A4C", teal: K.teal, red: "#FF5C6C" };

// ---------- modelos (se cargan fuera del lienzo; ver glb.tsx) ----------
type Models = { phone: THREE.Group; iphone: THREE.Group };
const ModelsCtx = createContext<Models | null>(null);
const useModels = () => useContext(ModelsCtx)!;

// ---------- mascota en un <canvas> 2D ----------
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
type G = keyof typeof GEST;
const Mascot: React.FC<{ x: number; y: number; s?: number; g?: G; dir?: 1 | -1; at?: number; look?: [number, number] }> = ({ x, y, s = 0.3, g = "explain", dir = 1, at = 0, look }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 13);
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.35, dir, look, ...GEST[g](t) });
  });
  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      style={{ position: "absolute", left: x - W / 2, top: y - H, transform: `translateY(${(1 - p) * 140}px) scale(${0.6 + 0.4 * p})`, transformOrigin: "bottom center", opacity: clamp01(p * 2) }}
    />
  );
};

// ---------- fondo: atardecer morado → ámbar con ciudad desenfocada (las ventanas se pueden apagar) ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const BUILDINGS = Array.from({ length: 13 }).map((_, i) => ({
  x: -60 + i * 92 + rnd(i) * 40,
  w: 90 + rnd(i + 20) * 70,
  h: 380 + rnd(i + 40) * 520,
  near: i % 2 === 0,
}));

export const CityLive: React.FC<{ lights?: number; dark?: number }> = ({ lights = 1, dark = 0 }) => {
  const t = 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1c1238 0%, #3e2158 34%, #8a3f5e 62%, #d9824a 86%, #f2b062 100%)" }} />
      <div style={{ position: "absolute", left: 540 - 260, top: 1180, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,196,120,0.75), rgba(255,140,80,0.0) 65%)", filter: "blur(8px)" }} />
      {[0, 1].map((layer) => (
        <div key={layer} style={{ position: "absolute", inset: 0, filter: `blur(${layer ? 3 : 9}px)`, opacity: layer ? 1 : 0.75 }}>
          {BUILDINGS.filter((b) => b.near === !!layer).map((b, i) => {
            const top = 1920 - b.h * (layer ? 0.9 : 1.2) - (layer ? 0 : 160);
            const cols = Math.max(2, Math.floor(b.w / 34));
            const rows = Math.floor((b.h * (layer ? 0.9 : 1.2)) / 52);
            return (
              <div key={i} style={{ position: "absolute", left: b.x, top, width: b.w, height: 1920 - top, background: layer ? "#1a1026" : "#2b1838" }}>
                {Array.from({ length: rows * cols }).map((_, k) => {
                  const r = rnd(i * 97 + k * 13 + layer * 7);
                  if (r < 0.45) return null;
                  const off = rnd(k * 3.1 + i) > lights; // se apagan al bajar `lights`
                  const fl = 0.8 + 0.2 * Math.sin(t * 2 + k);
                  return (
                    <div
                      key={k}
                      style={{
                        position: "absolute",
                        left: 10 + (k % cols) * ((b.w - 16) / cols),
                        top: 16 + Math.floor(k / cols) * 52,
                        width: 16,
                        height: 24,
                        borderRadius: 2,
                        background: off ? "rgba(40,30,60,0.6)" : `rgba(255,${180 + Math.floor(r * 50)},110,${0.85 * fl})`,
                        boxShadow: off ? undefined : "0 0 14px rgba(255,180,90,0.7)",
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      ))}
      {dark > 0 ? <AbsoluteFill style={{ background: `rgba(6,4,14,${0.78 * dark})` }} /> : null}
    </AbsoluteFill>
  );
};

// fondo horneado (render lento con cientos de ventanas y desenfoques): dos imágenes, encendida y apagada
const City: React.FC<{ lights?: number; dark?: number }> = ({ lights = 1, dark = 0 }) => (
  <AbsoluteFill>
    <Img src={staticFile("refs/fijo/city_off.png")} style={{ position: "absolute", width: 1080, height: 1920 }} />
    <Img src={staticFile("refs/fijo/city_on.png")} style={{ position: "absolute", width: 1080, height: 1920, opacity: clamp01(lights) }} />
    {dark > 0 ? <AbsoluteFill style={{ background: `rgba(6,4,14,${0.78 * dark})` }} /> : null}
  </AbsoluteFill>
);

// grano suave (8 imágenes de ruido generadas con Python, una por fotograma)
const Grain: React.FC = () => {
  const { t } = useT();
  const seed = Math.floor(t * 30) % 8;
  return <Img src={staticFile(`refs/fijo/grain_${seed}.png`)} style={{ position: "absolute", width: 1080, height: 1920, opacity: 0.1, mixBlendMode: "overlay", pointerEvents: "none" }} />;
};

export const CityBake: React.FC<{ lights: number }> = ({ lights }) => <CityLive lights={lights} />;

// ---------- lienzo 3D con luz cálida de atardecer y contraluz turquesa ----------
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: 0, top: 0 }}>
    <ambientLight intensity={0.55} color="#ffe2c4" />
    <hemisphereLight args={["#ffd9b0", "#2a1840", 0.8]} />
    <directionalLight position={[-3, 5, 5]} intensity={2.4} color="#fff0dc" />
    <directionalLight position={[4, 1, -4]} intensity={1.6} color="#40e0e4" />
    <pointLight position={[2, 2, 4]} intensity={8} distance={12} color="#ffb070" />
    {children}
  </ThreeCanvas>
);

// cable de cobre (dos hilos) de la casa a la central, con pulsos de energía que viajan por él
const copperMat = (glow: number) => new THREE.MeshStandardMaterial({ color: "#c46a2c", metalness: 0.85, roughness: 0.28, emissive: new THREE.Color("#ff7a2a"), emissiveIntensity: glow });
const WIRE_PTS = [
  [-0.35, -1.75, 1.6],
  [0.1, -1.9, 0.4],
  [0.5, -1.4, -2.5],
  [0.8, -0.2, -6.5],
  [1.2, 1.3, -11],
];
const Wires: React.FC<{ grow: number; glow: number; pulses?: number; t: number; sep?: number }> = ({ grow, glow, pulses = 0, t, sep = 0.14 }) => {
  const curves = useMemo(
    () => [-1, 1].map((sg) => new THREE.CatmullRomCurve3(WIRE_PTS.map(([x, y, z]) => new THREE.Vector3(x + sg * sep, y, z)))),
    [sep],
  );
  const geos = useMemo(() => curves.map((c) => new THREE.TubeGeometry(c, 160, 0.055, 12, false)), [curves]);
  const mat = useMemo(() => copperMat(glow), [glow]);
  const count = Math.floor(geos[0].index!.count * clamp01(grow));
  return (
    <group>
      {geos.map((g, i) => {
        g.setDrawRange(0, count);
        return <mesh key={i} geometry={g} material={mat} />;
      })}
      {pulses > 0
        ? curves.flatMap((c, i) =>
            Array.from({ length: 4 }).map((_, k) => {
              // de la central (u=1) hacia la casa (u=0)
              const u = 1 - (((t * 0.45 + k / 4 + i * 0.12) % 1) + 1) % 1;
              if (u > grow) return null;
              const p = c.getPoint(u);
              return (
                <mesh key={`${i}-${k}`} position={p} scale={pulses}>
                  <sphereGeometry args={[0.12, 16, 16]} />
                  <meshBasicMaterial color="#ffd27a" />
                </mesh>
              );
            }),
          )
        : null}
    </group>
  );
};

// la central telefónica: bloque con ventanas que se pueden apagar
const Central: React.FC<{ on: number; position: [number, number, number]; scale?: number }> = ({ on, position, scale = 1 }) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a2a4e", roughness: 0.7 }), []);
  const win = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2033", emissive: new THREE.Color("#ffb45a"), emissiveIntensity: 1.6 * on }), [on]);
  return (
    <group position={position} scale={scale}>
      <mesh material={body}>
        <boxGeometry args={[3.2, 2.6, 2]} />
      </mesh>
      <mesh material={body} position={[0, 1.6, 0]}>
        <boxGeometry args={[1.0, 0.6, 1.0]} />
      </mesh>
      <mesh position={[0, 2.4, 0]} material={body}>
        <cylinderGeometry args={[0.04, 0.04, 1.2]} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} material={win} position={[-1.15 + (i % 4) * 0.77, 0.75 - Math.floor(i / 4) * 0.75, 1.01]}>
          <planeGeometry args={[0.45, 0.42]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- piezas 2D ----------
const Word: React.FC<{ at: number; children: React.ReactNode; y: number; size?: number; color?: string; x?: number }> = ({ at, children, y, size = 120, color = C.cream, x }) => {
  const sp = useSp();
  const p = sp(at, 180, 13);
  return (
    <Abs
      style={{
        top: y,
        left: x === undefined ? 0 : x,
        right: x === undefined ? 0 : undefined,
        textAlign: "center",
        opacity: clamp01(p * 2),
        transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -6}deg)`,
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: -size * 0.02,
        color,
        textShadow: `0 0 50px ${color}88, 0 6px 0 rgba(20,10,30,0.9)`,
      }}
    >
      {children}
    </Abs>
  );
};

const Small: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({ at, x, y, children, color = C.cream }) => {
  const { t } = useT();
  const o = ease(t, at, 0.35);
  return (
    <Abs style={{ left: x - 200, width: 400, top: y, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 14}px)`, fontFamily: MONO, fontWeight: 800, fontSize: 30, letterSpacing: 4, color, textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
      {children}
    </Abs>
  );
};

// batería tachada
const NoBattery: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at, 200, 12);
  const cut = ease(t, at + 0.25, 0.3);
  return (
    <svg width={300} height={180} style={{ position: "absolute", left: x - 150, top: y - 90, opacity: clamp01(p * 2), transform: `scale(${0.5 + 0.5 * p})` }}>
      <rect x={30} y={40} width={210} height={100} rx={18} fill="rgba(20,12,30,0.85)" stroke={C.cream} strokeWidth={9} />
      <rect x={244} y={70} width={20} height={40} rx={6} fill={C.cream} />
      <rect x={48} y={58} width={40} height={64} rx={6} fill={C.red} />
      <line x1={30} y1={160} x2={30 + 240 * cut} y2={160 - 150 * cut} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};

// onda de corriente que sube y baja a lo largo de una línea
const CurrentWave: React.FC<{ at: number; y: number; amp?: number; color?: string }> = ({ at, y, amp = 70, color = C.amber }) => {
  const { t } = useT();
  const p = ease(t, at, 0.8);
  const pts: string[] = [];
  for (let x = 0; x <= 1080 * p; x += 8) {
    const env = 0.55 + 0.45 * Math.sin(x * 0.006 - t * 2);
    pts.push(`${x},${y + Math.sin(x * 0.03 - t * 9) * amp * env}`);
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 14px ${color})` }} />
    </svg>
  );
};

// arcos de voz que entran en el micrófono
const VoiceArcs: React.FC<{ x: number; y: number; from: number }> = ({ x, y, from }) => {
  const { t } = useT();
  if (t < from) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {[0, 1, 2].map((i) => {
        const q = ((t - from) * 0.9 + i / 3) % 1;
        const r = 220 - 170 * q;
        return <path key={i} d={`M ${x - r * 0.7} ${y - r * 0.7} A ${r} ${r} 0 0 1 ${x - r * 0.7} ${y + r * 0.7}`} transform={`rotate(180 ${x} ${y})`} fill="none" stroke={C.cream} strokeWidth={9} strokeLinecap="round" opacity={q * clamp01((t - from) * 3)} />;
      })}
    </svg>
  );
};

// ceros y unos que salen del móvil y se agrupan en paquetitos
const Bits: React.FC<{ from: number; pack: number; x0: number; y0: number }> = ({ from, pack, x0, y0 }) => {
  const { t } = useT();
  const tt = t;
  const sp = useSp();
  if (t < from) return null;
  const pk = sp(pack, 160, 14);
  return (
    <>
      {Array.from({ length: 22 }).map((_, i) => {
        const q = ((tt - from) * 0.55 + i / 22) % 1;
        const x = x0 + q * (1080 - x0 + 80);
        const y = y0 + Math.sin(i * 1.7) * 120 + Math.sin(q * 6 + i) * 20;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 800, fontSize: 46, color: i % 3 ? C.teal : C.cream, opacity: (1 - pk) * clamp01(q * 4) * 0.95, textShadow: `0 0 16px ${C.teal}` }}>
            {i % 2 ? "1" : "0"}
          </div>
        );
      })}
      {Array.from({ length: 5 }).map((_, i) => {
        const p = sp(pack + i * 0.09, 170, 13);
        const drift = Math.max(0, t - pack) * 160;
        return (
          <div
            key={`p${i}`}
            style={{
              position: "absolute",
              left: x0 + 60 + i * 120 + drift,
              top: y0 - 60 + (i % 2) * 90,
              width: 104,
              height: 72,
              borderRadius: 14,
              background: "rgba(20,211,214,0.18)",
              border: `4px solid ${C.teal}`,
              boxShadow: `0 0 26px ${C.teal}88`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 22,
              color: C.cream,
              opacity: clamp01(p * 2),
              transform: `scale(${0.4 + 0.6 * p})`,
            }}
          >
            {["0110", "1011", "0010", "1101", "0111"][i]}
          </div>
        );
      })}
    </>
  );
};

// barras de cobertura que caen a cero
const Bars: React.FC<{ x: number; y: number; level: number; at: number }> = ({ x, y, level, at }) => {
  const sp = useSp();
  const p = sp(at);
  return (
    <svg width={260} height={200} style={{ position: "absolute", left: x - 130, top: y - 100, opacity: clamp01(p * 2), transform: `scale(${0.6 + 0.4 * p})` }}>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={20 + i * 58} y={160 - (i + 1) * 36} width={42} height={(i + 1) * 36} rx={8} fill={i < level ? C.cream : "rgba(255,244,222,0.18)"} />
      ))}
      {level === 0 ? <line x1={20} y1={180} x2={240} y2={20} stroke={C.red} strokeWidth={14} strokeLinecap="round" /> : null}
    </svg>
  );
};

// tarjeta de foto real (Ken Burns lento)
const Photo: React.FC<{ src: string; at: number; x: number; y: number; w: number; h: number; rot?: number; zoom?: number; filter?: string; children?: React.ReactNode }> = ({ src, at, x, y, w, h, rot = 0, zoom = 0.08, filter, children }) => {
  const sp = useSp();
  const { t } = useT();
  const p = sp(at, 150, 15);
  const z = 1 + zoom * clamp01((t - at) / 6);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 26,
        overflow: "hidden",
        border: "8px solid #fff4de",
        boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
        opacity: clamp01(p * 2),
        transform: `translateY(${(1 - p) * 120}px) rotate(${rot * p}deg) scale(${0.85 + 0.15 * p})`,
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, filter }} />
      {children}
    </div>
  );
};

// ---------- escenas ----------
// 1. Gancho: se va la luz en la ciudad y el fijo sigue sonando
const S1: React.FC = () => {
  const { t } = useT();
  const m = useModels();
  const lights = 1 - ease(t, 0.25, 1.0);
  const ring = t > A("teléfono") - 0.1 ? Math.sin(t * 46) * 0.05 * (0.6 + 0.4 * Math.sin(t * 5)) : 0;
  return (
    <AbsoluteFill>
      <City lights={lights} dark={ease(t, 0.25, 1.0) * 0.6} />
      <div style={{ position: "absolute", left: 540 - 420, top: 560, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.55), transparent 62%)", opacity: ease(t, A("teléfono") - 0.3, 0.5) }} />
      <Waves x={540} y={880} from={A("teléfono")} color={C.amber} r={420} n={3} speed={1.1} />
      <Stage>
        <Cam pos={[0, 1.6, 8.4]} look={[0, 0.1, 0]} fov={34} />
        <group rotation={[0.25, -0.4 + t * 0.08, ring]}>
          <GLB scene={m.phone} size={2.7} />
        </group>
      </Stage>
      <Mascot x={830} y={1330} s={0.3} g="cheer" dir={-1} at={A("abuela") - 0.2} look={[-0.6, -0.4]} />
    </AbsoluteFill>
  );
};

// 2. ¿Cómo? No tiene batería
const S2: React.FC = () => {
  const { t } = useT();
  const m = useModels();
  const t0 = A("cómo");
  return (
    <AbsoluteFill>
      <City lights={0.05} dark={0.5} />
      <Stage>
        <Cam pos={[0, 1.2, 7]} look={[0, 0.4, 0]} fov={34} />
        <group position={[0, 0.7, 0]} rotation={[0.3, 0.6 + (t - t0) * 0.5, 0]}>
          <GLB scene={m.phone} size={2.4} />
        </group>
      </Stage>
      <Word at={t0} y={380} size={130}>¿CÓMO?</Word>
      <NoBattery at={A("batería") - 0.15} x={540} y={1130} />
      <Mascot x={200} y={1330} s={0.3} g="shrug" at={t0} />
    </AbsoluteFill>
  );
};

// 3. La energía llega por el cable: dos hilos de cobre de tu casa a la central
const S3: React.FC = () => {
  const { t } = useT();
  const m = useModels();
  const t0 = A("energía");
  const grow = ease(t, A("cable") - 0.3, 1.4, Easing.inOut(Easing.cubic));
  const glow = 0.15 + 0.5 * ease(t, A("cobre") - 0.1, 0.5);
  const cen = ease(t, A("central") - 0.4, 0.6);
  const camZ = 8.4 - 1.0 * clamp01((t - t0) / 5);
  return (
    <AbsoluteFill>
      <City lights={0.05} dark={0.45} />
      <Stage>
        <Cam pos={[-0.2, 1.3, camZ]} look={[0.3, -1.5, -3]} fov={46} />
        <group position={[-0.7, -1.75, 1.9]} rotation={[0.2, 0.7, 0]}>
          <GLB scene={m.phone} size={1.3} />
        </group>
        <Wires grow={grow} glow={glow} pulses={grow > 0.98 ? 1 : 0} t={t} sep={0.08 + 0.14 * ease(t, A("dos") - 0.1, 0.4)} />
        <Central on={1} position={[1.3, 0.9, -12.5]} scale={cen * 1.3} />
      </Stage>
      <Small at={A("cobre") - 0.1} x={360} y={1180} color={C.copper}>COBRE</Small>
      <Small at={A("hilos") - 0.1} x={540} y={720}>2 HILOS</Small>
      <Mascot x={880} y={1330} s={0.28} g="point" dir={-1} at={t0} look={[-0.6, -0.5]} />
    </AbsoluteFill>
  );
};

// 4. Al hablar: la voz se convierte en una corriente que sube y baja, como una ola
const S4: React.FC = () => {
  const { t } = useT();
  const m = useModels();
  const t0 = A("Al");
  return (
    <AbsoluteFill>
      <City lights={0.05} dark={0.55} />
      <Stage>
        <Cam pos={[0, 1.4, 6.2]} look={[0, 0.5, 0]} fov={34} />
        <group position={[-0.15, 0.9, 0]} rotation={[0.45, -0.55 + (t - t0) * 0.06, 0]}>
          <GLB scene={m.phone} size={2.4} />
        </group>
      </Stage>
      <VoiceArcs x={300} y={560} from={A("hablar") - 0.1} />
      <CurrentWave at={A("corriente") - 0.2} y={1130} amp={70} />
      <Word at={A("ola") - 0.1} y={1220} size={80} color={C.amber}>~ OLA ~</Word>
      <Mascot x={170} y={1330} s={0.27} g="explain" at={t0} />
    </AbsoluteFill>
  );
};

// 5. Al marcar, la central une tu cable con el de la otra persona (foto de archivo A-B)
const S5: React.FC = () => {
  const { t } = useT();
  const t0 = A("marcar");
  const line = ease(t, A("unía") - 0.1, 1.2, Easing.inOut(Easing.cubic));
  // la foto (1114x823) se muestra en 940x695: A≈(470,690)→(397,583), B≈(775,100)→(654,84)
  const ax = 397, ay = 583, bx = 654, by = 84;
  return (
    <AbsoluteFill>
      <City lights={0.3} dark={0.55} />
      <Photo src="refs/fijo/archivo_ab.png" at={t0 - 0.2} x={70} y={420} w={940} h={695} rot={-2} zoom={0.06} filter="sepia(0.35) contrast(1.05)">
        <svg width={940} height={695} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={ax} y1={ay} x2={ax + (bx - ax) * line} y2={ay + (by - ay) * line} stroke={C.amber} strokeWidth={12} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${C.amber})` }} />
          {line > 0.98 ? <circle cx={ax + (bx - ax) * ((t * 0.7) % 1)} cy={ay + (by - ay) * ((t * 0.7) % 1)} r={14} fill="#fff" style={{ filter: `drop-shadow(0 0 14px ${C.amber})` }} /> : null}
        </svg>
      </Photo>
      <Word at={A("camino") - 0.1} y={1150} size={92} color={C.amber}>1 CAMINO</Word>
      <Small at={A("vosotros") - 0.2} x={540} y={1260}>SOLO PARA VOSOTROS</Small>
      <Mascot x={880} y={1340} s={0.27} g="point" dir={-1} at={t0} look={[-0.5, -0.7]} />
    </AbsoluteFill>
  );
};

// 6. Pero aquí viene lo curioso: el fijo gira y deja paso al iPhone
const S6: React.FC = () => {
  const { t } = useT();
  const m = useModels();
  const t0 = A("Pero");
  const sw = ease(t, A("curioso") - 0.35, 0.7, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <City lights={0.6} dark={0.3} />
      <Burst at={A("curioso") - 0.05} x={540} y={860} color={C.teal} r={520} />
      <Stage>
        <Cam pos={[0, 0.4, 7]} look={[0, 0.3, 0]} fov={34} />
        <group rotation={[0.3, (t - t0) * 2.2 + sw * 4, 0]} scale={1 - sw}>
          <GLB scene={m.phone} size={3.2} />
        </group>
        <group position={[0, 0.3, 0]} rotation={[0, -2.5 * (1 - sw) + (t - t0) * 0.3, 0]} scale={sw}>
          <GLB scene={m.iphone} size={2.3} />
        </group>
      </Stage>
      <Sparks at={A("curioso") - 0.05} x={540} y={860} color={C.teal} />
      <Mascot x={180} y={1330} s={0.3} g="cheer" at={t0} />
    </AbsoluteFill>
  );
};

// 7. El móvil convierte tu voz en números y la trocea en paquetitos
const S7: React.FC = () => {
  const { t } = useT();
  const m = useModels();
  const t0 = A("móvil");
  return (
    <AbsoluteFill>
      <City lights={0.7} dark={0.35} />
      <Stage>
        <Cam pos={[0, 0.2, 7]} look={[0, 0.2, 0]} fov={34} />
        <group position={[-0.65, 0.45, 0]} rotation={[0.1, 0.5 + Math.sin(t * 0.8) * 0.08, 0.05]}>
          <GLB scene={m.iphone} size={2.5} />
        </group>
      </Stage>
      <Bits from={A("números") - 0.2} pack={A("paquetitos") - 0.2} x0={560} y0={820} />
      <Word at={A("números") - 0.1} y={380} size={110} color={C.teal}>0101</Word>
      <Mascot x={880} y={1340} s={0.27} g="explain" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

// 8. La lanza por ondas de radio a la antena más cercana (foto real de la antena)
const S8: React.FC = () => {
  const { t } = useT();
  const t0 = A("lanza");
  return (
    <AbsoluteFill>
      <Photo src="refs/fijo/antena.png" at={t0 - 0.15} x={-40} y={300} w={1160} h={1180} zoom={0.1} />
      <Waves x={330} y={560} from={A("ondas") - 0.1} color={C.teal} r={520} n={4} speed={0.9} />
      <Word at={A("antena") - 0.1} y={960} size={100} color={C.cream}>ANTENA</Word>
      <Mascot x={860} y={1340} s={0.28} g="point" dir={-1} at={t0} look={[-0.7, -0.6]} />
    </AbsoluteFill>
  );
};

// 9. El problema: si la antena se queda sin luz, te quedas sin cobertura
const S9: React.FC = () => {
  const { t } = useT();
  const t0 = A("Suena");
  const off = ease(t, A("luz", 1) - 0.1, 0.4);
  const lvl = t < A("cobertura") - 0.2 ? 4 - Math.floor(clamp01((t - A("quedas")) / 0.6) * 4) : 0;
  return (
    <AbsoluteFill>
      <City lights={1 - off} dark={0.2 + off * 0.6} />
      <Photo src="refs/fijo/antena.png" at={t0 - 0.15} x={90} y={380} w={900} h={620} rot={2} zoom={0.05} filter={`grayscale(${off}) brightness(${1 - 0.7 * off})`} />
      <Word at={A("problema") - 0.15} y={1040} size={88} color={C.red}>PROBLEMA</Word>
      <Bars x={540} y={1200} level={Math.max(0, lvl)} at={A("quedas") - 0.3} />
      <Mascot x={190} y={1340} s={0.27} g="shrug" at={t0} />
    </AbsoluteFill>
  );
};

// 10. El cobre ya no vuelve: Telefónica apagó su última central en mayo de 2025
const S10: React.FC = () => {
  const { t } = useT();
  const t0 = A("cobre", 1);
  const off = 1 - ease(t, A("apagó") - 0.1, 0.8);
  const sp = useSp();
  const lp = sp(A("Telefónica", 1) - 0.2);
  return (
    <AbsoluteFill>
      <City lights={0.1 + 0.6 * off} dark={0.5} />
      <Stage>
        <Cam pos={[0, 0.6, 9]} look={[0, -0.3, 0]} fov={36} />
        <group rotation={[0.1, -0.5 + (t - t0) * 0.08, 0]} position={[0, -0.5, 0]}>
          <Central on={off} position={[0, 0, 0]} scale={0.9} />
        </group>
      </Stage>
      <Abs style={{ top: 360, left: 540 - 300, width: 600, height: 240, borderRadius: 30, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", opacity: clamp01(lp * 2), transform: `scale(${0.7 + 0.3 * lp}) rotate(-2deg)`, boxShadow: "0 30px 90px rgba(0,0,0,0.5)" }}>
        <Img src={staticFile("refs/fijo/telefonica.png")} style={{ width: 600, height: 600, objectFit: "cover" }} />
      </Abs>
      <Word at={A("2025") - 0.15} y={1060} size={170} color={C.amber}>2025</Word>
      <Small at={A("mayo") - 0.1} x={540} y={1030}>MAYO</Small>
      <Mascot x={880} y={1340} s={0.27} g="shrug" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

// 11. ¿Tú todavía tienes el fijo en casa?
const S11: React.FC = () => {
  const { t } = useT();
  const m = useModels();
  const t0 = A("hago") - 0.2;
  return (
    <AbsoluteFill>
      <City lights={0.8} dark={0.3} />
      <div style={{ position: "absolute", left: 540 - 420, top: 560, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.5), transparent 62%)" }} />
      <Stage>
        <Cam pos={[0, 1.4, 7.4]} look={[0, 0.3, 0]} fov={34} />
        <group position={[0, 0.2, 0]} rotation={[0.3, (t - t0) * 0.5, 0]}>
          <GLB scene={m.phone} size={2.6} />
        </group>
      </Stage>
      <Word at={A("tú", 1) - 0.1} y={380} size={140}>¿Y TÚ?</Word>
      <Mascot x={190} y={1340} s={0.28} g="point" at={t0} look={[0.3, 0.2]} />
    </AbsoluteFill>
  );
};

// 12. Sígueme
const S12: React.FC = () => {
  const t0 = A("Sígueme");
  return (
    <AbsoluteFill>
      <City lights={1} dark={0.4} />
      <FollowPhone tIn={t0 - 0.2} tTap={t0 + 0.8} top={330} />
      <Mascot x={880} y={1340} s={0.3} g="wave" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

type Sc = { C: React.FC; from: number };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: A("cómo") - 0.15 },
  { C: S3, from: A("energía") - 0.3 },
  { C: S4, from: A("Al") - 0.15 },
  { C: S5, from: A("marcar") - 0.4 },
  { C: S6, from: A("Pero") - 0.15 },
  { C: S7, from: A("móvil") - 0.25 },
  { C: S8, from: A("lanza") - 0.2 },
  { C: S9, from: A("Suena") - 0.15 },
  { C: S10, from: A("cobre", 1) - 0.3 },
  { C: S11, from: A("hago") - 0.3 },
  { C: S12, from: A("Sígueme") - 0.3 },
];

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const pin = s.from === 0 ? 1 : ease(t, s.from, 0.32);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const scale = (1.06 - 0.06 * pin) * (1 + 0.025 * clamp01((t - s.from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const FijoReel: React.FC = () => {
  const { t } = useT();
  const phone = useGLB(PHONE);
  const iphone = useGLB(IPHONE);
  const fade = Math.min(clamp01(t / 0.15), clamp01((DURATION + 0.45 - t) / 0.45));
  return (
    <AbsoluteFill style={{ background: "#1c1238" }}>
      {phone && iphone ? (
        <ModelsCtx.Provider value={{ phone, iphone }}>
          {SCENES.map((s, i) => (
            <Layer key={i} s={s} next={SCENES[i + 1]} />
          ))}
        </ModelsCtx.Provider>
      ) : null}
      <Captions words={timing.words} top={1420} />
      <Abs style={{ top: 250, left: 70, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: K.teal, boxShadow: `0 0 16px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "rgba(255,244,222,0.85)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <Grain />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(10,4,20,0.65))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/fijo.wav")} />}
    </AbsoluteFill>
  );
};
