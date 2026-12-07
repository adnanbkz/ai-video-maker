"""Paso de pronunciación ANTES de la TTS (Adnan, 2026-11-22: "la voz dice mal los términos en inglés y parece un robot").

1) tts: aplica tools/voz/pronunciacion.json al texto del guion y saca el texto que se le pasa a ElevenLabs.
   FALLA (exit 1) si queda algún término en inglés, sigla o nombre raro que el diccionario no cubre.
   python3 -I tools/voz/pronunciar.py tts guiones/<tema>_voz.txt -o voice_src/<tema>/tts.txt --map voice_src/<tema>/map.json
2) check: solo lista lo que no está cubierto (para revisar un guion mientras se escribe).
   python3 -I tools/voz/pronunciar.py check "Claude Code sube el PR a GitHub"
3) restaurar: tras transcribir con Whisper, devuelve a los subtítulos la grafía original (API, no "eipiái").
   python3 -I tools/voz/pronunciar.py restaurar voice_src/<tema>.words.json voice_src/<tema>/map.json voice_src/<tema>.words.json

REGLA DE ADNAN (2026-11-22): todo término en inglés se dice EN INGLÉS. Palabras/marcas inglesas se dejan tal cual
(GitHub = "GitHub"); siglas = nombres de letra en inglés pegados (MD = "emdí", API = "eipiái"); excepción: IA. Nunca "arreglarlo" en el JSON de Whisper.
"""
import json, os, re, sys, difflib, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
DIC = json.load(open(os.path.join(HERE, "pronunciacion.json"), encoding="utf-8"))
SIG, PAL, OK = DIC["siglas"], DIC["palabras"], set(DIC["ok"])
OK_LOWER = {w.lower() for w in OK}

try:
    from wordfreq import zipf_frequency as zf
except ImportError:  # pip install wordfreq
    zf = None

WORD = r"[0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ][0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ.\-+#']*[0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ+#]|[0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ]"


LETRAS = dict(A="ei", B="bi", C="si", D="di", E="i", F="ef", G="yi", H="eich", I="ai", J="yei", K="kei", L="el", M="em",
              N="en", O="ou", P="pi", Q="kiu", R="ar", S="es", T="ti", U="iu", V="vi", W="dabliu", X="ex", Y="uai", Z="zi")
TILDE = {'a': 'á', 'e': 'é', 'i': 'í', 'o': 'ó', 'u': 'ú'}


def deletrear_ingles(sig):
    """Sigla con nombres de letra en inglés, pegados y con tilde en la última (MD -> emdí, API -> eipiái)."""
    plural = sig.endswith("s") and sig[:-1].isupper()
    sig = sig[:-1] if plural else sig
    parts = [LETRAS[c] for c in sig.upper()]
    last = parts[-1]
    if sig[-1].upper() == "W":
        last = "dábliu"
    else:
        i = len(last) - 1 if sig[-1].upper() in "UQ" else next(k for k, c in enumerate(last) if c in TILDE)
        last = last[:i] + TILDE[last[i]] + last[i + 1:]
    parts[-1] = last
    out = parts[0]
    for p in parts[1:]:
        # Adnan 2026-11-24 ("CEO" sonaba "CIO"): si dos nombres de letra se tocan vocal-vocal, guion para que no se fundan (si-i-óu)
        out += ("-" if out[-1] in "aeiouáéíóú" and p[0] in "aeiouáéíóú" else "") + p
    return out + ("s" if plural else "")


def reglas():
    # más largas primero ("Claude Code" antes que "Claude", "README.md" antes que "README")
    rs = [(k, v, True) for k, v in SIG.items()] + [(k, v, False) for k, v in PAL.items()]
    rs.sort(key=lambda r: -len(r[0]))
    out = []
    for k, v, exact in rs:
        pat = r"(?<![\wÁÉÍÓÚÜÑáéíóúüñ.])" + re.escape(k) + r"(?![\wÁÉÍÓÚÜÑáéíóúüñ]|\.[A-Za-z])"
        out.append((re.compile(pat, 0 if exact else re.I), k, v))
    return out


def aplicar(txt):
    """Devuelve (texto_tts, cambios). Usa marcadores para que una respelling no se vuelva a sustituir."""
    marks, cambios = [], []
    for rx, k, v in reglas():
        def sub(m):
            marks.append(v); cambios.append({"original": m.group(0), "tts": v})
            return f"\x00{len(marks)-1}\x00"
        txt = rx.sub(sub, txt)
    return txt, marks, cambios


def es_raro(tok):
    """Heurística: ¿la voz española lo va a leer mal?"""
    t = tok.strip(".-'")
    if not t or re.fullmatch(r"[\d.,]+", t) or t in OK or t.lower() in OK_LOWER:
        return None
    if re.search(r"\d", t) and re.search(r"[A-Za-z]", t):
        return "mezcla letras y cifras"
    if re.fullmatch(r"[A-ZÁÉÍÓÚÑ]{2,6}s?", t):
        if zf and zf(t.lower(), "es") >= 4.5:
            return None  # palabra española en mayúsculas para dar énfasis ("UN solo", "NADA")
        return "sigla"
    if re.search(r"[a-z][A-Z]", t) or re.fullmatch(r"[a-z]+[A-Z].*", t):
        return "mayúsculas internas (marca)"
    if "." in t or "#" in t or "+" in t:
        return "punto/símbolo dentro"
    low = t.lower()
    if re.search(r"[áéíóúñü]", low):
        return None
    if zf:
        es, en = zf(low, "es"), zf(low, "en")
        if en >= 2.5 and en - es >= 0.8:
            return f"inglés (en {en:.1f} / es {es:.1f})"
        if es < 2.0 and re.search(r"(sh|th|oo|ee|ck|w|k|y$|^y[^aeiou])", low):
            return "suena a inglés"
    elif re.search(r"(sh|th|oo|ee|ck|w|k)", low):
        return "suena a inglés"
    return None


def sin_cubrir(txt_tts):
    limpio = re.sub(r"\x00\d+\x00", " ", txt_tts)
    limpio = re.sub(r"\[[^\]]*\]", " ", limpio)  # etiquetas de v4 [excited]
    malos = []
    for m in re.finditer(WORD, limpio):
        r = es_raro(m.group(0))
        if r:
            malos.append((m.group(0), r))
    return malos


def leer(arg):
    return open(arg, encoding="utf-8").read() if os.path.exists(arg) else arg


def cmd_tts(args):
    src = leer(args[0])
    out = args[args.index("-o") + 1] if "-o" in args else None
    mp = args[args.index("--map") + 1] if "--map" in args else None
    t, marks, cambios = aplicar(src)
    malos = sin_cubrir(t)
    # REGLA DE ADNAN (2026-11-22): todo término en inglés se dice EN INGLÉS.
    # Siglas sin regla -> se deletrean solas en inglés; palabras inglesas sin regla -> se dejan tal cual (la voz las
    # dice en inglés), pero se avisan para escucharlas y añadirlas al diccionario. Solo falla lo que no se sabe leer.
    auto, avisos, duros = [], [], []
    for w, r in malos:
        if r == "sigla":
            auto.append(w)
        elif r.startswith("inglés") or r.startswith("suena") or r.startswith("mayúsculas"):
            avisos.append((w, r))
        else:
            duros.append((w, r))
    for w in dict.fromkeys(auto):
        v = deletrear_ingles(w)
        t = re.sub(r"(?<![\w.])" + re.escape(w) + r"(?![\w])", lambda m, v=v: (marks.append(v), f"\x00{len(marks)-1}\x00")[1], t)
        cambios.append({"original": w, "tts": v})
    malos = duros
    final = re.sub(r"\x00(\d+)\x00", lambda m: marks[int(m.group(1))], t)
    if auto:
        print("SIGLAS NUEVAS deletreadas en inglés (escuchar y, si van bien, añadir al diccionario):",
              ", ".join(f"{w}={deletrear_ingles(w)}" for w in dict.fromkeys(auto)))
    if avisos:
        print("INGLÉS SIN VERIFICAR (se deja tal cual para que lo diga en inglés; escucharlo en la toma):",
              ", ".join(dict(avisos)))
    for c in {(c["original"], c["tts"]) for c in cambios}:
        print(f"  {c[0]!r:22} -> {c[1]!r}")
    if malos:
        print("\nNO SE SABE LEER (cifras/símbolos mezclados: reescribirlo en el guion de voz o añadirlo al diccionario):")
        for w, r in dict(malos).items():
            print(f"  {w!r:22} {r}")
        if "--forzar" not in args:
            sys.exit(1)
    if out:
        os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
        open(out, "w", encoding="utf-8").write(final)
    else:
        print("\n" + final)
    if mp:
        json.dump(cambios, open(mp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\nOK: todo cubierto" if not malos else "\n(forzado con términos sin cubrir)")


def cmd_check(args):
    t, _, _ = aplicar(leer(args[0]))
    malos = sin_cubrir(t)
    for w, r in dict(malos).items():
        print(f"  {w!r:22} {r}")
    print("OK: todo cubierto" if not malos else f"{len(dict(malos))} términos sin cubrir")
    sys.exit(1 if malos else 0)


def n(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


def cmd_restaurar(args):
    wj, mp, out = args[:3]
    d = json.load(open(wj, encoding="utf-8"))
    ws = d["words"] if isinstance(d, dict) else d
    key = "text" if "text" in ws[0] else ("w" if "w" in ws[0] else "word")
    cambios = json.load(open(mp, encoding="utf-8"))
    hechos = 0
    for c in {(c["original"], c["tts"]) for c in cambios}:
        orig, tts = c
        objetivos = [n(x) for x in tts.split()]
        k = len(objetivos)
        i = 0
        while i + k <= len(ws):
            trozo = "".join(n(ws[j][key]) for j in range(i, i + k))
            # Whisper puede oír la respelling ("guit jab") o ya la marca ("GitHub")
            if difflib.SequenceMatcher(None, trozo, "".join(objetivos)).ratio() >= 0.75 or trozo == n(orig):
                pref = re.match(r"^[¿¡\"(]*", ws[i][key]).group(0)
                suf = re.search(r"[.,;:!?\")]*$", ws[i + k - 1][key]).group(0)
                ws[i][key] = pref + orig + suf
                ws[i]["end"] = ws[i + k - 1]["end"]
                del ws[i + 1:i + k]
                hechos += 1
            i += 1
    json.dump(d, open(out, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{hechos} términos devueltos a su grafía original")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("tts", "check", "restaurar"):
        print(__doc__); sys.exit(2)
    {"tts": cmd_tts, "check": cmd_check, "restaurar": cmd_restaurar}[sys.argv[1]](sys.argv[2:])
