// Reel "FaceStealer: tu amigo en la videollamada es una grabación" (2026-12-28). ~52 s, voz IA Emilio (eleven_v4, calmada).
// Estilo speedy (estilos/speedy/direccion.md) en Gotham de noche. Un objeto por escena: portátil, sudadera vacía, móvil, caballo, webcam, caretas.
// Modelos de Sketchfab recortados en Blender (tools/reels/blender_facestealer.py). Datos: FBI FLASH 12-11-2026 (ic3.gov) y WSJ 25-12-2026.
// El último plano vuelve a la postura del fotograma 0 para que el reel enlace.
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Abs, SANS, Timing, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import { useGLB } from "../../kit/glb";
import timingJson from "./timing.json";
import {
  ACC, AMBER, GREEN, MH, MW, Movil, ONDA, PLAYER, POP, Pant, RED, SH, SW, TILE, fachadaTex, glowTex, imgTex, labelTex, logoTex, pinta, pintaMovil, pintaOnda, pintaPlayer, pintaPop, placaTex, sinCamTex,
} from "./tex";
import { Modelos, Portatil, Prim, careta, enPantalla, mallasDe, prepare, useAmigo, useCiudad, useSudadera } from "./modelos";

const timing = timingJson as Timing;
export const DURATION = timing.duration + 1.2;
const A = makeA(timing.words);
const NoLabels = createContext(false);

export const T = {
  no: A("no", 0), grabacion: A("grabacion"), puesto: A("puesto"), hacker: A("hacker"), corea: A("corea"),
  primero: A("primero"), robaron: A("robaron"), invitan: A("invitan"), ahi: A("ahi"),
  entras: A("entras"), moverse: A("moverse"), oye: A("oye"), mandan: A("mandan"), sonido: A("sonido"), instalas: A("instalas"), arreglo2: A("arreglo", 1), virus: A("virus"),
  pero: A("pero", 1), camara: A("camara", 0), grabandote: A("grabandote"), proxima: A("proxima"), cara: A("cara"), ser: A("ser"), tuya: A("tuya"),
  fbi: A("fbi"), mas900: A("mas", 1), n900: A("900"), calcula: A("calcula"), robado: A("robado"), n400: A("400"), cripto: A("cripto"),
  quien: A("quien"), misma: A("misma"), usas: A("usas"), segun: A("segun"), wall: A("wall"), gemini: A("gemini"), n121: A("121"), chatgpt: A("chatgpt"), n107: A("107"), claude: A("claude"), grok: A("grok"),
  veces: A("veces"), decia: A("decia"), nno: A("no", 2), asi: A("asi", 1), jefe: A("jefe"),
  como: A("como"), enciendas: A("enciendas"), veas: A("veas"), oigas: A("oigas"), conteste: A("conteste"),
  mandaselo: A("mandaselo"), entra: A("entra"), sigueme: A("sigueme"), web: A("noticiasde.ia"),
};

const BG = "#0A1A24";
type SceneId = "llamada" | "graba" | "hacker" | "cuenta" | "entras" | "arreglo" | "virus" | "camara" | "cara" | "fbi" | "muro" | "dinero" | "quien" | "torres" | "nono" | "jefe" | "tapa" | "amigo" | "fin";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "llamada", at: 0 },
  { id: "graba", at: T.no - 0.05 },
  { id: "hacker", at: T.puesto + 0.08 },
  { id: "cuenta", at: T.primero - 0.12 },
  { id: "entras", at: T.entras - 0.1 },
  { id: "arreglo", at: T.mandan - 0.15 },
  { id: "virus", at: T.arreglo2 - 0.25 },
  { id: "camara", at: T.pero - 0.05 },
  { id: "cara", at: T.proxima - 0.18 },
  { id: "fbi", at: T.fbi - 0.18 },
  { id: "muro", at: T.mas900 - 0.02 },
  { id: "dinero", at: T.calcula - 0.12 },
  { id: "quien", at: T.quien - 0.16 },
  { id: "torres", at: T.segun - 0.1 },
  { id: "nono", at: T.veces - 0.14 },
  { id: "jefe", at: T.asi - 0.05 },
  { id: "tapa", at: T.como - 0.08 },
  { id: "amigo", at: T.mandaselo - 0.1 },
  { id: "fin", at: T.sigueme - 0.1 },
];
export const CORTES = SCENES;
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const startOf = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
const endOf = (id: SceneId) => SCENES[SCENES.findIndex((s) => s.id === id) + 1]?.at ?? DURATION;
const SHAKES = [{ t: T.virus + 0.02, a: 0.07 }, { t: T.nno, a: 0.04 }, { t: T.jefe + 0.12, a: 0.05 }];

type P3 = [number, number, number];
const V3 = (a: number[]) => a as P3;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const inc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.in(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.4)));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.2) => outc(t, a, fi) * (1 - outc(t, b - fo, fo));
const azar = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- lugares: tu mesa (0), la guarida (60), el muro de caretas (-60) y las torres (130) ----------
const LAP = [0, 0, -0.5];
const GUA = 60;
const MUR = -60;
const TOR = 130;
const TORRES = [
  { n: 121, x: -1.5, at: T.gemini, num: T.n121 },
  { n: 107, x: -0.5, at: T.chatgpt, num: T.n107 },
  { n: 49, x: 0.5, at: T.claude, num: T.claude },
  { n: 39, x: 1.5, at: T.grok, num: T.grok - 0.1 },
];

// ---------- recursos ----------
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(["600 60px Inter", "700 60px Inter", "800 60px Inter", "900 60px Inter", "700 60px 'JetBrains Mono'", "800 60px 'JetBrains Mono'"].map((f) => document.fonts.load(f))).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};
const FILES = ["fbi.png", "kp.svg", "gemini-color.svg", "openai.svg", "claude-color.svg", "grok.svg", "avatar.png", "mini.jpg"];
const useImgs = () => {
  const [imgs, setImgs] = useState<HTMLImageElement[] | null>(null);
  const [h] = useState(() => delayRender("imagenes", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    Promise.all(
      FILES.map(
        (f) =>
          new Promise<HTMLImageElement>((res, rej) => {
            const im = new Image();
            im.onload = () => res(im);
            im.onerror = () => rej(new Error("No carga " + f));
            im.src = staticFile("facestealer/" + f);
          }),
      ),
    ).then((r) => {
      setImgs(r);
      continueRender(h);
    });
  }, [h]);
  return imgs;
};
const buildTexs = (im: HTMLImageElement[]) => ({
  glow: glowTex(),
  fbi: imgTex(im[0], 1700, 2200),
  bandera: imgTex(im[1], 1200, 600),
  logos: im.slice(2, 6).map(logoTex),
  placa: placaTex(),
  sinCam: sinCamTex(),
  fachadas: TORRES.map((q, i) => fachadaTex(8, Math.round(q.n / 4), i + 1, i % 2 ? "#FFD79A" : "#BFE6F7")),
  l: {
    corea: labelTex("COREA DEL NORTE", "hackers del Estado", RED),
    caballo: labelTex("EL ARREGLO", "llevaba el virus dentro", RED),
    rec: labelTex("GRABANDO", "sin que te enteres", RED),
    yo: labelTex("LA TUYA", "para engañar a otro", RED),
    sesion: labelTex("CUENTA ROBADA", "escribe otra persona", RED),
  },
});
type Texs = ReturnType<typeof buildTexs>;

// lienzo que se repinta en cada fotograma
const useLienzo = (w: number, h: number, dep: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const q = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 8;
    return { cv, tx };
  }, [w, h]);
  useMemo(() => {
    draw(q.cv.getContext("2d")!);
    q.tx.needsUpdate = true;
  }, [dep, q]);
  return q.tx;
};

// ---------- piezas ----------
const Glow: React.FC<{ x: Texs; color: string; pos: number[]; size: number; o: number }> = ({ x, color, pos, size, o }) =>
  o <= 0.01 ? null : (
    <sprite position={V3(pos)} scale={[size, size, 1]}>
      <spriteMaterial map={x.glow} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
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
        <sprite position={V3(at)} scale={[w, w / 4, 1]} renderOrder={40}>
          <spriteMaterial map={tex} transparent opacity={oT} depthTest={false} fog={false} />
        </sprite>
      ) : null}
      {line && o > 0.34 ? (
        // @ts-ignore
        <line geometry={line} renderOrder={39}>
          <lineBasicMaterial color="#ffffff" transparent opacity={clamp01(o * 3 - 1) * 0.75} depthTest={false} fog={false} />
        </line>
      ) : null}
      {anchor ? (
        <mesh position={V3(anchor)} renderOrder={41}>
          <sphereGeometry args={[w * 0.014, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={clamp01(o * 3)} depthTest={false} fog={false} />
        </mesh>
      ) : null}
    </group>
  );
};
const Panel: React.FC<{ tex: THREE.Texture; pos: number[]; w: number; h: number; o: number; s?: number; rot?: number[]; orden?: number }> = ({ tex, pos, w, h, o, s = 1, rot = [0, 0, 0], orden = 12 }) =>
  o <= 0.01 ? null : (
    <mesh position={V3(pos)} scale={s} rotation={V3(rot)} renderOrder={orden}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );

const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    (scene as any).environmentIntensity = 0.34;
    scene.fog = new THREE.Fog(BG, 12, 46);
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

// ---------- lo que se ve en la videollamada: una escena aparte pintada en una textura ----------
const useLlamada = (m: Modelos) => {
  const gl = useThree((s) => s.gl);
  const am = useAmigo(m)!;
  const q = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(1474, 780, { type: THREE.HalfFloatType, samples: 4 });
    const sc = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, 1474 / 780, 0.1, 20);
    cam.position.set(0, 0.17, 1.62);
    cam.lookAt(0, 0.15, 0);
    sc.add(am.g);
    // habitación del amigo: pared cálida, estantería y una lámpara
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 540;
    const c = cv.getContext("2d")!;
    c.filter = "blur(9px)";
    const g = c.createLinearGradient(0, 0, 1024, 0);
    g.addColorStop(0, "#7D6A55");
    g.addColorStop(1, "#4A4038");
    c.fillStyle = g;
    c.fillRect(-20, -20, 1080, 600);
    ["#A24A3A", "#D9B25F", "#3E6F78", "#E5DCCB", "#5D7F4F", "#2F4553", "#C77F4A"].forEach((col, i, a) => {
      for (let f = 0; f < 3; f++)
        for (let k = 0; k < 2; k++) {
          c.fillStyle = a[(i + f * 2 + k) % a.length];
          c.fillRect(30 + i * 40 + k * 20, 60 + f * 150 + ((i * 17 + f * 9) % 30), 18, 120 - ((i * 17 + f * 9) % 30));
        }
    });
    c.fillStyle = "#33291F";
    [180, 330, 480].forEach((y) => c.fillRect(10, y, 320, 12));
    c.fillStyle = "#FFE3AE";
    c.beginPath();
    c.arc(880, 210, 60, 0, 7);
    c.fill();
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    const fondo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.8), new THREE.MeshBasicMaterial({ map: tx }));
    fondo.position.set(0, 0.15, -1.3);
    sc.add(fondo);
    sc.add(new THREE.AmbientLight("#ffffff", 0.9));
    const k = new THREE.DirectionalLight("#FFF0DC", 2.6);
    k.position.set(1.2, 1.4, 2.2);
    const r = new THREE.DirectionalLight("#BFE2FF", 1.4);
    r.position.set(-2, 1, -0.6);
    sc.add(k, r);
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: rt.texture }, roto: { value: 0 }, gris: { value: 0 }, sem: { value: 0 }, negro: { value: 0 } },
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: /* glsl */ `
uniform sampler2D map;uniform float roto,gris,sem,negro;varying vec2 v;
float h(float n){return fract(sin(n*91.7+sem*13.3)*43758.5);}
void main(){
  vec2 p=v;
  float b=floor(p.y*14.);
  float d=(h(b)-.5)*step(.45,h(b+7.))*roto*.16;
  p.x=clamp(p.x+d,0.,1.);
  float s=.012*roto;
  vec3 c=vec3(texture2D(map,p+vec2(s,0.)).r,texture2D(map,p).g,texture2D(map,p-vec2(s,0.)).b);
  float l=dot(c,vec3(.3,.59,.11));
  c=mix(c,vec3(l)*vec3(1.05,.92,.92),gris);
  c*=1.-gris*.16*step(.5,fract(v.y*130.));
  c*=1.-negro;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    });
    return { rt, sc, cam, mat };
  }, [am]);
  return { ...q, u: am.u, gl };
};
type Llamada = ReturnType<typeof useLlamada>;
const EnVivo: React.FC<{ q: Llamada; t: number; habla: number; roto: number; gris: number; negro: number }> = ({ q, t, habla, roto, gris, negro }) => {
  const inv = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    q.u.giro.value.set(Math.sin(t * 1.9) * 0.2 + Math.sin(t * 0.8) * 0.06, Math.sin(t * 2.7 + 0.6) * 0.07, Math.sin(t * 1.5 + 1) * 0.07);
    q.u.boca.value = habla * Math.max(0, 0.55 + 0.45 * Math.sin(t * 17) * Math.sin(t * 6.1));
    Object.assign(q.mat.uniforms.roto, { value: roto });
    q.mat.uniforms.gris.value = gris;
    q.mat.uniforms.negro.value = negro;
    q.mat.uniforms.sem.value = Math.floor(t * 15);
    const old = q.gl.getRenderTarget();
    const tm = q.gl.toneMapping;
    q.gl.toneMapping = THREE.NoToneMapping;
    q.gl.setRenderTarget(q.rt);
    q.gl.render(q.sc, q.cam);
    q.gl.setRenderTarget(old);
    q.gl.toneMapping = tm;
    inv();
  });
  const e = enPantalla(TILE.x, TILE.y, TILE.w, TILE.h);
  return (
    <mesh position={[e.pos[0], e.pos[1], 0.04]} material={q.mat}>
      <planeGeometry args={e.size} />
    </mesh>
  );
};

// ---------- Gotham ----------
const Gotham: React.FC<{ x: Texs; m: Modelos; en: number[]; s?: number; luna?: boolean }> = ({ x, m, en, s = 1, luna = true }) => {
  const c = useCiudad(m)!;
  const P = [
    [-5.5, -4.6, -11, 5.2, 0.3], [4.5, -4.8, -12, 5.6, 1.9], [0, -5.5, -18, 8, 3.2], [-13, -6, -21, 9, 4.1], [13, -6, -21, 9, 5.2], [1, -7, -29, 12, 0.9],
  ];
  return (
    <group position={V3(en)} scale={s}>
      {luna ? <Glow x={x} color="#E6F4FA" pos={[3.4, 6.6, -34]} size={6} o={0.95} /> : null}
      {luna ? <Glow x={x} color="#3F7C98" pos={[2.5, 4.5, -36]} size={26} o={0.42} /> : null}
      <Glow x={x} color="#1F6F8C" pos={[-4, -1, -30]} size={34} o={0.45} />
      {P.map((p, i) => (
        <Prim key={i} o={c[i]} pos={[p[0], p[1], p[2]]} rot={[0, p[4], 0]} s={p[3]} />
      ))}
    </group>
  );
};
const Lluvia: React.FC<{ en: number[]; t: number }> = ({ en, t }) => {
  const geo = useMemo(() => new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(170 * 6), 3)), []);
  const P = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < 170; i++) {
    const z = -4.4 - azar(i) * 5;
    const xx = (azar(i + 200) - 0.5) * 12;
    const y = 7 - ((azar(i + 400) * 9 + t * (7 + azar(i + 600) * 3)) % 9);
    P.setXYZ(i * 2, xx, y, z);
    P.setXYZ(i * 2 + 1, xx - 0.03, y - 0.34, z);
  }
  P.needsUpdate = true;
  return (
    <lineSegments geometry={geo} position={V3(en)} frustumCulled={false}>
      <lineBasicMaterial color="#9CC7DA" transparent opacity={0.26} />
    </lineSegments>
  );
};
// ventanal con travesaños; deja ver la ciudad
const Ventanal: React.FC<{ en: number[] }> = ({ en }) => (
  <group position={V3(en)}>
    {[-2.6, -0.87, 0.87, 2.6].map((xx) => (
      <mesh key={xx} position={[xx, 2.6, -3.6]}>
        <boxGeometry args={[0.09, 9, 0.12]} />
        <meshStandardMaterial color="#0A1318" roughness={0.6} />
      </mesh>
    ))}
    {[0.1, 2.3, 4.5].map((y) => (
      <mesh key={y} position={[0, y, -3.6]}>
        <boxGeometry args={[9, 0.09, 0.12]} />
        <meshStandardMaterial color="#0A1318" roughness={0.6} />
      </mesh>
    ))}
    <mesh position={[0, -2.45, -3.6]}>
      <boxGeometry args={[14, 5, 0.2]} />
      <meshStandardMaterial color="#0D1B24" roughness={0.9} />
    </mesh>
  </group>
);

// ---------- cámara ----------
type Cam = { p: number[]; l: number[] };
const G = (a: number[]) => [a[0] + GUA, a[1], a[2]];
const M = (a: number[]) => [a[0] + MUR, a[1], a[2]];
const TT = (a: number[]) => [a[0] + TOR, a[1], a[2]];
const K: Record<string, Cam> = {
  hero: { p: [0.62, 1.42, 4.5], l: [0.02, 1.12, -1.4] },
  hero2: { p: [0.36, 1.3, 4.1], l: [0, 1.08, -1.4] },
  gra: { p: [-0.2, 1.2, 4.0], l: [0, 1.05, -1.6] },
  tele: { p: [0, 0.95, -0.75], l: [0, 0.9, -1.7] },
  h1: { p: G([0.2, 2.5, 1.6]), l: G([0, 2.52, -1.2]) },
  h2: { p: G([0.6, 2.4, 5.0]), l: G([0, 2.3, -1.2]) },
  h3: { p: G([0.35, 2.3, 5.6]), l: G([0, 2.3, -1.2]) },
  m1: { p: G([-0.55, 2.0, 7.3]), l: G([0, 2.08, 0]) },
  m2: { p: G([0.35, 2.0, 6.9]), l: G([0, 2.08, 0]) },
  en1: { p: [0.35, 1.3, 4.6], l: [0, 1.05, -1.5] },
  en2: { p: [-0.25, 1.25, 4.3], l: [0, 1.05, -1.5] },
  ar1: { p: [0.3, 1.3, 4.5], l: [0, 1.08, -1.4] },
  ar2: { p: [0.05, 1.25, 4.2], l: [0, 1.06, -1.4] },
  vi1: { p: [1.5, 1.35, 5.1], l: [0, 1.05, -0.2] },
  vi2: { p: [0.8, 1.05, 4.7], l: [0, 1.1, -0.2] },
  ca1: { p: [1.1, 1.5, 4.7], l: [0, 1.1, 0.5] },
  ca2: { p: [0.12, 1.2, 3.75], l: [0, 1.14, 0.5] },
  ta1: { p: [0.9, 1.4, 5.1], l: [0, 0.95, 0.5] },
  ta2: { p: [0.4, 1.3, 4.8], l: [0, 0.93, 0.5] },
  c1: { p: M([0.4, 0.1, 6.4]), l: M([0, 0.1, 0]) },
  c2: { p: M([-0.3, 0.05, 5.6]), l: M([0, 0.05, 0]) },
  f1: { p: M([0.25, 0, 6.6]), l: M([0, 0.02, 0]) },
  f2: { p: M([-0.1, 0, 6.2]), l: M([0, 0.02, 0]) },
  mu1: { p: M([-0.4, 0.2, -2.6]), l: M([0, 0.1, -9]) },
  mu2: { p: M([0.6, 0.6, 9.5]), l: M([0, 0.2, -9]) },
  d1: { p: G([0.7, 2.7, 5.4]), l: G([0, 1.75, 0]) },
  d2: { p: G([-0.35, 2.2, 6.2]), l: G([0, 1.85, 0]) },
  q1: { p: G([-0.6, 2.2, 7.4]), l: G([0, 2.1, 0]) },
  q2: { p: G([0.3, 2.25, 6.9]), l: G([0, 2.12, 0]) },
  t0: { p: TT([-3.4, 1.0, 7.2]), l: TT([-1.2, 1.7, 0]) },
  t1: { p: TT([-1.5, 1.8, 8.2]), l: TT([-1.0, 2.0, 0]) },
  t2: { p: TT([-0.1, 2.0, 9.9]), l: TT([0, 1.75, 0]) },
  t3: { p: TT([0.25, 2.1, 10.1]), l: TT([0, 1.75, 0]) },
  no1: { p: [0.3, 1.25, 4.6], l: [0, 1.02, -1.5] },
  no2: { p: [0.05, 1.2, 4.3], l: [0, 1.02, -1.5] },
  je1: { p: G([-0.7, 2.0, 7.0]), l: G([0, 1.95, 0]) },
  je2: { p: G([0.2, 1.95, 6.4]), l: G([0, 1.9, 0]) },
  am1: { p: [-0.55, 1.6, 6.9], l: [0, 1.38, 0] },
  am2: { p: [0.2, 1.5, 6.6], l: [0, 1.36, 0] },
};
const mueve = (a: Cam, b: Cam, k: number): Cam => ({ p: lerp3(a.p, b.p, k), l: lerp3(a.l, b.l, k) });
const gesto = (t: number, s: number, e: number, from: Cam, a: Cam, b: Cam, d: number): Cam => mueve(from, mueve(a, b, clamp01((t - s) / (e - s))), io(t, s, d));
const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  const s = startOf(id);
  const e = endOf(id);
  const u = (t - s) / (e - s);
  switch (id) {
    case "llamada": return mueve(K.hero, K.hero2, io(t, 0, e));
    case "graba": return mueve(gesto(t, s, e, K.hero2, K.gra, K.gra, 0.5), K.tele, inc(t, T.puesto - 0.62, e - T.puesto + 0.62));
    case "hacker": return mueve(mueve(K.h1, K.h2, outc(t, s, 0.8)), K.h3, u);
    case "cuenta": return gesto(t, s, e, K.h3, K.m1, K.m2, 0.7);
    case "entras": return mueve(K.en1, K.en2, u);
    case "arreglo": return gesto(t, s, e, K.en2, K.ar1, K.ar2, 0.6);
    case "virus": return gesto(t, s, e, K.ar2, K.vi1, K.vi2, 0.75);
    case "camara": return gesto(t, s, e, K.vi2, K.ca1, K.ca2, 0.8);
    case "cara": return mueve(K.c1, K.c2, outc(t, s, e - s));
    case "fbi": return gesto(t, s, e, K.c2, K.f1, K.f2, 0.5);
    case "muro": return mueve(K.mu1, K.mu2, io(t, s, e - s + 0.2));
    case "dinero": return mueve(K.d1, K.d2, outc(t, s, e - s));
    case "quien": return gesto(t, s, e, K.d2, K.q1, K.q2, 0.8);
    case "torres": return mueve(mueve(mueve(K.t0, K.t1, io(t, s, T.n121 - s)), K.t2, io(t, T.n107 + 0.1, 1.3)), K.t3, io(t, T.grok, 0.8));
    case "nono": return mueve(K.no1, K.no2, u);
    case "jefe": return mueve(K.je1, K.je2, outc(t, s, e - s));
    case "tapa": return mueve(K.ta1, K.ta2, outc(t, s, e - s));
    case "amigo": return gesto(t, s, e, K.ta2, K.am1, K.am2, 0.8);
    case "fin": return mueve(K.am2, K.hero, io(t, s, 1.7));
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
    const br = outc(t, 0, 1) * (1 - io(t, DURATION - 2.6, 1.6)); // se apaga al final para acabar igual que empieza
    cam.position.set(c.p[0] + Math.sin(t * 0.6) * 0.06 * br + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.8) * 0.05 * br + Math.cos(t * 71) * sh, c.p[2]);
    cam.lookAt(c.l[0], c.l[1], c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = 41;
    pc.near = 0.05;
    pc.far = 90;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------- muro de caretas ----------
const COLS = 27;
const FILAS = 36;
const Muro: React.FC<{ m: Modelos; t: number }> = ({ m, t }) => {
  const im = useMemo(() => {
    const src = [m.mini1, m.mini2, m.mini3].flatMap((g, k) => mallasDe(prepare(g, 0.62, "y", [0, 0, 0], true)).map((q) => ({ ...q, k })));
    const n = COLS * FILAS;
    return src.map(({ geo, mat, k }) => {
      mat.side = THREE.DoubleSide;
      mat.roughness = 0.6;
      const q = new THREE.InstancedMesh(geo, mat, Math.ceil(n / 3));
      const col = new THREE.Color();
      for (let i = 0; i < q.count; i++) q.setColorAt(i, col.setHSL(0.06 + azar(i + k * 99) * 0.03, 0.25, 0.42 + azar(i * 3 + k) * 0.5));
      q.frustumCulled = false;
      return { q, k };
    });
  }, [m]);
  const d = useMemo(() => new THREE.Object3D(), []);
  const s0 = startOf("muro");
  im.forEach(({ q, k }) => {
    for (let i = 0; i < q.count; i++) {
      const n = i * 3 + k;
      const c = n % COLS;
      const f = Math.floor(n / COLS);
      const xx = (c - (COLS - 1) / 2) * 0.62;
      const y = (f - (FILAS - 1) / 2) * 0.78 + 0.2;
      const r = Math.hypot(xx, y);
      const ap = back(t, s0 - 0.25 + r * 0.075, 0.35);
      d.position.set(MUR + xx + (f % 2 ? 0.16 : -0.16), y, -9 + Math.sin(xx * 0.6) * 0.25);
      d.rotation.set(0, Math.sin(t * 1.2 + n) * 0.22, 0);
      d.scale.setScalar(Math.max(0.0001, ap));
      d.updateMatrix();
      q.setMatrixAt(i, d.matrix);
    }
    q.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      {im.map(({ q }, i) => (
        <primitive key={i} object={q} />
      ))}
    </>
  );
};

// ---------- mundo ----------
const World: React.FC<{ x: Texs; m: Modelos; im: HTMLImageElement[] }> = ({ x, m, im }) => {
  const { t } = useT();
  const noL = useContext(NoLabels);
  const id = SCENES[sceneAt(t)].id;
  const L = x.l;
  const es = (...a: SceneId[]) => a.includes(id);
  const tras = (s: SceneId) => t >= startOf(s);
  const guarida = es("hacker", "cuenta", "dinero", "quien", "jefe");
  const muro = es("cara", "fbi", "muro");
  const torres = es("torres");
  const casa = !guarida && !muro && !torres;

  const mesa = useMemo(() => prepare(m.mesa, 5.2, "x", [0, -Math.PI / 2, 0]), [m]);
  const mesa2 = useMemo(() => prepare(m.mesa, 5.2, "x", [0, -Math.PI / 2, 0]), [m]);
  const mesaH = useMemo(() => new THREE.Box3().setFromObject(mesa, true).max.y, [mesa]);
  const suda = useSudadera(m)!;
  const cara1 = useMemo(() => careta(m.cara1, 1), [m]);
  const cara2 = useMemo(() => careta(m.cara2, 1), [m]);
  const cara3 = useMemo(() => careta(m.cara3, 1), [m]);
  const lisa = useMemo(() => {
    const g = careta(m.cara3, 1);
    g.traverse((o) => {
      const me = o as THREE.Mesh;
      if (me.isMesh && (me.material as THREE.MeshStandardMaterial).side === THREE.FrontSide) me.material = new THREE.MeshStandardMaterial({ color: "#C9D3D8", roughness: 0.34, metalness: 0.1 });
    });
    return g;
  }, [m]);
  const caballo = useMemo(() => prepare(m.caballo, 1.55, "y"), [m]);
  const webcam = useMemo(() => prepare(m.webcam, 1.45, "y"), [m]);
  const lente = useMemo(() => {
    // centro y frente del cuerpo de la cámara (la mitad de arriba del modelo)
    const b = new THREE.Box3().setFromObject(webcam, true);
    return { y: b.min.y + (b.max.y - b.min.y) * 0.74, z: b.max.z };
  }, [webcam]);
  const movil = useMemo(() => prepare(m.iphone, 2.5, "y"), [m]);
  const movZ = useMemo(() => new THREE.Box3().setFromObject(movil, true).max.z + 0.004, [movil]);
  const monedas = useMemo(() => Array.from({ length: 1 }).map(() => mallasDe(prepare(m.moneda, 0.95, "x", [0, 0, 0], true))[0])[0], [m]);
  const ll = useLlamada(m);

  // ---------- qué pasa en la llamada ----------
  const hielo = T.no - 0.05;
  const enGraba = es("graba");
  // al volver a la llamada el vídeo sigue en movimiento; la última vuelta acaba en la postura del fotograma 0
  const tv = enGraba ? hielo + Math.max(0, t - T.grabacion) * 0.55 : tras("fin") ? t - DURATION : t;
  const roto = enGraba ? Math.max(Math.exp(-(t - hielo) * 5), Math.exp(-Math.abs(t - T.grabacion) * 9) * 0.6) : win(t, T.virus - 0.05, startOf("camara") + 0.4, 0.1, 0.3) * 0.8;
  const gris = enGraba ? outc(t, hielo, 0.2) * 0.85 : 0;
  const habla = enGraba ? 0 : 1;
  const nn = es("nono");
  const mudo = tras("entras") && t < startOf("camara") ? outc(t, T.oye - 0.2, 0.2) : 0;
  const pant: Pant = nn
    ? { modo: "ia", escribe: clamp01((t - startOf("nono") - 0.1) / 0.85), no: outc(t, T.nno - 0.12, 0.25) }
    : { modo: "llamada", t: tras("fin") ? Math.max(0, tv + 8) : t, grab: 0, prog: 0, mudo, rec: 0 };
  const scr = useLienzo(SW, SH, t, (c) => pinta(c, pant, im[6]));
  const player = useLienzo(PLAYER.w, PLAYER.h, t, (c) => pintaPlayer(c, 0.18 + 0.12 * Math.max(0, t - hielo), 7 + (t - hielo)));
  const instK = clamp01((t - T.instalas + 0.05) / (T.arreglo2 - T.instalas));
  const malo = t > T.virus - 0.05 ? 1 : 0;
  const pop = useLienzo(POP.w, POP.h, t, (c) => pintaPop(c, instK, malo));
  const onda = useLienzo(ONDA.w, ONDA.h, t, (c) => pintaOnda(c, t, 1 - outc(t, T.oye - 0.45, 0.25)));
  const mv: Movil = tras("amigo")
    ? { modo: "envio", enviado: outc(t, T.mandaselo + 0.15, 0.45) }
    : { modo: "robo", robada: t > T.robaron ? 1 : 0, msg: outc(t, T.robaron + 0.4, 0.3), link: outc(t, T.invitan - 0.1, 0.35) };
  const mvTex = useLienzo(MW, MH, t, (c) => pintaMovil(c, mv, im[6], im[7]));

  // ---------- la guarida ----------
  const cae = io(t, T.hacker - 0.05, 0.55); // la careta baja y la capucha está vacía
  const conCareta = es("hacker");
  const flot = Math.sin(t * 1.7) * 0.03;
  const capucha = [0, 2.53, 0.28];
  const mano = [0.66, 1.5, 1.0];
  const cPos = lerp3(capucha, mano, cae);
  const enc = es("quien") || es("jefe");
  const Lap2 = enc ? back(t, startOf("quien"), 0.4) : 0;

  const luzRoja = es("graba") || es("hacker", "cuenta", "dinero", "jefe") || (tras("virus") && t < startOf("cara") && t > T.virus - 0.05);
  const base = guarida ? [GUA, 0, 0] : muro ? [MUR, 0, id === "muro" ? -7 : 0] : torres ? [TOR, 0, 0] : [0, 0, 0];
  const foco = useMemo(() => new THREE.Object3D(), []);
  foco.position.set(...V3(base));

  // ---------- webcam ----------
  const camS = es("camara") ? back(t, startOf("camara") + 0.05, 0.5) : es("tapa") ? 1 : 0;
  const tapaK = es("tapa") ? io(t, T.enciendas - 0.1, 0.5) : 0;
  const rec = es("camara") ? (Math.sin((t - T.camara) * 9) > -0.2 ? 1 : 0.35) : 0;
  const cy = lente.y;

  // ---------- caballo ----------
  const ck = back(t, startOf("virus"), 0.7);
  const cIn = outc(t, startOf("virus"), 0.7);

  const movT = es("cuenta") ? back(t, startOf("cuenta"), 0.55) : es("amigo") ? back(t, startOf("amigo"), 0.55) : tras("fin") ? 1 : 0;
  const movFuera = tras("fin") ? io(t, startOf("fin"), 0.7) : 0;
  const telefono = (pos: number[], rot: number[]) => (
    <group position={V3(pos)} rotation={V3(rot)}>
      <Prim o={movil} />
      <Panel tex={mvTex} pos={[0, 1.25, movZ]} w={1.115} h={2.415} o={1} orden={2} />
    </group>
  );

  return (
    <>
      <Env />
      <CamRig />
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.32} />
      <primitive object={foco} />
      <directionalLight
        position={[base[0] + 2.8, 6, base[2] + 5]}
        target={foco}
        intensity={guarida ? 1.5 : 2.0}
        color={guarida ? "#DCEBFF" : "#FFF1DF"}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={0.5}
        shadow-camera-far={18}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[base[0] - 4, 3, base[2] - 3]} target={foco} intensity={luzRoja ? 3 : 2} color={luzRoja ? RED : ACC} />
      <directionalLight position={[base[0] + 4, 3, base[2] - 3]} target={foco} intensity={1.6} color={ACC} />

      {/* ============ tu mesa, de noche ============ */}
      {casa ? (
        <>
          <Gotham x={x} m={m} en={[0, 2.6, 0]} />
          <Lluvia en={[0, 0, 0]} t={t} />
          <Ventanal en={[0, 0, 0]} />
          <Prim o={mesa} pos={[0, -mesaH, -0.1]} />
          {/* alguien de pie en la oscuridad, detrás del portátil */}
          {es("llamada", "graba", "fin") ? (
            <group position={[0, -0.72, -2.55]}>
              <Prim o={suda} rot={[0, Math.sin(t * 0.9) * 0.04 * (es("fin") ? 1 - io(t, DURATION - 2, 1.4) : 1), 0]} />
              <mesh position={[0, 2.5, -0.03]} scale={[0.3, 0.42, 0.24]}>
                <sphereGeometry args={[1, 32, 24]} />
                <meshBasicMaterial color="#020506" />
              </mesh>
            </group>
          ) : null}
          <Portatil m={m} pos={V3(LAP)} tex={scr}>
            {!nn ? <EnVivo q={ll} t={tv} habla={habla} roto={roto} gris={gris} negro={0} /> : null}
            {(() => {
              const e = enPantalla(TILE.x, TILE.y + TILE.h - PLAYER.h, PLAYER.w, PLAYER.h);
              return <Panel tex={player} pos={[e.pos[0], e.pos[1], 0.08]} w={e.size[0]} h={e.size[1]} o={enGraba ? outc(t, hielo + 0.12, 0.25) : 0} />;
            })()}
          </Portatil>
          <pointLight position={[0, 1.0, -0.9]} intensity={1.0} distance={3.2} color="#BFE9FA" />

          {/* sonido plano y arreglo falso, delante de la pantalla */}
          {tras("entras") && t < startOf("arreglo") + 0.4 ? (
            <Panel tex={onda} pos={[0, 0.33, 0.35]} w={1.42} h={0.347} o={win(t, T.moverse - 0.1, startOf("arreglo") + 0.3, 0.25, 0.25)} s={0.8 + 0.2 * back(t, T.moverse - 0.1, 0.35)} />
          ) : null}
          {tras("arreglo") && t < startOf("camara") ? (
            <Panel
              tex={pop}
              pos={[0, 0.98, -0.35]}
              w={1.55}
              h={0.81}
              o={win(t, startOf("arreglo") + 0.05, startOf("virus") + 0.35, 0.2, 0.3)}
              s={(0.7 + 0.3 * back(t, startOf("arreglo") + 0.05, 0.4)) * (1 - 0.05 * Math.sin(clamp01((t - T.instalas + 0.08) / 0.2) * Math.PI))}
            />
          ) : null}
          {/* caballo de Troya que sale del portátil */}
          {es("virus") ? (
            <>
              <Prim o={caballo} pos={lerp3([0, 0.35, -1.2], [0, 0, 0.55], cIn)} rot={[0, 0.55 + (1 - cIn) * 1.2, 0]} s={0.15 + 0.85 * ck} />
              <Glow x={x} color={RED} pos={[0, 0.9, -0.2]} size={4.4} o={0.55 * outc(t, T.virus - 0.05, 0.15)} />
              <Label tex={L.caballo} at={[0.35, 1.82, 0.3]} w={1.5} o={win(t, T.virus - 0.3, startOf("camara") + 0.1, 0.3, 0.1)} />
            </>
          ) : null}
          {/* la webcam: grabando o tapada */}
          {camS > 0 ? (
            <group position={[0, 0, 0.5]} scale={camS}>
              <Prim o={webcam} rot={[0, 0.12, 0]} />
              <group rotation={[0, 0.12, 0]}>
                {es("camara") ? (
                  <>
                    <mesh position={[0, cy + 0.2, lente.z - 0.02]}>
                      <sphereGeometry args={[0.028, 16, 16]} />
                      <meshBasicMaterial color={rec > 0.5 ? RED : "#5A1218"} toneMapped={false} />
                    </mesh>
                    <Glow x={x} color={RED} pos={[0, cy + 0.2, lente.z + 0.03]} size={0.75} o={rec * 0.9} />
                    <Glow x={x} color={RED} pos={[0, cy, lente.z + 0.02]} size={0.5} o={0.3 * outc(t, T.camara, 0.3)} />
                  </>
                ) : (
                  <group position={[lerp(0.85, 0, tapaK), cy, lente.z + 0.05]}>
                    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                      <cylinderGeometry args={[0.36, 0.36, 0.07, 64]} />
                      <meshStandardMaterial color="#DDE5E9" roughness={0.45} />
                    </mesh>
                    <Panel tex={x.sinCam} pos={[0, 0, 0.037]} w={0.5} h={0.5} o={1} orden={3} />
                  </group>
                )}
              </group>
              {es("camara") ? <Label tex={L.rec} at={[0.28, 1.62, 0.2]} w={1.15} o={win(t, T.grabandote - 0.35, startOf("cara"), 0.35, 0.1)} /> : null}
            </group>
          ) : null}
          {tras("amigo") && movFuera < 1 ? telefono([lerp(0, 1.9, movFuera), lerp(-2.4, 0.02, movT) - movFuera * 0.6, 1.0], [-0.05, -0.12 + 0.12 * Math.sin(t * 1.1) + movFuera, 0]) : null}
        </>
      ) : null}

      {/* ============ la guarida ============ */}
      {guarida ? (
        <>
          <Gotham x={x} m={m} en={[GUA, 2.0, 0]} />
          <Lluvia en={[GUA, 0, 0]} t={t} />
          <Prim o={suda} pos={[GUA, 0, -0.35]} rot={[0, Math.sin(t * 0.9) * 0.05, 0]} />
          <mesh position={[GUA, 2.5, -0.38]} scale={[0.3, 0.42, 0.24]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshBasicMaterial color="#020506" />
          </mesh>
          {/* bandera colgada detrás */}
          {es("hacker", "cuenta") && !noL ? (
            <group position={[GUA - 0.05, 3.27 + (1 - outc(t, T.corea - 0.3, 0.45)) * 2.6, -2.2]}>
              <mesh>
                <planeGeometry args={[2.9, 1.45, 1, 1]} />
                <meshStandardMaterial map={x.bandera} roughness={0.9} side={THREE.DoubleSide} emissive="#ffffff" emissiveMap={x.bandera} emissiveIntensity={0.22} />
              </mesh>
            </group>
          ) : null}
          {conCareta ? (
            <>
              <Prim o={cara1} pos={[GUA + cPos[0], cPos[1] + flot, cPos[2]]} rot={[0.05 + cae * 0.1, -cae * 0.6, cae * 0.12]} s={lerp(0.86, 0.92, cae)} />
              <Label tex={L.corea} at={[GUA + 0.32, 0.92, 1.3]} w={1.7} o={win(t, T.corea - 0.05, startOf("cuenta") + 0.1, 0.35, 0.12)} />
            </>
          ) : null}
          {es("cuenta") ? telefono([GUA, lerp(-1.6, 0.72, movT), 1.55], [-0.03, 0.14 * Math.sin(t * 1.0 - 5), 0]) : null}

          {/* dinero */}
          {es("dinero") ? <Monedas g={monedas} t={t - startOf("dinero")} /> : null}

          {/* en la mesa, con el portátil */}
          {enc ? (
            <>
              <Prim o={mesa2} pos={[GUA, 1.0 - mesaH, 0.95]} rot={[0, Math.PI, 0]} />
              <group scale={0.56} position={[GUA, 1.0, 0.95]}>
                <Portatil m={m} pos={[0, (1 - Lap2) * 0.01, 0]} rotY={Math.PI} tex={scr} />
              </group>
              <pointLight position={[GUA, 1.75, 0.65]} intensity={2.0} distance={3.0} color="#9FE0FA" />
            </>
          ) : null}
          {es("quien")
            ? x.logos.map((tx, i) => {
                const k = back(t, T.misma - 0.12 + i * 0.14, 0.45);
                const xx = [-0.88, -0.66, 0.66, 0.88][i];
                const yy = [2.42, 3.08, 3.08, 2.42][i];
                return <Panel key={i} tex={tx} pos={[GUA + xx * k, lerp(1.4, yy + Math.sin(t * 2 + i) * 0.03, k), 1.1]} w={0.56} h={0.56} o={outc(t, T.misma - 0.12 + i * 0.14, 0.15)} s={0.2 + 0.8 * k} />;
              })
            : null}
          {es("jefe") ? (
            <group position={[GUA, lerp(6.2, 1.0, ease(t, T.jefe - 0.24, 0.38, Easing.in(Easing.quad))), 2.1]} rotation={[-0.16, 0, 0]} scale={0.78}>
              <mesh castShadow position={[0, 0.26, 0]}>
                <boxGeometry args={[1.75, 0.5, 0.1]} />
                <meshStandardMaterial color="#8A6224" metalness={0.6} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.26, 0.052]}>
                <planeGeometry args={[1.75, 0.496]} />
                <meshStandardMaterial map={x.placa} metalness={0.15} roughness={0.45} emissive="#ffffff" emissiveMap={x.placa} emissiveIntensity={0.18} />
              </mesh>
            </group>
          ) : null}
        </>
      ) : null}

      {/* ============ caretas ============ */}
      {muro ? (
        <>
          <Glow x={x} color="#1F6F8C" pos={[MUR, 0, -12]} size={26} o={id === "muro" ? 0.2 : 0.55} />
          {es("cara", "fbi") ? (
            <>
              {id === "cara" ? <Gotham x={x} m={m} en={[MUR, -2.6, 0]} luna={false} /> : null}
              {(() => {
                const s = startOf("cara");
                const sale = inc(t, startOf("fbi") - 0.02, 0.3);
                const k2 = back(t, s, 0.45);
                const k3 = back(t, T.cara - 0.02, 0.45);
                const kl = back(t, T.ser - 0.12, 0.55);
                const ap = io(t, T.ser - 0.15, 0.5);
                return (
                  <>
                    <Prim o={cara2} pos={[MUR + lerp(0, -0.56, io(t, T.cara - 0.1, 0.45)) - ap * 0.12, 0.15 + flot + ap * 0.75 + sale * 4, -ap * 1.2]} rot={[0, 0.25 * Math.sin(t * 1.4) + 0.12, 0]} s={1.3 * k2} />
                    <Prim o={cara3} pos={[MUR + 0.56 + ap * 0.12, 0.15 - flot + ap * 0.75 + sale * 4, -ap * 1.2]} rot={[0, -0.3 + 0.2 * Math.sin(t * 1.3 + 1), 0]} s={1.25 * k3} />
                    <Prim o={lisa} pos={[MUR, -0.32 + flot - sale * 4, 1.0]} rot={[0.02, 0.5 - 0.5 * io(t, T.ser, 0.7), 0]} s={1.3 * kl} />
                    <Label tex={L.yo} at={[MUR + 0.3, -1.2, 1.3]} w={1.35} o={win(t, T.ser + 0.1, startOf("fbi") + 0.12, 0.25, 0.1)} />
                  </>
                );
              })()}
            </>
          ) : null}
          {es("fbi") ? (
            <Panel tex={x.fbi} pos={[MUR, lerp(-3.4, -0.32, outc(t, startOf("fbi"), 0.42)), 0.2]} rot={[0, 0.05 * Math.sin(t * 1.2), 0]} w={2.3} h={2.976} o={1} />
          ) : null}
          {es("muro") ? <Muro m={m} t={t} /> : null}
        </>
      ) : null}

      {/* ============ torres: días de uso ============ */}
      {torres ? (
        <>
          <Gotham x={x} m={m} en={[TOR, 2.2, -4]} />
          <Lluvia en={[TOR, 0, 0]} t={t} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[TOR, 0, -8]} receiveShadow>
            <planeGeometry args={[60, 40]} />
            <meshStandardMaterial color="#0C1D27" roughness={0.55} metalness={0.2} />
          </mesh>
          {TORRES.map((q, i) => {
            const h = (q.n / 121) * 2.95;
            const k = Math.max(0.02, outc(t, q.at - 0.25, 0.75));
            const hh = h * k;
            const lk = back(t, q.at - 0.2, 0.45);
            return (
              <group key={i} position={[TOR + q.x, 0, 0]}>
                <mesh position={[0, hh / 2, 0]} castShadow receiveShadow scale={[1, k, 1]}>
                  <boxGeometry args={[0.78, h, 0.78]} />
                  <meshStandardMaterial map={x.fachadas[i]} emissive="#ffffff" emissiveMap={x.fachadas[i]} emissiveIntensity={0.75} roughness={0.6} />
                </mesh>
                <mesh position={[0, hh + 0.04, 0]}>
                  <boxGeometry args={[0.86, 0.08, 0.86]} />
                  <meshStandardMaterial color="#20323D" roughness={0.6} />
                </mesh>
                <Panel tex={x.logos[i]} pos={[0, hh + 0.47, 0.1]} w={0.66} h={0.66} o={outc(t, q.at - 0.2, 0.15)} s={lk} />
                {noL ? null : <Numero n={q.n} t={t} at={q.num} y={Math.max(0.35, hh * 0.5)} />}
              </group>
            );
          })}
        </>
      ) : null}
    </>
  );
};

// número grande delante de cada torre
const Numero: React.FC<{ n: number; t: number; at: number; y: number }> = ({ n, t, at, y }) => {
  const v = Math.round(n * outc(t, at - 0.2, 0.42));
  const tx = useLienzo(400, 260, v, (c) => {
    c.clearRect(0, 0, 400, 260);
    c.textAlign = "center";
    c.fillStyle = "rgba(8,17,23,0.92)";
    c.beginPath();
    (c as any).roundRect(20, 8, 360, 244, 30);
    c.fill();
    c.fillStyle = "#fff";
    c.font = "900 156px Inter";
    c.fillText(String(v), 200, 158);
    c.font = "700 58px Inter";
    c.fillStyle = "#B9CAD4";
    c.fillText("días", 200, 226);
  });
  return <Panel tex={tx} pos={[0, y, 0.46]} w={0.84} h={0.546} o={outc(t, at - 0.2, 0.2)} />;
};

// lluvia de monedas que se amontona delante de la sudadera
const Monedas: React.FC<{ g: { geo: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial }; t: number }> = ({ g, t }) => {
  const N = 150;
  const q = useMemo(() => {
    g.mat.metalness = 0.75;
    g.mat.roughness = 0.32;
    const im = new THREE.InstancedMesh(g.geo, g.mat, N);
    im.castShadow = im.receiveShadow = true;
    im.frustumCulled = false;
    return im;
  }, [g]);
  const d = useMemo(() => new THREE.Object3D(), []);
  for (let i = 0; i < N; i++) {
    const a = azar(i) * Math.PI * 2;
    const r = Math.sqrt(azar(i + 50)) * 1.75;
    const alto = Math.max(0, 1.15 - r * 0.62) * (i / N);
    const t0 = (i / N) * 2.3;
    const cae = Math.min(1, Math.max(0, (t - t0) / 0.6));
    const k = cae * cae;
    d.position.set(GUA + Math.cos(a) * r, lerp(6.5, 0.62 + alto, k), 0.95 + Math.sin(a) * r * 0.55);
    d.rotation.set(lerp(azar(i + 9) * 12, -Math.PI / 2 + (azar(i + 3) - 0.5) * 0.7, k), lerp(azar(i + 8) * 9, (azar(i + 4) - 0.5) * 0.5, k), azar(i + 2) * 6);
    d.scale.setScalar(t < t0 ? 0.0001 : 0.62);
    d.updateMatrix();
    q.setMatrixAt(i, d.matrix);
  }
  q.instanceMatrix.needsUpdate = true;
  return (
    <>
      <mesh position={[GUA, 0.55, 0.95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.6, 48]} />
        <meshStandardMaterial color="#0E1E28" roughness={0.7} />
      </mesh>
      <primitive object={q} />
    </>
  );
};

// ---------- subtítulos ----------
const KEY: Record<string, string> = {
  videollamada: ACC, grabacion: RED, corea: RED, cuenta: RED, oye: RED, arreglo: ACC, virus: RED, grabandote: RED, tuya: RED, fbi: ACC, "900": ACC, "400": AMBER, ia: ACC,
  gemini: ACC, chatgpt: ACC, claude: ACC, grok: ACC, jefe: AMBER, libras: GREEN, veas: GREEN, oigas: GREEN, conteste: GREEN, mandaselo: ACC, "noticiasde.ia": ACC,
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
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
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
  const g = {
    amigo: useGLB("facestealer/amigo.glb"),
    cara1: useGLB("facestealer/cara1.glb"),
    cara2: useGLB("facestealer/cara2.glb"),
    cara3: useGLB("facestealer/cara3.glb"),
    mini1: useGLB("facestealer/mini1.glb"),
    mini2: useGLB("facestealer/mini2.glb"),
    mini3: useGLB("facestealer/mini3.glb"),
    sudadera: useGLB("facestealer/sudadera.glb"),
    caballo: useGLB("facestealer/caballo.glb"),
    webcam: useGLB("facestealer/webcam.glb"),
    moneda: useGLB("facestealer/moneda.glb"),
    mesa: useGLB("facestealer/mesa.glb"),
    ciudad: useGLB("facestealer/ciudad.glb"),
    portatil: useGLB("facestealer/portatil.glb"),
    iphone: useGLB("facestealer/iphone.glb"),
  };
  const listo = Object.values(g).every(Boolean);
  const m = useMemo(() => (listo ? (g as unknown as Modelos) : null), [listo]);
  const texs = useMemo(() => (fonts && im ? buildTexs(im) : null), [fonts, im]);
  return texs && m && im ? (
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 1, 6], fov: 41 }} style={{ position: "absolute", left: 0, top: 0 }}>
      <NoLabels.Provider value={!!noLabels}>
        <World x={texs} m={m} im={im} />
      </NoLabels.Provider>
    </ThreeCanvas>
  ) : null;
};

// cifra grande en pantalla
const Cifra: React.FC<{ t: number; at: number; fin: number; n: number; pre: string; post: string; sub: string; col: string; top: number }> = ({ t, at, fin, n, pre, post, sub, col, top }) => {
  const o = win(t, at - 0.15, fin, 0.2, 0.12);
  if (o <= 0.01) return null;
  const v = Math.round(n * outc(t, at - 0.15, 0.7));
  return (
    <Abs style={{ left: 0, width: 1080, top, textAlign: "center", opacity: o, padding: "40px 0", background: "radial-gradient(ellipse 50% 60% at 50% 50%, rgba(4,10,14,0.88) 0%, rgba(4,10,14,0.6) 55%, rgba(4,10,14,0) 100%)", transform: `scale(${0.8 + 0.2 * back(t, at - 0.15, 0.35)})` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 190, lineHeight: 1, letterSpacing: -7, color: col, textShadow: "0 8px 40px rgba(0,0,0,0.95), 0 2px 8px rgba(0,0,0,0.9)" }}>
        {pre}
        {v}
        {post}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: "#fff", marginTop: 10, textShadow: "0 3px 18px rgba(0,0,0,1), 0 1px 6px rgba(0,0,0,1)" }}>{sub}</div>
    </Abs>
  );
};
const Checks: React.FC<{ t: number }> = ({ t }) => {
  const fin = startOf("amigo");
  if (t < T.veas - 0.35 || t > fin + 0.1) return null;
  return (
    <Abs style={{ left: 210, top: 1110, width: 660, opacity: 1 - outc(t, fin - 0.08, 0.15) }}>
      {[["Le ves", T.veas], ["Le oyes", T.oigas], ["Te contesta", T.conteste]].map(([s, at], i) => {
        const k = back(t, (at as number) - 0.1, 0.3);
        const on = t >= (at as number) - 0.1;
        const a = outc(t, T.veas - 0.35 + i * 0.05, 0.2);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, height: 116, marginBottom: 14, padding: "0 34px", borderRadius: 26, background: on ? "rgba(16,52,36,0.94)" : "rgba(14,28,37,0.9)", border: `3px solid ${on ? GREEN : "rgba(255,255,255,0.18)"}`, opacity: a }}>
            <svg width={62} height={62} viewBox="0 0 62 62">
              <circle cx={31} cy={31} r={28} fill={on ? GREEN : "none"} stroke={on ? GREEN : "rgba(255,255,255,0.4)"} strokeWidth={4} />
              {on ? <path d="M17 32 L27 42 L45 21" fill="none" stroke="#06251A" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - clamp01(k))} /> : null}
            </svg>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, color: on ? "#fff" : "rgba(255,255,255,0.55)" }}>{s}</span>
          </div>
        );
      })}
    </Abs>
  );
};

// Los textos van en una pasada aparte (fondo transparente) y se unen con ffmpeg: mezclados con el lienzo 3D,
// la captura del navegador dejaba a veces restos del subtítulo anterior.
export const Textos: React.FC = () => {
  const { t, frame } = useT();
  const id = SCENES[sceneAt(t)].id;
  const fuente = id === "fbi" ? "Captura real: FBI, 12-11-2026" : id === "torres" ? "Días de uso en un año, según el Wall Street Journal" : "Ilustración";
  return (
    <AbsoluteFill key={frame} style={{ overflow: "hidden", opacity: 1 - io(t, DURATION - 0.3, 0.28) }}>
      <Abs style={{ left: 40, top: 236, fontFamily: SANS, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>{fuente}</Abs>
      <Cifra t={t} at={T.n900} fin={startOf("dinero")} n={900} pre="+" post="" sub="vídeos de caras robadas" col="#FFFFFF" top={1080} />
      <Cifra t={t} at={T.n400} fin={startOf("quien") + 0.1} n={400} pre="+" post=" M$" sub="en cripto, en 18 meses" col="#FFFFFF" top={560} />
      <Checks t={t} />
      {(() => {
        const o = win(t, T.wall - 0.25, T.gemini - 0.1, 0.25, 0.2);
        return o <= 0.01 ? null : (
          <Abs style={{ left: 90, width: 900, top: 760, textAlign: "center", opacity: o, transform: `translateY(${(1 - outc(t, T.wall - 0.25, 0.4)) * 50}px)` }}>
            <div style={{ fontFamily: "Georgia, 'Times New Roman', 'Liberation Serif', serif", fontWeight: 700, fontSize: 88, lineHeight: 1.05, color: "#fff", textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>The Wall Street Journal</div>
            <div style={{ height: 4, width: 520 * outc(t, T.wall, 0.6), background: ACC, margin: "30px auto" }} />
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, lineHeight: 1.25, color: "#DCE7ED", textShadow: "0 3px 20px rgba(0,0,0,1)" }}>
              Días que abrieron cada IA
              <br />
              en un año
            </div>
          </Abs>
        );
      })()}
      <Captions />
    </AbsoluteFill>
  );
};
export const Fondo: React.FC = () => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  // paso por negro muy corto al cambiar de lugar
  const saltos: SceneId[] = ["hacker", "entras", "cara", "muro", "dinero", "torres", "nono", "jefe", "tapa"];
  const negro = saltos.reduce((a, s) => a + inc(t, startOf(s) - 0.12, 0.12) * (1 - outc(t, startOf(s), 0.2)), 0);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Escena />
      <AbsoluteFill style={{ background: `rgba(3,8,12,${clamp01(negro) * 0.92})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.9) 0%, rgba(6,14,20,0) 27%, rgba(6,14,20,0) 74%, rgba(6,14,20,0.6) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)" }} />
      <AbsoluteFill style={{ opacity: id === "muro" || id === "dinero" ? 1 : 0, background: "linear-gradient(180deg, rgba(4,10,14,0.92) 0%, rgba(4,10,14,0.8) 20%, rgba(4,10,14,0) 30%)" }} />
      <AbsoluteFill style={{ background: `rgba(6,14,20,${io(t, DURATION - 0.3, 0.28) * 0.85})` }} />
    </AbsoluteFill>
  );
};
export const FaceReel: React.FC = () => (
  <AbsoluteFill>
    <Fondo />
    <Textos />
    <Audio src={staticFile("mix/facestealer.wav")} />
  </AbsoluteFill>
);
