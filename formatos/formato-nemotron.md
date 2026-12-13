# Formato NEMOTRON ("herramienta gratis que puedes usar ya")

> **Actualizado 2026-12-07.** Esta receta se midió el 2026-11-28. Desde entonces mandan tres reglas nuevas:
> (1) **nunca "y es gratis"** ni variantes (2026-12-05), (2) **nunca "aquí viene lo bestia" / "lo más curioso"**
> (2026-12-03): usa conectores propios ("Pues no.", "Y no es casualidad.", "Fíjate en…"), y (3) **ritmo tranquilo**
> (2026-12-07): cada captura y cada texto se quedan hasta poder leerlos; los "cortes cada ~2 s" de abajo ya no valen.
> **2026-12-13:** las capturas reales ya no son obligatorias (se permiten imágenes, 3D y clips generados con IA) y el
> zoom + recuadro en cada dato pasa a ser opcional: solo donde aporte.

Reel de referencia: "NVIDIA ha metido una IA en un pendrive" (2026-11-27, IG Trial DgSl29nTgnG). A la gente le
ENCANTÓ (Adnan, 2026-11-28). Código `src/nemotron/NemotronReel.tsx`, mezcla `tools/mix_nemotron.py`, guion
`guiones/nemotron-pendrive.md`, voz `voice_src/nemotron/nemotron_adnan_limpio.wav`. Analizado el 2026-11-28 con
render a baja resolución (2 fps, mosaicos) y los tiempos de palabra de `src/nemotron.timing.json`.

## 1. Los números (medidos)

| Métrica | Nemotron | Media de los 25 reels anteriores |
|---|---|---|
| Duración voz / vídeo | 38,9 s / 40,5 s | ~50 s |
| Palabras | 136 | ~150 |
| Ritmo | **3,5 palabras/s** (~6 sílabas/s), constante en todos los bloques (3,4–3,9) | ~3,2 |
| Pausa más larga | 0,36 s (solo 3 pausas ≥ 0,3 s) | 0,4–6 s |
| Gancho | **11 palabras, 2,86 s**, sin pausa | 2–5,5 s |
| Escenas (cortes duros) | 19, **media 2,1 s**, la más corta 0,9 s, la más larga 4,2 s (y esa tiene un contador animado dentro) | |
| Eventos visuales dentro de escena | ~50 (zoom a foco, resaltado, sello, pop, cursor, barra que se llena) → **algo cambia cada ~0,8 s** | |
| SFX | 37 cues en 39 s, sin música | |
| Sacudidas de cámara | 7, solo en golpes (gratis, pero, bestia, Gemma, 270, sobrada, gratis) | |
| Cambios de color de fondo | 11 (uno por bloque/idea) | |

Tiempos por bloque: gancho 0–3 s · retraso 1 3–10 s · re-gancho 10–16 s · retraso 2 16–27 s · respuesta 27–35 s ·
CTA 35–38,6 s.

## 2. Guion: por qué funciona

1. **Gancho = objeto físico + marca gigante + regalo.** "NVIDIA ha metido una IA en un pendrive." (el original seguía con "Y es gratis.": ya prohibido) Se
   entiende sin saber nada de IA, es imaginable (un pendrive) y tiene un premio ("gratis"). Nada de contexto.
2. **Retraso 1 = beneficios concretos en frases de 3–6 palabras.** Nombre → peso (6 GB) → cabe en uno de 8 → sin
   internet → "tus chats no salen de tu ordenador" (privacidad = miedo real del espectador).
3. **Re-gancho = giro de identidad.** "Pues no. Por dentro no es NVIDIA. Es Gemma 4, de Google." (el original decía "Pero aquí viene lo bestia": ya prohibido)
   Un secreto que cambia lo que creías en el segundo 10.
4. **Retraso 2 = la pregunta del escéptico + números.** "¿Y cómo cabe en 6 gigas?" → 8.000 millones pero usa 4.000 →
   4 GB de gráfica "va sobrada" → 270 tokens/s. Cada cifra con su imagen.
5. **Respuesta = tutorial de 3 pasos que se puede hacer HOY.** "¿Cómo lo pruebas? Descargas LM Studio. Buscas
   Nemotron Bolt. Apagas el wifi." + remate "entiende español y lo puedes usar hasta en tu negocio" (el original decía "y es gratis…": ya prohibido). Esto es lo que se
   guarda y se comparte: el espectador se lleva algo útil.
6. **CTA** corto pegado (≤ 0,3 s de aire): "Sígueme en noticiasde.ia para no perderte más noticias así."
7. Voz de Adnan, 2ª persona, presente, cero relleno, cada término inglés dicho en inglés.

**Plantilla de guion (30–40 s, ~130 palabras):**
- Gancho (≤ 12 palabras): `[MARCA GRANDE] ha [hecho algo imposible/pequeño/gratis]. Y [premio].`
- Retraso 1 (~25 palabras): nombre + 3–4 datos cortos que sean beneficios para TI (tamaño, precio, sin internet, privado…).
- Re-gancho (~20 palabras): conector propio (`Pues no.`, `Y no es casualidad.`) + el secreto/giro (quién está detrás, qué esconde, de dónde sale).
- Retraso 2 (~35 palabras): `¿Y cómo [lo imposible]?` + 2–3 cifras explicadas con comparaciones.
- Respuesta (~30 palabras): `¿Cómo lo pruebas?` + 3 pasos imperativos (descargas / buscas / pulsas) + remate de valor.
- CTA (~12 palabras).

## 3. Estilo visual (lo que se ve en los frames)

- **Prueba real para cada frase**: 10 capturas de navegador reales (Hugging Face, NVIDIA Research, Google DeepMind,
  Jetson AI Lab, nvidia.com RTX 5070, lmstudio.ai) dentro de una ventana con barra y URL legible. Al decir el dato,
  zoom al sitio exacto + recuadro de color sobre la palabra (9 resaltados). El espectador "ve" que es verdad.
- **Foto real del objeto** en el gancho (pendrive HP 8 GB de Wikimedia) con el logo NVIDIA encima y un chip "IA" que
  entra en él; sello "GRATIS" con sacudida en la palabra.
- **Mini-UIs recreadas que cuentan la acción**: diálogo "Copiando a USB 8 GB" con barra que se llena, icono wifi
  tachado sobre el portátil con LM Studio, rejilla de 8 bloques "1B" donde se encienden 4, barra de VRAM sobre la
  foto de la RTX, contador de tok/s con texto que se escribe solo, cursor que pulsa Download, buscador que teclea
  "Nemotron Bolt", interruptor de wifi que se apaga.
- **Vídeo real** al final del tutorial (robot Reachy de NVIDIA usando el modelo) para "le pides lo que quieras".
- **Sellos** (4) solo en las palabras golpe: GRATIS, SOBRADA, USO COMERCIAL. El re-gancho cambia el fondo
  a rojo y pone el pendrive con un "?" gigante.
- **Fondo de degradado animado + grano + rejilla de puntos**, un color por bloque (verde NVIDIA → ámbar → azul →
  rojo en el giro → azul Google → verde → morado LM Studio…). Nada está quieto.
- **Transiciones**: entra cada ventana desde abajo/izquierda/derecha o con zoom (alternando), sale con fundido +
  encogido de 0,14 s. Sin fantasmas.
- **Subtítulos** 1–3 palabras, Montserrat 900, blanco con borde negro, palabras clave en amarillo (marcas y cifras),
  a la altura de 1300 px, nunca tapando la captura.
- **Mascota** con capa en el lateral inferior, cambia de lado 6 veces, gesto distinto por frase, salta en las 4
  palabras golpe; desaparece en el móvil final. Marca "noticiasde.ia" pequeña arriba.
- **Final**: móvil con el perfil y el botón Seguir que se pulsa.
- **Sonido**: sin música; whoosh/swipe en cada corte, pop/tap en cada elemento, stamp en sellos, typing en textos,
  impact en el giro y en "270". Bajos (0,05–0,13) pero audibles.

## 4. Checklist para replicarlo

- [ ] Tema = herramienta/modelo/app **gratis y usable hoy** de una marca conocida, con un dato físico o sorprendente.
- [ ] Hay un giro real verificable para el re-gancho (quién está detrás, qué esconde).
- [ ] Hay 3 pasos para probarlo que el espectador puede hacer en su PC/móvil.
- [ ] 30–40 s, ~3,5 palabras/s, ninguna pausa > 0,3 s, gancho ≤ 3 s.
- [ ] Capturas REALES de cada fuente (web oficial, repo, ficha) + 1 foto real + 1 vídeo real si existe.
- [ ] Ritmo de speedy (2026-12-13): todo se puede leer; resaltado en cada cifra; 2–3 sellos máximo.
- [ ] Fondo cambia de color en cada bloque; el re-gancho en rojo.
- [ ] Reutilizar `Browser`, `Stamp`, `Pop`, `SideMascot`, `Captions`, `useShake` de `src/nemotron/` (copiar a
      `src/<tema>/` y cambiar CUTS/T).
