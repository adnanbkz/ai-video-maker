// Reel 2026-12-24 "Ese Echo Dot del cajón puede contestarte con Claude" (proyecto echo-dot-assist). Estilo kodekloud.
// Un solo esquema de arriba abajo: Ana → Echo Dot → (Amazon | Home Assistant) → Claude. El hueco de Amazon se
// convierte en Home Assistant: esa es la idea del vídeo.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { Timing, ease, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, MONO, Marca, P, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import { LOGOS } from "./logos";
import timingJson from "./timing.json";

const timing = timingJson as Timing;
const W = timing.words;
export const DURATION = timing.duration;
const T = (i: number) => W[i].start;
const E = (i: number) => W[i].end;

// Colores con significado (fijos todo el vídeo): violeta = Ana, cian = lo local (Home Assistant, echo-dot-assist),
// naranja = Claude, rojo = Amazon fallando, verde = funciona, ámbar = aviso y selección.

const Logo: React.FC<{ n: string; size: number; color: string }> = ({ n, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flex: "none" }}>
    <path d={LOGOS[n]} fill={color} />
  </svg>
);

// Echo Dot dibujado plano: cilindro con el anillo de luz arriba
const EchoDibujo: React.FC<{ cx: number; cy: number; w: number; anillo: string; op?: number }> = ({ cx, cy, w, anillo, op = 1 }) => {
  const h = w * 0.62;
  return (
    <svg width={w} height={h} viewBox="0 0 200 124" style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, opacity: op }}>
      <path d="M12 44 L12 84 A88 30 0 0 0 188 84 L188 44 Z" fill="#1C1C20" stroke="#55555A" strokeWidth={2.5} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${30 + i * 23} ${70 + Math.abs(i - 3) * -2} v18`} stroke="#2E2E34" strokeWidth={6} strokeLinecap="round" />
      ))}
      <ellipse cx={100} cy={44} rx={88} ry={30} fill="#26262B" stroke="#55555A" strokeWidth={2.5} />
      <ellipse cx={100} cy={44} rx={82} ry={26} fill="none" stroke={anillo} strokeWidth={6} />
      {[[-34, -6], [34, -6], [-34, 8], [34, 8]].map(([dx, dy], i) => (
        <circle key={i} cx={100 + dx} cy={44 + dy} r={4} fill="#3A3A40" />
      ))}
    </svg>
  );
};

// Tarjeta de un servicio: logo + nombre + subtítulo
const Servicio: React.FC<{ y: number; logo: string; color: string; nombre: string; sub: string; op: number }> = ({ y, logo, color, nombre, sub, op }) => (
  <div style={{ position: "absolute", left: 360, top: y, height: 150, display: "flex", alignItems: "center", gap: 28, opacity: op }}>
    <Logo n={logo} size={72} color={color} />
    <div>
      <div style={{ fontFamily: HAND, fontSize: 46, lineHeight: 1.1, color }}>{nombre}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, lineHeight: 1.3, color: C.gris }}>{sub}</div>
    </div>
  </div>
);

// Fila dentro de la tarjeta del Echo, con su sello
const FilaEcho: React.FC<{ y: number; at: number; texto: string; ok: boolean; tachada?: number }> = ({ y, at, texto, ok, tachada = 0 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: 360, top: y, width: 630, height: 58, boxSizing: "border-box", borderRadius: 12, background: C.fila, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: vis(t, at) }}>
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: ok ? C.blanco : C.rojo, textDecoration: tachada > 0.5 ? "line-through" : "none" }}>{texto}</span>
      <svg width={38} height={38} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="12" fill={ok ? C.verde : C.rojo} />
        <path d={ok ? "M6.5 12.5l3.7 3.7 7.3-8" : "M7.5 7.5l9 9M16.5 7.5l-9 9"} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const fijo = (s: string, at: number, color?: string): Palabra[] => s.split(" ").map((w) => ({ w, at, color }));

export const EchoDotReel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---- momentos clave ----
  const S2 = T(20); // el caso de Ana
  const S3 = T(41); // lo fácil
  const S4 = T(56); // el truco
  const GH_OUT = T(69); // fuera la captura de GitHub, el Echo se abre
  const HA = T(88); // el hueco de Amazon pasa a ser Home Assistant
  const S5 = T(110); // el pero
  const S6 = T(132); // resumen
  const VERDE = T(109); // recorrido entero en verde
  const FIN = E(167);
  const fade = 1 - ease(t, FIN + 0.7, 0.5);

  // ---- geometría que se mueve ----
  const abierto = t >= GH_OUT ? tramo(t, GH_OUT, 0, 1) : 0; // la tarjeta del Echo enseña sus filas
  const echoH = 190 + 210 * abierto;
  const echoBot = 540 + echoH;
  const s2y = echoBot + 70;
  const s3y = s2y + 210;

  // El dibujo grande del gancho viaja hasta el icono de la tarjeta
  const k = t < S2 ? 0 : tramo(t, S2, 0, 1);
  const ecx = 540 + (440 - 540) * k;
  const ecy = 930 + (635 - 930) * k;
  const ew = 700 + (150 - 700) * k;
  const anillo = t < T(11) ? C.cian : t < S2 ? C.naranja : t < T(106) ? C.cian : C.naranja;

  // Visibilidad de los huecos
  const opSlots = 1 - ease(t, S4 + 0.1, 0.2) + ease(t, HA - 0.2, 0.2); // se apartan durante la captura
  const slot2In = T(28);
  const slot3In = T(46);
  const esHA = t >= HA;
  const borde2 = !esHA && t > T(40) ? C.rojo : esHA && t > VERDE ? C.verde : esHA ? C.cian : undefined;
  const borde3 = t > VERDE ? C.verde : undefined;
  const flechaColor = t > VERDE ? C.verde : undefined;

  // Puntos del recorrido
  const pAna: P = [230, 630];
  const pEcho: P = [675, 640];
  const pS2: P = [675, s2y + 75];
  const pS3: P = [675, s3y + 75];
  const ruta = (desde: P[], at: number, dur: number, texto?: string, color = C.violeta, out?: number) => <Paquete puntos={desde} at={at} dur={dur} texto={texto} color={color} out={out} />;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Fondo>
        <Audio src={staticFile("mix/echo-dot-claude.wav")} />
        <Marca />

        {/* ===== 1. Gancho ===== */}
        <Escribe
          y={250}
          size={72}
          out={S2 - 0.15}
          lineas={[
            [{ w: "Tu", at: 0 }, { w: "Echo", at: 0 }, { w: "Dot", at: 0 }, { w: "del", at: T(5) }, { w: "cajón", at: T(7) }],
            [{ w: "contesta", at: T(9) }, { w: "con", at: T(10) }, { w: "Claude", at: T(11), color: C.naranja }],
          ]}
        />
        <Seleccion x={170} y={700} w={740} h={460} at={T(8)} out={T(19) - 0.1} r={30} />
        <Tarjeta x={290} y={1230} w={500} h={130} at={T(13)} out={S2 - 0.1}>
          <div style={{ position: "absolute", left: 36, top: 0, height: 130, display: "flex", alignItems: "center", gap: 24 }}>
            <Logo n="amazon" size={60} color={C.gris} />
            <span style={{ fontFamily: HAND, fontSize: 46, color: C.gris }}>Amazon</span>
          </div>
        </Tarjeta>
        <Sello x={760} y={1240} tipo="mal" size={72} at={T(19)} out={S2 - 0.1} />

        {/* ===== Esquema fijo: Ana, Echo, huecos ===== */}
        <Persona x={170} y={555} size={110} nombre="Ana" at={S2} />
        <Flecha de={[245, 625]} a={[318, 625]} at={T(28) - 0.1} color={flechaColor} />

        {/* Tarjeta del Echo (el dibujo grande se mete en ella) */}
        <Tarjeta x={330} y={540} w={690} h={echoH} at={S2 + 0.2} borde={t > VERDE ? C.verde : undefined}>
          <div style={{ position: "absolute", left: 200, top: 36, fontFamily: HAND, fontSize: 44, lineHeight: 1.1, color: C.blanco, opacity: ease(t, T(23), 0.2) }}>Echo Dot 2</div>
          <div style={{ position: "absolute", left: 200, top: 98, fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.gris, opacity: ease(t, T(26), 0.2) }}>
            2016 · <span style={{ color: t > S6 ? C.ambar : C.gris }}>RS03QR</span>
          </div>
        </Tarjeta>
        <EchoDibujo cx={ecx} cy={ecy} w={ew} anillo={anillo} />

        {/* Filas que aparecen al abrir el Echo */}
        {t >= GH_OUT ? (
          <>
            <FilaEcho y={740} at={T(73)} texto="micrófonos" ok />
            <FilaEcho y={810} at={T(80)} texto="palabra «Alexa»" ok />
            <FilaEcho y={880} at={T(84)} texto="asistente Alexa" ok={false} tachada={t > T(84) + 0.3 ? 1 : 0} />
          </>
        ) : null}

        {/* Hueco 2: Amazon → Home Assistant */}
        <div style={{ opacity: opSlots }}>
          <Flecha de={[675, echoBot + 10]} a={[675, s2y - 12]} at={slot2In} color={flechaColor} />
          <Tarjeta x={330} y={s2y} w={690} h={150} at={slot2In} borde={borde2}>
            {null}
          </Tarjeta>
          <Servicio y={s2y} logo="amazon" color={C.blanco} nombre="Alexa" sub="nube de Amazon" op={vis(t, slot2In, HA - 0.1)} />
          <Servicio y={s2y} logo="homeassistant" color={C.cian} nombre="Home Assistant" sub="en tu casa" op={vis(t, HA)} />
        </div>
        <Sello x={980} y={s2y + 20} tipo="mal" size={60} at={T(40)} out={S4} />

        {/* Hueco 3: Claude */}
        <div style={{ opacity: opSlots }}>
          <Flecha de={[675, s2y + 160]} a={[675, s3y - 12]} at={slot3In} color={flechaColor} />
          <Tarjeta x={330} y={s3y} w={690} h={150} at={slot3In} borde={borde3}>
            {null}
          </Tarjeta>
          <Servicio y={s3y} logo="claude" color={C.naranja} nombre="Claude" sub={t < HA ? "como skill" : "API de Anthropic"} op={vis(t, slot3In)} />
        </div>

        {/* La casa: Ana, Echo y Home Assistant dentro */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, T(92)) }}>
          <rect x={50} y={505} width={990} height={s2y + 150 + 22 - 505} rx={30} fill="none" stroke={C.cian} strokeWidth={3} strokeDasharray="14 12" opacity={0.7} />
        </svg>
        <Texto x={80} y={s2y + 120} size={40} color={C.cian} at={T(92)}>
          tu casa
        </Texto>

        {/* ===== 2. El caso de Ana ===== */}
        <Escribe y={300} size={66} out={S3 - 0.15} lineas={[[{ w: "Ana", at: S2, color: C.violeta }, { w: "pregunta", at: T(28) }, { w: "algo", at: T(29) }, { w: "raro", at: T(32) }]]} />
        <Seleccion x={110} y={550} w={120} h={170} at={S2 + 0.1} out={T(23) - 0.1} />
        <Seleccion x={330} y={540} w={690} h={190} at={T(23)} out={T(28) - 0.1} r={22} />
        {ruta([pAna, pEcho, pS2], T(28), 1.0, "¿…?")}
        <Seleccion x={330} y={800} w={690} h={150} at={T(34)} out={T(37) - 0.1} r={22} />
        {ruta([pS2, pEcho, pAna], T(37), 0.9, "No te he entendido", C.rojo, S3 - 0.1)}

        {/* ===== 3. Lo fácil: una skill ===== */}
        <Escribe y={300} size={66} out={S4 - 0.15} lineas={[[{ w: "Lo", at: S3 }, { w: "fácil:", at: T(42) }, { w: "una", at: T(45) }, { w: "skill", at: T(46), color: C.ambar }]]} />
        <Seleccion x={330} y={1010} w={690} h={150} at={T(46)} out={T(49) - 0.1} r={22} />
        {ruta([pAna, pEcho, pS2, pS3], T(50), 1.4, "tu voz")}
        <Texto x={540} y={1470} ancla="centro" size={50} color={C.rojo} at={T(53)} out={S4}>
          tu voz pasa por Amazon
        </Texto>

        {/* ===== 4. El truco: echo-dot-assist ===== */}
        <Escribe y={300} size={66} out={HA - 0.15} lineas={[[{ w: "El", at: S4 }, { w: "truco:", at: T(57) }, { w: "echo-dot-assist", at: T(66), color: C.cian }]]} />
        <Tarjeta x={80} y={800} w={920} h={454} at={T(61)} out={GH_OUT}>
          <Img src={staticFile("echodot/github.png")} style={{ position: "absolute", left: 12, top: 12, width: 896, borderRadius: 12 }} />
        </Tarjeta>
        <Seleccion x={80} y={800} w={920} h={454} at={T(66)} out={GH_OUT - 0.1} r={26} color={C.cian} />
        <Texto x={540} y={1340} ancla="centro" tipo="dato" size={40} color={C.gris} at={T(62)} out={GH_OUT}>
          código abierto · MIT · 3,2k estrellas
        </Texto>
        <Seleccion x={360} y={740} w={630} h={58} at={T(73)} out={T(79) - 0.1} r={14} />
        <Seleccion x={360} y={810} w={630} h={58} at={T(79)} out={T(83) - 0.1} r={14} />
        <Seleccion x={360} y={880} w={630} h={58} at={T(83)} out={HA - 0.2} r={14} color={C.rojo} />

        <Escribe y={300} size={66} out={T(104) - 0.15} lineas={[[{ w: "habla", at: HA }, { w: "con", at: T(89) }, { w: "Home", at: T(90), color: C.cian }, { w: "Assistant", at: T(91), color: C.cian }]]} />
        <Seleccion x={330} y={s2y} w={690} h={150} at={T(90)} out={T(98) - 0.1} r={22} color={C.cian} />
        <Texto x={540} y={1470} ancla="centro" size={46} color={C.gris} at={T(92)} out={S5 - 0.1}>
          Amazon: bloqueado
        </Texto>
        {ruta([pEcho, pS2, pS3], T(98), 1.1, "pregunta", C.cian)}
        <Seleccion x={330} y={s3y} w={690} h={150} at={T(102)} out={T(104) - 0.1} r={22} color={C.naranja} />

        <Escribe
          y={300}
          size={66}
          out={S5 - 0.15}
          lineas={[[{ w: "«Alexa»", at: T(106), color: C.violeta }, { w: "→", at: T(108) }, { w: "Claude", at: T(109), color: C.naranja }]]}
        />
        {ruta([pAna, pEcho], T(105), 0.5, "«Alexa»", C.violeta)}
        {ruta([pEcho, pS2, pS3], T(106) + 0.55, 0.8, undefined, C.cian)}
        {ruta([pS3, pS2, pEcho, pAna], T(108), 1.0, "Soy Claude", C.naranja, S5 - 0.1)}

        {/* ===== 5. El pero ===== */}
        <Escribe y={300} size={66} out={S6 - 0.15} lineas={[[{ w: "Eso", at: S5 }, { w: "sí:", at: T(111) }]]} />
        <Tarjeta x={130} y={1405} w={820} h={150} at={T(113)} out={S6 - 0.1} borde={C.ambar}>
          <div style={{ position: "absolute", left: 32, top: 26, fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.blanco, opacity: ease(t, T(116), 0.2) }}>
            desbloqueo: PC con Linux
          </div>
          <div style={{ position: "absolute", left: 32, top: 84, fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.ambar, opacity: ease(t, T(121), 0.2) }}>
            riesgo: queda inservible
          </div>
        </Tarjeta>

        {/* ===== 6. Resumen ===== */}
        <Escribe y={300} size={66} lineas={[[{ w: "Mira", at: S6 }, { w: "debajo", at: T(133) }, { w: "de", at: T(134) }, { w: "tu", at: T(135) }, { w: "Echo", at: T(136) }]]} />
        <Seleccion x={650} y={636} w={116} h={44} at={T(137)} out={T(147) - 0.1} r={10} />
        <Texto x={540} y={1470} ancla="centro" tipo="dato" size={50} color={C.verde} at={T(147)}>
          Dot 2 → USB, sin abrirlo
        </Texto>
        <Sello x={180} y={1470} tipo="ok" size={56} at={T(153)} />
        {/* precarga de la fuente de rotulador */}
        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: HAND, opacity: 0 }}>.</div>
      </Fondo>
    </AbsoluteFill>
  );
};

// Portada: etiqueta de papel + pregunta + el esquema resumido
export const EchoDotPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.blanco, color: "#111", fontFamily: HAND, fontSize: 58, lineHeight: 1, padding: "20px 34px", borderRadius: 8, transform: "rotate(-2.5deg)" }}>Tu Echo Dot viejo</div>
      </div>
      <Escribe y={350} size={100} lineas={[fijo("ahora contesta", -5), fijo("con Claude", -5, C.naranja)]} />
      <EchoDibujo cx={540} cy={930} w={620} anillo={C.naranja} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
        <Logo n="homeassistant" size={90} color={C.cian} />
        <span style={{ fontFamily: HAND, fontSize: 70, color: C.gris }}>→</span>
        <Logo n="claude" size={90} color={C.naranja} />
      </div>
      <Texto x={540} y={1420} ancla="centro" size={52} color={C.gris}>
        sin pasar por Amazon
      </Texto>
    </Fondo>
  );
};
