// Specs de los reels de noticias del 2026-11-28 (voz Emilio). Anclas = palabras de la transcripción ("palabra#n").
import { Spec, prepWords, Word } from "./NewsReel";
import wArtex from "./artex-ia-hacker.words.json";
import eArtex from "./artex-ia-hacker.env.json";
import wMeta from "./meta-ia-moderadores.words.json";
import eMeta from "./meta-ia-moderadores.env.json";
import wChina from "./china-ia-satelite.words.json";
import eChina from "./china-ia-satelite.env.json";
import wMs from "./microsoft-caidas-ia.words.json";
import eMs from "./microsoft-caidas-ia.env.json";

const env = (e: any): number[] => (Array.isArray(e) ? e : e.env ?? e.values ?? []);
const RED = "#e8333d";
const TQ = "#14D3D6";

export const ARTEX: Spec = {
  id: "Artex", voice: "artex-ia-hacker", theme: "gotham",
  words: prepWords(wArtex as Word[]), env: env(eArtex),
  blocks: ["llama", "bestia", "golpe", "quién"],
  palettes: [["#070a18", "#1a1446", "#e8333d"], ["#06101e", "#10304e", "#5ec8ff"], ["#170507", "#4a0f14", "#ff5a4a"], ["#0b0a1d", "#26165a", "#8a6af0"], ["#061410", "#0f3a2a", "#47d16a"]],
  keys: ["fbi", "sola", "artex", "pentesting", "bestia", "3", "horas", "comisión", "europea", "10", "días", "nóminas", "github", "copias", "públicas"],
  shots: [
    { at: "", k: "photo", img: "fbi_seal.png", contain: true, label: "ALERTA DEL FBI" },
    { at: "alerta", k: "page", img: "m_ar_mb_h1.png", url: "malwarebytes.com" },
    { at: "llama", k: "big", val: "ARTEX", sub: "hacking con IA", col: RED, count: 0 },
    { at: "criminales", k: "photo", img: "p_artex_code.png", label: "NO ES DE CRIMINALES" },
    { at: "nació", k: "page", img: "m_ar_mb_pentest.png", url: "malwarebytes.com" },
    { at: "empresas", k: "big", val: "PENTESTING", sub: "buscar tus propios fallos", col: TQ, count: 0 },
    { at: "conecta", k: "page", img: "m_ar_mb_llm.png", url: "malwarebytes.com" },
    { at: "chatbots", k: "logos", imgs: ["logo_anthropic.svg", "logo_google.svg", "logo_meta.svg"], label: "MODELOS DE LENGUAJE" },
    { at: "objetivo", k: "page", img: "artex_malwarebytes.png", url: "malwarebytes.com" },
    { at: "prueban", k: "page", img: "m_ar_xa_h1.png", url: "xataka.com" },
    { at: "nadie", k: "big", val: "0", sub: "humanos al teclado", col: TQ, count: 0 },
    { at: "bestia", k: "page", img: "m_ar_mb_3h.png", url: "malwarebytes.com" },
    { at: "menos", k: "big", val: "< 3 h", sub: "acceso total", col: RED, count: 0 },
    { at: "bancos", k: "page", img: "artex_escudo.png", url: "escudodigital.com" },
    { at: "golpe", k: "page", img: "m_ar_rec_h1.png", url: "therecord.media" },
    { at: "octubre", k: "page", img: "m_ar_rec_10.png", url: "therecord.media" },
    { at: "10", k: "big", val: "+10 días", sub: "sin nóminas ni permisos", col: RED },
    { at: "quién", k: "big", val: "???", sub: "atacante sin identificar", col: "#8a6af0", count: 0 },
    { at: "equipo", k: "page", img: "m_ar_rec_cert.png", url: "therecord.media" },
    { at: "huella", k: "big", val: "ARTEX", sub: "su huella, dentro", col: RED, count: 0 },
    { at: "github", k: "logos", imgs: ["logo_github.svg"], label: "REPO RETIRADO" },
    { at: "copias", k: "page", img: "m_ar_xa_github.png", url: "xataka.com" },
    { at: "hacking", k: "photo", img: "fbi_seal.png", contain: true, label: "¿PÚBLICAS?" },
  ],
  stamps: [{ at: "sola", txt: "SIN HUMANOS" }, { at: "desapareció", txt: "BORRADO" }],
};

export const META: Spec = {
  id: "MetaIA", voice: "meta-ia-moderadores", theme: "social",
  words: prepWords(wMeta as Word[]), env: env(eMeta),
  blocks: ["cuentan", "pero", "apelas", "dice"],
  palettes: [["#1b0a2e", "#5a1a6e", "#ff3d8b"], ["#0d1030", "#2a2a7a", "#5e8cff"], ["#250812", "#6a1530", "#ff5a4a"], ["#0b1424", "#1d3a5e", "#5ec8ff"], ["#10201a", "#1f5a46", "#47d16a"]],
  keys: ["instagram", "ia", "borrar", "nadie", "meta", "guardian", "mitad", "tercio", "desorden", "657", "8", "296", "98", "silencio", "13", "apela", "capturas"],
  shots: [
    { at: "", k: "logos", imgs: ["logo_instagram.svg", "logo_facebook.svg"], label: "TU POST" },
    { at: "borrar", k: "page", img: "m_me_inf_h1.png", url: "infobae.com" },
    { at: "cuentan", k: "photo", img: "p_meta.png", contain: true, label: "EMPLEADOS DE META" },
    { at: "guardian", k: "big", val: "THE GUARDIAN", sub: "lo cuentan desde dentro", col: "#5ec8ff", count: 0 },
    { at: "moderadores", k: "big", val: "IA", sub: "en vez de moderadores", col: TQ, count: 0 },
    { at: "equipos", k: "page", img: "m_me_inf_mitad.png", url: "infobae.com" },
    { at: "otros", k: "big", val: "1/3", sub: "equipos en un tercio", col: "#ff9a3d", count: 0 },
    { at: "uno", k: "page", img: "m_me_inf_desorden.png", url: "infobae.com" },
    { at: "pero", k: "big", val: "¿Y LUEGO?", sub: "lo peor viene después", col: RED, count: 0 },
    { at: "organización", k: "page", img: "meta_repro.png", url: "reprouncensored.org" },
    { at: "657", k: "big", val: "657", sub: "borrados en 6 meses", col: "#ffd23f" },
    { at: "borrados", k: "page", img: "m_me_inf_657.png", url: "infobae.com" },
    { at: "8", k: "big", val: "8 de 10", sub: "en Meta", col: RED, count: 0 },
    { at: "296", k: "big", val: "296", sub: "apelaciones", col: "#5ec8ff" },
    { at: "98", k: "page", img: "m_me_inf_98.png", url: "infobae.com" },
    { at: "silencio", k: "big", val: "198", sub: "sin respuesta", col: RED },
    { at: "dice", k: "logos", imgs: ["logo_meta.svg"], label: "LA RESPUESTA DE META" },
    { at: "13", k: "page", img: "m_me_inf_13.png", url: "infobae.com" },
    { at: "pruebas", k: "big", val: "-13 %", sub: "según la propia Meta", col: "#ffd23f", count: 0 },
    { at: "así", k: "logos", imgs: ["logo_instagram.svg", "logo_facebook.svg"], label: "SI TE BORRAN ALGO" },
    { at: "apela", k: "big", val: "APELA", sub: "y guarda capturas", col: "#47d16a", count: 0 },
    { at: "ti", k: "logos", imgs: ["logo_instagram.svg"], label: "¿TE HA PASADO?" },
  ],
  stamps: [{ at: "borrar", txt: "ELIMINADO" }, { at: "silencio", txt: "SILENCIO" }, { at: "verificado", txt: "SIN VERIFICAR", col: "#ffd23f" }],
};

export const CHINA: Spec = {
  id: "ChinaSat", voice: "china-ia-satelite", theme: "space",
  words: prepWords(wChina as Word[]), env: env(eChina),
  blocks: ["esto", "llevar", "están"],
  palettes: [["#02040e", "#0b1838", "#5ec8ff"], ["#04030f", "#1c1240", "#ffd23f"], ["#020a10", "#0b2a3a", "#ff9a3d"], ["#05040f", "#1a1036", "#14d3d6"]],
  keys: ["china", "espacio", "libra", "qwen3", "32.000", "45", "minutos", "2.800", "20", "electricidad", "sol", "google", "suncatcher", "spacex", "millón", "carísimo", "radiación"],
  shots: [
    { at: "", k: "page", img: "m_ch_xa_h1.png", url: "xataka.com" },
    { at: "espacio", k: "photo", img: "iss.jpg", label: "EN EL ESPACIO" },
    { at: "satélite", k: "page", img: "m_ch_xa_45.png", url: "xataka.com" },
    { at: "ada", k: "photo", img: "p_lab.png", label: "ADA SPACE" },
    { at: "qwen3", k: "page", img: "china_qwen_hf.png", url: "huggingface.co/Qwen/Qwen3-32B" },
    { at: "32.000", k: "big", val: "32.000", sub: "millones de parámetros", col: "#ffd23f" },
    { at: "45", k: "big", val: "45 min", sub: "entrenando en órbita", col: TQ },
    { at: "vuelta", k: "photo", img: "earth.jpg", label: "1 VUELTA A LA TIERRA" },
    { at: "esto", k: "page", img: "m_ch_xa_2800.png", url: "xataka.com" },
    { at: "2.800", k: "big", val: "2.800", sub: "satélites previstos", col: "#ffd23f" },
    { at: "ya", k: "big", val: "20", sub: "ya en órbita", col: TQ },
    { at: "llevar", k: "big", val: "¿POR QUÉ?", sub: "la IA al espacio", col: "#ff9a3d", count: 0 },
    { at: "centros", k: "big", val: "ENERGÍA", sub: "los centros de datos se la comen", col: "#ff9a3d", count: 0 },
    { at: "arriba#2", k: "photo", img: "iss.jpg", label: "ARRIBA" },
    { at: "sol", k: "big", val: "24 h", sub: "de sol casi sin parar", col: "#ffd23f", count: 0 },
    { at: "nadie", k: "big", val: "SIN QUEJAS", sub: "por la factura de la luz", col: "#47d16a", count: 0 },
    { at: "están", k: "logos", imgs: ["logo_google.svg", "logo_spacex.svg"], label: "NO ESTÁN SOLOS" },
    { at: "proyecto", k: "page", img: "c_ch_gg_h1.png", url: "research.google" },
    { at: "spacex", k: "logos", imgs: ["logo_spacex.svg"], label: "SPACEX" },
    { at: "millón", k: "page", img: "m_ch_xa_millon.png", url: "xataka.com" },
    { at: "problema", k: "big", val: "$$$", sub: "lanzar cuesta muchísimo", col: RED, count: 0 },
    { at: "radiación", k: "page", img: "m_ch_xa_rad.png", url: "xataka.com" },
    { at: "nadie#2", k: "photo", img: "iss.jpg", label: "NADIE SUBE A ARREGLARLO" },
    { at: "futuro", k: "logos", imgs: ["logo_alibabacloud.svg", "logo_google.svg", "logo_spacex.svg"], label: "¿EL FUTURO?" },
  ],
  stamps: [{ at: "carísimo", txt: "CARÍSIMO" }, { at: "rompe", txt: "SIN REPARAR", col: "#ff9a3d" }],
};

export const MS: Spec = {
  id: "MsCaidas", voice: "microsoft-caidas-ia", theme: "gotham",
  words: prepWords(wMs as Word[]), env: env(eMs),
  blocks: ["llama", "nunca", "acelera", "ahí"],
  palettes: [["#070a18", "#141a46", "#3a76f0"], ["#06101e", "#10304e", "#5ec8ff"], ["#170507", "#4a0f14", "#ff5a4a"], ["#0b0a1d", "#26165a", "#8a6af0"], ["#061410", "#0f3a2a", "#47d16a"]],
  keys: ["microsoft", "caídas", "brad", "smith", "365", "meses", "5.000", "10.000", "doble", "anthropic", "129.000", "parchearla", "nsa", "prisas", "internet"],
  shots: [
    { at: "", k: "page", img: "m_ms_xa_h1.png", url: "xataka.com" },
    { at: "llama", k: "photo", img: "p_brad.png", label: "BRAD SMITH" },
    { at: "365", k: "page", img: "ms_status_crop.png", url: "status.cloud.microsoft" },
    { at: "medio", k: "big", val: "CAÍDA", sub: "en medio mundo", col: RED, count: 0 },
    { at: "culpa", k: "big", val: "¿IA?", sub: "no fue la culpable", col: TQ, count: 0 },
    { at: "prepararnos", k: "page", img: "m_ms_xa_quote.png", url: "xataka.com" },
    { at: "nunca", k: "page", img: "ms_cve.png", url: "cve.org" },
    { at: "fallos", k: "big", val: "RÉCORD", sub: "de fallos de seguridad", col: "#ffd23f", count: 0 },
    { at: "5.000", k: "big", val: "5.045", sub: "fallos al mes en enero", col: "#ffd23f" },
    { at: "10.000", k: "big", val: "10.740", sub: "en agosto", col: RED },
    { at: "acelera", k: "page", img: "m_ms_xa_10740.png", url: "xataka.com" },
    { at: "anthropic", k: "page", img: "ms_glasswing.png", url: "anthropic.com/glasswing" },
    { at: "129.000", k: "big", val: "129.000", sub: "vulnerabilidades verificadas", col: "#8a6af0" },
    { at: "vulnerabilidades", k: "page", img: "m_ms_xa_129.png", url: "xataka.com" },
    { at: "cada", k: "photo", img: "p_artex_code.png", label: "A PARCHEAR" },
    { at: "ahí", k: "big", val: "PARCHES", sub: "con prisas", col: "#ff9a3d", count: 0 },
    { at: "este", k: "page", img: "m_ms_xa_nsa.png", url: "xataka.com" },
    { at: "así", k: "big", val: "IA", sub: "no tumba internet", col: TQ, count: 0 },
    { at: "obliga", k: "big", val: "TODO", sub: "a la vez", col: "#ff9a3d", count: 0 },
    { at: "pilló", k: "page", img: "ms_status_crop.png", url: "status.cloud.microsoft" },
  ],
  stamps: [{ at: "caídas", txt: "MÁS CAÍDAS" }, { at: "doble", txt: "x2" }, { at: "rompen", txt: "ROTO" }],
};
