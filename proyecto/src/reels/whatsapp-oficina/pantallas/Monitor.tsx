// Monitor de tu mesa (1920×1080). O1: el chat con tu jefe mientras alguien escribe. O2: el poema a medias. O3: SESIÓN CERRADA, en `fuera`.
// A la izquierda, la lista de chats: filas grises sin texto. En O1 la capucha tapa ese lado; lo que hay que leer va a la derecha.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { bote, C, caja, CORAZON, escritas, FotoJefe, INTER, Lienzo, mez, paso, seg, T, TECLEO, Txt } from "./base";

const X = 250; // aquí acaba la lista y empieza el chat
const DER = 1872; // borde derecho de las burbujas
const TAM = 142;

/** Burbuja tuya, pegada a la derecha. Sin texto, tres corazones. */
const Burbuja: React.FC<{ txt?: string; y: number; ancho: number; alto?: number; tam?: number; k?: number; late?: number }> = ({ txt, y, ancho, alto = 214, tam = TAM, k = 1, late = 0 }) => (
  <div style={{ ...caja(DER - ancho, y, ancho, alto), borderRadius: "56px 56px 14px 56px", background: C.tuyo, transform: `scale(${k})`, transformOrigin: "100% 100%" }}>
    {txt ? <Txt x={ancho / 2} y={alto / 2 + tam * 0.35} s={tam} w={800} a="middle" ls={-0.035}>{txt}</Txt> : (
      <Lienzo w={ancho} h={alto}>{[0, 1, 2].map((j) => <path key={j} d={CORAZON} fill={C.rojo} transform={`translate(${130 + j * 200} ${alto / 2 + 2}) scale(${1 + 0.07 * Math.max(0, Math.sin(late * 7.5 - j * 0.7))})`} />)}</Lienzo>
    )}
  </div>
);

export const Monitor: React.FC = () => {
  const t = seg(useCurrentFrame());
  const poema = t >= T.corte_cama; // el segundo texto se escribe en el plano 3
  const q = TECLEO[poema ? 1 : 0], enviado = !poema && t >= T.intro, sube = paso(t, T.intro, T.intro + 0.16);
  const n = enviado ? 0 : escritas(q, t);
  const cursor = (t % 0.9) < 0.55 || q.letras.some((a) => Math.abs(a - t) < 0.12), pulsa = bote(t, T.intro - 0.06, 0.2);
  const cae = paso(t, T.fuera, T.fuera + 0.13); // se le va el color de golpe
  return (
    <AbsoluteFill style={{ background: C.fondo, overflow: "hidden", fontFamily: INTER }}>
      <div style={{ ...caja(0, 0, X, 1080), background: C.lista, borderRight: `4px solid ${C.raya}` }}>
        {["#3E5B6B", "#6B4F5E", "#4F6B52", "#6B6248", "#4A4F6B"].map((c, i) => (
          <div key={i} style={{ ...caja(0, 212 + i * 176, X - 4, 176), background: i === 0 ? C.raya : "transparent" }}><div style={{ ...caja(48, 22, 132, 132), borderRadius: 66, background: c }} /><div style={{ ...caja(94, 52, 40, 36), borderRadius: 18, background: "rgba(255,255,255,.30)" }} /><div style={{ ...caja(78, 94, 72, 34), borderRadius: "36px 36px 0 0", background: "rgba(255,255,255,.30)" }} /></div>
        ))}
      </div>
      <div style={{ ...caja(X, 0, 1920 - X, 212), background: C.cabecera }} />
      <FotoJefe x={X + 150} y={106} r={88} />
      <Txt x={X + 274} y={158} s={148} w={900} ls={-0.02}>JEFE</Txt>
      {poema ? (
        <>
          <Burbuja y={226} ancho={660} alto={176} late={t - T.corte_jose} />
          <Burbuja txt="¿Puedo llamarte papá?" y={414} ancho={1440} alto={176} tam={132} />
          <Burbuja txt="¿Me adoptas?" y={602} ancho={960} alto={176} tam={132} />
        </>
      ) : (
        <>
          <Burbuja txt="¿Duermes?" y={mez(500, 262, sube)} ancho={830} />
          {enviado && <Burbuja txt={q.txt} y={mez(760, 512, sube)} ancho={1350} k={0.9 + 0.1 * sube + 0.05 * bote(t, T.intro + 0.1, 0.2)} />}
        </>
      )}
      {/* hueco de escribir: claro, para que sea lo más luminoso de la pantalla y se vea que se está escribiendo AHORA */}
      <div style={{ ...caja(X, 790, 1920 - X, 290), background: C.cabecera }} />
      <div style={{ ...caja(X + 34, 826, poema ? 1416 : 1366, 218), borderRadius: 60, background: C.campo }} />
      {n > 0 && <Txt x={X + (poema ? 74 : 84)} y={984} s={poema ? 138 : TAM} w={800} ls={-0.035} c={C.tinta}>{q.txt.slice(0, n)}<tspan fill={cursor ? C.verde : "transparent"} fontWeight={600}>|</tspan></Txt>}
      <Lienzo w={1920} h={1080}><g transform={`translate(${poema ? 1812 : 1782} 935) scale(${1 - 0.14 * pulsa})`}><circle r={100} fill={C.verde} /><path d="M-42 -46 L58 0 L-42 46 L-26 8 L16 0 L-26 -8Z" fill="#fff" /></g></Lienzo>
      {cae > 0 && (
        <AbsoluteFill style={{ background: "#6A7278", opacity: Math.min(1, cae * 1.6) }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${mez(1.16, 1, cae)})` }}>
            <Txt x={960} y={500} s={344} w={900} a="middle" ls={-0.02}>SESIÓN</Txt>
            <Txt x={960} y={850} s={344} w={900} a="middle" ls={-0.02}>CERRADA</Txt>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 70px rgba(0,0,0,.3)" }} />
    </AbsoluteFill>
  );
};
