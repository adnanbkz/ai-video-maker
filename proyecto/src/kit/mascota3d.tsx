// Mascota del canal en 3D real (three.js dentro de Remotion con @remotion/three).
// Nudo turquesa de seis bucles + cara + brazos/guantes + piernas/zapatos, con contorno oscuro
// como la versión 2D. Todo se anima con el fotograma (nunca useFrame). Fondo transparente.
import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";

export const C3 = {
  ink: "#18222F",
  teal: "#14D3D6",
  tealDark: "#09B8CA",
  tealLight: "#35E5E4",
  cream: "#FFF9E6",
  mouth: "#4B2026",
  tongue: "#FF6F7D",
  mask: "#1E2430",
  lens: "#FFF9EB",
};

export type Gesto3D = "idle" | "wave" | "point" | "thumbs" | "stop" | "cheer" | "shield" | "explain";

export type Mascota3DProps = {
  gesto?: Gesto3D;
  /** apertura de la boca 0..1 (amplitud de voz del fotograma) */
  boca?: number;
  /** giro del cuerpo en Y (radianes) */
  giro?: number;
  /** fotograma local para las animaciones (por defecto el de la composición) */
  t?: number;
  /** escudo turquesa en la mano izquierda */
  escudo?: boolean;
  /** 0..1 aparición (escala con muelle) */
  entrada?: number;
  /** máscara de murciélago (oficial desde 2026-11-02; false = mascota antigua) */
  mascara?: boolean;
};

// ---------- geometría del nudo ----------
class KnotCurve extends THREE.Curve<THREE.Vector3> {
  getPoint(u: number, target = new THREE.Vector3()) {
    const t = u * Math.PI * 2;
    // epitrocoide de 6 bucles que se cruzan + ondulación en Z para el "por encima / por debajo"
    const R = 0.62, a = 0.5;
    const x = R * Math.cos(t) + a * Math.cos(-5 * t);
    const y = R * Math.sin(t) + a * Math.sin(-5 * t);
    const z = 0.2 * Math.sin(6 * t + Math.PI / 2);
    return target.set(x, y, z);
  }
}

const useMats = () =>
  useMemo(() => {
    const teal = new THREE.MeshPhysicalMaterial({
      color: C3.teal, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.4,
      sheenColor: new THREE.Color(C3.tealLight),
    });
    const face = new THREE.MeshPhysicalMaterial({ color: C3.tealLight, roughness: 0.3, clearcoat: 0.8 });
    const ink = new THREE.MeshBasicMaterial({ color: C3.ink, side: THREE.BackSide });
    const inkFront = new THREE.MeshStandardMaterial({ color: C3.ink, roughness: 0.5 });
    const cream = new THREE.MeshPhysicalMaterial({ color: C3.cream, roughness: 0.45, clearcoat: 0.4 });
    const white = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.2 });
    const black = new THREE.MeshStandardMaterial({ color: "#0b0f16", roughness: 0.15 });
    const mouth = new THREE.MeshStandardMaterial({ color: C3.mouth, roughness: 0.6 });
    const tongue = new THREE.MeshStandardMaterial({ color: C3.tongue, roughness: 0.6 });
    const shield = new THREE.MeshPhysicalMaterial({ color: C3.tealDark, roughness: 0.25, clearcoat: 1, metalness: 0.2 });
    const mask = new THREE.MeshPhysicalMaterial({ color: C3.mask, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.2 });
    const lens = new THREE.MeshStandardMaterial({ color: C3.lens, roughness: 0.25, emissive: "#fff3d0", emissiveIntensity: 0.15 });
    return { teal, face, ink, inkFront, cream, white, black, mouth, tongue, shield, mask, lens };
  }, []);

const Outlined: React.FC<{ geo: THREE.BufferGeometry; outline: THREE.BufferGeometry; mat: THREE.Material; ink: THREE.Material }> = ({ geo, outline, mat, ink }) => (
  <group>
    <mesh geometry={outline} material={ink} />
    <mesh geometry={geo} material={mat} />
  </group>
);

// tubo entre puntos (brazo/pierna)
const Limb: React.FC<{ pts: THREE.Vector3[]; r: number; mat: THREE.Material }> = ({ pts, r, mat }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 10, false), [pts, r]);
  return (
    <group>
      <mesh geometry={geo} material={mat} />
      {[pts[0], pts[pts.length - 1]].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[r, 12, 12]} />
          <primitive object={mat} attach="material" />
        </mesh>
      ))}
    </group>
  );
};

// guante de dibujo: palma + 4 dedos + pulgar. pose: abierta, puño (pulgar arriba), señalar
const Glove: React.FC<{ pos: THREE.Vector3; rot: [number, number, number]; pose: "open" | "thumb" | "point"; mats: ReturnType<typeof useMats>; mirror?: boolean }> = ({ pos, rot, pose, mats, mirror }) => {
  const s = mirror ? -1 : 1;
  const fingers = [-0.09, -0.03, 0.03, 0.09];
  const fingerLen = (i: number) => (pose === "open" ? 0.17 : pose === "point" ? (i === 1 ? 0.2 : 0.06) : 0.06);
  return (
    <group position={pos} rotation={rot} scale={[s, 1, 1]}>
      {/* contorno */}
      <mesh scale={[1.12, 1.12, 1.12]} material={mats.ink}>
        <sphereGeometry args={[0.13, 16, 16]} />
      </mesh>
      <mesh material={mats.cream} scale={[1, 0.95, 0.75]}>
        <sphereGeometry args={[0.13, 20, 20]} />
      </mesh>
      {fingers.map((x, i) => {
        const L = fingerLen(i);
        return (
          <group key={i} position={[x, 0.08, 0]}>
            <mesh position={[0, L / 2, 0]} material={mats.ink} scale={[1.25, 1.08, 1.25]}>
              <capsuleGeometry args={[0.035, L, 4, 8]} />
            </mesh>
            <mesh position={[0, L / 2, 0]} material={mats.cream}>
              <capsuleGeometry args={[0.035, L, 4, 8]} />
            </mesh>
          </group>
        );
      })}
      {/* pulgar */}
      <group position={[-0.12, 0.0, 0.02]} rotation={[0, 0, pose === "thumb" ? 0 : 0.9]}>
        <mesh position={[0, pose === "thumb" ? 0.14 : 0.07, 0]} material={mats.ink} scale={[1.25, 1.08, 1.25]}>
          <capsuleGeometry args={[0.04, pose === "thumb" ? 0.16 : 0.1, 4, 8]} />
        </mesh>
        <mesh position={[0, pose === "thumb" ? 0.14 : 0.07, 0]} material={mats.cream}>
          <capsuleGeometry args={[0.04, pose === "thumb" ? 0.16 : 0.1, 4, 8]} />
        </mesh>
      </group>
      {/* puño del guante */}
      <mesh position={[0, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.cream}>
        <torusGeometry args={[0.1, 0.035, 10, 20]} />
      </mesh>
    </group>
  );
};

const Shield: React.FC<{ mats: ReturnType<typeof useMats> }> = ({ mats }) => {
  const { geo, out, check } = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.42);
    sh.quadraticCurveTo(0.2, 0.36, 0.36, 0.36);
    sh.lineTo(0.34, 0.0);
    sh.quadraticCurveTo(0.3, -0.3, 0, -0.46);
    sh.quadraticCurveTo(-0.3, -0.3, -0.34, 0.0);
    sh.lineTo(-0.36, 0.36);
    sh.quadraticCurveTo(-0.2, 0.36, 0, 0.42);
    const ex = { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4 };
    const geo = new THREE.ExtrudeGeometry(sh, ex);
    geo.center();
    const out = geo.clone();
    out.scale(1.08, 1.08, 1.3);
    const ck = new THREE.Shape();
    ck.moveTo(-0.16, 0.0); ck.lineTo(-0.05, -0.12); ck.lineTo(0.18, 0.15); ck.lineTo(0.13, 0.2);
    ck.lineTo(-0.05, -0.02); ck.lineTo(-0.11, 0.06); ck.lineTo(-0.16, 0.0);
    const check = new THREE.ExtrudeGeometry(ck, { depth: 0.04, bevelEnabled: false });
    return { geo, out, check };
  }, []);
  return (
    <group>
      <mesh geometry={out} material={mats.ink} />
      <mesh geometry={geo} material={mats.shield} />
      <mesh geometry={check} material={mats.white} position={[0, 0, 0.09]} />
    </group>
  );
};

// posiciones de las manos por gesto (en coordenadas del cuerpo; hombros en ±0.95, -0.05)
const handFor = (g: Gesto3D, side: "L" | "R", f: number) => {
  const w = Math.sin(f / 4);
  const sway = Math.sin(f / 18) * 0.04;
  const rest = side === "L" ? new THREE.Vector3(-1.45, -0.55 + sway, 0.1) : new THREE.Vector3(1.45, -0.55 - sway, 0.1);
  let pose: "open" | "thumb" | "point" = "open";
  let rot: [number, number, number] = [0, 0, side === "L" ? 0.5 : -0.5];
  let p = rest;
  if (side === "R") {
    if (g === "wave" || g === "cheer") { p = new THREE.Vector3(1.55, 0.75, 0.15); rot = [0, 0, -0.25 + w * 0.35]; }
    if (g === "point") { p = new THREE.Vector3(1.75, 0.15, 0.25); rot = [0, 0, -1.4]; pose = "point"; }
    if (g === "thumbs") { p = new THREE.Vector3(1.5, 0.2, 0.3); rot = [0, 0, 0.05]; pose = "thumb"; }
    if (g === "stop") { p = new THREE.Vector3(1.3, 0.35, 0.55); rot = [0.2, 0, 0]; }
    if (g === "explain") { p = new THREE.Vector3(1.5, -0.1 + Math.sin(f / 7) * 0.12, 0.35); rot = [0, 0, -0.6 + Math.sin(f / 7) * 0.2]; }
  } else {
    if (g === "cheer") { p = new THREE.Vector3(-1.55, 0.75, 0.15); rot = [0, 0, 0.25 - w * 0.35]; }
    if (g === "shield") { p = new THREE.Vector3(-1.2, -0.2, 0.6); rot = [0, 0, 0.3]; }
    if (g === "explain") { p = new THREE.Vector3(-1.5, -0.2 + Math.cos(f / 8) * 0.1, 0.3); rot = [0, 0, 0.6]; }
  }
  return { p, rot, pose };
};

export const Mascota3DModel: React.FC<Mascota3DProps & { f: number }> = ({ gesto = "idle", boca = 0, giro = 0, escudo, f, entrada = 1, mascara = true }) => {
  const mats = useMats();
  const { knot, knotOut } = useMemo(() => {
    const c = new KnotCurve();
    return {
      knot: new THREE.TubeGeometry(c, 360, 0.2, 20, true),
      knotOut: new THREE.TubeGeometry(c, 360, 0.235, 20, true),
    };
  }, []);
  const outlineMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C3.ink, side: THREE.BackSide }), []);
  mats.ink = outlineMat;

  const bob = Math.sin(f / 9) * 0.05;
  const blink = f % 96 > 90 ? 0.12 : 1;
  const open = Math.min(1, Math.max(0.15, boca));
  const L = handFor(gesto === "shield" || escudo ? (gesto === "shield" ? "shield" : gesto) : gesto, "L", f);
  const R = handFor(gesto, "R", f);
  const lp = escudo && gesto !== "cheer" ? new THREE.Vector3(-1.15, -0.25, 0.65) : L.p;

  return (
    <group scale={entrada} position={[0, bob + 0.42, 0]} rotation={[0, giro + Math.sin(f / 40) * 0.12, 0]}>
      {/* piernas y zapatos */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Limb pts={[new THREE.Vector3(0.35 * s, -1.0, -0.05), new THREE.Vector3(0.42 * s, -1.45, 0), new THREE.Vector3(0.45 * s, -1.85, 0.05)]} r={0.055} mat={mats.inkFront} />
          <group position={[0.5 * s, -1.95, 0.15]}>
            <mesh scale={[1.08, 1.1, 1.08]} material={mats.ink}>
              <sphereGeometry args={[0.2, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh scale={[1.25, 0.75, 1.4]} material={mats.cream}>
              <sphereGeometry args={[0.18, 20, 16]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* brazos */}
      <Limb pts={[new THREE.Vector3(-0.9, -0.1, 0), new THREE.Vector3((-0.9 + lp.x) / 2 - 0.1, (lp.y - 0.1) / 2 - 0.1, lp.z / 2), lp]} r={0.055} mat={mats.inkFront} />
      <Limb pts={[new THREE.Vector3(0.9, -0.1, 0), new THREE.Vector3((0.9 + R.p.x) / 2 + 0.1, (R.p.y - 0.1) / 2 - 0.1, R.p.z / 2), R.p]} r={0.055} mat={mats.inkFront} />

      {/* nudo */}
      <group rotation={[0, 0, f / 160]}>
        <Outlined geo={knot} outline={knotOut} mat={mats.teal} ink={outlineMat} />
      </group>
      {/* cara */}
      <group position={[0, 0.02, 0.3]}>
        <mesh scale={[0.6, 0.56, 0.3]} material={outlineMat}>
          <sphereGeometry args={[1.07, 32, 32]} />
        </mesh>
        <mesh scale={[0.6, 0.56, 0.3]} material={mats.face}>
          <sphereGeometry args={[1, 32, 32]} />
        </mesh>
        {mascara && (
          <>
            {/* capucha: casquete de la cara (de arriba hasta bajo los ojos) con contorno */}
            <mesh scale={[0.6, 0.56, 0.3]} material={outlineMat}>
              <sphereGeometry args={[1.1, 32, 32, 0, Math.PI * 2, 0, 1.68]} />
            </mesh>
            <mesh scale={[0.6, 0.56, 0.3]} material={mats.mask}>
              <sphereGeometry args={[1.04, 32, 32, 0, Math.PI * 2, 0, 1.68]} />
            </mesh>
            {/* orejas puntiagudas */}
            {[-1, 1].map((s) => (
              <group key={`o${s}`} position={[0.33 * s, 0.6, 0.12]} rotation={[0, 0, -0.18 * s]}>
                <mesh scale={[1.18, 1.1, 1.18]} material={outlineMat}><coneGeometry args={[0.13, 0.36, 4]} /></mesh>
                <mesh material={mats.mask}><coneGeometry args={[0.13, 0.36, 4]} /></mesh>
              </group>
            ))}
            {/* lentes blancas inclinadas (parpadean) */}
            {[-1, 1].map((s) => (
              <group key={`l${s}`} position={[0.2 * s, 0.12, 0.29]} rotation={[0, 0.25 * s, 0.42 * s]} scale={[1, blink, 1]}>
                <mesh scale={[0.15, 0.075, 0.04]} material={outlineMat}><sphereGeometry args={[1.18, 20, 20]} /></mesh>
                <mesh scale={[0.15, 0.075, 0.04]} material={mats.lens}><sphereGeometry args={[1, 20, 20]} /></mesh>
              </group>
            ))}
          </>
        )}
        {!mascara && [-1, 1].map((s) => (
          <group key={s} position={[0.2 * s, 0.13, 0.27]} scale={[1, blink, 1]}>
            <mesh scale={[0.11, 0.15, 0.05]} material={outlineMat}><sphereGeometry args={[1.12, 20, 20]} /></mesh>
            <mesh scale={[0.11, 0.15, 0.05]} material={mats.white}><sphereGeometry args={[1, 20, 20]} /></mesh>
            <mesh position={[0.015, -0.01, 0.04]} scale={[0.065, 0.1, 0.03]} material={mats.black}><sphereGeometry args={[1, 16, 16]} /></mesh>
            <mesh position={[0.04, 0.04, 0.07]} scale={0.022} material={mats.white}><sphereGeometry args={[1, 10, 10]} /></mesh>
          </group>
        ))}
        {/* boca: media elipse que se abre con la voz */}
        <group position={[0, -0.16, 0.27]} scale={[1, 0.35 + open * 0.75, 1]}>
          <mesh rotation={[0, 0, Math.PI]} scale={[0.17, 0.17, 0.05]} material={mats.mouth}>
            <circleGeometry args={[1, 32, 0, Math.PI]} />
          </mesh>
          <mesh position={[0, -0.11, 0.003]} scale={[0.09, 0.05, 1]} material={mats.tongue}>
            <circleGeometry args={[1, 24]} />
          </mesh>
        </group>
      </group>

      {/* manos */}
      <Glove pos={lp} rot={L.rot} pose={L.pose} mats={mats} mirror />
      <Glove pos={R.p} rot={R.rot} pose={R.pose} mats={mats} />
      {escudo && (
        <group position={[lp.x + 0.15, lp.y + 0.05, lp.z + 0.2]} rotation={[0, 0.35, 0]} scale={1.15}>
          <Shield mats={mats} />
        </group>
      )}
    </group>
  );
};

/** Lienzo 3D transparente con la mascota. Colócalo con position absolute donde haga falta. */
export const Mascota3D: React.FC<Mascota3DProps & { width: number; height: number; style?: React.CSSProperties }> = ({ width, height, style, t, ...p }) => {
  const frame = useCurrentFrame();
  const f = t ?? frame;
  return (
    <ThreeCanvas
      width={width}
      height={height}
      style={style}
      gl={{ alpha: true, antialias: true }}
      camera={{ fov: 30, position: [0, 0, 8.6] }}
    >
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#fff2d6", "#203040", 0.6]} />
      <directionalLight position={[-3, 4, 6]} intensity={1.6} color="#fff4e0" />
      <directionalLight position={[4, 1, -3]} intensity={1.2} color="#7ff6ff" />
      <pointLight position={[0, -2, 4]} intensity={6} distance={10} color="#ffd9a0" />
      <Mascota3DModel {...p} f={f} />
    </ThreeCanvas>
  );
};

/** Composición de prueba: 5 s pasando por los gestos. */
export const Mascota3DTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gestos: Gesto3D[] = ["wave", "explain", "point", "thumbs", "stop", "shield"];
  const g = gestos[Math.min(gestos.length - 1, Math.floor(frame / (fps * 0.85)))];
  const boca = Math.abs(Math.sin(frame / 2.3)) * (Math.sin(frame / 11) > -0.3 ? 1 : 0.1);
  const entrada = Math.min(1, frame / 8) ** 0.5;
  return (
    <div style={{ width: 1080, height: 1920, background: "radial-gradient(circle at 50% 40%, #233046, #06070B)" }}>
      <Mascota3D width={1080} height={1920} gesto={g} boca={boca} escudo={g === "shield"} entrada={entrada} />
    </div>
  );
};
