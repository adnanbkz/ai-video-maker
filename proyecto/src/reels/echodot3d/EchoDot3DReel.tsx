// Reel 2026-12-24 "Ese Echo Dot del cajón puede contestarte con Claude", versión 3D (Adnan: "3d blendr copia el
// estilo, movimientos y personajes, cambiando un poco todo", referencia IG DhRL2ghhU4d de @lynxstudiosbcn).
// La escena se modela en Blender (tools/reels/blender_echo-dot-3d.py → public/echodot3d/escena.glb + .blend) y se
// anima aquí con three.js. Del estilo de la referencia se copia: cuarto acogedor de noche, cámara baja sobre la mesa,
// cortes entre 4 ángulos, personaje-caja junto al altavoz con caras, subtítulos arriba con la palabra clave en caja y
// tarjetas blancas encima de la escena. Cambiado: pared verde azulado, lámpara mostaza, póster de luna, taza, Echo Dot
// de 2016 (negro) y el personaje: Lumi, caja lila con dos pies y antena (en la referencia es una caja coral con patas).
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, interpolate, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGLB } from "../../kit/glb";
import { MONO, SANS, Timing, clamp01, ease, useT } from "../../kit/motion";
import { PerfilIG } from "../../kit/perfilIG";
import { LOGOS } from "../echodot/logos";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
const W = timing.words;
export const DURATION = timing.duration + 0.5;
const T = (i: number) => W[i].start;

const COL = {
  claude: "#FF8A3D",
  alexa: "#30C8FF",
  ha: "#18BCF2",
  ana: "#9C86F2",
  ok: "#3DDC84",
  warn: "#FFB547",
  bad: "#FF5C6C",
};

// ---------------------------------------------------------------- utilidades
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const inOut = Easing.inOut(Easing.cubic);
const back = Easing.out(Easing.back(1.8));
const pop = (t: number, t0: number, d = 0.35) => interpolate(t, [t0, t0 + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: back });
const win = (t: number, a: number, b: number, f = 0.2) => ease(t, a, f) * (1 - ease(t, b, f));

// ---------------------------------------------------------------- guion visual (segundos de la voz)
const S = {
  hook: 0,
  ana: T(20), // Ana tiene un Echo Dot de 2016
  pregunta: T(27),
  noEntiendo: T(37),
  skill: T(41),
  amazonVoz: T(49),
  github: T(56),
  queda: T(67),
  micros: T(71),
  palabra: T(77),
  quita: T(81),
  ahora: T(83),
  home: T(88),
  casa: T(90),
  pasaClaude: T(94),
  anaDice: T(102),
  contesta: T(105),
  esoSi: T(108),
  pc: T(114),
  cargar: T(118),
  perder: T(120),
  mira: T(129),
  dot2016: T(136),
  usb: T(144),
  sigueme: T(150),
  fin: DURATION,
};

// Caras de Lumi por tramos
type Cara = "normal" | "feliz" | "sorpresa" | "triste";
const CARAS: [number, Cara][] = [
  [0, "normal"],
  [T(11), "feliz"],
  [S.ana, "normal"],
  [S.pregunta, "feliz"],
  [S.noEntiendo + 0.2, "triste"],
  [S.skill + 0.4, "normal"],
  [S.amazonVoz + 0.6, "sorpresa"],
  [S.github, "feliz"],
  [S.queda, "sorpresa"],
  [S.ahora, "normal"],
  [S.pasaClaude, "feliz"],
  [S.anaDice, "normal"],
  [S.contesta + 0.15, "feliz"],
  [S.esoSi, "normal"],
  [S.cargar, "sorpresa"],
  [S.mira, "normal"],
  [S.usb, "feliz"],
];
const caraEn = (t: number) => CARAS.filter(([a]) => a <= t).pop()![1];

// ---------------------------------------------------------------- planos de cámara (cortes, como la referencia)
type Plano = { at: number; p0: THREE.Vector3; p1: THREE.Vector3; m0: THREE.Vector3; m1: THREE.Vector3; fov: number };
const ECHO = V(0.42, 0, -0.5);
const LUMI = V(-0.5, 0, -0.38);
const HUB = V(1.15, 0, -0.15);
const PC = V(-1.0, 0, -1.2);
// plano(t, punto que se mira, distancia, altura de la cámara, giro lateral en radianes, empuje durante el plano)
// El punto mirado va por encima de los muñecos para que queden en el tercio de abajo y arriba quede sitio para tarjetas.
const plano = (at: number, m: THREE.Vector3, d: number, h: number, giro: number, empuje = 0.08, fov = 32): Plano => {
  const dir = V(Math.sin(giro), 0, Math.cos(giro));
  const p0 = m.clone().add(dir.clone().multiplyScalar(d));
  p0.y = h;
  const p1 = m.clone().add(dir.clone().multiplyScalar(d * (1 - empuje)));
  p1.y = h - 0.04;
  return { at, p0, p1, m0: m, m1: m.clone().add(V(0, -0.02, 0)), fov };
};
const PLANOS: Plano[] = [
  plano(0, V(0.55, 1.05, -0.5), 4.4, 0.8, 0.12, 0.14), // gancho: el Echo de cerca
  plano(S.ana, V(0, 1.45, -0.6), 6.6, 0.9, 0.0), // Ana y su Echo, con la ventana detrás
  plano(S.skill, V(0.1, 1.5, -0.6), 6.4, 1.0, 0.42), // desde la derecha
  plano(S.github, V(-0.35, 1.25, -0.5), 4.6, 0.75, -0.3, 0.1), // Lumi en plano medio
  plano(S.queda, V(0.42, 1.2, -0.5), 4.8, 1.3, 0.08, 0.12), // el Echo se abre, desde un poco más arriba
  plano(S.ahora, V(0.45, 1.5, -0.7), 6.8, 1.0, -0.3), // Home Assistant, desde la izquierda
  plano(S.anaDice, V(0, 1.25, -0.5), 5.0, 0.7, 0.0, 0.1), // Ana dice Alexa
  plano(S.esoSi, V(-1.0, 0.62, -1.1), 3.3, 1.5, -0.5, 0.1), // portátil con Linux
  plano(S.mira, V(0.42, 1.2, -0.5), 4.8, 0.7, 0.0, 0.12), // el Echo se da la vuelta
  plano(S.sigueme, V(0, 1.55, -0.6), 6.8, 0.9, 0.0, 0.05), // final
];
const planoEn = (t: number) => {
  const i = PLANOS.filter((p) => p.at <= t).length - 1;
  const p = PLANOS[i];
  const fin = i + 1 < PLANOS.length ? PLANOS[i + 1].at : DURATION;
  return { p, k: inOut(clamp01((t - p.at) / (fin - p.at))) };
};

// ---------------------------------------------------------------- texturas dibujadas (pantalla del portátil, etiqueta)
const lienzo = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.flipY = false; // las UV del glTF van al revés que las del lienzo
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { c, g: c.getContext("2d")!, tex };
};

const pintaTerminal = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => {
  g.fillStyle = "#0D1117";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#161B22";
  g.fillRect(0, 0, w, 54);
  ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(32 + i * 34, 27, 10, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = "#8B949E";
  g.font = "700 24px 'JetBrains Mono'";
  g.fillText("ubuntu@pc-viejo: ~/echo-dot-assist", 150, 35);
  const lineas: [number, string, string][] = [
    [0, "$ sudo ./desbloquear.sh", "#E6EDF3"],
    [0.5, "Buscando Echo Dot por USB...", "#8B949E"],
    [1.1, "✓ Echo Dot 2016 (RS03QR)", "#3DDC84"],
    [1.7, "Quitando Alexa...", "#8B949E"],
    [2.4, "Instalando hassmic...", "#8B949E"],
  ];
  g.font = "500 30px 'JetBrains Mono'";
  lineas.forEach(([d, s, c], i) => {
    if (t < S.esoSi + 0.2 + d) return;
    g.fillStyle = c;
    g.fillText(s, 36, 110 + i * 50);
  });
  const k = clamp01((t - (S.esoSi + 2.6)) / 3.2);
  if (t > S.esoSi + 2.6) {
    g.strokeStyle = "#30363D";
    g.lineWidth = 3;
    g.strokeRect(36, 380, w - 72, 34);
    g.fillStyle = k < 1 ? COL.warn : COL.ok;
    g.fillRect(40, 384, (w - 80) * k, 26);
    g.fillStyle = "#E6EDF3";
    g.fillText(`${Math.round(k * 100)} %`, 36, 460);
  }
};

const pintaEtiqueta = (g: CanvasRenderingContext2D, w: number) => {
  g.fillStyle = "#151517";
  g.fillRect(0, 0, w, w);
  g.fillStyle = "#2A2A2E";
  g.beginPath();
  g.arc(w / 2, w / 2, w * 0.47, 0, Math.PI * 2);
  g.fill();
  g.textAlign = "center";
  g.fillStyle = "#C9C9CF";
  g.font = "700 40px Inter";
  g.fillText("amazon echo dot", w / 2, w * 0.36);
  g.font = "500 28px Inter";
  g.fillText("2nd generation", w / 2, w * 0.44);
  g.fillStyle = "#FFFFFF";
  g.font = "800 64px 'JetBrains Mono'";
  g.fillText("RS03QR", w / 2, w * 0.6);
  g.fillStyle = "#8A8A90";
  g.font = "500 24px Inter";
  g.fillText("FCC ID: 2AEFB-1253  ·  5V ⎓ 1.8A", w / 2, w * 0.7);
};

// las texturas de lienzo se pintan con estas fuentes: hay que esperar a que carguen o salen con letra de serie
const useFuentesLienzo = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes del lienzo"));
  useEffect(() => {
    Promise.all(["500 30px 'JetBrains Mono'", "700 24px 'JetBrains Mono'", "800 64px 'JetBrains Mono'", "700 40px Inter", "500 28px Inter"].map((f) => document.fonts.load(f, "aA1✓"))).then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// ---------------------------------------------------------------- escena 3D
const Escena: React.FC<{ glb: THREE.Group; t: number }> = ({ glb, t }) => {
  const { camera, gl, scene: raiz } = useThree();
  const r = useMemo(() => {
    const root = glb.clone(true);
    const n: Record<string, THREE.Object3D> = {};
    root.traverse((o) => {
      n[o.name] = o;
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.material = (m.material as THREE.Material).clone();
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    const mat = (name: string) => (n[name] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    const pantalla = lienzo(1024, 608);
    const etiqueta = lienzo(512, 512);
    pintaEtiqueta(etiqueta.g, 512);
    etiqueta.tex.needsUpdate = true;
    const mp = mat("portatil_pantalla");
    mp.map = pantalla.tex;
    mp.emissive = new THREE.Color("#ffffff");
    mp.emissiveMap = pantalla.tex;
    mp.emissiveIntensity = 0.9;
    const me = mat("echo_etiqueta");
    me.map = etiqueta.tex;
    me.color = new THREE.Color("#ffffff");
    // posiciones de montaje (la escena de Blender trae su propia colocación; aquí se ajusta al encuadre vertical)
    n.echo.position.copy(ECHO);
    n.lumi.position.copy(LUMI);
    n.hub.position.copy(HUB);
    n.portatil.position.copy(PC);
    n.portatil.rotation.y = -0.4;
    n.ventana.position.set(-0.9, 2.9, -4.48);
    n.poster.position.set(1.6, 3.0, -4.48);
    n.lampara.position.set(1.55, 0, -2.0);
    n.planta.position.set(-1.75, 0, -1.9);
    n.libros.position.set(-0.45, 0, -2.1);
    n.taza.position.set(-0.05, 0, -1.35);
    // las piezas que mandan luz no reciben sombra rara
    ["echo_anillo", "lampara_pantalla", "chip_alexa", "chip_claude", "lumi_antena_bola", "hub_led"].forEach((k) => {
      (n[k] as THREE.Mesh).castShadow = false;
    });
    mat("chip_alexa").emissiveIntensity = 0.7;
    mat("chip_claude").emissiveIntensity = 0.7;
    return { root, n, mat, pantalla };
  }, [glb]);

  useLayoutEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    raiz.background = new THREE.Color("#0E1A1C");
    raiz.fog = new THREE.Fog("#0E1A1C", 12, 26);
  }, [gl, raiz]);

  const { n, mat, pantalla } = r;

  // ---- cámara
  const { p, k } = planoEn(t);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.lerpVectors(p.p0, p.p1, k);
  cam.lookAt(new THREE.Vector3().lerpVectors(p.m0, p.m1, k));
  if (cam.fov !== p.fov) {
    cam.fov = p.fov;
    cam.updateProjectionMatrix();
  }

  // ---- anillo del Echo: azul Alexa, naranja Claude o apagado
  const anillo = mat("echo_anillo");
  const azul = new THREE.Color(COL.alexa);
  const naranja = new THREE.Color(COL.claude);
  const apagado = new THREE.Color("#1a1a1e");
  let col = apagado;
  let inten = 0.2;
  const latido = 0.75 + 0.25 * Math.sin(t * 9);
  if (t < T(10)) [col, inten] = [azul, 3.5];
  else if (t < S.ana) [col, inten] = [naranja, 3.5 * (0.85 + 0.15 * Math.sin(t * 5))];
  else if (t >= S.pregunta + 0.1 && t < S.skill) [col, inten] = [azul, 3.5 * latido];
  else if (t >= S.skill && t < S.queda) [col, inten] = [azul, 1.2];
  else if (t >= S.ahora && t < S.anaDice) [col, inten] = [naranja, 2.5];
  else if (t >= S.anaDice + 0.3 && t < S.esoSi) [col, inten] = [naranja, 3.5 * (t > S.contesta ? latido : 1)];
  else if (t >= S.esoSi) [col, inten] = [naranja, 2.0];
  anillo.emissive.copy(col);
  anillo.color.copy(col);
  anillo.emissiveIntensity = inten;
  const luzEcho = raiz.getObjectByName("luz_echo") as THREE.PointLight | undefined;
  if (luzEcho) {
    luzEcho.color.copy(col);
    luzEcho.intensity = inten * 0.35;
  }

  // ---- Echo: se abre, cambia el chip y se da la vuelta
  const tapa = n.echo_tapa_grupo;
  const abre = ease(t, S.queda + 0.1, 0.5, inOut) * (1 - ease(t, S.ahora - 0.45, 0.4, inOut));
  tapa.position.y = 0.36 + abre * 0.55;
  tapa.rotation.x = abre * -0.25;
  const ca = n.chip_alexa;
  const cc = n.chip_claude;
  const subeA = ease(t, S.palabra - 0.2, 0.5, inOut);
  const vuela = ease(t, S.quita + 0.1, 0.55, Easing.in(Easing.cubic));
  ca.visible = t > S.queda && vuela < 1;
  ca.position.set(vuela * 1.4, 0.2 + subeA * 0.5 + vuela * 0.5, 0);
  ca.rotation.set(vuela * 3, t * 1.2, vuela * 2);
  ca.scale.setScalar(1 - vuela * 0.6);
  const bajaC = ease(t, S.quita + 0.45, 0.6, Easing.out(Easing.bounce));
  cc.visible = t > S.quita + 0.3 && t < S.ahora + 0.2;
  cc.position.set(0, 1.4 - bajaC * 1.2, 0);
  cc.rotation.y = t * 1.2;
  // vuelta para enseñar la base
  const gira = ease(t, S.mira + 0.15, 0.7, inOut) * (1 - ease(t, S.sigueme - 0.1, 0.5, inOut));
  n.echo.rotation.x = -gira * (Math.PI / 2);
  n.echo.position.set(ECHO.x, gira * 0.62, ECHO.z + gira * 0.12);
  // pequeño salto al contestar
  if (t > S.contesta && t < S.contesta + 0.6) n.echo.position.y += Math.sin(((t - S.contesta) / 0.6) * Math.PI) * 0.06;

  // ---- hub de Home Assistant y portátil
  const hub = pop(t, S.home, 0.45);
  n.hub.visible = hub > 0.001;
  n.hub.scale.setScalar(Math.max(0.001, hub));
  (mat("hub_led").emissiveIntensity = 2 + 3 * (0.5 + 0.5 * Math.sin(t * 6)));
  const pcv = pop(t, S.esoSi - 0.3, 0.45) * (1 - ease(t, S.mira - 0.2, 0.3));
  n.portatil.visible = pcv > 0.001;
  n.portatil.scale.setScalar(Math.max(0.001, pcv * 0.62));
  if (t > S.esoSi - 0.4 && t < S.mira) {
    pintaTerminal(pantalla.g, 1024, 608, t);
    pantalla.tex.needsUpdate = true;
  }

  // ---- Lumi
  const cara = caraEn(t);
  const parpadeo = [1.7, 4.4, 8.6, 13.3, 17.9, 21.2, 26.4, 33.0, 36.4, 40.2, 45.1].some((b) => t > b && t < b + 0.12) ? 0.12 : 1;
  ["L", "R"].forEach((s) => {
    const ojo = n[`lumi_ojo${s}`];
    ojo.visible = cara !== "feliz";
    const grande = cara === "sorpresa" ? 1.3 : 1;
    ojo.scale.set(grande, grande, grande * parpadeo * (cara === "triste" ? 0.8 : 1));
    n[`lumi_feliz${s}`].visible = cara === "feliz";
  });
  n.lumi_boca_sonrisa.visible = cara === "normal" || cara === "feliz";
  n.lumi_boca_o.visible = cara === "sorpresa";
  n.lumi_boca_triste.visible = cara === "triste";
  const cuerpo = n.lumi_cuerpo;
  const respira = Math.sin(t * 3.2) * 0.02;
  let saltoY = 0;
  [T(11), S.github + 0.1, S.contesta + 0.2, S.usb + 0.1].forEach((a) => {
    if (t > a && t < a + 0.5) saltoY = Math.max(saltoY, Math.sin(((t - a) / 0.5) * Math.PI) * 0.22);
  });
  const aplasta = [T(11), S.github + 0.1, S.contesta + 0.2, S.usb + 0.1].some((a) => t > a + 0.45 && t < a + 0.6) ? -0.1 : 0;
  const triste = cara === "triste" ? 1 : 0;
  cuerpo.scale.set(1 - respira - aplasta * 0.5, 1 + respira + aplasta - triste * 0.06, 1 - respira);
  cuerpo.rotation.x = triste * 0.18;
  n.lumi.position.set(LUMI.x, saltoY, LUMI.z);
  // mira hacia el Echo casi siempre; hacia cámara al hablar con nosotros
  const giro = t < S.ana ? 0.15 : t < S.skill ? 0.45 : t < S.queda ? 0.2 : t < S.anaDice ? 0.25 : t < S.esoSi ? 0.5 : 0.3;
  n.lumi.rotation.y = giro + Math.sin(t * 1.3) * 0.04;
  // brazos: balanceo, saludo al final, brazo arriba al hablar
  const saluda = t > S.sigueme + 0.3;
  const habla = (t > S.pregunta && t < S.noEntiendo) || (t > S.anaDice && t < S.contesta);
  n.lumi_brazoL.rotation.z = -0.15 + Math.sin(t * 3.2) * 0.08 - (habla ? 0.9 : 0);
  n.lumi_brazoR.rotation.z = 0.15 - Math.sin(t * 3.2) * 0.08 + (saluda ? 2.3 + Math.sin(t * 11) * 0.35 : 0);
  const bola = mat("lumi_antena_bola");
  bola.emissiveIntensity = 1.2 + (habla ? 2 * latido : 0);

  return (
    <>
      <primitive object={r.root} />
      <ambientLight intensity={0.5} color="#9FB8D0" />
      <hemisphereLight args={["#5C7F99", "#3A2216", 0.55]} />
      {/* lámpara: luz cálida principal */}
      <pointLight position={[1.55, 1.45, -2.0]} intensity={22} distance={14} decay={1.5} color="#FFB366" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0015} shadow-radius={6} />
      {/* relleno frontal cálido suave */}
      <spotLight position={[-2, 4, 6]} angle={0.5} penumbra={1} intensity={14} distance={20} decay={1.2} color="#FFD9B0" />
      {/* luz cálida que baña la pared detrás de la lámpara */}
      <pointLight position={[1.2, 2.2, -3.6]} intensity={8} distance={6} decay={1.5} color="#FFA45C" />
      {/* ventana: contraluz frío */}
      <directionalLight position={[-2, 4, -4]} intensity={0.7} color="#7FA6FF" />
      <pointLight name="luz_echo" position={[ECHO.x, 0.6, ECHO.z + 0.3]} intensity={1} distance={2.2} decay={2} />
    </>
  );
};

// ---------------------------------------------------------------- capa 2D (subtítulos y tarjetas)
const Logo: React.FC<{ n: string; size: number; color: string }> = ({ n, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flex: "none" }}>
    <path d={LOGOS[n]} fill={color} />
  </svg>
);

const CLAVE = new Set([7, 11, 19, 26, 32, 40, 46, 55, 62, 66, 71, 78, 82, 89, 92, 101, 107, 114, 116, 119, 139, 146, 149, 152]);

// Subtítulos arriba, por frases cortas, como la referencia: aparecen palabra a palabra, la que suena en blanco
// pleno y la palabra clave con caja naranja
const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const trozos = useMemo(() => {
    const out: number[][] = [];
    let cur: number[] = [];
    W.forEach((w, i) => {
      cur.push(i);
      if (/[.,:;…»]$/.test(w.w) || cur.length >= 5) {
        out.push(cur);
        cur = [];
      }
    });
    if (cur.length) out.push(cur);
    return out;
  }, []);
  const trozo = trozos.find((tr) => t >= W[tr[0]].start - 0.05 && t < (W[tr[tr.length - 1] + 1]?.start ?? 1e9) - 0.05);
  if (!trozo) return null;
  return (
    <div style={{ position: "absolute", top: 250, left: 60, right: 60, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "6px 14px" }}>
      {trozo.map((i) => {
        const on = t >= W[i].start - 0.04;
        const ahora = t >= W[i].start && t < W[i].end + 0.1;
        const clave = CLAVE.has(i);
        return (
          <span
            key={i}
            style={{
              fontFamily: SANS,
              fontSize: 58,
              fontWeight: ahora || clave ? 800 : 600,
              color: on ? "#FFFFFF" : "rgba(255,255,255,0)",
              opacity: on ? (ahora || clave ? 1 : 0.82) : 0,
              textShadow: "0 3px 14px rgba(0,0,0,0.55)",
              padding: "0 6px",
              border: clave && on ? `4px solid ${COL.claude}` : "4px solid transparent",
              borderRadius: 6,
              background: clave && on ? "rgba(20,10,4,0.25)" : "transparent",
            }}
          >
            {W[i].w.replace(/[«»]/g, "")}
          </span>
        );
      })}
    </div>
  );
};

// Tarjeta/píldora blanca con muelle (todas las tarjetas del vídeo salen de aquí)
const Pop: React.FC<{ t: number; a: number; b?: number; x: number; y: number; children: React.ReactNode; origen?: string }> = ({ t, a, b = 1e9, x, y, children, origen = "50% 100%" }) => {
  const s = pop(t, a) * (1 - ease(t, b, 0.22));
  if (s <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${s})`, transformOrigin: origen, opacity: Math.min(1, s * 1.5) }}>
      {children}
    </div>
  );
};

const pildora = (bg: string, fg = "#16181D"): React.CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: 14,
  background: bg,
  color: fg,
  fontFamily: SANS,
  fontWeight: 800,
  fontSize: 44,
  padding: "16px 30px",
  borderRadius: 999,
  boxShadow: "0 12px 34px rgba(0,0,0,0.35)",
  whiteSpace: "nowrap",
});

const tarjeta: React.CSSProperties = {
  background: "#FBF7F1",
  borderRadius: 34,
  boxShadow: "0 18px 50px rgba(0,0,0,0.4)",
  fontFamily: SANS,
  color: "#16181D",
  padding: "28px 34px",
};

const Burbuja: React.FC<{ quien: string; color: string; texto: string; onda?: boolean; logo?: string; t: number }> = ({ quien, color, texto, onda, logo, t }) => (
  <div style={{ ...tarjeta, padding: "22px 30px", display: "flex", alignItems: "center", gap: 18, background: color === "#FFFFFF" ? "#FFFFFF" : color, color: color === "#FFFFFF" ? "#16181D" : "#fff", borderRadius: 30 }}>
    {logo && <Logo n={logo} size={46} color={color === "#FFFFFF" ? "#16181D" : "#fff"} />}
    <div>
      <div style={{ fontSize: 26, fontWeight: 700, opacity: 0.7 }}>{quien}</div>
      <div style={{ fontSize: 44, fontWeight: 800, whiteSpace: "nowrap" }}>{texto}</div>
    </div>
    {onda && (
      <svg width={90} height={50}>
        {Array.from({ length: 9 }, (_, i) => {
          const h = 8 + 30 * Math.abs(Math.sin(t * 8 + i * 0.9));
          return <rect key={i} x={i * 10} y={25 - h / 2} width={6} height={h} rx={3} fill="#fff" />;
        })}
      </svg>
    )}
  </div>
);

const Tachon: React.FC<{ t: number; a: number; w: number }> = ({ t, a, w }) => {
  const k = ease(t, a, 0.3);
  return (
    <svg width={w} height={w} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={w * 0.15} y1={w * 0.15} x2={w * 0.15 + w * 0.7 * k} y2={w * 0.15 + w * 0.7 * k} stroke={COL.bad} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

const Icono: React.FC<{ logo: string; color: string; bg?: string; size?: number; label?: string }> = ({ logo, color, bg = "#FFFFFF", size = 150, label }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div style={{ width: size, height: size, borderRadius: size * 0.28, background: bg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 36px rgba(0,0,0,0.35)" }}>
      <Logo n={logo} size={size * 0.58} color={color} />
    </div>
    {label && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>{label}</div>}
  </div>
);

// Línea de puntos que se dibuja de A a B (x absolutas), con corte de tijera opcional
const Linea: React.FC<{ t: number; a: number; x1: number; x2: number; y: number; color: string; corta?: number }> = ({ t, a, x1, x2, y, color, corta }) => {
  const k = ease(t, a, 0.5);
  if (k <= 0) return null;
  const xm = (x1 + x2) / 2;
  const cortada = corta !== undefined && t > corta;
  const sep = cortada ? ease(t, corta!, 0.3) * 26 : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={x1} y1={y} x2={cortada ? xm - sep : lerp(x1, x2, k)} y2={y} stroke={color} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
      {cortada && <line x1={xm + sep} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />}
      {cortada && (
        <g stroke={COL.bad} strokeWidth={10} strokeLinecap="round">
          <line x1={xm - 18} y1={y - 18} x2={xm + 18} y2={y + 18} />
          <line x1={xm + 18} y1={y - 18} x2={xm - 18} y2={y + 18} />
        </g>
      )}
    </svg>
  );
};

const Capa2D: React.FC<{ t: number }> = ({ t }) => {
  // gancho: Alexa → Claude
  const hookAlexa = win(t, 0.3, T(10) - 0.05, 0.25);
  return (
    <>
      <Subtitulos t={t} />

      {/* GANCHO */}
      {t < S.ana && (
        <>
          <div style={{ position: "absolute", left: 540, top: 470, transform: "translateX(-50%)" }}>
            {hookAlexa > 0.01 && (
              <div style={{ transform: `scale(${pop(t, 0.3)})`, opacity: hookAlexa, ...pildora("#FFFFFF") }}>
                <Logo n="amazonalexa" size={50} color={COL.alexa} /> Alexa
              </div>
            )}
          </div>
          <Pop t={t} a={T(10)} b={S.ana - 0.25} x={540} y={470}>
            <div style={pildora(COL.claude, "#fff")}>
              <Logo n="claude" size={50} color="#fff" /> Claude
            </div>
          </Pop>
          <Pop t={t} a={T(12)} b={S.ana - 0.2} x={540} y={640}>
            <div style={{ position: "relative" }}>
              <Icono logo="amazon" color="#16181D" size={170} />
              <Tachon t={t} a={T(19) + 0.1} w={170} />
            </div>
          </Pop>
        </>
      )}

      {/* ANA + PREGUNTA + NO TE HE ENTENDIDO */}
      <Pop t={t} a={S.ana + 0.1} b={S.pregunta - 0.15} x={540} y={470}>
        <div style={pildora("#FFFFFF")}>
          <span style={{ width: 26, height: 26, borderRadius: 13, background: COL.ana }} /> Ana · Echo Dot de 2016
        </div>
      </Pop>
      <Pop t={t} a={S.pregunta + 0.15} b={S.skill - 0.2} x={500} y={460} origen="20% 100%">
        <Burbuja t={t} quien="Ana" color="#FFFFFF" texto="¿Los pulpos sueñan?" />
      </Pop>
      <Pop t={t} a={T(34)} b={S.skill - 0.2} x={590} y={650} origen="80% 0%">
        <Burbuja t={t} quien="Alexa" color="#1F8FD6" logo="amazonalexa" texto="No te he entendido" onda={t > S.noEntiendo - 0.1 && t < S.skill - 0.4} />
      </Pop>

      {/* SKILL: tu voz sigue pasando por Amazon */}
      {t >= S.skill && t < S.github && (
        <>
          <Pop t={t} a={S.skill + 0.05} b={S.github - 0.2} x={540} y={440}>
            <div style={{ ...tarjeta, display: "flex", alignItems: "center", gap: 20, padding: "20px 30px" }}>
              <Logo n="claude" size={54} color={COL.claude} />
              <div style={{ fontSize: 44, fontWeight: 800, whiteSpace: "nowrap" }}>Skill de Claude</div>
              <div style={{ fontSize: 30, fontWeight: 700, color: "#6B6F78", marginLeft: 8, whiteSpace: "nowrap" }}>para Alexa</div>
            </div>
          </Pop>
          <Pop t={t} a={S.amazonVoz - 0.4} b={S.github - 0.2} x={215} y={640}>
            <Icono logo="amazonalexa" color={COL.alexa} label="Tu voz" size={140} />
          </Pop>
          <Pop t={t} a={S.amazonVoz} b={S.github - 0.2} x={540} y={640}>
            <div style={{ position: "relative" }}>
              <Icono logo="amazon" color="#16181D" label="Amazon" size={140} />
            </div>
          </Pop>
          <Pop t={t} a={S.amazonVoz + 0.4} b={S.github - 0.2} x={865} y={640}>
            <Icono logo="claude" color={COL.claude} label="Claude" size={140} />
          </Pop>
          {t < S.github - 0.2 && (
            <>
              <Linea t={t} a={S.amazonVoz - 0.1} x1={300} x2={455} y={710} color="#FFFFFF" />
              <Linea t={t} a={S.amazonVoz + 0.3} x1={625} x2={780} y={710} color="#FFFFFF" />
            </>
          )}
          <Pop t={t} a={T(53)} b={S.github - 0.2} x={540} y={900}>
            <div style={pildora(COL.bad, "#fff")}>todo pasa por Amazon</div>
          </Pop>
        </>
      )}

      {/* GITHUB: echo-dot-assist (captura real del repo) */}
      <Pop t={t} a={T(62) - 0.1} b={S.queda - 0.2} x={540} y={430}>
        <div style={{ ...tarjeta, padding: 16, background: "#0D1117", borderRadius: 30, width: 860 }}>
          <Img src={staticFile("echodot3d/github.png")} style={{ width: "100%", display: "block", borderRadius: 18 }} />
        </div>
      </Pop>
      <Pop t={t} a={T(66)} b={S.queda - 0.2} x={540} y={900}>
        <div style={{ ...pildora("#FFFFFF"), fontFamily: MONO, fontSize: 42 }}>
          <Logo n="github" size={46} color="#16181D" /> echo-dot-assist
        </div>
      </Pop>

      {/* EL ECHO POR DENTRO: se queda micros y palabra, sale Alexa */}
      <Pop t={t} a={S.micros} b={S.ahora - 0.2} x={540} y={430}>
        <div style={pildora("#FFFFFF")}>
          <span style={{ color: COL.ok, fontSize: 50 }}>✓</span> micrófonos
        </div>
      </Pop>
      <Pop t={t} a={S.palabra + 0.1} b={S.ahora - 0.2} x={540} y={560}>
        <div style={pildora("#FFFFFF")}>
          <span style={{ color: COL.ok, fontSize: 50 }}>✓</span> la palabra «Alexa»
        </div>
      </Pop>
      <Pop t={t} a={S.quita} b={S.ahora - 0.2} x={540} y={690}>
        <div style={pildora(COL.bad, "#fff")}>
          <Logo n="amazonalexa" size={46} color="#fff" /> fuera Alexa
        </div>
      </Pop>

      {/* HOME ASSISTANT: Echo → Home Assistant → Claude, dentro de casa */}
      {t >= S.ahora && t < S.anaDice && (
        <>
          <Pop t={t} a={S.ahora + 0.2} b={S.anaDice - 0.2} x={215} y={470}>
            <Icono logo="amazonalexa" color="#16181D" label="Echo" size={140} />
          </Pop>
          <Pop t={t} a={S.home} b={S.anaDice - 0.2} x={540} y={470}>
            <Icono logo="homeassistant" color="#fff" bg={COL.ha} label="Home Assistant" size={140} />
          </Pop>
          <Pop t={t} a={S.pasaClaude + 0.5} b={S.anaDice - 0.2} x={865} y={470}>
            <Icono logo="claude" color="#fff" bg={COL.claude} label="Claude" size={140} />
          </Pop>
          {t < S.anaDice - 0.2 && (
            <>
              <Linea t={t} a={S.home - 0.2} x1={300} x2={455} y={540} color={COL.ha} />
              <Linea t={t} a={S.pasaClaude + 0.3} x1={625} x2={780} y={540} color={COL.claude} />
            </>
          )}
          <Pop t={t} a={S.casa} b={S.anaDice - 0.2} x={378} y={720}>
            <div style={pildora("#FFFFFF")}>
              <Logo n="homeassistant" size={44} color={COL.ha} /> dentro de casa
            </div>
          </Pop>
        </>
      )}

      {/* ANA DICE ALEXA, CONTESTA CLAUDE */}
      <Pop t={t} a={S.anaDice + 0.1} b={S.esoSi - 0.2} x={430} y={460} origen="20% 100%">
        <Burbuja t={t} quien="Ana" color="#FFFFFF" texto="Alexa…" />
      </Pop>
      <Pop t={t} a={S.contesta} b={S.esoSi - 0.2} x={620} y={640} origen="80% 0%">
        <Burbuja t={t} quien="Claude" color={COL.claude} logo="claude" texto="Dime, te escucho" onda={t < S.esoSi - 0.3} />
      </Pop>

      {/* AVISO: PC con Linux y puede quedar inservible */}
      <Pop t={t} a={S.pc - 0.1} b={S.mira - 0.2} x={540} y={440}>
        <div style={pildora("#FFFFFF")}>PC con Linux</div>
      </Pop>
      <Pop t={t} a={S.cargar + 0.1} b={S.mira - 0.2} x={540} y={580}>
        <div style={{ ...tarjeta, background: "#FFF4DC", border: `5px solid ${COL.warn}`, display: "flex", alignItems: "center", gap: 18, padding: "20px 30px" }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: COL.warn, color: "#fff", fontSize: 50, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>!</div>
          <div>
            <div style={{ fontSize: 42, fontWeight: 800, whiteSpace: "nowrap" }}>Puede quedar inservible</div>
            <div style={{ fontSize: 30, fontWeight: 600, color: "#6B5A2E", whiteSpace: "nowrap" }}>usa uno que no te importe perder</div>
          </div>
        </div>
      </Pop>

      {/* MIRA DEBAJO: modelos */}
      <Pop t={t} a={S.dot2016} b={S.sigueme - 0.2} x={540} y={430}>
        <div style={{ ...tarjeta, width: 940, padding: "24px 30px" }}>
          {[
            ["RS03QR", "Dot 2.ª gen · 2016", "USB, sin abrirlo", COL.ok, S.dot2016],
            ["D9N29T", "Dot 3.ª gen · 2018", "hay que abrirlo", COL.warn, S.dot2016 + 0.5],
            ["C78MP8", "Dot 3.ª gen · 2019", "no compatible", COL.bad, S.dot2016 + 1.0],
          ].map(([cod, mod, txt, c, a], i) => {
            const k = ease(t, a as number, 0.3);
            const marca = i === 0 && t > S.usb;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 10px", opacity: k, transform: `translateX(${(1 - k) * 40}px)`, borderRadius: 18, background: marca ? "rgba(61,220,132,0.16)" : "transparent", outline: marca ? `4px solid ${COL.ok}` : "none" }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 38, width: 190 }}>{cod as string}</div>
                <div style={{ fontSize: 30, fontWeight: 600, color: "#5A5E66", flex: 1, whiteSpace: "nowrap" }}>{mod as string}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: "#fff", background: c as string, padding: "8px 18px", borderRadius: 999, whiteSpace: "nowrap" }}>{txt as string}</div>
              </div>
            );
          })}
        </div>
      </Pop>

      {/* SÍGUEME */}
      {t >= S.sigueme - 0.1 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, transform: "scale(0.78)", transformOrigin: "540px 380px" }}>
          <PerfilIG tIn={S.sigueme} tTap={S.sigueme + 1.4} top={380} />
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- composición
export const EchoDot3DReel: React.FC = () => {
  const { t } = useT();
  const glb = useGLB("echodot3d/escena.glb");
  const fuentes = useFuentesLienzo();
  return (
    <AbsoluteFill style={{ background: "#0E1A1C" }}>
      <Audio src={staticFile("mix/echo-dot-3d.wav")} />
      {glb && fuentes && (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0.8, 2.5], fov: 42, near: 0.05, far: 40 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <Escena glb={glb} t={t} />
        </ThreeCanvas>
      )}
      {/* viñeta y degradado arriba para que se lean los subtítulos */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.3) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
      <Capa2D t={t} />
    </AbsoluteFill>
  );
};

// Portada: plano del Echo con el anillo naranja y Lumi feliz, título grande
export const EchoDot3DPortada: React.FC = () => {
  const glb = useGLB("echodot3d/escena.glb");
  const t = S.pasaClaude + 1.0; // plano general: anillo naranja, Lumi feliz, hub de Home Assistant
  const fuentes = useFuentesLienzo();
  return (
    <AbsoluteFill style={{ background: "#0E1A1C" }}>
      {glb && fuentes && (
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 0.8, 2.5], fov: 42, near: 0.05, far: 40 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <Escena glb={glb} t={t} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 40%)" }} />
      <div style={{ position: "absolute", top: 260, left: 70, right: 70, textAlign: "center", fontFamily: SANS, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
        <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05 }}>Tu Echo Dot viejo</div>
        <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.05 }}>
          contesta con <span style={{ color: COL.claude }}>Claude</span>
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 34 }}>
          <div style={{ ...pildora("#FFFFFF"), fontSize: 46 }}>sin pasar por Amazon</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
