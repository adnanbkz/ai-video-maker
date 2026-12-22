// Reel "¿Multa de 10.000 $ por descargar Qwen?" (ley TRACE, H.R. 11301) · 2026-12-22.
// Voz IA Emilio (eleven_v4, una toma por frase, tono moderado: Adnan pidió bajar el entusiasmo).
// Mundo: el estudio oscuro de plastilina mate de los reels wifi / Muse Glimmer, con piezas 3D propias
// (botón de descargar, sello de multa, portátil, archivador, servidor, calendario) y capturas reales:
// el texto oficial del proyecto de ley en govinfo.gov y la página de qwen4 en Ollama. Mascota abajo en el centro.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Abs, SANS, MONO, Timing, clamp01, ease, norm, useT } from "../kit/motion";
import { Mascota3D, Gesto3D } from "../kit/mascota3d";
import { StudioSky, StudioFloor } from "../wifi/escena2";
import timingJson from "../trace.timing.json";
import envJson from "../trace.env.json";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.words[timing.words.length - 1].end + 1.0;

const A = (word: string, n = 0): number => {
  const alts = word.split("|").map(norm);
  const hits = timing.words.filter((x) => alts.includes(norm(x.w)));
  const h = n < 0 ? hits[hits.length + n] : hits[n];
  if (h) return h.start;
  throw new Error(`Palabra no encontrada: ${word} (#${n})`);
};

export const T = {
  diez: A("diez|10.000|10000"),
  descargar: A("descargar"),
  qwen: A("qwen"),
  pues: A("pues"),
  no: A("no"),
  existe: A("existe"),
  eso: A("eso"),
  es: A("es", 1),
  trace: A("trace"),
  proyecto: A("proyecto"),
  hugging: A("hugging"),
  nombre: A("nombre"),
  email: A("email"),
  telefono: A("teléfono"),
  chinas: A("chinas"),
  deepseek: A("deepseek"),
  guardar: A("guardar"),
  ip: A("ip"),
  dos: A("dos"),
  multa2: A("multa", 1),
  diez2: A("diez|10.000|10000", 1),
  falsos: A("falsos"),
  mentir: A("mentir"),
  descargar2: A("descargar", 1),
  aunque: A("aunque"),
  espana: A("españa"),
  americanas: A("americanas"),
  igual: A("igual"),
  pero2: A("pero", 1),
  ley2: A("ley", 1),
  tres: A("tres|3"),
  cae: A("cae"),
  hoy: A("hoy"),
  ollama: A("ollama"),
  registrarte: A("registrarte"),
  parece: A("parece"),
  datos2: A("datos", 1),
  end: timing.words[timing.words.length - 1].end,
};

export const C = {
  qwen: "#615CED",
  qwenL: "#8E8AF7",
  cyan: "#22E4FF",
  green: "#2BEA8A",
  yellow: "#FFD23F",
  orange: "#FF8A3D",
  red: "#FF3D5E",
  white: "#FFFFFF",
};

const PH = {
  hook: [0, T.pues - 0.05],
  nope: [T.pues - 0.05, T.es - 0.05],
  law: [T.es - 0.05, T.hugging - 0.05],
  form: [T.hugging - 0.05, T.guardar - 0.05],
  log: [T.guardar - 0.05, T.multa2 - 0.15],
  fine: [T.multa2 - 0.15, T.aunque - 0.05],
  spain: [T.aunque - 0.05, T.pero2 - 0.05],
  deadline: [T.pero2 - 0.05, T.hoy - 0.05],
  ollama: [T.hoy - 0.05, T.parece - 0.3],
  cta: [T.parece - 0.3, 999],
} as const;
type PhK = keyof typeof PH;
const inPh = (t: number, k: PhK) => t >= PH[k][0] && t < PH[k][1];
const phOf = (t: number): PhK => (Object.keys(PH) as PhK[]).find((k) => inPh(t, k)) ?? "cta";
// aparece al entrar en la fase y se va al salir
const pop = (t: number, tin: number, tout: number) => Math.min(ease(t, tin, 0.28), 1 - ease(t, tout - 0.2, 0.2));

// ================= 3D =================
const RoundBox: React.FC<{ w: number; h: number; d: number; r?: number; color: string; emissive?: string; ei?: number; rough?: number; metal?: number; position?: [number, number, number]; rotation?: [number, number, number]; map?: THREE.Texture }> = ({
  w, h, d, r = 0.1, color, emissive, ei = 0, rough = 0.72, metal = 0, position, rotation, map,
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    s.moveTo(x + rr, y);
    s.lineTo(x + w - rr, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rr);
    s.lineTo(x + w, y + h - rr);
    s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    s.lineTo(x + rr, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rr);
    s.lineTo(x, y + rr);
    s.quadraticCurveTo(x, y, x + rr, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, d - rr), bevelEnabled: true, bevelThickness: rr / 2, bevelSize: rr / 2, bevelSegments: 4, curveSegments: 8 });
    g.center();
    return g;
  }, [w, h, d, r]);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: emissive ?? "#000000", emissiveIntensity: ei }),
    [color, emissive, ei, rough, metal],
  );
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={mat} />
      {map ? (
        <mesh position={[0, 0, d / 2 + 0.012]}>
          <planeGeometry args={[w * 0.92, h * 0.86]} />
          <meshBasicMaterial map={map} transparent toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// textura de texto en un canvas (síncrona, sin cargar imágenes)
const useTextTex = (lines: { txt: string; size: number; color: string; weight?: number; font?: string }[], w: number, h: number, bg?: string) =>
  useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d")!;
    if (bg) {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    const total = lines.reduce((a, l) => a + l.size * 1.15, 0);
    let y = h / 2 - total / 2;
    lines.forEach((l) => {
      g.font = `${l.weight ?? 900} ${l.size}px ${l.font ?? "Inter, sans-serif"}`;
      g.fillStyle = l.color;
      g.fillText(l.txt, w / 2, y + (l.size * 1.15) / 2);
      y += l.size * 1.15;
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(lines), w, h, bg]);

// Botón gigante de "Descargar" con flecha. ok: 0..1 se vuelve verde
const DownloadButton: React.FC<{ t: number; position: [number, number, number]; scale: number; ok: number; rot?: number }> = ({ t, position, scale, ok, rot = 0 }) => {
  const col = new THREE.Color(C.qwen).lerp(new THREE.Color("#1FB872"), ok).getStyle();
  const tex = useTextTex([{ txt: "DESCARGAR", size: 120, color: "#FFFFFF" }], 1024, 256);
  const arrow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.6 }), []);
  const bob = Math.sin(t * 2.2) * 0.06;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={scale} rotation={[0.05, rot + Math.sin(t * 0.8) * 0.12, 0]}>
      <RoundBox w={4.6} h={1.3} d={0.7} r={0.5} color="#2C2236" position={[0, -0.12, -0.12]} />
      <RoundBox w={4.4} h={1.2} d={0.6} r={0.48} color={col} emissive={col} ei={0.12} rough={0.55} />
      <mesh position={[0.55, 0, 0.33]}>
        <planeGeometry args={[3.0, 0.75]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <group position={[-1.55, 0, 0.35]} scale={0.9}>
        <mesh material={arrow} position={[0, 0.12, 0]}>
          <boxGeometry args={[0.16, 0.5, 0.12]} />
        </mesh>
        <mesh material={arrow} position={[0, -0.2, 0]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.24, 0.26, 3]} />
        </mesh>
        <mesh material={arrow} position={[0, -0.4, 0]}>
          <boxGeometry args={[0.6, 0.08, 0.12]} />
        </mesh>
      </group>
    </group>
  );
};

// Sello rojo de multa (disco de goma con mango)
const Stamp: React.FC<{ position: [number, number, number]; rot: [number, number, number]; scale: number }> = ({ position, rot, scale }) => {
  const tex = useTextTex(
    [
      { txt: "MULTA", size: 70, color: "#FFE3E8" },
      { txt: "10.000 $", size: 110, color: "#FFFFFF" },
    ],
    512,
    512,
    "#C81E38",
  );
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D8243F", roughness: 0.6 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7A4A2C", roughness: 0.8 }), []);
  return (
    <group position={position} rotation={rot} scale={scale}>
      <mesh material={body} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 0.28, 48]} />
      </mesh>
      <mesh position={[0, 0, 0.145]}>
        <circleGeometry args={[1.02, 48]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh material={wood} position={[0, 0, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.3, 0.7, 24]} />
      </mesh>
      <mesh material={wood} position={[0, 0, -0.9]}>
        <sphereGeometry args={[0.42, 24, 24]} />
      </mesh>
    </group>
  );
};

// Portátil con pantalla de código
const useCodeTex = (accent: string) =>
  useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 1024;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#0E1420";
    g.fillRect(0, 0, 512, 1024);
    const cols = [accent, "#8FA3BF", "#FFD23F", "#2BEA8A", "#C7D2E4"];
    let y = 20;
    let s = 5;
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    while (y < 1010) {
      let x = 20 + Math.floor(rnd() * 4) * 26;
      const n = 1 + Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) {
        const w = 30 + rnd() * 120;
        g.fillStyle = cols[Math.floor(rnd() * cols.length)];
        g.globalAlpha = 0.85;
        g.fillRect(x, y, w, 12);
        x += w + 14;
      }
      y += 26;
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 0.5);
    return tex;
  }, [accent]);

const Laptop: React.FC<{ t: number; color?: string; accent?: string; position?: [number, number, number]; rotY?: number; scale?: number }> = ({
  t, color = "#3A3433", accent = C.qwenL, position, rotY = 0, scale = 1,
}) => {
  const tex = useCodeTex(accent);
  tex.offset.y = (t * 0.06) % 1;
  const scr = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <RoundBox w={3.0} h={0.14} d={2.0} r={0.06} color={color} position={[0, 0.07, 0]} />
      <RoundBox w={1.0} h={0.02} d={0.55} r={0.01} color="#2A2524" position={[0, 0.15, 0.55]} />
      <group position={[0, 0.12, -0.95]} rotation={[-0.22, 0, 0]}>
        <RoundBox w={3.0} h={1.95} d={0.1} r={0.06} color={color} position={[0, 0.98, 0]} />
        <mesh position={[0, 0.98, 0.056]} material={scr}>
          <planeGeometry args={[2.72, 1.68]} />
        </mesh>
        <pointLight position={[0, 1.0, 0.8]} intensity={4} distance={4} color={accent} />
      </group>
    </group>
  );
};

// Archivador: el cajón de arriba sale con fichas dentro
const Cabinet: React.FC<{ position: [number, number, number]; scale: number; open: number }> = ({ position, scale, open }) => {
  const card = useMemo(() => new THREE.MeshStandardMaterial({ color: "#F2E8D8", roughness: 0.9 }), []);
  return (
    <group position={position} scale={scale} rotation={[0, -0.45, 0]}>
      <RoundBox w={2.2} h={3.6} d={2.0} r={0.08} color="#5E6B78" metal={0.2} rough={0.55} position={[0, 1.8, 0]} />
      {[0, 1, 2].map((i) => {
        const z = i === 0 ? open * 1.4 : 0;
        return (
          <group key={i} position={[0, 3.0 - i * 1.15, 0.02 + z]}>
            <RoundBox w={2.0} h={1.0} d={1.96} r={0.06} color="#7A8896" metal={0.2} rough={0.5} />
            <RoundBox w={0.7} h={0.14} d={0.12} r={0.05} color="#D9DEE3" metal={0.6} rough={0.3} position={[0, 0.1, 1.02]} />
            {i === 0 &&
              open > 0.05 &&
              [0, 1, 2, 3, 4, 5].map((k) => (
                <mesh key={k} material={card} position={[0, 0.55 + (k % 2) * 0.05, 0.75 - k * 0.28]} rotation={[-0.15, 0, 0]}>
                  <boxGeometry args={[1.7, 0.7, 0.03]} />
                </mesh>
              ))}
          </group>
        );
      })}
    </group>
  );
};

// Servidor (torre) con LEDs
const Server: React.FC<{ t: number; position: [number, number, number]; scale: number }> = ({ t, position, scale }) => {
  const led = (on: boolean, c: string) => new THREE.MeshBasicMaterial({ color: on ? c : "#2A2A2A", toneMapped: false });
  return (
    <group position={position} scale={scale} rotation={[0, -0.5, 0]}>
      <RoundBox w={1.9} h={4.2} d={1.9} r={0.08} color="#2F3238" metal={0.3} rough={0.5} position={[0, 2.1, 0]} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <group key={i} position={[0, 3.7 - i * 0.6, 0.97]}>
          <mesh>
            <boxGeometry args={[1.6, 0.42, 0.04]} />
            <meshStandardMaterial color="#1E2025" roughness={0.6} />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[-0.55 + k * 0.18, 0, 0.03]} material={led(Math.sin(t * 5 + i * 1.7 + k * 2.3) > 0, k === 2 ? C.cyan : C.green)}>
              <sphereGeometry args={[0.05, 10, 10]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

// Calendario de sobremesa: 3 ENE
const Calendar: React.FC<{ position: [number, number, number]; scale: number; flip: number }> = ({ position, scale, flip }) => {
  const top = useTextTex([{ txt: "ENERO 2027", size: 70, color: "#FFFFFF" }], 512, 128, "#D8243F");
  const page = useTextTex(
    [
      { txt: "3", size: 300, color: "#1C1A1A" },
      { txt: "ENE", size: 70, color: "#6A6262", weight: 800 },
    ],
    512,
    512,
    "#F4EEE6",
  );
  const old = useTextTex(
    [
      { txt: "22", size: 280, color: "#1C1A1A" },
      { txt: "DIC", size: 70, color: "#6A6262", weight: 800 },
    ],
    512,
    512,
    "#F4EEE6",
  );
  return (
    <group position={position} scale={scale} rotation={[-0.1, 0.35, 0]}>
      <RoundBox w={2.6} h={0.6} d={0.3} r={0.08} color="#D8243F" position={[0, 2.95, 0]} map={top} />
      <RoundBox w={2.6} h={2.6} d={0.24} r={0.08} color="#F4EEE6" position={[0, 1.45, -0.03]} map={page} />
      {/* hoja de hoy que se arranca */}
      {flip < 0.98 && <group position={[0, 2.75, 0.14 + flip * 0.6]} rotation={[-flip * 1.9, 0, flip * 0.5]}>
        <mesh position={[0, -1.3, 0]}>
          <planeGeometry args={[2.5, 2.55]} />
          <meshBasicMaterial map={old} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>}
    </group>
  );
};

// cámara: siempre en movimiento, suave (el reel es más tranquilo)
const camFor = (t: number): { pos: [number, number, number]; look: [number, number, number] } => {
  const sw = Math.sin(t * 0.6) * 0.35;
  const ph = phOf(t);
  const loc = t - PH[ph][0];
  const push = Math.min(loc, 5) * 0.2;
  switch (ph) {
    case "hook": {
      const k = ease(t, 0, 2.6);
      return { pos: [sw - 1.0 + k * 0.8, 3.4 - k * 0.5, 12 - k * 2.6], look: [0, 1.9, 0] };
    }
    case "nope":
      return { pos: [sw + 0.4, 2.9, 9.6 - push * 0.4], look: [0, 1.9, 0] };
    case "form":
    case "ollama":
      return { pos: [sw * 0.6, 3.2, 10.5 - push * 0.5], look: [0, 1.4, 0] };
    case "log":
      return { pos: [sw + 1.0, 4.0, 15 - push * 0.5], look: [0.8, 2.2, 0] };
    case "spain":
      return { pos: [sw * 0.6, 4.2, 15 - push * 0.6], look: [0, 1.6, 0] };
    case "deadline":
      return { pos: [sw - 0.6, 3.0, 10.5 - push * 0.6], look: [0, 1.6, 0] };
    case "cta":
      return { pos: [sw * 0.5 + 0.6, 2.8, 10.5 - push * 0.5], look: [0, 1.8, 0] };
    default:
      return { pos: [sw - 0.4 + push * 0.2, 3.5, 12 - push], look: [0, 1.7, 0] };
  }
};
const CamRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camFor(t);
    camera.position.set(...c.pos);
    camera.lookAt(...c.look);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const World: React.FC<{ t: number }> = ({ t }) => {
  const ph = phOf(t);
  // botón: gancho, "pues no", la multa (vuelve en verde) y el cierre
  const btnIn = ease(t, 0, 0.5);
  const showBtn = ph === "hook" || ph === "nope" || ph === "fine" || ph === "cta";
  const btnOk = ph === "nope" ? ease(t, T.no, 0.4) : ph === "fine" ? ease(t, T.descargar2, 0.4) : 0;
  const btnY = ph === "fine" ? 0.9 : ph === "cta" ? 1.1 : 1.3;
  // sello: cae en "diez", sale volando en "pues"
  const drop = ease(t, T.diez - 0.1, 0.35);
  const away = ease(t, T.pues, 0.6);
  const stampPos: [number, number, number] = [0.6 + away * 5, 1.9 + (1 - drop) * 4 + away * 2.5, 0.9 + away * 1.5];
  const stampRot: [number, number, number] = [-0.35 + away * 1.5, 0.25 - away * 2, -0.15 + away * 1.2];
  const formIn = ease(t, PH.form[0], 0.5);
  const logIn = ease(t, PH.log[0], 0.5);
  const drawer = ease(t, T.guardar + 0.3, 0.7);
  const spainIn = ease(t, PH.spain[0], 0.5);
  const calIn = ease(t, PH.deadline[0], 0.5);
  const flip = ease(t, T.tres - 0.1, 0.6);
  // partículas del servidor al portátil (España)
  const flow = inPh(t, "spain") ? ease(t, T.americanas - 0.2, 0.4) : 0;
  return (
    <>
      <StudioSky />
      <fog attach="fog" args={["#120D0C", 14, 42]} />
      <ambientLight intensity={0.4} color="#FFE2CC" />
      <hemisphereLight args={["#FFD9BF", "#2A1510", 0.6]} />
      <directionalLight position={[-5, 9, 7]} intensity={2.4} color="#FFE6CC" />
      <directionalLight position={[6, 4, -5]} intensity={1.0} color="#FF9A6B" />
      <CamRig t={t} />
      <StudioFloor />
      {showBtn && <DownloadButton t={t} position={[0, btnY, 0]} scale={(ph === "hook" ? btnIn : 1) * (ph === "fine" ? 0.62 : 0.78) + 0.0001} ok={btnOk} />}
      {(ph === "hook" || ph === "nope") && drop > 0 && away < 1 && <Stamp position={stampPos} rot={stampRot} scale={0.72} />}
      {ph === "form" && <Laptop t={t} position={[0, 0, 0.3]} scale={formIn * 0.95 + 0.0001} />}
      {ph === "log" && <Cabinet position={[1.3, 0, -0.5]} scale={logIn * 0.85 + 0.0001} open={drawer} />}
      {ph === "spain" && (
        <group>
          <Laptop t={t} position={[-1.3, 0, 1.0]} rotY={0.45} scale={spainIn * 0.8 + 0.0001} accent={C.yellow} />
          <Server t={t} position={[2.0, 0, -0.6]} scale={ease(t, T.americanas - 0.4, 0.5) * 0.75 + 0.0001} />
          {flow > 0 &&
            Array.from({ length: 10 }).map((_, i) => {
              const u = ((t * 0.7 + i / 10) % 1) * flow;
              const x = 2.0 - u * 4.0;
              const y = 2.6 + Math.sin(u * Math.PI) * 1.4;
              const z = -0.4 + u * 1.3;
              return (
                <mesh key={i} position={[x, y, z]}>
                  <sphereGeometry args={[0.09, 12, 12]} />
                  <meshBasicMaterial color={C.cyan} toneMapped={false} />
                </mesh>
              );
            })}
        </group>
      )}
      {ph === "deadline" && <Calendar position={[0, 0, 0.4]} scale={calIn * 0.85 + 0.0001} flip={flip} />}
    </>
  );
};

// ================= HTML =================
const darkCard: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(38,30,28,0.95), rgba(20,15,14,0.95))",
  border: "3px solid rgba(255,255,255,0.14)",
  borderRadius: 30,
  boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
};

// marco de captura real: la imagen entera, sin recortar
const Shot: React.FC<{ src: string; v: number; top: number; w?: number; label?: string; children?: React.ReactNode }> = ({ src, v, top, w = 940, label, children }) => {
  if (v <= 0) return null;
  return (
    <Abs style={{ left: (1080 - w) / 2, top, width: w, opacity: v, transform: `scale(${0.9 + 0.1 * v}) translateY(${(1 - v) * 40}px)` }}>
      {label ? (
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "rgba(255,235,220,0.75)", letterSpacing: 1.5, marginBottom: 10 }}>{label}</div>
      ) : null}
      <div style={{ position: "relative", borderRadius: 22, overflow: "hidden", border: "4px solid rgba(255,255,255,0.9)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", background: "#fff" }}>
        <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
        {children}
      </div>
    </Abs>
  );
};

// caja de selección tipo Figma sobre una zona (en % de la imagen)
const Sel: React.FC<{ x: number; y: number; w: number; h: number; col: string; k: number }> = ({ x, y, w, h, col, k }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${w * k}%`, height: `${h}%`, border: `5px solid ${col}`, background: `${col}22`, borderRadius: 6 }}>
      {[
        [-8, -8],
        [-8, "calc(100% - 7px)"],
        ["calc(100% - 7px)", -8],
        ["calc(100% - 7px)", "calc(100% - 7px)"],
      ].map(([l, tp], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: tp, width: 14, height: 14, background: "#fff", border: `3px solid ${col}` }} />
      ))}
    </div>
  );
};

const Logo: React.FC<{ src: string; size?: number; bg?: string }> = ({ src, size = 64, bg = "#fff" }) => (
  <div style={{ width: size + 24, height: size + 24, borderRadius: 20, background: bg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
    <Img src={staticFile(src)} style={{ width: size, height: size }} />
  </div>
);

const Chip: React.FC<{ v: number; top: number; bg: string; color?: string; children: React.ReactNode; rot?: number; size?: number }> = ({ v, top, bg, color = "#fff", children, rot = 0, size = 50 }) => {
  if (v <= 0) return null;
  return (
    <Abs style={{ left: 0, width: 1080, top, textAlign: "center", opacity: v }}>
      <span style={{ display: "inline-block", transform: `scale(${0.85 + 0.15 * v}) rotate(${rot}deg)`, fontFamily: SANS, fontWeight: 900, fontSize: size, color, background: bg, padding: "8px 28px", borderRadius: 14 }}>{children}</span>
    </Abs>
  );
};

// Gancho: logo de Qwen + "¿multa por descargar?" (el sello 3D cae encima del botón)
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, 0, PH.hook[1] + 0.25);
  if (v <= 0) return null;
  return (
    <Abs style={{ left: 0, width: 1080, top: 450, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: v }}>
      <Logo src="trace/lobe_qwen-color.svg" size={70} />
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: "#fff", letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>Qwen</div>
    </Abs>
  );
};

const Nope: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, T.existe, PH.nope[1]);
  return (
    <Chip v={v} top={500} bg="rgba(20,15,14,0.88)" size={48}>
      La multa es por <span style={{ color: C.yellow }}>otra cosa</span>
    </Chip>
  );
};

const Law: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.law[0], PH.law[1]);
  const sel = ease(t, T.trace + 0.1, 0.4);
  const p = ease(t, T.proyecto, 0.3);
  return (
    <>
      <Shot src="trace/c_bill_header.png" v={v} top={450} w={1000} label="TEXTO OFICIAL · GOVINFO.GOV">
        <Sel x={41.5} y={13.5} w={18} h={8} col={C.yellow} k={sel} />
        <Sel x={37.5} y={72} w={25} h={8} col={C.orange} k={p} />
      </Shot>
      <Chip v={v * p} top={1080} bg={C.orange} rot={-3} size={46}>
        PROYECTO · aún no es ley
      </Chip>
    </>
  );
};

const Field: React.FC<{ label: string; value: string; k: number }> = ({ label, value, k }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 16 }}>
    <div style={{ width: 200, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: "rgba(255,255,255,0.7)" }}>{label}</div>
    <div style={{ flex: 1, height: 64, borderRadius: 12, background: "rgba(255,255,255,0.08)", border: `3px solid ${k > 0.99 ? C.green : "rgba(255,255,255,0.2)"}`, display: "flex", alignItems: "center", padding: "0 18px", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: "#fff" }}>
      {value.slice(0, Math.round(value.length * k))}
      {k > 0.99 ? <span style={{ marginLeft: "auto", color: C.green }}>✓</span> : null}
    </div>
  </div>
);

const Form: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.form[0], PH.form[1]);
  if (v <= 0) return null;
  const f1 = clamp01((t - T.nombre) / 0.5);
  const f2 = clamp01((t - T.email) / 0.5);
  const f3 = clamp01((t - T.telefono) / 0.5);
  const lock = ease(t, T.chinas - 0.1, 0.3);
  const ds = ease(t, T.deepseek - 0.1, 0.3);
  return (
    <Abs style={{ left: 90, top: 440, width: 900, opacity: v, transform: `translateY(${(1 - v) * 40}px)`, ...darkCard, padding: "26px 34px 30px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Logo src="trace/lobe_huggingface-color.svg" size={46} />
        <Logo src="trace/github.svg" size={46} />
        <div style={{ marginLeft: 10, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>Regístrate para descargar</div>
      </div>
      <Field label="Nombre" value="Tu nombre" k={f1} />
      <Field label="Email" value="verificado" k={f2} />
      <Field label="Teléfono" value="verificado" k={f3} />
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 24, opacity: lock }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.7)" }}>Modelos de China:</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff" }}>
          <Logo src="trace/lobe_qwen-color.svg" size={34} /> Qwen
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff", opacity: ds }}>
          <Logo src="trace/lobe_deepseek-color.svg" size={34} /> DeepSeek
        </div>
      </div>
    </Abs>
  );
};

const Log: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.log[0] + 0.3, PH.log[1]);
  if (v <= 0) return null;
  const rows = [
    ["22/12 15:41", "qwen4:35b"],
    ["22/12 15:44", "deepseek-v4"],
  ];
  const ipk = ease(t, T.ip - 0.1, 0.3);
  const yrs = ease(t, T.dos - 0.1, 0.3);
  return (
    <>
      <Abs style={{ left: 70, top: 450, width: 600, opacity: v, ...darkCard, padding: "20px 26px", background: "rgba(242,232,216,0.97)", border: "3px solid #fff" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, color: "#6A5A4A", letterSpacing: 2, marginBottom: 10 }}>REGISTRO DE DESCARGAS</div>
        {rows.map(([d, m], i) => (
          <div key={i} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 27, color: "#2A2220", padding: "8px 0", borderTop: "2px dashed rgba(0,0,0,0.15)", display: "flex", gap: 16, alignItems: "center", opacity: ease(t, PH.log[0] + 0.4 + i * 0.35, 0.3) }}>
            <span>{d}</span>
            <span style={{ fontWeight: 800 }}>{m}</span>
            <span style={{ marginLeft: "auto", opacity: ipk, background: ipk > 0.5 ? "#2A2220" : "transparent", color: "#2A2220", borderRadius: 6, padding: "0 8px", filter: "blur(0.5px)" }}>IP ███.██.█.██</span>
          </div>
        ))}
      </Abs>
      <Abs style={{ left: 700, top: 470, width: 320, textAlign: "center", opacity: yrs * v, transform: `translateY(${(1 - yrs) * 30}px)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#fff", lineHeight: 1, textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>2</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: C.yellow, letterSpacing: 3 }}>AÑOS</div>
      </Abs>
    </>
  );
};

const Fine: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.fine[0], PH.fine[1]);
  if (v <= 0) return null;
  const sel = ease(t, T.falsos - 0.3, 0.4);
  const a = ease(t, T.mentir - 0.1, 0.3);
  const b = ease(t, T.descargar2 - 0.1, 0.3);
  const card = (k: number, title: string, amount: string, col: string, mark: string): React.ReactNode => (
    <div style={{ width: 400, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, ...darkCard, border: `4px solid ${col}`, padding: "18px 20px", textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff" }}>
        <span style={{ color: col }}>{mark}</span> {title}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: col, marginTop: 4 }}>{amount}</div>
    </div>
  );
  return (
    <>
      <Shot src="trace/c_bill_multas.png" v={v} top={450} w={1000} label="H.R. 11301 · SEC. 2 (d)">
        <Sel x={2} y={48} w={96} h={45} col={C.red} k={sel} />
      </Shot>
      <Abs style={{ left: 0, width: 1080, top: 760, display: "flex", justifyContent: "center", gap: 40, opacity: v }}>
        {card(a, "Mentir", "10.000 $", C.red, "✕")}
        {card(b, "Descargar", "0 $", C.green, "✓")}
      </Abs>
    </>
  );
};

const Flag: React.FC<{ kind: "es" | "us" }> = ({ kind }) =>
  kind === "es" ? (
    <div style={{ width: 66, height: 44, borderRadius: 6, overflow: "hidden", background: "linear-gradient(180deg,#C60B1E 0 25%,#FFC400 25% 75%,#C60B1E 75%)" }} />
  ) : (
    <div style={{ width: 66, height: 44, borderRadius: 6, overflow: "hidden", position: "relative", background: "repeating-linear-gradient(180deg,#B22234 0 3.4px,#fff 3.4px 6.8px)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 28, height: 24, background: "#3C3B6E" }} />
    </div>
  );

const Spain: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.spain[0], PH.spain[1]);
  if (v <= 0) return null;
  const a = ease(t, T.espana - 0.1, 0.3);
  const b = ease(t, T.americanas - 0.1, 0.3);
  const c = ease(t, T.igual - 0.1, 0.3);
  return (
    <>
      <Abs style={{ left: 70, top: 500, opacity: v * a, display: "flex", alignItems: "center", gap: 14, ...darkCard, padding: "14px 22px" }}>
        <Flag kind="es" />
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff" }}>Tú, en España</span>
      </Abs>
      <Abs style={{ right: 70, top: 640, opacity: v * b, display: "flex", alignItems: "center", gap: 14, ...darkCard, padding: "14px 22px" }}>
        <Flag kind="us" />
        <Logo src="trace/lobe_huggingface-color.svg" size={34} />
        <Logo src="trace/github.svg" size={34} />
      </Abs>
      <Chip v={v * c} top={1060} bg={C.yellow} color="#1C1530" rot={-2} size={46}>
        Te tocaría igual
      </Chip>
    </>
  );
};

const Deadline: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.deadline[0], PH.deadline[1]);
  if (v <= 0) return null;
  const d = ease(t, T.tres, 0.3);
  const gone = ease(t, T.cae - 0.05, 0.5);
  return (
    <>
      <Abs style={{ left: 70, top: 470, opacity: v * (1 - gone), transform: `translateY(${gone * 260}px) rotate(${gone * 25}deg)`, ...darkCard, padding: "16px 24px", background: "#F4EEE6", border: "3px solid #fff" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: "#2A2220" }}>H.R. 11301</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#6A5A4A" }}>TRACE Act</div>
      </Abs>
      <Abs style={{ right: 80, top: 470, textAlign: "center", opacity: v * d, transform: `translateY(${(1 - d) * 30}px)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: "#fff", lineHeight: 1, textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>12</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.yellow, letterSpacing: 3 }}>DÍAS</div>
      </Abs>
    </>
  );
};

const Ollama: React.FC<{ t: number }> = ({ t }) => {
  const v = pop(t, PH.ollama[0], PH.ollama[1]);
  const sel = ease(t, T.ollama + 0.2, 0.4);
  const reg = ease(t, T.registrarte, 0.3);
  return (
    <>
      <Shot src="trace/c_ollama_top.png" v={v} top={440} w={780} label="OLLAMA.COM · HOY">
        <Sel x={3} y={19} w={12.5} h={6} col={C.qwenL} k={ease(t, PH.ollama[0] + 0.3, 0.4)} />
        <Sel x={5} y={59} w={23.5} h={6} col={C.green} k={sel} />
      </Shot>
      <Chip v={v * reg} top={1180} bg={C.green} color="#0E2A1C" rot={-2} size={46}>
        Sin registro
      </Chip>
    </>
  );
};

const Cta: React.FC<{ t: number }> = ({ t }) => {
  const v = ease(t, PH.cta[0] + 0.1, 0.3);
  if (v <= 0) return null;
  const btn = (txt: string, col: string, k: number) => (
    <div style={{ width: 300, textAlign: "center", opacity: k, transform: `scale(${0.8 + 0.2 * k})`, fontFamily: SANS, fontWeight: 900, fontSize: 72, color: "#fff", background: col, borderRadius: 26, padding: "18px 0", boxShadow: `0 14px 0 rgba(0,0,0,0.35)` }}>{txt}</div>
  );
  return (
    <Abs style={{ left: 0, width: 1080, top: 520, display: "flex", justifyContent: "center", gap: 60 }}>
      {btn("SÍ", "#1FB872", v)}
      {btn("NO", C.red, ease(t, PH.cta[0] + 0.3, 0.3))}
    </Abs>
  );
};

// ---------- subtítulos arriba ----------
const KEY: Record<string, string> = {
  qwen: C.qwenL, multan: C.red, multa: C.red, trace: C.yellow, hugging: C.yellow, github: C.yellow, deepseek: C.qwenL,
  ip: C.cyan, falsos: C.red, mentir: C.red, espana: C.yellow, ley: C.orange, cae: C.green, ollama: C.green, datos: C.yellow,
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
    if (/[.?!,:;"]$/.test(w.w)) {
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
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 60, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 6, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = KEY[norm(w.w)];
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+$/g, "").replace(/\.$/, "");
        const p = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 650,
              fontSize: 50,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(240,235,255,0.7)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}40` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${p})`,
              textShadow: "0 3px 14px rgba(20,0,50,0.9)",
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

const gestureAt = (t: number): Gesto3D => {
  if (t > PH.cta[0]) return "point";
  if (t > T.hoy && t < PH.cta[0]) return "thumbs";
  if (t > T.mentir - 0.1 && t < T.aunque) return "stop";
  if (t > T.pues - 0.05 && t < T.es) return "stop";
  return "explain";
};

export const TraceReel: React.FC = () => {
  const { t, frame } = useT();
  const f = useCurrentFrame();
  const boca = ENV[Math.min(ENV.length - 1, frame)] ?? 0;
  const fadeOut = clamp01((DURATION - t) / 0.35);
  const mascIn = clamp01((t - 0.9) / 0.4);
  return (
    <AbsoluteFill style={{ background: "#0E0B0A", overflow: "hidden" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 3.3, 11], fov: 44 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,6,0.9) 0%, rgba(10,7,6,0) 22%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />
      <Hook t={t} />
      <Nope t={t} />
      <Law t={t} />
      <Form t={t} />
      <Log t={t} />
      <Fine t={t} />
      <Spain t={t} />
      <Deadline t={t} />
      <Ollama t={t} />
      <Cta t={t} />
      {mascIn > 0 && (
        <Mascota3D width={640} height={640} style={{ position: "absolute", left: 220, top: 1290 }} t={f} gesto={gestureAt(t)} boca={boca} entrada={mascIn} giro={0} />
      )}
      <Captions t={t} />
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/trace.wav")} />
    </AbsoluteFill>
  );
};
