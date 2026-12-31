// Móvil (900×1800), los 37 s: el chat de «Mamá» → el ladrón se quita la careta → las seis cifras → la ficha del teléfono → llamando → tu madre de verdad.
// En la escena se ve a ×0,70 y de la fila 1.050 para abajo está el pulgar: ahí solo van teclas y botones, nada que haya que leer.
// Sin logotipos, sin verde y sin el dibujo de fondo de WhatsApp; ni hora ni «en línea».
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CIFRAS, En, FPS, fr, INTER, lim, Lienzo, mez, paso, planta, SILABAS, T, TONOS, Tx, VIBRA, VUELA } from "./base";
import { Emoji, NomEmoji } from "./emojis";

const W = 900, H = 1800, C = W / 2;
const FONDO = "#0E1621", BARRA = "#1B2A3D", GLOBO = "#F3EEE3", TINTA = "#15181F", ORO = "#E8C800", ROJO = "#C40A05";
/** retratos de bloques, de tools/reels/whatsapp-madre/retratos.py */
const MADRE = "madre.png", LADRON = "ladron.png", DISFRAZ = "disfraz.png", PELUCA = "peluca.png";
const suave = (x: number, a: number, b: number) => { const u = lim((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const va = (a: number, b: number, k: number) => a + (b - a) * k;

/** foto = la que se ve; otra = la que va detrás del giro. Van las dos puestas siempre: si se cambia el href, algún fotograma sale con la foto vieja (no espera a cargar) */
export const Retrato: React.FC<{ foto: string; otra?: string; x: number; y: number; r: number; aro?: string; id: string }> = ({ foto, otra, x, y, r, aro = GLOBO, id }) => (
  <g>
    <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
    {[foto, ...(otra ? [otra] : [])].sort().map((n) => <image key={n} href={staticFile(n)} x={x - r} y={y - r} width={2 * r} height={2 * r} opacity={n === foto ? 1 : 0} clipPath={`url(#${id})`} preserveAspectRatio="xMidYMid slice" />)}
    <circle cx={x} cy={y} r={r} fill="none" stroke={aro} strokeWidth={r * 0.07} />
  </g>
);

// ---------- el chat ----------
type Msj = { t: number; h: number; w: number; x?: number; fila?: boolean; pinta: (y: number, x: number) => React.ReactNode };
const X = 34, HUECO = 24, CAB = 252, FIN_CHAT = 1010;                  // bajo la cabecera y encima de la barra de escribir
const emoji = (n: NomEmoji) => (y: number, x: number) => <Emoji n={n} x={x + 34} y={y + 18} w={148} />;
const linea = (s: string, dy: number, tam = 92, peso = 700) => (y: number, x: number) => <Tx x={x + 44} y={y + dy} tam={tam} peso={peso} color={TINTA} ls={-0.025}>{s}</Tx>;
const MENSAJES: Msj[] = [
  { t: 0, h: 396, w: 716, pinta: (y, x) => <>{linea("Necesito", 122, 112)(y, x)}<Tx x={x + 40} y={y + 338} tam={236} peso={900} color={ROJO} ls={-0.045}>{"400\u00A0€"}</Tx></> },
  // los tres emojis, uno por globo y en la misma fila: así «400 €» no se va de la pantalla
  { t: T.emoji1, h: 186, w: 216, pinta: emoji("rezo") },
  { t: T.emoji2, h: 186, w: 216, x: X + 240, fila: true, pinta: emoji("beso") },
  { t: T.emoji3, h: 186, w: 216, x: X + 480, fila: true, pinta: emoji("rosa") },
  { t: T.bizum, h: 262, w: 820, pinta: (y, x) => <>{linea("Bizum a la lotera,", 110)(y, x)}{linea("que cierra", 216)(y, x)}</> },
  { t: T.carino, h: 156, w: 460, pinta: linea("¿Cariño?", 110) },
  { t: T.cierra, h: 156, w: 660, pinta: linea("¡¡Que cierra!!", 110) },
  { t: T.excusa, h: 276, w: 800, pinta: (y, x) => <>{linea("¿Un audio?", 116, 98)(y, x)}{linea("Estoy afónica", 226, 88)(y, x)}<Emoji n="beso" x={x + 640} y={y + 136} w={124} /></> },
];

// «escribiendo»: tres puntos que laten mientras Ricky dice quién te contesta; al llegar la excusa, ese mismo globo crece y la enseña
const ESCRIBE = T.marco_fuera - 0.42, H_ESC = 150;
const puntos: Msj = {
  t: ESCRIBE, h: H_ESC, w: 262,
  pinta: (y, x) => <Puntos x={x} y={y} />,
};
const Puntos: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const s = useCurrentFrame() / FPS - ESCRIBE;
  return <>{[0, 1, 2].map((i) => { const u = Math.max(0, Math.sin((s / 0.9 - i * 0.17) * 2 * Math.PI)); return <circle key={i} cx={x + 67 + i * 64} cy={y + 78 - 20 * u} r={20} fill={mez("#A79F8F", "#2A2D35", u)} />; })}</>;
};

const Chat: React.FC<{ f: number }> = ({ f }) => {
  const vis = MENSAJES.filter((m) => f >= Math.round(m.t * FPS));
  if (f >= Math.round(ESCRIBE * FPS) && f < fr("excusa")) vis.push(puntos);
  // el retrato se da la vuelta y crece: debajo de la foto de tu madre está el ladrón, con su peluca
  const fl = f - fr("ladron"), g = suave(fl, -1, 9), u = lim(fl / 8), giro = Math.max(0.03, Math.abs(Math.cos(Math.PI * u)));
  const cab = va(CAB, 588, g), rx = va(212, 290, g), ry = va(136, 300, g), rr = va(98, 244, g);
  // alto acumulado: cada globo empuja a los de arriba en 5 fotogramas
  let y = CAB + 34, tope = 0;
  const pos: number[] = [];
  vis.forEach((m, i) => {
    if (m.fila) pos.push(pos[i - 1]);
    else { pos.push(y); const k = i ? paso(f - Math.round(m.t * FPS), -1, 5) : 1, h0 = m.t === T.excusa ? H_ESC + HUECO : 0; tope = i ? y + va(h0, m.h + HUECO, k) : y + m.h + HUECO; y += m.h + HUECO; }
  });
  const sube = Math.max(0, tope - HUECO - FIN_CHAT + 14);
  const v = VIBRA.find(([a, b]) => f / FPS >= a && f / FPS < b);
  const dx = v ? Math.sin(f * 2.6) * 4 : 0;
  // el dedo toca el nombre: se ilumina y vuelve
  const tq = f - fr("toca"), toque = tq < 0 ? 0 : tq < 4 ? paso(tq, -1, 3) : 1 - suave(tq, 4, 16);
  return (
    <Lienzo w={W} h={H} fondo={FONDO}>
      <g transform={`translate(${dx} 0)`}>
        {vis.map((m, i) => {
          const x = m.x ?? X, yy = pos[i] - sube, k = f - Math.round(m.t * FPS), z = i ? Math.max(m.t === T.excusa ? 0.5 : 0.01, planta(k, 4)) : 1;
          return (
            <En key={i} x={x} y={yy + m.h} z={z}>
              <path d={`M${x + 8} ${yy + m.h - 60}L${x - 22} ${yy + m.h}H${x + 60}z`} fill={GLOBO} />
              <rect x={x} y={yy} width={m.w} height={m.h} rx={44} fill={GLOBO} />
              {m.pinta(yy, x)}
            </En>
          );
        })}
      </g>
      {/* cabecera: quién te escribe. Sin botón de llamar: esa llamada iría por WhatsApp, al ladrón */}
      <rect x={0} y={0} width={W} height={cab} fill={mez(mez(BARRA, "#4A6C9C", toque), "#33122A", g)} />
      <path d="M74 96L40 136L74 176" fill="none" stroke="#AFC0D8" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${rx} 0) scale(${giro} 1) translate(${-rx} 0)`}>
        <Retrato id="cab" foto={u < 0.5 ? MADRE : DISFRAZ} otra={u < 0.5 ? DISFRAZ : MADRE} x={rx} y={ry} r={rr} aro={u < 0.5 ? GLOBO : ROJO} />
      </g>
      <Tx x={va(344, 560, g)} y={va(182, 336, g)} tam={va(136, 104, g)} peso={800} color="#FFFFFF">Mamá</Tx>
      <Teclado f={f} />
    </Lienzo>
  );
};

const FILAS = ["qwertyuiop", "asdfghjklñ", "zxcvbnm"];
const Teclado: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={FIN_CHAT + 16} width={W} height={H} fill={BARRA} />
    <rect x={28} y={FIN_CHAT + 40} width={700} height={104} rx={52} fill="#0E1621" />
    {f % 30 < 17 ? <rect x={74} y={FIN_CHAT + 60} width={7} height={64} fill={ORO} /> : null}
    <circle cx={812} cy={FIN_CHAT + 92} r={54} fill="#3D7BE0" /><path d={`M792 ${FIN_CHAT + 64}L842 ${FIN_CHAT + 92}L792 ${FIN_CHAT + 120}L800 ${FIN_CHAT + 92}z`} fill="#fff" />
    {FILAS.map((l, i) => [...l].map((c, j) => {
      const w = 78, x = (W - l.length * 87 + 9) / 2 + j * 87, y = FIN_CHAT + 180 + i * 130;
      return (
        <g key={c}>
          <rect x={x} y={y + 5} width={w} height={108} rx={12} fill="#0A111B" /><rect x={x} y={y} width={w} height={108} rx={12} fill="#33465F" />
          <text x={x + w / 2} y={y + 72} textAnchor="middle" fill="#AFC0D8" style={{ fontFamily: INTER, fontWeight: 700, fontSize: 52 }}>{c}</text>
        </g>
      );
    }))}
    <rect x={200} y={FIN_CHAT + 570} width={500} height={108} rx={12} fill="#33465F" />
  </g>
);

// ---------- lo que le pasó a ella: las seis cifras saltan al ladrón ----------
const COD = "482913";
/** media pantalla para cada uno: la foto llena su mitad y, debajo, sigue su ropa */
const Mitad: React.FC<{ foto: string; otra?: string; x: number; id: string; ropa: string; z?: number }> = ({ foto, otra, x, id, ropa, z = 1 }) => (
  <g>
    <clipPath id={id}><rect x={x} y={0} width={C} height={H} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <rect x={x} y={PY + PL - 4} width={C} height={H} fill={ropa} />
      <En x={x + C / 2} y={PY + PL} z={z}>{[foto, ...(otra ? [otra] : [])].sort().map((n) => <image key={n} href={staticFile(n)} x={x + C / 2 - PL / 2} y={PY} width={PL} height={PL} opacity={n === foto ? 1 : 0} />)}</En>
    </g>
  </g>
);
const PY = 392, PL = 668;                                             // dónde empieza y cuánto mide cada foto
const Codigo: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS;                                                   // tu madre a la izquierda, el ladrón a la derecha
  const de = (i: number) => ({ x: 128 + i * 116 + (i > 2 ? 62 : 0), y: 376 }), a = (i: number) => ({ x: 498 + i * 72, y: 1004 });
  const cae = s - (T.peluca - 0.16), kc = lim(cae / 0.16), puesta = f >= fr("peluca"), kp = f - fr("peluca");
  const salto = CIFRAS.reduce((m, c) => { const d = s - (c + VUELA); return d >= 0 && d < 0.3 ? Math.max(m, Math.exp(-d * 12)) : m; }, 0); // el ladrón da un botecito con cada cifra
  const zl = 1 + 0.045 * salto + (puesta ? 0.10 * Math.exp(-kp / 3) * Math.cos(kp * 1.2) : 0);
  return (
    <Lienzo w={W} h={H} fondo="#0B1019">
      <rect x={0} y={0} width={C} height={PY + 10} fill="#D79A4B" /><rect x={C} y={0} width={C} height={PY + 10} fill="#43327F" />
      <Mitad id="cm" foto={MADRE} x={0} ropa="#12736E" />
      <Mitad id="cl" foto={puesta ? DISFRAZ : LADRON} otra={puesta ? LADRON : DISFRAZ} x={C} ropa="#1C1F29" z={zl} />
      {[0, 1, 2, 3].map((i) => <React.Fragment key={i}><rect x={C / 2 - 26} y={1130 + i * 150} width={52} height={52} rx={14} fill="#B98A2C" /><rect x={C} y={1110 + i * 150} width={C} height={44} fill="#77757F" /></React.Fragment>)}
      <rect x={C - 5} y={0} width={10} height={H} fill="#0B1019" />
      {/* el SMS, que es de ella */}
      <path d="M120 400L176 474L246 400z" fill={GLOBO} /><rect x={34} y={24} width={832} height={396} rx={44} fill={GLOBO} />
      <Tx x={C} y={100} tam={64} peso={900} a="middle" color="#7A4A00" ls={0.03}>SMS A TU MADRE</Tx>
      <Tx x={C} y={188} tam={84} peso={700} a="middle" color={TINTA}>Tu código</Tx>
      {/* seis huecos sobre el jersey del ladrón */}
      {[...COD].map((_, i) => <rect key={i} x={a(i).x - 33} y={a(i).y - 84} width={66} height={104} rx={10} fill="#140E2B" stroke="#8A74D8" strokeWidth={5} />)}
      {[...COD].map((c, i) => {
        const u = lim((s - CIFRAS[i]) / VUELA), p = de(i), q = a(i), e = u * u * (3 - 2 * u), x = va(p.x, q.x, e), y = va(p.y, q.y, e) - 120 * Math.sin(Math.PI * u) * (1 - u * 0.4), tam = va(186, 98, e), cl = 1 - lim((s - CIFRAS[i] - VUELA) / 0.25);
        return (
          <g key={i}>
            {u > 0 && <rect x={p.x - 46} y={p.y - 18} width={92} height={14} rx={7} fill="#B9AE98" />}
            <text x={x} y={y - va(0, 1, e)} textAnchor="middle" fill={u <= 0 ? ROJO : u < 1 ? "#FF6A3A" : mez(ORO, "#FFFFFF", cl)} stroke={u > 0 && u < 1 ? "#0B1019" : "none"} strokeWidth={10} paintOrder="stroke" transform={`rotate(${Math.sin(Math.PI * u) * 24} ${x} ${y - tam * 0.35})`} style={{ fontFamily: INTER, fontWeight: 900, fontSize: tam }}>{c}</text>
          </g>
        );
      })}
      {/* con la sexta le cae la peluca; al aterrizar, una nubecilla */}
      {!puesta && <image opacity={cae >= 0 ? 1 : 0} href={staticFile(PELUCA)} x={C + C / 2 - PL / 2} y={PY - 660 * (1 - kc * kc)} width={PL} height={PL} />}
      {puesta && kp < 10 && [-1, 1].map((l) => [0, 1, 2].map((i) => { const e = paso(kp, -1, 9); return <circle key={`${l}${i}`} cx={C * 1.5 + l * (150 + e * (60 + i * 24))} cy={PY + 130 + i * 84 - e * 20} r={va(58 - i * 8, 10, e)} fill="#D9D4F2" opacity={0.9 * (1 - e * e)} />; }))}
    </Lienzo>
  );
};

// ---------- el teléfono de verdad ----------
const Auricular: React.FC<{ x: number; y: number; z?: number; gira?: number }> = ({ x, y, z = 1, gira = 0 }) => (
  <path d="M-84 22q84 -58 168 0l-10 34l-44 -10l-4 -24q-26 -10 -52 0l-4 24l-44 10z" fill="#fff" transform={`translate(${x} ${y}) rotate(${gira}) scale(${z}) translate(0 -20)`} />
);
const BX = 660, BY = 1150;                                             // el botón de llamar, donde llega el pulgar (escena.py: BOTON)
const TIERRA = "radial-gradient(circle at 50% 29%, #C4682A 0%, #7C3514 48%, #3C1708 100%)";

const Ficha: React.FC<{ f: number }> = ({ f }) => {
  const k = f - fr("llama"), hunde = k >= -1 && k < 5 ? 0.9 : 1;
  return (
    <Lienzo w={W} h={H} fondo="#1A2434">
      <rect x={0} y={0} width={W} height={520} fill="#24344B" />
      <Retrato id="fi" foto={MADRE} x={C} y={300} r={236} />
      <Tx x={C} y={756} tam={214} peso={900} a="middle" color="#FFFFFF">Mamá</Tx>
      <rect x={80} y={860} width={740} height={5} fill="#3A4D69" />
      <circle cx={240} cy={BY} r={112} fill="#33465F" /><rect x={186} y={BY - 40} width={108} height={76} rx={14} fill="none" stroke="#AFC0D8" strokeWidth={13} /><path d={`M192 ${BY - 32}L240 ${BY + 8}L288 ${BY - 32}`} fill="none" stroke="#AFC0D8" strokeWidth={13} strokeLinejoin="round" />
      <En x={BX} y={BY} z={hunde}><circle cx={BX} cy={BY} r={124} fill="#E07A1F" /><Auricular x={BX} y={BY} z={0.92} gira={-42} /></En>
      {[0, 1, 2].map((i) => <rect key={i} x={80} y={1360 + i * 120} width={[620, 500, 560][i]} height={44} rx={22} fill="#24344B" />)}
    </Lienzo>
  );
};

/** M7 y M8: llamando por teléfono, y tu madre que lo coge. Al bajar el móvil, todo se recoloca hacia abajo: antes lo tapaban los botones de Instagram */
const Llamada: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS, dentro = f >= fr("descuelga"), seg = Math.max(1, Math.floor(s - T.descuelga) + 1), g = suave(s, T.baja, T.baja + 1.1);
  const cy = va(300, 520, g), r = va(236, 312, g);
  // el aro: con el tono mientras llama; con cada sílaba cuando habla ella
  const tono = TONOS.find(([a, b]) => s >= a && s < b), onda = (d: number) => lim(1 - d);
  const sil = SILABAS.reduce((m, [a, d, , w]) => { const x = s - a; return x >= -0.02 && x < d + 0.12 ? Math.max(m, w * (x < 0.03 ? 1 : Math.exp(-(x - 0.03) / 0.07))) : m; }, 0);
  const coge = dentro ? planta(f - fr("descuelga"), 4) : 1;
  return (
    <AbsoluteFill style={{ background: TIERRA }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {!dentro && tono && [0, 0.33, 0.66].map((q) => { const u = ((s - tono[0]) / 1.0 + q) % 1; return s - tono[0] > q * 1.0 - 0.05 || q === 0 ? <circle key={q} cx={C} cy={cy} r={r + 8 + u * 190} fill="none" stroke="#FFD9A0" strokeWidth={12} opacity={0.7 * onda(u)} /> : null; })}
        {dentro && [1, 2].map((i) => <circle key={i} cx={C} cy={cy} r={r + i * 34 + sil * (10 + i * 14)} fill="none" stroke="#FFD9A0" strokeWidth={12} opacity={(0.62 - i * 0.18) * (0.35 + 0.75 * Math.min(1, sil))} />)}
        <En x={C} y={cy} z={dentro ? 0.94 + 0.06 * coge : 1}><Retrato id="llam" foto={MADRE} x={C} y={cy} r={r} /></En>
        <Tx x={C} y={va(756, 1090, g)} tam={214} peso={900} a="middle" color="#FFFFFF">Mamá</Tx>
        {dentro
          ? <Tx x={C} y={va(906, 1262, g)} tam={132} peso={700} a="middle" color="#FFE4BE" ls={0}>{`00:${String(seg).padStart(2, "0")}`}</Tx>
          : <><Tx x={C} y={862} tam={88} peso={700} a="middle" color="#FFE4BE">Llamando</Tx><Tx x={C} y={964} tam={88} peso={700} a="middle" color="#FFE4BE">por teléfono…</Tx></>}
        {/* colgar */}
        <circle cx={C} cy={va(1190, 1510, g)} r={120} fill="#D01208" />
        <Auricular x={C} y={va(1190, 1510, g)} />
      </svg>
    </AbsoluteFill>
  );
};

/** qué pantalla toca en cada fotograma, con sus pasos: el chat se aparta, la ficha sube y la llamada se abre desde el botón */
export const Movil: React.FC = () => {
  const f = Math.min(useCurrentFrame(), fr("congela"));
  const a = fr("cuenta"), b = fr("regla"), c = fr("llama");
  const k1 = suave(f, a - 1, a + 7), k2 = paso(f, b - 1, b + 7), k3 = paso(f, c, c + 10);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {f < a + 7 && <AbsoluteFill style={{ transform: `translateX(${-W * k1}px)` }}><Chat f={f} /></AbsoluteFill>}
      {f >= a && f < b + 7 && <AbsoluteFill style={{ transform: `translateX(${W * (1 - k1)}px)` }}><Codigo f={f} /></AbsoluteFill>}
      {f >= b && f < c + 10 && <AbsoluteFill style={{ transform: `translateY(${H * (1 - k2)}px)` }}><Ficha f={f} /></AbsoluteFill>}
      {f > c && <AbsoluteFill style={{ clipPath: k3 < 1 ? `circle(${k3 * 1500}px at ${BX}px ${BY}px)` : undefined }}><Llamada f={f} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
