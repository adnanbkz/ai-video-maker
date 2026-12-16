// Reel "Un estudiante dice que ha resuelto JEPA" (2026-12-15). Voz de Adnan, ~43 s. Estilo speedy, variante C:
// fondo azul petróleo con viñeta y grano, un objeto 3D grande por escena con cámara que no para, etiquetas finas,
// subtítulos arriba con caja de selección y la mascota abajo en el centro. Todo anclado a la transcripción.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, MONO, SANS, Timing, clamp01, ease, makeA, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import { OPENAI } from "./paths";
import timingJson from "../jepa.timing.json";
import envJson from "../jepa.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1].end;
export const DURATION = LAST + 1.1;

export const T = {
  estudiante: A("estudiante"),
  resuelto: A("resuelto"),
  jubilar: A("jubilar"),
  junhan: A("junhan"),
  primer: A("primer"),
  china: A("china"),
  enX: A("x"),
  tres: A("tres"),
  h24: A("24"),
  yann: A("yann"),
  creador: A("creador"),
  contesto: A("contesto"),
  emoji: A("emoji"),
  ojos: A("ojos"),
  vale: A("vale"),
  jepa0: A("jepa", 0),
  chatgpt1: A("chatgpt", 1),
  adivina: A("adivina"),
  es0: A("es", 0),
  siguiente: A("siguiente"),
  jepa1: A("jepa", 1),
  predice: A("predice"),
  pasar: A("pasar"),
  ejemplo: A("ejemplo"),
  cae: A("cae"),
  rompe: A("rompe"),
  imaginarte: A("imaginarte"),
  trozo: A("trozo"),
  asi: A("asi"),
  mundo0: A("mundo", 0),
  problema: A("problema"),
  trampa0: A("trampa", 0),
  responde: A("responde"),
  igual: A("igual"),
  aprueba: A("aprueba"),
  mmm: A("mmm"),
  arreglado: A("arreglado"),
  paper: A("paper"),
  codigo: A("codigo"),
  dice1: A("dice", 1),
  eso: A("eso"),
  freno: A("freno"),
  prueba: A("prueba"),
  cinco: A("5"),
  pasaron: A("pasaron"),
  cero: A("cero"),
  si1: A("si", 2),
  robots: A("robots"),
  mundo1: A("mundo", 1),
  chatgpt2: A("chatgpt", 2),
  viejo: A("viejo"),
  genio: A("genio"),
  humo: A("humo"),
  sigueme: A("sigueme"),
};

const BG = "#0A1A24";
const TEAL = "#22D3EE";
const BLUE = "#4DA3FF";
const GREEN = "#3DDC97";
const RED = "#FF4D5E";
const AMBER = "#FFB547";
const GREY = "#7C8794";

// ---------- escenas ----------
type SceneId = "hook" | "student" | "lecun" | "jepa" | "words" | "glass" | "world" | "collapse" | "check" | "runs" | "robot" | "old" | "end";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "hook", at: 0 },
  { id: "student", at: T.junhan - 0.05 },
  { id: "lecun", at: T.yann - 0.05 },
  { id: "jepa", at: T.vale - 0.05 },
  { id: "words", at: T.adivina - 0.1 },
  { id: "glass", at: T.ejemplo - 0.1 },
  { id: "world", at: T.asi - 0.05 },
  { id: "collapse", at: T.problema - 0.05 },
  { id: "check", at: T.mmm - 0.1 },
  { id: "runs", at: T.eso - 0.1 },
  { id: "robot", at: T.si1 - 0.05 },
  { id: "old", at: T.chatgpt2 - 0.05 },
  { id: "end", at: T.genio - 0.08 },
];
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const CUTS = SCENES.slice(1).map((s) => s.at);
const sceneStart = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
const sceneEnd = (id: SceneId) => {
  const i = SCENES.findIndex((s) => s.id === id);
  return SCENES[i + 1]?.at ?? DURATION + 1;
};
// entrada con "pop" al empezar la escena (continuidad: el objeto crece desde el centro)
const popIn = (t: number, id: SceneId) => ease(t, sceneStart(id), 0.35, Easing.out(Easing.back(1.4)));

const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.6)));
const inq = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.in(Easing.quad));

// ---------- texturas ----------
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts jepa"));
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 80px Inter"),
      document.fonts.load("600 80px Inter"),
      document.fonts.load("500 80px Inter"),
      document.fonts.load("800 80px 'JetBrains Mono'"),
      document.fonts.load("700 80px 'JetBrains Mono'"),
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

// etiqueta técnica: MAYÚSCULAS monoespaciadas + segunda línea fina
const techTex = (l1: string, l2?: string, color = "#FFFFFF") =>
  canvasTex(1024, 256, (c) => {
    c.textBaseline = "top";
    c.fillStyle = color;
    c.font = "800 64px 'JetBrains Mono'";
    (c as any).letterSpacing = "4px";
    c.shadowColor = "rgba(0,0,0,0.9)";
    c.shadowBlur = 16;
    c.fillText(l1, 8, 24);
    if (l2) {
      (c as any).letterSpacing = "1px";
      c.font = "500 48px Inter";
      c.fillStyle = "rgba(220,232,240,0.78)";
      c.fillText(l2, 8, 120);
    }
  });

const chatTex = (dead: number) =>
  canvasTex(1024, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0, "#F4F6F8");
    g.addColorStop(1, "#DDE3E8");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    c.save();
    c.translate(512 - 230, 230);
    c.scale(19, 19);
    c.fillStyle = "#0D1117";
    c.fill(new Path2D(OPENAI));
    c.restore();
    c.fillStyle = "#0D1117";
    c.textAlign = "center";
    c.font = "800 120px Inter";
    c.fillText("ChatGPT", 512, 880);
    if (dead > 0) {
      c.fillStyle = `rgba(90,96,104,${0.55 * dead})`;
      c.fillRect(0, 0, 1024, 1024);
    }
  });

const tileTex = (txt: string, col: string, fill = "#0F2633", size = 120) =>
  canvasTex(512, 256, (c) => {
    c.fillStyle = fill;
    c.beginPath();
    (c as any).roundRect(6, 6, 500, 244, 36);
    c.fill();
    c.strokeStyle = col;
    c.lineWidth = 8;
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.font = `800 ${size}px Inter`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(txt, 256, 136);
  });

const letterTex = (L: string) =>
  canvasTex(256, 256, (c) => {
    c.fillStyle = "#0F2633";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = TEAL;
    c.lineWidth = 12;
    c.strokeRect(10, 10, 236, 236);
    c.fillStyle = "#FFFFFF";
    c.font = "800 176px 'JetBrains Mono'";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(L, 128, 140);
  });

const cardTex = () =>
  canvasTex(1024, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, "#132F3E");
    g.addColorStop(1, "#0B1D27");
    c.fillStyle = g;
    c.beginPath();
    (c as any).roundRect(0, 0, 1024, 640, 48);
    c.fill();
    c.strokeStyle = "rgba(34,211,238,0.55)";
    c.lineWidth = 6;
    c.stroke();
    // avatar con iniciales (no es una foto: tarjeta ilustrada)
    c.fillStyle = "#1E4A5E";
    c.beginPath();
    c.arc(190, 240, 120, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.font = "800 110px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("YL", 190, 246);
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.font = "800 96px Inter";
    c.fillText("Yann LeCun", 360, 220);
    c.font = "600 50px Inter";
    c.fillStyle = "rgba(220,232,240,0.8)";
    c.fillText("Premio Turing", 360, 300);
    c.fillStyle = TEAL;
    c.font = "700 46px 'JetBrains Mono'";
    c.fillText("PROPUSO JEPA EN 2022", 70, 520);
  });

const checkTex = (k: number[]) =>
  canvasTex(1024, 820, (c) => {
    c.fillStyle = "rgba(11,29,39,0.94)";
    c.beginPath();
    (c as any).roundRect(0, 0, 1024, 820, 48);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.16)";
    c.lineWidth = 5;
    c.stroke();
    const items = ["Paper", "Código", "Qué ha resuelto"];
    items.forEach((it, i) => {
      const y = 110 + i * 240;
      const on = k[i];
      c.fillStyle = on ? "rgba(255,77,94,0.14)" : "rgba(255,255,255,0.04)";
      c.beginPath();
      (c as any).roundRect(50, y, 924, 180, 30);
      c.fill();
      c.strokeStyle = on ? RED : "rgba(255,255,255,0.12)";
      c.lineWidth = 5;
      c.stroke();
      c.fillStyle = on ? "#FFFFFF" : "rgba(255,255,255,0.45)";
      c.font = "800 78px Inter";
      c.textBaseline = "middle";
      c.fillText(it, 110, y + 92);
      if (on) {
        c.strokeStyle = RED;
        c.lineWidth = 16;
        c.lineCap = "round";
        const cx = 880;
        const cy = y + 90;
        c.beginPath();
        c.moveTo(cx - 40, cy - 40);
        c.lineTo(cx + 40, cy + 40);
        c.moveTo(cx + 40, cy - 40);
        c.lineTo(cx - 40, cy + 40);
        c.stroke();
      }
    });
  });

const stampTex = (txt: string, col: string) =>
  canvasTex(1024, 256, (c) => {
    c.strokeStyle = col;
    c.lineWidth = 14;
    c.beginPath();
    (c as any).roundRect(20, 20, 984, 216, 30);
    c.stroke();
    c.fillStyle = col;
    c.font = "800 96px Inter";
    c.textAlign = "center";
    c.textBaseline = "middle";
    (c as any).letterSpacing = "6px";
    c.fillText(txt, 512, 134);
  });

const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

type Texs = ReturnType<typeof buildTexs>;
const buildTexs = () => ({
  chat: chatTex(0),
  chatDead: chatTex(1),
  card: cardTex(),
  glow: glowTex(),
  letters: "JEPA".split("").map(letterTex),
  words: {
    el: tileTex("El", BLUE),
    vaso: tileTex("vaso", BLUE),
    se: tileTex("se", BLUE),
    q: tileTex("?", AMBER, "#2A2410"),
    cae: tileTex("cae", AMBER, "#2A2410"),
    rompe: tileTex("rompe", AMBER, "#2A2410"),
    mueve: tileTex("mueve", AMBER, "#2A2410"),
  },
  check: [checkTex([0, 0, 0]), checkTex([1, 0, 0]), checkTex([1, 1, 0]), checkTex([1, 1, 1])],
  aprobado: stampTex("APROBADO", GREEN),
  lbl: {
    jepaCube: techTex("JEPA", "la idea de LeCun", TEAL),
    llm: techTex("LLM", "predice palabras", "#DDE3E8"),
    junhan: techTex("JUNHAN SUN", "1.er año de doctorado"),
    zhejiang: techTex("UNIV. ZHEJIANG", "China"),
    creador: techTex("CREADOR DE JEPA", "2022", TEAL),
    joint: techTex("JOINT"),
    embedding: techTex("EMBEDDING", "significado en números"),
    predictive: techTex("PREDICTIVE", "predice"),
    architecture: techTex("ARCHITECTURE", "arquitectura"),
    siguiente: techTex("SIGUIENTE PALABRA", "lo que hace ChatGPT", AMBER),
    significado: techTex("QUÉ VA A PASAR", "el significado, no los detalles", TEAL),
    trozo1: techTex("TROZO 1", "", "rgba(255,255,255,0.8)"),
    trozo2: techTex("TROZO 2", "", "rgba(255,255,255,0.8)"),
    trozo3: techTex("TROZO 37", "", "rgba(255,255,255,0.8)"),
    rompe: techTex("SE ROMPE", "con eso basta", TEAL),
    gravedad: techTex("GRAVEDAD"),
    objetos: techTex("OBJETOS"),
    causa: techTex("CAUSA Y EFECTO"),
    modelo: techTex("MODELO", "entrada distinta"),
    colapso: techTex("COLAPSO", "misma respuesta para todo", RED),
    nov: techTex("NOV 2026", "su paper SADL", TEAL),
    runs: techTex("10 ENTRENAMIENTOS", "prueba de su paper"),
    robot: techTex("ROBOT", "entiende qué va a pasar", TEAL),
    genio: techTex("GENIO", "", AMBER),
    humo: techTex("HUMO", "", "#C9D1DD"),
  },
});

// ---------- piezas comunes ----------
const Label: React.FC<{ tex: THREE.Texture; at: [number, number, number]; anchor?: [number, number, number]; w?: number; o: number }> = ({ tex, at, anchor, w = 2.0, o }) => {
  const line = useMemo(() => {
    if (!anchor) return null;
    return new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] - w * 0.48, at[1] + w * 0.08, at[2])]);
  }, [anchor, at, w]);
  if (o <= 0.01) return null;
  return (
    <group>
      <sprite position={[at[0], at[1], at[2]]} scale={[w, w / 4, 1]} renderOrder={7}>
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

const Glow: React.FC<{ tex: THREE.Texture; color: string; pos: [number, number, number]; size: number; o: number }> = ({ tex, color, pos, size, o }) => {
  if (o <= 0.01) return null;
  return (
    <sprite position={pos} scale={[size, size, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
};

const Panel: React.FC<{ tex: THREE.Texture; w: number; h: number; pos?: [number, number, number]; rot?: [number, number, number]; o?: number }> = ({ tex, w, h, pos = [0, 0, 0], rot = [0, 0, 0], o = 1 }) => (
  <mesh position={pos} rotation={rot}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent opacity={o} side={THREE.DoubleSide} toneMapped={false} />
  </mesh>
);

// bloque redondeado con una cara frontal texturizada
const RBox: React.FC<{ w: number; h: number; d: number; color: string; face?: THREE.Texture; emissive?: string; ei?: number }> = ({ w, h, d, color, face, emissive, ei = 0 }) => (
  <group>
    <mesh>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} emissive={emissive ?? "#000"} emissiveIntensity={ei} />
    </mesh>
    {face ? (
      <mesh position={[0, 0, d / 2 + 0.004]}>
        <planeGeometry args={[w * 0.92, h * 0.92]} />
        <meshBasicMaterial map={face} toneMapped={false} />
      </mesh>
    ) : null}
  </group>
);

// birrete (estudiante)
const Cap: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <mesh position={[0, 0.12, 0]} rotation={[0, Math.PI / 4, 0]}>
      <boxGeometry args={[1.25, 0.06, 1.25]} />
      <meshStandardMaterial color="#141A22" roughness={0.5} />
    </mesh>
    <mesh position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.42, 0.46, 0.3, 32]} />
      <meshStandardMaterial color="#1B2330" roughness={0.6} />
    </mesh>
    <mesh position={[0.5, -0.1, 0.0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.45, 8]} />
      <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.4} />
    </mesh>
    <mesh position={[0.5, -0.36, 0]}>
      <sphereGeometry args={[0.06, 12, 12]} />
      <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.6} />
    </mesh>
  </group>
);

// vaso: perfil girado (lathe)
const glassGeo = (() => {
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0, 0));
  pts.push(new THREE.Vector2(0.32, 0));
  pts.push(new THREE.Vector2(0.4, 1.0));
  pts.push(new THREE.Vector2(0.37, 1.0));
  pts.push(new THREE.Vector2(0.29, 0.06));
  pts.push(new THREE.Vector2(0, 0.06));
  return new THREE.LatheGeometry(pts, 48);
})();
const Glass: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <group>
    <mesh geometry={glassGeo}>
      <meshPhysicalMaterial color="#BFEFFF" roughness={0.05} metalness={0} transmission={0.6} transparent opacity={0.55 * o} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.402, 0.402, 1.0, 48, 1, true]} />
      <meshBasicMaterial color={TEAL} transparent opacity={0.12 * o} side={THREE.BackSide} />
    </mesh>
  </group>
);

// trozos del vaso (deterministas)
const SHARDS = Array.from({ length: 42 }).map((_, i) => {
  const a = (i / 42) * Math.PI * 2 + Math.sin(i * 12.9) * 0.4;
  const y = 0.1 + ((i * 37) % 10) / 10;
  const r = 0.38;
  return {
    p0: [Math.cos(a) * r, y, Math.sin(a) * r],
    dir: [Math.cos(a) * (0.9 + (i % 5) * 0.3), 0.6 + ((i * 7) % 5) * 0.25, Math.sin(a) * (0.9 + (i % 3) * 0.4)],
    rot: [i * 0.7, i * 1.3, i * 0.4],
    s: 0.08 + ((i * 13) % 7) * 0.025,
  };
});
const shardGeo = new THREE.TetrahedronGeometry(1, 0);

// ---------- escenas 3D ----------
const HookScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const push = io(t, T.resuelto - 0.1, T.jubilar - T.resuelto + 0.2);
  const fall = inq(t, T.jubilar + 0.15, 0.7);
  const capDrop = 0.75 + 0.25 * outc(t, 0, 0.5);
  return (
    <group>
      {/* pedestal */}
      <mesh position={[0, -1.15, 0]}>
        <cylinderGeometry args={[2.6, 2.7, 0.3, 64]} />
        <meshStandardMaterial color="#12303F" roughness={0.6} />
      </mesh>
      {/* ChatGPT: lo empujan fuera del pedestal */}
      <group position={[0.2 - push * 1.9 - fall * 0.6, -0.1 - fall * 3.2, 0]} rotation={[0, 0.35, fall * 1.4]}>
        <RBox w={1.9} h={1.9} d={0.5} color="#E8EDF1" face={t > T.jubilar ? x.chatDead : x.chat} />
      </group>
      {/* JEPA: el cubo nuevo con birrete */}
      <group position={[2.6 - push * 1.9, -0.25, 0.1]} rotation={[0, -0.4 + Math.sin(t * 1.4) * 0.05, 0]}>
        <RBox w={1.5} h={1.5} d={1.5} color="#0F3546" face={x.letters[0]} emissive={TEAL} ei={0.15} />
        <group position={[0, 0.95 + (1 - capDrop) * 2.5, 0]} rotation={[0.15, 0.3, -0.1]}>
          <Cap s={1.0} />
        </group>
      </group>
      <Glow tex={x.glow} color={TEAL} pos={[2.6 - push * 1.9, -0.25, -0.6]} size={4.5} o={0.35} />
      <Label tex={x.lbl.jepaCube} at={[1.6 - push * 1.4, 1.45, 0.6]} anchor={[2.0 - push * 1.9, 0.6, 0.6]} o={outc(t, 0.5, 0.3) * (1 - outc(t, T.jubilar, 0.25))} />
      <Label tex={x.lbl.llm} at={[-0.4, 1.35, 0.4]} anchor={[0.1 - push * 1.9, 0.9, 0.3]} w={1.7} o={outc(t, 0.9, 0.3) * (1 - outc(t, T.resuelto + 0.3, 0.25))} />
    </group>
  );
};

const StudentScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "student");
  const ring = clamp01((t - T.h24 + 0.1) / 0.5);
  const spin = io(t, T.enX - 0.1, 0.6);
  return (
    <group scale={k} position={[0, -0.45, 0]}>
      <group position={[0, 0.9 - spin * 0.4, 0]} rotation={[0.25, t * 0.5, 0]}>
        <Cap s={1.6} />
      </group>
      <Glow tex={x.glow} color={AMBER} pos={[0, 0.7, -1]} size={5} o={0.25} />
      <Label tex={x.lbl.junhan} at={[0.8, 1.75, 0.4]} anchor={[0.3, 1.25, 0.2]} o={0} />
      <Label tex={x.lbl.zhejiang} at={[-0.6, -0.15, 0.5]} anchor={[-0.4, 0.55, 0.2]} o={outc(t, T.primer + 0.2, 0.3) * (1 - outc(t, T.enX, 0.2))} />
      {/* anillo de 24 h que se llena */}
      <group position={[0, -0.9, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <torusGeometry args={[1.0, 0.035, 12, 96]} />
          <meshBasicMaterial color="#20475A" transparent opacity={outc(t, T.enX, 0.3)} />
        </mesh>
        {ring > 0 ? (
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[1.0, 0.07, 12, 96, Math.PI * 2 * ring]} />
            <meshBasicMaterial color={TEAL} toneMapped={false} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

const LecunScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "lecun");
  const eyes = back(t, T.emoji - 0.05, 0.4);
  const cardOut = io(t, T.emoji - 0.1, 0.4);
  // las pupilas miran a un lado y al otro, como el emoji
  const lookX = Math.sin((t - T.emoji) * 3.2) > 0 ? 0.11 : -0.11;
  return (
    <group scale={k}>
      <group position={[0, 0.5 + cardOut * 0.35, -cardOut * 2.5]} rotation={[0, Math.sin(t * 0.7) * 0.12, 0]}>
        <Panel tex={x.card} w={3.6} h={2.25} o={1 - cardOut * 0.75} />
      </group>
      <Label tex={x.lbl.creador} at={[0.9, -1.0, 0.5]} anchor={[-0.6, -0.45, 0.1]} o={outc(t, T.creador, 0.3) * (1 - cardOut)} />
      {eyes > 0.01 ? (
        <group position={[0, -0.05, 0.8]} scale={eyes}>
          {[-0.62, 0.62].map((ex) => (
            <group key={ex} position={[ex, 0, 0]}>
              <mesh scale={[0.55, 0.72, 0.5]}>
                <sphereGeometry args={[1, 40, 40]} />
                <meshStandardMaterial color="#F7F9FB" roughness={0.3} />
              </mesh>
              <mesh position={[lookX * 1.6, 0.05, 0.42]} scale={[0.22, 0.28, 0.12]}>
                <sphereGeometry args={[1, 24, 24]} />
                <meshStandardMaterial color="#141820" roughness={0.2} />
              </mesh>
              <mesh position={[lookX * 1.6 + 0.07, 0.15, 0.53]}>
                <sphereGeometry args={[0.05, 12, 12]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>
          ))}
        </group>
      ) : null}
    </group>
  );
};

const JepaScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const L = x.lbl;
  const lbls = [L.joint, L.embedding, L.predictive, L.architecture];
  const explode = io(t, T.jepa0 - 0.15, 0.4);
  return (
    <group>
      {x.letters.map((tx, i) => {
        const a = back(t, T.vale + i * 0.09, 0.35);
        const y = 1.2 - explode * i * 0.85;
        const xx = (i - 1.5) * 1.05 * (1 - explode) - explode * 1.3;
        return (
          <group key={i} position={[xx, (1 - explode) * 0.4 + explode * y - 0.6 * (1 - explode), 0]} scale={a * (1 - explode * 0.35)} rotation={[0, (1 - a) * 1.5 + Math.sin(t * 1.2 + i) * 0.08, 0]}>
            <RBox w={0.95} h={0.95} d={0.95} color="#0F3546" face={tx} emissive={TEAL} ei={0.12} />
          </group>
        );
      })}
      {lbls.map((tx, i) => (
        <Label key={i} tex={tx} at={[0.75, 1.25 - i * 0.85, 0.3]} w={1.9} o={outc(t, T.jepa0 - 0.05 + i * 0.07, 0.2)} />
      ))}
    </group>
  );
};

const WordsScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const W = x.words;
  const cyc = [W.cae, W.rompe, W.mueve];
  const qi = Math.floor(Math.max(0, t - T.siguiente) * 8) % 3;
  const toOrb = io(t, T.jepa1 - 0.05, 0.5);
  const orb = back(t, T.predice - 0.1, 0.4);
  const row = [W.el, W.vaso, W.se, t < T.siguiente ? W.q : cyc[qi]];
  return (
    <group>
      {row.map((tx, i) => {
        const a = back(t, T.chatgpt1 + i * 0.12, 0.3);
        const px = (i - 1.5) * 0.92;
        const py = (i % 2 === 0 ? 0.15 : -0.15) * 0;
        return (
          <group key={i} position={[px * (1 - toOrb), py + 0.4, -toOrb * 0.5]} scale={a * (1 - toOrb * 0.9)} rotation={[0, (1 - a) * 0.8, 0]}>
            <Panel tex={tx} w={0.84} h={0.42} />
          </group>
        );
      })}
      <Label tex={x.lbl.siguiente} at={[0.9, 1.35, 0.3]} anchor={[1.38, 0.66, 0]} o={outc(t, T.siguiente, 0.25) * (1 - toOrb)} />
      {orb > 0.01 ? (
        <group position={[0, 0.4, 0]} scale={orb}>
          <mesh rotation={[t * 0.6, t * 0.9, 0]}>
            <icosahedronGeometry args={[0.85, 1]} />
            <meshStandardMaterial color="#0F3546" emissive={TEAL} emissiveIntensity={0.5} wireframe />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.55, 32, 32]} />
            <meshStandardMaterial color={TEAL} emissive={TEAL} emissiveIntensity={0.9} />
          </mesh>
        </group>
      ) : null}
      <Glow tex={x.glow} color={TEAL} pos={[0, 0.4, -0.5]} size={4} o={orb * 0.5} />
      <Label tex={x.lbl.significado} at={[0.7, 1.55, 0.4]} anchor={[0.35, 1.0, 0.2]} o={outc(t, T.predice + 0.2, 0.3)} />
    </group>
  );
};

const GlassScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "glass");
  const slide = io(t, T.cae - 0.2, 0.35);
  const fallT = Math.max(0, t - (T.cae + 0.12));
  const fallY = Math.min(2.2, 4.9 * fallT * fallT);
  const broken = t >= T.rompe - 0.02;
  const bt = Math.max(0, t - T.rompe);
  const spread = outc(t, T.rompe, 0.5);
  const regroup = io(t, T.trozo + 0.1, 0.5);
  const floorY = -1.55;
  return (
    <group scale={k}>
      {/* mesa */}
      <mesh position={[-0.9, 0.55, 0]}>
        <boxGeometry args={[2.6, 0.12, 1.6]} />
        <meshStandardMaterial color="#2B4A58" roughness={0.5} />
      </mesh>
      <mesh position={[-0.9, -0.5, 0]}>
        <boxGeometry args={[0.14, 2.0, 0.14]} />
        <meshStandardMaterial color="#1E3642" />
      </mesh>
      <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 64]} />
        <meshStandardMaterial color="#0F2733" roughness={0.9} />
      </mesh>
      {!broken ? (
        <group position={[-0.2 + slide * 0.75, 0.61 - fallY, 0]} rotation={[0, 0, -slide * 0.2 - fallT * 3.2]}>
          <Glass />
        </group>
      ) : (
        <group position={[0.55, floorY + 0.05, 0]}>
          {SHARDS.map((s, i) => {
            const p = s.p0.map((v, j) => v * 0.3 + s.dir[j] * spread * (j === 1 ? 0.7 : 1.1) * (1 - regroup * 0.85));
            p[1] = Math.max(0.02, p[1] * (1 - outc(bt, 0.25, 0.35)) + 0.02);
            return (
              <mesh key={i} geometry={shardGeo} position={p as [number, number, number]} rotation={s.rot.map((r) => r + spread * 2) as [number, number, number]} scale={s.s}>
                <meshPhysicalMaterial color="#CFF4FF" roughness={0.1} transmission={0.5} transparent opacity={0.8} emissive={TEAL} emissiveIntensity={0.15} />
              </mesh>
            );
          })}
        </group>
      )}
      {/* "cada trozo": etiquetas que sobran, y una sola idea que basta */}
      {[x.lbl.trozo1, x.lbl.trozo2, x.lbl.trozo3].map((tx, i) => (
        <Label key={i} tex={tx} w={1.3} at={[1.3 + (i % 2) * 0.3, -0.2 + i * 0.5, 0.6]} anchor={[0.55 + SHARDS[i * 9].dir[0] * 0.8, floorY + 0.15, SHARDS[i * 9].dir[2] * 0.6]} o={outc(t, T.imaginarte + i * 0.12, 0.2) * (1 - outc(t, T.trozo + 0.1, 0.2))} />
      ))}
      <Label tex={x.lbl.rompe} at={[1.5, -0.75, 0.6]} anchor={[0.55, floorY + 0.25, 0]} o={outc(t, T.trozo + 0.25, 0.3)} />
    </group>
  );
};

const WorldScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = back(t, T.asi - 0.05, 0.5);
  return (
    <group scale={k * 0.8} position={[0, -0.2, 0]}>
      <mesh rotation={[0.3, t * 0.5, 0]}>
        <sphereGeometry args={[1.35, 28, 20]} />
        <meshStandardMaterial color="#0F3546" emissive={TEAL} emissiveIntensity={0.35} wireframe />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.25, 48, 48]} />
        <meshStandardMaterial color="#0B2430" roughness={0.8} />
      </mesh>
      {/* vaso pequeñito sobre el mundo: lo que ha aprendido */}
      <group position={[0, 1.27, 0]} scale={0.35}>
        <Glass />
      </group>
      <Glow tex={x.glow} color={TEAL} pos={[0, 0, -1]} size={5} o={0.3} />
      <Label tex={x.lbl.gravedad} at={[1.35, 1.9, 0.4]} anchor={[0.25, 1.55, 0.2]} w={1.6} o={outc(t, T.asi + 0.3, 0.25)} />
      <Label tex={x.lbl.objetos} at={[1.45, 0.35, 0.8]} anchor={[1.0, 0.3, 0.75]} w={1.6} o={outc(t, T.asi + 0.6, 0.25)} />
      <Label tex={x.lbl.causa} at={[0.9, -1.3, 0.8]} anchor={[0.3, -1.0, 0.75]} w={2.0} o={outc(t, T.mundo0, 0.25)} />
    </group>
  );
};

const SHAPES: ("box" | "sphere" | "cone" | "torus")[] = ["box", "sphere", "cone", "torus"];
const SHAPE_COL = [BLUE, AMBER, GREEN, "#B57BFF"];
const Shape: React.FC<{ kind: (typeof SHAPES)[number]; color: string }> = ({ kind, color }) => (
  <mesh>
    {kind === "box" ? <boxGeometry args={[0.42, 0.42, 0.42]} /> : kind === "sphere" ? <sphereGeometry args={[0.26, 24, 24]} /> : kind === "cone" ? <coneGeometry args={[0.26, 0.5, 24]} /> : <torusGeometry args={[0.2, 0.08, 12, 32]} />}
    <meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={0.2} />
  </mesh>
);
const CollapseScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "collapse");
  const bad = outc(t, T.trampa0 - 0.1, 0.3);
  const stamp = back(t, T.aprueba - 0.05, 0.35);
  return (
    <group scale={k}>
      <group rotation={[0, Math.sin(t * 0.8) * 0.15, 0]}>
        <RBox w={1.3} h={1.3} d={1.3} color={bad > 0.5 ? "#3A1A22" : "#12303F"} emissive={bad > 0.5 ? RED : TEAL} ei={0.25} />
      </group>
      <Label tex={x.lbl.modelo} at={[0.3, 1.15, 0.5]} anchor={[0, 0.66, 0.4]} w={1.6} o={outc(t, T.problema + 0.2, 0.25) * (1 - bad)} />
      <Label tex={x.lbl.colapso} at={[0.3, 1.15, 0.5]} anchor={[0, 0.66, 0.4]} w={1.9} o={bad * (1 - outc(t, T.aprueba - 0.1, 0.2))} />
      {/* entran formas distintas por la izquierda, salen todas iguales por la derecha */}
      {SHAPES.map((s, i) => {
        const t0 = T.responde - 0.1 + i * 0.3;
        const u = clamp01((t - t0) / 1.1);
        if (u <= 0 || u >= 1) return null;
        const xx = -2.4 + u * 4.8;
        const inside = xx > -0.6 && xx < 0.6;
        const after = xx >= 0.6;
        return (
          <group key={i} position={[xx, -0.1 + Math.sin(u * Math.PI) * 0.1, 0]} rotation={[t * 1.5, t * 2, 0]} scale={inside ? 0 : 1}>
            {after ? (
              <mesh>
                <sphereGeometry args={[0.2, 20, 20]} />
                <meshStandardMaterial color={GREY} roughness={0.6} />
              </mesh>
            ) : (
              <Shape kind={s} color={SHAPE_COL[i]} />
            )}
          </group>
        );
      })}
      {stamp > 0.01 ? (
        <group position={[0, -1.25, 0.8]} rotation={[0, 0, -0.12]} scale={stamp}>
          <Panel tex={x.aprobado} w={2.3} h={0.575} />
        </group>
      ) : null}
    </group>
  );
};

const CheckScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "check");
  const n = (t >= T.paper ? 1 : 0) + (t >= T.codigo ? 1 : 0) + (t >= T.dice1 + 0.2 ? 1 : 0);
  return (
    <group scale={k} rotation={[0.08, Math.sin(t * 0.6) * 0.1, 0]}>
      <Panel tex={x.check[n]} w={3.2} h={2.56} pos={[0, 0.3, 0]} />
    </group>
  );
};

const RunsScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "runs");
  const red = t >= T.cinco - 0.05;
  const fixT = T.pasaron + 0.1;
  return (
    <group scale={k}>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = back(t, T.eso + 0.1 + i * 0.05, 0.3);
        const isBad = red && i % 2 === 0;
        const fixed = t > fixT + i * 0.05;
        const col = isBad && !fixed ? RED : fixed && red ? GREEN : "#2E5566";
        const h = 0.4 + (isBad && !fixed ? 0.1 : 0.7) * outc(t, T.freno + i * 0.05, 0.4) + (fixed ? 0.15 * outc(t, fixT + i * 0.05, 0.3) : 0);
        return (
          <mesh key={i} position={[(i - 4.5) * 0.27, -0.9 + (h * a) / 2, 0]} scale={[1, Math.max(0.01, a), 1]}>
            <boxGeometry args={[0.19, h, 0.19]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={col === "#2E5566" ? 0.1 : 0.6} />
          </mesh>
        );
      })}
      <Label tex={x.lbl.nov} at={[0.3, -1.35, 0.4]} o={outc(t, T.freno, 0.3)} />
    </group>
  );
};

const RobotScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "robot");
  const reach = io(t, T.si1 + 0.1, 0.6);
  // el vaso cae otra vez... y esta vez el robot lo coge
  const fallT = Math.max(0, t - (T.si1 + 0.5));
  const gy = Math.max(0.12, 1.9 - 4.9 * fallT * fallT);
  const s1 = -0.9 + reach * 0.7;
  const s2 = 1.2 - reach * 0.6;
  return (
    <group scale={k} position={[0, -0.3, 0]}>
      {/* base */}
      <mesh position={[-1.5, -1.0, 0]}>
        <cylinderGeometry args={[0.55, 0.65, 0.3, 32]} />
        <meshStandardMaterial color="#2B3B46" metalness={0.5} roughness={0.35} />
      </mesh>
      <group position={[-1.5, -0.85, 0]} rotation={[0, 0, s1]}>
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[0.28, 1.6, 0.28]} />
          <meshStandardMaterial color="#DDE3E8" metalness={0.3} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <sphereGeometry args={[0.2, 20, 20]} />
          <meshStandardMaterial color={TEAL} emissive={TEAL} emissiveIntensity={0.5} />
        </mesh>
        <group position={[0, 1.6, 0]} rotation={[0, 0, -s1 - s2 + 0.3]}>
          <mesh position={[0.65, 0, 0]}>
            <boxGeometry args={[1.3, 0.22, 0.22]} />
            <meshStandardMaterial color="#DDE3E8" metalness={0.3} roughness={0.35} />
          </mesh>
          {/* pinza */}
          <mesh position={[1.35, 0.13, 0]}>
            <boxGeometry args={[0.3, 0.05, 0.2]} />
            <meshStandardMaterial color="#2B3B46" />
          </mesh>
          <mesh position={[1.35, -0.13, 0]}>
            <boxGeometry args={[0.3, 0.05, 0.2]} />
            <meshStandardMaterial color="#2B3B46" />
          </mesh>
        </group>
      </group>
      <group position={[0.12, gy, 0]} scale={0.6}>
        <Glass />
      </group>
      <Label tex={x.lbl.robot} at={[0.4, 2.05, 0.5]} anchor={[-1.0, 0.9, 0.2]} o={outc(t, T.robots + 0.1, 0.3)} />
    </group>
  );
};

const OldScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "old");
  const age = io(t, T.viejo - 0.1, 0.6);
  return (
    <group scale={k}>
      <group rotation={[0, 0.3 - age * 0.2, -age * 0.12]} position={[0, -age * 0.25, 0]}>
        <RBox w={2.0} h={2.0} d={0.5} color={age > 0.5 ? "#9AA2AA" : "#E8EDF1"} face={age > 0.5 ? x.chatDead : x.chat} />
      </group>
      {/* polvo que cae */}
      {Array.from({ length: 26 }).map((_, i) => {
        const ph = (t * 0.35 + i * 0.137) % 1;
        return (
          <mesh key={i} position={[((i * 0.73) % 2.6) - 1.3, 1.6 - ph * 3.2, 0.5 + (i % 3) * 0.1]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshBasicMaterial color="#C9D1DD" transparent opacity={age * 0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

const EndScene: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const k = popIn(t, "end");
  const flick = t > T.humo ? (Math.sin(t * 40) > 0.3 ? 0.25 : 1) * (1 - outc(t, T.humo + 0.3, 0.3)) + outc(t, T.humo + 0.3, 0.3) * 0.15 : 1;
  const dim = outc(t, T.sigueme, 0.5);
  return (
    <group scale={k * (1 - dim * 0.25)}>
      {/* bombilla */}
      <group position={[-1.1, 0.3, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.55, 32, 32]} />
          <meshStandardMaterial color="#FFE8B0" emissive={AMBER} emissiveIntensity={1.4 * flick} transparent opacity={0.92} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.4, 24]} />
          <meshStandardMaterial color="#8A939C" metalness={0.7} roughness={0.3} />
        </mesh>
        <Glow tex={x.glow} color={AMBER} pos={[0, 0.25, -0.3]} size={3.2} o={0.6 * flick} />
      </group>
      {/* humo */}
      <group position={[1.1, -0.4, 0]}>
        {Array.from({ length: 14 }).map((_, i) => {
          const ph = (t * 0.45 + i / 14) % 1;
          return (
            <mesh key={i} position={[Math.sin(ph * 6 + i) * 0.25, ph * 2.2, 0]} scale={0.18 + ph * 0.45}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color="#AAB4BE" transparent opacity={(1 - ph) * 0.45} roughness={1} />
            </mesh>
          );
        })}
      </group>
      <Label tex={x.lbl.genio} at={[-0.6, 1.45, 0.4]} w={1.6} o={outc(t, T.genio, 0.25)} />
      <Label tex={x.lbl.humo} at={[1.6, 1.45, 0.4]} w={1.6} o={outc(t, T.humo - 0.05, 0.25)} />
    </group>
  );
};

// ---------- cámara ----------
type Cam = { p: number[]; l: number[] };
const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  const s = sceneStart(id);
  const e = sceneEnd(id);
  const k = io(t, s, e - s);
  switch (id) {
    case "hook":
      return { p: lerp3([2.0, 1.0, 6.4], [-0.2, 0.6, 6.6], k), l: lerp3([1.3, 0.1, 0], [0.2, 0.1, 0], k) };
    case "student":
      return { p: lerp3([-1.2, 1.0, 5.2], [1.0, 0.4, 6.0], k), l: [0, 0.3, 0] };
    case "lecun":
      return { p: lerp3([0.8, 0.4, 5.4], [-0.5, 0.2, 4.8], k), l: [0, 0.2, 0] };
    case "jepa":
      return { p: lerp3([0, 0.6, 6.4], [0.6, 0.1, 5.8], k), l: [0.2, 0.1, 0] };
    case "words":
      return { p: lerp3([-0.6, 0.8, 5.6], [0.5, 0.6, 5.0], k), l: [0, 0.6, 0] };
    case "glass": {
      const k1 = io(t, T.rompe - 0.4, 0.6);
      return { p: lerp3(lerp3([-1.6, 1.6, 5.4], [-0.8, 0.9, 5.4], k), [1.2, 0.6, 4.6], k1), l: lerp3([-0.3, 0.3, 0], [0.7, -0.7, 0], k1) };
    }
    case "world":
      return { p: lerp3([0, 0.3, 5.8], [0.8, 0.5, 5.0], k), l: [0.2, 0.1, 0] };
    case "collapse":
      return { p: lerp3([0, 0.7, 6.2], [0.4, 0.3, 5.6], k), l: [0, 0, 0] };
    case "check":
      return { p: lerp3([0, 0.5, 5.9], [0, 0.35, 5.4], k), l: [0, 0.3, 0] };
    case "runs":
      return { p: lerp3([-0.8, 0.5, 5.0], [0.6, 0.3, 4.6], k), l: [0, -0.1, 0] };
    case "robot":
      return { p: lerp3([1.4, 1.0, 6.4], [-0.6, 0.7, 5.6], k), l: [-0.2, 0.4, 0] };
    case "old":
      return { p: lerp3([0, 0.3, 5.0], [0.3, 0.1, 4.4], k), l: [0, 0, 0] };
    case "end":
      return { p: lerp3([0, 0.6, 5.6], [0, 0.8, 6.4], k), l: [0, 0.4, 0] };
  }
};
const DIST = 1.5;
const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const c0 = camFor(t);
    // todo más lejos: en 9:16 el campo horizontal es estrecho
    const c = { ...c0, p: c0.p.map((v, i) => c0.l[i] + (v - c0.l[i]) * DIST) };
    const hits = [T.jubilar, T.emoji, T.rompe, T.trampa0, T.aprueba, T.cero];
    const h = hits.find((s) => t > s && t < s + 0.3);
    const sh = h !== undefined ? (1 - (t - h) / 0.3) * 0.05 : 0;
    cam.position.set(c.p[0] + Math.sin(t * 0.6) * 0.05 + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.8) * 0.04 + Math.cos(t * 71) * sh, c.p[2]);
    // el mundo queda en la franja central: arriba subtítulos, abajo la mascota
    cam.lookAt(c.l[0], c.l[1] - 0.55, c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = 46;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

const World: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  return (
    <>
      <CamRig />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 6, 5]} intensity={1.3} />
      <pointLight position={[-4, 2, 4]} intensity={16} color={TEAL} />
      <pointLight position={[4, 3, -2]} intensity={10} color={BLUE} />
      {id === "hook" ? <HookScene x={x} /> : null}
      {id === "student" ? <StudentScene x={x} /> : null}
      {id === "lecun" ? <LecunScene x={x} /> : null}
      {id === "jepa" ? <JepaScene x={x} /> : null}
      {id === "words" ? <WordsScene x={x} /> : null}
      {id === "glass" ? <GlassScene x={x} /> : null}
      {id === "world" ? <WorldScene x={x} /> : null}
      {id === "collapse" ? <CollapseScene x={x} /> : null}
      {id === "check" ? <CheckScene x={x} /> : null}
      {id === "runs" ? <RunsScene x={x} /> : null}
      {id === "robot" ? <RobotScene x={x} /> : null}
      {id === "old" ? <OldScene x={x} /> : null}
      {id === "end" ? <EndScene x={x} /> : null}
    </>
  );
};

// ---------- cifras grandes en DOM (nítidas) ----------
const fmt = (n: number) => Math.round(n).toLocaleString("es-ES").replace(/,/g, ".");
const BigNumbers: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  // 3 millones de visitas, contando
  if (t >= T.tres - 0.1 && t < T.yann - 0.05) {
    const v = 3_000_000 * Easing.out(Easing.cubic)(clamp01((t - T.tres) / 1.0));
    const s = sp(T.tres - 0.1);
    return (
      <>
        <Abs style={{ top: 1060, left: 0, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 118, color: "#fff", letterSpacing: -2, transform: `scale(${0.8 + 0.2 * s})`, textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>{fmt(v)}</Abs>
        <Abs style={{ top: 1200, left: 0, width: 1080, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: "rgba(220,232,240,0.8)", letterSpacing: 4, opacity: sp(T.tres + 0.2) }}>
          {t >= T.h24 ? "VISITAS EN 24 H" : "VISITAS"}
        </Abs>
      </>
    );
  }
  // 5 de cada 10 → 0 de cada 10
  if (t >= T.cinco - 0.1 && t < T.si1 - 0.05) {
    const zero = t >= T.cero - 0.05;
    const col = zero ? GREEN : RED;
    return (
      <Abs style={{ top: 460, left: 0, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 128, color: col, transform: `scale(${0.85 + 0.15 * sp(zero ? T.cero - 0.05 : T.cinco - 0.1)})`, textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>
        {zero ? "0" : "5"}
        <span style={{ color: "rgba(255,255,255,0.75)", fontSize: 64 }}> / 10 colapsan</span>
      </Abs>
    );
  }
  return null;
};

// ---------- mascota abajo en el centro ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.jubilar, g: "point" },
  { at: T.junhan, g: "explain" },
  { at: T.tres, g: "cheer" },
  { at: T.yann, g: "explain" },
  { at: T.emoji, g: "point" },
  { at: T.vale, g: "shrug" },
  { at: T.chatgpt1, g: "explain" },
  { at: T.cae, g: "point" },
  { at: T.asi, g: "explain" },
  { at: T.trampa0, g: "shrug" },
  { at: T.aprueba, g: "point" },
  { at: T.mmm, g: "shrug" },
  { at: T.eso, g: "explain" },
  { at: T.cero, g: "cheer" },
  { at: T.robots, g: "point" },
  { at: T.chatgpt2, g: "shrug" },
  { at: T.genio, g: "explain" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = React.useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.6;
  const W = Math.ceil(1400 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [T.tres, T.cero, T.sigueme];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 36 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.35, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  });
  const base = 1985 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

// ---------- subtítulos arriba ----------
const KEY: Record<string, string> = {
  estudiante: AMBER, chatgpt: "#DDE3E8", jubilar: RED, junhan: AMBER, china: AMBER, millones: TEAL, "24": TEAL,
  lecun: TEAL, ojos: AMBER, jepa: TEAL, palabra: AMBER, pasar: TEAL, vaso: BLUE, rompe: RED, trozo: "#C9D1DD",
  mundo: TEAL, trampa: RED, igual: RED, aprueba: GREEN, paper: RED, codigo: RED, exactamente: RED, freno: GREEN,
  "5": RED, cero: GREEN, robots: TEAL, viejo: "#C9D1DD", genio: AMBER, humo: "#C9D1DD",
};
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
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
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <div style={{ position: "absolute", [x]: -7, [y]: -7, width: 10, height: 10, borderRadius: 5, background: "#fff", border: `2px solid ${col}` } as React.CSSProperties} />
);
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 90, width: 900, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const nk = norm(w.w);
        const key = KEY[nk];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "") || w.w;
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 54,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.6)",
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


// ---------- capturas reales (enteras, sin recortar) con caja de selección sobre lo que dice la voz ----------
type Hi = { at: number; r: [number, number, number, number]; col: string };
type Shot = { src: string; iw: number; ih: number; from: number; to: number; w: number; top: number; site: string; light?: boolean; hi: Hi[] };
const SHOTS: Shot[] = [
  { src: "jepa/x_junhan_post.png", iw: 1644, ih: 813, from: T.junhan - 0.08, to: T.yann - 0.08, w: 960, top: 500, site: "x.com/DavidSunok47",
    hi: [ { at: T.junhan, r: [196, 46, 280, 66], col: TEAL }, { at: T.enX, r: [40, 216, 830, 76], col: AMBER } ] },
  { src: "jepa/x_lecun_ojos.png", iw: 1644, ih: 1011, from: T.yann - 0.08, to: T.vale - 0.08, w: 960, top: 470, site: "x.com/ylecun",
    hi: [ { at: T.yann, r: [196, 384, 290, 64], col: TEAL }, { at: T.emoji, r: [40, 550, 104, 80], col: AMBER } ] },
  { src: "jepa/cellcog_sin_codigo.png", iw: 1182, ih: 430, from: T.paper - 0.45, to: T.eso - 0.1, w: 960, top: 560, site: "cellcog.ai · 15 dic 2026", light: true,
    hi: [ { at: T.paper - 0.05, r: [264, 238, 574, 76], col: RED } ] },
  { src: "jepa/arxiv_sadl.png", iw: 1290, ih: 484, from: T.eso - 0.1, to: T.cinco - 0.12, w: 960, top: 560, site: "arxiv.org · paper SADL", light: true,
    hi: [ { at: T.eso, r: [24, 333, 210, 58], col: TEAL }, { at: T.freno, r: [240, 4, 206, 52], col: AMBER } ] },
];
const Shots: React.FC = () => {
  const { t } = useT();
  const sh = SHOTS.find((s) => t >= s.from && t < s.to);
  if (!sh) return null;
  const k = sh.w / sh.iw;
  const h = sh.ih * k;
  const left = (1080 - sh.w) / 2;
  const inn = back(t, sh.from, 0.4);
  const out = 1 - outc(t, sh.to - 0.16, 0.16);
  const cur = [...sh.hi].reverse().find((x) => t >= x.at - 0.05);
  // empuje lento hacia lo que se marca (máx 1.08: la captura nunca se sale del encuadre)
  const z = 1 + 0.06 * io(t, sh.from + 0.2, sh.to - sh.from - 0.2) + (cur ? 0.02 * outc(t, cur.at, 0.4) : 0);
  const ox = sh.w / 2; // centrado en horizontal: con el zoom la captura sigue entera dentro del encuadre
  const oy = cur ? (cur.r[1] + cur.r[3] / 2) * k : h / 2;
  const tilt = (1 - inn) * 14;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(6,16,22,${0.9 * Math.min(inn, out)})` }} />
      <Abs style={{ left, top: sh.top - 52, width: sh.w, fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: "rgba(200,225,235,0.85)", opacity: Math.min(inn, out) }}>
        CAPTURA REAL · {sh.site.toUpperCase()}
      </Abs>
      <div
        style={{
          position: "absolute", left, top: sh.top, width: sh.w, height: h,
          transformOrigin: `${ox}px ${oy}px`,
          transform: `perspective(1600px) translateY(${(1 - inn) * 120}px) rotateX(${tilt}deg) scale(${(0.86 + 0.14 * inn) * z})`,
          opacity: Math.min(1, inn * 1.5) * out,
        }}
      >
        <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.65)", outline: sh.light ? "none" : "2px solid rgba(255,255,255,0.12)", background: sh.light ? "#fff" : "#15202B" }}>
          <Img src={staticFile(sh.src)} style={{ width: sh.w, height: h, display: "block" }} />
        </div>
        {sh.hi.map((x, i) => {
          if (t < x.at - 0.05) return null;
          const d = outc(t, x.at - 0.05, 0.22);
          const [rx, ry, rw, rh] = x.r.map((v) => v * k);
          return (
            <div key={i} style={{ position: "absolute", left: rx - 6, top: ry - 6, width: (rw + 12) * d, height: rh + 12, border: `4px solid ${x.col}`, background: `${x.col}22`, borderRadius: 4, opacity: cur === x ? 1 : 0.55 }}>
              <Corner x="left" y="top" col={x.col} />
              {d > 0.95 ? <Corner x="right" y="bottom" col={x.col} /> : null}
            </div>
          );
        })}
      </div>
    </>
  );
};

const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(34,211,238,0.10) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

const Brand: React.FC = () => (
  <>
    <Abs style={{ left: 40, top: 1440, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.4)" }}>Ilustración</Abs>
    <Abs style={{ right: 40, top: 1440, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>noticiasde.ia</Abs>
  </>
);

export const JepaReel: React.FC = () => {
  const { t } = useT();
  const fonts = useFonts();
  const texs = useMemo(() => (fonts ? buildTexs() : null), [fonts]);
  const flash = CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const fadeOut = clamp01((DURATION - t) / 0.45);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #12303F 0%, #0A1A24 60%)" }} />
      {texs ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 6], fov: 46 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World x={texs} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,26,36,0.88) 0%, rgba(10,26,36,0) 24%, rgba(10,26,36,0) 68%, rgba(10,26,36,0.75) 100%)", pointerEvents: "none" }} />
      <Grain />
      <Shots />
      <BigNumbers />
      <Brand />
      <Presenter />
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.08})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/jepa.wav")} />
    </AbsoluteFill>
  );
};
