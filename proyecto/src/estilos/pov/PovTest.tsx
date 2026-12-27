// Prueba del estilo "pov" (2026-12-27), copiado de cómo se ve @weirdsecret_ en TikTok ("What if...?").
// Primera persona en un mundo 3D de bloques, plano casi continuo con cámara al hombro, tus manos abajo,
// etiqueta de lugar/hora/día arriba a la izquierda, narración en serif cursiva centrada y gancho en serif grande
// con una palabra en color. Sin voz de narrador: lo cuenta el texto; los personajes hablan (aquí aún no).
// Tema de prueba: "¿Y si mañana una IA hiciera tu trabajo?". Tiempos a mano: el vídeo real va anclado a la voz.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export const DURATION = 11;
const SERIF = "'EB Garamond', Georgia, serif";
const SANS = "Inter, sans-serif";
const TEAL = "#3FD6C8";
const GOLD = "#F2C84B";

// ---------- tiempo ----------
export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
export const k = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const fade = (t: number, a: number, b: number, d = 0.35) => Math.min(k(t, a, a + d), 1 - k(t, b - d, b));

// ---------- guion de la prueba ----------
const HOOK_END = 2.6;
const LINES = [
  { a: 2.8, b: 5.2, txt: "Llegas a las nueve. Tu ordenador ya está trabajando." },
  { a: 5.4, b: 7.9, txt: "Nadie lo ha encendido. Escribe solo." },
  { a: 8.1, b: 10.9, txt: "Tu jefe no viene a darte los buenos días." },
];

// ---------- fuentes ----------
export const useFonts = () => {
  const [h] = useState(() => delayRender("fuentes pov"));
  useEffect(() => {
    const faces = [
      new FontFace("EB Garamond", `url(${staticFile("fonts/EBGaramond.ttf")})`, { weight: "400 800" }),
      new FontFace("EB Garamond", `url(${staticFile("fonts/EBGaramond-Italic.ttf")})`, { weight: "400 800", style: "italic" }),
    ];
    Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff))))
      .then(() => document.fonts.load("700 20px Inter"))
      .finally(() => continueRender(h));
  }, [h]);
};

// ---------- materiales ----------
const M = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; cast?: boolean }> = ({ p, s, c, r = [0, 0, 0], cast = true }) => {
  const mat = useMemo(() => M(c), [c]);
  return (
    <mesh position={p} rotation={r} castShadow={cast} receiveShadow material={mat}>
      <boxGeometry args={s} />
    </mesh>
  );
};

// textura de canvas que se redibuja cada fotograma
const useCanvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, dep: number) => {
  const { cv, tex } = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { cv, tex };
  }, [w, h]);
  const g = cv.getContext("2d")!;
  draw(g);
  tex.needsUpdate = true;
  void dep;
  return tex;
};

// ---------- monitor que escribe solo ----------
const CODE = [
  "> informe_trimestral.docx",
  "  Resumen: ventas +12 % ...",
  "> responder 48 correos",
  "  [OK] 48/48 enviados",
  "> reunión 10:00",
  "  asistente: IA (en tu nombre)",
  "> tareas de hoy",
  "  [OK] 31/31 completadas",
];
const Monitor: React.FC<{ t: number }> = ({ t }) => {
  const frame = Math.round(t * 30);
  const tex = useCanvasTex(
    640,
    400,
    (g) => {
      g.fillStyle = "#0F1A22";
      g.fillRect(0, 0, 640, 400);
      g.fillStyle = "#16303A";
      g.fillRect(0, 0, 640, 34);
      g.fillStyle = "#9FE8DE";
      g.font = "600 18px Inter";
      g.fillText("Asistente  ·  trabajando", 16, 23);
      const chars = Math.max(0, Math.floor((t - 2.9) * 38));
      let left = chars;
      g.font = "500 22px 'JetBrains Mono', monospace";
      CODE.forEach((l, i) => {
        if (left <= 0) return;
        const s = l.slice(0, left);
        left -= l.length;
        g.fillStyle = l.includes("[OK]") ? "#5BE08F" : l.startsWith(">") ? "#E8F1F2" : "#8FB3BA";
        g.fillText(s, 20, 72 + i * 40);
      });
      if (Math.floor(t * 2.5) % 2 === 0) {
        g.fillStyle = "#E8F1F2";
        g.fillRect(20 + 13 * ((CODE[Math.min(7, Math.floor(chars / 26))] ?? "").length % 40), 60 + Math.min(7, Math.floor(chars / 26)) * 40, 12, 20);
      }
    },
    frame,
  );
  const screen = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  screen.map = tex;
  return (
    <group position={[0.42, 1.07, -0.6]}>
      <Box p={[0, 0, -0.03]} s={[0.78, 0.5, 0.04]} c="#22262B" />
      <mesh position={[0, 0, -0.008]} material={screen}>
        <planeGeometry args={[0.72, 0.45]} />
      </mesh>
      <Box p={[0, -0.33, -0.05]} s={[0.06, 0.18, 0.04]} c="#2A2E33" />
      <Box p={[0, -0.415, -0.05]} s={[0.26, 0.02, 0.18]} c="#2A2E33" />
      <pointLight position={[0, 0, 0.35]} intensity={0.6} distance={1.6} color="#7FD9FF" />
    </group>
  );
};

// ---------- personaje de bloques ----------
const Face: React.FC = () => {
  const tex = useCanvasTex(
    128,
    128,
    (g) => {
      g.fillStyle = "#C98E6B";
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = "#2B1D16";
      g.fillRect(30, 46, 14, 16);
      g.fillRect(84, 46, 14, 16);
      g.fillRect(26, 36, 22, 5);
      g.fillRect(80, 34, 22, 5);
      g.fillStyle = "#7A3E33";
      g.fillRect(46, 88, 36, 5);
    },
    0,
  );
  const mats = useMemo(() => {
    const skin = M("#C98E6B");
    const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
    return [skin, skin, M("#3A2419"), skin, face, skin];
  }, [tex]);
  return (
    <mesh position={[0, 1.62, 0]} castShadow material={mats}>
      <boxGeometry args={[0.3, 0.3, 0.3]} />
    </mesh>
  );
};
const Jefa: React.FC<{ t: number }> = ({ t }) => {
  // entra por la puerta de la derecha y se para frente a la mesa
  const w = k(t, 7.6, 10.2, Easing.out(Easing.quad));
  const x = lerp(2.7, 1.55, w);
  const z = lerp(-2.0, -0.95, w);
  const walking = w > 0 && w < 0.98;
  const sw = walking ? Math.sin(t * 9) * 0.45 : 0;
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 0.025 : 0;
  const face = Math.atan2(0 - x, 1.1 - z);
  return (
    <group position={[x, bob, z]} rotation={[0, face, 0]}>
      {/* pelo, torso, brazos, piernas */}
      <Box p={[0, 1.8, -0.02]} s={[0.33, 0.1, 0.34]} c="#3A2419" />
      <Box p={[0, 1.62, -0.13]} s={[0.33, 0.36, 0.08]} c="#3A2419" />
      <Face />
      <Box p={[0, 1.2, 0]} s={[0.44, 0.52, 0.24]} c="#5B4B8A" />
      <Box p={[0, 1.42, 0.125]} s={[0.12, 0.08, 0.01]} c="#F4F1EA" />
      <group position={[-0.29, 1.43, 0]} rotation={[sw, 0, 0.05]}>
        <Box p={[0, -0.24, 0]} s={[0.13, 0.5, 0.15]} c="#5B4B8A" />
        <Box p={[0, -0.53, 0]} s={[0.12, 0.1, 0.13]} c="#C98E6B" />
      </group>
      <group position={[0.29, 1.43, 0]} rotation={[-sw, 0, -0.05]}>
        <Box p={[0, -0.24, 0]} s={[0.13, 0.5, 0.15]} c="#5B4B8A" />
        <Box p={[0, -0.53, 0]} s={[0.12, 0.1, 0.13]} c="#C98E6B" />
      </group>
      <group position={[-0.11, 0.94, 0]} rotation={[-sw, 0, 0]}>
        <Box p={[0, -0.46, 0]} s={[0.19, 0.9, 0.2]} c="#2C2F3A" />
      </group>
      <group position={[0.11, 0.94, 0]} rotation={[sw, 0, 0]}>
        <Box p={[0, -0.46, 0]} s={[0.19, 0.9, 0.2]} c="#2C2F3A" />
      </group>
    </group>
  );
};

// ---------- oficina ----------
const Oficina: React.FC = () => {
  const skyline = useMemo(() => {
    const r = (i: number) => ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1;
    return Array.from({ length: 22 }, (_, i) => ({ x: -6 + i * 0.6, h: 1.5 + r(i) * 4.5, w: 0.4 + r(i + 7) * 0.3, c: ["#8DA4BC", "#7B93AD", "#A3B7CB"][i % 3] }));
  }, []);
  const panel = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FFF8EA", toneMapped: false }), []);
  return (
    <group>
      {/* suelo, techo, paredes */}
      <Box p={[0, -0.05, -1]} s={[8, 0.1, 8]} c="#B9B2A6" cast={false} />
      <Box p={[0, 2.85, -1]} s={[8, 0.1, 8]} c="#E9E7E1" cast={false} />
      {[-1.6, 0, 1.6].map((x) =>
        [-0.4, -2.2].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 2.79, z]} rotation={[Math.PI / 2, 0, 0]} material={panel}>
            <planeGeometry args={[0.9, 0.5]} />
          </mesh>
        )),
      )}
      {/* pared del fondo con ventanal */}
      <Box p={[-2.6, 1.4, -3.2]} s={[2.4, 2.9, 0.12]} c="#D9DCDD" cast={false} />
      <Box p={[2.6, 1.4, -3.2]} s={[2.4, 2.9, 0.12]} c="#D9DCDD" cast={false} />
      <Box p={[0, 0.35, -3.2]} s={[2.8, 0.7, 0.12]} c="#D9DCDD" cast={false} />
      <Box p={[0, 2.62, -3.2]} s={[2.8, 0.46, 0.12]} c="#D9DCDD" cast={false} />
      {[-1.4, -0.47, 0.47, 1.4].map((x) => (
        <Box key={x} p={[x, 1.55, -3.18]} s={[0.05, 1.7, 0.08]} c="#5D6670" cast={false} />
      ))}
      {/* ciudad tras el cristal */}
      <mesh position={[0, 3, -12]}>
        <planeGeometry args={[40, 14]} />
        <meshBasicMaterial color="#BFD9EE" toneMapped={false} />
      </mesh>
      {skyline.map((b, i) => (
        <Box key={i} p={[b.x, b.h / 2 - 0.5, -8 - (i % 3)]} s={[b.w, b.h, b.w]} c={b.c} cast={false} />
      ))}
      {/* pared derecha con puerta */}
      <Box p={[3.2, 1.4, 0.4]} s={[0.12, 2.9, 3.6]} c="#CFD5D8" cast={false} />
      <Box p={[3.2, 2.45, -2.1]} s={[0.12, 0.8, 1.4]} c="#CFD5D8" cast={false} />
      <Box p={[2.9, 1.05, -2.75]} s={[0.06, 2.1, 0.9]} c="#8A6A4E" r={[0, -1.1, 0]} cast={false} />
      {/* pared izquierda, pizarra y planta */}
      <Box p={[-3.2, 1.4, -1]} s={[0.12, 2.9, 5]} c="#CFD5D8" cast={false} />
      <Box p={[-3.12, 1.5, -1.2]} s={[0.04, 0.9, 1.6]} c="#F5F5F2" cast={false} />
      <Box p={[-2.6, 0.25, -2.6]} s={[0.4, 0.5, 0.4]} c="#7B5A44" />
      <Box p={[-2.6, 0.85, -2.6]} s={[0.55, 0.7, 0.55]} c="#4E8B4A" />
      {/* mesa y teclado */}
      <Box p={[0, 0.74, -0.45]} s={[1.6, 0.05, 0.85]} c="#D8C3A2" />
      <Box p={[-0.74, 0.37, -0.45]} s={[0.05, 0.72, 0.75]} c="#BFA886" />
      <Box p={[0.74, 0.37, -0.45]} s={[0.05, 0.72, 0.75]} c="#BFA886" />
      <Box p={[0, 0.775, -0.25]} s={[0.46, 0.02, 0.15]} c="#E6E6E3" />
      <Box p={[0.36, 0.775, -0.22]} s={[0.07, 0.025, 0.11]} c="#E6E6E3" />
      <Box p={[-0.55, 0.82, -0.75]} s={[0.09, 0.11, 0.09]} c="#E8573F" />
      {/* otras mesas vacías */}
      {[-1.9, 1.9].map((x) => (
        <group key={x}>
          <Box p={[x, 0.74, -1.9]} s={[1.2, 0.05, 0.7]} c="#D8C3A2" />
          <Box p={[x, 1.02, -2.1]} s={[0.55, 0.36, 0.04]} c="#22262B" />
        </group>
      ))}
    </group>
  );
};

// ---------- cámara al hombro + tus manos ----------
const Camara: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  // 0–2.6 gancho: entras andando hacia tu mesa · 2.6–7.6 sentado mirando el monitor · 7.6+ giras hacia la puerta
  const walk = k(t, 0, 2.8, Easing.out(Easing.cubic));
  const sit = k(t, 2.2, 3.2);
  const turn = k(t, 7.4, 8.8);
  const back = k(t, 9.6, 10.8);
  const z = lerp(2.4, 1.05, walk);
  const y = lerp(1.62, 1.36, sit);
  const step = (1 - walk) * Math.sin(t * 8.5) * 0.03;
  const hand = Math.sin(t * 1.3) * 0.006 + Math.sin(t * 2.9) * 0.004;
  camera.position.set(Math.sin(t * 0.9) * 0.01, y + step + hand, z);
  const look = new THREE.Vector3(
    lerp(lerp(0.05, 0.12, sit), lerp(2.2, 1.75, back), turn),
    lerp(lerp(1.15, 0.92, sit), lerp(1.4, 1.5, back), turn),
    lerp(-0.6, lerp(-1.9, -1.2, back), turn),
  );
  camera.lookAt(look.x + Math.sin(t * 1.7) * 0.01, look.y + hand, look.z);
  (camera as THREE.PerspectiveCamera).fov = 62;
  camera.updateProjectionMatrix();
  return null;
};
const Manos: React.FC<{ t: number }> = ({ t }) => {
  // brazos pegados a la cámara: entran al sentarte y se quedan quietos, sin tocar el teclado
  const { camera } = useThree();
  const show = 1;
  const sway = (1 - k(t, 2.2, 2.9)) * Math.sin(t * 8.5);
  const turn = k(t, 7.4, 8.6);
  const g = useMemo(() => new THREE.Group(), []);
  g.position.copy(camera.position);
  g.quaternion.copy(camera.quaternion);
  const drop = lerp(-0.55, 0, show) - turn * 0.12;
  return (
    <primitive object={g}>
      {[-1, 1].map((s) => (
        <group key={s} scale={0.7} position={[s * 0.13, -0.19 + drop + s * sway * 0.015, -0.4 - s * sway * 0.03]} rotation={[-1.4, 0, s * 0.22]}>
          <Box p={[0, -0.18, 0]} s={[0.1, 0.36, 0.1]} c="#33435A" cast={false} />
          <Box p={[0, 0.04, 0]} s={[0.09, 0.1, 0.085]} c="#C69C7C" cast={false} />
        </group>
      ))}
    </primitive>
  );
};

const Escena: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Camara t={t} />
    <color attach="background" args={["#BFD9EE"]} />
    <fog attach="fog" args={["#CFE0EC", 6, 16]} />
    <hemisphereLight args={["#F3F6FF", "#8C7F70", 0.85]} />
    <directionalLight position={[1.5, 3.5, -6]} intensity={2.6} color="#FFE2B8" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
    <ambientLight intensity={0.25} />
    <Oficina />
    <Monitor t={t} />
    <Jefa t={t} />
    <Manos t={t} />
  </>
);

// ---------- capa de texto ----------
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - k(t, HOOK_END - 0.4, HOOK_END);
  return (
    <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", opacity: o, fontFamily: SERIF, color: "#fff", fontSize: 92, lineHeight: 1.08, textShadow: "0 3px 18px rgba(0,0,0,.55)" }}>
      ¿Y si mañana una
      <br />
      <span style={{ color: TEAL, fontWeight: 700 }}>IA</span> hiciera
      <br />
      tu trabajo?
    </div>
  );
};
const Etiqueta: React.FC<{ t: number }> = ({ t }) => {
  const o = k(t, 2.7, 3.1);
  const hora = t < 8 ? "09:02" : "09:07";
  const cap = { fontFamily: SANS, fontWeight: 700, letterSpacing: 2.5, fontSize: 24, color: "rgba(255,255,255,.85)" } as const;
  return (
    <div style={{ position: "absolute", left: 66, top: 880, opacity: o, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: 1 }}>MADRID · {hora}</div>
      <div style={{ ...cap, marginTop: 14 }}>DÍA</div>
      <div style={{ fontFamily: SERIF, fontSize: 64, lineHeight: 1 }}>
        1 <span style={{ fontSize: 34, opacity: 0.8 }}>/ 30</span>
      </div>
      <div style={{ ...cap, marginTop: 12 }}>TAREAS HECHAS POR TI</div>
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 52, color: GOLD }}>0</div>
    </div>
  );
};
const Narracion: React.FC<{ t: number }> = ({ t }) => (
  <>
    {LINES.map((l) => (
      <div key={l.a} style={{ position: "absolute", top: 1240, left: 110, right: 110, textAlign: "center", opacity: fade(t, l.a, l.b), fontFamily: SERIF, fontStyle: "italic", fontSize: 46, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,.7)" }}>
        {l.txt}
      </div>
    ))}
  </>
);

export const PovTest: React.FC = () => {
  useFonts();
  const t = useT();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 62, near: 0.05, far: 60 }}>
        <Escena t={t} />
      </ThreeCanvas>
      {/* viñeta suave, como el original */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)" }} />
      <Gancho t={t} />
      <Etiqueta t={t} />
      <Narracion t={t} />
    </AbsoluteFill>
  );
};
