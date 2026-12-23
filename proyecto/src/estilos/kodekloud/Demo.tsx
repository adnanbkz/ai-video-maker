// Muestra del estilo kodekloud (14 s, sin voz): "¿Cómo encuentra tu móvil una página web?".
// Un reel de verdad usa los tiempos de la voz (deVoz / makeA), no aRitmo ni segundos a mano.
import React from "react";
import { ease, useT } from "../../kit/motion";
import { C, Escribe, EtiquetaPapel, Fila, Flecha, Fondo, Icono, Marca, Medidor, Paquete, Persona, Seleccion, Sello, Tarjeta, Texto, aRitmo, tramo, useFuentes } from "./kit";

export const DURATION = 14;
const B = 4.2; // empieza el esquema
const R = 9.4; // vuelve la respuesta

const AGENDA: [string, string][] = [
  ["tienda.com", "198.51.100.4"],
  ["ejemplo.com", "203.0.113.7"],
  ["banco.com", "192.0.2.61"],
];

export const KodekloudDemo: React.FC = () => {
  const { t } = useT();
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const yMovil = tramo(t, B, 760, 520); // la misma tarjeta sube: la escena evoluciona, no se corta
  const otras = ease(t, B + 2.9, 0.3);
  return (
    <Fondo>
      <Marca />
      {/* 1. La pregunta, escrita con la voz, con el dibujo ya puesto en el fotograma 0 */}
      <Escribe y={250} size={72} out={B - 0.2} lineas={[aRitmo("¿Cómo encuentra", 0, 0.24), aRitmo("tu móvil", 0.5, 0.24), aRitmo("una página web?", 1.0, 0.26, C.cian)]} />
      <Persona x={540} y={tramo(t, B, 1010, 250)} nombre="Ana" />
      <Tarjeta x={290} y={yMovil} w={500} h={190} titulo="Móvil" icono="movil">
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, height: 72, borderRadius: 12, background: C.fila }} />
      </Tarjeta>
      <Texto x={540} y={yMovil + 130} tipo="dato" size={40} ancla="centro">ejemplo.com</Texto>
      <Seleccion x={290} y={yMovil} w={500} h={190} at={1.6} out={B - 0.3} color={C.cian} r={26} />

      {/* 2. La consulta: el paquete baja y solo una fila importa */}
      <Flecha de={[480, 724]} a={[480, 846]} at={B + 0.6} />
      <Paquete puntos={[[480, 724], [480, 850]]} at={B + 1} dur={0.7} />
      <Tarjeta x={78} y={860} w={924} h={400} titulo="DNS" icono="agenda" color={C.ambar} at={B + 0.4}>
        <div style={{ position: "absolute", right: 28, top: 28, fontFamily: "'Permanent Marker'", fontSize: 32, lineHeight: 1, color: C.gris }}>la agenda de internet</div>
      </Tarjeta>
      {AGENDA.map(([n, ip], i) => (
        <Fila key={n} x={108} y={954 + i * 94} w={864} h={78} izq={n} der={ip} colorDer={i === 1 ? C.ambar : C.gris} at={B + 1.2 + i * 0.25} apagada={i === 1 ? 0 : otras} />
      ))}
      <Seleccion x={108} y={1048} w={864} h={78} at={B + 2.9} out={R} />

      {/* 3. La respuesta sube y se cierra la pregunta */}
      <Flecha de={[600, 846]} a={[600, 724]} at={R} color={C.verde} />
      <Paquete puntos={[[600, 1087], [600, 740]]} at={R + 0.2} dur={0.9} out={R + 1.5} color={C.ambar} texto="203.0.113.7" />
      <Sello x={790} y={520} tipo="ok" at={R + 1.4} />
      <Escribe y={1310} size={50} lineas={[[...aRitmo("nombre", R + 1.9, 0.2), { w: "→", at: R + 2.2, color: C.gris }, ...aRitmo("número", R + 2.4, 0.2, C.ambar)]]} />
    </Fondo>
  );
};

// Portada del estilo: etiqueta de papel torcida + pregunta grande + el esquema del vídeo
export const KodekloudPortada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const fijo = (s: string, color?: string) => aRitmo(s, -5, 0, color);
  return (
    <Fondo>
      <EtiquetaPapel y={250}>Internet por dentro</EtiquetaPapel>
      <Escribe y={390} size={82} lineas={[fijo("¿Cómo encuentra")]} />
      <Escribe y={490} size={130} lineas={[fijo("tu móvil", C.cian)]} />
      <Escribe y={655} size={104} lineas={[fijo("una web?")]} />
      <Persona x={540} y={840} nombre="Ana" />
      <Flecha de={[540, 1010]} a={[540, 1080]} />
      <Tarjeta x={78} y={1096} w={924} h={400} titulo="DNS" icono="agenda" color={C.ambar} />
      {AGENDA.map(([n, ip], i) => (
        <Fila key={n} x={108} y={1190 + i * 94} w={864} h={78} izq={n} der={ip} colorDer={i === 1 ? C.ambar : C.gris} apagada={i === 1 ? 0 : 1} />
      ))}
      <Seleccion x={108} y={1284} w={864} h={78} />
    </Fondo>
  );
};

// Lámina con todas las piezas del kit, para elegir de un vistazo
export const KodekloudPiezas: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return <Fondo />;
  const nota = (s: string, x: number, y: number) => <Texto x={x} y={y} size={24} tipo="dato" color={C.gris}>{s}</Texto>;
  return (
    <Fondo>
      <Marca />
      <Escribe y={60} x={78} align="left" size={56} lineas={[aRitmo("Piezas", -5, 0)]} />
      {nota("Tarjeta + Fila + Seleccion", 78, 190)}
      <Tarjeta x={78} y={220} w={924} h={290} titulo="Servidor" icono="servidor" color={C.cian} />
      <Fila x={108} y={310} w={864} h={78} izq="usuario" der="Ana" />
      <Fila x={108} y={404} w={864} h={78} izq="clave" der="caducada" colorDer={C.rojo} />
      <Seleccion x={108} y={404} w={864} h={78} />
      {nota("Tarjeta borde + Sello", 78, 560)}
      <Tarjeta x={78} y={590} w={440} h={130} titulo="Opción 1" borde={C.rojo} />
      <Sello x={460} y={655} tipo="mal" />
      <Tarjeta x={562} y={590} w={440} h={130} titulo="Opción 2" borde={C.verde} />
      <Sello x={944} y={655} tipo="ok" />
      {nota("Medidor", 78, 770)}
      <Texto x={78} y={820} size={34}>Antes</Texto>
      <Medidor x={240} y={800} w={640} valor={0.3} color={C.gris} />
      <Texto x={1002} y={820} tipo="dato" size={44} ancla="der">30%</Texto>
      <Texto x={78} y={890} size={34}>Ahora</Texto>
      <Medidor x={240} y={870} w={640} valor={0.75} color={C.naranja} />
      <Texto x={1002} y={890} tipo="dato" size={44} ancla="der">75%</Texto>
      {nota("Persona + Flecha + Paquete", 78, 970)}
      <Persona x={180} y={1000} nombre="Ana" />
      <Flecha de={[270, 1080]} a={[760, 1080]} />
      <Paquete puntos={[[400, 1080], [401, 1080]]} at={-5} dur={1} out={99} />
      <Paquete puntos={[[570, 1080], [571, 1080]]} at={-5} dur={1} out={99} texto="token" color={C.ambar} />
      <Persona x={880} y={1000} nombre="Luis" color={C.rosa} />
      {nota("Iconos: servidor movil datos mundo candado agenda", 78, 1210)}
      {["servidor", "movil", "datos", "mundo", "candado", "agenda"].map((n, i) => (
        <div key={n} style={{ position: "absolute", left: 78 + i * 160, top: 1240 }}><Icono n={n} size={84} color={[C.cian, C.violeta, C.ambar, C.naranja, C.verde, C.blanco][i]} /></div>
      ))}
      <EtiquetaPapel y={1390}>Etiqueta de portada</EtiquetaPapel>
    </Fondo>
  );
};
