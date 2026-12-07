// Quiz de oficina ep3 (2026-11-13): Marc arregla un "permiso denegado" con `sudo chmod -R 777 /`.
// Misma escena vóxel y piezas que RmrfReel (ep2): terminal, chat, 4 opciones, piezas del comando, sudo roto, puntuación.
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
import { C, TL, DURATION, speaking, mouthAt, CMD } from "./contenidoChmod";
const RED = "#c8323a";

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
  // 0 plano general: Marc en su mesa, le llega el mensaje
  { at: 0, p0: [5.6, 4.4, 6.6], l0: [0.6, 2.75, -1.3], p1: [4.9, 4.0, 5.8], l1: [0.6, 2.6, -1.1], fov: 42 },
  // 1 por detrás de Marc, hacia la pantalla (el mensaje del desconocido)
  { at: TL.msg - 0.15, p0: [2.7, 2.3, 1.5], l0: [-0.1, 1.45, -1.1], p1: [2.4, 2.15, 1.25], l1: [-0.1, 1.45, -1.1], fov: 46 },
  // 2 Marc de frente, emocionado
  { at: TL.typeCmd - 0.15, p0: [2.5, 1.7, 0.7], l0: [0, 1.75, -0.6], p1: [2.3, 1.68, 0.55], l1: [0, 1.78, -0.6], fov: 46 },
  // 3 Sofía llega, por encima del hombro de Marc
  { at: TL.chat2 - 0.15, p0: [-0.25, 1.72, 2.3], l0: [1.6, 2.15, 0.35], p1: [-0.1, 1.72, 2.1], l1: [1.6, 2.17, 0.35], fov: 50 },
  // 4 Marc nervioso, por encima del hombro de ella
  { at: TL.chat3 - 0.15, p0: [2.9, 1.65, -1.0], l0: [0, 2.4, -0.4], p1: [2.7, 1.62, -0.95], l1: [0, 2.42, -0.4], fov: 46 },
  // 5 la pregunta: general que se acerca despacio
  { at: TL.pregunta - 0.1, p0: [4.9, 4.0, 5.8], l0: [0.6, 1.8, -1.1], p1: [4.0, 3.4, 4.6], l1: [0.7, 1.7, -0.9], fov: 42 },
  // 6 revelación: plano general de los dos + mascota
  { at: TL.revela - 0.05, p0: [2.05, 2.9, 7.0], l0: [2.05, 1.8, 0.1], p1: [2.2, 2.8, 6.5], l1: [2.15, 1.75, 0.1], fov: 44 },
  // 7 la trampa de la C: Marc de frente, con cara de susto
  { at: TL.trampa - 0.05, p0: [2.3, 1.6, -2.05], l0: [0, 2.0, -0.45], p1: [2.1, 1.58, -1.85], l1: [0, 2.0, -0.45], fov: 44 },
  // 8 Sofía y Marc, contraplano general desde la izquierda
  { at: TL.puntos - 0.05, p0: [-1.6, 2.7, 5.6], l0: [1.4, 1.7, 0.0], p1: [-1.2, 2.6, 5.2], l1: [1.5, 1.7, 0.0], fov: 44 },
  // 9 final: la mascota abajo, el móvil arriba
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
const SOFIA = { skin: "#d9a07a", hair: "#1c1412", shirt: "#6a3fb0", pants: "#2c3446", long: true, lanyard: true, headset: true };
const MARC = { skin: "#efc39d", hair: "#7a5a3a", shirt: "#e9ecf2", pants: "#2a2f3d", glasses: true, lanyard: false };
const MATE = { skin: "#c98e63", hair: "#1d1410", shirt: "#1f8f86", pants: "#262a33", headset: true };

const World: React.FC = () => {
  const { t, frame: f } = useT();
  // Sofía: entra andando desde el fondo cuando Marc dice "lo pego ya"
  const wk = ease(t, TL.walk0, TL.walk1 - TL.walk0, Easing.inOut(Easing.quad));
  const from = new THREE.Vector3(3.4, 0, -3.6);
  const to = new THREE.Vector3(1.6, 0, 0.35);
  const lp = from.clone().lerp(to, wk);
  const walking = wk > 0 && wk < 1;
  const sofiaRy = walking ? Math.atan2(to.x - from.x, to.z - from.z) : wk === 0 ? 0.3 : -Math.PI / 2 + 0.5;
  const sofiaTalks = speaking(t, "sofia");
  const marcTalks = speaking(t, "marc");
  // Marc: de cara a la pantalla; gira la silla hacia Sofía cuando ella llega
  const turn = ease(t, TL.chat2 - 0.2, 0.7) * (1 - ease(t, TL.pregunta, 0.6) * 0.4);
  const marcRy = Math.PI - (Math.PI / 2) * turn;
  const typing = t < TL.typeCmd + 1.2 ? Math.sin(f * 1.3) * 0.12 : 0;
  const excited = ease(t, TL.typeCmd, 0.25) * (1 - ease(t, TL.chat2, 0.3));
  const think = ease(t, TL.pregunta, 0.5) * (1 - ease(t, TL.revela, 0.3));
  const scared = ease(t, TL.revela, 0.25) * (1 - ease(t, TL.puntos, 0.4));
  // Sofía: brazo arriba (¡quieto!) y luego brazos cruzados de "ya te lo dije"
  const stop = ease(t, TL.chat2, 0.2) * (1 - ease(t, TL.chat3 + 0.6, 0.4));
  const cross = ease(t, TL.puntos, 0.4);
  // mascota: entra por la derecha con la explicación
  const mIn = ease(t, TL.mascota, 1.2, Easing.out(Easing.quad));
  const mp: [number, number, number] = [5.2 - 2.5 * mIn, 0, 1.9 - 0.4 * mIn];
  const mWalk = mIn > 0 && mIn < 1;
  const mTalk = speaking(t, "narrador") && t > TL.mascota + 1.0;
  const wave = t > TL.cta + 0.3 ? 1.4 : mTalk ? 0.6 + Math.sin(f / 6) * 0.25 : 0;
  const alertK = ease(t, 0.6, 0.3, Easing.out(Easing.back(2))) * (1 - ease(t, TL.msg - 0.3, 0.2));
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
      <pointLight position={[0, 1.6, -1.1]} intensity={1.2} distance={3} color={t > TL.msg && t < TL.revela ? "#ff7a7a" : "#7fb0ff"} />
      <CamRig />
      <Room />
      {/* puesto de Marc */}
      <Desk p={[0, 0, -1.25]} f={f} />
      <Chair p={[0, 0, -0.45]} ry={marcRy} />
      <Person
        look={MARC}
        p={[0, 0, -0.45]}
        ry={marcRy}
        pose={{
          sit: 1,
          armL: [-1.1 + typing - think * 0.2 - excited * 1.5 + scared * -0.5, 0, 0.1 + excited * 0.4 + scared * 0.5],
          armR: [-1.1 - typing - think * 0.4 - excited * 1.6 + scared * -0.5, 0, -0.1 - think * 0.25 - excited * 0.4 - scared * 0.5],
          head: [think * 0.12 - 0.05 + Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.7) * 0.05 + think * 0.2, think * 0.08],
          blink: f % 87 > 82,
          mouth: marcTalks ? mouthAt(t) : scared * 0.8,
          surprise: scared > 0.5 || (sofiaTalks && t < TL.chat3) ? 1 : 0,
        }}
      />
      <Alert p={[0, 2.3, -0.45]} k={alertK} />
      {/* Sofía, la de seguridad */}
      <Person
        look={SOFIA}
        p={[lp.x, 0, lp.z]}
        ry={sofiaRy}
        pose={{
          walk: walking ? t * 9 : 0,
          walkAmp: walking ? 0.55 : 0,
          armL: [-0.2 - cross * 1.2, 0, 0.15 + cross * 0.9],
          armR: [-0.2 - stop * 2.6 - cross * 1.2, 0, -0.15 - cross * 0.9],
          head: [sofiaTalks ? Math.sin(t * 5) * 0.05 : 0, 0, cross * 0.12],
          blink: f % 73 > 69,
          mouth: sofiaTalks ? mouthAt(t) : 0,
          surprise: stop > 0.5 ? 1 : 0,
        }}
      />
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
  const out = ease(t, TL.msg - 0.35, 0.25);
  if (t > TL.msg) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 56, top: 320 }}>
        <Tag>{C.categoria}</Tag>
      </Abs>
      <BigTitle top={400} words={C.gancho} size={86} />
    </AbsoluteFill>
  );
};

const typedLen = (s: string, t: number, t0: number, dur: number) => s.slice(0, Math.max(0, Math.floor(((t - t0) / dur) * s.length)));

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


/** Terminal con el comando, que se escribe solo */
const Term: React.FC<{ text: string; at: number; dur: number; size?: number }> = ({ text, at, dur, size = 34 }) => {
  const { t, frame: f } = useT();
  const s = typedLen(text, t, at, dur);
  const done = s.length >= text.length;
  return (
    <div style={{ background: "#0f1218", border: `3px solid ${INK}`, padding: "14px 18px", fontFamily: MONO, fontSize: size, color: "#e6edf3", whiteSpace: "pre-wrap", lineHeight: 1.3 }}>
      <span style={{ color: "#5be37a" }}>marc@oficina</span>
      <span style={{ color: "#8b95a7" }}>:~$ </span>
      <span style={{ color: "#ff8a80", fontWeight: 800 }}>{s}</span>
      {!done || f % 20 < 10 ? <span style={{ display: "inline-block", width: size * 0.5, height: size, background: "#cfd6e0", verticalAlign: "middle", marginLeft: 4 }} /> : null}
    </div>
  );
};

const Mensaje: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const k = sp(TL.msg - 0.15, 160, 16);
  if (t < TL.msg - 0.15 || t > TL.pregunta - 0.1) return null;
  const e = ease(t, TL.msg + 0.3, 0.15);
  return (
    <Abs style={{ left: 56, top: 250, width: 968, transform: `translateY(${(1 - k) * -40}px)`, opacity: k }}>
      <div style={{ boxShadow: `8px 8px 0 ${INK}`, border: `3px solid ${INK}` }}>
        <div style={{ background: "#2b3140", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Terminal</span>
          <span style={{ background: INK, color: "#5be37a", fontFamily: MONO, fontWeight: 800, fontSize: 24, padding: "2px 10px" }}>marc@oficina</span>
        </div>
        <div style={{ background: "#0f1218", padding: "14px 18px 6px", fontFamily: MONO, fontSize: 30, lineHeight: 1.35, color: "#e6edf3" }}>
          <div>
            <span style={{ color: "#5be37a" }}>marc@oficina</span>
            <span style={{ color: "#8b95a7" }}>:~$ </span>
            {C.terminal.cmd}
          </div>
          <div style={{ color: "#ff5a5a", fontWeight: 800, opacity: e, transform: `translateX(${Math.sin(Math.min(1, (t - TL.msg - 0.3) / 0.4) * Math.PI * 4) * 6 * e}px)` }}>{C.terminal.err}</div>
        </div>
        <Term text={CMD} at={TL.typeCmd} dur={1.2} size={30} />
      </div>
    </Abs>
  );
};

const Chat: React.FC = () => {
  const { t } = useT();
  if (t > TL.pregunta - 0.1) return null;
  return (
    <>
      <Bubble who={C.chat[0].who} text={C.chat[0].text} at={TL.msg} dur={TL.chat1d} top={640} left={56} you dimAt={TL.chat2} />
      <Bubble who={C.chat[1].who} text={C.chat[1].text} at={TL.chat2} dur={TL.chat2d} top={850} left={150} dimAt={TL.chat3} />
      <Bubble who={C.chat[2].who} text={C.chat[2].text} at={TL.chat3} dur={TL.chat3d} top={1040} left={56} you />
    </>
  );
};

const Check: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width="40" height="40" viewBox="0 0 40 40">
    {ok ? <path d="M8 21 L17 30 L33 10" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="square" /> : <path d="M10 10 L30 30 M30 10 L10 30" stroke="#fff" strokeWidth="5" fill="none" />}
  </svg>
);


const OPT_H = 96, OPT_STEP = 118, OPT_TOP = 570;
const Quiz: React.FC = () => {
  const { t } = useT();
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
      <Abs style={{ left: 56, top: 250, width: 968 }}>
        <div style={{ background: "#0f1218", border: `3px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, padding: "8px 16px", fontFamily: MONO, fontWeight: 800, fontSize: 32, color: "#ff8a80" }}>
          <span style={{ color: "#8b95a7" }}>$ </span>
          {CMD}
        </div>
      </Abs>
      <BigTitle top={350} size={84} words={C.pregunta} />
      {C.opciones.map((o, i) => {
        const k = sp(TL.pregunta + 0.25 + i * 0.15, 220, 14);
        const ok = i === C.correcta;
        const r = reveal ? ease(t, TL.revela + (ok ? 0 : 0.1), 0.2) : 0;
        const bg = reveal ? (ok ? GREEN : `rgba(150,150,150,${0.85 - 0.25 * r})`) : CREAM;
        return (
          <Abs key={i} style={{ left: 56, top: OPT_TOP + i * OPT_STEP, width: 968, transform: `translateX(${(1 - k) * -80}px) scale(${ok && reveal ? 1 + 0.04 * Math.sin(Math.min(1, (t - TL.revela) / 0.3) * Math.PI) : 1})`, opacity: k }}>
            <div style={{ background: bg, border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, height: OPT_H, display: "flex", alignItems: "center", gap: 20, padding: "0 18px" }}>
              <div style={{ flex: "none", width: 60, height: 60, background: reveal ? (ok ? GREEN : "#a8323a") : CREAM, border: `3px solid ${reveal ? "#fff" : INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: PIX, fontWeight: 700, fontSize: 34, color: INK }}>
                {reveal ? <Check ok={ok} /> : "ABCD"[i]}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: reveal ? (ok ? "#fff" : "#4a4a4a") : INK, textDecoration: reveal && !ok ? "line-through" : "none" }}>{o}</div>
            </div>
          </Abs>
        );
      })}
      {!reveal && t > cd0 - 0.2 && (
        <Abs style={{ left: 56, top: OPT_TOP + 4 * OPT_STEP + 24, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 120, height: 120, background: YEL, border: `4px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: PIX, fontWeight: 700, fontSize: 86, color: INK, transform: `scale(${1 + 0.12 * Math.max(0, 1 - ((cd0 - t + 100) % 1) * 4)})` }}>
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
        const y = OPT_TOP + 50 + C.correcta * OPT_STEP + Math.sin(a) * v * dt * 0.7 + 900 * dt * dt;
        const s = 14 + (i % 4) * 6;
        return <Abs key={i} style={{ left: x, top: y, width: s, height: s * 0.8, background: cols[i % 6], transform: `rotate(${i * 40 + dt * 500}deg)`, opacity: 1 - clamp01((dt - 1.6) / 0.6) }} />;
      })}
    </>
  );
};

const Card: React.FC<{ head: [string, string]; color: string; children: React.ReactNode; k: number; out?: number }> = ({ head, color, children, k, out = 0 }) => (
  <Abs style={{ left: 70, top: 270, width: 940, transform: `translateY(${(1 - k) * -60}px) scale(${1 - out * 0.08})`, transformOrigin: "top center", opacity: k * (1 - out) }}>
    <div style={{ background: CREAM, border: `3px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}` }}>
      <div style={{ background: color, display: "flex", justifyContent: "space-between", padding: "10px 18px", fontFamily: PIX, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: color === YEL ? INK : "#fff" }}>
        <span>{head[0]}</span>
        <span>{head[1]}</span>
      </div>
      {children}
    </div>
  </Abs>
);

const AnswerCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.tarjeta - 0.1 || t > TL.trampa + 0.3) return null;
  const k = sp(TL.tarjeta - 0.1, 180, 16);
  const out = ease(t, TL.trampa - 0.2, 0.3);
  return (
    <Card head={["RESPUESTA B", "CORRECTA"]} color={GREEN} k={k} out={out}>
      <div style={{ padding: "16px 22px 8px", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 54, height: 54, background: GREEN, border: `3px solid ${INK}`, color: "#fff", fontFamily: PIX, fontWeight: 700, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>B</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK }}>{C.opciones[C.correcta]}</div>
      </div>
      <div style={{ padding: "4px 22px 0", fontFamily: PIX, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: "#6b6150" }}>QUÉ HACE CADA PIEZA</div>
      <div style={{ padding: "6px 22px 14px" }}>
        {C.pasos.map(([cmd, txt], i) => {
          const kk = ease(t, TL.pasos[i] - 0.1, 0.25);
          return (
            <div key={i} style={{ display: "flex", gap: 18, alignItems: "center", fontFamily: MONO, fontSize: 31, lineHeight: 1.25, color: INK, padding: "10px 0", borderBottom: i < 2 ? "2px dotted #a89d84" : "none", opacity: 0.18 + 0.82 * kk, transform: `translateX(${(1 - kk) * 16}px)` }}>
              <span style={{ flex: "none", width: 110, background: "#0f1218", color: "#ff8a80", fontWeight: 800, textAlign: "center", padding: "2px 0", border: `2px solid ${INK}` }}>{cmd}</span>
              <span>{txt}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const TrampaCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.trampa - 0.1 || t > TL.puntos + 0.3) return null;
  const k = sp(TL.trampa - 0.1, 180, 16);
  const out = ease(t, TL.puntos - 0.2, 0.3);
  const lines = ["sudo: /usr/bin/sudo must be owned by uid 0", "and have the setuid bit set"];
  const hl = ease(t, TL.quita - 0.1, 0.25);
  return (
    <Card head={["LO PEOR", "SUDO ROTO"]} color={RED} k={k} out={out}>
      <div style={{ padding: "16px 22px 10px" }}>
        <div style={{ background: "#0f1218", border: `3px solid ${INK}`, padding: "12px 16px", fontFamily: MONO, fontSize: 27, lineHeight: 1.35, color: "#e6edf3" }}>
          <div>
            <span style={{ color: "#8b95a7" }}>$ </span>
            <span style={{ color: "#ff8a80", fontWeight: 800 }}>sudo chmod 755 /</span>
          </div>
          {lines.map((l, i) => (
            <div key={i} style={{ color: "#f2c230", opacity: ease(t, TL.trampa + 0.8 + i * 0.3, 0.2) }}>{l}</div>
          ))}
        </div>
      </div>
      <div style={{ padding: "4px 22px 18px", display: "flex", gap: 16, alignItems: "center", opacity: 0.2 + 0.8 * hl, transform: `scale(${1 + 0.03 * Math.sin(hl * Math.PI)})`, transformOrigin: "left center" }}>
        <span style={{ background: RED, color: "#fff", fontFamily: MONO, fontWeight: 800, fontSize: 30, padding: "4px 12px", border: `3px solid ${INK}` }}>setuid</span>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK }}>= el permiso especial de sudo</span>
      </div>
    </Card>
  );
};

const Score: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.puntos - 0.15 || t > TL.cta - 0.1) return null;
  const k = sp(TL.puntos - 0.15, 200, 14);
  const n = Math.round(100 * (1 - ease(t, TL.puntos, 0.9)));
  const rows = [
    ["Permisos justos", 40],
    ["Nada de -R en la raíz", 30],
    ["sudo funcionando", 15],
    ["Calma", 15],
  ] as const;
  return (
    <Abs style={{ left: 70, top: 270, width: 940, transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: "top center", opacity: k }}>
      <div style={{ background: CREAM, border: `3px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}` }}>
        <div style={{ background: RED, display: "flex", justifyContent: "space-between", padding: "10px 18px", fontFamily: PIX, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: "#fff" }}>
          <span>PC DE MARC</span>
          <span>A REINSTALAR</span>
        </div>
        <div style={{ padding: "10px 22px", display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ fontFamily: PIX, fontWeight: 700, fontSize: 88, color: INK }}>{n}</span>
          <span style={{ fontFamily: PIX, fontSize: 34, color: "#6b6150" }}>/ 100</span>
        </div>
        <div style={{ padding: "0 22px 16px" }}>
          {rows.map(([l, v], i) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 28, color: INK, padding: "6px 0", borderBottom: i < 3 ? "2px dotted #a89d84" : "none", opacity: ease(t, TL.puntos + 0.15 * i, 0.2) }}>
              <span>{l}</span>
              <span style={{ color: RED, fontWeight: 800 }}>0/{v}</span>
            </div>
          ))}
        </div>
      </div>
    </Abs>
  );
};

/** Subtítulos serif en el centro (solo en la parte de la respuesta) */
const Caption: React.FC = () => {
  const { t } = useT();
  if (t < TL.tarjeta || t > TL.cta - 0.1) return null;
  const c = C.subtitulos.find((s) => t >= s.from && t < s.to);
  if (!c) return null;
  return (
    <Abs style={{ left: 60, right: 60, top: 840, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 68, lineHeight: 1.1, color: "#fff", textShadow: `0 4px 0 ${INK}, 0 0 24px rgba(0,0,0,0.6)` }}>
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


export const ChmodReel: React.FC = () => {
  const { t } = useT();
  const flash = t > TL.revela && t < TL.revela + 0.25 ? 1 - (t - TL.revela) / 0.25 : 0;
  return (
    <AbsoluteFill style={{ background: "#2a3245" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true }} camera={{ position: [4, 3, 5], fov: 42 }} style={{ position: "absolute", left: 0, top: 0 }}>
        <World />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,24,36,0.55) 0%, rgba(20,24,36,0.0) 38%), radial-gradient(ellipse at center, transparent 60%, rgba(5,8,20,0.45))" }} />
      <Brand />
      <Hook />
      <Mensaje />
      <Chat />
      <Quiz />
      <AnswerCard />
      <TrampaCard />
      <Score />
      <Caption />
      <Outro />
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.25})` }} /> : null}
      {C.audio ? <Audio src={staticFile(C.audio)} /> : null}
    </AbsoluteFill>
  );
};
