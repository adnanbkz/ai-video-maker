// "Tu vídeo se pone borroso para que no se te pare" · estilo kodekloud · voz de Adnan (guion 14 del lote de 30)
// Un solo dibujo: el reproductor de Julia, los trozos que guarda YouTube y el camino que salta de la fila alta a la baja.
// Colores: violeta = Julia y su conexión, rojo = se para, verde = llega a tiempo. 1 segmento de barra = 1 MB = 1 segundo.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { clamp01, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Flecha, Fondo, HAND, Marca, MONO, P, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const BORROSO = A("borroso", 0);
const JULIA = A("julia", 0);
const TREN = A("tren");
const MALA = A("mala");
const YT = A("youtube", 1);
const GUARDA = A("guarda");
const VARIAS = A("varias");
const CORTADO = A("cortado");
const POCOS = A("pocos");
const UN = A("un", 0);
const CUATRO = A("4|cuatro", 0);
const CINCO = A("5|cinco", 0);
const UNO = A("uno", 0);
const AJULIA = A("a", 0);
const ENTRA = A("entra", 1);
const MEGA = A("1|un", 1);
const NITIDO = A("nitido");
const TARDARIA = A("tardaria");
const CINCO2 = A("5|cinco", 1);
const SOLO = A("solo");
const DURA = A("dura");
const CUATRO2 = A("4|cuatro", 1);
const ASI = A("asi");
const PARARIA = A("pararia");
const EL_B = A("el", 3);
const BORROSO2 = A("borroso", 1);
const UNO2 = A("uno", 1);
const REPRO = A("reproductor");
const NOTA = A("nota");
const CAMBIA = A("cambia");
const BORROSO3 = A("borroso", 2);
const SIGUIENTE = A("siguiente");
const QUE = A("quien|que", 3); // "¿Qué prefieres…": la transcripción pone "Quién"
const PREFIERES = A("prefieres");
const BORROSO4 = A("borroso", 3);
const PARADO = A("parado");
const CTA = A("sigueme");
const NOMBRE = A("para", 1);

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const FIN = QUE - 0.05; // el reproductor se parte en dos: borroso frente a parado

// ---------- el paisaje del vídeo (dibujo propio, en grises) ----------
// La misma escena dos veces: con trazo limpio y como cuadrados grandes calculados a partir de las mismas formas.
const LEJOS: P[] = [[0, 66], [26, 34], [48, 54], [78, 18], [108, 56], [130, 40], [160, 62]];
const NIEVE: P[][] = [[[26, 34], [16, 46.300], [23, 44], [27, 48], [33, 44], [36, 43.100]], [[78, 18], [65, 33.600], [73, 31], [79, 36], [85, 31], [91.700, 35.300]]];
const PINOS = [12, 24, 100, 138, 151];
const cerro = (x: number) => 66 + 5 * Math.sin(x / 22 + 0.6);
const alto = (ps: P[], x: number) => {
  for (let i = 1; i < ps.length; i++) if (x <= ps[i][0]) return ps[i - 1][1] + ((ps[i][1] - ps[i - 1][1]) * (x - ps[i - 1][0])) / (ps[i][0] - ps[i - 1][0]);
  return 90;
};
const globo = (v: number) => ({ x: 14 + ((v * 4) % 132), y: 20 + 3 * Math.sin(v * 0.9) });
const luz = (x: number, y: number, v: number) => {
  const g = globo(v);
  if (y > cerro(x)) {
    if (x > 50 && x < 70 && y > 66 && y < 80) return 226;
    return 38;
  }
  if (x > 47 && x < 73 && y > 57 && y <= 66) return 150;
  for (const p of PINOS) if (y > 48 && Math.abs(x - p) < (y - 47) * 0.32) return 26;
  if (Math.hypot(x - g.x, y - g.y) < 8) return 240;
  if (y > alto(LEJOS, x)) return y < alto(LEJOS, x) + 12 && (Math.abs(x - 78) < 14 || Math.abs(x - 26) < 10) ? 222 : 112;
  if (Math.hypot(x - 132, y - 20) < 9) return 250;
  return 62 + y * 0.35;
};
export const Paisaje: React.FC<{ v: number; pix: number; nx?: number; ny?: number }> = ({ v, pix, nx = 16, ny = 9 }) => {
  const g = globo(v);
  const cw = 160 / nx, ch = 90 / ny;
  const cols = Math.round(pix * nx);
  return (
    <svg width="100%" height="100%" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
      <rect width={160} height={90} fill="#48484B" />
      <rect y={30} width={160} height={60} fill="#545457" />
      <circle cx={132} cy={20} r={9} fill="#FAFAFA" />
      <path d={`M${LEJOS.map((p) => p.join(" ")).join("L")}L160 90L0 90Z`} fill="#707074" />
      <path d="M78 18L108 56L92 60L84 44Z" fill="#5E5E62" />
      {NIEVE.map((n, i) => <path key={i} d={`M${n.map((p) => p.join(" ")).join("L")}Z`} fill="#EDEDED" />)}
      <circle cx={g.x} cy={g.y} r={7.500} fill="#F0F0F0" />
      <path d={`M${g.x} ${g.y - 7.500}V${g.y + 7.500}M${g.x - 4} ${g.y - 6}Q${g.x - 6} ${g.y} ${g.x - 3} ${g.y + 7}M${g.x + 4} ${g.y - 6}Q${g.x + 6} ${g.y} ${g.x + 3} ${g.y + 7}`} stroke="#8A8A8A" strokeWidth={0.8} fill="none" />
      <path d={`M${g.x - 4} ${g.y + 6.500}L${g.x - 2} ${g.y + 11}M${g.x + 4} ${g.y + 6.500}L${g.x + 2} ${g.y + 11}`} stroke="#DADADA" strokeWidth={0.6} />
      <rect x={g.x - 2.500} y={g.y + 11} width={5} height={3.500} rx={0.8} fill="#2A2A2C" />
      <path d={`M0 90L${Array.from({ length: 33 }, (_, i) => `${i * 5} ${cerro(i * 5)}`).join("L")}L160 90Z`} fill="#262628" />
      {PINOS.map((p) => <path key={p} d={`M${p} 47L${p + 5} 58H${p + 3}L${p + 7} 69H${p - 7}L${p - 3} 58H${p - 5}Z`} fill="#19191B" />)}
      <rect x={50} y={65} width={20} height={14} fill="#E2E2E2" />
      <path d="M46.500 66L60 56L73.500 66Z" fill="#969696" />
      <rect x={53} y={69} width={5} height={5} fill="#3A3A3C" />
      <rect x={62} y={70} width={5} height={9} fill="#3A3A3C" />
      {Array.from({ length: cols * ny }, (_, k) => {
        const i = Math.floor(k / ny), j = k % ny;
        let s = 0;
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += luz((i + (a + 0.5) / 3) * cw, (j + (b + 0.5) / 3) * ch, v);
        const q = Math.round(s / 9 / 14) * 14;
        return <rect key={k} x={i * cw} y={j * ch} width={cw + 0.3} height={ch + 0.3} fill={`rgb(${q},${q},${q + 2})`} />;
      })}
    </svg>
  );
};

// ---------- el reproductor ----------
const altoRep = (w: number) => w * 0.5625 + w * 0.13;
const Reproductor: React.FC<{ x: number; y: number; w: number; v: number; pix: number; avance: number; parado: number; borde?: string; op?: number }> = ({ x, y, w, v, pix, avance, parado, borde, op = 1 }) => {
  const h = altoRep(w), hi = w * 0.5625, hb = h - hi;
  const s = hb * 0.4;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: op, borderRadius: 18, overflow: "hidden", background: C.hueco }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: hi }}>
        <Paisaje v={v} pix={pix} />
        <div style={{ position: "absolute", inset: 0, background: "#000", opacity: 0.62 * parado }} />
        <svg width={hi * 0.52} height={hi * 0.52} viewBox="0 0 100 100" style={{ position: "absolute", left: w / 2 - hi * 0.26, top: hi * 0.24, opacity: parado }}>
          <circle cx={50} cy={50} r={44} fill={C.hueco} stroke={C.rojo} strokeWidth={7} />
          <path d="M38 32V68M62 32V68" stroke={C.rojo} strokeWidth={11} strokeLinecap="round" />
        </svg>
      </div>
      <svg width={w} height={hb} style={{ position: "absolute", left: 0, top: hi }}>
        <path d={parado > 0.5 ? `M${hb * 0.5} ${hb / 2 - s / 2}v${s}M${hb * 0.5 + s * 0.6} ${hb / 2 - s / 2}v${s}` : `M${hb * 0.45} ${hb / 2 - s / 2}L${hb * 0.45 + s} ${hb / 2}L${hb * 0.45} ${hb / 2 + s / 2}Z`} fill={C.blanco} stroke={C.blanco} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={hb * 1.3} x2={w - hb * 0.5} y1={hb / 2} y2={hb / 2} stroke={C.flecha} strokeWidth={8} strokeLinecap="round" />
        <line x1={hb * 1.3} x2={hb * 1.3 + (w - hb * 1.8) * avance} y1={hb / 2} y2={hb / 2} stroke={C.blanco} strokeWidth={8} strokeLinecap="round" />
        <circle cx={hb * 1.3 + (w - hb * 1.8) * avance} cy={hb / 2} r={11} fill={C.blanco} />
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, border: `${borde ? 5 : 3}px solid ${borde ?? C.flecha}` }} />
    </div>
  );
};

// ---------- barras de tiempo: 106 px = 1 segundo en las tres ----------
const BX = 366, SEG = 106, BY = 1152, BH = 64, BP = 88;
const Barra: React.FC<{ i: number; nombre: string; n: number; at: number; paso: number; color: (k: number) => string; dato: string; datoAt: number; datoColor: string; dentro?: string; fuera: number }> = ({ i, nombre, n, at, paso, color, dato, datoAt, datoColor, dentro, fuera }) => {
  const { t } = useT();
  const y = BY + i * BP;
  return (
    <div style={{ opacity: vis(t, -1, fuera) }}>
      <Texto x={L + 4} y={y + BH / 2} size={34} color={C.blanco} at={at - 0.3}>{nombre}</Texto>
      {Array.from({ length: n }, (_, k) => (
        <div key={k} style={{ position: "absolute", left: BX + k * SEG, top: y, width: SEG - 6, height: BH, borderRadius: 8, background: color(k), opacity: ease(t, at + k * paso, 0.18), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.fondo }}>{dentro}</div>
      ))}
      <Texto x={L + W} y={y + BH / 2} size={52} tipo="dato" ancla="der" color={datoColor} at={datoAt}>{dato}</Texto>
    </div>
  );
};

export const YoutubeBorroso: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // ---------- el vagón de Julia: del reproductor suelto al vagón grande, al plegado y al resumen ----------
  const a1 = JULIA - 0.2, a2 = YT - 0.25;
  const pasa = (a: number, b: number, c: number, d: number) => (t < a2 ? tramo(t, a1, a, b) : t < FIN ? tramo(t, a2, b, c) : tramo(t, FIN, c, d));
  const vy = t < FIN ? tramo(t, a2, 520, 462) : 462;
  const vh = t < FIN ? tramo(t, a2, 480, 310) : tramo(t, FIN, 310, 448);
  const rx = pasa(L, 510, 580, 102), ry = pasa(540, 598, 479, 536), rw = pasa(W, 462, 400, 424);
  const jx = tramo(t, a2, 290, 184), jy = tramo(t, a2, 572, 522), js = tramo(t, a2, 150, 124);
  const cx = tramo(t, a2, 290, 420), cy = tramo(t, a2, 890, 632);
  const llenas = t < MALA ? 4 : Math.max(1, 4 - Math.floor((t - MALA) / 0.1) - 1);

  // ---------- el vídeo que se ve ----------
  const p0 = PARARIA - 0.34, p1 = EL_B;
  const v = t < p0 ? t : t < p1 ? p0 : t - (p1 - p0); // el vídeo no avanza mientras está parado
  const avance = 0.1 + 0.024 * v;
  const vB = FIN - (p1 - p0); // copia nítida: se queda clavada
  const pix = t < a1 + 0.3 ? ease(t, BORROSO, 0.35) - ease(t, a1, 0.25) : ease(t, SIGUIENTE, 0.45);
  const parado = ease(t, p0, 0.12) - ease(t, p1, 0.15);
  const bx = tramo(t, FIN, 580, 554);

  // ---------- YouTube: los trozos en dos filas ----------
  const q1 = NITIDO - 0.55;
  const yy = t < FIN ? tramo(t, q1, 880, 800) : tramo(t, FIN, 800, 946);
    const ph = tramo(t, q1, 132, 98);
  const sep = tramo(t, q1, 30, 20);
  const abre = tramo(t, VARIAS - 0.1, 0, 1);
  const yh = tramo(t, q1, 238 + 162 * abre, 306); // la tarjeta crece cuando aparece la segunda fila
  const corte = tramo(t, CORTADO, 0, 12, 0.4);
  const TX = 262, TW = 716;
  const pw = (TW - corte * 3) / 4;
  const px = (i: number) => TX + i * (pw + corte);
  const fy = (f: number) => yy + tramo(t, q1, 80, 72) + f * (ph + sep) * abre;
  const mid = (i: number, f: number): P => [px(i) + pw / 2, fy(f) + ph / 2];

  // ---------- el camino: empieza en la fila alta y salta a la baja ----------
  const camino: P[] = [[TX + 14, fy(0) + ph / 2], mid(0, 0), mid(1, 1), [TX + TW - 34, fy(1) + ph / 2]];
  const lar = camino.slice(1).map((p, i) => Math.hypot(p[0] - camino[i][0], p[1] - camino[i][1]));
  const total = lar.reduce((s, x) => s + x, 0);
  const hecho = lar[0] * ease(t, REPRO, 0.35) + lar[1] * tramo(t, CAMBIA + 0.05, 0, 1, 0.4) + lar[2] * tramo(t, SIGUIENTE, 0, 1, 0.55);
  const dCam = `M${camino.map((p) => p.join(" ")).join("L")}`;
  const altaFuera = ease(t, CAMBIA, 0.3);
  const falla = t >= p0;
  const rail = ((t * 260) % 84);
  const tren = vis(t, a1 + 0.35, a2 - 0.1);

  return (
    <Fondo>
      <Audio src={staticFile("mix/youtube-borroso.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={280} size={66} out={JULIA - 0.04} lineas={[
        [pal("Tu", -1), pal("vídeo", A("video", 0)), pal("se", A("se", 0)), pal("pone", A("pone")), pal("borroso", BORROSO)],
        [pal("para", A("para", 0)), pal("que", A("para", 0) + 0.1), pal("no", A("que", 0) + 0.02, C.verde), pal("se", A("no", 0), C.verde), pal("te", A("no", 0) + 0.05, C.verde), pal("pare", A("se", 1), C.verde)],
      ]} />
      <Escribe y={310} size={66} out={A("entra", 0) - 0.24} lineas={[[pal("Julia", JULIA + 0.2, C.violeta), pal("va", A("va")), pal("en", A("en", 0)), pal("el", A("el", 0)), pal("tren", TREN)]]} />
      <Escribe y={280} size={66} out={A("cada") - 0.24} lineas={[[pal("Entra", A("entra", 0)), pal("en", A("en", 1)), pal("una", A("una")), pal("zona", A("zona"))], [pal("con", A("con")), pal("mala", MALA, C.violeta), pal("cobertura", A("cobertura"), C.violeta)]]} />
      <Escribe y={280} size={66} out={A("imagina") - 0.24} lineas={[
        [pal("Cada", A("cada")), pal("vídeo,", A("video", 1)), pal("en", A("en", 2)), pal("varias", VARIAS)],
        [pal("calidades", A("calidades")), pal("y", A("y", 1)), pal("en", A("en", 3)), pal("trocitos", A("trocitos"))],
      ]} />
      <Escribe y={310} size={66} out={AJULIA - 0.24} lineas={[[pal("Un", UN), pal("trozo", A("trozo", 0)), pal("de", A("de", 2)), pal("4", CUATRO), pal("segundos", A("segundos", 1))]]} />
      <Escribe y={280} size={66} out={NITIDO - 0.24} lineas={[
        [pal("A", AJULIA), pal("Julia", A("julia", 1), C.violeta), pal("le", A("le")), pal("entra", ENTRA)],
        [pal("1", MEGA), pal("mega", A("mega")), pal("por", A("por")), pal("segundo", A("por") + 0.06)],
      ]} />
      <Escribe y={280} size={66} out={EL_B - 0.24} lineas={[
        [pal("El", NITIDO), pal("nítido", NITIDO + 0.1), pal("tarda", TARDARIA, C.rojo), pal("más", TARDARIA + 0.2, C.rojo)],
        [pal("de", SOLO), pal("lo", SOLO + 0.08), pal("que", SOLO + 0.16), pal("dura", DURA)],
      ]} />
      <Escribe y={310} size={66} out={A("lo") - 0.24} lineas={[[pal("El", EL_B), pal("borroso", BORROSO2), pal("sí", A("llega") - 0.1, C.verde), pal("llega", A("llega"), C.verde)]]} />
      <Escribe y={280} size={66} out={QUE - 0.24} lineas={[
        [pal("El", A("lo")), pal("reproductor", A("lo") + 0.1)],
        [pal("cambia", CAMBIA), pal("al", A("el", 5)), pal("borroso", BORROSO3 - 0.06, C.verde)],
      ]} />
      <Escribe y={310} size={66} out={CTA - 0.24} lineas={[[pal("¿Borroso", PREFIERES - 0.1, C.verde), pal("o", A("verlo", 0)), pal("parado?", A("verlo", 0) + 0.12, C.rojo)]]} />
      <Escribe y={280} size={66} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 9))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* El vagón */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: tren }}>
        <rect x={190} y={496} width={700} height={40} rx={18} fill={C.caja} stroke={C.linea} strokeWidth={2} />
        {[190, 300, 780, 890].map((x) => <g key={x}><circle cx={x} cy={1030} r={40} fill={C.caja2} stroke={C.gris} strokeWidth={6} /><circle cx={x} cy={1030} r={9} fill={C.gris} /></g>)}
        <line x1={0} x2={1080} y1={1075} y2={1075} stroke={C.gris} strokeWidth={8} />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={i * 84 - rail} y={1086} width={44} height={14} rx={4} fill={C.flecha} />)}
      </svg>
      <Tarjeta x={L} y={vy} w={W} h={vh} at={a1 + 0.3} />

      {/* Julia y su conexión */}
      <Persona x={jx} y={jy} nombre="Julia" size={js} at={a1 + 0.35} out={FIN - 0.15} />
      <svg width={128} height={84} style={{ position: "absolute", left: cx - 64, top: cy - 84, opacity: vis(t, TREN, FIN - 0.15) }}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 34} y={84 - (i + 1) * 21} width={26} height={(i + 1) * 21} rx={6} fill={i < llenas ? C.violeta : C.linea} />)}
      </svg>
      <Texto x={cx} y={cy + 40} size={34} ancla="centro" color={C.gris} at={TREN + 0.1} out={MEGA - 0.25}>cobertura</Texto>
      <Texto x={420} y={682} size={56} tipo="dato" ancla="centro" color={C.violeta} at={MEGA} out={FIN - 0.15}>1 MB/s</Texto>
      <Texto x={L + W / 2} y={498} size={40} ancla="centro" color={C.violeta} at={FIN + 0.35}>Julia · <span style={{ fontFamily: MONO, fontWeight: 700 }}>1 MB/s</span></Texto>

      {/* Reproductores: el nítido sale de detrás del borroso */}
      {t >= FIN ? <Reproductor x={bx} y={ry} w={rw} v={vB} pix={0} avance={0.1 + 0.024 * vB} parado={ease(t, FIN + 0.4, 0.15)} borde={t > FIN + 0.4 ? C.rojo : undefined} /> : null}
      <Reproductor x={rx} y={ry} w={rw} v={v} pix={pix} avance={avance} parado={parado} borde={parado > 0.4 ? C.rojo : t > FIN + 0.4 || (t > A("se", 1) && t < a1) ? C.verde : undefined} />
      <Texto x={102 + 212} y={870} size={38} ancla="centro" color={C.verde} at={BORROSO4 - 0.25}>borroso: sigue</Texto>
      <Texto x={554 + 212} y={870} size={38} ancla="centro" color={C.rojo} at={PARADO - 0.35}>nítido: se para</Texto>

      {/* YouTube guarda los trozos */}
      <Tarjeta x={L} y={yy} w={W} h={yh} at={YT + 0.15}>
        <div style={{ position: "absolute", left: 24, top: 20, fontFamily: HAND, fontSize: 38, lineHeight: 1.1, color: C.blanco }}>YouTube</div>
      </Tarjeta>
      <div style={{ opacity: vis(t, YT + 0.15) }}>
        {[1, 0].map((f) => (
          <React.Fragment key={f}>
            {[0, 1, 2, 3].map((i) => {
              const malo = f === 0 && i === 1 && falla;
              const bueno = f === 1 && i === 1 && t >= UNO2;
              return (
                <div key={i} style={{ position: "absolute", left: px(i), top: fy(f), width: pw + (corte < 0.5 ? 1 : 0), height: ph, borderRadius: clamp01(corte / 12) * 12, overflow: "hidden", opacity: (f === 0) === i > 0 ? 1 - 0.65 * altaFuera : 1 }}>
                  <Paisaje v={3 + i * 7} pix={f} nx={10} ny={6} />
                  {malo || bueno ? <div style={{ position: "absolute", inset: 0, borderRadius: 12, border: `6px solid ${malo ? C.rojo : C.verde}` }} /> : null}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <Texto x={L + 24} y={fy(0) + ph / 2} size={38} color={C.gris} at={GUARDA} out={VARIAS - 0.2}>vídeo</Texto>
      {["alta", "baja"].map((n, f) => (
        <React.Fragment key={n}>
          <Texto x={L + 24} y={fy(f) + ph / 2 - 22 * ease(t, [CINCO, UNO][f] - 0.25, 0.2)} size={38} color={C.blanco} at={VARIAS + 0.25 + f * 0.15}>{n}</Texto>
          <Texto x={L + 24} y={fy(f) + ph / 2 + 24} size={44} tipo="dato" color={C.blanco} at={[CINCO, UNO][f]}>{["5 MB", "1 MB"][f]}</Texto>
        </React.Fragment>
      ))}
      {/* cuánto dura un trozo */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, POCOS) }}>
        {[-1, 1].map((s) => {
          const m = px(1) + pw / 2, e = m + (s * pw) / 2, y = fy(0) - 34;
          return <path key={s} d={`M${e} ${y - 13}V${y + 13}M${e} ${y}H${m + s * tramo(t, CUATRO - 0.2, 64, 40, 0.3)}`} stroke={C.gris} strokeWidth={4} strokeLinecap="round" />;
        })}
      </svg>
      <Texto x={px(1) + pw / 2} y={fy(0) - 34} size={34} tipo="dato" ancla="centro" at={POCOS} out={CUATRO - 0.2}>pocos s</Texto>
      <Texto x={px(1) + pw / 2} y={fy(0) - 34} size={40} tipo="dato" ancla="centro" at={CUATRO}>4 s</Texto>

      {/* Lo que le entra a Julia */}
      <Flecha de={[420, 872]} a={[420, 784]} at={ENTRA - 0.3} out={q1 - 0.1} color={C.violeta} />

      {/* Tiempos a la misma escala */}
      <Barra i={0} nombre="nítido: tarda" n={5} at={TARDARIA} paso={0.22} dentro="1 MB" color={(k) => (k === 4 && t >= CUATRO2 ? C.rojo : C.blanco)} dato="5 s" datoAt={CINCO2} datoColor={t >= CUATRO2 ? C.rojo : C.blanco} fuera={FIN - 0.2} />
      <Barra i={1} nombre="el trozo dura" n={4} at={DURA - 0.1} paso={0.1} color={() => C.flecha} dato="4 s" datoAt={CUATRO2} datoColor={C.blanco} fuera={FIN - 0.2} />
      <Barra i={2} nombre="borroso: tarda" n={1} at={A("llega") + 0.1} paso={0.1} dentro="1 MB" color={() => C.verde} dato="1 s" datoAt={UNO2} datoColor={C.verde} fuera={FIN - 0.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, ASI - 0.1, FIN - 0.2) }}>
        <line x1={BX + 4 * SEG - 3} x2={BX + 4 * SEG - 3} y1={BY - 14} y2={BY + BP + BH + 12 + tramo(t, BORROSO2, 0, BP, 0.4)} stroke={C.gris} strokeWidth={4} strokeDasharray="4 12" strokeLinecap="round" />
      </svg>
      <Texto x={540} y={t < FIN ? tramo(t, q1, 1330, 1456) : tramo(t, FIN, 1456, 1420)} size={34} ancla="centro" color={C.gris} at={CINCO - 0.2}>números de ejemplo</Texto>

      {/* El camino que sigue el reproductor */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: vis(t, REPRO) }}>
        <path d={dCam} fill="none" stroke={C.fondo} strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${hecho} ${total + 50}`} />
        <path d={dCam} fill="none" stroke={C.verde} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${hecho} ${total + 50}`} />
        {[mid(0, 0), mid(1, 1), mid(2, 1)].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={15} fill={C.verde} stroke={C.fondo} strokeWidth={6} opacity={ease(t, [REPRO + 0.3, CAMBIA + 0.42, SIGUIENTE + 0.3][i], 0.15)} />)}
        <path d="M-20 -20L4 0L-20 20" transform={`translate(${camino[3][0]} ${camino[3][1]})`} fill="none" stroke={C.fondo} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" opacity={ease(t, SIGUIENTE + 0.5, 0.15)} />
        <path d="M-20 -20L4 0L-20 20" transform={`translate(${camino[3][0]} ${camino[3][1]})`} fill="none" stroke={C.verde} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={ease(t, SIGUIENTE + 0.5, 0.15)} />
      </svg>

      <Texto x={540} y={1338} size={46} ancla="centro" at={NOMBRE}><span style={{ color: C.gris }}>Se llama</span> calidad adaptativa</Texto>

      {/* Una sola selección a la vez */}
      <Seleccion x={cx - 96} y={cy - 98} w={192} h={164} at={MALA - 0.1} out={a2 - 0.2} color={C.violeta} />
      <Seleccion x={L + 14} y={fy(1) - 4} w={W - 28} h={ph + 8} at={A("calidades") - 0.1} out={CORTADO - 0.2} color={C.blanco} />
      <Seleccion x={px(1)} y={fy(0)} w={pw} h={ph} at={UN - 0.1} out={UNO - 0.35} color={C.blanco} />
      <Seleccion x={px(1)} y={fy(1)} w={pw} h={ph} at={UNO - 0.1} out={AJULIA - 0.1} color={C.blanco} />
      <Seleccion x={L + 18} y={vy + 18} w={456} h={vh - 36} at={A("julia", 1) - 0.1} out={q1 - 0.1} color={C.violeta} />
      <Seleccion x={px(1)} y={fy(0)} w={pw} h={ph} at={NITIDO - 0.05} out={SOLO - 0.2} color={C.blanco} />
      <Seleccion x={L} y={BY + BP - 4} w={W} h={BH + 8} at={SOLO} out={p0 - 0.25} color={C.blanco} />
      <Seleccion x={rx} y={ry} w={rw} h={altoRep(rw)} at={p0} out={EL_B - 0.15} color={C.rojo} r={24} />
      <Seleccion x={px(1)} y={fy(1)} w={pw} h={ph} at={BORROSO2 - 0.1} out={REPRO - 0.35} color={C.verde} />
      <Seleccion x={rx} y={ry} w={rw} h={altoRep(rw)} at={REPRO - 0.1} out={CAMBIA - 0.15} color={C.blanco} r={24} />
      <Seleccion x={px(1)} y={fy(1)} w={pw} h={ph} at={BORROSO3 - 0.05} out={FIN - 0.2} color={C.verde} />
      <Seleccion x={rx} y={ry} w={rw} h={altoRep(rw)} at={BORROSO4 - 0.1} out={PARADO - 0.4} color={C.verde} r={24} />
      <Seleccion x={bx} y={ry} w={rw} h={altoRep(rw)} at={PARADO - 0.15} out={NOMBRE - 0.3} color={C.rojo} r={24} />

      {/* Los megas que viajan, por encima de todo */}
      <Paquete puntos={[[420, 850], [420, 700]]} at={ENTRA} dur={0.6} texto="1 MB" />
      <Paquete puntos={[[420, 850], [420, 800]]} at={A("mega")} dur={0.5} texto="1 MB" />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
