// Tiempos (anclados a palabras) y SFX del reel del Flipper Zero; sin CSS para poder leerlo con tsx (tools/dump_sfx.ts).
type Timing = { duration: number; words: { w: string; start: number; end: number }[] };
import timingJson from "../fzero.timing.json";
import { makeAnchor } from "./anchor";
const timing = timingJson as Timing;
const A = makeAnchor(timing.words);
export const T = {
  muchos: A("muchos"), sirve: A("sirve"), zero1: A("zero"), robar: A("robar"),
  entonces: A("entonces"), canada: A("canada"), prohibirlo: A("prohibirlo"), juguete: A("juguete"), delfin: A("delfin"),
  cinco: A("cinco"), hablar: A("hablar"), aparatos: A("aparatos"), casa: A("casa"),
  primera: A("primera"), nfc: A("nfc"), tarjetas: A("tarjetas"), oficina: A("oficina"), gimnasio: A("gimnasio"), banco: A("banco"),
  segunda: A("segunda"), rfid: A("rfid"), llaves: A("llaves"), portal: A("portal"),
  tercera: A("tercera"), infra: A("infrarrojos"), mando: A("mando"), apagar: A("apagar"), bar: A("bar"),
  vale: A("vale"), coches2: A("coches", 1), cuarta: A("cuarta"), radio: A("radio"), garaje: A("garaje"), barreras: A("barreras"),
  graba: A("graba"), repite: A("repite"), fijo: A("fijo"), pero2: A("pero", 1), modernos: A("modernos"), cambian: A("cambian"), pulsacion: A("pulsacion"),
  ahi: A("ahi"), nada: A("nada"),
  quinta: A("quinta"), bluetooth: A("bluetooth"), movil: A("movil"), usb: A("usb"), teclado: A("teclado"), escribe: A("escribe"),
  tambien: A("tambien"), llave: A("llave"), cuentas: A("cuentas"), pines: A("pines"), electronica: A("electronica"),
  asi: A("asi"), arma: A("arma"), navaja: A("navaja"), entender: A("entender"), rodean: A("rodean"),
  aprender: A("aprender"), probar: A("probar"), cacharrear: A("cacharrear"), vendido: A("vendido"), millon: A("millon"),
  tu: A("tu", 1), miedo: A("miedo"), comentarios: A("comentarios"), one2: A("one", 1), siguiente: A("siguiente"), sigueme: A("sigueme"),
};
export const CUTS = [T.entonces - 0.12, T.primera - 0.3, T.vale - 0.12, T.asi - 0.12];
export const END = T.sigueme - 0.15;

export const SFX: [number, string, number][] = [];
const sfx = (t: number, c: string, g: number) => SFX.push([t, c, g]);
// SFX de todas las entradas
[
  [0, "whoosh", 0.1], [T.muchos, "pop", 0.08], [T.sirve, "pop", 0.08], [T.zero1, "pop", 0.08], [T.robar - 0.25, "whoosh", 0.09], [T.robar + 0.15, "stamp", 0.12],
  [CUTS[0], "swipe", 0.1], [CUTS[0] + 0.15, "alarm", 0.05], [T.prohibirlo + 0.1, "stamp", 0.11], [T.juguete - 0.15, "whoosh", 0.09], [T.juguete, "pop", 0.08],
  [T.cinco, "tap", 0.08], [T.cinco + 0.25, "tap", 0.08], [T.cinco + 0.5, "tap", 0.08], [T.cinco + 0.75, "tap", 0.08], [T.cinco + 1.0, "ding", 0.08],
  [T.aparatos - 0.1, "pop", 0.07], [T.aparatos + 0.3, "pop", 0.07], [T.aparatos + 0.7, "pop", 0.07],
  [CUTS[1], "swipe", 0.1], [T.tarjetas, "laser", 0.05], [T.oficina + 0.2, "success", 0.07], [T.gimnasio + 0.2, "success", 0.07], [T.banco + 0.1, "error", 0.08],
  [T.segunda - 0.1, "whoosh", 0.09], [T.rfid, "laser", 0.05], [T.tercera - 0.25, "whoosh", 0.09], [T.mando, "tap", 0.08], [T.bar, "glitch", 0.1],
  [CUTS[2], "swipe", 0.1], [T.cuarta - 0.05, "whoosh", 0.09], [T.garaje, "riser", 0.06], [T.graba - 0.15, "whoosh", 0.08], [T.graba, "typing", 0.05], [T.repite, "ding", 0.08],
  [T.pero2 - 0.15, "whoosh", 0.09], [T.cambian, "glitch", 0.07], [T.nada - 0.1, "stamp", 0.12], [T.quinta - 0.15, "whoosh", 0.09], [T.movil, "ding", 0.07],
  [T.usb - 0.2, "whoosh", 0.09], [T.escribe, "typing", 0.07], [T.tambien - 0.15, "pop", 0.08], [T.cuentas + 0.2, "success", 0.08], [T.pines - 0.2, "whoosh", 0.09],
  [CUTS[3], "swipe", 0.1], [T.arma, "error", 0.08], [T.navaja - 0.15, "whoosh", 0.09], [T.navaja + 0.2, "tap", 0.07], [T.navaja + 0.6, "tap", 0.07], [T.navaja + 1.0, "tap", 0.07],
  [T.aprender, "swipe", 0.08], [T.probar, "swipe", 0.08], [T.cacharrear, "swipe", 0.08], [T.vendido, "cash", 0.09], [T.millon, "impact", 0.1],
  [T.tu - 0.15, "pop", 0.08], [T.comentarios, "typing", 0.06], [T.one2 - 0.2, "whoosh", 0.09], [T.sigueme, "whoosh", 0.09], [T.sigueme + 1.2, "tap", 0.1],
].forEach(([a, b, c]) => sfx(a as number, b as string, c as number));
