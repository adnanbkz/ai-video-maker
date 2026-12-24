// Reel 2026-12-24 "TCP, TLS y HTTP: el orden real". Estilo kodekloud, voz IA tranquila (Emilio).
// Traducción del reel de Instagram DengedCymAE, pedida por Adnan. Un solo dibujo: navegador a la izquierda, servidor de
// Google a la derecha y, debajo, las capas (HTTP ámbar, TLS rosa, TCP cian, IP violeta) que se van construyendo.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Timing, clamp01, ease, norm, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Icono, MONO, Marca, P, Palabra, Paquete, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
const W = timing.words;
export const DURATION = timing.duration + 1.2;
const NW = W.map((w) => norm(w.w));

// Inicio de la frase `f` (palabras seguidas) la n-ésima vez que se dice. Así el montaje sigue a la voz real
const A = (f: string, n = 0) => {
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
const E = (f: string, n = 0) => {
  const t0 = A(f, n);
  const i = W.findIndex((w) => w.start === t0) + f.split(" ").length - 1;
  return W[i].end;
};

// Colores con significado, fijos todo el vídeo
const COL = { HTTP: C.ambar, TLS: C.rosa, TCP: C.cian, IP: C.violeta, DNS: C.blanco };

// ---------- tiempos de las escenas ----------
const S = {
  dominio: A("Abres Chrome"),
  ip: A("Ahora el navegador"),
  tcp: A("Y para conectarse"),
  fiable: A("Pero, ¿qué hemos"),
  problema: A("Pero queda"),
  tls: A("Y para eso está"),
  peticion: A("Ahora sí"),
  reves: A("Cuando los paquetes"),
  respuesta: A("Entonces Google prepara"),
  resumen: A("Así que recuerda"),
  cta: A("Si conoces"),
};
const FIN = W[W.length - 1].end;

// ---------- piezas de este reel ----------
const palabras = (s: string, at: number, paso = 0.16, color?: Record<string, string>): Palabra[] =>
  s.split(" ").map((w, i) => ({ w, at: at + i * paso, color: color?.[w] }));

const Titulo: React.FC<{ texto: string; at: number; out: number; color?: Record<string, string>; y?: number; size?: number }> = ({ texto, at, out, color, y = 300, size = 70 }) => (
  <Escribe y={y} size={size} out={out} lineas={[palabras(texto, at, 0.14, color)]} />
);

// Chip de datos (mono) que aparece y puede cambiar de borde
const Chip: React.FC<{ x: number; y: number; at: number; out?: number; color?: string; size?: number; children: React.ReactNode; ancla?: "izq" | "centro"; apagada?: number }> = ({ x, y, at, out, color = C.linea, size = 32, children, ancla = "centro", apagada = 0 }) => {
  const { t } = useT();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${ancla === "centro" ? "-50%" : "0"}, -50%)`,
        padding: "10px 18px",
        borderRadius: 12,
        background: C.hueco,
        border: `3px solid ${color}`,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: size,
        color: C.blanco,
        whiteSpace: "nowrap",
        lineHeight: 1.15,
        opacity: vis(t, at, out) * (1 - 0.6 * apagada),
      }}
    >
      {children}
    </div>
  );
};

// Etiqueta de capa (HTTP, TLS…) a rotulador con su color
const Etiqueta: React.FC<{ x: number; y: number; capa: keyof typeof COL; at: number; out?: number; apagada?: number; size?: number }> = ({ x, y, capa, at, out, apagada = 0, size = 44 }) => {
  const { t } = useT();
  return <div style={{ position: "absolute", left: x, top: y, transform: "translateY(-50%)", fontFamily: HAND, fontSize: size, lineHeight: 1, color: COL[capa], opacity: vis(t, at, out) * (1 - 0.6 * apagada) }}>{capa}</div>;
};

// Línea vertical discontinua (la "vida" de cada extremo durante un saludo)
const Vida: React.FC<{ x: number; y0: number; y1: number; at: number; out: number }> = ({ x, y0, y1, at, out }) => {
  const { t } = useT();
  const k = ease(t, at, 0.4);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at, out) }}>
      <line x1={x} y1={y0} x2={x} y2={y0 + (y1 - y0) * k} stroke={C.linea} strokeWidth={4} strokeDasharray="14 12" />
    </svg>
  );
};

// Tubo de conexión entre los dos lados (TCP o TLS ya establecidos)
const Tubo: React.FC<{ y: number; x0?: number; x1?: number; color: string; at: number; out?: number; candado?: boolean; apagada?: number }> = ({ y, x0 = 300, x1 = 780, color, at, out, candado, apagada = 0 }) => {
  const { t } = useT();
  const k = ease(t, at, 0.45);
  const xm = (x0 + x1) / 2;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at, out) * (1 - 0.6 * apagada) }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={x0} y1={y - 9} x2={x0 + (x1 - x0) * k} y2={y - 9} stroke={color} strokeWidth={5} strokeLinecap="round" />
        <line x1={x0} y1={y + 9} x2={x0 + (x1 - x0) * k} y2={y + 9} stroke={color} strokeWidth={5} strokeLinecap="round" />
        <circle cx={x0} cy={y} r={14} fill={C.fondo} stroke={color} strokeWidth={5} />
        <circle cx={x0 + (x1 - x0) * k} cy={y} r={14} fill={C.fondo} stroke={color} strokeWidth={5} />
      </svg>
      {candado ? (
        <div style={{ position: "absolute", left: xm - 30, top: y - 32, width: 60, height: 60, borderRadius: 14, background: C.fondo, display: "flex", alignItems: "center", justifyContent: "center", opacity: ease(t, at + 0.4, 0.2) }}>
          <Icono n="candado" size={46} color={C.verde} />
        </div>
      ) : null}
    </div>
  );
};

// Flecha con texto encima: un mensaje del saludo
const Mensaje: React.FC<{ de: P; a: P; at: number; out: number; color: string; texto: string; apagada?: number }> = ({ de, a, at, out, color, texto, apagada = 0 }) => {
  const { t } = useT();
  const xm = (de[0] + a[0]) / 2;
  const ym = (de[1] + a[1]) / 2;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: 1 - 0.6 * apagada }}>
      <Flecha de={de} a={a} at={at} out={out} color={color} grosor={5} dur={0.45} />
      <div style={{ position: "absolute", left: xm, top: ym - 42, transform: "translate(-50%, -50%)", fontFamily: MONO, fontWeight: 700, fontSize: 36, color, whiteSpace: "nowrap", opacity: vis(t, at + 0.15, out) }}>{texto}</div>
    </div>
  );
};

// Navegador (izquierda) y servidor de Google (derecha): siempre arriba
const BX = 78;
const SX = 562;
const CW = 440;
const CY = 520;
const CH = 190;
const Navegador: React.FC<{ apagada?: number; https: number; url: number; borde?: string; pagina?: number }> = ({ apagada = 0, https, url, borde, pagina = 1e9 }) => {
  const { t } = useT();
  const dom = "google.com";
  const n = Math.round(dom.length * clamp01((t - url) / 0.7));
  return (
    <Tarjeta x={BX} y={CY} w={CW} h={CH} apagada={apagada} borde={borde}>
      <div style={{ position: "absolute", left: 22, top: 20, display: "flex", gap: 10 }}>
        {[C.rojo, C.ambar, C.verde].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.75 }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 22, right: 22, top: 50, height: 52, borderRadius: 12, background: C.hueco, display: "flex", alignItems: "center", padding: "0 16px", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.blanco, whiteSpace: "nowrap" }}>
        <span style={{ color: C.verde, opacity: ease(t, https, 0.25), maxWidth: ease(t, https, 0.3) * 140, overflow: "hidden", display: "inline-block" }}>https://</span>
        <span>{dom.slice(0, n)}</span>
        <span style={{ opacity: t > url - 0.6 && t < url + 1.2 && Math.floor(t * 3) % 2 === 0 ? 1 : 0 }}>|</span>
      </div>
      <div style={{ position: "absolute", left: 22, bottom: 18, fontFamily: HAND, fontSize: 36, color: C.gris }}>tu navegador</div>
      <div style={{ position: "absolute", right: 24, top: 8, fontFamily: HAND, fontSize: 36, opacity: ease(t, pagina, 0.3) }}>
        <span style={{ color: "#4285F4" }}>G</span>
        <span style={{ color: "#EA4335" }}>o</span>
        <span style={{ color: "#FBBC05" }}>o</span>
        <span style={{ color: "#4285F4" }}>g</span>
        <span style={{ color: "#34A853" }}>l</span>
        <span style={{ color: "#EA4335" }}>e</span>
      </div>
    </Tarjeta>
  );
};

const Servidor: React.FC<{ apagada?: number; ip: number; ipOk: number; puerto: number; borde?: string; puertoOut?: number }> = ({ apagada = 0, ip, ipOk, puerto, borde, puertoOut }) => {
  const { t } = useT();
  return (
    <Tarjeta x={SX} y={CY} w={CW} h={CH} apagada={apagada} borde={borde} titulo="servidor de Google">
      <div style={{ position: "absolute", left: 26, top: 92, height: 56, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gris, opacity: ease(t, ip, 0.2) }}>
        IP:
        <span style={{ padding: "6px 12px", borderRadius: 10, border: `3px ${t < ipOk ? "dashed" : "solid"} ${t < ipOk ? C.linea : COL.IP}`, color: t < ipOk ? C.gris : C.blanco }}>{t < ipOk ? "  ?  " : "142.250.200.14"}</span>
      </div>
      <div style={{ position: "absolute", right: 24, top: 100, padding: "6px 12px", borderRadius: 10, background: C.ambar, color: "#111", fontFamily: MONO, fontWeight: 700, fontSize: 28, opacity: vis(t, puerto, puertoOut) }}>:443</div>
    </Tarjeta>
  );
};

// Fila de capa a lo ancho (para la petición y la vuelta): etiqueta a la izquierda, lado navegador y lado servidor
const Capa: React.FC<{ y: number; capa: keyof typeof COL; at: number; out?: number; apagada?: number; activa?: boolean }> = ({ y, capa, at, out, apagada = 0, activa }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at, out) * (1 - 0.6 * apagada) }}>
      <div style={{ position: "absolute", left: BX, top: y, width: CW, height: 150, boxSizing: "border-box", borderRadius: 18, background: C.caja, border: `2px solid ${activa ? COL[capa] : C.linea}` }} />
      <div style={{ position: "absolute", left: SX, top: y, width: CW, height: 150, boxSizing: "border-box", borderRadius: 18, background: C.caja, border: `2px solid ${C.linea}` }} />
      <div style={{ position: "absolute", left: BX + 20, top: y + 16, fontFamily: HAND, fontSize: 34, lineHeight: 1, color: COL[capa] }}>{capa}</div>
      <div style={{ position: "absolute", left: SX + 20, top: y + 16, fontFamily: HAND, fontSize: 34, lineHeight: 1, color: COL[capa] }}>{capa}</div>
    </div>
  );
};

// Trozo de datos con número de secuencia
const Trozo: React.FC<{ x: number; y: number; at: number; out?: number; seq?: string; seqAt?: number; ip?: number; color?: string; cifrado?: boolean; w?: number }> = ({ x, y, at, out, seq, seqAt = 1e9, ip = 1e9, color = C.cian, cifrado = true, w = 128 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: "translate(-50%, 0)", opacity: vis(t, at, out), display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ width: w, height: 44, boxSizing: "border-box", borderRadius: 10, border: `3px solid ${color}`, background: C.hueco, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.gris }}>
        {cifrado ? "#$%&" : "GET"}
      </div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.cian, opacity: ease(t, seqAt, 0.2), whiteSpace: "nowrap" }}>{seq}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: COL.IP, opacity: ease(t, ip, 0.2), whiteSpace: "nowrap" }}>→142.250…</div>
    </div>
  );
};

// Red de routers entre los dos lados (fila de IP)
const Routers: React.FC<{ y: number; at: number; out: number; activo: number }> = ({ y, at, out, activo }) => {
  const { t } = useT();
  const pts: P[] = [
    [380, y + 30],
    [470, y - 20],
    [560, y + 40],
    [650, y - 10],
    [720, y + 30],
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, at, out) }}>
      {pts.slice(1).map((p, i) => (
        <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={p[0]} y2={p[1]} stroke={C.linea} strokeWidth={3} />
      ))}
      {pts.map((p, i) => {
        const on = t > activo + i * 0.25 && t < activo + i * 0.25 + 0.5;
        return <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={C.fondo} stroke={on ? COL.IP : C.gris} strokeWidth={4} />;
      })}
    </svg>
  );
};

export const TcpReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  const fade = 1 - ease(t, FIN + 0.9, 0.4);
  // Arriba: navegador y servidor. Se apagan en el resumen
  const arribaApagada = 0;

  // ---------- 1. Gancho ----------
  // Dos etiquetas TCP y HTTP con huecos "1" y "2": no se sabe cuál va antes
  const swap = (t0: number) => ease(t, t0, 0.45);
  const lia = E("se lía.") - 0.6;
  const k1 = swap(lia) - swap(lia + 0.55);
  const yTCP = 880 + 130 * k1;
  const yHTTP = 1010 - 130 * k1;
  const finGancho = S.dominio - 0.1;

  // ---------- 3. IP ----------
  const tConoce = A("si ya la conoce");
  const tDNS = A("consulta DNS");
  const tIPok = A("Con la IP");

  // ---------- 4. TCP ----------
  const yV0 = 790;
  const lx = BX + CW / 2;
  const rx = SX + CW / 2;
  const tSYN = A("SYN.");
  const tSYNACK = A("SYN-ACK,");
  const tACK = A("ACK.");
  const tTres = A("Esto es el saludo de tres");

  // ---------- 5. fiable ----------
  const tPierde = A("se pierde");
  const tReenvia = A("lo vuelve a enviar.");
  const tOrden = A("en el orden correcto.");
  const yTubo = 840;

  // ---------- 6. problema ----------
  const tCifra = A("no cifra nada.");

  // ---------- 7. TLS ----------
  const tHello = A("Client Hello.");
  const tSoporta = A("qué métodos de cifrado");
  const tCert = A("Google responde con su propia");
  const tComprueba = A("El navegador comprueba");
  const tAutoridad = A("autoridad de confianza.");
  const tCalculan = A("los dos calculan");
  const tSinEnviar = A("sin enviarlas nunca");
  const tHandshake = A("Esto es el saludo de TLS");
  const tPrimera = A("Y es la primera parte");

  // ---------- 8. petición ----------
  const yH = 780;
  const yS = 950;
  const yT = 1120;
  const yI = 1290;
  const tGET = A("petición HTTP GET");
  const tCifraGET = A("TLS cifra esa petición");
  const tParte = A("los parte en trozos");
  const tSeq = A("números de secuencia");
  const tIPadd = A("IP añade");
  const tRouters = A("y los routers");

  // ---------- 9. al revés ----------
  const tReves = A("todo el proceso se repite");
  const tDesorden = A("Pueden llegar desordenados");
  const tTCPorden = A("TCP vuelve a poner");
  const tDescifra = A("TLS descifra");
  const tLee = A("Google puede leer");

  // ---------- 10. respuesta ----------
  const tHTML = A("con el HTML");
  const tVuelve = A("vuelve a pasar por");
  const tViaja = A("viaja de vuelta");

  // ---------- 11. resumen ----------
  const tR = [A("DNS encuentra"), A("TCP abre"), A("TLS la protege,"), A("y HTTP manda")];

  // trozos en la fila TCP del navegador (x) y su llegada al servidor
  const tx = [BX + 85, BX + 220, BX + 355];
  const ordenLlegada = [2, 0, 1]; // llega primero el 3, luego el 1 y el 2
  const llegadaX = (i: number) => SX + 85 + 135 * ordenLlegada.indexOf(i);
  const ordenadoX = (i: number) => SX + 85 + 135 * i;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Fondo>
        <Audio src={staticFile("mix/tcp-tls-http.wav")} />
        <Marca />

        {/* Siempre: navegador y servidor */}
        <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(t, S.resumen - 0.2, 0.2) }}>
        <Navegador apagada={arribaApagada} https={A("Chrome normalmente elige")} url={A("escribes")} borde={t > tViaja + 0.5 && t < S.resumen ? C.verde : undefined} pagina={tViaja + 0.6} />
        <Servidor apagada={arribaApagada} ip={S.ip} ipOk={tIPok} puerto={A("el puerto")} borde={t > tLee && t < S.respuesta ? C.verde : undefined} />
        </div>

        {/* 1. Gancho */}
        <Escribe y={250} size={72} out={finGancho} lineas={[[{ w: "¿TCP", at: -1, color: COL.TCP }, { w: "y", at: -1 }, { w: "HTTP", at: -1, color: COL.HTTP }]].concat([palabras("¿en qué orden?", A("y en qué orden"), 0.2)])} />
        <Chip x={540} y={yTCP} at={-1} out={finGancho} color={COL.TCP} size={40}>
          TCP
        </Chip>
        <Chip x={540} y={yHTTP} at={-1} out={finGancho} color={COL.HTTP} size={40}>
          HTTP
        </Chip>
        <Texto x={380} y={880} tipo="dato" size={44} color={C.gris} ancla="centro" at={A("y en qué orden")} out={finGancho}>
          1
        </Texto>
        <Texto x={380} y={1010} tipo="dato" size={44} color={C.gris} ancla="centro" at={A("y en qué orden")} out={finGancho}>
          2
        </Texto>
        <Texto x={720} y={945} size={110} color={C.rojo} ancla="centro" at={lia + 0.5} out={finGancho}>
          ?
        </Texto>
        <Texto x={540} y={1180} size={46} color={C.gris} ancla="centro" at={A("Vamos a dejarlo")} out={finGancho}>
          vamos a verlo paso a paso
        </Texto>

        {/* 2. google.com → HTTPS, puerto 443 */}
        <Titulo texto="Escribes google.com" at={S.dominio} out={S.ip - 0.1} color={{ "google.com": C.blanco }} />
        <Seleccion x={BX} y={CY} w={CW} h={CH} at={A("escribes") - 0.1} out={A("Aunque no escribas")} />
        <Chip x={300} y={900} at={A("Aunque no escribas")} out={S.ip - 0.1} color={C.linea}>
          http://
        </Chip>
        <Chip x={300} y={1010} at={A("Aunque no escribas") + 0.35} out={S.ip - 0.1} color={t > A("Chrome normalmente elige") ? C.verde : C.linea}>
          https://
        </Chip>
        <Sello x={440} y={1010} tipo="ok" size={50} at={A("Chrome normalmente elige")} out={S.ip - 0.1} />
        <Seleccion x={SX + 330} y={CY + 96} w={86} h={44} at={A("el puerto") - 0.1} out={S.ip - 0.1} r={12} />
        <Texto x={790} y={1010} tipo="dato" size={44} color={C.ambar} ancla="centro" at={A("el puerto")} out={S.ip - 0.1}>
          puerto 443
        </Texto>

        {/* 3. ¿Dónde está Google? caché → DNS */}
        <Titulo texto="1. ¿Dónde está Google?" at={S.ip} out={S.tcp - 0.1} color={{ "1.": C.gris }} />
        <Seleccion x={SX + 20} y={CY + 92} w={300} h={56} at={S.ip + 0.6} out={tConoce} r={12} />
        <Tarjeta x={BX} y={780} w={CW} h={300} titulo="caché" at={tConoce} out={S.tcp - 0.1} apagada={t > tDNS ? 1 : 0} />
        <Chip x={BX + 26} y={890} ancla="izq" size={26} at={tConoce + 0.15} out={S.tcp - 0.1} apagada={t > tDNS ? 1 : 0}>
          youtube.com → 208.65…
        </Chip>
        <Chip x={BX + 26} y={960} ancla="izq" size={26} at={tConoce + 0.3} out={S.tcp - 0.1} apagada={t > tDNS ? 1 : 0}>
          github.com → 140.82…
        </Chip>
        <Chip x={BX + 26} y={1030} ancla="izq" size={26} color={C.rojo} at={tConoce + 0.6} out={S.tcp - 0.1} apagada={t > tDNS ? 1 : 0}>
          google.com → ?
        </Chip>
        <Tarjeta x={SX} y={1140} w={CW} h={170} titulo="servidor DNS" at={tDNS} out={S.tcp - 0.1} borde={t > tDNS + 1.6 && t < tIPok + 0.6 ? C.verde : undefined} />
        <Paquete puntos={[[lx, 1080], [lx, 1225], [SX - 10, 1225]]} at={tDNS + 0.2} dur={0.8} texto="google.com?" color={C.blanco} />
        <Paquete puntos={[[SX - 10, 1260], [lx, 1260], [lx, 1340]]} at={tDNS + 1.6} dur={0.8} out={S.tcp - 0.1} texto="142.250.200.14" color={COL.IP} />
        <Seleccion x={SX + 20} y={CY + 92} w={300} h={56} at={tIPok} out={S.tcp - 0.1} color={C.verde} r={12} />

        {/* 4. Saludo TCP de 3 pasos */}
        <Titulo texto="2. TCP: saludo en 3 pasos" at={S.tcp} out={S.fiable - 0.1} color={{ "TCP:": COL.TCP, "3": COL.TCP }} />
        <Etiqueta x={BX} y={yV0 - 10} capa="TCP" at={A("es TCP.")} out={S.fiable - 0.1} />
        <Vida x={lx} y0={yV0 + 30} y1={1400} at={A("vamos a seguir")} out={S.fiable + 0.3} />
        <Vida x={rx} y0={yV0 + 30} y1={1400} at={A("vamos a seguir")} out={S.fiable + 0.3} />
        <Mensaje de={[lx, 900]} a={[rx, 1000]} at={tSYN - 0.2} out={S.fiable + 0.3} color={COL.TCP} texto="SYN" apagada={t > tSYNACK ? 1 : 0} />
        <Mensaje de={[rx, 1080]} a={[lx, 1180]} at={tSYNACK - 0.2} out={S.fiable + 0.3} color={COL.TCP} texto="SYN-ACK" apagada={t > tACK ? 1 : 0} />
        <Mensaje de={[lx, 1260]} a={[rx, 1360]} at={tACK - 0.2} out={S.fiable + 0.3} color={COL.TCP} texto="ACK" />
        <Seleccion x={lx - 20} y={870} w={rx - lx + 40} h={510} at={tTres - 0.1} out={S.fiable + 0.3} color={COL.TCP} r={24} />
        <Texto x={540} y={1490} size={44} color={COL.TCP} ancla="centro" at={A("three-way")} out={S.fiable + 0.3}>
          three-way handshake
        </Texto>

        <Titulo texto="¿Qué hemos conseguido?" at={S.fiable} out={A("Una conexión fiable.") - 0.1} />
        {/* 5. Conexión fiable */}
        <Titulo texto="= conexión fiable" at={A("Una conexión fiable.")} out={S.problema - 0.1} color={{ fiable: C.verde }} />
        <Etiqueta x={BX} y={yTubo} capa="TCP" at={S.fiable + 0.3} out={S.tls + 0.4} />
        <Tubo y={yTubo} x0={lx} x1={rx} color={C.verde} at={A("Una conexión fiable.")} out={S.tls + 0.4} />
        {/* paquetes 1 2 3; el 2 se pierde y se reenvía */}
        {[0, 1, 2].map((i) => {
          const t0 = tPierde - 1.2 + i * 0.35;
          return (
            <React.Fragment key={i}>
              {i === 1 ? (
                <>
                  <Paquete puntos={[[lx, 1040], [540, 1040]]} at={t0} dur={0.6} out={tPierde + 0.6} texto="2" color={t > tPierde ? C.rojo : COL.TCP} />
                  <Paquete puntos={[[lx, 1040], [rx, 1040]]} at={tReenvia} dur={0.9} out={S.problema - 0.1} texto="2" color={C.verde} />
                </>
              ) : (
                <Paquete puntos={[[lx, 1040], [rx, 1040]]} at={t0} dur={0.9} out={S.problema - 0.1} texto={String(i + 1)} color={COL.TCP} />
              )}
            </React.Fragment>
          );
        })}
        <Texto x={540} y={1110} size={40} color={C.rojo} ancla="centro" at={tPierde + 0.2} out={tReenvia + 0.2}>
          se pierde
        </Texto>
        <Texto x={540} y={1110} size={40} color={C.verde} ancla="centro" at={tReenvia + 0.2} out={tOrden}>
          se reenvía
        </Texto>
        {/* en el servidor: 1 2 3 en orden */}
        {[0, 1, 2].map((i) => (
          <Chip key={i} x={rx - 110 + i * 110} y={1200} at={tOrden + i * 0.13} out={S.problema - 0.1} color={C.verde} size={34}>
            {i + 1}
          </Chip>
        ))}
        <Texto x={rx} y={1290} size={38} color={C.verde} ancla="centro" at={tOrden + 0.5} out={S.problema - 0.1}>
          en orden
        </Texto>

        {/* 6. El problema: TCP no cifra */}
        <Titulo texto="Problema: TCP no cifra" at={S.problema} out={S.tls - 0.1} color={{ "Problema:": C.rojo }} />
        <Paquete puntos={[[lx, 1050], [rx, 1050]]} at={tCifra - 0.3} dur={1.6} out={S.tls - 0.1} texto="GET / Host: google.com" color={C.rojo} />
        <div style={{ position: "absolute", left: 540 - 30, top: 920, opacity: vis(t, tCifra, S.tls - 0.1) }}>
          <Icono n="candado" size={60} color={C.rojo} />
        </div>
        <Texto x={540} y={1180} size={42} color={C.rojo} ancla="centro" at={tCifra + 0.4} out={S.tls - 0.1}>
          cualquiera en medio lo puede leer
        </Texto>

        {/* 7. TLS */}
        <Titulo texto="3. TLS: saludo seguro" at={S.tls} out={S.peticion - 0.1} color={{ "TLS:": COL.TLS }} />
        <Etiqueta x={BX} y={1520} capa="TCP" at={S.tls + 0.4} out={S.peticion - 0.1} size={36} />
        <Tubo y={1520} x0={lx} x1={rx} color={COL.TCP} at={S.tls + 0.4} out={S.peticion - 0.1} />
        <Etiqueta x={BX} y={790} capa="TLS" at={S.tls} out={S.peticion - 0.1} />
        <Vida x={lx} y0={830} y1={1460} at={A("Mira lo que pasa.")} out={tHandshake + 0.3} />
        <Vida x={rx} y0={830} y1={1460} at={A("Mira lo que pasa.")} out={tHandshake + 0.3} />
        <Mensaje de={[lx, 910]} a={[rx, 990]} at={tHello - 0.3} out={tHandshake + 0.3} color={COL.TLS} texto="Client Hello" apagada={t > tCert ? 1 : 0} />
        <Chip x={540} y={1030} size={26} at={tSoporta} out={tCert} color={COL.TLS}>
          cifrados + clave pública
        </Chip>
        <Mensaje de={[rx, 1110]} a={[lx, 1190]} at={tCert - 0.1} out={tHandshake + 0.3} color={COL.TLS} texto="clave + certificado" apagada={t > tCalculan ? 1 : 0} />
        <Tarjeta x={260} y={1240} w={560} h={190} titulo="certificado" color={C.blanco} at={tComprueba} out={tCalculan - 0.1} />
        <Texto x={300} y={1340} tipo="dato" size={30} at={tComprueba + 0.6} out={tCalculan - 0.1}>
          para: google.com
        </Texto>
        <Sello x={770} y={1340} tipo="ok" size={42} at={tComprueba + 1.4} out={tCalculan - 0.1} />
        <Texto x={300} y={1395} tipo="dato" size={30} at={tAutoridad - 0.4} out={tCalculan - 0.1}>
          firma: autoridad de confianza
        </Texto>
        <Sello x={770} y={1395} tipo="ok" size={42} at={tAutoridad + 0.3} out={tCalculan - 0.1} />
        {/* las dos claves salen a la vez, cada una en su lado */}
        <div style={{ position: "absolute", left: lx - 120, top: 1270, width: 240, display: "flex", flexDirection: "column", alignItems: "center", opacity: vis(t, tCalculan + 0.3, tHandshake + 0.3) }}>
          <Icono n="candado" size={70} color={C.ambar} />
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.ambar }}>clave</div>
        </div>
        <div style={{ position: "absolute", left: rx - 120, top: 1270, width: 240, display: "flex", flexDirection: "column", alignItems: "center", opacity: vis(t, tCalculan + 0.3, tHandshake + 0.3) }}>
          <Icono n="candado" size={70} color={C.ambar} />
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.ambar }}>clave</div>
        </div>
        <Texto x={540} y={1320} size={40} ancla="centro" color={C.ambar} at={tSinEnviar} out={tHandshake + 0.3}>
          = misma clave
        </Texto>
        <Texto x={540} y={1385} size={34} ancla="centro" color={C.gris} at={tSinEnviar + 0.4} out={tHandshake + 0.3}>
          nunca viaja por la red
        </Texto>
        <Tubo y={1400} x0={lx} x1={rx} color={COL.TLS} candado at={tHandshake + 0.3} out={S.peticion - 0.1} />
        <Texto x={540} y={1180} size={44} ancla="centro" color={COL.TLS} at={tHandshake + 0.5} out={S.peticion - 0.1}>
          TLS handshake
        </Texto>
        <Texto x={540} y={1260} size={40} ancla="centro" at={tPrimera} out={S.peticion - 0.1}>
          la S de <span style={{ color: C.verde }}>HTTPS</span>
        </Texto>

        {/* 8. La petición baja por las capas */}
        <Titulo texto="4. La petición" at={S.peticion} out={S.resumen - 0.1} color={{ "4.": C.gris }} />
        <Capa y={yH} capa="HTTP" at={S.peticion + 0.2} out={S.resumen - 0.1} activa={t > tGET && t < tCifraGET} />
        <Capa y={yS} capa="TLS" at={S.peticion + 0.35} out={S.resumen - 0.1} activa={t > tCifraGET && t < tParte} />
        <Capa y={yT} capa="TCP" at={S.peticion + 0.5} out={S.resumen - 0.1} activa={t > tParte && t < tIPadd} />
        <Capa y={yI} capa="IP" at={S.peticion + 0.65} out={S.resumen - 0.1} activa={t > tIPadd && t < tReves} />
        <Chip x={BX + CW / 2} y={yH + 90} size={28} at={tGET} out={tCifraGET + 0.6} color={COL.HTTP}>
          GET / · Host: google.com
        </Chip>
        <Paquete puntos={[[BX + CW / 2, yH + 90], [BX + CW / 2, yS + 90]]} at={tCifraGET} dur={0.6} out={tCifraGET + 0.6} texto="GET /" color={COL.HTTP} />
        <Chip x={BX + CW / 2} y={yS + 90} size={28} at={tCifraGET + 0.6} out={tParte + 0.6} color={COL.TLS}>
          8f3a c1d9 77e0 b2…
        </Chip>
        <div style={{ position: "absolute", left: BX + CW - 70, top: yS + 14, opacity: vis(t, tCifraGET + 0.6, S.resumen - 0.1) }}>
          <Icono n="candado" size={44} color={C.verde} />
        </div>
        {tx.map((x, i) => (
          <Trozo key={i} x={x} y={yT + 58} at={tParte + 0.6 + i * 0.13} out={tRouters + 0.1} seq={["seq 1", "seq 1401", "seq 2801"][i]} seqAt={tSeq + i * 0.15} />
        ))}
        {tx.map((x, i) => (
          <Trozo key={i} x={x} y={yI + 60} at={tIPadd + i * 0.13} out={tRouters + 0.4} ip={tIPadd + 0.3 + i * 0.15} color={COL.IP} />
        ))}
        <Routers y={yI + 225} at={tRouters} out={tReves + 0.6} activo={tRouters + 0.3} />
        {[0, 1, 2].map((i) => (
          <Paquete key={i} puntos={[[tx[i], yI + 70], [380, yI + 255], [720, yI + 255], [llegadaX(i), yI + 70]]} at={tRouters + 0.3 + i * 0.2} dur={1.8} out={tReves + 0.2} color={COL.IP} />
        ))}

        {/* 9. Al revés en el servidor */}
        {[0, 1, 2].map((i) => (
          <Chip key={i} x={llegadaX(i)} y={yI + 82} size={26} at={tReves + 0.1} out={tDesorden + 0.9} color={COL.IP}>
            {["seq 1", "seq 1401", "seq 2801"][i]}
          </Chip>
        ))}
        <Texto x={SX + CW / 2} y={yI + 135} size={34} color={C.rojo} ancla="centro" at={tDesorden} out={tTCPorden}>
          desordenados
        </Texto>
        {[0, 1, 2].map((i) => {
          const x = tramo(t, tTCPorden + 0.3, llegadaX(i), ordenadoX(i), 0.5);
          return (
            <Chip key={i} x={x} y={yT + 82} size={26} at={tTCPorden} out={tDescifra + 0.6} color={t > tTCPorden + 0.8 ? C.verde : COL.TCP}>
              {["seq 1", "seq 1401", "seq 2801"][i]}
            </Chip>
          );
        })}
        <Chip x={SX + CW / 2} y={yS + 90} size={28} at={tDescifra} out={tLee + 0.5} color={COL.TLS}>
          8f3a c1d9 77e0 b2…
        </Chip>
        <Chip x={SX + CW / 2} y={yH + 90} size={28} at={tLee} out={S.respuesta + 0.6} color={C.verde}>
          GET / · Host: google.com
        </Chip>
        <Seleccion x={SX} y={yH} w={CW} h={150} at={tLee} out={S.respuesta} color={C.verde} />

        {/* 10. La respuesta vuelve */}
        <Chip x={SX + CW / 2} y={yH + 90} size={28} at={S.respuesta + 0.6} out={tVuelve + 0.3} color={COL.HTTP}>
          200 OK · {"<html>"}…
        </Chip>
        <Paquete puntos={[[SX + CW / 2, yH + 90], [SX + CW / 2, yI + 80], [380, yI + 255], [BX + CW / 2, yI + 80], [BX + CW / 2, yH + 90], [BX + CW / 2, CY + CH + 30]]} at={tVuelve} dur={tViaja - tVuelve + 1.2} out={tViaja + 1.3} texto="<html>" color={COL.HTTP} />

        {/* 11. Resumen */}
        <Titulo texto="Una conexión HTTPS nueva" at={S.resumen} out={1e9} color={{ HTTPS: C.verde }} y={260} size={66} />
        {(["DNS", "TCP", "TLS", "HTTP"] as const).map((c, i) => {
          const y = 520 + i * 200;
          const frases = ["encuentra la IP", "abre una conexión fiable", "la protege", "manda la petición"];
          const ahora = t > tR[i] - 0.1 && (i === 3 ? t < S.cta : t < tR[i + 1] - 0.1);
          return (
            <React.Fragment key={c}>
              <Tarjeta x={BX} y={y} w={924} h={160} at={tR[i] - 0.2} borde={ahora ? COL[c] : undefined} />
              <Texto x={BX + 40} y={y + 80} tipo="dato" size={56} color={C.gris} at={tR[i] - 0.2}>
                {i + 1}
              </Texto>
              <Texto x={BX + 120} y={y + 80} size={56} color={COL[c]} at={tR[i] - 0.2}>
                {c}
              </Texto>
              <Texto x={BX + 330} y={y + 80} size={42} at={tR[i]}>
                {frases[i]}
              </Texto>
            </React.Fragment>
          );
        })}
        {tR.map((t0, i) => (
          <Seleccion key={i} x={BX} y={520 + i * 200} w={924} h={160} at={t0 - 0.1} out={i === 3 ? S.cta : tR[i + 1] - 0.1} color={COL[(["DNS", "TCP", "TLS", "HTTP"] as const)[i]]} />
        ))}
        <Escribe y={1370} size={54} lineas={[palabras("Mándaselo a quien", S.cta + 0.3, 0.14), palabras("esté aprendiendo redes", S.cta + 0.9, 0.14, { redes: C.cian })]} />
      </Fondo>
    </AbsoluteFill>
  );
};

// Portada: etiqueta de papel, pregunta y el esquema de capas
export const TcpPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fila = (y: number, c: keyof typeof COL, txt: string, n: number) => (
    <>
      <div style={{ position: "absolute", left: 120, top: y, width: 840, height: 150, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `3px solid ${COL[c]}` }} />
      <div style={{ position: "absolute", left: 160, top: y + 40, fontFamily: MONO, fontWeight: 700, fontSize: 58, color: C.gris }}>{n}</div>
      <div style={{ position: "absolute", left: 240, top: y + 34, fontFamily: HAND, fontSize: 66, color: COL[c] }}>{c}</div>
      <div style={{ position: "absolute", left: 480, top: y + 50, fontFamily: HAND, fontSize: 42, color: C.blanco }}>{txt}</div>
    </>
  );
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.blanco, color: "#111", fontFamily: HAND, fontSize: 58, lineHeight: 1, padding: "20px 34px", borderRadius: 8, transform: "rotate(-2.5deg)" }}>Redes, sin liarte</div>
      </div>
      <div style={{ position: "absolute", left: 60, width: 960, top: 310, textAlign: "center", fontFamily: HAND, fontSize: 100, lineHeight: 1.15, color: C.blanco }}>
        ¿<span style={{ color: COL.TCP }}>TCP</span> o <span style={{ color: COL.HTTP }}>HTTP</span>?
        <br />
        ¿Cuál va antes?
      </div>
      {fila(700, "DNS", "encuentra la IP", 1)}
      {fila(890, "TCP", "conecta", 2)}
      {fila(1080, "TLS", "cifra", 3)}
      {fila(1270, "HTTP", "pide la web", 4)}
    </Fondo>
  );
};
