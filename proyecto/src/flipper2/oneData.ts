// Tiempos (anclados a palabras) y SFX del reel del Flipper One; sin CSS para poder leerlo con tsx (tools/dump_sfx.ts).
import timingJson from "../fone.timing.json";
import { makeAnchor } from "./anchor";
type Timing = { duration: number; words: { w: string; start: number; end: number }[] };
const timing = timingJson as Timing;
const A = makeAnchor(timing.words);
export const T = {
  garaje: A("garaje"), muchos: A("muchos"), comentarios: A("comentarios"), sirve: A("sirve"),
  mucha: A("mucha"), zero: A("zero"), potente: A("potente"), pues: A("pues"), entonces: A("entonces"),
  movil: A("movil"), mini: A("mini"), router: A("router"), todo: A("todo"), explico: A("explico"), cinco: A("cinco"), usos: A("usos"),
  uso1: A("uso", 0), redes: A("redes"), puertos: A("puertos"), entre: A("entre"), ordenador: A("ordenador"), ves: A("ves"), cable: A("cable"),
  auditores: A("auditores"), permiso: A("permiso"),
  uso2: A("uso", 1), router2: A("router", 2), bolsillo: A("bolsillo"), hotel: A("hotel"), conectas: A("conectas"), trafico: A("trafico"), vpn: A("vpn"),
  vale: A("vale"), cable2: A("cable", 1), wifi: A("wifi"), uso3: A("uso", 2), modem: A("modem"), internet: A("internet"), sea: A("sea"),
  uso4: A("uso", 3), enchufas: A("enchufas"), tele: A("tele"), hdmi: A("hdmi"), linux: A("linux"), teclado: A("teclado"), raton: A("raton"), programar: A("programar"),
  quinto: A("quinto"), loco: A("loco"), chip: A("chip"), modelos: A("modelos"), sin: A("sin"), modular: A("modular"), disco: A("disco"), sdr: A("sdr"), acelerador: A("acelerador"),
  asi: A("asi", 2), hackear: A("hackear"), navaja: A("navaja"), dentro: A("dentro"), zero2: A("zero", 1), aparatos: A("aparatos"), one3: A("one", 2), enteras: A("enteras"),
  desde: A("desde"), nov: A("3"), cupon: A("cupon"), d20: A("20"), precio: A("precio"), p379: A("379"), comprarias: A("comprarias"), zero3: A("zero", 2),
  comentarios2: A("comentarios", 1), sigueme: A("sigueme"),
};
export const CUTS = [T.mucha - 0.12, T.uso1 - 0.15, T.vale - 0.12, T.quinto - 0.4];
export const END = T.sigueme - 0.15;

export const SFX: [number, string, number][] = [];
[
  [0, "whoosh", 0.1], [T.garaje - 0.9, "pop", 0.08], [T.garaje, "error", 0.08], [T.muchos, "pop", 0.08], [T.comentarios, "pop", 0.08],
  [CUTS[0], "swipe", 0.1], [T.zero, "whoosh", 0.08], [T.pues, "stamp", 0.12], [T.movil, "pop", 0.08], [T.mini, "pop", 0.08], [T.router, "pop", 0.08],
  [T.todo, "success", 0.08], [T.cinco, "tap", 0.07], [T.cinco + 0.2, "tap", 0.07], [T.cinco + 0.4, "tap", 0.07], [T.cinco + 0.6, "tap", 0.07], [T.cinco + 0.8, "ding", 0.07],
  [CUTS[1], "swipe", 0.1], [T.uso1, "impact", 0.08], [T.puertos - 0.2, "whoosh", 0.09], [T.entre, "laser", 0.05], [T.ves - 0.1, "whoosh", 0.08], [T.ves, "typing", 0.06],
  [T.auditores - 0.6, "whoosh", 0.09], [T.permiso, "stamp", 0.11], [T.uso2, "impact", 0.08], [T.hotel - 0.4, "whoosh", 0.09], [T.conectas, "tap", 0.1], [T.vpn - 0.3, "riser", 0.06], [T.vpn, "success", 0.08],
  [CUTS[2], "swipe", 0.1], [T.wifi, "error", 0.08], [T.uso3, "impact", 0.08], [T.modem, "ding", 0.08], [T.internet, "pop", 0.07], [T.internet + 0.3, "pop", 0.07], [T.internet + 0.6, "pop", 0.07],
  [T.uso4, "impact", 0.08], [T.hdmi, "tap", 0.09], [T.linux, "pop", 0.09], [T.teclado - 0.2, "whoosh", 0.08], [T.programar, "typing", 0.06],
  [CUTS[3], "swipe", 0.1], [T.quinto, "impact", 0.08], [T.chip, "riser", 0.06], [T.sin, "glitch", 0.07], [T.modular, "whoosh", 0.09],
  [T.disco, "pop", 0.08], [T.sdr, "pop", 0.08], [T.acelerador, "pop", 0.08], [T.hackear, "error", 0.08], [T.navaja - 0.2, "whoosh", 0.09],
  [T.zero2, "swipe", 0.08], [T.one3, "swipe", 0.08], [T.nov, "stamp", 0.09], [T.d20, "cash", 0.08], [T.p379, "impact", 0.1],
  [T.comprarias - 0.15, "pop", 0.08], [T.comentarios2, "typing", 0.06], [T.sigueme, "whoosh", 0.09], [T.sigueme + 1.2, "tap", 0.1],
].forEach(([a, b, c]) => SFX.push([a as number, b as string, c as number]));
export const SHAKES = [T.garaje, T.pues, T.permiso, T.wifi, T.hackear, T.p379];
