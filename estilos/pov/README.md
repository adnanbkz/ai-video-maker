# Estilo pov (2026-12-27, aprobado con `guardia-3am`)

Primera persona dentro de un mundo 3D de bloques: tú eres la cámara, tus manos salen abajo y la historia te pasa a ti.
Copia cómo se ve y cómo cuenta **@weirdsecret_** (TikTok, 99 K seguidores, 4,6–9,2 M de vistas en sus fijados), nunca sus
guiones, personajes ni escenarios. **Para** preguntas "¿Y si...?" sobre lo que la tecnología te haría a ti: que una IA
haga tu trabajo, que te roben la cuenta, vivir 30 días sin móvil. No para noticias de producto ni explicaciones con esquema.

Si el tema es de ciberseguridad, la regla del proyecto manda Gotham: preguntar a Adnan si ese vídeo va en pov o en Gotham.

1. Lee [../comun/README.md](../comun/README.md).
2. Lee entera [direccion.md](direccion.md). Si es de informática, también [serie.md](serie.md) (fórmula y personajes).
3. Copia el reel aprobado: `proyecto/tools/reels/guardia-3am/` (Blender, voz, mezcla, montaje) y `proyecto/src/reels/guardia-3am/`
   (pantallas y textos). `proyecto/src/estilos/pov/` es la primera prueba.

Muestras: [original, gancho y etiqueta](muestra/original-gancho-y-etiqueta.jpg) ·
[original cada 3 s](muestra/original-coma-cada-3s.jpg) · [nuestra prueba](muestra/prueba-fotogramas.png)

## Piezas fijas

| Pieza | Regla |
|---|---|
| Mundo | Los dos escenarios fijos de abajo. 3D low-poly de bloques: personas de cajas con cara pintada, edificios y muebles de cajas, luz de hora del día, sombras y algo de niebla. Nada de texturas realistas |
| Cámara | Tus ojos, a 1,6 m (1,35 sentado). Al hombro: balanceo suave siempre, pasos al andar. FOV 60–65 |
| Tus manos | Bloques de color piel con manga, abajo, en casi todos los planos. Hacen cosas: sujetan el móvil, empujan una puerta, tiemblan |
| Primera pantalla y gancho | Copiada de la suya (Adnan, 2026-12-27; medido): "¿Y si ...?" en 3 líneas, `EB Garamond` 500 ~94 px, blanco, centrado, líneas base en y 455 / 570 / 680. **Una palabra en color** (rojo `#FF1A14` o turquesa) en 800, 1,22 veces más grande y con resplandor corto. Etiqueta del lateral ya puesta. Dura 2–3 s sobre la primera imagen ya en movimiento |
| Etiqueta del lateral | Cuenta **qué está pasando** (2026-12-27), siempre en x 66: lugar en `Inter` 800 mayúsculas 41 px (y 912); rótulo en `Inter` 700 mayúsculas 22 px, letras separadas 0,12 em (y 955); cifra en `EB Garamond` 700 71 px (y 1028): `1 / 30` o un **cronómetro en marcha** ("Tiempo desde la incidencia" `00:00:07`); segundo rótulo (y 1074) y marcador en serif dorado `#F7E04B` 50 px (y 1129). El marcador **empeora a medida que pasa el tiempo**, cada vez más deprisa (servidores caídos: 1 → 48 → 212 → 0): cada salto, un destello blanco; crece y pasa del dorado a `#FF6A45`, nunca a rojo puro, que no se lee sobre una escena roja |
| Voces | Fijas en todos los pov (Adnan, 2026-12-27), ElevenLabs `eleven_v4`, una toma por frase. **Narrador: Ricky** (`yv3vt90rgveHul7WsJb3`), susurrado de noche o en tensión (`[whispering]` + la emoción). **Personaje: Daniel** (`KU1CYCFsZtASTp1xujHS`); si hay más de un personaje, los demás con otra voz de España |
| Palabras en inglés | Con sonido inglés de verdad: en el texto de la voz van en fonética IPA entre barras (`/ˈpeɪ.dʒər/` pager, `/ˈθɪŋkpæd/` ThinkPad, `/ˌɛsɛsˈeɪtʃ/` SSH, `/skrɪpt/` script, `/lɔɡz/` logs). Solo en `eleven_v4`; en pantalla se escriben normal |
| Narración | La dice Ricky y a la vez se lee. Frases cortas en `EB Garamond` cursiva 46 px, blancas con sombra, centradas en el tercio de abajo (por encima de y=1500), una a la vez, en segunda persona: "Llegas a las nueve." |
| Diálogo | Los personajes hablan con voz propia (Daniel el primero) y su frase sale entre comillas en la misma cursiva |
| Final | Imagen congelada y oscurecida que se sigue acercando muy despacio, marcador que cambia de golpe (`Guardia 1 — 0 Becario José`), pregunta en dorado cursiva ("¿Tú qué habrías hecho?") y la frase de seguir a noticiasde.ia |
| Sonido | Ambiente de cada sitio, pasos, puertas y música hecha para la escena que **sube de tensión** a la vez que el marcador y corta en seco en la respuesta (curva `tension` de `tiempos.py`; aprobada en guardia-3am). Sin efectos de dibujos animados. Adnan la oye en el borrador |
| Marca | Ninguna sobre la imagen. Sin mascota (2026-12-23) |

## Escenarios fijos (Adnan, 2026-12-27: "es perfecto, setea esto como escenarios de ahora en adelante")

Todo pov sale en estos dos sitios, con esta misma luz, estos bloques y estos personajes. Otro sitio solo si la historia no
cabe aquí: se avisa a Adnan y se hace con el mismo acabado.

| Escenario | Qué es | Código (Blender 5.3) |
|---|---|---|
| [Tu dormitorio](muestra/escenario-dormitorio.jpg) | **En primera persona.** Noche azul, persiana y ciudad desenfocada tras la ventana, mesita con móvil y reloj, cama y el ThinkPad (LED de la tapa, TrackPoint rojo, teclas blancas). La pantalla tiñe manos y teclado: verde terminal, rojo alarma | `dormitorio.py` + `thinkpad.py` |
| [Cuarto del becario José](muestra/escenario-cuarto-becario.jpg) | **De lado, no es pov.** Morado y cian, monitor, torre con luces, silla gaming, latas, pizza, póster "No es un bug" y "Becario del mes". José: sudadera gris con capucha, gafas que reflejan la pantalla | `jose.py` |

Están en `proyecto/tools/reels/guardia-3am/` con la base común `comun.py` (manos, luces, cámara, render). Para un reel nuevo se
copian y se cambian la acción, las pantallas y los tiempos; el sitio y la luz no se tocan.

Los 13 modelos descargados (cama, silla, gato, torre de PC…) están en `proyecto/tools/pov/modelos-pov.blend` y, sueltos, en
Drive, `noticIAs Misc/modelos-3d/pov/`, con `CREDITOS.txt`: el gato y la torre de PC hay que citarlos en la descripción.

Todo texto (título, etiqueta, opciones, contador) va **encima de la escena 3D**, nunca en una pantalla aparte. Lo que hay que leer
deprisa (las opciones, el marcador) lleva detrás un **marco semitransparente**: casi negro al 60 %, desenfoque de 9 a 16 px y borde fino
blanco al 28 % (Adnan, 2026-12-27: "ahora sí, perfecto"). Código: `Opciones.tsx` y `Marcador.tsx` de guardia-3am.

## Que no se escape (afinado en guardia-3am)

- **Zona segura del texto:** x 40–1040, y 250–1500. `SOLO=revisa montar.sh` mide solapes y salidas en todos los fotogramas.
- **La narración no pisa lo importante:** si cae sobre el móvil, luces o una cara, se aparta (`SITIO` en `Subtitulos.tsx`); siempre con
  una sombra difusa detrás.
- **En el plano del chiste, sin etiqueta:** se quita cuando la cámara llega (las gafas de José con las dos calaveras).
- **Nada de jerga sin aclarar** en las opciones: "para forense" pasó a "para investigar el ataque". Tras la respuesta, dos frases de por qué.
- **Cuenta atrás de 5 s** (Adnan, 2026-12-27, para los vídeos nuevos; `guardia-3am` lleva 10 y no se toca). Para que dé tiempo a leer:
  opciones cortas (unas 8 palabras, dos líneas) y las cuatro ya en pantalla cuando arranca el contador. Al copiar `tiempos.py`:
  `respuesta = crono + 5.0`, y recolocar lo que caía dentro de los 10 s (mensaje del jefe, puntos de `tension`, latido final).
- **Datos delicados tapados:** direcciones de Bitcoin, claves, nombres de empresas.
- **A Adnan se le enseñan las escenas ya con sus textos encima**, nunca la capa de textos sobre un fondo de prueba.
- **Orden:** fotogramas de prueba → voces → borrador entero a 540×960 con sonido → su visto bueno → render final.
- **Portada:** la primera pantalla del reel con el título más grande, sin etiqueta ni narración (`Portada.tsx`; propuesta, pendiente de su OK).

## Para el guion

1. **"¿Y si...?"** en segunda persona, que te pasa a ti, en 3 s.
2. **El momento exacto en que pasa**, con lugar y hora reales.
3. **El paso del tiempo** con la etiqueta: día 1, día 3, semana 6. Cada salto, un plano y una frase.
4. **Un dato real** dicho como frase corta, sin cifras en pantalla grandes: "4 de cada 10 se equivocan".
5. **Gente alrededor** que reacciona y habla (madre, jefe, amigo): ahí está la emoción.
6. **Giro y pregunta final** al espectador, que es lo que llena los comentarios.

Los suyos duran 75–110 s. Los nuestros: 45–75 s, un solo "¿y si?" y como mucho 5 saltos de tiempo.
