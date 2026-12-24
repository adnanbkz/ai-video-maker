// "Has borrado ocho mil clientes" · estilo kodekloud · voz de Adnan (guion 12 del lote de 30)
// Un solo dibujo: el día de 3:00 a 17:00 a escala (50 px = 1 hora). La copia baja, tapa la base de datos (mal),
// se aparta a otro ordenador, avanza con el registro de cambios y devuelve solo los clientes.
// Colores: rojo = borrado o perdido, verde = recuperado, ámbar = la condición. Cada monigote son 200 clientes.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Icono, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const BORRADO = A("borrado");
const OSCAR = A("oscar");
const COPIA = A("copia", 0);
const TRES = A("3|tres");
const PONERLA = A("ponerla");
const MALA = A("mala");
const PERDERIA = A("perderia");
const CATORCE = A("14|catorce");
const MEJOR = A("mejor");
const ABRIR = A("abrir");
const USA = A("usa");
const REGISTRO = A("registro");
const DIARIO = A("diario", 0);
const APUNTA = A("apunta");
const REPITE = A("repite");
const CINCUENTA = A("59|cincuenta");
const MINUTO = A("minuto");
const LLEVA = A("lleva");
const SOLO = A("solo");
const CLIENTES = A("clientes", 1);
const FUNCIONA = A("funciona");
const SI = A("si", 0);
const ENCENDIDO = A("encendido");
const PREGUNTA = A("pregunta");
const CTA = A("sigueme");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const X3 = 120, H = 50, X17 = X3 + 14 * H; // la escala del día
const N = 40;
type Rect = { x: number; y: number; w: number; h: number; n: number };

// Hueco de cada monigote dentro de una tarjeta: 10 columnas × 4 filas
const hueco = (r: Rect, i: number) => {
  const px = (r.w - 48) / 10;
  const y0 = 78 + r.n + 58;
  const py = (r.h - 92 - y0) / 4;
  return { x: r.x + 24 + px * ((i % 10) + 0.5), y: r.y + y0 + py * (Math.floor(i / 10) + 0.5), s: Math.min(px, py) * 0.9 };
};

const Monigote: React.FC<{ x: number; y: number; s: number; color?: string; o?: number }> = ({ x, y, s, color, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: o }} fill={color ?? "none"} stroke={color ?? "#606066"} strokeWidth={color ? 0 : 1.8}>
    <circle cx="12" cy="7" r="4.6" />
    <path d="M3 22v-2.500a5.500 5.500 0 0 1 5.500-5.500h7a5.500 5.500 0 0 1 5.500 5.500V22z" />
  </svg>
);

// Tarjeta de base de datos: título, cifra grande, monigotes, y pagos y reservas debajo
const Base: React.FC<{ r: Rect; o?: number; borde?: string; titulo: React.ReactNode; cifra: string; colorCifra?: string; pie: string; gente: (i: number) => { color?: string; o?: number }; pagos?: string; reservas?: string; apagadas?: number }> = ({
  r, o = 1, borde, titulo, cifra, colorCifra = C.blanco, pie, gente, pagos = C.blanco, reservas = C.blanco, apagadas = 0,
}) => (
  <div style={{ position: "absolute", inset: 0, opacity: o }}>
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `${borde ? 4 : 2}px solid ${borde ?? C.linea}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 26, top: 24, fontFamily: HAND, fontSize: 36, lineHeight: 1.1, color: C.blanco, whiteSpace: "nowrap" }}>{titulo}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 78, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: r.n, lineHeight: 1, color: colorCifra }}>{cifra}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 78 + r.n, textAlign: "center", fontFamily: HAND, fontSize: 34, lineHeight: 1.1, color: C.gris, whiteSpace: "nowrap" }}>{pie}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, display: "flex", gap: 16, justifyContent: "center", opacity: 1 - 0.7 * apagadas }}>
        {([["pagos", pagos], ["reservas", reservas]] as const).map(([s, c]) => (
          <div key={s} style={{ padding: "0 18px", height: 54, display: "flex", alignItems: "center", borderRadius: 12, background: C.fila, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: c, textDecoration: c === C.rojo ? "line-through" : "none", textDecorationThickness: 4 }}>{s}</div>
        ))}
      </div>
    </div>
    {Array.from({ length: N }, (_, i) => {
      const p = hueco(r, i), g = gente(i);
      return <Monigote key={i} {...p} color={g.color} o={g.o} />;
    })}
  </div>
);

// Entradas del registro, en orden; la última es el propio borrado, a las 17:00
const ENTRADAS = [["alta", 96], ["pago", 96], ["reserva", 144], ["alta", 96], ["pago", 96]] as const;
const HUECO = (X17 - 16 - (X3 + 8) - 528) / 4;
const ENT = ENTRADAS.map(([s, w], i) => ({ s, w, x: X3 + 8 + ENTRADAS.slice(0, i).reduce((a, e) => a + e[1] + HUECO, 0) }));

export const BorradoClientes: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  const cub = Easing.inOut(Easing.cubic);
  const m = (t0: number, a: number, b: number, d = 0.5) => tramo(t, t0, a, b, d);
  // ---- posiciones: gancho (grande) → caso con Óscar → dos ordenadores → baja para dejar sitio al registro
  const T1 = OSCAR - 0.3, T2 = MEJOR, T3 = USA - 0.05;
  const YL = m(T1, 695, 590); // la línea del día
  const YR = 690, HR = 190; // registro de cambios
  const seg = <K extends keyof Rect>(k: K, a: Rect, b: Rect, c: Rect, d: Rect) => (t < T2 ? m(T1, a[k], b[k]) : t < T3 ? m(T2, b[k], c[k], 0.55) : m(T3, c[k], d[k], 0.45));
  const R0: Rect = { x: L, y: 800, w: W, h: 620, n: 124 };
  const R1: Rect = { x: 320, y: 720, w: 682, h: 580, n: 110 };
  const R2: Rect = { x: L, y: 740, w: 410, h: 490, n: 100 };
  const R3: Rect = { ...R2, y: 935 };
  const mezcla = (a: Rect, b: Rect, c: Rect, d: Rect): Rect => ({ x: seg("x", a, b, c, d), y: seg("y", a, b, c, d), w: seg("w", a, b, c, d), h: seg("h", a, b, c, d), n: seg("n", a, b, c, d) });
  const db = mezcla(R0, R1, R2, R3);
  const cp = mezcla(R1, R1, { ...R2, x: 592 }, { ...R3, x: 592 });
  // la copia sale de su ficha en las 3:00 y cae encima de la base de datos
  const cae = ease(t, PONERLA, 0.5, cub);
  const ficha = { x: L, y: YL - 112, w: 190, h: 64 };
  const vuelo = { x: ficha.x + (cp.x - ficha.x) * cae, y: ficha.y + (cp.y - ficha.y) * cae, s: 0.28 + 0.72 * cae };

  // ---- clientes
  const borra = ease(t, BORRADO, 0.75, Easing.linear);
  const VUELA = LLEVA + 0.1, PASO = 0.02, DUR = 0.42;
  const llegada = (i: number) => VUELA + i * PASO + DUR;
  const llegados = Array.from({ length: N }, (_, i) => i).filter((i) => t >= llegada(i)).length;
  const cuenta = t < LLEVA ? Math.round((1 - borra) * N) * 200 : llegados * 200;
  const cifra = cuenta >= 1000 ? `${Math.floor(cuenta / 1000)}.${String(cuenta % 1000).padStart(3, "0")}` : String(cuenta);
  const hecho = llegados === N;

  // ---- repetición del registro, a la misma escala que el día
  const REP = REPITE - 0.1, FINREP = CINCUENTA;
  const k = ease(t, REP, FINREP - REP, Easing.inOut(Easing.quad));
  const min = Math.floor(180 + k * 839); // de 3:00 a 16:59
  const hora = `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
  const xCab = X3 + ((min - 180) / 60) * H;
  const cuandoPasa = (x: number) => {
    const q = clamp01((x - X3) / (X17 - X3));
    const inv = q < 0.5 ? Math.sqrt(q / 2) : 1 - Math.sqrt((1 - q) / 2);
    return REP + inv * (FINREP - REP);
  };
  // interruptor: se apaga un momento para enseñar la condición
  const APAGA = SI, ENCIENDE = ENCENDIDO - 0.15;
  const apagado = ease(t, APAGA, 0.18) - ease(t, ENCIENDE, 0.18);
  const ambar = t >= FUNCIONA;

  const rojo = ease(t, PERDERIA, 0.6, cub) * (1 - ease(t, MEJOR - 0.15, 0.25));
  const mal = t >= MALA && t < MEJOR - 0.05;

  return (
    <Fondo>
      <Audio src={staticFile("mix/borrar-ocho-mil-clientes.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={256} size={66} out={OSCAR - 0.24} lineas={[
        [pal("Son", -1), pal("las", A("las", 0)), pal("cinco", A("5|cinco")), pal("de", A("de", 0)), pal("la", A("la", 0)), pal("tarde", A("tarde"))],
        [pal("y", A("y", 0)), pal("has", A("has")), pal("borrado", BORRADO, C.rojo)],
        [pal("ocho", A("8000|ocho"), C.rojo), pal("mil", A("8000|ocho") + 0.12, C.rojo), pal("clientes", A("clientes", 0), C.rojo)],
      ]} />
      <Escribe y={270} size={66} out={PONERLA - 0.24} lineas={[
        [pal("Óscar,", OSCAR), pal("en", A("en", 0)), pal("su", A("su")), pal("gimnasio,", A("gimnasio"))],
        [pal("tiene", A("tiene")), pal("una", A("una")), pal("copia", COPIA)],
      ]} />
      <Escribe y={270} size={66} out={MEJOR - 0.24} lineas={[
        [pal("¿Ponerla", PONERLA), pal("encima?", A("encima"))],
        [pal("Mala", MALA, C.rojo), pal("idea", A("idea"), C.rojo)],
      ]} />
      <Escribe y={270} size={66} out={A("el", 0) - 0.24} lineas={[
        [pal("Mejor:", MEJOR), pal("ábrela", ABRIR)],
        [pal("en", A("en", 1)), pal("otro", A("otro")), pal("ordenador", A("ordenador"))],
      ]} />
      <Escribe y={270} size={66} out={REPITE - 0.24} lineas={[
        [pal("El", A("el", 0)), pal("registro", REGISTRO), pal("de", REGISTRO + 0.28), pal("cambios", A("cambios"))],
        [pal("lo", APUNTA - 0.1), pal("apunta", APUNTA), pal("todo", APUNTA + 0.14)],
      ]} />
      <Escribe y={270} size={66} out={LLEVA - 0.24} lineas={[
        [pal("Repítelo", REPITE), pal("hasta", A("hasta"))],
        [pal("un", A("un", 1)), pal("minuto", MINUTO), pal("antes", A("antes"))],
      ]} />
      <Escribe y={270} size={66} out={FUNCIONA - 0.24} lineas={[
        [pal("Se", LLEVA), pal("lleva", LLEVA + 0.05), pal("solo", SOLO)],
        [pal("los", A("los")), pal("clientes", CLIENTES, C.verde), pal("perdidos", CLIENTES + 0.12, C.verde)],
      ]} />
      <Escribe y={270} size={66} out={PREGUNTA - 0.24} lineas={[
        [pal("Funciona", FUNCIONA), pal("si", SI)],
        [pal("estaba", A("ese")), pal("encendido", A("estaba"), C.ambar)],
      ]} />
      <Escribe y={270} size={66} out={CTA - 0.24} lineas={[
        [pal("Pregunta", PREGUNTA), pal("hoy", A("hoy"))],
        [pal("por", A("si", 1)), pal("el", A("el", 1)), pal("tuyo", A("tuyo"), C.ambar)],
      ]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 2))], [pal("noticiasde.ia", A("noticias"), C.cian)]]} />

      {/* La línea del día, a escala: una marca por hora */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={X17} y1={YL} x2={986} y2={YL} stroke={C.linea} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" />
        <line x1={X3} y1={YL} x2={X17} y2={YL} stroke={C.flecha} strokeWidth={14} strokeLinecap="round" />
        {rojo > 0 ? <line x1={X17 - (X17 - X3) * ease(t, PERDERIA, 0.6, cub)} y1={YL} x2={X17} y2={YL} stroke={C.rojo} strokeWidth={14} strokeLinecap="round" opacity={rojo > 0 && t > MEJOR - 0.2 ? rojo : 1} /> : null}
        {t > REP ? <line x1={X3} y1={YL} x2={xCab} y2={YL} stroke={C.verde} strokeWidth={14} strokeLinecap="round" opacity={1 - 0.85 * apagado} /> : null}
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={X3 + (i + 1) * H} x2={X3 + (i + 1) * H} y1={YL - 4} y2={YL + 4} stroke={C.fondo} strokeWidth={4} />)}
        <circle cx={X3} cy={YL} r={15} fill={t >= COPIA ? C.blanco : C.gris} />
        <circle cx={X17} cy={YL} r={17} fill={t >= BORRADO ? C.rojo : C.blanco} />
      </svg>
      <Texto x={X3} y={YL + 48} size={42} tipo="dato" ancla="centro" color={t >= TRES ? C.blanco : C.gris}>3:00</Texto>
      <Texto x={X17} y={YL + 48} size={42} tipo="dato" ancla="centro" color={t >= BORRADO ? C.rojo : C.blanco}>17:00</Texto>
      <Texto x={X17} y={YL - 80} size={40} ancla="centro" color={C.rojo} at={BORRADO}>borrado</Texto>
      <Texto x={504} y={YL - 84} size={76} tipo="dato" ancla="centro" color={C.rojo} at={CATORCE} out={MEJOR - 0.2}>14 horas</Texto>
      <div style={{ opacity: 1 - 0.85 * apagado }}>
        <Texto x={Math.min(628, Math.max(362, xCab))} y={YL - 80} size={58} tipo="dato" ancla="centro" color={C.verde} at={REP}>{hora}</Texto>
      </div>

      {/* La ficha de la copia, en las 3:00 */}
      <div style={{ position: "absolute", left: ficha.x, top: ficha.y, width: ficha.w, height: ficha.h, boxSizing: "border-box", borderRadius: 14, background: C.caja2, border: `2px solid ${C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco, opacity: vis(t, COPIA - 0.05) }}>
        <Icono n="datos" size={36} />copia
      </div>

      {/* Óscar y la base de datos que usa */}
      <Persona x={186} y={870} nombre="Óscar" color={C.blanco} size={150} at={OSCAR} out={MEJOR - 0.15} />
      <Base
        r={db}
        borde={hecho ? C.verde : undefined}
        titulo={t < OSCAR ? "Base de datos" : "Gimnasio de Óscar"}
        cifra={cifra}
        colorCifra={t > LLEVA && llegados ? C.verde : t > BORRADO ? C.rojo : C.blanco}
        pie="clientes"
        gente={(i) => {
          if (t >= llegada(i)) return { color: C.verde };
          const q = BORRADO + (i / N) * 0.75; // caen de uno en uno: rojo y hueco
          return t < q ? { color: C.blanco } : t < q + 0.16 ? { color: C.rojo } : {};
        }}
      />

      {/* Lo que se repite viaja del registro a la copia y entra por detrás de su tarjeta */}
      {ENT.map((e, i) => <Paquete key={i} puntos={[[e.x + e.w / 2, YR + HR + 27], [797, YR + HR + 27], [797, 975]]} at={cuandoPasa(e.x + e.w / 2)} dur={0.45} color={C.verde} />)}

      {/* La copia: baja de la línea, tapa la base (mal) y se abre al lado (bien) */}
      {t >= PONERLA ? (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: `translate(${vuelo.x - cp.x * vuelo.s}px, ${vuelo.y - cp.y * vuelo.s}px) scale(${vuelo.s})` }}>
        <Base
          r={cp}
          o={1}
          borde={mal ? C.rojo : undefined}
          titulo={t < ABRIR ? "La copia" : "Otro ordenador"}
          cifra={t < REP ? "3:00" : hora}
          colorCifra={t >= REP ? C.verde : C.blanco}
          pie="hora de la copia"
          gente={() => ({ color: t >= SOLO - 0.1 ? C.verde : C.blanco })}
          pagos={t >= A("pagos") && t < MEJOR ? C.rojo : C.blanco}
          reservas={t >= A("reservas") && t < MEJOR ? C.rojo : C.blanco}
          apagadas={ease(t, SOLO - 0.1, 0.25)}
        />
        </div>
      ) : null}

      {/* El registro de cambios, justo debajo del día y a su misma escala */}
      <div style={{ position: "absolute", left: L, top: YR, width: W, height: HR, boxSizing: "border-box", borderRadius: 22, background: C.caja, border: `2px solid ${C.linea}`, opacity: vis(t, REGISTRO - 0.1) }}>
        <div style={{ position: "absolute", left: 26, top: 20, height: 46, display: "flex", alignItems: "center", gap: 14, fontFamily: HAND, fontSize: 38, lineHeight: 1, color: C.blanco, whiteSpace: "nowrap" }}><Icono n="agenda" size={42} />Registro de cambios</div>
        <div style={{ position: "absolute", right: 26, top: 20, height: 46, display: "flex", alignItems: "center", gap: 16, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: ambar ? C.ambar : C.gris }}>
          {t >= APAGA && t < ENCIENDE ? "apagado" : "encendido"}
          <div style={{ width: 84, height: 44, borderRadius: 22, position: "relative", background: ambar && !(t >= APAGA && t < ENCIENDE) ? C.ambar : C.flecha }}>
            <div style={{ position: "absolute", top: 5, left: 45 - 40 * apagado, width: 34, height: 34, borderRadius: 17, background: C.blanco }} />
          </div>
        </div>
      </div>
      {/* El cabezal que repite el día y lo manda a la copia */}
      {t >= REP ? [[YL - 24, 48], [YR + 82, 86]].map(([y, h]) => <div key={y} style={{ position: "absolute", left: xCab - 3, top: y, width: 6, height: h, borderRadius: 3, background: C.verde, opacity: vis(t, REP, LLEVA - 0.3) }} />) : null}
      {[...ENT, { x: X17 + 12, w: 146 }].map((e, i) => <div key={i} style={{ position: "absolute", left: e.x, top: YR + 92, width: e.w, height: 66, boxSizing: "border-box", borderRadius: 12, border: `3px dashed ${C.flecha}`, opacity: vis(t, REGISTRO - 0.1, i < 5 ? DIARIO + i * 0.22 : APUNTA) + apagado }} />)}
      {ENT.map((e, i) => {
        const pasa = cuandoPasa(e.x + e.w / 2);
        return (
          <div key={i} style={{ position: "absolute", left: e.x, top: YR + 92, width: e.w, height: 66, boxSizing: "border-box", borderRadius: 12, background: C.fila, border: `3px solid ${t >= pasa ? C.verde : C.fila}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.blanco, opacity: vis(t, DIARIO + i * 0.22) * (1 - apagado) }}>{e.s}</div>
        );
      })}
      <div style={{ position: "absolute", left: X17 + 12, top: YR + 92, width: 146, height: 66, boxSizing: "border-box", borderRadius: 12, background: C.fila, border: `3px solid ${C.rojo}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.rojo, opacity: vis(t, APUNTA) * (1 - apagado) }}>borrado</div>

      <Flecha de={[797, YR + HR + 6]} a={[797, 928]} at={REPITE - 0.2} color={t >= REP ? C.verde : C.flecha} dur={0.2} />

      {/* De vuelta, solo los clientes */}
      <Flecha de={[584, 1180]} a={[510, 1180]} at={LLEVA - 0.1} color={C.verde} grosor={6} />
      {t > VUELA && !hecho ? Array.from({ length: N }, (_, i) => {
        const q = ease(t, VUELA + i * PASO, DUR, cub);
        if (q <= 0 || q >= 1) return null;
        const a = hueco(cp, i), b = hueco(db, i);
        return <Monigote key={i} x={a.x + (b.x - a.x) * q} y={a.y + (b.y - a.y) * q} s={a.s} color={C.verde} />;
      }) : null}

      {/* Una sola selección a la vez */}
      <Seleccion x={X17 - 62} y={YL + 22} w={124} h={52} out={BORRADO - 0.2} color={C.blanco} />
      <Seleccion {...db} at={BORRADO} out={T1 - 0.2} color={C.rojo} r={26} />
      <Seleccion x={96} y={864} w={180} h={206} at={OSCAR + 0.12} out={COPIA - 0.35} color={C.blanco} />
      <Seleccion {...ficha} at={COPIA - 0.1} out={PONERLA - 0.2} color={C.blanco} />
      <Seleccion {...R1} at={MALA - 0.05} out={MEJOR - 0.25} color={C.rojo} r={26} />
      <Seleccion {...cp} at={A("otro") - 0.1} out={T3 - 0.25} color={C.blanco} r={26} />
      <Seleccion x={L} y={YR} w={W} h={HR} at={REGISTRO} out={REP - 0.2} color={C.blanco} r={26} />
      <Seleccion x={547} y={YL - 113} w={162} h={64} at={FINREP - 0.05} out={MINUTO - 0.35} color={C.verde} />
      <Seleccion x={X17 + 12} y={YR + 92} w={146} h={66} at={MINUTO - 0.12} out={LLEVA - 0.35} color={C.rojo} />
      <Seleccion {...cp} at={LLEVA - 0.12} out={CLIENTES - 0.2} color={C.verde} r={26} />
      <Seleccion {...db} at={CLIENTES} out={FUNCIONA - 0.25} color={C.verde} r={26} />
      <Seleccion x={690} y={YR + 14} w={292} h={58} at={FUNCIONA - 0.05} out={CTA - 0.2} color={C.ambar} />
      <Seleccion {...db} at={A("tips|mas")} color={C.verde} r={26} />

      {/* Orden de los pasos, para el fotograma que se guarda */}
      {([[592, 935, A("para")], [L, YR, A("perderte")], [L, 935, A("tips|mas")]] as const).map(([x, y, at], i) => (
        <div key={i} style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, background: C.blanco, color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, lineHeight: 1, opacity: vis(t, at) }}>{i + 1}</div>
      ))}

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
