// Tu móvil (900×1800). Se ve a unos 0,71 píxeles por unidad y con lo de abajo tapado por los subtítulos y las manos: todo lo que se lee, por encima de y 880.
// M1 el chat · M2 el menú · M3 dispositivos vinculados · M4 cerrar sesión · M5 el chat otra vez, con ELIMINAR y lo que contesta el jefe · M6 vincular de nuevo.
// Dónde y cuándo toca el pulgar sale de tiempos.json (toques): es lo mismo que lee Blender para mover el dedo.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { bote, C, caja, CORAZON, FotoJefe, INTER, Lienzo, lim, MENSAJES, mez, Ordenador, paso, seg, ss, T, TOQUES, Txt } from "./base";

const W = 900, H = 1800, IZQ = 28, DER = 872;
const CAMBIA = 0.07; // lo que tarda la pantalla en responder a un toque

const Barra: React.FC = () => (
  <>
    <Txt x={52} y={58} s={42} w={700} ls={-0.01}>23:41</Txt>
    <Lienzo w={W} h={80}><g fill="#fff"><rect x={704} y={42} width={9} height={14} rx={3} /><rect x={719} y={35} width={9} height={21} rx={3} /><rect x={734} y={27} width={9} height={29} rx={3} /></g><rect x={768} y={28} width={62} height={29} rx={9} fill="none" stroke="#fff" strokeWidth={4} /><rect x={774} y={34} width={22} height={17} rx={4} fill="#fff" /></Lienzo>
  </>
);
const Atras: React.FC<{ y?: number }> = ({ y = 150 }) => (
  <Lienzo w={W} h={226}><path d={`M58 ${y - 32} L30 ${y} L58 ${y + 32}`} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></Lienzo>
);
/** onda blanca donde ha tocado el dedo */
const Onda: React.FC<{ t: number; q: { t: number; x: number; y: number } }> = ({ t, q }) => {
  const k = lim((t - q.t) / 0.4);
  return k <= 0 || k >= 1 ? null : <Lienzo w={W} h={H}><circle cx={q.x} cy={q.y} r={70 + 190 * Math.sqrt(k)} fill="#fff" opacity={0.3 * (1 - k)} /></Lienzo>;
};

/** ancho y alto de cada burbuja, medidos con la letra puesta */
const TAM = 80;
const MEDIDA: Record<string, [number, number]> = { "¿Duermes?": [480, 170], "He soñado contigo": [760, 170], "Me llevabas en brazos": [850, 170], corazones: [640, 218], "¿Puedo llamarte papá?": [850, 170], "¿Me adoptas?": [580, 170], "Vale, hijo.": [480, 176], "Te subo el sueldo.": [838, 200] };
const LETRA: Record<string, number> = { "Me llevabas en brazos": 77, "¿Puedo llamarte papá?": 77, "Vale, hijo.": 88, "Te subo el sueldo.": 90 };
const FONDO = 862, HUECO = 24; // la última burbuja acaba siempre aquí; las de antes van subiendo
const TODOS = [...MENSAJES.map((m) => ({ ...m, jefe: false })), { t: T.hijo, txt: "Vale, hijo.", jefe: true }, { t: T.sueldo, txt: "Te subo el sueldo.", jefe: true }];

const Chat: React.FC<{ t: number }> = ({ t }) => {
  const n = TODOS.filter((m) => t >= m.t).length;
  const elegido = t >= T.elige && t < T.hijo + 0.1 ? paso(t, T.elige, T.elige + 0.16) * (1 - paso(t, T.hijo - 0.05, T.hijo + 0.1)) : 0;
  const boton = paso(t, T.eliminar, T.eliminar + 0.18) * (1 - ss(t, T.hijo - 0.15, T.hijo - 0.01)); // el rojo sube y empuja el chat (los dos se mueven lo mismo: 262, así no se pisan); se va solo cuando contesta
  const escribe = t >= T.escribiendo && t < T.sueldo + 0.05;
  // cada mensaje empuja a los de antes lo que él mide
  let y = FONDO - 262 * boton;
  const filas = TODOS.slice(0, n).map((m, i) => ({ ...m, i })).reverse().map((m) => {
    const [w, h] = MEDIDA[m.txt], e = m.t > T.corte_cama ? paso(t, m.t, m.t + 0.14) : 1;
    y -= (h + HUECO) * e;
    return { ...m, w, h, e, y: y + HUECO, viejo: n - 1 - m.i };
  });
  const p3 = T.menu <= t && t < T.menu + 0.3 ? 1 : t >= T.menu2 && t < T.menu2 + 0.3 ? 1 : 0;
  return (
    <div style={{ ...caja(0, 0, W, H), background: C.fondo, overflow: "hidden" }}>
      {filas.map((m) => {
        const mio = m.txt === "¿Me adoptas?" && elegido > 0;
        const op = m.txt === "corazones" && t >= T.hijo - 0.17 ? 0 : m.jefe ? 1 : [1, 0.86, 0.7, 0][Math.min(m.viejo, 3)];
        return (
          <div key={m.i} style={{ ...caja(m.jefe ? IZQ : DER - m.w, m.y, m.w, m.h), borderRadius: m.jefe ? "48px 48px 48px 12px" : "48px 48px 12px 48px", background: m.jefe ? (m.txt === "Te subo el sueldo." ? "#F1F5F3" : "#33454F") : m.viejo === 0 || mio ? C.tuyoVivo : C.tuyo, opacity: m.e < 0.05 ? 0 : mio ? 1 : op * (1 - 0.68 * elegido), boxShadow: mio ? `0 0 0 ${9 * elegido}px #fff, 0 0 60px rgba(255,255,255,${0.35 * elegido})` : undefined, transform: `scale(${(mez(0.7, 1, m.e) + (m.w > 800 ? 0.014 : 0.06) * bote(t, m.t + 0.08, 0.22) * (m.t > T.corte_cama ? 1 : 0)) * (mio ? 1 - 0.06 * bote(t, T.elige, 0.3) : 1)})`, transformOrigin: m.jefe ? "0% 100%" : "100% 100%" }}>
            {m.txt === "corazones" ? (
              <Lienzo w={m.w} h={m.h}>{[0, 1, 2].map((j) => <path key={j} d={CORAZON} fill={C.rojo} transform={`translate(${118 + j * 202} ${m.h / 2 + 2}) scale(${1.14 * paso(t, m.t + j * 0.09, m.t + 0.16 + j * 0.09) * (1 + 0.07 * Math.max(0, Math.sin((t - m.t) * 7.5 - j * 0.7)))})`} />)}</Lienzo>
            ) : <Txt x={m.w / 2} y={m.h / 2 + (LETRA[m.txt] ?? TAM) * 0.35} s={LETRA[m.txt] ?? TAM} w={800} a="middle" ls={-0.035} c={m.txt === "Te subo el sueldo." ? C.tinta : C.blanco}>{m.txt}</Txt>}
          </div>
        );
      })}
      {boton > 0.01 && (
        <div style={{ ...caja(44, 634, 812, 240), borderRadius: 64, background: C.rojo, opacity: lim((boton - 0.3) * 2.5), transform: `translateY(${262 * (1 - boton)}px)`, boxShadow: "0 14px 40px rgba(0,0,0,.55)" }}>
          <Txt x={406} y={106} s={92} w={900} a="middle" ls={-0.01}>ELIMINAR</Txt><Txt x={406} y={204} s={92} w={900} a="middle" ls={-0.01}>PARA TODOS</Txt>
        </div>
      )}
      <div style={{ ...caja(0, 0, W, 226), background: C.cabecera, boxShadow: "0 8px 24px rgba(0,0,0,.45)" }} /><Barra /><Atras />
      <FotoJefe x={148} y={150} r={62} />
      {escribe ? (
        <>
          <Txt x={234} y={146} s={78} w={900} ls={-0.02}>JEFE</Txt>
          <Txt x={232} y={208} s={66} w={800} ls={-0.03} c="#4BE08F">{"escribiendo" + ".".repeat(1 + (Math.floor((t - T.escribiendo) / 0.16) % 3))}</Txt>
        </>
      ) : <Txt x={234} y={186} s={102} w={900} ls={-0.02}>JEFE</Txt>}
      <Lienzo w={W} h={226}>{p3 > 0 && <circle cx={838} cy={150} r={62} fill="rgba(255,255,255,.22)" />}{[-34, 0, 34].map((d) => <circle key={d} cx={838} cy={150 + d} r={11} fill="#fff" />)}</Lienzo>
    </div>
  );
};

/** M2: filas grises sin texto y una encendida */
const Menu: React.FC<{ t: number }> = ({ t }) => {
  const baja = paso(t, T.menu + CAMBIA, T.menu + CAMBIA + 0.17), toque = bote(t, T.toca_vinculados, 0.2);
  const gris = (y: number, w: number) => (<><div style={{ ...caja(70, y, 84, 84), borderRadius: 42, background: C.raya }} /><div style={{ ...caja(190, y + 24, w, 36), borderRadius: 18, background: C.raya }} /></>);
  return (
    <div style={{ ...caja(0, 0, W, H), clipPath: `inset(0 0 ${(1 - baja) * 100}% 0)`, background: C.lista }}>
      <div style={{ ...caja(0, 0, W, 226), background: C.cabecera }} /><Barra /><Atras />
      <div style={{ ...caja(110, 124, 330, 48), borderRadius: 24, background: "#4A5C67" }} />
      {gris(278, 430)}{gris(410, 520)}
      <div style={{ ...caja(26, 540, 848, 300), borderRadius: 48, background: mezclaCol(toque), boxShadow: `0 0 0 6px rgba(75,224,143,.55)` }}>
        <Txt x={44} y={128} s={104} w={900} ls={-0.015}>DISPOSITIVOS</Txt><Txt x={44} y={246} s={104} w={900} ls={-0.015}>VINCULADOS</Txt>
      </div>
      {gris(890, 380)}{gris(1022, 470)}{gris(1154, 410)}{gris(1286, 500)}{gris(1418, 360)}
    </div>
  );
};
const mezclaCol = (k: number) => `rgb(${Math.round(mez(11, 70, k))}, ${Math.round(mez(135, 205, k))}, ${Math.round(mez(82, 140, k))})`;

/** M3: el ordenador de tu mesa, encendido, y tú buscándolo */
const Dispositivos: React.FC<{ t: number }> = ({ t }) => {
  const e = paso(t, T.toca_vinculados + CAMBIA, T.toca_vinculados + CAMBIA + 0.16), toque = bote(t, T.ordenador, 0.2);
  return (
    <div style={{ ...caja(0, 0, W, H), background: C.fondo, transform: `translateX(${900 * (1 - e)}px)` }}>
      <div style={{ ...caja(0, 0, W, 270), background: C.cabecera }} /><Barra /><Atras y={168} />
      <Txt x={96} y={156} s={84} w={900} ls={-0.015}>DISPOSITIVOS</Txt><Txt x={96} y={244} s={84} w={900} ls={-0.015}>VINCULADOS</Txt>
      <Lienzo w={W} h={1000}><Ordenador x={450} y={438} s={1.12} /></Lienzo>
      <div style={{ ...caja(26, 606, 848, 270), borderRadius: 48, background: toque > 0 ? `rgb(${27 + 50 * toque}, ${39 + 70 * toque}, ${47 + 60 * toque})` : C.fila, border: `4px solid ${C.raya}` }}>
        <Txt x={44} y={128} s={116} w={900} ls={-0.02}>ORDENADOR</Txt>
        <Lienzo w={848} h={270}><circle cx={66} cy={204} r={19} fill="#4BE08F" /></Lienzo>
        <Txt x={102} y={228} s={74} w={800} ls={-0.02} c="#4BE08F">Activo ahora</Txt>
      </div>
    </div>
  );
};

/** M4: el botón que hay que tocar */
const Cerrar: React.FC<{ t: number }> = ({ t }) => {
  const e = paso(t, T.ordenador + CAMBIA, T.ordenador + CAMBIA + 0.16), toque = bote(t, T.cierra, 0.18), va = t >= T.cierra + CAMBIA;
  return (
    <div style={{ ...caja(0, 0, W, H), background: C.fondo, transform: `translateX(${900 * (1 - e)}px)` }}>
      <div style={{ ...caja(0, 0, W, 226), background: C.cabecera }} /><Barra /><Atras />
      <Txt x={96} y={184} s={102} w={900} ls={-0.02}>ORDENADOR</Txt>
      <div style={{ opacity: va ? 0.45 : 1 }}><Lienzo w={W} h={1000}><Ordenador x={450} y={432} s={1.3} vivo /></Lienzo></div>
      <div style={{ ...caja(26, 640, 848, 236), borderRadius: 64, background: va ? "#8E0B1C" : C.rojo, transform: `scale(${1 - 0.05 * toque})`, boxShadow: va ? undefined : "0 0 0 8px rgba(255,90,100,.35)" }}>
        {va ? (
          <><Txt x={490} y={150} s={100} w={900} a="middle" ls={-0.02}>Cerrando…</Txt><Lienzo w={848} h={236}><circle cx={140} cy={118} r={44} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeDasharray="180 100" transform={`rotate(${(t - T.cierra) * 620} 140 118)`} /></Lienzo></>
        ) : <Txt x={424} y={151} s={96} w={900} a="middle" ls={-0.015}>CERRAR SESIÓN</Txt>}
      </div>
    </div>
  );
};

/** M6: el aviso del jefe arriba, el ordenador que has cerrado (gris y tachado) y el botón para volver a dejar entrar. */
const Vincular: React.FC<{ t: number }> = ({ t }) => {
  const late = 0.5 - 0.5 * Math.cos((t - T.vuelve) * Math.PI * 2 * 1.4);
  return (
    <div style={{ ...caja(0, 0, W, H), background: C.fondo, overflow: "hidden" }}>
      <Barra />
      <div style={{ ...caja(24, 84, 852, 226), borderRadius: 54, background: C.campo, boxShadow: "0 12px 34px rgba(0,0,0,.5)", transform: `translateY(${-330 * (1 - paso(t, T.vuelve, T.vuelve + 0.18))}px)` }}>
        <FotoJefe x={112} y={113} r={78} />
        <Txt x={214} y={92} s={62} w={900} ls={-0.01} c="#55656F">JEFE</Txt>
        <Txt x={212} y={174} s={72} w={900} ls={-0.045} c={C.tinta}>Te subo el sueldo.</Txt>
      </div>
      <Lienzo w={W} h={1000}><Ordenador x={300} y={476} s={1.02} vivo={false} /></Lienzo>
      <Txt x={500} y={500} s={82} w={800} c={C.gris} ls={-0.03}>Cerrado</Txt>
      <div style={{ ...caja(44, 640, 812, 240), borderRadius: 64, background: C.verde, boxShadow: `0 0 0 ${10 + 12 * late}px rgba(31,196,111,.28)` }}>
        <Txt x={406} y={106} s={88} w={900} a="middle" ls={-0.01} c="#04150C">VINCULAR</Txt><Txt x={406} y={200} s={88} w={900} a="middle" ls={-0.01} c="#04150C">DISPOSITIVO</Txt>
      </div>
    </div>
  );
};

export const Movil: React.FC = () => {
  const t = seg(useCurrentFrame());
  const ruta = t >= T.menu && t < T.corte_jose; // menú → dispositivos → cerrar: cada una entra encima de la de antes
  return (
    <AbsoluteFill style={{ background: C.fondo, overflow: "hidden", fontFamily: INTER }}>
      {t < T.vuelve ? <Chat t={t} /> : <Vincular t={t} />}
      {ruta && t >= T.menu + CAMBIA && t < T.toca_vinculados + 0.3 && <Menu t={t} />}
      {ruta && t >= T.toca_vinculados + CAMBIA && t < T.ordenador + 0.3 && <Dispositivos t={t} />}
      {ruta && t >= T.ordenador + CAMBIA && <Cerrar t={t} />}
      {Object.values(TOQUES).map((q) => <Onda key={q.t} t={t} q={q} />)}
      <div style={{ ...caja(280, 1764, 340, 11), borderRadius: 6, background: "#3A464D" }} />
    </AbsoluteFill>
  );
};
