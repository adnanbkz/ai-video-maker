"""Banco de efectos variados para las mezclas (sustituye a leer siempre public/sfx/<nombre>.wav).

Uso en tools/reels/mix_<tema>.py:
    from sfx_banco import Banco
    banco = Banco("<tema>")            # una vez por reel
    x = banco.get("whoosh")            # cada llamada da una variante distinta de la categoría
    ...
    banco.guardar()                    # al final: apunta qué sonidos usó este reel

- Categorías en sfx/lib/: alarm boom camera cash click ding error glitch impact laser pop riser stamp success swipe tap
  toggle typing whoosh. click/toggle = clics REALES grabados (Josh Comeau, MIT, 2026-12-01): úsalos en cada clic en pantalla.
  (~690 sonidos CC0 de OpenGameArt + variantes sintéticas aleatorias _sNN). Ver sfx/lib/catalogo.json.
- Cada reel elige para cada categoría una "paleta" de hasta 6 variantes, empezando por las MENOS usadas en reels
  anteriores (sfx/lib/usados.json), y las va rotando: el reel suena coherente pero nunca igual que el anterior.
- Nombres que no son categoría (pad, engine, latido, siren, esalert...) se leen de public/sfx/<nombre>.wav como antes.
- Forzar un sonido concreto: banco.get("whoosh/whoosh_017"). Un aparato concreto rotando sus muestras:
  banco.get("click/hi75-soft") (clics reales: mismo ratón/teclado en todo el reel pero nunca la misma muestra seguida).
- Todos están igualados al nivel de los sonidos de Python antiguos: las ganancias de cue() de siempre (0.05-0.2) valen.
"""
import json, os, random, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LIB = os.path.join(ROOT, "sfx/lib")
OLD = os.path.join(ROOT, "public/sfx")
USOS = os.path.join(LIB, "usados.json")
SR = 44100
ALIAS = {"flip": "swipe", "clic": "click", "boton": "click", "switch": "toggle", "hit": "impact", "punch": "impact", "bell": "ding", "notif": "ding",
         "swoosh": "whoosh", "swish": "whoosh", "zap": "laser", "coin": "cash", "shutter": "camera", "fail": "error"}


def _read(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


class Banco:
    def __init__(self, reel, paleta=6, seed=None):
        self.reel, self.paleta = reel, paleta
        self.rng = random.Random(seed if seed is not None else reel)
        self.usos = json.load(open(USOS)) if os.path.exists(USOS) else {}
        self.cats = sorted(d for d in os.listdir(LIB) if os.path.isdir(os.path.join(LIB, d)))
        self.ciclos, self.pos, self.cache, self.usados = {}, {}, {}, set()

    def _ciclo(self, cat):
        if cat not in self.ciclos:
            files = sorted(f"{cat}/{f}" for f in os.listdir(os.path.join(LIB, cat)) if f.endswith(".wav"))
            self.rng.shuffle(files)
            files.sort(key=lambda f: len(self.usos.get(f, [])))  # los menos usados primero (estable: desempata el azar)
            self.ciclos[cat], self.pos[cat] = files[: self.paleta], 0
        return self.ciclos[cat]

    def get(self, name):
        name = ALIAS.get(name, name)
        if "/" in name and not os.path.exists(os.path.join(LIB, name if name.endswith(".wav") else name + ".wav")):
            # prefijo de aparato ("click/hi75-soft"): rota entre sus muestras, mismo aparato todo el reel
            cat, pre = name.split("/", 1)
            key = name
            if key not in self.ciclos:
                files = sorted(f"{cat}/{f}" for f in os.listdir(os.path.join(LIB, cat)) if f.startswith(pre + "_"))
                assert files, f"no hay sonidos {name}_NN en sfx/lib"
                self.rng.shuffle(files)
                self.ciclos[key], self.pos[key] = files, 0
            c = self.ciclos[key]
            rel = c[self.pos[key] % len(c)]
            self.pos[key] += 1
        elif "/" in name:
            rel = name if name.endswith(".wav") else name + ".wav"
        elif name in self.cats:
            c = self._ciclo(name)
            rel = c[self.pos[name] % len(c)]
            self.pos[name] += 1
        else:
            path = os.path.join(OLD, name + ".wav")
            if path not in self.cache:
                self.cache[path] = _read(path)
            return self.cache[path]
        self.usados.add(rel)
        path = os.path.join(LIB, rel)
        if path not in self.cache:
            self.cache[path] = _read(path)
        return self.cache[path]

    def guardar(self):
        for rel in self.usados:
            lst = self.usos.setdefault(rel, [])
            if self.reel not in lst:
                lst.append(self.reel)
        json.dump(self.usos, open(USOS, "w"), ensure_ascii=False, indent=0, sort_keys=True)
        print(f"banco: {len(self.usados)} sonidos distintos en {self.reel}")
