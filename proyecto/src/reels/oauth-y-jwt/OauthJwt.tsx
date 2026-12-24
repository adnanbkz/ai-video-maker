// "OAuth y JWT" · estilo kodekloud · voz de Adnan (guion 3 del lote de 30)
// Un solo dibujo: Lola y su servicio de fotos arriba, la imprenta abajo y, en medio, lo que viaja (primero la clave, luego el pase).
// Colores: violeta = Lola y lo que elige, cian = el pase (JWT), verde = permitido o correcto, rojo = mal, ámbar = lo que caduca.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ease, makeA, useT } from "../../kit/motion";
import { C, Escribe, Fila, Flecha, Fondo, HAND, Icono, Marca, MONO, Palabra, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, tramo, useFuentes, vis } from "../../estilos/kodekloud/kit";
import timing from "./timing.json";

export const DURATION = timing.duration + 1;
const A = makeA(timing.words as any);

const CONTRA = A("contraseña");
const WEB = A("web");
const FOTOS = A("fotos");
const LOLA = A("lola");
const VEINTE = A("veinte|ventacopias|20");
const PIDE = A("pide");
const DA = A("da", 0);
const TODO = A("todo");
const EXISTE = A("existe");
const OAUTH = A("oauth");
const NORMAS = A("normas");
const SOLO = A("solo");
const ELIGE_L = A("lola", 1);
const ALBUM = A("album", 0);
const SERVICIO = A("servicio");
const DA2 = A("da", 1);
const IMPRENTA2 = A("imprenta", 1);
const PASE = A("pase", 0);
const ESE = A("ese", 0);
const JWT = A("jwt");
const FORMA = A("una", 2);
const TARJETA = A("tarjeta");
const DATOS = A("datos");
const ESCRITOS = A("escritos");
const FIRMA = A("firma");
const DELATA = A("delata");
const CUALQUIER = A("cualquier");
const SE = A("se", 0);
const COMPRUEBA = A("comprueba");
const MOMENTO = A("momento");
const PERO = A("pero");
const CUESTA = A("cuesta");
const ANULAR = A("anularla");
const ASI = A("asi");
const DURAR = A("durar");
const QUINCE = A("15|quince");
const GUARDA = A("guardatelo");
const CONFUNDEN = A("confunden");
const CTA = A("sigueme");
const PERDERTE = A("perderte");

const ABRE = A("una", 3) - 0.4; // el pase se abre y los demás se pliegan
const CIERRA = GUARDA - 0.1; // todo vuelve a su sitio: el resumen

const pal = (w: string, at: number, color?: string): Palabra => ({ w, at, color });
const L = 78, W = 924;
const DOTS = "••••••••";
const FIRMA_TXT = "9f3a…c71e";
const TW = 152, TX = (i: number) => 326 + i * (TW + 14), TH = 220;
const ALBUMES = ["Boda", "Playa", "Bebé", "DNI"];
const PLAYA = 1;
const CX = TX(PLAYA) + TW / 2; // eje del álbum elegido

const DIBUJOS = [
  <><circle cx="9" cy="14" r="5" /><circle cx="15" cy="14" r="5" /><path d="M7.500 5.500l1.500 2 1.500-2" /></>,
  <><circle cx="17" cy="6.500" r="2.800" /><path d="M2 14c2.500-2 4.500-2 6.700 0s4.200 2 6.600 0 4.200-2 6.700 0M2 19c2.500-2 4.500-2 6.700 0s4.200 2 6.600 0 4.200-2 6.700 0" /></>,
  <><circle cx="12" cy="12" r="8" /><path d="M9 11h.01M15 11h.01M9.500 15c1.500 1.300 3.500 1.300 5 0M12 4c0 2 2 2.200 2.500 1" /></>,
  <><rect x="2.500" y="5" width="19" height="14" rx="2" /><circle cx="8" cy="11" r="2" /><path d="M5 16c.6-2 5.400-2 6 0M14.500 10h4M14.500 14h4" /></>,
];

const Album: React.FC<{ i: number; y: number; op: number; borde?: string; trazo?: string; cerrado?: number }> = ({ i, y, op, borde, trazo = C.blanco, cerrado = 0 }) => (
  <div style={{ position: "absolute", left: TX(i), top: y, width: TW, height: TH, opacity: op }}>
    <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", borderRadius: 16, background: C.caja2, border: `${borde ? 4 : 2}px solid ${borde ?? C.linea}`, opacity: 1 - cerrado }}>
      <svg width={104} height={104} viewBox="0 0 24 24" fill="none" stroke={trazo} strokeWidth={1.500} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: "50%", top: 28, transform: "translateX(-50%)" }}>{DIBUJOS[i]}</svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontFamily: HAND, fontSize: 36, lineHeight: 1, color: trazo }}>{ALBUMES[i]}</div>
    </div>
    <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", borderRadius: 16, border: `3px dashed ${C.flecha}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: cerrado }}>
      <Icono n="candado" size={56} color={C.gris} />
    </div>
  </div>
);

// Impresora de trazo: al decir "fotos" asoma la copia
const Impresora: React.FC<{ x: number; y: number; size: number; sale: number }> = ({ x, y, size, sale }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.blanco} strokeWidth={1.400} strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: x - size / 2, top: y - size / 2 }}>
    <path d="M7 8V3h10v5" />
    <rect x="2.500" y="8" width="19" height="8.500" rx="2" />
    <path d="M18 11h.01M6 13.500h12" />
    <g opacity={sale}>
      <rect x="7" y="13.500" width="10" height={1 + 8 * sale} rx="0.600" fill={C.fondo} />
      <path d="M9 19.500l2-2.300 1.600 1.600 1.200-1 1.300 1.700" opacity={sale > 0.95 ? 1 : 0} strokeWidth={1.100} />
    </g>
  </svg>
);

type Sel = { at: number; out: number; x: number; y: number; w: number; h: number; color: string; r?: number };

export const OauthJwt: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;

  const m = tramo(t, LOLA - 0.25, 0, 1); // la ventana de la web se encoge y baja a su sitio
  const ab = tramo(t, ABRE, 0, 1) - tramo(t, CIERRA, 0, 1); // pase abierto
  const v3 = (a: number, b: number, c: number) => (a + (b - a) * m) * (1 - ab) + c * ab;
  const v2 = (b: number, c: number) => b + (c - b) * ab;
  const grande = 1 - ease(t, LOLA - 0.3, 0.2);
  const plano = (1 - ease(t, ABRE - 0.05, 0.2)) + ease(t, CIERRA + 0.32, 0.2); // lo que solo se ve con el dibujo entero
  const dentro = ease(t, ABRE + 0.28, 0.2) * (1 - ease(t, CIERRA - 0.1, 0.18)); // lo de dentro del pase
  const plegado = ease(t, ABRE + 0.25, 0.25) * (1 - ease(t, CIERRA, 0.2));

  // Cajas
  const im = { x: v3(130, L, L), y: v3(520, 1150, 1390), w: v3(820, W, W), h: v3(810, 330, 100) };
  const sv = { x: v2(300, L), y: v2(520, 500), w: v2(702, W), h: v2(330, 100) };
  const pMini = tramo(t, DA2 - 0.15, 870, 925);
  const pa = { x: v2(300, L), y: v2(pMini, 640), w: v2(702, W), h: v2(150, 710) };
  const plOA = tramo(t, ELIGE_L - 0.3, 0, 1); // las normas se pliegan en su etiqueta
  const oa = { x: 300 + (L - 300) * plOA, y: 880 + 45 * plOA, w: 702 - 498 * plOA, h: 240 - 90 * plOA };

  const elegido = ease(t, ALBUM, 0.25);
  const permitido = t >= ESE;
  const robo = t >= TODO - 0.1 && t < EXISTE;
  const final = t >= CIERRA;
  const malo = t >= DELATA && t < SE;
  const firmaMal = t >= CUALQUIER && t < SE;
  const firmaOk = t >= MOMENTO;
  const cFirma = firmaMal ? C.rojo : firmaOk && t < CUESTA ? C.verde : C.cian;
  const seg = Math.round(15 * ease(t, QUINCE, 0.8, (x) => x));

  const mg = 62 * (ease(t, CUALQUIER - 0.1, 0.15) - ease(t, CUESTA, 0.2)); // hueco para los sellos

  const FY = [748, 852, 956], FH = 88, FIY = 1076, AY = 1216;
  const fx = L + 30, fw = W - 60;

  const SEL: Sel[] = [
    { at: -1, out: LOLA - 0.35, x: 170, y: 1000, w: 740, h: 100, color: C.rojo },
    { at: PIDE - 0.1, out: DA - 0.1, x: 326, y: 1290, w: 650, h: 100, color: C.violeta },
    { at: TODO - 0.1, out: EXISTE - 0.1, x: L, y: 1150, w: W, h: 330, color: C.rojo, r: 26 },
    { at: OAUTH - 0.05, out: ELIGE_L - 0.4, x: 300, y: 880, w: 702, h: 240, color: C.verde, r: 26 },
    { at: ELIGE_L - 0.1, out: ALBUM - 0.3, x: 100, y: 590, w: 160, h: 186, color: C.violeta },
    { at: ALBUM - 0.1, out: SERVICIO - 0.2, x: TX(PLAYA), y: 604, w: TW, h: TH, color: C.violeta },
    { at: SERVICIO, out: DA2 - 0.25, x: 300, y: 520, w: 702, h: 330, color: C.violeta, r: 26 },
    { at: PASE - 0.35, out: ESE - 0.15, x: 300, y: 925, w: 702, h: 150, color: C.cian, r: 26 },
    { at: ESE + 0.08, out: JWT - 0.3, x: TX(PLAYA), y: 1234, w: TW, h: TH, color: C.verde },
    { at: JWT - 0.1, out: ABRE - 0.2, x: 300, y: 925, w: 702, h: 150, color: C.cian, r: 26 },
    { at: DATOS - 0.1, out: FIRMA - 0.3, x: fx, y: FY[0], w: fw, h: FY[2] + FH - FY[0], color: C.cian },
    { at: FIRMA - 0.1, out: DELATA - 0.2, x: fx, y: FIY, w: fw, h: 100, color: C.cian },
    { at: DELATA, out: CUALQUIER - 0.1, x: fx, y: FY[1], w: fw, h: FH, color: C.rojo },
    { at: CUALQUIER + 0.1, out: SE - 0.05, x: fx, y: FIY, w: fw, h: 100, color: C.rojo },
    { at: MOMENTO - 0.1, out: CUESTA - 0.25, x: fx, y: FIY, w: fw, h: 100, color: C.verde },
    { at: CUESTA - 0.05, out: DURAR - 0.25, x: fx, y: AY, w: fw, h: 100, color: C.ambar },
    { at: DURAR - 0.05, out: CIERRA - 0.2, x: fx, y: FY[2], w: fw, h: FH, color: C.ambar },
    { at: CONFUNDEN - 0.3, out: CTA + 0.1, x: L, y: 925, w: 204, h: 150, color: C.verde, r: 26 },
    { at: CTA + 0.35, out: PERDERTE - 0.2, x: 300, y: 925, w: 702, h: 150, color: C.cian, r: 26 },
  ];

  return (
    <Fondo>
      <Audio src={staticFile("mix/oauth-y-jwt.wav")} />
      <Marca />

      {/* Títulos */}
      <Escribe y={270} size={66} out={LOLA - 0.3} lineas={[
        [pal("No", -1), pal("le", A("le", 0)), pal("des", A("des")), pal("tu", A("tu", 0)), pal("contraseña", CONTRA, C.rojo)],
        [pal("para", A("para", 0)), pal("imprimir", A("imprimir")), pal("fotos", FOTOS)],
      ]} />
      <Escribe y={270} size={66} out={A("si", 0) - 0.24} lineas={[
        [pal("Lola", LOLA, C.violeta), pal("quiere", A("quiere")), pal("sus", VEINTE), pal("fotos", VEINTE + 0.2)],
        [pal("y", A("y", 0)), pal("le", A("le", 1)), pal("piden", PIDE), pal("su", A("su", 0)), pal("cuenta", A("cuenta", 0))],
      ]} />
      <Escribe y={270} size={66} out={EXISTE - 0.24} lineas={[
        [pal("Si", A("si", 0)), pal("le", A("le", 2)), pal("da", DA), pal("la", A("la", 1)), pal("clave,", A("clave"))],
        [pal("lo", A("lo")), pal("ve", A("ve")), pal("todo", TODO, C.rojo)],
      ]} />
      <Escribe y={270} size={66} out={ELIGE_L - 0.24} lineas={[
        [pal("Existe", EXISTE), pal("OAuth:", OAUTH, C.verde)],
        [pal("prestar", A("prestar")), pal("solo", SOLO, C.verde), pal("una", A("una", 1), C.verde), pal("parte", A("parte"), C.verde)],
      ]} />
      <Escribe y={300} size={66} out={SERVICIO - 0.24} lineas={[[pal("Lola", ELIGE_L, C.violeta), pal("elige", A("elige")), pal("un", A("un", 0)), pal("álbum", ALBUM)]]} />
      <Escribe y={270} size={66} out={A("y", 2) - 0.24} lineas={[
        [pal("Su", SERVICIO - 0.05), pal("servicio", SERVICIO + 0.05), pal("da", DA2), pal("un", A("un", 1)), pal("pase", PASE, C.cian)],
        [pal("para", A("para", 3)), pal("ese", ESE), pal("álbum", A("album", 1))],
      ]} />
      <Escribe y={290} size={80} out={A("una", 3) - 0.24} lineas={[[pal("¿Y", A("y", 2)), pal("el", A("el")), pal("JWT?", JWT, C.cian)]]} />
      <Escribe y={270} size={66} out={COMPRUEBA - 0.24} lineas={[
        [pal("Una", A("una", 3)), pal("tarjeta", TARJETA), pal("con", A("con")), pal("datos", DATOS)],
        [pal("y", A("y", 3)), pal("una", A("una", 4)), pal("firma", FIRMA, C.cian)],
      ]} />
      <Escribe y={270} size={66} out={ASI - 0.24} lineas={[
        [pal("Se", COMPRUEBA - 0.05), pal("comprueba", COMPRUEBA + 0.05), pal("al", A("al")), pal("momento", MOMENTO)],
        [pal("pero", PERO), pal("cuesta", CUESTA), pal("anularla", ANULAR, C.ambar)],
      ]} />
      <Escribe y={300} size={66} out={GUARDA - 0.24} lineas={[[pal("Así", ASI), pal("que", A("que", 1)), pal("dura", DURAR), pal("poco", A("poco"), C.ambar)]]} />
      <Escribe y={300} size={66} out={CTA - 0.24} lineas={[[pal("No", GUARDA), pal("son", GUARDA + 0.15), pal("lo", GUARDA + 0.3), pal("mismo", GUARDA + 0.4)]]} />
      <Escribe y={270} size={66} lineas={[[pal("Sígueme", CTA), pal("en", A("en", 1))], [pal("noticiasde.ia", A("noticias|noticiasde.ia"), C.cian)]]} />

      {/* Flechas y foto: van por detrás de las tarjetas */}
      <Flecha de={[180, 1138]} a={[180, 800]} at={PIDE - 0.1} out={A("si", 0) - 0.05} />
      <Flecha de={[180, 800]} a={[180, 1138]} at={A("si", 0) + 0.12} out={EXISTE - 0.1} color={robo ? C.rojo : C.flecha} />
      <div style={{ opacity: plano }}>
        <Flecha de={[CX, 858]} a={[CX, 914]} at={DA2} color={final ? C.verde : C.flecha} />
        <Flecha de={[CX, 1084]} a={[CX, 1140]} at={IMPRENTA2} color={final ? C.verde : C.flecha} />
      </div>
      <Paquete puntos={[[CX, 850], [CX, 1160]]} at={PERDERTE - 0.05} dur={0.7} color={C.verde} />

      {/* Servicio de fotos de Lola */}
      <Tarjeta {...sv} at={LOLA + 0.1} apagada={0.35 * plegado * (t > COMPRUEBA - 0.1 && t < CUESTA ? 0 : 1)} />
      <Texto x={v2(326, 196)} y={v2(565, 550)} size={38} at={LOLA + 0.1}>Su servicio de fotos</Texto>
      <Texto x={972} y={550} size={34} tipo="dato" ancla="der" color={C.gris} at={ABRE + 0.35} out={COMPRUEBA - 0.2}>álbum: Playa</Texto>
      <Texto x={972} y={550} size={34} tipo="dato" ancla="der" color={C.blanco} at={COMPRUEBA} out={MOMENTO - 0.2}>¿firma?</Texto>
      <Texto x={972} y={550} size={34} tipo="dato" ancla="der" color={t < CUESTA ? C.verde : C.gris} at={MOMENTO} out={CIERRA - 0.1}>firma correcta</Texto>
      {ALBUMES.map((n, i) => (
        <Album key={n} i={i} y={604} op={ease(t, LOLA + 0.25 + i * 0.1, 0.2) * plano * (i === PLAYA ? 1 : 1 - 0.62 * elegido)}
          borde={i === PLAYA && t >= ALBUM ? (permitido ? C.verde : C.violeta) : undefined} />
      ))}
      <Persona x={v2(180, 140)} y={v2(604, 516)} size={v2(120, 68)} at={LOLA} />
      <div style={{ opacity: plano }}><Texto x={180} y={748} size={40} ancla="centro" color={C.violeta} at={LOLA}>Lola</Texto></div>

      {/* La imprenta: primero la web entera, luego la tarjeta de abajo */}
      <Tarjeta {...im} apagada={0.35 * plegado} />
      <Impresora x={v3(540, 180, 140)} y={v3(715, 1330, 1440)} size={v3(230, 124, 66)} sale={ease(t, A("imprimir") - 0.05, 0.4) * (1 - ease(t, LOLA - 0.3, 0.2)) + ease(t, PERDERTE + 0.7, 0.3)} />
      <Texto x={v3(164, 326, 196)} y={v3(572, 1195, 1440)} size={38} >La imprenta</Texto>
      <Texto x={v2(976, 972)} y={v2(1195, 1440)} size={36} tipo="dato" ancla="der" color={t >= PERDERTE + 0.75 ? C.verde : C.gris} at={VEINTE}>20 copias</Texto>
      <div style={{ opacity: grande }}>
        <Fila x={170} y={880} w={740} h={100} izq="usuario" der="tú" />
        <Fila x={170} y={1000} w={740} h={100} izq="contraseña" der={DOTS} colorDer={C.blanco} />
        <div style={{ position: "absolute", left: 170, top: 1160, width: 740, height: 110, borderRadius: 16, boxSizing: "border-box", border: `2px solid ${C.linea}`, background: C.caja2, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontSize: 44, color: C.blanco, opacity: 1 - 0.65 * ease(t, WEB, 0.25) }}>Entrar</div>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M196 1050 L884 1050" stroke={C.rojo} strokeWidth={9} strokeLinecap="round" strokeDasharray={688} strokeDashoffset={688 * (1 - ease(t, CONTRA, 0.3))} opacity={t > CONTRA ? 1 : 0} />
        </svg>
      </div>
      <Fila x={326} y={1290} w={650} h={100} izq="clave de Lola" der={t > DA + 0.6 ? DOTS : "?"} colorDer={t > DA + 0.6 ? C.blanco : C.gris} at={PIDE - 0.15} out={TODO - 0.2} />
      <Paquete puntos={[[180, 800], [180, 1200]]} at={DA - 0.12} dur={0.6} texto={DOTS} color={C.violeta} />
      {ALBUMES.map((n, i) => {
        const libre = i === PLAYA ? ease(t, ESE + 0.05, 0.25) : 0;
        const op = ease(t, TODO + i * 0.06, 0.12) * plano;
        return <Album key={n} i={i} y={1234} op={op} borde={robo ? C.rojo : libre > 0 ? C.verde : undefined} cerrado={ease(t, EXISTE + i * 0.08, 0.2) * (1 - libre)} />;
      })}

      {/* OAuth: las normas, y luego su etiqueta */}
      <div style={{ opacity: plano }}>
        <Tarjeta {...oa} at={OAUTH - 0.1} borde={t >= CONFUNDEN - 0.3 ? C.verde : undefined} />
        <Texto x={330 + (108 - 330) * plOA} y={924 + 50 * plOA} size={46} color={C.verde} at={OAUTH - 0.05}>OAuth</Texto>
        <Texto x={972} y={924} size={36} ancla="der" color={C.gris} at={A("unas")} out={ELIGE_L - 0.4}>las normas</Texto>
        <Fila x={326} y={966} w={650} h={64} izq="sin dar la contraseña" at={NORMAS + 0.05} out={ELIGE_L - 0.4} />
        <Fila x={326} y={1042} w={650} h={64} izq="solo una parte" at={SOLO} out={ELIGE_L - 0.4} />
        <Sello x={942} y={998} size={42} tipo="ok" at={NORMAS + 0.45} out={ELIGE_L - 0.4} />
        <Sello x={942} y={1074} size={42} tipo="ok" at={A("parte")} out={ELIGE_L - 0.4} />
        <Texto x={180} y={1032} size={30} ancla="centro" color={C.blanco} at={ELIGE_L + 0.12}>las normas</Texto>
      </div>

      {/* El pase */}
      <Tarjeta {...pa} at={DA2 - 0.15} borde={C.cian} />
      <Texto x={pa.x + 34} y={pa.y + 48 + 6 * ab} size={50} color={C.cian} at={JWT}>JWT</Texto>
      <div style={{ opacity: plano }}>
        <Texto x={334} y={pMini + 75} size={46} color={C.cian} at={DA2 - 0.1} out={JWT - 0.2}>El pase</Texto>
        <Texto x={968} y={pMini + (t < JWT - 0.05 ? 75 : 48)} size={38} tipo="dato" ancla="der" at={t < JWT - 0.05 ? DA2 : JWT} out={t < JWT - 0.05 ? JWT - 0.25 : undefined}>{final ? "Playa · 15 min" : "solo Playa"}</Texto>
        <Texto x={334} y={1034} size={36} at={FORMA}>una forma de hacer el pase</Texto>
      </div>
      <div style={{ opacity: dentro }}>
        <Texto x={972} y={694} size={42} color={C.blanco} ancla="der">El pase</Texto>
        <Fila x={fx} y={FY[0]} w={fw} h={FH} izq="para" der={<span style={{ marginRight: mg }}>la imprenta</span>} colorDer={C.blanco} at={TARJETA} />
        <Fila x={fx} y={FY[1]} w={fw} h={FH} izq="álbum" der={<span style={{ marginRight: mg }}>{malo ? <><span style={{ color: C.gris, textDecoration: "line-through" }}>Playa</span>&nbsp; todos</> : "Playa"}</span>} colorDer={malo ? C.rojo : C.blanco} at={DATOS} />
        <Fila x={fx} y={FY[2]} w={fw} h={FH} izq="caduca en" der={<span style={{ marginRight: mg }}>15 min</span>} colorDer={t >= DURAR ? C.ambar : C.blanco} at={ESCRITOS} />
        <div style={{ position: "absolute", left: fx, top: FIY, width: fw, height: 100, boxSizing: "border-box", borderRadius: 12, border: `3px solid ${cFirma}`, background: C.hueco, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.blanco, opacity: vis(t, FIRMA - 0.05) }}>
          <span>firma</span>
          <span style={{ color: cFirma, marginRight: mg }}>{firmaMal ? "no coincide" : FIRMA_TXT}</span>
        </div>
        <Sello x={fx + fw - 44} y={FIY + 50} size={46} tipo="mal" at={CUALQUIER + 0.05} out={SE - 0.1} />
        {[...FY.map((y) => y + FH / 2), FIY + 50].map((y, i) => <Sello key={i} x={fx + fw - 44} y={y} size={46} tipo="ok" at={COMPRUEBA + i * 0.12} out={CUESTA - 0.1} />)}

        <Fila x={fx} y={AY} w={fw} h={100} izq="¿anular antes?" der="difícil" colorDer={C.ambar} at={CUESTA - 0.05} out={DURAR + 0.35} />
        <div style={{ position: "absolute", left: fx, top: AY + 22, width: 620, height: 56, display: "flex", gap: 7, opacity: vis(t, QUINCE - 0.15) }}>
          {Array.from({ length: 15 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 6, background: i < seg ? C.ambar : C.linea }} />)}
        </div>
        <Texto x={972} y={AY + 50} size={64} tipo="dato" ancla="der" color={C.ambar} at={QUINCE}>15 min</Texto>
      </div>

      {/* Una sola selección a la vez */}
      {SEL.map((s, i) => <Seleccion key={i} {...s} />)}

      <AbsoluteFill style={{ background: "#000", opacity: ease(t, DURATION - 0.3, 0.3) }} />
    </Fondo>
  );
};
