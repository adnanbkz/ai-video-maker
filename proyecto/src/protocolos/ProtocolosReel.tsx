// Vídeos "los 5 protocolos de internet" (2026-10-29), recreación del reel DfBECFfMS99 en dos duraciones para ver cuál
// funciona mejor: LARGO (~2 min, todos los pasos del original) y CORTO (~50 s). Mismas escenas (scenes.tsx), cada una
// anclada a las palabras que dice Adnan en su grabación (transcripción con Whisper local, nunca el guion).
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Timing } from "../kit/motion";
import { Captions, DuskBg, G, makeA, Overlays, Presenter, PROTOS, SceneLayer, TabBar, TabCue } from "./kit";
import {
  SBrowser, SDNS, SFollow, SHandshake, SHook5, SHTTP, SHTTP3, SIPPackets, SNumbers, SOrder, SOtherSide, SProblem,
  SQuestion, SRecap, SRouters, SStack, STLS,
} from "./scenes";
import largoJson from "../protocolos_largo.timing.json";
import largoEnv from "../protocolos_largo.env.json";
import cortoJson from "../protocolos_corto.timing.json";
import cortoEnv from "../protocolos_corto.env.json";

const KEYS = ["dns", "ip", "tcp", "tls", "http", "http3", "quic", "udp", "syn", "synack", "ack", "agenda", "routers", "router", "relevo", "paquete", "paquetes", "paquetitos", "números", "mano", "problema", "cifra", "fiable", "privada", "wifi", "certificado", "clave", "ruido", "portada", "milisegundos", "cinco", "5", "desconocidos", "wikipedia.org", "orden", "pierde", "revés", "secreta", "noticiasde.ia"];

type Sc = { from: number; el: React.ReactNode };

const Reel: React.FC<{ timing: Timing; env: number[]; scenes: Sc[]; tabs: TabCue[]; gests: { at: number; g: G }[]; mix: string; tail: number }> = ({ timing, env, scenes, tabs, gests, mix, tail }) => {
  const dur = timing.duration + tail;
  return (
    <AbsoluteFill style={{ background: "#0d0a26" }}>
      <DuskBg />
      {scenes.map((s, i) => (
        <SceneLayer key={i} from={s.from} to={scenes[i + 1]?.from ?? dur + 10}>
          {s.el}
        </SceneLayer>
      ))}
      <TabBar cues={tabs} />
      <Presenter env={env} gests={gests} />
      <Captions timing={timing} keys={KEYS} />
      <Overlays starts={scenes.map((s) => s.from)} dur={dur} />
      {timing.placeholder ? null : <Audio src={staticFile(mix)} />}
    </AbsoluteFill>
  );
};

// ================= LARGO =================
const tl = largoJson as Timing;
const A = makeA(tl);
const after = (w: string, t0: number) => tl.words.find((x) => x.start > t0 && x.w.toLowerCase().startsWith(w))?.start ?? t0 + 0.5;
export const L = {
  five: A("5"),
  ghosts: A("desconocidos"),
  imagina: A("imagina"),
  escribes: A("escribes"),
  donde: A("dónde"),
  porque: A("porque"),
  numeros: A("números"),
  ip0: A("ip"),
  paquete: A("paquete"),
  aprender: A("aprender"),
  existe: A("existe"),
  dns: A("dns"),
  agenda: A("agenda"),
  nombre: A("nombre"),
  devuelve: A("devuelve"),
  ya: A("ya"),
  ip1: A("ip", 1),
  trocean: A("trocean"),
  direccion: A("dirección", 1),
  routers: A("routers"),
  relevo: A("relevo"),
  mundo: A("mundo"),
  pierde: A("pierde"),
  desord: A("desordenados"),
  tcp: A("tcp"),
  orden: A("orden"),
  antes: A("antes"),
  mano: A("mano"),
  syn: A("syn"),
  synack: A("synack"),
  ack: A("ack"),
  pasos: A("pasos"),
  falta: A("falta"),
  pedir: A("pedir"),
  claro: A("claro"),
  cifra: A("cifra"),
  fiable: A("fiable"),
  privada: A("privada"),
  cualquiera: A("cualquiera"),
  wifi: A("wifi"),
  cuarto: A("cuarto"),
  tls: A("tls"),
  cert: A("certificado"),
  wiki: A("wikipedia"),
  clave: A("clave"),
  ruido: A("ruido"),
  quinto: A("quinto"),
  http: A("http"),
  pide: A("pide", 1),
  portada: A("portada"),
  entrega: A("entrega"),
  mira: A("mira"),
  encaja: A("encaja"),
  http1: A("http", 1),
  tls1: A("tls", 1),
  tcp3: A("tcp", 3),
  ip2: A("ip", 2),
  otro: A("otro"),
  lado: A("lado"),
  recompone: A("recompone"),
  descifra: A("descifra"),
  lee: A("lee"),
  pagina: A("página", 1),
  ms: A("milisegundos"),
  detalle: A("detalle"),
  h3: A("http3"),
  quic: A("quic"),
  udp: A("udp"),
  cifrado: A("cifrado"),
  mismos: A("mismos"),
  dnsL: A("dns", -1),
  ipL: A("ip", -1),
  tcpL: A("tcp", -1),
  tlsL: A("tls", -1),
  httpL: A("http", -1),
  cinco: A("cinco"),
  cual: A("cual"),
  leo: A("leo"),
  sigueme: A("sígueme"),
};
const servidorL = after("servidor", L.ip2);
export const LARGO_TAIL = 1.0;
export const LARGO_DUR = tl.duration + LARGO_TAIL;
export const LARGO_SCENES: Sc[] = [
  { from: 0, el: <SHook5 five={0.05} ghosts={L.ghosts - 0.2} /> },
  { from: L.imagina - 0.2, el: <SBrowser typeAt={L.escribes + 0.15} q={L.donde} /> },
  { from: L.porque - 0.2, el: <SNumbers nums={L.numeros} ip={L.ip0} paquete={L.paquete} aprender={L.aprender} /> },
  { from: L.existe - 0.3, el: <SDNS title={L.existe} agenda={L.agenda} nombre={L.nombre} devuelve={L.devuelve} /> },
  { from: L.ya - 0.2, el: <SIPPackets title={L.ip1} trocean={L.trocean} direccion={L.direccion} /> },
  { from: L.routers - 0.4, el: <SRouters routers={L.routers} relevo={L.relevo} mundo={L.mundo} /> },
  { from: L.pierde - 1.0, el: <SOrder pierde={L.pierde} desord={L.desord} title={L.tcp} orden={L.orden} /> },
  { from: L.antes - 0.2, el: <SHandshake mano={L.mano} syn={L.syn} synack={L.synack} ack={L.ack} pasos={L.pasos} falta={L.falta} pedir={L.pedir} /> },
  { from: L.claro - 0.2, el: <SProblem nocifra={L.cifra} fiable={L.fiable} privada={L.privada} cualquiera={L.cualquiera} wifi={L.wifi} /> },
  { from: L.cuarto - 0.5, el: <STLS title={L.tls} cert={L.cert} wiki={L.wiki} clave={L.clave} ruido={L.ruido} /> },
  { from: L.quinto - 0.5, el: <SHTTP title={L.http} pide={L.pide} portada={L.portada} entrega={L.entrega} /> },
  { from: L.mira - 0.4, el: <SStack encaja={L.encaja} http={L.http1} tls={L.tls1} tcp={L.tcp3} ip={L.ip2} servidor={servidorL} /> },
  { from: L.otro - 0.3, el: <SOtherSide lado={L.lado} tcp={L.recompone} tls={L.descifra} lee={L.lee} pagina={L.pagina} ms={L.ms} /> },
  { from: L.detalle - 0.7, el: <SHTTP3 h3={L.h3} quic={L.quic} udp={L.udp} cifrado={L.cifrado} mismos={L.mismos} /> },
  { from: L.dnsL - 0.4, el: <SRecap at={[L.dnsL, L.ipL, L.tcpL, L.tlsL, L.httpL]} /> },
  { from: L.cinco - 0.2, el: <SQuestion at={L.cual} tabsAt={L.cinco} /> },
  { from: L.leo - 0.3, el: <SFollow tIn={L.leo - 0.2} tap={L.sigueme + 0.9} /> },
];
const ALL = PROTOS;
const LARGO_TABS: TabCue[] = [
  { at: 0, on: [] },
  { at: L.ghosts, on: ALL },
  { at: L.imagina, on: [] },
  { at: L.dns, on: ["DNS"] },
  { at: L.ya, on: [] },
  { at: L.ip1, on: ["IP"] },
  { at: L.pierde - 0.6, on: [] },
  { at: L.tcp, on: ["TCP"] },
  { at: L.tls, on: ["TLS"] },
  { at: L.http, on: ["HTTP"] },
  { at: L.mira, on: [] },
  { at: L.http1, on: ["HTTP"] },
  { at: L.tls1, on: ["HTTP", "TLS"] },
  { at: L.tcp3, on: ["HTTP", "TLS", "TCP"] },
  { at: L.ip2, on: ["HTTP", "TLS", "TCP", "IP"] },
  { at: L.otro, on: ["IP", "TCP", "TLS", "HTTP"] },
  { at: L.detalle, on: [] },
  { at: L.h3, on: ["HTTP"] },
  { at: L.dnsL, on: ["DNS"] },
  { at: L.ipL, on: ["IP"] },
  { at: L.tcpL, on: ["TCP"] },
  { at: L.tlsL, on: ["TLS"] },
  { at: L.httpL, on: ["HTTP"] },
  { at: L.cinco, on: ALL },
];
const LARGO_GESTS: { at: number; g: G }[] = [
  { at: 0, g: "cheer" },
  { at: L.imagina, g: "point" },
  { at: L.donde - 0.2, g: "shrug" },
  { at: L.porque, g: "explain" },
  { at: L.aprender, g: "shrug" },
  { at: L.dns, g: "point" },
  { at: L.agenda, g: "explain" },
  { at: L.ip1, g: "point" },
  { at: L.trocean, g: "explain" },
  { at: L.pierde, g: "shrug" },
  { at: L.tcp, g: "point" },
  { at: L.mano, g: "explain" },
  { at: L.pasos, g: "cheer" },
  { at: L.claro, g: "shrug" },
  { at: L.cualquiera, g: "point" },
  { at: L.tls, g: "point" },
  { at: L.clave, g: "explain" },
  { at: L.http, g: "point" },
  { at: L.pide, g: "explain" },
  { at: L.mira, g: "cheer" },
  { at: L.http1, g: "explain" },
  { at: L.otro, g: "point" },
  { at: L.ms, g: "cheer" },
  { at: L.detalle, g: "point" },
  { at: L.quic, g: "explain" },
  { at: L.dnsL, g: "explain" },
  { at: L.cinco, g: "point" },
  { at: L.cual, g: "shrug" },
  { at: L.sigueme, g: "wave" },
];
export const ProtocolosLargoReel: React.FC = () => (
  <Reel timing={tl} env={largoEnv as number[]} scenes={LARGO_SCENES} tabs={LARGO_TABS} gests={LARGO_GESTS} mix="mix/protocolos_largo.wav" tail={LARGO_TAIL} />
);

// ================= CORTO =================
const tc = cortoJson as Timing;
const B = makeA(tc);
export const C = {
  escribes: B("escribes"),
  donde: B("dónde"),
  porque: B("porque"),
  numeros: B("números"),
  ip0: B("ip"),
  paquete: B("paquete"),
  primero: B("primero"),
  dns: B("dns"),
  agenda: B("agenda"),
  nombre: B("nombre"),
  devuelve: B("devuelve"),
  luego: B("luego"),
  ip1: B("ip", 1),
  trocean: B("trocean"),
  cada: B("cada"),
  router: B("router"),
  relevo: B("relevo"),
  pero: B("pero"),
  pierde: B("pierde"),
  tcp: B("tcp"),
  primero1: B("primero", 1),
  mano: B("mano"),
  syn: B("syn"),
  synack: B("synack"),
  ack: B("ack"),
  falta: B("falta"),
  pedir: B("pedir"),
  pasos: B("pasos"),
  aqui: B("aquí"),
  cifra: B("cifra"),
  cualquiera: B("cualquiera"),
  wifi: B("wifi"),
  leerlo: B("leerlo"),
  ultimo: B("último"),
  http: B("http"),
  pide: B("pide"),
  portada: B("portada"),
  manda: B("manda"),
  cinco: B("cinco"),
  ms: B("milisegundos"),
  cual: B("cuál"),
  te: B("te", -1),
  sigueme: B("sígueme"),
};
export const CORTO_TAIL = 1.1;
export const CORTO_DUR = tc.duration + CORTO_TAIL;
export const CORTO_SCENES: Sc[] = [
  { from: 0, el: <SBrowser typeAt={C.escribes + 0.15} q={C.donde} /> },
  { from: C.porque - 0.2, el: <SNumbers nums={C.numeros} ip={C.ip0} paquete={C.paquete} /> },
  { from: C.primero - 0.2, el: <SDNS title={C.dns} agenda={C.agenda} nombre={C.nombre} devuelve={C.devuelve} /> },
  { from: C.luego - 0.2, el: <SIPPackets title={C.ip1} trocean={C.trocean} /> },
  { from: C.cada - 0.2, el: <SRouters routers={C.router} relevo={C.relevo} /> },
  { from: C.pero - 0.1, el: <SOrder pierde={C.pierde} title={C.tcp} orden={C.tcp + 0.3} /> },
  { from: C.primero1 - 0.2, el: <SHandshake mano={C.mano} syn={C.syn} synack={C.synack} ack={C.ack} pasos={C.pasos} falta={C.falta} pedir={C.pedir} /> },
  { from: C.aqui - 0.2, el: <SProblem nocifra={C.cifra} cualquiera={C.cualquiera} wifi={C.wifi} tls={C.leerlo + 0.3} /> },
  { from: C.ultimo - 0.4, el: <SHTTP title={C.http} pide={C.pide} portada={C.portada} entrega={C.manda} /> },
  { from: C.cinco - 0.2, el: <SQuestion at={C.cual} ms={C.cinco} tabsAt={C.ms + 0.4} /> },
  { from: C.te - 0.2, el: <SFollow tIn={C.te - 0.1} tap={C.sigueme + 0.9} /> },
];
const CORTO_TABS: TabCue[] = [
  { at: 0, on: [] },
  { at: C.dns, on: ["DNS"] },
  { at: C.ip1, on: ["IP"] },
  { at: C.pero, on: [] },
  { at: C.tcp, on: ["TCP"] },
  { at: C.leerlo + 0.3, on: ["TLS"] },
  { at: C.http, on: ["HTTP"] },
  { at: C.cinco, on: ALL },
];
const CORTO_GESTS: { at: number; g: G }[] = [
  { at: 0, g: "shrug" },
  { at: C.escribes, g: "point" },
  { at: C.porque, g: "explain" },
  { at: C.dns, g: "point" },
  { at: C.ip1, g: "point" },
  { at: C.router, g: "explain" },
  { at: C.pierde, g: "shrug" },
  { at: C.tcp, g: "point" },
  { at: C.mano, g: "explain" },
  { at: C.pasos, g: "cheer" },
  { at: C.aqui, g: "shrug" },
  { at: C.cualquiera, g: "point" },
  { at: C.http, g: "point" },
  { at: C.pide, g: "explain" },
  { at: C.cinco, g: "cheer" },
  { at: C.cual, g: "shrug" },
  { at: C.sigueme, g: "wave" },
];
export const ProtocolosCortoReel: React.FC = () => (
  <Reel timing={tc} env={cortoEnv as number[]} scenes={CORTO_SCENES} tabs={CORTO_TABS} gests={CORTO_GESTS} mix="mix/protocolos_corto.wav" tail={CORTO_TAIL} />
);
