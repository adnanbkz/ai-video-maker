import re
src = open("src/nemotron/NemotronReel.tsx", encoding="utf-8").read().split("\n")
L = lambda a, b: "\n".join(src[a - 1 : b])  # líneas 1-based inclusivas

head = L(1, 39)
head = head.replace('// Reel "NVIDIA mete una IA en un pendrive" (Nemotron 3.5 Bolt), 2026-11-27. Voz de Adnan.',
                    '// Reel "6 términos de IA que oyes en todas las noticias", 2026-11-29. Voz de Adnan.')
head = re.sub(r"// Estilo firewall.*?\n(//.*\n)*", "// Estilo firewall/Nemotron con capturas reales: Xataka, Hugging Face (Llama 3.1 405B, docs fine-tuning), Tiktokenizer,\n// precios de Claude, Ollama, Wikipedia (Alucinación, Mata v. Avianca).\n", head, count=1)
head = head.replace("../nemotron.timing.json", "../terminos-ia.timing.json").replace("../nemotron.env.json", "../terminos-ia.env.json")
head = head.replace('import { Abs, Timing, clamp01, ease, norm, useSp, useT, FollowPhone } from "../kit/motion";',
                    'import { Abs, Timing, clamp01, ease, norm, typed, useSp, useT, FollowPhone } from "../kit/motion";')

T = '''
const T = {
  noticias: A("noticias", 0), seis: A("6"), enganar: A("engañar"), primero: A("primero"), numeritos: A("numeritos"),
  ajusta: A("ajusta"), aprende: A("aprende"), grande: A("grande"), meta: A("meta"), llama: A("llama"), n400: A("400.000"),
  parametros1: A("parámetros", 1), listo: A("listo"), caro: A("caro"), segundo: A("segundo"), tokens0: A("tokens", 0),
  lee0: A("lee", 0), trocitos: A("trocitos"), increible: A("increíblemente"), cuatro: A("4"), por1: A("por", 1),
  cobran: A("cobran"), contexto: A("contexto"), memoria: A("memoria"), todo: A("todo", 0), cabe: A("cabe"), chat: A("chat"),
  cuando0: A("cuando", 0), llena: A("llena"), olvida: A("olvida"), pero1: A("pero", 1), ojo: A("ojo"), util: A("útil"),
  fine: A("fine-tuning"), coges: A("coges"), ejemplos: A("ejemplos"), hable: A("hable"), empresa: A("empresa"),
  modelo3: A("modelo", 3), local: A("local"), ordenador: A("ordenador"), sin0: A("sin", 0), internet: A("internet"), datos: A("datos"), nadie: A("nadie"),
  con1: A("con", 1), ollama: A("ollama"), minutos: A("minutos"), sexta: A("sexta"), alucinacion: A("alucinación"),
  inventa: A("inventa"), seguridad: A("seguridad"), unos: A("unos"), abogados: A("abogados"), york: A("york"), juicio: A("juicio"),
  chatgpt: A("chatgpt"), ninguno: A("ninguno"), multaron: A("multaron"), asi: A("así"), suena: A("suena"), seguro: A("seguro"),
  compruebalo: A("compruébalo"), dos: A("dos"), termino: A("término"), leo: A("leo"), comentarios: A("comentarios"),
  sigueme: A("sígueme"), fin: timing.words[timing.words.length - 1].end,
};

export const CUTS = {
  s1: 0, s2: T.primero - 0.08, s3: T.grande - 0.4, s4: T.parametros1 - 0.3, s5: T.segundo - 0.08, s6: T.increible - 0.1,
  s7: T.por1 - 0.1, s8: T.contexto - 0.1, s9: T.pero1 - 0.1, s10: T.fine - 0.1, s11: T.coges - 0.08, s12: T.modelo3 - 0.1,
  s13: T.sin0 - 0.1, s14: T.con1 - 0.08, s15: T.sexta - 0.15, s16: T.unos - 0.1, s17: T.ninguno - 0.1, s18: T.asi - 0.1,
  s19: T.termino - 0.12, s20: T.sigueme - 0.1,
};
export const CUT_LIST = Object.values(CUTS);
'''

mid1 = L(119, 132).replace("staticFile(`nemotron/${f}`)", "staticFile(`terminos/${f}`)")
BGS = '''const BGS: { at: number; a: string; b: string; c: string }[] = [
  { at: 0, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s2, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s3, a: "#050c1f", b: "#173c8c", c: "#4285F455" },
  { at: CUTS.s4, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s5, a: "#051019", b: "#0b3a5a", c: "#14D3D644" },
  { at: CUTS.s7, a: "#1a0f05", b: "#5a2f00", c: "#FF9F4344" },
  { at: CUTS.s8, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s9, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s10, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s11, a: "#0b1a05", b: "#2d5a00", c: "#76B90055" },
  { at: CUTS.s12, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
  { at: CUTS.s15, a: "#1c0408", b: "#6a0d1a", c: "#FF4D5E55" },
  { at: CUTS.s16, a: "#050c1f", b: "#173c8c", c: "#4285F455" },
  { at: CUTS.s18, a: "#1a1405", b: "#5a4300", c: "#FFD21E44" },
  { at: CUTS.s19, a: "#100820", b: "#3b1d7a", c: "#8B7CFF55" },
  { at: CUTS.s20, a: "#06121a", b: "#0b4a55", c: "#14D3D655" },
];'''
mid2 = L(146, 266)  # Background, Browser, Pop, Stamp, Card, Logo, Mouse
scenes = open("src/terminos/scenes.part.txt", encoding="utf-8").read()

tail = L(598, 719)
tail = re.sub(r"const SIDES: .*?\];", '''const SIDES: { at: number; side: Side }[] = [
  { at: 0.9, side: "R" }, { at: CUTS.s4, side: "L" }, { at: CUTS.s8, side: "R" }, { at: CUTS.s10, side: "L" },
  { at: CUTS.s12, side: "R" }, { at: CUTS.s15, side: "L" }, { at: CUTS.s18, side: "R" },
];''', tail, flags=re.S)
tail = re.sub(r"const GT: .*?\];", '''const GT: { at: number; g: G }[] = [
  { at: 0, g: "point" }, { at: T.enganar, g: "shrug" }, { at: T.primero, g: "explain" }, { at: T.grande, g: "point" },
  { at: T.listo, g: "cheer" }, { at: T.caro, g: "shrug" }, { at: T.segundo, g: "explain" }, { at: T.cuatro, g: "point" },
  { at: T.contexto, g: "explain" }, { at: T.olvida, g: "shrug" }, { at: T.pero1, g: "point" }, { at: T.coges, g: "explain" },
  { at: T.empresa, g: "cheer" }, { at: T.local, g: "explain" }, { at: T.ollama, g: "point" }, { at: T.sexta, g: "shrug" },
  { at: T.abogados, g: "explain" }, { at: T.multaron, g: "shrug" }, { at: T.compruebalo, g: "point" }, { at: T.termino, g: "explain" },
  { at: T.sigueme, g: "wave" },
];''', tail, flags=re.S)
tail = re.sub(r"const hops = \[.*?\];", "const hops = [T.seis, T.ojo, T.alucinacion, T.multaron];", tail)
tail = tail.replace("  const s = 0.4;", "  const s = 0.36;")
tail = tail.replace("if (t >= CUTS.s15 + 0.3) return null;", "if (t >= CUTS.s20 + 0.3) return null;")
tail = tail.replace("t >= CUTS.s15 ? 1240 : 1300", "t >= CUTS.s20 ? 1240 : 1300")
# subtítulos: la marca ya viene unida en timing.json
tail = re.sub(r"const capWords: Wd\[\] = \(\(\) => \{.*?\}\)\(\);", "const capWords: Wd[] = timing.words.map((w) => ({ w: w.w, start: w.start, end: w.end }));", tail, flags=re.S)
tail = re.sub(r"const KEY = new Set\(\[.*?\]\);", 'const KEY = new Set(["ia", "6", "parametros", "meta", "llama", "400.000", "tokens", "trocitos", "increiblemente", "4", "contexto", "memoria", "olvida", "ojo", "util", "fine-tuning", "finetuning", "empresa", "local", "internet", "nadie", "ollama", "sexta", "alucinacion", "chatgpt", "ninguno", "multaron", "compruebalo", "dos", "noticiasde.ia", "listo", "caro"]);', tail, flags=re.S)
tail = re.sub(r"const hits = \[.*?\];", "const hits = [T.seis, T.enganar, T.n400, CUTS.s9, T.alucinacion, T.chatgpt, T.multaron];", tail)

main = '''
export const TerminosReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const { t } = useT();
  const { dx, dy } = useShake();
  const breathe = 1 + Math.sin(t * 0.9) * 0.006;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${breathe})` }}>
        <Hook />
        <TermTag n={1} label="Parámetros" from={CUTS.s2} to={CUTS.s5} color={YEL} />
        <Params />
        {/* 3: ficha real de Llama 3.1 405B (Hugging Face): 406B params */}
        <Browser src="llama.png" url="huggingface.co/meta-llama/Llama-3.1-405B" from={CUTS.s3} to={CUTS.s4} y={420} h={780} enterFrom="right"
          focus={[{ at: CUTS.s3, x: 260, y: 115, z: 2.0 }, { at: T.n400 - 0.3, x: 790, y: 437, z: 2.4 }]}
          hl={[{ at: T.meta - 0.1, x: 169, y: 101, w: 168, h: 27, color: TEAL }, { at: T.n400, x: 747, y: 428, w: 76, h: 18, color: YEL }]} />
        <Stamp at={T.n400 + 0.1} until={CUTS.s4} x={540} y={1110} text="406.000 MILLONES" color={YEL} size={64} rot={-4} />
        <Bars />
        <TermTag n={2} label="Tokens" from={CUTS.s5} to={CUTS.s8} color={TEAL} />
        <Split />
        {/* 6: Tiktokenizer real: Increíblemente = 4 tokens */}
        <Browser src="tokens_incre.png" url="tiktokenizer.vercel.app/?model=gpt-4o" from={CUTS.s6} to={CUTS.s7} y={420} h={700} enterFrom="zoom"
          focus={[{ at: CUTS.s6, x: 700, y: 180, z: 2.3 }]}
          hl={[{ at: T.increible + 0.2, x: 565, y: 203, w: 135, h: 24, color: YEL }, { at: T.cuatro - 0.05, x: 562, y: 108, w: 120, h: 52, color: NV }]} />
        {/* 7: precios reales por millón de tokens (Claude) */}
        <Browser src="pricing.png" url="docs.claude.com/en/docs/about-claude/pricing" from={CUTS.s7} to={CUTS.s8} y={420} h={700} enterFrom="left"
          focus={[{ at: CUTS.s7, x: 560, y: 480, z: 1.8 }]}
          hl={[{ at: T.cobran - 0.2, x: 452, y: 500, w: 420, h: 30, color: "#FF9F43" }]} />
        <TermTag n={3} label="Contexto" from={CUTS.s8} to={CUTS.s9} color="#8B7CFF" />
        <Context />
        <Rehook />
        <Stamp at={T.util - 0.05} until={CUTS.s10} x={540} y={1080} text="LO ÚTIL" color={YEL} size={90} rot={-6} />
        <TermTag n={4} label="Fine-tuning" from={CUTS.s10} to={CUTS.s12} color={NV} />
        {/* 10: docs reales de Hugging Face sobre fine-tuning */}
        <Browser src="hf_finetune.png" url="huggingface.co/docs/transformers/training" from={CUTS.s10} to={CUTS.s11} y={420} h={760} enterFrom="zoom"
          focus={[{ at: CUTS.s10, x: 640, y: 560, z: 1.9 }]}
          hl={[{ at: T.fine + 0.15, x: 318, y: 595, w: 649, h: 22, color: NV }]} />
        <Retrain />
        <TermTag n={5} label="Modelo local" from={CUTS.s12} to={CUTS.s15} color={TEAL} />
        {/* 12: web real de Ollama */}
        <Browser src="ollama.png" url="ollama.com" from={CUTS.s12} to={CUTS.s13} y={420} h={760} enterFrom="right"
          focus={[{ at: CUTS.s12, x: 560, y: 230, z: 1.6 }]}
          hl={[{ at: T.ordenador - 0.2, x: 592, y: 255, w: 229, h: 24, color: TEAL }]} />
        <Offline />
        <Terminal />
        <TermTag n={6} label="Alucinación" from={CUTS.s15} to={CUTS.s18} color={RED} />
        {/* 15: Wikipedia, Alucinación (IA): "respuesta segura" */}
        <Browser src="halluc.png" url="es.wikipedia.org/wiki/Alucinación_(inteligencia_artificial)" from={CUTS.s15} to={CUTS.s16} y={420} h={760} enterFrom="left"
          focus={[{ at: CUTS.s15, x: 330, y: 170, z: 2.0 }]}
          hl={[{ at: T.alucinacion, x: 366, y: 171, w: 88, h: 17, color: RED }, { at: T.seguridad - 0.1, x: 411, y: 197, w: 124, h: 17, color: YEL }]} />
        {/* 16-17: Wikipedia, Mata v. Avianca: ChatGPT, casos falsos, multa de 5.000 $ */}
        <Browser src="mata.png" url="en.wikipedia.org/wiki/Mata_v._Avianca,_Inc." from={CUTS.s16} to={CUTS.s18} y={420} h={760} enterFrom="right"
          focus={[{ at: CUTS.s16, x: 300, y: 120, z: 1.6 }, { at: T.juicio - 0.2, x: 300, y: 262, z: 2.2 }, { at: T.ninguno - 0.25, x: 480, y: 252, z: 2.4 }]}
          hl={[{ at: T.chatgpt, x: 118, y: 271, w: 76, h: 19, color: RED }, { at: T.ninguno, x: 552, y: 246, w: 30, h: 17, color: RED }, { at: T.multaron, x: 398, y: 246, w: 49, h: 17, color: YEL }]} />
        <Stamp at={T.multaron + 0.05} until={CUTS.s18} x={540} y={1110} text="MULTA 5.000 $" color={RED} size={72} rot={-5} />
        <Check2 />
        <Comments />
        {t >= CUTS.s20 - 0.05 ? <FollowPhone tIn={CUTS.s20} tTap={T.sigueme + 1.2} top={300} /> : null}
        <SideMascot />
      </AbsoluteFill>
      <Captions />
      <Brand />
      {withAudio ? <Audio src={staticFile("mix/terminos-ia.wav")} /> : null}
    </AbsoluteFill>
  );
};
'''
open("src/terminos/TerminosReel.tsx", "w", encoding="utf-8").write("\n".join([head, T, mid1, BGS, mid2, scenes, tail, main]))
print("ok")
