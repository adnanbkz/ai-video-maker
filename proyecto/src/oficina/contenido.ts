// Contenido y tiempos del reel de la oficina, episodio 1: "El wifi va en el móvil, en el portátil no" (2026-11-11).
// Tiempos sacados de la voz real (src/oficina.timing.json, hecho por tools/oficina_audio.py + Whisper).
import timingJson from "../oficina.timing.json";
import envJson from "../oficina.env.json";

type Wd = { w: string; start: number; end: number; who: string };
type W = { w: string; at: number; hi?: boolean };
const timing = timingJson as { duration: number; words: Wd[]; segs: { who: string; from: number; to: number }[] };
const ENV = envJson as number[];

export const SEG = timing.segs;
const S = (i: number) => SEG[i];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const A = (word: string, n = 0) => {
  const hits = timing.words.filter((x) => norm(x.w) === norm(word));
  const h = hits[n];
  if (!h) throw new Error("Palabra no encontrada: " + word);
  return h.start;
};

export const TL = {
  chat1: S(1).from,
  chat1d: S(1).to - S(1).from,
  chat2: S(2).from,
  chat2d: S(2).to - S(2).from,
  chat3: S(3).from,
  chat3d: S(3).to - S(3).from - 0.6,
  pregunta: S(4).from,
  revela: S(5).from,
  mascota: S(5).from + 1.6,
  tarjeta: S(6).from - 0.5,
  pasos: [S(6).from, S(7).from, S(8).from],
  puntos: S(8).to - 1.2,
  cta: S(9).from - 0.1,
  sigueme: A("sígueme"),
};
export const DURATION = timing.duration;

export const speaking = (t: number, who: string) => SEG.some((s) => s.who === who && t >= s.from && t < s.to);
export const mouthAt = (t: number) => ENV[Math.max(0, Math.min(ENV.length - 1, Math.floor(t * 30)))] ?? 0;

// palabras reales de un tramo, con resaltado
const fromSeg = (i: number, hi: string[] = [], from?: number, to?: number): W[] =>
  timing.words
    .filter((w) => w.start >= (from ?? S(i).from) - 0.01 && w.start < (to ?? S(i).to))
    .map((w) => ({ w: w.w, at: w.start, hi: hi.includes(norm(w.w)) }));

// subtítulos de 2-3 palabras (regla 4)
const cap = (i: number, hi: string[], from?: number, to?: number) => {
  const words = fromSeg(i, hi, from, to);
  const out: { from: number; to: number; words: W[] }[] = [];
  const n = words.length <= 3 ? words.length : words.length % 3 === 1 ? 2 : 3;
  for (let k = 0; k < words.length; ) {
    const take = words.length - k === 4 ? 2 : Math.min(n, words.length - k);
    const ch = words.slice(k, k + take);
    k += take;
    const end = k < words.length ? words[k].at - 0.02 : (to ?? S(i).to) + 0.15;
    out.push({ from: ch[0].at - 0.05, to: end, words: ch });
  }
  return out;
};

export const C = {
  audio: "mix/oficina.wav",
  categoria: "REDES",
  rango: "TÉCNICO SENIOR",
  gancho: fromSeg(0, ["no"]).map((w) => (w.w === "Wi" ? { ...w, w: "Wi-Fi" } : w)).filter((w) => w.w !== "-Fi"),
  ticket: {
    app: "Soporte",
    id: "INC03117",
    prioridad: "Media",
    quien: "Laura Gil",
    dpto: "Marketing",
    asunto: "Portátil: wifi conectado, sin internet",
  },
  chat: [
    { who: "LAURA", text: "Pone conectado, pero sin internet." },
    { who: "TÚ", text: "Abre la terminal. ¿Qué IP te sale?" },
    { who: "LAURA", text: "169.254.31.7\n¿Eso es malo?" },
  ],
  pregunta: [
    { w: "¿Qué", at: S(4).from },
    { w: "harías", at: S(4).from + 0.2 },
    { w: "tú?", at: S(4).from + 0.5, hi: true },
  ],
  opciones: ["Reiniciar el router de la oficina.", "Poner una IP fija a mano.", "Pedir una IP nueva (DHCP)."],
  correcta: 2,
  pasos: ["169.254.x.x = APIPA: el DHCP nunca contestó.", "ipconfig /release, luego ipconfig /renew.", "El móvil va = la red está bien."],
  salvado: "OFICINA SIN CORTES",
  subtitulos: [
    cap(6, ["inventado"], undefined, A("el", 2) - 0.05),
    cap(6, ["nunca"], A("el", 2)),
    cap(7, ["ipconfig"], undefined, A("pide") - 0.05),
    cap(7, ["internet"], A("pide")),
    cap(8, ["sin"], undefined, A("el", 4) - 0.05),
    cap(8, ["bien"], A("el", 4)),
  ].flat(),
};
