// "El camarero, el horno y la cola" · estilo kodekloud · voz de Adnan (guion 7 del lote de 30)
// Un solo dibujo de tres piezas (quién atiende → la cola → quién trabaja) que pasa de servidor a pizzería y vuelve a servidor.
// Colores: cian = Bruno y adónde mira, rojo = espera o señal que no avisa, verde = la señal buena.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const CLIENTES = A("clientes");
const MINUTO = A("minuto");
const IA1 = A("eia|ia", 0); // la transcripción escribe "EIA"
const MUCHO = A("mucho");
const PIZZ = A("pizzeria");
const BRUNO = A("bruno", 0);
const PONE = A("pone");
const OTRO1 = A("otro", 0);
const VE = A("ve");
const PERO = A("pero");
const APUNTA = A("apunta");
const NUNCA = A("nunca");
const MIRA1 = A("mira", 0);
const HORNO2 = A("horno", 1);
const TAMPOCO = A("tampoco");
const DOS = A("dos");
const VEINTE = A("veinte");
const LO = A("lo");
const COLA = A("cola");
const TREINTA = A("30|treinta");
const OTRO2 = A("otro", 1);
const HORNO3 = A("horno", 2);
const IA2 = A("eia|ia", 1);
const EN_IA = A("en", 1);
const CPU = A("procesador");
const HORNO4 = A("horno", 3);
const GPU = A("tarjeta");
const HACE = A("hace");
const SABER = A("saber");
const ANADIR = A("anadir");
const MAQ = A("maquinas");
const CUENTA = A("cuenta");
const PET = A("peticiones");
const ESPERA = A("espera");
const MIRA2 = A("mira", 1);
const NUMERO = A("numero");
const VIGILA = A("vigila");
const SERV2 = A("servidor", 1);
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
// Valor con varios cambios: [cuándo, valor nuevo]
const pasos = (t: number, v0: number, ks: [number, number][], dur = 0.3) => ks.reduce((v, [at, b]) => v + (b - v) * ease(t, at, dur), v0);
const lineal = (t: number, ks: [number, number][]) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return ks[i - 1][1] + ((ks[i][1] - ks[i - 1][1]) * (t - ks[i - 1][0])) / (ks[i][0] - ks[i - 1][0]);
  return ks[ks.length - 1][1];
};

const L = 78, W = 924;
const X = 240, AN = 762; // tarjetas, con Bruno a la izquierda
const Y1 = 490, H1 = 190; // camarero / procesador
const Y2 = 736, H2 = 280; // la cola
const Y3 = 1072, H3 = 330; // horno / tarjeta gráfica
const UY = 86, UH = 220; // máquinas dentro de la tercera tarjeta

// Rótulos que se relevan en el mismo sitio
const Relevo: React.FC<{ x: number; y: number; size: number; color?: string; items: [string, number, number][] }> = ({ x, y, size, color = C.blanco, items }) => {
  const { t } = useT();
  return (
    <>
      {items.map(([s, at, out], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: HAND, fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap", color, opacity: ease(t, at, 0.13) * (1 - ease(t, out - 0.13, 0.13)) }}>{s}</div>
      ))}
    </>
  );
};
const Barra: React.FC<{ x: number; y: number; w: number; h: number; n: number; llenos: number; op?: number }> = ({ x, y, w, h, n, llenos, op = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, display: "flex", gap: 6, opacity: op }}>
    {Array.from({ length: n }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 5, background: i < llenos ? C.blanco : C.linea }} />)}
  </div>
);
const Veredicto: React.FC<{ at: number; w: number; y: number }> = ({ at, w, y }) => {
  const { t } = useT();
  return (
    <>
      <div style={{ position: "absolute", right: 86, top: y - 18, fontFamily: HAND, fontSize: 34, lineHeight: 1.1, color: C.rojo, whiteSpace: "nowrap", opacity: vis(t, at) }}>no avisa</div>
      <Sello x={w - 52} y={y} tipo="mal" size={46} at={at} />
    </>
  );
};

// ---------- dibujos propios ----------
const trazo = { fill: "none", stroke: C.blanco, strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const Servidor = (
  <g {...trazo}><rect x="6" y="6" width="36" height="16" rx="4" /><rect x="6" y="26" width="36" height="16" rx="4" /><path d="M13 14h.01M13 34h.01M22 14h13M22 34h13" /></g>
);
const Camarero = (
  <g {...trazo}><circle cx="18" cy="12" r="7" /><path d="M4 43v-4a11 11 0 0 1 11-11h6a11 11 0 0 1 6 2" /><path d="M14 29l4 3 4-3v6l-4-3-4 3z" /><rect x="29" y="22" width="15" height="21" rx="2.500" /><path d="M33 29h7M33 34h7M33 39h4" /></g>
);
const Chip = (
  <g {...trazo}><rect x="11" y="11" width="26" height="26" rx="4" /><rect x="18.500" y="18.500" width="11" height="11" rx="2" />{[17, 24, 31].map((p) => <path key={p} d={`M${p} 4v7M${p} 37v7M4 ${p}h7M37 ${p}h7`} />)}</g>
);
const Horno: React.FC<{ pizzas: number }> = ({ pizzas }) => (
  <g fill="none" stroke={C.blanco} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M84 20V6h32v14" />
    <path d="M12 134V94A88 76 0 0 1 188 94V134Z" />
    <path d="M38 134V94A62 48 0 0 1 162 94V134" fill={C.hueco} />
    {Array.from({ length: 20 }, (_, i) => {
      const f = Math.floor(i / 5), c = [2, 1, 3, 0, 4][i % 5];
      return <circle key={i} cx={60 + c * 20} cy={122 - f * 17} r={6.5} fill={C.blanco} stroke="none" opacity={Math.max(0, Math.min(1, pizzas - i))} />;
    })}
  </g>
);
const Grafica = (
  <g fill="none" stroke={C.blanco} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 18v112" /><rect x="8" y="28" width="184" height="84" rx="10" /><path d="M44 112v14h76v-14M62 114v10M80 114v10M100 114v10" />
    {[60, 140].map((cx) => (
      <g key={cx}><circle cx={cx} cy={70} r={30} /><circle cx={cx} cy={70} r={6} />{[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 -9Q9 -16 5 -26" transform={`translate(${cx} 70) rotate(${a})`} />)}</g>
    ))}
  </g>
);
const Ticket: React.FC<{ color: string }> = ({ color }) => (
  <svg width={38} height={52} viewBox="0 0 38 52" style={{ position: "absolute", left: 0, top: 0 }}>
    <path d="M2 2H36V50L30 45L24.500 50L19 45L13.500 50L8 45L2 50Z" fill={color} />
    <path d="M10 14H28M10 23H28M10 32H21" stroke={C.caja} strokeWidth={3.500} strokeLinecap="round" />
  </svg>
);

export const PizzeriaCola: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // k: del servidor grande del gancho (0) a la pieza compacta de la pizzería (1)
  const K = PIZZ - 0.36;
  const m = (a: number, b: number) => tramo(t, K, a, b);

  // Brillo de cada pieza: la que se mira, al 100 %
  const T = 0.42;
  const b1 = pasos(t, 1, [[PONE - 0.1, T], [VE - 0.15, 1], [MIRA1 - 0.1, T], [IA2, 1], [HORNO4 - 0.2, T], [MIRA2 - 0.05, 1]]);
  const b2 = pasos(t, 1, [[PONE - 0.1, T], [COLA - 0.25, 1], [CPU - 0.7, T], [CUENTA - 0.2, 1]]);
  const b3 = pasos(t, 1, [[VE - 0.15, T], [MIRA1 - 0.1, 1], [LO + 0.3, T], [OTRO2 - 0.2, 1], [CPU - 0.7, T], [HORNO4 - 0.2, 1], [CUENTA - 0.1, T], [ESPERA, 1]]);

  // La cola: crece callada mientras Bruno mira otra cosa y baja cuando entra otra máquina
  const n = Math.round(lineal(t, [[PIZZ, 5], [PERO, 9], [LO, 23], [TREINTA, 24], [TREINTA + 0.45, 30], [HORNO3 + 0.45, 30], [HORNO3 + 1.6, 5], [CUENTA, 5], [CUENTA + 0.7, 30], [ESPERA + 0.45, 30], [ESPERA + 1.5, 4], [A("no"), 4], [A("no") + 0.01, 3], [A("informacion"), 3], [A("informacion") + 0.01, 2]]));
  const cn = n > 12 ? C.rojo : C.blanco;
  const seg = Math.round(lineal(t, [[0, 18], [MINUTO, 60]]));

  // Camarero: un par de apuntes y la barra casi ni se entera
  const apunte = [APUNTA, A("pedidos", 0)].some((a) => t > a && t < a + 0.35);

  // Máquinas dentro de la tercera tarjeta: 1, 2 y 3 columnas
  const uw = tramo(t, PONE - 0.1, 702, 339) + tramo(t, MIRA1 - 0.25, 0, 363) - tramo(t, OTRO2 - 0.25, 0, 363) - tramo(t, ANADIR - 0.1, 0, 121);
  const ancho = Math.max(0, Math.min(1, (uw - 339) / 363)); // 1 = una sola máquina a todo lo ancho
  const ux = (i: number) => 30 + i * (uw + 24);
  const dw = 170 + 50 * ancho - 8 * Math.max(0, (339 - uw) / 121);
  const dos = ease(t, DOS - 0.1, 0.3);
  const pizzas = lineal(t, [[VEINTE - 0.05, 2], [VEINTE + 0.35, 20]]);
  const lleno = Math.round(12 * ease(t, PIZZ + 0.1, 0.6));

  // Bruno se pone al lado de lo que mira
  const c1 = Y1 + H1 / 2 - 76, c2 = Y2 + H2 / 2 - 76, c3 = Y3 + H3 / 2 - 60;
  const by = pasos(t, c3, [[VE - 0.3, c1], [MIRA1 - 0.2, c3], [COLA - 0.45, c2], [OTRO2 - 0.15, c3], [EN_IA + 0.1, c1], [HORNO4 - 0.3, c3], [CUENTA - 0.3, c2], [MIRA2 - 0.05, c1], [SERV2 - 0.35, c2]], 0.45);

  return (
    <Fondo>
      <Audio src={staticFile("mix/pizzeria-servidor-lento.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={280} size={68} out={A("la", 1) - 0.24} lineas={[
        [pal("Tu", -1), pal("servidor,", -1), pal("descansado", A("descansado"))],
        [pal("Tus", A("tus")), pal("clientes,", CLIENTES), pal("esperando", A("esperando", 0), C.rojo)],
      ]} />
      <Escribe y={320} size={68} out={OTRO1 - 0.24} lineas={[[pal("La", A("la", 1)), pal("pizzería", PIZZ), pal("de", A("de")), pal("Bruno", BRUNO, C.cian)]]} />
      <Escribe y={280} size={66} out={PERO - 0.24} lineas={[
        [pal("Pone", OTRO1), pal("otro", OTRO1 + 0.08), pal("horno", A("horno", 0))],
        [pal("si", A("cuando")), pal("se", VE), pal("agobia", A("agobiado")), pal("el", A("el", 0)), pal("camarero", A("camarero", 0))],
      ]} />
      <Escribe y={280} size={66} out={A("entonces") - 0.24} lineas={[
        [pal("El", PERO), pal("camarero", A("camarero", 1)), pal("solo", A("solo")), pal("apunta:", APUNTA)],
        [pal("nunca", NUNCA, C.rojo), pal("se", A("se", 1), C.rojo), pal("agobia", A("agobia"), C.rojo)],
      ]} />
      <Escribe y={280} size={66} out={LO - 0.24} lineas={[
        [pal("¿Y", A("entonces")), pal("el", MIRA1), pal("horno?", HORNO2), pal("Tampoco:", TAMPOCO, C.rojo)],
        [pal("siempre", A("esta")), pal("está", A("esta") + 0.12), pal("encendido", A("encendido"))],
      ]} />
      <Escribe y={280} size={66} out={EN_IA - 0.24} lineas={[
        [pal("Lo", LO), pal("que", LO + 0.12), pal("hay", A("tiene")), pal("que", A("tiene") + 0.1), pal("mirar", A("mirar"))],
        [pal("es", A("es", 0)), pal("la", A("es", 0) + 0.08, C.verde), pal("cola", COLA, C.verde)],
      ]} />
      <Escribe y={280} size={66} out={SABER - 0.24} lineas={[
        [pal("En", EN_IA), pal("una", EN_IA + 0.14), pal("IA", IA2), pal("pasa", A("el", 2)), pal("lo", A("camarero", 2)), pal("mismo:", A("camarero", 2) + 0.12)],
        [pal("la", GPU), pal("gráfica", A("grafica")), pal("hace", HACE), pal("casi", A("casi")), pal("todo", A("todo"))],
      ]} />
      <Escribe y={280} size={66} out={CUENTA - 0.24} lineas={[
        [pal("¿Cuándo", SABER), pal("añadir", ANADIR)],
        [pal("más", MAQ - 0.1), pal("máquinas?", MAQ)],
      ]} />
      <Escribe y={280} size={66} out={MIRA2 - 0.24} lineas={[
        [pal("Cuenta", CUENTA), pal("las", A("las")), pal("peticiones", PET)],
        [pal("en", A("en", 2), C.verde), pal("espera", ESPERA, C.verde)],
      ]} />
      <Escribe y={280} size={66} out={CTA - 0.24} lineas={[
        [pal("Mira", MIRA2), pal("hoy", A("hoy")), pal("qué", A("que", 5)), pal("número", NUMERO)],
        [pal("vigila", VIGILA), pal("tu", A("tu", 1)), pal("servidor", SERV2)],
      ]} />
      <Escribe y={280} size={66} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Recorrido: del que atiende a la cola, y de la cola a la máquina */}
      <Flecha de={[X + AN / 2, Y1 + H1 + 8]} a={[X + AN / 2, Y2 - 10]} at={PIZZ + 0.3} />
      <Flecha de={[X + AN / 2, Y2 + H2 + 8]} a={[X + AN / 2, Y3 - 10]} at={PIZZ + 0.4} />

      {/* 1 · Servidor → camarero → procesador normal */}
      <div style={{ opacity: b1 }}>
        <Tarjeta x={m(L, X)} y={m(500, Y1)} w={m(W, AN)} h={m(290, H1)}>
          {([[Servidor, -1, PIZZ], [Camarero, PIZZ, CPU], [Chip, CPU, 1e9]] as [React.ReactNode, number, number][]).map(([d, at, out], i) => (
            <svg key={i} viewBox="0 0 48 48" width={m(170, 104)} height={m(170, 104)} style={{ position: "absolute", left: m(44, 24), top: m(58, 41), opacity: ease(t, at, 0.12) * (1 - ease(t, out - 0.06, 0.12)) }}>{d}</svg>
          ))}
          <Relevo x={m(256, 146)} y={m(44, 29)} size={m(54, 36)} items={[["Tu servidor", -1, IA1], ["Tu servidor con IA", IA1, PIZZ], ["Camarero", PIZZ, CPU], ["Procesador normal", CPU, 1e9]]} />
          <Veredicto at={NUNCA} w={AN} y={48} />
          <Relevo x={m(256, 146)} y={m(156, 110)} size={m(40, 34)} color={C.gris} items={[["uso", -1, PIZZ], ["agobio", PIZZ, CPU], ["uso", CPU, 1e9]]} />
          <Barra x={m(350, 284)} y={m(152, 110)} w={m(370, 336)} h={m(56, 40)} n={12} llenos={apunte ? 2 : 1} />
          <div style={{ position: "absolute", right: 30, top: m(142, 106), height: m(76, 48), display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: m(76, 42), lineHeight: 1, color: C.blanco }}>{apunte ? 12 : 8}&nbsp;%</div>
        </Tarjeta>
      </div>

      {/* 2 · Clientes → pedidos → peticiones en espera */}
      <div style={{ opacity: b2 }}>
        <Tarjeta x={m(L, X)} y={m(850, Y2)} w={m(W, AN)} h={m(500, H2)} borde={t > COLA + 0.1 ? C.verde : undefined}>
          <Relevo x={m(44, 30)} y={m(44, 24)} size={m(54, 38)} items={[["Tus clientes", -1, PIZZ], ["Pedidos en cola", PIZZ, PET], ["Peticiones en espera", PET, 1e9]]} />
          <Relevo x={m(44, 30)} y={m(112, 76)} size={m(40, 34)} color={C.gris} items={[["esperando", -1, PIZZ], ["esperan su turno", PIZZ, COLA]]} />
          <Sello x={54} y={94} tipo="ok" size={46} at={COLA} />
          <div style={{ position: "absolute", left: 90, top: 76, fontFamily: HAND, fontSize: 34, lineHeight: 1.1, color: C.verde, opacity: vis(t, COLA) }}>sí avisa</div>
          <div style={{ position: "absolute", right: 40, top: 46, fontFamily: MONO, fontWeight: 700, fontSize: 116, lineHeight: 1, color: C.rojo, opacity: vis(t, -1, PIZZ - 0.2) }}>{Math.floor(seg / 60)}:{String(seg % 60).padStart(2, "0")}</div>
          <div style={{ position: "absolute", right: 32, top: 24, fontFamily: MONO, fontWeight: 700, fontSize: 96, lineHeight: 1, color: cn, opacity: vis(t, PIZZ) }}>{n}</div>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, i < 9 ? -1 : MUCHO - 0.2 + (i - 9) * 0.13, PIZZ - 0.2) }}>
              <Persona x={112 + (i % 6) * 139} y={194 + Math.floor(i / 6) * 146} size={116} color={t > CLIENTES + i * 0.1 ? C.rojo : C.gris} />
            </div>
          ))}
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 30 + (i % 15) * 47.2, top: 138 + Math.floor(i / 15) * 62, opacity: vis(t, PIZZ - 0.14) }}>
              <Ticket color={i < n ? cn : C.fila} />
            </div>
          ))}
        </Tarjeta>
      </div>

      {/* De la cola a la máquina: entra por detrás de la tarjeta */}
      {[HORNO3 + 0.3, HORNO3 + 0.6, HORNO3 + 0.9, HACE, HACE + 0.3, HACE + 0.6, ESPERA + 0.3, ESPERA + 0.6, ESPERA + 0.9].map((a) => (
        <Paquete key={a} puntos={[[X + AN / 2, Y2 + H2 - 30], [X + AN / 2, Y3 + 30]]} at={a} dur={0.45} out={a + 0.5} color={C.gris} />
      ))}

      {/* 3 · Horno → tarjeta gráfica */}
      <div style={{ opacity: b3 }}>
        <Tarjeta x={X} y={Y3} w={AN} h={H3} at={PIZZ + 0.1}>
          <Relevo x={30} y={26} size={38} items={[["Horno", PIZZ, HORNO3], ["Hornos", HORNO3, GPU], ["Tarjeta gráfica (GPU)", GPU, 1e9]]} />
          <Veredicto at={TAMPOCO} w={AN} y={46} />
          {[0, 1, 2].map((i) => {
            const at = [PIZZ, HORNO3, ESPERA][i];
            const hueco = i === 1 ? vis(t, OTRO1 - 0.02, MIRA1 - 0.4) : i === 2 ? vis(t, MAQ - 0.05, ESPERA - 0.05) : 0;
            const dentro = vis(t, at);
            if (!hueco && !dentro) return null;
            return (
              <div key={i} style={{ position: "absolute", left: ux(i), top: UY, width: uw, height: UH, boxSizing: "border-box", borderRadius: 16, background: dentro ? C.caja2 : C.hueco, border: `2px solid ${C.linea}`, overflow: "hidden", opacity: Math.max(hueco, dentro) }}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 38, whiteSpace: "nowrap", color: C.blanco, opacity: hueco }}>{i === 1 ? "¿Otro horno?" : "¿Otra?"}</div>
                <div style={{ position: "absolute", left: (uw - 4 - dw) / 2 * (1 - ancho) + 40 * ancho, top: 20 + 14 * ancho, opacity: dentro }}>
                  <svg width={dw} height={dw * 0.7} viewBox="0 0 200 140" style={{ position: "absolute", left: 0, top: 0, opacity: 1 - ease(t, GPU - 0.06, 0.12) }}><Horno pizzas={i === 0 ? pizzas : 20} /></svg>
                  <svg width={dw} height={dw * 0.7} viewBox="0 0 200 140" style={{ position: "absolute", left: 0, top: 0, opacity: ease(t, GPU, 0.12) }}>{Grafica}</svg>
                </div>
                <Barra x={24} y={166} w={uw - 52} h={28} n={8} llenos={8} op={dentro * Math.max(0, 1 - ancho * 4)} />
                {i === 0 ? (
                  <div style={{ position: "absolute", left: 310, top: 0, width: 360, height: UH, opacity: Math.max(0, ancho * 4 - 3) }}>
                    {[0, 1].map((r) => {
                      const y = r ? 118 : 66 - 48 * dos;
                      return (
                        <div key={r} style={{ position: "absolute", left: 0, top: y, width: 360, height: 84, fontFamily: MONO, fontWeight: 700, fontSize: 38, lineHeight: 1, color: C.blanco, opacity: r ? vis(t, VEINTE - 0.05) : 1 }}>
                          <span style={{ position: "absolute", left: 0, top: 0, opacity: r ? 1 : vis(t, DOS) }}>{r ? "20 pizzas" : "2 pizzas"}</span>
                          {r ? null : <span style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, -1, DOS - 0.2) }}>encendido</span>}
                          <span style={{ position: "absolute", right: 0, top: 0 }}>100&nbsp;%</span>
                          <Barra x={0} y={46} w={360} h={30} n={12} llenos={r ? 12 : lleno} />
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </Tarjeta>
      </div>

      {/* Bruno, y luego tú */}
      <Persona x={148} y={by} size={108} color={C.cian} at={BRUNO - 0.05} />
      <div style={{ position: "absolute", left: 0, top: by + 108, width: 0, height: 0 }}>
        <div style={{ position: "absolute", left: 48, width: 200, textAlign: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.cian, opacity: vis(t, BRUNO, IA2 - 0.2) }}>Bruno</div>
        <div style={{ position: "absolute", left: 48, width: 200, textAlign: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.cian, opacity: vis(t, IA2) }}>Tú</div>
      </div>

      {/* Cada apunte acaba en su hueco de la cola */}
      {[APUNTA, A("pedidos", 0)].map((a, i) => <Paquete key={a} puntos={[[X + AN / 2, Y1 + H1 - 20], [X + 49 + (10 + i) * 47.2, Y2 + 164]]} at={a} dur={0.5} color={C.gris} />)}

      <Escribe y={1424} size={52} lineas={[[pal("La", VIGILA, C.verde), pal("cola", VIGILA + 0.1, C.verde), pal("avisa,", VIGILA + 0.2, C.verde), pal("el", SERV2), pal("medidor", SERV2 + 0.1), pal("no", SERV2 + 0.2, C.rojo)]]} />

      {/* Una sola selección a la vez: adónde se mira */}
      <Seleccion x={L} y={500} w={W} h={290} at={-1} out={CLIENTES - 0.3} color={C.cian} r={26} />
      <Seleccion x={L} y={850} w={W} h={500} at={CLIENTES - 0.1} out={PIZZ - 0.54} color={C.cian} r={26} />
      <Seleccion x={X + 30 + 363} y={Y3 + UY} w={339} h={UH} at={OTRO1 + 0.12} out={VE - 0.3} color={C.cian} />
      <Seleccion x={X} y={Y1} w={AN} h={H1} at={VE - 0.1} out={MIRA1 - 0.3} color={C.cian} r={26} />
      <Seleccion x={X} y={Y3} w={AN} h={H3} at={HORNO2 - 0.1} out={LO + 0.1} color={C.cian} r={26} />
      <Seleccion x={X} y={Y2} w={AN} h={H2} at={COLA - 0.1} out={OTRO2 - 0.1} color={C.verde} r={26} />
      <Seleccion x={X + 30 + 363} y={Y3 + UY} w={339} h={UH} at={HORNO3 + 0.1} out={A("camarero", 2) - 0.3} color={C.cian} />
      <Seleccion x={X} y={Y1} w={AN} h={H1} at={A("camarero", 2) - 0.1} out={HORNO4 - 0.3} color={C.cian} r={26} />
      <Seleccion x={X} y={Y3} w={AN} h={H3} at={HORNO4 - 0.1} out={MAQ - 0.2} color={C.cian} r={26} />
      <Seleccion x={X + 30 + 2 * 242} y={Y3 + UY} w={218} h={UH} at={MAQ} out={CUENTA - 0.3} color={C.cian} />
      <Seleccion x={X} y={Y2} w={AN} h={H2} at={CUENTA - 0.1} out={MIRA2 - 0.2} color={C.verde} r={26} />
      <Seleccion x={X} y={Y1} w={AN} h={H1} at={MIRA2} out={VIGILA - 0.1} color={C.cian} r={26} />
      <Seleccion x={X} y={Y2} w={AN} h={H2} at={VIGILA + 0.1} color={C.verde} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
