// Portadas de los reels del lote de 30 (2026-12-24). Mismo molde que KodekloudPortada:
// etiqueta de papel, pregunta grande y el dibujo del vídeo sin destripar el final.
import React from "react";
import { C, Escribe, EtiquetaPapel, Fila, Fondo, Persona, Seleccion, Tarjeta, Texto, aRitmo, useFuentes } from "../../estilos/kodekloud/kit";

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

export const PORTADAS: Record<string, React.FC> = {
  "ingeniero-en-tu-oficina": Ingeniero,
  "ia-que-aprendio-a-callarse": Callada,
  "oauth-y-jwt": Pase,
  "opus-5-6-mismo-precio": Precio,
  "examen-aws-respuesta-a-medias": Examen,
};
