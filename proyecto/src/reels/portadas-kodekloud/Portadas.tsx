// Portadas de los reels del lote de 30 (2026-12-24). Mismo molde que KodekloudPortada:
// etiqueta de papel, pregunta grande y el dibujo del vídeo sin destripar el final.
import React from "react";
import { C, Escribe, EtiquetaPapel, Fila, Fondo, Medidor, Persona, Seleccion, Tarjeta, Texto, aRitmo, useFuentes } from "../../estilos/kodekloud/kit";
import { Paisaje } from "../youtube-borroso/YoutubeBorroso";
import { Defs as Ficus } from "../foto-196-cuadraditos/FotoCuadraditos";

type L = [texto: string, size: number, color?: string];
const Portada: React.FC<{ etiqueta: string; lineas: L[]; children: React.ReactNode }> = ({ etiqueta, lineas, children }) => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  let y = 385;
  return (
    <Fondo>
      <EtiquetaPapel y={250}>{etiqueta}</EtiquetaPapel>
      {lineas.map(([s, size, color]) => {
        const yy = y;
        y += size * 1.18;
        return <Escribe key={s} y={yy} size={size} lineas={[aRitmo(s, -5, 0, color)]} />;
      })}
      {children}
    </Fondo>
  );
};

const Ingeniero: React.FC = () => (
  <Portada etiqueta="IA en la oficina" lineas={[["Le piden una IA", 92], ["y no programa", 118, C.ambar]]}>
    <Persona x={540} y={760} nombre="Nuria" size={210} />
    <Tarjeta x={78} y={1096} w={924} h={400} titulo="Sus dos primeros días" />
    <Fila x={108} y={1190} w={864} h={122} izq={<span style={{ fontSize: 48 }}>código escrito</span>} der={<span style={{ fontSize: 48 }}>0 líneas</span>} colorDer={C.ambar} />
    <Fila x={108} y={1338} w={864} h={122} izq={<span style={{ fontSize: 48 }}>mirar a la gente</span>} der={<span style={{ fontSize: 48 }}>2 días</span>} colorDer={C.blanco} />
    <Seleccion x={108} y={1190} w={864} h={122} />
  </Portada>
);

const Callada: React.FC = () => (
  <Portada etiqueta="IA que hace trampas" lineas={[["Castigaron", 124, C.ambar], ["a una IA", 104], ["por pensar", 104]]}>
    <Tarjeta x={78} y={880} w={924} h={600} titulo="Lo que piensa la IA" />
    {["leo el problema", "busco un atajo", "voy a hacer trampa"].map((s, i) => (
      <Fila key={s} x={108} y={985 + i * 158} w={864} h={132} izq={<span style={{ fontSize: 50, color: i === 2 ? C.rojo : C.blanco }}>{`${i + 1}  ${s}`}</span>} />
    ))}
    <Seleccion x={108} y={1301} w={864} h={132} color={C.rojo} />
  </Portada>
);

const Pase: React.FC = () => (
  <Portada etiqueta="OAuth y JWT" lineas={[["No le des tu", 100], ["contraseña", 138, C.rojo], ["a esta web", 100]]}>
    <Tarjeta x={78} y={900} w={924} h={580} titulo="La imprenta" />
    <Fila x={108} y={1000} w={864} h={132} izq={<span style={{ fontSize: 48 }}>usuario</span>} der={<span style={{ fontSize: 48 }}>Lola</span>} colorDer={C.violeta} />
    <Fila x={108} y={1158} w={864} h={132} izq={<span style={{ fontSize: 48 }}>contraseña</span>} der={<span style={{ fontSize: 48 }}>••••••••</span>} colorDer={C.rojo} />
    <Seleccion x={108} y={1158} w={864} h={132} color={C.rojo} />
    <Tarjeta x={108} y={1330} w={864} h={116} nivel={2} />
    <Texto x={540} y={1388} size={54} ancla="centro">Entrar</Texto>
  </Portada>
);

const Pila: React.FC<{ x: number; llenos: number; color: string }> = ({ x, llenos, color }) => (
  <div style={{ position: "absolute", left: x, top: 1010, width: 170, height: 450, display: "flex", flexDirection: "column", gap: 5 }}>
    {Array.from({ length: 25 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 4, background: i >= 25 - llenos ? color : C.linea }} />)}
  </div>
);
const Precio: React.FC = () => (
  <Portada etiqueta="Claude Opus 5.6" lineas={[["Mismo precio,", 108], ["¿más barato?", 128, C.verde]]}>
    {[["El anterior", 78, C.gris, "100 $", 25], ["Opus 5.6", 554, C.verde, "?", 14]].map(([n, x, color, v, k]) => (
      <React.Fragment key={n as string}>
        <Tarjeta x={x as number} y={880} w={448} h={610} titulo={n as string} color={color as string} />
        <Pila x={(x as number) + 32} llenos={k as number} color={color as string} />
        <Texto x={(x as number) + 322} y={1235} size={v === "?" ? 200 : 74} tipo="dato" color={color as string} ancla="centro">{v}</Texto>
      </React.Fragment>
    ))}
  </Portada>
);

const Examen: React.FC = () => (
  <Portada etiqueta="Examen de AWS" lineas={[["Tu IA contesta", 96], ["a medias", 138, C.rojo], ["¿Qué haces?", 100]]}>
    {[["A", "Meter más fichas"], ["B", "Entrenar otra IA"], ["C", "Que razone por pasos"]].map(([l, s], i) => (
      <React.Fragment key={l}>
        <Tarjeta x={78} y={890 + i * 206} w={924} h={184} />
        <Texto x={165} y={982 + i * 206} size={104} color={C.ambar} ancla="centro">{l}</Texto>
        <Texto x={260} y={982 + i * 206} size={56}>{s}</Texto>
      </React.Fragment>
    ))}
  </Portada>
);

const Bolsa: React.FC = () => (
  <Portada etiqueta="La bolsa por dentro" lineas={[["Dos pagan lo mismo", 84], ["¿Quién gana?", 128, C.ambar]]}>
    <Tarjeta x={78} y={860} w={924} h={620} titulo="Una acción a la venta" />
    {[["Pablo", "20 €"], ["Carmen", "21 €"], ["Sonia", "21 €"]].map(([n, v], i) => (
      <Fila key={n} x={108} y={970 + i * 162} w={864} h={136} izq={<span style={{ fontSize: 54 }}>{n}</span>} der={<span style={{ fontSize: 60 }}>{v}</span>} colorDer={i ? C.ambar : C.blanco} />
    ))}
    <Seleccion x={108} y={1132} w={864} h={298} />
  </Portada>
);

const Pizzeria: React.FC = () => (
  <Portada etiqueta="Servidores con IA" lineas={[["Tu servidor,", 104], ["descansado", 118, C.verde], ["¿Y tus clientes?", 104]]}>
    <Tarjeta x={78} y={870} w={924} h={210} titulo="Uso del servidor" />
    <Medidor x={108} y={972} w={640} valor={0.1} n={20} h={64} color={C.verde} />
    <Texto x={972} y={1004} size={74} tipo="dato" color={C.verde} ancla="der">8 %</Texto>
    <Tarjeta x={78} y={1110} w={924} h={380} titulo="Clientes esperando" />
    <Texto x={972} y={1150} size={74} tipo="dato" color={C.rojo} ancla="der">1:00</Texto>
    {Array.from({ length: 12 }, (_, i) => <Persona key={i} x={178 + (i % 6) * 145} y={1215 + Math.floor(i / 6) * 130} size={110} color={C.rojo} />)}
  </Portada>
);

const Becario: React.FC = () => (
  <Portada etiqueta="Por qué la IA va lenta" lineas={[["Para una palabra", 98], ["mueve 60 GB", 134, C.rojo]]}>
    <Persona x={250} y={760} nombre="Dani" size={170} />
    <Persona x={830} y={760} nombre="Elena" size={170} color={C.blanco} />
    <Tarjeta x={78} y={1060} w={924} h={430} titulo="Dani propone" color={C.violeta} />
    {["más vale", "pájaro", "en jaula"].map((w, i) => (
      <Fila key={w} x={108} y={1160 + i * 104} w={864} h={88} izq={<span style={{ fontSize: 52, color: i === 2 ? C.rojo : C.blanco }}>{w}</span>} />
    ))}
    <Seleccion x={108} y={1368} w={864} h={88} color={C.rojo} />
  </Portada>
);

const Llaves: React.FC = () => (
  <Portada etiqueta="Así busca un ordenador" lineas={[["¿Cómo buscas", 100], ["las llaves?", 136, C.ambar]]}>
    <svg width={420} height={170} viewBox="0 0 420 170" style={{ position: "absolute", left: 330, top: 730 }} fill="none" stroke={C.ambar} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={85} cy={85} r={60} /><path d="M145 85H395V135M325 85V125" />
    </svg>
    {["Cocina", "Salón", "Dormitorio"].map((n, i) => (
      <React.Fragment key={n}>
        <Tarjeta x={78 + i * 314} y={960} w={296} h={530} titulo={n} />
        {[0, 1].map((k) => (
          <React.Fragment key={k}>
            <Tarjeta x={104 + i * 314} y={1060 + k * 210} w={244} h={190} nivel={2} />
            <Texto x={226 + i * 314} y={1155 + k * 210} size={96} color={C.gris} ancla="centro">?</Texto>
          </React.Fragment>
        ))}
      </React.Fragment>
    ))}
  </Portada>
);

const Naranjas: React.FC = () => (
  <Portada etiqueta="Examen de AWS" lineas={[["99 de 100", 136, C.verde], ["y esta IA", 100], ["no sirve", 124, C.rojo]]}>
    {[["Fotos de siempre", 78, 1, "99", C.verde], ["Fotos nuevas", 554, 100, "?", C.rojo]].map(([n, x, k, v, color]) => (
      <React.Fragment key={n as string}>
        <Tarjeta x={x as number} y={880} w={448} h={610} titulo={n as string} />
        <div style={{ position: "absolute", left: (x as number) + 44, top: 965, width: 360, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 9 }}>
          {Array.from({ length: 100 }, (_, i) => <div key={i} style={{ aspectRatio: "1", borderRadius: 99, background: k === 100 ? C.linea : i === 67 ? C.rojo : C.verde }} />)}
        </div>
        <Texto x={(x as number) + 224} y={1415} size={110} tipo="dato" color={color as string} ancla="centro">{v}</Texto>
      </React.Fragment>
    ))}
  </Portada>
);

const Tarta: React.FC = () => (
  <Portada etiqueta="Cómo se reparte una IA" lineas={[["Esta IA", 118, C.violeta], ["no cabe", 138], ["en tu gráfica", 104]]}>
    <Tarjeta x={78} y={1212} w={924} h={283} />
    {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ position: "absolute", left: 250, top: 880 + i * 56, width: 580, height: 48, borderRadius: 8, background: C.violeta }} />)}
    <Seleccion x={232} y={862} w={616} h={344} color={C.violeta} />
    <Texto x={540} y={1412} size={60} ancla="centro">tarjeta gráfica (GPU)</Texto>
  </Portada>
);

const Borrado: React.FC = () => (
  <Portada etiqueta="Copias de seguridad" lineas={[["Has borrado", 112], ["8.000 clientes", 124, C.rojo], ["¿Y ahora?", 104]]}>
    <Tarjeta x={78} y={860} w={924} h={630} titulo="Base de datos" />
    <Texto x={540} y={1020} size={190} tipo="dato" color={C.rojo} ancla="centro">0</Texto>
    <Texto x={540} y={1140} size={50} color={C.gris} ancla="centro">clientes</Texto>
    {Array.from({ length: 14 }, (_, i) => <Persona key={i} x={162 + (i % 7) * 126} y={1195 + Math.floor(i / 7) * 135} size={104} color={C.flecha} />)}
  </Portada>
);

const Veinte: React.FC = () => (
  <Portada etiqueta="Árboles de búsqueda" lineas={[["Piensa un número", 92], ["Lo saco en", 104], ["20 preguntas", 134, C.cian]]}>
    <Tarjeta x={400} y={850} w={280} h={280} nivel={2} />
    <Texto x={540} y={992} size={200} tipo="dato" ancla="centro">?</Texto>
    <div style={{ position: "absolute", left: 78, top: 1210, width: 924, height: 170, display: "flex", gap: 6 }}>
      {Array.from({ length: 60 }, (_, i) => <div key={i} style={{ flex: 1, borderRadius: 4, background: C.cian }} />)}
    </div>
    <Texto x={78} y={1440} size={54} tipo="dato" color={C.gris}>1</Texto>
    <Texto x={1002} y={1440} size={54} tipo="dato" color={C.gris} ancla="der">1.000.000</Texto>
  </Portada>
);

const Borroso: React.FC = () => (
  <Portada etiqueta="YouTube por dentro" lineas={[["¿Por qué tu vídeo", 92], ["se pone", 104], ["borroso?", 144, C.verde]]}>
    <Tarjeta x={78} y={860} w={924} h={630} />
    <div style={{ position: "absolute", left: 102, top: 884, width: 876, height: 490, overflow: "hidden", borderRadius: 14 }}>
      <Paisaje v={0.3} pix={1} />
    </div>
    <Texto x={112} y={1432} size={56}>▶</Texto>
    <Tarjeta x={200} y={1425} w={760} h={14} nivel={2} />
    <div style={{ position: "absolute", left: 200, top: 1425, width: 300, height: 14, borderRadius: 7, background: C.blanco }} />
  </Portada>
);

const Estante: React.FC = () => (
  <Portada etiqueta="Tablas hash" lineas={[["Entre 10 millones", 94], ["lo encuentra", 100], ["sin buscar", 134, C.verde]]}>
    {Array.from({ length: 50 }, (_, i) => {
      const n = i + 50, si = n === 82;
      return (
        <div key={n} style={{ position: "absolute", left: 78 + (i % 10) * 93, top: 860 + Math.floor(i / 10) * 126, width: 86, height: 116, borderRadius: 12, background: si ? C.verde : C.fila }}>
          <Texto x={43} y={58} size={42} tipo="dato" color={si ? C.fondo : C.gris} ancla="centro">{n}</Texto>
        </div>
      );
    })}
  </Portada>
);

const Papeles: React.FC = () => (
  <Portada etiqueta="Examen de AWS" lineas={[["1.000 papeles", 122, C.ambar], ["al día", 104], ["¿Qué eliges?", 112]]}>
    {[["1", "Un modelo propio"], ["2", "Textract + Comprehend"], ["3", "Amazon Polly"]].map(([l, s], i) => (
      <React.Fragment key={l}>
        <Tarjeta x={78} y={890 + i * 206} w={924} h={184} />
        <Texto x={165} y={982 + i * 206} size={104} color={C.ambar} ancla="centro">{l}</Texto>
        <Texto x={250} y={982 + i * 206} size={54}>{s}</Texto>
      </React.Fragment>
    ))}
  </Portada>
);

const Teclado: React.FC = () => (
  <Portada etiqueta="Tu teclado por dentro" lineas={[["Escribes «cam»", 104], ["¿Cómo", 104], ["lo adivina?", 138, C.verde]]}>
    <Tarjeta x={78} y={870} w={924} h={250} />
    <Texto x={540} y={995} size={170} tipo="dato" color={C.cian} ancla="centro">cam|</Texto>
    {["camión", "camisa", "camino"].map((w, i) => (
      <React.Fragment key={w}>
        <Tarjeta x={78 + i * 314} y={1160} w={296} h={150} nivel={2} />
        <Texto x={226 + i * 314} y={1235} size={62} tipo="dato" color={C.verde} ancla="centro">{w}</Texto>
      </React.Fragment>
    ))}
    <Seleccion x={78} y={1160} w={924} h={150} color={C.verde} />
  </Portada>
);

const Whatsapp: React.FC = () => (
  <Portada etiqueta="WhatsApp por dentro" lineas={[["Ana escribe…", 108, C.verde], ["¿y si lo borra?", 108], ["¿Lo ves?", 128, C.rojo]]}>
    <Tarjeta x={78} y={890} w={924} h={600} titulo="Tu móvil" icono="movil" />
    <Tarjeta x={108} y={1000} w={864} h={210} nivel={2} />
    <Texto x={150} y={1105} size={80} color={C.violeta}>Ana</Texto>
    <Texto x={345} y={1108} size={74} tipo="dato" color={C.verde}>escribiendo...</Texto>
    <Tarjeta x={108} y={1240} w={864} h={210} nivel={2} />
    <Texto x={150} y={1345} size={66} tipo="dato">lo que borra</Texto>
    <Texto x={930} y={1345} size={120} tipo="dato" color={C.rojo} ancla="der">?</Texto>
  </Portada>
);

const Singular: React.FC = () => (
  <Portada etiqueta="IA que trabaja sola" lineas={[["De 1 hora", 104], ["a 27 horas", 134, C.cian], ["¿Singularidad?", 104]]}>
    <div style={{ position: "absolute", left: 160, top: 1440, width: 300, height: 17, borderRadius: 4, background: C.cian }} />
    <Texto x={310} y={1385} size={74} tipo="dato" color={C.cian} ancla="centro">1 h</Texto>
    {Array.from({ length: 27 }, (_, i) => <div key={i} style={{ position: "absolute", left: 620, top: 1440 - i * 20.5, width: 300, height: 17, borderRadius: 4, background: C.cian }} />)}
    <Seleccion x={606} y={894} w={328} h={576} color={C.cian} />
  </Portada>
);

const Wifi: React.FC = () => (
  <Portada etiqueta="Tu wifi y tu banco" lineas={[["El candado", 126, C.cian], ["no lo tapa", 104], ["todo", 138, C.rojo]]}>
    <Tarjeta x={78} y={890} w={924} h={250} />
    <svg width={90} height={110} viewBox="0 0 90 110" style={{ position: "absolute", left: 124, top: 950 }} fill="none" stroke={C.cian} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
      <rect x={10} y={48} width={70} height={54} rx={9} /><path d="M24 48V30a21 21 0 0 1 42 0v18" />
    </svg>
    <Texto x={260} y={1015} size={82} tipo="dato" color={C.rojo}>banco.ejemplo</Texto>
    <Seleccion x={78} y={890} w={924} h={250} color={C.rojo} />
    <Tarjeta x={78} y={1190} w={924} h={300} titulo="Lo que ve el vecino" />
    <Fila x={108} y={1300} w={864} h={144} izq={<span style={{ fontSize: 58 }}>tu banco</span>} der={<span style={{ fontSize: 76 }}>¿?</span>} colorDer={C.rojo} />
  </Portada>
);

const Ergo: React.FC = () => (
  <Portada etiqueta="Amazon Ergo" lineas={[["Amazon suelta", 108], ["su IA gratis", 122, C.cian], ["¿Por qué?", 128, C.ambar]]}>
    <Tarjeta x={78} y={880} w={924} h={610} titulo="Ergo" />
    <Texto x={540} y={1010} size={56} ancla="centro" color={C.gris}>más de</Texto>
    <Texto x={540} y={1110} size={92} tipo="dato" ancla="centro">1.000.000.000.000</Texto>
    <Texto x={540} y={1210} size={64} ancla="centro" color={C.cian}>de parámetros</Texto>
    <Tarjeta x={300} y={1300} w={480} h={150} nivel={2} />
    <Texto x={540} y={1375} size={96} tipo="dato" ancla="centro" color={C.ambar}>0 €</Texto>
  </Portada>
);

const Cerrojo: React.FC<{ x: number; color: string; abierto?: boolean; children: React.ReactNode }> = ({ x, color, abierto, children }) => (
  <>
    <svg width={440} height={300} viewBox="0 0 440 300" style={{ position: "absolute", left: x, top: 890 }} fill="none" stroke={color} strokeWidth={36} strokeLinecap="butt">
      <path d={abierto ? "M110 190V142a110 110 0 0 1 220 0V300" : "M110 300V172a110 110 0 0 1 220 0V300"} />
    </svg>
    <Tarjeta x={x} y={1190} w={440} h={300} borde={color} />
    {children}
  </>
);

const Rsa: React.FC = () => (
  <Portada etiqueta="IA y cifrado" lineas={[["Una IA ayudó", 104], ["a abrir esto", 118, C.rojo], ["¿Y tu banco?", 118]]}>
    <Cerrojo x={78} color={C.rojo} abierto>
      <Texto x={298} y={1300} size={130} tipo="dato" ancla="centro" color={C.rojo}>260</Texto>
      <Texto x={298} y={1410} size={60} ancla="centro">cifras</Texto>
    </Cerrojo>
    <Cerrojo x={562} color={C.blanco}>
      <Texto x={782} y={1300} size={150} tipo="dato" ancla="centro">?</Texto>
      <Texto x={782} y={1410} size={60} ancla="centro">tu banco</Texto>
    </Cerrojo>
  </Portada>
);

const Sobre: React.FC<{ x: number; color: string; abierto?: boolean }> = ({ x, color, abierto }) => (
  <svg width={440} height={420} viewBox="0 0 440 420" style={{ position: "absolute", left: x, top: 880, overflow: "visible" }} fill="none" stroke={color} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round">
    {abierto ? (
      <>
        <rect x={70} y={6} width={300} height={260} rx={12} fill={C.blanco} stroke="none" />
        <path d="M110 60H250M110 110H330M110 160H310" stroke="#3a3a3a" strokeWidth={16} />
        <path d="M10 160L220 300L430 160V410H10Z" fill="#1b1b1b" />
      </>
    ) : (
      <>
        <rect x={10} y={120} width={420} height={290} rx={14} fill="#1b1b1b" />
        <path d="M14 128L220 280L426 128" />
        <rect x={165} y={272} width={110} height={88} rx={12} fill="#0b0b0b" /><path d="M187 272V244a33 33 0 0 1 66 0V272" />
      </>
    )}
  </svg>
);

const Secreto: React.FC = () => (
  <Portada etiqueta="Ordenador cuántico" lineas={[["Te lo roban hoy", 100], ["y lo leen", 112, C.rojo], ["dentro de años", 104, C.rojo]]}>
    <Sobre x={78} color={C.blanco} />
    <Sobre x={562} color={C.rojo} abierto />
    <div style={{ position: "absolute", left: 78, top: 1372, width: 924, height: 8, background: C.gris }} />
    <Texto x={298} y={1440} size={72} ancla="centro">hoy</Texto>
    <Texto x={782} y={1440} size={72} ancla="centro" color={C.rojo}>¿cuándo?</Texto>
  </Portada>
);

const Foto: React.FC = () => (
  <Portada etiqueta="IA multimodal" lineas={[["Así mira", 112], ["tu foto", 128, C.cian], ["una IA", 112]]}>
    <Ficus />
    <svg width={630} height={630} viewBox="0 0 14 14" style={{ position: "absolute", left: 225, top: 865 }}>
      <use href="#ficus" />
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${i} 0V14M0 ${i}H14`} stroke={C.cian} strokeWidth={0.07} />)}
    </svg>
  </Portada>
);

const Primero: React.FC = () => (
  <Portada etiqueta="¿Tu web va lenta?" lineas={[["El primer", 112], ["cliente siempre", 104], ["espera", 138, C.rojo]]}>
    {[C.rojo, C.verde, C.verde].map((c, i) => (
      <React.Fragment key={i}>
        <Tarjeta x={78 + i * 314} y={880} w={296} h={610} />
        <Persona x={226 + i * 314} y={1010} size={170} color={c} />
        <Texto x={226 + i * 314} y={1240} size={130} tipo="dato" color={c} ancla="centro">{i ? "ya" : "3 s"}</Texto>
        <Texto x={226 + i * 314} y={1400} size={56} color={c} ancla="centro">{["primero", "segundo", "tercero"][i]}</Texto>
      </React.Fragment>
    ))}
    <Seleccion x={78} y={880} w={296} h={610} color={C.rojo} />
  </Portada>
);

const Rust: React.FC = () => (
  <Portada etiqueta="Claude por dentro" lineas={[["Anthropic cambia", 98], ["Python por Rust", 106, C.cian], ["¿Por qué?", 128]]}>
    <Tarjeta x={78} y={880} w={924} h={610} titulo="Procesador por petición" />
    <div style={{ position: "absolute", left: 118, top: 985, width: 844, height: 130, borderRadius: 8, background: C.rosa }} />
    <Texto x={150} y={1050} size={72} tipo="dato" color="#0A0A0A">Python</Texto>
    <div style={{ position: "absolute", left: 118, top: 1145, width: 844 * 0.3, height: 130, borderRadius: 8, background: C.cian }} />
    <Texto x={150} y={1210} size={72} tipo="dato" color="#0A0A0A">Rust</Texto>
    <Texto x={962} y={1290} size={150} tipo="dato" color={C.cian} ancla="der">−70 %</Texto>
    <Texto x={118} y={1430} size={52} color={C.gris}>según Anthropic</Texto>
  </Portada>
);

const Clase: React.FC = () => (
  <Portada etiqueta="IA en tu móvil" lineas={[["Una IA grande", 112, C.violeta], ["enseña a una", 104], ["pequeña", 128, C.cian]]}>
    {Array.from({ length: 70 }, (_, i) => <div key={i} style={{ position: "absolute", left: 78 + (i % 10) * 57, top: 905 + Math.floor(i / 10) * 57, width: 49, height: 49, borderRadius: 7, background: C.violeta }} />)}
    <Texto x={360} y={1400} size={100} tipo="dato" ancla="centro">140 GB</Texto>
    <div style={{ position: "absolute", left: 710, top: 890, width: 290, height: 590, borderRadius: 44, border: `6px solid ${C.blanco}`, background: "#141414", boxSizing: "border-box" }} />
    <div style={{ position: "absolute", left: 815, top: 920, width: 80, height: 8, borderRadius: 4, background: C.gris }} />
    <div style={{ position: "absolute", left: 785, top: 1070, width: 140, height: 140, borderRadius: 26, border: `7px solid ${C.cian}`, boxSizing: "border-box" }} />
    {[[0, 62], [1, 26], [2, 14]].map(([i, w]) => <div key={i} style={{ position: "absolute", left: 813, top: 1102 + i * 28, width: w, height: 18, borderRadius: 4, background: C.cian }} />)}
    <Texto x={855} y={1290} size={70} color={C.cian} ancla="centro">cabe</Texto>
  </Portada>
);

const PizarraWeb: React.FC = () => (
  <Portada etiqueta="¿Tu web va lenta?" lineas={[["La pizarra", 126, C.cian], ["que salva", 104], ["tu web", 128]]}>
    <div style={{ position: "absolute", left: 98, top: 890, width: 884, height: 540, border: `14px solid ${C.cian}`, borderRadius: 14, background: "#10191b", boxSizing: "border-box" }} />
    <div style={{ position: "absolute", left: 200, top: 1430, width: 680, height: 20, borderRadius: 6, background: C.cian }} />
    <div style={{ position: "absolute", left: 270, top: 1416, width: 70, height: 14, borderRadius: 5, background: C.blanco }} />
    <Texto x={150} y={975} size={64} color={C.gris}>Menú de hoy</Texto>
    <Texto x={540} y={1130} size={150} ancla="centro">lentejas</Texto>
    <Texto x={540} y={1310} size={70} tipo="dato" color={C.cian} ancla="centro">200 lo leen</Texto>
  </Portada>
);

const Uber: React.FC = () => (
  <Portada etiqueta="Lo que ves en el mapa" lineas={[["El coche de Uber", 98], ["no se mueve", 108], ["así", 138, C.violeta]]}>
    <svg width={924} height={610} viewBox="0 0 924 610" style={{ position: "absolute", left: 78, top: 880 }}>
      <defs><clipPath id="mapa"><rect width={924} height={610} rx={18} /></clipPath></defs>
      <g clipPath="url(#mapa)">
        <rect width={924} height={610} fill="#1c1c21" />
        <path d="M150 -20V630M-20 190H944M700 190V630" stroke="#41414a" strokeWidth={96} fill="none" />
        {[[250, 280, 160, 130], [430, 280, 170, 130], [250, 430, 350, 160], [250, 20, 200, 90], [480, 20, 180, 90], [800, 290, 110, 280], [690, 20, 200, 90]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={8} fill="#2d2d33" />)}
        <path d="M150 530V190H620" stroke={C.violeta} strokeWidth={20} fill="none" strokeLinejoin="round" />
        {[[150, 530], [150, 360], [150, 190], [320, 190], [490, 190], [830, 190]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={24} fill={C.cian} stroke="#0A0A0A" strokeWidth={6} />)}
        <g transform="translate(655 190)">
          <rect x={-84} y={-42} width={168} height={84} rx={26} fill={C.blanco} />
          <path d="M-46 -30H-22V30H-46ZM18 -32H48V32H18Z" fill="#0A0A0A" /><path d="M-14 -34H10M-14 34H10" stroke="#0A0A0A" strokeWidth={8} />
        </g>
      </g>
    </svg>
  </Portada>
);

const Caseta: React.FC = () => (
  <Portada etiqueta="IA que programa sola" lineas={[["¿Dejarías a la IA", 98], ["sola toda", 112], ["la noche?", 128, C.verde]]}>
    <Tarjeta x={78} y={1070} w={400} h={300} />
    <Texto x={278} y={1190} size={58} ancla="centro">tus</Texto>
    <Texto x={278} y={1265} size={58} ancla="centro">archivos</Texto>
    <svg width={924} height={620} viewBox="0 0 924 620" style={{ position: "absolute", left: 78, top: 870, overflow: "visible" }} strokeLinejoin="round">
      <path d="M-14 502H414L380 570H20Z" fill="#222" stroke={C.gris} strokeWidth={5} />
      <path d="M130 40a66 66 0 1 0 70 96a56 56 0 0 1 -70 -96Z" fill={C.blanco} />
      <path d="M510 210L707 30L904 210Z" fill="#1b2a20" stroke={C.verde} strokeWidth={9} />
      <rect x={545} y={210} width={324} height={290} fill="#121212" stroke={C.verde} strokeWidth={9} />
      <rect x={510} y={500} width={394} height={110} fill="#1b2a20" stroke={C.verde} strokeWidth={9} />
    </svg>
    <div style={{ position: "absolute", left: 680, top: 1135, width: 210, height: 170, borderRadius: 26, border: `7px solid ${C.blanco}`, boxSizing: "border-box" }} />
    <Texto x={785} y={1222} size={104} ancla="centro">IA</Texto>
  </Portada>
);

export const PORTADAS: Record<string, React.FC> = {
  "ingeniero-en-tu-oficina": Ingeniero,
  "ia-que-aprendio-a-callarse": Callada,
  "oauth-y-jwt": Pase,
  "opus-5-6-mismo-precio": Precio,
  "examen-aws-respuesta-a-medias": Examen,
  "bolsa-tres-compradores": Bolsa,
  "pizzeria-servidor-lento": Pizzeria,
  "becario-de-la-ia": Becario,
  "buscar-las-llaves": Llaves,
  "examen-aws-naranjas": Naranjas,
  "tarta-entre-pasteleros": Tarta,
  "borrar-ocho-mil-clientes": Borrado,
  "veinte-preguntas-arbol": Veinte,
  "youtube-borroso": Borroso,
  "estante-ochenta-y-dos": Estante,
  "examen-aws-mil-papeles": Papeles,
  "tree-o-trie": Teclado,
  "whatsapp-escribiendo": Whatsapp,
  "singularidad-ia": Singular,
  "https-y-wifi": Wifi,
  "amazon-ergo-billon": Ergo,
  "candado-rsa-260": Rsa,
  "criptografia-poscuantica": Secreto,
  "foto-196-cuadraditos": Foto,
  "cdn-pull-push": Primero,
  "anthropic-python-rust": Rust,
  "destilacion-cafe-con": Clase,
  "pizarra-cache": PizarraWeb,
  "uber-coche-inventado": Uber,
  "ia-en-una-caseta": Caseta,
};
