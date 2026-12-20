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

// ---------- presentador "Claude Code": robot-terminal naranja ----------
export type GestoBot = "idle" | "wave" | "point" | "thumbs" | "stop" | "cheer" | "explain";

const ORANGE = "#E2785A";
const ORANGE_D = "#B9573C";
const CREAM = "#FFF1DC";

const Arm: React.FC<{ side: 1 | -1; ang: number; fore: number }> = ({ side, ang, fore }) => (
  <group position={[side * 0.74, 1.62, 0]} rotation={[0, 0, side * ang]}>
    <mesh position={[0, -0.22, 0]}>
      <capsuleGeometry args={[0.1, 0.32, 4, 10]} />
      <meshPhysicalMaterial color={ORANGE} roughness={0.35} clearcoat={1} />
    </mesh>
    <group position={[0, -0.44, 0]} rotation={[0, 0, side * fore]}>
      <mesh position={[0, -0.18, 0]}>
        <capsuleGeometry args={[0.09, 0.24, 4, 10]} />
        <meshPhysicalMaterial color={ORANGE} roughness={0.35} clearcoat={1} />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshPhysicalMaterial color={CREAM} roughness={0.4} clearcoat={0.6} />
      </mesh>
    </group>
  </group>
);

export const CodeBot: React.FC<{ t: number; gesto: GestoBot; boca: number; giro?: number }> = ({ t, gesto, boca, giro = 0.3 }) => {
  const bob = Math.sin(t * 4.2) * 0.04;
  const w = Math.sin(t * 9);
  // ángulos de brazo (0 = colgando; positivo = hacia fuera)
  let r = 0.25 + Math.sin(t * 3) * 0.05,
    rf = 0.3,
    l = 0.25 + Math.sin(t * 3 + 1) * 0.05,
    lf = 0.3,
    hop = 0;
  if (gesto === "explain") {
    r = 0.7 + Math.sin(t * 5) * 0.25;
    rf = 0.9 + Math.sin(t * 5) * 0.3;
    l = 0.5;
    lf = 0.6;
  } else if (gesto === "point") {
    r = 1.6;
    rf = 0.05;
  } else if (gesto === "wave") {
    r = 2.4;
    rf = 0.4 + w * 0.5;
  } else if (gesto === "cheer") {
    r = 2.7;
    l = 2.7;
    rf = lf = 0.2;
    hop = Math.abs(Math.sin(t * 7)) * 0.18;
  } else if (gesto === "thumbs") {
    r = 1.2;
    rf = 1.4;
  } else if (gesto === "stop") {
    r = 1.3;
    rf = 1.2;
    l = 0.3;
  }
  const blink = (t * 30) % 95 > 90 ? 0.12 : 1;
  const mouth = 0.25 + Math.min(1, boca * 2.2) * 0.9;
  return (
    <group position={[0, hop + bob, 0]} rotation={[0, giro, 0]}>
      {/* piernas */}
      {[-0.28, 0.28].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.3, 0]}>
            <capsuleGeometry args={[0.1, 0.3, 4, 10]} />
            <meshPhysicalMaterial color={ORANGE_D} roughness={0.4} clearcoat={0.8} />
          </mesh>
          <mesh position={[0, 0.07, 0.08]} scale={[1, 0.6, 1.4]}>
            <sphereGeometry args={[0.16, 14, 14]} />
            <meshPhysicalMaterial color={CREAM} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* cuerpo-ventana de terminal */}
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[1.4, 1.35, 0.85]} />
        <meshPhysicalMaterial color={ORANGE} roughness={0.3} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>
      {/* barra de título con tres puntos */}
      <mesh position={[0, 2.16, 0]}>
        <boxGeometry args={[1.4, 0.2, 0.85]} />
        <meshPhysicalMaterial color={ORANGE_D} roughness={0.35} clearcoat={1} />
      </mesh>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c, i) => (
        <mesh key={c} position={[-0.52 + i * 0.16, 2.16, 0.43]}>
          <circleGeometry args={[0.05, 12]} />
          <meshBasicMaterial color={c} />
        </mesh>
      ))}
      {/* pantalla-cara */}
      <mesh position={[0, 1.42, 0.43]}>
        <planeGeometry args={[1.12, 1.0]} />
        <meshStandardMaterial color="#1A0F14" roughness={0.25} />
      </mesh>
      {/* ojos: chevrones ">" "<" de terminal */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.25, 1.58, 0.44]} scale={[1, blink, 1]}>
          {[1, -1].map((k) => (
            <mesh key={k} position={[0, k * 0.055, 0]} rotation={[0, 0, s * k * 0.75]}>
              <boxGeometry args={[0.19, 0.05, 0.01]} />
              <meshBasicMaterial color={CREAM} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      {/* boca: cursor que se abre al hablar */}
      <mesh position={[0, 1.2, 0.44]} scale={[1, mouth, 1]}>
        <boxGeometry args={[0.26, 0.07, 0.01]} />
        <meshBasicMaterial color={CREAM} toneMapped={false} />
      </mesh>
      {/* chispa en la cabeza */}
      <group position={[0, 2.42, 0]} rotation={[0, t * 1.2, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
            <boxGeometry args={[0.34, 0.06, 0.06]} />
            <meshStandardMaterial color={CREAM} emissive={ORANGE} emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
      <Arm side={1} ang={r} fore={rf} />
      <Arm side={-1} ang={l} fore={lf} />
    </group>
  );
};
