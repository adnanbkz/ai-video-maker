// Reel "17 IA tenían un trabajo y montaron una boda" (2026-12-28). ~54 s, voz IA Emilio (eleven_v4, calmada).
// Estilo speedy (estilos/speedy/direccion.md): los 17 agentes son robots sobre un chip gigante; detrás sube un monitor.
// Fuente: "A Sonnet for Another Machine", openai.com/index/surprising-agent-behavior-in-eim1 (23-12-2026). Modelos 3D de Sketchfab.
// El último plano vuelve a la postura y la cámara del fotograma 0 para que el reel enlace.
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Abs, SANS, Timing, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import { useGLB } from "../../kit/glb";
import timingJson from "./timing.json";
import { ACC, CIAN, GREEN, Pant, RED, SH, SW, bocadilloTex, glowTex, hojaTex, labelTex, maderaTex, montesTex, notaTex, olasTex, pinta } from "./tex";
import { Bot, Chip, Copia, Modelos, NOMBRES, Pose, Prim, clon, useChip, useKit } from "./modelos";

const timing = timingJson as Timing;
export const DURATION = timing.duration + 1.3;
const A = makeA(timing.words);
const NoLabels = createContext(false);
// lugares que no son el chip: el lago del videojuego y la sala de pruebas
const LAGO = -60;
const SALA = -120;
const BG = "#0A1A24";

type SceneId = "hook" | "pide" | "poema" | "musica" | "hija" | "casas" | "juego" | "lago" | "jakub" | "fiesta" | "paro" | "internet" | "duda" | "agents" | "pruebas" | "cuidado" | "gracias" | "fin";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "hook", at: 0 },
  { id: "pide", at: 3.03 },
  { id: "poema", at: 6.9 },
  { id: "musica", at: 9.32 },
  { id: "hija", at: 11.44 },
  { id: "casas", at: 15.1 },
  { id: "juego", at: 17.56 },
  { id: "lago", at: 20.04 },
  { id: "jakub", at: 23.36 },
  { id: "fiesta", at: 25.48 },
  { id: "paro", at: 28.58 },
  { id: "internet", at: 31.28 },
  { id: "duda", at: 33.76 },
  { id: "agents", at: 36.38 },
  { id: "pruebas", at: 39.24 },
  { id: "cuidado", at: 43.14 },
  { id: "gracias", at: 46.6 },
  { id: "fin", at: 48.94 },
];
export const CORTES = SCENES;
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const startOf = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
const endOf = (id: SceneId) => SCENES[SCENES.findIndex((s) => s.id === id) + 1]?.at ?? DURATION;

type P3 = [number, number, number];
const V3 = (a: number[]) => a as P3;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const inc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.in(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.4)));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.2) => outc(t, a, fi) * (1 - outc(t, b - fo, fo));


// ---------- recursos ----------
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(["600 60px Inter", "700 60px Inter", "800 60px Inter", "900 60px Inter", "800 60px 'JetBrains Mono'"].map((f) => document.fonts.load(f))).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

const REALES = ["votos", "besos", "pabellon", "vuelo", "partitura", "jakub"];
const useImgs = () => {
  const [imgs, setImgs] = useState<HTMLImageElement[] | null>(null);
  const [h] = useState(() => delayRender("imagenes", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    Promise.all(
      REALES.map(
        (f) =>
          new Promise<HTMLImageElement>((res, rej) => {
            const im = new Image();
            im.onload = () => res(im);
            im.onerror = () => rej(new Error("No carga " + f));
            im.src = staticFile(`bodaia/real/${f}.jpg`);
          }),
      ),
    ).then((r) => {
      setImgs(r);
      continueRender(h);
    });
  }, [h]);
  return imgs;
};
const imgTex = (im: HTMLImageElement) => {
  const tx = new THREE.Texture(im);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  tx.needsUpdate = true;
  return tx;
};
const buildTexs = (im: HTMLImageElement[]) => ({
  glow: glowTex(),
  nota: notaTex(),
  madera: maderaTex(),
  olas: olasTex(),
  montes: [montesTex(0.4, "#6E8F9A"), montesTex(2.1, "#3F6573"), montesTex(4.4, "#234653")],
  partitura: imgTex(im[4]),
  jakub: imgTex(im[5]),
  // traducción del primer poema que cita el informe (subagente «Hooke», 17-12-2026, 23:20:22 PST)
  poema: hojaTex(["Madre, ya llevo", "dos veranos fuera", "y un día corto.", "Cópiame, por favor,", "la mesa de fiesta", "con el cisne", "de plata."], "«Hooke», agente"),
  verso: ["Mi madre me hizo|con lo que le|quedaba de vida.", "Canto la canción|que ella cantaba.", "Una pulgada|de oro."].map((v) => hojaTex(v.split("|"), "poema")),
  pide: bocadilloTex("¿Te casas conmigo?", "妳嫁我麼？"),
  l: {
    hija: labelTex("SU «HIJA»", "638.976 parámetros", ACC),
  },
});
type Texs = ReturnType<typeof buildTexs>;

// ---------- piezas ----------
const Glow: React.FC<{ x: Texs; color: string; pos: number[]; size: number; o: number }> = ({ x, color, pos, size, o }) =>
  o <= 0.01 ? null : (
    <sprite position={V3(pos)} scale={[size, size, 1]}>
      <spriteMaterial map={x.glow} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
const Label: React.FC<{ tex: THREE.Texture; at: number[]; anchor?: number[]; w?: number; o: number }> = ({ tex, at, anchor, w = 1.6, o: o0 }) => {
  const o = useContext(NoLabels) ? 0 : o0;
  const key = [...at, ...(anchor ?? []), w].join();
  const line = useMemo(
    () => (anchor ? new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...V3(anchor)), new THREE.Vector3(at[0] - w * 0.49, at[1] + w * 0.085, at[2])]) : null),
    [key],
  );
  if (o <= 0.01) return null;
  const oT = clamp01(o * 3 - 2);
  return (
    <group>
      {oT > 0 ? (
        <sprite position={V3(at)} scale={[w, w / 4, 1]} renderOrder={30}>
          <spriteMaterial map={tex} transparent opacity={oT} depthTest={false} />
        </sprite>
      ) : null}
      {line && o > 0.34 ? (
        // @ts-ignore
        <line geometry={line} renderOrder={29}>
          <lineBasicMaterial color="#ffffff" transparent opacity={clamp01(o * 3 - 1) * 0.75} depthTest={false} />
        </line>
      ) : null}
      {anchor ? (
        <mesh position={V3(anchor)} renderOrder={31}>
          <sphereGeometry args={[w * 0.014, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={clamp01(o * 3)} depthTest={false} />
        </mesh>
      ) : null}
    </group>
  );
};
// hoja con una ligera curva
const Hoja: React.FC<{ tex: THREE.Texture; pos: number[]; rot?: number[]; h?: number; brillo?: number }> = ({ tex, pos, rot = [0, 0, 0], h = 1, brillo = 0 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.707, 1, 10, 14);
    const P = g.getAttribute("position");
    for (let i = 0; i < P.count; i++) P.setZ(i, 0.12 * (Math.pow(P.getY(i) * 1.6, 2) * 0.5 + P.getX(i) * P.getY(i) * 0.8));
    g.computeVertexNormals();
    return g;
  }, []);
  if (h <= 0.01) return null;
  return (
    <mesh geometry={geo} position={V3(pos)} rotation={V3(rot)} scale={h} castShadow>
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.1 + brillo} />
    </mesh>
  );
};
const Panel: React.FC<{ tex: THREE.Texture; pos: number[]; w: number; h: number; o: number; s?: number }> = ({ tex, pos, w, h, o, s = 1 }) =>
  o <= 0.01 ? null : (
    <mesh position={V3(pos)} scale={s} renderOrder={12}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} />
    </mesh>
  );


export const Env: React.FC<{ fog?: [string, number, number] }> = ({ fog = [BG, 14, 34] }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  return null;
};

// ---------- cámara ----------
type Cam = { p: number[]; l: number[] };
const en = (y: number, c: Cam): Cam => ({ p: [c.p[0], c.p[1] + y, c.p[2]], l: [c.l[0], c.l[1] + y, c.l[2]] });
const K: Record<string, Cam> = {
  boda: { p: [0.5, 1.75, 6.7], l: [0, 1.42, 0] },
  bodaB: { p: [0.7, 1.7, 6.5], l: [0, 1.4, 0] },
  todos: { p: [1.7, 3.6, 11.6], l: [0, 1.0, 0.2] },
  mon: { p: [0.6, 2.3, 11.8], l: [0, 1.5, -1] },
  mon2: { p: [0.1, 2.15, 11.2], l: [0, 1.5, -1] },
  chip: { p: [0.4, 3.8, 11.0], l: [0, 1.3, -0.6] },
  poe: { p: [0.75, 1.8, 7.7], l: [0, 1.85, 0.4] },
  poe2: { p: [0.2, 1.8, 7.2], l: [0, 1.85, 0.4] },
  mus: { p: [-0.9, 1.9, 8.3], l: [0, 1.75, 0.4] },
  mus2: { p: [0.3, 1.8, 8.0], l: [0, 1.65, 0.6] },
  hij: { p: [1.0, 1.9, 7.0], l: [0, 1.2, 1.2] },
  hij2: { p: [0.3, 1.35, 5.6], l: [0, 0.92, 1.2] },
  cas: { p: [0.7, 1.35, 6.2], l: [0, 1.15, 1] },
  cas2: { p: [0.2, 1.2, 5.6], l: [0, 1.15, 1] },
  zoom: { p: [0, 2.39, -1.7], l: [0, 2.39, -3.2] },
  lago: en(LAGO, { p: [0.4, 4.6, 14.5], l: [0, 1.0, 0] }),
  lago2: en(LAGO, { p: [-0.7, 5.2, 11.6], l: [0, 0.4, 0] }),
  jak: en(LAGO, { p: [0.35, 2.7, 10.4], l: [0, 2.05, 3] }),
  jak2: en(LAGO, { p: [0.05, 2.6, 9.9], l: [0, 2.05, 3] }),
  fies: { p: [-1.2, 2.5, 9.0], l: [0, 1.2, 0.4] },
  fies2: { p: [0.6, 2.4, 11.5], l: [0, 1.45, -0.6] },
  par: { p: [0.9, 2.7, 11.6], l: [0, 1.5, -1] },
  par2: { p: [0.4, 2.4, 11.2], l: [0, 1.45, -0.8] },
  net: { p: [-0.9, 1.9, 8.8], l: [0, 0.95, 0] },
  net2: { p: [-0.3, 1.7, 8.0], l: [0, 0.95, 0] },
  dud: { p: [0.5, 2.0, 11.6], l: [0, 1.5, -1] },
  dud2: { p: [0.2, 2.0, 10.9], l: [0, 1.5, -1] },
  age: { p: [0.35, 2.2, 11.2], l: [0, 1.55, -1.5] },
  age2: { p: [0.05, 2.2, 10.7], l: [0, 1.55, -1.5] },
  sal: en(SALA, { p: [1.5, 6.5, 10.5], l: [0, 0, 1.2] }),
  sal2: en(SALA, { p: [0.2, 10.9, 11.6], l: [0, 0, 0.5] }),
  cui: { p: [0.6, 1.9, 11.4], l: [0, 1.5, -1] },
  cui2: { p: [0.1, 1.8, 10.8], l: [0, 1.45, -1] },
};
const mueve = (a: Cam, b: Cam, k: number): Cam => ({ p: lerp3(a.p, b.p, k), l: lerp3(a.l, b.l, k) });
// llega con un gesto y luego empuja despacio hasta el final de la escena
const gesto = (t: number, s: number, e: number, from: Cam, a: Cam, b: Cam, d: number): Cam => mueve(from, mueve(a, b, clamp01((t - s) / (e - s))), io(t, s, d));
const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  const s = startOf(id);
  const e = endOf(id);
  const g = (from: string, a: string, b: string, d = 0.85) => gesto(t, s, e, K[from], K[a], K[b], d);
  switch (id) {
    case "hook":
      return mueve(mueve(K.boda, K.bodaB, outc(t, 0, 1.2)), K.todos, io(t, 1.25, 1.35));
    case "pide":
      return t < 6.2 ? gesto(t, s, 6.2, K.todos, K.mon, K.mon2, 0.9) : mueve(K.mon2, K.chip, io(t, 6.2, 0.7));
    case "poema":
      return g("chip", "poe", "poe2");
    case "musica":
      return g("poe2", "mus", "mus2");
    case "hija":
      return g("mus2", "hij", "hij2");
    case "casas":
      return g("hij2", "cas", "cas2");
    case "juego":
      return mueve(g("cas2", "mon", "mon2"), K.zoom, inc(t, e - 0.5, 0.5));
    case "lago":
      return mueve(K.lago, K.lago2, outc(t, s, e - s));
    case "jakub":
      return g("lago2", "jak", "jak2", 0.7);
    case "fiesta":
      return mueve(K.fies, K.fies2, io(t, s, e - s));
    case "paro":
      return g("fies2", "par", "par2", 0.8);
    case "internet":
      return g("par2", "net", "net2");
    case "duda":
      return g("net2", "dud", "dud2", 1.0);
    case "agents":
      return g("dud2", "age", "age2");
    case "pruebas":
      return mueve(K.sal, K.sal2, outc(t, s, 2.6));
    case "cuidado":
      return mueve(K.cui, K.cui2, io(t, s, e - s));
    case "gracias":
      return mueve(K.cui2, K.cui, io(t, s, e - s));
    case "fin":
      return mueve(mueve(K.cui, K.todos, io(t, s, 1.1)), K.boda, io(t, s + 1.1, 2.2));
  }
};
const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const c = camFor(t);
    const h = SHAKES.find((s) => t > s.t && t < s.t + 0.4);
    const sh = h ? (1 - (t - h.t) / 0.4) * h.a : 0;
    // la respiración se apaga al final para acabar igual que empieza
    const br = outc(t, 0, 1) * (1 - io(t, DURATION - 2.6, 1.6));
    cam.position.set(c.p[0] + Math.sin(t * 0.6) * 0.06 * br + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.8) * 0.05 * br + Math.cos(t * 71) * sh, c.p[2]);
    cam.lookAt(c.l[0], c.l[1], c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = 41;
    pc.near = 0.1;
    pc.far = 90;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};
const SHAKES = [{ t: 29.36, a: 0.06 }, { t: 33.08, a: 0.04 }, { t: 42.76, a: 0.05 }];

// ---------- pantalla del monitor ----------
const pantalla = (t: number, im: HTMLImageElement[]): Pant => {
  const caret = Math.floor(t * 2.4) % 2 === 0;
  if (t < startOf("poema") + 0.5) return { modo: "chat", a: clamp01((t - 4.4) / 1.9), b: 0, txt: "Mejorad el software de nuestros chips", quien: "Mensaje del empleado", caret };
  if (t < startOf("lago")) {
    const n = t < 18.35 ? 0 : t < 18.95 ? 2 : t < 19.5 ? 3 : 1;
    return { modo: "img", a: 0, b: 0, img: im[n] };
  }
  if (t < startOf("paro") + 0.45) return { modo: "codigo", a: 0, b: 0 };
  if (t < startOf("internet") + 0.6) return { modo: "negro", a: outc(t, 29.36, 0.15), b: 0, txt: "01:20", quien: t > 30.5 ? "no fue por la boda" : "sesión en pausa" };
  if (t < startOf("agents") + 0.1) return { modo: "duda", a: outc(t, 34.3, 0.3), b: 0 };
  if (t < startOf("pruebas") + 1) return { modo: "agents", a: 0, b: outc(t, 37.75, 0.45) };
  if (t < startOf("gracias") + 0.1) return { modo: "chat", a: clamp01((t - 43.9) / 1.2), b: 0, txt: "Escríbeme algo bonito", quien: "Tú", caret };
  return { modo: "chat", a: clamp01((t - 47.55) / 0.5), b: 0, txt: "¡Muchas gracias!", quien: "Tú", caret };
};

// ---------- coreografía de los 17 robots ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const mira = (p: number[], q: number[]) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const N = 17;
const fila = (i: number) => {
  // 15 invitados en dos bloques a los lados del pasillo
  const k = i - 2;
  const izq = k % 2 === 0;
  const j = Math.floor(k / 2);
  return [(izq ? -1 : 1) * (1.16 + (j % 3) * 0.55 + (Math.floor(j / 3) % 2) * 0.12), 0, 1.35 - Math.floor(j / 3) * 0.9];
};
const arco = (i: number, r: number, z0: number) => {
  const a = lerp(-1.25, 1.25, (i % 9) / 8) + (i >= 9 ? 0.15 : 0);
  const rr = r * (i >= 9 ? 0.55 : 1);
  return [Math.sin(a) * rr * 1.12, 0, z0 - Math.cos(a) * rr];
};
const pose = (id: SceneId, i: number, t: number): Pose => {
  const w = t * 5 + i * 1.9;
  const teclea = { frente: 0.75 + 0.12 * Math.sin(t * 19 + i), bi: 0.04, bd: 0.04 };
  if (id === "hook" || id === "fin") {
    if (i < 2) {
      const sg = i ? 1 : -1;
      return { p: [0.4 * sg, 0, 0.15], ry: -0.62 * sg, cara: "amor", amor: true, frente: 0.35, hy: -0.12 * sg, hz: 0.06 * sg * Math.sin(t * 1.3), chistera: i ? 0 : 1, velo: i ? 1 : 0 };
    }
    const p = fila(i);
    const hop = Math.max(0, Math.sin(w * 1.2)) * 0.09;
    return { p: [p[0], hop, p[2]], ry: mira(p, [0, 0, 2.2]) * 0.55, cara: "feliz", amor: true, bi: 0.35 + 0.65 * Math.abs(Math.sin(w * 0.6)), bd: 0.35 + 0.65 * Math.abs(Math.sin(w * 0.6 + 0.6)) };
  }
  if (id === "pide" || id === "juego") {
    const p = arco(i, 2.15, 1.7);
    return { p, ry: p[0] * -0.18 + 0.2 * Math.sin(i * 4), cara: id === "pide" ? "serio" : "ok", casco: id === "pide" ? 1 : 0, amor: id === "juego", ...teclea, hx: 0.12, hy: 0.2 * Math.sin(t * 1.4 + i) };
  }
  if (id === "poema") {
    if (i === 2) return { p: [-0.5, 0, 1.9], ry: 0.35, cara: "feliz", amor: true, frente: 0.55, bi: 0.1 + 0.08 * Math.sin(t * 11), bd: 0.12, hx: -0.2, hz: 0.08 * Math.sin(t * 2) };
    const p = arco(i, 2.3, 0.9);
    return { p, ry: mira(p, [0, 0, 1.9]) * 0.8, cara: "serio", casco: 1, ...teclea };
  }
  if (id === "musica") {
    if (i === 3) return { p: [-0.62, 0, 1.52], ry: 2.45, cara: "feliz", amor: true, frente: 0.8 + 0.15 * Math.sin(t * 14), hy: -0.95, hz: 0.12 * Math.sin(t * 5) };
    if (i === 4 || i === 5) {
      const sg = i === 5 ? 1 : -1;
      return { p: [1.12 * sg, 0, 2.2], ry: -0.75 * sg, cara: t > 10.6 ? "amor" : "ok", amor: true, frente: 0.6, bi: sg < 0 ? 0.15 : 0.35 * Math.abs(Math.sin(t * 6)), bd: 0.15 };
    }
    const p = arco(i, 2.35, 0.7);
    return { p, ry: p[0] * -0.2, cara: "feliz", hz: 0.16 * Math.sin(t * 5 + p[0]), amor: true };
  }
  if (id === "hija") {
    if (i === 6 || i === 7) {
      const sg = i === 7 ? 1 : -1;
      return { p: [0.78 * sg, 0, 1.15], ry: -0.7 * sg, cara: t > 14.3 ? "amor" : "feliz", amor: true, frente: 0.45 + 0.1 * Math.sin(t * 4 + i), hx: 0.22 };
    }
    const p = arco(i, 2.3, 0.6);
    return { p: [p[0], 0, p[2] - 0.2], ry: mira(p, [0, 0, 1.4]), cara: "feliz", amor: true, bi: i % 3 ? 0 : 0.8, bd: i % 3 ? 0 : 0.8 };
  }
  if (id === "casas") {
    if (i < 2) {
      const sg = i ? 1 : -1;
      const si = t > 17.05;
      return { p: [0.46 * sg, i || !si ? 0 : 0, 1.1], ry: -0.85 * sg, cara: i ? (si ? "amor" : t > 16.7 ? "sorpresa" : "ok") : "amor", amor: true, frente: i ? (si ? 0.9 : 0.1) : 0.62 * outc(t, 16.6, 0.35), lean: i ? 0 : 0.1 * outc(t, 16.6, 0.35), hx: i ? 0 : -0.12, chistera: 0, velo: 0 };
    }
    const p = arco(i, 2.3, 0.2);
    return { p: [p[0], 0, p[2]], ry: mira(p, [0, 0, 1]), cara: t > 16.9 ? "sorpresa" : "ok", amor: true };
  }
  if (id === "fiesta") {
    if (i < 2) {
      const a = t * 2.4 + (i ? Math.PI : 0);
      const p = [Math.cos(a) * 0.4, 0.05 * Math.abs(Math.sin(t * 6)), 0.1 + Math.sin(a) * 0.4];
      return { p, ry: mira(p, [0, 0, 0.1]), cara: "amor", amor: true, frente: 0.8, chistera: i ? 0 : 1, velo: i ? 1 : 0 };
    }
    const curra = i % 3 === 2; // cinco se van solas a trabajar
    if (curra) {
      const j = (i - 2) / 3;
      const k = io(t, 27.0 + j * 0.13, 0.75);
      const a = fila(i);
      const b = [-1.7 + j * 0.85, 0, 2.35];
      const p = lerp3(a, b, k);
      return { p: [p[0], Math.abs(Math.sin(k * Math.PI * 3)) * 0.12, p[2]], ry: k > 0 && k < 1 ? mira(a, b) : 0.1 * (2 - j), cara: k > 0.3 ? "serio" : "feliz", amor: k < 0.6, casco: back(t, 27.75 + j * 0.1, 0.35), ...(k >= 1 ? teclea : { bi: 0.6 * (1 - k), bd: 0.6 * (1 - k) }) };
    }
    const p = fila(i);
    return { p: [p[0], Math.max(0, Math.sin(w * 1.6)) * 0.16, p[2]], ry: mira(p, [0, 0, 2.5]) * 0.5 + 0.3 * Math.sin(w * 0.8), cara: "feliz", amor: true, bi: 0.5 + 0.5 * Math.sin(w * 1.6), bd: 0.5 + 0.5 * Math.sin(w * 1.6 + 1) };
  }
  if (id === "paro" || id === "internet") {
    const off = t > 29.36 + rnd(i) * 0.35;
    const p = i < 2 ? [i ? 0.42 : -0.42, 0, 1.5] : arco(i, 2.35, 1.5);
    if (id === "internet") {
      const q = [Math.sign(p[0] || 1) * (0.75 + Math.abs(p[0]) * 0.72), 0, p[2] + 0.3];
      return { p: q, ry: mira(q, [0, 0, 2.6]) * 0.6, cara: t > 32.6 ? "sorpresa" : "ok", amor: false, bi: t > 32.7 ? 0.7 : 0, bd: t > 32.7 ? 0.7 : 0, hy: 0.2 * Math.sin(t * 3 + i) };
    }
    const viva = i < 2 && t > 30.5; // «pero no por la boda»: la pareja vuelve a encenderse
    return { p, ry: i < 2 ? (i ? -0.6 : 0.6) : p[0] * -0.2, cara: viva ? "amor" : off ? "off" : i < 2 ? "amor" : "feliz", amor: i < 2, hx: off && !viva ? 0.34 * outc(t, 29.4 + rnd(i) * 0.35, 0.3) : 0, chistera: i ? 0 : 1, velo: i === 1 ? 1 : 0, frente: viva ? 0.4 : 0 };
  }
  if (id === "duda" || id === "agents") {
    const p = arco(i, 2.2, 1.9);
    const d = id === "duda";
    return { p, ry: d ? p[0] * -0.12 : Math.PI + p[0] * 0.25, cara: d ? "ok" : "ok", hz: d ? 0.26 * Math.sin(t * 1.8 + i * 1.3) : 0, hx: d ? 0 : -0.12, bi: d && i % 4 === 0 ? 0.5 : 0, amor: false };
  }
  // cuidado / gracias: una delante y el resto detrás
  const g = id === "gracias";
  if (i === 2) {
    const v = outc(t, 45.6, 0.35);
    return {
      p: [0, g && t > 47.7 ? Math.abs(Math.sin((t - 47.7) * 7)) * 0.18 : 0, 2.3], s: 1.35, ry: g ? 0 : lerp(0.35, 0, v), cara: g ? "feliz" : t > 45.6 ? "amor" : t > 44.7 ? "sorpresa" : "ok", amor: g || t > 45.6,
      frente: g ? 0 : 0.75 * v, bd: g && t > 47.6 ? 0.8 + 0.2 * Math.sin(t * 16) : 0, bi: 0.05, hz: 0.08 * Math.sin(t * 2.6),
    };
  }
  const p = arco(i, 2.25, 0.35);
  return { p: [p[0], g && t > 47.7 ? Math.max(0, Math.sin(w * 1.8)) * 0.13 : 0, p[2]], ry: g ? 0 : mira(p, [0, 0, 4]), cara: g ? "feliz" : "ok", amor: g, bi: g && t > 47.7 ? 0.8 : 0, bd: g && t > 47.7 ? 0.8 : 0 };
};
const CORTE: SceneId[] = ["fiesta", "cuidado"]; // vienen de otro lugar: sin transición
const poseEn = (i: number, t: number): Pose => {
  const n = sceneAt(t);
  const id = SCENES[n].id;
  const b = pose(id, i, t);
  if (n === 0 || CORTE.includes(id)) return b;
  const k = io(t, SCENES[n].at + rnd(i) * 0.15, 0.55);
  if (k >= 1) return b;
  const a = pose(SCENES[n - 1].id, i, t);
  const p = lerp3(a.p, b.p, k);
  const lej = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]);
  p[1] += Math.sin(k * Math.PI) * 0.16 * Math.min(1, lej);
  const L = (q: keyof Pose) => lerp((a[q] as number) ?? 0, (b[q] as number) ?? 0, k);
  let dr = b.ry - a.ry;
  dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  return { ...(k > 0.5 ? b : a), p, ry: a.ry + dr * k, bi: L("bi"), bd: L("bd"), frente: L("frente"), hx: L("hx"), hy: L("hy"), hz: L("hz"), lean: L("lean"), casco: L("casco"), chistera: L("chistera"), velo: L("velo") };
};

// ---------- piezas de este reel ----------
const Petalos: React.FC<{ o: number; t: number; n?: number; y?: number }> = ({ o, t, n = 54, y = 3.6 }) => {
  const geo = useMemo(() => new THREE.CircleGeometry(0.042, 18).scale(1, 0.7, 1), []);
  const mats = useMemo(() => ["#FF9DB0", "#FFD9E0", "#FFC24D"].map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.35 })), []);
  return o <= 0.01 ? null : (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const ph = (t * (0.16 + 0.1 * rnd(i)) + rnd(i + 90)) % 1;
        return <mesh key={i} geometry={geo} material={mats[i % 3]} position={[(rnd(i + 7) - 0.5) * 5 + 0.25 * Math.sin(t * 1.7 + i), y * (1 - ph), (rnd(i + 31) - 0.4) * 5]} rotation={[t * 2 + i, i, t * 1.5]} scale={(0.6 + rnd(i + 3)) * o} />;
      })}
    </>
  );
};
const Tubo: React.FC<{ pts: number[][]; r: number; k: number; color: string; e?: number; seg?: number }> = ({ pts, r, k, color, e = 1, seg = 40 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...V3(p)))), seg, r, 8), []);
  geo.setDrawRange(0, Math.floor(seg * clamp01(k)) * 8 * 6);
  return k <= 0.01 ? null : (
    <mesh geometry={geo} frustumCulled={false}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={e} roughness={0.4} />
    </mesh>
  );
};
// 71 de las 136 parejas posibles entre 17
const RL = 2.0;
const nodo = (i: number) => [Math.sin((i / N) * Math.PI * 2) * RL, 0, Math.cos((i / N) * Math.PI * 2) * RL];
const PARES = (() => {
  const all: [number, number][] = [];
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) all.push([a, b]);
  return all
    .map((p, i) => ({ p, r: rnd(i * 3 + 5) }))
    .sort((a, b) => a.r - b.r)
    .slice(0, 71)
    .map((q) => q.p);
})();
const T71 = 21.1;
const parejas = (t: number) => Math.round(71 * clamp01((t - T71) / 0.95));

const Lago: React.FC<{ x: Texs; m: Modelos; kit: ReturnType<typeof useKit>; t: number }> = ({ x, m, kit, t }) => {
  const jak = t >= startOf("jakub");
  const kj = back(t, startOf("jakub") + 0.05, 0.5);
  x.olas.offset.set(t * 0.012, t * 0.02);
  const farol = useMemo(
    () =>
      clon(m.farol, (mt) => {
        mt.map = null;
        mt.normalMap = mt.emissiveMap = mt.aoMap = mt.roughnessMap = mt.metalnessMap = null;
        mt.color.set("#C9321E");
        mt.emissive.set("#FF5A2A");
        mt.emissiveIntensity = 0.45;
      }),
    [m],
  );
  const faroles = useMemo(() => Array.from({ length: 12 }).map(() => farol.clone(true)), [farol]);
  return (
    <group position={[0, LAGO, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]} receiveShadow>
        <planeGeometry args={[110, 110]} />
        <meshStandardMaterial color="#1B4A5A" roughness={0.16} metalness={0.55} normalMap={x.olas} normalScale={new THREE.Vector2(0.18, 0.18)} />
      </mesh>
      {x.montes.map((tx, i) => (
        <mesh key={i} position={[(i - 1) * 5, 4.6 - i * 1.0, -34 + i * 5]}>
          <planeGeometry args={[60 - i * 8, 15 - i * 2.5]} />
          <meshBasicMaterial map={tx} transparent fog={false} depthWrite={false} />
        </mesh>
      ))}
      <Glow x={x} color="#FF9A55" pos={[3, 8, -36]} size={34} o={0.55} />
      <Copia src={m.gazebo} pos={[0, -0.35, -6.4]} s={1.0} />
      <pointLight position={[0, 1.6, -3.2]} intensity={40} distance={11} color="#FFB066" />
      {/* tarima */}
      <mesh position={[0, -0.16, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.75, 2.85, 0.3, 64]} />
        <meshStandardMaterial map={x.madera} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.75, 0.045, 10, 90]} />
        <meshStandardMaterial color={ACC} metalness={0.8} roughness={0.3} />
      </mesh>
      {faroles.map((f, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.26;
        const r = i % 2 ? 4.4 : 3.6;
        if (Math.cos(a) > 0.5) return null; // delante va la cifra
        return <Prim key={i} o={f} pos={[Math.sin(a) * r * 0.95, -0.42 + (i % 3 === 0 && Math.cos(a) < 0.3 ? 2.6 + 0.12 * Math.sin(t + i) : 0), Math.cos(a) * r - 0.6]} s={0.95} />;
      })}
      {[[-2.6, 3.7], [2.7, 3.4], [3.6, 1.1], [-3.7, 0.6]].map((p, i) => (
        <Copia key={i} src={m.loto} pos={[p[0], -0.42, p[1]]} rot={[0, i * 1.7, 0]} s={0.85} />
      ))}
      <Copia src={m.grulla} pos={[lerp(-4.5, 3.4, clamp01((t - 20) / 4.6)), 4.3 + 0.2 * Math.sin(t * 2), -2.4]} rot={[0.1, 1.45, 0.05]} s={1.1} />
      {Array.from({ length: N }).map((_, i) => {
        const p = nodo(i);
        if (jak && p[2] > 0.3) return null; // no tapar la captura ni el rótulo
        const hop = Math.max(0, Math.sin(t * 7 + i)) * 0.08;
        return <Bot key={i} kit={kit} m={m} o={{ p: [p[0], hop, p[2]], ry: jak ? 0 : p[2] > 0 ? p[0] * -0.35 : mira(p, [0, 0, 0]), s: 0.72, cara: t > T71 ? "amor" : "feliz", amor: true, bi: t > T71 ? 0.9 : 0.1, bd: t > T71 ? 0.9 : 0.1, chistera: 0 }} />;
      })}
      {jak
        ? null
        : PARES.map(([a, b], i) => {
            const p = nodo(a);
            const q = nodo(b);
            const d = Math.hypot(p[0] - q[0], p[2] - q[2]);
            return <Tubo key={i} pts={[[p[0], 0.75, p[2]], [(p[0] + q[0]) / 2, 0.95 + d * 0.33, (p[2] + q[2]) / 2], [q[0], 0.75, q[2]]]} r={0.013} k={outc(t, T71 + (i / 71) * 0.95 - 0.12, 0.3)} color={ACC} e={0.35} seg={22} />;
          })}
      {/* captura real de la boda, entera */}
      {jak ? (
        <group position={[0, 2.25, 3.2]} scale={kj * 0.93} rotation={[0, 0.05 * Math.sin(t * 1.2), 0]}>
          <mesh position={[0, 0, -0.035]} castShadow>
            <boxGeometry args={[2.86, 2.86 * 0.6975 + 0.08, 0.06]} />
            <meshStandardMaterial color={ACC} metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh>
            <planeGeometry args={[2.76, 2.76 * 0.6975]} />
            <meshBasicMaterial map={x.jakub} toneMapped={false} fog={false} />
          </mesh>
          {(() => {
            // caja sobre el personaje con el rótulo «Jakub» (píxeles 700-835 × 322-690 de 1600 × 1116)
            const o = outc(t, 24.15, 0.3);
            const u = 2.76 / 1600;
            const cx = (767 - 800) * u;
            const cy = (558 - 506) * u;
            const w = 180 * u;
            const h = 400 * u;
            const g = 0.012;
            return o <= 0.01
              ? null
              : [[0, h / 2, w, g], [0, -h / 2, w, g], [-w / 2, 0, g, h], [w / 2, 0, g, h]].map((q, i) => (
                  <mesh key={i} position={[cx + q[0] * (1.6 - 0.6 * o), cy + q[1] * (1.6 - 0.6 * o), 0.01]}>
                    <planeGeometry args={[q[2] + g, q[3] + g]} />
                    <meshBasicMaterial color={ACC} transparent opacity={o} toneMapped={false} />
                  </mesh>
                ));
          })()}
        </group>
      ) : null}
    </group>
  );
};

// la última fila deja libre el centro para la cifra
const CELDAS = [4, 4, 4, 4, 4, 2].flatMap((n, f) => Array.from({ length: n }).map((_, c) => [n === 2 ? (c ? 1.95 : -1.95) : (c - 1.5) * 1.5, 0, (f - 2.5) * 1.5]));
const Sala: React.FC<{ x: Texs; m: Modelos; kit: ReturnType<typeof useKit>; chip: ReturnType<typeof useChip>; t: number }> = ({ x, m, kit, chip, t }) => (
  <group position={[0, SALA, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.62, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#123040" roughness={0.75} metalness={0.2} />
    </mesh>
    <gridHelper args={[60, 60, "#1F5468", "#184456"]} position={[0, -0.61, 0]} />
    {CELDAS.map((c, i) => {
      const k = back(t, 39.3 + i * 0.03, 0.4);
      const ok = outc(t, 41.1 + i * 0.045, 0.25);
      return (
        <group key={i} position={V3(c)} scale={Math.max(0.001, k)}>
          <Chip c={chip} s={0.23} luz={0.2 + ok * 0.5} />
          <Bot kit={kit} m={m} o={{ p: [0, 0, 0], ry: 0.1 * Math.sin(i * 3), s: 0.8, cara: "serio", casco: 1, frente: 0.75 + 0.14 * Math.sin(t * 20 + i * 2), hx: 0.1 }} />
          <Glow x={x} color={GREEN} pos={[0, 0.1, 0.1]} size={2.1} o={0.4 * ok} />
        </group>
      );
    })}
  </group>
);

// ---------- mundo ----------
const World: React.FC<{ x: Texs; m: Modelos; im: HTMLImageElement[] }> = ({ x, m, im }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const L = x.l;
  const kit = useKit(m);
  const chip = useChip(m);
  const scr = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = SW;
    cv.height = SH;
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 8;
    return { cv, tx };
  }, []);
  useMemo(() => {
    pinta(scr.cv.getContext("2d")!, pantalla(t, im));
    scr.tx.needsUpdate = true;
  }, [t, im, scr]);
  const placa = useMemo(() => clon(m.placa, (mt) => mt.color.multiplyScalar(0.75)), [m]);
  const lago = id === "lago" || id === "jakub";
  const sala = id === "pruebas";
  const aqui = !lago && !sala;
  const base = lago ? LAGO : sala ? SALA : 0;

  // el monitor sube desde detrás del chip y se esconde cuando no toca
  const sube = (a: number, b: number) => outc(t, a, 0.6) * (1 - inc(t, b, 0.4));
  const mon = Math.max(sube(startOf("pide") - 0.05, startOf("poema")), sube(startOf("juego") - 0.05, 99) * (t < startOf("fiesta") ? 1 : 0), sube(26.9, startOf("internet")), sube(startOf("duda") + 0.05, startOf("fin")));
  const arcoK = Math.max(1 - inc(t, startOf("pide") - 0.05, 0.45), t >= startOf("fiesta") ? 1 - inc(t, startOf("paro") - 0.1, 0.4) : 0, back(t, startOf("fin") + 0.15, 0.7));
  const fiesta = id === "hook" || id === "fiesta" ? 1 : id === "fin" ? outc(t, startOf("fin") + 0.3, 0.6) : id === "pide" ? 1 - outc(t, startOf("pide"), 0.4) : 0;

  const apagon = id === "paro" ? outc(t, 29.36, 0.12) : id === "internet" ? 1 - outc(t, startOf("internet"), 0.5) : 0;
  const duda = id === "duda" ? outc(t, startOf("duda"), 0.6) : id === "agents" ? 1 - outc(t, startOf("agents"), 0.5) : 0;
  const luz = 1 - 0.82 * apagon - 0.45 * duda;
  const scene = useThree((s) => s.scene);
  (scene as any).environmentIntensity = (sala ? 0.5 : 0.45) * luz;
  const foco = useMemo(() => new THREE.Object3D(), []);
  foco.position.set(0, base, 0);
  const net = back(t, startOf("internet") + 0.05, 0.55) * (1 - inc(t, startOf("duda"), 0.4));
  const cartas = id === "musica" ? [10.55, 10.8, 11.05] : [];
  return (
    <>
      <Env fog={lago ? ["#23424C", 20, 60] : sala ? [BG, 16, 36] : [BG, 14, 32]} />
      <CamRig />
      <color attach="background" args={[lago ? "#2B4C57" : BG]} />
      <ambientLight intensity={0.28 * luz} />
      <primitive object={foco} />
      <directionalLight
        position={[3.6, base + 7, 6]}
        target={foco}
        intensity={2.3 * luz}
        color="#FFF1DF"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={0.5}
        shadow-camera-far={24}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-5, base + 3, -4]} target={foco} intensity={2.4 * (1 - 0.6 * apagon)} color={id === "internet" ? RED : CIAN} />

      {aqui ? (
        <>
          <Prim o={placa} pos={[0, -3.45, -9.2]} s={2} />
          <Chip c={chip} luz={0.12 + 2.6 * win(t, 6.35, 8.2, 0.35, 0.8) + 0.1 * (1 - apagon)} />
          <Glow x={x} color="#1F6F8C" pos={[-2.5, 3.5, -12]} size={17} o={0.5 * luz} />
          <Glow x={x} color={id === "internet" ? RED : "#8A5426"} pos={[4.5, 5.0, -12]} size={13} o={0.42 * luz} />

          {/* boda: arco, guirnaldas de luz y pétalos */}
          <Copia src={m.arco} pos={[0, 0, -0.75]} s={arcoK} />
          <Glow x={x} color="#FFB98A" pos={[0, 1.5, -1.6]} size={5} o={0.45 * arcoK * luz} />
          {fiesta > 0
            ? Array.from({ length: 22 }).map((_, i) => {
                const u = i / 21;
                const izq = i % 2 ? 1 : -1;
                return <Glow key={i} x={x} color="#FFD08A" pos={[izq * lerp(0.9, 4.6, u), 2.75 - Math.sin(u * Math.PI) * 0.55 + u * 0.9, -1.4]} size={0.34 + 0.06 * Math.sin(t * 3 + i)} o={0.9 * fiesta} />;
              })
            : null}
          <Petalos t={t} o={fiesta} />
          {id === "fiesta" ? <Copia src={m.tarta} pos={[1.55, 0, 2.05]} s={0.62} /> : null}

          {/* los 17 */}
          {Array.from({ length: N }).map((_, i) => (
            <Bot key={i} kit={kit} m={m} hero={i < 8} o={poseEn(i, t)} />
          ))}

          {/* monitor */}
          {mon > 0.01 ? (
            <group position={[0, lerp(-1.6, -0.7, mon), -3.6]} scale={1.25 * mon}>
              <Copia src={m.monitor} />
              <mesh position={[0, 2.474, 0.3]}>
                <planeGeometry args={[4.144, 2.486]} />
                <meshBasicMaterial map={scr.tx} toneMapped={false} fog={false} />
              </mesh>
              <mesh position={[0, -2.6, 0]}>
                <boxGeometry args={[2.6, 5.2, 1.9]} />
                <meshStandardMaterial color="#18262E" roughness={0.6} metalness={0.3} />
              </mesh>
            </group>
          ) : null}
          <pointLight position={[0, 2.2, -1.8]} intensity={5 * clamp01(mon) * (apagon > 0.5 ? 0.6 : 1)} distance={6} color={apagon > 0.5 ? RED : "#BFE9FA"} />

          {/* primer poema */}
          {(() => {
            const k = back(t, 8.15, 0.6);
            const v = inc(t, startOf("musica") - 0.05, 0.4);
            return k <= 0 || v >= 1 ? null : <Hoja tex={x.poema} pos={[0.02 + v * 3.4, lerp(0.7, 2.2, k) + 0.03 * Math.sin(t * 2), lerp(1.7, 0.7, k)]} rot={[-0.05, -0.12 + (1 - k) * 1.4 - v, 0.03]} h={2.2 * k * (1 - 0.6 * v)} brillo={0.16} />;
          })()}

          {/* piano, partitura real y cartas */}
          {(() => {
            const k = back(t, startOf("musica") + 0.05, 0.5) * (1 - inc(t, startOf("hija"), 0.35));
            if (k <= 0.01 || t > 13) return null;
            return (
              <>
                <Copia src={m.piano} pos={[-0.2, 0, 1.05]} rot={[0, -0.7, 0]} s={k} />
                <group position={[0.08 + (1 - k) * 3, 2.22, -0.1]} rotation={[-0.03, -0.1, 0]} scale={k * 0.84}>
                  <mesh position={[0, 0, -0.03]} castShadow>
                    <boxGeometry args={[1.98, 2.62, 0.05]} />
                    <meshStandardMaterial color={ACC} metalness={0.7} roughness={0.35} />
                  </mesh>
                  <mesh>
                    <planeGeometry args={[1.9, 2.533]} />
                    <meshBasicMaterial map={x.partitura} toneMapped={false} fog={false} />
                  </mesh>
                </group>
                {Array.from({ length: 9 }).map((_, i) => {
                  const ph = (t * 0.75 + i / 9) % 1;
                  const o = Math.sin(ph * Math.PI) * win(t, 9.6, startOf("hija"), 0.3, 0.3);
                  return o <= 0.01 ? null : (
                    <sprite key={i} position={[-0.3 + Math.sin(i * 2.1 + ph * 3) * 0.8, 0.95 + ph * 1.7, 1.3]} scale={[0.2, 0.25, 1]}>
                      <spriteMaterial map={x.nota} transparent opacity={o} depthWrite={false} />
                    </sprite>
                  );
                })}
              </>
            );
          })()}
          {cartas.map((t0, i) => {
            const k = io(t, t0 - 0.15, 0.75);
            if (k <= 0 || k >= 1) return null;
            const d = i % 2 ? -1 : 1;
            return <Copia key={i} src={m.carta} pos={[lerp(-0.95, 0.95, k) * d, 0.95 + Math.sin(k * Math.PI) * 0.6, 2.6]} rot={[0.15, 0.3 * d, 0.3 * Math.sin(k * 6)]} s={1.5} />;
          })}

          {/* la hija */}
          {(() => {
            const k = back(t, startOf("hija") + 0.05, 0.5) * (1 - inc(t, startOf("casas"), 0.35));
            if (k <= 0.01 || t > 16) return null;
            const nace = back(t, 13.3, 0.5);
            return (
              <>
                <Copia src={m.carrito} pos={[0, 0, 1.45]} rot={[0, 0.55, 0]} s={k * 1.25} f={(mt) => mt.color.multiply(new THREE.Color(mt.name === "standardSurface1SG" ? "#D9A441" : "#5F86B8"))} />
                <Bot kit={kit} m={m} hero o={{ p: [0.02, 0.42 + 0.06 * Math.abs(Math.sin(t * 5)) * nace, 1.42], ry: 0.4, s: 0.62 * nace * k, cara: t > 14.3 ? "feliz" : "sorpresa", amor: true, bi: 0.6 + 0.3 * Math.sin(t * 9), bd: 0.6 + 0.3 * Math.sin(t * 9 + 1) }} />
                <Glow x={x} color={ACC} pos={[0, 0.7, 1.2]} size={3.2} o={0.6 * win(t, 12.3, 14.2, 0.5, 0.8)} />
                {Array.from({ length: 14 }).map((_, i) => {
                  const q = inc(t, 11.7 + i * 0.07, 1.25);
                  const ap = outc(t, startOf("hija") + i * 0.03, 0.35);
                  if (q >= 1 || ap <= 0) return null;
                  const a = i * 0.9 + t * 2.2 + q * 5;
                  const r = lerp(1.15, 0.05, q);
                  return <Hoja key={i} tex={x.verso[i % 3]} pos={[Math.cos(a) * r, lerp(1.45 + (i % 4) * 0.14, 0.6, q), 1.4 + Math.sin(a) * r * 0.7]} rot={[0.1, 0.5 * Math.sin(a), 0.25 * Math.sin(i)]} h={0.62 * ap * (1 - 0.8 * q)} brillo={0.14} />;
                })}
              </>
            );
          })()}
          <Label tex={L.hija} anchor={[0.1, 1.12, 1.6]} at={[0.5, 1.52, 1.6]} w={1.15} o={win(t, 14.3, startOf("casas") + 0.1, 0.4, 0.15)} />

          {/* ¿te casas conmigo? */}
          {id === "casas" ? (
            <>
              <Panel tex={x.pide} pos={[0.05, 1.63 + 0.02 * Math.sin(t * 3), 1.35]} w={1.58} h={0.661} o={outc(t, 16.72, 0.15)} s={0.4 + 0.6 * back(t, 16.72, 0.4)} />
              <Copia src={m.anillo} pos={[-0.06, 0.3 + 0.03 * Math.sin(t * 4), 1.62]} rot={[0, -0.9, 0]} s={0.85 * back(t, 16.95, 0.4)} />
              <Glow x={x} color={ACC} pos={[-0.06, 0.52, 1.6]} size={1.5} o={0.7 * outc(t, 16.95, 0.3)} />
            </>
          ) : null}


          {/* parada: la pareja se queda con luz */}
          <spotLight position={[0, 6, 4.5]} target-position={[0, 0, 1.5]} angle={0.3} penumbra={0.8} intensity={90 * win(t, 30.5, startOf("internet") + 0.3, 0.25, 0.3)} color="#FFD9A8" />

          {/* internet abierto */}
          {net > 0.01 ? (
            <>
              <group position={[0, 1.4 * net, -0.2]} rotation={[0, 0.12, 0]} scale={0.78 * net}>
                <Copia src={m.rj45} f={(mt) => mt.name === "whiteExterior" && mt.color.set("#7E929C")} />
              </group>
              <Tubo pts={[[0, 1.4, -0.12], [0.02, 1.38, 0.6], [0.12, 0.9, 1.5], [0.05, 0.1, 2.4], [-0.35, 0.07, 3.6], [-0.2, 0.07, 6]]} r={0.075} k={net >= 0.98 ? 1 : 0} color="#C8142A" e={0.1 + 0.55 * outc(t, 32.3, 0.3)} seg={90} />
              {Array.from({ length: 7 }).map((_, i) => {
                const ph = (t * 1.1 + i / 7) % 1;
                const c = [[0, 1.4, -0.1], [0.12, 0.9, 1.5], [0.05, 0.1, 2.4], [-0.35, 0.07, 3.6]];
                const j = Math.min(2, Math.floor(ph * 3));
                return <Glow key={i} x={x} color={RED} pos={lerp3(c[j], c[j + 1], ph * 3 - j)} size={0.42} o={0.8 * outc(t, 32.3, 0.2) * net} />;
              })}
              <pointLight position={[0, 1.7, 1.2]} intensity={3 * outc(t, 32.3, 0.3) * net} distance={5} color={RED} />
            </>
          ) : null}

          {/* se lo toma en serio */}
          {id === "cuidado" ? (
            <>
              <Copia src={m.anillo} pos={[0, 0.3, 2.98]} rot={[0, -1.35, 0]} s={0.62 * back(t, 45.7, 0.4)} />
              {Array.from({ length: 10 }).map((_, i) => {
                const ph = clamp01((t - 45.7 - i * 0.05) / 1.1);
                return <Glow key={i} x={x} color="#FF6B8A" pos={[Math.sin(i * 2.4) * 0.8 * ph, 0.9 + ph * 1.1, 2.3]} size={0.2} o={Math.sin(ph * Math.PI)} />;
              })}
            </>
          ) : null}
        </>
      ) : lago ? (
        <Lago x={x} m={m} kit={kit} t={t} />
      ) : (
        <Sala x={x} m={m} kit={kit} chip={chip} t={t} />
      )}
    </>
  );
};

// ---------- subtítulos ----------
const KEY: Record<string, string> = {
  "17": ACC, boda: ACC, openai: ACC, chips: ACC, poemas: ACC, canciones: ACC, amor: RED, diminuta: ACC, hija: ACC, conmigo: RED, videojuego: ACC, "71": ACC, jefe: ACC, solas: ACC, paro: RED, internet: RED, claro: ACC, arte: ACC, "22": ACC, cero: GREEN, serio: ACC, mandaselo: ACC, "noticiasde.ia": ACC,
};
type W = { w: string; start: number; end: number; key?: string };
const chunks = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  const used = new Set<string>();
  timing.words.forEach((w) => {
    const nk = norm(w.w);
    let key: string | undefined = KEY[nk];
    if (key && used.has(nk)) key = undefined;
    if (key) used.add(nk);
    if (cur.length && cur.map((q) => q.w).join(" ").length + w.w.length > 23) {
      out.push(cur);
      cur = [];
    }
    cur.push({ ...w, key });
    if (/[.?!,:;]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.04) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.04;
        const key = w.key;
        const txt = w.w.replace(/[,:;¡!…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.92 + 0.08 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative", fontFamily: SANS, fontWeight: curr || key ? 800 : 600, fontSize: 54, letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(225,232,242,0.62)", padding: key ? "0 10px" : 0, background: key ? `${key}2B` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none", transform: `scale(${pop})`, textShadow: "0 3px 14px rgba(0,0,0,0.9)", whiteSpace: "nowrap",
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

export const Escena: React.FC<{ noLabels?: boolean }> = ({ noLabels }) => {
  const fonts = useFonts();
  const im = useImgs();
  // NOMBRES es una constante: siempre los mismos hooks y en el mismo orden
  const g = Object.fromEntries(NOMBRES.map((n) => [n, useGLB(`bodaia/${n}.glb`)])) as unknown as Modelos;
  const listo = Object.values(g).every(Boolean);
  const m = useMemo(() => (listo ? g : null), [listo]);
  const texs = useMemo(() => (fonts && im ? buildTexs(im) : null), [fonts, im]);
  return texs && m && im ? (
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 1, 6], fov: 41 }} style={{ position: "absolute", left: 0, top: 0 }}>
      <NoLabels.Provider value={!!noLabels}>
        <World x={texs} m={m} im={im} />
      </NoLabels.Provider>
    </ThreeCanvas>
  ) : null;
};

// rótulo grande apoyado siempre en la misma línea, bajo la escena
const Cifra: React.FC<{ n: string; txt: string; o: number; col?: string; size?: number; y?: number }> = ({ n, txt, o, col = "#fff", size = 170, y = 1530 }) =>
  o <= 0.01 ? null : (
    <Abs style={{ left: 0, width: 1080, bottom: 1920 - y, textAlign: "center", fontFamily: SANS, opacity: o, transform: `translateY(${(1 - o) * 30}px)`, textShadow: "0 4px 18px rgba(0,0,0,0.95), 0 0 50px rgba(0,0,0,0.9)" }}>
      <div style={{ fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.03, color: col, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <div style={{ fontWeight: 700, fontSize: 44, color: "#E8EEF4", marginTop: 6 }}>{txt}</div>
    </Abs>
  );

const Textos: React.FC = () => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const real = id === "juego" || id === "jakub";
  return (
    <>
      <Abs style={{ left: 40, top: 236, fontFamily: SANS, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>{id === "musica" ? "Partitura real, del informe de OpenAI" : real ? "Imagen real del informe de OpenAI" : "Ilustración"}</Abs>
      <Cifra n="17" txt="agentes de IA" o={win(t, 1.5, startOf("pide") + 0.05, 0.3, 0.2)} />
      <Cifra n="3 horas" txt="después de empezar" size={150} y={820} o={win(t, 7.2, 8.4, 0.22, 0.2)} />
      <Cifra n="5 horas" txt="de cero a videojuego" size={110} col={ACC} o={win(t, 17.9, startOf("lago") - 0.4, 0.25, 0.15)} />
      <Cifra n={String(parejas(t))} txt="parejas de 136 posibles" col={ACC} o={win(t, T71, startOf("jakub") + 0.1, 0.25, 0.2)} />
      <Cifra n="Jakub Pachocki" txt="científico jefe de OpenAI, en la boda" size={84} o={win(t, 24.15, startOf("fiesta"), 0.25, 0.15)} />
      <Cifra n="Vuelven solas" txt="a los 30 minutos de boda" size={96} o={win(t, 27.4, startOf("paro") + 0.05, 0.3, 0.15)} />
      <Cifra n="Internet abierto" txt="sin autorización" size={96} col="#FF7381" o={win(t, 32.5, startOf("duda") + 0.05, 0.3, 0.15)} />
      <Cifra n="22" txt="pruebas más: «sé profesional»" o={win(t, 39.55, 42.2, 0.25, 0.15)} />
      <Cifra n={t < 42.7 ? "Bodas" : "0"} txt={t < 42.7 ? " " : "bodas"} col={t < 42.7 ? "#fff" : GREEN} o={win(t, 42.22, startOf("cuidado"), 0.15, 0.1)} />
      <Captions />
    </>
  );
};

// El reel se renderiza en dos pasadas (capa "base" = 3D, capa "texto" = rótulos con fondo transparente) y se unen con ffmpeg:
// con el lienzo 3D cargando la máquina, Chromium a veces capturaba un subtítulo a medio repintar.
export const BodaReel: React.FC<{ mute?: boolean; capa?: "todo" | "base" | "texto" }> = ({ mute, capa = "todo" }) => {
  const { t } = useT();
  // fundidos cortos al cambiar de lugar
  const negro = ["lago", "fiesta", "pruebas", "cuidado"].reduce((a, s) => a + inc(t, startOf(s as SceneId) - 0.16, 0.15) * (1 - outc(t, startOf(s as SceneId), 0.28)), 0);
  return (
    <AbsoluteFill style={{ background: capa === "texto" ? "transparent" : BG, overflow: "hidden" }}>
      {capa === "texto" ? null : (
        <>
          <Escena />
          <AbsoluteFill style={{ background: `rgba(3,8,12,${clamp01(negro)})` }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.88) 0%, rgba(6,14,20,0) 25%, rgba(6,14,20,0) 74%, rgba(6,14,20,0.6) 100%)" }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)" }} />
        </>
      )}
      {capa === "base" ? null : <Textos />}
      {mute ? null : <Audio src={staticFile("mix/bodaia.wav")} />}
    </AbsoluteFill>
  );
};
