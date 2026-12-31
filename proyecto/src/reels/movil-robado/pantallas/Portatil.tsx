// ThinkPad (1920×1080). En el vídeo se ve a la mitad o menos: nada por debajo de 58 px. Dibujado por nosotros, sin logotipos ni copiar las webs.
//   P1 la nota «contraseñas» (`nota` → `android`, debajo de las opciones) · P2 android.com/lock · P3 icloud.com/find · P4 ACTÍVALO HOY
import React from "react";
import { useCurrentFrame } from "remotion";
import { Boton, dice, En, Flecha, FPS, fr, INTER, Lienzo, lim, paso, RANGO, Sello, Tx } from "./base";

const TINTA = "#1B1400", SUAVE = "#6A5200", PAPEL = "#E9C40A";

const Tapado: React.FC<{ x: number; y: number; h: number; n?: number }> = ({ x, y, h, n = 6 }) => (
  <g>{Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * h * 0.72} y={y - h * 0.86} width={h * 0.62} height={h} rx={5} fill={TINTA} />)}</g>
);

const Nota: React.FC<{ f: number }> = ({ f }) => <Lienzo w={1920} h={1080} fondo={PAPEL}><Papel f={f} /></Lienzo>;
const Papel: React.FC<{ f: number }> = ({ f }) => {
  const n = f - fr("nota");
  const linea = (i: number) => paso(n, 2 + i * 3, 8 + i * 3);
  return (
    <g>
      <rect width={1920} height={1080} fill={PAPEL} />
      <rect width={1920} height={92} fill="#C89E00" />
      {[0, 1, 2].map((i) => <circle key={i} cx={66 + i * 56} cy={46} r={17} fill="#7A5F00" />)}
      {[438, 640, 842].map((y) => <line key={y} x1={90} x2={1830} y1={y + 34} y2={y + 34} stroke="#C29A00" strokeWidth={5} />)}
      <Tx x={92} y={332} tam={286} max={1740} peso={900} color={TINTA} ls={-0.045}>contraseñas</Tx>
      <g opacity={linea(1)}><Tx x={92} y={600} tam={150} color={TINTA}>Banco:</Tx><Tapado x={640} y={600} h={122} /></g>
      <g opacity={linea(2)}><Tx x={92} y={802} tam={150} color={TINTA}>Correo:</Tx><Tapado x={700} y={802} h={122} /></g>
      <g opacity={linea(3)}><Tx x={92} y={1004} tam={150} color={TINTA} max={1740}>Las demás: la misma</Tx></g>
      <text x={1830} y={64} textAnchor="end" fill={SUAVE} style={{ fontFamily: INTER, fontWeight: 800, fontSize: 58 }}>Notas</text>
    </g>
  );
};

// ---------- P2 y P3: una web cada uno ----------
type Web = { cab: string; color: string; oscuro: string; web: string; children: React.ReactNode };
const Pagina: React.FC<Web> = ({ cab, color, oscuro, web, children }) => (
  <g>
    <rect width={1920} height={1080} fill="#E4E8EE" />
    <rect width={1920} height={236} fill={color} />
    <rect y={236} width={1920} height={14} fill={oscuro} />
    <Tx x={90} y={176} tam={178} peso={900} color="#fff" ls={-0.01}>{cab}</Tx>
    {/* la dirección, a todo el ancho: es lo que hay que teclear */}
    <rect x={56} y={292} width={1808} height={296} rx={36} fill="#fff" stroke={color} strokeWidth={12} />
    <Tx x={960} y={508} tam={236} max={1700} peso={900} a="middle" color="#0A0E14" ls={-0.045}>{web}</Tx>
    {children}
  </g>
);
/** por dónde va el ratón: de a a b entre dos fotogramas, frenando */
const va = (f: number, f0: number, f1: number, a: [number, number], b: [number, number]): [number, number] => {
  const u = lim((f - f0) / (f1 - f0)), k = u * u * (3 - 2 * u);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * -36];
};
const hunde = (f: number, c: number) => lim((f - c + 1) / 2) * (1 - lim((f - c - 3) / 4));

const Android: React.FC<{ f: number }> = ({ f }) => {
  const c = fr("clic_bloquea"), a = fr("android"), num = Math.round(dice("n5", "número") * FPS);
  const n = lim((f - (num - 14)) / (c - 6 - (num - 14))) * 9; // las cifras entran mientras dice «con tu número»
  const cuad = (x: number, hay: boolean) => <rect key={x} x={x} y={650} width={66} height={112} rx={8} fill={hay ? "#0A0E14" : "#C3CAD4"} />;
  const [mx, my] = va(f, a + 6, c - 4, [1740, 700], [1500, 905]);
  return (
    <Pagina cab="ANDROID" color="#0A7A3C" oscuro="#055427" web="android.com/lock">
      <Tx x={90} y={752} tam={112} color="#0A0E14">Tu número: +34 6</Tx>
      {Array.from({ length: 8 }, (_, i) => cuad(1032 + i * 78 + Math.floor((i + 1) / 3) * 34, n > i + 0.5))}
      <Boton x={90} y={822} w={1740} h={192} txt="BLOQUEAR" tam={150} color={f >= c ? "#0B8E45" : "#0B63E5"} canto={f >= c ? "#065E2C" : "#083F96"} hundido={hunde(f, c)} />
      <Flecha x={mx} y={my} z={1.05} />
      <Sello x={960} y={820} k={f - c - 2} txt="ENVIADO" tam={250} color="#0A8F43" rot={-5} fondo="#F4FFF8" />
    </Pagina>
  );
};

const Iphone: React.FC<{ f: number }> = ({ f }) => {
  const c = fr("clic_apple"), a = fr("iphone");
  const [mx, my] = va(f, a + 14, c - 5, [1800, 700], [1742, 892]); // la punta, dentro del botón y a la derecha del texto
  const ya = f >= c;
  return (
    <Pagina cab="iPHONE" color="#22242C" oscuro="#0C0D11" web="icloud.com/find">
      <Tx x={90} y={752} tam={118} max={1740} color="#0A0E14">Entra con tu cuenta de Apple</Tx>
      <Boton x={90} y={822} w={1740} h={192} txt="MARCAR COMO PERDIDO" tam={116} color={ya ? "#0B8E45" : "#0B63E5"} canto={ya ? "#065E2C" : "#083F96"} hundido={hunde(f, c)} />
      <Flecha x={mx} y={my} z={1.05} />
    </Pagina>
  );
};

// ---------- P4: lo que hay que dejar activado. Primera captura: completa desde el principio ----------
const Interruptor: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  const w = 268, h = 148, u = lim(k / 5), v = u * u * (3 - 2 * u);
  return (
    <En x={x + w / 2} y={y + h / 2} z={1 + 0.09 * (k >= 0 ? Math.exp(-k / 4) : 0)}>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={v > 0.5 ? "#12B858" : "#8C95A3"} />
      <circle cx={x + h / 2 + (w - h) * v} cy={y + h / 2} r={h / 2 - 14} fill="#fff" />
    </En>
  );
};
const Tarjeta: React.FC<{ y: number; so: string; ruta: string; que: string; k: number }> = ({ y, so, ruta, que, k }) => (
  <g>
    <rect x={44} y={y} width={1832} height={376} rx={40} fill="#F2F5F8" stroke={k >= 2 ? "#12B858" : "#F2F5F8"} strokeWidth={12} />
    <Tx x={92} y={y + 118} tam={92} peso={900} color="#0A7A3C" ls={-0.01}>{so}</Tx>
    <Tx x={1828} y={y + 114} tam={76} a="end" color="#3B4452" ls={-0.035}>{ruta}</Tx>
    <Tx x={92} y={y + 300} tam={178} max={1400} peso={900} color="#0A0E14" ls={-0.045}>{que}</Tx>
    <Interruptor x={1560} y={y + 172} k={k} />
  </g>
);
const Activalo: React.FC<{ f: number }> = ({ f }) => {
  const c = fr("activado"), h = f - fr("hoy");
  const z = 1 + (h >= 0 ? 0.075 * Math.exp(-h / 6) * Math.min(1, (h + 1) / 2) : 0);
  return (
    <g>
      <rect width={1920} height={1080} fill="#063A20" />
      <En x={960} y={140} z={z}><Tx x={960} y={202} tam={206} max={1780} peso={900} a="middle" color="#FFD400" ls={-0.02}>ACTÍVALO HOY</Tx></En>
      <Tarjeta y={264} so="ANDROID" ruta="Ajustes › Google › …" que="Bloqueo remoto" k={f - c} />
      <Tarjeta y={672} so="iPHONE" ruta="Ajustes › tu nombre › Buscar" que="Buscar mi iPhone" k={f - c - 9} />
    </g>
  );
};

/** De P2 en adelante se pasa página hacia la izquierda, con el dedo en el ratón táctil: 8 fotogramas. */
const PASA = 8;
export const Portatil: React.FC = () => {
  const f = useCurrentFrame() + RANGO.portatil[0];
  if (f < fr("android") - PASA) return <Nota f={f} />;
  const hojas: [number, React.ReactNode][] = [[-1e6, <Papel f={f} />], [fr("android") - 4, <Android f={f} />], [fr("iphone") - 4, <Iphone f={f} />], [fr("activa") - 4, <Activalo f={f} />]];
  const i = hojas.map(([a]) => f >= a).lastIndexOf(true);
  const u = lim((f - hojas[i][0]) / PASA), k = 1 - Math.pow(1 - u, 3);
  return (
    <Lienzo w={1920} h={1080} fondo="#0A0E14">
      {k < 1 && i > 0 && <g transform={`translate(${-1920 * k} 0)`}>{hojas[i - 1][1]}</g>}
      <g transform={`translate(${1920 * (1 - k)} 0)`}>{hojas[i][1]}</g>
    </Lienzo>
  );
};
