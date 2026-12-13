# 05 · Estilo visual

## 0. RITMO TRANQUILO (2026-12-07, manda sobre todo lo demás de este archivo)

> "Nada de vídeos súper rápidos: cada elemento en pantalla tiene que quedarse el tiempo suficiente para leerlo."
> Ritmo calmado por defecto, como el reel del Flipper One ("buen ritmo"). Rápido solo si Adnan lo pide.

- Cada texto, cifra, rótulo, captura o titular se queda **hasta que se puede leer con calma** (orientativo: 1 s + ~0,3 s
  por palabra visible, y nunca menos de ~2 s para algo con texto). Una captura con frase marcada se queda mientras la
  voz habla de ella.
- Una pantalla principal por idea: cambia cuando cambia la idea, no cada 1,5 s. Dentro de la idea, el movimiento es
  suave (cámara que respira, zoom lento al dato, mascota gesticulando).
- Nada de ráfagas de pantallas, sellos seguidos ni zooms encadenados. Sacudidas solo en 2–3 golpes del reel.
- Referencia de ritmo: `proyecto/src/flipper/FlipperReel.tsx` (Flipper One) y `proyecto/src/ramb/RamReel.tsx`.
- En la revisión de fotogramas se comprueba también: ¿se puede leer todo lo que aparece? Si no, se alarga o se quita.

## 1. Material visual: real o generado (2026-12-13)

> Adnan, 2026-12-13: "quita la regla de nada de imágenes generadas". Los vídeos rendían mal y el estilo era poco visual
> ("zooms de mierda y marcar textos"). Anula la regla "material REAL primero / no generar imágenes propias" del 2026-11-27.

- Se elige lo que quede **más visual**: imágenes e ilustraciones generadas, escenas 3D, clips de vídeo generados con IA,
  fotos reales, capturas o grabaciones reales. Todo vale; ninguna fuente es obligatoria.
- Herramientas: Higgsfield (`generate_image`, `generate_video`, `generate_3d`), vidIQ (`vidiq_image_generate`,
  `vidiq_generate_video`), ElevenLabs (`creative_generate_image/video`), **Sculta** para 3D por código y Sketchfab para
  modelos hechos ([10-montaje-y-render.md](10-montaje-y-render.md)). Gastan créditos: decir el precio antes de lanzar
  clips de vídeo.
- Un mismo "mundo" visual en todo el reel (paleta, estilo de ilustración). La mascota se dibuja siempre con su kit,
  nunca regenerada ni deformada.
- Nada generado que finja ser una captura, titular o foto real de algo que no pasó. Los datos siguen siendo correctos.
- **Capturas reales** (siguen siendo buenas para probar un dato): enteras y legibles, nunca recortadas (2026-12-08);
  **pixelar siempre códigos, tokens, contraseñas y correos** (2026-12-06). Zoom o recuadro solo donde aporte, no en
  cada cifra. Capturas que manda Adnan van **dentro del vídeo**.
- Marcas y productos: logo real en **PNG transparente de calidad** (nunca JPG con fondo blanco, pixelado o con marca de
  agua).
- Si una descarga o generación falla, avisar. Si Adnan pide una foto concreta, sale esa.
- Sin licencias ni créditos de imágenes ni en el vídeo ni en la descripción (el origen se apunta en el guion).

## 2. Estilo "firewall" por defecto (2026-11-07)

- Varias pantallas (ventanas, mapas, tarjetas, paneles) que se abren, cierran y sustituyen **al ritmo de las ideas**
  (ver sección 0), cada una con su entrada (muelle, zoom, barrido) y su SFX.
- Fondos que cambian por bloque (color, textura, escenario), con profundidad, grano y capas desenfocadas.
- Todo se mueve: cámara que respira, sacudidas en los golpes, mascota que cambia de lado en cada bloque.
- Cada reel con su propio "mundo" visual que encaje con el tema (firewall = Windows 95, Rust = fundición…), sin
  repetir el del anterior.
- ~~Ritmo: cambio visual cada 1,5–2 s, nada quieto más de 2 s~~ → **sustituido el 2026-12-07 por el ritmo tranquilo**
  (sección 0). Lo que sigue valiendo: nada totalmente congelado (algo respira siempre) y el fotograma 0 ya es el gancho.

## 3. Ciberseguridad = estilo GOTHAM HACKER (instrucción del proyecto)

Cuando el vídeo trate de hackers, malware, vulnerabilidades, filtraciones, etc.: **ciudad nocturna de Gotham con sus
edificios, estética hacker**. Ejemplos ya hechos: hackeo de SAP, hackeo de la Fuerza Aérea, T3 Code, RSA-2048,
Cheat Engine. Base de código: `src/sap/SapReel.tsx`, `src/cheat/CheatReel.tsx`, kit pixel Gotham (`src/alu/`,
`src/pentest/`). Técnica buena: capturas, grabaciones o clips generados como ventanas `<OffthreadVideo>` sobre el
lienzo Gotham; también vale una Gotham generada con IA o en 3D.

## 4. Primeros fotogramas = gancho (2026-11-07)

Desde el fotograma 0 se ve algo del gancho (imagen, pantalla, dato, escena). La mascota entra después, por un lado.

## 5. Poca letra y que no parezca hecho con IA (consejos de @gonzalo_lopezg)

- Subtítulos estilo TikTok clásico: **1–3 palabras**, letra limpia (Montserrat 900, blanco con borde negro, palabras
  clave en amarillo), sin animaciones exageradas ni píldoras de colores.
- Nada de titulares grandes, párrafos ni listas: lo que se cuenta se **dibuja**. Rótulos de 1–2 palabras; una cifra
  grande solo cuando el dato lo pide.
- **Sin emojis** ni iconos decorativos.
- Pop-ups sobrios con aspecto nativo (notificaciones y ventanas reales).
- Sellos (GRATIS, NUEVO…) solo en 2–3 palabras golpe, nunca seguidos.

## 6. Nada se solapa

Subtítulos, ventanas, imágenes, rótulos, mascota y 3D tienen cada uno su zona. Zonas libres de la interfaz de IG:
arriba ~250 px, abajo ~400 px. Si dos cosas coinciden, la que entra espera o cambia de zona.

## 7. Transiciones sin fantasmas (2026-11-27)

La ventana que sale se corta en su final (sin cola de fundido sobre la siguiente); la que entra aparece opaca (escala
0,82 → 1 con muelle, sin rampa de opacidad). Ninguna línea cruzando texto.

## 8. Zoom centrado y recuadros exactos (2026-12-02)

- Cada recuadro marca **exactamente** la palabra que dice la voz (medida en el DOM con `getClientRects`, captura a
  deviceScaleFactor 3).
- Cada zoom pone lo resaltado **en el centro exacto** del encuadre (sin limitar el desplazamiento; rellenar bordes con
  el color de la página o una copia desenfocada). Componente: `Shot` en `src/terminos/TerminosReel.tsx`.

## 9. Fondos

**Nunca fondo negro plano.** Fondo de color con profundidad, grano, brillos y capas desenfocadas. Un color por bloque;
el re-gancho en rojo.

## 10. Final

Móvil con el perfil de Instagram y el botón **Seguir** que se pulsa, con la mascota como avatar.

## 11. Revisión de fotogramas (obligatoria)

Antes de entregar: mosaicos del render (`ffmpeg -vf "fps=6,scale=180:320,tile=10x4"`) y stills de cada escena y
transición, revisados uno a uno buscando: incoherencias de contenido (fechas, líneas de tiempo, datos), solapes,
fantasmas, objetos invisibles, zooms descentrados, recuadros mal puestos, sincronía con la voz, mascota explicando.
