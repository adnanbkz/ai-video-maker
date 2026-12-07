// GitHub CLI --attach (GitHub Universe 2026, sección "Attach with GitHub CLI"), 2026-11-03.
// Voz: ElevenLabs Emilio (Adnan pidió voz IA y sin pausa de aprobación). Guion: guiones/github-cli-attach.md.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Abs, K, SANS, MONO, Timing, clamp01, ease, useSp, useT, FollowPhone, Burst, Sparks } from "../kit/motion";
import timingJson from "../attach.timing.json";
import envJson from "../attach.env.json";
import { Agent, Arrow, CREAM, Frame, GH_DARK, GH_GREEN, GH_PURPLE, GhCard, Mark, Photo, Sc, Stamp, makeAt, makePresenter, makeTopWords, ref } from "./common";

const timing = timingJson as Timing;
const ENV = envJson as number[];
export const DURATION = timing.duration;
const A = makeAt(timing);

const T = {
  absurdo: A("absurdo"),
  terminal: A("terminal"),
  desde: A("desde"),
  creas: A("creas"),
  abres: A("abres"),
  comentas: A("comentas"),
  pero: A("pero"),
  ensenar: A("ensenar"),
  captura: A("captura"),
  ahi: A("ahi"),
  magia: A("magia"),
  tenias: A("tenias"),
  navegador: A("navegador"),
  buscar: A("buscar"),
  arrastrar: A("arrastrar"),
  mano: A("mano"),
  y2: A("y", 3),
  ia: A("ia"),
  trabajaba: A("trabajaba"),
  peor: A("peor"),
  lo: A("lo", 2),
  universe: A("universe"),
  solucion: A("solucion"),
  programa: A("programa"),
  nuevo: A("nuevo"),
  sola: A("sola"),
  palabra: A("palabra"),
  guion1: A("guion"),
  guion2: A("guion", 1),
  attach: A("attach"),
  pones: A("pones"),
  comando: A("comando"),
  captura2: A("captura", 1),
  video: A("video"),
  aparece: A("aparece"),
  issue: A("issue"),
  fotos: A("fotos"),
  diez: A("10|diez"),
  videos: A("videos"),
  cien: A("100|cien"),
  pagas: A("pagas"),
  agente: A("agente"),
  puede: A("puede"),
  usarlo: A("usarlo"),
  vas: A("vas"),
  sigueme: A("sigueme"),
};
// "Y tu agente de IA..." empieza con la "y" justo antes de "tu agente"
const T_AGENT_SC = T.agente - 0.5;
const T_LO = T.vas - 0.1;

const Presenter = makePresenter(timing, ENV, [
  { at: 0, g: "point" },
  { at: T.absurdo, g: "shrug" },
  { at: T.desde, g: "explain" },
  { at: T.pero, g: "shrug" },
  { at: T.tenias, g: "explain" },
  { at: T.ia, g: "point" },
  { at: T.peor, g: "shrug" },
  { at: T.universe, g: "cheer" },
  { at: T.solucion, g: "explain" },
  { at: T.sola, g: "point" },
  { at: T.attach, g: "cheer" },
  { at: T.pones, g: "explain" },
  { at: T.aparece, g: "point" },
  { at: T.fotos, g: "explain" },
  { at: T.agente, g: "cheer" },
  { at: T.vas, g: "shrug" },
  { at: T.sigueme, g: "wave" },
]);

const TopWords = makeTopWords(
  timing,
  ["github", "absurdo", "terminal", "issues", "captura", "magia", "navegador", "mano", "ia", "peor", "universe", "programa", "palabra", "attach", "aparece", "10", "megas", "100", "pagas", "agente", "probar", "sigueme"],
  /^(GitHub|Universe|IA|noticiasde)/,
);

const shake = (t: number, at: number, amp = 18) => {
  const k = Math.max(0, 1 - (t - at) / 0.4);
  return t < at || k <= 0 ? "none" : `translate(${Math.sin(t * 90) * amp * k}px, ${Math.cos(t * 70) * amp * k}px)`;
};

// ---------- terminal ----------
type Line = { at: number; cmd: string; ok?: boolean; hi?: string };
const Term: React.FC<{ x: number; y: number; w: number; h: number; p: number; lines: Line[]; size?: number; glow?: string; tilt?: number }> = ({ x, y, w, h, p, lines, size = 34, glow, tilt = 0 }) => {
  const { t } = useT();
  const sp = useSp();
  if (p <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 30, background: GH_DARK, border: "3px solid #30363d", boxShadow: `0 40px 90px rgba(0,0,0,0.6)${glow ? `, 0 0 70px ${glow}` : ""}`, transform: `translateY(${(1 - p) * 240}px) scale(${0.8 + 0.2 * p}) rotate(${tilt}deg)`, opacity: clamp01(p * 2), overflow: "hidden" }}>
      <div style={{ display: "flex", gap: 14, padding: "22px 26px", borderBottom: "2px solid #30363d" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 22, height: 22, borderRadius: 11, background: c }} />
        ))}
      </div>
      <div style={{ padding: "26px 30px" }}>
        {lines.map((l, i) => {
          if (t < l.at - 0.05) return null;
          const n = Math.max(0, Math.floor((t - l.at) * 34));
          const txt = l.cmd.slice(0, n);
          const done = n >= l.cmd.length;
          const hiIdx = l.hi ? l.cmd.indexOf(l.hi) : -1;
          const part = (s: string, a: number, b: number) => s.slice(Math.max(0, a), Math.max(0, b));
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: size, color: "#e6edf3", height: size * 1.8, whiteSpace: "nowrap" }}>
              <span style={{ color: GH_GREEN }}>$</span>
              <span>
                {hiIdx < 0 ? (
                  txt
                ) : (
                  <>
                    {part(txt, 0, hiIdx)}
                    <span style={{ color: K.teal, textShadow: `0 0 18px ${K.teal}` }}>{part(txt, hiIdx, hiIdx + l.hi!.length)}</span>
                    {part(txt, hiIdx + l.hi!.length, txt.length)}
                  </>
                )}
              </span>
              {!done && Math.floor(t * 4) % 2 === 0 ? <span style={{ width: size * 0.55, height: size, background: K.teal }} /> : null}
              {done && l.ok ? (
                <svg width={size} height={size} viewBox="0 0 20 20" style={{ transform: `scale(${sp(l.at + l.cmd.length / 34, 240, 12)})` }}>
                  <path d="M3 10 L8 15 L17 5" stroke={GH_GREEN} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// captura dibujada (app con error) que sirve de "foto del fallo"
const Shot: React.FC<{ x: number; y: number; s: number; rot?: number; o?: number }> = ({ x, y, s, rot = 0, o = 1 }) =>
  s <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x - 150, top: y - 110, width: 300, height: 220, borderRadius: 20, background: CREAM, border: "6px solid #18222F", boxShadow: "0 24px 50px rgba(0,0,0,0.5)", transform: `scale(${s}) rotate(${rot}deg)`, opacity: o, overflow: "hidden" }}>
      <div style={{ height: 34, background: "#c9d3f5", borderBottom: "4px solid #18222F" }} />
      <div style={{ position: "absolute", left: 24, top: 56, width: 150, height: 14, borderRadius: 7, background: "#9aa3c4" }} />
      <div style={{ position: "absolute", left: 24, top: 84, width: 110, height: 14, borderRadius: 7, background: "#9aa3c4" }} />
      <svg width={300} height={220} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform="translate(220 140)">
          <path d="M0 -44 L46 36 L-46 36 Z" fill={K.amber} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
          <path d="M0 -14 L0 12" stroke="#18222F" strokeWidth={8} strokeLinecap="round" />
          <circle cy={26} r={5} fill="#18222F" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 24, bottom: 22, width: 120, height: 30, borderRadius: 8, background: K.red }} />
    </div>
  );

const Cursor: React.FC<{ x: number; y: number; grab?: boolean }> = ({ x, y, grab }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
    <g transform={`translate(${x} ${y}) scale(${grab ? 0.9 : 1})`}>
      <path d="M0 0 L0 64 L16 50 L28 76 L40 70 L28 46 L50 46 Z" fill={CREAM} stroke="#18222F" strokeWidth={5} strokeLinejoin="round" />
    </g>
  </svg>
);

// ---------- escenas ----------
// 1. Gancho: GitHub + terminal que echa chispas; sello ABSURDO
const S1: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const gh = sp(0.05, 200, 11);
  return (
    <AbsoluteFill style={{ transform: shake(t, T.absurdo, 14) }}>
      <Term x={540} y={760} w={800} h={420} p={sp(0.15, 170, 13)} lines={[{ at: 0.6, cmd: "gh issue comment" }]} size={40} tilt={-3} glow={`${K.red}66`} />
      <Burst at={0.05} x={540} y={560} color={GH_PURPLE} r={380} />
      <div style={{ position: "absolute", left: 540 - 110, top: 430, width: 220, height: 220, borderRadius: 110, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${gh}) rotate(${(1 - gh) * -30}deg)`, boxShadow: `0 0 70px ${GH_PURPLE}` }}>
        <Img src={ref("github.svg")} style={{ width: 160, height: 160 }} />
      </div>
      <Stamp at={T.absurdo} x={540} y={900} color={K.red} size={84}>
        ABSURDO
      </Stamp>
    </AbsoluteFill>
  );
};

// 2. Desde la terminal creas issues, abres PRs y comentas
const S2: React.FC = () => {
  const sp = useSp();
  return (
    <AbsoluteFill>
      <Term
        x={540}
        y={720}
        w={900}
        h={480}
        p={sp(T.desde - 0.15, 170, 13)}
        size={38}
        lines={[
          { at: T.creas, cmd: "gh issue create", ok: true },
          { at: T.abres, cmd: "gh pr create", ok: true },
          { at: T.comentas - 0.2, cmd: "gh pr comment", ok: true },
        ]}
      />
    </AbsoluteFill>
  );
};

// 3. ¿Y si quieres enseñar el fallo con una captura? Rebota. Ahí se acababa la magia.
const S3: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const fly = ease(t, T.captura - 0.3, 0.45);
  const bounce = ease(t, T.captura + 0.15, 0.5);
  const sx = 230 + fly * 300 - bounce * 260;
  const sy = 560 + fly * 120 - Math.sin(bounce * Math.PI) * 180 + bounce * 60;
  const sad = ease(t, T.magia, 0.5);
  return (
    <AbsoluteFill style={{ transform: shake(t, T.captura + 0.15, 12) }}>
      <Term x={640} y={760} w={640} h={400} p={1} lines={[{ at: -1, cmd: "gh issue comment" }]} size={30} glow={t > T.captura + 0.1 ? `${K.red}88` : undefined} />
      <Shot x={sx} y={sy} s={sp(T.ensenar - 0.2, 200, 12) * 0.9} rot={-10 + bounce * -25} o={1 - sad * 0.5} />
      {t > T.captura + 0.15 ? <Mark x={640} y={760} p={sp(T.captura + 0.15, 240, 12)} ok={false} r={70} /> : null}
      {/* la magia se apaga: chispas que caen y se grisean */}
      {t > T.ahi ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {Array.from({ length: 9 }).map((_, i) => {
            const p = clamp01((t - T.ahi - i * 0.05) / 1.2);
            return (
              <g key={i} transform={`translate(${380 + i * 60} ${470 + p * 260}) scale(${1 - p * 0.6})`} opacity={1 - p}>
                <path d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5 Z" fill={sad > 0.3 ? "#8b8fa8" : K.amber} />
              </g>
            );
          })}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 4. Re-gancho: navegador, buscar la página y arrastrar la imagen a mano (lento)
const S4: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const b = sp(T.navegador - 0.3, 170, 13);
  const url = "github.com/tu-repo/issues/42";
  const typedUrl = url.slice(0, Math.max(0, Math.floor((t - T.buscar) * 26)));
  const drag = ease(t, T.arrastrar, 1.1);
  const dropped = t > T.arrastrar + 1.1;
  const cx = 200 + drag * 380;
  const cy = 520 + drag * 330;
  const clock = ((t - T.tenias) * 220) % 360;
  return (
    <AbsoluteFill style={{ transform: shake(t, T.tenias, 22) }}>
      <Burst at={T.tenias - 0.05} x={540} y={720} color={K.amber} r={440} />
      {b > 0.01 ? (
        <div style={{ position: "absolute", left: 120, top: 560, width: 840, height: 500, borderRadius: 26, background: "#f6f8fa", border: "6px solid #18222F", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `translateY(${(1 - b) * 240}px) scale(${0.8 + 0.2 * b})`, opacity: clamp01(b * 2), overflow: "hidden" }}>
          <div style={{ height: 80, background: "#d0d7de", display: "flex", alignItems: "center", gap: 14, padding: "0 22px", borderBottom: "4px solid #18222F" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
            ))}
            <div style={{ flex: 1, height: 46, borderRadius: 23, background: "#fff", marginLeft: 12, display: "flex", alignItems: "center", padding: "0 20px", fontFamily: MONO, fontSize: 24, color: "#24292f" }}>{typedUrl}</div>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 130, height: 300, borderRadius: 18, border: `5px dashed ${dropped ? GH_GREEN : "#8c959f"}`, background: dropped ? "rgba(63,185,80,0.12)" : "transparent" }} />
        </div>
      ) : null}
      <Shot x={cx + 60} y={cy + 40} s={sp(T.arrastrar - 0.2, 200, 12) * 0.62} rot={-6 + drag * 6} />
      {t > T.arrastrar - 0.2 ? <Cursor x={cx + 40} y={cy + 20} grab={!dropped} /> : null}
      {/* reloj: lento */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(890 470) scale(${sp(T.buscar, 220, 12)})`}>
          <circle r={70} fill={CREAM} stroke="#18222F" strokeWidth={8} />
          <path d="M0 0 L0 -44" stroke="#18222F" strokeWidth={8} strokeLinecap="round" transform={`rotate(${clock})`} />
          <path d="M0 0 L28 0" stroke="#18222F" strokeWidth={8} strokeLinecap="round" transform={`rotate(${clock / 12})`} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 5. Y si era una IA la que trabajaba por ti... todavía peor (choca contra un candado)
const S5: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const go = ease(t, T.trabajaba, 0.6);
  const hit = t > T.trabajaba + 0.6;
  const back = hit ? Math.sin(clamp01((t - T.trabajaba - 0.6) / 0.4) * Math.PI) * 60 : 0;
  return (
    <AbsoluteFill style={{ transform: shake(t, T.peor, 16) }}>
      <Abs style={{ left: 0, top: 0, opacity: clamp01(sp(T.y2 - 0.1) * 2) }}>
        <Agent x={220 + go * 300 - back} y={760} r={90} t={t} />
      </Abs>
      {/* muro con candado */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(800 760) scale(${sp(T.y2, 200, 12)})`}>
          {Array.from({ length: 5 }).map((_, r) =>
            [0, 1].map((c) => <rect key={`${r}${c}`} x={-90 + c * 90 + (r % 2) * -45} y={-250 + r * 100} width={90} height={100} fill="#8a4b3c" stroke="#18222F" strokeWidth={6} />),
          )}
          <g transform="translate(0 -10)">
            <path d="M-34 -10 L-34 -50 A34 34 0 0 1 34 -50 L34 -10" stroke="#18222F" strokeWidth={16} fill="none" />
            <path d="M-34 -10 L-34 -50 A34 34 0 0 1 34 -50 L34 -10" stroke={K.amber} strokeWidth={8} fill="none" />
            <rect x={-56} y={-14} width={112} height={90} rx={14} fill={K.amber} stroke="#18222F" strokeWidth={7} />
            <circle cy={24} r={12} fill="#18222F" />
          </g>
        </g>
      </svg>
      {hit ? <Burst at={T.trabajaba + 0.6} x={680} y={760} color={K.red} r={260} /> : null}
      <Stamp at={T.peor} x={540} y={1020} color={K.red} size={80}>
        PEOR
      </Stamp>
    </AbsoluteFill>
  );
};

// 6. Lo enseñaron en GitHub Universe (imagen real)
const S6: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Burst at={T.universe - 0.1} x={540} y={740} color={GH_GREEN} r={460} />
      <Photo at={T.lo} src={ref("universe1.png")} x={540} y={740} w={900} h={473} rot={-3} bg="#e3e9e5" glow={`${GH_GREEN}88`} />
      <Sparks at={T.universe} x={540} y={740} color={GH_GREEN} n={14} dist={480} />
    </AbsoluteFill>
  );
};

// 7. ¿La solución? No es un programa nuevo (tachado). Es una sola palabra (1)
const S7: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const box = sp(T.programa - 0.2, 200, 12);
  const cross = ease(t, T.nuevo + 0.1, 0.35);
  const one = sp(T.sola - 0.15, 220, 10);
  const q = sp(T.solucion - 0.1, 200, 10);
  return (
    <AbsoluteFill>
      {t < T.sola - 0.15 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 190, color: K.amber, textShadow: `0 0 40px ${K.amber}`, transform: `scale(${q * (1 + 0.06 * Math.sin(t * 9))})` }}>?</div>
      ) : null}
      {/* caja de programa nuevo */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(${t < T.sola - 0.15 ? 540 : 540 - 600 * ease(t, T.sola - 0.15, 0.4)} 820) scale(${box})`}>
          <path d="M-150 -60 L0 -130 L150 -60 L0 10 Z" fill="#d6a46a" stroke="#18222F" strokeWidth={8} strokeLinejoin="round" />
          <path d="M-150 -60 L-150 110 L0 180 L0 10 Z" fill="#b8824c" stroke="#18222F" strokeWidth={8} strokeLinejoin="round" />
          <path d="M150 -60 L150 110 L0 180 L0 10 Z" fill="#9c6a3a" stroke="#18222F" strokeWidth={8} strokeLinejoin="round" />
          <text x={-75} y={100} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={44} fill="#18222F" transform="skewY(25)">
            .exe
          </text>
          {cross > 0 ? (
            <>
              <path d={`M-190 -150 L${-190 + 380 * cross} ${-150 + 360 * cross}`} stroke={K.red} strokeWidth={28} strokeLinecap="round" />
              <path d={`M190 -150 L${190 - 380 * cross} ${-150 + 360 * cross}`} stroke={K.red} strokeWidth={28} strokeLinecap="round" />
            </>
          ) : null}
        </g>
      </svg>
      {one > 0.01 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 420, color: K.teal, textShadow: `0 0 60px ${K.teal}, 0 14px 0 #18222F`, transform: `scale(${one})` }}>1</div>
      ) : null}
      <Sparks at={T.sola} x={540} y={770} color={K.teal} n={14} dist={420} />
    </AbsoluteFill>
  );
};

// 8. Guion, guion, attach: se escribe --attach gigante
const S8: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const parts = [
    { s: "-", at: T.guion1 },
    { s: "-", at: T.guion2 },
    { s: "attach", at: T.attach },
  ];
  const full = t > T.attach + 0.3;
  return (
    <AbsoluteFill style={{ transform: shake(t, T.attach, 14) }}>
      <Burst at={T.attach - 0.05} x={540} y={760} color={K.teal} r={480} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 590, height: 300, borderRadius: 40, background: GH_DARK, border: `4px solid ${full ? K.teal : "#30363d"}`, boxShadow: full ? `0 0 90px ${K.teal}aa` : "0 40px 90px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp(T.guion1 - 0.3, 180, 12)})` }}>
        {parts.map((p, i) => (
          <span key={i} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, color: i < 2 ? CREAM : K.teal, textShadow: i === 2 ? `0 0 30px ${K.teal}` : "none", display: "inline-block", transform: `translateY(${(1 - sp(p.at - 0.05, 260, 12)) * -120}px) scale(${sp(p.at - 0.05, 260, 12)})`, opacity: t > p.at - 0.05 ? 1 : 0 }}>
            {p.s}
          </span>
        ))}
      </div>
      <Sparks at={T.attach + 0.2} x={540} y={740} color={K.teal} n={16} dist={460} />
    </AbsoluteFill>
  );
};

// 9. Lo pones en el comando con tu captura o vídeo (imagen real del changelog)
const S9: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Photo at={T.pones - 0.1} src={staticFile("refs/gh/attach/changelog-terminal.png")} x={540} y={740} w={940} h={494} rot={-2} bg={GH_DARK} glow={`${K.teal}88`} pos="50% 82%" zoom={1.35} />
      {/* subrayado del --attach real */}
      {t > T.captura2 - 0.2 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <rect x={150} y={920} width={780 * ease(t, T.captura2 - 0.2, 0.4)} height={10} rx={5} fill={K.teal} style={{ filter: `drop-shadow(0 0 10px ${K.teal})` }} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 10. Y aparece dentro del issue o del pull request
const S10: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const card = sp(T.aparece - 0.35, 170, 13);
  const img = sp(T.aparece, 200, 12);
  const vid = sp(T.issue, 200, 12);
  return (
    <AbsoluteFill>
      <GhCard x={540} y={740} w={920} h={560} p={card} kind={t > T.issue + 0.5 ? "pr" : "issue"} title={t > T.issue + 0.5 ? "Arregla el login" : "El login falla"}>
        <div style={{ position: "absolute", left: 40, top: 130, width: 470, height: 248, borderRadius: 16, overflow: "hidden", border: "3px solid #30363d", transform: `scale(${img})`, transformOrigin: "0 0" }}>
          <Img src={staticFile("refs/gh/attach/changelog-terminal.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ position: "absolute", left: 540, top: 150, width: 340, height: 210, borderRadius: 16, background: "#161b22", border: "3px solid #30363d", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${vid})` }}>
          <svg width={110} height={110} viewBox="-55 -55 110 110">
            <circle r={50} fill={K.teal} stroke="#18222F" strokeWidth={6} />
            <path d="M-14 -22 L26 0 L-14 22 Z" fill={CREAM} />
          </svg>
          <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, height: 8, borderRadius: 4, background: "#30363d" }}>
            <div style={{ width: `${clamp01((t - T.issue) / 2) * 100}%`, height: "100%", borderRadius: 4, background: K.teal }} />
          </div>
        </div>
      </GhCard>
      {t > T.aparece + 0.3 ? <Mark x={900} y={490} p={sp(T.aparece + 0.3, 240, 12)} ok r={56} /> : null}
      <Sparks at={T.aparece} x={300} y={740} color={GH_GREEN} n={12} dist={360} />
    </AbsoluteFill>
  );
};

// 11. Fotos hasta 10 MB, vídeos hasta 100 si pagas
const Badge: React.FC<{ x: number; y: number; s: number; kind: "img" | "vid"; mb: string; color: string }> = ({ x, y, s, kind, mb, color }) =>
  s <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x - 190, top: y - 230, width: 380, height: 460, borderRadius: 40, background: "#141a33", border: `7px solid ${color}`, boxShadow: `0 0 50px ${color}88, 0 30px 60px rgba(0,0,0,0.5)`, transform: `scale(${s})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
      <svg width={170} height={140} viewBox="0 0 170 140">
        {kind === "img" ? (
          <>
            <rect x={6} y={6} width={158} height={128} rx={18} fill={CREAM} stroke="#18222F" strokeWidth={8} />
            <circle cx={52} cy={48} r={16} fill={K.amber} stroke="#18222F" strokeWidth={5} />
            <path d="M14 122 L66 70 L98 100 L120 80 L156 122 Z" fill={GH_GREEN} stroke="#18222F" strokeWidth={6} strokeLinejoin="round" />
          </>
        ) : (
          <>
            <rect x={6} y={6} width={158} height={128} rx={18} fill="#1d2448" stroke="#18222F" strokeWidth={8} />
            <circle cx={85} cy={70} r={40} fill={K.teal} stroke="#18222F" strokeWidth={6} />
            <path d="M72 50 L106 70 L72 90 Z" fill={CREAM} />
          </>
        )}
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: CREAM, lineHeight: 1 }}>{mb}</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color }}>MB</div>
    </div>
  );
const S11: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  const coin = sp(T.pagas - 0.1, 240, 10);
  return (
    <AbsoluteFill>
      <Badge x={290} y={760} s={sp(T.fotos - 0.15, 200, 12) * 0.92} kind="img" mb="10" color={K.amber} />
      <Badge x={790} y={760} s={sp(T.videos - 0.15, 200, 12) * 0.92} kind="vid" mb="100" color={K.teal} />
      {coin > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(960 520) scale(${coin}) rotate(${Math.sin(t * 6) * 10})`} style={{ filter: `drop-shadow(0 0 20px ${K.amber})` }}>
            <circle r={62} fill="#ffcf4a" stroke="#18222F" strokeWidth={8} />
            <text y={26} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={76} fill="#18222F">
              $
            </text>
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 12. Y tu agente de IA también puede usarlo
const S12: React.FC = () => {
  const { t } = useT();
  const sp = useSp();
  return (
    <AbsoluteFill>
      <Agent x={190} y={560} r={80} t={t} />
      <Term x={600} y={620} w={760} h={330} p={sp(T_AGENT_SC, 170, 13)} size={34} lines={[{ at: T.agente + 0.1, cmd: "gh pr comment --attach", ok: true, hi: "--attach" }]} />
      <Arrow ax={600} ay={790} bx={600} by={900} p={ease(t, T.puede - 0.3, 0.3)} color={K.teal} bend={0} />
      <GhCard x={600} y={1020} w={680} h={170} p={sp(T.usarlo - 0.1, 170, 13)} kind="pr" title="Captura subida" />
      {t > T.usarlo + 0.2 ? <Mark x={900} y={1020} p={sp(T.usarlo + 0.2, 240, 12)} ok r={48} /> : null}
    </AbsoluteFill>
  );
};

// 13. ¿Lo vas a probar? + Sígueme
const S13: React.FC = () => (
  <AbsoluteFill>
    <Abs style={{ left: 0, right: 0, top: 0, transform: "scale(0.66)", transformOrigin: "50% 22%" }}>
      <FollowPhone tIn={T_LO} tTap={T.sigueme + 0.7} top={560} />
    </Abs>
  </AbsoluteFill>
);

const SCENES: Sc[] = [
  { C: S1, from: 0 },
  { C: S2, from: T.desde - 0.2 },
  { C: S3, from: T.pero - 0.15 },
  { C: S4, from: T.tenias - 0.15 },
  { C: S5, from: T.y2 - 0.15 },
  { C: S6, from: T.lo - 0.15 },
  { C: S7, from: T.solucion - 0.2 },
  { C: S8, from: T.guion1 - 0.3 },
  { C: S9, from: T.pones - 0.25 },
  { C: S10, from: T.aparece - 0.4 },
  { C: S11, from: T.fotos - 0.25 },
  { C: S12, from: T_AGENT_SC - 0.1 },
  { C: S13, from: T_LO - 0.15 },
];
export const SCENE_STARTS = SCENES.map((s) => s.from);

export const AttachReel: React.FC = () => (
  <Frame scenes={SCENES} dur={DURATION} TopWords={TopWords} Presenter={Presenter} audio={<Audio src={staticFile("mix/attach.wav")} />} />
);
