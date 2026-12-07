import re
old = open("/root/noticiasde-ia/backup_v1/TerminosReel.tsx", encoding="utf-8").read().split("\n")
L = lambda a, b: "\n".join(old[a - 1 : b])
parts = {}
cur = None
for line in open("/root/noticiasde-ia/tools/terminos_v2_parts.txt", encoding="utf-8").read().split("\n"):
    m = re.match(r"^//@@(\w+)$", line)
    if m:
        cur = m.group(1); parts[cur] = []; continue
    parts[cur].append(line)
P = {k: "\n".join(v).rstrip() + "\n" for k, v in parts.items()}
head = ('// Reel "6 términos de IA que oyes en todas las noticias", 2026-11-29 (v2, 2026-12-02). Voz de Adnan.\n'
        '// v2: imágenes reales fáciles de entender (titulares reales con el término marcado, mesa de mezclas, servidores,\n'
        '// Tiktokenizer, taxímetro, libros, portátil, Mona Lisa, juzgado de Nueva York, mazo) y zoom SIEMPRE centrado en lo marcado.')
out = "\n".join([
    head, L(4, 39), P["T"], L(55, 120), P["SHOT"], L(182, 216), P["PIECES2"], P["HOOK"], L(254, 269),
    P["PARAMS"], P["LLAMA"], P["SERVERS"], L(342, 345), P["SPLIT"], L(350, 373), P["TOKTAXI"], L(374, 441),
    P["FINE"], P["LOCAL"], L(502, 511), L(512, 536), P["ALUC"], P["LAWYERS"], P["CHECK2"], L(571, 711), P["MAIN"],
])
POST = [
    ('<Card w={760} style={{ padding: 24, height: 800, overflow: "hidden" }}>', '<Card w={760} style={{ padding: 24, height: 740, overflow: "hidden" }}>'),
    ('<div style={{ width: 110, height: 800, borderRadius: 26', '<div style={{ width: 110, height: 740, borderRadius: 26'),
    ('until={CUTS.s9 - 0.1} x={330} y={40}>', 'until={CUTS.s9 - 0.1} x={430} y={800}>'),
]
for a_, b_ in POST:
    assert out.count(a_) == 1, a_
    out = out.replace(a_, b_)
open("/root/noticiasde-ia/src/terminos/TerminosReel.tsx", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")))
