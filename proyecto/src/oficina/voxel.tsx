// Kit "oficina de bloques" (2026-11-11): personajes vóxel, mascota vóxel y oficina low-poly hechas solo con cajas.
// Referencia de estilo: reel DfK1eMsNt8q (Ticket Rush). Todo se anima con props (nunca useFrame).
import React, { useMemo } from "react";
import * as THREE from "three";

// ---------- materiales cacheados ----------
const matCache = new Map<string, THREE.Material>();
export const M = (color: string, emissive = 0, rough = 0.85) => {
  const k = `${color}|${emissive}|${rough}`;
  if (!matCache.has(k)) {
    matCache.set(
      k,
      new THREE.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: 0,
        flatShading: true,
        emissive: emissive ? new THREE.Color(color) : new THREE.Color("#000"),
        emissiveIntensity: emissive,
      }),
    );
  }
  return matCache.get(k)!;
};

type V3 = [number, number, number];
export const B: React.FC<{ p?: V3; s: V3; c: string | THREE.Material; r?: V3; e?: number; shadow?: boolean }> = ({
  p = [0, 0, 0], s, c, r, e = 0, shadow = true,
}) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={typeof c === "string" ? M(c, e) : c}>
    <boxGeometry args={s} />
  </mesh>
);

// ---------- texturas de canvas (pixel art) ----------
const texCache = new Map<string, THREE.CanvasTexture>();
export const pixTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, smooth = false) => {
  if (!texCache.has(key)) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d")!;
    draw(g);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    if (!smooth) {
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
    }
    texCache.set(key, t);
  }
  return texCache.get(key)!;
};

// ---------- personaje de bloques ----------
export type Look = {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes?: string;
  glasses?: boolean;
  headset?: boolean;
  long?: boolean; // pelo largo
  lanyard?: boolean;
};

export type Pose = {
  walk?: number; // fase de paso (rad); 0 = quieto
  walkAmp?: number;
  sit?: number; // 0..1
  armL?: V3; // rotación del hombro
  armR?: V3;
  head?: V3;
  body?: V3;
  blink?: boolean;
  mouth?: number; // 0..1
  surprise?: number; // 0..1 cejas arriba
};

const faceTex = (look: Look, blink: boolean, mouth: number, surprise: number) => {
  const mq = Math.round(mouth * 2);
  const sq = surprise > 0.5 ? 1 : 0;
  return pixTex(`face-${look.skin}-${look.hair}-${look.glasses}-${blink}-${mq}-${sq}`, 16, 16, (g) => {
    g.fillStyle = look.skin;
    g.fillRect(0, 0, 16, 16);
    // sombra suave inferior
    g.fillStyle = "rgba(0,0,0,0.10)";
    g.fillRect(0, 13, 16, 3);
    // cejas
    g.fillStyle = look.hair;
    g.fillRect(3, 5 - sq, 4, 1);
    g.fillRect(9, 5 - sq, 4, 1);
    // ojos
    if (blink) {
      g.fillStyle = "#2a1a14";
      g.fillRect(4, 8, 3, 1);
      g.fillRect(9, 8, 3, 1);
    } else {
      g.fillStyle = "#ffffff";
      g.fillRect(3, 7, 3, 2);
      g.fillRect(10, 7, 3, 2);
      g.fillStyle = "#1d2433";
      g.fillRect(4, 7, 2, 2);
      g.fillRect(10, 7, 2, 2);
    }
    if (look.glasses) {
      g.fillStyle = "#1b1b1f";
      g.fillRect(3, 6, 5, 1);
      g.fillRect(8, 6, 5, 1);
      g.fillRect(3, 9, 5, 1);
      g.fillRect(8, 9, 5, 1);
      g.fillRect(3, 6, 1, 4);
      g.fillRect(12, 6, 1, 4);
      g.fillRect(7, 6, 2, 1);
    }
    // nariz
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.fillRect(7, 10, 2, 1);
    // boca
    g.fillStyle = "#5a2a24";
    if (mq === 0) g.fillRect(6, 12, 4, 1);
    else if (mq === 1) g.fillRect(6, 12, 4, 2);
    else {
      g.fillRect(6, 11, 4, 3);
      g.fillStyle = "#a54b4b";
      g.fillRect(7, 13, 2, 1);
    }
  });
};

export const Person: React.FC<{ look: Look; pose?: Pose; p?: V3; ry?: number; holding?: "laptop" | "phone" | null }> = ({
  look, pose = {}, p = [0, 0, 0], ry = 0, holding = null,
}) => {
  const { walk = 0, walkAmp = 0, sit = 0, armL = [0, 0, 0], armR = [0, 0, 0], head = [0, 0, 0], body = [0, 0, 0], blink = false, mouth = 0, surprise = 0 } = pose;
  const sw = Math.sin(walk) * walkAmp;
  const face = useMemo(() => {
    const t = faceTex(look, blink, mouth, surprise);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, flatShading: true });
  }, [look, blink, mouth, surprise]);
  const skin = M(look.skin);
  const headMats = useMemo(() => [skin, skin, M(look.hair), skin, face, M(look.hair)], [skin, face, look.hair]);
  const legRot = -Math.PI / 2 * sit;
  const hipY = 0.75 - 0.27 * sit;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group position={[0, hipY + Math.abs(Math.sin(walk)) * 0.03 * walkAmp, 0]} rotation={body}>
        {/* piernas */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.12 * s, 0, 0]} rotation={[legRot + (s > 0 ? sw : -sw), 0, 0]}>
            <B p={[0, -0.36, 0]} s={[0.23, 0.72, 0.24]} c={look.pants} />
            <B p={[0, -0.7, 0.04]} s={[0.24, 0.08, 0.32]} c={look.shoes ?? "#20222a"} />
          </group>
        ))}
        {/* torso */}
        <B p={[0, 0.36, 0]} s={[0.5, 0.72, 0.28]} c={look.shirt} />
        <B p={[0, 0.66, 0.145]} s={[0.24, 0.07, 0.02]} c="#f2f2f2" shadow={false} />
        {look.lanyard && <B p={[0.12, 0.25, 0.15]} s={[0.07, 0.12, 0.02]} c="#f2c230" shadow={false} />}
        {/* brazos */}
        {[
          { s: -1, r: armL },
          { s: 1, r: armR },
        ].map(({ s, r }) => (
          <group key={s} position={[0.36 * s, 0.66, 0]} rotation={[r[0] + (s > 0 ? -sw : sw) * 0.8, r[1], r[2]]}>
            <B p={[0, -0.3, 0]} s={[0.2, 0.42, 0.22]} c={look.shirt} />
            <B p={[0, -0.6, 0]} s={[0.18, 0.22, 0.2]} c={look.skin} />
            {s > 0 && holding === "phone" && <B p={[0, -0.72, 0.1]} s={[0.12, 0.2, 0.03]} c="#1a1d24" />}
          </group>
        ))}
        {holding === "laptop" && (
          <group position={[0, 0.3, 0.42]} rotation={[0.25, 0, 0]}>
            <B s={[0.62, 0.035, 0.42]} c="#3a3f4a" />
            <group position={[0, 0.02, -0.2]} rotation={[-1.25, 0, 0]}>
              <B p={[0, 0, 0.2]} s={[0.62, 0.03, 0.42]} c="#2d313a" />
              <B p={[0, 0.02, 0.2]} s={[0.56, 0.005, 0.36]} c="#5fb2ff" e={0.6} shadow={false} />
            </group>
          </group>
        )}
        {/* cabeza */}
        <group position={[0, 0.98, 0]} rotation={head}>
          <mesh castShadow material={headMats}>
            <boxGeometry args={[0.5, 0.5, 0.5]} />
          </mesh>
          {/* pelo */}
          <B p={[0, 0.27, -0.02]} s={[0.54, 0.1, 0.56]} c={look.hair} />
          <B p={[0, 0.08, -0.26]} s={[0.54, look.long ? 0.6 : 0.36, 0.06]} c={look.hair} />
          <B p={[-0.26, 0.15, -0.05]} s={[0.04, look.long ? 0.45 : 0.22, 0.42]} c={look.hair} />
          <B p={[0.26, 0.15, -0.05]} s={[0.04, look.long ? 0.45 : 0.22, 0.42]} c={look.hair} />
          {look.headset && (
            <>
              <B p={[0, 0.3, 0]} s={[0.6, 0.05, 0.08]} c="#15171c" />
              <B p={[-0.29, 0.02, 0]} s={[0.08, 0.18, 0.16]} c="#15171c" />
              <B p={[0.29, 0.02, 0]} s={[0.08, 0.18, 0.16]} c="#15171c" />
              <B p={[0.2, -0.16, 0.2]} s={[0.04, 0.04, 0.2]} c="#15171c" />
              <B p={[0.12, -0.17, 0.28]} s={[0.06, 0.06, 0.06]} c="#e7b93a" />
            </>
          )}
        </group>
      </group>
    </group>
  );
};

// ---------- mascota del canal en vóxeles ----------
// Mismo nudo de seis bucles que src/kit/mascota3d.tsx (KnotCurve) muestreado en una rejilla de cubos.
const knotPoint = (t: number) => {
  const R = 0.62, a = 0.5;
  return new THREE.Vector3(
    R * Math.cos(t) + a * Math.cos(-5 * t),
    R * Math.sin(t) + a * Math.sin(-5 * t),
    0.2 * Math.sin(6 * t + Math.PI / 2),
  );
};
const TEALS = ["#14D3D6", "#0BC5CE", "#35E5E4", "#10CCD1", "#26DADD", "#09B8CA"];

export const MascotaVoxel: React.FC<{ p?: V3; ry?: number; f: number; armR?: number; armL?: number; mouth?: number; scale?: number; cape?: number }> = ({
  p = [0, 0, 0], ry = 0, f, armR = 0, armL = 0, mouth = 0, scale = 1, cape = 0,
}) => {
  const step = 0.085;
  const cubes = useMemo(() => {
    const set = new Map<string, { v: THREE.Vector3; c: number }>();
    const r = 0.17;
    for (let i = 0; i < 3000; i++) {
      const t = (i / 3000) * Math.PI * 2;
      const c = knotPoint(t);
      for (let dx = -r; dx <= r; dx += step) for (let dy = -r; dy <= r; dy += step) for (let dz = -r; dz <= r; dz += step) {
        if (dx * dx + dy * dy + dz * dz > r * r) continue;
        const gx = Math.round((c.x + dx) / step), gy = Math.round((c.y + dy) / step), gz = Math.round((c.z + dz) / step);
        const k = `${gx},${gy},${gz}`;
        if (!set.has(k)) set.set(k, { v: new THREE.Vector3(gx * step, gy * step, gz * step), c: Math.floor(i / 500) % 6 });
      }
    }
    return [...set.values()];
  }, []);
  const inst = useMemo(() => {
    const geo = new THREE.BoxGeometry(step, step, step);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, flatShading: true });
    const m = new THREE.InstancedMesh(geo, mat, cubes.length);
    const o = new THREE.Object3D();
    cubes.forEach((q, i) => {
      o.position.copy(q.v);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new THREE.Color(TEALS[q.c]));
    });
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }, [cubes]);
  const blink = f % 96 > 91;
  const bob = Math.sin(f / 8) * 0.03;
  const mo = Math.min(1, mouth);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, 1.55 + bob, 0]}>
        {/* capa índigo con forro turquesa, detrás */}
        <group position={[0, 0.35, -0.32]} rotation={[0.12 + cape * 0.25 + Math.sin(f / 10) * 0.04, 0, 0]}>
          <B p={[0, -0.75, 0]} s={[1.5, 1.5, 0.05]} c="#2c2a6b" />
          <B p={[0, -0.75, 0.035]} s={[1.4, 1.42, 0.02]} c="#14D3D6" shadow={false} />
        </group>
        <primitive object={inst} />
        {/* cara: placa turquesa clara + capucha oscura hasta bajo los ojos */}
        <group position={[0, 0.02, 0.24]}>
          <B s={[0.82, 0.74, 0.12]} c="#35E5E4" />
          <B p={[0, 0.17, 0.035]} s={[0.86, 0.42, 0.11]} c="#1E2430" />
          {/* orejas */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.3 * s, 0.48, 0.02]}>
              <B s={[0.16, 0.18, 0.1]} c="#1E2430" />
              <B p={[0.02 * s, 0.13, 0]} s={[0.09, 0.1, 0.1]} c="#1E2430" />
            </group>
          ))}
          {/* lentes blancas */}
          {[-1, 1].map((s) => (
            <B key={s} p={[0.18 * s, 0.13, 0.095]} s={[0.2, blink ? 0.02 : 0.08, 0.02]} r={[0, 0, 0.3 * s]} c="#FFF9EB" e={0.3} shadow={false} />
          ))}
          {/* boca */}
          <B p={[0, -0.17, 0.065]} s={[0.26, 0.05 + mo * 0.1, 0.02]} c="#4B2026" shadow={false} />
          {mo > 0.4 && <B p={[0, -0.2, 0.075]} s={[0.12, 0.04, 0.02]} c="#FF6F7D" shadow={false} />}
        </group>
        {/* brazos finos + guantes */}
        {[
          { s: -1, a: armL },
          { s: 1, a: armR },
        ].map(({ s, a }) => (
          <group key={s} position={[0.88 * s, -0.08, 0]} rotation={[0, 0, s * (-0.5 + a) + Math.sin(f / 7 + s) * 0.05 * (a > 0.6 ? 2 : 0.3)]}>
            <B p={[0, -0.25, 0]} s={[0.07, 0.5, 0.07]} c="#18222F" />
            <B p={[0, -0.56, 0.03]} s={[0.22, 0.2, 0.2]} c="#FFF9E6" />
          </group>
        ))}
      </group>
      {/* piernas + zapatos crema */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <B p={[0.38 * s, 0.4, 0]} s={[0.07, 0.75, 0.07]} c="#18222F" />
          <B p={[0.42 * s, 0.05, 0.08]} s={[0.3, 0.14, 0.4]} c="#FFF9E6" />
        </group>
      ))}
    </group>
  );
};

// ---------- mobiliario ----------
export const Desk: React.FC<{ p: V3; ry?: number; w?: number; screens?: number; f: number }> = ({ p, ry = 0, w = 2.2, screens = 2, f }) => {
  const scr = pixTex("screen-code", 64, 40, (g) => {
    g.fillStyle = "#1c4fa3";
    g.fillRect(0, 0, 64, 40);
    g.fillStyle = "#3a7be0";
    g.fillRect(0, 0, 64, 5);
    const cols = ["#cfe3ff", "#8fc1ff", "#ffffff", "#6fa8ff"];
    for (let y = 8; y < 38; y += 4) {
      g.fillStyle = cols[y % 4];
      g.fillRect(4 + ((y * 7) % 9), y, 14 + ((y * 13) % 34), 2);
    }
  });
  const scrMat = useMemo(() => new THREE.MeshStandardMaterial({ map: scr, emissive: new THREE.Color("#ffffff"), emissiveMap: scr, emissiveIntensity: 0.55 }), [scr]);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, 0.76, 0]} s={[w, 0.07, 0.9]} c="#a8693d" />
      <B p={[0, 0.725, 0.44]} s={[w, 0.04, 0.03]} c="#8a5430" />
      {[-1, 1].map((s) => (
        <B key={s} p={[s * (w / 2 - 0.08), 0.37, 0]} s={[0.07, 0.74, 0.8]} c="#7b4a2a" />
      ))}
      <B p={[0, 0.45, -0.38]} s={[w - 0.2, 0.55, 0.04]} c="#7b4a2a" />
      {Array.from({ length: screens }).map((_, i) => {
        const x = (i - (screens - 1) / 2) * 0.82;
        return (
          <group key={i} position={[x, 0.8, -0.18]} rotation={[0, -x * 0.25, 0]}>
            <B p={[0, 0.03, 0]} s={[0.25, 0.04, 0.18]} c="#22252c" />
            <B p={[0, 0.18, 0]} s={[0.06, 0.28, 0.05]} c="#22252c" />
            <B p={[0, 0.48, 0.02]} s={[0.78, 0.48, 0.05]} c="#16181d" />
            <mesh position={[0, 0.48, 0.047]} material={scrMat}>
              <planeGeometry args={[0.72, 0.42]} />
            </mesh>
          </group>
        );
      })}
      <B p={[0, 0.81, 0.15]} s={[0.6, 0.03, 0.2]} c="#2a2d34" />
      <B p={[0.45, 0.81, 0.18]} s={[0.1, 0.03, 0.15]} c="#2a2d34" />
      {/* taza y papeles */}
      <B p={[w / 2 - 0.3, 0.86, 0.1]} s={[0.12, 0.14, 0.12]} c="#e8dcc0" />
      <B p={[-w / 2 + 0.35, 0.805, 0.15]} s={[0.36, 0.015, 0.28]} r={[0, 0.2, 0]} c="#f4f1e8" />
      {/* led de actividad */}
      <B p={[-w / 2 + 0.15, 0.82, -0.3]} s={[0.04, 0.04, 0.04]} c={f % 30 < 15 ? "#3cff7a" : "#1d5a33"} e={0.8} shadow={false} />
    </group>
  );
};

export const Chair: React.FC<{ p: V3; ry?: number; c?: string }> = ({ p, ry = 0, c = "#1d1f26" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 1, 2, 3, 4].map((i) => (
      <B key={i} p={[Math.cos((i / 5) * Math.PI * 2) * 0.22, 0.04, Math.sin((i / 5) * Math.PI * 2) * 0.22]} s={[0.36, 0.05, 0.06]} r={[0, -(i / 5) * Math.PI * 2, 0]} c="#111216" />
    ))}
    <B p={[0, 0.25, 0]} s={[0.07, 0.4, 0.07]} c="#111216" />
    <B p={[0, 0.48, 0]} s={[0.56, 0.1, 0.54]} c={c} />
    <B p={[0, 0.92, -0.26]} s={[0.54, 0.8, 0.09]} c={c} />
  </group>
);

export const Shelf: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => {
  const books = ["#2f4a9a", "#b8322f", "#e8e2d2", "#2f7a3a", "#d9b44a", "#5a3a8a", "#e8e2d2", "#2f4a9a"];
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, 0.95, 0]} s={[1.3, 1.9, 0.42]} c="#4a2e1d" />
      {[0.25, 0.85, 1.45].map((y, r) => (
        <group key={y}>
          <B p={[0, y - 0.05, 0.03]} s={[1.18, 0.5, 0.38]} c="#2a1a10" />
          {books.slice(0, 5 + (r % 3)).map((c, i) => (
            <B key={i} p={[-0.48 + i * 0.16, y - 0.05 + ((i * r) % 3) * 0.01, 0.06]} s={[0.12, 0.38 - ((i + r) % 3) * 0.05, 0.3]} r={[0, 0, i === 3 + r ? 0.25 : 0]} c={c} />
          ))}
        </group>
      ))}
    </group>
  );
};

export const Rack: React.FC<{ p: V3; ry?: number; f: number; seed?: number }> = ({ p, ry = 0, f, seed = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 1.05, 0]} s={[0.75, 2.1, 0.7]} c="#1b1f29" />
    {Array.from({ length: 9 }).map((_, i) => (
      <group key={i} position={[0, 0.28 + i * 0.2, 0.36]}>
        <B s={[0.66, 0.15, 0.02]} c="#262b38" shadow={false} />
        {[0, 1, 2].map((j) => {
          const on = (Math.floor(f / (6 + ((i + j + seed) % 5))) + i * 3 + j + seed) % 4 !== 0;
          return <B key={j} p={[-0.24 + j * 0.06, 0, 0.015]} s={[0.035, 0.035, 0.01]} c={on ? (j === 2 ? "#ffb02e" : "#3cff7a") : "#1b3a26"} e={on ? 1 : 0} shadow={false} />;
        })}
      </group>
    ))}
  </group>
);

export const Plant: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B p={[0, 0.2, 0]} s={[0.36, 0.4, 0.36]} c="#c86f3f" />
    {[
      [0, 0.6, 0, 0.3],
      [0.12, 0.85, 0.05, 0.24],
      [-0.1, 0.8, -0.06, 0.26],
      [0.02, 1.05, -0.02, 0.2],
      [-0.08, 0.6, 0.12, 0.22],
    ].map(([x, y, z, w], i) => (
      <B key={i} p={[x, y, z]} s={[w, w, w]} r={[0, i * 0.6, 0]} c={i % 2 ? "#2f8a3e" : "#3fa64d"} />
    ))}
  </group>
);

export const Whiteboard: React.FC<{ p: V3; ry?: number; f: number }> = ({ p, ry = 0, f }) => {
  const tex = pixTex("chart", 64, 44, (g) => {
    g.fillStyle = "#e9eef6";
    g.fillRect(0, 0, 64, 44);
    const hs = [12, 18, 15, 24, 20, 30, 26, 34];
    hs.forEach((h, i) => {
      g.fillStyle = "#3a73c9";
      g.fillRect(4 + i * 7, 40 - h, 5, h);
    });
    g.fillStyle = "#b8c3d6";
    g.fillRect(2, 40, 60, 1);
  });
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B s={[2.0, 1.3, 0.06]} c="#c9ced8" />
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[1.86, 1.18]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      <B p={[0, -0.7, 0.06]} s={[2.0, 0.05, 0.12]} c="#9aa1ad" />
      <B p={[0.6 + Math.sin(f / 50) * 0.01, -0.66, 0.08]} s={[0.15, 0.04, 0.04]} c="#d23b3b" />
    </group>
  );
};

/** Cartel rojo con "!" (el problema) */
export const Alert: React.FC<{ p: V3; k: number }> = ({ p, k }) =>
  k <= 0 ? null : (
    <group position={p} scale={k}>
      <B s={[0.26, 0.5, 0.06]} c="#f4f1ea" shadow={false} />
      <B p={[0, 0.06, 0.035]} s={[0.08, 0.24, 0.01]} c="#d8262e" e={0.3} shadow={false} />
      <B p={[0, -0.15, 0.035]} s={[0.08, 0.08, 0.01]} c="#d8262e" e={0.3} shadow={false} />
    </group>
  );

/** Suelo de baldosas + paredes */
export const Room: React.FC = () => {
  const floor = pixTex(
    "floor",
    256,
    256,
    (g) => {
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          const v = (x + y) % 2 ? 214 : 196;
          const n = ((x * 17 + y * 31) % 7) - 3;
          g.fillStyle = `rgb(${v + n},${v + 4 + n},${v + 12 + n})`;
          g.fillRect(x * 32, y * 32, 32, 32);
          g.fillStyle = "rgba(60,70,90,0.25)";
          g.fillRect(x * 32, y * 32, 32, 1);
          g.fillRect(x * 32, y * 32, 1, 32);
        }
    },
    true,
  );
  floor.wrapS = floor.wrapT = THREE.RepeatWrapping;
  floor.repeat.set(4, 4);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floor} roughness={0.75} />
      </mesh>
      {/* pared del fondo y lateral (azul pizarra) */}
      <B p={[0, 2, -5]} s={[16, 4, 0.3]} c="#4a5a78" />
      <B p={[-6, 2, 0]} s={[0.3, 4, 16]} c="#405070" />
      <B p={[0, 0.08, -4.84]} s={[16, 0.16, 0.04]} c="#2c3548" />
      <B p={[-5.84, 0.08, 0]} s={[0.04, 0.16, 16]} c="#2c3548" />
      {/* tabique tras la mesa */}
      <B p={[3.2, 1.0, -1.6]} s={[0.12, 2.0, 3.0]} c="#56688a" />
    </group>
  );
};
