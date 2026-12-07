// Contenido y tiempos del quiz de oficina ep2: "El hacker le manda un regalo a Marc" (sudo rm -rf /, 2026-11-12).
// Tiempos de la voz real (src/rmrf.timing.json, hecho por tools/rmrf_audio.py + Whisper).
import timingJson from "../rmrf.timing.json";
import envJson from "../rmrf.env.json";

type Wd = { w: string; start: number; end: number; who: string };
type W = { w: string; at: number; hi?: boolean };
const timing = timingJson as { duration: number; words: Wd[]; segs: { who: string; from: number; to: number }[] };
const ENV = envJson as number[];

export const SEG = timing.segs;
const S = (i: number) => SEG[i];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const A = (word: string, n = 0) => {
  const hits = timing.words.filter((x) => word.split("|").map(norm).includes(norm(x.w)));
  const h = hits[n];
  if (!h) throw new Error("Palabra no encontrada: " + word);
  return h.start;
};

export const TL = {
  msg: S(1).from,
  msgd: S(1).to - S(1).from - 0.4,
  walk0: S(2).from - 0.8,
  walk1: S(3).from - 0.15,
  chat1: S(2).from, chat1d: S(2).to - S(2).from - 0.5,
  chat2: S(3).from, chat2d: S(3).to - S(3).from - 0.3,
  chat3: S(4).from, chat3d: S(4).to - S(4).from - 0.4,
  pregunta: S(5).from,
  revela: S(6).from,
  mascota: S(6).from + 1.6,
  tarjeta: S(7).from - 0.45,
  pasos: [A("rm"), A("menos"), A("f"), A("barra")],
  trampa: S(8).from - 0.15,
  preserve: A("preserve"),
  puntos: S(9).from - 0.15,
  cta: S(11).from - 0.1,
  sigueme: A("sígueme"),
};
export const DURATION = timing.duration;

export const speaking = (t: number, who: string) => SEG.some((s) => s.who === who && t >= s.from && t < s.to);
export const mouthAt = (t: number) => ENV[Math.max(0, Math.min(ENV.length - 1, Math.floor(t * 30)))] ?? 0;

const fromSeg = (i: number, hi: string[] = []): W[] =>
  timing.words.filter((w) => w.start >= S(i).from - 0.01 && w.start < S(i).to).map((w) => ({ w: w.w, at: w.start, hi: hi.includes(norm(w.w)) }));

// subtítulos de 2-3 palabras (regla 4)
const cap = (i: number, hi: string[]) => {
  const words = fromSeg(i, hi);
  const out: { from: number; to: number; words: W[] }[] = [];
  for (let k = 0; k < words.length; ) {
    const rest = words.length - k;
    const take = rest === 4 ? 2 : Math.min(3, rest);
    const ch = words.slice(k, k + take);
    k += take;
    const end = k < words.length ? words[k].at - 0.02 : S(i).to + 0.15;
    out.push({ from: ch[0].at - 0.05, to: end, words: ch });
  }
  return out;
};

export const CMD = "sudo rm -rf / --no-preserve-root";

export const C = {
  audio: "mix/rmrf.wav",
  categoria: "LINUX",
  gancho: fromSeg(0, ["regalo"]),
  mensaje: { app: "Mensaje nuevo", de: "desconocido_99", texto: "Jejeje... Pega esto y tu ordenador irá el doble de rápido." },
  chat: [
    { who: "MARC", text: "¡Gratis! Lo pego ya." },
    { who: "SOFÍA", text: "¡Marc, quieto! ¿Has leído lo que pone?" },
    { who: "MARC", text: "Pone sudo... y algo de root. Suena muy profesional." },
  ],
  pregunta: fromSeg(5, ["enter"]),
  opciones: ["Limpia la caché y va más rápido", "Borra el sistema entero", "Nada: Linux no deja borrar la raíz", "Lo actualiza a la última versión"],
  correcta: 1,
  pasos: [
    ["rm", "borra"],
    ["-r", "entra en todas las carpetas"],
    ["-f", "sin preguntar nada"],
    ["/", "la raíz: el disco entero"],
  ] as [string, string][],
  subtitulos: [cap(7, ["borra", "todas", "preguntar", "raiz", "entero"]), cap(8, ["casi", "protege", "preserve", "root"]), cap(9, ["desconocido"]), cap(10, ["linkedin"])].flat(),
};
