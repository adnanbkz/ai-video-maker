// Reel "Convierte una Raspberry Pi Pico en tu llave de seguridad" (2026-12-24). ~37 s, voz IA Emilio (eleven_v4, calmada).
// Estilo speedy (estilos/speedy/direccion.md) en mundo Gotham: escritorio oscuro y mate delante de una ventana con la
// ciudad de noche. Un objeto por escena, cámara que no para, etiquetas finas, subtítulos arriba con caja de selección.
// Fuente: reel de referencia DhPiDywuMpK (solo la noticia), README de github.com/polhenarejos/pico-fido, raspberrypi.com.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Abs, SANS, Timing, clamp01, ease, makeA, norm, useT } from "../../kit/motion";
import timingJson from "./timing.json";
import {
  ACC, AMBER, GREEN, PCB_L, PCB_W, PIN_PITCH, RED,
  appTex, bigTex, chipTex, deskTex, driveTex, fileTex, githubCapTex, glowTex, labelTex, loginTex, pcbTex, skylineTex,
  smallChipTex, tagTex,
} from "./tex";

const timing = timingJson as Timing;
export const DURATION = timing.duration + 1.4;
const A = makeA(timing.words);

export const T = {
  roban: A("roban"),
  contrasena: A("contraseña"),
  aun: A("aun"),
  entran: A("entran"),
  basta: A("basta"),
  placa: A("placa"),
  cinco: A("5|cinco"),
  pero: A("pero"),
  dos: A("2|dos"),
  trampa: A("trampa"),
  una1: A("una", 2),
  yubikey: A("yubikey"),
  tocas: A("tocas"),
  decenas: A("decenas"),
  con: A("con"),
  fido: A("fido"),
  raspberry: A("raspberry"),
  mismo: A("mismo"),
  pulsas: A("pulsas"),
  bootsel: A("bootsel"),
  conectarla: A("conectarla"),
  arrastras: A("arrastras"),
  archivo: A("archivo"),
  ya: A("ya"),
  llave2: A("llave", 1),
  anades: A("añades"),
  google1: A("google", 1),
  github: A("github"),
  para2: A("para", 1),
  tocas2: A("tocas", 1),
  vale: A("vale"),
  cual: A("cual"),
  si: A("si"),
  cuatro: A("4|cuatro"),
  sacarle: A("sacarle"),
  claves: A("claves"),
  laPico: A("la", 5),
  pico2: A("pico", 2),
  memoria: A("memoria"),
  nadie: A("nadie"),
  leer: A("leer"),
  un2: A("un", 1),
  dolar: A("dolar"),
  mandaselo: A("mandaselo"),
  misma: A("misma"),
  todo: A("todo"),
  sigueme: A("sigueme"),
};

const BG = "#070B11";
type SceneId = "hook" | "pico" | "dos" | "yubi" | "fido" | "boot" | "llave" | "cuentas" | "cual" | "flash" | "otp" | "dolar" | "misma" | "fin";
const SCENES: { id: SceneId; at: number }[] = [
  { id: "hook", at: 0 },
  { id: "pico", at: T.basta - 0.12 },
  { id: "dos", at: T.pero - 0.1 },
  { id: "yubi", at: T.una1 - 0.12 },
  { id: "fido", at: T.con - 0.12 },
  { id: "boot", at: T.pulsas - 0.12 },
  { id: "llave", at: T.ya - 0.1 },
  { id: "cuentas", at: T.anades - 0.2 },
  { id: "cual", at: T.vale - 0.12 },
  { id: "flash", at: T.si - 0.12 },
  { id: "otp", at: T.laPico - 0.1 },
  { id: "dolar", at: T.un2 - 0.1 },
  { id: "misma", at: T.mandaselo - 0.12 },
  { id: "fin", at: T.sigueme - 0.12 },
];
const sceneAt = (t: number) => SCENES.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
const startOf = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
const endOf = (id: SceneId) => {
  const i = SCENES.findIndex((s) => s.id === id);
  return SCENES[i + 1]?.at ?? DURATION;
};
// cortes duros solo en comparaciones / golpes (destello)
const HARD_CUTS = [startOf("dos"), startOf("cual"), startOf("misma")];

const V3 = (a: number[]) => a as [number, number, number];
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const io = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.inOut(Easing.cubic));
const outc = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.cubic));
const back = (t: number, t0: number, d: number) => ease(t, t0, d, Easing.out(Easing.back(1.6)));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.2) => outc(t, a, fi) * (1 - outc(t, b - fo, fo));

// ---------- recursos ----------
export const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts picollave"));
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 60px Inter"),
      document.fonts.load("700 60px Inter"),
      document.fonts.load("900 60px Inter"),
      document.fonts.load("600 60px Inter"),
      document.fonts.load("500 60px Inter"),
      document.fonts.load("800 60px 'JetBrains Mono'"),
      document.fonts.load("700 60px 'JetBrains Mono'"),
      document.fonts.load("600 60px 'JetBrains Mono'"),
    ]).finally(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};
export const useImg = (file: string) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [h] = useState(() => delayRender("img " + file));
  useEffect(() => {
    const im = new Image();
    im.onload = () => {
      setImg(im);
      continueRender(h);
    };
    im.onerror = () => {
      console.error("No carga " + file);
      continueRender(h);
    };
    im.src = staticFile(file);
  }, [file, h]);
  return img;
};

type Texs = ReturnType<typeof buildTexs>;
export const buildTexs = (cap: HTMLImageElement) => ({
  pcb: pcbTex(false),
  pcb2: pcbTex(true),
  rp2040: chipTex("RP2", "RP2040"),
  rp2350: chipTex("RP2", "RP2350"),
  flash: smallChipTex("W25Q16"),
  flash2: smallChipTex("W25Q32"),
  login: {
    robada: loginTex("robada"),
    llave: loginTex("llave"),
    denegado: loginTex("denegado"),
    ok: loginTex("ok"),
    passkeys: loginTex("passkeys"),
    passkeys2: loginTex("passkeys2"),
    passkeys3: loginTex("passkeys3"),
  },
  drive: driveTex(),
  file: fileTex(),
  sky: skylineTex(),
  desk: deskTex(),
  glow: glowTex(),
  cap: githubCapTex(cap),
  apps: [
    appTex("Correo", "#D93025"),
    appTex("Banco", "#1E5BD8"),
    appTex("Instagram", "#C1358B"),
    appTex("Amazon", "#E08A00"),
    appTex("Netflix", "#B20710"),
    appTex("Steam", "#1B2838"),
  ],
  tags: [1, 2, 3, 4, 5].map((n) => tagTex(`${n} $`, AMBER)),
  tag4: tagTex("4 $", "#C9D1DD"),
  tag5: tagTex("5 $", GREEN),
  plus1: bigTex("+1 $", GREEN),
  q: bigTex("?", RED),
  lbl: {
    robada: labelTex("CONTRASEÑA ROBADA", "la tienen", RED),
    sinLlave: labelTex("SIN LLAVE, NO ENTRAN", undefined, "#FFFFFF"),
    pico: labelTex("RASPBERRY PI PICO", "placa de 51 × 21 mm"),
    yubikey: labelTex("YUBIKEY", "llave de seguridad USB"),
    decenas: labelTex("DECENAS DE €", undefined, AMBER),
    fido: labelTex("PICO FIDO", "firmware de código abierto", ACC),
    bootsel: labelTex("BOOTSEL", "mantenlo pulsado"),
    usb: labelTex("USB", "al conectarla"),
    llave: labelTex("LLAVE FIDO2", "passkey en tu mano", ACC),
    rp2040: labelTex("PICO · RP2040", "4 $"),
    rp2350: labelTex("PICO 2 · RP2350", "5 $"),
    flash: labelTex("MEMORIA FLASH", "se puede volcar", RED),
    otp: labelTex("MEMORIA OTP", "no se puede leer", GREEN),
    misma: labelTex("LA MISMA EN TODAS", undefined, RED),
  },
});

// ---------- piezas ----------
export const Glow: React.FC<{ x: Texs; color: string; pos: number[]; size: number; o: number }> = ({ x, color, pos, size, o }) =>
  o <= 0.01 ? null : (
    <sprite position={V3(pos)} scale={[size, size, 1]}>
      <spriteMaterial map={x.glow} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );

// sombra de contacto (sprite tumbado)
export const Shadow: React.FC<{ x: Texs; pos: number[]; w: number; d: number; o?: number }> = ({ x, pos, w, d, o = 0.75 }) => (
  <mesh position={V3(pos)} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
    <planeGeometry args={[w, d]} />
    <meshBasicMaterial map={x.glow} color="#000000" transparent opacity={o} depthWrite={false} blending={THREE.MultiplyBlending} premultipliedAlpha />
  </mesh>
);

// etiqueta: punto en la pieza, línea fina y texto. Primero el punto, luego la línea, luego el texto.
const Label: React.FC<{ tex: THREE.Texture; at: number[]; anchor?: number[]; w?: number; o: number }> = ({ tex, at, anchor, w = 2.2, o }) => {
  const line = useMemo(() => {
    if (!anchor) return null;
    return new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...anchor), new THREE.Vector3(at[0] - w * 0.49, at[1] + w * 0.085, at[2])]);
  }, [anchor, at, w]);
  if (o <= 0.01) return null;
  const oDot = clamp01(o * 3);
  const oLine = clamp01(o * 3 - 1);
  const oTxt = clamp01(o * 3 - 2);
  return (
    <group>
      {oTxt > 0 ? (
        <sprite position={V3([at[0], at[1], at[2]])} scale={[w, w / 4, 1]} renderOrder={20}>
          <spriteMaterial map={tex} transparent opacity={oTxt} depthTest={false} />
        </sprite>
      ) : null}
      {line && oLine > 0 ? (
        // @ts-ignore
        <line geometry={line} renderOrder={19}>
          <lineBasicMaterial color="#ffffff" transparent opacity={oLine * 0.7} depthTest={false} />
        </line>
      ) : null}
      {anchor ? (
        <mesh position={V3(anchor)} renderOrder={21}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={oDot} depthTest={false} />
        </mesh>
      ) : null}
    </group>
  );
};

const rbox = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 4, r);
const GEO: Record<string, THREE.BufferGeometry> = {};
const geo = (k: string, f: () => THREE.BufferGeometry) => (GEO[k] ??= f());

// llave dorada
const Key: React.FC<{ pos: number[]; rot?: number[]; s?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => (
  <group position={V3(pos)} rotation={V3(rot)} scale={s}>
    <mesh>
      <torusGeometry args={[0.16, 0.05, 12, 32]} />
      <meshStandardMaterial color="#E9B949" metalness={0.85} roughness={0.28} emissive="#5A3A00" emissiveIntensity={0.4} />
    </mesh>
    <mesh position={[0.42, 0, 0]}>
      <boxGeometry args={[0.52, 0.07, 0.06]} />
      <meshStandardMaterial color="#E9B949" metalness={0.85} roughness={0.28} emissive="#5A3A00" emissiveIntensity={0.4} />
    </mesh>
    {[0.5, 0.64].map((xx, i) => (
      <mesh key={i} position={[xx, -0.08, 0]}>
        <boxGeometry args={[0.07, 0.12, 0.06]} />
        <meshStandardMaterial color="#E9B949" metalness={0.85} roughness={0.28} />
      </mesh>
    ))}
  </group>
);

// Raspberry Pi Pico. Ejes locales: x = largo (USB en -x), y = normal de la cara de arriba, z = ancho.
type PicoP = {
  x: Texs;
  p2?: boolean;
  pos: number[];
  rot?: number[];
  s?: number;
  boot?: number; // 0..1 botón hundido
  plug?: number; // 0..1 cable entrando
  led?: number;
  glow?: number;
  lift?: number; // vista explotada
  keys?: number; // llaves saliendo de la flash
  vault?: number; // cámara acorazada sobre el chip
  probe?: number; // sonda que choca contra la cámara
  ring?: number; // onda al tocar
  dim?: number;
};
export const Pico: React.FC<PicoP> = ({ x, p2, pos, rot = [0, 0, 0], s = 1, boot = 0, plug = 0, led = 0, glow = 0, lift = 0, keys = 0, vault = 0, probe = 0, ring = 0, dim = 0 }) => {
  const { t } = useT();
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: "#145F31", roughness: 0.5 });
    const top = new THREE.MeshStandardMaterial({ map: p2 ? x.pcb2 : x.pcb, roughness: 0.42, metalness: 0.05 });
    const bot = new THREE.MeshStandardMaterial({ color: "#176B37", roughness: 0.5 });
    return [side, side, top, bot, side, side];
  }, [p2, x]);
  const geoBoard = useMemo(() => new THREE.BoxGeometry(PCB_L, 0.07, PCB_W), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D9A949", metalness: 0.9, roughness: 0.3 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#B8C0C8", metalness: 0.9, roughness: 0.25 }), []);
  const L1 = lift * 0.55;
  const L2 = lift * 0.9;
  const dimF = 1 - dim * 0.7;
  return (
    <group position={V3(pos)} rotation={V3(rot)} scale={s}>
      <mesh geometry={geoBoard} material={mats} />
      {/* almenas doradas en los dos bordes largos */}
      {Array.from({ length: 20 }).map((_, i) => {
        const xx = -PCB_L / 2 + 0.034 + (0.3 + i) * PIN_PITCH;
        return [-1, 1].map((sd) => (
          <mesh key={i + "_" + sd} position={[xx, 0, (sd * PCB_W) / 2]} material={gold}>
            <boxGeometry args={[0.085, 0.075, 0.012]} />
          </mesh>
        ));
      })}
      {/* micro USB */}
      <mesh position={[-PCB_L / 2 + 0.12, 0.085, 0]} material={steel} geometry={geo("g1", () => rbox(0.36, 0.13, 0.42, 0.03))} />
      {/* chip principal */}
      <group position={[0.15, 0.06 + L2, 0]}>
        <mesh geometry={geo("g2", () => rbox(0.5, 0.06, 0.5, 0.01))}>
          <meshStandardMaterial color="#141619" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.48, 0.48]} />
          <meshStandardMaterial map={p2 ? x.rp2350 : x.rp2040} roughness={0.5} emissive={glow > 0 ? ACC : "#000"} emissiveIntensity={glow * 0.25} />
        </mesh>
        {/* patillas QFN */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[0, -0.02, sd * 0.255]} material={steel}>
            <boxGeometry args={[0.44, 0.012, 0.02]} />
          </mesh>
        ))}
        <Glow x={x} color={ACC} pos={[0, 0.1, 0]} size={1.6} o={glow * 0.55} />
      </group>
      {/* memoria flash */}
      <group position={[0.78, 0.055 + L1, -0.05]}>
        <mesh geometry={geo("g3", () => rbox(0.34, 0.06, 0.22, 0.008))}>
          <meshStandardMaterial color="#16181C" roughness={0.5} emissive={keys > 0 ? RED : "#000"} emissiveIntensity={keys * 0.25} />
        </mesh>
        <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.32, 0.16]} />
          <meshBasicMaterial map={p2 ? x.flash2 : x.flash} />
        </mesh>
        {keys > 0.01
          ? [0, 1, 2].map((i) => {
              const k = clamp01(keys * 1.3 - i * 0.15);
              return k > 0 ? (
                <Key key={i} pos={[(i - 1) * 0.3 * k, 0.12 + k * 0.6 + i * 0.05, 0.1 * (i - 1) * k]} rot={[Math.PI / 2 - 0.4, 0.3 * (i - 1) + t * 0.6, 0.5]} s={0.3 + 0.12 * k} />
              ) : null;
            })
          : null}
        <Glow x={x} color={RED} pos={[0, 0.2, 0]} size={1.4} o={keys * 0.6} />
      </group>
      {/* cristal */}
      <mesh position={[-0.25, 0.05, 0.4]} material={steel} geometry={geo("g4", () => rbox(0.22, 0.05, 0.13, 0.02))} />
      {/* regulador */}
      <mesh position={[-0.98, 0.045, 0.38]}>
        <boxGeometry args={[0.16, 0.05, 0.12]} />
        <meshStandardMaterial color="#1A1C20" roughness={0.6} />
      </mesh>
      {/* condensadores */}
      {[
        [-0.3, -0.3],
        [0.55, 0.3],
        [-0.55, 0.42],
        [1.1, -0.25],
        [0.45, -0.32],
      ].map(([xx, zz], i) => (
        <mesh key={i} position={[xx, 0.045, zz]}>
          <boxGeometry args={[0.07, 0.04, 0.04]} />
          <meshStandardMaterial color="#B49A6A" roughness={0.5} />
        </mesh>
      ))}
      {/* botón BOOTSEL */}
      <group position={[-0.6, 0.05, 0.02]}>
        <mesh>
          <boxGeometry args={[0.26, 0.05, 0.2]} />
          <meshStandardMaterial color="#E9ECEF" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.045 - boot * 0.03, 0]}>
          <cylinderGeometry args={[0.065, 0.07, 0.05, 24]} />
          <meshStandardMaterial color="#F7F8F9" roughness={0.35} emissive={boot > 0 ? ACC : "#000"} emissiveIntensity={boot * 0.3} />
        </mesh>
        {ring > 0.01 ? (
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.1 + ring * 0.45, 0.13 + ring * 0.45, 48]} />
            <meshBasicMaterial color={ACC} transparent opacity={(1 - ring) * 0.9} depthWrite={false} />
          </mesh>
        ) : null}
      </group>
      {/* LED */}
      <mesh position={[-1.15, 0.045, 0.12]}>
        <boxGeometry args={[0.07, 0.04, 0.05]} />
        <meshStandardMaterial color={led > 0.5 ? "#7DFFB0" : "#D8E0D8"} emissive={GREEN} emissiveIntensity={led * 2.2} />
      </mesh>
      <Glow x={x} color={GREEN} pos={[-1.15, 0.12, 0.12]} size={0.6} o={led * 0.8} />
      {/* cable USB */}
      {plug > 0.001 ? (
        <group position={[-PCB_L / 2 - 0.25 - (1 - plug) * 1.0, 0.085, 0]}>
          <mesh material={steel}>
            <boxGeometry args={[0.24, 0.09, 0.3]} />
          </mesh>
          <mesh position={[-0.33, 0, 0]} geometry={geo("g5", () => rbox(0.44, 0.2, 0.42, 0.06))}>
            <meshStandardMaterial color="#1E2228" roughness={0.6} />
          </mesh>
          <mesh position={[-2.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 4.2, 16]} />
            <meshStandardMaterial color="#1E2228" roughness={0.7} />
          </mesh>
        </group>
      ) : null}
      {/* cámara acorazada (Pico 2) */}
      {vault > 0.01 ? (
        <group position={[0.15, 0.1 + L2 + vault * 0.3, 0]} scale={vault * 0.65}>
          <mesh geometry={geo("g6", () => rbox(0.8, 0.6, 0.8, 0.08))}>
            <meshStandardMaterial color="#3A444F" metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 40]} />
            <meshStandardMaterial color="#56626F" metalness={0.8} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.34, 0]} rotation={[0, t * 0.4, 0]}>
            <torusGeometry args={[0.16, 0.025, 10, 32]} />
            <meshStandardMaterial color={GREEN} emissive={GREEN} emissiveIntensity={1.4} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[Math.cos((i * Math.PI) / 2 + 0.78) * 0.32, 0.31, Math.sin((i * Math.PI) / 2 + 0.78) * 0.32]}>
              <sphereGeometry args={[0.03, 12, 12]} />
              <meshStandardMaterial color="#9AA6B2" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
          <Glow x={x} color={GREEN} pos={[0, 0.3, 0]} size={2.2} o={0.35} />
        </group>
      ) : null}
      {probe > 0.01 ? (
        <group position={[0.15, 0.1 + L2 + vault * 0.3 + 0.24 + (1 - probe) * 1.0, 0]} scale={0.7}>
          <mesh rotation={[Math.PI, 0, 0]} position={[0, 0.25, 0]}>
            <coneGeometry args={[0.06, 0.5, 16]} />
            <meshStandardMaterial color="#C8CED6" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.8, 12]} />
            <meshStandardMaterial color={RED} roughness={0.5} />
          </mesh>
        </group>
      ) : null}
      {dim > 0.01 ? (
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[PCB_L * 1.04, 0.5, PCB_W * 1.1]} />
          <meshBasicMaterial color={BG} transparent opacity={dim * 0.6} depthWrite={false} />
        </mesh>
      ) : null}
      <group visible={dimF > 0} />
    </group>
  );
};

// llave tipo YubiKey (genérica)
const YubiKey: React.FC<{ x: Texs; pos: number[]; rot: number[]; touch: number }> = ({ x, pos, rot, touch }) => {
  const body = geo("g7", () => rbox(2.2, 0.16, 0.8, 0.08));
  return (
    <group position={V3(pos)} rotation={V3(rot)}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#121418" roughness={0.38} metalness={0.1} />
      </mesh>
      {/* conector USB-A */}
      <mesh position={[1.3, 0, 0]}>
        <boxGeometry args={[0.5, 0.06, 0.48]} />
        <meshStandardMaterial color="#1A1D22" roughness={0.5} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[1.38, 0.035, -0.15 + i * 0.1]}>
          <boxGeometry args={[0.3, 0.01, 0.05]} />
          <meshStandardMaterial color="#E2B64C" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      {/* disco dorado para tocar */}
      <mesh position={[-0.2, 0.085, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.02, 48]} />
        <meshStandardMaterial color="#E2B64C" metalness={0.85} roughness={0.25} emissive="#FFB547" emissiveIntensity={touch * 0.9} />
      </mesh>
      {/* agujero de llavero */}
      <mesh position={[-0.88, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.14, 0.04, 12, 32]} />
        <meshStandardMaterial color="#2A2E35" metalness={0.6} roughness={0.35} />
      </mesh>
      <Glow x={x} color={AMBER} pos={[-0.2, 0.2, 0]} size={1.4} o={touch * 0.7} />
      {touch > 0.01 ? (
        <mesh position={[-0.2, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.28 + touch * 0.5, 0.31 + touch * 0.5, 48]} />
          <meshBasicMaterial color={AMBER} transparent opacity={(1 - touch) * 0.9} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// portátil con pantalla (textura cambiante)
const SCREEN_W = 3.4;
const SCREEN_H = 2.125;
const LAPTOP = { pos: [0, 0, -1.4], tilt: -0.16 };
const screenCenter = () => [0, 0.07 + 0.08 + (SCREEN_H / 2 + 0.1) * Math.cos(LAPTOP.tilt), LAPTOP.pos[2] - 1.15 + (SCREEN_H / 2 + 0.1) * Math.sin(LAPTOP.tilt)];
const Laptop: React.FC<{ tex: THREE.Texture; glow?: number }> = ({ tex, glow = 0.9 }) => {
  const base = geo("g8", () => rbox(3.7, 0.12, 2.4, 0.05));
  const lid = geo("g9", () => rbox(3.7, 2.4, 0.08, 0.05));
  return (
    <group position={V3(LAPTOP.pos)}>
      <mesh geometry={base} position={[0, 0.06, 0]}>
        <meshStandardMaterial color="#2A2F37" metalness={0.6} roughness={0.38} />
      </mesh>
      {/* teclado */}
      <mesh position={[0, 0.125, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 1.2]} />
        <meshStandardMaterial color="#14171C" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.125, 0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.3, 0.7]} />
        <meshStandardMaterial color="#232830" roughness={0.5} />
      </mesh>
      <group position={[0, 0.12, -1.15]} rotation={[LAPTOP.tilt, 0, 0]}>
        <mesh geometry={lid} position={[0, 1.2, -0.05]}>
          <meshStandardMaterial color="#2A2F37" metalness={0.6} roughness={0.38} />
        </mesh>
        <mesh position={[0, 1.2, 0.0]}>
          <planeGeometry args={[SCREEN_W, SCREEN_H]} />
          <meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(glow, glow, glow)} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- cámara ----------
type Cam = { p: number[]; l: number[]; fov?: number };
// posiciones de los dos Pico en las comparaciones (uno arriba y otro abajo)
const PA = [0, 2.2, 0.8];
const PB = [0, 0.6, 0.8];
const ROT_UP = [1.05, -0.45, 0.12];
const PS = 0.4; // la placa en el escritorio, a escala más creíble junto al portátil
const PICO_DESK = [0, 0.016, 1.5];
const YAW = 0.5;
// punto local de la placa (sin escalar) → mundo, para anclar etiquetas a la pieza
const onDesk = (l: number[]) => [
  PICO_DESK[0] + PS * (l[0] * Math.cos(YAW) + l[2] * Math.sin(YAW)),
  PICO_DESK[1] + PS * l[1],
  PICO_DESK[2] + PS * (-l[0] * Math.sin(YAW) + l[2] * Math.cos(YAW)),
];
const BOOT_W = onDesk([-0.6, 0.1, 0.02]);
const SC = screenCenter();

const camFor = (t: number): Cam => {
  const id = SCENES[sceneAt(t)].id;
  switch (id) {
    case "hook": {
      const k = io(t, 0, T.basta);
      return { p: lerp3([0.9, SC[1] + 0.25, 3.0], [0.35, SC[1] + 0.05, 2.35], k), l: lerp3([0.1, SC[1] - 0.05, SC[2]], [0, SC[1] - 0.1, SC[2]], k) };
    }
    case "pico": {
      const k = io(t, startOf("pico"), 1.0);
      const k2 = io(t, T.cinco - 0.3, endOf("pico") - T.cinco + 0.3);
      const p = lerp3([0.35, SC[1] + 0.05, 2.35], [0.9, 2.3, 5.3], k);
      return { p: lerp3(p, [0.6, 2.0, 4.8], k2), l: lerp3([0, SC[1] - 0.1, SC[2]], [0.1, 0.32, PICO_DESK[2] - 0.1], k) };
    }
    case "dos":
    case "cual":
    case "dolar": {
      const s = startOf(id);
      const k = io(t, s, endOf(id) - s);
      const mid = [(PA[0] + PB[0]) / 2, (PA[1] + PB[1]) / 2, PA[2]];
      if (id === "dolar") return { p: lerp3([-1.2, 1.6, 10.2], [-0.6, 1.5, 9.4], k), l: lerp3(mid, [mid[0], mid[1] - 0.1, mid[2]], k) };
      return { p: lerp3([1.2, 1.8, 10.8], [0.5, 1.5, 9.8], k), l: mid };
    }
    case "yubi": {
      const s = startOf("yubi");
      const k = io(t, s, endOf("yubi") - s);
      return { p: lerp3([-2.2, 3.6, 7.6], [0.9, 3.1, 6.8], k), l: lerp3([0.2, 0.45, 1.2], [0.4, 0.45, 1.3], k) };
    }
    case "fido": {
      const s = startOf("fido");
      const k1 = io(t, T.fido - 0.3, T.raspberry - T.fido + 0.2);
      const k2 = io(t, T.raspberry - 0.15, 1.0);
      // primero cerca de la captura (nombre del repo), luego atrás para ver la placa delante
      const p = lerp3([0.2, 2.1, 5.2], [0.3, 2.7, 2.6], k1);
      return { p: lerp3(p, [0.9, 2.5, 8.2], k2), l: lerp3(lerp3([0, 1.95, 0.0], [-0.1, 2.75, 0.0], k1), [0, 0.72, 0.5], k2) };
    }
    case "boot": {
      const s = startOf("boot");
      const k1 = io(t, s, T.bootsel - s + 0.2);
      const k2 = io(t, T.arrastras - 0.5, 0.9);
      const bp = BOOT_W;
      let p = lerp3([0.6, 2.0, 4.8], [BOOT_W[0] + 0.35, BOOT_W[1] + 0.55, BOOT_W[2] + 0.85], k1);
      p = lerp3(p, [0.5, 2.2, 7.6], k2);
      return { p, l: lerp3(lerp3([0, 0.1, PICO_DESK[2]], bp, k1), [0, 0.5, -0.3], k2) };
    }
    case "llave": {
      const s = startOf("llave");
      const k = io(t, s, endOf("llave") - s);
      const a = -0.35 + k * 0.55;
      return { p: [Math.sin(a) * 2.8, 2.4, PICO_DESK[2] + Math.cos(a) * 2.8], l: [-0.05, 0.2, PICO_DESK[2] - 0.1] };
    }
    case "cuentas": {
      const s = startOf("cuentas");
      const k = io(t, s, 1.0);
      const k2 = io(t, T.para2 - 0.3, endOf("cuentas") - T.para2 + 0.3);
      const p = lerp3([1.2, 2.7, 8.2], [0.4, 2.5, 7.9], k);
      return { p: lerp3(p, [-0.2, 2.4, 8.0], k2), l: lerp3([0, 0.55, -0.6], [0, 0.5, -0.3], k2) };
    }
    case "flash": {
      const s = startOf("flash");
      const k = io(t, s, 1.0);
      const k2 = io(t, T.sacarle - 0.3, endOf("flash") - T.sacarle + 0.3);
      const p = lerp3([0.5, 1.5, 10.6], [0.9, PA[1] + 1.5, 7.4], k);
      return { p: lerp3(p, [0.5, PA[1] + 1.6, 7.8], k2), l: lerp3([0, 1.4, 0.8], [0.3, PA[1] + 0.45, PA[2]], k) };
    }
    case "otp": {
      const s = startOf("otp");
      const k = io(t, s, 0.9);
      const k2 = io(t, T.nadie - 0.3, endOf("otp") - T.nadie + 0.3);
      const p = lerp3([0.5, PA[1] + 1.6, 7.8], [0.3, PB[1] + 1.8, 7.2], k);
      return { p: lerp3(p, [-0.3, PB[1] + 1.9, 7.6], k2), l: lerp3([0.3, PA[1] + 0.45, PA[2]], [0.15, PB[1] + 0.6, PB[2]], k) };
    }
    case "misma": {
      const s = startOf("misma");
      const k = io(t, s, endOf("misma") - s);
      return { p: lerp3([0.8, 2.0, 8.6], [-0.4, 1.8, 7.6], k), l: [0, 1.6, 0] };
    }
    case "fin": {
      const s = startOf("fin");
      const k = io(t, s, DURATION - s);
      return { p: lerp3([0.6, 2.5, 8.6], [1.0, 2.7, 9.2], k), l: [0, 0.45, -0.4] };
    }
  }
};

const SHAKES = [T.entran, T.trampa, T.claves];
const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const c = camFor(t);
    const h = SHAKES.find((s) => t > s && t < s + 0.35);
    const sh = h !== undefined ? (1 - (t - h) / 0.35) * 0.05 : 0;
    cam.position.set(c.p[0] + Math.sin(t * 0.6) * 0.05 + Math.sin(t * 83) * sh, c.p[1] + Math.cos(t * 0.8) * 0.04 + Math.cos(t * 71) * sh, c.p[2]);
    cam.lookAt(c.l[0], c.l[1], c.l[2]);
    const pc = cam as THREE.PerspectiveCamera;
    pc.fov = c.fov ?? 41;
    pc.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------- mundo ----------
const World: React.FC<{ x: Texs }> = ({ x }) => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const L = x.lbl;
  const s0 = startOf(id);
  const e0 = endOf(id);
  // luz de estado: rojo en el giro malo, verde en la solución
  const redK = id === "flash" ? outc(t, T.sacarle - 0.2, 0.5) : id === "hook" ? outc(t, T.entran - 0.1, 0.3) * 0.7 : 0;
  const greenK = id === "otp" ? outc(t, T.memoria - 0.2, 0.5) : id === "cuentas" ? outc(t, T.tocas2, 0.4) * 0.6 : id === "fin" ? 0.5 : 0;
  const login =
    id === "hook"
      ? t < T.aun - 0.05
        ? x.login.robada
        : t < T.entran - 0.05
          ? x.login.llave
          : x.login.denegado
      : id === "pico"
        ? x.login.denegado
        : id === "cuentas"
          ? t < T.google1 - 0.05
            ? x.login.passkeys
            : t < T.github - 0.05
              ? x.login.passkeys2
              : t < T.para2 - 0.05
                ? x.login.passkeys3
                : t < T.tocas2 + 0.15
                  ? x.login.llave
                  : x.login.ok
        : id === "boot"
          ? x.drive
          : x.login.ok;
  const showDesk = !["dos", "cual", "dolar", "flash", "otp", "misma"].includes(id);
  const showLaptop = ["hook", "pico", "boot", "cuentas", "fin", "llave"].includes(id);
  return (
    <>
      <CamRig />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 9, 30]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 6]} intensity={1.35} color="#FFF1E0" />
      <pointLight position={[-4, 2.5, -3]} intensity={30} color="#4FD6E8" distance={20} />
      <pointLight position={[3, 3, 3]} intensity={6} color="#FFD9A8" distance={14} />
      {redK > 0.01 ? <pointLight position={[0, 3, 3]} intensity={18 * redK} color={RED} distance={12} /> : null}
      {greenK > 0.01 ? <pointLight position={[0, 3, 3]} intensity={14 * greenK} color={GREEN} distance={12} /> : null}

      {/* ciudad de noche detrás de la ventana */}
      <mesh position={[0, 5.5, -16]}>
        <planeGeometry args={[44, 22]} />
        <meshBasicMaterial map={x.sky} fog={false} toneMapped={false} color="#B8C4D0" />
      </mesh>
      {/* marco de ventana (siluetas) */}
      <mesh position={[0, 4.5, -8]}>
        <boxGeometry args={[0.25, 14, 0.25]} />
        <meshStandardMaterial color="#05080C" roughness={0.9} />
      </mesh>
      <mesh position={[0, 6.6, -8]}>
        <boxGeometry args={[30, 0.25, 0.25]} />
        <meshStandardMaterial color="#05080C" roughness={0.9} />
      </mesh>

      {showDesk ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[30, 20]} />
          <meshStandardMaterial map={x.desk} color="#9AA3AE" roughness={0.92} />
        </mesh>
      ) : null}

      {showLaptop ? (
        <group>
          <Laptop tex={login} glow={id === "llave" ? 0.5 : 0.92} />
          <Shadow x={x} pos={[0, 0.005, LAPTOP.pos[2]]} w={5.5} d={3.8} o={0.8} />
        </group>
      ) : null}

      {id === "hook" ? (
        <group>
          <Label tex={L.robada} w={1.55} at={[0.65, SC[1] + 0.82, SC[2] + 0.5]} anchor={[0.55, SC[1] + 0.1, SC[2] + 0.05]} o={1 - outc(t, T.aun - 0.25, 0.2)} />
          <Label tex={L.sinLlave} w={1.55} at={[0.65, SC[1] + 0.82, SC[2] + 0.5]} anchor={[0.55, SC[1] - 0.25, SC[2] + 0.05]} o={outc(t, T.entran, 0.4)} />
        </group>
      ) : null}

      {id === "pico" ? (
        (() => {
          const drop = outc(t, s0, 0.55);
          const y = PICO_DESK[1] + (1 - drop) * 1.2;
          const spin = (1 - drop) * 2.4;
          const tagK = back(t, T.cinco - 0.15, 0.4);
          const n = 5;
          return (
            <group>
              <Pico x={x} pos={[PICO_DESK[0], y, PICO_DESK[2]]} rot={[0, YAW + spin, 0]} s={PS} />
              <Shadow x={x} pos={[0, 0.006, PICO_DESK[2]]} w={1.8 * (0.5 + drop * 0.5)} d={1.0 * (0.5 + drop * 0.5)} o={0.85 * drop} />
              <Label tex={L.pico} w={0.9} at={[-0.05, 0.8, PICO_DESK[2] - 0.1]} anchor={onDesk([0.15, 0.1, 0])} o={outc(t, T.placa - 0.1, 0.4)} />
              {tagK > 0.01 ? (
                <group position={[0.55, 0.42 + Math.sin(t * 2) * 0.015, PICO_DESK[2] + 0.25]} rotation={[0, -0.2, -0.12 + Math.sin(t * 1.6) * 0.05]} scale={tagK}>
                  <mesh>
                    <planeGeometry args={[0.5, 0.25]} />
                    <meshBasicMaterial map={x.tags[n - 1]} transparent toneMapped={false} />
                  </mesh>
                </group>
              ) : null}
            </group>
          );
        })()
      ) : null}

      {id === "dos" || id === "cual" || id === "dolar" ? (
        (() => {
          const inA = back(t, s0, 0.5);
          const inB = back(t, s0 + 0.12, 0.5);
          const isCual = id === "cual";
          const isDos = id === "dos";
          const qk = isDos ? back(t, T.trampa - 0.1, 0.4) : 0;
          const dimA = id === "dolar" ? outc(t, T.dolar, 0.4) : 0;
          return (
            <group>
              <Pico x={x} p2={false} pos={PA} rot={[ROT_UP[0], ROT_UP[1] + Math.sin(t * 0.5) * 0.06, ROT_UP[2]]} s={0.85 * inA} dim={dimA} />
              <Pico x={x} p2 pos={PB} rot={[ROT_UP[0], ROT_UP[1] + Math.sin(t * 0.5 + 1) * 0.06, ROT_UP[2]]} s={0.85 * inB} glow={id === "dolar" ? outc(t, T.dolar, 0.4) : 0} />
              {isDos ? <Glow x={x} color={RED} pos={[0, 1.4, 0]} size={5} o={qk * 0.35} /> : null}
              {qk > 0.01 ? (
                <sprite position={[1.55, 1.45 + Math.sin(t * 3) * 0.05, 2.2]} scale={[2.0 * qk, 1.0 * qk, 1]}>
                  <spriteMaterial map={x.q} transparent depthTest={false} />
                </sprite>
              ) : null}
              {isCual || id === "dolar" ? (
                <group>
                  <Label tex={L.rp2040} w={2.0} at={[0.2, PA[1] + 0.82, PA[2] + 0.9]} anchor={[0.05, PA[1] + 0.12, PA[2] + 0.1]} o={isCual ? outc(t, s0 + 0.3, 0.6) : 0} />
                  <Label tex={L.rp2350} w={2.0} at={[0.2, PB[1] + 0.82, PB[2] + 0.9]} anchor={[0.05, PB[1] + 0.12, PB[2] + 0.1]} o={isCual ? outc(t, s0 + 0.7, 0.6) : 0} />
                </group>
              ) : null}
              {id === "dolar" ? (
                <group>
                  <mesh position={[-1.25, PA[1] + 0.05, PA[2] + 0.4]} rotation={[0, 0.2, 0.1]} scale={back(t, s0, 0.4)}>
                    <planeGeometry args={[0.9, 0.45]} />
                    <meshBasicMaterial map={x.tag4} transparent toneMapped={false} opacity={1 - dimA * 0.5} />
                  </mesh>
                  <mesh position={[-1.25, PB[1] + 0.05, PB[2] + 0.4]} rotation={[0, 0.2, -0.08]} scale={back(t, s0 + 0.1, 0.4)}>
                    <planeGeometry args={[0.9, 0.45]} />
                    <meshBasicMaterial map={x.tag5} transparent toneMapped={false} />
                  </mesh>
                  {(() => {
                    const k = back(t, T.dolar - 0.05, 0.45);
                    return k > 0.01 ? (
                      <sprite position={[-0.9, PB[1] - 0.75 + k * 0.2, PB[2] + 0.8]} scale={[1.3 * k, 0.65 * k, 1]}>
                        <spriteMaterial map={x.plus1} transparent depthTest={false} />
                      </sprite>
                    ) : null;
                  })()}
                </group>
              ) : null}
            </group>
          );
        })()
      ) : null}

      {id === "yubi" ? (
        (() => {
          const inK = back(t, s0, 0.55);
          const touch = t > T.tocas - 0.05 && t < T.tocas + 0.9 ? outc(t, T.tocas - 0.05, 0.8) : 0;
          const coinsK = outc(t, T.decenas - 0.2, 0.7);
          return (
            <group>
              <YubiKey x={x} pos={[0, 0.1 + (1 - inK) * 0.8, 1.1]} rot={[0, 0.5 - (1 - inK) * 1.2, 0]} touch={touch} />
              <Shadow x={x} pos={[0, 0.006, 1.1]} w={3.6} d={2.0} o={0.85 * inK} />
              {/* monedas que se apilan */}
              {Array.from({ length: 9 }).map((_, i) => {
                const k = clamp01(coinsK * 9 - i);
                return k > 0 ? (
                  <mesh key={i} position={[1.05, 0.04 + i * 0.075 + (1 - k) * 0.9, 1.75]} rotation={[0, i * 0.7, 0]}>
                    <cylinderGeometry args={[0.24, 0.24, 0.065, 36]} />
                    <meshStandardMaterial color="#D8A73C" metalness={0.85} roughness={0.3} />
                  </mesh>
                ) : null;
              })}
              <Label tex={L.yubikey} w={1.7} at={[0.75, 1.55, 1.6]} anchor={[-0.1, 0.2, 1.2]} o={outc(t, T.yubikey, 0.5) * (1 - outc(t, T.decenas - 0.4, 0.2))} />
              <Label tex={L.decenas} w={1.6} at={[1.0, 1.55, 1.8]} anchor={[1.05, 0.72, 1.75]} o={outc(t, T.decenas, 0.5)} />
            </group>
          );
        })()
      ) : null}

      {id === "fido" ? (
        (() => {
          const fly = io(t, T.raspberry - 0.25, 0.8);
          const pPos = lerp3([0, 1.6, 0.25], [0.05, 0.03, 1.6], fly);
          const pin = outc(t, T.raspberry - 0.3, 0.3);
          return (
            <group>
              {/* tableta vertical con la captura REAL del repositorio (entera) */}
              <group position={[0, 2.0, 0.0]} rotation={[-0.08, 0, 0]}>
                <mesh geometry={geo("g10", () => rbox(1.96, 2.36, 0.08, 0.08))} position={[0, 0, -0.05]}>
                  <meshStandardMaterial color="#1B1F25" metalness={0.5} roughness={0.35} />
                </mesh>
                <mesh>
                  <planeGeometry args={[1.8, 2.2]} />
                  <meshBasicMaterial map={x.cap} toneMapped={false} />
                </mesh>
              </group>
              {/* soporte */}
              <mesh position={[0, 0.4, -0.25]} rotation={[0.35, 0, 0]}>
                <boxGeometry args={[0.5, 0.9, 0.06]} />
                <meshStandardMaterial color="#20252C" metalness={0.5} roughness={0.4} />
              </mesh>
              <Shadow x={x} pos={[0, 0.006, -0.1]} w={3.2} d={1.6} o={0.7} />
              {pin > 0.01 ? <Pico x={x} pos={pPos} rot={[0.15 * (1 - fly), 0.5 + (1 - fly) * 1.2, 0]} s={0.55} glow={outc(t, T.mismo - 0.3, 0.4)} /> : null}
              {fly > 0.95 ? <Shadow x={x} pos={[0.05, 0.006, 1.6]} w={2.4} d={1.3} o={0.8} /> : null}
              <Label tex={L.fido} w={1.1} at={[0.6, 0.75, 1.9]} anchor={[0.1, 0.07, 1.6]} o={outc(t, T.mismo - 0.2, 0.5)} />
            </group>
          );
        })()
      ) : null}

      {id === "boot" || id === "llave" || id === "cuentas" || id === "fin" ? (
        (() => {
          const boot = id === "boot" ? (t > T.bootsel - 0.1 && t < T.arrastras ? outc(t, T.bootsel - 0.1, 0.15) : 0) : 0;
          const plug = id === "boot" ? outc(t, T.conectarla - 0.15, 0.45) : 1;
          const led = id === "llave" ? outc(t, T.ya, 0.3) : id === "boot" ? 0 : 1;
          const glow = id === "llave" ? outc(t, T.ya, 0.4) * (0.7 + 0.3 * Math.sin(t * 5)) : 0;
          const ring = id === "cuentas" && t > T.tocas2 - 0.1 ? clamp01((t - T.tocas2 + 0.1) / 0.8) : 0;
          const bootC = id === "cuentas" && t > T.tocas2 - 0.1 && t < T.tocas2 + 0.3 ? 1 : boot;
          return (
            <group>
              <Pico x={x} pos={PICO_DESK} rot={[0, YAW, 0]} s={PS} boot={bootC} plug={plug} led={led} glow={glow} ring={ring < 1 ? ring : 0} />
              <Shadow x={x} pos={[0, 0.006, PICO_DESK[2]]} w={1.8} d={1.0} o={0.85} />
              {id === "boot" ? (
                <group>
                  <Label tex={L.bootsel} w={0.32} at={[BOOT_W[0] + 0.2, BOOT_W[1] + 0.2, BOOT_W[2] + 0.05]} anchor={BOOT_W} o={win(t, T.bootsel - 0.1, T.arrastras - 0.3, 0.45)} />
                  {(() => {
                    // archivo que se arrastra a la unidad RPI-RP2 en la pantalla
                    const k = io(t, T.arrastras, T.archivo - T.arrastras + 0.45);
                    const o = outc(t, T.arrastras - 0.2, 0.2) * (1 - outc(t, T.archivo + 0.35, 0.2));
                    const p = lerp3([1.5, SC[1] + 0.5, SC[2] + 0.4], [-0.7, SC[1] + 0.05, SC[2] + 0.12], k);
                    return o > 0.01 ? (
                      <mesh position={V3(p)} rotation={[LAPTOP.tilt, 0, 0]} scale={1 - k * 0.35}>
                        <planeGeometry args={[1.0, 0.5]} />
                        <meshBasicMaterial map={x.file} transparent opacity={o} toneMapped={false} />
                      </mesh>
                    ) : null;
                  })()}
                </group>
              ) : null}
              {id === "llave" ? <Label tex={L.llave} w={0.8} at={[0.1, 0.62, PICO_DESK[2]]} anchor={onDesk([0.15, 0.12, 0])} o={outc(t, T.llave2 - 0.1, 0.5)} /> : null}
            </group>
          );
        })()
      ) : null}

      {id === "flash" || id === "otp" ? (
        (() => {
          const lift = id === "flash" ? io(t, s0 + 0.2, 0.7) : 0;
          const keys = id === "flash" ? outc(t, T.sacarle - 0.15, 0.9) : 0;
          const vault = id === "otp" ? back(t, T.memoria - 0.25, 0.55) : 0;
          const probeIn = id === "otp" ? (t < T.nadie - 0.1 ? 0 : t < T.nadie + 0.12 ? outc(t, T.nadie - 0.1, 0.22) : 1 - 0.25 * outc(t, T.nadie + 0.12, 0.3)) : 0;
          const liftB = id === "otp" ? io(t, s0 + 0.3, 0.6) * 0.5 : 0;
          return (
            <group>
              <Pico x={x} p2={false} pos={id === "otp" ? [PA[0], PA[1] + 3.2 * io(t, s0, 0.6), PA[2]] : PA} rot={ROT_UP} s={0.85} lift={lift} keys={keys} dim={id === "otp" ? outc(t, s0, 0.4) : 0} />
              <Pico x={x} p2 pos={PB} rot={ROT_UP} s={0.85} lift={liftB} vault={vault} probe={probeIn} dim={id === "flash" ? 0.6 : 0} />
              {id === "flash" ? <Label tex={L.flash} w={1.5} at={[0.75, PA[1] + 1.15, PA[2] + 0.7]} anchor={[0.6, PA[1] + 0.3, PA[2] + 0.25]} o={outc(t, T.sacarle - 0.1, 0.5)} /> : null}
              {id === "otp" ? <Label tex={L.otp} w={1.75} at={[0.55, PB[1] + 1.3, PB[2] + 0.9]} anchor={[0.15, PB[1] + 0.55, PB[2] + 0.4]} o={outc(t, T.memoria + 0.1, 0.5)} /> : null}
            </group>
          );
        })()
      ) : null}

      {id === "misma" ? (
        (() => {
          const cards = x.apps.map((tex, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const pos = [(col - 0.5) * 1.75, 2.75 - row * 1.1, 0];
            const k = back(t, s0 + i * 0.09, 0.45);
            return { tex, pos, k };
          });
          const linkK = outc(t, T.misma - 0.1, 0.6);
          const pts = cards.map((c) => new THREE.Vector3(c.pos[0] + (c.pos[0] > 0 ? -0.3 : 0.3), c.pos[1] - 0.18, 0.05));
          const order = [0, 1, 3, 2, 4, 5];
          const path = order.map((i) => pts[i]);
          const g = new THREE.BufferGeometry().setFromPoints(path.slice(0, Math.max(2, Math.ceil(linkK * path.length))));
          return (
            <group>
              {cards.map((c, i) => (
                <mesh key={i} position={V3(c.pos)} rotation={[0, Math.sin(t * 0.5 + i) * 0.06, 0]} scale={c.k}>
                  <planeGeometry args={[1.6, 1.0]} />
                  <meshBasicMaterial map={c.tex} transparent toneMapped={false} />
                </mesh>
              ))}
              {linkK > 0.01 ? (
                // @ts-ignore
                <line geometry={g} renderOrder={15}>
                  <lineBasicMaterial color={RED} transparent opacity={0.9} depthTest={false} />
                </line>
              ) : null}
              <Glow x={x} color={RED} pos={[0, 1.6, -0.5]} size={6} o={linkK * 0.25} />
              
            </group>
          );
        })()
      ) : null}
      {void e0}
    </>
  );
};

// ---------- subtítulos arriba, palabra a palabra, clave en caja de selección ----------
const KEY: Record<string, string> = {
  contrasena: RED, placa: ACC, trampa: RED, yubikey: AMBER, fido: ACC, bootsel: ACC, llave: ACC, tocas: ACC,
  cual: AMBER, claves: RED, leer: GREEN, dolar: GREEN, misma: RED,
};
const KEY_ONCE = new Set(["llave", "tocas", "contrasena"]); // solo la primera vez que suena en su frase clave
const chunks = (() => {
  const out: { w: string; start: number; end: number; key?: string }[][] = [];
  let cur: { w: string; start: number; end: number; key?: string }[] = [];
  const used = new Set<string>();
  timing.words.forEach((w) => {
    const nk = norm(w.w);
    let key = KEY[nk];
    if (key && KEY_ONCE.has(nk)) {
      if (used.has(nk)) key = undefined;
      used.add(nk);
    }
    if (cur.length && cur.map((x) => x.w).join(" ").length + w.w.length > 24) {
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
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.04 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.8) - 0.04);
  if (i < 0) return null;
  const c = chunks[i];
  return (
    <Abs style={{ top: 300, left: 80, width: 920, display: "flex", flexWrap: "wrap", justifyContent: "center", rowGap: 8, columnGap: 14 }}>
      {c.map((w, k) => {
        if (t < w.start - 0.03) return null;
        const curr = k === c.length - 1 || t < (c[k + 1]?.start ?? 1e9) - 0.03;
        const key = w.key;
        const txt = w.w.replace(/[,:;¿?¡!…"«»]+/g, "").replace(/\.+$/, "");
        const pop = 0.92 + 0.08 * ease(t, w.start - 0.05, 0.12);
        return (
          <span
            key={k}
            style={{
              position: "relative",
              fontFamily: SANS,
              fontWeight: curr || key ? 800 : 600,
              fontSize: 54,
              letterSpacing: -0.5,
              color: curr || key ? "#FFFFFF" : "rgba(225,232,242,0.6)",
              padding: key ? "0 10px" : 0,
              background: key ? `${key}2B` : "transparent",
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

const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.07,
        mixBlendMode: "overlay",
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 9}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
      }}
    />
  );
};

export const PicoLlaveScene: React.FC<{ still?: boolean }> = () => {
  const fonts = useFonts();
  const cap = useImg("picollave/github_pico_fido.png");
  const texs = useMemo(() => (fonts && cap ? buildTexs(cap) : null), [fonts, cap]);
  return texs ? (
    <ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ position: [0, 1, 6], fov: 41 }} style={{ position: "absolute", left: 0, top: 0 }}>
      <World x={texs} />
    </ThreeCanvas>
  ) : null;
};

export const PicoLlaveReel: React.FC = () => {
  const { t } = useT();
  const id = SCENES[sceneAt(t)].id;
  const flash = HARD_CUTS.reduce((acc, s) => Math.max(acc, 1 - Math.abs(t - s - 0.04) / 0.12), 0);
  const fadeOut = clamp01((DURATION - t) / 0.45);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <PicoLlaveScene />
      {/* viñeta + degradado arriba para los subtítulos */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,11,17,0.88) 0%, rgba(7,11,17,0) 24%, rgba(7,11,17,0) 70%, rgba(7,11,17,0.65) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <Grain />
      <Abs style={{ left: 40, top: 1480, fontFamily: SANS, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.42)" }}>
        {id === "fido" ? "github.com/polhenarejos/pico-fido" : "Ilustración"}
      </Abs>
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.1})`, pointerEvents: "none" }} /> : null}
      {fadeOut < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fadeOut})` }} /> : null}
      <Audio src={staticFile("mix/picollave.wav")} />
    </AbsoluteFill>
  );
};
