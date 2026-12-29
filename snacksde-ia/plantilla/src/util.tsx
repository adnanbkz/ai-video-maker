import React, { useEffect, useMemo, useState } from "react";
import { Easing, continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { clamp01, ease } from "../../kit/motion";

export const AMBER = "#FFB547", GREEN = "#3DDC97", RED = "#FF4D5E", CYAN = "#22D3EE";
export const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
export const out = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export type V3 = [number, number, number];
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// claves [inicio, duración, valor]: va de un valor al siguiente con suavizado
export const kf = (t: number, v0: number, ks: [number, number, number][], f = io) => {
  let v = v0;
  for (const [t0, d, x] of ks) if (t >= t0) v = lerp(v, x, d ? f(t, t0, d) : 1);
  return v;
};
export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};
const NAMES = ["cc_dos.png", "cc_perm.png", "cu_flu.png", "cu_101.png", "claude.svg", "logo.png"] as const;
export type Imgs = Record<(typeof NAMES)[number], HTMLImageElement>;
export const useAssets = () => {
  const [imgs, setImgs] = useState<Imgs | null>(null);
  const [h] = useState(() => delayRender("recursos del reel"));
  useEffect(() => {
    const load = (n: string) => new Promise<[string, HTMLImageElement]>((ok, ko) => {
      const i = new Image();
      i.onload = () => ok([n, i]);
      i.onerror = () => ko(new Error(n));
      i.src = staticFile("TEMA/" + n);
    });
    Promise.all([
      Promise.all(NAMES.map(load)),
      ...["900 40px Inter", "800 40px Inter", "600 40px Inter", "700 30px 'JetBrains Mono'"].map((f) => document.fonts.load(f)),
    ]).then(([xs]) => { setImgs(Object.fromEntries(xs as [string, HTMLImageElement][]) as Imgs); continueRender(h); });
  }, [h]);
  return imgs;
};
export const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export const rrShape = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
// plano con textura y esquinas redondeadas (uv 0..1)
export const rrPlane = (w: number, h: number, r: number) => {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), 12), p = g.getAttribute("position"), uv = g.getAttribute("uv");
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
export const Tex: React.FC<{ map: THREE.Texture; w: number; h: number; r?: number; o?: number; pos?: V3; rot?: V3; front?: boolean; lit?: boolean; order?: number }> = ({ map, w, h, r = 0.0001, o = 1, pos, rot, front, lit, order }) => {
  const g = useMemo(() => rrPlane(w, h, r), [w, h, r]);
  if (o <= 0.005) return null;
  return (
    <mesh geometry={g} position={pos} rotation={rot} renderOrder={order ?? (front ? 20 : 0)}>
      {lit ? <meshStandardMaterial map={map} roughness={0.7} transparent={o < 1} opacity={o} /> : <meshBasicMaterial map={map} transparent opacity={o} depthTest={!front} depthWrite={!front} toneMapped={false} />}
    </mesh>
  );
};
export const Label: React.FC<{ txt: string; anchor: V3; at: V3; k: number; size?: number; col?: string }> = ({ txt, anchor, at, k, size = 0.1, col = "#fff" }) => {
  const W = 1024, tex = useMemo(() => canvasTex(W, 100, (c) => { c.font = "700 64px 'JetBrains Mono'"; (c as any).letterSpacing = "5px"; c.fillStyle = col; c.textBaseline = "middle"; c.fillText(txt, 4, 52); }), [txt, col]);
  const line = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#fff", transparent: true, opacity: 0.8, depthTest: false })); l.renderOrder = 21; l.frustumCulled = false; return l; }, []);
  if (k <= 0.01) return null;
  const e = lerp3(anchor, [at[0] - 0.04, at[1], at[2]], clamp01((k - 0.15) / 0.45)), p = line.geometry.getAttribute("position") as THREE.BufferAttribute;
  p.setXYZ(0, ...anchor); p.setXYZ(1, ...e); p.needsUpdate = true;
  const w = (size / 64) * W;
  return (
    <group>
      <primitive object={line} />
      <mesh position={anchor} renderOrder={22}><sphereGeometry args={[0.022, 12, 12]} /><meshBasicMaterial color="#fff" transparent opacity={clamp01(k * 6)} depthTest={false} /></mesh>
      <Tex map={tex} w={w} h={w * (100 / W)} pos={[at[0] + w / 2, at[1], at[2]]} o={clamp01((k - 0.6) / 0.4)} front />
    </group>
  );
};
export const numTex = (s: string, sub?: string) => canvasTex(1024, 420, (c) => {
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = "900 212px Inter"; (c as any).letterSpacing = "-8px";
  c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 30; c.shadowOffsetY = 8; c.fillStyle = "#fff"; c.fillText(s, 512, 250);
  if (sub) { c.font = "700 66px 'JetBrains Mono'"; (c as any).letterSpacing = "14px"; c.fillStyle = AMBER; c.fillText(sub, 519, 365); }
});
