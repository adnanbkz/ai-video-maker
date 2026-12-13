# 05 · Estilo visual

## 0. RITMO DE SPEEDY (2026-12-13, manda sobre todo lo demás de este archivo)

> Adnan eligió el 2026-12-13 pasar al ritmo de @speedy_devv. Sustituye al "ritmo tranquilo" del 2026-12-07.

- Algo cambia en pantalla cada **1–2,5 s**, pero es la MISMA escena evolucionando (la cámara se mueve, una pieza se
  abre, aparece una etiqueta, una cifra cuenta), no cortes sin parar. Una idea nueva cada ~3–4 s.
- Lo que sigue valiendo del 2026-12-07: todo lo que sale se puede leer (subtítulos palabra a palabra sincronizados con
  la voz, etiquetas de 1–3 palabras). En la revisión de fotogramas se comprueba.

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

## 2. ESTILO BASE "SPEEDY" (2026-12-13; sustituye al "firewall" del 2026-11-07)

> Adnan, 2026-12-13: los vídeos no rinden y el estilo era feo y poco visual (solo zooms a capturas y textos marcados).
> Nuevo estilo base copiado de **@speedy_devv** (explicadores tech de 5–14 M de vistas). Se copia el estilo visual,
> nunca el guion. Receta medida completa: [formatos/estilo-speedy.md](formatos/estilo-speedy.md).

- Un objeto protagonista grande por escena (3D de producto, 2D vectorial o imagen/clip generado) sobre fondo oscuro,
  con **cámara que nunca para** (push-in, órbita, macro que entra en el objeto y se vuelve diagrama).
- **Vista explotada** con **etiquetas técnicas finas** (punto + línea guía + texto mono en mayúsculas).
- Transiciones por **morph / continuidad espacial**; corte duro solo en comparativas.
- **Subtítulos ARRIBA** palabra a palabra, ya dichas en gris, palabra clave en **caja de selección tipo Figma**.
- **Mascota abajo en el centro, de cintura para arriba**, cambiando de gesto con cada idea.
- Cifras grandes que cuentan en vivo; un acento de color por vídeo (verde/rojo/ámbar para estados).
- Foley en cada movimiento + final en bucle con el plano del principio y "Sígueme".
- Código base: `proyecto/src/speedy/SpeedyTest.tsx` (pruebas del PLC) y `proyecto/src/ag2/AG2Reel.tsx`.
- Ritmo: el de speedy (sección 0).
- **Mezcla según el tema (Adnan, 2026-12-13):** 3D para aparatos y hardware; esquema 2D vectorial para conceptos,
  procesos y datos; imagen o clip generado con IA para el gancho cuando haya créditos. Se combinan en un mismo reel.
- **Prueba C = estilo por defecto (2026-12-13):** gancho con imagen IA que pasa a 3D y el resto en 3D sobre azul petróleo (#0A1A24) con viñeta y grano; 2D solo si un concepto no se puede contar en 3D (`formatos/estilo-speedy.md`).
- Fondo oscuro con viñeta o tinte del tema + grano (nunca negro plano sin profundidad).
- El estilo "firewall" (muchas ventanas, fondos que cambian, mascota que cambia de lado) queda como kit:
  `proyecto/src/firewall/`.

## 3. Ciberseguridad = estilo GOTHAM HACKER (instrucción del proyecto)

Cuando el vídeo trate de hackers, malware, vulnerabilidades, filtraciones, etc.: **ciudad nocturna de Gotham con sus
edificios, estética hacker**. Ejemplos ya hechos: hackeo de SAP, hackeo de la Fuerza Aérea, T3 Code, RSA-2048,
Cheat Engine. Base de código: `src/sap/SapReel.tsx`, `src/cheat/CheatReel.tsx`, kit pixel Gotham (`src/alu/`,
`src/pentest/`). Técnica buena: capturas, grabaciones o clips generados como ventanas `<OffthreadVideo>` sobre el
lienzo Gotham; también vale una Gotham generada con IA o en 3D.

## 4. Primeros fotogramas = gancho (2026-11-07)

Desde el fotograma 0 se ve algo del gancho (imagen, pantalla, dato, escena). La mascota entra después (en el estilo speedy, desde abajo, a ~0,9 s).

## 5. Poca letra y que no parezca hecho con IA (consejos de @gonzalo_lopezg)

- ~~Subtítulos estilo TikTok clásico abajo~~ → desde 2026-12-13 subtítulos arriba con caja de selección (sección 2). Antes: **1–3 palabras**, letra limpia (Montserrat 900, blanco con borde negro, palabras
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
