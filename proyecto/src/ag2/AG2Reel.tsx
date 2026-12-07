// Vídeo: "AlphaGenome 2: una letra de tu ADN" (2026-11-23). ~58 s, voz Marcos (multilingual_v2 cañero).
// FORMATO DE REFERENCIA (Adnan, reels de @speedy_devv Df7XLnBjv7C, DfzVd7dMpGl, Dfxq5lOJOvc, DfFfNi8MGkS):
// ilustración 3D a pantalla completa sobre negro, cámara que no para, analogía (cuerpo = ciudad, célula = edificio),
// etiquetas técnicas finas con línea guía, subtítulos ARRIBA palabra a palabra con la palabra clave en caja de
// selección, y el presentador abajo en el centro gesticulando (aquí la mascota del canal).
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, SANS, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../ag2.timing.json";
import envJson from "../ag2.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration + 2.6;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  letra0: A("letra", 0),
  romperte: A("romperte"),
  intestino0: A("intestino", 0),
  para: A("para", 0),
  ciudad: A("ciudad"),
  cada: A("cada", 0),
  edificio0: A("edificio", 0),
  libro: A("libro"),
  adn1: A("adn", 1),
  tresmil: A("3.000"),
  pero0: A("pero", 0),
  paginas: A("páginas"),
  ahora0: A("ahora", 0),
  letra1: A("letra", 1),
  neurona: A("neurona"),
  nada0: A("nada", 0),
  defensa: A("defensa"),
  enciende: A("enciende"),
  bestia: A("bestia"),
  hasta0: A("hasta", 0),
  media: A("media"),
  diferencia: A("diferencia"),
  hasta1: A("hasta", 1),
  alpha: A("alphagenome"),
  google: A("google"),
  millon: A("millón"),
  dices: A("dices"),
  ha: A("ha"),
  cien: A("100"),
  predice: A("predice"),
  probaron: A("probaron"),
  culpable: A("culpable"),
  dispara: A("dispara"),
  macrofagos: A("macrófagos"),
  resto: A("resto"),
  encuentra: A("encuentra"),
  doble: A("doble"),
  anterior: A("anterior"),
  ojo: A("ojo"),
  investigar: A("investigar"),
  diagnosticar: A("diagnosticar"),
  noimporta: A("no", 3),
  quien: A("quién"),
  sigueme: A("sígueme"),
};

// paleta del formato: negro profundo + neones finos
const BG = "#05070B";
const COL = { A: "#3DDC97", C: "#4DA3FF", G: "#FFB547", T: "#B57BFF" } as Record<string, string>;
const RED = "#FF3B5C";
const TEAL = "#14D3D6";
const PURPLE = "#9B6BFF";
const GREEN = "#3DDC97";
const AMBER = "#FFB547";
const BLUE = "#4DA3FF";

// ---------- escenas (cortes como en la referencia) ----------
type SceneId = "helix" | "city" | "strip" | "mut" | "avg" | "model" | "train" | "ibd" | "bench" | "lab" | "moral" | "cta";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "helix", at: 0 },
  { id: "city", at: T.para - 0.05 },
  { id: "strip", at: T.adn1 - 0.1 },
  { id: "mut", at: T.ahora0 - 0.05 },
  { id: "avg", at: T.hasta0 - 0.05 },
  { id: "model", at: T.hasta1 - 0.05 },
  { id: "train", at: T.ha - 0.05 },
  { id: "ibd", at: T.probaron - 0.1 },
  { id: "bench", at: T.encuentra - 0.1 },
  { id: "lab", at: T.ojo - 0.1 },
  { id: "moral", at: T.noimporta - 0.08 },
  { id: "cta", at: T.sigueme - 0.05 },
];
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const CUTS = SCENES.slice(1).map((s) => s.at);

const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.6)));

// ---------- texturas dibujadas ----------
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts ag2"));
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 80px Inter"),
      document.fonts.load("600 80px Inter"),
      document.fonts.load("500 80px Inter"),
      document.fonts.load("800 80px 'JetBrains Mono'"),
    ]).then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  draw(c);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};

// etiqueta técnica estilo referencia: MAYÚSCULAS espaciadas + línea fina de detalle
const techTex = (l1: string, l2?: string, color = "#FFFFFF") =>
  canvasTex(1024, 256, (c) => {
    c.textBaseline = "top";
    c.fillStyle = color;
    c.font = "800 62px Inter";
    (c as any).letterSpacing = "10px";
    c.shadowColor = "rgba(0,0,0,0.9)";
    c.shadowBlur = 16;
    c.fillText(l1, 8, 20);
    if (l2) {
      (c as any).letterSpacing = "2px";
      c.font = "500 50px Inter";
      c.fillStyle = "rgba(220,228,240,0.72)";
      c.fillText(l2, 8, 112);
    }
  });

const letterTex = (L: string, col: string, bad = false) =>
  canvasTex(256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, bad ? "#4A0E1A" : "#141A24");
    g.addColorStop(1, bad ? "#26060D" : "#0A0D13");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = col;
    c.lineWidth = 10;
    c.strokeRect(14, 14, 228, 228);
    c.fillStyle = col;
    c.font = "800 170px 'JetBrains Mono'";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = col;
    c.shadowBlur = 30;
    c.fillText(L, 128, 140);
  });

const windowsTex = (col: string, seed: number, lit = 0.55) =>
  canvasTex(256, 512, (c) => {
    c.fillStyle = "#0B0F18";
    c.fillRect(0, 0, 256, 512);
    let s = seed * 9301 + 49297;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 8; x++) {
        const on = rnd() < lit;
        c.fillStyle = on ? col : "rgba(255,255,255,0.06)";
        c.globalAlpha = on ? 0.55 + rnd() * 0.45 : 1;
        c.fillRect(10 + x * 30, 12 + y * 31, 20, 20);
      }
    c.globalAlpha = 1;
  });

const floorTex = () => {
  const tx = canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#070A10";
    c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = "rgba(77,163,255,0.16)";
    c.lineWidth = 2;
    for (let i = 0; i <= 16; i++) {
      c.beginPath();
      c.moveTo(i * 64, 0);
      c.lineTo(i * 64, 1024);
      c.stroke();
      c.beginPath();
      c.moveTo(0, i * 64);
      c.lineTo(1024, i * 64);
      c.stroke();
    }
    c.fillStyle = "rgba(77,163,255,0.28)";
    for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) c.fillRect(i * 64 - 3, j * 64 - 3, 6, 6);
  });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(8, 8);
  return tx;
};

const googlePath = "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z";

const modelFaceTex = () =>
  canvasTex(1024, 1024, (c) => {
    const g = c.createRadialGradient(512, 420, 40, 512, 512, 700);
    g.addColorStop(0, "#1B2C4A");
    g.addColorStop(1, "#070B14");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = "rgba(77,163,255,0.5)";
    c.lineWidth = 6;
    c.strokeRect(24, 24, 976, 976);
    // logo de Google (simple-icons) en blanco
    c.save();
    c.translate(512 - 90, 250);
    c.scale(7.5, 7.5);
    c.fillStyle = "#FFFFFF";
    c.fill(new Path2D(googlePath));
    c.restore();
    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.font = "800 104px Inter";
    c.fillText("AlphaGenome", 512, 600);
    c.font = "800 210px Inter";
    c.fillStyle = TEAL;
    c.shadowColor = TEAL;
    c.shadowBlur = 40;
    c.fillText("2", 512, 820);
    c.shadowBlur = 0;
    c.font = "600 52px Inter";
    c.fillStyle = "rgba(220,228,240,0.8)";
    c.fillText("Google DeepMind", 512, 920);
  });

const selectorTex = (k: number) =>
  canvasTex(1024, 512, (c) => {
    c.fillStyle = "rgba(10,14,22,0.92)";
    c.beginPath();
    (c as any).roundRect(8, 8, 1008, 496, 40);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.18)";
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = "rgba(220,228,240,0.7)";
    c.font = "600 46px Inter";
    (c as any).letterSpacing = "6px";
    c.fillText("CÉLULA", 60, 100);
    (c as any).letterSpacing = "0px";
    const opts = [
      ["Neurona", PURPLE],
      ["Hígado", AMBER],
      ["Macrófago · intestino", GREEN],
    ];
    opts.forEach(([name, col], i) => {
      const y = 150 + i * 112;
      const on = i === k;
      c.fillStyle = on ? (col as string) + "33" : "rgba(255,255,255,0.04)";
      c.beginPath();
      (c as any).roundRect(50, y, 924, 92, 24);
      c.fill();
      if (on) {
        c.strokeStyle = col as string;
        c.lineWidth = 5;
        c.stroke();
      }
      c.fillStyle = col as string;
      c.beginPath();
      c.arc(100, y + 46, 16, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = on ? "#FFFFFF" : "rgba(255,255,255,0.5)";
      c.font = (on ? "800" : "600") + " 54px Inter";
      c.fillText(name as string, 140, y + 66);
    });
  });

const stampTex = (txt: string, col: string, strike = false) =>
  canvasTex(1024, 256, (c) => {
    c.strokeStyle = col;
    c.lineWidth = 14;
    c.beginPath();
    (c as any).roundRect(20, 20, 984, 216, 30);
    c.stroke();
    c.fillStyle = col;
    c.font = "800 82px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    (c as any).letterSpacing = "4px";
    c.fillText(txt, 512, 134);
    if (strike) {
      c.lineWidth = 16;
      c.beginPath();
      c.moveTo(60, 200);
      c.lineTo(964, 60);
      c.stroke();
    }
  });

const pctTex = (txt: string, col: string) =>
  canvasTex(512, 256, (c) => {
    c.fillStyle = col;
    c.font = "800 170px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = col;
    c.shadowBlur = 30;
    c.fillText(txt, 256, 134);
  });

const microTex = (img: HTMLImageElement) =>
  canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, 1024, 1024);
    c.save();
    c.beginPath();
    c.arc(512, 512, 470, 0, Math.PI * 2);
    c.clip();
    const s = Math.max(940 / img.width, 940 / img.height) * 1.25;
    c.drawImage(img, 512 - (img.width * s) / 2 + 60, 512 - (img.height * s) / 2, img.width * s, img.height * s);
    const v = c.createRadialGradient(512, 512, 300, 512, 512, 480);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.85)");
    c.fillStyle = v;
    c.fillRect(0, 0, 1024, 1024);
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.65)";
    c.lineWidth = 10;
    c.beginPath();
    c.arc(512, 512, 474, 0, Math.PI * 2);
    c.stroke();
  });

type Texs = ReturnType<typeof buildTexs>;
const buildTexs = (micro: HTMLImageElement) => {
  const letters: Record<string, THREE.Texture> = {};
  "ACGT".split("").forEach((L) => (letters[L] = letterTex(L, COL[L])));
  return {
    letters,
    bad: letterTex("A", RED, true),
    floor: floorTex(),
    win: {
      neurona: windowsTex(PURPLE, 1),
      macro: windowsTex(GREEN, 2),
      higado: windowsTex(AMBER, 3),
      musculo: windowsTex(BLUE, 4),
      piel: windowsTex("#FF8FB1", 5),
      gris: windowsTex("#7C8594", 6, 0.4),
      alarma: windowsTex(RED, 7, 0.8),
    },
    lbl: {
      letra: techTex("1 LETRA", "una variante de tu ADN"),
      intestino: techTex("INTESTINO", "células de defensa", RED),
      neurona: techTex("NEURONA", "célula del cerebro", "#D9C7FF"),
      macro: techTex("MACRÓFAGO", "defensa del intestino", "#C6F5DE"),
      higado: techTex("HÍGADO", "célula hepática", "#FFE3B5"),
      musculo: techTex("MÚSCULO", "fibra muscular", "#CFE4FF"),
      libro: techTex("ADN", "el mismo libro en cada célula"),
      tresmil: techTex("3.000 MILLONES", "de letras"),
      sinCambios: techTex("SIN CAMBIOS", "neurona", GREEN),
      interruptor: techTex("INTERRUPTOR", "encendido de más", RED),
      media: techTex("MEDIA DEL TEJIDO", "lo que veía la IA hasta ahora", "#C9D1DD"),
      millon: techTex("1.000.000 LETRAS", "de ADN de entrada"),
      cien: techTex("+100 MILLONES", "de células para aprender"),
      prediccion: techTex("PREDICCIÓN", "qué hace la letra aquí", TEAL),
      culpable: techTex("LETRA CULPABLE", "inflamación intestinal", RED),
      ets2: techTex("GEN ETS2", "disparado en macrófagos", RED),
      resto: techTex("RESTO DE CÉLULAS", "sin efecto", "#C9D1DD"),
      antes: techTex("MODELO ANTERIOR", "variantes causales", "#C9D1DD"),
      ag2: techTex("ALPHAGENOME 2", "variantes causales", TEAL),
      quien: techTex("¿QUIÉN LA LEE?", "", AMBER),
    },
    model: modelFaceTex(),
    sel: [selectorTex(0), selectorTex(1), selectorTex(2)],
    investigar: stampTex("SOLO INVESTIGACIÓN", GREEN),
    diagnostico: stampTex("DIAGNÓSTICO", RED, true),
    p16: pctTex("16%", "#C9D1DD"),
    p30: pctTex("30%", TEAL),
    x2: pctTex("×2", AMBER),
    micro: microTex(micro),
  };
};

// ---------- piezas 3D ----------
const Label: React.FC<{ tex: THREE.Texture; at: [number, number, number]; anchor?: [number, number, number]; w?: number; o: number }> = ({ tex, at, anchor, w = 2.1, o }) => {
  const line = useMemo(() => {
    if (!anchor) return null;
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] - w * 0.48, at[1] + w * 0.08, at[2])]);
    return g;
  }, [anchor, at, w]);
  if (o <= 0.01) return null;
  return (
    <group>
      <sprite position={at} scale={[w, w / 4, 1]}>
        <spriteMaterial map={tex} transparent opacity={o} depthTest={false} />
      </sprite>
      {line ? (
        // @ts-ignore
        <line geometry={line} renderOrder={5}>
          <lineBasicMaterial color="#ffffff" transparent opacity={o * 0.55} depthTest={false} />
        </line>
      ) : null}
      {anchor ? (
        <mesh position={anchor} renderOrder={6}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={o} depthTest={false} />
        </mesh>
      ) : null}
    </group>
  );
};

const Glow: React.FC<{ color: string; pos: [number, number, number]; size: number; o: number }> = ({ color, pos, size, o }) => {
  const tex = useMemo(
    () =>
      canvasTex(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.25, "rgba(255,255,255,0.45)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
    [],
  );
  if (o <= 0.01) return null;
  return (
    <sprite position={pos} scale={[size, size, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
};

// doble hélice: dos hebras de esferas + peldaños de colores (A/C/G/T)
const SEQ = "GATTACAGCTAGCCATGCGTAACGTTAGCATCGGATCCTAGG";
const Helix: React.FC<{ t: number; mutAt?: number; len?: number; spin?: number; mutIdx?: number }> = ({ t, mutAt = 1e9, len = 28, spin = 0.5, mutIdx = 14 }) => {
  const rungs = [];
  const mut = outc(t, mutAt, 0.35);
  for (let i = 0; i < len; i++) {
    const y = (i - len / 2) * 0.34;
    const a = i * 0.55 + t * spin;
    const r = 0.95;
    const p1: [number, number, number] = [Math.cos(a) * r, y, Math.sin(a) * r];
    const p2: [number, number, number] = [-Math.cos(a) * r, y, -Math.sin(a) * r];
    const L = SEQ[i % SEQ.length];
    const isMut = i === mutIdx;
    const col = isMut && mut > 0.5 ? RED : COL[L];
    const mid = [(p1[0] + p2[0]) / 2, y, (p1[2] + p2[2]) / 2];
    rungs.push(
      <group key={i}>
        <mesh position={p1}>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#C9D6EA" emissive="#2A3E66" roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={p2}>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#C9D6EA" emissive="#2A3E66" roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={mid as any} rotation={[0, -a, Math.PI / 2]} scale={isMut ? [1 + mut * 0.6, 1, 1 + mut * 0.6] : [1, 1, 1]}>
          <cylinderGeometry args={[0.05, 0.05, 2 * r, 10]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={isMut ? 0.6 + mut * 1.6 : 0.55} roughness={0.4} />
        </mesh>
        {isMut && mut > 0.01 ? <Glow color={RED} pos={mid as any} size={1.8 * mut + Math.sin(t * 12) * 0.1} o={0.8 * mut} /> : null}
      </group>,
    );
  }
  return <group>{rungs}</group>;
};

const Building: React.FC<{ pos: [number, number, number]; h: number; w?: number; tex: THREE.Texture; col: string; glow?: number; o?: number; pop?: number }> = ({ pos, h, w = 1.2, tex, col, glow = 0.15, o = 1, pop = 1 }) => {
  if (pop <= 0.001) return null;
  const hh = h * pop;
  return (
    <group position={pos}>
      <mesh position={[0, hh / 2, 0]}>
        <boxGeometry args={[w, hh, w]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.9} color="#ffffff" roughness={0.6} transparent={o < 1} opacity={o} />
      </mesh>
      <mesh position={[0, hh + 0.04, 0]}>
        <boxGeometry args={[w * 1.04, 0.08, w * 1.04]} />
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.8 + glow * 2} transparent={o < 1} opacity={o} />
      </mesh>
      {glow > 0.2 ? <Glow color={col} pos={[0, hh * 0.6, 0]} size={w * 3.2 * glow} o={Math.min(1, glow) * 0.55 * o} /> : null}
    </group>
  );
};

const Floor: React.FC<{ tex: THREE.Texture; y?: number; o?: number }> = ({ tex, y = 0, o = 1 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <planeGeometry args={[60, 60]} />
    <meshStandardMaterial map={tex} color="#9fb4d8" roughness={0.9} transparent opacity={o} />
  </mesh>
);

const Tile: React.FC<{ tex: THREE.Texture; pos: [number, number, number]; s?: number; rot?: [number, number, number]; glow?: string; go?: number }> = ({ tex, pos, s = 0.5, rot = [0, 0, 0], glow, go = 0 }) => (
  <group position={pos} rotation={rot}>
    <mesh>
      <boxGeometry args={[s, s, s * 0.25]} />
      <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.8} roughness={0.5} />
    </mesh>
    {glow && go > 0.01 ? <Glow color={glow} pos={[0, 0, 0.1]} size={s * 3} o={go} /> : null}
  </group>
);

const CITY: { k: keyof Texs["win"]; x: number; z: number; h: number; col: string }[] = (() => {
  const types: [keyof Texs["win"], string][] = [
    ["neurona", PURPLE],
    ["macro", GREEN],
    ["higado", AMBER],
    ["musculo", BLUE],
    ["piel", "#FF8FB1"],
  ];
  const out: { k: keyof Texs["win"]; x: number; z: number; h: number; col: string }[] = [];
  let s = 7;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = -4; i <= 4; i++)
    for (let j = -6; j <= 2; j++) {
      const [k, col] = types[Math.floor(rnd() * types.length)];
      out.push({ k, x: i * 2.2 + (rnd() - 0.5) * 0.4, z: j * 2.2 + (rnd() - 0.5) * 0.4, h: 1.2 + rnd() * 2.6, col });
    }
  return out;
})();

// ---------- mundo: cada escena con su cámara ----------
type Cam = { p: number[]; l: number[]; fov?: number };
const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  switch (id) {
    case "helix": {
      const k = io(t, 0, T.para);
      return { p: lerp3([2.6, 0.6, 3.4], [-1.4, -0.6, 4.4], k), l: [0, 0, 0] };
    }
    case "city": {
      const k1 = io(t, T.para, T.cada - T.para + 0.4);
      const k2 = io(t, T.edificio0 - 0.1, 0.9);
      const base = lerp3([0, 14, 16], [0, 7.5, 9], k1);
      return { p: lerp3(base, [2.6, 3.4, 4.6], k2), l: lerp3([0, 0, -2], [0, 1.6, 0], k2) };
    }
    case "strip": {
      const k = io(t, T.adn1, T.ahora0 - T.adn1);
      return { p: lerp3([-3.2, 1.6, 4.2], [3.2, 2.2, 4.6], k), l: lerp3([-1, 0, -1], [1.5, 0, -2], k) };
    }
    case "mut": {
      const k1 = io(t, T.neurona - 0.3, 0.6);
      const k2 = io(t, T.defensa - 0.2, 0.7);
      const p0 = [0, 1.3, 3.6];
      const p1 = [-2.2, 2.6, 5.4];
      const p2 = [1.4, 2.6, 5.4];
      return { p: lerp3(lerp3(p0, p1, k1), p2, k2), l: lerp3(lerp3([0, 1.0, 0], [-1.2, 1.4, 0], k1), [1.0, 1.4, 0], k2) };
    }
    case "avg": {
      const k = io(t, T.hasta0, T.hasta1 - T.hasta0);
      return { p: lerp3([0, 4.5, 8], [0, 3.2, 6.2], k), l: [0, 1.4, 0] };
    }
    case "model": {
      const k1 = io(t, T.hasta1, 1.6);
      const k2 = io(t, T.dices - 0.3, 0.8);
      return { p: lerp3(lerp3([0, 0.4, 9], [-2.4, 0.8, 6.6], k1), [2.2, 0.6, 6.2], k2), l: lerp3([0, 0.2, 0], [0.8, 0.3, 0], k2) };
    }
    case "train": {
      const k = io(t, T.ha, T.probaron - T.ha);
      const k2 = io(t, T.predice - 0.2, 0.8);
      return { p: lerp3(lerp3([0, 1.2, 10], [0, 0.6, 7.5], k), [0, 1.2, 5.8], k2), l: lerp3([0, 0, 0], [0, 0.8, -1], k2) };
    }
    case "ibd": {
      const k1 = io(t, T.probaron, 1.4);
      const k2 = io(t, T.macrofagos - 0.4, 0.8);
      const k3 = io(t, T.resto - 0.3, 0.7);
      let p = lerp3([0, 6, 10], [-1.5, 3.8, 7], k1);
      p = lerp3(p, [0.6, 2.4, 4.2], k2);
      p = lerp3(p, [0, 6.5, 9.5], k3);
      return { p, l: lerp3([0, 1, 0], [0.4, 1.6, 0], k2 * (1 - k3)) };
    }
    case "bench": {
      const k = io(t, T.encuentra, T.ojo - T.encuentra);
      return { p: lerp3([-2.4, 2.2, 7.6], [1.8, 1.6, 6.6], k), l: [0, 1.8, 0] };
    }
    case "lab": {
      const k = io(t, T.ojo, T.noimporta - T.ojo);
      return { p: lerp3([0, 0.4, 6.4], [0, 0.2, 5.4], k), l: [0, 0.2, 0] };
    }
    case "moral":
    case "cta": {
      const k = io(t, T.noimporta, T.sigueme - T.noimporta + 1);
      return { p: lerp3([0, 9, 11], [3.5, 6, 7], k), l: [0, 1.2, -2] };
    }
  }
};
const DIST = 1.55;
const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const c0 = camFor(t);
    // todo un poco más lejos: en 9:16 el campo horizontal es estrecho
    const c = { ...c0, p: c0.p.map((v, i) => c0.l[i] + (v - c0.l[i]) * DIST) };
    const hits = [T.romperte, T.enciende, T.bestia, T.culpable, T.doble, T.quien];
    const h = hits.find((s) => t > s && t < s + 0.35);
    const sh = h !== undefined ? (1 - (t - h) / 0.35) * 0.06 : 0;
    // el mundo sube un poco: la mitad de abajo es del presentador (mascota), como en la referencia
    cam.position.set(c.p[0] + Math.sin(t * 0.6) * 0.06 + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.8) * 0.05 + Math.cos(t * 71) * sh, c.p[2]);
    cam.lookAt(c.l[0], c.l[1] - 0.45, c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = c.fov ?? 42;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

const World: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const si = sceneAt(t);
  const id = SCENES[si].id;
  const L = x.lbl;
  return (
    <>
      <CamRig />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={id === "city" ? [BG, 16, 44] : [BG, 9, 26]} key={id === "city" ? "fc" : "fn"} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 8, 6]} intensity={1.1} />
      <pointLight position={[-4, 3, 4]} intensity={18} color="#4DA3FF" />
      <pointLight position={[4, 2, -2]} intensity={14} color="#B57BFF" />

      {id === "helix" ? (
        <group>
          <Helix t={t} mutAt={T.letra0} />
          <Label tex={L.letra} w={1.3} at={[0.75, -0.55, 1.3]} anchor={[0.2, 0, 0.1]} o={outc(t, T.letra0 + 0.2, 0.3) * (1 - outc(t, T.intestino0 - 0.2, 0.2))} />
          <Label tex={L.intestino} w={1.3} at={[0.75, -0.55, 1.3]} anchor={[0.2, 0, 0.1]} o={outc(t, T.intestino0, 0.3)} />
        </group>
      ) : null}

      {id === "city" ? (
        <group>
          <Floor tex={x.floor} />
          {CITY.filter((b) => !(b.x > -0.8 && b.z > -1.2 && b.x < 5)).map((b, i) => {
            const d = Math.hypot(b.x, b.z + 2);
            return <Building key={i} pos={[b.x, 0, b.z]} h={b.h} tex={x.win[b.k]} col={b.col} pop={back(t, T.para - 0.05 + d * 0.03, 0.5)} glow={0.15} />;
          })}
          {/* libro de ADN encima de cada edificio cercano */}
          {CITY.filter((b) => Math.abs(b.x) < 5 && b.z > -5).map((b, i) => {
            const p = back(t, T.libro - 0.2 + i * 0.03, 0.4);
            return p > 0.01 ? (
              <group key={"h" + i} position={[b.x, b.h + 0.75 + Math.sin(t * 2 + i) * 0.08, b.z]} scale={0.16 * p}>
                <Helix t={t + i} len={10} spin={1.2} />
              </group>
            ) : null;
          })}
          <Label tex={L.neurona} at={[0.9, 3.9, 0.8]} anchor={[0, 3.2, 0]} o={outc(t, T.edificio0 + 0.4, 0.3) * (1 - outc(t, T.libro - 0.3, 0.2))} />
          <Building pos={[0, 0, 0]} h={3.0} tex={x.win.neurona} col={PURPLE} pop={back(t, T.para, 0.5)} glow={0.3 + outc(t, T.edificio0, 0.4) * 0.6} />
          <Label tex={L.libro} at={[0.9, 4.4, 0.8]} anchor={[0, 3.8, 0]} o={outc(t, T.libro, 0.3)} />
        </group>
      ) : null}

      {id === "strip" ? (
        <group>
          {Array.from({ length: 40 }).map((_, i) => {
            const L0 = SEQ[(i * 7) % SEQ.length];
            const z = -i * 0.62 + ((t - T.adn1) * 0.9) % 0.62;
            const xx = Math.sin(i * 0.35) * 0.6;
            return <Tile key={i} tex={x.letters[L0]} pos={[xx, 0, z + 1.5]} s={0.5} rot={[-0.15, 0, 0]} />;
          })}
          <Label tex={L.tresmil} at={[0.6, 1.3, 0.6]} anchor={[0.2, 0.25, 0.6]} o={outc(t, T.tresmil, 0.3) * (1 - outc(t, T.pero0, 0.2))} />
          {/* tres "lectores" de páginas distintas */}
          {[
            [PURPLE, L.neurona, -2, 0],
            [AMBER, L.higado, -6, 0.15],
            [GREEN, L.macro, -10, 0.3],
          ].map(([col, lb, z, dl], i) => {
            const o = outc(t, T.paginas - 0.3 + (dl as number), 0.3);
            return (
              <group key={i}>
                <mesh position={[Math.sin(-(z as number) / 0.62 * 0.35) * 0.6, 0.02, (z as number) + 1.5]} rotation={[-0.15, 0, 0]}>
                  <boxGeometry args={[0.9, 0.9, 2.4 * o + 0.001]} />
                  <meshBasicMaterial color={col as string} transparent opacity={0.22 * o} />
                </mesh>
                <Glow color={col as string} pos={[0, 0.3, (z as number) + 1.5]} size={2.4} o={0.5 * o} />
                <Label tex={lb as THREE.Texture} at={[0.9, 1.0, (z as number) + 1.6]} w={1.8} anchor={[0.3, 0.3, (z as number) + 1.5]} o={o} />
              </group>
            );
          })}
        </group>
      ) : null}

      {id === "mut" ? (
        <group>
          {/* la letra que cambia */}
          {(() => {
            const flip = io(t, T.letra1 - 0.2, 0.35);
            const away = io(t, T.neurona - 0.3, 0.6);
            return (
              <group position={[0, 0.2 + away * 1.2, 0]} scale={Math.max(0.001, 1 - away)}>
                <Tile tex={flip < 0.5 ? x.letters.G : x.bad} pos={[0, 0, 0]} s={0.9} rot={[0, flip * Math.PI * 2, 0]} glow={RED} go={flip > 0.5 ? 0.7 : 0} />
                {[-2, -1, 1, 2].map((k) => (
                  <Tile key={k} tex={x.letters["ACTG"[(k + 4) % 4]]} pos={[k * 1.0, 0, -0.2]} s={0.8} />
                ))}
              </group>
            );
          })()}
          <Floor tex={x.floor} y={-0.2} o={io(t, T.neurona - 0.3, 0.5)} />
          {(() => {
            const pin = back(t, T.neurona - 0.2, 0.5);
            const pin2 = back(t, T.defensa - 0.2, 0.5);
            const alarm = outc(t, T.enciende, 0.3);
            const blink = alarm > 0 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9)) : 0;
            return (
              <group>
                <Building pos={[-1.6, -0.2, 0]} h={2.6} tex={x.win.neurona} col={PURPLE} pop={pin} glow={0.35} />
                <Label tex={L.sinCambios} at={[-0.9, 2.7, 0.8]} anchor={[-1.6, 2.6, 0]} o={outc(t, T.nada0 - 0.1, 0.3)} />
                <Building pos={[1.6, -0.2, 0]} h={2.6} tex={alarm > 0.5 ? x.win.alarma : x.win.macro} col={alarm > 0.5 ? RED : GREEN} pop={pin2} glow={0.3 + blink * 1.2} />
                <Label tex={L.macro} at={[2.1, 2.7, 0.8]} anchor={[1.6, 2.6, 0]} o={outc(t, T.defensa, 0.3) * (1 - alarm)} />
                <Label tex={L.interruptor} at={[2.1, 2.7, 0.8]} anchor={[1.6, 2.6, 0]} o={alarm} />
                {/* interruptor en la fachada */}
                {pin2 > 0.3 ? (
                  <group position={[1.6, 1.2, 0.66]}>
                    <mesh>
                      <boxGeometry args={[0.42, 0.62, 0.06]} />
                      <meshStandardMaterial color="#20262F" />
                    </mesh>
                    <mesh position={[0, 0.12 - alarm * 0.24, 0.08]} rotation={[(alarm - 0.5) * 1.2, 0, 0]}>
                      <boxGeometry args={[0.14, 0.26, 0.12]} />
                      <meshStandardMaterial color={alarm > 0.5 ? RED : "#B9C2D0"} emissive={alarm > 0.5 ? RED : "#000"} emissiveIntensity={1.2} />
                    </mesh>
                  </group>
                ) : null}
              </group>
            );
          })()}
        </group>
      ) : null}

      {id === "avg" ? (
        <group>
          <Floor tex={x.floor} />
          {(() => {
            const m = io(t, T.media - 0.2, 0.9);
            const types: [keyof Texs["win"], string][] = [
              ["neurona", PURPLE],
              ["macro", GREEN],
              ["higado", AMBER],
              ["musculo", BLUE],
              ["alarma", RED],
            ];
            return (
              <group>
                {types.map(([k, col], i) => {
                  const x0 = (i - 2) * 1.5;
                  return <Building key={i} pos={[x0 * (1 - m), 0, 0]} h={2.6} w={1.1} tex={x.win[k]} col={col} glow={0.3} o={1 - m * 0.85} pop={back(t, T.hasta0 - 0.1 + i * 0.05, 0.4)} />;
                })}
                <Building pos={[0, 0, 0]} h={2.6} w={1.5} tex={x.win.gris} col="#7C8594" o={m} pop={m > 0.01 ? 1 : 0} glow={0.1} />
                <Label tex={L.media} at={[0.8, 3.0, 1.0]} anchor={[0, 2.7, 0]} o={outc(t, T.media, 0.3)} />
              </group>
            );
          })()}
        </group>
      ) : null}

      {id === "model" || id === "train" ? (
        <group>
          {(() => {
            const pin = back(t, T.hasta1, 0.7);
            const rot = Math.sin(t * 0.5) * 0.25;
            return (
              <group position={[0, 0.3, 0]} rotation={[0, rot, 0]} scale={pin}>
                <mesh>
                  <boxGeometry args={[2.4, 2.4, 2.4]} />
                  <meshStandardMaterial map={x.model} emissiveMap={x.model} emissive="#ffffff" emissiveIntensity={0.9} roughness={0.3} metalness={0.3} />
                </mesh>
                <mesh>
                  <boxGeometry args={[2.46, 2.46, 2.46]} />
                  <meshBasicMaterial color={TEAL} wireframe transparent opacity={0.35} />
                </mesh>
                <Glow color={TEAL} pos={[0, 0, 0]} size={7} o={0.35} />
              </group>
            );
          })()}
          {id === "model" ? (
            <group>
              {/* hebra de un millón de letras que entra en el modelo */}
              {Array.from({ length: 26 }).map((_, i) => {
                const k = outc(t, T.millon - 0.3, 0.5);
                const flow = ((t - T.millon) * 2.4 + i * 0.5) % 13;
                const xx = -1.4 - flow;
                return k > 0.01 ? <Tile key={i} tex={x.letters["ACGT"[i % 4]]} pos={[xx, 0.3 + Math.sin(xx * 0.8) * 0.25, 0]} s={0.42 * k} rot={[0, 0.4, 0]} /> : null;
              })}
              <Label tex={L.millon} at={[-1.8, 1.6, 0.6]} anchor={[-3, 0.5, 0]} o={outc(t, T.millon, 0.3)} />
              {(() => {
                const k = back(t, T.dices - 0.1, 0.5);
                const opt = t < T.dices + 0.4 ? 0 : t < T.dices + 0.8 ? 1 : 2;
                return k > 0.01 ? (
                  <mesh position={[1.05, 0.3, 1.9]} rotation={[0, -0.35, 0]} scale={k * 0.8}>
                    <planeGeometry args={[2.8, 1.4]} />
                    <meshBasicMaterial map={x.sel[opt]} transparent toneMapped={false} />
                  </mesh>
                ) : null;
              })()}
            </group>
          ) : null}
          {id === "train" ? <Train t={t} x={x} /> : null}
        </group>
      ) : null}

      {id === "ibd" ? (
        <group>
          <Floor tex={x.floor} />
          {(() => {
            const row: [keyof Texs["win"], string][] = [
              ["higado", AMBER],
              ["neurona", PURPLE],
              ["macro", GREEN],
              ["musculo", BLUE],
              ["piel", "#FF8FB1"],
            ];
            const hit = outc(t, T.dispara, 0.3);
            return row.map(([k, col], i) => {
              const xx = (i - 2) * 1.7;
              const isM = i === 2;
              const bar = isM ? 0.2 + hit * 2.6 : 0.2 + Math.sin(t * 3 + i) * 0.04;
              return (
                <group key={i}>
                  <Building pos={[xx, 0, 0]} h={2.0} w={1.1} tex={isM && hit > 0.5 ? x.win.alarma : x.win[k]} col={isM && hit > 0.5 ? RED : col} pop={back(t, T.probaron - 0.1 + i * 0.06, 0.4)} glow={isM ? 0.3 + hit : 0.2} o={isM ? 1 : 1 - outc(t, T.resto - 0.2, 0.3) * 0.5} />
                  {/* barra de expresión del gen encima de cada célula */}
                  <mesh position={[xx, 2.4 + bar / 2, 0]}>
                    <boxGeometry args={[0.3, bar, 0.3]} />
                    <meshStandardMaterial color={isM && hit > 0.3 ? RED : "#7C8594"} emissive={isM && hit > 0.3 ? RED : "#222"} emissiveIntensity={1} />
                  </mesh>
                </group>
              );
            });
          })()}
          <group position={[0, 4.2, -3]} rotation={[0, 0, Math.PI / 2]} scale={0.55}>
            <Helix t={t} len={14} spin={0.4} mutAt={T.culpable - 0.2} mutIdx={7} />
          </group>
          {/* la hélice va de fondo, tumbada */}
          <Label tex={L.culpable} at={[-0.4, 5.5, -2]} anchor={[0, 4.2, -3]} o={outc(t, T.culpable, 0.3) * (1 - outc(t, T.dispara - 0.3, 0.2))} />
          <Label tex={L.ets2} at={[1.1, 3.7, 0.9]} anchor={[0, 4.6, 0]} o={outc(t, T.dispara + 0.2, 0.3) * (1 - outc(t, T.resto - 0.3, 0.2))} />
          <Label tex={L.resto} at={[0.8, 4.6, 0.6]} anchor={[3.4, 2.6, 0]} o={outc(t, T.resto, 0.3)} />
          {(() => {
            const k = back(t, T.macrofagos - 0.1, 0.5) * (1 - outc(t, T.resto - 0.3, 0.3));
            return k > 0.01 ? (
              <mesh position={[-1.15, 1.5, 1.7]} rotation={[-0.1, 0.3, 0]} scale={k * 0.6} renderOrder={10}>
                <circleGeometry args={[1.0, 64]} />
                <meshBasicMaterial map={x.micro} transparent toneMapped={false} depthTest={false} />
              </mesh>
            ) : null;
          })()}
        </group>
      ) : null}

      {id === "bench" ? (
        <group>
          <Floor tex={x.floor} />
          {(() => {
            const g1 = outc(t, T.encuentra + 0.1, 0.8);
            const g2 = outc(t, T.doble - 0.3, 0.9);
            const h1 = 1.6 * g1;
            const h2 = 2.4 * g2;
            return (
              <group>
                <mesh position={[-1.1, h1 / 2, 0]}>
                  <boxGeometry args={[1.2, Math.max(h1, 0.001), 1.2]} />
                  <meshStandardMaterial color="#5A6474" emissive="#2A3140" roughness={0.5} />
                </mesh>
                <mesh position={[1.1, h2 / 2, 0]}>
                  <boxGeometry args={[1.2, Math.max(h2, 0.001), 1.2]} />
                  <meshStandardMaterial color={TEAL} emissive={TEAL} emissiveIntensity={0.6} roughness={0.4} />
                </mesh>
                <Glow color={TEAL} pos={[1.1, h2, 0]} size={2.4} o={g2 * 0.5} />
                <sprite position={[-1.1, h1 + 0.45, 0.6]} scale={[1.3, 0.65, 1]}>
                  <spriteMaterial map={x.p16} transparent opacity={g1} />
                </sprite>
                <sprite position={[1.1, h2 + 0.45, 0.6]} scale={[1.3, 0.65, 1]}>
                  <spriteMaterial map={x.p30} transparent opacity={g2} />
                </sprite>
                <sprite position={[-1.1, 2.7, 0.6]} scale={[1.6 * back(t, T.doble, 0.4), 0.8 * back(t, T.doble, 0.4), 1]}>
                  <spriteMaterial map={x.x2} transparent opacity={outc(t, T.doble, 0.2)} />
                </sprite>
                <Label tex={L.antes} at={[-1.1, -0.35, 1.2]} w={1.5} o={g1} />
                <Label tex={L.ag2} at={[1.3, -0.35, 1.2]} w={1.5} o={g2} />
              </group>
            );
          })()}
        </group>
      ) : null}

      {id === "lab" ? (
        <group>
          {/* portaobjetos de laboratorio con los sellos */}
          {(() => {
            const k = back(t, T.ojo, 0.5);
            return (
              <group position={[0, -0.1, 0]} rotation={[-0.35, 0.15 + Math.sin(t * 0.6) * 0.05, 0]} scale={k}>
                <mesh>
                  <boxGeometry args={[3.0, 1.2, 0.06]} />
                  <meshPhysicalMaterial color="#9FC6E8" transparent opacity={0.35} roughness={0.05} metalness={0} />
                </mesh>
                <mesh position={[-0.9, 0, 0.04]}>
                  <circleGeometry args={[0.45, 48]} />
                  <meshBasicMaterial map={x.micro} transparent />
                </mesh>
              </group>
            );
          })()}
          <mesh position={[0, 0.85, 0.6]} scale={back(t, T.investigar - 0.1, 0.4)}>
            <planeGeometry args={[2.6, 0.65]} />
            <meshBasicMaterial map={x.investigar} transparent toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.9, 0.6]} rotation={[0, 0, 0.06]} scale={back(t, T.diagnosticar - 0.1, 0.4)}>
            <planeGeometry args={[2.4, 0.6]} />
            <meshBasicMaterial map={x.diagnostico} transparent toneMapped={false} />
          </mesh>
        </group>
      ) : null}

      {id === "moral" || id === "cta" ? (
        <group>
          <Floor tex={x.floor} />
          {CITY.map((b, i) => (
            <Building key={i} pos={[b.x, 0, b.z]} h={b.h} tex={x.win[b.k]} col={b.col} glow={0.15} />
          ))}
          {(() => {
            const q = outc(t, T.quien - 0.1, 0.4);
            const bob = Math.sin(t * 2) * 0.1;
            return (
              <group>
                <Tile tex={x.bad} pos={[0, 5.2 + bob, -2]} s={1.0} rot={[0, t * 0.8, 0]} glow={RED} go={0.6} />
                {CITY.filter((b) => Math.abs(b.x) < 5 && b.z > -7 && b.z < 2)
                  .slice(0, 12)
                  .map((b, i) => {
                    const o = outc(t, T.noimporta + i * 0.08, 0.3);
                    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 5.2 + bob, -2), new THREE.Vector3(b.x, b.h, b.z)]);
                    return (
                      // @ts-ignore
                      <line key={i} geometry={g}>
                        <lineBasicMaterial color={b.col} transparent opacity={o * 0.8} />
                      </line>
                    );
                  })}
                <Label tex={L.quien} at={[0.9, 5.7, -1.2]} anchor={[0, 5.6, -2]} o={q} />
              </group>
            );
          })()}
        </group>
      ) : null}
    </>
  );
};

// nube de +100 millones de células y la predicción que sale del modelo
const Train: React.FC<{ t: number; x: Texs }> = ({ t, x }) => {
  const geo = useMemo(() => {
    const n = 3000;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const cols = [PURPLE, GREEN, AMBER, BLUE, "#FF8FB1"].map((c) => new THREE.Color(c));
    let s = 3;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < n; i++) {
      const r = 3 + rnd() * 6;
      const a = rnd() * Math.PI * 2;
      const y = (rnd() - 0.5) * 6;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
      const c = cols[i % cols.length];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  const suck = outc(t, T.cien, 2.2);
  const pred = outc(t, T.predice - 0.1, 0.6);
  return (
    <group>
      <points geometry={geo} rotation={[0, t * 0.35, 0]} scale={1 - suck * 0.75}>
        <pointsMaterial size={0.07} vertexColors transparent opacity={(1 - suck * 0.6) * outc(t, T.ha - 0.1, 0.4)} sizeAttenuation />
      </points>
      <Label tex={x.lbl.cien} at={[0.7, 2.4, 1.6]} o={outc(t, T.cien, 0.3) * (1 - pred)} />
      {/* pistas de predicción tipo navegador genómico */}
      {pred > 0.01 ? (
        <group position={[0, 2.2, 0.4]}>
          {Array.from({ length: 24 }).map((_, i) => {
            const isK = i === 12;
            const h = (isK ? 1.4 : 0.12 + Math.abs(Math.sin(i * 1.7)) * 0.3) * pred;
            return (
              <mesh key={i} position={[(i - 12) * 0.16, h / 2, 0]}>
                <boxGeometry args={[0.11, Math.max(h, 0.001), 0.11]} />
                <meshStandardMaterial color={isK ? TEAL : "#5D6B80"} emissive={isK ? TEAL : "#1a1f28"} emissiveIntensity={isK ? 1.2 : 0.6} />
              </mesh>
            );
          })}
          <Label tex={x.lbl.prediccion} at={[0.8, 1.9, 0.3]} anchor={[0, 1.45, 0]} o={pred} />
        </group>
      ) : null}
    </group>
  );
};

// ---------- presentador abajo en el centro (mascota), como en la referencia ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.para, g: "explain" },
  { at: T.ciudad, g: "point" },
  { at: T.libro, g: "explain" },
  { at: T.ahora0, g: "point" },
  { at: T.nada0, g: "shrug" },
  { at: T.enciende, g: "point" },
  { at: T.bestia, g: "cheer" },
  { at: T.hasta0, g: "shrug" },
  { at: T.alpha, g: "wave" },
  { at: T.millon, g: "explain" },
  { at: T.dices, g: "point" },
  { at: T.ha, g: "explain" },
  { at: T.probaron, g: "explain" },
  { at: T.macrofagos, g: "point" },
  { at: T.doble, g: "cheer" },
  { at: T.ojo, g: "shrug" },
  { at: T.noimporta, g: "explain" },
  { at: T.quien, g: "point" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MASCOT_IN = 1.0;
const Presenter: React.FC = () => {
  const cv = React.useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.62;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [T.bestia, T.alpha, T.doble, T.quien];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 40 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  const outro = ease(t, T.sigueme - 0.2, 0.5);
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.35, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  });
  // pies fuera de cuadro: se ve de cintura para arriba, como el presentador de la referencia
  const base = 1975 + (1 - vis) * 520 + outro * 600;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

// ---------- subtítulos ARRIBA, palabra a palabra, palabra clave en caja de selección ----------
const KEY: Record<string, string> = {
  letra: RED, adn: BLUE, intestino: RED, ciudad: PURPLE, edificio: PURPLE, libro: BLUE, "3.000": AMBER, paginas: AMBER,
  neurona: PURPLE, nada: GREEN, defensa: GREEN, interruptor: RED, bestia: AMBER, media: "#C9D1DD", alphagenome: TEAL,
  millon: TEAL, celula: GREEN, "100": AMBER, predice: TEAL, culpable: RED, macrofagos: GREEN, doble: AMBER,
  investigar: GREEN, diagnosticar: RED, quien: AMBER, siguiente: TEAL,
};
const SHOW: Record<string, string> = { noticias: "noticiasde.ia", de: "", punto: "", ia: "" };
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  const ws = timing.words.map((w, i, all) => {
    // "Noticias de punto IA" se escribe como la marca
    const prev = all.slice(Math.max(0, i - 3), i).map((x) => norm(x.w));
    if (norm(w.w) === "noticias") return { ...w, w: "noticiasde.ia" };
    if (prev.includes("noticias") && ["de", "punto", "ia"].includes(norm(w.w)) && i > all.length - 8) return null;
    return w;
  }).filter(Boolean) as { w: string; start: number; end: number }[];
  ws.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 26) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
void SHOW;
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, borderRadius: 5, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0 || t > T.sigueme + 2.4) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 90, width: 900, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 6, columnGap: 14 }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        if (!said) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const nk = norm(w.w);
        const key = KEY[nk];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 50,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.62)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}2E` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.9)",
              whiteSpace: "nowrap",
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

const Brand: React.FC = () => (
  <>
    <Abs style={{ left: 40, top: 1470, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.4)" }}>Ilustración</Abs>
    <Abs style={{ right: 40, top: 1470, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>noticiasde.ia</Abs>
  </>
);

const useImg = (file: string) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [h] = useState(() => delayRender("img " + file));
  useEffect(() => {
    const im = new Image();
    im.onload = () => {
      setImg(im);
      continueRender(h);
    };
    im.onerror = () => continueRender(h);
    im.src = staticFile(file);
  }, [file, h]);
  return img;
};

export const AG2Reel: React.FC = () => {
  const { t } = useT();
  const fonts = useFonts();
  const micro = useImg("ag2/macro_crop.png");
  const texs = useMemo(() => (fonts && micro ? buildTexs(micro) : null), [fonts, micro]);
  const flash = CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const ctaDim = ease(t, T.sigueme - 0.1, 0.4);
  const fadeOut = clamp01((DURATION + 0.2 - t) / 0.4);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {texs ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0, 8], fov: 42 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World x={texs} />
        </ThreeCanvas>
      ) : null}
      {/* degradados para separar subtítulos (arriba) y presentador (abajo) */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,11,0.85) 0%, rgba(5,7,11,0) 26%, rgba(5,7,11,0) 66%, rgba(5,7,11,0.7) 100%)", pointerEvents: "none" }} />
      {ctaDim > 0 ? <AbsoluteFill style={{ background: `rgba(5,7,11,${ctaDim * 0.75})` }} /> : null}
      {t > T.sigueme - 0.2 ? <FollowPhone tIn={T.sigueme} tTap={T.sigueme + 1.5} top={560} /> : null}
      <Brand />
      <Presenter />
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/ag2.wav")} />
    </AbsoluteFill>
  );
};
