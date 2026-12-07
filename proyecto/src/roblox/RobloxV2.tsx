// Episodio 2 del quiz de oficina, versión 2 (2026-11-12): rehecho con planos grabados en Roblox Studio real
// (oficina, Daud, Lucía y hackers animados por script) + la misma voz aprobada. Clips en public/rbx2/.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, getInputProps, staticFile, Easing } from "remotion";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import { Abs, clamp01, ease, useSp, useT, FollowPhone } from "../kit/motion";
import timingJson from "../roblox.timing.json";
import envJson from "../roblox.env.json";
// ---------------- tiempos (de la voz real) ----------------
type Wd = { w: string; start: number; end: number; who: string; seg: string };
const timing = timingJson as { duration: number; words: Wd[]; segs: { id: string; who: string; from: number; to: number }[] };
const ENV = envJson as number[];
const SG = Object.fromEntries(timing.segs.map((s) => [s.id, s])) as Record<string, { id: string; who: string; from: number; to: number }>;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = (word: string, n = 0) => {
  const h = timing.words.filter((x) => norm(x.w) === norm(word))[n];
  if (!h) throw new Error("Palabra no encontrada: " + word);
  return h.start;
};
export const DURATION = timing.duration + 0.4;
const speaking = (t: number, who: string) => timing.segs.some((s) => s.who === who && t >= s.from && t < s.to);
const mouthAt = (t: number) => ENV[Math.max(0, Math.min(ENV.length - 1, Math.floor(t * 30)))] ?? 0;

const TL = {
  click: A("calzoncillos", 0) - 0.1,
  door: SG.d1.to + 0.2,
  hackIn: SG.d1.to + 0.35,
  alert: SG.h1.to + 0.05,
  lucStand: SG.l1.from - 0.1,
  tension: SG.n2.from - 0.15,
  sends: A("mandado"),
  shades: SG.h2.from - 0.2,
  quiz: SG.n3.from - 0.05,
  cd0: SG.n3.to + 0.95,
  reveal: SG.n4.from,
  card: SG.n4.to + 0.15,
  steps: [SG.n5.from, SG.n6.from, SG.n7.from],
  fling: A("echar"),
  phone: SG.n7.from + 0.2,
  d3: SG.d3.from,
  l2: SG.l2.from,
  rain: A("super") - 0.15,
  cta: SG.n8.from - 0.05,
  sigueme: A("sigueme"),
};

const INK = "#14161c";
const YEL = "#FFD43B";
const GREEN = "#2fb24c";
const RED = "#e0302c";
const BOLD = "Montserrat, Inter, sans-serif";
const UI = "Inter, sans-serif";

// ---------------- reparto ----------------
const Brand: React.FC = () => (
  <Abs style={{ left: 56, top: 150, fontFamily: BOLD, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: "#fff", WebkitTextStroke: `2px ${INK}`, textShadow: `3px 3px 0 ${INK}` }}>
    noticiasde.ia
  </Abs>
);

const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string }> = ({ children, bg = YEL, color = INK }) => (
  <span style={{ display: "inline-block", background: bg, color, fontFamily: BOLD, fontWeight: 900, fontSize: 28, letterSpacing: 3, padding: "6px 16px", borderRadius: 10, border: `3px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}>
    {children}
  </span>
);

const outline = `-3px -3px 0 ${INK}, 3px -3px 0 ${INK}, -3px 3px 0 ${INK}, 3px 3px 0 ${INK}, 0 6px 0 ${INK}`;

const Hook: React.FC = () => {
  const { t } = useT();
  if (t > SG.d1.from) return null;
  const out = ease(t, SG.d1.from - 0.3, 0.25);
  const words = timing.words.filter((w) => w.seg === "n1");
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Abs style={{ left: 56, top: 250 }}>
        <Tag>CIBERSEGURIDAD</Tag>
      </Abs>
      <Abs style={{ left: 56, right: 56, top: 320, fontFamily: BOLD, fontWeight: 900, fontSize: 60, lineHeight: 1.08, color: "#fff", textShadow: outline }}>
        {words.map((x, i) => {
          const k = ease(t, x.start - 0.05, 0.15);
          const hi = ["calzoncillos", "pdf"].includes(norm(x.w));
          return (
            <span key={i} style={{ opacity: 0.2 + 0.8 * k, color: hi && k > 0.5 ? YEL : "#fff", display: "inline-block", marginRight: 18 }}>
              {x.w}
            </span>
          );
        })}
      </Abs>
    </AbsoluteFill>
  );
};

const PROVS = ["Telas Martínez S.L.", "Logística Norte", "Cafés del Sur", "Papelería Ruiz", "Imprenta Gómez", "Transportes Vega", "Limpiezas Sol", "Muebles Arce", "Software Delta", "Catering Luna"];
/** Bandeja de salida: los hackers mandan el PDF a todos los proveedores */
const Outbox: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.tension + 0.1 || t > SG.h2.from - 0.1) return null;
  const k = sp(TL.tension + 0.15, 200, 15);
  const out = ease(t, SG.h2.from - 0.4, 0.3);
  const n = t < TL.sends ? 0 : Math.min(148, Math.floor((t - TL.sends) * 26));
  const rows = Math.min(5, Math.floor(Math.max(0, t - TL.sends) / 0.28) + (t >= TL.sends ? 1 : 0));
  return (
    <Abs style={{ left: 60, right: 60, top: 250, transform: `translateY(${(1 - k) * -80}px) scale(${0.95 + 0.05 * k})`, opacity: k * (1 - out), transformOrigin: "top center" }}>
      <div style={{ background: "#fff", borderRadius: 22, border: `3px solid ${INK}`, boxShadow: "0 24px 60px rgba(0,0,0,0.35)", overflow: "hidden", fontFamily: UI }}>
        <div style={{ background: "#1f2430", color: "#fff", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 800, fontSize: 28 }}>Enviados · daud.ahmed</span>
          <span style={{ background: RED, padding: "4px 14px", borderRadius: 10, fontWeight: 800, fontSize: 28 }}>{n}</span>
        </div>
        <div style={{ padding: "6px 0" }}>
          {Array.from({ length: rows }).map((_, i) => {
            const idx = Math.floor(Math.max(0, t - TL.sends) / 0.28) - i;
            const name = PROVS[((idx % PROVS.length) + PROVS.length) % PROVS.length];
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 24px", borderBottom: "2px solid #eef0f4", opacity: i === 0 ? ease(t, TL.sends + idx * 0.28, 0.12) : 1 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 28, color: INK }}>Para: {name}</div>
                  <div style={{ fontWeight: 500, fontSize: 24, color: "#6b7280" }}>Re: pedido · catalogo_otoño.pdf</div>
                </div>
                <span style={{ color: GREEN, fontWeight: 800, fontSize: 24 }}>Enviado</span>
              </div>
            );
          })}
          {rows === 0 && <div style={{ padding: "22px 24px", fontSize: 28, color: "#9aa0ab", fontWeight: 600 }}>Preparando envíos…</div>}
        </div>
      </div>
    </Abs>
  );
};

const OPC = ["Cambiar solo la contraseña de Daud", "Llamar a Enrica", "Tirar el portátil de Daud por la ventana", "Cerrar sesiones, clave nueva con 2FA y avisar por teléfono"];
const CORRECTA = 3;

const Check: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width="40" height="40" viewBox="0 0 40 40">
    {ok ? <path d="M8 21 L17 30 L33 10" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /> : <path d="M11 11 L29 29 M29 11 L11 29" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />}
  </svg>
);

const Quiz: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.quiz - 0.05 || t > TL.card) return null;
  const reveal = t >= TL.reveal;
  const nLeft = Math.min(5, Math.ceil(((TL.reveal - t) / (TL.reveal - TL.cd0)) * 5));
  const bar = clamp01((TL.reveal - t) / (TL.reveal - TL.cd0));
  const fade = ease(t, TL.card - 0.3, 0.3);
  const words = timing.words.filter((w) => w.seg === "n3");
  return (
    <AbsoluteFill style={{ opacity: 1 - fade }}>
      <Abs style={{ left: 56, top: 250 }}>
        <Tag bg={RED} color="#fff">¿QUÉ HARÍAS TÚ?</Tag>
      </Abs>
      <Abs style={{ left: 56, right: 56, top: 320, fontFamily: BOLD, fontWeight: 900, fontSize: 62, lineHeight: 1.08, color: "#fff", textShadow: outline }}>
        {words.map((x, i) => (
          <span key={i} style={{ opacity: 0.25 + 0.75 * ease(t, x.start - 0.05, 0.15), display: "inline-block", marginRight: 16, color: norm(x.w) === "lucia" ? YEL : "#fff" }}>
            {x.w}
          </span>
        ))}
      </Abs>
      {OPC.map((o, i) => {
        const k = sp(SG.n3.to - 0.6 + i * 0.16, 230, 14);
        const ok = i === CORRECTA;
        const bg = reveal ? (ok ? GREEN : "#b9bec8") : "#ffffff";
        const pop = ok && reveal ? 1 + 0.05 * Math.sin(Math.min(1, (t - TL.reveal) / 0.3) * Math.PI) : 1;
        return (
          <Abs key={i} style={{ left: 56, top: 1080 + i * 118, width: 968, transform: `translateX(${(1 - k) * -90}px) scale(${pop})`, opacity: k * (reveal && !ok ? 0.8 : 1) }}>
            <div style={{ background: bg, border: `4px solid ${INK}`, borderRadius: 20, boxShadow: `6px 6px 0 ${INK}`, minHeight: 100, display: "flex", alignItems: "center", gap: 20, padding: "6px 18px" }}>
              <div style={{ minWidth: 64, height: 64, borderRadius: 14, background: reveal ? (ok ? "#1d8a36" : "#8a2a2a") : YEL, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BOLD, fontWeight: 900, fontSize: 38, color: INK }}>
                {reveal ? <Check ok={ok} /> : "ABCD"[i]}
              </div>
              <div style={{ fontFamily: BOLD, fontWeight: 800, fontSize: 34, lineHeight: 1.12, color: reveal ? (ok ? "#fff" : "#4a4f59") : INK, textDecoration: reveal && !ok ? "line-through" : "none" }}>{o}</div>
            </div>
          </Abs>
        );
      })}
      {!reveal && t > TL.cd0 - 0.2 && (
        <Abs style={{ left: 56, top: 1570, display: "flex", alignItems: "center", gap: 26, opacity: ease(t, TL.cd0 - 0.2, 0.2) }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: nLeft <= 2 ? RED : YEL, border: `4px solid ${INK}`, boxShadow: `5px 5px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BOLD, fontWeight: 900, fontSize: 70, color: nLeft <= 2 ? "#fff" : INK, transform: `scale(${1 + 0.14 * Math.max(0, 1 - ((t - TL.cd0) % 1) * 4)})` }}>
            {nLeft}
          </div>
          <div style={{ width: 640, height: 30, background: "#1f2430", border: `3px solid ${INK}`, borderRadius: 15, overflow: "hidden" }}>
            <div style={{ width: `${bar * 100}%`, height: "100%", background: nLeft <= 2 ? RED : YEL }} />
          </div>
        </Abs>
      )}
      <Confetti />
    </AbsoluteFill>
  );
};

const Confetti: React.FC = () => {
  const { t } = useT();
  const dt = t - TL.reveal;
  if (dt < 0 || dt > 2.2) return null;
  const cols = [GREEN, YEL, RED, "#3b6fd8", "#ffffff", "#14D3D6"];
  return (
    <>
      {Array.from({ length: 50 }).map((_, i) => {
        const a = ((i * 137.5) % 360) * (Math.PI / 180);
        const v = 600 + ((i * 53) % 500);
        const x = 520 + Math.cos(a) * v * dt;
        const y = 1130 + CORRECTA * 118 + Math.sin(a) * v * dt * 0.7 + 900 * dt * dt;
        const s = 14 + (i % 4) * 6;
        return <Abs key={i} style={{ left: x, top: y, width: s, height: s * 0.8, background: cols[i % 6], transform: `rotate(${i * 40 + dt * 500}deg)`, opacity: 1 - clamp01((dt - 1.6) / 0.6) }} />;
      })}
    </>
  );
};

const PASOS = ["Cerrar todas sus sesiones y poner clave nueva con doble factor", "Borrar las reglas raras del buzón", "Avisar a cada proveedor por teléfono"];
const AnswerCard: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.card - 0.05 || t > TL.d3 - 0.1) return null;
  const k = sp(TL.card, 190, 16);
  const out = ease(t, TL.d3 - 0.4, 0.3);
  return (
    <Abs style={{ left: 60, top: 250, width: 960, transform: `translateY(${(1 - k) * -60}px)`, opacity: k * (1 - out) }}>
      <div style={{ background: "#fff", border: `4px solid ${INK}`, borderRadius: 24, boxShadow: `8px 8px 0 ${INK}`, overflow: "hidden" }}>
        <div style={{ background: GREEN, display: "flex", justifyContent: "space-between", padding: "12px 22px", fontFamily: BOLD, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: "#fff" }}>
          <span>RESPUESTA D</span>
          <span>CORRECTA</span>
        </div>
        <div style={{ padding: "10px 24px 16px" }}>
          {PASOS.map((p, i) => {
            const kk = ease(t, TL.steps[i] - 0.1, 0.25);
            return (
              <div key={i} style={{ display: "flex", gap: 18, alignItems: "center", fontFamily: BOLD, fontWeight: 800, fontSize: 34, lineHeight: 1.15, color: INK, padding: "14px 0", borderBottom: i < 2 ? "3px dashed #d5d9e0" : "none", opacity: 0.15 + 0.85 * kk, transform: `translateX(${(1 - kk) * 20}px)` }}>
                <span style={{ minWidth: 52, height: 52, borderRadius: 26, background: kk > 0.5 ? GREEN : "#c9ced8", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{i + 1}</span>
                <span>{p}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Abs>
  );
};

const Outro: React.FC = () => {
  const { t } = useT();
  if (t < TL.cta) return null;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(14,16,24,${0.4 * ease(t, TL.cta, 0.4)})` }} />
      <FollowPhone tIn={TL.cta + 0.1} tTap={TL.sigueme + 0.4} top={260} />
    </>
  );
};


// ---------------- planos de Roblox Studio ----------------
// [clip, inicio en el reel, duración del clip en s]
const CLIPS: [string, number, number][] = [
  ["s01_exterior_hq", 0, 4.0],
  ["s02_daud_click", 1.7, 3.97],
  ["s03_daud_emocionado", SG.d1.from - 0.05, 6.0],
  ["s04_puerta_patada", TL.door - 0.1, 3.0],
  ["s05_hackers_entran", SG.h1.from + 0.35, 3.47],
  ["s06_hacker_sonrisa", A("jejejeje") - 0.15, 3.0],
  ["s07_lucia_alerta", SG.l1.from - 0.15, 5.5],
  ["s08_daud_nervioso", SG.d2.from - 0.15, 4.97],
  ["s09_lucia_tecleo_panico", SG.n2.from - 0.2, 4.5],
  ["s10_hackers_envian", A("mandado") - 0.25, 4.0],
  ["s11_hacker_falso", SG.h2.from - 0.15, 4.47],
  ["s12_quiz_wide", SG.n3.from - 0.25, 8.5],
  ["s13_echar_hackers", SG.n4.from + 0.5, 4.0],
  ["s14_sesiones_cerradas", A("cerrar") - 0.2, 4.97],
  ["s15_reglas_borradas", SG.n6.from - 0.15, 4.97],
  ["s16_lucia_telefono", SG.n7.from - 0.15, 5.0],
  ["s17_daud_timido", SG.d3.from - 0.2, 3.0],
  ["s18_lucia_seria", SG.l2.from - 0.15, 4.0],
  ["s19_final_lluvia", SG.n8.from - 0.25, 5.5],
];
const FPS = 30;
const Shots: React.FC = () => (
  <>
    {CLIPS.map(([name, at, dur], i) => {
      const end = i < CLIPS.length - 1 ? CLIPS[i + 1][1] : DURATION;
      const slot = end - at;
      const usable = dur - 0.5; // salta el margen inicial
      const head = Math.max(0, Math.min(0.5, dur - slot));
      const rate = dur - head < slot ? (dur - head) / slot : 1;
      return (
        <Sequence key={name} from={Math.round(at * FPS)} durationInFrames={Math.max(1, Math.round(slot * FPS))}>
          <OffthreadVideo src={staticFile(`rbx2/${name}.mp4`)} startFrom={Math.round(head * FPS)} playbackRate={rate} muted style={{ width: 1080, height: 1920 }} />
          {usable < 0 ? null : null}
        </Sequence>
      );
    })}
  </>
);

// ---------------- globos de diálogo (frase entera, sin cortar) ----------------
const WHO: Record<string, { name: string; c: string }> = {
  daud: { name: "Daud", c: "#3b6fd8" },
  lucia: { name: "Lucía", c: "#7b3fe4" },
  hacker: { name: "Hacker", c: "#e0302c" },
};
const LINES: { seg: string; text: string; top: number }[] = [
  { seg: "d1", text: "¡30 % en calzoncillos de seda! A ver, a ver...", top: 260 },
  { seg: "h1", text: "Jejeje... estamos dentro.", top: 260 },
  { seg: "l1", text: "¡No, no, no! Daud, ¿qué has abierto?", top: 1480 },
  { seg: "d2", text: "Nada... un catálogo. De ropa interior.", top: 260 },
  { seg: "h2", text: "Hola, soy Daud. Abre esto, porfa.", top: 260 },
  { seg: "d3", text: "¿Y... mis calzoncillos?", top: 260 },
  { seg: "l2", text: "Daud. Cómpratelos en el súper.", top: 260 },
];
const Bubbles: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const l = LINES.find((x) => t >= SG[x.seg].from - 0.1 && t < SG[x.seg].to + 0.35);
  if (!l) return null;
  const s = SG[l.seg];
  const who = WHO[s.who];
  const k = sp(s.from - 0.1, 260, 16);
  const out = ease(t, s.to + 0.15, 0.2);
  return (
    <Abs style={{ left: 70, right: 70, top: l.top, display: "flex", justifyContent: "center", opacity: 1 - out, transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: "center bottom" }}>
      <div style={{ position: "relative", background: "rgba(255,255,255,0.97)", borderRadius: 26, padding: "18px 30px 22px", boxShadow: "0 14px 34px rgba(0,0,0,0.35)", maxWidth: 900 }}>
        <div style={{ fontFamily: BOLD, fontWeight: 900, fontSize: 28, color: who.c, letterSpacing: 1 }}>{who.name}</div>
        <div style={{ fontFamily: BOLD, fontWeight: 800, fontSize: 50, lineHeight: 1.12, color: INK }}>{l.text}</div>
      </div>
    </Abs>
  );
};

// ---------------- subtítulos del narrador: frase entera, fondo oscuro ----------------
const phrases = (id: string) => {
  const ws = timing.words.filter((w) => w.seg === id);
  const out: { from: number; to: number; text: string }[] = [];
  let cur: Wd[] = [];
  ws.forEach((w, i) => {
    cur.push(w);
    const brk = /[.,:;?!]$/.test(w.w) || cur.length >= 5 || i === ws.length - 1;
    if (brk) {
      const nxt = ws[i + 1];
      out.push({ from: cur[0].start - 0.08, to: nxt ? nxt.start - 0.05 : SG[id].to + 0.25, text: cur.map((x) => x.w).join(" ").replace(/[.,]$/, "") });
      cur = [];
    }
  });
  return out;
};
const NARR = ["n2"].flatMap(phrases);
const Subs: React.FC = () => {
  const { t } = useT();
  const c = NARR.find((s) => t >= s.from && t < s.to);
  if (!c) return null;
  return (
    <Abs style={{ left: 60, right: 60, top: 1560, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(14,16,24,0.88)", borderRadius: 20, padding: "16px 28px", fontFamily: BOLD, fontWeight: 900, fontSize: 56, lineHeight: 1.12, color: "#fff", textAlign: "center" }}>{c.text}</div>
    </Abs>
  );
};

// ---------------- pasos de la respuesta (uno a uno, arriba) ----------------
const STEP_TXT = ["Cerrar sesiones + clave nueva con doble factor", "Borrar las reglas raras del buzón", "Avisar a cada proveedor por teléfono"];
const Steps: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  if (t < TL.card || t > SG.n7.to + 0.4) return null;
  const i = t < TL.steps[1] - 0.1 ? 0 : t < TL.steps[2] - 0.1 ? 1 : 2;
  const at = i === 0 ? TL.card : TL.steps[i] - 0.1;
  const k = sp(at, 240, 16);
  const out = ease(t, SG.n7.to + 0.1, 0.3);
  return (
    <Abs style={{ left: 60, right: 60, top: 250, opacity: 1 - out, transform: `translateY(${(1 - k) * -50}px)` }}>
      <div style={{ background: "#fff", border: `4px solid ${INK}`, borderRadius: 24, boxShadow: `7px 7px 0 ${INK}`, overflow: "hidden" }}>
        <div style={{ background: GREEN, padding: "10px 22px", fontFamily: BOLD, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: "#fff", display: "flex", justifyContent: "space-between" }}>
          <span>RESPUESTA D</span>
          <span>PASO {i + 1} / 3</span>
        </div>
        <div style={{ padding: "16px 24px", fontFamily: BOLD, fontWeight: 900, fontSize: 48, lineHeight: 1.12, color: INK }}>{STEP_TXT[i]}</div>
      </div>
    </Abs>
  );
};

// ---------------- mascota (2D) durante la respuesta ----------------
const Mascota: React.FC = () => {
  const { t, f } = useT() as unknown as { t: number; f: number };
  if (t < TL.card + 0.3 || t > SG.n7.to + 0.5) return null;
  const k = ease(t, TL.card + 0.3, 0.5, Easing.out(Easing.back(1.6)));
  const out = ease(t, SG.n7.to + 0.1, 0.35);
  const bob = Math.sin(t * 6) * 8;
  return (
    <Abs style={{ right: 30, top: 1560 + (1 - k) * 400 + out * 400 + bob, width: 300 }}>
      <Img src={staticFile("mascota/mascota_transparente.png")} style={{ width: 300, transform: `rotate(${Math.sin(t * 3) * 4}deg)` }} />
    </Abs>
  );
};

export const RobloxV2: React.FC = () => {
  const { t } = useT();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(["700 50px Montserrat", "800 24px Montserrat", "900 46px Montserrat"].map((f) => document.fonts.load(f))).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  const flash = t > TL.reveal && t < TL.reveal + 0.25 ? 1 - (t - TL.reveal) / 0.25 : 0;
  const quizDim = t > TL.quiz && t < TL.card ? ease(t, TL.quiz, 0.4) * (1 - ease(t, TL.card - 0.3, 0.3)) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,24,0.45) 0%, rgba(10,14,24,0) 26%)" }} />
      {quizDim > 0 && <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,14,24,${0.55 * quizDim}) 0%, rgba(10,14,24,0) 22%, rgba(10,14,24,0) 50%, rgba(10,14,24,${0.6 * quizDim}) 62%)` }} />}
      {ready && (
        <>
          <Brand />
          <Hook />
          <Bubbles />
          <Outbox />
          <Subs />
          <Quiz />
          <Steps />
          <Mascota />
          <Outro />
        </>
      )}
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.3})` }} /> : null}
      <Audio src={staticFile(getInputProps().sinAudio ? "voice/roblox.wav" : "mix/roblox.wav")} />
    </AbsoluteFill>
  );
};
