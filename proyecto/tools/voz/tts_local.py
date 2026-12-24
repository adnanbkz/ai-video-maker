"""TTS local y gratis (Kokoro) que respeta tools/voz/pronunciacion.json. Solo si Adnan pide voz de IA.

La voz española lee mal lo inglés que el diccionario deja "tal cual" (Docker -> "dokér", GitHub -> "jitub"), así que aquí
esas palabras se pasan con fonética INGLESA y el resto con la española.
Uso: python3 tools/voz/tts_local.py guiones/<tema>_texto.txt salida.wav --modelo <carpeta con kokoro-v1.0.onnx y voices-v1.0.bin> [--voz em_alex] [--vel 1.08]
Necesita: pip install kokoro-onnx soundfile wordfreq
"""
import argparse, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pronunciar as P

INGLES = ("inglés", "suena", "mayúsculas")


def fonemas(linea, tok, informe):
    es = lambda s: tok.phonemize(s, "es").strip()
    en = lambda s: tok.phonemize(s, "en-us").strip()
    txt, marks, cambios = P.aplicar(linea)
    for w, r in dict(P.sin_cubrir(txt)).items():  # lo que el diccionario no cubre
        if r != "sigla" and not r.startswith(INGLES):
            sys.exit(f"NO SE SABE LEER {w!r} ({r}): reescribirlo o añadirlo al diccionario")
        informe.add(f"SIN VERIFICAR {w} ({r}) -> inglés")
        marks.append(w); cambios.append({"original": w, "tts": w})
        txt = re.sub(r"(?<![\w.\x00])" + re.escape(w) + r"(?![\w\x00])", f"\x00{len(marks) - 1}\x00", txt)
    out = []
    for i, trozo in enumerate(re.split(r"\x00(\d+)\x00", txt)):
        if i % 2 == 0:
            t = trozo.replace('"', "")
            if re.fullmatch(r"\s*[^\w\s]*\s*", t):  # solo puntuación
                out.append(t.strip())
            else:
                out.append(es(t))
            continue
        orig, val = cambios[int(trozo)]["original"], marks[int(trozo)]
        sigla_en = orig in P.SIG and orig.strip("s").isupper() and val == P.deletrear_ingles(orig)
        if val == orig or sigla_en:
            f = en(orig)
        elif re.search(r"\bi a$", val):  # IA: dos golpes, sin fundirse con lo que sigue
            f = (es(val[:-3]) + " " if val[:-3].strip() else "") + "ˈi ˈa"
        else:
            f = es(val)
        informe.add(f"{orig} -> {f}")
        out.append(f)
    s = " ".join(x for x in out if x)
    return re.sub(r"\s+([.,;:?!])", r"\1", s)


if __name__ == "__main__":
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    a = argparse.ArgumentParser()
    a.add_argument("guion"); a.add_argument("salida"); a.add_argument("--modelo", required=True)
    a.add_argument("--voz", default="em_alex"); a.add_argument("--vel", type=float, default=1.08)
    o = a.parse_args()
    k = Kokoro(f"{o.modelo}/kokoro-v1.0.onnx", f"{o.modelo}/voices-v1.0.bin")
    informe, audio = set(), []
    for l in open(o.guion, encoding="utf-8").read().splitlines():
        if l.strip():
            x, sr = k.create(fonemas(l.strip(), k.tokenizer, informe), voice=o.voz, speed=o.vel, is_phonemes=True)
            audio += [x, np.zeros(int(0.22 * sr), "float32")]
    sf.write(o.salida, np.concatenate(audio), sr)
    print("\n".join(sorted(informe)))
