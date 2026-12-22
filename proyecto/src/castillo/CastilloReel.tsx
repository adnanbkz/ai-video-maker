// Reel 2026-12-22 "El próximo Claude no te ayudará a crear otra IA" (analogía: castillo con puente levadizo).
// Fuente de la noticia: reel de IG DhNyTntvxR- (solo la noticia; guion y analogía propios).
// Estilo speedy: un solo mundo 3D (castillo de arcilla mate sobre estudio oscuro y cálido, acento naranja),
// cámara que no para, etiquetas finas, subtítulos arriba con caja de selección y la mascota abajo en el centro.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, MONO, SANS, Timing, clamp01, ease, makeA, norm, useSp, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../anthropic.timing.json";
import envJson from "../anthropic.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
const A = makeA(timing.words);
const LAST = timing.words[timing.words.length - 1].end;
export const DURATION = LAST + 1.1;

export const T = {
  proximo: A("próximo"),
  prohibido: A("prohibido"),
  para: A("para"),
  castillo: A("castillo"),
  anthropic: A("anthropic"),
  pueblo: A("pueblo"),
  libros: A("libros"),
  codigo: A("código"),
  mas7: A("más"),
  siete: A("7|siete"),
  piratas: A("piratas"),
  costo: A("costó"),
  mil: A("1.500|mil"),
  demanda: A("demanda"),
  hoy: A("hoy"),
  billones: A("billones"),
  ahora: A("ahora"),
  sube: A("sube"),
  levadizo: A("levadizo"),
  su: A("su"),
  opus: A("opus"),
  entrenar: A("entrenar"),
  da: A("da"),
  tamano: A("tamaño"),
  pero: A("pero"),
  dentro: A("dentro"),
  construyendo: A("construyendo"),
  dicen: A("dicen"),
  seguridad: A("seguridad"),
  chinos: A("chinos"),
  peligrosos: A("peligrosos"),
  elon: A("elon"),
  demasiada: A("demasiada"),
  seg2: A("seguridad", 1),
  puente2: A("puente", 1),
  nadie: A("nadie"),
  igualAt: A("igual"),
  comentarios: A("comentarios"),
};

// ---------- paleta: estudio oscuro y cálido, arcilla crema, un acento naranja ----------
const BG = "#15110E";
const STONE = "#E8DCC6";
const STONE2 = "#D6C6A8";
const ROOF = "#D97757"; // acento
const WOOD = "#8A5A3A";
const WATER = "#1F4C55";
const GROUND = "#2B241F";
const RED = "#FF5C5C";
const GREEN = "#4FD08A";
const GOLD = "#F2B84B";

// ---------- escenas ----------
type SceneId = "hook" | "build" | "pirate" | "pay" | "worth" | "raise" | "block" | "inside" | "safe" | "musk" | "cta";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "hook", at: 0 },
  { id: "build", at: T.para - 0.06 },
  { id: "pirate", at: T.mas7 - 0.08 },
  { id: "pay", at: T.costo - 0.08 },
  { id: "worth", at: T.hoy - 0.08 },
  { id: "raise", at: T.ahora - 0.15 },
  { id: "block", at: T.su - 0.08 },
  { id: "inside", at: T.pero - 0.08 },
  { id: "safe", at: T.dicen - 0.08 },
  { id: "musk", at: T.elon - 0.15 },
  { id: "cta", at: T.seg2 - 0.1 },
];
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const CUTS = [T.para - 0.06];

const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.7)));

// ---------- estado del castillo en función del tiempo ----------
const flash = (t: number) => t >= T.para - 0.06; // a partir de aquí: la historia desde el principio
const wallH = (t: number) => (!flash(t) ? 1.5 : 0.35 + 1.15 * io(t, T.anthropic, T.mas7 - T.anthropic + 0.6));
const keepH = (t: number) => (!flash(t) ? 2.9 : 0.6 + 2.3 * io(t, T.pueblo, T.piratas - T.pueblo + 0.4));
const grow = (t: number) => 1 + 0.16 * back(t, T.billones - 0.35, 0.9);
// puente: 0 = bajado (cruza el foso), 1 = subido (cierra la puerta)
const bridgeK = (t: number) => (!flash(t) ? 1 : io(t, T.sube - 0.05, 1.1));
const moatOuter = (t: number) => 4.7 + 2.3 * io(t, T.demasiada - 0.9, 1.4);

// ---------- texturas ----------
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts castillo"));
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 80px Inter"),
      document.fonts.load("600 80px Inter"),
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
    c.textBaseline = "middle";
    c.shadowColor = "rgba(0,0,0,0.85)";
    c.shadowBlur = 14;
    c.fillStyle = color;
    c.font = "800 66px 'JetBrains Mono'";
    c.fillText(l1, 20, l2 ? 92 : 128);
    if (l2) {
      c.fillStyle = "rgba(255,255,255,0.72)";
      c.font = "700 40px 'JetBrains Mono'";
      c.fillText(l2, 22, 176);
    }
  });

// bandera con el destello naranja (símbolo genérico de Claude dibujado aquí)
const flagTex = () =>
  canvasTex(256, 160, (c) => {
    c.fillStyle = "#F4EEE3";
    c.fillRect(0, 0, 256, 160);
    c.translate(128, 80);
    c.fillStyle = ROOF;
    for (let i = 0; i < 12; i++) {
      c.save();
      c.rotate((i / 12) * Math.PI * 2);
      c.beginPath();
      c.moveTo(-6, 0);
      c.lineTo(0, -58 + (i % 2) * 10);
      c.lineTo(6, 0);
      c.closePath();
      c.fill();
      c.restore();
    }
  });

const stampTex = (txt: string, col: string) =>
  canvasTex(1024, 300, (c) => {
    c.strokeStyle = col;
    c.lineWidth = 16;
    c.strokeRect(24, 24, 976, 252);
    c.fillStyle = col;
    c.font = "800 150px 'JetBrains Mono'";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(txt, 512, 156);
  });

const bookTex = (col: string, pirate: boolean) =>
  canvasTex(128, 192, (c) => {
    c.fillStyle = col;
    c.fillRect(0, 0, 128, 192);
    c.fillStyle = "rgba(255,255,255,0.18)";
    c.fillRect(0, 0, 14, 192);
    if (pirate) {
      // calavera simple
      c.fillStyle = "#F4EEE3";
      c.beginPath();
      c.arc(68, 84, 30, 0, Math.PI * 2);
      c.fill();
      c.fillRect(52, 104, 32, 22);
      c.fillStyle = "#111";
      c.beginPath();
      c.arc(57, 82, 8, 0, Math.PI * 2);
      c.arc(79, 82, 8, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#F4EEE3";
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(34, 140);
      c.lineTo(102, 172);
      c.moveTo(102, 140);
      c.lineTo(34, 172);
      c.stroke();
    } else {
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.fillRect(32, 44, 70, 10);
      c.fillRect(32, 64, 50, 8);
    }
  });

const codeTex = () =>
  canvasTex(192, 192, (c) => {
    c.fillStyle = "#26303C";
    c.fillRect(0, 0, 192, 192);
    c.fillStyle = "#9FE3C4";
    c.font = "800 92px 'JetBrains Mono'";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("{ }", 96, 100);
  });

const shieldTex = () =>
  canvasTex(256, 300, (c) => {
    c.fillStyle = "#3E8F6A";
    c.strokeStyle = "#E9F7EF";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(128, 14);
    c.lineTo(236, 56);
    c.quadraticCurveTo(232, 220, 128, 286);
    c.quadraticCurveTo(24, 220, 20, 56);
    c.closePath();
    c.fill();
    c.stroke();
    // candado
    c.fillStyle = "#E9F7EF";
    c.fillRect(86, 140, 84, 70);
    c.lineWidth = 14;
    c.beginPath();
    c.arc(128, 140, 28, Math.PI, 0);
    c.stroke();
  });

const blueprintTex = () =>
  canvasTex(256, 256, (c) => {
    c.fillStyle = "rgba(90,170,255,0.22)";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(160,210,255,0.9)";
    c.lineWidth = 4;
    c.strokeRect(6, 6, 244, 244);
    c.lineWidth = 1.5;
    for (let i = 32; i < 256; i += 32) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 256);
      c.moveTo(0, i);
      c.lineTo(256, i);
      c.stroke();
    }
  });

type Texs = ReturnType<typeof buildTexs>;
const BOOK_COLS = ["#B4533A", "#3E6C8F", "#6E8F4E", "#8F6E3E", "#7A4E8F", "#C29A3C", "#4E7F7A"];
const buildTexs = () => ({
  flag: flagTex(),
  books: BOOK_COLS.map((c) => bookTex(c, false)),
  pirate: bookTex("#1B1B1D", true),
  code: codeTex(),
  shield: shieldTex(),
  blue: blueprintTex(),
  stampNo: stampTex("PROHIBIDO", RED),
  stampBlk: stampTex("BLOQUEADO", RED),
  lbl: {
    tuIa: techTex("TU IA", "HECHA CON CLAUDE"),
    libros: techTex("LIBROS", "MILLONES DE AUTORES"),
    codigo: techTex("CÓDIGO", "PÚBLICO, DE TODOS"),
    piratas: techTex("+7.000.000", "LIBROS PIRATAS", "#FFD0C0"),
    pago: techTex("1.500 M$", "ACUERDO CON LOS AUTORES", GOLD),
    bolsa: techTex("+2 BILLONES $", "EN BOLSA DESDE NOVIEMBRE", GOLD),
    puente: techTex("PUENTE LEVADIZO", "ANUNCIADO EL 18-DIC"),
    opus: techTex("PRÓXIMO OPUS", "NO AYUDA A PREENTRENAR"),
    lista: techTex("DATOS · ARQUITECTURA", "TOKENIZADOR · OPTIMIZADOR · ESCALA"),
    s: techTex("PEQUEÑA"),
    m: techTex("MEDIANA"),
    l: techTex("GRANDE"),
    dentro: techTex("SUS MODELOS", "SIN ESE LÍMITE", "#FFD9C8"),
    seguridad: techTex("SEGURIDAD", "SU MOTIVO OFICIAL", "#BFF0D4"),
    chinos: techTex("LABS CHINOS"),
    peligro: techTex("MODELOS PELIGROSOS"),
    musk: techTex("ELON MUSK", "«DEMASIADO RADIO DE EXPLOSIÓN»"),
  },
});

// ---------- piezas ----------
const M: React.FC<{ c: string; r?: number; e?: string; ei?: number; o?: number }> = ({ c, r = 0.88, e, ei = 0, o = 1 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={o < 1} opacity={o} />
);

const Label: React.FC<{ tex: THREE.Texture; at: [number, number, number]; anchor?: [number, number, number]; w?: number; o: number }> = ({ tex, at, anchor, w = 2.6, o }) => {
  const line = useMemo(() => {
    if (!anchor) return null;
    return new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] - w * 0.46, at[1] + w * 0.03, at[2])]);
  }, [anchor, at, w]);
  if (o <= 0.01) return null;
  return (
    <group>
      <sprite position={[at[0], at[1], at[2]]} scale={[w, w / 4, 1]} renderOrder={10}>
        <spriteMaterial map={tex} transparent opacity={o} depthTest={false} />
      </sprite>
      {line ? (
        // @ts-ignore
        <line geometry={line} renderOrder={9}>
          <lineBasicMaterial color="#ffffff" transparent opacity={o * 0.6} depthTest={false} />
        </line>
      ) : null}
      {anchor ? (
        <mesh position={anchor} renderOrder={11}>
          <sphereGeometry args={[0.045, 12, 12]} />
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
        g.addColorStop(0.3, "rgba(255,255,255,0.4)");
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

// almenas a lo largo de un muro
const Merlons: React.FC<{ len: number; y: number; axis: "x" | "z" }> = ({ len, y, axis }) => {
  const n = Math.floor(len / 0.42);
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const p = -len / 2 + 0.21 + i * (len / n);
        return (
          <mesh key={i} position={axis === "x" ? [p, y + 0.13, 0] : [0, y + 0.13, p]} castShadow>
            <boxGeometry args={axis === "x" ? [0.24, 0.26, 0.4] : [0.4, 0.26, 0.24]} />
            <M c={STONE} />
          </mesh>
        );
      })}
    </>
  );
};

const Tower: React.FC<{ pos: [number, number, number]; h: number; r?: number; gold?: number }> = ({ pos, h, r = 0.52, gold = 0 }) => (
  <group position={pos}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r * 1.06, h, 28]} />
      <M c={STONE2} />
    </mesh>
    <mesh position={[0, h + 0.05, 0]} castShadow>
      <cylinderGeometry args={[r * 1.12, r * 1.12, 0.12, 28]} />
      <M c={STONE} />
    </mesh>
    <mesh position={[0, h + 0.55, 0]} castShadow>
      <coneGeometry args={[r * 1.2, 0.95, 28]} />
      <M c={gold > 0 ? new THREE.Color(ROOF).lerp(new THREE.Color(GOLD), gold).getStyle() : ROOF} r={0.7} e={GOLD} ei={gold * 0.35} />
    </mesh>
    {/* ventanita */}
    <mesh position={[0, h * 0.7, r * 1.0]}>
      <boxGeometry args={[0.12, 0.26, 0.04]} />
      <meshBasicMaterial color="#2A1E16" />
    </mesh>
  </group>
);

const HALF = 2.15; // medio lado de la muralla
const Castle: React.FC<{ t: number; x: Texs }> = ({ t, x }) => {
  const h = wallH(t);
  const kh = keepH(t);
  const g = grow(t);
  const gold = clamp01(io(t, T.billones - 0.2, 0.8) - io(t, T.ahora, 0.8));
  const bk = bridgeK(t);
  const wave = Math.sin(t * 3) * 0.08;
  // trozos del muro delantero a ambos lados de la puerta
  const gateW = 1.1;
  const sideW = HALF - gateW / 2;
  return (
    <group scale={[g, g, g]}>
      {/* isla */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <cylinderGeometry args={[3.45, 3.6, 0.5, 64]} />
        <M c="#4A3F35" />
      </mesh>
      <mesh position={[0, 0.131, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.45, 64]} />
        <M c="#5C5045" />
      </mesh>
      {/* murallas */}
      {[
        { p: [0, 0, -HALF], axis: "x" as const, len: HALF * 2 },
        { p: [-HALF, 0, 0], axis: "z" as const, len: HALF * 2 },
        { p: [HALF, 0, 0], axis: "z" as const, len: HALF * 2 },
      ].map((w, i) => (
        <group key={i} position={w.p as [number, number, number]}>
          <mesh position={[0, 0.13 + h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={w.axis === "x" ? [w.len, h, 0.36] : [0.36, h, w.len]} />
            <M c={STONE} />
          </mesh>
          <Merlons len={w.len} y={0.13 + h} axis={w.axis} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (gateW / 2 + sideW / 2), 0, HALF]}>
          <mesh position={[0, 0.13 + h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[sideW, h, 0.36]} />
            <M c={STONE} />
          </mesh>
          <Merlons len={sideW} y={0.13 + h} axis="x" />
        </group>
      ))}
      {/* arco de la puerta: dintel + hueco oscuro */}
      <mesh position={[0, 0.13 + h - 0.12, HALF]} castShadow>
        <boxGeometry args={[gateW + 0.1, 0.26, 0.42]} />
        <M c={STONE2} />
      </mesh>
      <mesh position={[0, 0.13 + (h - 0.24) / 2, HALF - 0.05]}>
        <boxGeometry args={[gateW, h - 0.24, 0.3]} />
        <meshBasicMaterial color="#120D0A" />
      </mesh>
      {/* torres de las esquinas */}
      {[
        [-HALF, -HALF],
        [HALF, -HALF],
        [-HALF, HALF],
        [HALF, HALF],
      ].map(([px, pz], i) => (
        <Tower key={i} pos={[px, 0.13, pz]} h={h + 0.55} gold={gold} />
      ))}
      {/* torre del homenaje + bandera */}
      <Tower pos={[0, 0.13, -0.4]} h={kh} r={0.85} gold={gold} />
      <group position={[0, 0.13 + kh + 0.95, -0.4]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.9, 8]} />
          <M c="#3B3029" />
        </mesh>
        <mesh position={[0.36, 0.68, 0]} rotation={[0, wave, 0]}>
          <planeGeometry args={[0.66, 0.42, 8, 2]} />
          <meshStandardMaterial map={x.flag} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      </group>
      {/* puente levadizo: bisagra a ras de la puerta, 0 = tendido sobre el foso */}
      <group position={[0, 0.16, HALF + 0.22]} rotation={[(1 - bk) * (Math.PI / 2) * 0.985, 0, 0]}>
        <mesh position={[0, 0.85, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[gateW - 0.06, 1.7, 0.1]} />
          <M c={WOOD} r={0.8} />
        </mesh>
        {[-0.3, 0, 0.3].map((xx) => (
          <mesh key={xx} position={[xx, 0.85, 0.1]}>
            <boxGeometry args={[0.04, 1.7, 0.02]} />
            <M c="#5E3C26" />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// foso (anillo de agua) y suelo
const Moat: React.FC<{ t: number }> = ({ t }) => {
  const ro = moatOuter(t) * grow(t);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <M c={GROUND} r={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[ro, 96]} />
        <meshStandardMaterial color={WATER} roughness={0.25} metalness={0.1} emissive="#0E2F36" emissiveIntensity={0.5} />
      </mesh>
      {/* borde del foso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
        <ringGeometry args={[ro - 0.06, ro + 0.04, 96]} />
        <meshBasicMaterial color="#6E5E4E" />
      </mesh>
    </>
  );
};

// pueblo: casitas fuera del foso
const HOUSES: { x: number; z: number; r: number; s: number }[] = [
  { x: -5.6, z: 3.2, r: 0.3, s: 1 },
  { x: -6.6, z: 1.2, r: -0.2, s: 0.9 },
  { x: -5.2, z: 5.3, r: 0.6, s: 1.1 },
  { x: -7.2, z: 4.4, r: 0.1, s: 0.85 },
  { x: 5.6, z: 3.4, r: -0.4, s: 1 },
  { x: 6.8, z: 1.4, r: 0.2, s: 0.9 },
  { x: 5.4, z: 5.6, r: -0.1, s: 1.05 },
  { x: 7.4, z: 4.6, r: 0.5, s: 0.85 },
  { x: -3.4, z: 6.6, r: 0.2, s: 0.95 },
  { x: 3.2, z: 6.8, r: -0.3, s: 0.95 },
];
const House: React.FC<{ x: number; z: number; r: number; s: number; push: number }> = ({ x, z, r, s, push }) => {
  const d = Math.hypot(x, z);
  const k = 1 + push / d;
  return (
    <group position={[x * k, 0, z * k]} rotation={[0, r, 0]} scale={[s, s, s]}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.7, 0.7]} />
        <M c="#CDB89A" />
      </mesh>
      <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.66, 0.5, 4]} />
        <M c="#8E5A45" />
      </mesh>
      <mesh position={[0.14, 0.24, 0.36]}>
        <boxGeometry args={[0.16, 0.3, 0.02]} />
        <meshBasicMaterial color="#2A1E16" />
      </mesh>
    </group>
  );
};

// vecinos (peones de arcilla)
const Pawn: React.FC<{ pos: [number, number, number]; col?: string; s?: number }> = ({ pos, col = "#EDE3D2", s = 1 }) => (
  <group position={pos} scale={[s, s, s]}>
    <mesh position={[0, 0.22, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 0.44, 16]} />
      <M c={col} />
    </mesh>
    <mesh position={[0, 0.54, 0]} castShadow>
      <sphereGeometry args={[0.13, 16, 16]} />
      <M c={col} />
    </mesh>
  </group>
);

// piedras que salen del pueblo y vuelan a la muralla
type Fly = { from: [number, number, number]; to: [number, number, number]; t0: number; kind: number; pirate: boolean; rot: number };
const FLY: Fly[] = (() => {
  const out: Fly[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
  const n = 44;
  for (let i = 0; i < n; i++) {
    const h = HOUSES[i % HOUSES.length];
    const side = Math.floor(rnd() * 3);
    const along = (rnd() - 0.5) * 3.6;
    const to: [number, number, number] =
      side === 0 ? [along, 0.6 + rnd() * 1.0, -HALF] : side === 1 ? [-HALF, 0.6 + rnd() * 1.0, along] : [HALF, 0.6 + rnd() * 1.0, along];
    out.push({
      from: [h.x, 0.6, h.z],
      to,
      t0: T.pueblo - 0.2 + (i / n) * (T.piratas + 0.6 - T.pueblo),
      kind: i % 5 === 3 ? -1 : i % BOOK_COLS.length,
      pirate: i % 3 === 1,
      rot: rnd() * 6,
    });
  }
  return out;
})();
const Flyers: React.FC<{ t: number; x: Texs }> = ({ t, x }) => {
  const pir = io(t, T.siete - 0.1, 0.5);
  return (
    <>
      {FLY.map((f, i) => {
        const k = clamp01((t - f.t0) / 1.05);
        if (k <= 0 || k >= 1) return null;
        const e = Easing.inOut(Easing.quad)(k);
        const p = lerp3(f.from, f.to, e);
        p[1] += Math.sin(e * Math.PI) * 3.2;
        const isCode = f.kind < 0;
        const pirate = f.pirate && pir > 0.5;
        const tex = isCode ? x.code : pirate ? x.pirate : x.books[f.kind];
        const s = 1 - 0.3 * clamp01((k - 0.85) / 0.15);
        return (
          <mesh key={i} position={p as [number, number, number]} rotation={[f.rot + t * 3, f.rot * 0.7 + t * 2, 0]} scale={[s, s, s]} castShadow>
            <boxGeometry args={isCode ? [0.34, 0.34, 0.34] : [0.3, 0.42, 0.1]} />
            <meshStandardMaterial map={tex} roughness={0.85} />
          </mesh>
        );
      })}
    </>
  );
};

// pilas de monedas que salen hacia los autores
const Coins: React.FC<{ t: number }> = ({ t }) => {
  const k = io(t, T.mil - 0.1, 1.6);
  const o = 1 - io(t, T.hoy + 0.4, 0.5);
  if (t < T.mil - 0.2 || o <= 0.01) return null;
  return (
    <group>
      {[-0.9, 0, 0.9].map((xx, i) => {
        const z = 2.6 + k * (3.2 + i * 0.2);
        const n = 6 + i * 2;
        return (
          <group key={i} position={[xx * (0.4 + k), 0.02, z]}>
            {Array.from({ length: n }).map((_, j) => (
              <mesh key={j} position={[0, 0.05 + j * 0.075, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.22, 0.065, 24]} />
                <M c={GOLD} r={0.45} e={GOLD} ei={0.15} o={o} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

// maquetas de "tu IA" (planos azules) fuera del foso: pequeña, mediana, grande
const Blueprint: React.FC<{ pos: [number, number, number]; s: number; o: number; tex: THREE.Texture }> = ({ pos, s, o, tex }) => {
  if (o <= 0.01) return null;
  return (
    <group position={pos} scale={[s, s, s]}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.9, 1.2, 0.9]} />
        <meshBasicMaterial map={tex} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <coneGeometry args={[0.66, 0.5, 4]} />
        <meshBasicMaterial color="#8CC8FF" transparent opacity={o * 0.45} wireframe />
      </mesh>
    </group>
  );
};

// constructores de dentro: cubos naranjas que suben torres nuevas sin parar
const Inside: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.pero - 0.3) return null;
  const spots: [number, number][] = [
    [-1.2, 0.8],
    [1.2, 0.7],
    [-0.9, -1.5],
    [1.1, -1.4],
    [0, 1.25],
  ];
  return (
    <group>
      {spots.map(([px, pz], i) => {
        const h = 0.2 + 2.6 * outc(t, T.dentro + i * 0.35, 2.6);
        return (
          <group key={i} position={[px, 0.13, pz]}>
            <mesh position={[0, h / 2, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.3, h, 20]} />
              <M c={STONE} />
            </mesh>
            <mesh position={[0, h + 0.25, 0]} castShadow>
              <coneGeometry args={[0.34, 0.5, 20]} />
              <M c={ROOF} r={0.7} />
            </mesh>
            {/* bloque constructor que sube con la torre */}
            <mesh position={[0.36, h * 0.85 + Math.sin(t * 8 + i) * 0.05, 0.2]} rotation={[0, t * 2 + i, 0]} castShadow>
              <boxGeometry args={[0.16, 0.16, 0.16]} />
              <M c={ROOF} e={ROOF} ei={0.5} r={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---------- cámara ----------
type Cam = { p: number[]; l: number[] };
const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  switch (id) {
    case "hook": {
      const k = io(t, 0, T.para);
      return { p: lerp3([2.2, 3.0, 12.0], [0.3, 3.4, 12.6], k), l: [0, 1.6, 3.0] };
    }
    case "build": {
      const k1 = io(t, T.para - 0.06, T.anthropic - T.para + 0.4);
      const k2 = io(t, T.pueblo - 0.2, T.mas7 - T.pueblo);
      const p0 = [0, 13, 15];
      const p1 = [-6.5, 7.5, 12.5];
      const p2 = [6.0, 6.5, 12.5];
      return { p: lerp3(lerp3(p0, p1, k1), p2, k2), l: lerp3([0, 0.5, 0], [0, 1.2, 0], k1) };
    }
    case "pirate": {
      const k = io(t, T.mas7, T.costo - T.mas7);
      return { p: lerp3([5.5, 5.5, 9.5], [-3.5, 4.2, 8.8], k), l: [0, 1.3, 0] };
    }
    case "pay": {
      const k = io(t, T.costo, T.hoy - T.costo);
      return { p: lerp3([2.5, 3.2, 11.5], [-1.0, 2.6, 12.5], k), l: lerp3([0, 0.8, 3.5], [0, 0.6, 5.0], k) };
    }
    case "worth": {
      const k = io(t, T.hoy, T.ahora - T.hoy);
      return { p: lerp3([0, 9, 13], [3.5, 5.0, 10], k), l: [0, 1.8, 0] };
    }
    case "raise": {
      const k = io(t, T.ahora - 0.15, T.su - T.ahora);
      return { p: lerp3([4.0, 3.6, 11.5], [1.0, 3.0, 10.5], k), l: [0, 1.3, 2.4] };
    }
    case "block": {
      const k1 = io(t, T.su, T.da - T.su);
      const k2 = io(t, T.da - 0.2, T.pero - T.da);
      return { p: lerp3(lerp3([0, 3.8, 13.0], [-1.6, 3.5, 12.4], k1), [1.6, 3.6, 12.6], k2), l: [0, 1.5, 5.6] };
    }
    case "inside": {
      const k = io(t, T.pero - 0.08, 1.6);
      const k2 = io(t, T.construyendo, T.dicen - T.construyendo);
      return { p: lerp3(lerp3([0, 4.0, 11], [0.3, 9.5, 5.2], k), [-2.0, 9.0, 4.6], k2), l: [0, 1.4, -0.2] };
    }
    case "safe": {
      const k = io(t, T.dicen, T.elon - T.dicen);
      return { p: lerp3([0, 4.5, 12], [0, 6.2, 15], k), l: lerp3([0, 1.6, 0], [0, 2.0, -5], k) };
    }
    case "musk": {
      const k = io(t, T.elon - 0.15, T.seg2 - T.elon + 0.3);
      return { p: lerp3([0, 14, 13], [0, 19, 10], k), l: [0, 0, 0.5] };
    }
    case "cta": {
      const k = io(t, T.seg2 - 0.1, DURATION - T.seg2);
      return { p: lerp3([-4.5, 5.0, 13], [1.8, 3.4, 12.6], k), l: lerp3([0, 1.4, 0], [0, 1.5, 2.6], k) };
    }
  }
};
const DIST = 1.12;
const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const c0 = camFor(t);
    const c = { ...c0, p: c0.p.map((v, i) => c0.l[i] + (v - c0.l[i]) * DIST) };
    const hits = [T.prohibido, T.piratas, T.levadizo + 0.3, T.tamano];
    const h = hits.find((s) => t > s && t < s + 0.4);
    const sh = h !== undefined ? (1 - (t - h) / 0.4) * 0.07 : 0;
    cam.position.set(c.p[0] + Math.sin(t * 0.7) * 0.08 + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.9) * 0.06 + Math.cos(t * 71) * sh, c.p[2]);
    // el mundo queda en la franja central: subtítulos arriba y mascota abajo
    cam.lookAt(c.l[0], c.l[1] - 0.9, c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = 44;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

const World: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const L = x.lbl;
  const push = moatOuter(t) - 4.7;
  const fogFar = id === "musk" ? 60 : id === "build" || id === "safe" ? 42 : 34;
  // apariciones de etiquetas
  const on = (a: number, b: number) => clamp01(outc(t, a, 0.3) - outc(t, b, 0.25));
  const bpO = flash(t) ? on(T.su - 0.05, T.pero) : on(0, T.para - 0.06);
  const stampK = flash(t) ? back(t, T.tamano - 0.15, 0.4) : back(t, T.prohibido, 0.4);
  const g = grow(t);
  return (
    <>
      <CamRig />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 14, fogFar]} />
      <hemisphereLight args={["#FFE9D2", "#2A1E16", 0.55]} />
      <directionalLight
        position={[-6, 11, 8]}
        intensity={2.1}
        color="#FFE2C4"
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
      />
      <pointLight position={[5, 3, 6]} intensity={22} color="#FF9C6E" distance={20} />
      <Moat t={t} />
      <Castle t={t} x={x} />
      {HOUSES.map((h, i) => (
        <House key={i} {...h} push={push} />
      ))}
      {/* vecinos fuera del foso */}
      {[
        [-4.6, 4.9],
        [-3.9, 5.8],
        [4.4, 5.1],
        [3.7, 6.0],
        [-1.5, 6.6],
        [1.3, 6.9],
        [-6.2, 2.6],
        [6.3, 2.8],
      ].map(([px, pz], i) => {
        const d = Math.hypot(px, pz);
        const k = 1 + (push * 1.05) / d;
        return <Pawn key={i} pos={[px * k, 0, pz * k]} />;
      })}
      <Flyers t={t} x={x} />
      <Coins t={t} />
      <Inside t={t} />
      {/* autores que reciben el pago */}
      {t > T.costo - 0.2 && t < T.hoy + 1 ? (
        <group>
          {[-1.6, -0.8, 0, 0.8, 1.6].map((xx, i) => (
            <Pawn key={i} pos={[xx * 1.2, 0, 7.4 + (i % 2) * 0.4]} col="#F2D7B6" s={1.1} />
          ))}
        </group>
      ) : null}
      {/* maquetas de "tu IA" */}
      {flash(t) ? (
        <>
          <Blueprint pos={[-2.2, 0, 6.3]} s={0.6} o={bpO} tex={x.blue} />
          <Blueprint pos={[0, 0, 6.6]} s={0.9} o={bpO * clamp01(outc(t, T.da - 0.1, 0.3))} tex={x.blue} />
          <Blueprint pos={[2.4, 0, 6.3]} s={1.25} o={bpO * clamp01(outc(t, T.igualAt, 0.3))} tex={x.blue} />
        </>
      ) : (
        <Blueprint pos={[0, 0, 5.9]} s={1.0} o={bpO} tex={x.blue} />
      )}
      {/* sello rojo */}
      {stampK > 0.01 && (flash(t) ? t < T.pero : t < T.para - 0.06) ? (
        <sprite position={flash(t) ? [0, 2.4, 6.6] : [0, 2.2, 6.0]} scale={[2.6 * stampK, 0.76 * stampK, 1]} renderOrder={12}>
          <spriteMaterial map={flash(t) ? x.stampBlk : x.stampNo} transparent depthTest={false} />
        </sprite>
      ) : null}
      {/* etiquetas */}
      <Label tex={L.tuIa} at={[1.92, 0.75, 6.8]} anchor={[0.5, 0.6, 6.2]} o={on(1.0, T.para - 0.1)} w={2.2} />
      <Label tex={L.libros} at={[-3.0, 4.6, 1.0]} anchor={[-4.6, 3.0, 2.0]} o={on(T.libros, T.mas7)} />
      <Label tex={L.codigo} at={[3.2, 4.4, 1.2]} anchor={[4.4, 3.0, 2.4]} o={on(T.codigo, T.mas7)} />
      <Label tex={L.puente} at={[1.6, 2.6, 4.0]} anchor={[0.3, 1.2, 2.6]} o={on(T.sube, T.su)} w={2.8} />
      <Label tex={L.opus} at={[0.8, 2.7, 3.6]} anchor={[0, 1.6, 2.5]} o={on(T.opus, T.da)} w={2.8} />
      <Label tex={L.lista} at={[0.8, 2.7, 3.6]} anchor={[0, 1.6, 2.5]} o={on(T.entrenar + 0.2, T.pero)} w={3.4} />
      <Label tex={L.s} at={[-2.2, 1.35, 7.2]} o={on(T.da - 0.05, T.pero) * 0.9} w={1.3} />
      <Label tex={L.m} at={[0.2, 1.75, 7.6]} o={on(T.da + 0.15, T.pero) * 0.9} w={1.3} />
      <Label tex={L.l} at={[2.7, 2.25, 7.4]} o={on(T.igualAt, T.pero) * 0.9} w={1.3} />
      <Label tex={L.dentro} at={[-0.2, 4.6, 0.4]} anchor={[-1.2, 2.6, 0.8]} o={on(T.dentro, T.dicen)} w={2.6} />
      <Label tex={L.seguridad} at={[1.6, 3.4, 3.4]} anchor={[0, 2.0, 2.5]} o={on(T.seguridad - 0.05, T.elon)} w={2.6} />
      <Label tex={L.chinos} at={[-6.0, 4.6, -12]} o={on(T.chinos - 0.1, T.elon)} w={2.6} />
      <Label tex={L.peligro} at={[6.4, 4.6, -12]} o={on(T.peligrosos - 0.1, T.elon)} w={3.2} />
      <Label tex={L.musk} at={[0.3, 3.0, -4.2]} o={on(T.elon, T.seg2)} w={4.6} />
      {/* escudo en la puerta */}
      {(() => {
        const k = back(t, T.seguridad - 0.1, 0.45) * (1 - outc(t, T.elon, 0.3)) + back(t, T.seg2 - 0.05, 0.45);
        if (k <= 0.01) return null;
        return (
          <sprite position={[0, 2.4 * g, HALF * g + 0.6]} scale={[0.9 * k, 1.05 * k, 1]} renderOrder={12}>
            <spriteMaterial map={x.shield} transparent depthTest={false} />
          </sprite>
        );
      })()}
      {/* castillos lejanos en la niebla: otros laboratorios */}
      {t > T.dicen - 0.2 && t < T.elon + 0.5 ? (
        <>
          {[
            [-6.0, -12, 1.3],
            [6.4, -12, 1.5],
          ].map(([px, pz, s], i) => (
            <group key={i} position={[px, 0, pz]} scale={[s, s, s]}>
              <Tower pos={[-0.6, 0, 0]} h={1.6} r={0.42} />
              <Tower pos={[0.6, 0, 0]} h={2.1} r={0.42} />
              <mesh position={[0, 0.6, 0]} castShadow>
                <boxGeometry args={[1.2, 1.2, 0.36]} />
                <M c={STONE2} />
              </mesh>
            </group>
          ))}
        </>
      ) : null}
      <Glow color={ROOF} pos={[0, 4.2 * g, -0.4]} size={4.5} o={0.12 + 0.25 * clamp01(io(t, T.billones - 0.2, 0.6) - io(t, T.ahora, 0.6))} />
      <Glow color="#FFB27A" pos={[0, 2.2, 0.5]} size={2.6} o={on(T.dentro, T.dicen) * 0.45} />
    </>
  );
};

// ---------- presentador abajo en el centro (mascota) ----------
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.castillo, g: "point" },
  { at: T.anthropic, g: "explain" },
  { at: T.piratas, g: "shrug" },
  { at: T.costo, g: "explain" },
  { at: T.billones, g: "cheer" },
  { at: T.sube, g: "point" },
  { at: T.su, g: "explain" },
  { at: T.tamano, g: "shrug" },
  { at: T.pero, g: "point" },
  { at: T.dicen, g: "explain" },
  { at: T.elon, g: "shrug" },
  { at: T.seg2, g: "explain" },
  { at: T.comentarios - 0.4, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => ENV[Math.floor(t * 30)] ?? 0;
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = React.useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const s = 0.6;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : sp(MASCOT_IN, 170, 14);
  const hops = [T.piratas, T.billones, T.tamano];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 36 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.3, look, ...GEST[gestAt(t)](t) });
  });
  const base = 1985 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

// ---------- subtítulos arriba, palabra a palabra, palabra clave en caja de selección ----------
const KEY: Record<string, string> = {
  claude: ROOF,
  prohibido: RED,
  castillo: ROOF,
  anthropic: ROOF,
  pueblo: GOLD,
  piratas: RED,
  "1.500": GOLD,
  billones: GOLD,
  levadizo: ROOF,
  opus: ROOF,
  tamano: RED,
  dentro: GREEN,
  seguridad: GREEN,
  musk: GOLD,
  comentarios: GOLD,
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
        const key = KEY[norm(w.w)];
        const txt = w.w.replace(/[,:;…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 52,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(240,236,230,0.6)",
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

// cifra grande contando en vivo (piratas, pago, valor)
const Counter: React.FC = () => {
  const { t } = useT();
  const items = [
    { a: T.siete - 0.05, b: T.costo - 0.1, from: 0, to: 7000000, suf: "", sub: "LIBROS PIRATAS", col: "#FFFFFF" },
    { a: T.mil - 0.05, b: T.hoy - 0.1, from: 0, to: 1500, suf: " M$", sub: "PARA CERRAR LA DEMANDA", col: GOLD },
    { a: T.billones - 0.3, b: T.ahora - 0.05, from: 0, to: 2, suf: " BILLONES $", sub: "EN BOLSA DESDE NOVIEMBRE", col: GOLD },
  ];
  const it = items.find((x) => t >= x.a && t < x.b + 0.25);
  if (!it) return null;
  const k = outc(t, it.a, 0.9);
  const o = clamp01((t - it.a) / 0.15) * clamp01((it.b + 0.25 - t) / 0.25);
  const v = Math.round(it.from + (it.to - it.from) * k);
  const txt = (it.to === 7000000 ? "+" : "") + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + it.suf;
  return (
    <Abs style={{ top: 1160, left: 0, width: 1080, textAlign: "center", opacity: o }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: it.col, letterSpacing: -2, textShadow: "0 6px 24px rgba(0,0,0,0.8)" }}>{txt}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.7)", letterSpacing: 3, marginTop: 2 }}>{it.sub}</div>
    </Abs>
  );
};

const Brand: React.FC = () => (
  <>
    <Abs style={{ left: 40, top: 1500, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.4)" }}>Ilustración</Abs>
    <Abs style={{ right: 40, top: 1500, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>noticiasde.ia</Abs>
  </>
);

export const CastilloReel: React.FC = () => {
  const { t } = useT();
  const fonts = useFonts();
  const texs = useMemo(() => (fonts ? buildTexs() : null), [fonts]);
  const fl = CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.14), 0);
  const fadeOut = clamp01((DURATION - t) / 0.45);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {texs ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} shadows camera={{ position: [0, 3, 12], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <World x={texs} />
        </ThreeCanvas>
      ) : null}
      {/* viñeta + degradados para subtítulos (arriba) y presentador (abajo) */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(8,6,4,0.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(21,17,14,0.9) 0%, rgba(21,17,14,0) 24%, rgba(21,17,14,0) 64%, rgba(21,17,14,0.75) 100%)", pointerEvents: "none" }} />
      <Counter />
      <Brand />
      <Presenter />
      <Captions />
      {fl > 0 ? <AbsoluteFill style={{ background: `rgba(255,240,225,${fl * 0.14})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/anthropic.wav")} />
    </AbsoluteFill>
  );
};

// Portada 1080x1920 (sin cara): el castillo con el puente subido + titular.
export const PORTADA_T = T.prohibido + 0.9;
const PortadaMundo: React.FC = () => {
  const fonts = useFonts();
  const texs = useMemo(() => (fonts ? buildTexs() : null), [fonts]);
  return texs ? (
    <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} shadows camera={{ position: [0, 3, 12], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
      <World x={texs} />
    </ThreeCanvas>
  ) : null;
};
export const CastilloPortada: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <Sequence from={-Math.round(PORTADA_T * 30)}>
      <PortadaMundo />
    </Sequence>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(21,17,14,0.95) 0%, rgba(21,17,14,0.55) 30%, rgba(21,17,14,0) 48%, rgba(21,17,14,0) 70%, rgba(21,17,14,0.85) 100%)" }} />
    <div style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 900, color: "#fff", fontSize: 112, lineHeight: 1.02, letterSpacing: -2, textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
      CLAUDE TE <span style={{ background: "#D97757", padding: "0 18px", borderRadius: 14 }}>PROHÍBE</span>
      <br />CREAR OTRA IA
    </div>
    <div style={{ position: "absolute", bottom: 300, left: 0, right: 0, textAlign: "center", fontFamily: MONO, fontWeight: 800, color: "#F3E6CF", fontSize: 44, letterSpacing: 2 }}>
      ANTHROPIC SUBE EL PUENTE
    </div>
  </AbsoluteFill>
);
