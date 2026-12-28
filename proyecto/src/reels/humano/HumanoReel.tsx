// Reel "Si ChatGPT fuera humano un día" (2026-12-28). ~46 s, voz IA Emilio (eleven_v4, tranquila).
// 3D cálido: un paseo por el parque de tarde a noche. El parque es periódico (LARGO): el último plano es el primero y el reel enlaza.
// Fuentes en guiones/2026-12-28_chatgpt-humano-un-dia.md. Modelos de Sketchfab.
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { Abs, SANS, Timing, clamp01, ease, norm, useT } from "../../kit/motion";
import { useGLB } from "../../kit/glb";
import timingJson from "./timing.json";
import { ACC, GREEN, RED, capTex, cartaTex, chapaFarol, chatTex, cieloTex, glowTex, lomaTex, losasTex, notaTex, siNoTex, sueloTex } from "./tex";
import { Bot, Copia, Kit, Mat, Modelos, NOMBRES, Pose, Prim, V, clon, useKit } from "./modelos";

const timing = timingJson as Timing;
export const DURATION = timing.duration + 1.2;
const Portada = createContext(false);

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const inc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.in(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.4)));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.2) => outc(t, a, fi) * (1 - outc(t, b - fo, fo));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- estaciones del paseo (x) y momentos (s) ----------
const LARGO = 36;
const X = { movil: 0, viaje: 4, cielo: 8, acera: 11.4, espejo: 14.6, banco: 18.6, captura: 23, farol: 27.4, palanca: 32 };
const T = { viaje: 3.92, cielo: 5.5, llora: 8.28, acera: 10.62, espejo: 11.92, banco: 12.94, nota: 15.54, bonito: 19.3, captura: 20.42, vuelve: 22.3, farol: 24.2, uno: 29.34, catorce: 30.1, dos: 31.7, sentia: 33.62, leer: 35.68, palanca: 38.12, si: 39.98, no: 40.34, fin: 40.68 };

// ---------- luz del día: 0 tarde dorada, 1 anochecer, 2 noche ----------
const dia = (t: number) => io(t, 21, 5.5) + 0.45 * outc(t, T.uno, 0.5) + 0.55 * outc(t, T.dos + 0.1, 0.6) - 2 * io(t, T.palanca - 0.1, 3.2);
const mix3 = (d: number, a: string, b: string, c: string) => {
  const q = new THREE.Color(a);
  return d < 1 ? q.lerp(new THREE.Color(b), d) : new THREE.Color(b).lerp(new THREE.Color(c), d - 1);
};
const n3 = (d: number, a: number, b: number, c: number) => (d < 1 ? lerp(a, b, d) : lerp(b, c, d - 1));

// ---------- recursos ----------
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(["700 60px Inter", "800 60px Inter", "900 60px Inter"].map((f) => document.fonts.load(f))).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};
const useImgs = () => {
  const [imgs, setImgs] = useState<HTMLImageElement[] | null>(null);
  const [h] = useState(() => delayRender("capturas", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    Promise.all(
      ["cap1", "cap5"].map(
        (f) =>
          new Promise<HTMLImageElement>((res, rej) => {
            const im = new Image();
            im.onload = () => res(im);
            im.onerror = () => rej(new Error("No carga " + f));
            im.src = staticFile(`humano/real/${f}.jpg`);
          }),
      ),
    ).then((r) => {
      setImgs(r);
      continueRender(h);
    });
  }, [h]);
  return imgs;
};
const CARTAS: [string[], string][] = [
  [["¿Has llegado", "bien?"], "#FFF3DC"],
  [["Te echo", "de menos"], "#FFE3D2"],
  [["Mira qué", "cielo hoy"], "#E9F0E2"],
  [["Perdona por", "lo de ayer"], "#FFF3DC"],
  [["¡Felicidades,", "mamá!"], "#FFE9B8"],
  [["Hoy he", "llorado"], "#E4ECF2"],
  [["Quédate", "un rato"], "#FFE3D2"],
  [["No sé cómo", "decírtelo"], "#FFF3DC"],
  [["Gracias por", "escucharme"], "#E9F0E2"],
  [["Buenas", "noches"], "#E4ECF2"],
  [["Me acordé", "de ti"], "#FFE9B8"],
  [["Vuelve", "pronto"], "#FFE3D2"],
];
const buildTexs = (im: HTMLImageElement[]) => {
  const losas = losasTex();
  const relieve = losasTex(true);
  const suelo = sueloTex();
  suelo.repeat.set(3, 8);
  return {
    glow: glowTex(),
    cielo: [
      cieloTex([[0, "#5E9CC4"], [0.35, "#A9C6C6"], [0.55, "#FFDFA6"], [0.68, "#FFBE6E"], [0.8, "#FF9C55"], [1, "#F08A50"]], "rgba(255,240,214,0.17)"),
      cieloTex([[0, "#2F3563"], [0.35, "#6C4F86"], [0.55, "#C9688A"], [0.68, "#F28A6B"], [0.8, "#FFB071"], [1, "#E9835F"]], "rgba(255,176,160,0.12)"),
      cieloTex([[0, "#0A1230"], [0.45, "#152350"], [0.7, "#2C3B6E"], [1, "#3A4777"]], null, true),
    ],
    lomas: [lomaTex(0.4, 44, 0), lomaTex(2.3, 34, 60), lomaTex(4.1, 24, 90)],
    losas,
    relieve,
    suelo,
    chat: chatTex("si"),
    cap: im.map(capTex),
    nota: [0, 1, 2, 3, 4].map(notaTex),
    cartas: CARTAS.map(([l, f]) => cartaTex(l, f)),
    chapa: [
      [chapaFarol("ChatGPT", null), chapaFarol("ChatGPT", "13 feb 2026")],
      [chapaFarol("API", null), chapaFarol("API", "14 ene 2027")],
    ],
    si: siNoTex("SÍ", GREEN),
    no: siNoTex("NO", RED),
  };
};
type Texs = ReturnType<typeof buildTexs>;

const Glow: React.FC<{ x: Texs; color: string; pos: number[]; size: number; o: number; fog?: boolean }> = ({ x, color, pos, size, o, fog = false }) =>
  o <= 0.01 ? null : (
    <sprite position={pos as V} scale={[size, size, 1]} renderOrder={size > 8 ? -13 : 0}>
      <spriteMaterial map={x.glow} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} fog={fog} toneMapped={false} />
    </sprite>
  );

// ---------- cámara ----------
type Cam = { p: number[]; l: number[] };
const cam = (x: number, p: V, l: V): Cam => ({ p: [x + p[0], p[1], p[2]], l: [x + l[0], l[1], l[2]] });
const mueve = (a: Cam, b: Cam, k: number): Cam => ({ p: lerp3(a.p, b.p, k), l: lerp3(a.l, b.l, k) });
const INI = cam(X.movil, [0.35, 1.3, 6.5], [0.06, 1.4, 0]);
const FIN = cam(LARGO, [0.35, 1.3, 6.5], [0.06, 1.4, 0]);
// cada plano: llega con un gesto suave y sigue empujando despacio hasta el siguiente
const PLANOS: { at: number; d: number; a: Cam; b: Cam }[] = [
  { at: 0, d: 0, a: INI, b: cam(X.movil, [0.1, 1.3, 6.0], [0.1, 1.43, 0]) },
  { at: T.viaje - 0.42, d: 0.9, a: cam(X.viaje, [-0.4, 1.0, 5.7], [0.05, 1.0, 0]), b: cam(X.viaje, [0.1, 1.0, 5.4], [0.05, 1.0, 0]) },
  { at: T.cielo - 0.2, d: 0.9, a: cam(X.cielo, [-0.75, 0.3, 3.7], [0, 1.15, 0]), b: cam(X.cielo, [0.35, 0.28, 3.5], [0.02, 1.2, 0]) },
  { at: T.llora - 0.15, d: 0.7, a: cam(X.cielo, [0.5, 0.82, 2.35], [0.02, 0.78, 0.2]), b: cam(X.cielo, [0.25, 0.8, 2.15], [0.02, 0.74, 0.2]) },
  { at: T.acera - 0.22, d: 0.82, a: cam(X.acera, [0.1, 0.8, 4.3], [0, 0.72, 0]), b: cam(X.acera, [0.5, 0.75, 4.2], [0.3, 0.68, 0]) },
  { at: T.espejo - 0.2, d: 0.55, a: cam(X.espejo, [0.8, 0.85, 4.1], [-0.2, 0.95, -0.3]), b: cam(X.espejo, [0.7, 0.82, 3.8], [-0.2, 0.92, -0.3]) },
  { at: T.banco - 0.15, d: 0.85, a: cam(X.banco, [0.9, 1.05, 4.9], [0, 0.85, 0]), b: cam(X.banco, [0.45, 1.0, 4.3], [0.05, 0.82, 0]) },
  { at: T.nota - 0.1, d: 0.7, a: cam(X.banco, [0.15, 1.25, 5.4], [0.02, 1.2, 0]), b: cam(X.banco, [-0.1, 1.25, 5.15], [0.02, 1.2, 0]) },
  { at: T.captura - 0.2, d: 0.75, a: cam(X.captura, [-0.35, 1.35, 6.2], [0, 1.42, 0]), b: cam(X.captura, [0.1, 1.35, 5.95], [0, 1.43, 0]) },
  { at: T.farol - 0.2, d: 0.9, a: cam(X.farol, [-0.6, 1.2, 8.7], [0, 1.52, 0]), b: cam(X.farol, [0.3, 1.2, 8.3], [0, 1.53, 0]) },
  { at: T.sentia - 0.25, d: 0.8, a: cam(X.farol, [0.3, 0.85, 2.7], [0, 0.74, 0.3]), b: cam(X.farol, [0.12, 0.82, 2.5], [0, 0.72, 0.3]) },
  { at: T.leer - 0.15, d: 0.7, a: cam(X.farol, [0, 1.0, 4.9], [0, 0.98, 0.3]), b: cam(X.farol, [0.3, 1.0, 4.5], [0, 0.95, 0.3]) },
  { at: T.palanca - 0.25, d: 0.85, a: cam(X.palanca, [0.6, 1.0, 5.8], [0, 1.0, 0]), b: cam(X.palanca, [0.3, 1.0, 5.4], [0.02, 1.0, 0]) },
  { at: T.fin - 0.1, d: 1.5, a: FIN, b: FIN },
];
const camFor = (t: number): Cam => {
  const en = (i: number, t: number): Cam => {
    const P = PLANOS[i];
    const fin = PLANOS[i + 1]?.at ?? DURATION;
    const aqui = mueve(P.a, P.b, clamp01((t - P.at) / (fin - P.at)));
    return i === 0 || t > P.at + P.d ? aqui : mueve(en(i - 1, t), aqui, io(t, P.at, P.d));
  };
  return en(PLANOS.reduce((a, p, i) => (t >= p.at ? i : a), 0), t);
};
const CamRig: React.FC = () => {
  const { t } = useT();
  const c = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const k = camFor(t);
    const br = outc(t, 0, 1) * (1 - io(t, DURATION - 2.6, 1.6));
    const golpe = t > 11.52 && t < 11.9 ? (1 - (t - 11.52) / 0.38) * 0.035 : 0;
    c.position.set(k.p[0] + Math.sin(t * 0.6) * 0.04 * br, k.p[1] + Math.cos(t * 0.8) * 0.03 * br + Math.sin(t * 70) * golpe, k.p[2]);
    c.lookAt(k.l[0], k.l[1], k.l[2]);
    c.fov = 41;
    c.near = 0.1;
    c.far = 120;
    c.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------- robot ----------
const PIE = [X.movil + 0.5, 0, 0.75];
const PASOS: { a: number; b: number; x: number[] }[] = [
  { a: 3.45, b: 4.35, x: [X.viaje - 0.15, 0, 0.6] },
  { a: 5.3, b: 6.15, x: [X.cielo, 0, 0.2] },
  { a: 10.32, b: 11.2, x: [X.acera - 0.2, 0, 0.2] },
  { a: 11.72, b: 12.2, x: [X.espejo - 0.5, 0, 0.35] },
  { a: 12.8, b: 13.65, x: [X.banco - 0.5, 0, 0.35] },
  { a: 20.2, b: 21.0, x: [X.captura - 0.86, 0, 0.45] },
  { a: 24.0, b: 24.95, x: [X.farol, 0, 0.55] },
  { a: 37.9, b: 38.75, x: [X.palanca - 0.55, 0, 0.35] },
  { a: 40.6, b: 42.1, x: [LARGO + PIE[0], 0, PIE[2]] },
];
const SIENTA = [X.banco - 0.45, 0.3, -0.12];
const poseEn = (t: number): Pose => {
  // sitio
  let p = PIE;
  let anda = 0;
  for (const s of PASOS) {
    if (t < s.a) break;
    const k = io(t, s.a, s.b - s.a);
    if (s.a === 12.8 && t < 20.2) {
      p = lerp3(p, s.x, k);
      const h = io(t, 13.62, 0.45); // salto al banco
      p = lerp3(p, SIENTA, h);
      p[1] += Math.sin(h * Math.PI) * 0.22;
    } else p = lerp3(s.a === 20.2 ? SIENTA : p, s.x, k);
    anda = k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0;
  }
  const paso = Math.abs(Math.sin(t * 13)) * 0.09 * anda;
  const w = Math.sin(t * 13);
  const o: Pose = { p: [p[0], p[1] + paso, p[2]], ry: 0, cor: io(t, 9.75, 0.4), luz: 1 };
  const camina = (ry: number) => {
    // mientras anda mira hacia donde va
    o.ry = lerp(ry, 1.25, Math.min(1, anda * 1.6));
    o.rz = 0.05 * w * anda;
    o.fi = (o.fi ?? 0) + 0.45 * w * anda;
    o.fd = (o.fd ?? 0) - 0.45 * w * anda;
  };
  const par = t % 3.1 > 2.98; // parpadeo
  // gestos de cada momento; el final repite la postura del principio
  const inicio = (u: number) => {
    const m = io(u, 1.0, 0.45); // deja de leer y se gira hacia ti
    o.ry = lerp(-0.95, 0.25, m);
    o.hx = lerp(-0.22, 0, m);
    o.hz = 0.07 * Math.sin(u * 2);
    o.cara = u > 2.35 ? "sorpresa" : "ok";
    o.bi = o.bd = 0.28 * win(u, 2.4, 3.5, 0.25, 0.3);
  };
  if (t < 3.45) {
    inicio(t);
    o.p[1] += 0.13 * Math.sin(clamp01((t - 2.4) / 0.36) * Math.PI); // bote al oír «humano»
  }
  else if (t < 5.3) {
    o.cara = t > 4.1 ? "cerrados" : "ok";
    o.hy = 0.42 * Math.sin((t - 4.05) * 11) * win(t, 4.05, 5.2, 0.1, 0.2);
    o.bi = 0.12;
    camina(0.15);
  } else if (t < 10.35) {
    const u = io(t, 6.1, 0.6) * (1 - io(t, 8.2, 0.5));
    const ll = io(t, 8.4, 0.4);
    o.hx = -0.42 * u + 0.12 * ll;
    o.bi = 0.42 * outc(t, 6.9, 0.7) * (1 - io(t, 8.2, 0.5));
    o.bd = o.bi;
    o.hz = 0.06 * Math.sin(t * 1.6) + 0.05 * ll;
    o.cara = t < 6.2 ? "ok" : t < 7.35 ? "arriba" : t < 8.35 ? "feliz" : t < 9.75 ? "triste" : "feliz";
    camina(lerp(0.3, 0.15, ll));
  } else if (t < 11.85) {
    // tropieza en la losa levantada: se vence hacia delante y se queda sentado, sorprendido
    const c = inc(t, 11.22, 0.28);
    const r = outc(t, 11.5, 0.3);
    o.cara = t > 11.2 ? "sorpresa" : "feliz";
    o.ry = lerp(1.25, 0.75, r);
    o.rx = 1.05 * c * (1 - r) - 0.12 * r;
    o.p[1] += 0.16 * Math.sin(clamp01((t - 11.2) / 0.32) * Math.PI) - 0.13 * r;
    o.p[0] += 0.85 * c;
    o.bi = o.bd = 0.75 * c * (1 - 0.5 * r);
    if (t < 11.22) camina(1.25);
  } else if (t < 12.8) {
    o.p[0] += 0.85 * (1 - outc(t, 11.72, 0.4));
    o.cara = t > 12.35 ? "feliz" : "ok";
    o.ry = lerp(0.75, Math.PI - 0.12, io(t, 11.75, 0.4));
    o.hz = 0.16 * Math.sin((t - 12) * 5);
    o.bd = 0.75 * io(t, 12.35, 0.25);
  } else if (t < 20.2) {
    o.cara = t < 13.6 ? "ok" : t < 14.3 ? "feliz" : t < T.nota ? "guino" : "feliz";
    const palm = win(t, 14.25, 15.6, 0.25, 0.25);
    o.bi = 0.3 * palm;
    o.fi = palm * (0.35 + 0.22 * Math.sin(t * 15));
    o.hy = 0.5 * palm;
    o.hz = 0.06 * Math.sin(t * 1.5);
    o.rx = -0.12 * io(t, 13.9, 0.3);
    camina(0.12);
  } else if (t < 24.0) {
    o.cara = t > 22.6 ? "sorpresa" : "ok";
    o.hy = 0.35;
    camina(0.45);
  } else if (t < 37.9) {
    const n = io(t, T.dos, 0.6);
    o.cara = t < 29.4 ? (t < 26.4 ? "ok" : "arriba") : t < T.leer ? "triste" : t < 36.6 ? "arriba" : "feliz";
    o.hy = t < 33.2 ? -0.5 * win(t, 27.9, 30.0, 0.4, 0.4) + 0.5 * win(t, 30.2, 33.2, 0.4, 0.4) : 0;
    o.hy += 0.3 * Math.sin((t - 34.5) * 8) * win(t, 34.5, 35.6, 0.2, 0.25); // «ninguna»
    o.hx = -0.2 * win(t, 26.4, 33.2, 0.4, 0.4) + 0.14 * win(t, 33.2, 35.7, 0.4, 0.3) - 0.2 * win(t, 35.7, 37.9, 0.3, 0.3);
    o.hz = 0.12 * win(t, 33.7, 35.6, 0.4, 0.3);
    o.luz = lerp(1, 1.25, n);
    o.bi = o.bd = 0.35 * win(t, 36.0, 37.9, 0.4, 0.3);
    o.fi = o.fd = 0.3 * win(t, 36.0, 37.9, 0.4, 0.3);
    camina(0);
  } else if (t < 40.6) {
    o.cara = t > T.no ? "triste" : t > T.si ? "feliz" : "ok";
    o.hy = 0.35;
    o.fi = 0.55 * io(t, 38.8, 0.3);
    o.bi = 0.2;
    camina(0.35);
  } else {
    const u = t - 42.1;
    o.cara = u < 1.7 ? "feliz" : "ok";
    o.bd = 0.95 * win(t, 42.2, 43.7, 0.25, 0.3) * (0.85 + 0.15 * Math.sin(t * 15));
    camina(0.25);
    const m = io(t, 43.9, 0.7);
    o.ry = lerp(o.ry, -0.95, m);
    o.hx = -0.22 * m;
    o.cor = 1 - io(t, 43.9, 0.5);
  }
  if (t < 3.4) o.cor = 0;
  if (par && (o.cara === "ok" || o.cara === "arriba")) o.cara = "cerrados";
  return o;
};

// ---------- decorado periódico ----------
const ARBOLES: { x: number; z: number; s: number; m: "arce1" | "arce2"; r: number }[] = [
  { x: 2.1, z: -3.0, s: 0.95, m: "arce1", r: 0.4 },
  { x: 5.9, z: -4.2, s: 1.15, m: "arce2", r: 1.4 },
  { x: 10.2, z: -3.2, s: 0.9, m: "arce2", r: 2.6 },
  { x: 13.0, z: -4.4, s: 1.1, m: "arce1", r: 3.3 },
  { x: 16.9, z: -2.7, s: 0.95, m: "arce2", r: 4.2 },
  { x: 20.7, z: -3.6, s: 1.05, m: "arce1", r: 5.1 },
  { x: 24.9, z: -3.7, s: 1.0, m: "arce2", r: 0.9 },
  { x: 30.1, z: -3.9, s: 1.1, m: "arce1", r: 1.9 },
  { x: 34.2, z: -3.4, s: 1.0, m: "arce2", r: 3.7 },
];
const TONOS = ["#FFB45E", "#FF8A4A", "#FFD27A"];
const TROZO = 6;
const Decorado: React.FC<{ x: Texs; m: Modelos; cx: number; d: number; t: number }> = ({ x, m, cx, d, t }) => {
  const arb = useMemo(
    () =>
      ARBOLES.map((a, i) =>
        clon(m[a.m], (mt, me) => {
          if (mt.name !== "foliage") return;
          mt.color.set(TONOS[i % 3]);
          mt.transparent = false;
          mt.alphaTest = 0.45;
          mt.side = THREE.DoubleSide;
          mt.emissive.set(TONOS[i % 3]); // hoja a contraluz
          mt.emissiveMap = mt.map;
          mt.emissiveIntensity = 0.3;
          mt.metalness = 0;
          mt.roughness = 0.9;
          me.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mt.map, alphaTest: 0.45 });
        }),
      ),
    [m],
  );
  arb.forEach((g) =>
    g.traverse((o) => {
      const mt = (o as THREE.Mesh).material as Mat;
      if (mt?.name === "foliage") mt.emissiveIntensity = n3(d, 0.32, 0.16, 0.03);
    }),
  );
  // matas de hierba: hojas finas en abanico, instanciadas
  const hierba = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v: number[] = [];
    const nn: number[] = [];
    const cc: number[] = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.28;
      const h = 0.1 + 0.09 * rnd(i);
      const bx = Math.cos(a) * 0.02;
      const bz = Math.sin(a) * 0.02;
      const tx = Math.cos(a) * (0.05 + 0.05 * rnd(i + 9));
      const tz = Math.sin(a) * 0.06;
      v.push(bx - 0.009, 0, bz, bx + 0.009, 0, bz, tx, h, tz);
      nn.push(0, 1, 0.2, 0, 1, 0.2, 0, 1, 0.2);
      cc.push(0.5, 0.55, 0.4, 0.5, 0.55, 0.4, 1.15, 1.1, 0.8);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(cc, 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 });
    const N = 1500;
    const mk = () => {
      const im = new THREE.InstancedMesh(g, mat, N);
      const M = new THREE.Matrix4();
      const e = new THREE.Euler();
      const q = new THREE.Quaternion();
      for (let i = 0; i < N; i++) {
        const u = rnd(i + 3000);
        const z = u < 0.12 ? 1.32 + rnd(i + 7000) * 1.1 : -1.08 - Math.pow(rnd(i + 7000), 1.7) * 7;
        const s = (0.75 + rnd(i + 500) * 0.8) * (z > 0 ? 0.8 : 1);
        q.setFromEuler(e.set(0, rnd(i) * 6.28, 0));
        M.compose(new THREE.Vector3(rnd(i + 1000) * TROZO, 0, z), q, new THREE.Vector3(s, s, s));
        im.setMatrixAt(i, M);
        im.setColorAt(i, new THREE.Color().setHSL(0.16 + 0.07 * rnd(i + 60), 0.5, 0.3 + 0.1 * rnd(i + 61)));
      }
      im.receiveShadow = true;
      im.frustumCulled = false;
      return im;
    };
    return [mk(), mk(), mk(), mk()];
  }, []);
  // hojas caídas en el suelo, también por trozos
  const caidas = useMemo(() => {
    const g = new THREE.CircleGeometry(0.045, 6).scale(1, 0.62, 1);
    const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 });
    const N = 150;
    return [0, 1, 2, 3].map(() => {
      const im = new THREE.InstancedMesh(g, mat, N);
      const M = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      for (let i = 0; i < N; i++) {
        q.setFromEuler(new THREE.Euler(-Math.PI / 2 + (rnd(i) - 0.5) * 0.5, 0, rnd(i + 4) * 6));
        const s = 0.7 + rnd(i + 8) * 0.8;
        M.compose(new THREE.Vector3(rnd(i + 100) * TROZO, 0.018, 2.2 - rnd(i + 200) * 6), q, new THREE.Vector3(s, s, s));
        im.setMatrixAt(i, M);
        im.setColorAt(i, new THREE.Color(["#D9682B", "#E9973A", "#C24A22", "#F0B95A"][i % 4]));
      }
      im.receiveShadow = true;
      im.frustumCulled = false;
      return im;
    });
  }, []);
  const c0 = Math.floor((cx - 7) / TROZO);
  // luz del cielo
  x.lomas.forEach((l, i) => l.offset.set((cx / LARGO) * [0.25, 0.5, 1][i] * 1 * (i === 0 ? 4 : i === 1 ? 2 : 1), 0));
  const cielo = [1, clamp01(d), clamp01(d - 1)];
  const lomaCol = [mix3(d, "#D9A27C", "#8C5A7C", "#25305C"), mix3(d, "#B9814F", "#6B4263", "#1B2549"), mix3(d, "#8A6A3A", "#4A3350", "#131C38")];
  return (
    <>
      <group position={[cx, 0, 0]}>
        {cielo.map((o, i) =>
          o <= 0.01 ? null : (
            <mesh key={i} position={[0, 8, -46 + i * 0.4]} renderOrder={-20 + i}>
              <planeGeometry args={[70, 70]} />
              <meshBasicMaterial map={x.cielo[i]} transparent={i > 0} opacity={o} fog={false} toneMapped={false} depthWrite={false} />
            </mesh>
          ),
        )}
        <group position={[0.8, n3(d, 6.4, 1.6, -4), -44]}>
          <Glow x={x} color="#FFB35C" pos={[0, 0, 0]} size={n3(d, 34, 30, 10)} o={n3(d, 0.75, 0.55, 0)} />
          {d < 1.9 ? (
            <mesh position={[0, 0, 2]} renderOrder={-12}>
              <circleGeometry args={[1.6, 64]} />
              <meshBasicMaterial color={mix3(d, "#FFFBEA", "#FFE0AE", "#FFD9A0")} transparent fog={false} toneMapped={false} depthWrite={false} />
            </mesh>
          ) : null}
        </group>
        {d > 1.02 ? (
          <group position={[7.4, 11.0, -43]}>
            <mesh position={[0, 0, 1]} renderOrder={-12}>
              <circleGeometry args={[1.05, 48]} />
              <meshBasicMaterial color="#FFF6E2" depthWrite={false} transparent opacity={clamp01((d - 1) * 2)} fog={false} toneMapped={false} />
            </mesh>
            <Glow x={x} color="#C9D6FF" pos={[0, 0, -0.1]} size={9} o={0.4 * clamp01(d - 1)} />
          </group>
        ) : null}
        {x.lomas.map((l, i) => (
          <mesh key={i} position={[0, [3.4, 2.0, 0.9][i], -38 + i * 8]} renderOrder={-10 + i}>
            <planeGeometry args={[60 - i * 10, 14 - i * 3]} />
            <meshBasicMaterial map={l} color={lomaCol[i]} transparent fog={false} toneMapped={false} depthWrite={false} />
          </mesh>
        ))}
      </group>
      {[0, 1, 2, 3].map((i) => {
        const bx = (c0 + i) * TROZO;
        return (
          <group key={i} position={[bx, 0, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[TROZO / 2, -0.012, -6]} receiveShadow>
              <planeGeometry args={[TROZO, 32]} />
              <meshStandardMaterial map={x.suelo} roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[TROZO / 2, 0, 0.12]} receiveShadow>
              <planeGeometry args={[TROZO, 2]} />
              <meshStandardMaterial map={x.losas} bumpMap={x.relieve} bumpScale={2.2} roughness={0.85} />
            </mesh>
            {[-0.92, 1.16].map((z) => (
              <mesh key={z} position={[TROZO / 2, 0.012, z]} receiveShadow castShadow>
                <boxGeometry args={[TROZO, 0.07, 0.09]} />
                <meshStandardMaterial color="#B79E86" roughness={0.9} />
              </mesh>
            ))}
            <primitive object={hierba[i]} />
            <primitive object={caidas[i]} />
          </group>
        );
      })}
      {ARBOLES.map((a, i) => {
        const ax = a.x + LARGO * Math.round((cx - a.x) / LARGO);
        return Math.abs(ax - cx) > 7.5 ? null : <Prim key={i} o={arb[i]} pos={[ax, 0, a.z]} rot={[0, a.r, 0.012 * Math.sin(t * 0.9 + i)]} s={a.s} />;
      })}
    </>
  );
};
const Hojas: React.FC<{ cx: number; t: number }> = ({ cx, t }) => {
  const geo = useMemo(() => new THREE.CircleGeometry(0.05, 7).scale(1, 0.6, 1), []);
  const mats = useMemo(() => ["#E9973A", "#D9682B", "#F0B95A"].map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.25 })), []);
  return (
    <>
      {Array.from({ length: 26 }).map((_, i) => {
        const f = (t * (0.09 + 0.05 * rnd(i)) + rnd(i + 90)) % 1;
        const ox = rnd(i + 7) * 7 - ((cx + t * 0.25) % 7);
        return <mesh key={i} geometry={geo} material={mats[i % 3]} position={[cx + ((ox + 10.5) % 7) - 3.5 + 0.3 * Math.sin(t * 1.3 + i), 4.4 * (1 - f), -2.6 + rnd(i + 31) * 3.6]} rotation={[t * 1.4 + i, i, t * 1.1]} scale={0.7 + rnd(i + 3) * 0.6} />;
      })}
    </>
  );
};

// ---------- luces ----------
const Env: React.FC = () => {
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
  return null;
};
const Luces: React.FC<{ cx: number; d: number }> = ({ cx, d }) => {
  const scene = useThree((s) => s.scene);
  const sol = useMemo(() => {
    const l = new THREE.DirectionalLight();
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    Object.assign(l.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 30 });
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.02;
    l.shadow.radius = 5;
    return l;
  }, []);
  sol.position.set(cx + 4.5, 6.5, 5.5);
  sol.target.position.set(cx, 0, 0);
  sol.target.updateMatrixWorld();
  sol.color.copy(mix3(d, "#FFD9A0", "#FFA98A", "#8FA6E8"));
  sol.intensity = n3(d, 2.7, 1.5, 0.55);
  scene.environmentIntensity = n3(d, 0.42, 0.3, 0.1);
  scene.fog = new THREE.Fog(mix3(d, "#FFC789", "#D98A80", "#26325F"), 9, 34);
  return (
    <>
      <primitive object={sol} />
      <primitive object={sol.target} />
      <hemisphereLight args={[mix3(d, "#FFE7C2", "#C79AB8", "#5468A8"), mix3(d, "#8A6A3A", "#5A3A48", "#1A2038"), n3(d, 0.85, 0.7, 0.42)]} />
      {/* contraluz del sol, a la espalda */}
      <directionalLight position={[cx - 3, 4, -8]} color={mix3(d, "#FFB057", "#FF8A70", "#7E9BFF")} intensity={n3(d, 2.4, 1.7, 0.8)} />
    </>
  );
};

// ---------- piezas de cada momento ----------
const Movil: React.FC<{ m: Modelos; tex: THREE.Texture; tex2?: THREE.Texture; k?: number; pos: number[]; ry?: number; s?: number }> = ({ m, tex, tex2, k = 0, pos, ry = 0, s = 1 }) => {
  const forma = useMemo(() => {
    const w = 1.2;
    const h = 2.6;
    const r = 0.17;
    const f = new THREE.Shape();
    f.moveTo(-w / 2 + r, -h / 2);
    f.lineTo(w / 2 - r, -h / 2);
    f.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    f.lineTo(w / 2, h / 2 - r);
    f.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    f.lineTo(-w / 2 + r, h / 2);
    f.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    f.lineTo(-w / 2, -h / 2 + r);
    f.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ShapeGeometry(f, 12);
    const P = g.getAttribute("position");
    const uv = g.getAttribute("uv");
    for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / w + 0.5, P.getY(i) / h + 0.5);
    return g;
  }, []);
  const isla = useMemo(() => new THREE.CapsuleGeometry(0.042, 0.19, 6, 16).rotateZ(Math.PI / 2).scale(1, 1, 0.02), []);
  return (
    <group position={pos as V} rotation={[0, ry, 0]} scale={s}>
      <Copia src={m.movil} />
      <mesh geometry={forma} position={[0, 1.35, 0.116]}>
        <meshBasicMaterial map={tex} toneMapped={false} fog={false} />
      </mesh>
      {tex2 && k > 0.001 ? (
        // la segunda captura entra por la derecha, como al deslizar
        <mesh position={[0.6 * (1 - k), 1.35, 0.119]} scale={[Math.max(0.001, k), 1, 1]} geometry={forma}>
          <meshBasicMaterial map={tex2} toneMapped={false} fog={false} transparent opacity={clamp01(k * 3)} />
        </mesh>
      ) : null}
      <mesh geometry={isla} position={[0, 2.52, 0.124]}>
        <meshBasicMaterial color="#000" />
      </mesh>
    </group>
  );
};
const Farol: React.FC<{ x: Texs; m: Modelos; pos: number[]; luz: number; par: number; chapa?: THREE.Texture[]; ko?: number; ver?: number }> = ({ x, m, pos, luz, par, chapa, ko = 0, ver = 1 }) => {
  const ref = useMemo(() => {
    let vid: Mat | null = null;
    const o = clon(m.farol, (mt) => {
      if (mt.name.startsWith("Glass")) {
        vid = mt;
        mt.emissive.set("#FFC46B");
        mt.emissiveMap = null;
      }
    });
    return { o, vid: vid as Mat | null };
  }, [m]);
  if (ref.vid) {
    ref.vid.emissiveIntensity = 2.4 * luz;
    ref.vid.color.set(luz > 0.3 ? "#FFE2A8" : "#5B6172");
  }
  const giro = Math.abs(Math.cos(ko * Math.PI));
  return (
    <group position={pos as V}>
      <Prim o={ref.o} />
      <Glow x={x} color="#FFB75E" pos={[0, 2.82, 0.2]} size={3.2} o={0.75 * luz * par} />
      <pointLight position={[0, 2.5, 0.75]} color="#FFB862" intensity={16 * luz * par} distance={7} decay={1.7} />
      {chapa ? (
        <group position={[0, 1.86, 0.12]} scale={[Math.max(0.04, giro) * ver, Math.max(0.001, ver), 1]}>
          <mesh castShadow>
            <planeGeometry args={[1.12, 0.525]} />
            <meshBasicMaterial map={ko > 0.5 ? chapa[1] : chapa[0]} transparent alphaTest={0.4} toneMapped={false} fog={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};
const Espejo: React.FC<{ cielo: THREE.Texture; m: Modelos; pos: number[]; ry: number; s: number }> = ({ cielo, m, pos, ry, s }) => {
  const luna = useMemo(() => {
    const g = new THREE.CircleGeometry(1, 64).scale(0.213, 0.585, 1);
    const r = new Reflector(g, { textureWidth: 900, textureHeight: 1600, clipBias: 0.002, color: 0xd8d2c8, multisample: 4 } as any);
    r.position.set(0, 1.0, 0.04);
    // en el reflejo no debe salir el propio marco, y detrás de la cámara hay cielo de tarde
    const orig = r.onBeforeRender;
    r.onBeforeRender = function (this: any, gl: any, scene: any, ...a: any[]) {
      const marco = r.parent!.children.filter((c) => c !== r);
      const fondo = scene.background;
      marco.forEach((c) => (c.visible = false));
      scene.background = cielo;
      (orig as any).call(r, gl, scene, ...a);
      scene.background = fondo;
      marco.forEach((c) => (c.visible = true));
    } as any;
    return r;
  }, []);
  return (
    <group position={pos as V} rotation={[0, ry, 0]} scale={s}>
      <Copia src={m.espejo} />
      <primitive object={luna} />
    </group>
  );
};
const Papel: React.FC<{ tex: THREE.Texture; pos: number[]; rot?: number[]; w: number; h: number; s?: number; o?: number }> = ({ tex, pos, rot = [0, 0, 0], w, h, s = 1, o = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 12, 14);
    const P = g.getAttribute("position");
    for (let i = 0; i < P.count; i++) P.setZ(i, 0.05 * w * (Math.pow((P.getY(i) / h) * 2, 2) + (P.getX(i) / w) * (P.getY(i) / h) * 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return s <= 0.01 || o <= 0.01 ? null : (
    <mesh geometry={geo} position={pos as V} rotation={rot as V} scale={s} castShadow>
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.22} transparent={o < 1} opacity={o} />
    </mesh>
  );
};
const Lagrimas: React.FC<{ t: number }> = ({ t }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.019, 20, 16);
    const P = g.getAttribute("position");
    for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) P.setXYZ(i, P.getX(i) * (1 - P.getY(i) * 30), P.getY(i) * 1.9, P.getZ(i) * (1 - P.getY(i) * 30));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const u = (t - 8.55 - i * 0.21) / 0.85;
        if (u <= 0 || u >= 1) return null;
        const sg = i % 2 ? 1 : -1;
        const y = 0.35 - 0.02 - u * u * 0.2;
        return (
          <mesh key={i} geometry={geo} position={[sg * (0.06 + 0.014 * u), y, 0.302 - 1.1 * Math.pow(y - 0.366, 2)]} scale={Math.min(1, u * 6) * 1.25}>
            <meshStandardMaterial color="#9FE0FF" emissive="#6CC6FF" emissiveIntensity={0.75} roughness={0.08} metalness={0.1} />
          </mesh>
        );
      })}
    </>
  );
};
const Palanca: React.FC<{ x: Texs; m: Modelos; pos: number[]; giro: number }> = ({ x, m, pos, giro }) => {
  const p = useMemo(() => {
    const g = clon(m.palanca);
    return { base: g.getObjectByName("base")!, mango: g.getObjectByName("mango")! };
  }, [m]);
  p.mango.rotation.x = giro;
  return (
    <group position={pos as V} rotation={[0, 0.16, 0]} scale={1.18}>
      <primitive object={p.base} />
      <primitive object={p.mango} />
      {[[x.si, 1.0], [x.no, 0.24]].map(([tx, y], i) => (
        <mesh key={i} position={[-0.158, y as number, -0.085]}>
          <planeGeometry args={[0.215, 0.168]} />
          <meshStandardMaterial map={tx as THREE.Texture} transparent alphaTest={0.4} emissive="#fff" emissiveMap={tx as THREE.Texture} emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
};

const World: React.FC<{ x: Texs; m: Modelos }> = ({ x, m }) => {
  const { t } = useT();
  const portada = useContext(Portada);
  const kit = useKit(m);
  const d = Math.max(0, Math.min(2, dia(t)));
  const cx = camFor(t).l[0];
  const cerca = (a: number) => Math.abs(a - cx) < 4.6;
  const p = poseEn(t);
  const caeM = inc(t, 4.95, 0.42); // «viajar» se descarta: sale rodando
  const kNota = back(t, T.nota + 0.05, 0.6) * (1 - io(t, T.captura - 0.25, 0.4));
  const tiembla = (a: number) => (t > a - 0.45 && t < a ? (Math.sin(t * 60) > -0.2 ? 1 : 0.25) : 1);
  const duda = win(t, 26.75, 27.3, 0.02, 0.02) > 0.5 && Math.sin(t * 55) < -0.1 ? 0.35 : 1; // «le queda muy poco»
  const l1 = 1 - outc(t, T.uno, 0.12);
  const l2 = 1 - outc(t, T.dos, 0.12);
  const enc = clamp01(d); // las farolas se encienden al caer la tarde
  return (
    <>
      <Env />
      <CamRig />
      <Luces cx={cx} d={d} />
      <Decorado x={x} m={m} cx={cx} d={d} t={t} />
      <Hojas cx={cx} t={t} />
      <Bot kit={kit} o={p}>{t > 8.4 && t < 10.9 ? <Lagrimas t={t} /> : null}</Bot>
      {d > 1.2 ? <pointLight position={[p.p[0], 1.0, p.p[2] + 1.2]} color="#FFC987" intensity={1.6 * (d - 1)} distance={3} /> : null}
      {cerca(X.movil) || portada ? <Movil m={m} tex={x.chat} pos={[X.movil - 0.05, 0, -0.35]} ry={0.05} /> : null}
      {cerca(LARGO) ? <Movil m={m} tex={x.chat} pos={[LARGO - 0.05, 0, -0.35]} ry={0.05} /> : null}
      {cerca(X.viaje) && caeM < 1 ? (
        <>
          <group position={[X.viaje + 0.5 + caeM * 2.6, 0.0 + 0.25 * Math.sin(caeM * Math.PI), 0.1]} rotation={[0, -0.35, -caeM * 2.6]}>
            <Copia src={m.maleta} s={0.95 * back(t, 3.75, 0.4)} />
            <group position={[0, 0.41, 0]} scale={0.82 * back(t, 3.95, 0.45)}>
              <Copia src={m.globo} rot={[0, t * 1.6, 0]} f={(mt) => mt.color.multiplyScalar(2.2)} />
            </group>
          </group>
        </>
      ) : null}
      {cerca(X.acera) ? (
        <group position={[X.acera + 0.16, 0.035, 0.25]} rotation={[0, 0, -0.2]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.5, 0.08, 0.7]} />
            <meshStandardMaterial color="#D2AE86" roughness={0.9} />
          </mesh>
        </group>
      ) : null}
      {cerca(X.espejo) ? <Espejo cielo={x.cielo[0]} m={m} pos={[X.espejo - 0.1, 0, -0.5]} ry={0} s={1.12} /> : null}
      {cerca(X.banco) ? <Copia src={m.banco} pos={[X.banco, 0, -0.25]} /> : null}
      {cerca(X.banco) && kNota > 0.01 ? (
        <>
          <Papel tex={x.nota[[17.0, 17.42, 18.54, T.bonito - 0.05].filter((a) => t >= a).length]} w={1.25} h={1.64} pos={lerp3([X.banco - 0.4, 0.6, 0.4], [X.banco + 0.02, 1.27 + 0.02 * Math.sin(t * 1.4), 1.15], kNota)} rot={[(1 - kNota) * 1.2, 0.05 * Math.sin(t * 0.9), (1 - kNota) * 0.8 - 0.025]} s={kNota * 0.92} />
        </>
      ) : null}
      {cerca(X.captura) ? <Movil m={m} tex={x.cap[0]} tex2={x.cap[1]} k={io(t, T.vuelve - 0.1, 0.45)} pos={[X.captura + 0.17, 0, 0]} ry={-0.03} /> : null}
      {cerca(X.farol) ? (
        <>
          <Farol x={x} m={m} pos={[X.farol - 0.74, 0, -0.35]} luz={enc * l1} par={tiembla(T.uno) * duda} chapa={x.chapa[0]} ko={io(t, T.uno - 0.05, 0.4)} ver={1 - io(t, T.sentia - 0.3, 0.4)} />
          <Farol x={x} m={m} pos={[X.farol + 0.74, 0, -0.35]} luz={enc * l2} par={tiembla(T.dos) * duda} chapa={x.chapa[1]} ko={io(t, T.catorce, 0.4)} ver={1 - io(t, T.sentia - 0.3, 0.4)} />
          {t > T.leer - 0.2 && t < T.palanca + 0.3
            ? Array.from({ length: 12 }).map((_, i) => {
                const u = clamp01((t - T.leer - 0.02 - i * 0.1) / 1.2);
                if (u <= 0 || u >= 1) return null;
                const a = i * 2.4;
                const R = 1 - inc(u, 0, 1);
                const q = [X.farol + Math.cos(a + u * 1.6) * R * 1.05, 0.98 + Math.sin(a + u * 1.6) * R * 0.62, 0.7 + 0.35 * (1 - u)];
                return <Papel key={i} tex={x.cartas[i]} w={0.56} h={0.4} pos={q} rot={[0.2 * Math.sin(i + t), 0.3 * Math.sin(i * 2 + t), 0.25 * Math.sin(i * 3)]} s={Math.min(1, u * 7) * (1 - 0.75 * inc(u, 0.45, 0.55))} />;
              })
            : null}
          <Glow x={x} color="#FFC46B" pos={[X.farol, 1.0, 0.5]} size={2.6} o={0.55 * win(t, 36.4, 38.2, 0.8, 0.3)} />
        </>
      ) : null}
      {cerca(X.palanca) ? <Palanca x={x} m={m} pos={[X.palanca + 0.42, 0, 0]} giro={lerp(0.35, 0, io(t, T.si - 0.12, 0.25)) + 1.5 * io(t, T.no - 0.12, 0.28)} /> : null}
    </>
  );
};

// ---------- subtítulos ----------
const KEY: Record<string, string> = {
  chatgpt: ACC, humano: ACC, viajar: ACC, cielo: ACC, lloraria: ACC, tropezaria: ACC, espejo: ACC, ti: ACC, dificil: ACC, bonito: ACC, medio: ACC, viral: ACC, "gpt4o": ACC, febrero: RED, "14": RED, enero: RED, programadores: ACC, ninguna: ACC, nosotros: ACC, apagaran: ACC, "noticiasde.ia": ACC,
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
    <Abs style={{ top: 292, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.04) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.04;
        const key = w.key;
        const txt = w.w.replace(/[,:;¡!…"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span
            key={k}
            style={{
              position: "relative", fontFamily: SANS, fontWeight: curr || key ? 800 : 600, fontSize: 58, letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(255,244,230,0.78)", padding: key ? "0 10px" : 0, background: key ? "rgba(50,24,12,0.55)" : "transparent",
              outline: key ? `2.5px solid ${key}` : "none", transform: `scale(${0.92 + 0.08 * ease(t, w.start - 0.05, 0.12)})`, textShadow: "0 3px 14px rgba(30,12,4,0.95), 0 0 4px rgba(30,12,4,0.6)", whiteSpace: "nowrap",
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

export const Escena: React.FC<{ portada?: boolean }> = ({ portada = false }) => {
  const fonts = useFonts();
  const im = useImgs();
  // NOMBRES es una constante: siempre los mismos hooks y en el mismo orden
  const g = Object.fromEntries(NOMBRES.map((n) => [n, useGLB(`humano/${n}.glb`)])) as unknown as Modelos;
  const listo = Object.values(g).every(Boolean);
  const m = useMemo(() => (listo ? g : null), [listo]);
  const texs = useMemo(() => (fonts && im ? buildTexs(im) : null), [fonts, im]);
  return texs && m ? (
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 1, 6], fov: 41 }} style={{ position: "absolute", left: 0, top: 0 }}>
      <Portada.Provider value={portada}>
        <World x={texs} m={m} />
      </Portada.Provider>
    </ThreeCanvas>
  ) : null;
};

// rótulo grande, siempre apoyado en la misma línea bajo la escena
const Rotulo: React.FC<{ n: string; txt: string; o: number; col?: string; size?: number; y?: number; sub?: number; x?: number }> = ({ n, txt, o, col = "#fff", size = 104, y = 1650, sub = 42, x = 0 }) =>
  o <= 0.01 ? null : (
    <Abs style={{ left: x, width: 1080, bottom: 1920 - y, textAlign: "center", fontFamily: SANS, opacity: o, transform: `translateY(${(1 - o) * 30}px)`, textShadow: "0 4px 18px rgba(30,12,4,0.95), 0 0 50px rgba(30,12,4,0.8)" }}>
      <div style={{ fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.03, color: col }}>{n}</div>
      <div style={{ fontWeight: 700, fontSize: sub, color: "#FFF1DE", marginTop: 10 }}>{txt}</div>
    </Abs>
  );
const Textos: React.FC = () => {
  const { t } = useT();
  const real = t >= T.captura + 0.25 && t < T.farol + 0.15;
  return (
    <>
      <Abs style={{ left: 40, top: 236, fontFamily: SANS, fontWeight: 600, fontSize: 25, color: "rgba(255,248,238,0.82)", textShadow: "0 1px 6px rgba(30,12,4,0.8)" }}>{real ? "Captura real de la conversación" : "Ilustración"}</Abs>
      <Rotulo n="Junio de 2025" txt="la más antigua que encuentro" size={78} sub={33} y={1490} x={52} o={win(t, 21.2, 22.6)} />
      <Rotulo n="Viral otra vez" txt="26 de diciembre de 2026" size={78} sub={33} y={1490} x={52} o={win(t, 22.62, T.farol)} col={ACC} />
      <Rotulo n="GPT-4o" txt="el modelo que lo escribió" o={win(t, 25.25, 27.75)} col={ACC} />
      <Rotulo n="13 de febrero" txt="fuera de ChatGPT" o={win(t, T.uno - 0.05, 30.55)} col="#FFA193" />
      <Rotulo n="14 de enero" txt="fuera también de la API" o={win(t, 30.6, 33.45)} col="#FFA193" />
      <Rotulo n="¿Sí o no?" txt="te leo en los comentarios" o={win(t, 39.35, T.fin + 0.15)} col={ACC} />
      <Captions />
    </>
  );
};

// dos pasadas (capa "base" = 3D, capa "texto" = rótulos con fondo transparente) que se unen con ffmpeg
export const HumanoReel: React.FC<{ mute?: boolean; capa?: "todo" | "base" | "texto" }> = ({ mute, capa = "todo" }) => {
  const { t } = useT();
  const c = mix3(Math.max(0, Math.min(2, dia(t))), "#A2441F", "#52264A", "#0B1230").convertLinearToSRGB();
  const v = (a: number) => `rgba(${[c.r, c.g, c.b].map((q) => Math.round(q * 255)).join()},${a})`;
  return (
  <AbsoluteFill style={{ background: capa === "texto" ? "transparent" : "#F0A060", overflow: "hidden" }}>
    {capa === "texto" ? null : (
      <>
        <Escena />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${v(0.6)} 0%, ${v(0.42)} 16%, ${v(0)} 27%, rgba(60,26,12,0) 76%, rgba(60,26,12,0.5) 100%)` }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 64%, rgba(60,20,6,0.25) 100%)" }} />
      </>
    )}
    {capa === "base" ? null : <Textos />}
    {mute ? null : <Audio src={staticFile("mix/humano.wav")} />}
  </AbsoluteFill>
  );
};
