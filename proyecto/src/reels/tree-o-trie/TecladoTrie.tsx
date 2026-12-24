// "¿Cómo adivina el móvil lo que escribes?" (tree / trie) · estilo kodekloud · voz de Adnan (guion 17 del lote de 30)
// Un solo dibujo: el móvil de Mateo se pliega a la izquierda y a su derecha crece el árbol de letras (trie).
// Colores: cian = lo que escribe Mateo (cam), verde = lo que completa el móvil, ámbar = la pega (memoria).
// Árbol exacto: c-a-m-i y de la i salen ó-n, s-a y n-o. Tres palabras de 6 letras = 18; casillas del árbol = 10.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolateColors, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Marca, MONO, P, Palabra, Paquete, Persona, Seleccion, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const TRES = A("tres", 0);
const SABE = A("sabe");
const MATEO = A("mateo");
const CAM = A("cam");
const SUG = [A("camion"), A("camisay"), A("camino", 0)]; // la transcripción pega "camisa y"
const PODRIA = A("podria");
const ESAS = A("esas", 0);
const HAY = A("hay");
const GUARDAR = A("guardar");
const COMO = A("como", 1);
const LC = A("c");
const LA = A("a", 1);
const LM = A("m");
const SOLO = A("solo");
const SALIDAS = A("salidas");
const EXISTEN = A("existen");
const TRIE = A("trie");
const COMPARTEN = A("comparten");
const SUMAN = A("suman");
const N18 = A("18");
const CABEN = A("caben");
const N10 = A("10");
const PEGA = A("pega");
const CASILLA = A("casilla");
const RECUERDA = A("recuerda");
const APUNTA = [RECUERDA, A("donde", 1), A("ir")];
const ESO = A("eso");
const ACEPTAS = A("aceptas");
const SUGERENCIAS = A("sugerencias");
const QUITADAS = A("quitadas");
const CTA = A("sigueme");
const PERDERTE = A("perderte");

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const cubic = Easing.inOut(Easing.cubic);

// ---------- el árbol ----------
const N = 88;
const CX = 655;
const DX = [-235, 0, 235];
const YN = [544, 680, 816, 952, 1136, 1272];
const YP = 1366, HP = 80, WP = 204; // palabras, al final de cada rama
const PALABRAS = ["camión", "camisa", "camino"];
const LUZ = [LC, LA, LM, SOLO, SALIDAS, SALIDAS + 0.25];
const colorDe = (nivel: number) => (nivel < 3 ? C.cian : C.verde);

// Una letra del árbol. Al estirarse (e = 0..1) enseña a qué letras apunta
const Casilla: React.FC<{ x: number; y: number; l: string; at: number; luz: number; color: string; sig?: string[]; e?: number; sigAt?: number[] }> = ({ x, y, l, at, luz, color, sig = [], e = 0, sigAt = [] }) => {
  const { t } = useT();
  const w = N + 98 * e;
  const col = interpolateColors(ease(t, luz, 0.2), [0, 1], [C.gris, color]);
  const borde = interpolateColors(ease(t, luz, 0.2), [0, 1], [C.linea, color]);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - N / 2, width: w, height: N, boxSizing: "border-box", borderRadius: 18, background: C.caja, border: `4px solid ${borde}`, overflow: "hidden", opacity: vis(t, at), fontFamily: MONO, fontWeight: 700, fontSize: 56, lineHeight: 1 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: N - 8, height: N - 8, display: "flex", alignItems: "center", justifyContent: "center", color: col }}>{l}</div>
      {sig.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: N - 8 + i * 98, top: 13, width: 88, height: N - 34, borderRadius: 10, background: C.caja2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: C.ambar, fontSize: 42, opacity: vis(t, (sigAt[i] ?? 1e9) - 0.12, ACEPTAS - 0.14) }}>
          <svg width={26} height={24} viewBox="0 0 26 24"><path d="M2 12H23M14 3l9 9-9 9" fill="none" stroke={C.ambar} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
          {s}
        </div>
      ))}
    </div>
  );
};

const Completa: React.FC<{ p: string }> = ({ p }) => (
  <span><span style={{ color: C.cian }}>cam</span><span style={{ color: C.verde }}>{p.slice(3)}</span></span>
);

// ---------- el móvil ----------
const TECLAS = ["qwertyuiop", "asdfghjklñ", "zxcvbnm"];
const PULSA: Record<string, number> = { c: CAM - 0.05, a: CAM + 0.1, m: CAM + 0.25 };

const Movil: React.FC<{ x: number; y: number; w: number; h: number; mini: number; apagadas: number }> = ({ x, y, w, h, mini, apagadas }) => {
  const { t } = useT();
  const m = w * 0.045;
  const escritas = Object.values(PULSA).filter((p) => t >= p).length;
  const iw = w - 2 * m - 8;
  const paso = iw / 10;
  const hueco = 8 - 4 * mini;
  const yk = h * 0.56, hk = (h * 0.405) / 4;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 52 - 18 * mini, background: C.caja, border: `4px solid ${C.flecha}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: "38%", width: "24%", top: h * 0.028, height: h * 0.014, borderRadius: 9, background: C.linea }} />
      {/* lo que escribe Mateo */}
      <div style={{ position: "absolute", left: m, top: h * 0.075, width: iw, height: h * 0.27, boxSizing: "border-box", borderRadius: 22, background: C.hueco, border: `2px solid ${C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 150 - 68 * mini, lineHeight: 1, color: C.cian }}>
        {["c", "a", "m"].map((l, i) => (
          <span key={l} style={{ position: "relative", height: "1em", width: "0.64em", textAlign: "center" }}>
            <span style={{ opacity: ease(t, PULSA[l], 0.12) }}>{l}</span>
            <span style={{ position: "absolute", left: "8%", right: "8%", bottom: "-0.04em", height: 8, borderRadius: 4, background: t < TRES + i * 0.16 ? C.gris : C.cian, opacity: 1 - ease(t, PULSA[l], 0.12) }} />
          </span>
        ))}
        <span style={{ position: "absolute", left: `calc(50% + ${escritas - 1.5} * 0.64em)`, top: "50%", transform: "translate(-50%, -46%)", width: 6, height: "0.8em", background: C.blanco, opacity: Math.floor(t * 2) % 2 === 0 ? 1 : 0.15 }} />
      </div>
      {/* las tres sugerencias */}
      {PALABRAS.map((p, i) => (
        <div key={p} style={{ position: "absolute", left: m + (i * (iw + hueco)) / 3, top: h * 0.385, width: (iw - 2 * hueco) / 3, height: h * 0.115, borderRadius: 14 - 6 * mini, background: C.fila, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 48, lineHeight: 1, whiteSpace: "nowrap" }}>
          <span style={{ position: "absolute", fontSize: 58, color: t < SABE ? C.gris : C.verde, opacity: 1 - ease(t, SUG[i] - 0.05, 0.12) }}>?</span>
          <span style={{ opacity: ease(t, SUG[i] - 0.02, 0.12) * (1 - ease(mini, 0, 0.45)) }}><Completa p={p} /></span>
          <div style={{ position: "absolute", inset: "30% 14%", borderRadius: 6, background: C.verde, opacity: ease(mini, 0.3, 0.6) * (1 - 0.8 * apagadas) }} />
        </div>
      ))}
      {/* teclado */}
      {TECLAS.map((f, r) => f.split("").map((l, i) => {
        const pul = PULSA[l] ? ease(t, PULSA[l], 0.06) * (1 - ease(t, PULSA[l] + 0.5, 0.25)) : 0;
        return (
          <div key={l} style={{ position: "absolute", left: m + (i + (10 - f.length) / 2) * paso + hueco / 2, top: yk + r * hk + hueco / 2, width: paso - hueco, height: hk - hueco, borderRadius: 10 - 6 * mini, background: interpolateColors(pul, [0, 1], [C.linea, C.cian]), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, lineHeight: 1, color: interpolateColors(pul, [0, 1], [C.blanco, C.fondo]) }}>
            <span style={{ opacity: 1 - ease(mini, 0, 0.3) }}>{l}</span>
          </div>
        );
      }))}
      <div style={{ position: "absolute", left: m + paso * 2.5, top: yk + 3 * hk + hueco / 2, width: paso * 5, height: hk - hueco, borderRadius: 10 - 6 * mini, background: C.linea }} />
    </div>
  );
};

const DICC = ["ábaco", "abanico", "abeja", "abono", "abrigo", "aceite", "acera", "actor", "agua"];
const PASO = 0.26;

export const TecladoTrie: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  // Móvil: grande y centrado → deja sitio a Mateo → plegado a la izquierda (primero encoge en alto, luego se aparta)
  const p1 = MATEO - 0.32, p2 = PODRIA - 0.12;
  const mini = ease(t, p2 + 0.1, 0.55, cubic);
  const mx = t < p2 ? tramo(t, p1, 230, 382, 0.45) : tramo(t, p2 + 0.25, 382, 78, 0.45);
  const mw = tramo(t, p2 + 0.25, 620, 250, 0.45);
  const mh = tramo(t, p2, 920, 440, 0.4);
  const tira = { y: 500 + 920 * 0.385 + 4, h: 920 * 0.115 };

  // Diccionario
  const dic = ease(t, p2 + 0.62, 0.2) * (1 - ease(t, GUARDAR - 0.1, 0.2)) * (1 - 0.6 * ease(t, HAY, 0.3));
  const fila = DICC.reduce((s, _, i) => s + (i ? ease(t, ESAS + i * PASO - 0.1, 0.16, cubic) : 0), 0);

  // Árbol: s = 1 las tres palabras sueltas (18 letras), s = 0 comparten el principio (10 casillas)
  const s = ease(t, SUMAN - 0.45, 0.55, cubic) - ease(t, CABEN, 0.5, cubic);
  const nace = (nivel: number) => COMO + nivel * 0.13;
  const cierra = 1 - ease(t, ACEPTAS - 0.18, 0.3, cubic);
  const eI = APUNTA.reduce((v, a) => v + ease(t, a - 0.18, 0.28, cubic), 0) * cierra; // casillas abiertas en la i
  const eT = ease(t, ESO + 0.05, 0.3, cubic) * cierra;
  const xCol = (c: number, nivel: number) => CX + (nivel < 4 ? DX[c] * s : DX[c]);
  const cols = s > 0.002 ? [0, 2, 1] : [1];
  const finAmbar = ACEPTAS - 0.25;
  const apagadas = ease(t, QUITADAS - 0.1, 0.25) - ease(t, CTA + 0.1, 0.3);
  const ySel = YN[0] + (YN[1] - YN[0]) * (ease(t, LA - 0.3, 0.25, cubic) + ease(t, LM - 0.3, 0.25, cubic));
  const xc = CX - (N + 98 * eT) / 2 - 24;

  const flechas: React.ReactNode[] = [];
  for (let n = 0; n < 6; n++)
    for (const c of n < 3 ? cols : [0, 1, 2]) {
      const de: P = [xCol(c, n), YN[n] + N / 2 + 6];
      const a: P = [n < 5 ? xCol(c, n + 1) : CX + DX[c], n < 5 ? YN[n + 1] - N / 2 - 8 : YP - 8];
      const amb = n === 3 ? APUNTA[c] : ESO + 0.2;
      flechas.push(
        <React.Fragment key={`${n}-${c}`}>
          <Flecha de={de} a={a} at={nace(n + 1) - 0.05} />
          <Flecha de={de} a={a} at={(n < 5 ? LUZ[n + 1] : EXISTEN) - 0.3} color={colorDe(n + 1)} grosor={5} />
          {n < 5 ? <Flecha de={de} a={a} at={amb} out={finAmbar} color={C.ambar} grosor={6} /> : null}
        </React.Fragment>
      );
    }

  return (
    <Fondo>
      <Audio src={staticFile("mix/tree-o-trie.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={276} size={72} out={MATEO - 0.24} lineas={[
        [pal("¿Cómo", -1), pal("adivina", A("adivina"), C.verde), pal("el", A("el", 0)), pal("móvil", A("movil", 0))],
        [pal("lo", A("lo")), pal("que", A("que", 0)), pal("escribes?", A("escribes", 0), C.cian)],
      ]} />
      <Escribe y={320} size={72} out={PODRIA - 0.24} lineas={[[pal("Mateo", MATEO), pal("escribe", A("pone")), pal("«cam»", CAM, C.cian)]]} />
      <Escribe y={276} size={64} out={HAY + 0.11} lineas={[
        [pal("Comparar", A("comparar")), pal("esas", ESAS), pal("letras", A("letras", 1))],
        [pal("con", A("con")), pal("todo", A("todo")), pal("el", A("el", 2)), pal("diccionario", A("diccionario"))],
      ]} />
      <Escribe y={276} size={68} out={SOLO - 0.24} lineas={[
        [pal("Un", HAY + 0.35), pal("atajo", HAY + 0.4), pal("mejor:", HAY + 0.52)],
        [pal("un", A("un", 1)), pal("camino", A("camino", 1)), pal("de", A("de", 0)), pal("letras", A("letras", 2))],
      ]} />
      <Escribe y={320} size={68} out={TRIE - 0.2} lineas={[[pal("Solo", SOLO), pal("salidas", SOLO + 0.25), pal("que", SOLO + 0.55), pal("existen", SOLO + 0.75)]]} />
      <Escribe y={306} size={92} out={COMPARTEN - 0.24} lineas={[[pal("Se", TRIE + 0.04), pal("llama", TRIE + 0.04), pal("trie", TRIE + 0.1)]]} />
      <Escribe y={320} size={68} out={SUMAN - 0.1} lineas={[[pal("Comparten", COMPARTEN), pal("el", A("el", 3)), pal("principio", A("principio"))]]} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 296, height: 130, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontFamily: HAND, fontSize: 54, lineHeight: 1, color: C.blanco, opacity: 1 - ease(t, PEGA, 0.2) }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 124, opacity: ease(t, N18 - 0.05, 0.15) }}>18</span>
        <span style={{ opacity: ease(t, N18 + 0.1, 0.18) }}>letras</span>
        <svg width={84} height={40} viewBox="0 0 84 40" style={{ opacity: ease(t, CABEN, 0.2) }}><path d="M6 20H76M58 6l18 14-18 14" fill="none" stroke={C.gris} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 124, opacity: ease(t, N10 - 0.05, 0.15) }}>10</span>
        <span style={{ opacity: ease(t, N10 + 0.05, 0.18) }}>casillas</span>
      </div>
      <Escribe y={276} size={62} out={ACEPTAS - 0.24} lineas={[
        [pal("La", PEGA + 0.26, C.ambar), pal("pega:", PEGA + 0.3, C.ambar), pal("recordar", RECUERDA), pal("adónde", APUNTA[1]), pal("ir", APUNTA[2])],
        [pal("ocupa", ESO + 0.1, C.ambar), pal("memoria", ESO + 0.4, C.ambar)],
      ]} />
      <Escribe y={276} size={66} out={CTA - 0.02} lineas={[
        [pal("¿Aceptas", ACEPTAS), pal("las", A("las", 3)), pal("sugerencias", SUGERENCIAS, C.verde)],
        [pal("o", A("o")), pal("las", A("las", 4)), pal("tienes", A("tienes")), pal("quitadas?", QUITADAS - 0.1)],
      ]} />
      <Escribe y={276} size={68} lineas={[[pal("Sígueme", CTA + 0.22), pal("en", CTA + 0.3)], [pal("noticiasde.ia", A("noticias"), C.cian)]]} />

      {/* Mateo y su móvil */}
      <Persona x={203} y={966} nombre="Mateo" color={C.cian} size={108} at={MATEO - 0.02} />
      <Movil x={mx} y={500} w={mw} h={mh} mini={mini} apagadas={apagadas} />

      {/* La forma lenta: el diccionario entero */}
      {dic > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: dic }}>
          <Flecha de={[340, 592]} a={[416, 592]} at={ESAS - 0.2} color={C.cian} />
          <Tarjeta x={430} y={500} w={572} h={936} titulo="Diccionario" icono="agenda" />
          {DICC.map((d, i) => <Fila key={d} x={452} y={592 + i * 84} w={528} h={74} izq={d} der={<span style={{ opacity: ease(t, ESAS + i * PASO, 0.15) }}>≠ cam</span>} apagada={ease(t, ESAS + (i + 1) * PASO - 0.05, 0.2)} />)}
          <Texto x={716} y={1390} size={36} ancla="centro" color={C.gris}>y todas las demás…</Texto>
        </div>
      ) : null}

      {/* El atajo: el árbol de letras */}
      {[[COMO, SUMAN - 0.65], [CABEN + 0.5, 1e9]].map(([e, o], i) => (
        <React.Fragment key={i}>
          <Flecha de={[340, YN[0]]} a={[xc, YN[0]]} at={e} out={o} />
          <Flecha de={[340, YN[0]]} a={[xc, YN[0]]} at={i ? e : LC - 0.3} out={o} color={C.cian} grosor={5} />
        </React.Fragment>
      ))}
      {flechas}
      {/* repaso final: lo escrito entra por cam y se reparte en tres */}
      <Paquete puntos={[[340, YN[0]], [CX, YN[0]], [CX, YN[3]]]} at={PERDERTE - 0.2} dur={0.95} color={C.cian} />
      {DX.map((d, i) => <Paquete key={i} puntos={[[CX, YN[3]], [CX + d, YN[4]], [CX + d, YP + 30]]} at={PERDERTE + 0.75} dur={0.8} color={C.verde} />)}

      {[0, 1, 2, 3].map((n) => cols.map((c) => (
        <Casilla key={`${n}-${c}`} x={xCol(c, n)} y={YN[n]} l={PALABRAS[c][n]} at={nace(n)} luz={LUZ[n]} color={colorDe(n)} sig={n === 3 ? ["ó", "s", "n"] : [PALABRAS[c][n + 1]]} e={n === 3 ? eI : eT} sigAt={n === 3 ? APUNTA : [ESO + 0.2]} />
      )))}
      {[4, 5].map((n) => DX.map((d, c) => (
        <Casilla key={`${n}-${c}`} x={CX + d} y={YN[n]} l={PALABRAS[c][n]} at={nace(n)} luz={LUZ[n]} color={C.verde} sig={n === 4 ? [PALABRAS[c][5]] : []} e={n === 4 ? eT : 0} sigAt={[ESO + 0.2]} />
      )))}

      {/* Las tres palabras: salen de las sugerencias del móvil y esperan al final de cada rama */}
      {PALABRAS.map((p, i) => {
        const v = GUARDAR + 0.15 + (2 - i) * 0.13;
        const apag = 0.4 * (ease(t, v + 0.7, 0.3) - ease(t, EXISTEN - 0.05, 0.2)) + 0.5 * apagadas;
        return (
          <div key={p} style={{ position: "absolute", left: tramo(t, v, 203, CX + DX[i], 0.55) - WP / 2, top: tramo(t, v, 656, YP, 0.55), width: WP, height: HP, boxSizing: "border-box", borderRadius: 16, background: C.caja2, border: `3px solid ${t > EXISTEN - 0.05 ? C.verde : C.linea}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 46, lineHeight: 1, opacity: vis(t, v) * (1 - apag) }}>
            <Completa p={p} />
            <div style={{ position: "absolute", left: 22, top: HP / 2 - 5, height: 5, width: (WP - 50) * apagadas, background: C.blanco }} />
          </div>
        );
      })}

      {/* Una sola selección a la vez */}
      <Seleccion x={262} y={tira.y} w={556} h={tira.h} at={SABE - 0.1} out={MATEO - 0.55} color={C.verde} r={20} />
      <Seleccion x={414} y={500 + 920 * 0.075 + 4} w={556} h={920 * 0.27} at={CAM - 0.1} out={SUG[0] - 0.4} color={C.cian} r={26} />
      <Seleccion x={414} y={tira.y} w={556} h={tira.h} at={SUG[0] - 0.1} out={p2 - 0.2} color={C.verde} r={20} />
      <Seleccion x={452} y={592 + fila * 84} w={528} h={74} at={ESAS - 0.1} out={HAY - 0.05} color={C.blanco} r={16} />
      <Seleccion x={CX - N / 2} y={ySel - N / 2} w={N} h={N} at={LC - 0.1} out={SOLO - 0.1} color={C.cian} r={24} />
      <Seleccion x={CX + DX[0] - N / 2} y={YN[4] - N / 2} w={470 + N} h={N} at={SALIDAS - 0.1} out={TRIE - 0.35} color={C.verde} r={24} />
      <Seleccion x={CX + DX[0] - N / 2 - 10} y={YN[0] - N / 2} w={490 + N} h={YN[5] - YN[0] + N} at={TRIE - 0.1} out={COMPARTEN - 0.35} color={C.blanco} r={28} />
      <Seleccion x={CX - N / 2} y={YN[0] - N / 2} w={N} h={YN[3] - YN[0] + N} at={COMPARTEN - 0.1} out={SUMAN - 0.65} color={C.blanco} r={24} />
      <Seleccion x={CX - (N + 98 * eI) / 2} y={YN[3] - N / 2} w={N + 98 * eI} h={N} at={CASILLA - 0.1} out={ESO - 0.1} color={C.ambar} r={24} />
      <Seleccion x={CX + DX[0] - WP / 2} y={YP} w={470 + WP} h={HP} at={SUGERENCIAS - 0.1} out={QUITADAS - 0.3} color={C.verde} r={22} />

      <Seleccion x={CX - N / 2} y={YN[0] - N / 2} w={N} h={YN[2] - YN[0] + N} at={PERDERTE + 0.85} color={C.cian} r={24} />

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
