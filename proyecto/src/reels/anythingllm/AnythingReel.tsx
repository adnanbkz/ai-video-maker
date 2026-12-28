// Reel "AnythingLLM: reviento el router y la IA me sigue contestando" (2026-12-28). ~48 s, voz IA Emilio (eleven_v4, calmada).
// Estilo speedy (estilos/speedy/direccion.md): una mesa, un portátil y un martillo; la cámara entra en el portátil y vuelve.
// Modelos 3D de Sketchfab (petición de Adnan). Fuentes: anythingllm.com, docs.anythingllm.com y el README del repo.
// El último plano acaba con el martillo en alto, en la misma postura que el fotograma 0, para que el reel enlace.
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Abs, SANS, Timing, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import { useGLB } from "../../kit/glb";
import timingJson from "./timing.json";
import { ACC, AMBER, GREEN, Pant, RED, SH, SW, discoTex, glowTex, hojaTex, labelTex, marcaTex, pinta, tareaTex, wifiTex } from "./tex";
import { Archivador, Modelos, Palanca, Pedazos, Portatil, Prim, prepare, useCerebro, useDisco, useMartillo, useMicro, usePalanca, useRouter } from "./modelos";

const timing = timingJson as Timing;
export const DURATION = timing.duration + 1.3;
const A = makeA(timing.words);
const NoLabels = createContext(false);

export const T = {
  sigue: A("sigue"), pregunto: A("pregunto"), lo: A("lo", 0), contrato: A("contrato"),
  quien: A("con", 1), hablando: A("hablando"), internet: A("internet"),
  se: A("se", 0), nombre: A("anythingllm"), le: A("le", 1), pdfs: A("pdfs"), apuntes: A("apuntes"), facturas: A("facturas"), preguntas: A("preguntas"), leido: A("leido"),
  tambien: A("tambien", 0), escucha: A("escucha"), transcribe: A("transcribe"), tareas: A("tareas"), bot: A("bot"),
  vale: A("vale"), acaba: A("acaba"), disco: A("disco"), vive: A("vive"),
  con2: A("con", 2), local: A("local"), documentos: A("documentos"), salen: A("salen"),
  eso: A("eso", 1), activadas: A("activadas"), apagan: A("apagan"), privacidad: A("privacidad"),
  te: A("te", 1), recomienda: A("recomienda"), descargas: A("descargas"), vez: A("vez"), puedes: A("puedes"), martillo: A("martillo"),
  mandaselo: A("mandaselo"), sube: A("sube"), contratos: A("contratos"), chatgpt: A("chatgpt"), sigueme: A("sigueme"),
};
const GOLPE = 0.5; // el martillo toca en "reventar"

const BG = "#0A1A24";
type SceneId = "golpe" | "contrato" | "quien" | "nombre" | "echa" | "lee" | "reunion" | "entra" | "disco" | "vive" | "local" | "palanca" | "instala" | "martillo" | "amigo" | "fin";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "golpe", at: 0 },
  { id: "contrato", at: T.pregunto - 0.2 },
  { id: "quien", at: T.quien - 0.1 },
  { id: "nombre", at: T.se - 0.12 },
  { id: "echa", at: T.le - 0.15 },
  { id: "lee", at: T.preguntas - 0.2 },
  { id: "reunion", at: T.tambien - 0.15 },
  { id: "entra", at: T.vale - 0.1 },
  { id: "disco", at: T.acaba + 0.12 },
  { id: "vive", at: T.vive - 0.42 },
  { id: "local", at: T.con2 - 0.1 },
  { id: "palanca", at: T.eso - 0.12 },
  { id: "instala", at: T.te - 0.12 },
  { id: "martillo", at: T.vez + 0.25 },
  { id: "amigo", at: T.mandaselo - 0.12 },
  { id: "fin", at: T.sigueme - 0.12 },
];
export const CORTES = SCENES;
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const startOf = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
const endOf = (id: SceneId) => SCENES[SCENES.findIndex((s) => s.id === id) + 1]?.at ?? DURATION;
const SHAKES = [{ t: GOLPE, a: 0.11 }, { t: T.disco + 0.1, a: 0.05 }];

type P3 = [number, number, number];
const V3 = (a: number[]) => a as P3;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const inc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.in(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.4)));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.2) => outc(t, a, fi) * (1 - outc(t, b - fo, fo));

// ---------- disposición ----------
const LAP = [0, 0, -0.5];
const PANT = [0, 0.87, -1.66]; // centro de la pantalla
const ROU = [0.1, 0, 1.2];
const DEN = [0, -40, 0]; // el interior del portátil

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
const DEMO_N = 52;
const FILES = ["anythingllm/mark.svg", "anythingllm/meeting.png", "logos/ow/openai.svg", ...Array.from({ length: DEMO_N }).map((_, i) => `anythingllm/demo/${String(i + 1).padStart(2, "0")}.jpg`)];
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
            im.src = staticFile(f);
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
  marca: marcaTex(im[0]),
  gpt: discoTex(im[2]),
  wifi: wifiTex(),
  contrato: hojaTex("contrato"),
  pdf: hojaTex("pdf"),
  apuntes: hojaTex("apuntes"),
  factura: hojaTex("factura"),
  tareas: ["Enviar presupuesto", "Llamar a Marta", "Cerrar la fecha"].map(tareaTex),
  l: {
    router: labelTex("ROUTER", "hecho trizas", RED),
    estrellas: labelTex("+69.000 ESTRELLAS", "en GitHub · código abierto", AMBER),
    reunion: labelTex("CERO BOTS", "escucha desde tu ordenador", GREEN),
    disco: labelTex("TU DISCO DURO", "documentos y audios", ACC),
    ia: labelTex("EL MODELO", "vive en el mismo sitio", ACC),
    local: labelTex("MODELO LOCAL", "tus documentos se quedan", GREEN),
    on: labelTex("ESTADÍSTICAS: SÍ", "vienen activadas", AMBER),
    off: labelTex("ESTADÍSTICAS: NO", "se apagan en Privacidad", GREEN),
    nube: labelTex("LA NUBE", "aquí tu contrato sí sale", RED),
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
const Humo: React.FC<{ x: Texs; pos: number[]; size: number; o: number }> = ({ x, pos, size, o }) =>
  o <= 0.01 ? null : (
    <sprite position={V3(pos)} scale={[size, size, 1]}>
      <spriteMaterial map={x.glow} color="#B9C6CC" transparent opacity={o} depthWrite={false} />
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

// cúpula de cristal: solo se ve el borde
const Cupula: React.FC<{ o: number; r: number; pos: number[]; hit: number }> = ({ o, r, pos, hit }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { o: { value: 0 }, hit: { value: 0 }, col: { value: new THREE.Color(ACC) } },
        vertexShader:
          "varying vec3 n;varying vec3 v;varying float y;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);y=position.y;gl_Position=projectionMatrix*m;}",
        fragmentShader:
          "uniform float o;uniform float hit;uniform vec3 col;varying vec3 n;varying vec3 v;varying float y;void main(){float f=pow(1.-abs(dot(n,v)),2.6);float b=(1.-smoothstep(0.,.06,y))*.5;gl_FragColor=vec4(col*(f*.95+b+.045+hit*.25),o);}",
      }),
    [],
  );
  mat.uniforms.o.value = o;
  mat.uniforms.hit.value = hit;
  return o <= 0.01 ? null : (
    <mesh position={V3(pos)} material={mat} scale={r * (0.86 + 0.14 * o)} renderOrder={15}>
      <sphereGeometry args={[1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
  );
};

const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    (scene as any).environmentIntensity = 0.42;
    scene.fog = new THREE.Fog(BG, 9, 20);
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

// ---------- cámara ----------
type Cam = { p: number[]; l: number[] };
const D = (p: number[]) => [p[0] + DEN[0], p[1] + DEN[1], p[2] + DEN[2]];
const K: Record<string, Cam> = {
  hero: { p: [1.25, 1.95, 5.5], l: [0.02, 0.62, 0.1] },
  hero2: { p: [1.0, 1.7, 5.0], l: [0.02, 0.55, 0.2] },
  chat: { p: [0.35, 1.3, 4.45], l: [0, 0.9, -1.2] },
  chat2: { p: [-0.35, 1.2, 4.1], l: [0, 0.88, -1.0] },
  roto: { p: [0.8, 1.45, 4.75], l: [0.06, 0.72, 0.4] },
  roto2: { p: [0.45, 1.3, 4.6], l: [0.05, 0.72, 0.4] },
  nombre: { p: [0.45, 1.55, 5.2], l: [0, 1.15, -1.0] },
  nombre2: { p: [0.2, 1.5, 4.95], l: [0, 1.15, -1.0] },
  echa: { p: [0.7, 1.95, 5.9], l: [-0.1, 0.95, -0.5] },
  echa2: { p: [0.1, 1.75, 5.7], l: [-0.08, 0.95, -0.5] },
  lee: { p: [0.05, 1.1, 4.3], l: [0, 0.88, -1.6] },
  lee2: { p: [0, 1.0, 3.95], l: [0, 0.86, -1.6] },
  reu: { p: [1.15, 1.6, 5.3], l: [0.02, 1.12, -0.6] },
  reu2: { p: [0.75, 1.55, 5.1], l: [0.02, 1.15, -0.6] },
  tecla: { p: [0, 0.16, -0.62], l: [0, -0.3, -0.75] },
  d1: { p: D([2.4, 5.2, 4.6]), l: D([0, 0.3, 0]) },
  d2: { p: D([1.2, 3.9, 5.0]), l: D([0, 0.45, 0]) },
  d3: { p: D([0.2, 2.9, 6.2]), l: D([0, 0.95, 0]) },
  d4: { p: D([-0.1, 2.7, 5.8]), l: D([0, 0.95, 0]) },
  loc1: { p: [0.5, 1.0, 3.2], l: [0, 0.75, -0.9] },
  loc2: { p: [1.5, 2.6, 7.4], l: [0, 0.8, -0.4] },
  loc3: { p: [1.15, 2.4, 7.2], l: [0, 0.8, -0.4] },
  pal: { p: [1.0, 1.35, 4.9], l: [0.2, 0.8, 0.2] },
  pal2: { p: [0.6, 1.25, 4.6], l: [0.2, 0.78, 0.2] },
  ins: { p: [0.05, 1.15, 4.35], l: [0, 0.88, -1.6] },
  ins2: { p: [0.1, 1.15, 4.2], l: [0, 0.88, -1.6] },
  am: { p: [0.85, 1.75, 5.7], l: [0, 1.12, -0.3] },
  am2: { p: [1.05, 1.8, 5.6], l: [0, 1.12, -0.3] },
};
const mueve = (a: Cam, b: Cam, k: number): Cam => ({ p: lerp3(a.p, b.p, k), l: lerp3(a.l, b.l, k) });
// llega con un gesto y luego empuja despacio hasta el final de la escena
const gesto = (t: number, s: number, e: number, from: Cam, a: Cam, b: Cam, d: number): Cam => mueve(from, mueve(a, b, clamp01((t - s) / (e - s))), io(t, s, d));
const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  const s = startOf(id);
  const e = endOf(id);
  switch (id) {
    case "golpe":
      return mueve(mueve(K.hero, K.hero2, outc(t, GOLPE - 0.1, 1.3)), K.chat, io(t, T.sigue - 0.45, 1.05));
    case "contrato":
      return mueve(K.chat, K.chat2, io(t, s, e - s));
    case "quien":
      return gesto(t, s, e, K.chat2, K.roto, K.roto2, 0.8);
    case "nombre":
      return gesto(t, s, e, K.roto2, K.nombre, K.nombre2, 0.75);
    case "echa":
      return gesto(t, s, e, K.nombre2, K.echa, K.echa2, 0.9);
    case "lee":
      return gesto(t, s, e, K.echa2, K.lee, K.lee2, 0.9);
    case "reunion":
      return gesto(t, s, e, K.lee2, K.reu, K.reu2, 0.9);
    case "entra":
      return mueve(K.reu2, K.tecla, inc(t, s, e - s));
    case "disco":
      return mueve(K.d1, K.d2, outc(t, s, e - s));
    case "vive":
      return gesto(t, s, e, K.d2, K.d3, K.d4, 0.9);
    case "local":
      return mueve(mueve(K.loc1, K.loc2, outc(t, s, 1.5)), K.loc3, io(t, s + 1.4, e - s - 1.4));
    case "palanca":
      return gesto(t, s, e, K.loc3, K.pal, K.pal2, 1.0);
    case "instala":
      return gesto(t, s, e, K.pal2, K.ins, K.ins2, 0.9);
    case "martillo":
      return gesto(t, s, e, K.ins2, K.hero, K.hero, 0.9);
    case "amigo":
      return gesto(t, s, e, K.hero, K.am, K.am2, 0.9);
    case "fin":
      return mueve(K.am2, K.hero, io(t, s, 1.6));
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
    const br = SCENES[sceneAt(t)].id === "entra" ? 0.2 : outc(t, 0, 1) * (1 - io(t, DURATION - 2.6, 1.6));
    cam.position.set(c.p[0] + Math.sin(t * 0.6) * 0.06 * br + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.8) * 0.05 * br + Math.cos(t * 71) * sh, c.p[2]);
    cam.lookAt(c.l[0], c.l[1], c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = 41;
    pc.near = 0.05;
    pc.far = 60;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------- pantalla ----------
const pantalla = (t: number, im: HTMLImageElement[]): Pant => {
  const demo = (s: number) => im[3 + Math.max(0, Math.min(DEMO_N - 1, Math.round(s * 4)))];
  const caret = Math.floor(t * 2.2) % 2 === 0;
  const z = { a: 0, b: 0, c: 0, caret };
  if (t < startOf("contrato")) return { ...z, modo: "chat0", a: clamp01((t - 1.25) / 0.4), c: t < GOLPE + 0.1 ? -1 : 0, b: clamp01((t - T.sigue + 0.05) / 0.45) };
  if (t < startOf("nombre") + 0.15) return { ...z, modo: "chat1", a: clamp01((t - T.pregunto) / 1.2), b: clamp01((t - T.lo + 0.25) / 0.5), c: outc(t, T.contrato - 0.15, 0.3) };
  if (t < startOf("reunion") + 0.25) {
    // demo real: arrastrar (0-1 s), pedir (2-3 s), respuesta (6-11 s), fuentes (12-13 s)
    const cl =
      t < T.pdfs - 0.1
        ? 0
        : t < startOf("lee")
          ? lerp(0, 2.4, clamp01((t - T.pdfs + 0.1) / (startOf("lee") - T.pdfs)))
          : t < T.leido - 0.1
            ? lerp(5.8, 10.5, clamp01((t - startOf("lee")) / (T.leido - 0.1 - startOf("lee"))))
            : 12.75;
    return { ...z, modo: "demo", img: demo(cl) };
  }
  if (t < startOf("local")) return { ...z, modo: "reunion", img: im[1] };
  if (t < startOf("palanca") + 0.1) return { ...z, modo: "chat1", a: 1, b: 1, c: 1 };
  if (t < startOf("instala") + 0.2) return { ...z, modo: "privacidad", a: io(t, T.apagan - 0.05, 0.3) };
  if (t < startOf("amigo") + 0.3) return { ...z, modo: "instala", a: outc(t, T.recomienda, 0.35), b: clamp01((t - T.descargas + 0.15) / (T.vez - T.descargas + 0.2)) };
  if (t < startOf("fin") + 0.7) return { ...z, modo: "chat1", a: 1, b: 1, c: 1 };
  return { ...z, modo: "chat0", c: -1 };
};

// vuelo de una hoja hasta la pantalla: sube, se inclina y entra encogiendo
const vuelo = (from: number[], k: number, i: number) => {
  const up = [lerp(from[0], PANT[0], 0.35), Math.max(from[1], 1.2) + 0.75 + (i % 3) * 0.12, lerp(from[2], PANT[2], 0.35)];
  const fin = [PANT[0], PANT[1], PANT[2] + 0.12];
  return from.map((v, j) => (1 - k) * (1 - k) * v + 2 * k * (1 - k) * up[j] + k * k * fin[j]);
};

// ---------- mundo ----------
const World: React.FC<{ x: Texs; m: Modelos; im: HTMLImageElement[] }> = ({ x, m, im }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const L = x.l;
  const after = (s: SceneId) => t >= startOf(s);
  const martillo = useMartillo(m)!;
  const router = useRouter(m)!;
  const palanca = usePalanca(m)!;
  const micro = useMicro(m)!;
  const disco = useDisco(m)!;
  const cerebro = useCerebro(m)!;
  const mesa = useMemo(() => prepare(m.mesa, 9.8, "x", [0, -Math.PI / 2, 0]), [m]);
  const mesaH = useMemo(() => new THREE.Box3().setFromObject(mesa, true).max.y, [mesa]);
  const carpetas = useMemo(() => [1.0, 1.15, 1.15].map((h) => prepare(m.carpeta, h, "y")), [m]);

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

  const dentro = id === "disco" || id === "vive";

  // martillo: baja, rebota y se va; vuelve al final y se queda en alto
  const baja = ease(t, 0, GOLPE, Easing.in(Easing.quad));
  const rebote = outc(t, GOLPE + 0.03, 0.35);
  const fuera = io(t, GOLPE + 0.45, 0.8);
  const ALTO = -0.62;
  let hs = t < GOLPE + 0.03 ? ALTO * (1 - baja) : -0.42 * rebote - 0.6 * fuera;
  let hp = [0, 1.6 * fuera, 2.2 * fuera];
  let hv = t < GOLPE + 1.3;
  if (t > startOf("martillo") - 0.2 && !after("amigo")) {
    const k = back(t, T.puedes - 0.05, 0.65);
    hs = lerp(-0.1, ALTO, k);
    hp = [1.6 * (1 - k), -1.6 * (1 - k), 1.4 * (1 - k)];
    hv = true;
  } else if (after("amigo")) {
    const k = io(t, startOf("amigo"), 0.6) * (1 - io(t, startOf("fin") + 0.15, 1.0));
    hs = ALTO - 0.05 * Math.sin((t - startOf("amigo")) * 1.6) * (1 - io(t, DURATION - 2, 1));
    hp = [1.9 * k, 0.9 * k, 1.6 * k];
    hv = true;
  }
  const hY = -0.92; // el mango viene hacia la cámara, por la derecha
  const hL = 2.28; // del extremo del mango al centro de la cabeza
  const hPos = [ROU[0] + Math.cos(hY) * hL + hp[0], 0.24 + hp[1], ROU[2] - 0.05 - Math.sin(hY) * hL + hp[2]];

  // router: entero -> trozos (cámara lenta) -> uno nuevo al final
  const dt = Math.max(0, t - GOLPE);
  const tau = dt < 0.12 ? dt : dt < 1.5 ? 0.12 + (dt - 0.12) * 0.36 : 0.617 + (dt - 1.5);
  const barrer = inc(t, startOf("nombre") - 0.05, 0.55);
  const nuevo = back(t, startOf("martillo") - 0.1, 0.45);
  const led = Math.sin(t * 17) > -0.3 ? 1 : 0.35;

  // hojas que entran en el portátil
  const hojas = [
    { tex: x.pdf, t0: T.pdfs - 0.25, from: [0.95, 2.6, 1.0] },
    { tex: x.pdf, t0: T.pdfs + 0.05, from: [0.5, 2.8, 1.2] },
    { tex: x.contrato, t0: T.pdfs + 0.3, from: [1.1, 2.4, 0.6] },
    { tex: x.apuntes, t0: T.apuntes + 0.05, from: [0.75, 0.85, 0.75] },
    { tex: x.apuntes, t0: T.apuntes + 0.28, from: [0.75, 0.85, 0.75] },
    ...Array.from({ length: 12 }).map((_, i) => ({ tex: x.factura, t0: T.facturas - 0.1 + i * 0.075, from: [-0.62, 1.35 - (i % 2) * 0.38, 0.75] })),
  ];
  const arch = back(t, startOf("echa") + 0.1, 0.5) * (1 - inc(t, startOf("lee") + 0.15, 0.4));
  const carp = back(t, T.apuntes - 0.3, 0.4) * (1 - inc(t, startOf("lee") + 0.1, 0.35));
  const mic = back(t, startOf("reunion") + 0.05, 0.5);

  // local: cúpula y documentos dentro
  const cup = outc(t, T.local - 0.15, 0.6) * (1 - outc(t, startOf("palanca"), 0.45));
  const orb = win(t, startOf("local") + 0.2, startOf("palanca") + 0.35, 0.5, 0.4);
  const choque = T.salen + 0.02;
  const hit = t > choque ? Math.exp(-(t - choque) * 5) : 0;

  const pal = back(t, startOf("palanca") + 0.15, 0.5) * (1 - inc(t, startOf("instala"), 0.4));
  const off = ease(t, T.apagan - 0.05, 0.28, Easing.in(Easing.quad));

  // amigo: el contrato sube hacia la nube
  const nube = back(t, T.sube - 0.35, 0.45) * (1 - inc(t, startOf("fin"), 0.4));
  const contr = outc(t, startOf("amigo") + 0.25, 0.45);
  const subeK = io(t, T.sube - 0.05, 1.0);

  const luz = 1 - 0.35 * win(t, startOf("quien"), startOf("nombre") + 0.3, 0.5, 0.4);
  const base = dentro ? DEN : [0, 0, 0];
  const foco = useMemo(() => new THREE.Object3D(), []);
  foco.position.set(...V3(base));
  return (
    <>
      <Env />
      <CamRig />
      <color attach="background" args={[dentro ? "#061019" : BG]} />
      <ambientLight intensity={0.3} />
      <primitive object={foco} />
      <directionalLight
        position={[2.8, base[1] + 6, 4.6]}
        target={foco}
        intensity={2.1 * luz}
        color="#FFF1DF"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-4, base[1] + 2.2, -3]} target={foco} intensity={1.5} color={id === "quien" ? RED : ACC} />

      {!dentro ? (
        <>
          {/* habitación: mesa y pared */}
          <Prim o={mesa} pos={[0, -mesaH, -0.1]} />
          <mesh position={[0, 1, -6]} receiveShadow>
            <planeGeometry args={[40, 22]} />
            <meshStandardMaterial color="#143241" roughness={0.95} />
          </mesh>
          <Glow x={x} color="#1F6F8C" pos={[-1.2, 2.2, -5.7]} size={9} o={0.5} />
          <Glow x={x} color="#7A4B22" pos={[2.6, 3.0, -5.6]} size={6} o={0.4} />
          <Prim o={carpetas[1]} pos={[-1.75, 0, -1.55]} rot={[0, Math.PI / 2 + 0.1, 0]} />
          <Prim o={carpetas[2]} pos={[-2.1, 0, -1.5]} rot={[0, Math.PI / 2 - 0.05, 0]} />

          <Portatil m={m} pos={V3(LAP)} tex={scr.tx} />
          <pointLight position={[0, 1.0, -0.9]} intensity={1.1} distance={3.2} color="#BFE9FA" />

          {hv ? (
            <group position={V3(hPos)} rotation={[0, hY, 0]}>
              <Prim o={martillo} rot={[0, 0, hs]} />
            </group>
          ) : null}

          {t < GOLPE ? <Prim o={router.entero} pos={V3(ROU)} /> : null}
          {t >= GOLPE && barrer < 1 ? <Pedazos trozos={router.trozos} pos={[ROU[0] + barrer * 4.5, 0, ROU[2] + barrer * 0.6]} tau={tau} /> : null}
          {t > startOf("martillo") - 0.1 ? <Prim o={router.entero} pos={V3(ROU)} s={nuevo} /> : null}
          {t < GOLPE || nuevo > 0.9
            ? [-0.3, -0.18, -0.06, 0.06, 0.18].map((dx, i) => (
                <mesh key={i} position={[ROU[0] + dx, 0.13, ROU[2] + 0.5]}>
                  <sphereGeometry args={[0.02, 12, 12]} />
                  <meshBasicMaterial color={i === 1 && led < 1 ? "#0C5A33" : "#19C46B"} toneMapped={false} />
                </mesh>
              ))
            : null}
          {/* golpe: destello, chispas y polvo */}
          <Glow x={x} color="#FFE3B0" pos={[ROU[0], 0.3, ROU[2] + 0.2]} size={4.2} o={t >= GOLPE ? Math.exp(-dt * 11) : 0} />
          {t >= GOLPE && dt < 1.9
            ? Array.from({ length: 34 }).map((_, i) => {
                const a = i * 2.399;
                const v = 1.6 + ((i * 37) % 17) * 0.16;
                const u = tau * 1.5;
                const y = 0.25 + (1.8 + ((i * 53) % 13) * 0.2) * u - 3.2 * u * u;
                return <Glow key={i} x={x} color={i % 3 ? "#FFB35A" : "#FFF1C9"} pos={[ROU[0] + Math.cos(a) * v * u, Math.max(0.02, y), ROU[2] + Math.sin(a) * v * u]} size={0.13} o={clamp01(1.1 - dt / 1.6)} />;
              })
            : null}
          {t >= GOLPE && dt < 2.4
            ? Array.from({ length: 9 }).map((_, i) => {
                const a = i * 0.7;
                const u = outc(dt, 0, 1.8);
                return <Humo key={i} x={x} pos={[ROU[0] + Math.cos(a) * 1.1 * u, 0.15 + 0.35 * u, ROU[2] + Math.sin(a) * 0.8 * u]} size={0.7 + 1.3 * u} o={0.2 * (1 - clamp01(dt / 2.2))} />;
              })
            : null}

          {/* contrato que sale de la pantalla */}
          {t > T.contrato - 0.3 && t < startOf("nombre")
            ? (() => {
                const k = back(t, T.contrato - 0.25, 0.6);
                const v = inc(t, startOf("quien") - 0.05, 0.45);
                const p = lerp3(lerp3([-0.2, 0.7, -1.5], [0.26, 0.74, 0.6], k), [-0.2, 0.75, -1.5], v);
                return <Hoja tex={x.contrato} pos={p} rot={[-0.12, -0.18 + (1 - k) * 1.2, 0.05]} h={0.95 * k * (1 - v)} brillo={0.16} />;
              })()
            : null}

          {/* ¿con quién habla? el router ya no está */}
          <Panel tex={x.wifi} pos={[-0.25, 0.42 + 0.03 * Math.sin(t * 3), 1.3]} w={0.5} h={0.5} o={win(t, T.hablando - 0.15, startOf("nombre") + 0.1, 0.3, 0.2)} s={0.7 + 0.3 * back(t, T.hablando - 0.15, 0.4)} />
          <Label tex={L.router} at={[0.62, 0.08, 1.45]} w={0.95} o={win(t, T.quien + 0.35, startOf("nombre"), 0.45, 0.15)} />

          {/* nombre: sale de la pantalla */}
          {(() => {
            const k = back(t, T.nombre - 0.12, 0.45);
            return <Panel tex={x.marca} pos={[0, lerp(0.9, 2.05, k), lerp(-1.5, -0.7, k)]} w={2.05} h={0.439} o={win(t, T.nombre - 0.12, startOf("echa") + 0.3, 0.25, 0.3)} s={0.4 + 0.6 * k} />;
          })()}
          <Label tex={L.estrellas} at={[0.32, 1.66, 0]} w={1.55} o={win(t, T.nombre + 0.35, startOf("echa") + 0.1, 0.4, 0.2)} />

          {/* documentos que entran */}
          <Archivador m={m} pos={[-0.95, 0, 0.62]} rotY={-0.75} s={arch} open={[outc(t, T.facturas - 0.35, 0.3), outc(t, T.facturas - 0.2, 0.3), 0, 0]} />
          <Prim o={carpetas[0]} pos={[0.85, 0, 0.75]} rot={[0, -0.6, 0]} s={carp} />
          {hojas.map((h, i) => {
            const k = io(t, h.t0, 0.72);
            if (k <= 0 || k >= 1) return null;
            return <Hoja key={i} tex={h.tex} pos={vuelo(h.from, k, i)} rot={[-0.35 * (1 - k), (i % 2 ? 0.5 : -0.5) * (1 - k), Math.sin(i * 1.7) * 0.5 * (1 - k)]} h={lerp(0.85, 0.22, k * k) * Math.min(1, k * 7)} brillo={0.12} />;
          })}
          <Glow x={x} color={ACC} pos={[0, 0.95, -1.45]} size={3.4} o={0.28 * win(t, T.pdfs + 0.3, startOf("lee") + 0.2, 0.4, 0.3)} />

          {/* reuniones: el micro escucha y salen tareas */}
          {after("reunion") && t < startOf("disco") ? (
            <>
              <Prim o={micro} pos={[-0.62, -1.7 * (1 - mic), 0.75]} rot={[0, -0.5, 0]} />
              {Array.from({ length: 5 }).map((_, i) => {
                const ph = ((t - T.escucha + 10) * 0.9 + i / 5) % 1;
                const o = win(t, T.escucha - 0.1, T.tareas - 0.2, 0.3, 0.3) * Math.sin(ph * Math.PI) * 0.8;
                return o <= 0.01 ? null : (
                  <mesh key={i} position={V3(lerp3([-0.45, 1.5, 0.6], [0, 0.95, -1.5], ph))} rotation={[0.25, 0.2, 0]} scale={0.16 + 0.5 * ph}>
                    <torusGeometry args={[1, 0.022, 8, 48]} />
                    <meshBasicMaterial color={ACC} transparent opacity={o} depthWrite={false} />
                  </mesh>
                );
              })}
              {x.tareas.map((tx, i) => {
                const k = back(t, T.tareas - 0.25 + i * 0.16, 0.4);
                const o = win(t, T.tareas - 0.25 + i * 0.16, startOf("entra") + 0.35, 0.2, 0.25);
                return <Panel key={i} tex={tx} pos={[0.3, lerp(0.9, 2.06 - i * 0.33, k), lerp(-1.4, -0.3, k)]} w={1.42} h={0.298} o={o} s={0.5 + 0.5 * k} />;
              })}
              <Label tex={L.reunion} at={[0.6, 0.06, 1.0]} w={1.35} o={win(t, T.bot - 0.25, startOf("entra") + 0.2, 0.4, 0.15)} />
            </>
          ) : null}

          {/* local: cúpula */}
          <Cupula o={cup} r={1.95} pos={[0, 0.01, -0.5]} hit={hit} />
          {orb > 0.01
            ? Array.from({ length: 7 }).map((_, i) => {
                const a = t * 0.55 + (i * Math.PI * 2) / 7;
                let p = [Math.cos(a) * 1.35, 0.75 + 0.35 * Math.sin(i * 2.1 + t * 0.7), -0.5 + Math.sin(a) * 1.2];
                if (i === 0) {
                  // una intenta salir, choca con el cristal y vuelve
                  const go = ease(t, choque - 0.55, 0.55, Easing.in(Easing.quad)) * (1 - outc(t, choque, 0.7));
                  p = lerp3(p, [0.62, 1.25, 0.92], go);
                }
                return <Hoja key={i} tex={[x.contrato, x.pdf, x.factura, x.apuntes][i % 4]} pos={p} rot={[-0.1, Math.sin(a) * 0.7, Math.sin(i + t) * 0.15]} h={0.55 * orb} brillo={0.1} />;
              })
            : null}
          <Glow x={x} color="#ffffff" pos={[0.66, 1.3, 1.0]} size={1.5} o={hit * 0.7} />
          <Label tex={L.local} anchor={[0.9, 1.72, -0.2]} at={[0.62, 2.3, 0]} w={1.9} o={win(t, T.local + 0.05, startOf("palanca") + 0.05, 0.4, 0.2)} />

          {/* estadísticas: palanca */}
          <Palanca p={palanca} pos={[0.76, 0, 1.0]} rotY={-0.45} s={pal * 0.55} off={off} />
          {pal > 0.1
            ? Array.from({ length: 7 }).map((_, i) => {
                const ph = ((t - T.activadas + 10) * 0.5 + i / 7) % 1;
                const o = (1 - off) * outc(t, T.activadas - 0.2, 0.4) * Math.sin(ph * Math.PI);
                return <Glow key={i} x={x} color={AMBER} pos={[0.1 + Math.sin(i * 2.4 + t) * 0.25, 1.2 + ph * 1.5, -0.9 + ph * 0.6]} size={0.2} o={o} />;
              })
            : null}
          <Label tex={L.on} at={[0.24, 0.06, 1.25]} w={1.15} o={win(t, T.activadas - 0.1, T.apagan, 0.4, 0.12)} />
          <Label tex={L.off} at={[0.24, 0.06, 1.25]} w={1.15} o={win(t, T.apagan + 0.12, startOf("instala") + 0.1, 0.3, 0.15)} />

          {/* el amigo que sube contratos */}
          <Panel tex={x.gpt} pos={[-0.45, 2.02, -0.6]} w={0.72} h={0.72} o={clamp01(nube)} s={0.6 + 0.4 * nube} />
          <Glow x={x} color="#ffffff" pos={[-0.45, 2.02, -0.7]} size={2.0} o={0.35 * clamp01(nube)} />
          {t > startOf("amigo") + 0.2 && subeK < 1 ? (
            <Hoja tex={x.contrato} pos={lerp3([-0.1, 0.85, 0.7], [-0.45, 2.02, -0.5], subeK)} rot={[-0.15 - subeK * 0.5, 0.15 + subeK * 0.6, 0.05]} h={contr * (1 - 0.85 * subeK * subeK)} brillo={0.14} />
          ) : null}
          <Label tex={L.nube} at={[0.72, 2.0, -0.5]} w={1.25} o={win(t, T.contratos, startOf("fin") + 0.15, 0.4, 0.2)} />
        </>
      ) : (
        <group position={V3(DEN)}>
          {/* dentro del portátil: el disco */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[40, 40]} />
            <meshStandardMaterial color="#0C202B" roughness={0.6} metalness={0.4} />
          </mesh>
          <gridHelper args={[40, 80, "#1C5266", "#12303D"]} position={[0, 0.004, 0]} />
          <Prim o={disco} rot={[0, 0.35, 0]} s={0.68} />
          <Glow x={x} color={ACC} pos={[0, 0.5, -1.4]} size={6} o={0.35} />
          {Array.from({ length: 11 }).map((_, i) => {
            const k = ease(t, startOf("disco") - 0.25 + i * 0.13, 0.6, Easing.in(Easing.quad));
            if (k <= 0 || k >= 1) return null;
            return (
              <Hoja
                key={i}
                tex={[x.pdf, x.contrato, x.factura, x.apuntes][i % 4]}
                pos={[lerp(Math.sin(i * 2.2) * 1.5, 0.1, k), lerp(3.1, 0.45, k), lerp(Math.cos(i * 1.7) * 0.9, 0, k)]}
                rot={[-0.4 - k, i, 0.3]}
                h={0.95 * (1 - 0.75 * k)}
                brillo={0.12}
              />
            );
          })}
          <Glow x={x} color={ACC} pos={[0.1, 0.7, 0.3]} size={2.6} o={0.6 * win(t, startOf("disco") + 0.3, startOf("disco") + 1.8, 0.3, 0.6)} />
          <Label tex={L.disco} at={[0.35, 0.0, 1.45]} w={1.7} o={win(t, startOf("disco") + 0.45, startOf("vive") + 0.2, 0.4, 0.2)} />
          {t > startOf("vive") - 0.05
            ? (() => {
                const k = outc(t, startOf("vive") - 0.05, 0.75);
                const y = lerp(4.2, 0.5, k) + 0.05 * Math.sin(t * 2.4) * k;
                return (
                  <>
                    <Prim o={cerebro} pos={[0, y, 0.05]} rot={[0, -0.7 + (t - startOf("vive")) * 0.5, 0]} s={1.35} />
                    <Glow x={x} color={ACC} pos={[0, y + 0.55, -0.7]} size={3.8} o={0.5 * k} />
                    <pointLight position={[0, 0.72, 0.2]} intensity={5 * k} distance={3} color={ACC} />
                    {Array.from({ length: 14 }).map((_, i) => {
                      const ph = (t * 0.9 + i / 14) % 1;
                      const a = i * 2.4;
                      return <Glow key={i} x={x} color={ACC} pos={[Math.cos(a) * 0.55 * (1 - ph * 0.5), 0.5 + ph * 0.7, 0.05 + Math.sin(a) * 0.55]} size={0.16} o={k * Math.sin(ph * Math.PI)} />;
                    })}
                  </>
                );
              })()
            : null}
          <Label tex={L.ia} at={[0.25, 0.05, 1.5]} w={1.6} o={win(t, T.vive - 0.05, endOf("vive"), 0.35, 0.1)} />
        </group>
      )}
    </>
  );
};

// ---------- subtítulos ----------
const KEY: Record<string, string> = {
  reventar: RED, contestando: ACC, contrato: ACC, internet: RED, anythingllm: ACC, pdfs: ACC, facturas: ACC, reuniones: ACC, tareas: GREEN,
  disco: ACC, vive: ACC, local: GREEN, documentos: GREEN, activadas: AMBER, privacidad: GREEN, descargas: ACC, martillo: RED, mandaselo: ACC, chatgpt: RED,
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
    martillo: useGLB("anythingllm/martillo.glb"),
    router: useGLB("anythingllm/router.glb"),
    portatil: useGLB("anythingllm/portatil.glb"),
    mesa: useGLB("anythingllm/mesa.glb"),
    archivador: useGLB("anythingllm/archivador.glb"),
    carpeta: useGLB("anythingllm/carpeta.glb"),
    micro: useGLB("anythingllm/micro.glb"),
    componentes: useGLB("anythingllm/componentes.glb"),
    palanca: useGLB("anythingllm/palanca.glb"),
    cerebro: useGLB("anythingllm/cerebro.glb"),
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

export const AnythingReel: React.FC<{ mute?: boolean }> = ({ mute }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const negro = inc(t, startOf("disco") - 0.22, 0.2) * (1 - outc(t, startOf("disco"), 0.3)) + inc(t, startOf("local") - 0.14, 0.13) * (1 - outc(t, startOf("local"), 0.28));
  const flash = t >= GOLPE ? Math.max(0, 1 - (t - GOLPE) / 0.12) : 0;
  const real = id === "nombre" || id === "echa" || id === "lee" || id === "reunion";
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Escena />
      <AbsoluteFill style={{ background: `rgba(3,8,12,${clamp01(negro)})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,0.88) 0%, rgba(6,14,20,0) 25%, rgba(6,14,20,0) 74%, rgba(6,14,20,0.6) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)" }} />
      <Abs style={{ left: 40, top: 236, fontFamily: SANS, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.5)" }}>{real ? "Pantalla: captura real de AnythingLLM" : "Ilustración"}</Abs>
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.22})` }} /> : null}
      {mute ? null : <Audio src={staticFile("mix/anythingllm.wav")} />}
    </AbsoluteFill>
  );
};
