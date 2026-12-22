// Reel "¿Un modelo local ya compite con Fable 5.2?" (2026-12-22).
// Fuente: YouTube jhVdUdsE8nM (Design Flaw): DeepSeek V4.1 Flash (412 GB) en un Mac de 96 GB contra Fable 5.2.
// Estilo speedy con el look de estudio oscuro y mate que le gustó en el reel del wifi (v3): dos cajas 3D sobre suelo
// oscuro, acento azul (DeepSeek) y naranja (Fable). Voz IA. Todo anclado a las palabras de src/localfable.timing.json.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, SANS, clamp01, ease, norm, useT } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timing from "../localfable.timing.json";

type Wd = { w: string; line?: number; start: number; end: number };
const WORDS = timing.words as Wd[];
const PLACEHOLDER = (timing as { placeholder?: boolean }).placeholder === true;
export const DURATION = Math.ceil((WORDS[WORDS.length - 1].end + 1.1) * 30) / 30;

// at("a|b", n): inicio de la n-ésima (desde 1) aparición de cualquiera de las variantes
const at = (w: string, n = 1) => {
  const alts = w.split("|").map(norm);
  let k = 0;
  for (const x of WORDS) if (alts.includes(norm(x.w)) && ++k === n) return x.start;
  throw new Error(`palabra no encontrada: ${w} #${n}`);
};

// ---------- tiempos (anclados a la voz) ----------
const T = {
  descargo: at("descargo"),
  gigas: at("gigas"),
  mac: at("mac"),
  no: at("deberia"),
  pero: at("pero", 1),
  ssd: at("ssd"),
  cinco: at("cinco|5"),
  reto: at("reto"),
  sala: at("sala"),
  orbita: at("orbita"),
  choques: at("choques", 1),
  maniobras: at("maniobras"),
  termino: at("termino"),
  deepseek2: at("deepseek", 2),
  noche: at("noche"),
  vale: at("vale"),
  lanzo: at("lanzo"),
  acertaron: at("acertaron"),
  deepseek3: at("deepseek", 3),
  preciso: at("preciso"),
  entonces: at("¿entonces|entonces"),
  ves: at("ves"),
  appF: at("app"),
  deepseek4: at("deepseek", 4),
  interna: at("interna"),
  osea: at("sea"),
  cerebro: at("cerebro"),
  empata: at("empata"),
  acabado2: at("acabado", 2),
  todavia: at("todavia"),
  sigueme: at("sigueme"),
};
const END = WORDS[WORDS.length - 1].end;
export const TIMES = T;

// ---------- paleta ----------
const BLUE = "#4D6BFE"; // DeepSeek
const ORANGE = "#E07A52"; // Fable / Claude
const GREEN = "#43E08A";
const RED = "#FF5468";
const AMBER = "#FFC14D";
const INK = "#0D0F14";
const KEY: Record<string, string> = {
  fable: ORANGE,
  "5.2": ORANGE,
  deepseek: BLUE,
  locales: BLUE,
  local: BLUE,
  "412": BLUE,
  "96": AMBER,
  ssd: AMBER,
  "28.000": GREEN,
  choques: RED,
  catorce: BLUE,
  "14": BLUE,
  "38": GREEN,
  preciso: GREEN,
  ves: ORANGE,
  cerebro: GREEN,
  empata: GREEN,
  acabado: ORANGE,
  tiempo: ORANGE,
};

const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const out = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.5)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.3) => Math.min(out(t, a, fi), 1 - io(t, b - fo, fo));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes localfable"));
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 40px Inter"),
      document.fonts.load("900 40px Inter"),
      document.fonts.load("700 30px 'JetBrains Mono'"),
      document.fonts.load("800 30px 'JetBrains Mono'"),
      loadImg(staticFile("localfable/claude.png")),
      loadImg(staticFile("localfable/deepseek.png")),
    ]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// =====================================================================================
// texturas
// =====================================================================================
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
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
const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
// texto suelto (etiquetas, cifras)
const textTex = (txt: string, col = "#FFFFFF", size = 90, weight = 900, font = "Inter", w = 1024, h = 200) =>
  canvasTex(w, h, (c) => {
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = `${weight} ${size}px ${font}`;
    c.fillStyle = col;
    c.fillText(txt, w / 2, h / 2);
  });
// etiqueta fina estilo speedy: punto + texto monoespaciado en mayúsculas
const labelTex = (txt: string, col: string) =>
  canvasTex(768, 120, (c) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(30, 60, 14, 0, Math.PI * 2);
    c.fill();
    c.fillRect(44, 58, 46, 4);
    c.font = "800 52px 'JetBrains Mono'";
    c.textBaseline = "middle";
    c.fillStyle = "#FFFFFF";
    c.fillText(txt, 104, 62);
  });
// chapita (pill de texto sobre fondo) para M ULTRA / NUBE
const chipTex = (txt: string, bg: string, fg: string) =>
  canvasTex(512, 140, (c) => {
    c.font = "800 64px Inter";
    const w = c.measureText(txt).width + 80;
    c.fillStyle = bg;
    rr(c, 256 - w / 2, 20, w, 100, 50);
    c.fill();
    c.fillStyle = fg;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(txt, 256, 72);
  });

// logos: se cargan antes de montar el lienzo 3D (si no, el primer render sale sin ellos)
const IMGS: Record<string, HTMLImageElement> = {};
const loadImg = (url: string) =>
  new Promise<void>((res) => {
    const im = new Image();
    im.onload = () => {
      IMGS[url] = im;
      res();
    };
    im.onerror = () => res();
    im.src = url;
  });
const useImgTex = (url: string) =>
  useMemo(() => {
    const im = IMGS[url];
    if (!im) return null;
    const tx = new THREE.Texture(im);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.needsUpdate = true;
    return tx;
  }, [url]);

const Sprite: React.FC<{ map: THREE.Texture | null; pos: [number, number, number]; scale: [number, number]; o: number; add?: boolean; color?: string; rot?: number }> = ({ map, pos, scale, o, add, color, rot = 0 }) =>
  o <= 0.004 || !map ? null : (
    <sprite position={pos} scale={[scale[0], scale[1], 1]}>
      <spriteMaterial map={map} transparent opacity={o} depthWrite={false} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} color={color ?? "#ffffff"} rotation={rot} />
    </sprite>
  );
const Card: React.FC<{ tex: THREE.Texture; w: number; h: number; pos: [number, number, number]; rot?: [number, number, number]; s?: number; o: number }> = ({ tex, w, h, pos, rot = [0, 0, 0], s = 1, o }) =>
  o <= 0.004 ? null : (
    <group position={pos} rotation={rot} scale={s}>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.06]} />
        <meshStandardMaterial color="#1B1E26" roughness={0.6} transparent opacity={o} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} />
      </mesh>
    </group>
  );

// =====================================================================================
// piezas 3D
// =====================================================================================
const macGeo = new RoundedBoxGeometry(2.2, 1.05, 2.2, 6, 0.26);
const srvGeo = new RoundedBoxGeometry(2.7, 0.52, 2.1, 5, 0.12);
const layerGeo = new RoundedBoxGeometry(2.1, 0.22, 2.1, 4, 0.08);
const drawerGeo = new RoundedBoxGeometry(0.26, 0.12, 0.2, 2, 0.03);

// "Mac" genérico: caja redondeada mate con puertos y LED (sin logos de marca)
const MacBox: React.FC<{ pos: [number, number, number]; s: number; shake?: number; led?: string; t: number }> = ({ pos, s, shake = 0, led = "#FFFFFF", t }) => {
  if (s <= 0.01) return null;
  const sx = shake * Math.sin(t * 70) * 0.06;
  return (
    <group position={[pos[0] + sx, pos[1], pos[2]]} scale={s}>
      <mesh geometry={macGeo} position={[0, 0.525, 0]} castShadow>
        <meshStandardMaterial color="#3A3E47" roughness={0.42} metalness={0.35} />
      </mesh>
      {[-0.62, -0.5].map((x, i) => (
        <mesh key={i} position={[x, 0.3, 1.101]}>
          <boxGeometry args={[0.045, 0.14, 0.01]} />
          <meshStandardMaterial color="#0A0B0E" />
        </mesh>
      ))}
      <mesh position={[-0.2, 0.3, 1.101]}>
        <boxGeometry args={[0.32, 0.035, 0.01]} />
        <meshStandardMaterial color="#0A0B0E" />
      </mesh>
      <mesh position={[0.82, 0.32, 1.102]}>
        <circleGeometry args={[0.028, 16]} />
        <meshBasicMaterial color={led} toneMapped={false} />
      </mesh>
    </group>
  );
};
// servidor de la nube: dos bandejas con rejillas
const ServerBox: React.FC<{ pos: [number, number, number]; s: number; t: number; led?: string }> = ({ pos, s, t, led = ORANGE }) => {
  if (s <= 0.01) return null;
  return (
    <group position={pos} scale={s}>
      {[0, 1].map((k) => (
        <group key={k} position={[0, 0.27 + k * 0.55, 0]}>
          <mesh geometry={srvGeo}>
            <meshStandardMaterial color="#33363E" roughness={0.45} metalness={0.35} />
          </mesh>
          {[...Array(5)].map((_, i) => (
            <mesh key={i} position={[-0.45, -0.12 + i * 0.06, 1.051]}>
              <boxGeometry args={[1.5, 0.018, 0.005]} />
              <meshStandardMaterial color="#0B0C0F" />
            </mesh>
          ))}
          <mesh position={[0.9, 0, 1.052]}>
            <circleGeometry args={[0.03, 16]} />
            <meshBasicMaterial color={(Math.sin(t * 6 + k * 2) > 0 ? led : "#3A2A22") as string} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// Mac despiezado: SSD (abajo), MEMORIA, GPU (arriba). Cajones que suben del SSD a la GPU
const Exploded: React.FC<{ t: number; k: number; pos: [number, number, number]; flow: number }> = ({ t, k, pos, flow }) => {
  if (k <= 0.01) return null;
  const L = [
    { name: "GPU", col: ORANGE, y: 2.2 },
    { name: "MEMORIA 96 GB", col: AMBER, y: 1.1 },
    { name: "SSD", col: BLUE, y: 0 },
  ];
  return (
    <group position={pos}>
      {L.map((l, i) => {
        const y = lerp(0.35 + (2 - i) * 0.24, l.y, k);
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh geometry={layerGeo}>
              <meshStandardMaterial color={i === 2 ? "#1E2433" : "#2A2D34"} roughness={0.5} metalness={0.3} emissive={l.col} emissiveIntensity={0.08 + 0.1 * flow} />
            </mesh>
            <mesh position={[0, 0.112, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.8, 1.8]} />
              <meshBasicMaterial color={l.col} transparent opacity={0.12 * k} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      {/* cajones: suben del SSD a la memoria y de ahí a la GPU */}
      {flow > 0.01
        ? [...Array(14)].map((_, i) => {
            const ph = (t * 0.55 + rnd(i)) % 1;
            const y = ph * 2.2 + 0.12;
            const x = (rnd(i + 30) - 0.5) * 1.4;
            const z = (rnd(i + 60) - 0.5) * 1.2;
            const col = ph < 0.5 ? BLUE : ORANGE;
            return (
              <mesh key={i} geometry={drawerGeo} position={[x, y, z]} scale={flow * (ph > 0.92 ? (1 - ph) / 0.08 : 1)}>
                <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.7} roughness={0.4} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

// Tierra con anillo de objetos en órbita
const Earth: React.FC<{ t: number; o: number; pos: [number, number, number]; s: number; alert: number; dodge: number }> = ({ t, o, pos, s, alert, dodge }) => {
  const tex = useMemo(
    () =>
      canvasTex(1024, 512, (c) => {
        c.fillStyle = "#0E2440";
        c.fillRect(0, 0, 1024, 512);
        // continentes esquemáticos (manchas)
        c.fillStyle = "#1F4F5C";
        for (let i = 0; i < 26; i++) {
          c.beginPath();
          c.ellipse(rnd(i) * 1024, 90 + rnd(i + 9) * 330, 30 + rnd(i + 3) * 90, 20 + rnd(i + 5) * 60, rnd(i + 7) * 3, 0, Math.PI * 2);
          c.fill();
        }
        c.strokeStyle = "rgba(120,200,255,0.18)";
        c.lineWidth = 2;
        for (let x = 0; x < 1024; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, 512);
          c.stroke();
        }
        for (let y = 0; y < 512; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(1024, y);
          c.stroke();
        }
      }),
    [],
  );
  const glow = useMemo(glowTex, []);
  const pts = useMemo(() => {
    const n = 2600;
    const arr = new Float32Array(n * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return { g, n, arr };
  }, []);
  // posiciones en órbita (cada punto su inclinación y velocidad)
  for (let i = 0; i < pts.n; i++) {
    const r = 1.18 + rnd(i) * 0.35;
    const inc = (rnd(i + 1) - 0.5) * 2.6;
    const node = rnd(i + 2) * Math.PI * 2;
    const a = rnd(i + 3) * Math.PI * 2 + t * (0.25 + 0.3 / r);
    const x = Math.cos(a) * r;
    const y0 = Math.sin(a) * r;
    const y = y0 * Math.cos(inc);
    const z = y0 * Math.sin(inc);
    pts.arr[i * 3] = x * Math.cos(node) - z * Math.sin(node);
    pts.arr[i * 3 + 1] = y;
    pts.arr[i * 3 + 2] = x * Math.sin(node) + z * Math.cos(node);
  }
  pts.g.attributes.position.needsUpdate = true;
  if (o <= 0.01) return null;
  // par en conflicto: dos puntos que se acercan delante de la Tierra
  const meet: [number, number, number] = [0.62, 0.62, 1.1];
  const close = clamp01(alert);
  const A: [number, number, number] = [meet[0] - 0.7 * (1 - close), meet[1] + 0.25 * (1 - close), meet[2]];
  const Bp: [number, number, number] = [meet[0] + 0.7 * (1 - close), meet[1] - 0.25 * (1 - close) + dodge * 0.22, meet[2]];
  return (
    <group position={pos} scale={s} rotation={[0.25, 0, 0]}>
      <mesh rotation={[0, t * 0.15, 0]}>
        <sphereGeometry args={[1, 64, 48]} />
        <meshStandardMaterial map={tex} roughness={0.8} transparent opacity={o} emissive="#0B2D52" emissiveIntensity={0.35} />
      </mesh>
      <Sprite map={glow} pos={[0, 0, -0.2]} scale={[3.1, 3.1]} o={0.35 * o} add color="#3FA8FF" />
      <points geometry={pts.g}>
        <pointsMaterial size={0.022} color="#CFE8FF" transparent opacity={0.85 * o} depthWrite={false} toneMapped={false} />
      </points>
      {alert > 0.01 ? (
        <>
          <mesh position={A}>
            <sphereGeometry args={[0.05, 16, 12]} />
            <meshBasicMaterial color={GREEN} toneMapped={false} />
          </mesh>
          <mesh position={Bp}>
            <sphereGeometry args={[0.05, 16, 12]} />
            <meshBasicMaterial color={RED} toneMapped={false} />
          </mesh>
          <mesh position={meet} rotation={[0, 0, 0]}>
            <ringGeometry args={[0.16 + 0.04 * Math.sin(t * 9), 0.19 + 0.04 * Math.sin(t * 9), 48]} />
            <meshBasicMaterial color={dodge > 0.5 ? GREEN : RED} transparent opacity={alert * (dodge > 0.5 ? 0.5 : 0.95)} toneMapped={false} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

// =====================================================================================
// paneles 2D (canvas) dentro del mundo
// =====================================================================================
// barra de tiempo: Fable 2 h 30 contra DeepSeek 13 h 48
const timeTex = (who: string, col: string, hours: number, label: string, done: boolean) =>
  canvasTex(1200, 260, (c) => {
    c.fillStyle = "rgba(20,22,29,0.94)";
    rr(c, 0, 0, 1200, 260, 36);
    c.fill();
    c.font = "800 58px Inter";
    c.fillStyle = col;
    c.textBaseline = "middle";
    c.fillText(who, 46, 70);
    c.font = "800 62px 'JetBrains Mono'";
    c.fillStyle = "#FFFFFF";
    c.textAlign = "right";
    c.fillText(label, 1154, 70);
    c.textAlign = "left";
    c.fillStyle = "rgba(255,255,255,0.08)";
    rr(c, 46, 150, 1108, 60, 30);
    c.fill();
    c.fillStyle = col;
    rr(c, 46, 150, Math.max(60, 1108 * (hours / 14)), 60, 30);
    c.fill();
    if (done) {
      c.fillStyle = GREEN;
      c.beginPath();
      c.arc(1110, 180, 26, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(1097, 181);
      c.lineTo(1107, 192);
      c.lineTo(1124, 170);
      c.stroke();
    }
  });
const hhmm = (h: number) => `${Math.floor(h)} h ${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;

// cuadrícula de 40 choques: se van poniendo en verde, 2 en rojo
const gridTex = (who: string, col: string, n: number, misses: number[], glow: boolean) =>
  canvasTex(560, 720, (c) => {
    c.fillStyle = "rgba(20,22,29,0.95)";
    rr(c, 0, 0, 560, 720, 36);
    c.fill();
    if (glow) {
      c.strokeStyle = GREEN;
      c.lineWidth = 8;
      rr(c, 4, 4, 552, 712, 34);
      c.stroke();
    }
    c.font = "800 50px Inter";
    c.fillStyle = col;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(who, 280, 64);
    for (let i = 0; i < 40; i++) {
      const x = 40 + (i % 5) * 98;
      const y = 120 + Math.floor(i / 5) * 60;
      const on = i < n;
      c.fillStyle = !on ? "rgba(255,255,255,0.08)" : misses.includes(i) ? RED : GREEN;
      rr(c, x, y, 86, 48, 12);
      c.fill();
    }
    const ok = Math.min(n, 40) - misses.filter((m) => m < n).length;
    c.font = "900 76px 'JetBrains Mono'";
    c.fillStyle = "#FFFFFF";
    c.fillText(`${ok}/40`, 280, 660);
  });

// pantallas de las dos apps (recreación esquemática, no capturas)
const appTex = (fable: boolean, t: number) =>
  canvasTex(900, 600, (c) => {
    c.fillStyle = fable ? "#06080D" : "#0B0E12";
    rr(c, 0, 0, 900, 600, 28);
    c.fill();
    // barra superior
    c.fillStyle = fable ? "#11141B" : "#1A1F27";
    rr(c, 0, 0, 900, 56, 28);
    c.fill();
    c.fillRect(0, 30, 900, 26);
    c.font = "800 26px 'JetBrains Mono'";
    c.fillStyle = fable ? ORANGE : "#9FB3C8";
    c.textBaseline = "middle";
    c.fillText(fable ? "PERIGEE" : "CONJUNCTION CONSOLE", 28, 30);
    // globo
    const cx = fable ? 450 : 330;
    const cy = 330;
    const R = fable ? 200 : 170;
    const g = c.createRadialGradient(cx - 60, cy - 60, 20, cx, cy, R);
    g.addColorStop(0, "#2D6C9C");
    g.addColorStop(1, "#071A2E");
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.fill();
    if (fable) {
      // lado noche + atmósfera fina, puntos tranquilos, una alerta limpia
      c.fillStyle = "rgba(0,0,0,0.45)";
      c.beginPath();
      c.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2);
      c.fill();
      c.strokeStyle = "rgba(120,200,255,0.5)";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(cx, cy, R + 4, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < 90; i++) {
        const a = rnd(i) * Math.PI * 2 + t * 0.2;
        const r = R + 14 + rnd(i + 4) * 60;
        c.fillStyle = "rgba(210,235,255,0.8)";
        c.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55, 3, 3);
      }
      c.strokeStyle = ORANGE;
      c.lineWidth = 3;
      c.strokeRect(cx + 120, cy - 150, 40, 40);
      c.fillStyle = "rgba(17,20,27,0.9)";
      rr(c, 660, 420, 210, 120, 18);
      c.fill();
      c.font = "700 20px 'JetBrains Mono'";
      c.fillStyle = "#E8EDF5";
      c.fillText("ALERTA  1/2000", 680, 455);
      c.fillStyle = GREEN;
      c.fillText("MANIOBRA OK", 680, 500);
    } else {
      // interfaz cargada: muchas etiquetas, tablas y paneles
      for (let i = 0; i < 160; i++) {
        const a = rnd(i) * Math.PI * 2 + t * 0.2;
        const r = R + 6 + rnd(i + 4) * 70;
        c.fillStyle = i % 9 === 0 ? RED : "rgba(220,230,240,0.85)";
        c.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6, 4, 4);
        if (i % 6 === 0) {
          c.font = "600 12px 'JetBrains Mono'";
          c.fillText(`OBJ-${1000 + i}`, cx + Math.cos(a) * r + 6, cy + Math.sin(a) * r * 0.6);
        }
      }
      c.fillStyle = "#151A22";
      c.fillRect(560, 70, 320, 510);
      c.font = "600 15px 'JetBrains Mono'";
      for (let i = 0; i < 22; i++) {
        c.fillStyle = i % 5 === 0 ? AMBER : "#8FA3B8";
        c.fillText(`${(rnd(i) * 99999).toFixed(0).padStart(5, "0")}  ${(rnd(i + 1) * 9).toFixed(3)} km  ${(rnd(i + 2) * 1e-3).toExponential(1)}`, 574, 92 + i * 22);
      }
    }
  });

// marcador final
const verdictTex = (rows: { k: string; v: string; col: string; on: number }[]) =>
  canvasTex(1000, 620, (c) => {
    c.fillStyle = "rgba(20,22,29,0.95)";
    rr(c, 0, 0, 1000, 620, 40);
    c.fill();
    rows.forEach((r, i) => {
      const y = 110 + i * 190;
      c.globalAlpha = r.on;
      c.font = "800 44px 'JetBrains Mono'";
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.textBaseline = "middle";
      c.textAlign = "left";
      c.fillText(r.k, 60, y);
      c.font = "900 78px Inter";
      c.fillStyle = r.col;
      c.textAlign = "right";
      c.fillText(r.v, 940, y + 4);
      c.globalAlpha = 1;
      if (i < rows.length - 1) {
        c.fillStyle = "rgba(255,255,255,0.08)";
        c.fillRect(60, y + 95, 880, 3);
      }
    });
  });

// =====================================================================================
// cámara
// =====================================================================================
type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; d?: number };
const SHOTS: Shot[] = [
  { at: 0, pos: [0, 1.2, 10.4], look: [0, 1.0, 0] },
  { at: 0.1, pos: [0.1, 1.15, 9.9], look: [0, 1.0, 0], d: 3.0 },
  { at: T.descargo - 0.2, pos: [0, 1.6, 8.8], look: [0, 1.35, 0], d: 0.8 },
  { at: T.no, pos: [0, 1.3, 7.9], look: [0, 1.1, 0], d: 0.6 },
  { at: T.pero, pos: [0.3, 1.6, 8.6], look: [0, 1.1, 0], d: 1.0 },
  { at: T.cinco, pos: [-0.1, 1.7, 8.3], look: [0, 1.2, 0], d: 1.2 },
  { at: T.reto - 0.25, pos: [0, 1.15, 9.7], look: [0, 1.05, 0], d: 0.7 },
  { at: T.sala, pos: [0, 1.6, 8.6], look: [0, 1.5, 0], d: 0.8 },
  { at: T.choques, pos: [0.3, 1.8, 7.8], look: [0.15, 1.7, 0], d: 0.9 },
  { at: T.termino - 0.2, pos: [0, 1.5, 8.4], look: [0, 1.4, 0], d: 0.7 },
  { at: T.noche, pos: [-0.3, 1.5, 8.0], look: [0, 1.4, 0], d: 1.4 },
  { at: T.vale - 0.1, pos: [0, 1.15, 9.7], look: [0, 1.05, 0], d: 0.7 },
  { at: T.lanzo, pos: [0, 1.4, 8.4], look: [0, 1.3, 0], d: 0.8 },
  { at: T.preciso - 0.3, pos: [0, 1.4, 8.3], look: [-0.1, 1.3, 0], d: 0.9 },
  { at: T.entonces, pos: [0, 1.15, 9.7], look: [0, 1.05, 0], d: 0.7 },
  { at: T.ves, pos: [0.2, 1.5, 8.0], look: [0, 1.4, 0], d: 0.9 },
  { at: T.deepseek4, pos: [-0.2, 1.4, 7.8], look: [0, 1.35, 0], d: 1.0 },
  { at: T.osea - 0.2, pos: [0, 1.4, 8.4], look: [0, 1.3, 0], d: 0.8 },
  { at: T.acabado2, pos: [0.25, 1.4, 7.8], look: [0, 1.3, 0], d: 1.2 },
  { at: T.sigueme - 0.2, pos: [0, 1.2, 10.2], look: [0, 1.0, 0], d: 1.4 },
];
const CamRig: React.FC = () => {
  const { t } = useT();
  const { camera } = useThree();
  let p = SHOTS[0].pos;
  let l = SHOTS[0].look;
  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const k = io(t, s.at, s.d ?? 1);
    if (k <= 0) break;
    p = p.map((v, j) => lerp(v, s.pos[j], k)) as [number, number, number];
    l = l.map((v, j) => lerp(v, s.look[j], k)) as [number, number, number];
  }
  camera.position.set(p[0] + Math.sin(t * 0.7) * 0.12, p[1] + Math.sin(t * 0.9) * 0.05, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  return null;
};

// suelo mate con rejilla que se pierde en la niebla
const Floor: React.FC = () => {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(60, 60, "#3A3F4A", "#23262D");
    (g.material as THREE.Material).transparent = true;
    (g.material as THREE.Material).opacity = 0.55;
    return g;
  }, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#121419" roughness={0.95} />
      </mesh>
      <primitive object={grid} position={[0, 0.005, 0]} />
    </>
  );
};

// =====================================================================================
// mundo
// =====================================================================================
const World: React.FC = () => {
  const { t } = useT();
  const glow = useMemo(glowTex, []);
  const logoC = useImgTex(staticFile("localfable/claude.png"));
  const logoD = useImgTex(staticFile("localfable/deepseek.png"));
  const tx = useMemo(
    () => ({
      flash: textTex("V4.1 FLASH", "#FFFFFF", 110),
      fable: textTex("FABLE 5.2", "#FFFFFF", 110),
      chipL: chipTex("EN TU MESA", "#FFFFFF", INK),
      chipC: chipTex("NUBE", "#2A2D35", "#FFFFFF"),
      vs: textTex("VS", "#FFFFFF", 150),
      g412: textTex("412 GB", "#FFFFFF", 150),
      sub412: labelTex("EL MODELO", BLUE),
      lab96: labelTex("MEMORIA: 96 GB", AMBER),
      noCabe: textTex("NO CABE", RED, 130),
      labGPU: labelTex("GPU", ORANGE),
      labRAM: labelTex("MEMORIA", AMBER),
      labSSD: labelTex("SSD: EL MODELO", BLUE),
      tok: textTex("5 tokens/s", "#FFFFFF", 120, 800, "'JetBrains Mono'"),
      labMove: labelTex("MANIOBRA: +2 KM", GREEN),
      labAlert: labelTex("RIESGO DE CHOQUE", RED),
      q: textTex("¿CUÁL ES MEJOR?", "#FFFFFF", 110),
      labFable: labelTex("PRODUCTO ACABADO", ORANGE),
      labDS: labelTex("HERRAMIENTA INTERNA", BLUE),
      prec: labelTex("UN PELÍN MÁS PRECISO", GREEN),
    }),
    [],
  );
  const W = { L: -1.0, R: 1.0 };

  // --- visibilidad por escenas ---
  const duel = Math.max(
    win(t, -1, T.descargo + 0.1, 0.01, 0.35),
    win(t, T.reto - 0.15, T.sala, 0.3, 0.3),
    win(t, T.vale - 0.1, T.lanzo + 0.2, 0.3, 0.35),
    win(t, T.entonces - 0.1, T.ves + 0.1, 0.3, 0.3),
    win(t, T.sigueme - 0.25, 99, 0.4, 0.1),
  );
  const macScene = win(t, T.descargo - 0.1, T.reto - 0.1, 0.35, 0.3);
  const blockIn = back(t, T.gigas - 0.35, 0.6) * (1 - io(t, T.pero, 0.4));
  const shake = t > T.no && t < T.pero ? 1 - clamp01((t - T.no) / 1.2) * 0.6 : 0;
  const explode = io(t, T.pero + 0.1, 0.8) * (1 - io(t, T.reto - 0.4, 0.3));
  const flow = io(t, T.ssd, 0.5) * explode;
  const earthO = win(t, T.sala - 0.15, T.termino, 0.4, 0.35);
  const count28 = clamp01((t - T.orbita + 0.7) / 1.0);
  const alert = io(t, T.choques - 0.3, 0.6);
  const dodge = io(t, T.maniobras, 0.6);
  const timesO = win(t, T.termino - 0.15, T.vale, 0.35, 0.3);
  const night = io(t, T.noche - 0.5, 0.6) * (1 - io(t, T.vale - 0.3, 0.3));
  const gridsO = win(t, T.lanzo - 0.1, T.entonces, 0.35, 0.3);
  const appsO = win(t, T.ves - 0.05, T.osea, 0.35, 0.3);
  const swap = io(t, T.deepseek4 - 0.15, 0.55); // Fable sale por la izquierda, entra DeepSeek
  const verdO = win(t, T.osea - 0.1, T.sigueme - 0.2, 0.4, 0.3);

  // contadores
  const fH = 2.5 * clamp01((t - T.termino) / 1.4);
  const dH = 13.8 * clamp01((t - T.deepseek2) / 2.4);
  const nGrid = Math.floor(40 * clamp01((t - T.lanzo) / 1.8));
  const tF = useMemo(() => [...Array(16)].map((_, i) => timeTex("FABLE 5.2", ORANGE, (2.5 * i) / 15, hhmm((2.5 * i) / 15), i === 15)), []);
  const tD = useMemo(() => [...Array(31)].map((_, i) => timeTex("DEEPSEEK · LOCAL", BLUE, (13.8 * i) / 30, hhmm((13.8 * i) / 30), i === 30)), []);
  const gF = useMemo(() => [...Array(41)].map((_, i) => gridTex("FABLE 5.2", ORANGE, i, [11, 27], false)), []);
  const gD = useMemo(() => [...Array(41)].map((_, i) => gridTex("DEEPSEEK", BLUE, i, [6, 33], false)), []);
  const gDglow = useMemo(() => gridTex("DEEPSEEK", BLUE, 40, [6, 33], true), []);
  const appStep = Math.floor(t * 2);
  const appF = useMemo(() => appTex(true, appStep / 2), [appStep]);
  const appD = useMemo(() => appTex(false, appStep / 2), [appStep]);
  const vRows = [
    { k: "MOTOR", v: "EMPATE", col: GREEN, on: out(t, T.cerebro, 0.4) },
    { k: "ACABADO", v: "FABLE", col: ORANGE, on: out(t, T.acabado2, 0.4) },
    { k: "TIEMPO", v: "FABLE", col: ORANGE, on: out(t, T.todavia - 0.4, 0.4) },
  ];
  const vKey = vRows.map((r) => (r.on > 0.5 ? 1 : 0)).join("");
  const verd = useMemo(() => verdictTex(vRows.map((r) => ({ ...r, on: r.on > 0.5 ? 1 : 0.12 }))), [vKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const n28 = Math.round(28000 * count28);
  const t28 = useMemo(() => [...Array(29)].map((_, i) => textTex(`${(i * 1000).toLocaleString("es-ES")} objetos`, "#FFFFFF", 92, 900)), []);
  const slot = earthO * out(t, T.orbita - 0.7, 0.3);
  const lab = { w: 1.75, h: 0.27 };

  return (
    <>
      <CamRig />
      <fog attach="fog" args={[night > 0.5 ? "#07080C" : "#0E1015", 10, 30]} />
      <ambientLight intensity={0.45 - 0.2 * night} color="#DDE6FF" />
      <directionalLight position={[-5, 9, 7]} intensity={2.2 - 0.9 * night} color="#FFFFFF" />
      <directionalLight position={[6, 4, -5]} intensity={0.9} color="#8FA8FF" />
      <pointLight position={[-2, 2.0, 2.5]} intensity={5 * duel + 6 * macScene} color={BLUE} distance={8} />
      <pointLight position={[2, 2.0, 2.5]} intensity={5 * duel} color={ORANGE} distance={8} />
      <Floor />

      {/* --- duelo: las dos cajas --- */}
      <MacBox pos={[W.L, 0, 0]} s={0.6 * duel} t={t} led={BLUE} />
      <ServerBox pos={[W.R, 0, 0]} s={0.5 * duel} t={t} />
      <Sprite map={logoD} pos={[W.L, 1.95, 0]} scale={[0.6 * duel, 0.6 * duel]} o={duel} />
      <Sprite map={logoC} pos={[W.R, 1.95, 0]} scale={[0.55 * duel, 0.55 * duel]} o={duel} />
      <Sprite map={tx.flash} pos={[W.L, 1.4, 0]} scale={[1.55, 0.3]} o={duel} />
      <Sprite map={tx.fable} pos={[W.R, 1.4, 0]} scale={[1.55, 0.3]} o={duel} />
      <Sprite map={tx.chipL} pos={[W.L, 1.05, 0]} scale={[0.85, 0.23]} o={duel} />
      <Sprite map={tx.chipC} pos={[W.R, 1.05, 0]} scale={[0.85, 0.23]} o={duel} />
      <Sprite map={tx.q} pos={[0, 2.55, 0]} scale={[2.9, 0.57]} o={Math.max(win(t, T.vale, T.lanzo + 0.2, 0.3, 0.3), 0)} />
      {duel > 0.01
        ? [...Array(20)].map((_, i) => {
            const a = (i / 19) * Math.PI;
            const vis = clamp01((t * 1.6 - i / 19) * 2) * duel;
            return <Sprite key={i} map={glow} pos={[-Math.cos(a) * 0.62, 0.55 + Math.sin(a) * 0.4, 0.3]} scale={[0.07, 0.07]} o={0.8 * vis} add />;
          })
        : null}
      <Sprite map={tx.vs} pos={[0, 0.45, 0.4]} scale={[0.8, 0.16]} o={duel} />

      {/* --- el Mac de 96 GB y el bloque de 412 GB --- */}
      <MacBox pos={[0, 0, 0]} s={0.8 * macScene * (1 - explode)} t={t} shake={shake} led={shake > 0 ? RED : BLUE} />
      <Sprite map={tx.lab96} pos={[0.55, 0.42, 1.0]} scale={[lab.w, lab.h]} o={win(t, T.mac - 0.1, T.pero, 0.3, 0.3)} />
      {blockIn > 0.01 ? (
        <group position={[0, 1.85 + (1 - blockIn) * 3, -0.1]}>
          <mesh scale={0.8 * blockIn}>
            <boxGeometry args={[2, 2, 2]} />
            <meshStandardMaterial color={BLUE} transparent opacity={0.3} emissive={BLUE} emissiveIntensity={0.35} roughness={0.3} />
          </mesh>
          <lineSegments scale={0.8 * blockIn}>
            <edgesGeometry args={[new THREE.BoxGeometry(2, 2, 2)]} />
            <lineBasicMaterial color="#9DB0FF" />
          </lineSegments>
          <Sprite map={tx.g412} pos={[0, 0.12, 0.95]} scale={[2.0, 0.39]} o={blockIn} />
          <Sprite map={tx.sub412} pos={[0.3, -0.35, 0.95]} scale={[lab.w * 0.8, lab.h * 0.8]} o={blockIn} />
        </group>
      ) : null}
      <Sprite map={tx.noCabe} pos={[0, 1.2, 1.3]} scale={[1.7 * back(t, T.no, 0.4), 0.33 * back(t, T.no, 0.4)]} o={win(t, T.no, T.pero, 0.15, 0.25)} />

      {/* --- despiece: SSD → memoria → GPU --- */}
      <group scale={0.72}>
        <Exploded t={t} k={explode} pos={[-0.6, 0, 0]} flow={flow} />
      </group>
      <Sprite map={tx.labGPU} pos={[1.05, 1.6, 0.6]} scale={[lab.w, lab.h]} o={explode * out(t, T.pero + 0.6, 0.3)} />
      <Sprite map={tx.labRAM} pos={[1.05, 0.82, 0.6]} scale={[lab.w, lab.h]} o={explode * out(t, T.pero + 0.8, 0.3)} />
      <Sprite map={tx.labSSD} pos={[1.05, 0.04, 0.6]} scale={[lab.w, lab.h]} o={explode * out(t, T.ssd, 0.3)} />
      <Sprite map={tx.tok} pos={[0, 2.5, 0.4]} scale={[1.8 * back(t, T.cinco, 0.4), 0.35 * back(t, T.cinco, 0.4)]} o={explode * out(t, T.cinco, 0.25)} />

      {/* --- el reto: la Tierra con 28.000 objetos --- */}
      <Earth t={t} o={earthO} pos={[0, 1.45, -0.3]} s={0.78 * (0.85 + 0.15 * out(t, T.sala - 0.2, 0.6))} alert={alert} dodge={dodge} />
      <Sprite map={t28[Math.min(28, Math.floor(n28 / 1000))]} pos={[0, 2.95, 0.4]} scale={[2.2, 0.43]} o={slot * (1 - out(t, T.choques - 0.15, 0.2))} />
      <Sprite map={tx.labAlert} pos={[0.2, 2.95, 0.4]} scale={[lab.w, lab.h]} o={earthO * win(t, T.choques - 0.1, T.maniobras, 0.25, 0.2)} />
      <Sprite map={tx.labMove} pos={[0.2, 2.95, 0.4]} scale={[lab.w, lab.h]} o={earthO * out(t, T.maniobras + 0.05, 0.25)} />

      {/* --- tiempos: 2 h 30 contra 13 h 48 --- */}
      <Card tex={tF[Math.round((fH / 2.5) * 15)]} w={2.9} h={0.63} pos={[0, 1.95, 0]} s={0.6 + 0.4 * back(t, T.termino - 0.15, 0.4)} o={timesO} />
      <Card tex={tD[Math.round((dH / 13.8) * 30)]} w={2.9} h={0.63} pos={[0, 1.0, 0]} s={0.6 + 0.4 * back(t, T.deepseek2 - 0.1, 0.4)} o={timesO * out(t, T.deepseek2 - 0.1, 0.3)} />
      <Sprite map={glow} pos={[1.3, 2.85, -1]} scale={[0.9, 0.9]} o={night * timesO} add color="#E8F0FF" />
      {night > 0.01
        ? [...Array(40)].map((_, i) => <Sprite key={i} map={glow} pos={[(rnd(i) - 0.5) * 7, 2.4 + rnd(i + 7) * 1.4, -3]} scale={[0.06, 0.06]} o={night * timesO * (0.5 + 0.5 * Math.sin(t * 3 + i))} add />)
        : null}

      {/* --- 40 choques nunca vistos: 38 y 38 --- */}
      <Card tex={(t > T.preciso - 0.2 ? gDglow : gD[nGrid]) as THREE.Texture} w={1.45} h={1.86} pos={[-0.82, 1.3, 0]} rot={[0, 0.15, 0]} s={0.7 + 0.3 * back(t, T.lanzo - 0.1, 0.45)} o={gridsO} />
      <Card tex={gF[nGrid]} w={1.45} h={1.86} pos={[0.82, 1.3, 0]} rot={[0, -0.15, 0]} s={0.7 + 0.3 * back(t, T.lanzo, 0.45)} o={gridsO} />
      <Sprite map={tx.prec} pos={[-0.55, 2.5, 0.3]} scale={[lab.w, lab.h]} o={gridsO * out(t, T.preciso - 0.1, 0.3)} />

      {/* --- lo que tú ves: las dos apps, una detrás de otra --- */}
      <group position={[-3.6 * swap, 0, 0]}>
        <Card tex={appF} w={2.85} h={1.9} pos={[0, 1.45, 0]} s={0.7 + 0.3 * back(t, T.ves - 0.05, 0.45)} o={appsO * (1 - swap * 0.9)} />
        <Sprite map={tx.labFable} pos={[0.35, 0.22, 0.3]} scale={[lab.w, lab.h]} o={appsO * out(t, T.appF + 0.3, 0.3) * (1 - swap)} />
      </group>
      <group position={[3.6 * (1 - swap), 0, 0]}>
        <Card tex={appD} w={2.85} h={1.9} pos={[0, 1.45, 0]} o={appsO * swap} />
        <Sprite map={tx.labDS} pos={[0.35, 0.22, 0.3]} scale={[lab.w, lab.h]} o={appsO * swap * out(t, T.interna - 0.3, 0.3)} />
      </group>

      {/* --- veredicto --- */}
      <Card tex={verd} w={2.8} h={1.73} pos={[0, 1.35, 0]} s={0.7 + 0.3 * back(t, T.osea - 0.1, 0.45)} o={verdO} />
    </>
  );
};

// =====================================================================================
// mascota, subtítulos, fondo
// =====================================================================================
type G = keyof typeof GEST;
const GT: { at: number; g: G }[] = [
  { at: 0, g: "explain" },
  { at: T.descargo, g: "point" },
  { at: T.no, g: "shrug" },
  { at: T.pero, g: "cheer" },
  { at: T.reto, g: "explain" },
  { at: T.choques, g: "point" },
  { at: T.termino, g: "explain" },
  { at: T.noche, g: "shrug" },
  { at: T.vale, g: "explain" },
  { at: T.acertaron, g: "cheer" },
  { at: T.entonces, g: "shrug" },
  { at: T.ves, g: "point" },
  { at: T.osea, g: "explain" },
  { at: T.empata, g: "cheer" },
  { at: T.sigueme, g: "wave" },
];
const gestAt = (t: number): G => GT.reduce<G>((acc, x) => (t >= x.at - 0.1 ? x.g : acc), "explain");
const talkAt = (t: number) => {
  const w = WORDS.find((x) => t >= x.start && t < x.end);
  return w ? 0.35 + 0.35 * Math.abs(Math.sin(t * 17)) : 0;
};
const MASCOT_IN = 0.9;
const Presenter: React.FC = () => {
  const cv = useRef<HTMLCanvasElement>(null);
  const { t, frame } = useT();
  const s = 0.58;
  const W = Math.ceil(1000 * s);
  const H = Math.ceil(1150 * s);
  const vis = t < MASCOT_IN ? 0 : back(t, MASCOT_IN, 0.5);
  const hops = [T.pero, T.acertaron, T.empata];
  const hop = hops.reduce((acc, h) => (t > h && t < h + 0.45 ? Math.sin(((t - h) / 0.45) * Math.PI) * 32 : acc), 0);
  const look: [number, number] = gestAt(t) === "point" ? [0.2, -0.9] : [0.1, -0.2];
  useLayoutEffect(() => {
    const c = cv.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 20, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.3, look, viento: 0.6, ...GEST[gestAt(t)](t) });
  }, [frame]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = 1990 + (1 - vis) * 520;
  return <canvas ref={cv} width={W} height={H} style={{ position: "absolute", left: 540 - W / 2, top: base - H - hop, opacity: vis > 0.001 ? 1 : 0 }} />;
};

const chunks = (() => {
  const outc: Wd[][] = [];
  let cur: Wd[] = [];
  WORDS.forEach((w, i) => {
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 22) {
      outc.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:]$/.test(w.w) && i < WORDS.length - 1) {
      outc.push(cur);
      cur = [];
    }
  });
  if (cur.length) outc.push(cur);
  return outc;
})();
const Corner: React.FC<{ x: string; y: string; col: string }> = ({ x, y, col }) => (
  <span style={{ position: "absolute", [x]: -7, [y]: -7, width: 12, height: 12, background: "#fff", border: `2.5px solid ${col}` } as React.CSSProperties} />
);
const keyOf = (w: string) => KEY[norm(w)];
const Captions: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 70, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 10, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = keyOf(w.w);
        const txt = w.w.replace(/[,:;"«»]+/g, "").replace(/(?<!\d)\.+$|\.+$/, "");
        const pop = 0.9 + 0.1 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 56,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(235,240,248,0.6)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}33` : "transparent",
              outline: key ? `2.5px solid ${key}` : "none",
              transform: `scale(${pop})`,
              textShadow: "0 3px 14px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            {txt}
            {key ? (
              <>
                <Corner x="left" y="top" col={key} />
                <Corner x="right" y="top" col={key} />
                <Corner x="left" y="bottom" col={key} />
                <Corner x="right" y="bottom" col={key} />
              </>
            ) : null}
          </span>
        );
      })}
    </Abs>
  );
};

const Backdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 70% 40% at 30% 40%, rgba(77,107,254,0.16) 0%, rgba(0,0,0,0) 70%),
        radial-gradient(ellipse 70% 40% at 72% 44%, rgba(224,122,82,0.13) 0%, rgba(0,0,0,0) 70%),
        linear-gradient(180deg, #0B0C10 0%, #121419 55%, #0B0C10 100%)`,
    }}
  />
);
const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="1080" height="1920" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

export const LocalFableReel: React.FC<{ mix?: boolean }> = ({ mix = true }) => {
  const { t } = useT();
  const fonts = useFonts();
  const fade = clamp01((t - (DURATION - 0.45)) / 0.45);
  return (
    <AbsoluteFill style={{ background: "#0B0C10", overflow: "hidden" }}>
      <Backdrop />
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 2, 11], fov: 40 }} style={{ position: "absolute", left: 0, top: -60 }}>
          <World />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,9,0.8) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(5,6,9,0.65) 100%)", pointerEvents: "none" }} />
      <Presenter />
      <Captions />
      {fade > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fade})` }} /> : null}
      {PLACEHOLDER ? null : mix ? <Audio src={staticFile("mix/localfable.wav")} /> : <Audio src={staticFile("voice/localfable.wav")} />}
    </AbsoluteFill>
  );
};
export { END };

// ---------- portada 1080x1920 (sin cara): el duelo de cajas + título corto ----------
const ThumbWorld: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0, 1.3, 9.3);
  camera.lookAt(0, 0.95, 0);
  const logoC = useImgTex(staticFile("localfable/claude.png"));
  const logoD = useImgTex(staticFile("localfable/deepseek.png"));
  const glow = useMemo(glowTex, []);
  const t412 = useMemo(() => textTex("412 GB", "#FFFFFF", 120), []);
  const tNube = useMemo(() => textTex("NUBE", "#FFFFFF", 120), []);
  return (
    <>
      <fog attach="fog" args={["#0E1015", 10, 30]} />
      <ambientLight intensity={0.5} color="#DDE6FF" />
      <directionalLight position={[-5, 9, 7]} intensity={2.4} />
      <directionalLight position={[6, 4, -5]} intensity={0.9} color="#8FA8FF" />
      <pointLight position={[-2, 2, 2.5]} intensity={8} color={BLUE} distance={8} />
      <pointLight position={[2, 2, 2.5]} intensity={8} color={ORANGE} distance={8} />
      <Floor />
      <MacBox pos={[-1.0, 0, 0]} s={0.62} t={1} led={BLUE} />
      <ServerBox pos={[1.0, 0, 0]} s={0.52} t={1} />
      <Sprite map={logoD} pos={[-1.0, 1.55, 0]} scale={[0.75, 0.75]} o={1} />
      <Sprite map={logoC} pos={[1.0, 1.55, 0]} scale={[0.68, 0.68]} o={1} />
      <Sprite map={t412} pos={[-1.0, 1.0, 0.3]} scale={[1.3, 0.25]} o={1} />
      <Sprite map={tNube} pos={[1.0, 1.0, 0.3]} scale={[1.3, 0.25]} o={1} />
      <Sprite map={glow} pos={[0, 0.7, -0.5]} scale={[3, 3]} o={0.12} add color="#FFFFFF" />
    </>
  );
};
export const LocalFableThumb: React.FC = () => {
  const fonts = useFonts();
  return (
    <AbsoluteFill style={{ background: "#0B0C10", overflow: "hidden" }}>
      <Backdrop />
      {fonts ? (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 2, 11], fov: 40 }} style={{ position: "absolute", left: 0, top: 120 }}>
          <ThumbWorld />
        </ThreeCanvas>
      ) : null}
      <Grain />
      <Abs style={{ top: 330, left: 60, width: 960, textAlign: "center", fontFamily: SANS, fontWeight: 900, color: "#fff", fontSize: 118, lineHeight: 1.02, letterSpacing: -3 }}>
        ¿UN MODELO LOCAL YA GANA A{" "}
        <span style={{ position: "relative", padding: "0 14px", background: `${ORANGE}33`, outline: `4px solid ${ORANGE}` }}>
          FABLE?
          <Corner x="left" y="top" col={ORANGE} />
          <Corner x="right" y="top" col={ORANGE} />
          <Corner x="left" y="bottom" col={ORANGE} />
          <Corner x="right" y="bottom" col={ORANGE} />
        </span>
      </Abs>
    </AbsoluteFill>
  );
};
