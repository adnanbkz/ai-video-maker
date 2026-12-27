// Tiempos del reel "TCP, TLS y HTTP" en Explicación 2D (2026-12-27). Misma voz que la versión kodekloud (../tcp/timing.json).
// Sin React: lo usan el reel y la mezcla (tools/reels/mix_tcp-tls-http-2d.py, que lo empaqueta con esbuild).
import timingJson from "../tcp/timing.json";

type Word = { w: string; start: number; end: number };
const W = (timingJson as { words: Word[] }).words;
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");
const NW = W.map((w) => norm(w.w));

// Inicio de la frase `f` (palabras seguidas) la n-ésima vez que se dice
export const A = (f: string, n = 0) => {
  const fs = f.split(" ").map(norm);
  let k = 0;
  for (let i = 0; i + fs.length <= NW.length; i++) {
    if (fs.every((x, j) => NW[i + j] === x)) {
      if (k === n) return W[i].start;
      k++;
    }
  }
  throw new Error(`Frase no encontrada: ${f} (#${n})`);
};

// Inicio de la palabra `k` (desde 0) dentro de la frase
export const Ak = (f: string, k: number, n = 0) => {
  const t0 = A(f, n);
  const i = W.findIndex((w) => w.start === t0);
  return W[i + k].start;
};

export const FIN = W[W.length - 1].end;
export const DURATION = FIN + 1.1;

// Una página por escena: cuándo entra, si es negra, si entra con corte seco, y cuándo cae cada tarjeta (un golpe de voz cada una).
export type Pagina = { id: string; at: number; dark?: boolean; cut?: boolean; cards: number[] };

export const P: Record<string, Pagina> = {
  gancho: { id: "gancho", at: 0, cards: [A("TCP"), A("HTTP")] },
  pregunta: { id: "pregunta", at: A("Pero cuando"), cards: [A("juntos") - 0.1, A("orden") - 0.1, A("se lía") - 0.1] },
  chrome: { id: "chrome", at: A("Vamos a dejarlo"), cards: [A("escribes") - 0.1] },
  https: { id: "https", at: A("Aunque"), cards: [A("escribas") - 0.1, A("elige") - 0.1, A("puerto") - 0.15] },
  dns: { id: "dns", at: A("Ahora el navegador"), cards: [A("dirección IP") - 0.1, A("mira si") - 0.1, A("consulta DNS") - 0.1, A("conseguirla") - 0.1] },
  conectar: { id: "conectar", at: A("Con la IP"), cards: [A("ya puede") - 0.1, A("conectarse al") - 0.1, A("lo normal") - 0.1] },
  saludo: { id: "saludo", at: A("Así que vamos"), cards: [A("El navegador le") - 0.1, A("SYN") - 0.3, A("Google responde con SYN-ACK") - 0.05, A("contesta") - 0.1, A("three-way") - 0.15] },
  fiable: { id: "fiable", at: A("Pero, ¿qué"), cards: [A("fiable") - 0.15] },
  orden: { id: "orden", at: A("Si algún"), cards: [A("Si algún") + 0.1, A("pierde") - 0.05, A("vuelve a enviar") - 0.1, A("aplicación") - 0.1, A("orden correcto") - 0.1] },
  problema: { id: "problema", at: A("Pero queda"), dark: true, cut: true, cards: [A("TCP, por") - 0.1, A("no cifra") - 0.1] },
  solucion: { id: "solucion", at: A("Así que antes"), cut: true, cards: [A("petición HTTP") - 0.1, A("proteger") - 0.1, A("Y para eso") + 0.3] },
  hello: { id: "hello", at: A("En TLS"), cards: [A("manda un mensaje") - 0.1, A("métodos") - 0.1, A("clave pública") - 0.15] },
  cert: { id: "cert", at: A("Google responde con su"), cards: [A("clave pública", 1) - 0.1, A("certificado") - 0.1, A("válido") - 0.1, A("firma") - 0.1] },
  claves: { id: "claves", at: A("Con lo que"), cards: [A("calculan") - 0.1, A("calculan") + 0.25, A("sin enviarlas") - 0.1] },
  https2: { id: "https2", at: A("Esto es el saludo de TLS"), cards: [A("primera parte") - 0.1] },
  get: { id: "get", at: A("Ahora sí"), cards: [A("prepara") - 0.1, A("GET") - 0.15] },
  cifrar: { id: "cifrar", at: A("Primero, TLS"), cards: [A("TLS cifra") - 0.1, A("cifra esa") + 0.05, A("TCP coge") - 0.1, A("trozos") - 0.15] },
  secuencia: { id: "secuencia", at: A("TCP numera"), cards: [A("numera") - 0.1, A("números de secuencia") - 0.1, A("ponerlo todo") - 0.1] },
  ip: { id: "ip", at: A("Luego, IP"), cards: [A("origen") - 0.1, A("destino") - 0.1, A("routers") - 0.1] },
  llegan: { id: "llegan", at: A("Cuando los paquetes"), cards: [A("desordenados") - 0.15, A("poner los bytes") - 0.1] },
  descifra: { id: "descifra", at: A("Luego TLS"), cards: [A("Luego TLS") + 0.2, A("descifra") - 0.05, A("puede leer") - 0.1] },
  respuesta: { id: "respuesta", at: A("Entonces Google"), cards: [A("respuesta HTTP") - 0.1, A("HTML") - 0.1, A("pasar por") - 0.1, A("tu navegador", 2) - 0.15] },
  resumen: { id: "resumen", at: A("Así que recuerda"), cards: [A("DNS encuentra") - 0.1, A("TCP abre") - 0.1, A("TLS la protege") - 0.1, A("HTTP manda") - 0.1] },
  cta: { id: "cta", at: A("Si conoces"), dark: true, cut: true, cards: [A("Si conoces") + 0.05, A("mándaselo") - 0.1, A("Sígueme")] },
};

// Momentos sueltos que llevan su propio sonido o movimiento
export const X = {
  tachaGancho: A("datos") + 0.1,
  urlTecleo: A("escribes"),
  httpsAparece: A("elige") + 0.1,
  dnsRespuesta: A("conseguirla") - 0.25,
  perdido: A("pierde"),
  reenviado: A("vuelve a enviar"),
  cifradoGarabato: A("cifra esa") + 0.15,
  trozos: A("trozos"),
  router1: A("routers") + 0.2,
  router2: A("van pasando"),
  routerGoogle: Ak("hasta el servidor", 2),
  reordena: A("poner los bytes"),
  descifraTexto: A("descifra"),
  respTLS: Ak("por TLS", 1),
  respTCP: A("TCP e"),
  respIP: Ak("TCP e IP", 2),
  certOk1: A("válido") + 0.3,
  certOk2: A("firma") + 0.15,
  sRoja: Ak("petición HTTPS", 1),
};

export const ORDEN = Object.values(P).sort((a, b) => a.at - b.at);
