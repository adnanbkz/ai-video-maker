# Graphify: el mapa que ahorra límite a Claude Code (2026-12-20)

Voz: IA, ElevenLabs "Emilio". Duración objetivo 35–45 s. Texto final: 120 palabras.

## Ángulo
- Qué pierde el espectador: su límite de uso de Claude Code (y la tentación de pagar un plan mayor).
- A quién se lo manda: al amigo que siempre se queja de que Claude le corta.
- Bucle: el gancho dice "el problema no es tu plan"; el cierre vuelve a "su plan".

## Ganchos (11)
1. Si Claude Code te corta a media tarde, el problema no es tu plan. ← elegido (11 palabras, toca su límite y su dinero, abre "entonces ¿qué es?")
2. Tu límite de Claude no se acaba solo. Te lo gastas tú.
3. Setenta y una veces menos tokens por pregunta. Con un comando.
4. Antes de pagar otro plan de Claude, prueba esto. (vale para cualquier herramienta: descartado)
5. Tu Claude Code tiene amnesia, y la pagas con tu límite.
6. Le das una carpeta a Claude y se la come entera. Cada vez.
7. El límite de Claude se te acaba por un motivo muy tonto.
8. Claude no necesita leerse tu proyecto. Necesita un mapa.
9. Cada pregunta a Claude Code te cuesta más de lo que crees.
10. Este comando hace que Claude gaste setenta veces menos. (exagera sin matiz: descartado)
11. Si a ti también te corta Claude, mira esto. (genérico: descartado)

## Versión A — problema → mapa → cifra honesta → instalación → envío (ELEGIDA)
(texto final, ver _texto-para-grabar.txt)

Puntuación: para el scroll 5 · bucle hasta el final 4 · concreción 4 · valor usable 4 · suena bien 5 · CTA único 5 → 27/30

## Versión B — historia en segunda persona
Le preguntas a Claude dónde está el fallo del login. Y antes de contestar, se pone a abrir archivo tras archivo.
Uno, otro, veinte. Cada uno sale de tu límite. Mañana le preguntas otra cosa y vuelta a empezar.
Pues hay una skill que le da memoria: Graphify. La lanzas una vez sobre tu carpeta, lee código, notas y hasta fotos
de la pizarra, y dibuja un mapa de cómo se conecta todo. Lo guarda. Desde ahí Claude consulta el mapa.
En la prueba de su creador, con un proyecto grande, cada pregunta gastó setenta y una veces menos tokens.
Se instala con dos íes griegas. ¿Lo pruebas o sigues pagando la amnesia?

Puntuación: scroll 3 (arranque lento, el tema llega tarde) · bucle 4 · concreción 4 · valor 4 · suena bien 4 · CTA 4 → 23/30
("veinte" es inventado; habría que quitarlo.)

## Versión C — esqueleto Nemotron (cifra primero)
Setenta y una veces menos tokens por pregunta en Claude Code. Con un solo comando.
Se llama Graphify. Escribes barra graphify y convierte tu carpeta en un mapa: código, notas, documentos y pizarras,
todo conectado. Pero ojo: no es magia. La primera vez gasta para construirlo, y con pocos archivos casi no ahorras.
¿Y con proyectos grandes? Ahí está la cifra del principio: es la prueba de su creador con cincuenta y dos archivos.
Además te marca qué pieza lo conecta todo y qué relaciones son seguras o supuestas.
Instálalo con dos íes griegas, que la de una no es la oficial. ¿Lo pruebas en tu proyecto, sí o no?

Puntuación: scroll 4 · bucle 4 · concreción 4 · valor 4 · suena bien 3 ("Además" = y además) · CTA 4 → 23/30

## Fuentes (comprobadas por el hilo principal, README oficial github.com/Graphify-Labs/graphify y PyPI, 2026-12-20)
- Skill para Claude Code (también Codex, Cursor, Gemini CLI…); /graphify en una carpeta → lee código, markdown, PDFs,
  capturas, diagramas, fotos de pizarras → grafo de conocimiento guardado (graph.json), reutilizado entre sesiones,
  caché que solo reprocesa cambios.
- 71,5× menos tokens por pregunta en la prueba oficial (repos de Karpathy + 5 papers + 4 imágenes, 52 archivos).
  Con 6 archivos ~1× → por eso "con pocos archivos, casi nada". Construir el grafo la primera vez sí gasta.
  "Setenta y una" redondea 71,5 a la baja.
- Paquete: graphifyy (dos y); el de una y no es el oficial. uv tool install / pipx install graphifyy → graphify install
  → /graphify . en Claude Code.
- Creador: Safi Shamsi.
- Frases del reel fuente evitadas a propósito (no aparecen ni parafraseadas de cerca).

## Plan visual (una escena por frase)
1. "Si Claude Code te corta a media tarde…" — Mascota (nudo turquesa con capa) teclea; barra de límite salta al 100 %
   en rojo y la ventana de Claude se apaga con un candado. Reloj de sol de tarde de fondo.
2. "Es cómo busca: … decenas de archivos…" — Lluvia de documentos de colores cae sobre la mascota; cada uno que toca
   resta un trozo a la barra de límite.
3. "Graphify lo arregla con un mapa." — Golpe: logo/rótulo GRAPHIFY y un mapa doblado que se despliega.
4. "Escribes barra graphify…" — Terminal con "/graphify ." tecleándose; iconos (código, nota, documento, foto de
   pizarra) vuelan hacia una aspiradora/embudo.
5. "Guarda tus ideas conectadas…" — Nube de nodos de colores que se enlazan con líneas brillantes; partida en dos:
   izquierda "sin mapa" (Claude abriendo cajones uno a uno), derecha "con mapa" (Claude salta directo a un nodo).
6. "¿Cuánto ahorra?" — Pausa: mascota con interrogación, zoom al centro.
7. "…setenta y una veces menos tokens… Con pocos archivos, casi nada." — Contador gigante que sube hasta 71×;
   rótulo pequeño "prueba del creador · proyecto grande"; luego mini-carpeta con 6 archivos y contador "≈1×".
8. "Instálalo con dos íes griegas…" — Terminal: "pipx install graphifyy" con las dos y resaltadas en verde y
   "graphify" (una y) tachado en rojo.
9. "Y mándaselo a quien siempre culpa a su plan." — Mascota lanza un avión de papel (icono de enviar) hacia un amigo que
   mira su barra de límite al 100 %; corte limpio que enlaza con la escena 1.

## Cambio 2026-12-20 (feedback de Adnan en el reel gemelo del wifi)
"Hay que mencionar Claude y [el tema] ya en la primera frase": el gancho pasa a ser
"Con Graphify, Claude Code gasta hasta setenta y una veces menos tokens." y la pregunta del pago pasa a
"¿Setenta y una veces de verdad?". Texto final en `_texto-para-grabar.txt`. Voz de IA (Emilio) por petición suya.

## Versión 2 (2026-12-20, arranque de Adnan)
Adnan rechazó la v1 ("el tono está fatal, no tiene buen ritmo, el hook es una basura") y escribió el arranque, que va
literal (solo tildes). "Hasta setenta" redondea el 71,5× a la baja, así que es correcto. La v1 de arriba queda
sustituida. Voz de IA (ElevenLabs v4): cifras en letra, sin símbolos.

Arranque (literal, 49 palabras):
Si se te acaban los tokens antes de tiempo, esto te puede interesar.
Con esta herramienta Claude Code gasta hasta setenta veces menos tokens.
La clave está en cómo hace la búsqueda: cada pregunta lee todo tu contexto y es un gasto enorme.
Graphify lo arregla de manera sencilla.

### Continuación A — "lo lee todo, pero una sola vez" (contraste con la frase 3) → mapa → pregunta honesta → instalación → envío (ELEGIDA)
Escribes barra graphify en tu proyecto y lo lee todo, pero una sola vez: código, notas, PDF, hasta fotos de la pizarra.
Lo convierte en un mapa de ideas conectadas.
Después, Claude mira el mapa y abre solo lo que necesita.
¿Siempre setenta? Solo en la prueba de su creador, con un proyecto grande.
Con pocos archivos, casi no ahorra.
Instálalo con dos íes griegas: el de una no es el oficial.
Mándaselo a quien se queda sin tokens antes de tiempo.

Puntuación: para el scroll 5 (arranque de Adnan) · bucle 5 (el "antes de tiempo" del cierre vuelve a la primera
frase; "lee todo / una sola vez" responde a "cada pregunta lee todo") · concreción 4 · valor usable 5 (comando +
nombre exacto del paquete) · suena bien 5 (golpe corto tras frase larga; la pregunta da entonación) · CTA único 5 → 29/30.
82 palabras de continuación, 131 en total (~44 s).

### Continuación B — "¿Cómo? Con un mapa." (pregunta-respuesta)
¿Cómo? Con un mapa.
Escribes barra graphify en tu proyecto y se lo lee todo una sola vez: código, notas, PDF, hasta fotos de la pizarra.
Y lo conecta todo como un mapa de ideas.
Ahora Claude ya no lo lee todo: mira el mapa y abre solo lo que necesita.
Pero ojo, lo de setenta tiene truco: es la prueba de su creador, con un proyecto de cincuenta y dos archivos.
Con pocos archivos, casi no notarás nada.
Y búscalo con dos íes griegas: el de una no es el oficial.
¿Conoces a alguien que siempre se queda sin tokens? Pásaselo.

Puntuación: scroll 5 · bucle 4 (el cierre no engancha con "antes de tiempo") · concreción 5 · valor 5 · suena bien 4
("¿Cómo?" choca con "de manera sencilla" justo antes; "tiene truco" suena a desmentir el propio vídeo) · CTA 4 → 27/30.
Demasiado larga (~95 palabras).

### Continuación C — antes/después con pregunta binaria
Le das barra graphify a tu proyecto y lo lee entero, pero una sola vez.
Código, notas, PDF, hasta la foto de la pizarra: todo acaba en un mapa de ideas conectadas.
¿Y la siguiente pregunta? Claude va al mapa y abre solo lo que hace falta.
Eso sí: el setenta sale de la prueba de su creador, con cincuenta y dos archivos. Con un proyecto pequeño, casi no lo notas.
Instálalo con dos íes griegas, que el de una no es el oficial.
¿Tú también te quedas sin tokens antes de tiempo, sí o no?

Puntuación: scroll 5 · bucle 5 · concreción 4 · valor 5 · suena bien 4 ("Le das barra graphify a tu proyecto" se traba)
· CTA 3 (la pregunta binaria da comentarios pero no envíos, y este vídeo es para un tipo de persona) → 26/30.

### Plan visual de la continuación (una escena por frase)
5. "Escribes barra graphify…" — Terminal con "/graphify ." tecleándose; iconos (código, nota, PDF, foto de pizarra)
   entran volando una sola vez en un embudo, con un "×1" grande.
6. "Lo convierte en un mapa…" — Nodos de colores que se enlazan con líneas brillantes.
7. "Después, Claude mira el mapa…" — Partida en dos: sin mapa abre todos los cajones; con mapa salta a un solo nodo.
8. "¿Siempre setenta?" — Contador 70× con interrogación; rótulo "prueba del creador · proyecto grande (52 archivos)".
9. "Con pocos archivos…" — Mini-carpeta con pocos archivos y contador "≈1×".
10. "Instálalo con dos íes griegas…" — "graphifyy" con las dos y en verde; "graphify" tachado en rojo.
11. "Mándaselo a quien…" — Avión de papel hacia un amigo con la barra de tokens vacía; enlaza con la escena 1.
