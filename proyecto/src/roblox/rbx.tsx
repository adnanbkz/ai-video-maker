// Kit "oficina estilo Roblox" (2026-11-12): avatares R6 (cabeza cilíndrica con cara pegada, torso y extremidades
// de bloque), suelo de tacos, colores saturados de día y pantallas con textura de canvas.
// Referencia de estilo: short BGyMs0UK5Og. Todo se anima con props (nunca useFrame).
import React, { useMemo } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

// ---------- materiales ----------
const matCache = new Map<string, THREE.Material>();
export const M = (color: string, emissive = 0, rough = 0.6) => {
  const k = `${color}|${emissive}|${rough}`;
  if (!matCache.has(k)) {
    matCache.set(
      k,
      new THREE.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: 0,
        emissive: emissive ? new THREE.Color(color) : new THREE.Color("#000"),
        emissiveIntensity: emissive,
      }),
    );
  }
  return matCache.get(k)!;
};

export const B: React.FC<{ p?: V3; s: V3; c: string | THREE.Material; r?: V3; e?: number; shadow?: boolean }> = ({
  p = [0, 0, 0], s, c, r, e = 0, shadow = true,
}) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={typeof c === "string" ? M(c, e) : c}>
    <boxGeometry args={s} />
  </mesh>
);

// ---------- texturas de canvas ----------
const texCache = new Map<string, THREE.CanvasTexture>();
export const canTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  if (!texCache.has(key)) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d")!;
    draw(g);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    texCache.set(key, t);
  }
  return texCache.get(key)!;
};
const basicCache = new Map<string, THREE.Material>();
export const texMat = (key: string, tex: THREE.Texture, glow = 0, transparent = false) => {
  if (!basicCache.has(key)) {
    basicCache.set(
      key,
      glow
        ? new THREE.MeshBasicMaterial({ map: tex, transparent, toneMapped: false })
        : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, transparent }),
    );
  }
  return basicCache.get(key)!;
};

export const rrect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

// suelo de tacos (baseplate)
export const studTex = (color: string, key = "stud") =>
  canTex(`${key}-${color}`, 128, 128, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 128);
    for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96]]) {
      g.fillStyle = "rgba(0,0,0,0.16)";
      g.beginPath();
      g.arc(x + 3, y + 4, 19, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.22)";
      g.beginPath();
      g.arc(x - 1, y - 1, 18, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = color;
      g.beginPath();
      g.arc(x, y, 15, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "rgba(0,0,0,0.08)";
    g.lineWidth = 2;
    g.strokeRect(0, 0, 128, 128);
  }, [1, 1]);

// ---------- caras (calcomanía clásica) ----------
export type Face = "smile" | "grin" | "xd" | "shock" | "nervous" | "determined" | "evil" | "deadpan" | "sad" | "cool";

const faceTex = (face: Face, mouth: number, blink: boolean) => {
  const mq = Math.max(0, Math.min(2, Math.round(mouth * 2)));
  return canTex(`face-${face}-${mq}-${blink}`, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#111";
    g.strokeStyle = "#111";
    g.lineCap = "round";
    const eye = (x: number, y: number, rx = 13, ry = 24) => {
      if (blink) {
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(x - 14, y + 4);
        g.lineTo(x + 14, y + 4);
        g.stroke();
        return;
      }
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.ellipse(x - rx * 0.3, y - ry * 0.4, rx * 0.35, ry * 0.25, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#111";
    };
    const openMouth = (cx: number, cy: number, w: number, h: number) => {
      g.fillStyle = "#111";
      g.beginPath();
      g.ellipse(cx, cy, w, h, 0, 0, Math.PI);
      g.fill();
      if (h > 18) {
        g.fillStyle = "#e05a6a";
        g.beginPath();
        g.ellipse(cx, cy + h * 0.62, w * 0.55, h * 0.3, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#fff";
      g.fillRect(cx - w * 0.7, cy, w * 1.4, Math.min(10, h * 0.25));
      g.fillStyle = "#111";
    };
    const smileArc = (w: number, y: number, depth: number, lw = 9) => {
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(128 - w, y);
      g.quadraticCurveTo(128, y + depth, 128 + w, y);
      g.stroke();
    };
    const talkOpen = mq === 0 ? 0 : mq === 1 ? 14 : 28;
    switch (face) {
      case "smile":
      case "cool":
        eye(96, 100);
        eye(160, 100);
        if (talkOpen) openMouth(128, 160, 40, talkOpen + 6);
        else smileArc(44, 158, 34);
        break;
      case "grin":
        eye(96, 98);
        eye(160, 98);
        openMouth(128, 152, 54, 34 + talkOpen * 0.4);
        break;
      case "xd":
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(80, 82); g.lineTo(108, 100); g.lineTo(80, 118);
        g.moveTo(176, 82); g.lineTo(148, 100); g.lineTo(176, 118);
        g.stroke();
        openMouth(128, 146, 58, 44);
        break;
      case "shock":
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(76, 60); g.lineTo(110, 52);
        g.moveTo(146, 52); g.lineTo(180, 60);
        g.stroke();
        eye(96, 100, 17, 27);
        eye(160, 100, 17, 27);
        g.beginPath();
        g.ellipse(128, 172, 20, 24 + talkOpen * 0.4, 0, 0, Math.PI * 2);
        g.fill();
        break;
      case "nervous":
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(78, 70); g.lineTo(108, 62);
        g.moveTo(148, 62); g.lineTo(178, 70);
        g.stroke();
        eye(96, 102, 12, 20);
        eye(160, 102, 12, 20);
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(92, 166);
        for (let i = 0; i <= 6; i++) g.lineTo(92 + i * 12, 166 + (i % 2 ? -8 : 0) + (talkOpen ? (i % 2 ? -4 : 6) : 0));
        g.stroke();
        // gota de sudor
        g.fillStyle = "#6cc8ff";
        g.beginPath();
        g.moveTo(206, 66);
        g.quadraticCurveTo(222, 96, 206, 104);
        g.quadraticCurveTo(190, 96, 206, 66);
        g.fill();
        g.fillStyle = "#111";
        break;
      case "determined":
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(74, 66); g.lineTo(112, 82);
        g.moveTo(144, 82); g.lineTo(182, 66);
        g.stroke();
        eye(98, 106, 12, 18);
        eye(158, 106, 12, 18);
        if (talkOpen) openMouth(128, 162, 32, talkOpen);
        else {
          g.lineWidth = 9;
          g.beginPath();
          g.moveTo(102, 166); g.lineTo(154, 162);
          g.stroke();
        }
        break;
      case "evil":
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(70, 70); g.lineTo(114, 90);
        g.moveTo(142, 90); g.lineTo(186, 70);
        g.stroke();
        g.fillStyle = "#c81e2a";
        g.beginPath(); g.ellipse(98, 108, 14, 9, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(158, 108, 14, 9, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#111";
        g.beginPath();
        g.moveTo(70, 140);
        g.quadraticCurveTo(128, 210 + talkOpen * 0.5, 186, 140);
        g.quadraticCurveTo(128, 170, 70, 140);
        g.fill();
        g.fillStyle = "#fff";
        for (let i = 0; i < 6; i++) {
          const x = 86 + i * 16;
          g.beginPath(); g.moveTo(x, 150 + (i === 0 || i === 5 ? -4 : 0)); g.lineTo(x + 8, 168); g.lineTo(x + 16, 152); g.fill();
        }
        g.fillStyle = "#111";
        break;
      case "deadpan":
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(80, 96); g.lineTo(114, 96);
        g.moveTo(142, 96); g.lineTo(176, 96);
        g.stroke();
        g.beginPath(); g.ellipse(97, 108, 12, 10, 0, 0, Math.PI); g.fill();
        g.beginPath(); g.ellipse(159, 108, 12, 10, 0, 0, Math.PI); g.fill();
        if (talkOpen) openMouth(128, 162, 26, talkOpen * 0.7);
        else {
          g.lineWidth = 8;
          g.beginPath(); g.moveTo(106, 166); g.lineTo(150, 166); g.stroke();
        }
        break;
      case "sad":
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(80, 76); g.lineTo(110, 66);
        g.moveTo(146, 66); g.lineTo(176, 76);
        g.stroke();
        eye(96, 104, 12, 20);
        eye(160, 104, 12, 20);
        if (talkOpen) openMouth(128, 164, 28, talkOpen * 0.8);
        else smileArc(34, 176, -24, 8);
        break;
    }
  });
};

// ---------- avatar R6 ----------
export type Look = {
  skin: string;
  shirt: string; // torso y brazos
  pants: string;
  shoes?: string;
  design?: "suit" | "hoodie" | "hacker" | "plain";
  logo?: string; // color del logo del hoodie
  hair?: "slick" | "pony" | "none" | "bacon";
  hairC?: string;
  hood?: boolean;
  shades?: boolean;
  headset?: boolean;
};

export type Pose = {
  walk?: number; // fase
  walkAmp?: number;
  sit?: number; // 0..1
  armL?: V3;
  armR?: V3;
  head?: V3;
  body?: V3;
  face?: Face;
  mouth?: number;
  blink?: boolean;
  lift?: number; // salto/rebote
};

const S = 0.36; // 1 stud

const torsoTex = (look: Look) =>
  canTex(`torso-${look.design}-${look.shirt}-${look.logo}`, 256, 256, (g) => {
    g.fillStyle = look.shirt;
    g.fillRect(0, 0, 256, 256);
    if (look.design === "suit") {
      g.fillStyle = "#f4f4f4";
      g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 150); g.lineTo(172, 0); g.fill();
      g.fillStyle = "#d42a2a";
      g.beginPath(); g.moveTo(116, 10); g.lineTo(140, 10); g.lineTo(146, 120); g.lineTo(128, 146); g.lineTo(110, 120); g.fill();
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(40, 170, 50, 8);
      g.fillStyle = "#e8e8e8";
      g.fillRect(186, 40, 30, 16);
    } else if (look.design === "hoodie" || look.design === "hacker") {
      g.fillStyle = "rgba(0,0,0,0.18)";
      g.fillRect(56, 170, 144, 60);
      g.strokeStyle = "rgba(255,255,255,0.75)";
      g.lineWidth = 6;
      g.beginPath(); g.moveTo(106, 0); g.lineTo(100, 70); g.moveTo(150, 0); g.lineTo(156, 70); g.stroke();
      if (look.design === "hoodie") {
        // escudo
        g.fillStyle = look.logo ?? "#14D3D6";
        g.beginPath();
        g.moveTo(128, 78); g.lineTo(168, 92); g.quadraticCurveTo(166, 140, 128, 160); g.quadraticCurveTo(90, 140, 88, 92); g.closePath();
        g.fill();
        g.strokeStyle = "#fff";
        g.lineWidth = 8;
        g.beginPath(); g.moveTo(110, 118); g.lineTo(124, 132); g.lineTo(148, 104); g.stroke();
      } else {
        // calavera de bloques en verde
        g.fillStyle = "#39ff7a";
        g.fillRect(100, 84, 56, 44);
        g.fillRect(110, 128, 36, 16);
        g.fillStyle = look.shirt;
        g.fillRect(108, 96, 14, 14);
        g.fillRect(134, 96, 14, 14);
        g.fillRect(120, 132, 4, 12);
        g.fillRect(132, 132, 4, 12);
      }
    }
  });

export const Avatar: React.FC<{ look: Look; pose?: Pose; p?: V3; ry?: number; scale?: number; holding?: "phone" | "laptop" | null; children?: React.ReactNode }> = ({
  look, pose = {}, p = [0, 0, 0], ry = 0, scale = 1, holding = null, children,
}) => {
  const { walk = 0, walkAmp = 0, sit = 0, armL = [0, 0, 0], armR = [0, 0, 0], head = [0, 0, 0], body = [0, 0, 0], face = "smile", mouth = 0, blink = false, lift = 0 } = pose;
  const sw = Math.sin(walk) * walkAmp;
  const faceMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: faceTex(face, mouth, blink), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    [face, mouth, blink],
  );
  const tMat = useMemo(() => new THREE.MeshStandardMaterial({ map: torsoTex(look), roughness: 0.6 }), [look]);
  const shirt = M(look.shirt);
  const torsoMats = useMemo(() => [shirt, shirt, shirt, shirt, tMat, shirt], [shirt, tMat]);
  const hipY = 2 * S - 0.9 * S * sit;
  const legRot = (-Math.PI / 2) * sit;
  const hairC = look.hairC ?? "#4a2e1a";
  const hr = 0.6 * S; // radio de la cabeza
  return (
    <group position={[p[0], p[1] + lift, p[2]]} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, hipY + Math.abs(Math.sin(walk)) * 0.04 * walkAmp, 0]} rotation={body}>
        {/* piernas */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.5 * S * s, 0, 0]} rotation={[legRot + (s > 0 ? sw : -sw), 0, 0]}>
            <B p={[0, -S, 0]} s={[S * 0.98, 2 * S, S]} c={look.pants} />
            <B p={[0, -1.9 * S, 0.04]} s={[S, 0.2 * S, S * 1.15]} c={look.shoes ?? "#f2f2f2"} />
          </group>
        ))}
        {/* torso */}
        <mesh position={[0, S, 0]} castShadow receiveShadow material={torsoMats}>
          <boxGeometry args={[2 * S, 2 * S, S]} />
        </mesh>
        {/* brazos (pivote en el hombro) */}
        {[
          { s: -1, r: armL },
          { s: 1, r: armR },
        ].map(({ s, r }) => (
          <group key={s} position={[1.5 * S * s, 1.8 * S, 0]} rotation={[r[0] + (s > 0 ? -sw : sw) * 0.9, r[1], r[2]]}>
            <B p={[0, -0.8 * S, 0]} s={[S * 0.98, 2 * S, S]} c={look.shirt} />
            <B p={[0, -1.75 * S, 0]} s={[S * 0.99, 0.45 * S, S * 1.01]} c={look.skin} />
            {s > 0 && holding === "phone" && <B p={[0, -1.95 * S, 0.22]} s={[0.12, 0.22, 0.03]} c="#16181d" />}
          </group>
        ))}
        {holding === "laptop" && (
          <group position={[0, 1.0 * S, 0.5]} rotation={[0.15, 0, 0]}>
            <B s={[0.62, 0.035, 0.42]} c="#9aa3b2" />
            <group position={[0, 0.02, 0.2]} rotation={[1.2, 0, 0]}>
              <B p={[0, 0, -0.2]} s={[0.62, 0.03, 0.42]} c="#7d8593" />
            </group>
          </group>
        )}
        {/* cabeza */}
        <group position={[0, 2 * S + 0.62 * S, 0]} rotation={head}>
          <mesh castShadow material={M(look.skin, 0, 0.55)}>
            <cylinderGeometry args={[hr, hr, 1.15 * S, 32]} />
          </mesh>
          {/* bordes redondeados */}
          {[1, -1].map((s) => (
            <mesh key={s} position={[0, s * 0.575 * S, 0]} scale={[1, 0.18, 1]} material={M(look.skin, 0, 0.55)}>
              <sphereGeometry args={[hr * 0.97, 24, 10]} />
            </mesh>
          ))}
          <mesh position={[0, -0.02, hr + 0.004]} material={faceMat}>
            <planeGeometry args={[hr * 1.75, hr * 1.75]} />
          </mesh>
          {/* pelo y accesorios */}
          {look.hair === "slick" && (
            <>
              <B p={[0, 0.27, -0.02]} s={[2 * hr + 0.04, 0.12, 2 * hr + 0.02]} c={hairC} />
              <B p={[0, 0.16, -hr + 0.02]} s={[2 * hr + 0.04, 0.24, 0.08]} c={hairC} />
              <B p={[0.06, 0.32, hr * 0.5]} s={[2 * hr * 0.7, 0.08, hr * 0.7]} r={[0.3, 0, 0]} c={hairC} />
            </>
          )}
          {look.hair === "pony" && (
            <>
              <B p={[0, 0.27, -0.02]} s={[2 * hr + 0.05, 0.13, 2 * hr + 0.04]} c={hairC} />
              <B p={[0, 0.06, -hr - 0.02]} s={[2 * hr + 0.05, 0.42, 0.09]} c={hairC} />
              {[-1, 1].map((s) => (
                <B key={s} p={[s * (hr + 0.015), 0.06, -0.04]} s={[0.05, 0.38, hr * 1.5]} c={hairC} />
              ))}
              <group position={[0, 0.2, -hr - 0.1]} rotation={[-0.5, 0, 0]}>
                <B p={[0, -0.22, 0]} s={[0.13, 0.42, 0.13]} c={hairC} />
              </group>
            </>
          )}
          {look.hair === "bacon" && (
            <>
              <B p={[0, 0.28, 0]} s={[2 * hr + 0.04, 0.12, 2 * hr + 0.02]} c={hairC} />
              {[-0.12, 0, 0.12].map((x, i) => (
                <B key={i} p={[x, 0.36, 0.05]} s={[0.1, 0.1, 0.22]} r={[0, 0, (i - 1) * 0.3]} c={hairC} />
              ))}
            </>
          )}
          {look.hood && (
            <>
              <B p={[0, 0.3, -0.03]} s={[2 * hr + 0.1, 0.12, 2 * hr + 0.08]} c={look.shirt} />
              <B p={[0, 0.0, -hr - 0.04]} s={[2 * hr + 0.1, 0.62, 0.1]} c={look.shirt} />
              {[-1, 1].map((s) => (
                <B key={s} p={[s * (hr + 0.04), 0.0, 0.0]} s={[0.07, 0.62, 2 * hr]} c={look.shirt} />
              ))}
            </>
          )}
          {look.shades && (
            <group position={[0, 0.04, hr + 0.02]}>
              <B p={[0, 0.02, 0]} s={[2 * hr * 0.98, 0.03, 0.02]} c="#0b0b0e" shadow={false} />
              {[-1, 1].map((s) => (
                <B key={s} p={[s * 0.065, -0.015, 0.005]} s={[0.11, 0.07, 0.02]} c="#0b0b0e" shadow={false} />
              ))}
            </group>
          )}
          {look.headset && (
            <>
              <B p={[0, 0.32, 0]} s={[2 * hr + 0.08, 0.04, 0.07]} c="#15171c" />
              {[-1, 1].map((s) => (
                <B key={s} p={[s * (hr + 0.03), 0.02, 0]} s={[0.06, 0.15, 0.13]} c="#15171c" />
              ))}
              <B p={[hr * 0.8, -0.14, hr * 0.7]} s={[0.03, 0.03, 0.2]} r={[0, -0.6, 0]} c="#15171c" />
            </>
          )}
          {children}
        </group>
      </group>
    </group>
  );
};

// ---------- mobiliario ----------
export const Screen: React.FC<{ tex: THREE.Texture; w: number; h: number; p?: V3; glow?: number }> = ({ tex, w, h, p = [0, 0, 0] }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  return (
    <mesh position={p} material={mat}>
      <planeGeometry args={[w, h]} />
    </mesh>
  );
};

/** Mesa con monitor: la persona se sienta en -z mirando a +z; la pantalla mira a la persona (-z). */
export const Desk: React.FC<{ p: V3; ry?: number; screen: THREE.Texture; top?: string; flip?: boolean }> = ({ p, ry = 0, screen, top = "#f5f5f5" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.78, 0]} s={[1.9, 0.08, 0.95]} c={top} />
    {[-1, 1].map((s) => (
      <B key={s} p={[s * 0.88, 0.38, 0]} s={[0.1, 0.76, 0.85]} c="#3d4250" />
    ))}
    <B p={[0, 0.45, 0.42]} s={[1.7, 0.55, 0.05]} c="#3d4250" />
    {/* monitor */}
    <group position={[0.66, 0.82, 0.12]} rotation={[0, 0.6, 0]}>
      <B p={[0, 0.02, 0]} s={[0.3, 0.04, 0.2]} c="#22252c" />
      <B p={[0, 0.15, 0]} s={[0.07, 0.26, 0.06]} c="#22252c" />
      <B p={[0, 0.5, 0]} s={[0.86, 0.54, 0.06]} c="#1a1c22" />
      <group rotation={[0, Math.PI, 0]}>
        <Screen tex={screen} w={0.8} h={0.47} p={[0, 0.5, 0.032]} />
      </group>
    </group>
    {/* teclado de cuadros */}
    <B p={[0, 0.835, -0.2]} s={[0.66, 0.03, 0.22]} c="#2a2d34" />
    {Array.from({ length: 12 }).map((_, i) => (
      <B key={i} p={[-0.27 + (i % 6) * 0.108, 0.855, -0.25 + Math.floor(i / 6) * 0.1]} s={[0.08, 0.02, 0.07]} c={(i + Math.floor(i / 6)) % 2 ? "#f2f2f2" : "#cfd4dc"} shadow={false} />
    ))}
    <B p={[-0.6, 0.9, 0.0]} s={[0.13, 0.16, 0.13]} c="#e0402c" />
  </group>
);

export const Chair: React.FC<{ p: V3; ry?: number; c?: string }> = ({ p, ry = 0, c = "#2b62d9" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 1, 2, 3, 4].map((i) => (
      <B key={i} p={[Math.cos((i / 5) * Math.PI * 2) * 0.22, 0.04, Math.sin((i / 5) * Math.PI * 2) * 0.22]} s={[0.36, 0.05, 0.06]} r={[0, -(i / 5) * Math.PI * 2, 0]} c="#1b1d22" />
    ))}
    <B p={[0, 0.22, 0]} s={[0.07, 0.36, 0.07]} c="#1b1d22" />
    <B p={[0, 0.42, 0]} s={[0.62, 0.1, 0.6]} c={c} />
    <B p={[0, 0.86, -0.3]} s={[0.6, 0.8, 0.1]} c={c} />
  </group>
);

export const Plant: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B p={[0, 0.22, 0]} s={[0.4, 0.44, 0.4]} c="#d97a3a" />
    <B p={[0, 0.62, 0]} s={[0.5, 0.4, 0.5]} c="#3fbf4a" />
    <B p={[0.08, 0.95, 0.05]} s={[0.34, 0.3, 0.34]} c="#55d65f" />
  </group>
);

export const Sofa: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.25, 0]} s={[2.0, 0.5, 0.8]} c="#d6303a" />
    <B p={[0, 0.65, -0.32]} s={[2.0, 0.6, 0.18]} c="#c22833" />
    {[-1, 1].map((s) => (
      <B key={s} p={[s * 0.95, 0.45, 0]} s={[0.18, 0.5, 0.8]} c="#c22833" />
    ))}
  </group>
);

/** Calzoncillo de bloques (para el gag del final) */
export const Briefs: React.FC<{ p: V3; r?: V3; c: string }> = ({ p, r, c }) => (
  <group position={p} rotation={r}>
    <B p={[0, 0.06, 0]} s={[0.36, 0.06, 0.12]} c="#ffffff" />
    <B p={[0, -0.04, 0]} s={[0.36, 0.14, 0.12]} c={c} />
    {[-1, 1].map((s) => (
      <B key={s} p={[s * 0.12, -0.14, 0]} s={[0.12, 0.08, 0.12]} c={c} />
    ))}
  </group>
);
