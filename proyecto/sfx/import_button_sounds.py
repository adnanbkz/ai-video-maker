"""Importa los sonidos de botón de Josh Comeau (buttons.joshwcomeau.com, licencia MIT) al banco sfx/lib/.

Fuente: https://github.com/joshwcomeau/button-sounds  (package/audio/<sonido>.wav, 48 kHz estéreo, sin pérdida).
Cada .wav es un "sprite": 1000 ms de silencio y luego, cada segundo k, una pulsación (k .. k+200 ms) y su
soltado (k+200 .. k+1000 ms). Este script corta cada pareja y genera:

  sfx/lib/click/<sonido>_NN.wav   ratón/teclado/pulsadores: pulsar + soltar a ~85 ms (un clic real completo)
  sfx/lib/toggle/<sonido>_NN.wav  interruptores, cerrojos, juguetes, synth: pulsar + soltar igual

Uso:  python3 sfx/import_button_sounds.py <carpeta_con_los_wav_originales>
Salida a 44,1 kHz mono s16 (formato del banco), pico normalizado a -3 dBFS como el resto del banco.
"""
import json, os, subprocess, sys, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LIB = os.path.join(ROOT, "sfx/lib")
SR = 44100
FUENTE = "https://buttons.joshwcomeau.com"
REPO = "https://github.com/joshwcomeau/button-sounds"

CLICK = """asus-mouse mx-master-3 rival-3 rival-3-middle ergo-mx hi75-soft hi75-medium hi75-hard hi75-space hi75-knob
halo-soft halo-hard halo-space halo-shift uhk-soft uhk-medium uhk-space asus-kbd-soft asus-kbd-medium asus-kbd-hard
asus-kbd-space sd-standard sd-clicky ps5-clicky ps5-snappy carson-microflip kvm-switch raddy-low raddy-medium
raddy-high""".split()
TOGGLE = """lock-open lock-closed guitar-toggle-on guitar-toggle-off synth-on synth-off tonal-on tonal-off camera-latch
popper-dice popper-empty led-blacklight heated-blanket treadmill-sharp treadmill-flinty treadmill-pitched low-thumps
iidx sd-squelchy sd-distorted sd-metallic sd-resonant ps5-dull ps5-paddle ps5-double""".split()
# Fuera: bonus-synth-cracks-trills (no es un clic), lock-closed-old (versión antigua de lock-closed).

GAP = 0.085      # pulsar -> soltar, como un clic de ratón real
SILENCIO = -55   # dBFS: por debajo, el trozo se considera vacío
PICO = -3.0      # dBFS


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def db(x):
    return 20 * np.log10(np.abs(x).max() + 1e-12)


def trim(x, thr_db=SILENCIO, pad=0.004):
    """Quita silencio al principio y al final (con un margen corto)."""
    thr = 10 ** (thr_db / 20)
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x[:0]
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(x), idx[-1] + int(pad * SR))
    return x[a:b]


def fade(x, ms=3):
    n = min(len(x) // 2, int(ms / 1000 * SR))
    if n:
        x = x.copy()
        x[-n:] *= np.linspace(1, 0, n)
    return x


def save(path, x):
    x = x * (10 ** (PICO / 20) / (np.abs(x).max() + 1e-12))
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


def main(src):
    cat_path = os.path.join(LIB, "catalogo.json")
    catalogo = [c for c in json.load(open(cat_path)) if c.get("pack") != "button-sounds-joshwcomeau"]
    total = {}
    for cat, nombres in (("click", CLICK), ("toggle", TOGGLE)):
        out = os.path.join(LIB, cat)
        os.makedirs(out, exist_ok=True)
        for f in os.listdir(out):
            if f.endswith(".wav"):
                os.remove(os.path.join(out, f))
        for nombre in nombres:
            x = load(os.path.join(src, nombre + ".wav"))
            n = 0
            for k in range(1, int(np.ceil(len(x) / SR - 0.25))):
                down = trim(x[int(k * SR): int((k + 0.2) * SR)])
                up = trim(x[int((k + 0.2) * SR): int((k + 1.0) * SR)])
                if not len(down) or db(down) < SILENCIO + 10:
                    continue
                n += 1
                gap = np.zeros(max(0, int(GAP * SR) - len(down)))
                clip = fade(np.concatenate([down, gap, up])) if len(up) else fade(down)
                rel = f"{cat}/{nombre}_{n:02d}.wav"
                save(os.path.join(LIB, rel), clip)
                catalogo.append({"file": rel, "pack": "button-sounds-joshwcomeau", "origen": f"{nombre}.wav #{n}",
                                 "fuente": REPO, "licencia": "MIT", "segundos": round(len(clip) / SR, 2)})
            total[cat] = total.get(cat, 0) + n
            print(f"{cat:6s} {nombre:20s} {n} muestras")
    json.dump(catalogo, open(cat_path, "w"), ensure_ascii=False, indent=1)
    print("total:", total)


if __name__ == "__main__":
    main(sys.argv[1])
