// "Primer paciente tratado con un virus diseñado por IA" (2026-10-27): Estilo 2, voz IA (ElevenLabs, Juanjo).
// Fago dibujado en SVG (cabeza hexagonal, cola y patas) atacando bacterias. Anclas con A("palabra", n).
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import timingJson from "../virus.timing.json";
import { Abs, Avatar, Burst, clamp01, ease, FollowPhone, In, K, makeA, MONO, MotionReel, Pill, SANS, Scene, Sparks, Tag, Timing, TitleWords, typed, useT } from "../kit/motion";
import { Card, Ico, Stamp } from "../anthropic/AnthropicReel";

const timing = timingJson as Timing;
export const DURATION = timing.duration;
const A = makeA(timing.words);
const BIO = "#3DDC84";

// ---------- piezas propias ----------
// Fago: cabeza hexagonal con ADN, cola y patas que se doblan (legs 0..1)
const Phage: React.FC<{ size: number; color?: string; legs?: number; glow?: boolean }> = ({ size, color = K.teal, legs = 0, glow = true }) => {
  const { t } = useT();
  const wig = Math.sin(t * 6) * 4 * (1 - legs);
  return (
    <svg viewBox="0 0 100 160" style={{ width: size, height: size * 1.6, overflow: "visible", filter: glow ? `drop-shadow(0 0 ${size * 0.08}px ${color})` : undefined }}>
      <polygon points="50,4 82,22 82,58 50,76 18,58 18,22" fill={`${color}22`} stroke={color} strokeWidth={5} strokeLinejoin="round" />
      <path d="M36 30 C50 40 50 50 64 56 M64 30 C50 40 50 50 36 56" stroke={color} strokeWidth={3} fill="none" opacity={0.8} />
      <rect x="44" y="76" width="12" height="44" rx="3" fill={`${color}33`} stroke={color} strokeWidth={4} />
      <path d="M40 122 H60" stroke={color} strokeWidth={5} strokeLinecap="round" />
      {[-1, 1].map((s) =>
        [0, 1].map((k) => {
          const x0 = 50 + s * (6 + k * 4);
          const spread = 18 + k * 12 - legs * 6;
          return (
            <path
              key={`${s}${k}`}
              d={`M${x0} 122 L${50 + s * spread} ${140 - legs * 4 + wig * s * 0.3} L${50 + s * (spread + 6 - legs * 10)} ${156 - legs * 2}`}
              stroke={color}
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })
      )}
    </svg>
  );
};

// Bacteria: cápsula con flagelos; `dead` la rompe en trozos
const Bacterium: React.FC<{ w: number; color?: string; dead?: number; inside?: number }> = ({ w, color = K.red, dead = 0, inside = 0 }) => {
  const { t } = useT();
  const h = w * 0.48;
  if (dead >= 1) return null;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg viewBox="0 0 200 96" style={{ position: "absolute", inset: 0, width: w, height: h, overflow: "visible", opacity: 1 - dead }}>
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${196} ${30 + k * 18} q 18 ${Math.sin(t * 5 + k) * 10} 36 0 t 36 0`} stroke={color} strokeWidth={3} fill="none" opacity={0.6} />
        ))}
        <rect x={4 - dead * 30} y={4} width={192} height={88} rx={44} fill={`${color}26`} stroke={color} strokeWidth={6} transform={`rotate(${dead * 20} 100 48)`} />
        {Array.from({ length: Math.round(inside * 6) }).map((_, k) => (
          <polygon key={k} transform={`translate(${40 + k * 24} ${38 + (k % 2) * 16}) scale(0.5)`} points="0,-12 10,-6 10,6 0,12 -10,6 -10,-6" fill={K.teal} />
        ))}
      </svg>
    </div>
  );
};

// Hebra de ADN en letras con una zona reescrita en verde
const DNA: React.FC<{ at: number; rewrite: number }> = ({ at, rewrite }) => {
  const { t } = useT();
  const base = "ATGCGTACCTAGGCTTACGATCGGATCCA";
  const neu = "GGCATTACGCTA";
  const from = 9;
  const k = Math.floor(clamp01((t - rewrite) / 1.2) * neu.length);
  const s = base.slice(0, from) + neu.slice(0, k) + base.slice(from + k, from + neu.length) + base.slice(from + neu.length);
  return (
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, letterSpacing: 6, color: K.dim, opacity: ease(t, at, 0.3), lineHeight: 1.6, textAlign: "center", width: 900 }}>
      {s.split("").map((c, i) => {
        const inZone = i >= from && i < from + neu.length;
        const done = inZone && i - from < k;
        return (
          <span key={i} style={{ color: done ? BIO : inZone && t > rewrite - 0.4 ? K.amber : K.dim, textShadow: done ? `0 0 16px ${BIO}` : undefined }}>
            {c}
          </span>
        );
      })}
    </div>
  );
};

// Jeringuilla con líquido turquesa que baja
const Syringe: React.FC<{ size: number; push: number }> = ({ size, push }) => (
  <svg viewBox="0 0 220 80" style={{ width: size, height: size * 0.36, overflow: "visible", filter: `drop-shadow(0 0 20px ${K.teal}88)` }}>
    <rect x="40" y="18" width="120" height="44" rx="8" fill="rgba(255,255,255,0.06)" stroke={K.text} strokeWidth={4} />
    <rect x={44 + push * 80} y="22" width={112 - push * 80} height="36" rx="5" fill={`${K.teal}AA`} />
    <rect x={10 + push * 80} y="32" width="34" height="16" fill={K.text} />
    <rect x={0 + push * 80} y="14" width="12" height="52" rx="4" fill={K.text} />
    <path d="M160 40 H214" stroke={K.text} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

// ---------- escenas ----------
// 1. "¿Te imaginas inyectarle a un ser humano algo diseñado por una IA? Pues deja de imaginarlo… porque ya ha pasado.
//     Lo que le han metido es un virus que no ha diseñado ningún humano."
const S1: React.FC = () => {
  const { t } = useT();
  const tI = A("inyectarle");
  const tH = 1e9; // en la grabación no dice "…ningún humano"
  const tIA = A("ia", 0);
  const tP = A("pasado");
  const early = 1;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, textAlign: "center" }}>
        <In at={0}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: K.text, letterSpacing: -2 }}>
            ¿Te <span style={{ color: K.teal }}>imaginas</span>…?
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 830, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24, alignItems: "center", opacity: early }}>
        <In at={tIA - 0.15} s0={0.5}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Ico k="bot" size={100} color={K.teal} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: K.text }}>
              diseñado por <span style={{ color: K.teal }}>IA</span>
            </div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: early }}>
        <Stamp at={tP - 0.1} text="YA HA PASADO" color={K.amber} size={62} />
      </Abs>
      <Abs style={{ top: 470, left: 120 }}>
        <In at={A("ser") - 0.1}>
          <div style={{ width: 300, height: 300, borderRadius: 150, background: K.panel, border: `3px solid ${K.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico k="user" size={200} color={K.text} />
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 560, left: 470 }}>
        <In at={tI - 0.15} x={150} y={0}>
          <Syringe size={480} push={ease(t, tI + 0.2, 1.0)} />
        </In>
      </Abs>
      <Abs style={{ top: 830, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, alignItems: "center", opacity: 1 - early }}>
        <In at={tH - 0.15}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: 1 - 0.5 * ease(t, tH + 0.3, 0.3) }}>
            <Ico k="user" size={90} color={K.dim} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: K.dim, textDecoration: t > tH + 0.3 ? "line-through" : undefined }}>humano</div>
          </div>
        </In>
        <In at={tH + 0.3} s0={0.5}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Ico k="bot" size={100} color={K.teal} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: K.teal, textShadow: `0 0 40px ${K.teal}` }}>IA</div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 990, left: 0, right: 0, textAlign: "center" }}>
        <In at={1e9}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 100, letterSpacing: -3, color: K.text }}>
            un <span style={{ color: BIO, textShadow: `0 0 40px ${BIO}88` }}>virus</span>
          </div>
        </In>
      </Abs>
      <Burst at={tIA} x={540} y={880} color={K.teal} r={300} />
      <Burst at={tP} x={540} y={1060} color={K.amber} r={400} />
    </AbsoluteFill>
  );
};

// 2. "Lo anunció la semana pasada Radical Numerics, una startup de San Francisco. Dice que es la primera vez en la historia."
const S2: React.FC = () => {
  const tR = A("radical");
  return (
    <AbsoluteFill>
      <Abs style={{ top: 340, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("semana") - 0.1}>
          <Tag color={K.dim} size={30}>
            20 de octubre de 2026
          </Tag>
        </In>
      </Abs>
      <Abs style={{ top: 430, left: 0, right: 0, textAlign: "center" }}>
        <In at={tR - 0.1}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, lineHeight: 0.95, letterSpacing: -3, color: K.text, textShadow: `0 0 50px ${BIO}55` }}>
            RADICAL
            <br />
            NUMERICS
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 720, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("startup") - 0.1}>
          <Pill color={BIO} size={34}>
            startup · San Francisco
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 860, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Stamp at={A("primera") - 0.05} text="PRIMERA VEZ" color={K.amber} size={88} />
      </Abs>
      <Abs style={{ top: 1060, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("historia") - 0.1}>
          <Tag color={K.dim} size={28}>
            según la propia empresa
          </Tag>
        </In>
      </Abs>
      <Sparks at={A("primera")} x={540} y={920} color={K.amber} />
    </AbsoluteFill>
  );
};

// 3. "Pero tranquilo: no es un virus para humanos. Es un fago, un virus que solo ataca a bacterias. Se pega…, se mete…, se multiplica… y las revienta."
const S3: React.FC = () => {
  const { t } = useT();
  const tF = A("fago", 0);
  const tP = A("pega");
  const tM = A("mete");
  const tMu = A("multiplica");
  const tR = A("revienta");
  const approach = ease(t, tP - 0.4, 0.5);
  const inside = ease(t, tMu, 0.9);
  const dead = ease(t, tR, 0.35);
  const label = t > tR ? "revienta" : t > tMu ? "se multiplica" : t > tM ? "se mete dentro" : t > tP ? "se pega" : null;
  return (
    <AbsoluteFill>
      <TitleWords
        top={320}
        size={92}
        items={[
          { w: "Es", at: A("es", 2) },
          { w: "un", at: A("es", 2) + 0.05 },
          { w: "FAGO", at: tF, color: K.teal },
        ]}
      />
      <Abs style={{ top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, opacity: 1 - ease(t, tF - 0.25, 0.2) }}>
        <In at={A("tranquilo") - 0.1}>
          <Pill color={BIO} size={40}>
            tranquilo
          </Pill>
        </In>
        <In at={A("humanos") - 0.2}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ position: "relative", width: 150, height: 150 }}>
              <Ico k="user" size={150} color={K.text} />
              <div style={{ position: "absolute", inset: 0, opacity: ease(t, A("humanos"), 0.2) }}>
                <Ico k="x" size={150} color={K.red} />
              </div>
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: K.text }}>no ataca a humanos</div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 450, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("solo") - 0.1}>
          <Tag color={K.dim} size={30}>
            solo ataca a bacterias
          </Tag>
        </In>
      </Abs>
      <Abs style={{ top: 560 + approach * 140, left: 540 - 85 }}>
        <In at={tF - 0.1} s0={0.4}>
          <div style={{ opacity: 1 - ease(t, tM + 0.2, 0.3) }}>
            <Phage size={170} legs={approach} />
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 1010, left: 540 - 260 }}>
        <In at={A("bacterias") - 0.15}>
          <Bacterium w={520} dead={dead} inside={inside} />
        </In>
      </Abs>
      {label ? (
        <Abs style={{ top: 1170, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill color={t > tR ? K.red : K.teal} size={36}>
            {label}
          </Pill>
        </Abs>
      ) : null}
      <Burst at={tR} x={540} y={1135} color={K.red} r={420} />
      <Sparks at={tR} x={540} y={1135} color={K.teal} n={20} dist={500} />
    </AbsoluteFill>
  );
};

// 4. "El paciente tenía una infección que ya no respondía a los antibióticos. Y las superbacterias ya matan a más de un millón de personas al año."
const S4: React.FC = () => {
  const { t } = useT();
  const tAb = A("antibioticos");
  const tMil = A("millon");
  const n = Math.round(ease(t, tMil - 0.3, 0.9) * 1.27 * 100) / 100;
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("infeccion") - 0.15}>
          <Pill color={K.red} size={36}>
            infección resistente
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 460, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
        {[0, 1, 2].map((i) => (
          <In key={i} at={tAb - 0.2 + i * 0.1}>
            <div style={{ position: "relative", width: 200, height: 200, borderRadius: 40, background: K.panel, border: `2px solid ${K.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 70, height: 150, borderRadius: 35, background: `linear-gradient(180deg, ${K.text} 50%, ${K.blue} 50%)`, transform: "rotate(35deg)" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: ease(t, tAb + 0.3 + i * 0.12, 0.2) }}>
                <Ico k="x" size={170} color={K.red} />
              </div>
            </div>
          </In>
        ))}
      </Abs>
      <Abs style={{ top: 720, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("superbacterias") - 0.15}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: K.text }}>Las superbacterias matan</div>
        </In>
      </Abs>
      <Abs style={{ top: 800, left: 0, right: 0, textAlign: "center" }}>
        <In at={tMil - 0.3} s0={0.5}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, letterSpacing: -6, color: K.red, textShadow: `0 0 60px ${K.red}88`, lineHeight: 1 }}>{`+${n.toFixed(2).replace(".", ",")} M`}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: K.text, marginTop: 10 }}>personas al año</div>
        </In>
      </Abs>
      <Abs style={{ top: 1110, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("ano") - 0.1}>
          <Tag color={K.dim} size={24}>
            The Lancet, datos de 2019
          </Tag>
        </In>
      </Abs>
      <Burst at={tMil + 0.6} x={540} y={900} color={K.red} r={450} />
    </AbsoluteFill>
  );
};

// 5. "El problema es que encontrar el fago justo para cada bacteria puede llevar meses."
const S5: React.FC = () => {
  const { t } = useT();
  const tE = A("encontrar");
  const tMe = A("meses");
  const found = t > tMe + 0.2;
  return (
    <AbsoluteFill>
      <TitleWords
        top={330}
        size={84}
        items={[
          { w: "Buscar", at: A("problema") },
          { w: "el", at: A("justo") - 0.1 },
          { w: "fago", at: A("fago", 1) },
          { w: "justo", at: A("justo"), color: K.teal },
        ]}
      />
      <Abs style={{ top: 520, left: 90, right: 90, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 18 }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const scan = Math.floor((t - tE) * 8) % 18;
          const on = t > tE && scan === i;
          return (
            <In key={i} at={tE + i * 0.03} s0={0.6}>
              <div style={{ height: 150, borderRadius: 20, background: K.panel, border: `2px solid ${on ? K.amber : K.line}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? `0 0 30px ${K.amber}66` : undefined }}>
                <div style={{ transform: "scale(0.9)" }}>
                  <Phage size={56} color={on ? K.amber : K.dim} glow={false} legs={1} />
                </div>
              </div>
            </In>
          );
        })}
      </Abs>
      <Abs style={{ top: 1080, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tMe - 0.15} s0={0.5}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: K.dim }}>tiempo:</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: K.amber, textShadow: `0 0 40px ${K.amber}88` }}>MESES</div>
          </div>
        </In>
      </Abs>
      {found ? null : null}
    </AbsoluteFill>
  );
};

// 6. "Así que su IA, Omnii-1, entrenada con genomas de fagos, reescribió la parte del virus que reconoce a la bacteria."
const S6: React.FC = () => {
  const { t } = useT();
  const tRe = A("reescribio");
  const tRc = A("reconoce");
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("ia", 1) - 0.1}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 24 }}>
            <Ico k="brain" size={110} color={BIO} />
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 92, color: K.text, textShadow: `0 0 40px ${BIO}88` }}>Omnii-1</div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 490, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("entrenada") - 0.1}>
          <Pill color={BIO} size={30}>
            entrenada con genomas de fagos
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 620, left: 90 }}>
        <DNA at={A("genomas") - 0.2} rewrite={tRe} />
      </Abs>
      <Abs style={{ top: 830, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 60, alignItems: "flex-end" }}>
        <In at={tRe - 0.2}>
          <Phage size={150} color={t > tRc ? BIO : K.teal} legs={0.3} />
        </In>
        <In at={tRc - 0.15} x={120} y={0}>
          <Bacterium w={340} />
        </In>
      </Abs>
      <Abs style={{ top: 1170, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={tRc - 0.1}>
          <Tag color={BIO} size={28}>
            la "llave" que reconoce a la bacteria
          </Tag>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 7. "En el laboratorio, la mezcla acabó con la bacteria del paciente."
const S7: React.FC = () => {
  const { t } = useT();
  const tA = A("acabo");
  return (
    <AbsoluteFill>
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("laboratorio") - 0.15}>
          <Pill color={K.violet} size={36}>
            en el laboratorio
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 470, left: 540 - 330 }}>
        <In at={A("laboratorio")} s0={0.6}>
          <div style={{ position: "relative", width: 660, height: 660, borderRadius: 330, background: "radial-gradient(circle, rgba(255,255,255,0.05), rgba(255,255,255,0.02))", border: `6px solid ${K.line}`, boxShadow: `0 0 0 18px rgba(255,255,255,0.03)` }}>
            {Array.from({ length: 11 }).map((_, i) => {
              const a = i * 2.4;
              const r = 80 + (i % 4) * 55;
              const d = ease(t, tA + (i % 5) * 0.1, 0.3);
              return (
                <Abs key={i} style={{ left: 330 + Math.cos(a) * r - 60, top: 330 + Math.sin(a) * r - 30, transform: `rotate(${i * 33}deg)` }}>
                  <Bacterium w={120} dead={d} />
                </Abs>
              );
            })}
            {Array.from({ length: 8 }).map((_, i) => (
              <Abs key={`p${i}`} style={{ left: 330 + Math.cos(i * 0.8) * 230 - 18, top: 330 + Math.sin(i * 0.8) * 230 - 30, opacity: ease(t, A("mezcla") + i * 0.05, 0.3) }}>
                <Phage size={36} legs={0.5} glow={false} />
              </Abs>
            ))}
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Stamp at={tA + 0.2} text="ELIMINADA" color={BIO} size={70} rot={-5} />
      </Abs>
      <Sparks at={tA} x={540} y={800} color={BIO} n={18} dist={380} />
    </AbsoluteFill>
  );
};

// 8. "¿Y funcionó en la persona? Aún no lo sabemos. No han publicado resultados ni un estudio revisado."
const S8: React.FC = () => {
  const { t } = useT();
  const tS = A("sabemos");
  return (
    <AbsoluteFill>
      <TitleWords
        top={330}
        size={96}
        items={[
          { w: "¿Y", at: A("funciono") - 0.1 },
          { w: "funcionó?", at: A("funciono"), color: K.amber },
        ]}
      />
      <Abs style={{ top: 470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("persona") - 0.1} s0={0.5}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 260, color: K.amber, lineHeight: 1, textShadow: `0 0 60px ${K.amber}88`, transform: `rotate(${Math.sin(t * 3) * 6}deg)` }}>?</div>
        </In>
      </Abs>
      <Abs style={{ top: 760, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Stamp at={tS - 0.1} text="AÚN NO SE SABE" color={K.amber} size={64} rot={-4} />
      </Abs>
      <Abs style={{ top: 920, left: 130 }}>
        <In at={A("resultados") - 0.15}>
          <Card icon="x" label="Sin resultados" color={K.red} />
        </In>
      </Abs>
      <Abs style={{ top: 1070, left: 130 }}>
        <In at={A("estudio") - 0.15}>
          <Card icon="book" label="Sin estudio revisado" color={K.red} />
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 9. "Y ojo: si una IA puede diseñar virus que curan… también preocupa qué más podría diseñar."
const S9: React.FC = () => {
  const { t } = useT();
  const tC = A("cura|curan");
  const tP = A("preocupa");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 60%, ${K.red}${t > tP ? "26" : "00"}, transparent 60%)` }} />
      <Abs style={{ top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In at={A("ojo") - 0.15}>
          <Pill color={K.red} size={40}>
            ojo
          </Pill>
        </In>
      </Abs>
      <Abs style={{ top: 500, left: 90 }}>
        <In at={Math.min(tC - 0.2, A("ojo") + 0.4)}>
          <div style={{ width: 420, height: 520, borderRadius: 34, background: K.panel, border: `3px solid ${BIO}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: `0 0 60px ${BIO}33` }}>
            <Phage size={140} color={BIO} legs={0.4} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: K.text }}>que curan</div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 500, left: 570 }}>
        <In at={tP - 0.15}>
          <div style={{ width: 420, height: 520, borderRadius: 34, background: K.panel, border: `3px solid ${K.red}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: `0 0 60px ${K.red}44` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, color: K.red, lineHeight: 1, textShadow: `0 0 40px ${K.red}` }}>?</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: K.text }}>¿qué más?</div>
          </div>
        </In>
      </Abs>
      <Abs style={{ top: 1100, left: 0, right: 0, textAlign: "center" }}>
        <In at={A("disenar", 1) - 0.1}>
          <Tag color={K.dim} size={26}>
            el gran debate de la bioseguridad
          </Tag>
        </In>
      </Abs>
    </AbsoluteFill>
  );
};

// 10. "¿Tú te dejarías tratar con un virus hecho por IA?"
const S10: React.FC = () => {
  const { t } = useT();
  const tD = A("dejarias");
  const tIA = A("ia", 3);
  return (
    <AbsoluteFill>
      <TitleWords
        top={330}
        size={86}
        items={[
          { w: "¿Te", at: tD - 0.1 },
          { w: "dejarías", at: tD },
          { w: "tratar?", at: A("tratar"), color: K.teal },
        ]}
      />
      <Abs style={{ top: 560, left: 540 - 240 }}>
        <In at={tD - 0.2}>
          <Syringe size={480} push={ease(t, tD, 1.4)} />
        </In>
      </Abs>
      <Abs style={{ top: 760, left: 540 - 85 }}>
        <In at={tIA - 0.2} s0={0.4}>
          <Phage size={170} legs={0.2} />
        </In>
      </Abs>
      <Abs style={{ top: 1090, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, opacity: ease(t, tIA, 0.4) }}>
        <Pill color={BIO} size={44}>
          Sí
        </Pill>
        <Pill color={K.red} size={44}>
          No
        </Pill>
      </Abs>
    </AbsoluteFill>
  );
};

// 11. "Sígueme en noticiasde.ia."
const S11: React.FC = () => {
  const tS = A("sigueme");
  return (
    <AbsoluteFill>
      <Abs style={{ top: 310, left: 0, right: 0, textAlign: "center" }}>
        <In at={tS - 0.1}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: K.text, letterSpacing: -2, lineHeight: 1.05 }}>
            Sígueme en
            <br />
            <span style={{ color: K.teal, textShadow: `0 0 40px ${K.teal}88` }}>noticiasde.ia</span>
          </div>
        </In>
      </Abs>
      <FollowPhone tIn={tS - 0.25} tTap={A("noticiasde.ia") + 0.25} />
    </AbsoluteFill>
  );
};

// ---------- montaje ----------
export const SCENES: Scene[] = [
  { C: S1, from: 0 },
  { C: S2, from: A("anuncio") - 0.2 },
  { C: S3, from: A("pero") - 0.2 },
  { C: S4, from: A("tenia") - 0.45 },
  { C: S5, from: A("problema") - 0.4 },
  { C: S6, from: A("asi") - 0.2 },
  { C: S7, from: A("laboratorio") - 0.45 },
  { C: S8, from: A("funciono") - 0.4 },
  { C: S9, from: A("ojo") - 0.4 },
  { C: S10, from: A("dejarias") - 0.45 },
  { C: S11, from: A("sigueme") - 0.2, caps: false },
];

export const VirusReel: React.FC = () => <MotionReel scenes={SCENES} timing={timing} tint={BIO} audio={<Audio src={staticFile("mix/virus.wav")} />} />;

// Miniatura 1080x1920: titular grande en el centro, libres ~250 px arriba y ~400 px abajo
export const VirusThumb: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${BIO}33, transparent 55%)` }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.035) 1.5px, transparent 1.5px)", backgroundSize: "54px 54px" }} />
    <Abs style={{ top: 300, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
        <Avatar size={74} mascot />
        <Pill size={40} color={BIO}>
          primera vez
        </Pill>
      </div>
    </Abs>
    <Abs style={{ top: 440, left: 540 - 140 }}>
      <Phage size={280} color={K.teal} legs={0.3} />
    </Abs>
    <Abs style={{ top: 1000, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, lineHeight: 0.98, letterSpacing: -4, color: K.text, textShadow: "0 10px 50px rgba(0,0,0,0.8)" }}>
        UN VIRUS
        <br />
        <span style={{ color: BIO, textShadow: `0 0 60px ${BIO}AA` }}>DISEÑADO</span>
        <br />
        POR IA
      </div>
    </Abs>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))" }} />
  </AbsoluteFill>
);
