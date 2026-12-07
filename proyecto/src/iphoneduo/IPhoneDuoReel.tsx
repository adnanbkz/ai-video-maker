// Vídeo: el "pegamento que se mueve" del iPhone plegable (iPhone Duo). Recreación de un reel de referencia
// (renders 3D oscuros de las capas de la pantalla) con three.js dentro de Remotion. La mascota explica en cada escena.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { Abs, K, MONO, SANS, Timing, clamp01, ease, makeA, useSp, useT, FollowPhone } from "../kit/motion";
import { GEST, mascot } from "../kit/mascota";
import { blinkAt } from "../kit/chars";
import timingJson from "../iphoneduo.timing.json";
import envJson from "../iphoneduo.env.json";
import { Adhesive, Cam, Fold, FoldPanel, FoldPhone, Stack, Stage } from "./layers3d";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
const A = makeA(timing.words);
const PI = Math.PI;

const C = { bg: "#07080b", red: "#ff6a4d", blue: "#7fb0ff", text: "#eef2f8", dim: "rgba(238,242,248,0.5)" };

// apertura de boca: amplitud real de la voz o, con tiempos provisionales, una aproximación
const talkAt = (t: number) => {
  if (ENV.length) return ENV[Math.floor(t * 30)] ?? 0;
  const w = timing.words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.55 + 0.45 * Math.sin(t * 22) : 0;
};

// ---------- mascota en un <canvas> dentro de la escena ----------
type G = keyof typeof GEST;
const Mascot: React.FC<{ x: number; y: number; s?: number; g?: G; dir?: 1 | -1; at?: number; look?: [number, number] }> = ({ x, y, s = 0.3, g = "explain", dir = 1, at = 0, look }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useT();
  const sp = useSp();
  const p = sp(at, 160, 13);
  const W = Math.ceil(900 * s);
  const H = Math.ceil(1150 * s);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    mascot(c, { x: W / 2, y: H - 60 * s, s, t, talk: talkAt(t), blink: blinkAt(t, 2), aura: 0.35, dir, look, ...GEST[g](t) });
  });
  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      style={{ position: "absolute", left: x - W / 2, top: y - H, transform: `translateY(${(1 - p) * 140}px) scale(${0.6 + 0.4 * p})`, transformOrigin: "bottom center", opacity: clamp01(p * 2) }}
    />
  );
};

// ---------- rótulos como los de la referencia ----------
const Lbl: React.FC<{ at: number; x: number; y: number; title: string; sub?: string; color?: string; align?: "left" | "center"; size?: number }> = ({ at, x, y, title, sub, color = C.text, align = "center", size = 40 }) => {
  const { t } = useT();
  const o = ease(t, at, 0.35);
  return (
    <Abs style={{ left: align === "center" ? x - 450 : x, top: y, width: align === "center" ? 900 : 700, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, filter: o < 0.99 ? `blur(${(1 - o) * 6}px)` : undefined }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, color, textShadow: `0 0 30px ${color}55, 0 2px 10px rgba(0,0,0,0.9)` }}>{title}</div>
      {sub ? <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: size * 0.58, color: C.dim, marginTop: 4, letterSpacing: 1 }}>{sub}</div> : null}
    </Abs>
  );
};

const BigTitle: React.FC<{ at: number; lines: string[]; y?: number; color?: string; size?: number }> = ({ at, lines, y = 400, color = C.text, size = 110 }) => {
  const sp = useSp();
  const p = sp(at, 180, 14);
  return (
    <Abs style={{ left: 40, right: 40, top: y, textAlign: "center", opacity: clamp01(p * 2), transform: `scale(${0.8 + 0.2 * p})` }}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.03, color, textShadow: `0 0 60px ${color}55` }}>
          {l}
        </div>
      ))}
    </Abs>
  );
};

// chevrones de "se estira" (hacia fuera) / "se aplasta" (hacia dentro)
const Chevrons: React.FC<{ at: number; cx: number; cy: number; r: number; inward?: boolean; color?: string }> = ({ at, cx, cy, r, inward, color = "#ffffff" }) => {
  const { t } = useT();
  const o = ease(t, at, 0.3);
  const pulse = Math.sin((t - at) * 6) * 10;
  const angs = [-1.15, -0.45, 0.45, 1.15];
  return (
    <>
      {angs.map((a, i) => {
        const rr = r + (inward ? -pulse : pulse);
        const x = cx + Math.sin(a) * rr;
        const y = cy + Math.cos(a) * rr;
        const rot = (-a * 180) / PI + (inward ? 180 : 0);
        return (
          <svg key={i} width={46} height={46} style={{ position: "absolute", left: x - 23, top: y - 23, opacity: o, transform: `rotate(${rot}deg)` }}>
            <path d="M8 14 L23 30 L38 14" stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
          </svg>
        );
      })}
    </>
  );
};

// arco guía (interior / exterior)
const Arc: React.FC<{ at: number; cx: number; cy: number; r: number; label: string; color?: string; lx: number; ly: number }> = ({ at, cx, cy, r, label, color = "#cfd8e8", lx, ly }) => {
  const { t } = useT();
  const p = ease(t, at, 0.8);
  const len = PI * r;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`} stroke={color} strokeWidth={3} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      </svg>
      <Abs style={{ left: lx, top: ly, fontFamily: MONO, fontSize: 26, color, opacity: p }}>{label}</Abs>
    </>
  );
};

const Top: React.FC<{ txt?: string }> = ({ txt = "RECREACIÓN ILUSTRATIVA · NO A ESCALA" }) => (
  <Abs style={{ top: 312, left: 0, right: 0, textAlign: "center", fontFamily: MONO, fontSize: 21, letterSpacing: 3, color: "rgba(238,242,248,0.42)" }}>— {txt}</Abs>
);

const DuoChip: React.FC<{ at: number; y?: number }> = ({ at, y = 360 }) => {
  const sp = useSp();
  const p = sp(at);
  return (
    <Abs style={{ top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: clamp01(p * 2), transform: `scale(${0.85 + 0.15 * p})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 24px", borderRadius: 16, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={26} height={26} viewBox="0 0 26 26">
            <rect x={3} y={3} width={8} height={20} rx={2} fill="#0b0d12" />
            <rect x={15} y={3} width={8} height={20} rx={2} fill="#0b0d12" />
          </svg>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.text }}>iPhone Duo</div>
      </div>
    </Abs>
  );
};

// ---------- escenas ----------
const ticks = [-1.9, -1.2, 1.2, 1.9];

// 1. Gancho: el pliegue en U cerrándose; las capas pasan a rojo ("podrían romperse")
const S1: React.FC = () => {
  const { t } = useT();
  const th = PI * (0.55 + 0.42 * ease(t, 0, 1.6, Easing.inOut(Easing.cubic)));
  const red = ease(t, A("romper") - 0.1, 0.6);
  return (
    <AbsoluteFill>
      <Stage glare={[-1.2, 2.4, 2.6]}>
        <Cam pos={[2.2, 1.4, 12]} look={[0, 0.75, 0]} />
        <group rotation={[0.1, -0.35, 0]}>
          <Fold theta={th} red={red} ticks={ticks} />
        </group>
      </Stage>
      <Top />
      <DuoChip at={0.1} y={370} />
      <Lbl at={A("romper") - 0.1} x={540} y={470} title="capas bloqueadas" sub="podrían romperse" color={C.red} />
      <Mascot x={190} y={1310} s={0.3} g="point" at={0.2} look={[0.6, -0.4]} />
    </AbsoluteFill>
  );
};

// 2. "un pegamento que se mueve": lámina de adhesivo entre dos capas
const S2: React.FC = () => {
  const { t } = useT();
  const t0 = A("Así");
  const shift = Math.sin((t - t0) * 3) * ease(t, A("mueve") - 0.3, 0.4);
  return (
    <AbsoluteFill>
      <Stage glare={[0, 2, 3]}>
        <Cam pos={[2.6, 1.6, 5.2]} look={[0, -0.1, 0]} fov={34} />
        <Adhesive shift={shift} />
      </Stage>
      <Top />
      <Lbl at={t0 + 0.2} x={120} y={420} align="left" title="lámina adhesiva" sub="esquema" />
      <BigTitle at={A("pegamento") - 0.05} lines={["pegamento", "que se mueve"]} y={470} />
      <Mascot x={880} y={1310} s={0.3} g="shrug" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

// 3. Más de diez capas, cristal incluido: despiece
const S3: React.FC = () => {
  const { t } = useT();
  const t0 = A("Dentro");
  const spread = ease(t, A("10") - 0.3, 0.9, Easing.inOut(Easing.cubic));
  const glass = ease(t, A("cristal") - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <Stage glare={[-1.5, 3, 2]}>
        <Cam pos={[4.5, 4.6, 8.4]} look={[0, 0.5, 0]} fov={36} />
        <group rotation={[0, (t - t0) * 0.12, 0]}>
          <Stack spread={spread} glass={glass} />
        </group>
      </Stage>
      <Top />
      <BigTitle at={A("10") - 0.05} lines={["+10 capas"]} y={400} size={120} />
      <Lbl at={A("cristal") - 0.1} x={130} y={700} align="left" title="cristal" color={C.blue} size={36} />
      <Mascot x={880} y={1310} s={0.3} g="explain" dir={-1} at={t0 + 0.1} />
    </AbsoluteFill>
  );
};

// 4. Cada vez que se dobla: de plano a U
const S4: React.FC = () => {
  const { t } = useT();
  const t0 = A("cada");
  const th = PI * 0.95 * ease(t, A("dobla") - 0.4, 1.1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Stage>
        <Cam pos={[0.8, 1.2, 11.5]} look={[0, 0.7, 0]} />
        <group rotation={[0.25, -0.25, 0]}>
          <Fold theta={th} />
        </group>
      </Stage>
      <Top />
      <Lbl at={A("dobla")} x={540} y={430} title="cada pliegue" />
      <Lbl at={A("problema") - 0.1} x={540} y={500} title="= un problema" color={C.red} size={44} />
      <Mascot x={190} y={1310} s={0.3} g="explain" at={t0} />
    </AbsoluteFill>
  );
};

// 5. Arco exterior más largo que el interior (capas deslizando: extremos escalonados)
const S5: React.FC = () => {
  const { t } = useT();
  const t0 = A("Las");
  const sl = ease(t, A("recorrer") - 0.2, 1.0);
  return (
    <AbsoluteFill>
      <Stage>
        <Cam pos={[0, 1.1, 11]} look={[0, 0.8, 0]} />
        <group rotation={[0.18, -0.3, 0]}>
          <Fold theta={PI * 0.95} slide={sl} />
        </group>
      </Stage>
      <Top />
      <Lbl at={A("fuera") - 0.1} x={540} y={400} title="las de fuera recorren más" />
      <Lbl at={A("fuera")} x={540} y={1250} title="arco exterior" size={30} />
      <Lbl at={A("dentro", 1)} x={540} y={960} title="arco interior" size={26} color="#9fb0c8" />
      <Mascot x={170} y={1320} s={0.27} g="point" at={t0} look={[0.7, -0.3]} />
    </AbsoluteFill>
  );
};

// 6. Un lado se estira, el otro se aplasta
const S6: React.FC = () => {
  const { t } = useT();
  const t0 = A("lado");
  return (
    <AbsoluteFill>
      <Stage glare={[-0.8, 2.8, 2.2]}>
        <Cam pos={[0, 1.6, 8]} look={[0, 0.6, 0]} />
        <group rotation={[0.1, -0.15, 0]}>
          <Fold theta={PI * 0.97} />
        </group>
      </Stage>
      <Top />
      <Chevrons at={A("estira") - 0.1} cx={540} cy={860} r={330} />
      <Lbl at={A("estira") - 0.1} x={540} y={1230} title="se estira" size={36} />
      <Chevrons at={A("aplasta") - 0.1} cx={540} cy={860} r={130} inward color="#cfe0ff" />
      <Lbl at={A("aplasta") - 0.1} x={540} y={760} title="se aplasta" size={32} color={C.blue} />
      <Mascot x={890} y={1320} s={0.27} g="explain" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

// 7. Si las pegas del todo: capas bloqueadas en rojo, tirando unas de otras
const S7: React.FC = () => {
  const { t } = useT();
  const t0 = A("Si", 1);
  const red = ease(t, A("pegas") - 0.1, 0.8);
  const shake = t > A("tirar") ? Math.sin(t * 60) * 0.012 * ease(t, A("tirar"), 0.3) : 0;
  return (
    <AbsoluteFill>
      <Stage glare={[-1.4, 2.6, 2.4]}>
        <Cam pos={[1.2, 1.2, 10.5]} look={[0, 0.85, 0]} />
        <group rotation={[0.12, -0.3, 0]} position={[shake, 0, 0]}>
          <Fold theta={PI * 0.6} red={red} ticks={ticks} />
        </group>
      </Stage>
      <Top />
      <Lbl at={A("pegas") - 0.1} x={540} y={430} title="pegadas del todo" sub="sin poder deslizar" color={C.red} />
      <Mascot x={180} y={1320} s={0.28} g="shrug" at={t0} />
    </AbsoluteFill>
  );
};

// 8. Tensión en el pliegue → grietas o despegue (primer plano del fondo de la U)
const S8: React.FC = () => {
  const { t } = useT();
  const t0 = A("Toda");
  const red = 0.4 + 0.6 * ease(t, A("tensión") - 0.1, 0.8);
  const crack = ease(t, A("grietas") - 0.15, 0.6);
  return (
    <AbsoluteFill>
      <Stage glare={[0, 1.5, 3]}>
        <Cam pos={[0, 1.2, 10]} look={[0, 0.7, 0]} fov={34} />
        <group rotation={[0.1, -0.1, 0]}>
          <Fold theta={PI * 0.97} red={red} crack={crack} slide={-0.15 * crack} />
        </group>
      </Stage>
      <Top />
      <Lbl at={A("tensión") - 0.1} x={540} y={420} title="tensión en el pliegue" sub="→ grietas · despegue" color={C.red} />
      <Mascot x={880} y={1320} s={0.28} g="cheer" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

// 9. Imagina 10.000 pliegues: panel abriéndose y cerrándose, contador y pliegue que se enrojece
const S9: React.FC = () => {
  const { t } = useT();
  const t0 = A("Ahora");
  const dt = Math.max(0, t - t0);
  const speed = 1.5 + dt * 1.6;
  const ang = 0.55 * (1 - Math.cos(dt * speed * 2.2)) * 0.5 + 0.08;
  const cnt = Math.round(10000 * ease(t, A("10.000") - 0.4, 1.4, Easing.in(Easing.quad)));
  return (
    <AbsoluteFill>
      <Stage glare={[0, 2.5, 2]}>
        <Cam pos={[0, 5.5, 6.5]} look={[0, -0.6, 0]} fov={40} />
        <group rotation={[0, 0.35, 0]}>
          <FoldPanel angle={ang} crease={cnt / 10000} />
        </group>
      </Stage>
      <Top txt="SUPUESTO" />
      <Lbl at={t0 + 0.1} x={540} y={400} title="imagina" sub="un supuesto" />
      <Abs style={{ top: 470, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 120, color: cnt > 9000 ? C.red : C.text, letterSpacing: -3, opacity: ease(t, A("10.000") - 0.4, 0.3) }}>
        {cnt.toLocaleString("es-ES")} <span style={{ fontSize: 50, fontWeight: 700 }}>pliegues</span>
      </Abs>
      <Mascot x={180} y={1320} s={0.28} g="shrug" at={t0} />
    </AbsoluteFill>
  );
};

// 10. El adhesivo especial de Apple (cita) sobre la pila plana
const S10: React.FC = () => {
  const { t } = useT();
  const t0 = A("Por");
  const sp = useSp();
  const p = sp(A("Apple", 1) - 0.1);
  return (
    <AbsoluteFill>
      <Stage glare={[-1.5, 1.4, 2.6]}>
        <Cam pos={[0.5, 0.9, 6.5]} look={[0, -0.9, 0]} />
        <group rotation={[0.12, -0.2, 0]}>
          <Fold theta={0} half={3.4} />
        </group>
      </Stage>
      <Top txt="SECCIÓN: ILUSTRATIVA" />
      <Abs style={{ top: 400, left: 120, right: 120, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ borderRadius: 34, padding: "40px 46px", background: "linear-gradient(160deg, #f5f7fb, #dfe5ef)", boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
            <svg width={34} height={34} viewBox="0 0 26 26">
              <rect x={3} y={3} width={8} height={20} rx={2} fill="#0b0d12" />
              <rect x={15} y={3} width={8} height={20} rx={2} fill="#0b0d12" />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#0b0d12" }}>Apple · iPhone Duo</div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, lineHeight: 1.3, color: "#111522" }}>
            «…adhesivos a medida que dejan que las capas se <span style={{ color: K.blue }}>deslicen</span> y alivian la tensión al doblar…»
          </div>
          <div style={{ fontFamily: MONO, fontSize: 21, color: "#5b6476", marginTop: 20, letterSpacing: 1 }}>CITA TRADUCIDA · APPLE, SEPT. 2026</div>
        </div>
      </Abs>
      <Lbl at={A("unido") - 0.1} x={540} y={1060} title="lo mantiene todo unido" color={C.blue} size={36} />
      <Mascot x={880} y={1320} s={0.28} g="point" dir={-1} at={t0} look={[-0.6, -0.5]} />
    </AbsoluteFill>
  );
};

// 11. Deslizamiento microscópico: primer plano inclinado de las capas con las celdas del adhesivo moviéndose
const S11: React.FC = () => {
  const { t } = useT();
  const t0 = A("deja");
  const shift = Math.sin((t - t0) * 2.4) * 0.8;
  return (
    <AbsoluteFill>
      <Stage glare={[-2, 2.5, 1]}>
        <Cam pos={[-1.6, 1.4, 3.4]} look={[0.6, 0, 0]} fov={38} />
        <group rotation={[0, 0.25, -0.12]}>
          <Adhesive shift={shift} w={8} />
        </group>
      </Stage>
      <Top />
      <Lbl at={A("deslicen") - 0.2} x={540} y={420} title="deslizamiento microscópico" sub="siguen pegadas" color={C.blue} />
      <Mascot x={190} y={1320} s={0.28} g="explain" at={t0} />
    </AbsoluteFill>
  );
};

// 12. Al cerrar el móvil: bloqueadas (rojo) frente a unidas pero deslizando (azul)
const S12: React.FC = () => {
  const { t } = useT();
  const t0 = A("Al", 1);
  const th = PI * (0.3 + 0.67 * ease(t, t0, 1.4, Easing.inOut(Easing.cubic)));
  const sl = ease(t, A("mueve", 2) - 0.3, 0.9);
  return (
    <AbsoluteFill>
      <Stage glare={[0, 2.8, 2.2]}>
        <Cam pos={[0, 1.2, 13.5]} look={[0, 1.2, 0]} />
        <group position={[-1.05, 0, 0]} rotation={[0.15, -0.15, 0]}>
          <Fold theta={th} red={1} ticks={[-1.4, 1.4]} half={2.2} R={0.55} n={8} />
        </group>
        <group position={[1.05, 0, 0]} rotation={[0.15, -0.15, 0]}>
          <Fold theta={th} slide={sl} blue={1} ticks={[-1.4, 1.4]} half={2.2} R={0.55} n={8} />
        </group>
      </Stage>
      <Top />
      <Lbl at={t0 + 0.1} x={300} y={1180} title="bloqueadas" color={C.red} size={34} />
      <Lbl at={t0 + 0.3} x={780} y={1180} title="unidas, deslizando" color={C.blue} size={34} />
      <Lbl at={A("tensión", 1) - 0.1} x={540} y={420} title="adiós tensión" color={C.blue} />
      <Mascot x={900} y={1330} s={0.24} g="cheer" dir={-1} at={t0 + 0.2} />
    </AbsoluteFill>
  );
};

// 13. Como un taco de folios: hojas blancas que se doblan y deslizan
const S13: React.FC = () => {
  const { t } = useT();
  const t0 = A("Es");
  const th = PI * 0.92 * ease(t, t0 + 0.2, 1.4, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Stage glare={[-1.4, 2.6, 2.6]} glareI={18}>
        <Cam pos={[2.6, 1.8, 14]} look={[0, 0.9, 0]} />
        <group rotation={[0.2, -0.45, 0]}>
          <Fold theta={th} slide={1} paper n={14} gap={0.06} thick={0.035} depth={2.4} />
        </group>
      </Stage>
      <Top />
      <Lbl at={A("folios") - 0.2} x={540} y={420} title="un taco de folios" sub="pero cada hoja sigue pegada" />
      <Mascot x={880} y={1320} s={0.28} g="explain" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

// 14. "Deslizándose por dentro": título grande sobre las capas en V que deslizan
const S14: React.FC = () => {
  const { t } = useT();
  const t0 = A("sobrevive") - 0.4;
  const sl = 0.5 + 0.5 * Math.sin((t - t0) * 3);
  return (
    <AbsoluteFill>
      <Stage glare={[-1, 2, 2.5]}>
        <Cam pos={[3.6, 1.2, 9.5]} look={[0, 1.0, 0]} />
        <group rotation={[0.1, -0.6, 0]}>
          <Fold theta={PI * 0.75} slide={sl} ticks={ticks} blue={1} n={6} gap={0.11} />
        </group>
      </Stage>
      <Top />
      <BigTitle at={A("deslizándose") - 0.05} lines={["deslizándose"]} y={400} color={C.blue} size={104} />
      <Mascot x={190} y={1320} s={0.28} g="point" at={t0} look={[0.6, -0.4]} />
    </AbsoluteFill>
  );
};

// 15. ¿Te fiarías? El iPhone plegable abriéndose y cerrándose
const S15: React.FC = () => {
  const { t } = useT();
  const t0 = A("tú");
  const open = 0.5 + 0.5 * Math.cos((t - t0) * 2.2);
  return (
    <AbsoluteFill>
      <Stage glare={[0, 3, 2]}>
        <Cam pos={[2.6, 3.8, 6.6]} look={[0, 0.1, 0]} fov={36} />
        <group rotation={[0, -0.5, 0]}>
          <FoldPhone open={0.15 + 0.85 * open} />
        </group>
      </Stage>
      <Top />
      <DuoChip at={t0} y={380} />
      <Lbl at={A("fiarías") - 0.1} x={540} y={470} title="¿te fiarías?" size={56} />
      <Lbl at={A("comentarios") - 0.3} x={540} y={560} title="te leo en comentarios" sub="↓" color={K.teal} size={34} />
      <Mascot x={850} y={1330} s={0.34} g="shrug" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

// 16. Sígueme
const S16: React.FC = () => {
  const t0 = A("sígueme");
  return (
    <AbsoluteFill>
      <FollowPhone tIn={t0 - 0.2} tTap={t0 + 0.9} top={430} />
      <Mascot x={880} y={1340} s={0.3} g="wave" dir={-1} at={t0} />
    </AbsoluteFill>
  );
};

type Sc = { C: React.FC; from: number; caps?: boolean };
const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: A("Así") - 0.15 },
  { C: S3, from: A("Dentro") - 0.15 },
  { C: S4, from: A("cada") - 0.15 },
  { C: S5, from: A("Las") - 0.15 },
  { C: S6, from: A("lado") - 0.3 },
  { C: S7, from: A("Si", 1) - 0.15 },
  { C: S8, from: A("Toda") - 0.15 },
  { C: S9, from: A("Ahora") - 0.15 },
  { C: S10, from: A("Por") - 0.15 },
  { C: S11, from: A("deja") - 0.15 },
  { C: S12, from: A("Al", 1) - 0.15 },
  { C: S13, from: A("Es") - 0.15 },
  { C: S14, from: A("sobrevive") - 0.4 },
  { C: S15, from: A("tú") - 0.15 },
  { C: S16, from: A("sígueme") - 0.3 },
];

// ---------- subtítulos estilo referencia: caja oscura, palabras dichas en blanco y las siguientes en gris ----------
const chunks = (() => {
  const out: { w: string; start: number; end: number }[][] = [];
  let cur: { w: string; start: number; end: number }[] = [];
  timing.words.forEach((w) => {
    if (cur.length && (cur.map((x) => x.w).join(" ").length + w.w.length > 22 || cur.length >= 4)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();

const Subs: React.FC = () => {
  const { t } = useT();
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < (chunks[k + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.5) return null;
  const o = ease(t, c[0].start - 0.08, 0.12);
  return (
    <Abs style={{ top: 1395, left: 30, right: 30, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ padding: "14px 30px", borderRadius: 18, background: "rgba(22,24,30,0.88)", border: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 16, boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
        {c.map((w, k) => (
          <span key={k} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 58, color: t >= w.start - 0.03 ? C.text : "rgba(238,242,248,0.38)", whiteSpace: "nowrap" }}>
            {w.w}
          </span>
        ))}
      </div>
    </Abs>
  );
};

const TR = 0.3;
const Layer: React.FC<{ s: Sc; next?: Sc }> = ({ s, next }) => {
  const { t } = useT();
  const end = next ? next.from : DURATION + 10;
  if (t < s.from - 0.01 || t > end + TR) return null;
  const pin = s.from === 0 ? 1 : ease(t, s.from, 0.32);
  const pout = next ? ease(t, end, TR, Easing.in(Easing.cubic)) : 0;
  const scale = (1.06 - 0.06 * pin) * (1 + 0.02 * clamp01((t - s.from) / 4)) * (1 + 0.06 * pout);
  const blur = (1 - pin) * 12 + pout * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity: pin * (1 - pout), filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <s.C />
    </AbsoluteFill>
  );
};

export const IPhoneDuoReel: React.FC = () => {
  const { t } = useT();
  const fade = Math.min(clamp01(t / 0.2), clamp01((DURATION + 0.45 - t) / 0.45));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #141a26 0%, #07080b 62%)" }} />
      {SCENES.map((s, i) => (
        <Layer key={i} s={s} next={SCENES[i + 1]} />
      ))}
      <Subs />
      <Abs style={{ top: 250, left: 70, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: K.teal, boxShadow: `0 0 16px ${K.teal}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "rgba(244,246,250,0.8)", letterSpacing: 1 }}>noticiasde.ia</div>
      </Abs>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6))", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {timing.placeholder ? null : <Audio src={staticFile("mix/iphoneduo.wav")} />}
    </AbsoluteFill>
  );
};
