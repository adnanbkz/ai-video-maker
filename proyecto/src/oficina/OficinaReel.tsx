// Reel "¿Qué harías tú?" en una oficina de bloques (2026-11-11). Formato copiado de la referencia DfK1eMsNt8q
// (quiz de soporte con cuenta atrás, ~32 s): gancho en grande → ticket + chat que se escribe solo → pregunta con
// 3 opciones y cuenta atrás 5..1 → confeti y respuesta → tarjeta "cómo lo haría un buen técnico" → puntuación → Sígueme.
// Todo en 3D (three.js) hecho con cajas: src/oficina/voxel.tsx. La mascota vóxel entra con la explicación.
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, getInputProps, staticFile } from "remotion";
const DBG = getInputProps() as { cam?: number[] };
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/fraunces/800.css";
import "@fontsource/fraunces/800-italic.css";
import { Abs, MONO, SANS, clamp01, ease, useSp, useT, FollowPhone } from "../kit/motion";
import { Alert, Chair, Desk, MascotaVoxel, Person, Plant, Rack, Room, Shelf, Whiteboard } from "./voxel";
import { C, TL, DURATION, speaking, mouthAt } from "./contenido";

const PIX = "Silkscreen, monospace";
const SERIF = "Fraunces, Georgia, serif";
const YEL = "#F2C230";
const GREEN = "#2E8B3E";
const CREAM = "#EFE6CF";
const INK = "#16181D";

export { DURATION };

// ---------------- cámara por planos ----------------
type V = [number, number, number];
type Shot = { at: number; p0: V; l0: V; p1: V; l1: V; fov?: number };
const SHOTS: Shot[] = [
  // 0 plano general: la compañera entra con el portátil (escena en la mitad de abajo, el titular arriba)
  { at: 0, p0: [5.6, 4.4, 6.6], l0: [0.6, 1.9, -1.3], p1: [4.9, 4.0, 5.8], l1: [0.6, 1.8, -1.1], fov: 42 },
  // 1 ella, por encima del hombro del técnico
  { at: TL.chat1 - 0.15, p0: [-0.25, 1.72, 2.3], l0: [1.6, 2.15, 0.35], p1: [-0.1, 1.72, 2.15], l1: [1.6, 2.17, 0.35], fov: 50 },
  // 2 el técnico, por encima del hombro de ella
  { at: TL.chat2 - 0.15, p0: [2.2, 1.9, 2.1], l0: [0, 1.9, -0.45], p1: [2.05, 1.88, 1.95], l1: [0, 1.92, -0.45], fov: 50 },
  // 3 ella otra vez
  { at: TL.chat3 - 0.15, p0: [-0.1, 1.7, 2.1], l0: [1.6, 2.12, 0.35], p1: [0.0, 1.7, 2.0], l1: [1.6, 2.14, 0.35], fov: 46 },
  // 4 el técnico piensa (plano bajo, de frente, gira despacio)
  { at: TL.pregunta - 0.1, p0: [2.1, 1.3, -1.7], l0: [0, 1.85, -0.45], p1: [2.0, 1.25, -1.35], l1: [0, 1.9, -0.45], fov: 50 },
  // 5 plano general de los tres
  { at: TL.revela - 0.05, p0: [2.05, 2.9, 7.0], l0: [2.05, 1.8, 0.1], p1: [2.2, 2.8, 6.5], l1: [2.15, 1.75, 0.1], fov: 44 },
  // 6 final: la mascota abajo, el móvil arriba
  { at: TL.cta - 0.1, p0: [2.95, 1.4, 5.9], l0: [2.85, 2.45, 1.5], p1: [2.9, 1.35, 5.5], l1: [2.85, 2.4, 1.5], fov: 44 },
];
const shotAt = (t: number) => {
  let i = 0;
  SHOTS.forEach((s, k) => {
    if (t >= s.at) i = k;
  });
  return i;
};

const CamRig: React.FC = () => {
  const { t } = useT();
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const i = shotAt(t);
    const s = SHOTS[i];
    const end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DURATION;
    const k = Easing.inOut(Easing.sin)(clamp01((t - s.at) / Math.max(0.1, end - s.at)));
    const p = new THREE.Vector3(...s.p0).lerp(new THREE.Vector3(...s.p1), k);
    const l = new THREE.Vector3(...s.l0).lerp(new THREE.Vector3(...s.l1), k);
    // respiración + sacudida en la revelación
    const sh = t > TL.revela && t < TL.revela + 0.35 ? (1 - (t - TL.revela) / 0.35) * 0.06 : 0;
    cam.position.set(p.x + Math.sin(t * 0.8) * 0.03 + Math.sin(t * 90) * sh, p.y + Math.sin(t * 1.1) * 0.02 + Math.cos(t * 77) * sh, p.z);
    if (DBG.cam) { cam.position.set(DBG.cam[0], DBG.cam[1], DBG.cam[2]); l.set(DBG.cam[3], DBG.cam[4], DBG.cam[5]); }
    cam.lookAt(l);
    cam.fov = s.fov ?? 40;
    cam.updateProjectionMatrix();
    invalidate();
  });
  return null;
};

// ---------------- escena ----------------
const LAURA = { skin: "#e9b48c", hair: "#5a2f1c", shirt: "#c4473a", pants: "#2c3446", long: true, lanyard: true };
const TECH = { skin: "#c98e63", hair: "#1d1410", shirt: "#1f8f86", pants: "#262a33", headset: true, glasses: false, lanyard: true };
const MATE = { skin: "#f0c7a0", hair: "#c9a050", shirt: "#3b5fb0", pants: "#30323a", glasses: true };

const World: React.FC = () => {
  const { t, frame: f } = useT();
  // compañera: entra andando desde el fondo
  const wk = ease(t, 0.0, 2.5, Easing.inOut(Easing.quad));
  const from = new THREE.Vector3(3.0, 0, -3.4);
  const to = new THREE.Vector3(1.6, 0, 0.35);
  const lp = from.clone().lerp(to, wk);
  const walking = wk > 0 && wk < 1;
  const lauraRy = walking ? Math.atan2(to.x - from.x, to.z - from.z) : -Math.PI / 2 + 0.5;
  const lauraTalks = speaking(t, "laura");
  // técnico: gira la silla hacia ella al llegar y de vuelta a pensar
  const turn = ease(t, 2.0, 0.7) - ease(t, TL.revela + 3.0, 0.8) * 0.3;
  const techRy = Math.PI - (Math.PI / 2) * turn;
  const think = ease(t, TL.pregunta, 0.5) * (1 - ease(t, TL.revela, 0.3));
  const cheer = ease(t, TL.revela, 0.3) * (1 - ease(t, TL.revela + 2.2, 0.5));
  const typing = t < 2.2 ? Math.sin(f * 1.3) * 0.12 : 0;
  // mascota: entra por la derecha con la explicación
  const mIn = ease(t, TL.mascota, 1.2, Easing.out(Easing.quad));
  const mp: [number, number, number] = [5.2 - 2.5 * mIn, 0, 1.9 - 0.4 * mIn];
  const mWalk = mIn > 0 && mIn < 1;
  const mTalk = speaking(t, "narrador") && t > TL.mascota + 1.0;
  const wave = t > TL.cta + 0.3 ? 1.4 : mTalk ? 0.6 + Math.sin(f / 6) * 0.25 : 0;
  const alertK = ease(t, 0.25, 0.3, Easing.out(Easing.back(2))) * (1 - ease(t, TL.chat1 - 0.3, 0.2));
  return (
    <>
      <color attach="background" args={["#2a3245"]} />
      <hemisphereLight args={["#cfe0ff", "#3a3020", 0.9]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[5, 9, 6]}
        intensity={1.6}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, 1.6, -1.1]} intensity={1.2} distance={3} color="#7fb0ff" />
      <CamRig />
      <Room />
      {/* puesto del técnico */}
      <Desk p={[0, 0, -1.25]} f={f} />
      <Chair p={[0, 0, -0.45]} ry={techRy} />
      <Person
        look={TECH}
        p={[0, 0, -0.45]}
        ry={techRy}
        pose={{
          sit: 1,
          armL: [-1.1 + typing - think * 0.2 - cheer * 1.5, 0, 0.1 + cheer * 0.4],
          armR: [-1.1 - typing - think * 0.4 - cheer * 1.6, 0, -0.1 - think * 0.25 - cheer * 0.4],
          head: [think * 0.12 - 0.05 + Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.7) * 0.05 + think * 0.2, think * 0.08],
          blink: f % 87 > 82,
          mouth: speaking(t, "tu") ? mouthAt(t) : cheer * 0.9,
          surprise: lauraTalks && t > TL.chat3 ? 1 : 0,
        }}
      />
      {/* compañera con el portátil */}
      <Person
        look={LAURA}
        p={[lp.x, 0, lp.z]}
        ry={lauraRy}
        holding="laptop"
        pose={{
          walk: walking ? t * 9 : 0,
          walkAmp: walking ? 0.55 : 0,
          armL: [-0.75, 0, 0.15],
          armR: [-0.75, 0, -0.15],
          head: [lauraTalks ? Math.sin(t * 5) * 0.05 : 0, 0, 0],
          blink: f % 73 > 69,
          mouth: lauraTalks ? mouthAt(t) : 0,
          surprise: t > TL.chat3 && t < TL.revela ? 1 : 0,
        }}
      />
      <Alert p={[lp.x, 2.25, lp.z]} k={alertK} />
      {/* compañero de fondo */}
      <Desk p={[-3.2, 0, -2.6]} f={f + 11} screens={1} w={1.6} />
      <Chair p={[-3.2, 0, -1.85]} ry={Math.PI} c="#2b2f3a" />
      <Person look={MATE} p={[-3.2, 0, -1.85]} ry={Math.PI} pose={{ sit: 1, armL: [-1.1 + Math.sin(f) * 0.08, 0, 0.1], armR: [-1.1 - Math.sin(f) * 0.08, 0, -0.1] }} />
      {/* racks, estantería, pizarra, plantas */}
      <Rack p={[-1.0, 0, -3.6]} f={f} />
      <Rack p={[-0.2, 0, -3.6]} f={f} seed={3} />
      <Rack p={[0.6, 0, -3.6]} f={f} seed={7} />
      <Shelf p={[-4.6, 0, -4.6]} />
      <Shelf p={[2.4, 0, -4.6]} />
      <Whiteboard p={[-5.8, 1.75, -0.3]} ry={Math.PI / 2} f={f} />
      <Plant p={[1.6, 0, -3.8]} s={1.2} />
      <Plant p={[-5.3, 0, 1.6]} />
      {/* mascota vóxel */}
      {mIn > 0 && (
        <MascotaVoxel
          f={f}
          p={[mp[0], mWalk ? Math.abs(Math.sin(t * 9)) * 0.06 : 0, mp[2]]}
          ry={mWalk ? -1.2 : -0.55}
          scale={0.62}
          armR={wave}
          armL={mTalk ? 0.3 + Math.sin(f / 9) * 0.15 : 0}
          mouth={mTalk ? mouthAt(t) : t > TL.cta ? 0.6 : 0}
          cape={mWalk ? 1 : 0.2}
        />
      )}
    </>
  );
};

// ---------------- interfaz ----------------
const Brand: React.FC = () => (
  <Abs style={{ left: 56, top: 150, fontFamily: PIX, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: YEL, textShadow: `3px 3px 0 ${INK}` }}>
    NOTICIASDE.IA
  </Abs>
);

const Tag: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = YEL }) => (
  <span style={{ display: "inline-block", background: color, color: INK, fontFamily: PIX, fontWeight: 700, fontSize: 26, letterSpacing: 5, padding: "4px 14px", boxShadow: `4px 4px 0 ${INK}`, border: `2px solid ${INK}` }}>
    {children}
  </span>
);

/** Titular serif que aparece palabra a palabra (las palabras `hi` en amarillo cursiva) */
const BigTitle: React.FC<{ words: { w: string; at: number; hi?: boolean }[]; top: number; size?: number }> = ({ words, top, size = 104 }) => {
  const { t } = useT();
  return (
    <Abs style={{ left: 56, right: 56, top, fontFamily: SERIF, fontWeight: 800, fontSize: size, lineHeight: 1.04, color: "#fff", textShadow: `0 5px 0 ${INK}, 0 0 30px rgba(0,0,0,0.5)` }}>
      {words.map((x, i) => {
        const k = ease(t, x.at, 0.18);
        return (
          <span key={i} style={{ opacity: 0.25 + 0.75 * k, color: x.hi && k > 0.5 ? YEL : "#fff", fontStyle: x.hi ? "italic" : "normal", display: "inline-block", transform: `translateY(${(1 - k) * 10}px)`, marginRight: size * 0.24 }}>
            {x.w}
          </span>
        );
      })}
    </Abs>
  );
};

const Hook: React.FC = () => {
  const { t } = useT();
  const out = ease(t, TL.chat1 - 0.35, 0.25);
  if (t > TL.chat1) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 56, top: 330 }}>
        <Tag>{C.categoria}</Tag>
      </Abs>
      <BigTitle top={420} words={C.gancho} />
    </AbsoluteFill>
  );
};

const typedLen = (s: string, t: number, t0: number, dur: number) => s.slice(0, Math.max(0, Math.floor(((t - t0) / dur) * s.length)));

const Ticket: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const k = sp(TL.chat1 - 0.15, 160, 16);
  if (t < TL.chat1 - 0.15 || t > TL.pregunta - 0.1) return null;
  const sla = Math.max(0, 239 * 60 + 58 - Math.floor((t - TL.chat1) * 1));
  const mm = Math.floor(sla / 60), ss = sla % 60;
  return (
    <Abs style={{ left: 56, top: 250, width: 820, transform: `translateY(${(1 - k) * -40}px)`, opacity: k }}>
      <div style={{ boxShadow: `8px 8px 0 ${INK}`, border: `3px solid ${INK}` }}>
        <div style={{ background: "#1c1f26", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>
            {C.ticket.app} <span style={{ fontWeight: 500, opacity: 0.85 }}>{C.ticket.id}</span>
          </span>
          <span style={{ background: YEL, color: INK, fontFamily: MONO, fontWeight: 800, fontSize: 26, padding: "2px 10px" }}>
            SLA {mm}:{String(ss).padStart(2, "0")}
          </span>
        </div>
        <div style={{ background: "#fff", padding: "14px 18px", fontFamily: SANS, fontSize: 26, color: "#333" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: "#e0402c", display: "inline-block" }} />
            <b>{C.ticket.prioridad}</b> · <span style={{ color: "#1f5bd6", textDecoration: "underline" }}>{C.ticket.quien}</span> · {C.ticket.dpto}
          </div>
          <div style={{ marginTop: 8, fontWeight: 800, fontSize: 30, color: INK }}>{C.ticket.asunto}</div>
        </div>
      </div>
    </Abs>
  );
};

const Bubble: React.FC<{ who: string; text: string; at: number; dur: number; top: number; left: number; you?: boolean; dimAt?: number }> = ({ who, text, at, dur, top, left, you, dimAt }) => {
  const { t, frame: f } = useT();
  const sp = useSp();
  if (t < at - 0.1) return null;
  const k = sp(at - 0.1, 220, 14);
  const s = typedLen(text, t, at, dur);
  const done = s.length >= text.length;
  const dim = dimAt !== undefined && t > dimAt ? 0.72 : 1;
  return (
    <Abs style={{ left, top, maxWidth: 820, transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: "left top", opacity: k * dim }}>
      <div style={{ background: you ? "#c9d6ea" : CREAM, border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, padding: "14px 22px 18px" }}>
        <span style={{ display: "inline-block", background: you ? "#1f3f8a" : YEL, color: you ? "#fff" : INK, fontFamily: PIX, fontWeight: 700, fontSize: 22, letterSpacing: 4, padding: "2px 10px", border: `2px solid ${INK}` }}>
          {who}
        </span>
        <div style={{ fontFamily: MONO, fontSize: 40, lineHeight: 1.3, color: INK, marginTop: 10, whiteSpace: "pre-wrap" }}>
          {s}
          {!done || f % 20 < 10 ? <span style={{ display: "inline-block", width: 20, height: 40, background: "#555", verticalAlign: "middle", marginLeft: 4, opacity: done ? 0.6 : 1 }} /> : null}
        </div>
      </div>
    </Abs>
  );
};

const Chat: React.FC = () => {
  const { t } = useT();
  if (t > TL.pregunta - 0.1) return null;
  return (
    <>
      <Bubble who={C.chat[0].who} text={C.chat[0].text} at={TL.chat1} dur={TL.chat1d} top={540} left={56} dimAt={TL.chat2} />
      <Bubble who={C.chat[1].who} text={C.chat[1].text} at={TL.chat2} dur={TL.chat2d} top={760} left={200} you dimAt={TL.chat3} />
      <Bubble who={C.chat[2].who} text={C.chat[2].text} at={TL.chat3} dur={TL.chat3d} top={980} left={56} />
    </>
  );
};

const Check: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width="40" height="40" viewBox="0 0 40 40">
    {ok ? <path d="M8 21 L17 30 L33 10" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="square" /> : <path d="M10 10 L30 30 M30 10 L10 30" stroke="#fff" strokeWidth="5" fill="none" />}
  </svg>
);

const Quiz: React.FC = () => {
  const { t, frame: f } = useT();
  const sp = useSp();
  if (t < TL.pregunta - 0.1 || t > TL.tarjeta - 0.1) return null;
  const reveal = t >= TL.revela;
  const cd0 = TL.pregunta + 1.0;
  const left = Math.max(0, TL.revela - t);
  const n = Math.min(5, Math.ceil(((TL.revela - t) / (TL.revela - cd0)) * 5));
  const bar = clamp01(left / (TL.revela - cd0));
  const fadeOut = ease(t, TL.tarjeta - 0.4, 0.3);
  return (
    <AbsoluteFill style={{ opacity: 1 - fadeOut }}>
      <Abs style={{ left: 56, top: 260 }}>
        <Tag>{C.rango}</Tag>
      </Abs>
      <BigTitle top={330} size={96} words={C.pregunta} />
      {C.opciones.map((o, i) => {
        const k = sp(TL.pregunta + 0.25 + i * 0.15, 220, 14);
        const ok = i === C.correcta;
        const r = reveal ? ease(t, TL.revela + (ok ? 0 : 0.1), 0.2) : 0;
        const bg = reveal ? (ok ? GREEN : `rgba(150,150,150,${0.85 - 0.25 * r})`) : CREAM;
        return (
          <Abs key={i} style={{ left: 56, top: 590 + i * 128, width: 860, transform: `translateX(${(1 - k) * -80}px) scale(${ok && reveal ? 1 + 0.04 * Math.sin(Math.min(1, (t - TL.revela) / 0.3) * Math.PI) : 1})`, opacity: k }}>
            <div style={{ background: bg, border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, height: 98, display: "flex", alignItems: "center", gap: 22, padding: "0 18px" }}>
              <div style={{ width: 62, height: 62, background: reveal ? (ok ? GREEN : "#a8323a") : CREAM, border: `3px solid ${reveal ? "#fff" : INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: PIX, fontWeight: 700, fontSize: 36, color: INK }}>
                {reveal ? <Check ok={ok} /> : "ABC"[i]}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: reveal ? (ok ? "#fff" : "#4a4a4a") : INK, textDecoration: reveal && !ok ? "line-through" : "none" }}>{o}</div>
            </div>
          </Abs>
        );
      })}
      {/* cuenta atrás */}
      {!reveal && t > cd0 - 0.2 && (
        <Abs style={{ left: 56, top: 1000, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 130, height: 130, background: YEL, border: `4px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: PIX, fontWeight: 700, fontSize: 92, color: INK, transform: `scale(${1 + 0.12 * Math.max(0, 1 - ((cd0 - t + 100) % 1) * 4)})` }}>
            {n}
          </div>
          <div>
            <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: "#fff", textShadow: `3px 3px 0 ${INK}` }}>ELIGE UNA</div>
            <div style={{ width: 560, height: 30, marginTop: 14, background: "#1c1f26", border: `3px solid ${INK}` }}>
              <div style={{ width: `${bar * 100}%`, height: "100%", background: n <= 2 ? "#e0402c" : YEL }} />
            </div>
          </div>
        </Abs>
      )}
      <Confetti />
    </AbsoluteFill>
  );
};

const Confetti: React.FC = () => {
  const { t } = useT();
  const dt = t - TL.revela;
  if (dt < 0 || dt > 2.2) return null;
  const cols = ["#2E8B3E", "#F2C230", "#e0402c", "#3b6fd8", "#ffffff", "#14D3D6"];
  return (
    <>
      {Array.from({ length: 46 }).map((_, i) => {
        const a = ((i * 137.5) % 360) * (Math.PI / 180);
        const v = 600 + ((i * 53) % 500);
        const x = 480 + Math.cos(a) * v * dt;
        const y = 640 + C.correcta * 128 + Math.sin(a) * v * dt * 0.7 + 900 * dt * dt;
        const s = 14 + (i % 4) * 6;
        return <Abs key={i} style={{ left: x, top: y, width: s, height: s * 0.8, background: cols[i % 6], transform: `rotate(${i * 40 + dt * 500}deg)`, opacity: 1 - clamp01((dt - 1.6) / 0.6) }} />;
      })}
    </>
  );
};

const AnswerCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.tarjeta - 0.1 || t > TL.cta - 0.1) return null;
  const k = sp(TL.tarjeta - 0.1, 180, 16);
  const toScore = ease(t, TL.puntos - 0.3, 0.3);
  return (
    <>
      <Abs style={{ left: 70, top: 280, width: 940, transform: `translateY(${(1 - k) * -60}px) scale(${1 - toScore * 0.08})`, transformOrigin: "top center", opacity: k * (1 - toScore) }}>
        <div style={{ background: CREAM, border: `3px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}` }}>
          <div style={{ background: GREEN, display: "flex", justifyContent: "space-between", padding: "10px 18px", fontFamily: PIX, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: "#fff" }}>
            <span>RESPUESTA {"ABC"[C.correcta]}</span>
            <span>CORRECTA</span>
          </div>
          <div style={{ padding: "18px 22px 10px", display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 54, height: 54, background: GREEN, border: `3px solid ${INK}`, color: "#fff", fontFamily: PIX, fontWeight: 700, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>{"ABC"[C.correcta]}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK }}>{C.opciones[C.correcta]}</div>
          </div>
          <div style={{ padding: "4px 22px 0", fontFamily: PIX, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: "#6b6150" }}>ASÍ LO HARÍA UN BUEN TÉCNICO</div>
          <div style={{ padding: "8px 22px 18px" }}>
            {C.pasos.map((p, i) => {
              const at = TL.pasos[i];
              const kk = ease(t, at - 0.1, 0.25);
              return (
                <div key={i} style={{ display: "flex", gap: 16, fontFamily: MONO, fontSize: 32, lineHeight: 1.3, color: INK, padding: "12px 0", borderBottom: i < 2 ? "2px dotted #a89d84" : "none", opacity: 0.18 + 0.82 * kk, transform: `translateX(${(1 - kk) * 16}px)` }}>
                  <span style={{ color: GREEN, fontWeight: 800 }}>{i + 1}.</span>
                  <span>{p}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Abs>
      <Score />
    </>
  );
};

const Score: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.puntos - 0.15) return null;
  const k = sp(TL.puntos - 0.15, 200, 14);
  const n = Math.round(100 * ease(t, TL.puntos, 0.9));
  const rows = [
    ["Respuesta", 40],
    ["Seguridad", 30],
    ["Rapidez", 15],
    ["Calma", 15],
  ] as const;
  return (
    <Abs style={{ left: 70, top: 280, width: 940, transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: "top center", opacity: k }}>
      <div style={{ background: CREAM, border: `3px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}` }}>
        <div style={{ background: "#1f3f8a", display: "flex", justifyContent: "space-between", padding: "10px 18px", fontFamily: PIX, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: "#fff" }}>
          <span>{C.ticket.id} CERRADO</span>
          <span>RESUELTO</span>
        </div>
        <div style={{ padding: "14px 22px", display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ fontFamily: PIX, fontWeight: 700, fontSize: 96, color: INK }}>{n}</span>
          <span style={{ fontFamily: PIX, fontSize: 36, color: "#6b6150" }}>/ 100</span>
        </div>
        <div style={{ padding: "0 22px 18px" }}>
          {rows.map(([l, v], i) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 28, color: INK, padding: "6px 0", borderBottom: i < 3 ? "2px dotted #a89d84" : "none", opacity: ease(t, TL.puntos + 0.15 * i, 0.2) }}>
              <span>{l}</span>
              <span style={{ color: GREEN, fontWeight: 800 }}>{v}/{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
        <span style={{ background: GREEN, color: "#fff", fontFamily: PIX, fontWeight: 700, fontSize: 24, letterSpacing: 3, padding: "6px 12px", border: `3px solid ${INK}`, opacity: ease(t, TL.puntos + 0.7, 0.2) }}>{C.salvado}</span>
        <span style={{ background: YEL, color: INK, fontFamily: PIX, fontWeight: 700, fontSize: 24, letterSpacing: 3, padding: "6px 12px", border: `3px solid ${INK}`, opacity: ease(t, TL.puntos + 0.9, 0.2) }}>+150 XP</span>
      </div>
    </Abs>
  );
};

/** Subtítulos serif en el centro (solo en la parte de la respuesta, como la referencia) */
const Caption: React.FC = () => {
  const { t } = useT();
  if (t < TL.tarjeta) return null;
  const c = C.subtitulos.find((s) => t >= s.from && t < s.to);
  if (!c) return null;
  return (
    <Abs style={{ left: 60, right: 60, top: 745, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 68, lineHeight: 1.1, color: "#fff", textShadow: `0 4px 0 ${INK}, 0 0 24px rgba(0,0,0,0.6)` }}>
      {c.words.map((w, i) => (
        <span key={i} style={{ color: w.hi && t >= w.at ? YEL : "#fff", opacity: t >= w.at ? 1 : 0.35, marginRight: 16, display: "inline-block" }}>
          {w.w}
        </span>
      ))}
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < TL.cta) return null;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(14,16,24,${0.45 * ease(t, TL.cta, 0.4)})` }} />
      <FollowPhone tIn={TL.cta + 0.1} tTap={TL.sigueme + 0.4} top={300} />
    </>
  );
};

export const OficinaReel: React.FC = () => {
  const { t } = useT();
  const flash = t > TL.revela && t < TL.revela + 0.25 ? 1 - (t - TL.revela) / 0.25 : 0;
  return (
    <AbsoluteFill style={{ background: "#2a3245" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true }} camera={{ position: [4, 3, 5], fov: 42 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World />
      </ThreeCanvas>
      {/* viñeta y velo superior para que se lea el texto */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,24,36,0.55) 0%, rgba(20,24,36,0.0) 38%), radial-gradient(ellipse at center, transparent 60%, rgba(5,8,20,0.45))" }} />
      <Brand />
      <Hook />
      <Ticket />
      <Chat />
      <Quiz />
      <AnswerCard />
      <Caption />
      <Outro />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.25})` }} /> : null}
      {C.audio ? <Audio src={staticFile(C.audio)} /> : null}
    </AbsoluteFill>
  );
};
