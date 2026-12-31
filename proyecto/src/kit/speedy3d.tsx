// Piezas comunes de los reels en 3D (2026-12-31): subtítulos, etiquetas ancladas al 3D, capturas y poses por claves.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, Img, cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MONO, SANS, clamp01, ease, norm, useT } from "./motion";

export type V3 = [number, number, number];
export type Wd = { w: string; start: number; end: number; line: number };
export const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
export const out = (t: number, t0: number, d = 0.4) => ease(t, t0, d, Easing.out(Easing.cubic));
export const back = (t: number, t0: number, d = 0.4) => ease(t, t0, d, Easing.out(Easing.back(1.6)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpN = <T extends number[]>(a: T, b: T, k: number) => a.map((v, i) => lerp(v, b[i], k)) as T;
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const win = (t: number, a: number, b: number, f = 0.2) => clamp01((t - a) / f) * clamp01((b - t) / f);

/** Valor por claves [instante, duración, valores…]: cada clave arranca desde donde estuviera el objeto. */
export const keyed = (keys: number[][], t: number) => {
  let v = keys[0].slice(2);
  for (const k of keys) { if (t < k[0]) break; v = lerpN(v, k.slice(2), k[1] < 0.02 ? 1 : io(t, k[0], k[1])); }
  return v;
};

export const applyCam = (cam: THREE.PerspectiveCamera, c: { p: number[]; l: number[]; fov?: number }) => {
  cam.position.set(c.p[0], c.p[1], c.p[2]); cam.fov = c.fov ?? 41; cam.near = 0.05; cam.far = 200; cam.aspect = 1080 / 1920;
  cam.lookAt(c.l[0], c.l[1], c.l[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
};
export type CamFn = (t: number) => { p: number[]; l: number[]; fov?: number };
export const CamRig: React.FC<{ cam: CamFn }> = ({ cam }) => {
  const { t } = useT(); const c = useThree((s) => s.camera), inv = useThree((s) => s.invalidate);
  applyCam(c as THREE.PerspectiveCamera, cam(t));
  useLayoutEffect(() => { applyCam(c as THREE.PerspectiveCamera, cam(t)); inv(); });
  return null;
};
export const Env: React.FC<{ i?: number }> = ({ i = 0.5 }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => { const g = new THREE.PMREMGenerator(gl); scene.environment = g.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = i; }, [gl, scene, i]);
  return null;
};

type C2 = CanvasRenderingContext2D;
export const canvasTex = (w: number, h: number, draw: (c: C2) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x;
};
const glowTex = { v: null as THREE.Texture | null };
export const Glow: React.FC<{ c: string; p: V3; s: number; o: number }> = ({ c, p, s, o }) => {
  const m = useMemo(() => (glowTex.v ??= canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); })), []);
  return o < 0.01 ? null : <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={m} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>;
};

/** Carga imágenes y fuentes antes de renderizar. */
export const useImgs = (files: string[]) => {
  const [m, set] = useState<Record<string, HTMLImageElement> | null>(null);
  const [h] = useState(() => delayRender("imágenes y fuentes", { timeoutInMilliseconds: 90000 }));
  useEffect(() => {
    Promise.all([...["800 60px Inter", "600 60px Inter", "700 60px Inter", "900 60px Inter", "700 60px 'JetBrains Mono'"].map((f) => document.fonts.load(f)),
      ...files.map((f) => new Promise<[string, HTMLImageElement]>((r, no) => { const i = new Image(); i.onload = () => r([f, i]); i.onerror = () => no(new Error(f)); i.src = staticFile(f); }))])
      .then((a) => { set(Object.fromEntries(a.slice(5) as [string, HTMLImageElement][])); continueRender(h); }).catch(cancelRender);
  }, []); // eslint-disable-line
  return m;
};

// ---------- etiquetas ancladas ----------
export type Lb = { a: number; b: number; w: V3 | ((t: number) => V3); x: number; y: number; s: string; sub?: string | ((t: number) => string); c?: string; img?: string };
export const Labels: React.FC<{ list: Lb[]; cam: CamFn }> = ({ list, cam }) => {
  const { t } = useT();
  const c = useMemo(() => new THREE.PerspectiveCamera(41, 1080 / 1920, 0.05, 200), []);
  applyCam(c, cam(t));
  return <>{list.map((l, i) => {
    const o = Math.min(out(t, l.a, 0.15), 1 - out(t, l.b - 0.15, 0.15)); if (t < l.a || o < 0.01) return null;
    const v = new THREE.Vector3(...(typeof l.w === "function" ? l.w(t) : l.w)).project(c), ax = (v.x * 0.5 + 0.5) * 1080, ay = (-v.y * 0.5 + 0.5) * 1920;
    const ln = out(t, l.a + 0.03, 0.22), tx = out(t, l.a + 0.12, 0.2), sub = typeof l.sub === "function" ? l.sub(t) : l.sub, col = l.c ?? "#fff";
    return (
      <div key={i} style={{ opacity: o }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}><line x1={ax} y1={ay} x2={lerp(ax, l.x + 20, ln)} y2={lerp(ay, l.y + (l.y > ay ? 0 : 100), ln)} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} /><circle cx={ax} cy={ay} r={9} fill={col} stroke="#fff" strokeWidth={3} /></svg>
        <div style={{ position: "absolute", left: l.x, top: l.y, display: "flex", alignItems: "center", gap: 18, padding: "12px 24px 14px 20px", background: "rgba(5,15,22,.86)", border: `2px solid ${col}66`, borderRadius: 14, opacity: tx, transform: `translateX(${(1 - tx) * -14}px)`, whiteSpace: "nowrap", fontFamily: MONO }}>
          {l.img ? <img src={staticFile(l.img)} style={{ width: 62, height: 62, objectFit: "contain", filter: "invert(1)" }} /> : null}
          <div><div style={{ fontWeight: 700, fontSize: 44, color: col, lineHeight: 1.12 }}>{l.s}</div>{sub ? <div style={{ fontWeight: 700, fontSize: 32, color: "#E3EEF3", lineHeight: 1.25 }}>{sub}</div> : null}</div>
        </div>
      </div>
    );
  })}</>;
};

/** Captura real, SIEMPRE entera: ancho fijo y alto el que salga. */
export const Card: React.FC<{ src: string; a: number; b: number; y: number; w?: number; from?: string; bg?: string; tilt?: number }> = ({ src, a, b, y, w = 960, from, bg = "#fcfcfc", tilt = 5 }) => {
  const { t } = useT(); if (t < a || t > b + 0.2) return null;
  const k = back(t, a, 0.42), q = clamp01((t - b) / 0.2);
  return (
    <div style={{ position: "absolute", left: (1080 - w) / 2, top: y, width: w, perspective: 1600, opacity: Math.min(1, k * 1.5) * (1 - q) }}>
      <div style={{ transform: `translateY(${(1 - k) * -120 - q * 80}px) rotateX(${(1 - k) * 40}deg) rotateY(${Math.sin(t * 0.9) * tilt}deg) scale(${0.985 + 0.01 * Math.min(1.5, t - a)})`, background: bg, borderRadius: 22, overflow: "hidden", boxShadow: "0 26px 70px rgba(0,0,0,.65), 0 0 0 2px rgba(255,255,255,.14)" }}>
        {from ? <div style={{ background: "#12222E", color: "#CFE0EA", fontFamily: MONO, fontWeight: 700, fontSize: 30, padding: "12px 26px" }}>{from}</div> : null}
        <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
      </div>
    </div>
  );
};

// ---------- subtítulos: el primer trozo se ve entero desde el fotograma 0 (gancho) ----------
export const chunksOf = (words: Wd[], max = 27) => {
  // cada frase (o trozo entre comas largo) se reparte en partes parecidas: nunca queda una palabra suelta
  const cl: Wd[][] = [[]];
  words.forEach((w) => { cl[cl.length - 1].push(w); const n = cl[cl.length - 1].map((x) => x.w).join(" ").length; if (/[.?!:;]$/.test(w.w) || (/,$/.test(w.w) && n > 12)) cl.push([]); });
  const o: Wd[][] = [];
  cl.filter((c) => c.length).forEach((c) => {
    const len = c.reduce((n, w) => n + w.w.length + 1, 0), parts = Math.ceil(len / max); let acc = 0, part = 0, cur: Wd[] = [];
    c.forEach((w) => { const q = Math.min(parts - 1, Math.floor(((acc + w.w.length / 2) * parts) / len)); if (q > part && cur.length) { o.push(cur); cur = []; part = q; } cur.push(w); acc += w.w.length + 1; });
    if (cur.length) o.push(cur);
  });
  return o;
};
export const Captions: React.FC<{ words: Wd[]; keys: Record<string, string>; hook?: string[]; hookEnd?: number; top?: number }> = ({ words, keys, hook, hookEnd = 0, top = 290 }) => {
  const { t } = useT(); const chunks = useMemo(() => chunksOf(words), [words]);
  const box: React.CSSProperties = { position: "absolute", top, left: 60, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 10, columnGap: 15 };
  const i = chunks.findIndex((c, k) => t >= (k ? c[0].start - 0.04 : -1) && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 1) - 0.04);
  if (hook && t < hookEnd) return (
    <div style={{ ...box, flexDirection: "column", alignItems: "center", rowGap: 6, transform: `scale(${1 + 0.03 * clamp01(t / hookEnd)})` }}>
      {hook.map((h, k) => <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, lineHeight: 1.05, letterSpacing: -2.5, color: "#fff", textAlign: "center", textShadow: "0 6px 30px rgba(0,0,0,.95), 0 0 6px #000" }}>{h.split("*").map((s, j) => <span key={j} style={j % 2 ? { color: keys._hook ?? "#FF4058" } : {}}>{s}</span>)}</span>)}
    </div>
  );
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <div style={box}>
      {c.map((w, k) => {
        const said = i === 0 || t >= w.start - 0.04, cur = said && t >= w.start - 0.04 && t < (c[k + 1]?.start ?? 1e9) - 0.04, key = keys[norm(w.w)];
        return <span key={k} style={{ position: "relative", opacity: said ? 1 : 0, fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -0.5, color: cur || key ? "#fff" : "rgba(222,234,241,.8)", padding: key ? "0 12px" : 0, background: key ? key + "38" : "none", outline: key ? `3px solid ${key}` : "none", textShadow: "0 3px 14px rgba(0,0,0,.95), 0 0 4px #000", whiteSpace: "nowrap" }}>
          {w.w.replace(/[¿¡,:;]|\.+$/g, (m) => (m === "¿" ? "¿" : "")).replace(/\.$/, "")}
          {key ? ([["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]] as const).map(([x, y]) => <i key={x + y} style={{ position: "absolute", [x]: -7, [y]: -7, width: 11, height: 11, background: "#fff", border: `2px solid ${key}` } as React.CSSProperties} />) : null}
        </span>;
      })}
    </div>
  );
};

/** Capa HTML sobre el lienzo: se remonta en cada fotograma para que Chromium no deje restos de subtítulos. */
export const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => { const { frame } = useT(); return <AbsoluteFill key={frame} style={{ background: frame % 2 ? "rgba(0,0,0,.004)" : "rgba(0,0,0,.008)" }}>{children}</AbsoluteFill>; };
