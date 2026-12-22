// Reel wifi v2 (2026-12-20, Adnan: "quita mi muñeco que explica y pon a Claude Code explicando. cambia el fondo por
// un fondo futurista edificios altos y neon"). Fondo de ciudad de neón + presentador propio "Claude Code"
// (un robot-terminal naranja dibujado por nosotros, no la mascota oficial de nadie).
import React, { useMemo } from "react";
import * as THREE from "three";

// ---------- ciudad futurista ----------
const rand = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const windowTexture = (seed: number, cols: number, rows: number) => {
  const cv = document.createElement("canvas");
  cv.width = cols * 8;
  cv.height = rows * 8;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#0B0626";
  g.fillRect(0, 0, cv.width, cv.height);
  const neon = ["#22E4FF", "#FF4FA8", "#FFD23F", "#9B6BFF", "#FFFFFF"];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = rand(seed * 1000 + r * 37 + c);
      if (k > 0.72) {
        g.fillStyle = neon[Math.floor(rand(seed + r * 7 + c * 13) * neon.length)];
        g.globalAlpha = 0.25 + 0.5 * rand(seed * 3 + r + c * 5);
        g.fillRect(c * 8 + 2, r * 8 + 2, 4, 5);
      }
    }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
};

type B = { x: number; z: number; w: number; d: number; h: number; neon: string; seed: number };

export const NeonCity: React.FC<{ t: number }> = ({ t }) => {
  const buildings = useMemo(() => {
    const out: B[] = [];
    const neon = ["#22E4FF", "#FF4FA8", "#9B6BFF", "#FFD23F"];
    let s = 1;
    // tres filas de rascacielos detrás de la escena
    for (const [z0, n, hMin, hMax] of [
      [-22, 16, 8, 20],
      [-32, 18, 14, 32],
      [-44, 20, 20, 44],
    ] as const) {
      for (let i = 0; i < n; i++) {
        s++;
        const w = 2.2 + rand(s) * 3.2;
        out.push({
          x: -34 + (68 / n) * i + rand(s * 2) * 2,
          z: z0 - rand(s * 3) * 5,
          w,
          d: 2.5 + rand(s * 4) * 3,
          h: hMin + rand(s * 5) * (hMax - hMin),
          neon: neon[Math.floor(rand(s * 6) * neon.length)],
          seed: s,
        });
      }
    }
    // dos torres altas a los lados, más cerca
    out.push({ x: -13, z: -14, w: 3.4, d: 3.4, h: 30, neon: "#FF4FA8", seed: 901 });
    out.push({ x: 13.5, z: -15, w: 3.8, d: 3.2, h: 34, neon: "#22E4FF", seed: 902 });
    return out;
  }, []);
  const mats = useMemo(
    () =>
      buildings.map((b) => {
        const tex = windowTexture(b.seed, Math.max(4, Math.round(b.w * 2.2)), Math.max(8, Math.round(b.h * 1.4)));
        return new THREE.MeshStandardMaterial({ color: "#1A0F45", map: tex, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.6 });
      }),
    [buildings],
  );
  const edgeMats = useMemo(() => buildings.map((b) => new THREE.MeshBasicMaterial({ color: b.neon, toneMapped: false })), [buildings]);
  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]} material={mats[i]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
          </mesh>
          {/* líneas de neón: corona y aristas */}
          <mesh position={[0, b.h + 0.06, b.d / 2]} material={edgeMats[i]}>
            <boxGeometry args={[b.w + 0.05, 0.12, 0.05]} />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[(sx * b.w) / 2, b.h / 2, b.d / 2]} material={edgeMats[i]}>
              <boxGeometry args={[0.07, b.h, 0.07]} />
            </mesh>
          ))}
          {i % 3 === 0 && (
            <mesh position={[0, b.h + 1.1, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 2.2, 6]} />
              <meshBasicMaterial color="#B9B3D9" />
            </mesh>
          )}
          {i % 3 === 0 && (
            <mesh position={[0, b.h + 2.25, 0]}>
              <sphereGeometry args={[0.18, 10, 10]} />
              <meshBasicMaterial color={Math.sin(t * 4 + i) > 0 ? "#FF3D6E" : "#5A1030"} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      {/* carteles de neón flotando en las torres cercanas */}
      <mesh position={[-11.2, 18, -12.2]}>
        <boxGeometry args={[0.3, 6, 1.4]} />
        <meshBasicMaterial color="#FF4FA8" toneMapped={false} />
      </mesh>
      <mesh position={[11.4, 21, -13.3]}>
        <boxGeometry args={[0.3, 7, 1.4]} />
        <meshBasicMaterial color="#22E4FF" toneMapped={false} />
      </mesh>
    </group>
  );
};

export const NightSky: React.FC = () => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 8;
    cv.height = 512;
    const g = cv.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#05021A");
    gr.addColorStop(0.35, "#160A4A");
    gr.addColorStop(0.47, "#5A1A9E");
    gr.addColorStop(0.5, "#FF4FA8");
    gr.addColorStop(0.53, "#2A0E6B");
    gr.addColorStop(1, "#0A0422");
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 512);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh>
      <sphereGeometry args={[90, 24, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
    </mesh>
  );
};

// Suelo oscuro brillante con rejilla de neón
export const NeonFloor: React.FC = () => {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(120, 120, "#22E4FF", "#7A2BD9");
    (g.material as THREE.Material).transparent = true;
    (g.material as THREE.Material).opacity = 0.45;
    return g;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshPhysicalMaterial color="#120A3A" roughness={0.4} metalness={0.15} clearcoat={0.5} clearcoatRoughness={0.4} />
      </mesh>
      <primitive object={grid} position={[0, 0.005, 0]} />
    </group>
  );
};

// ---------- estudio oscuro como el reel de referencia (2026-12-20 v3, Adnan: "intenta copiar el video de referencia") ----------
export const StudioSky: React.FC = () => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 8;
    cv.height = 512;
    const g = cv.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#0B0909");
    gr.addColorStop(0.45, "#17110F");
    gr.addColorStop(0.5, "#2A1A16");
    gr.addColorStop(0.56, "#140F0E");
    gr.addColorStop(1, "#0B0909");
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 512);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh>
      <sphereGeometry args={[90, 24, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
    </mesh>
  );
};

// Suelo mate oscuro con rejilla roja cálida que se pierde en la niebla
export const StudioFloor: React.FC = () => {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(120, 60, "#8A3324", "#8A3324");
    (g.material as THREE.Material).transparent = true;
    (g.material as THREE.Material).opacity = 0.55;
    return g;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#231C1A" roughness={0.85} metalness={0} />
      </mesh>
      <primitive object={grid} position={[0, 0.005, 0]} />
    </group>
  );
};

// ---------- presentador "Claude Code": terminal de plastilina (diseño propio) ----------
export type GestoBot = "idle" | "wave" | "point" | "thumbs" | "stop" | "cheer" | "explain";

const CLAY = "#E0805F";
const CLAY_D = "#C2664A";
const INK = "#2A1713";
const CREAM = "#FFE9D6";

const clay = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0 });

const softBox = (w: number, h: number, d: number, r: number) => {
  const sh = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  sh.moveTo(x + r, y);
  sh.lineTo(x + w - r, y);
  sh.quadraticCurveTo(x + w, y, x + w, y + r);
  sh.lineTo(x + w, y + h - r);
  sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  sh.lineTo(x + r, y + h);
  sh.quadraticCurveTo(x, y + h, x, y + h - r);
  sh.lineTo(x, y + r);
  sh.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d - r, bevelEnabled: true, bevelThickness: r / 2, bevelSize: r / 2, bevelSegments: 5, curveSegments: 10 });
  g.center();
  return g;
};

export const CodeBot: React.FC<{ t: number; gesto: GestoBot; boca: number; giro?: number }> = ({ t, gesto, boca, giro = 0.3 }) => {
  // Diseño propio: monitor-terminal color crema con barra de título naranja, pantalla oscura con ">_<",
  // cuello corto, base redonda y dos pies. Nada que ver con la mascota de nadie.
  const head = useMemo(() => softBox(1.55, 1.08, 0.7, 0.26), []);
  const bar = useMemo(() => softBox(1.56, 0.24, 0.72, 0.1), []);
  const screen = useMemo(() => softBox(1.2, 0.68, 0.08, 0.14), []);
  const hand = useMemo(() => softBox(0.24, 0.36, 0.24, 0.1), []);
  const foot = useMemo(() => softBox(0.32, 0.18, 0.4, 0.08), []);
  const mCream = useMemo(() => clay("#EFE4D6"), []);
  const mBar = useMemo(() => clay(CLAY), []);
  const mBase = useMemo(() => clay("#CFC2B2"), []);
  const mInk = useMemo(() => new THREE.MeshStandardMaterial({ color: INK, roughness: 0.4 }), []);
  const mGlow = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FF9F6E", toneMapped: false }), []);
  const talk = Math.min(1, boca * 2.2);
  let r = 0.2, l = 0.2, hop = 0, tilt = Math.sin(t * 2.2) * 0.035;
  if (gesto === "explain") { r = 0.55 + Math.sin(t * 5) * 0.25; l = 0.3; tilt += 0.04; }
  else if (gesto === "point") { r = 1.4; tilt -= 0.05; }
  else if (gesto === "wave") { r = 2.3 + Math.sin(t * 9) * 0.35; }
  else if (gesto === "cheer") { r = 2.5; l = 2.5; hop = Math.abs(Math.sin(t * 7)) * 0.2; }
  else if (gesto === "thumbs") { r = 1.0; hop = Math.abs(Math.sin(t * 6)) * 0.05; }
  else if (gesto === "stop") { r = 1.2; l = 0.4; }
  const blink = (t * 30) % 95 > 90 ? 0.12 : 1;
  const step = Math.sin(t * 4.2);
  const nod = Math.sin(t * 7) * 0.04 * talk;
  return (
    <group position={[0, hop, 0]} rotation={[0, giro, tilt]}>
      {[-0.28, 0.28].map((x, i) => (
        <mesh key={x} geometry={foot} material={mBar} position={[x, 0.09 + Math.max(0, i ? step : -step) * 0.03, 0.08]} />
      ))}
      {/* base redonda y cuello */}
      <mesh material={mBase} position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.42, 0.5, 0.2, 28]} />
      </mesh>
      <mesh material={mBase} position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 0.35, 16]} />
      </mesh>
      {/* cabeza-monitor */}
      <group position={[0, 1.18, 0]} rotation={[nod, 0, 0]}>
        <mesh geometry={head} material={mCream} />
        <mesh geometry={bar} material={mBar} position={[0, 0.44, 0]} />
        {["#FFF4E8", "#FFF4E8", "#FFF4E8"].map((c, i) => (
          <mesh key={i} position={[-0.6 + i * 0.13, 0.45, 0.37]}>
            <circleGeometry args={[0.038, 14]} />
            <meshBasicMaterial color={c} />
          </mesh>
        ))}
        <mesh geometry={screen} material={mInk} position={[0, -0.08, 0.34]} />
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.24, 0.0, 0.39]} scale={[1, blink, 1]}>
            {[1, -1].map((k) => (
              <mesh key={k} position={[0, k * 0.045, 0]} rotation={[0, 0, sd * k * 0.75]} material={mGlow}>
                <boxGeometry args={[0.15, 0.045, 0.01]} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0, -0.22, 0.39]} scale={[1, 0.5 + talk * 1.6, 1]} material={mGlow}>
          <boxGeometry args={[0.2, 0.05, 0.01]} />
        </mesh>
        {/* manos a los lados del monitor */}
        <group position={[0.86, -0.05, 0]} rotation={[0, 0, r]}>
          <mesh geometry={hand} material={mBar} position={[0, -0.14, 0]} />
        </group>
        <group position={[-0.86, -0.05, 0]} rotation={[0, 0, -l]}>
          <mesh geometry={hand} material={mBar} position={[0, -0.14, 0]} />
        </group>
      </group>
    </group>
  );
};
