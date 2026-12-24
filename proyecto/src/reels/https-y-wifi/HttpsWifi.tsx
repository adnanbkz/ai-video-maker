// "¿Para qué clave en el wifi si la web lleva candado?" · estilo kodekloud · voz de Adnan (guion 20 del lote de 30)
// Un solo dibujo, de arriba abajo: móvil de Candela → aire (con un vecino escuchando) → router → internet → banco.
// Colores: cian = el candado (sobre), violeta = la clave del wifi (bolsa), rojo = lo que queda a la vista.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Icono, MONO, Marca, P, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const CANDADO = A("candado", 0), NO = A("no", 0), TODO = A("todo");
const QUIERES = A("quieres"), CLAVE = A("clave"), SI = A("si", 0), LLEVA = A("lleva");
const CANDELA = A("candela"), ABRE = A("abre"), BANCO = A("banco", 0), SOFA = A("sofa");
const DIEZ = A("10|diez"), UN = A("un", 0), VECINO = A("vecino", 0), ANTENA = A("antena");
const CAND2 = A("candado", 2), ES = A("es"), SOBRE = A("sobre", 0), CERRADO = A("cerrado", 0);
const LEE = A("lee"), DENTRO = A("dentro"), MUCHAS = A("muchas"), DIR = A("direccion"), FUERA = A("fuera");
const NOVE = A("no", 1), SALDO = A("saldo"), SIVE = A("si", 1), VER = A("ver"), BANCO2 = A("banco", 1), ENTRA = A("entra");
const CIFRADO = A("cifrado"), WIFI2 = A("wifi", 1), METE = A("mete"), SOBRE2 = A("sobre", 1), BOLSA = A("bolsa", 0), OPACA = A("opaca");
const DESDE = A("desde", 1), HASTA = A("hasta", 0), AHI = A("ahi|alli"), QUITA = A("quita"), BOLSA2 = A("bolsa", 1);
const SOBRE3 = A("sobre", 2), SIGUE = A("sigue"), CERRADO2 = A("cerrado", 1), HASTA2 = A("hasta", 1), BANCO3 = A("banco", 2);
const MIRA = A("mira"), AJUSTES = A("ajustes"), QUE = A("que", 2), PONGA = A("ponga"), WPA2 = A("wpa2"), O = A("o"), WPA3 = A("wpa3");
const CTA = A("sigueme"), PARA = A("para", 1);

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const suave = Easing.inOut(Easing.cubic);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

// Rejilla: columna del camino (izquierda) y columna de lo que se ve (derecha)
const L = 78, WN = 384, CX = L + WN / 2;
const RX = 530, RW = 472;
const Y1 = 520, H1 = 150; // móvil
const Y2 = 955, H2 = 110; // router
const Y3 = 1350, H3 = 120; // banco
const M1 = 832, M2 = 1226; // centro del aire y de internet
const DOM = "banco.ejemplo";
const PUNTOS = "••••";

// ---------- dibujos propios ----------
// El sobre: solapa que se abre y se cierra, sello con candado y la dirección escrita por fuera
const Sobre: React.FC<{ x: number; y: number; s?: number; abre?: number; dir?: number; o?: number }> = ({ x, y, s = 1, abre = 0, dir = 1, o = 1 }) => {
  const punta = -85 + 80 * (1 - 2 * abre);
  const solapa = <path d={`M-143 -83 L0 ${punta} L143 -83`} fill="#1B333D" stroke={C.cian} strokeWidth={5} strokeLinejoin="round" />;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {abre > 0.5 ? solapa : null}
        <g transform={`translate(0 ${-66 * abre})`} opacity={abre > 0.02 ? 1 : 0}>
          <rect x={-112} y={-83} width={224} height={120} rx={8} fill={C.blanco} />
          <text x={0} y={-44} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={36} fill="#111">su saldo</text>
        </g>
        <rect x={-145} y={-85} width={290} height={170} rx={12} fill="#13242B" stroke={C.cian} strokeWidth={5} />
        {abre > 0.5 ? null : solapa}
        <g opacity={1 - Math.min(1, abre * 2)}>
          <circle cx={0} cy={-8} r={29} fill={C.cian} />
          <g transform="translate(-17 -26) scale(1.42)" fill="none" stroke="#0A0A0A" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></g>
        </g>
        <text x={0} y={62} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={36} fill={C.rojo} opacity={dir}>{DOM}</text>
      </g>
    </svg>
  );
};

const ondas = <><path d="M2.500 9.500a14 14 0 0 1 19 0M5.800 13a9.300 9.300 0 0 1 12.400 0M9 16.400a4.600 4.600 0 0 1 6 0" /><path d="M12 20h.01" /></>;
const Wifi: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = C.violeta }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.100} strokeLinecap="round">{ondas}</svg>
);

// La bolsa: opaca. `sube` = cuánto ha subido alrededor del sobre; el sobre se adivina en discontinuo
const Bolsa: React.FC<{ x: number; y: number; s?: number; sube?: number; llena?: number; o?: number }> = ({ x, y, s = 1, sube = 1, llena = 1, o = 1 }) => {
  const id = React.useId().replace(/:/g, "");
  const k = s * 0.92;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <clipPath id={id}><rect x={-190} y={112 - 232 * sube} width={380} height={240} /></clipPath>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <g clipPath={`url(#${id})`}>
          <path d="M-64 -80 C-130 -78 -168 -62 -168 -14 L-168 62 Q-168 107 -122 107 L122 107 Q168 107 168 62 L168 -14 C168 -62 130 -78 64 -80 L86 -112 Q42 -100 0 -112 Q-42 -100 -86 -112 Z" fill="#292347" stroke={C.violeta} strokeWidth={5.500} strokeLinejoin="round" />
          <path d="M-66 -80 L66 -80" stroke={C.violeta} strokeWidth={9} strokeLinecap="round" />
          <g opacity={0.75 * llena} fill="none" stroke={C.cian} strokeWidth={3.500} strokeDasharray="9 8"><rect x={-136} y={-61} width={272} height={159} rx={11} /><path d="M-134 -59 L0 14 L134 -59" /></g>
          <g transform="translate(-39 -16) scale(3.250)" fill="none" stroke={C.violeta} strokeWidth={2.300} strokeLinecap="round">{ondas}</g>
        </g>
      </g>
    </svg>
  );
};

// Candela en su sofá, con el móvil en la mano
const EnElSofa: React.FC<{ sofa: number }> = ({ sofa }) => (
  <svg width={132} height={114} viewBox="0 0 132 114" fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <g stroke={C.gris} opacity={sofa}><path d="M24 58V44a10 10 0 0 1 10-10h64a10 10 0 0 1 10 10v14" /><path d="M8 66a9 9 0 0 1 18 0v14h80V66a9 9 0 0 1 18 0v26a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill={C.caja} /></g>
    <g stroke={C.blanco}><circle cx="60" cy="21" r="14" fill={C.caja} /><path d="M38 78V62a16 16 0 0 1 16-16h12a16 16 0 0 1 16 16v16" fill={C.caja} /><rect x="80" y="42" width="15" height="25" rx="3" fill={C.caja} /></g>
  </svg>
);

const Antena: React.FC<{ on: number }> = ({ on }) => (
  <svg width={84} height={104} viewBox="0 0 84 104" fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" stroke={C.blanco}>
    <path d="M50 46L34 98M50 46L66 98M40 76h20" /><circle cx="50" cy="38" r="7" />
    <path d="M32 20a25 25 0 0 0 0 36" opacity={on} /><path d="M18 8a42 42 0 0 0 0 60" opacity={on * 0.6} />
  </svg>
);

const Banco: React.FC<{ color: string }> = ({ color }) => (
  <svg width={62} height={62} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.900} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9L12 3l9 6ZM5.500 12v5M10 12v5M14 12v5M18.500 12v5M3 20.500h18" /></svg>
);

const linea = (y: number, h: number): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top: y, height: h, display: "flex", alignItems: "center", whiteSpace: "nowrap" });

export const HttpsWifi: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // La ventana del navegador se pliega en el móvil de Candela, y la fila de la clave, en el router
  const p = CANDELA - 0.05;
  const m = (a: number, b: number) => tramo(t, p, a, b);
  const grande = 1 - ease(t, p + 0.1, 0.25, suave), chico = ease(t, p + 0.1, 0.25, suave);
  const abreR = ease(t, MIRA + 0.15, 0.45, suave); // el router se estira y enseña sus ajustes
  const rojoBarra = ease(t, TODO - 0.1, 0.2) - ease(t, QUIERES - 0.1, 0.2);

  // Tramo 1: el sobre sale del móvil, se cierra, entra en la bolsa y baja al router. Al final vuelve a salir ya con bolsa
  const baja = ease(t, HASTA, 0.6, suave);
  const sale1 = ease(t, ES - 0.05, 0.5, suave);
  const enBolsa = ease(t, METE, 0.4, suave);
  const y1 = t < HASTA ? mezcla(605, M1, sale1) : mezcla(M1, Y2 + 55, baja);
  const s1 = t < HASTA ? mezcla(0.4, 1, sale1) : mezcla(1, 0.4, baja);
  const abre = 1 - ease(t, CERRADO - 0.05, 0.35, suave);
  const sube = ease(t, SOBRE2, 0.75, suave);
  const fin1 = ease(t, WPA2 + 0.1, 0.6, suave);

  // La bolsa vacía sale hacia la derecha del router
  const fuera = ease(t, QUITA, 0.45, suave);

  // Tramo 2: el sobre solo, del router al banco. Al final vuelve a su sitio
  const sale2 = ease(t, BOLSA2, 0.5, suave), llega2 = ease(t, HASTA2, 0.5, suave);
  const y2 = t < HASTA2 ? mezcla(Y2 + 55, M2, sale2) : mezcla(M2, Y3 + 60, llega2);
  const s2 = t < HASTA2 ? mezcla(0.4, 1, sale2) : mezcla(1, 0.4, llega2);
  const fin2 = ease(t, CTA + 0.15, 0.55, suave);

  // El vecino: su tarjeta crece hacia arriba según tiene más que contar
  const hv = 150 + 146 * ease(t, LEE - 0.35, 0.4, suave) + 84 * ease(t, SIVE - 0.1, 0.4, suave);
  const yv = 900 - hv;
  const tapado = t >= OPACA;
  const atenua = 1 - 0.55 * (ease(t, AHI, 0.3) - ease(t, CTA - 0.1, 0.3));
  const cBanco = t > HASTA2 + 0.52 ? C.cian : undefined;
  const cable: P[] = [[CX, Y1 + H1 + 4], [CX, Y2 - 8], [CX, Y2 + H2 + 4], [CX, Y3 - 8]];

  return (
    <Fondo>
      <Audio src={staticFile("mix/https-y-wifi.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={74} out={QUIERES - 0.24} lineas={[
        [pal("El", -1), pal("candado", CANDADO, C.cian)],
        [pal("no", NO), pal("lo", NO + 0.12), pal("tapa", A("tapa") - 0.05), pal("todo", TODO - 0.08)],
      ]} />
      <Escribe y={270} size={62} out={ABRE - 0.22} lineas={[
        [pal("¿Para", QUIERES), pal("qué", QUIERES + 0.08), pal("clave", CLAVE, C.violeta), pal("en", CLAVE + 0.15), pal("el", CLAVE + 0.25), pal("wifi", A("wifi", 0))],
        [pal("si", SI), pal("la", A("la", 0)), pal("web", A("web")), pal("lleva", LLEVA), pal("candado?", LLEVA + 0.14, C.cian)],
      ]} />
      <Escribe y={300} size={66} out={UN - 0.24} lineas={[[pal("Candela", ABRE), pal("abre", ABRE + 0.1), pal("su", A("su", 0)), pal("banco", BANCO)]]} />
      <Escribe y={300} size={66} out={CAND2 - 0.24} lineas={[[pal("Un", UN), pal("vecino", VECINO), pal("con", A("con")), pal("antena", ANTENA)]]} />
      <Escribe y={270} size={66} out={LEE - 0.24} lineas={[
        [pal("El", CAND2 - 0.02), pal("candado", CAND2 + 0.05, C.cian), pal("es", ES)],
        [pal("un", A("un", 1)), pal("sobre", SOBRE - 0.05, C.cian), pal("cerrado", CERRADO - 0.05, C.cian)],
      ]} />
      <Escribe y={300} size={66} out={MUCHAS} lineas={[[pal("Nadie", LEE), pal("lee", LEE + 0.1), pal("lo", LEE + 0.22), pal("de", DENTRO - 0.14), pal("dentro", DENTRO - 0.05)]]} />
      <Escribe y={270} size={66} out={NOVE - 0.1} lineas={[
        [pal("Muchas", MUCHAS + 0.24), pal("veces,", A("veces")), pal("la", A("la", 1) + 0.04)],
        [pal("dirección", DIR, C.rojo), pal("va", A("va")), pal("por", A("por")), pal("fuera", FUERA, C.rojo)],
      ]} />
      <Escribe y={270} size={66} out={WIFI2 - 0.4} lineas={[
        [pal("No", NOVE + 0.14), pal("ve", NOVE + 0.2), pal("su", A("su", 1)), pal("saldo,", SALDO, C.cian)],
        [pal("sí", SIVE), pal("a", A("a", 1)), pal("qué", A("que", 1)), pal("banco", BANCO2, C.rojo), pal("entra", ENTRA - 0.06)],
      ]} />
      <Escribe y={270} size={66} out={HASTA + 0.3} lineas={[
        [pal("El", CIFRADO + 0.28), pal("cifrado", CIFRADO + 0.32), pal("del", WIFI2 - 0.06), pal("wifi", WIFI2, C.violeta)],
        [pal("es", METE), pal("una", A("una")), pal("bolsa", BOLSA, C.violeta), pal("opaca", OPACA, C.violeta)],
      ]} />
      <Escribe y={270} size={66} out={MIRA - 0.12} lineas={[
        [pal("El", AHI), pal("router", AHI + 0.1), pal("quita", QUITA - 0.05), pal("la", A("la", 2)), pal("bolsa", BOLSA2, C.violeta)],
        [pal("y", A("y", 1)), pal("el", A("y", 1) + 0.1), pal("sobre", SOBRE3, C.cian), pal("sigue", SIGUE), pal("cerrado", CERRADO2)],
      ]} />
      <Escribe y={270} size={66} out={CTA - 0.24} lineas={[
        [pal("Mira", MIRA + 0.12), pal("en", MIRA + 0.24), pal("los", A("los")), pal("ajustes", AJUSTES)],
        [pal("que", QUE), pal("tu", A("tu")), pal("wifi", A("wifi", 2)), pal("ponga", PONGA), pal("esto", PONGA + 0.25, C.violeta)],
      ]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 3))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* El camino: el aire (discontinuo) y el cable */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, BANCO) }}>
        <line x1={CX} y1={cable[0][1]} x2={CX} y2={mezcla(cable[0][1], cable[1][1], ease(t, BANCO, 0.3))} stroke={C.flecha} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" />
        {t > DESDE ? <line x1={CX} y1={cable[0][1]} x2={CX} y2={mezcla(cable[0][1], cable[1][1], ease(t, DESDE, 0.7, suave))} stroke={C.violeta} strokeWidth={9} strokeLinecap="round" /> : null}
      </svg>
      <Flecha de={cable[2]} a={cable[3]} at={BANCO + 0.15} />
      {t > HASTA2 ? <Flecha de={cable[2]} a={cable[3]} at={HASTA2} dur={0.5} color={C.cian} grosor={7} /> : null}
      <Texto x={CX + 26} y={M1 - 12} size={36} color={C.gris} at={BANCO + 0.2} out={DIEZ - 0.3}>por el aire</Texto>
      <Texto x={CX + 26} y={M2 - 12} size={36} color={C.gris} at={BANCO + 0.35} out={BOLSA2 - 0.15}>internet</Texto>

      {/* La antena del vecino llega hasta el aire */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, DIEZ - 0.1) }}>
        <line x1={RX - 8} y1={M1} x2={mezcla(CX + 14, CX + 176, sale1)} y2={M1} stroke={C.gris} strokeWidth={4} strokeDasharray="10 10" />
      </svg>
      <Texto x={mezcla(400, 487, sale1)} y={M1 - 30} size={34} tipo="dato" ancla="centro" color={C.gris} at={DIEZ}>10 m</Texto>

      {/* Sobres y bolsa del tramo 1 (pasan por detrás de las tarjetas) */}
      {t > ES - 0.05 && t < AHI + 0.1 ? <Sobre x={CX} y={y1 + 17 * enBolsa * s1} s={s1 * (1 - 0.14 * enBolsa)} abre={abre} dir={ease(t, DIR, 0.35)} o={sube > 0.98 ? 0 : ease(t, ES - 0.05, 0.1)} /> : null}
      {t > SOBRE2 && t < AHI + 0.1 ? <Bolsa x={CX} y={y1} s={s1} sube={sube} /> : null}
      {t > QUITA - 0.1 ? <Bolsa x={mezcla(CX, 572, fuera)} y={Y2 + 55} s={0.4} llena={0} o={vis(t, QUITA - 0.05, MIRA - 0.1)} /> : null}
      <Texto x={650} y={Y2 + 57} size={38} color={C.violeta} at={QUITA + 0.35} out={MIRA - 0.1}>bolsa fuera</Texto>
      {t > WPA2 + 0.1 ? <Bolsa x={CX} y={mezcla(605, M1, fin1)} s={mezcla(0.4, 1, fin1)} o={ease(t, WPA2 + 0.1, 0.1)} /> : null}

      {/* Sobre del tramo 2 */}
      {t > BOLSA2 && t < HASTA2 + 0.6 ? <Sobre x={CX} y={y2} s={s2} /> : null}
      {t > CTA + 0.15 ? <Sobre x={CX} y={mezcla(Y2 + 55, M2, fin2)} s={mezcla(0.4, 1, fin2)} /> : null}
      <Texto x={CX} y={692} size={36} ancla="centro" color={C.violeta} at={WPA3}><span style={{ background: C.fondo, padding: "0 10px" }}>bolsa + sobre</span></Texto>
      <Texto x={CX} y={1103} size={36} ancla="centro" color={C.cian} at={CTA + 0.65}><span style={{ background: C.fondo, padding: "0 10px" }}>solo el sobre</span></Texto>

      {/* Navegador → móvil de Candela */}
      <Tarjeta x={m(150, L)} y={m(570, Y1)} w={m(780, WN)} h={m(480, H1)}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 776, height: 476, transform: `scale(${m(1, WN / 780)})`, transformOrigin: "0 0", opacity: grande }}>
          <div style={{ position: "absolute", left: 34, right: 34, top: 34, height: 104, borderRadius: 52, background: C.hueco, border: `2px solid ${C.linea}`, display: "flex", alignItems: "center", gap: 22, paddingLeft: 32, fontFamily: MONO, fontWeight: 700, fontSize: 52, color: rojoBarra > 0.5 ? C.rojo : C.blanco }}>
            <Icono n="candado" size={58} color={C.cian} />{DOM}
          </div>
          <div style={{ position: "absolute", left: 46, top: 186, fontFamily: HAND, fontSize: 44, lineHeight: 1, color: C.gris }}>Su saldo</div>
          <div style={{ position: "absolute", left: 46, top: 246, fontFamily: MONO, fontWeight: 700, fontSize: 96, lineHeight: 1, color: C.blanco }}>{PUNTOS} €</div>
          {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 46, width: i ? 420 : 600, top: 378 + i * 42, height: 20, borderRadius: 10, background: C.fila }} />)}
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: WN - 4, height: H1 - 4, opacity: chico }}>
          <div style={{ position: "absolute", left: 18, top: 18 }}><EnElSofa sofa={ease(t, SOFA - 0.25, 0.25)} /></div>
          <div style={{ position: "absolute", left: 166, top: 24, fontFamily: HAND, fontSize: 42, lineHeight: 1, color: C.blanco }}>Candela</div>
          <div style={{ position: "absolute", left: 166, top: 90, display: "flex", alignItems: "center", gap: 10, fontFamily: HAND, fontSize: 34, lineHeight: 1, color: C.cian }}><Icono n="candado" size={38} color={C.cian} />candado</div>
        </div>
      </Tarjeta>

      {/* Clave del wifi → router → ajustes del router */}
      <Tarjeta x={m(150, L)} y={m(1100, Y2)} w={t < MIRA ? m(780, WN) : mezcla(WN, 924, abreR)} h={m(130, H2)}>
        <div style={{ ...linea(0, 126), padding: "0 40px 0 34px", width: 776, boxSizing: "border-box", gap: 20, transform: `scale(${m(1, WN / 780)})`, transformOrigin: "0 50%", opacity: grande }}>
          <Wifi size={56} /><span style={{ fontFamily: HAND, fontSize: 44, color: C.blanco }}>Clave del wifi</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 700, fontSize: 56, color: C.violeta }}>{PUNTOS}</span>
        </div>
        <div style={{ ...linea(0, H2 - 4), left: 26, gap: 16, opacity: chico }}>
          <Wifi size={52} color={t > DESDE ? C.violeta : C.blanco} /><span style={{ fontFamily: HAND, fontSize: 42, color: C.blanco }}>Router</span>
        </div>
      </Tarjeta>
      <Fila x={346} y={Y2 + 15} w={638} h={80} at={AJUSTES - 0.1} izq="Seguridad:" der={
        <span style={{ fontSize: 42 }}>
          <span style={{ color: C.violeta, opacity: ease(t, WPA2, 0.15) }}>WPA2</span>
          <span style={{ color: C.gris, opacity: ease(t, O, 0.15) }}> / </span>
          <span style={{ color: C.violeta, opacity: ease(t, WPA3, 0.15) }}>WPA3</span>
        </span>
      } />

      {/* El banco */}
      <Tarjeta x={L} y={Y3} w={WN} h={H3} at={BANCO - 0.05} borde={cBanco}>
        <div style={{ ...linea(0, H3 - 4), left: 28, gap: 20 }}><Banco color={cBanco ?? C.blanco} /><span style={{ fontFamily: HAND, fontSize: 42, color: C.blanco }}>Su banco</span></div>
      </Tarjeta>

      {/* El vecino y lo que ve */}
      <div style={{ opacity: atenua }}>
        <Tarjeta x={RX} y={yv} w={RW} h={hv} at={VECINO - 0.1}>
          <div style={{ position: "absolute", left: 20, top: 18, opacity: ease(t, ANTENA - 0.05, 0.2) }}><Antena on={ease(t, ANTENA + 0.2, 0.2)} /></div>
          <div style={{ position: "absolute", left: 28, top: 144, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.gris, opacity: ease(t, LEE - 0.15, 0.2) }}>Lo que ve:</div>
        </Tarjeta>
        <Persona x={RX + 168} y={yv + 22} color={C.blanco} size={104} at={VECINO - 0.05} />
        <Texto x={RX + 244} y={yv + 76} size={44} at={VECINO}>Vecino</Texto>
        <Fila x={RX + 24} y={yv + 206} w={RW - 48} h={72} at={LEE - 0.05} izq="Saldo" der={PUNTOS} colorDer={C.cian} />
        <Fila x={RX + 24} y={yv + 290} w={RW - 48} h={72} at={SIVE + 0.15} izq="Banco" der={<span style={{ opacity: tapado ? ease(t, OPACA, 0.2) : ease(t, BANCO2 + 0.05, 0.15) }}>{tapado ? PUNTOS : DOM}</span>} colorDer={tapado ? C.violeta : C.rojo} />
      </div>
      <Paquete puntos={[[CX, M1 + 52], [RX + 308, M1 + 14]]} at={VER - 0.05} dur={0.45} color={C.rojo} texto={DOM} />

      {/* En internet, el sobre va solo */}
      <Tarjeta x={RX} y={M2 - 125} w={RW} h={245} at={CTA + 0.6}>
        <div style={{ position: "absolute", left: 28, top: 22, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.gris, whiteSpace: "nowrap" }}>En internet se ve:</div>
      </Tarjeta>
      <Fila x={RX + 24} y={M2 - 45} w={RW - 48} h={66} at={CTA + 0.7} izq="Saldo" der={PUNTOS} colorDer={C.cian} />
      <Fila x={RX + 24} y={M2 + 31} w={RW - 48} h={66} at={PARA} izq="Banco" der={DOM} colorDer={C.rojo} />

      {/* Una sola selección a la vez */}
      <Seleccion x={184} y={604} w={712} h={104} at={TODO - 0.1} out={QUIERES - 0.22} color={C.rojo} r={54} />
      <Seleccion x={150} y={1100} w={780} h={130} at={CLAVE - 0.1} out={LLEVA - 0.3} color={C.violeta} r={26} />
      <Seleccion x={184} y={604} w={712} h={104} at={LLEVA - 0.08} out={CANDELA - 0.25} color={C.cian} r={54} />
      <Seleccion x={L} y={Y1} w={WN} h={H1} at={ABRE - 0.05} out={DIEZ - 0.2} color={C.blanco} r={26} />
      <Seleccion x={RX} y={750} w={RW} h={150} at={VECINO + 0.05} out={CAND2 - 0.3} color={C.blanco} r={26} />
      <Seleccion x={L + 166} y={Y1 + 90} w={192} h={42} at={CAND2 - 0.1} out={ES - 0.2} color={C.cian} r={14} />
      <Seleccion x={CX - 145} y={M1 - 85} w={290} h={170} at={CERRADO + 0.2} out={LEE - 0.15} color={C.cian} r={18} />
      <Seleccion x={RX + 24} y={810} w={RW - 48} h={72} at={LEE + 0.12} out={MUCHAS - 0.1} color={C.cian} r={16} />
      <Seleccion x={CX - 126} y={M1 + 30} w={252} h={44} at={DIR - 0.1} out={FUERA + 0.35} color={C.rojo} r={12} />
      <Seleccion x={RX + 24} y={810} w={RW - 48} h={72} at={NOVE - 0.05} out={SIVE - 0.32} color={C.cian} r={16} />
      <Seleccion x={RX + 24} y={810} w={RW - 48} h={72} at={BANCO2 - 0.1} out={CIFRADO} color={C.rojo} r={16} />
      <Seleccion x={RX + 24} y={810} w={RW - 48} h={72} at={OPACA - 0.1} out={HASTA - 0.05} color={C.violeta} r={16} />
      <Seleccion x={L} y={Y2} w={WN} h={H2} at={AHI - 0.1} out={QUITA - 0.1} color={C.violeta} r={26} />
      <Seleccion x={CX - 145} y={M2 - 85} w={290} h={170} at={SOBRE3} out={HASTA2 - 0.2} color={C.cian} r={18} />
      <Seleccion x={346} y={Y2 + 15} w={638} h={80} at={AJUSTES} out={CTA - 0.25} color={C.violeta} r={16} />
      <Seleccion x={CX - 156} y={M1 - 98} w={312} h={198} at={CTA} out={CTA + 0.5} color={C.violeta} r={22} />
      <Seleccion x={RX + 24} y={M2 + 31} w={RW - 48} h={66} at={PARA + 0.1} out={A("mas") + 0.3} color={C.rojo} r={16} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
