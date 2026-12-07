// Vídeo: "ChatGPT no recuerda nada" — la ventana de contexto (2026-11-07). ~55 s, voz Emilio.
// Recreado de la referencia DdrJZ3kMZG1 (face-cam en inglés). Todo en 3D (three.js dentro de Remotion):
// móvil con el chat, burbujas que se funden en un bloque de texto, caja de cristal = ventana de contexto,
// grafo de atención (n²), GPU y monedas, biblioteca de un millón de tokens y fila de fichas con focos en los
// extremos ("perdido en el medio"). Modelos GLB de Sketchfab en public/modelos3d/ventana/ + iPhone de Adnan.
// Mascota 2D con capa a un lado, cambia de lado en cada bloque; fondos que cambian por bloque.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { GLB, IPHONE, useGLB } from "../fijo/glb";
import timingJson from "../ventana.timing.json";
import envJson from "../ventana.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.4;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

const TEAL = "#14D3D6";
const GOLD = "#FFC94A";
const RED = "#FF4D5E";
const INK = "#0E1320";

export const T = {
  recuerda: A("recuerda"),
  olvidan: A("olvidan"),
  como: A("cómo"),
  escribes: A("escribes"),
  coge: A("coge"),
  entero: A("entero"),
  bloque: A("bloque"),
  vuelve: A("vuelve"),
  cero: A("cero"),
  ventana: A("ventana"),
  memoria: A("memoria"),
  funcion: A("función"),
  principio0: A("principio"),
  pero: A("pero"),
  bestia: A("bestia"),
  palabra: A("palabra"),
  demas: A("demás"),
  duplicas: A("duplicas"),
  cuatro: A("cuatro"),
  cuestan: A("cuestan"),
  fortuna: A("fortuna"),
  vale: A("vale"),
  gigante: A("gigante"),
  millon: A("millón"),
  escapan: A("escapan"),
  porque: A("porque"),
  igual: A("igual"),
  stanford: A("stanford"),
  fijan: A("fijan"),
  principio1: A("principio", 1),
  final0: A("final"),
  medio0: A("medio"),
  pierde: A("pierde"),
  perdido: A("perdido"),
  importante: A("importante"),
  ponlo: A("ponlo"),
  final1: A("final", 1),
  abre: A("abre"),
  sabias: A("sabías"),
  comentarios: A("comentarios"),
  sigueme: A("sígueme"),
};
// cortes de bloque (cambio fuerte de fondo + SFX)
export const CUTS = [T.como - 0.15, T.pero - 0.12, T.vale - 0.12, T.porque - 0.12, T.sigueme - 0.2];

// ---------- utilidades ----------
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(ease(t, a, fi), 1 - ease(t, b - fo, fo, Easing.in(Easing.cubic)));
// muelle analítico barato (0→1 con rebote)
const springAt = (t: number, t0: number, k = 9, z = 0.42) => {
  if (t < t0) return 0;
  const x = t - t0;
  return 1 - Math.exp(-k * z * x) * Math.cos(k * Math.sqrt(1 - z * z) * x);
};

// texturas de texto dibujadas en canvas
const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
const wrap = (c: CanvasRenderingContext2D, s: string, maxW: number) => {
  const out: string[] = [];
  let line = "";
  s.split(" ").forEach((w) => {
    const tr = line ? line + " " + w : w;
    if (c.measureText(tr).width > maxW && line) {
      out.push(line);
      line = w;
    } else line = tr;
  });
  if (line) out.push(line);
  return out;
};

// conversación del móvil
const MSGS: { me: boolean; s: string }[] = [
  { me: true, s: "¡Hola! Me llamo Adnan y vivo en Madrid" },
  { me: false, s: "Encantado, Adnan. ¿En qué te ayudo?" },
  { me: true, s: "Recomiéndame una serie" },
  { me: false, s: "Prueba Black Mirror: va de tecnología." },
  { me: true, s: "Y un sitio para cenar hoy" },
  { me: false, s: "En Madrid tienes mil opciones..." },
  { me: true, s: "Oye, ¿cómo me llamo?" },
  { me: false, s: "Lo siento, no lo sé." },
];

const chatTex = (fresh: boolean) =>
  tex(720, 1500, (c) => {
    c.fillStyle = "#212121";
    c.fillRect(0, 0, 720, 1500);
    c.fillStyle = "#fff";
    c.font = "700 40px Inter";
    c.textAlign = "center";
    c.fillText("ChatGPT", 360, 120);
    c.textAlign = "left";
    if (fresh) {
      c.font = "700 50px Inter";
      c.textAlign = "center";
      c.fillText("¿En qué puedo", 360, 680);
      c.fillText("ayudarte?", 360, 745);
      c.textAlign = "left";
    } else {
      let y = 200;
      MSGS.forEach((m, i) => {
        c.font = "500 34px Inter";
        const last = i === MSGS.length - 1;
        if (last) c.font = "800 38px Inter";
        const lines = wrap(c, m.s, 470);
        const bw = Math.max(...lines.map((l) => c.measureText(l).width)) + 50;
        const bh = lines.length * 46 + 30;
        const x = m.me ? 690 - bw : 30;
        if (m.me) {
          c.fillStyle = "#303030";
          rr(c, x, y, bw, bh, 30);
          c.fill();
        }
        c.fillStyle = last ? "#FF8A93" : "#ECECEC";
        lines.forEach((l, k) => c.fillText(l, x + 25, y + 50 + k * 46));
        y += bh + 34;
      });
    }
    c.fillStyle = "#303030";
    rr(c, 30, 1360, 660, 100, 50);
    c.fill();
    c.fillStyle = "#9a9a9a";
    c.font = "500 32px Inter";
    c.fillText("Pregunta lo que quieras", 70, 1420);
  });

const bubbleTex = (m: { me: boolean; s: string }) =>
  tex(640, 200, (c) => {
    c.fillStyle = m.me ? "#EDEDED" : "#14D3D6";
    rr(c, 6, 6, 628, 188, 60);
    c.fill();
    c.fillStyle = INK;
    c.font = "700 40px Inter";
    const lines = wrap(c, m.s, 560).slice(0, 2);
    lines.forEach((l, k) => c.fillText(l, 40, (lines.length === 1 ? 115 : 88) + k * 52));
  });

const pageTex = () =>
  tex(800, 1100, (c) => {
    c.fillStyle = "#FFF8E6";
    c.fillRect(0, 0, 800, 1100);
    let y = 80;
    MSGS.slice(0, 6).forEach((m) => {
      c.fillStyle = m.me ? "#1A6FD1" : "#0A8F92";
      c.font = "800 30px 'JetBrains Mono'";
      c.fillText(m.me ? "USUARIO:" : "IA:", 50, y);
      y += 44;
      c.fillStyle = "#18222F";
      c.font = "500 32px 'JetBrains Mono'";
      wrap(c, m.s, 700).forEach((l) => {
        c.fillText(l, 50, y);
        y += 42;
      });
      y += 26;
    });
  });

const labelTex = (s: string, bg: string, fg = INK, w = 900, h = 180, size = 92) =>
  tex(w, h, (c) => {
    c.fillStyle = "rgba(0,0,0,0.35)";
    rr(c, 16, 22, w - 24, h - 30, 34);
    c.fill();
    c.fillStyle = bg;
    rr(c, 6, 6, w - 24, h - 30, 34);
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = fg;
    c.font = `900 ${size}px Inter`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(s, (w - 18) / 2, (h - 24) / 2 + 4);
  });

const postitTex = () =>
  tex(600, 600, (c) => {
    c.fillStyle = "#FFE45C";
    c.fillRect(0, 0, 600, 600);
    c.fillStyle = "rgba(0,0,0,0.08)";
    c.fillRect(0, 0, 600, 70);
    c.fillStyle = INK;
    c.font = "900 70px Inter";
    c.fillText("MEMORIA", 50, 175);
    c.font = "600 52px Inter";
    c.fillText("Se llama Adnan", 50, 300);
    c.fillText("Vive en Madrid", 50, 385);
    c.fillText("Le flipa la IA", 50, 470);
  });

// texturas de imagen (cargadas fuera del lienzo, como los GLB)
const imgCache = new Map<string, Promise<THREE.Texture>>();
const useTex = (file: string) => {
  const [tx, setTx] = useState<THREE.Texture | null>(null);
  const [h] = useState(() => delayRender("tex " + file, { timeoutInMilliseconds: 60000 }));
  useEffect(() => {
    if (!imgCache.has(file))
      imgCache.set(
        file,
        new Promise((res, rej) =>
          new THREE.TextureLoader().load(
            staticFile(file),
            (t) => {
              t.colorSpace = THREE.SRGBColorSpace;
              res(t);
            },
            undefined,
            rej,
          ),
        ),
      );
    imgCache
      .get(file)!
      .then((t) => {
        setTx(t);
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, [file, h]);
  return tx;
};
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const done = () => {
      setOk(true);
      continueRender(h);
    };
    Promise.all(["900 60px Inter", "800 60px Inter", "700 40px Inter", "600 40px Inter", "500 40px Inter", "800 30px 'JetBrains Mono'", "500 30px 'JetBrains Mono'"].map((f) => document.fonts.load(f)))
      .then(done)
      .catch(done);
  }, [h]);
  return ok;
};

type Assets = {
  iphone: THREE.Group;
  brain: THREE.Group;
  libros: THREE.Group;
  lupa: THREE.Group;
  monedas: THREE.Group;
  servidor: THREE.Group;
  birrete: THREE.Group;
  stanford: THREE.Texture;
  paper: THREE.Texture;
  gemini: THREE.Texture;
  claude: THREE.Texture;
  nvidia: THREE.Texture;
};
type Texs = Record<string, THREE.Texture>;

// ---------- cámara ----------
type Cam = { at: number; p: [number, number, number]; l: [number, number, number]; d?: number };
const CAMS: Cam[] = [
  { at: 0, p: [0, 0.3, 7.0], l: [0, 0.35, 0] },
  { at: T.recuerda, p: [0.3, 0.3, 6.4], l: [0, 0.3, 0], d: 4 },
  { at: T.como - 0.1, p: [0, 0.6, 9.5], l: [0, 0.5, 0], d: 0.8 },
  { at: T.coge, p: [-0.3, 0.8, 9.4], l: [0, 0.6, 0], d: 1.2 },
  { at: T.vuelve - 0.2, p: [0.6, 1.0, 9.8], l: [0.2, 0.8, 0], d: 1 },
  { at: T.ventana - 0.2, p: [-1.0, 1.3, 9.0], l: [0, 0.6, 0], d: 1.2 },
  { at: T.funcion - 0.3, p: [0.6, 2.0, 7.8], l: [0.1, 1.0, 0], d: 1 },
  { at: T.pero - 0.05, p: [0, 0.4, 9.0], l: [0, 0.4, 0], d: 0.6 },
  { at: T.duplicas, p: [0, 0.3, 10.8], l: [0, 0.3, 0], d: 1.2 },
  { at: T.cuestan - 0.4, p: [0.5, 0.8, 8.6], l: [0, 0.5, 0], d: 0.8 },
  { at: T.vale - 0.05, p: [0, 0.8, 10], l: [0, 0.8, 0], d: 0.5 },
  { at: T.gigante, p: [0, 2.0, 21], l: [0, 1.0, 0], d: 1.4 },
  { at: T.escapan - 0.3, p: [-2, 1.2, 17], l: [0, 0.5, 0], d: 1.2 },
  { at: T.porque - 0.05, p: [0, 1.6, 11.5], l: [0, 0.5, 0], d: 0.6 },
  { at: T.fijan - 0.2, p: [0, 2.2, 12.5], l: [0, 0.9, 0], d: 1 },
  { at: T.perdido - 0.2, p: [0, 1.6, 8.6], l: [0, 0.4, 0], d: 1 },
  { at: T.ponlo - 0.3, p: [-0.6, 2.4, 11.5], l: [0, 0.6, 0], d: 1 },
  { at: T.abre - 0.1, p: [0, 0.4, 7.6], l: [0, 0.5, 0], d: 0.6 },
  { at: T.sabias, p: [0.4, 0.5, 8.4], l: [0, 0.5, 0], d: 2 },
];
// la mascota cambia de lado: el mundo 3D se aparta hacia el otro lado
type Side = "L" | "R";
const SIDES: { at: number; side: Side }[] = [
  { at: 0, side: "R" },
  { at: CUTS[0], side: "L" },
  { at: CUTS[1], side: "R" },
  { at: CUTS[2], side: "L" },
  { at: CUTS[3], side: "R" },
  { at: CUTS[4], side: "L" },
];
// desplazamiento del contenido: +1 = la mascota a la derecha (contenido a la izquierda)
const sideShift = (t: number) => {
  let x = 0; // en el gancho el mundo va centrado (la mascota aún no ha entrado)
  SIDES.forEach((s, i) => {
    const target = i === 0 ? 0.6 : s.side === "R" ? 1 : -1;
    const t0 = i === 0 ? 1.4 : s.at - 0.1;
    x = x + (target - x) * ease(t, t0, 0.5, Easing.inOut(Easing.cubic));
  });
  return x;
};
const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const p = new THREE.Vector3(...CAMS[0].p);
    const l = new THREE.Vector3(...CAMS[0].l);
    CAMS.forEach((c, i) => {
      if (i === 0) return;
      const k = ease(t, c.at, c.d ?? 1, Easing.inOut(Easing.cubic));
      p.lerp(new THREE.Vector3(...c.p), k);
      l.lerp(new THREE.Vector3(...c.l), k);
    });
    // la cámara respira; sacudida en los golpes
    const shakeAt = [T.bestia, T.cuatro, T.fortuna, T.escapan, T.pierde].find((s) => t > s && t < s + 0.4);
    const sh = shakeAt !== undefined ? (1 - (t - shakeAt) / 0.4) * 0.12 : 0;
    const dx = sideShift(t) * 0.36 * (p.z / 9); // el mundo se va al lado contrario de la mascota
    cam.position.set(p.x + dx + Math.sin(t * 0.7) * 0.08 + Math.sin(t * 83) * sh, p.y + Math.sin(t * 0.9) * 0.06 + Math.cos(t * 71) * sh, p.z);
    cam.lookAt(l.x + dx, l.y, l.z);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = 40;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------- piezas 3D ----------
const Plane: React.FC<{ map: THREE.Texture | null; w: number; h: number; opacity?: number; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ map, w, h, opacity = 1, position, rotation, scale = 1 }) =>
  map && opacity > 0.01 && scale > 0.001 ? (
    <mesh position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  ) : null;

// tarjeta con imagen real (borde de color, con grosor)
const Card: React.FC<{ map: THREE.Texture | null; w: number; h: number; opacity: number; position: [number, number, number]; rotation?: [number, number, number]; scale?: number; bg?: string }> = ({ map, w, h, opacity, position, rotation, scale = 1, bg = "#ffffff" }) =>
  opacity > 0.01 && scale > 0.001 ? (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0, -0.045]}>
        <boxGeometry args={[w + 0.18, h + 0.18, 0.06]} />
        <meshStandardMaterial color={bg} transparent opacity={opacity} roughness={0.5} />
      </mesh>
      <Plane map={map} w={w} h={h} opacity={opacity} position={[0, 0, 0.0]} />
    </group>
  ) : null;

const brainTint = (m: THREE.Mesh) => {
  const mat = m.material as THREE.MeshStandardMaterial;
  mat.color = new THREE.Color("#FF9EC4");
  mat.emissive = new THREE.Color("#7a1f4a");
  mat.emissiveIntensity = 0.35;
  mat.roughness = 0.45;
  mat.metalness = 0.05;
  mat.needsUpdate = true;
};

// Bloque 1 (y cierre): móvil con el chat
const PhoneScene: React.FC<{ a: Assets; texs: Texs }> = ({ a, texs }) => {
  const { t } = useT();
  const sp = useSp();
  const vis1 = 1 - ease(t, T.entero + 0.4, 0.5, Easing.in(Easing.cubic));
  const vis2 = (t < T.sigueme - 0.1 ? 1 : 1 - ease(t, T.sigueme - 0.1, 0.4)) * ease(t, T.abre - 0.25, 0.3);
  const fresh = t > T.abre - 0.3;
  const vis = fresh ? vis2 : vis1;
  if (vis < 0.01) return null;
  const x = fresh ? 0 : lerp(0, -0.95, ease(t, T.como, 0.8, Easing.inOut(Easing.cubic)));
  const ry = Math.sin(t * 0.8) * 0.12 + (fresh ? -0.1 : lerp(-0.18, 0.35, ease(t, T.como, 0.8)));
  const forget = ease(t, T.recuerda + 0.3, 0.6);
  const pop = fresh ? sp(T.abre - 0.25, 160, 12) : 1;
  return (
    <group position={[x, 0.35 + Math.sin(t * 1.3) * 0.05, 0]} rotation={[0.05, ry, Math.sin(t * 0.6) * 0.03]} scale={0.85 * vis * (fresh ? 0.6 + 0.4 * pop : 1)}>
      <GLB scene={a.iphone} size={3.3} />
      <Plane map={fresh ? texs.chatNew : texs.chat} w={1.44} h={3.0} position={[0, 0, 0.15]} />
      {!fresh && forget > 0.01 ? (
        <mesh position={[-0.3, -0.94, 0.16]} scale={[0.82, 0.14, 1]} renderOrder={5}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color={RED} transparent depthWrite={false} opacity={0.3 * forget * (0.6 + 0.4 * Math.sin(t * 10))} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// gancho: mensajes que se caen del móvil (se le olvidan)
const Forget: React.FC<{ texs: Texs }> = ({ texs }) => {
  const { t } = useT();
  if (t < T.recuerda || t > T.como + 0.2) return null;
  return (
    <group>
      {[0, 2, 4, 1].map((k, i) => {
        const t0 = (i < 2 ? T.recuerda + 0.15 : T.olvidan - 0.1) + (i % 2) * 0.25;
        if (t < t0) return null;
        const p = clamp01((t - t0) / 1.6);
        const out = Math.max(0, springAt(t, t0, 9, 0.5));
        const dir = i % 2 ? 1 : -1;
        return <Plane key={i} map={texs["b" + k]} w={1.7} h={0.53} position={[dir * (0.3 + out * 0.5), 1.3 - i * 0.45 - p * p * 3.5, 0.9 + out * 0.3]} rotation={[0, 0, dir * p * 1.2]} scale={out * 0.55} opacity={1 - p} />;
      })}
    </group>
  );
};

// burbujas 3D que salen del móvil y vuelan hasta el bloque
const Bubbles: React.FC<{ texs: Texs }> = ({ texs }) => {
  const { t } = useT();
  if (t < T.como - 0.2 || t > T.bloque + 0.8) return null;
  return (
    <group>
      {MSGS.slice(0, 6).map((m, i) => {
        const tOut = T.como + 0.25 + i * 0.2;
        const out = springAt(t, tOut, 8, 0.5);
        const fly = ease(t, T.coge + i * 0.1, 0.9, Easing.inOut(Easing.cubic));
        const sx = -0.95;
        const sy = 0.35;
        const ox = 0.55 + (m.me ? 0.2 : -0.1);
        const oy = 2.0 - i * 0.6;
        const bx = 0.5;
        const by = 0.5;
        const px = lerp(lerp(sx, ox, out), bx, fly);
        const py = lerp(lerp(sy, oy, out), by, fly) + Math.sin(t * 2 + i) * 0.04 * (1 - fly);
        const pz = lerp(0.6, 0.0, fly) + Math.sin(t * 1.5 + i) * 0.1 * (1 - fly);
        const sc = Math.max(0, out) * lerp(1, 0.4, fly);
        const op = clamp01(out * 3) * (1 - ease(t, T.bloque - 0.25 + i * 0.05, 0.3));
        return <Plane key={i} map={texs["b" + i]} w={2.0} h={0.62} position={[px, py, pz]} rotation={[0, -0.25 * (1 - fly), (m.me ? -0.05 : 0.05) * (1 - fly)]} scale={sc} opacity={op} />;
      })}
    </group>
  );
};

// el bloque de texto (pila de páginas) + escáner + caja de cristal + post-it de Memoria
const BlockScene: React.FC<{ a: Assets; texs: Texs }> = ({ a, texs }) => {
  const { t } = useT();
  const vis = win(t, T.entero - 0.1, T.pero + 0.05, 0.4, 0.25);
  if (vis < 0.01) return null;
  const grow = Math.max(0, springAt(t, T.entero + 0.1, 6, 0.45));
  const x = lerp(0.5, 0.0, ease(t, T.vuelve - 0.3, 0.6, Easing.inOut(Easing.cubic)));
  const ry = -0.35 + Math.sin(t * 0.7) * 0.12;
  // escáner: barre el bloque de arriba abajo; "desde cero" vuelve a empezar (3 pasadas)
  const passes = [T.vuelve, T.cero, T.cero + 0.55];
  const cur = passes.reduce((acc, p) => (t >= p ? p : acc), -1);
  const scanP = cur >= 0 ? clamp01((t - cur) / 0.5) : -1;
  const scanY = 1.5 - scanP * 3.0;
  const pass = passes.filter((p) => t >= p).length;
  const box = Math.max(0, springAt(t, T.ventana - 0.05, 7, 0.4));
  const brainIn = Math.max(0, springAt(t, T.vuelve - 0.5, 7, 0.5)) * (1 - ease(t, T.ventana + 0.2, 0.4));
  const post = springAt(t, T.funcion - 0.1, 9, 0.35);
  const postDrop = 1 - ease(t, T.funcion - 0.1, 0.35, Easing.out(Easing.back(2)));
  return (
    <group scale={vis}>
      <group position={[x, 0.5, 0]} rotation={[0.08, ry, 0]}>
        <group scale={grow}>
          <mesh>
            <boxGeometry args={[2.2, 3.0, 0.5]} />
            <meshStandardMaterial color="#F3E8CC" roughness={0.8} />
          </mesh>
          {[0.08, 0.16, 0.24, 0.32, 0.4].map((d, k) => (
            <mesh key={k} position={[0, 0, -0.25 + d]}>
              <boxGeometry args={[2.215, 3.015, 0.012]} />
              <meshStandardMaterial color="#cdbb92" />
            </mesh>
          ))}
          <Plane map={texs.page} w={2.2} h={3.0} position={[0, 0, 0.256]} />
          {scanP >= 0 && scanP < 1 ? (
            <>
              <mesh position={[0, scanY, 0.3]}>
                <boxGeometry args={[2.5, 0.06, 0.06]} />
                <meshBasicMaterial color={TEAL} toneMapped={false} />
              </mesh>
              <mesh position={[0, scanY + 0.25, 0.28]}>
                <planeGeometry args={[2.3, 0.5]} />
                <meshBasicMaterial color={TEAL} transparent opacity={0.28} toneMapped={false} />
              </mesh>
            </>
          ) : null}
        </group>
        {box > 0.01 ? (
          <group scale={box}>
            <mesh>
              <boxGeometry args={[2.8, 3.6, 1.1]} />
              <meshPhysicalMaterial color="#8ff6f4" transparent opacity={0.16} roughness={0.05} metalness={0} emissive={TEAL} emissiveIntensity={0.15} depthWrite={false} />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(2.8, 3.6, 1.1)]} />
              <lineBasicMaterial color={TEAL} toneMapped={false} />
            </lineSegments>
          </group>
        ) : null}
        {post > 0.01 ? (
          <group position={[0.5, 1.1 + postDrop * 2.5, 0.6]} rotation={[0, 0, -0.12 + Math.sin(t * 2) * 0.02]} scale={0.3 + 0.7 * clamp01(post)}>
            <mesh>
              <boxGeometry args={[1.15, 1.15, 0.02]} />
              <meshStandardMaterial color="#FFE45C" />
            </mesh>
            <Plane map={texs.postit} w={1.15} h={1.15} position={[0, 0, 0.012]} />
          </group>
        ) : null}
      </group>
      {brainIn > 0.01 ? (
        <group position={[x + 0.3, 2.8, 0.3]} scale={brainIn} rotation={[0.25, -0.6 + t * 0.6, 0]}>
          <GLB scene={a.brain} size={1.35} tweak={brainTint} />
        </group>
      ) : null}
      {pass > 0 && t < T.ventana - 0.1 ? <Plane map={texs["x" + Math.min(pass, 3)]} w={1.1} h={0.44} position={[x - 1.2, 2.45, 0.7]} scale={0.85 + 0.15 * springAt(t, passes[pass - 1], 12, 0.3)} /> : null}
      {box > 0.01 ? <Plane map={texs.ventana} w={2.5} h={0.5} position={[x, -1.55, 0.9]} scale={clamp01(box)} opacity={1 - ease(t, T.funcion - 0.35, 0.25)} /> : null}
    </group>
  );
};

// Bloque 3: grafo de atención (todas con todas) → n²
const Graph: React.FC<{ texs: Texs }> = ({ texs }) => {
  const { t } = useT();
  const vis = win(t, T.pero - 0.05, T.cuestan - 0.2, 0.35, 0.3);
  if (vis < 0.01) return null;
  const big = t >= T.duplicas;
  const n = big ? 12 : 6;
  const R = big ? 2.0 : 1.4;
  const pts = Array.from({ length: n }).map((_, i) => {
    const an = (i / n) * Math.PI * 2 + t * 0.25;
    return new THREE.Vector3(Math.cos(an) * R, 0.6 + Math.sin(an) * R, Math.sin(an * 2 + t) * 0.25);
  });
  const draw = big ? ease(t, T.duplicas + 0.3, 1.3) : ease(t, T.palabra, 1.4);
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
  const shown = Math.floor(pairs.length * draw);
  const pos = new Float32Array(Math.max(1, shown) * 6);
  pairs.slice(0, shown).forEach(([i, j], k) => {
    pos.set([pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z], k * 6);
  });
  const x4 = springAt(t, T.cuatro - 0.1, 10, 0.35);
  const pulse = 1 + Math.sin(t * 12) * 0.05;
  return (
    <group scale={vis}>
      {shown > 0 ? (
        <lineSegments key={n + "-" + shown + "-" + Math.round(t * 30)}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={shown * 2} array={pos} itemSize={3} />
          </bufferGeometry>
          <lineBasicMaterial color={big ? "#FFD0D6" : "#C8FFFD"} transparent opacity={0.85} toneMapped={false} />
        </lineSegments>
      ) : null}
      {pts.map((p, i) => {
        const s = big && i % 2 === 1 ? springAt(t, T.duplicas + i * 0.04, 10, 0.4) : springAt(t, T.pero + 0.1 + (big ? i / 2 : i) * 0.08, 10, 0.45);
        return (
          <mesh key={i} position={p} scale={Math.max(0.001, s) * 0.26 * (big ? 0.85 : 1)}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color={big ? "#FF6B7A" : TEAL} emissive={big ? "#801020" : "#065e60"} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        );
      })}
      {x4 > 0.01 ? <Plane map={texs.x4} w={1.7} h={1.0} position={[0, 0.6, 0.9]} scale={Math.max(0, x4) * pulse * 1.15} /> : null}
      <Plane map={big ? texs.pal12 : texs.pal6} w={2.2} h={0.44} position={[0, 2.3, 0.4]} opacity={ease(t, T.palabra, 0.3)} />
    </group>
  );
};

// GPU que se calienta + lluvia de monedas
const Money: React.FC<{ a: Assets }> = ({ a }) => {
  const { t } = useT();
  const vis = win(t, T.cuestan - 0.3, T.vale + 0.05, 0.35, 0.25);
  if (vis < 0.01) return null;
  const heat = 0.5 + 0.5 * Math.sin(t * 9);
  return (
    <group scale={vis}>
      <group position={[0, 0.7, 0]} rotation={[0.15, -0.7 + t * 0.45, 0.04]}>
        <GLB scene={a.servidor} size={2.5} />
      </group>
      <pointLight position={[0, 1.0, 1.4]} intensity={6 + heat * 10} distance={5} color="#ff5530" />
      <Card map={a.nvidia} w={1.2} h={0.23} opacity={ease(t, T.cuestan, 0.3)} position={[0, 2.3, 1.2]} bg="#111" scale={0.9 + 0.1 * springAt(t, T.cuestan, 9, 0.4)} />
      {Array.from({ length: 7 }).map((_, i) => {
        const t0 = T.cuestan + 0.2 + i * 0.15;
        if (t < t0) return null;
        const fall = ease(t, t0, 0.7, Easing.in(Easing.quad));
        const bounce = Math.max(0, Math.sin(clamp01((t - t0 - 0.7) / 0.35) * Math.PI)) * 0.25;
        const x = ((i * 37) % 7) * 0.45 - 1.35;
        return (
          <group key={i} position={[x, lerp(4.5, -1.3, fall) + bounce, 0.6 + (i % 3) * 0.3]} rotation={[0.3, i, 0]}>
            <GLB scene={a.monedas} size={0.9} />
          </group>
        );
      })}
    </group>
  );
};

// Bloque 4: ventana gigante con la biblioteca de un millón de tokens
const Giant: React.FC<{ a: Assets; texs: Texs }> = ({ a, texs }) => {
  const { t } = useT();
  const vis = win(t, T.vale - 0.05, T.porque + 0.05, 0.35, 0.25);
  if (vis < 0.01) return null;
  const g = lerp(1, 2.6, springAt(t, T.gigante - 0.1, 6, 0.5));
  const books = Math.max(0, springAt(t, T.vale + 0.1, 7, 0.5));
  const more = Math.max(0, springAt(t, T.millon - 0.2, 8, 0.45));
  const logos = ease(t, T.millon + 0.2, 0.4);
  return (
    <group scale={vis}>
      <group position={[0, 0.8, 0]} scale={g} rotation={[0.05, Math.sin(t * 0.5) * 0.2, 0]}>
        <mesh>
          <boxGeometry args={[2.8, 3.6, 1.6]} />
          <meshPhysicalMaterial color="#c9b5ff" transparent opacity={0.13} roughness={0.05} emissive="#8B7CFF" emissiveIntensity={0.15} depthWrite={false} />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(2.8, 3.6, 1.6)]} />
          <lineBasicMaterial color="#D9CEFF" toneMapped={false} />
        </lineSegments>
        {books > 0.01 ? (
          <group scale={books}>
            <group position={[0, 0.9, 0]}>
              <GLB scene={a.libros} size={2.6} />
            </group>
            <group position={[0, -0.5, 0.1]}>
              <GLB scene={a.libros} size={2.6} rotation={[0, Math.PI, 0]} />
            </group>
            {more > 0.01 ? (
              <group scale={more}>
                <group position={[0, 0.2, -0.4]}>
                  <GLB scene={a.libros} size={2.6} />
                </group>
                <group position={[0, -1.3, -0.3]}>
                  <GLB scene={a.libros} size={2.6} />
                </group>
              </group>
            ) : null}
          </group>
        ) : null}
      </group>
      {Array.from({ length: 8 }).map((_, i) => {
        const t0 = T.escapan - 0.1 + i * 0.09;
        if (t < t0) return null;
        const p = clamp01((t - t0) / 1.3);
        const dir = i % 2 ? 1 : -1;
        return (
          <mesh key={i} position={[dir * (1.5 + p * 3.5), 0.8 + (i % 4) * 0.8 - p * p * 6, 1.5 + p * 2]} rotation={[p * 6 * dir, p * 4, p * 3]}>
            <boxGeometry args={[0.55, 0.75, 0.15]} />
            <meshStandardMaterial color={["#B23A48", "#2F7BFF", "#E8B44A", "#3DDC84"][i % 4]} roughness={0.6} />
          </mesh>
        );
      })}
      <Plane map={texs.millon} w={4.2} h={0.84} position={[0.6, 4.5, 3]} scale={Math.max(0, springAt(t, T.millon - 0.1, 9, 0.4))} />
      <Card map={a.gemini} w={2.4} h={0.89} opacity={logos} position={[-2.0, 3.7, 2.5]} rotation={[0, 0.3, 0.06]} scale={1.0 + Math.sin(t * 2) * 0.03} />
      <Card map={a.claude} w={2.6} h={0.56} bg="#F4EEE6" opacity={ease(t, T.millon + 0.45, 0.4)} position={[1.9, -2.6, 2.5]} rotation={[0, -0.3, -0.05]} scale={1.0 + Math.cos(t * 2) * 0.03} />
    </group>
  );
};

// Bloque 5: fila de fichas, focos en los extremos, el medio se pierde
const NT = 13;
const LostMiddle: React.FC<{ a: Assets; texs: Texs }> = ({ a, texs }) => {
  const { t } = useT();
  const vis = win(t, T.porque - 0.05, T.abre + 0.05, 0.35, 0.3);
  if (vis < 0.01) return null;
  const cards = win(t, T.stanford - 0.4, T.fijan + 0.2, 0.4, 0.3);
  const bars = ease(t, T.fijan, 0.8);
  const spotA = ease(t, T.principio1 - 0.1, 0.25);
  const spotB = ease(t, T.final0 - 0.1, 0.25);
  const lost = ease(t, T.medio0, 0.6);
  const lupa = win(t, T.perdido - 0.3, T.importante + 0.1, 0.4, 0.3);
  const move = ease(t, T.ponlo + 0.1, 0.8, Easing.inOut(Easing.cubic));
  const move2 = ease(t, T.final1 - 0.2, 0.8, Easing.inOut(Easing.cubic));
  const gold = ease(t, T.importante, 0.3);
  const xs = (i: number) => (i - (NT - 1) / 2) * 0.42;
  const att = (i: number) => {
    const u = (i - (NT - 1) / 2) / ((NT - 1) / 2);
    return 0.25 + 2.1 * Math.pow(Math.abs(u), 2.2);
  };
  const GI = 6;
  const GI2 = 4;
  return (
    <group scale={vis} position={[0, -0.4, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.32, 0]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#173646" roughness={0.9} transparent opacity={0.85} />
      </mesh>
      {Array.from({ length: NT }).map((_, i) => {
        const mid = Math.abs(i - (NT - 1) / 2) <= 3;
        const enter = Math.max(0.001, springAt(t, T.porque + 0.05 + i * 0.05, 10, 0.45));
        const isG = i === GI;
        const isG2 = i === GI2;
        let x = xs(i);
        let y = 0;
        let z = 0;
        if (isG) {
          x = lerp(xs(i), xs(0) - 0.45, move);
          y = Math.sin(move * Math.PI) * 1.6;
          z = 0.6 * move;
        }
        if (isG2) {
          x = lerp(xs(i), xs(NT - 1) + 0.45, move2);
          y = Math.sin(move2 * Math.PI) * 1.6;
          z = 0.6 * move2;
        }
        const special = isG || isG2;
        const dim = mid && !special ? lost : special ? lost * (1 - gold) : 0;
        const sink = mid && !special ? lost * 0.15 : 0;
        const col = special ? new THREE.Color("#F1F6FA").lerp(new THREE.Color(GOLD), gold) : new THREE.Color("#F1F6FA").lerp(new THREE.Color("#2B4456"), dim);
        const h = att(i) * bars;
        return (
          <group key={i}>
            <mesh position={[x, y - sink, z]} scale={enter}>
              <boxGeometry args={[0.36, 0.36, 0.36]} />
              <meshStandardMaterial color={col} emissive={special ? GOLD : "#000000"} emissiveIntensity={special ? gold * 0.5 : 0} roughness={0.4} transparent opacity={1 - dim * 0.55} />
            </mesh>
            {h > 0.02 ? (
              <mesh position={[xs(i), 0.3 + h / 2 + 0.05, -0.6]}>
                <boxGeometry args={[0.26, h, 0.1]} />
                <meshStandardMaterial color={mid ? new THREE.Color(TEAL).lerp(new THREE.Color("#2B4456"), lost) : new THREE.Color(TEAL)} emissive={TEAL} emissiveIntensity={mid ? 0.3 * (1 - lost) : 0.5} />
              </mesh>
            ) : null}
          </group>
        );
      })}
      {[
        { x: xs(0) + 0.35, s: spotA },
        { x: xs(NT - 1) - 0.35, s: spotB },
      ].map((f, k) =>
        f.s > 0.01 ? (
          <group key={k}>
            <mesh position={[f.x, 2.2, 0]}>
              <coneGeometry args={[1.0, 5, 32, 1, true]} />
              <meshBasicMaterial color="#FFF2C2" transparent opacity={0.24 * f.s} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
            </mesh>
            <spotLight position={[f.x, 5, 1]} angle={0.4} penumbra={0.6} intensity={60 * f.s} distance={12} color="#FFF0C8" />
            <mesh position={[f.x, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.0, 40]} />
              <meshBasicMaterial color="#FFF2C2" transparent opacity={0.22 * f.s} toneMapped={false} />
            </mesh>
          </group>
        ) : null,
      )}
      {lost > 0.01
        ? Array.from({ length: 6 }).map((_, k) => (
            <mesh key={k} position={[(k - 2.5) * 0.55 + Math.sin(t * 0.8 + k) * 0.2, 0.3 + (k % 2) * 0.3, 0.5]}>
              <sphereGeometry args={[0.7, 16, 12]} />
              <meshBasicMaterial color="#9fb4c4" transparent opacity={0.13 * lost} depthWrite={false} />
            </mesh>
          ))
        : null}
      {lupa > 0.01 ? (
        <group position={[Math.sin((t - T.perdido) * 2.4) * 1.1, 1.3 + Math.cos(t * 3) * 0.1, 1.2]} rotation={[0.3, 0, -0.5]} scale={lupa}>
          <GLB scene={a.lupa} size={1.8} />
        </group>
      ) : null}
      <Card map={a.stanford} w={0.85} h={1.3} opacity={cards} position={[-0.95, 2.1, 1.0]} rotation={[0, 0.25, 0.05]} scale={Math.max(0.001, 0.6 + 0.4 * springAt(t, T.stanford - 0.3, 9, 0.45))} />
      <Card map={a.paper} w={1.85} h={2.26} opacity={cards} position={[0.95, 2.1, 0.8]} rotation={[0, -0.2, -0.04]} scale={Math.max(0.001, 0.6 + 0.4 * springAt(t, T.stanford, 9, 0.45))} />
      {cards > 0.01 ? (
        <group position={[-0.95, 3.05, 1.4]} rotation={[0.25, 0.3, -0.15]} scale={cards * 0.8}>
          <GLB scene={a.birrete} size={1.0} />
        </group>
      ) : null}
      <Plane map={texs.inicio} w={1.3} h={0.33} position={[-1.25, 2.85, 0.6]} opacity={spotA * (1 - ease(t, T.perdido - 0.35, 0.25))} />
      <Plane map={texs.fin} w={1.3} h={0.33} position={[1.25, 2.85, 0.6]} opacity={spotB * (1 - ease(t, T.perdido - 0.35, 0.25))} />
      <Plane map={texs.perdido} w={2.5} h={0.5} position={[0.3, 2.7, 1.0]} opacity={win(t, T.perdido - 0.1, T.ponlo - 0.1, 0.25, 0.25)} scale={0.8 + 0.2 * springAt(t, T.perdido - 0.1, 10, 0.4)} />
    </group>
  );
};

// comentarios al final
const Outro3D: React.FC<{ texs: Texs }> = ({ texs }) => {
  const { t } = useT();
  const v = win(t, T.sabias - 0.1, T.sigueme, 0.3, 0.3);
  if (v < 0.01) return null;
  return (
    <group>
      <Plane map={texs.c1} w={1.8} h={0.54} position={[1.1, 2.15 + Math.sin(t * 2) * 0.05, 0.9]} rotation={[0, -0.3, 0.05]} scale={v * Math.max(0.001, springAt(t, T.sabias + 0.3, 9, 0.45))} />
      <Plane map={texs.c2} w={1.8} h={0.54} position={[-0.6, 1.5 + Math.cos(t * 2) * 0.05, 1.0]} rotation={[0, 0.3, -0.05]} scale={v * Math.max(0.001, springAt(t, T.comentarios - 0.3, 9, 0.45))} />
    </group>
  );
};

// polvo de luz que flota siempre
const Dust: React.FC = () => {
  const { t } = useT();
  return (
    <group>
      {Array.from({ length: 26 }).map((_, i) => {
        const r = (k: number) => Math.abs((Math.sin(i * 91.7 + k * 13.1) * 43758.5453) % 1);
        const x = r(1) * 10 - 5;
        const y = ((r(2) * 10 + t * (0.15 + r(3) * 0.2)) % 10) - 4;
        const z = -2 - r(4) * 4;
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.03 + r(5) * 0.04, 8, 6]} />
            <meshBasicMaterial color={i % 3 ? "#ffffff" : TEAL} transparent opacity={0.5} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const World: React.FC<{ a: Assets; texs: Texs }> = ({ a, texs }) => (
  <>
    <CamRig />
    <ambientLight intensity={0.6} color="#fff0e0" />
    <hemisphereLight args={["#ffe8cc", "#20304a", 0.9]} />
    <directionalLight position={[-3, 5, 6]} intensity={2.6} color="#fff4e6" />
    <directionalLight position={[4, 1, -4]} intensity={1.8} color="#40e0e4" />
    <pointLight position={[2, 2, 4]} intensity={6} distance={14} color="#ffb070" />
    <Dust />
    <PhoneScene a={a} texs={texs} />
    <Forget texs={texs} />
    <Bubbles texs={texs} />
    <BlockScene a={a} texs={texs} />
    <Graph texs={texs} />
    <Money a={a} />
    <Giant a={a} texs={texs} />
    <LostMiddle a={a} texs={texs} />
    <Outro3D texs={texs} />
  </>
);

// ---------- fondo que cambia por bloque ----------
const BGS = [
  { a: "#0F1B3D", b: "#2C2A6E", glow: "#3A6BFF" }, // gancho: noche azul
  { a: "#3B2414", b: "#C9773A", glow: "#FFC27A" }, // retraso 1: papel ámbar
  { a: "#3A0A18", b: "#A3203A", glow: "#FF5C6C" }, // re-gancho: rojo
  { a: "#1A1240", b: "#5B3FB0", glow: "#B9A6FF" }, // retraso 2: violeta
  { a: "#071F2B", b: "#0F5A66", glow: "#14D3D6" }, // respuesta: escenario turquesa
  { a: "#1B1035", b: "#C25E7A", glow: "#FFB547" }, // cierre
];
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
const Backdrop: React.FC = () => {
  const { t, frame } = useT();
  const idx = CUTS.reduce((acc, c, i) => (t >= c ? i + 1 : acc), 0);
  const prev = Math.max(0, idx - 1);
  const p = idx === 0 ? 1 : ease(t, CUTS[idx - 1], 0.45);
  const layer = (k: number, op: number) => {
    const g = BGS[k];
    return (
      <AbsoluteFill key={k} style={{ opacity: op, background: `radial-gradient(ellipse at 50% 30%, ${g.b}, ${g.a} 75%)` }}>
        {[0, 1, 2, 3].map((j) => (
          <div key={j} style={{ position: "absolute", left: 540 + Math.sin(t * 0.3 + j * 1.7) * 380 - 300, top: 200 + j * 400 + Math.cos(t * 0.25 + j) * 120, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle, ${j % 2 ? g.glow : g.b}77, transparent 70%)` }} />
        ))}
        <div style={{ position: "absolute", left: -540, right: -540, top: 1180, height: 900, transform: "perspective(600px) rotateX(62deg)", transformOrigin: "50% 0%", backgroundImage: `linear-gradient(${g.glow}38 2px, transparent 2px), linear-gradient(90deg, ${g.glow}38 2px, transparent 2px)`, backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 60) % 90}px`, opacity: 0.75, WebkitMaskImage: "linear-gradient(transparent, black 30%, black 70%, transparent)" }} />
      </AbsoluteFill>
    );
  };
  return (
    <>
      {layer(prev, 1)}
      {idx !== prev ? layer(idx, p) : null}
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(frame * 37) % 240}px ${(frame * 53) % 240}px`, opacity: 0.16, mixBlendMode: "overlay" }} />
    </>
  );
};

// ---------- mascota 2D con capa, a un lado ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" },
  { at: T.olvidan, g: "shrug" },
  { at: T.como, g: "explain" },
  { at: T.bloque, g: "point" },
  { at: T.ventana, g: "explain" },
  { at: T.funcion, g: "point" },
  { at: T.pero, g: "cheer" },
  { at: T.palabra, g: "explain" },
  { at: T.cuatro, g: "point" },
  { at: T.cuestan, g: "shrug" },
  { at: T.vale, g: "explain" },
  { at: T.escapan, g: "shrug" },
  { at: T.porque, g: "explain" },
  { at: T.fijan, g: "point" },
  { at: T.pierde, g: "shrug" },
  { at: T.importante, g: "point" },
  { at: T.abre, g: "cheer" },
  { at: T.sabias, g: "explain" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MASCOT_IN = 1.5; // nunca en los primeros fotogramas: entra cuando el gancho ya está en pantalla
const SideMascot: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.5;
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  const idx = SIDES.reduce((acc, x, i) => (t >= x.at ? i : acc), 0);
  const cur = SIDES[idx];
  const next = SIDES[idx + 1];
  const pin = sp(idx === 0 ? MASCOT_IN : cur.at + 0.12, 190, 13);
  const pout = next ? ease(t, next.at - 0.2, 0.2, Easing.in(Easing.cubic)) : 0;
  const vis = t < MASCOT_IN ? 0 : pin * (1 - pout);
  const R = cur.side === "R";
  const restX = R ? 1080 - 125 : 125;
  const offX = R ? 1080 + 300 : -300;
  const cx = offX + (restX - offX) * vis;
  const base = 1600 + Math.sin(t * 3.1) * 7;
  const hops = [T.olvidan, T.bestia, T.cuatro, T.pierde, T.abre];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 46 : acc), 0);
  const lean = (R ? -1 : 1) * (6 + Math.sin(t * 2.2) * 2.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 3), aura: 0.5, look: [0.6, -0.4], viento: 0.9, ...GEST[gestAt(t)](t) });
  });
  return (
    <>
      <div style={{ position: "absolute", left: cx - 150, top: base - 36, width: 300, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,10,20,0.55), transparent 70%)", opacity: vis }} />
      <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: cx - W / 2, top: base - H + 10 - hop, transform: `rotate(${lean}deg) scaleX(${R ? -1 : 1})`, transformOrigin: "50% 100%", opacity: vis > 0.001 ? 1 : 0 }} />
    </>
  );
};

// ---------- subtítulos en caja, palabra clave resaltada ----------
const KEY = new Set(["recuerda", "nada", "olvidan", "entero", "bloque", "cero", "ventana", "contexto", "memoria", "principio", "bestia", "todas", "cuatro", "fortuna", "gigante", "millón", "tokens", "escapan", "igual", "stanford", "final", "medio", "pierde", "perdido", "importante", "nuevo", "comentarios"].map(norm));
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.14 || cur.map((x) => x.w).join(" ").length + w.w.length > 15 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.05);
  if (i < 0 || t > T.sigueme - 0.3) return null;
  const c = chunks[i];
  const pop = 0.85 + 0.15 * ease(t, c[0].start - 0.08, 0.14);
  const cx = 540 - sideShift(t) * 140; // se apartan de la mascota
  return (
    <Abs style={{ top: 1400, left: cx - 400, width: 800, display: "flex", justifyContent: "center", transform: `scale(${pop}) rotate(-1.5deg)` }}>
      <div style={{ display: "flex", gap: 10, background: "#FFF8E6", border: "5px solid #0E1320", borderRadius: 18, boxShadow: "6px 7px 0 #0E1320", padding: "6px 14px" }}>
        {c.map((w, k) => {
          const said = t >= w.start - 0.03;
          const key = KEY.has(norm(w.w));
          const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
          return (
            <span key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, letterSpacing: -1.5, color: said ? INK : "#9a9488", background: said && key ? TEAL : "transparent", borderRadius: 10, padding: "0 8px", whiteSpace: "nowrap" }}>
              {txt}
            </span>
          );
        })}
      </div>
    </Abs>
  );
};

const Brand: React.FC = () => (
  <Abs style={{ top: 175, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff", letterSpacing: 2, background: "rgba(14,19,32,0.55)", border: `2px solid ${TEAL}88`, borderRadius: 40, padding: "6px 22px" }}>noticiasde.ia</div>
  </Abs>
);

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < T.sigueme - 0.2) return null;
  return (
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.8) translateX(110px)", transformOrigin: "50% 25%" }}>
      <FollowPhone tIn={T.sigueme - 0.1} tTap={T.sigueme + 1.2} top={420} />
    </Abs>
  );
};

export const VentanaReel: React.FC = () => {
  const { t } = useT();
  const fonts = useFonts();
  const iphone = useGLB(IPHONE);
  const brain = useGLB("modelos3d/ventana/brain.glb");
  const libros = useGLB("modelos3d/ventana/libros.glb");
  const lupa = useGLB("modelos3d/ventana/lupa.glb");
  const monedas = useGLB("modelos3d/ventana/monedas.glb");
  const servidor = useGLB("modelos3d/ventana/servidor.glb");
  const birrete = useGLB("modelos3d/ventana/birrete.glb");
  const stanford = useTex("refs/ventana/stanford.png");
  const paper = useTex("refs/ventana/paper_arxiv.png");
  const gemini = useTex("refs/ventana/gemini.png");
  const claude = useTex("refs/ventana/claude.png");
  const nvidia = useTex("refs/ventana/nvidia.png");
  const texs = useMemo(() => {
    if (!fonts) return null;
    const o: Texs = {
      chat: chatTex(false),
      chatNew: chatTex(true),
      page: pageTex(),
      postit: postitTex(),
      ventana: labelTex("VENTANA DE CONTEXTO", TEAL, INK, 1000, 200, 76),
      x1: labelTex("LECTURA 1", "#fff", INK, 900, 180, 80),
      x2: labelTex("LECTURA 2", "#fff", INK, 900, 180, 80),
      x3: labelTex("LECTURA 3", GOLD, INK, 900, 180, 80),
      x4: labelTex("× 4", RED, "#fff", 600, 360, 230),
      pal6: labelTex("6 palabras", "#fff", INK, 900, 180, 86),
      pal12: labelTex("12 palabras", "#FFD0D5", INK, 900, 180, 86),
      millon: labelTex("1.000.000 tokens", "#E9E2FF", INK, 1000, 200, 100),
      inicio: labelTex("PRINCIPIO", GOLD, INK, 800, 200, 92),
      fin: labelTex("FINAL", GOLD, INK, 800, 200, 92),
      perdido: labelTex("¿PERDIDO EN EL MEDIO?", "#fff", INK, 1100, 220, 84),
      c1: labelTex("¡Ni idea!", "#fff", INK, 800, 240, 110),
      c2: labelTex("Yo sí", TEAL, INK, 800, 240, 110),
    };
    MSGS.forEach((m, i) => (o["b" + i] = bubbleTex(m)));
    return o;
  }, [fonts]);
  const ready = texs && iphone && brain && libros && lupa && monedas && servidor && birrete && stanford && paper && gemini && claude && nvidia;
  const a = ready ? ({ iphone, brain, libros, lupa, monedas, servidor, birrete, stanford, paper, gemini, claude, nvidia } as Assets) : null;
  const fadeOut = clamp01((DURATION + 0.3 - t) / 0.4);
  const flash = CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.06) / 0.14), 0);
  const dimOutro = ease(t, T.sigueme - 0.2, 0.4) * 0.45;
  return (
    <AbsoluteFill style={{ background: "#0F1B3D", overflow: "hidden" }}>
      <Backdrop />
      {a && texs ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 8], fov: 40 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World a={a} texs={texs} />
        </ThreeCanvas>
      ) : null}
      {dimOutro > 0 ? <AbsoluteFill style={{ background: `rgba(10,8,25,${dimOutro})` }} /> : null}
      <Brand />
      <Outro />
      <SideMascot />
      <Captions />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(5,8,20,0.55))", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.14})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/ventana.wav")} />
    </AbsoluteFill>
  );
};
