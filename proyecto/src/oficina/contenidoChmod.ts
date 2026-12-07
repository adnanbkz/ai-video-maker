// Contenido y tiempos del quiz de oficina ep3: Marc arregla un "permiso denegado" con `sudo chmod -R 777 /` (2026-11-13).
// Tiempos de la voz real (src/chmod.timing.json, hecho por tools/chmod_audio.py + Whisper).
import timingJson from "../chmod.timing.json";
import envJson from "../chmod.env.json";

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

// segs: 0 gancho, 1 Marc "permiso denegado", 2 Sofía, 3 Marc, 4 pregunta, 5 revelación, 6 piezas, 7 sudo roto,
// 8 Sofía "toca reinstalar", 9 Marc "¿888?", 10 CTA
export const TL = {
  msg: S(1).from,
  typeCmd: A("ya"),
  walk0: S(1).from + 1.5,
  walk1: S(2).from - 0.15,
  chat1: A("ya"), chat1d: S(1).to - S(1).from - 0.6,
  chat2: S(2).from, chat2d: S(2).to - S(2).from - 0.3,
  chat3: S(3).from, chat3d: S(3).to - S(3).from - 0.4,
  pregunta: S(4).from,
  revela: S(5).from,
  mascota: S(5).from + 1.6,
  tarjeta: S(6).from - 0.45,
  pasos: [A("7"), A("menos"), A("barra")],
  trampa: S(7).from - 0.15,
  quita: A("quita"),
  puntos: S(8).from - 0.15,
  cta: S(10).from - 0.1,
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

export const CMD = "sudo chmod -R 777 /";

export const C = {
  audio: "mix/chmod.wav",
  categoria: "LINUX",
  gancho: fromSeg(0, ["solo", "comando"]),
  terminal: { cmd: "./deploy.sh", err: "bash: ./deploy.sh: Permission denied" },
  chat: [
    { who: "MARC", text: "¡Permiso denegado otra vez! Ya está: ¡permisos para todo!" },
    { who: "SOFÍA", text: "¡Marc! ¿A todo el disco?" },
    { who: "MARC", text: "Así nadie vuelve a tener problemas de permisos." },
  ],
  pregunta: fromSeg(4, ["despues"]),
  opciones: ["Todo va mejor que nunca", "Todo es de todos y sudo se rompe", "Nada: Linux ignora chmod en la raíz", "Se borran los archivos del sistema"],
  correcta: 1,
  pasos: [
    ["777", "leer, escribir y ejecutar: cualquiera"],
    ["-R", "en todas las carpetas"],
    ["/", "la raíz: el disco entero"],
  ] as [string, string][],
  subtitulos: [
    cap(6, ["leer", "escribir", "ejecutar", "cualquiera", "todas", "disco", "entero"]),
    cap(7, ["peor", "especial", "quita", "deshacerlo"]),
    cap(8, ["reinstalar"]),
    cap(9, ["888"]),
  ].flat(),
};
