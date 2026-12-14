// Reel "C++ 3D Styles" de Peter Gostev (2026-12-12), voz de Adnan (guion dictado por él).
//   0–5 s   clip de X (grabación de la web, primeros 5 s con su sonido): primer fotograma = la esfera de 630 vídeos entera
//           en una banda oscura, y el propio zoom del clip la lleva a pantalla completa.
//   5 s →   su voz con la web de fondo: grabación vertical propia (esfera → zoom a la pared de vídeos → corte al vídeo
//           abierto en "este tipo de vídeos", la mariposa). Mascota con capa en el lateral (entra con la voz, nunca en el gancho).
//   CTA     "Comenta VIDEOS": barra de comentario nativa de IG (modo oscuro) arriba, entre la marca y el vídeo abierto.
//   final   sin perfil (Adnan, 2026-12-12): 1 s con el comentario publicado y la mariposa, y fundido corto.
// Zonas: marca y≈150 · comentario y 282–402 · vídeo abierto y 420–1211 · subtítulos y≈1432 (x 360–1060)
//        · mascota abajo a la izquierda (x<375, dibujo desde y≈1235).
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";
import timingJson from "../cpp3d.timing.json";
import envJson from "../cpp3d.env.json";
import { Timing, Word } from "../kit/motion";
import { Abs, DW, GRAIN, MONO, MONT, SANS, SideMascot, Side, clamp01, ease, makeAnchor, norm, useT, G, Easing, YEL } from "../flipper2/engine";

const timing = timingJson as Timing;
const FPS = 30;
const V0 = 5.0; // la voz empieza justo al acabar los 5 s del clip de X
const BG = "#0a0a0c"; // fondo de la web (medido en el clip y en la grabación)

// palabras en tiempo absoluto del reel
const WORDS: Word[] = timing.words.map((w) => ({ ...w, start: w.start + V0, end: w.end + V0 }));
const anchor = makeAnchor(WORDS);
const A = (w: string, n = 0) => anchor(w, n);
const T = {
  nuevo: A("nuevo"),
  openai: A("openai"),
  astra: A("astra"),
  locura: A("locura"),
  y: A("y"),
  traigo: A("traigo"),
  repo: A("repositorio"),
  hacer: A("hacer"),
  este: A("este"),
  videos: A("videos"), // "vídeos."
  comenta: A("comenta"),
  VIDEOS: A("videos", 1), // la palabra clave
  paso: A("paso"),
  link: A("link"),
};
const lastWord = WORDS[WORDS.length - 1];
const VOICE_END = lastWord.end;
// sin final de perfil en este vídeo (Adnan, 2026-12-12: "quítame lo del final de seguirme"): acaba 1 s después de su
// última palabra, con el comentario "VIDEOS" publicado y la mariposa en pantalla
export const DURATION = VOICE_END + 1.0;

// mascota: boca con la voz (env en tiempo de voz → absoluto)
const ENV = [...Array(Math.round(V0 * FPS)).fill(0), ...(envJson as number[])];
const SIDES: { at: number; side: Side }[] = [{ at: 0, side: "L" }];
const GESTS: { at: number; g: G }[] = [
  { at: V0, g: "wave" },
  { at: T.openai, g: "explain" },
  { at: T.traigo, g: "point" },
  { at: T.hacer, g: "explain" },
  { at: T.comenta, g: "point" },
  { at: T.link, g: "cheer" },
];
// solo un saltito (en "locura"): en "VIDEOS" la cabeza subiría hasta el panel del vídeo abierto
const HOPS = [T.locura];

// ---------- 1. clip de X (0–5 s) ----------
// 3014×1714. Banda: escala 0.58 (se ve la esfera entera, x 0.19–0.81 del original). Pantalla completa: 1920/1714.
const XW = 3014;
const XH = 1714;
const S_BAND = 0.58;
const S_FULL = 1920 / XH;
const XIntro: React.FC = () => {
  const { t } = useT();
  if (t >= V0) return null;
  const p = ease(t, 0.1, 0.6, Easing.inOut(Easing.cubic)); // acompaña al vuelo del propio clip (0–0.5 s)
  const breathe = 1 + 0.035 * ease(t, 0.7, V0 - 0.7, Easing.inOut(Easing.sin));
  const s = (S_BAND + (S_FULL - S_BAND) * p) * breathe;
  const cy = 930 + (960 - 930) * p;
  const w = XW * s;
  const h = XH * s;
  // fundido arriba y abajo: en banda funde los bordes; a pantalla completa esconde las barras de la web del clip
  // (arriba "All 630 · Bookmarks", abajo "Group by · Shuffle"), que chocarían con la marca y los subtítulos
  // las barras de la web del clip están en el 4–7,5 % de arriba y el 91,5–95,5 % de abajo: el fundido las tapa siempre
  const t0 = 6.5;
  const t1 = 11.5;
  const b1 = 86;
  const b0 = 91;
  const mask = `linear-gradient(180deg, transparent ${t0}%, #000 ${t1}%, #000 ${b1}%, transparent ${b0}%)`;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 540 - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      >
        <OffthreadVideo src={staticFile("cpp3d/xclip.mp4")} muted style={{ width: "100%", height: "100%" }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. grabación vertical de la web (desde que empieza la voz) ----------
// Marcas de la toma (material/web_vertical_toma1.mp4): esfera limpia desde 1.75 · zoom 4.23 · paneo 9.14 · fin útil 11.84.
// El vídeo abierto (material/web_modal_mariposa.mp4) va aparte: capturado fotograma a fotograma (6 s a 30 fps, sin
// tirones), sin "Copy recipe" ni flechas/cerrar; panel en y 420–1211 (vídeo 420–1003, título ~1120–1175), justo entre
// la barra de comentario (282–402) y la mascota (cabeza desde ~1235).
type Seg = { from: number; to: number; a: number; b: number; src: string; mask?: string };
const clampRate = (r: number) => Math.min(2.4, Math.max(0.45, r));
// la toma vertical lleva las barras de la web (arriba "All 630 · Filtros", abajo "Group by · Shuffle"): fundido que las
// esconde, igual que en el clip de X
const WEB_MASK = "linear-gradient(180deg, transparent 6%, #000 13%, #000 87%, transparent 94%)";
// corte al vídeo abierto justo en "este tipo de vídeos": se ve uno de esos vídeos cuando lo dice
const OPEN_AT = T.este;
const FILM0 = 0.8; // la mariposa empieza ya en marcha, para que se vea entera la transformación (2,5–5 s del vídeo)
const segs = (): Seg[] => {
  const d1 = T.locura - V0;
  const a1 = Math.max(1.75, 4.23 - d1);
  const lenZoom = OPEN_AT - T.locura;
  const lenOpen = DURATION + 0.1 - OPEN_AT;
  return [
    { from: V0, to: T.locura, a: a1, b: 4.23, src: "cpp3d/web1.mp4", mask: WEB_MASK }, // esfera girando
    // zoom hacia la pared de vídeos: como mucho a 1,8x (si la voz va rápida se corta antes de que se pare la cámara)
    { from: T.locura, to: OPEN_AT, a: 4.23, b: Math.min(9.14, 4.23 + 1.8 * lenZoom), src: "cpp3d/web1.mp4", mask: WEB_MASK },
    // la mariposa: a velocidad real; si el final dura más, un poco más lenta en vez de repetirse
    { from: OPEN_AT, to: DURATION + 0.1, a: FILM0, b: FILM0 + Math.min(5.95 - FILM0, lenOpen), src: "cpp3d/modal.mp4" },
  ];
};
const SEGS = segs();
const WebBg: React.FC = () => {
  const { t } = useT();
  if (t < V0 - 0.04) return null;
  // la cámara respira un poco; en el corte desde el clip de X entra con un leve empuje
  const push = 1 + 0.05 * (1 - ease(t, V0, 0.45, Easing.out(Easing.cubic)));
  const breathe = 1 + Math.sin((t - V0) * 0.9) * 0.004;
  return (
    <AbsoluteFill style={{ transform: `scale(${push * breathe})` }}>
      {SEGS.map((s, k) => {
        const f0 = Math.round(s.from * FPS);
        const dur = Math.max(1, Math.round(s.to * FPS) - f0);
        const rate = clampRate((s.b - s.a) / Math.max(0.05, s.to - s.from));
        return (
          <Sequence key={k} from={f0} durationInFrames={dur} layout="none">
            <AbsoluteFill style={s.mask ? { WebkitMaskImage: s.mask, maskImage: s.mask } : undefined}>
              <OffthreadVideo src={staticFile(s.src)} startFrom={Math.round(s.a * FPS)} playbackRate={rate} muted style={{ width: "100%", height: "100%" }} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- marca pequeña arriba ----------
const Brand: React.FC = () => {
  const { t } = useT();
  const o = ease(t, 0.2, 0.4);
  return (
    <Abs style={{ top: 148, left: 0, right: 0, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 1, color: "rgba(255,255,255,0.86)", textShadow: "0 2px 10px rgba(0,0,0,0.85)", opacity: o }}>
      noticiasde.ia
    </Abs>
  );
};

// ---------- CTA: barra de comentario de Instagram (modo oscuro, aspecto nativo) ----------
const KEYWORD = "VIDEOS";
const IG_BLUE = "#0095F6";
const UserIcon: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: "#3A3B3F", display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden", flex: `0 0 ${size}px` }}>
    <svg width={size * 0.78} height={size * 0.78} viewBox="0 0 24 24">
      <circle cx="12" cy="9" r="4.4" fill="#8E8F94" />
      <path d="M3.5 24c.8-5.2 4.2-8 8.5-8s7.7 2.8 8.5 8z" fill="#8E8F94" />
    </svg>
  </div>
);
const CommentCTA: React.FC = () => {
  const { t } = useT();
  const tIn = T.comenta - 0.12;
  const typeAt = T.VIDEOS - 0.08;
  const n = Math.max(0, Math.min(KEYWORD.length, Math.floor((t - typeAt) * 13)));
  const tapAt = Math.max(typeAt + KEYWORD.length / 13 + 0.2, T.paso - 0.05);
  const posted = t >= tapAt + 0.12;
  if (t < tIn) return null;
  // se queda hasta el final: el último plano es el comentario "VIDEOS" ya publicado
  const pIn = ease(t, tIn, 0.32, Easing.out(Easing.cubic));
  const press = t > tapAt - 0.06 && t < tapAt + 0.1;
  const pPost = ease(t, tapAt + 0.12, 0.3);
  const W = 940;
  return (
    <Abs style={{ left: (1080 - W) / 2, top: 282, width: W, opacity: pIn, transform: `translateY(${(1 - pIn) * -40}px)` }}>
      {!posted ? (
        <div style={{ height: 112, borderRadius: 56, background: "rgba(22,22,24,0.94)", border: "2px solid #363639", display: "flex", alignItems: "center", gap: 22, padding: "0 30px 0 18px", boxSizing: "border-box" }}>
          <UserIcon size={76} />
          <div style={{ flex: 1, fontFamily: SANS, fontSize: 38, fontWeight: n ? 600 : 500, color: n ? "#F5F5F5" : "#8E8E93", whiteSpace: "nowrap", letterSpacing: n ? 0.5 : 0 }}>
            {n ? KEYWORD.slice(0, n) : "Añade un comentario…"}
            {t >= typeAt - 0.1 && Math.floor(t * 2.5) % 2 === 0 ? <span style={{ color: IG_BLUE, fontWeight: 400, marginLeft: 2 }}>|</span> : null}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: IG_BLUE, opacity: n >= KEYWORD.length ? 1 : 0.4, transform: `scale(${press ? 0.92 : 1})` }}>Publicar</div>
        </div>
      ) : (
        <div style={{ borderRadius: 34, background: "rgba(22,22,24,0.94)", border: "2px solid #363639", display: "flex", alignItems: "center", gap: 22, padding: "20px 30px 20px 18px", boxSizing: "border-box", transform: `scale(${0.97 + 0.03 * pPost})` }}>
          <UserIcon size={76} />
          <div style={{ flex: 1, fontFamily: SANS, color: "#F5F5F5" }}>
            <div style={{ fontSize: 28, fontWeight: 600, color: "#A8A8A8" }}>
              tú <span style={{ fontWeight: 500, marginLeft: 8 }}>· ahora</span>
            </div>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 0.5, marginTop: 2 }}>{KEYWORD}</div>
          </div>
          <svg width={40} height={40} viewBox="0 0 24 24">
            <path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.4 5 6.8 5c2 0 3.6 1.1 5.2 3 1.6-1.9 3.2-3 5.2-3 3.4 0 5.8 3.3 4.3 6.8C19.5 16.4 12 21 12 21z" fill="none" stroke="#A8A8A8" strokeWidth={1.8} />
          </svg>
        </div>
      )}
    </Abs>
  );
};
export const CTA_TIMES = () => {
  const typeAt = T.VIDEOS - 0.08;
  const tapAt = Math.max(typeAt + KEYWORD.length / 13 + 0.2, T.paso - 0.05);
  return { typeAt, tapAt, keys: KEYWORD.length, cps: 13 };
};

// ---------- subtítulos 1–3 palabras (zona de detalle, a la derecha de la mascota) ----------
const KEYS = new Set(["openai", "astra", "locura", "repositorio", "videos", "link"].map(norm));
const chunksOf = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (gap > 0.18 || cur.map((x) => x.w).join(" ").length + w.w.length > 14 || cur.length >= 3)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.?!,:;]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
};
const CHUNKS = chunksOf(WORDS);
const Captions: React.FC = () => {
  const { t } = useT();
  const i = CHUNKS.findIndex((c, k) => t >= c[0].start - 0.05 && t < (CHUNKS[k + 1]?.[0].start ?? c[c.length - 1].end + 0.35) - 0.05);
  if (i < 0) return null;
  const c = CHUNKS[i];
  return (
    <Abs style={{ top: 1432, left: 360, width: DW, display: "flex", justifyContent: "center", gap: 18 }}>
      {c.map((w, k) => {
        const said = t >= w.start - 0.03;
        const key = KEYS.has(norm(w.w));
        const txt = w.w.replace(/[,:;¿?¡!"«»]+/g, "").replace(/\.+$/, "");
        return (
          <span key={k} style={{ fontFamily: MONT, fontWeight: 900, fontSize: 68, letterSpacing: -0.5, color: key ? YEL : "#fff", opacity: said ? 1 : 0, WebkitTextStroke: "11px #000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>
            {txt}
          </span>
        );
      })}
    </Abs>
  );
};

export const Cpp3dReel: React.FC<{ mix?: string }> = ({ mix = "cpp3d" }) => {
  const { t } = useT();
  const fade = clamp01((DURATION - t) / 0.3);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <WebBg />
      <XIntro />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(0,0,0,0.35))", pointerEvents: "none" }} />
      <Brand />
      <CommentCTA />
      <SideMascot sides={SIDES} gests={GESTS} env={ENV} hops={HOPS} enterAt={V0 + 0.12} until={DURATION + 1} />
      <Captions />
      <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }} />
      {fade < 1 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - fade})` }} /> : null}
      {mix ? <Audio src={staticFile(`mix/${mix}.wav`)} /> : null}
    </AbsoluteFill>
  );
};
