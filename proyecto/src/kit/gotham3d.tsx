// Ciudad nocturna de los reels Gotham (public/modelos3d/ciudad.glb): los edificios se separan y se colocan en una avenida.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useT } from "./motion";
import { CamFn, Glow, canvasTex, rnd } from "./speedy3d";

// ---------- ciudad ----------
export const BOX = [[-18.04, -24.59, -13.18, -20.74], [-16.77, -8.98, -12.91, -4.13], [-21.73, -13.84, -17.53, -9.65], [1.88, -6.25, 4.96, -3.41], [-4.78, 2.17, -1.62, 5.33], [3.03, -14.85, 6.19, -11.72], [-10.55, -2.86, -7.39, 0.51], [9.81, -14.1, 13.58, -10.32], [-4.75, -11.91, -2.2, -8.55], [4.4, -22.06, 7.35, -18.5], [-5.69, -17.43, -3.1, -14.84], [9.58, -3.72, 12.06, -0.93]];
export const split = (g: THREE.Group) => {
  let mesh: THREE.Mesh | null = null; g.traverse((o) => { if ((o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh; });
  const m = mesh! as THREE.Mesh, geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, P = geo.attributes.position, U = geo.attributes.uv, N = geo.attributes.normal;
  const geos = BOX.map((b) => {
    const p: number[] = [], u: number[] = [], n: number[] = [], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    for (let i = 0; i < P.count; i += 3) {
      const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3;
      if (x < b[0] - 0.05 || x > b[2] + 0.05 || y < b[1] - 0.05 || y > b[3] + 0.05) continue;
      for (let k = i; k < i + 3; k++) { p.push(P.getX(k) - cx, P.getZ(k) + 9, -(P.getY(k) - cy)); u.push(U.getX(k), U.getY(k)); n.push(N.getX(k), N.getZ(k), -N.getY(k)); }
    }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); q.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); return q;
  });
  const map = (m.material as THREE.MeshStandardMaterial).map ?? (m.material as THREE.MeshStandardMaterial).emissiveMap;
  const mk = (c: string, e: number) => new THREE.MeshStandardMaterial({ color: "#3C5472", map, emissive: new THREE.Color(c), emissiveMap: map, emissiveIntensity: e, roughness: 0.5, metalness: 0.3 });
  return { geos, mat: mk("#A9CBEE", 1.75), hot: mk("#FFFFFF", 1.5) };
};
export type City = ReturnType<typeof split>;
export const GROUND = -7;
export const PLOTS = (() => { const o: { g: number; x: number; z: number; s: number; r: number }[] = []; let n = 0;
  for (let row = 0; row < 9; row++) for (const side of [-1, 1]) for (let c = 0; c < 4; c++) { n++; o.push({ g: [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11][Math.floor(rnd(n) * 11)], x: side * (5.2 + c * 5.4 + rnd(n + 9) * 0.8), z: -4 - row * 5.6 - rnd(n + 20) * 1.2, s: 0.85 + rnd(n + 40) * 0.4, r: Math.floor(rnd(n + 60) * 4) * Math.PI / 2 }); }
  for (let c = 0; c < 5; c++) o.push({ g: [1, 4, 0, 6, 5][c], x: -11 + c * 5.5, z: -30 - rnd(c) * 4, s: 1.25, r: 0 });
  return o; })();

export const TOWER = 1.28, TZ = -14;
/** Avenida con edificios, luna, faros y la torre del centro; `alarm` (0..1) la tiñe de rojo. */
export const CityAve: React.FC<{ c: City; alarm?: number; red?: string }> = ({ c, alarm = 0, red = "#FF3B52" }) => {
  const { t } = useT(), bl = alarm * (0.65 + 0.35 * Math.sin(t * 11));
  const moon = useMemo(() => canvasTex(512, 512, (x) => { const g = x.createRadialGradient(190, 180, 20, 256, 256, 256); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.7, "#D3E0EC"); g.addColorStop(1, "#8FA6BC"); x.fillStyle = g; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 38; i++) { x.fillStyle = `rgba(110,130,152,${0.1 + rnd(i) * 0.2})`; x.beginPath(); x.ellipse(rnd(i + 1) * 512, rnd(i + 60) * 512, 8 + rnd(i + 5) ** 2 * 70, 8 + rnd(i + 5) ** 2 * 60, 0, 0, 7); x.fill(); } }), []);
  c.hot.emissiveIntensity = 1.0; c.hot.emissive.set("#CFE2FF").lerp(new THREE.Color("#FF4A55"), bl);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND, -20]}><planeGeometry args={[140, 90]} /><meshStandardMaterial color="#0A1626" roughness={0.25} metalness={0.7} /></mesh>
      {PLOTS.map((p, i) => <mesh key={i} geometry={c.geos[p.g]} material={c.mat} position={[p.x, GROUND, p.z]} rotation={[0, p.r, 0]} scale={p.s} />)}
      <mesh geometry={c.geos[3]} material={c.hot} position={[0, GROUND, TZ - 12]} scale={TOWER * 1.3} />
      <Glow c={red} p={[0, 5, TZ - 8]} s={18} o={0.5 * bl} />
      {Array.from({ length: 16 }, (_, i) => { const d = i % 2 ? 1 : -1, z = d > 0 ? -40 + ((t * 7 + i * 6) % 46) : 6 - ((t * 7 + i * 6) % 46); return <Glow key={i} c={d > 0 ? "#FFE9BC" : "#FF4455"} p={[d * 1.5 + (i % 4 > 1 ? 0.7 : 0), GROUND + 0.3, z]} s={1.5} o={0.85} />; })}
      <mesh position={[-12, 21.5, -60]}><circleGeometry args={[3.3, 48]} /><meshBasicMaterial map={moon} transparent fog={false} toneMapped={false} /></mesh><Glow c="#8FB6DA" p={[-12, 21.5, -59]} s={22} o={0.5} />
    </>
  );
};
export const Rain: React.FC<{ cam: CamFn }> = ({ cam }) => { const { t } = useT(), c = cam(t).p; return <>{Array.from({ length: 150 }, (_, i) => { const x = c[0] + (rnd(i) - 0.5) * 9, z = c[2] - 2.5 - rnd(i + 200) * 9, y = c[1] + 5 - ((rnd(i + 400) * 10 + t * 13 * (0.8 + rnd(i + 70) * 0.4)) % 10); return <mesh key={i} position={[x, y, z]}><boxGeometry args={[0.007, 0.42, 0.007]} /><meshBasicMaterial color="#A9CCEE" transparent opacity={0.28} fog={false} /></mesh>; })}</>; };
