// Móvil (900×1800), de 0 a corte_jose. En el vídeo se ve a ×0,70: lo que hay que leer, 70 px o más.
// Son cinco páginas y se pasan con el dedo: mientras está apoyado, la página va pegada a él (gestos de tiempos.json, los mismos que mueven el dedo de Blender).
//   M1/M3 el aviso (150 € · Solicitud) → M2b tu cuenta (0 €) → otra vez el aviso, con SOLICITUD en rojo → M4 +150 € → M5 tu banco → M6 el Bizum de José, que cae encima
import React from "react";
import { useCurrentFrame } from "remotion";
import datos from "../tiempos.json";
import { Boton, cabe, En, FPS, fr, Lienzo, lim, mez, paso, planta, ROJO, Sello, Tx, VIBRA, ancho } from "./base";

const W = 900, H = 1800, C = W / 2;
const NOCHE = "#0B1636", TINTA = "#060B18", GRIS = "#525A6B", VERDE = "#008F36", VERDE_C = "#005C22", AZUL = "#16306E", AZUL_C = "#0A1840";
const CX0 = 40, CW = W - 80; // la tarjeta
const CY0 = 318, CH = 850;
const suave = (x: number) => { const v = lim(x); return v * v * (3 - 2 * v); };

const useTiembla = (f: number) => {
  const s = f / FPS;
  const v = VIBRA.find(([a, b]) => s >= a - 1e-4 && s < b);
  return v ? Math.sin(f * 2.4) * 5 : 0;
};
const Tarjeta: React.FC<{ f: number; h?: number; children: React.ReactNode }> = ({ f, h = CH, children }) => {
  const tiembla = useTiembla(f);
  return (
    <En x={C} y={CY0 + h / 2} dx={tiembla} rot={tiembla * 0.08}>
      <rect x={CX0 + 14} y={CY0 + 34} width={CW - 28} height={h} rx={60} fill="#050B1E" opacity={0.6} />
      <rect x={CX0} y={CY0} width={CW} height={h} rx={56} fill="#FFFFFF" />
      {children}
    </En>
  );
};
/** un toque del dedo: se hunde en 2 fotogramas y vuelve en 4 */
const pulsa = (f: number, en: number) => (f < en - 1 ? 0 : f < en + 3 ? lim((f - en + 2) / 2) : 1 - lim((f - en - 2) / 4));

/** El aviso: la misma tarjeta para el desconocido y para José. sol = cuánto grita la palabra Solicitud (0 gris y pequeña, 1 roja y grande) */
type AvisoP = { f: number; cifra: string; que?: string; detalle?: string; sol?: number; pagas?: number; abre?: number; pulsaX?: number; sello?: number };
export const Aviso: React.FC<AvisoP> = ({ f, cifra, que = "Solicitud", detalle, sol = 0, pagas = -1, abre = 0, pulsaX = 0, sello = -1 }) => {
  const m = (a: number, b: number) => a + (b - a) * sol;
  const wx = 184 + (CW - 88 - 184) * abre; // la ✕ se abre y tapa ACEPTAR
  const bx = CX0 + 44, by = CY0 + 578, bh = 196, g = bh * 0.13, d = g * 0.85 * pulsaX;
  return (
    <Tarjeta f={f}>
      <Tx x={C} y={CY0 + m(122, 108)} tam={m(88, 78)} peso={900} a="middle" ls={0.06} color={TINTA}>BIZUM</Tx>
      <Tx x={C} y={CY0 + m(detalle ? 318 : 372, 262)} tam={m(detalle ? 232 : 262, 176)} max={CW - 70} peso={900} a="middle" ls={-0.045} color={sello > 0 && !sol ? mez(TINTA, "#B9C1D0", sello / 3) : mez(TINTA, "#9AA3B5", sol)}>{cifra}</Tx>
      {/* la misma palabra que estaba ahí desde el segundo 0: crece en su sitio y se pone roja */}
      <Tx x={C} y={CY0 + m(detalle ? 440 : 496, 406)} tam={m(78, 150)} max={CW - 90} peso={sol > 0.02 ? 900 : 700} a="middle" ls={-0.015} color={mez(GRIS, ROJO, sol * 1.6)}>{sol > 0.5 ? que.toUpperCase() : que}</Tx>
      {detalle ? <Tx x={C} y={CY0 + 542} tam={84} max={CW - 100} peso={700} a="middle" ls={-0.015} color={GRIS}>{detalle}</Tx> : null}
      {pagas >= 0 ? (
        <En x={C} y={CY0 + 494} z={0.6 + 0.4 * planta(pagas, 4)}>
          <rect x={CX0 + 44} y={CY0 + 434} width={CW - 88} height={122} rx={26} fill={ROJO} />
          <Tx x={C} y={CY0 + 532} tam={104} max={CW - 140} peso={900} a="middle" ls={0.01} color="#FFFFFF">PAGAS TÚ</Tx>
        </En>
      ) : null}
      {/* rechazar, pequeño y gris; ACEPTAR, enorme y verde: así están hechos para que pulses sin leer */}
      {abre < 1 ? <Boton x={CX0 + 256} y={by} w={CW - 300} h={bh} txt={abre > 0 ? "" : "ACEPTAR"} tam={104} color={VERDE} canto={VERDE_C} /> : null}
      <rect x={bx} y={by + g} width={wx} height={bh} rx={31} fill={mez("#B9C0CE", AZUL_C, abre * 6)} />
      <g transform={`translate(0 ${d})`}>
        <rect x={bx} y={by} width={wx} height={bh} rx={31} fill={mez("#E3E7EF", AZUL, abre * 6)} />
        <rect x={bx + 12} y={by + 10} width={wx - 24} height={14} rx={7} fill="#fff" opacity={0.28} />
        {/* primero se pone azul y crece con su ✕, y ACEPTAR se queda sin letras; RECHAZAR sale cuando ya hay sitio: nunca dos palabras a trozos */}
        {abre < 0.9 ? <path d={`M${CX0 + 106} ${CY0 + 646}l60 60m0 -60l-60 60`} stroke={mez("#5B6475", "#FFFFFF", abre * 6)} strokeWidth={20} strokeLinecap="round" /> : null}
        {abre >= 0.9 ? <Tx x={C} y={by + bh / 2 + 30} tam={100} max={CW - 88 - 90} peso={900} a="middle" ls={-0.01} o={lim(0.5 + (abre - 0.9) * 5)} color="#FFFFFF">RECHAZAR</Tx> : null}
      </g>
      {sello >= 0 ? <Sello x={C} y={CY0 + (detalle ? 236 : 186)} k={sello} txt="RECHAZADO" tam={detalle ? 112 : 100} color={ROJO} rot={-4.5} fondo="rgba(255,255,255,.94)" /> : null}
    </Tarjeta>
  );
};

// ---------- los mensajes ----------
type Msj = { l?: string[]; audio?: string };
const MSJ: ({ m: "msj1" | "msj2" | "msj3" | "msj4" } & Msj)[] = [
  { m: "msj1", l: ["Me he equivocado.", "¿Me lo devuelves?"] },
  { m: "msj2", l: ["Es de mi abuela"] },
  { m: "msj3", l: ["¿Hola?"] },
  { m: "msj4", audio: "4:00" },
];
/** quien escribe no tiene foto: un «?» */
const Nadie: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={r * 0.42} fill="#8A93A8" />
    <Tx x={x} y={y + r * 0.5} tam={r * 1.42} peso={900} a="middle" color="#FFFFFF">?</Tx>
  </g>
);
const Mensaje: React.FC<{ k: number } & Msj> = ({ k, l: lineas = [], audio }) => {
  if (k < 0) return null;
  const x0 = 212, y0 = 56, h = 210;
  const tam = lineas.length > 1 ? 80 : 104;
  const t = Math.min(...lineas.map((l) => cabe(l, tam, W - 40 - x0 - 84)), tam);
  const w = audio ? 640 : Math.max(...lineas.map((l) => ancho(l))) * t + 88;
  return (
    <En x={x0} y={y0 + h / 2} z={0.7 + 0.3 * planta(k, 4)} o={lim((k + 1) / 2)}>
      <Nadie x={112} y={y0 + h / 2} r={72} />
      <path d={`M${x0 + 12} ${y0 + 76}l-38 28l38 28z`} fill="#DCE6FF" />
      <rect x={x0} y={y0} width={w} height={h} rx={48} fill="#DCE6FF" />
      {lineas.map((l, i) => <Tx key={l} x={x0 + 44} y={y0 + h / 2 + t * 0.36 + (i - (lineas.length - 1) / 2) * t * 1.08} tam={t} color={TINTA}>{l}</Tx>)}
      {audio ? (
        <g fill={TINTA}>
          <path d={`M${x0 + 48} ${y0 + 62}l72 43l-72 43z`} />
          {Array.from({ length: 13 }, (_, i) => { const a = 26 + 62 * Math.abs(Math.sin(i * 1.7 + 0.6)); return <rect key={i} x={x0 + 146 + i * 17} y={y0 + h / 2 - a / 2} width={9} height={a} rx={4} opacity={0.75} />; })}
          <Tx x={x0 + w - 40} y={y0 + h / 2 + 33} tam={92} a="end" color={TINTA}>{audio}</Tx>
        </g>
      ) : null}
    </En>
  );
};

// ---------- las páginas ----------
/** M1 y M3: el aviso del desconocido. En «no te los manda» la palabra Solicitud crece; en «te los pide», PAGAS TÚ */
const PagAviso: React.FC<{ f: number; vuelta: boolean }> = ({ f, vuelta }) => {
  const u = [...MSJ].reverse().find((x) => f >= fr(x.m));
  return (
    <>
      <Aviso f={f} cifra={"150\u00A0€"} sol={vuelta ? suave((f - fr("solicitud") + 1) / 11) : 0} pagas={vuelta ? f - fr("pagas") : -1} abre={vuelta ? suave((f - fr("abre_x") + 1) / 7) : 0} pulsaX={vuelta ? pulsa(f, fr("rechaza1")) : 0} sello={vuelta ? f - fr("rechaza1") - 2 : -1} />
      {u && !vuelta ? <Mensaje k={f - fr(u.m)} l={u.l} audio={u.audio} /> : null}
    </>
  );
};
/** M2b: lo que ha entrado hoy. Mira un momento (tres puntos) y, en «nada», 0 € */
const PagCuenta: React.FC<{ f: number }> = ({ f }) => {
  const k = f - fr("cero");
  return (
    <Tarjeta f={f} h={640}>
      <Tx x={C} y={CY0 + 142} tam={86} max={CW - 80} peso={900} a="middle" ls={0} color={TINTA}>HOY HA ENTRADO</Tx>
      {k < 0
        ? [0, 1, 2].map((i) => <circle key={i} cx={C + (i - 1) * 92} cy={CY0 + 330 - 26 * Math.max(0, Math.sin((f - i * 3) * 0.42))} r={24} fill="#9AA3B5" />)
        : <En x={C} y={CY0 + 330} z={0.55 + 0.45 * planta(k, 4)}><Tx x={C} y={CY0 + 432} tam={300} peso={900} a="middle" ls={-0.045} color={ROJO}>{"0\u00A0€"}</Tx></En>}
      <Tx x={C} y={CY0 + 556} tam={78} peso={700} a="middle" ls={-0.015} color={GRIS}>En tu cuenta</Tx>
    </Tarjeta>
  );
};
/** M4: el otro caso, cuando sí ha entrado */
const PagEntrado: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Tarjeta f={f} h={640}>
      <Tx x={C} y={CY0 + 142} tam={98} max={CW - 80} peso={900} a="middle" ls={0} color={TINTA}>HA ENTRADO</Tx>
      <Tx x={C} y={CY0 + 406} tam={236} max={CW - 80} peso={900} a="middle" ls={-0.045} color={VERDE}>{"+150\u00A0€"}</Tx>
      <Tx x={C} y={CY0 + 552} tam={78} max={CW - 90} peso={700} a="middle" ls={-0.015} color={GRIS}>De: un desconocido</Tx>
      <Sello x={C} y={CY0 + 322} k={f - fr("robado")} txt="¿ROBADO?" tam={132} color={ROJO} rot={-7} fondo="rgba(255,255,255,.94)" />
    </Tarjeta>
    <Mensaje k={f - fr("tampoco")} l={["¿Me lo", "devuelves?"]} />
  </>
);
/** M5: tu banco. El dedo toca el botón y llama */
const PagBanco: React.FC<{ f: number }> = ({ f }) => {
  const k = f - fr("llama"), y = CY0 + 566, r = 128, hun = pulsa(f, fr("llama"));
  return (
    <Tarjeta f={f} h={810}>
      <Tx x={C} y={CY0 + 168} tam={138} max={CW - 80} peso={900} a="middle" ls={0} color={TINTA}>TU BANCO</Tx>
      {k >= 0 ? <En x={C} y={CY0 + 280} z={0.8 + 0.2 * planta(k, 4)}><Tx x={C - (ancho("Llamando...", 800) * 104) / 2} y={CY0 + 312} tam={104} color={VERDE}>{"Llamando" + "...".slice(0, 1 + (Math.floor(k / 9) % 3))}</Tx></En> : <Tx x={C} y={CY0 + 312} tam={92} peso={700} a="middle" ls={-0.015} color={GRIS}>Llamar</Tx>}
      {k >= 0 ? [0, 1].map((i) => { const u = ((k + i * 13) % 26) / 26; return <circle key={i} cx={C} cy={y} r={r + 92 * u} fill="none" stroke={VERDE} strokeWidth={14 * (1 - u)} opacity={(1 - u) * 0.8} />; }) : null}
      <circle cx={C} cy={y + 20} r={r} fill={VERDE_C} />
      <g transform={`translate(${C} ${y + 17 * hun}) rotate(${k >= 0 ? Math.sin(k * 1.5) * 7 * Math.max(0, Math.sin(k * 0.24)) : 0})`}>
        <circle r={r} fill={VERDE} />
        <g transform="rotate(-38)">
          <path d="M-58 14Q-58 -34 0 -34T58 14" fill="none" stroke="#fff" strokeWidth={30} />
          <rect x={-80} y={2} width={48} height={42} rx={13} fill="#fff" />
          <rect x={32} y={2} width={48} height={42} rx={13} fill="#fff" />
        </g>
      </g>
    </Tarjeta>
  );
};

const PASA = datos.gestos.filter((g) => g.tipo === "pasa");
/** cuánto se ha movido la página, en píxeles: pegada al dedo mientras está apoyado y, al soltarla, corre hasta el final */
export const recorrido = (k: number) => 0.55 * k + 0.45 * k * k * (3 - 2 * k); // el mismo que en escena_terraza.py
const corre = (s: number, g: (typeof PASA)[number]) => {
  const d = Math.abs(g.x1 - g.x0);
  if (s <= g.a) return 0;
  if (s < g.b) return d * recorrido((s - g.a) / (g.b - g.a));
  return d + (W - d) * paso(s, g.b, g.b + 6 / FPS);
};

export const Movil: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS;
  const pags = [<PagAviso key="a" f={f} vuelta={false} />, <PagCuenta key="c" f={f} />, <PagAviso key="b" f={f} vuelta />, <PagEntrado key="e" f={f} />, <PagBanco key="t" f={f} />];
  const n = PASA.filter((g) => s > g.a).length; // páginas pasadas o pasándose
  const g = PASA[n - 1], x = g ? corre(s, g) : 0, signo = g && g.x1 > g.x0 ? 1 : -1;
  const kd = f - fr("ding"); // el Bizum de José cae desde arriba y se lleva la llamada por delante
  return (
    <Lienzo w={W} h={H} fondo={`radial-gradient(circle at 50% 38%, #1D3474 0%, ${NOCHE} 76%)`}>
      <g transform={`translate(0 ${kd < 0 ? 0 : 1500 * paso(kd, -1, 7)})`}>
        {g && x < W - 0.5 ? <g transform={`translate(${signo * x} 0)`}>{pags[n - 1]}</g> : null}
        {kd < 9 ? <g transform={`translate(${g ? signo * (x - W) : 0} 0)`}>{pags[n]}</g> : null}
      </g>
      {kd >= 0 ? <g transform={`translate(0 ${-1250 * (1 - planta(kd + 1, 7))})`}><Aviso f={f} cifra={"1,20\u00A0€"} que="Solicitud de José" detalle="El café de hoy" pulsaX={pulsa(f, fr("rechaza2"))} sello={f - fr("rechaza2") - 2} /></g> : null}
    </Lienzo>
  );
};
