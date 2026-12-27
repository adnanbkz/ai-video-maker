# Dirección de vídeo: pov

Sale de mirar fotograma a fotograma 4 vídeos de @weirdsecret_ (coma 9,2 M · más buscado 4,6 M · paralizado 1,8 M ·
cáncer 231 K, 25 oct.–26 dic. 2026), con transcripción. Lo **medido** se midió en ellos; lo **nuestro** es adaptación.

## 1. La idea

**Vives el vídeo, no lo ves.** No hay presentador ni explicación: estás dentro, con tus manos, y el tiempo pasa con la
etiqueta. La emoción la ponen las personas que te hablan, no el texto.

## 2. Planos y cortes (medido)

- Planos largos y continuos: **2–13 cortes duros en 75–104 s** (uno cada 8–35 s). La cámara anda, se sienta, gira la
  cabeza hacia quien entra. Lo que en otros estilos sería un corte, aquí es un giro de cabeza o un paso.
- Corte duro solo con salto de tiempo o de sitio, y casi siempre a la vez que cambia la etiqueta (DÍA 1 → DÍA 2).
- Algún plano subjetivo raro para el golpe: bajo el agua, negro con un punto de luz (ojos cerrados), visión borrosa.
- Cada 2–4 s pasa algo en el plano (alguien entra, una pantalla cambia, tu mano se mueve) aunque no haya corte.

## 3. Composición (1080×1920)

| Zona | Qué va |
|---|---|
| y 430–700 | Gancho de 3 líneas (solo al principio y al final) |
| x 66, y 880–1150 | Etiqueta: lugar/hora, DÍA, número, marcador |
| y 243–876, x 40–1036 | Marco con "¿QUÉ HACES?", cuenta atrás y cuatro opciones (tapa la pantalla, nunca las manos) |
| y 1220–1320 | Narración o diálogo, 1–2 líneas, márgenes de 110 |
| y 1500–1920 | Tus manos y lo que tocan. Nada de texto (lo tapa Instagram) |

El punto de interés (monitor, cara del que habla) va al centro o a la derecha, para que la etiqueta no lo pise.

## 4. Ritmo del texto (medido)

- Una frase de narración cada 3–5 s, 4–9 palabras, sin mayúsculas ni color.
- El texto no repite lo que dicen los personajes: cuenta lo que tú sientes o lo que no se ve ("No puedes moverte.").
- El gancho se repite al final idéntico, con la pregunta debajo.

## 5. Audio (medido)

Sin voz en off. En el de la coma, 9 frases de personajes en 75 s; en el de la parálisis, 22 frases cortas. Ambiente
alto (gente, piscina, hospital), música por debajo. Para nosotros sí hay narrador (Adnan, 2026-12-27): Ricky, y
Daniel para el personaje ([README](README.md), fila Voces); si hay más personajes, una voz por cada uno. Frases de 2–6
palabras en los diálogos, en español de España.

## 6. Cómo lo hacemos

- **Desde el 2026-12-27, en Blender 5.3** con los [escenarios fijos](README.md); Remotion hace las pantallas, los textos y el
  montaje. Desde `proyecto/`, con `R=tools/reels/<tema>` y todo anclado a `tiempos.json`:

```bash
.venv/bin/python $R/tiempos.py        # voces → palabras → todos los momentos, marcador y tensión (15 s)
$R/pantallas.sh                       # pantallas del portátil, el móvil y el monitor (unos 4 min)
.venv/bin/python $R/mezcla.py         # voz, música, efectos y ambiente a -14 LUFS (10 s; GUARDAR=1 en la versión final)
REVISA=1 blender -b --factory-startup -P $R/dormitorio.py --                      # manos que atraviesan cosas, tirones
SALTA=1 ANCHO=540 MUESTRAS=10 SALIDA=/tmp/b/dormitorio blender -b --factory-startup -P $R/dormitorio.py -- 0-609   # borrador
BORRADOR=1 FOTOS=/tmp/b bash $R/montar.sh                                         # une escenas, textos y sonido
```

  Final: lo mismo con `ANCHO=1080 MUESTRAS=24`, sin `SALIDA` ni `BORRADOR`. Tres Blender a la vez en el Mac M5: borrador de 54 s,
  6 min; final, unos 30. Si cambian las voces, se repite todo desde `tiempos.py` y se vacían los fotogramas viejos.
- Pantallas como textura que emite luz: tiñen manos, teclas y gafas. El plano reacciona cada 2–4 s (gato, cortina, móvil).
- Lo que sigue, con three.js, es la primera prueba y queda como alternativa.
- three.js dentro de Remotion (`@remotion/three`), render con `--gl=swangle`. Personajes de cajas hechos en código
  (ver `Jefa` en `PovTest.tsx`); para escenarios grandes, Blender en el Mac o modelos GLB low-poly.
- Las manos van pegadas a la cámara (grupo que copia su posición y rotación cada fotograma).
- Pantallas, caras y carteles con `CanvasTexture` redibujada por fotograma.
- 11 s de prueba tardan ~2 min en renderizar en la nube; un reel de 60 s, unos 11–12 min.
