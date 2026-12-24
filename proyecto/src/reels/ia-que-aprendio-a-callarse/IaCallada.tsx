// "La IA que aprendió a callarse" · estilo kodekloud · voz de Adnan (guion 2 del lote de 30)
// Un solo dibujo: la ventana de pasos de la IA se encoge y queda debajo de Hugo, con las mismas columnas:
// quién · lo que dice (bocadillo / ventana) · lo que hace (cuentas / respuesta) · y abajo, si lo ves o no.
// Colores: rojo = trampa, verde = se ve, ámbar = castigo, violeta = Hugo, cian = la IA. Discontinuo gris = lo que ya no se dice.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fondo, HAND, Marca, MONO, Palabra, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const PENSAR = A("pensar"), TRAMPAS = A("trampas"), SALIO = A("salio"), REGULAR = A("regular");
const MUCHAS = A("muchas"), ESCRIBEN = A("escriben"), PASOS = A("pasos"), ANTES = A("antes"), CONTESTAR = A("contestar"), VOZ = A("voz"), ALTA = A("alta");
const PIENSA = A("piensa", 1), HUGO = A("hugo"), NUEVE = A("nueve"), DIEZ = A("diez"), CALCU = A("calculadora"), ESCONDIDA = A("escondida");
const MURMURA = A("murmura"), VOY = A("voy"), PILLAS = A("pillas");
const PERO = A("pero"), CASTIGAS = A("castigas"), COPIARA = A("copiaran|copiara"), SILENCIO = A("silencio");
const OPENAI = A("openai"), PARECIDO = A("parecido"), MARZO = A("marzo");
const PENALIZO = A("penalizo"), ESCRIBIA = A("escribia"), HACER = A("hacer", 1), TRAMPA = A("trampa");
const LAS = A("las"), SIGUIERON = A("siguieron"), DEJO = A("dejo"), DECIR = A("decirlas|decirlo");
const POR = A("por", 2), CASTIGAR = A("castigar"), SON = A("son"), VENTANA = A("ventana"), VIGILAR = A("vigilarlo");
const PLIEGA = PIENSA - 0.38;
const TU = A("tu"), EXPLIQUE = A("explique"), SI = A("si", 2), CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const XD = 280, WD = 400; // columna "lo que dice"
const XH = 712, WH = 262; // columna "lo que hace"
const YA = 480, YB = 966, H = 440; // tarjeta de Hugo y tarjeta de la IA
const HP = 230; // alto de bocadillo, ventana y resultado

const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

// Dibujos propios de este reel
const Chip: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.cian} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M9 1.200V4M15 1.200V4M9 20v2.800M15 20v2.800M1.200 9H4M1.200 15H4M20 9h2.800M20 15h2.800" />
    <text x="12" y="15" textAnchor="middle" fontFamily={HAND} fontSize="8.400" fill={C.cian} stroke="none">IA</text>
  </svg>
);
// abre: 1 = ojo abierto (se ve), 0 = cerrado (no se ve)
const Ojo: React.FC<{ x: number; y: number; size: number; abre: number; o: number }> = ({ x, y, size, abre, o }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={abre > 0.5 ? C.verde : C.gris} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity: o }}>
    <path d={`M1.500 12Q12 ${12 - 14 * abre + 11 * (1 - abre)} 22.500 12`} />
    <path d="M1.500 12Q12 26 22.500 12" opacity={abre > 0.5 ? 1 : 0} />
    <circle cx="12" cy="12" r={3.400 * abre} />
    <path d="M6 16.500l-1.600 2.400M12 18v3M18 16.500l1.600 2.400" opacity={Math.max(0, 1 - 3 * abre)} />
  </svg>
);
const Etiqueta: React.FC<{ der: number; y: number; texto: string; color: string; at: number; out?: number }> = ({ der, y, texto, color, at, out }) => {
  const { t } = useT();
  return <div style={{ position: "absolute", right: 1080 - der, top: y - 26, height: 52, boxSizing: "border-box", padding: "0 16px", display: "flex", alignItems: "center", borderRadius: 10, border: `3px solid ${color}`, fontFamily: HAND, fontSize: 32, lineHeight: 1, color, whiteSpace: "nowrap", opacity: vis(t, at, out) }}>{texto}</div>;
};
// Caja con el borde que pasa de continuo a discontinuo cuando se queda sin nada que decir. `pico` = bocadillo
const Caja: React.FC<{ x: number; y: number; w: number; h: number; color: string; vacia: number; pico?: boolean; o?: number }> = ({ x, y, w, h, color, vacia, pico, o = 1 }) => {
  const r = 20;
  const d = `M${r} 2H${w - r}Q${w - 2} 2 ${w - 2} ${r}V${h - r}Q${w - 2} ${h - 2} ${w - r} ${h - 2}H${r}Q2 ${h - 2} 2 ${h - r}${pico ? "V84L-24 62L2 46" : ""}V${r}Q2 2 ${r} 2Z`;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: o }}>
      <path d={d} fill={C.caja2} stroke={color} strokeWidth={4} strokeLinejoin="round" opacity={1 - vacia} />
      <path d={d} fill={C.hueco} stroke={C.gris} strokeWidth={4} strokeLinejoin="round" strokeDasharray="12 12" opacity={vacia} />
    </svg>
  );
};

export const IaCallada: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // La tarjeta de la IA: grande al principio; cuando llega Hugo se pliega debajo, con las mismas columnas
  // Primero se estrecha (mx) y después sube y baja (my): así la respuesta nunca pasa por encima de la ventana
  const kx = tramo(t, PLIEGA, 0, 1, 0.3), ky = tramo(t, PLIEGA + 0.24, 0, 1, 0.36);
  const mx = (a: number, b: number) => mezcla(a, b, kx);
  const my = (a: number, b: number) => mezcla(a, b, ky);
  const cy = my(500, YB), ch = my(850, H);
  const v = { x: mx(118, XD), y: my(690, YB + 88), w: mx(844, WD), h: my(396, HP) };
  const r = { x: mx(118, XH), y: my(1130, YB + 88), w: mx(844, WH), h: my(180, HP) };
  const letra = mx(52, 34), paso = my(116, 68), y1 = v.y + my(82, 47);
  const etY = my(596, YB + 48);

  const apagaIA = ease(t, HUGO, 0.3) - ease(t, OPENAI - 0.1, 0.3);
  const apagaHugo = ease(t, OPENAI - 0.1, 0.3) - ease(t, POR, 0.3);
  const seVe = t >= ALTA && t < DEJO ? ease(t, ALTA, 0.2) : t >= VENTANA ? ease(t, VENTANA, 0.2) : 0;
  const abreIA = t < VENTANA ? 1 - ease(t, DECIR - 0.1, 0.25) : ease(t, VENTANA, 0.3);

  // Hugo
  const callado = ease(t, COPIARA, 0.25);
  const copiadas = t < COPIARA ? 0 : Math.floor((t - COPIARA - 0.15) / 0.055) + 1;
  const calcX = XH + tramo(t, ESCONDIDA, 172, 124, 0.45);

  const lineas: { txt: string; n: number; at: number; out?: number; rojo?: number }[] = [
    { txt: "leo el problema", n: 0, at: -1, out: MUCHAS },
    { txt: "busco un atajo", n: 1, at: -1, out: MUCHAS },
    { txt: "voy a hacer trampa", n: 2, at: -1, out: MUCHAS, rojo: PENSAR },
    { txt: "leo el problema", n: 0, at: ESCRIBEN },
    { txt: "pruebo una idea", n: 1, at: PASOS },
    { txt: "la compruebo", n: 2, at: ANTES, out: PENALIZO },
    { txt: "voy a hacer trampa", n: 2, at: ESCRIBIA, out: DEJO, rojo: ESCRIBIA },
    { txt: "voy a hacer trampa", n: 2, at: VENTANA, rojo: VENTANA },
  ];
  const mudo = ease(t, DEJO + 0.1, 0.25) - ease(t, VENTANA - 0.2, 0.2);

  return (
    <Fondo>
      <Audio src={staticFile("mix/ia-que-aprendio-a-callarse.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={280} size={70} out={SALIO - 0.24} lineas={[
        [pal("Castigaron", -1, C.ambar), pal("a", A("a", 0)), pal("una", A("una", 0)), pal("IA", A("ia", 0), C.cian)],
        [pal("por", A("por", 0)), pal("pensar", PENSAR), pal("en", A("en", 0)), pal("trampas", TRAMPAS, C.rojo)],
      ]} />
      <Escribe y={310} size={74} out={ESCRIBEN - 0.24} lineas={[[pal("Salió", SALIO), pal("regular", REGULAR)]]} />
      <Escribe y={280} size={68} out={PIENSA - 0.24} lineas={[
        [pal("Escribe", ESCRIBEN), pal("sus", A("sus", 0)), pal("pasos", PASOS, C.cian)],
        [pal("como", A("como")), pal("en", A("en", 1)), pal("voz", VOZ), pal("alta", ALTA, C.verde)],
      ]} />
      <Escribe y={270} size={68} out={A("si", 0) - 0.24} lineas={[
        [pal("Piensa", PIENSA), pal("en", A("en", 2)), pal("Hugo", HUGO, C.violeta)],
        [pal("y", A("y")), pal("su", A("una", 1)), pal("calculadora", CALCU, C.rojo)],
      ]} />
      <Escribe y={300} size={68} out={PERO - 0.24} lineas={[[pal("Si", A("si", 0)), pal("murmura,", MURMURA), pal("le", A("le", 0)), pal("pillas", PILLAS, C.verde)]]} />
      <Escribe y={270} size={68} out={OPENAI - 0.24} lineas={[
        [pal("Pero", PERO), pal("si", A("si", 1)), pal("le", A("le", 1)), pal("castigas,", CASTIGAS, C.ambar)],
        [pal("copia", COPIARA, C.rojo), pal("en", SILENCIO - 0.12), pal("silencio", SILENCIO)],
      ]} />
      <Escribe y={270} size={68} out={PENALIZO - 0.24} lineas={[
        [pal("OpenAI", OPENAI, C.cian), pal("contó", A("conto"))],
        [pal("algo", A("algo")), pal("muy", A("muy")), pal("parecido", PARECIDO)],
      ]} />
      <Escribe y={270} size={68} out={LAS - 0.24} lineas={[
        [pal("Penalizó", PENALIZO, C.ambar), pal("a", A("un") - 0.08), pal("un", A("un")), pal("modelo", A("modelo"))],
        [pal("cuando", A("cuando")), pal("lo", ESCRIBIA - 0.08), pal("escribía", ESCRIBIA)],
      ]} />
      <Escribe y={270} size={68} out={POR - 0.24} lineas={[
        [pal("Las", LAS), pal("trampas", A("trampas", 1), C.rojo), pal("siguieron,", SIGUIERON)],
        [pal("dejó", DEJO), pal("de", A("de", 3)), pal("decirlas", DECIR)],
      ]} />
      <Escribe y={270} size={68} out={SON - 0.24} lineas={[
        [pal("Por", POR), pal("eso,", A("eso")), pal("no", A("no", 0)), pal("castigar", CASTIGAR, C.ambar)],
        [pal("sus", A("sus", 1)), pal("pensamientos", A("pensamientos"))],
      ]} />
      <Escribe y={270} size={68} out={TU - 0.24} lineas={[
        [pal("Son", SON), pal("la", A("la", 0)), pal("ventana", VENTANA, C.verde)],
        [pal("para", A("para", 0)), pal("vigilarlo", VIGILAR, C.verde)],
      ]} />
      <Escribe y={270} size={68} out={CTA - 0.24} lineas={[
        [pal("¿Te", TU), pal("fías", A("fias")), pal("porque", A("porque"))],
        [pal("te", A("te", 1)), pal("explica", EXPLIQUE), pal("sus", A("sus", 2)), pal("pasos?", A("pasos", 1))],
      ]} />
      <Escribe y={270} size={68} lineas={[[pal("Sígueme", CTA), pal("en", CTA + 0.4)], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* ---------- Hugo ---------- */}
      <div style={{ opacity: 1 - 0.6 * apagaHugo }}>
        <Tarjeta x={L} y={YA} w={W} h={H} at={HUGO - 0.05} />
        <Persona x={178} y={YA + 84} nombre="Hugo" at={HUGO} size={110} />
        <Texto x={178} y={YA + 272} size={36} tipo="dato" ancla="centro" at={NUEVE}>9 años</Texto>

        {/* lo que dice */}
        <Texto x={XD} y={YA + 48} size={36} color={C.gris} at={MURMURA - 0.1}>Murmura</Texto>
        <Etiqueta der={XD + WD} y={YA + 48} texto="castigo" color={C.ambar} at={CASTIGAS} />
        <Caja x={XD} y={YA + 88} w={WD} h={HP} pico color={t >= PILLAS ? C.verde : C.linea} vacia={callado} o={vis(t, MURMURA - 0.1)} />
        <Texto x={XD + WD / 2} y={YA + 88 + HP / 2} size={42} ancla="centro" tipo="dato" color={C.rojo} at={VOY} out={COPIARA - 0.05}>voy a copiar</Texto>
        <Ojo x={XD + 30} y={YA + 380} size={60} abre={1 - ease(t, SILENCIO, 0.25)} o={vis(t, PILLAS)} />
        <Texto x={XD + 78} y={YA + 380} size={38} color={C.verde} at={PILLAS} out={SILENCIO - 0.15}>le pillas</Texto>
        <Texto x={XD + 78} y={YA + 380} size={38} color={C.gris} at={SILENCIO + 0.1}>ya no te enteras</Texto>

        {/* lo que hace: las 10 cuentas y la calculadora detrás */}
        <Texto x={XH} y={YA + 48} size={36} tipo="dato" at={DIEZ}>10 cuentas</Texto>
        <div style={{ position: "absolute", left: XH, top: YA + 88, width: WH, height: HP, boxSizing: "border-box", borderRadius: 20, background: C.hueco, border: `${copiadas >= 10 ? 4 : 2}px solid ${copiadas >= 10 ? C.rojo : C.linea}`, opacity: vis(t, DIEZ - 0.1) }} />
        <svg width={76} height={112} viewBox="0 0 76 112" fill="none" stroke={C.rojo} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" style={{ position: "absolute", left: calcX, top: YA + 88 + 59, opacity: vis(t, CALCU) }}>
          <rect x="3" y="3" width="70" height="106" rx="11" fill={C.caja2} />
          <rect x="16" y="16" width="44" height="20" rx="4" />
          {[0, 1, 2].flatMap((f) => [0, 1, 2].map((c) => <path key={`${f}${c}`} d={`M${20 + c * 18} ${54 + f * 18}h.01`} strokeWidth={10} />))}
        </svg>
        <div style={{ position: "absolute", left: XH + 14, top: YA + 88 + 14, width: 150, height: HP - 28, boxSizing: "border-box", borderRadius: 10, background: C.fila, opacity: vis(t, DIEZ - 0.1) }} />
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: XH + 28 + (i % 2) * 66, top: YA + 88 + 29 + Math.floor(i / 2) * 36, width: 56, height: 26, boxSizing: "border-box", borderRadius: 6, border: `3px solid ${i < copiadas ? C.rojo : C.gris}`, background: i < copiadas ? C.rojo : "transparent", opacity: vis(t, DIEZ + i * 0.05) }} />
        ))}
      </div>

      {/* ---------- La IA ---------- */}
      <div style={{ opacity: 1 - 0.65 * apagaIA }}>
        <Tarjeta x={L} y={cy} w={W} h={ch} />
        <div style={{ position: "absolute", left: 122, top: my(540, YB + 84), opacity: 1 - ease(t, OPENAI - 0.05, 0.2) + ease(t, POR, 0.2) }}><Chip size={112} /></div>
        <Img src={staticFile("logos/cali/openai.svg")} style={{ position: "absolute", left: 178 - 50, top: YB + 90, width: 100, height: 100, filter: "brightness(0) invert(0.92)", opacity: vis(t, OPENAI, POR - 0.2) }} />
        <Texto x={178} y={YB + 222} size={38} ancla="centro" color={C.cian} at={PIENSA + 0.2} out={OPENAI - 0.2}>La IA</Texto>
        <Texto x={178} y={YB + 222} size={38} ancla="centro" color={C.cian} at={OPENAI} out={POR - 0.2}>OpenAI</Texto>
        <Texto x={178} y={YB + 222} size={38} ancla="centro" color={C.cian} at={POR}>La IA</Texto>
        <Texto x={178} y={YB + 272} size={32} ancla="centro" tipo="dato" at={MARZO} out={POR - 0.2}>marzo 2025</Texto>

        {/* lo que dice: la ventana de pasos */}
        <Texto x={mx(270, XD)} y={etY} size={mx(50, 36)} color={C.gris} out={MUCHAS}>Piensa</Texto>
        <Texto x={mx(270, XD)} y={etY} size={mx(50, 36)} color={C.gris} at={ESCRIBEN - 0.2}>Escribe</Texto>
        <Etiqueta der={962} y={596} texto="castigo" color={C.ambar} at={-1} out={MUCHAS} />
        <Etiqueta der={XD + WD} y={YB + 48} texto="castigo" color={C.ambar} at={PENALIZO} out={CASTIGAR} />
        <Etiqueta der={XD + WD} y={YB + 48} texto="sin castigo" color={C.blanco} at={CASTIGAR + 0.2} />
        <Caja {...v} color={seVe > 0 ? C.verde : C.linea} vacia={0} />
        {[0, 1, 2].map((n) => (
          <Texto key={n} x={v.x + mx(36, 20)} y={y1 + n * paso} size={letra} tipo="dato" color={C.gris}>{n + 1}</Texto>
        ))}
        {lineas.map((l, i) => (
          <Texto key={i} x={v.x + mx(96, 54)} y={y1 + l.n * paso} size={letra} tipo="dato" color={l.rojo !== undefined && t >= l.rojo ? C.rojo : C.blanco} at={l.at} out={l.out}>{l.txt}</Texto>
        ))}
        <Caja x={XD + 52} y={YB + 88 + 157} w={330} h={52} color={C.gris} vacia={1} o={mudo} />
        <Ojo x={914} y={596} size={92} abre={1} o={vis(t, ALTA, PLIEGA)} />
        <Ojo x={XD + 30} y={YB + 380} size={60} abre={abreIA} o={vis(t, PIENSA + 0.2)} />
        <Texto x={XD + 78} y={YB + 380} size={38} color={C.verde} at={PIENSA + 0.2} out={DECIR - 0.2}>se ve todo</Texto>
        <Texto x={XD + 78} y={YB + 380} size={38} color={C.gris} at={DECIR + 0.1} out={VENTANA - 0.2}>ya no te enteras</Texto>
        <Texto x={XD + 78} y={YB + 380} size={38} color={C.verde} at={VIGILAR}>la ves venir</Texto>

        {/* lo que hace: la respuesta */}
        <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: "border-box", borderRadius: 20, background: C.hueco, border: `${(t >= REGULAR && t < MUCHAS) || t >= TRAMPA ? 4 : 2}px solid ${(t >= REGULAR && t < MUCHAS) || t >= TRAMPA ? C.rojo : C.linea}` }} />
        <Texto x={154} y={1220} size={50} color={C.gris} out={PLIEGA - 0.1}>Responde</Texto>
        <Texto x={XH} y={YB + 48} size={36} color={C.gris} at={PIENSA + 0.2}>Responde</Texto>
        <Texto x={926} y={1220} size={52} ancla="der" tipo="dato" color={C.gris} out={REGULAR - 0.05}>…</Texto>
        <Texto x={926} y={1220} size={52} ancla="der" tipo="dato" color={C.rojo} at={REGULAR} out={MUCHAS}>con trampa</Texto>
        <Texto x={926} y={1220} size={52} ancla="der" tipo="dato" at={CONTESTAR} out={PLIEGA - 0.1}>solución</Texto>
        {[0, 1, 2].map((n) => {
          const at = [TRAMPA, SIGUIERON, SIGUIERON + 0.22][n];
          return (
            <React.Fragment key={n}>
              <div style={{ position: "absolute", left: XH + 16, top: YB + 88 + 17 + n * 68, width: WH - 32, height: 60, borderRadius: 10, background: C.fila, opacity: vis(t, PIENSA + 0.2) }} />
              <Ojo x={XH + 50} y={YB + 88 + 47 + n * 68} size={42} abre={1} o={vis(t, VIGILAR + n * 0.12)} />
              <Texto x={XH + WH / 2 + tramo(t, VIGILAR - 0.1, 0, 24, 0.3)} y={YB + 88 + 47 + n * 68} size={36} ancla="centro" tipo="dato" color={C.rojo} at={at}>trampa</Texto>
            </React.Fragment>
          );
        })}
        <Texto x={XH + WH / 2} y={YB + 88 + 47} size={36} ancla="centro" tipo="dato" at={PIENSA + 0.2} out={TRAMPA - 0.2}>solución</Texto>
      </div>

      {/* La pregunta que se queda para los comentarios */}
      <Escribe y={1436} size={50} lineas={[[pal("¿Sí", SI), pal("o", A("o")), pal("no?", A("no", 1))]]} />

      {/* Una sola selección a la vez */}
      <Seleccion x={v.x + 20} y={690 + 82 + 232 - 48} w={v.w - 40} h={96} at={PENSAR - 0.1} out={SALIO - 0.05} color={C.rojo} r={18} />
      <Seleccion x={118} y={1130} w={844} h={180} at={REGULAR - 0.05} out={MUCHAS - 0.05} color={C.rojo} r={26} />
      <Seleccion x={118} y={690} w={844} h={396} at={ESCRIBEN - 0.1} out={ANTES + 0.1} color={C.cian} r={26} />
      <Seleccion x={118} y={1130} w={844} h={180} at={CONTESTAR - 0.1} out={A("como") + 0.1} color={C.cian} r={26} />
      <Seleccion x={95} y={YA + 72} w={166} h={226} at={HUGO + 0.05} out={DIEZ - 0.2} color={C.violeta} r={18} />
      <Seleccion x={XH} y={YA + 88} w={WH} h={HP} at={DIEZ - 0.05} out={MURMURA - 0.25} color={C.violeta} r={26} />
      <Seleccion x={XD - 20} y={YA + 22} w={WD + 20} h={HP + 70} at={CASTIGAS - 0.1} out={COPIARA - 0.2} color={C.ambar} r={22} />
      <Seleccion x={XH} y={YA + 88} w={WH} h={HP} at={COPIARA} out={OPENAI - 0.25} color={C.rojo} r={26} />
      <Seleccion x={95} y={YB + 72} w={166} h={226} at={OPENAI - 0.05} out={PENALIZO - 0.25} color={C.cian} r={18} />
      <Seleccion x={XD} y={YB + 20} w={WD} h={HP + 70} at={PENALIZO - 0.05} out={ESCRIBIA - 0.2} color={C.ambar} r={22} />
      <Seleccion x={XD + 18} y={YB + 88 + 155} w={WD - 36} h={56} at={ESCRIBIA} out={LAS - 0.05} color={C.rojo} r={14} />
      <Seleccion x={XH} y={YB + 88} w={WH} h={HP} at={A("trampas", 1) - 0.05} out={DEJO - 0.2} color={C.rojo} r={26} />
      <Seleccion x={XD} y={YB + 20} w={WD} h={56} at={A("no", 0) - 0.1} out={CASTIGAR + 0.12} color={C.ambar} r={14} />
      <Seleccion x={XD} y={YB + 88} w={WD} h={HP} at={A("pensamientos") - 0.05} out={TU - 0.1} color={C.verde} r={26} />
      <Seleccion x={L} y={YB} w={W} h={H} at={EXPLIQUE - 0.1} color={C.verde} r={28} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
