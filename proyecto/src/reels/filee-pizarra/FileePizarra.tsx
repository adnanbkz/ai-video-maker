// Filee en estilo kodekloud (2026-12-27): misma voz que src/reels/filee, dibujo nuevo.
// Un solo esquema: "Tu ordenador" arriba y, debajo, lo que hay al otro lado del cable. El reel responde a
// "¿adónde va tu DNI?" y acaba con el mismo dibujo del principio, pero con el cable cortado.
// Colores: ámbar = tu DNI · cian = Filee · rojo = mal · verde = bien.
import React from "react";
import { Audio, Easing, staticFile } from "remotion";
import { ease, makeA, useT, Word } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Flecha, Fondo, HAND, Icono, Marca, MONO, P, Paquete, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, aRitmo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "../filee/timing.json";

const W = timing.words as Word[];
const A = makeA(W);
export const END = W[W.length - 1].end + 1.15;

// Anclas (inicio de cada palabra)
const T = {
  viajar: A("viajar"), servidor: A("servidor"), conoces: A("conoces"),
  solo: A("solo"), pasarlo: A("pasarlo"), pdf: A("PDF"),
  fbi: A("FBI"), marzo: A("marzo"), algunas: A("Algunas"), falsas: A("falsas"),
  meten: A("meten"), programa: A("programa"), roba: A("roba"), claves: A("contraseñas"), banco: A("banco"),
  asi: A("Así"), filee: A("Filee"), codigo: A("código"), convierte: A("convierte"), sin: A("sin"),
  mantienes: A("Mantienes"), control: A("Control"), arrastras: A("arrastras"), rueda: A("rueda"), word: A("Word"), listo: A("Listo"),
  pero: A("Pero"), limpiar: A("Limpiar"), correos: A("correos"), telefonos: A("teléfonos"), tarjetas: A("tarjetas"),
  nada: A("nada"), ordenador2: A("ordenador", 1), manda: A("Mándaselo"), sube: A("sube"), web: A("web"), sigue: A("Sígueme"), marca: A("noticiasde.ia"),
};
// Palabras de la voz, de la que empieza en `desde` (inclusive) durante n palabras
const voz = (desde: number, n: number, color?: string, colorDesde = 0): Palabra[] => {
  const i = W.findIndex((w) => w.start === desde);
  return W.slice(i, i + n).map((w, k) => ({ w: w.w.replace(/[.,]$/, ""), at: w.start, color: k >= colorDesde ? color : undefined }));
};
const FORMATOS = ["PDF", "DOCX", "XLSX", "PPTX", "JPG", "PNG"];
const CX = 540, CY = 900, R1 = 150, R2 = 305;
const polar = (r: number, g: number): P => [CX + r * Math.cos((g * Math.PI) / 180), CY + r * Math.sin((g * Math.PI) / 180)];
const sector = (i: number) => {
  const a0 = -120 + i * 60 + 1.5, a1 = a0 + 57;
  const [x0, y0] = polar(R2, a0), [x1, y1] = polar(R2, a1), [x2, y2] = polar(R1, a1), [x3, y3] = polar(R1, a0);
  return `M${x0} ${y0} A${R2} ${R2} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${R1} ${R1} 0 0 0 ${x3} ${y3} Z`;
};
const DOCX: P = polar((R1 + R2) / 2, -120 + 90); // centro del sector 1

export const FileePizarra: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- tiempos de escena ----------
  const S2 = T.fbi - 0.25; // la web falsa
  const S3 = T.asi; // Filee
  const S4 = T.mantienes - 0.1; // la rueda
  const S5 = T.pero - 0.05; // Limpiar
  const S6 = T.nada - 0.15; // el dibujo del principio, arreglado

  // ---------- "Tu ordenador": la misma tarjeta todo el vídeo ----------
  const m = (pasos: [number, number][], v0: number) => pasos.reduce((v, [t0, b]) => v + (b - (pasos[pasos.findIndex((p) => p[0] === t0) - 1]?.[1] ?? v0)) * ease(t, t0, 0.5, Easing.inOut(Easing.cubic)), v0);
  const pc = {
    x: m([[S3, 78], [S6, 190]], 190),
    y: m([[S2, 480], [S6, 580]], 580),
    w: m([[S3, 924], [S6, 700]], 700),
    h: m([[T.roba - 0.35, 392], [S3, 600], [S4, 880], [S6, 210]], 210),
  };
  const pcBorde = t > T.programa + 0.3 && t < S3 ? C.rojo : t > T.ordenador2 ? C.verde : undefined;
  const baja = pc.y + pc.h; // de aquí sale el cable

  // ---------- el otro lado ----------
  const otro = { x: 190, y: m([[S2, 920], [T.roba - 0.35, 1010]], 1010), h: m([[S2, 392]], 304) };

  const titulo = 250;
  return (
    <Fondo>
      {withAudio ? <Audio src={staticFile("mix/filee-pizarra.wav")} /> : null}
      <Marca />

      {/* ---------- 1. Tu DNI viaja a un servidor que no conoces ---------- */}
      <Escribe y={titulo} size={72} out={T.solo - 0.15} lineas={[[{ w: "Tu", at: -1 }, { w: "DNI", at: -1, color: C.ambar }, { w: "acaba de viajar", at: -1 }], voz(A("a"), 3), voz(A("que"), 3, C.rojo)]} />
      <Escribe y={titulo + 40} size={72} out={S2 - 0.1} lineas={[voz(T.solo, 2), voz(T.pasarlo, 3, C.cian, 2)]} />

      {/* ---------- 2. El aviso del FBI ---------- */}
      <Escribe y={titulo} size={72} out={T.meten - 0.2} lineas={[[{ w: "Aviso", at: T.fbi }, { w: "del", at: T.fbi + 0.1 }, { w: "FBI", at: T.fbi + 0.2, color: C.ambar }]]} />
      <Texto x={540} y={titulo + 130} size={40} tipo="dato" ancla="centro" color={C.gris} at={T.marzo} out={T.meten - 0.2}>marzo de 2025</Texto>
      <Escribe y={titulo + 20} size={72} out={S3 - 0.1} lineas={[voz(T.meten, 3, C.rojo, 2)]} />

      {/* ---------- 3. Filee ---------- */}
      <Escribe y={titulo - 20} size={64} out={T.filee - 0.1} lineas={[voz(A("usa"), 2)]} />
      <Escribe y={titulo - 30} size={130} out={S4} lineas={[[{ w: "Filee", at: T.filee, color: C.cian }]]} />
      <Escribe y={titulo} size={72} out={T.word - 0.12} lineas={[[{ w: "Ctrl", at: T.control }, { w: "+", at: T.arrastras - 0.1, color: C.gris }, { w: "arrastrar", at: T.arrastras }]]} />
      <Escribe y={titulo} size={72} out={S5 - 0.02} lineas={[[{ w: "PDF", at: T.word }, { w: "→", at: T.word + 0.08, color: C.gris }, { w: "Word", at: T.word + 0.16, color: C.verde }]]} />
      <Escribe y={titulo} size={72} out={S6} lineas={[[{ w: "Botón", at: A("botón") }, { w: "Limpiar", at: T.limpiar, color: C.cian }]]} />

      {/* ---------- 4. Nada sale ---------- */}
      <Escribe y={titulo} size={72} out={T.manda - 0.2} lineas={[voz(T.nada, 2, C.verde), voz(T.nada, 5).slice(2)]} />
      <Escribe y={titulo} size={64} out={T.sigue - 0.1} lineas={[voz(T.manda, 3).map((p) => ({ ...p, at: Math.max(p.at, T.manda + 0.05) })), voz(T.sube, 3, C.ambar, 2), [...voz(A("cualquier"), 2)].map((p, i) => (i ? p : { ...p, w: "a cualquier" }))]} />
      <Cierre />

      {/* ---------- tarjeta "Tu ordenador" ---------- */}
      <Tarjeta x={pc.x} y={pc.y} w={pc.w} h={pc.h} titulo="Tu ordenador" icono="ordenador" borde={pcBorde} />

      {/* fila del DNI, escena 1 y 2 */}
      <Fila x={pc.x + 30} y={pc.y + 100} w={pc.w - 60} h={78} izq={<span style={{ color: C.ambar }}>dni.jpg</span>} der={t > T.pasarlo ? "→ PDF" : "tu archivo"} out={S3 - 0.05} />
      <Seleccion x={pc.x + 30} y={pc.y + 100} w={pc.w - 60} h={78} at={-1} out={T.servidor - 0.2} />

      {/* cable y paquete con el DNI */}
      <Flecha de={[540, baja + 14]} a={[540, otro.y - 14]} out={S3 - 0.05} />

      {/* el servidor desconocido → la web de convertir */}
      <Tarjeta x={190} y={otro.y} w={700} h={otro.h} titulo="Servidor" icono="servidor" out={S2} borde={t > T.conoces ? C.rojo : undefined} />
      <Fila x={220} y={otro.y + 100} w={640} h={78} izq="de quién es" der="?" colorDer={C.rojo} at={T.conoces} out={S2} />
      <Fila x={220} y={otro.y + 194} w={640} h={78} izq="se queda con" der="dni.jpg" colorDer={C.ambar} at={T.solo + 0.1} out={S2} />
      <Paquete puntos={[[540, 760], [540, 1243]]} at={T.viajar - 0.15} dur={0.75} out={T.solo + 0.15} color={C.ambar} texto="dni.jpg" />
      <Seleccion x={220} y={otro.y + 100} w={640} h={78} at={T.conoces} out={T.solo + 0.05} color={C.rojo} />
      <Seleccion x={220} y={otro.y + 194} w={640} h={78} at={T.solo + 0.15} out={S2 - 0.1} color={C.ambar} />

      <Tarjeta x={190} y={otro.y} w={700} h={otro.h} titulo="Webs de convertir" icono="mundo" at={S2} out={S3 - 0.05} />
      {["convertidor 1", "convertidor 2", "convertidor 3"].map((n, i) => (
        <Fila key={n} x={220} y={otro.y + 100 + i * 92} w={640} h={78} izq={n} der={i === 1 && t > T.falsas ? "falsa" : "JPG a PDF"} colorDer={i === 1 && t > T.falsas ? C.rojo : C.gris} at={T.algunas - 0.1 + i * 0.14} out={S3 - 0.05} apagada={i === 1 ? 0 : ease(t, T.falsas, 0.25)} />
      ))}
      <Seleccion x={220} y={otro.y + 192} w={640} h={78} at={T.falsas - 0.1} out={T.programa} color={C.rojo} />

      {/* el programa sube y roba */}
      <Paquete puntos={[[540, otro.y + 231], [540, 711]]} at={T.meten + 0.05} dur={0.75} out={T.claves} color={C.rojo} texto="programa.exe" />
      <Fila x={pc.x + 30} y={pc.y + 192} w={pc.w - 60} h={78} izq="contraseñas" der="robadas" colorDer={C.rojo} at={T.claves} out={S3 - 0.05} />
      <Fila x={pc.x + 30} y={pc.y + 284} w={pc.w - 60} h={78} izq="datos del banco" der="robados" colorDer={C.rojo} at={T.banco - 0.15} out={S3 - 0.05} />
      <Paquete puntos={[[540, 711], [540, 1110]]} at={T.claves + 0.15} dur={0.55} color={C.rojo} />
      <Paquete puntos={[[540, 803], [540, 1110]]} at={T.banco - 0.02} dur={0.45} color={C.rojo} />

      {/* ---------- Filee, dentro del ordenador ---------- */}
      <Tarjeta x={108} y={pc.y + 100} w={864} h={470} nivel={2} titulo="Filee" color={C.cian} at={T.filee - 0.05} out={S4} />
      {(
        [
          ["código", "abierto", T.codigo],
          ["en GitHub", "39.000 estrellas", T.codigo + 0.5],
          ["convierte", "en tu ordenador", T.convierte],
          ["sin internet", "funciona", T.sin],
        ] as [string, string, number][]
      ).map(([a, b, at], i, l) => (
        <React.Fragment key={a}>
          <Fila x={138} y={pc.y + 180 + i * 92} w={804} h={78} izq={a} der={b} colorDer={i > 1 ? C.verde : C.cian} at={at} out={S4} />
          <Seleccion x={138} y={pc.y + 180 + i * 92} w={804} h={78} at={at} out={(l[i + 1]?.[2] ?? S4 + 0.1) - 0.1} color={i > 1 ? C.verde : C.cian} />
        </React.Fragment>
      ))}

      {/* ---------- la rueda de formatos ---------- */}
      <Rueda S4={S4} S5={S5} />

      {/* ---------- Limpiar ---------- */}
      <Limpiar S5={S5} S6={S6} />

      {/* ---------- el dibujo del principio, arreglado ---------- */}
      <Fila x={pc.x + 30} y={pc.y + 100} w={pc.w - 60} h={78} izq={<span style={{ color: C.ambar }}>dni.pdf</span>} der={<span style={{ color: C.verde }}>→ dni.docx</span>} at={S6 + 0.35} />
      <Sello x={890} y={580} tipo="ok" at={T.ordenador2} />
      <Flecha de={[540, 804]} a={[540, 900]} at={S6 + 0.4} out={T.manda - 0.05} />
      <Sello x={540} y={930} tipo="mal" size={64} at={T.nada + 0.35} out={T.manda - 0.05} />
      <Sello x={540} y={930} tipo="mal" size={64} at={T.sigue} />
      <Flecha de={[540, 804]} a={[540, 980]} at={T.manda} out={T.sigue - 0.05} color={C.cian} />
      <Paquete puntos={[[540, 830], [540, 960]]} at={T.manda + 0.15} dur={0.7} out={T.sube + 0.3} color={C.cian} texto="Filee" />
      <Servidores />
      <Escribe y={1290} size={50} lineas={[[{ w: "Filee", at: A("perderte"), color: C.cian }, { w: "convierte en tu ordenador", at: A("perderte") + 0.18 }]]} />
      <div style={{ position: "absolute", inset: 0, background: C.fondo, opacity: ease(t, END - 0.35, 0.33) }} />
    </Fondo>
  );
};

// Al final el servidor es un hueco: recuadro discontinuo gris, sin nada dentro
const Servidores: React.FC = () => {
  const { t } = useT();
  const out = T.manda - 0.05;
  return (
    <>
      <div style={{ position: "absolute", left: 190, top: 1010, width: 700, height: 210, boxSizing: "border-box", borderRadius: 22, border: `4px dashed ${C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: HAND, fontSize: 42, color: C.gris, opacity: vis(t, T.nada + 0.1) * (1 - ease(t, out, 0.2) + ease(t, T.sigue, 0.2)) }}>
        <Icono n="servidor" size={48} color={C.gris} />
        no recibe nada
      </div>
      <Persona x={540} y={1000} size={150} nombre="Luis" color={C.rosa} at={T.manda} out={T.sigue - 0.05} />
      <Texto x={540} y={1260} size={36} tipo="dato" ancla="centro" color={C.gris} at={T.sube} out={T.sigue - 0.05}>dni.jpg → cualquier web</Texto>
      <Sello x={835} y={1260} tipo="mal" size={48} at={T.web} out={T.sigue - 0.05} />
    </>
  );
};

const Cierre: React.FC = () => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: 60, top: 250, width: 960, textAlign: "center", fontFamily: HAND, color: C.blanco, lineHeight: 1.25 }}>
      <div style={{ fontSize: 64, opacity: ease(t, T.sigue, 0.18) }}>Sígueme en</div>
      <div style={{ fontSize: 92, opacity: ease(t, T.marca, 0.18) }}>noticiasde<span style={{ color: C.cian }}>.ia</span></div>
    </div>
  );
};

const Rueda: React.FC<{ S4: number; S5: number }> = ({ S4, S5 }) => {
  const { t } = useT();
  if (t < S4 - 0.1 || t > S5 + 0.4) return null;
  const fuera = vis(t, S4 + 0.1, S5);
  const elegido = ease(t, T.word, 0.2);
  // el archivo: entra por la izquierda, se queda en el centro y cae en DOCX
  const k1 = ease(t, T.arrastras, 0.75, Easing.inOut(Easing.cubic));
  const k2 = ease(t, A("sueltas") - 0.05, 0.45, Easing.inOut(Easing.cubic));
  const x = 240 + (CX - 240) * k1 + (DOCX[0] - CX) * k2;
  const y = 660 + (CY - 660) * k1 + (DOCX[1] - CY) * k2;
  const tecla = t > T.control && t < A("sueltas") + 0.1;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fuera }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {FORMATOS.map((f, i) => {
          const o = ease(t, T.rueda - 0.45 + i * 0.09, 0.2);
          const [tx, ty] = polar((R1 + R2) / 2, -90 + i * 60);
          const es = i === 1;
          return (
            <g key={f} opacity={o * (es ? 1 : 1 - 0.6 * elegido)}>
              <path d={sector(i)} fill={C.fila} stroke={es && t > T.word ? C.verde : C.linea} strokeWidth={es && t > T.word ? 5 : 2} />
              <text x={tx} y={ty + 13} textAnchor="middle" fontFamily="Ubuntu Mono" fontWeight={700} fontSize={40} fill={es && t > T.word ? C.verde : C.blanco}>{f}</text>
            </g>
          );
        })}
      </svg>
      {/* tecla Ctrl */}
      <div style={{ position: "absolute", left: 138, top: 1230 + (tecla ? 8 : 0), width: 210, height: 96, boxSizing: "border-box", borderRadius: 16, background: tecla ? C.cian : C.fila, border: `3px solid ${tecla ? C.cian : C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 44, color: tecla ? "#0A0A0A" : C.blanco }}>Ctrl</div>
      <Texto x={380} y={1282} size={38} color={C.gris} at={T.control + 0.1} out={A("sueltas") + 0.1}>pulsado</Texto>
      {/* archivo + cursor */}
      <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: 1 - ease(t, T.word, 0.15), background: C.hueco, border: `4px solid ${C.ambar}`, borderRadius: 10, padding: "0 18px", height: 64, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco }}>
        dni.pdf
        <svg width={52} height={60} viewBox="0 0 24 28" style={{ position: "absolute", right: -26, bottom: -38 }}><path d="M3 2l17 14.500h-8.500L7 24z" fill="#fff" stroke="#0A0A0A" strokeWidth={1.500} strokeLinejoin="round" /></svg>
      </div>
      {/* resultado */}
      <Fila x={420} y={1240} w={522} h={86} izq="dni.docx" der="en tu carpeta" at={T.listo - 0.1} />
      <Sello x={942} y={1240} tipo="ok" at={T.listo + 0.05} />
    </div>
  );
};

const Limpiar: React.FC<{ S5: number; S6: number }> = ({ S5, S6 }) => {
  const { t } = useT();
  const datos: [string, string, number][] = [
    ["correo", "ana@ejemplo.com", T.correos],
    ["teléfono", "600 000 000", T.telefonos],
    ["tarjeta", "0000 0000 0000", T.tarjetas],
  ];
  const boton = t > T.limpiar + 0.25;
  return (
    <>
      <Tarjeta x={138} y={600} w={804} h={560} nivel={2} titulo="foto.jpg" icono="foto" at={S5 + 0.15} out={S6} />
      {datos.map(([n, v, at], i) => {
        const y = 716 + i * 140;
        const k = ease(t, at + 0.05, 0.3, Easing.inOut(Easing.cubic));
        return (
          <React.Fragment key={n}>
            <Fila x={168} y={y} w={744} h={104} izq={n} der={<span style={{ color: C.blanco, opacity: k < 1 ? 1 : 0 }}>{v}</span>} at={S5 + 0.25 + i * 0.12} out={S6} />
            <div style={{ position: "absolute", right: 1080 - 900, top: y + 22, width: 310 * k, height: 60, borderRadius: 8, background: C.cian, opacity: vis(t, at, S6) }} />
            <Seleccion x={168} y={y} w={744} h={104} at={at - 0.1} out={(datos[i + 1]?.[2] ?? S6 + 0.05) - 0.15} color={C.cian} />
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 370, top: 1210, width: 340, height: 100, boxSizing: "border-box", borderRadius: 16, background: boton ? C.cian : C.fila, border: `3px solid ${boton ? C.cian : C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 46, color: boton ? "#0A0A0A" : C.blanco, opacity: vis(t, S5 + 0.4, S6) }}>Limpiar</div>
      <Seleccion x={370} y={1210} w={340} h={100} at={A("botón") - 0.1} out={T.correos - 0.15} color={C.cian} />
    </>
  );
};

export const FileePizarraPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const f = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  return (
    <Fondo>
      <EtiquetaPapel y={250}>¿Quieres pasarlo a PDF?</EtiquetaPapel>
      <Escribe y={400} size={92} lineas={[f("¿Adónde va")]} />
      <Escribe y={510} size={168} lineas={[f("tu DNI?", C.ambar)]} />
      <Tarjeta x={190} y={780} w={700} h={210} titulo="Tu ordenador" icono="ordenador" />
      <Fila x={220} y={880} w={640} h={78} izq={<span style={{ color: C.ambar }}>dni.jpg</span>} der="→ PDF" />
      <Flecha de={[540, 1004]} a={[540, 1176]} color={C.rojo} grosor={7} />
      <Tarjeta x={190} y={1190} w={700} h={210} titulo="Servidor" icono="servidor" borde={C.rojo} />
      <Fila x={220} y={1290} w={640} h={78} izq="de quién es" der="?" colorDer={C.rojo} />
      <Seleccion x={220} y={1290} w={640} h={78} color={C.rojo} />
    </Fondo>
  );
};
