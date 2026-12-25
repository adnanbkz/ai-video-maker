// "Examen de AWS: 99 de 100 y no sirve" · estilo kodekloud, variante examen · voz de Adnan (guion 10 del lote de 30)
// Un solo dibujo: las 100 fotos de siempre y las 100 nuevas. Se encogen para dejar sitio a las opciones A, B y C,
// se abren para explicar el sobreajuste y al final se juntan en la gráfica que dice cuándo parar.
// Colores: naranja = la fruta, verde = acierto o bien, rojo = fallo o mal. Todo lo demás, blanco y gris.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, CuentaAtras, Escribe, Flecha, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);
const CUENTA = timing.contador.inicio; // 3 segundos para pensar, después de las opciones

const ESTA = A("esta");
const NO = A("no", 0);
const VICENT = A("visent|vicent");
const USA = A("usa");
const COOP = A("cooperativa");
const SEPARAR = A("separar");
const MALAS = A("malas");
const LOS = A("los");
const FOTOS1 = A("fotos", 1);
const APRENDIO = A("aprendio");
const CON2 = A("con", 2);
const NUEVAS = A("nuevas", 0);
const SETENTA = A("70|setenta");
const EXAMEN = A("examen");
const COMO = A("como");
const OP = [A("a", 0), A("b"), A("c", 0)];
const LAC = A("la", 1);
const OTRAS = A("otras");
const EMPUJAN = A("empujan");
const MEMO = A("memorizar");
const ESO = A("eso");
const SOBRE = A("sobreajuste");
const SABE = A("sabe");
const RESP = A("respuestas");
const PERO = A("pero");
const ENTENDIDO = A("entendido");
const NAR2 = A("naranjas", 1);
const SEPARA = A("separa"); // la voz dice "Se para"
const EMPIEZA = A("empieza");
const EMPEORAR = A("empeorar");
const ACERTADO = A("la", 3); // "¿La has acertado?"
const CTA = A("sigueme");
const REPASO = A("perderte");

const L = 78, W = 924, R = L + W;
const W2 = 450, X2 = R - W2; // las dos columnas: fotos de siempre y fotos nuevas
const T1 = VICENT - 0.3, T2 = LOS - 0.12, T3 = EXAMEN - 0.2, T4 = ESO - 0.2, T5 = SEPARA - 0.2; // cambios de forma

const pal = (w: React.ReactNode, at: number, color?: string): Palabra => ({ w: w as string, at, color });
const Mono: React.FC<{ children: React.ReactNode; size?: number | string; color?: string }> = ({ children, size = 36, color }) => (
  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, color, whiteSpace: "nowrap" }}>{children}</span>
);
const cifra = (n: number) => <Mono size="1.12em">{n}</Mono>; // las cifras, nunca a rotulador
// Un valor que va pasando por varios estados: [cuándo, valor, duración]
const pasa = (t: number, ini: number, ...e: [number, number, number?][]) => {
  let v = ini, prev = ini;
  for (const [at, x, d = 0.45] of e) { v += tramo(t, at, 0, x - prev, d); prev = x; }
  return v;
};

// Qué fotos falla: 1 de las de siempre y 30 de las nuevas, repartidas al azar pero siempre las mismas
const FALLA1 = new Set([67]);
const FALLA2 = (() => {
  const v = Array.from({ length: 100 }, (_, i) => i);
  let s = 7;
  for (let i = 99; i > 0; i--) { s = (s * 48271) % 2147483647; const j = Math.floor((s / 2147483647) * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return new Set(v.slice(0, 30));
})();

// 100 puntos exactos, 10 × 10. `hechas` = cuántas ha contestado ya
const Puntos: React.FC<{ x: number; y: number; p: number; falla: Set<number>; hechas?: number; o?: number }> = ({ x, y, p, falla, hechas = 100, o = 1 }) => (
  <svg width={p * 10} height={p * 10} style={{ position: "absolute", left: x, top: y, opacity: o }}>
    {Array.from({ length: 100 }, (_, i) => (
      <circle key={i} cx={((i % 10) + 0.5) * p} cy={(Math.floor(i / 10) + 0.5) * p} r={p * 0.36} fill={i >= hechas ? C.linea : falla.has(i) ? C.rojo : C.verde} />
    ))}
  </svg>
);

// Foto de una naranja. 0 sana, 1 mala, 2 con hoja, 3 cortada, 4 pequeñas
const Foto: React.FC<{ s: number; tipo: number; x?: number; y?: number; o?: number }> = ({ s, tipo, x, y, o = 1 }) => (
  <div style={{ position: x === undefined ? "relative" : "absolute", left: x, top: y, width: s, height: s, flexShrink: 0, boxSizing: "border-box", borderRadius: s * 0.12, background: C.fila, border: `${Math.max(3, s * 0.03)}px solid ${C.blanco}`, overflow: "hidden", opacity: o }}>
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      {tipo === 4 ? (
        <>{[[33, 40, 21], [68, 58, 24]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill={C.naranja} />)}</>
      ) : tipo === 3 ? (
        <>
          <circle cx={50} cy={50} r={36} fill={C.naranja} />
          <circle cx={50} cy={50} r={28} fill="none" stroke={C.blanco} strokeWidth={4} />
          {[0, 60, 120].map((g) => <line key={g} x1={50} y1={22} x2={50} y2={78} stroke={C.blanco} strokeWidth={4} transform={`rotate(${g} 50 50)`} />)}
        </>
      ) : (
        <>
          <circle cx={50} cy={tipo === 2 ? 57 : 52} r={tipo === 2 ? 31 : 35} fill={C.naranja} />
          {tipo === 2 ? <path d="M50 28 C52 12 70 8 84 12 C80 28 66 34 50 28 Z" fill={C.gris} /> : <circle cx={50} cy={28} r={4} fill={C.fila} />}
          {tipo === 1 ? <><path d="M34 46 C42 38 58 40 64 50 C72 60 62 78 48 76 C34 74 26 56 34 46 Z" fill={C.flecha} /><circle cx={45} cy={56} r={4} fill={C.blanco} /><circle cx={56} cy={62} r={5} fill={C.blanco} /><circle cx={44} cy={67} r={3} fill={C.blanco} /></> : null}
        </>
      )}
    </svg>
  </div>
);

// Foto que pasa por la IA y cae en su caja
const Viaja: React.FC<{ tipo: number; de: [number, number]; ia: number; a: [number, number]; at: number; out: number }> = ({ tipo, de, ia, a, at, out }) => {
  const { t } = useT();
  const e = Easing.inOut(Easing.cubic);
  const k1 = ease(t, at, 0.28, e), k2 = ease(t, at + 0.3, 0.3, e);
  const s = tramo(t, at, 140, 84, 0.28); // sale del tamaño de la foto y encoge al entrar en la IA
  const x = de[0] + (ia - de[0]) * k1 + (a[0] - ia) * k2;
  const y = de[1] + (a[1] - de[1]) * k2;
  return t < at ? null : <Foto s={s} tipo={tipo} x={x - s / 2} y={y - s / 2} o={vis(t, -1, out)} />;
};

// ---------- gráfica ----------
const OX = 140, OY = 1086, PX = 460, FX = 770, PY = 730, Y99 = 612, Y70 = 850;
const CURVA_1A = `M${OX} 1040 C240 850 330 730 ${PX} 682`, CURVA_1B = `M${PX} 682 C560 645 670 ${Y99} ${FX} ${Y99}`;
const CURVA_2A = `M${OX} 1060 C230 880 330 ${PY} ${PX} ${PY}`, CURVA_2B = `M${PX} ${PY} C570 ${PY} 680 790 ${FX} ${Y70}`;
const bez = (u: number, a: number, b: number, c: number, d: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
const Trazo: React.FC<{ d: string; k: number; color: string }> = ({ d, k, color }) =>
  k > 0 ? <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - k} /> : null;

export const ExamenNaranjas: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Tarjeta 1: las fotos de siempre. Grande → centrada → columna → compacta → estirada → gráfica
  const g1 = {
    x: pasa(t, 190, [T1, 315], [T2, L]),
    y: pasa(t, 770, [T1, 820], [T3, 490]),
    w: pasa(t, 700, [T1, W2], [T5, W]),
    h: pasa(t, 700, [T1, 620], [T3, 230], [T4, 700]),
  };
  const g2 = { y: pasa(t, 820, [T3, 490]), h: pasa(t, 620, [T3, 230], [T4, 700]) };
  const p = pasa(t, 64, [T1, 39], [T3, 17]);
  const gy = pasa(t, 800, [T1, 898], [T3, 520]); // arriba de los puntos

  // Las cifras viajan con su tarjeta y acaban en la punta de su curva
  const n1 = { x: pasa(t, 690, [T1 + 0.09, 345, 0.01], [T2, 108], [T3 + 0.12, 302, 0.01], [T5, FX + 26, 0.55]), y: pasa(t, 610, [T1 + 0.09, 1364, 0.01], [T3 + 0.12, 655, 0.01], [T5, Y99, 0.55]), s: pasa(t, 150, [T1 + 0.09, 104, 0.01], [T3 + 0.12, 88, 0.01]) };
  const n2 = { x: pasa(t, X2 + 30, [T3 + 0.12, X2 + 224, 0.01], [T5, FX + 26, 0.55]), y: pasa(t, 1364, [T3 + 0.12, 655, 0.01], [T5, Y70, 0.55]), s: pasa(t, 104, [T3 + 0.12, 88, 0.01]) };
  const hechas = Math.round(100 * ease(t, CON2 + 0.2, SETENTA - CON2, Easing.linear));

  // Camino de la foto
  const s0 = pasa(t, 180, [T1, 140]);
  const fx = pasa(t, 110, [T1, 300]), ix = pasa(t, 410, [T1, 530]), is = pasa(t, 180, [T1, 170]);
  const YF = 615; // eje del camino
  const camino = (1 - 0.68 * ease(t, T2, 0.3)) * vis(t, -1, T3 - 0.1);
  const v1 = SEPARAR - 0.25, v2 = MALAS - 0.5;

  // k: 0 = opciones abiertas, 1 = plegadas
  const k = tramo(t, T4, 0, 1, 0.45);
  const mez = (a: number, b: number) => a + (b - a) * k;
  const oy = (i: number) => mez(756 + 248 * i, 1236 + 88 * i), oh = mez(228, 74);

  const chuleta = vis(t, T4 + 0.25, T5 - 0.12);
  const graf = ease(t, T5 + 0.03, 0.2);
  const ka = ease(t, SEPARA, EMPIEZA - SEPARA, Easing.linear), kb = ease(t, EMPIEZA, 0.65, Easing.linear);
  const u = ease(t, REPASO - 0.1, 0.9, Easing.inOut(Easing.cubic));

  return (
    <Fondo>
      <Audio src={staticFile("mix/examen-aws-naranjas.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={72} out={VICENT - 0.24} lineas={[
        [pal(cifra(99), -1, C.verde), pal("aciertos", A("aciertos")), pal("de", A("de", 0)), pal(cifra(100), A("100"))],
        [pal("y", A("y", 0)), pal("esta", ESTA), pal("IA", A("ia", 0)), pal("no", NO, C.rojo), pal("sirve", A("sirve"), C.rojo)],
      ]} />
      <Escribe y={270} size={66} out={LOS - 0.24} lineas={[
        [pal("Vicent", VICENT), pal("la", A("la", 0)), pal("usa", USA)],
        [pal("en", A("en", 0)), pal("su", A("su")), pal("cooperativa", COOP)],
      ]} />
      <Escribe y={270} size={66} out={CON2 - 0.24} lineas={[
        [pal(cifra(99), LOS, C.verde), pal("con", A("con", 0)), pal("las", A("las", 1)), pal("fotos", FOTOS1)],
        [pal("con", A("con", 1)), pal("las", A("las", 2)), pal("que", A("que")), pal("aprendió", APRENDIO)],
      ]} />
      <Escribe y={300} size={70} out={EXAMEN - 0.24} lineas={[[pal("Con", CON2), pal("fotos", A("fotos", 2)), pal("nuevas,", NUEVAS), pal(cifra(70), SETENTA, C.rojo)]]} />
      <Escribe y={270} size={70} out={CUENTA - 0.3} lineas={[
        [pal("Examen", EXAMEN), pal("de", A("de", 1)), pal("AWS:", A("uws|aws"))],
        [pal("¿cómo", COMO), pal("lo", A("lo", 0)), pal("arreglas?", A("arreglas"))],
      ]} />
      <Escribe y={300} size={84} out={EMPUJAN - 0.24} lineas={[[pal("Es", LAC - 0.05), pal("la", LAC), pal("C", A("c", 1), C.verde)]]} />
      <Escribe y={270} size={66} out={ESO - 0.24} lineas={[
        [pal("A", EMPUJAN - 0.05), pal("y", EMPUJAN - 0.05), pal("B", EMPUJAN), pal("la", EMPUJAN + 0.1), pal("empujan", EMPUJAN + 0.1)],
        [pal("a", A("a", 1)), pal("memorizar", MEMO, C.rojo), pal("más", MEMO + 0.15, C.rojo)],
      ]} />
      <Escribe y={256} size={76} out={SEPARA - 0.24} lineas={[[pal("Eso", ESO), pal("es", A("es")), pal("el", A("el", 1))], [pal("sobreajuste", SOBRE, C.rojo)]]} />
      <Escribe y={270} size={66} out={ACERTADO - 0.24} lineas={[
        [pal("Se", SEPARA), pal("para", SEPARA + 0.12, C.verde), pal("justo", A("justo")), pal("cuando", A("cuando"))],
        [pal("empieza", EMPIEZA), pal("a", A("a", 2)), pal("empeorar", EMPEORAR, C.rojo)],
      ]} />
      <Escribe y={300} size={70} out={CTA - 0.24} lineas={[[pal("¿La", ACERTADO), pal("has", A("has")), pal("acertado?", A("acertado"))]]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 1))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      <CuentaAtras at={CUENTA} />

      {/* El camino: foto → IA → buenas o malas */}
      <div style={{ opacity: camino }}>
        <Persona x={160} y={520} nombre="Vicent" color={C.blanco} at={VICENT - 0.02} size={126} />
        <Foto s={s0} tipo={t < v1 + 0.15 ? 0 : t < v2 + 0.05 ? 1 : 2} x={fx} y={YF - s0 / 2} />
        <Flecha de={[fx + s0 + 14, YF]} a={[ix - 14, YF]} />
        <Flecha de={[600, YF]} a={[650, YF]} out={T1 - 0.1} />
        {["buenas", "malas"].map((s, i) => (
          <React.Fragment key={s}>
            <Flecha de={[ix + is + 12, YF + (i ? 24 : -24)]} a={[758, YF + (i ? 72 : -72)]} at={SEPARAR - 0.25} />
            <Tarjeta x={770} y={i ? 625 : 481} w={232} h={124} nivel={2} at={SEPARAR - 0.3}>
              <div style={{ position: "absolute", left: 14, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: HAND, fontSize: 30, lineHeight: 1, color: C.blanco }}>{s}</div>
            </Tarjeta>
          </React.Fragment>
        ))}
        <Viaja tipo={0} de={[fx + s0 / 2, YF]} ia={ix + is / 2} a={[946, 543]} at={v1} out={1e9} />
        <Viaja tipo={1} de={[fx + s0 / 2, YF]} ia={ix + is / 2} a={[946, 687]} at={v2} out={1e9} />
        <Tarjeta x={ix} y={YF - is / 2} w={is} h={is} nivel={2} borde={t >= NO && t < T1 ? C.rojo : undefined}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 84, lineHeight: 1, color: C.blanco }}>IA</div>
        </Tarjeta>
        <Sello x={586} y={532} tipo="mal" size={58} at={NO} out={T1} />
      </div>

      {/* Fotos nuevas: primero el hueco, luego sus 100 puntos */}
      <div style={{ position: "absolute", left: X2, top: 820, width: W2, height: 620, boxSizing: "border-box", borderRadius: 22, border: `3px dashed ${C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 110, color: C.gris, opacity: vis(t, T2 + 0.4, CON2 - 0.1) }}>?</div>
      <Tarjeta x={X2} y={g2.y} w={W2} h={g2.h} at={CON2 - 0.1} out={T5 + 0.45} />
      <Puntos x={X2 + 30} y={gy} p={p} falla={FALLA2} hechas={hechas} o={vis(t, CON2 - 0.1, T5 + 0.45)} />
      <Texto x={X2 + 30} y={860} size={38} at={CON2} out={T3 - 0.05}>fotos nuevas</Texto>

      {/* Fotos de siempre */}
      <Tarjeta x={g1.x} y={g1.y} w={g1.w} h={g1.h} />
      <Puntos x={g1.x + 30} y={gy} p={p} falla={FALLA1} o={vis(t, -1, T5 - 0.14)} />
      <Texto x={g1.x + 30} y={860} size={38} color={C.gris} at={T1 + 0.3} out={T2 - 0.1}>cada punto, 1 foto</Texto>
      <Texto x={g1.x + 30} y={860} size={38} at={T2 + 0.2} out={T3 - 0.05}>fotos de siempre</Texto>

      {/* Rótulos de las tarjetas compactas */}
      {[["de siempre", L], ["nuevas", X2]].map(([s, x]) => (
        <div key={s} style={{ position: "absolute", left: (x as number) + 224, top: 516, fontFamily: HAND, fontSize: 36, lineHeight: "42px", whiteSpace: "nowrap", color: C.blanco, opacity: vis(t, T3 + 0.25, T5 - 0.08) }}>fotos<br />{s}</div>
      ))}

      {/* 99 y 70 */}
      {[[n1, 99, -1, C.verde], [n2, 70, SETENTA, C.rojo]].map(([n, v, at, color]: any) => (
        <div key={v} style={{ position: "absolute", left: n.x, top: n.y, transform: "translateY(-50%)", lineHeight: 1, whiteSpace: "nowrap", opacity: vis(t, at) * (vis(t, -1, T3 - 0.1) + vis(t, T3 + 0.28)) * (v === 99 ? vis(t, -1, T1 - 0.12) + vis(t, T1 + 0.4) : 1) }}>
          <Mono size={n.s} color={v === 99 && t >= T5 + 0.2 ? C.gris : color}>{v}</Mono>
          <span style={{ opacity: t < T3 + 0.12 ? 1 : 0 }}><Mono size={40} color={C.gris}> de 100</Mono></span>
        </div>
      ))}

      {/* Sobreajuste: a la izquierda se sabe la lista; a la derecha llega una que no está */}
      <div style={{ opacity: chuleta }}>
        {[0, 1, 3].map((tipo, i) => (
          <React.Fragment key={i}>
            <Foto s={122} tipo={tipo} x={L + 30} y={752 + i * 142} o={vis(t, T4 + 0.2 + i * 0.12)} />
            <Flecha de={[L + 168, 813 + i * 142]} a={[L + 228, 813 + i * 142]} at={T4 + 0.24 + i * 0.12} />
            <Texto x={L + 250} y={813 + i * 142} size={42} tipo="dato" at={RESP - 0.2 + i * 0.13}>{["buena", "mala", "buena"][i]}</Texto>
            <Sello x={L + 400} y={813 + i * 142} tipo="ok" size={42} at={RESP - 0.1 + i * 0.13} />
          </React.Fragment>
        ))}
        <Foto s={230} tipo={2} x={X2 + 110} y={752} />
        <Flecha de={[X2 + 225, 998]} a={[X2 + 225, 1052]} at={PERO} />
        <Texto x={X2 + 225} y={1106} size={44} ancla="centro" color={C.rojo} at={ENTENDIDO - 0.1}>¿buena o mala?</Texto>
      </div>

      {/* Las dos tarjetas se juntan en la gráfica */}
      <div style={{ opacity: graf }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M${OX} 570 V${OY} H${FX + 20}`} fill="none" stroke={C.flecha} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <Trazo d={CURVA_1A} k={ka} color={C.gris} />
          <Trazo d={CURVA_1B} k={kb} color={C.gris} />
          <Trazo d={CURVA_2B} k={kb} color={C.rojo} />
          <Trazo d={CURVA_2A} k={ka} color={C.blanco} />
          {t >= EMPEORAR - 0.1 ? <line x1={PX} x2={PX} y1={OY} y2={OY - (OY - 600) * ease(t, EMPEORAR - 0.1, 0.3)} stroke={C.verde} strokeWidth={6} strokeLinecap="round" /> : null}
          <circle cx={PX} cy={PY} r={17} fill={C.verde} opacity={ease(t, EMPEORAR + 0.1, 0.2)} />
          {u > 0 ? <circle cx={bez(u, OX, 230, 330, PX)} cy={bez(u, 1060, 880, PY, PY)} r={17} fill={u < 1 ? C.blanco : C.verde} /> : null}
        </svg>
        <Texto x={L + 30} y={530} size={34} color={C.gris}>aciertos</Texto>
        <Texto x={L + 62} y={1138} size={34} color={C.gris}>más entrenamiento →</Texto>
        <Texto x={R - 30} y={1138} size={32} tipo="dato" ancla="der" color={C.gris} at={T5 + 0.42}>ejemplo</Texto>
        <Texto x={R - 30} y={548} size={34} ancla="der" color={C.gris} at={T5 + 0.42}>fotos de siempre</Texto>
        <Texto x={R - 30} y={926} size={34} ancla="der" at={T5 + 0.5}>fotos nuevas</Texto>
        <Texto x={PX - 22} y={1034} size={38} ancla="der" color={C.verde} at={EMPEORAR}>se para aquí</Texto>
      </div>

      {/* Las opciones A, B y C */}
      {["A", "B", "C"].map((letra, i) => {
        const y = oy(i), dicha = ease(t, OP[i], 0.2), buena = i === 2 && t >= LAC, mala = i < 2 && t >= EMPUJAN;
        const leida = i < 2 ? ease(t, OP[i + 1] - 0.15, 0.2) - ease(t, CUENTA - 0.2, 0.2) : 0;
        const apagada = leida * 0.65 + (i < 2 ? k * 0.5 : ease(t, OTRAS, 0.2) * 0.4 - ease(t, ACERTADO - 0.1, 0.2) * 0.4);
        const activa = t >= OP[i];
        const abierta = Math.max(0, 1 - 2.5 * k), plegada = Math.max(0, 2.5 * k - 1.5);
        const dibujo = dicha * abierta * (i < 2 ? 1 - ease(t, EMPUJAN - 0.12, 0.12) : 1);
        return (
          <React.Fragment key={letra}>
            <Tarjeta x={L} y={y} w={W} h={oh} at={T3 + 0.36 + i * 0.1} apagada={Math.max(0, Math.min(1, apagada))} borde={buena ? C.verde : undefined}>
              <div style={{ position: "absolute", left: 0, width: mez(150, 100), top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: mez(100, 44), lineHeight: 1, color: buena ? C.verde : mala ? C.rojo : activa ? C.blanco : C.gris }}>{letra}</div>
              {/* sin leer todavía */}
              <div style={{ position: "absolute", left: 170, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26, opacity: 1 - dicha }}>
                <div style={{ width: 460, height: 22, borderRadius: 11, background: C.linea }} />
                <div style={{ width: 320, height: 22, borderRadius: 11, background: C.linea }} />
              </div>
              {/* abierta */}
              <div style={{ position: "absolute", left: 164, top: 0, height: oh, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: HAND, fontSize: 47, lineHeight: 1.3, color: C.blanco, whiteSpace: "nowrap", opacity: dicha * abierta }}>
                {[["Más horas con", "las mismas fotos"], ["Una IA todavía", "más grande"], ["Fotos más variadas", "y parar antes"]][i].map((s, n) => <div key={s} style={{ opacity: ease(t, [[A("mas", 0), A("mismas") - 0.12], [A("una"), A("mas", 1)], [A("fotos", 4), A("para", 1) - 0.1]][i][n] - 0.05, 0.2) }}>{s}</div>)}
              </div>
              {/* plegada */}
              <div style={{ position: "absolute", left: 104, top: 0, height: oh, display: "flex", alignItems: "center", fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap", opacity: plegada }}>{["más horas, mismas fotos", "una IA más grande", "fotos variadas y parar antes"][i]}</div>
              {/* dibujito de cada opción */}
              <div style={{ position: "absolute", right: 32, top: 0, height: oh, width: 226, display: "flex", alignItems: "center", justifyContent: "flex-end", opacity: dibujo }}>
                {i === 0 ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <svg width={96} height={96} viewBox="0 0 96 96" fill="none" stroke={C.blanco} strokeWidth={6} strokeLinecap="round">
                      <circle cx={48} cy={48} r={42} /><path d="M48 48 V22" transform={`rotate(${720 * ease(t, A("horas"), 1.1, Easing.inOut(Easing.cubic))} 48 48)`} /><path d="M48 48 H65" transform={`rotate(${60 * ease(t, A("horas"), 1.1, Easing.inOut(Easing.cubic))} 48 48)`} />
                    </svg>
                    <div style={{ position: "relative", width: 112, height: 140 }}>
                      {[0, 1, 2].map((n) => <Foto key={n} s={92} tipo={0} x={n * 10} y={n * 24} o={ease(t, A("mismas") + n * 0.1, 0.15)} />)}
                    </div>
                  </div>
                ) : i === 1 ? (
                  <div style={{ width: tramo(t, A("mas", 1), 92, 176, 0.45), height: tramo(t, A("mas", 1), 92, 176, 0.45), boxSizing: "border-box", border: `3px solid ${C.blanco}`, borderRadius: 18, background: C.caja2, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: tramo(t, A("mas", 1), 42, 88, 0.45), lineHeight: 1, color: C.blanco }}>IA</div>
                ) : (
                  <div style={{ width: 226 }}>
                    <div style={{ display: "flex", gap: 8 }}>{[2, 3, 4].map((f, n) => <Foto key={f} s={70} tipo={f} o={ease(t, A("variadas") - 0.25 + n * 0.12, 0.15)} />)}</div>
                    <div style={{ position: "relative", marginTop: 26, height: 26, display: "flex", gap: 5, opacity: ease(t, A("para", 1) - 0.05, 0.15) }}>
                      {Array.from({ length: 10 }, (_, n) => <div key={n} style={{ flex: 1, borderRadius: 4, background: n < Math.round(6 * ease(t, A("para", 1), 0.6)) ? C.blanco : C.linea }} />)}
                      <div style={{ position: "absolute", left: 135, top: -11, width: 6, height: 48, borderRadius: 3, background: C.verde, opacity: ease(t, A("antes"), 0.15) }} />
                    </div>
                  </div>
                )}
              </div>
              {i < 2 ? <div style={{ position: "absolute", right: 40, top: 0, height: oh, display: "flex", alignItems: "center", textAlign: "center", fontFamily: HAND, fontSize: 40, lineHeight: 1.25, color: C.rojo, opacity: ease(t, MEMO - 0.1 + i * 0.12, 0.2) * abierta }}>memoriza<br />más</div> : null}
            </Tarjeta>
            <div style={{ opacity: plegada }}>
              <Sello x={R - 46} y={y + oh / 2} tipo={i === 2 ? "ok" : "mal"} size={46} />
            </div>
          </React.Fragment>
        );
      })}

      {/* Una sola selección a la vez */}
      <Seleccion x={672} y={520} w={322} h={180} out={ESTA - 0.2} color={C.blanco} />
      <Seleccion x={410} y={525} w={180} h={180} at={ESTA - 0.02} out={T1 - 0.15} color={C.rojo} />
      <Seleccion x={86} y={514} w={148} h={188} at={VICENT - 0.02} out={SEPARAR - 0.3} color={C.blanco} />
      <Seleccion x={530} y={530} w={170} h={170} at={SEPARAR - 0.1} out={MALAS - 0.3} color={C.blanco} />
      <Seleccion x={770} y={625} w={232} h={124} at={MALAS - 0.1} out={T2 - 0.15} color={C.blanco} />
      <Seleccion x={L} y={820} w={W2} h={620} at={T2 + 0.4} out={CON2 - 0.3} color={C.blanco} r={26} />
      <Seleccion x={X2} y={820} w={W2} h={620} at={CON2} out={T3 - 0.15} color={C.blanco} r={26} />
      <Seleccion x={L} y={756} w={W} h={724} at={COMO - 0.1} out={OP[0] - 0.24} color={C.blanco} r={26} />
      {OP.map((a, i) => <Seleccion key={i} x={L} y={756 + 248 * i} w={W} h={228} at={a - 0.06} out={(OP[i + 1] ?? CUENTA) - 0.26} color={C.blanco} r={26} />)}
      <Seleccion x={L} y={756} w={W} h={724} at={CUENTA - 0.02} out={LAC - 0.28} color={C.ambar} r={26} />
      <Seleccion x={L} y={1252} w={W} h={228} at={LAC - 0.08} out={OTRAS - 0.2} color={C.verde} r={26} />
      <Seleccion x={L} y={756} w={W} h={476} at={OTRAS} out={T4 - 0.18} color={C.rojo} r={26} />
      <Seleccion x={L + 16} y={738} w={W2 - 32} h={436} at={SABE - 0.1} out={PERO - 0.24} color={C.blanco} />
      <Seleccion x={X2 + 16} y={738} w={W2 - 32} h={436} at={PERO - 0.02} out={T5 - 0.1} color={C.rojo} />
      <Seleccion x={L} y={1412} w={W} h={74} at={ACERTADO - 0.1} color={C.verde} r={26} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
