// Reel "Cómo usa Claude Code su creador, hoy" (2026-12-24), estilo kodekloud. Fuente: hilo de Boris Cherny en X
// (x.com/bcherny/status/2135821781680509089, 23-dic-2026). Capturas reales de cada tweet (embed oficial de X, tema
// oscuro, sin recortar) en public/boris2/<id>.png; info.jsonl = tamaño y caja de la primera línea de cada tweet.
// Un solo dibujo: el número del truco y su título a rotulador arriba, la fila de los 12 trucos que se va encendiendo y
// el tweet real debajo, con la selección sobre la frase que da el truco. Final: los 12 en una lista que se guarda.
// Colores: ámbar = selección y el truco nº 12 · cian = Claude Code · violeta = Boris · verde = trucos ya contados.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import timingJson from "./timing.json";
import info from "./capturas.json";
import { Timing, ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fondo, HAND, MONO, Marca, Palabra, Seleccion, aRitmo, useFuentes, vis } from "../../estilos/kodekloud/kit";

const timing = timingJson as Timing;
const W = timing.words;
const A = makeA(W);
export const DURATION = W[W.length - 1].end + 1.0;

type Cap = { id: string; w: number; h: number; line: { x: number; y: number; w: number; h: number } };
const CAPS = info as Cap[];

const NUM = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const INI = NUM.map((n) => (n === "12" ? A("12", 1) : A(n)));
const CUAL = A("¿cuál");
const SIGUEME = A("sígueme");
const END = DURATION;

// Título de cada truco, en español y corto (rotulador). Las cifras van en MONO, aparte.
const TITULOS = [
  ["casi todo en", "Projects"],
  ["todo en la", "nube"],
  ["modo", "auto"],
  ["que", "compruebe", "su trabajo"],
  ["rutinas", "cada semana"],
  ["no le dictes", "los pasos"],
  ["sus herramientas", "por MCP"],
  ["principios", "por escrito"],
  ["revisiones", "con Claude"],
  ["a", "optimizar"],
  ["vídeos que", "lo explican"],
  ["pídele", "lo difícil"],
];
const CORTO = ["Projects", "nube", "modo auto", "verify", "rutinas", "sin dictar", "MCP", "principios", "revisiones", "optimizar", "vídeos", "lo difícil"];

// ---------- zona de la captura: x 78–1002, y 440–1500 ----------
const BX = 78;
const BW = 924;
const BY = 450;
const BH = 1050;
const caja = (c: Cap) => {
  const s = Math.min(BW / c.w, BH / c.h);
  const w = c.w * s;
  return { s, w, h: c.h * s, x: 540 - w / 2, y: BY };
};

const Tweet: React.FC<{ c: Cap; at: number; out: number; sel: number; selOut?: number; color?: string }> = ({ c, at, out, sel, selOut, color = C.ambar }) => {
  const { t } = useT();
  const k = caja(c);
  const L = c.line;
  return (
    <AbsoluteFill style={{ opacity: vis(t, at, out) }}>
      <Img src={staticFile(`boris2/${c.id}.png`)} style={{ position: "absolute", left: k.x, top: k.y, width: k.w, height: k.h, borderRadius: 18 }} />
      <Seleccion x={k.x + L.x * k.s} y={k.y + L.y * k.s} w={L.w * k.s} h={L.h * k.s} at={sel} out={selOut ?? out} color={color} r={12} />
    </AbsoluteFill>
  );
};

// ---------- fila de los 12 trucos ----------
const FY = 368;
const Fila12: React.FC = () => {
  const { t } = useT();
  const doce = A("12");
  const ultimo = A("último");
  const gap = 8;
  const w = (BW - gap * 11) / 12;
  return (
    <div style={{ position: "absolute", left: BX, top: FY, width: BW, height: 46, opacity: vis(t, doce - 0.1, CUAL - 0.15) }}>
      {NUM.map((n, i) => {
        const ahora = t >= INI[i] - 0.1 && (i === 11 ? t < CUAL : t < INI[i + 1] - 0.1);
        const hecho = t >= (i === 11 ? CUAL : INI[i + 1] - 0.1);
        const marcaUltimo = i === 11 && t > ultimo - 0.1 && t < INI[0];
        const borde = ahora || marcaUltimo ? C.ambar : hecho ? C.verde : C.linea;
        const color = ahora || marcaUltimo ? C.ambar : hecho ? C.verde : C.gris;
        return (
          <div
            key={n}
            style={{
              position: "absolute",
              left: i * (w + gap),
              top: 0,
              width: w,
              height: 46,
              boxSizing: "border-box",
              borderRadius: 10,
              border: `3px solid ${borde}`,
              background: ahora ? "#2A2414" : C.caja,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 30,
              color,
              opacity: ease(t, doce + i * 0.06, 0.18),
            }}
          >
            {n}
          </div>
        );
      })}
    </div>
  );
};

// ---------- título de arriba ----------
const Titulo: React.FC = () => {
  const { t } = useT();
  const boris = A("boris");
  // gancho: "El creador de Claude Code" → "Boris Cherny · Anthropic"
  const g1: Palabra[] = [
    { w: "El", at: -1 },
    { w: "creador", at: A("creó") },
    { w: "de", at: A("creó") + 0.1 },
    { w: "Claude Code", at: A("claude"), color: C.cian },
  ];
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ease(t, boris - 0.1, 0.2) }}>
        <Escribe y={238} size={70} lineas={[g1]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: vis(t, boris - 0.1, INI[0] - 0.26) }}>
        <Escribe y={238} size={70} lineas={[[{ w: "Boris Cherny", at: boris, color: C.violeta }, { w: "·", at: A("anthropic"), color: C.gris }, { w: "Anthropic", at: A("anthropic") }]]} />
      </AbsoluteFill>
      {TITULOS.map((tt, i) => {
        const at = INI[i] - 0.04;
        const out = i === 11 ? CUAL - 0.26 : INI[i + 1] - 0.26;
        const palabras: Palabra[] = tt.map((w, k) => ({ w, at: at + 0.12 + k * 0.2, color: k === tt.length - 1 ? (i === 11 ? C.ambar : C.cian) : undefined }));
        return (
          <AbsoluteFill key={i} style={{ opacity: vis(t, at, out) }}>
            <div style={{ position: "absolute", left: BX, top: 240, fontFamily: MONO, fontWeight: 700, fontSize: 76, lineHeight: 1, color: i === 11 ? C.ambar : C.blanco }}>{NUM[i]}</div>
            <Escribe y={238} x={BX + (NUM[i].length > 1 ? 112 : 70)} w={BW - 110} align="left" size={66} lineas={[palabras]} />
          </AbsoluteFill>
        );
      })}
    </>
  );
};

// ---------- tweets ----------
const Tweets: React.FC = () => {
  const capOf = (i: number) => CAPS[i];
  return (
    <>
      {/* gancho: el primer tweet, "I created Claude Code in 2024" */}
      <Tweet c={capOf(0)} at={-1} out={INI[0] - 0.26} sel={A("creó") - 0.1} color={C.cian} />
      {INI.map((at, i) => (
        <Tweet key={i} c={capOf(i + 1)} at={at - 0.04} out={i === 11 ? CUAL - 0.26 : INI[i + 1] - 0.26} sel={at + 0.35} color={i === 11 ? C.ambar : C.ambar} />
      ))}
    </>
  );
};

// ---------- frase clave en español, debajo de los tweets cortos ----------
const CLAVES: { tip: number; at: () => number; texto: React.ReactNode; dato?: boolean }[] = [
  { tip: 4, at: () => A("borra"), texto: <>cada semana: <span style={{ color: C.cian }}>borra código muerto</span> y busca fallos</> },
  { tip: 5, at: () => A("arregla"), texto: <>«arregla los tests que fallan, <span style={{ color: C.cian }}>hazlo cada semana</span>»</> },
  { tip: 7, at: () => A("principios"), texto: <>PRODUCT.md · DESIGN.md · SECURITY.md</>, dato: true },
  { tip: 9, at: () => A("baja"), texto: <>«CI en <span style={{ color: C.cian }}>menos de 5 min</span>, y sigue ajustándolo»</> },
  { tip: 11, at: () => A("prueba"), texto: <>si hoy no puede, <span style={{ color: C.ambar }}>prueba otra vez en un mes</span></> },
];
const Claves: React.FC = () => {
  const { t } = useT();
  return (
    <>
      {CLAVES.map((k) => {
        const c = CAPS[k.tip + 1];
        const y = caja(c).y + caja(c).h + 50;
        const out = k.tip === 11 ? CUAL - 0.26 : INI[k.tip + 1] - 0.26;
        return (
          <div
            key={k.tip}
            style={{
              position: "absolute",
              left: BX,
              top: y,
              width: BW,
              minHeight: 130,
              boxSizing: "border-box",
              borderRadius: 22,
              background: C.caja,
              border: `2px solid ${C.linea}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "18px 30px",
              fontFamily: k.dato ? MONO : HAND,
              fontWeight: k.dato ? 700 : 400,
              fontSize: k.dato ? 42 : 46,
              lineHeight: 1.25,
              color: C.blanco,
              opacity: vis(t, k.at() - 0.1, out),
            }}
          >
            <span>{k.texto}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- final: los 12 en una lista que se guarda ----------
const Final: React.FC = () => {
  const { t } = useT();
  const y0 = 300;
  return (
    <AbsoluteFill style={{ opacity: vis(t, CUAL - 0.04, END + 1) }}>
      <EtiquetaPapel y={y0 - 70}>los 12 trucos de Boris</EtiquetaPapel>
      {CORTO.map((s, i) => {
        const col = i < 6 ? 0 : 1;
        const fila = i % 6;
        const x = BX + col * 474;
        const y = y0 + 80 + fila * 118;
        const ultimo = i === 11;
        return (
          <div
            key={s}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 450,
              height: 96,
              boxSizing: "border-box",
              borderRadius: 18,
              background: C.caja,
              border: `2px solid ${ultimo ? C.ambar : C.linea}`,
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 22px",
              opacity: ease(t, CUAL + i * 0.05, 0.18),
            }}
          >
            <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: ultimo ? C.ambar : C.verde, width: 46 }}>{i + 1}</span>
            <span style={{ fontFamily: HAND, fontSize: 40, color: ultimo ? C.ambar : C.blanco, whiteSpace: "nowrap" }}>{s}</span>
          </div>
        );
      })}
      <Escribe
        y={y0 + 80 + 6 * 118 + 30}
        size={64}
        lineas={[[{ w: "¿Cuál", at: CUAL }, { w: "pruebas", at: A("probar") }, { w: "primero?", at: A("primero"), color: C.ambar }]]}
      />
    </AbsoluteFill>
  );
};

export const Boris2Reel: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  return (
    <Fondo>
      <Tweets />
      <Titulo />
      <Fila12 />
      <Claves />
      <Final />
      <Marca />
      <Audio src={staticFile("mix/boris2.wav")} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(t, END - 0.35, 0.3) }} />
    </Fondo>
  );
};

// Portada: etiqueta torcida + pregunta a rotulador + la captura real del primer tweet
export const Boris2Portada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  const c = CAPS[0];
  const s = 900 / c.w;
  return (
    <Fondo>
      <EtiquetaPapel y={250}>el creador de Claude Code</EtiquetaPapel>
      <Escribe y={400} size={100} lineas={[[...fijo("Así"), ...fijo("usa"), ...fijo("Claude Code", C.cian)]]} />
      <Escribe y={530} size={100} lineas={[[...fijo("quien"), ...fijo("lo creó", C.violeta)]]} />
      <Img src={staticFile(`boris2/${c.id}.png`)} style={{ position: "absolute", left: 90, top: 720, width: 900, height: c.h * s, borderRadius: 18 }} />
      <div style={{ position: "absolute", left: 90, top: 720 + c.h * s + 50, width: 900, textAlign: "center", fontFamily: HAND, fontSize: 64, color: C.ambar }}>12 trucos</div>
    </Fondo>
  );
};
