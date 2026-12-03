# Formato: "¿Cómo narices funciona esto?" (Adnan a cámara, explicativo)

Serie de vídeos explicativos con Adnan a cámara. Basado en dos reels de referencia (2026-10-30):
- DcUSNYlAACU "How do ad blockers work?" (66 s, de pie)
- Da6R0B0gMdK "Is Linux actually better than Windows?" (108 s, sentada)
Las dos son de la misma creadora y de su serie "How the heck does that thing work".

## Qué hace la referencia
- **Una sola toma larga**, casi sin cortes visibles. Cámara fija a la altura del pecho, plano medio (de pie: cuerpo entero hasta rodillas; sentada: de cintura arriba).
- **Fondo de casa con luz cálida**: lámpara/aplique amarillo detrás, cortinas, su setup de PC blanco desenfocado. Tono acogedor, nada de estudio.
- Habla con las manos y sostiene un **micro inalámbrico pequeño** en la mano (parte del look de "creador tech").
- **Gancho = la pregunta del título** dicha tal cual en el segundo 0 ("So how do ad blockers work?", "Is Linux actually better than Windows?").
- **Muletilla de serie** en los segundos 2–6: "Bienvenido a otro episodio de mi serie...", con el nombre de la serie escribiéndose en grande arriba a la izquierda (texto blanco, cursor de máquina de escribir).
- **Subtítulos diminutos** (blancos, 2–3 palabras) a la altura del pecho. Casi no se notan: la protagonista es ella.
- **Recortes que entran y salen** cada 5–10 s: logos en tarjeta blanca (Linux, Windows, Linux Mint, Arch), capturas de tuits y memes, en la parte de arriba o en el tercio inferior, 2–4 s cada uno.
- Tono de opinión y anécdota personal ("Windows me reinició el PC anoche", "nadie necesita usar Arch, pelead conmigo en comentarios").
- Cierre: resumen de una frase + pregunta directa para comentarios ("¿Usas bloqueador? Dímelo en comentarios").
- Duración 60–110 s. Ritmo de habla rápido y natural.

## Cómo lo hacemos en noticiasde.ia
**Lo que graba Adnan** (ver guía en cada guion):
- Móvil vertical fijo (trípode), a la altura del pecho o de los ojos, plano medio. Mejor sentado en su sitio de trabajo con una lámpara cálida detrás y el ordenador al fondo.
- Una toma seguida; si se traba, repite la frase entera (yo corto). Mic de solapa o el que tenga, en la mano si quiere el look.
- 60–80 s. No hace falta leer exacto: transcribo lo que diga.

**Montaje (plantilla Remotion `ComoFunciona`, a crear sobre `src/skillspector/`)**:
1. Su toma de fondo, con muy pocos cortes (solo trabas y silencios largos), sin acelerar más de 1,05–1,1×. Punch-in suave (zoom 1,0 → 1,12) en los chistes y en el dato fuerte. Etalonaje cálido.
2. **Cabecera de serie**: "¿cómo narices funciona esto?" escribiéndose arriba a la izquierda, en blanco grande, con la palabra *narices* en cursiva (como "heck"), sonido de tecleo. Siempre en la frase de la muletilla.
3. **Subtítulos pequeños**: 1–3 palabras, blancos, a la altura del pecho (y≈1150), palabra clave en caja turquesa. Respeta la regla de poca letra.
4. **Recortes**: logos en tarjeta blanca, capturas reales (noticias, tuits, avisos del sistema) y "memes" hechos con la mascota (reacciones), con entrada de muelle + pop. Nunca tapan la cara: zona de arriba (y≈250–520) o tercio inferior (y≈1250–1500).
5. **La mascota** (regla nº 1): pequeña (~280 px) en una esquina inferior, reacciona a lo que dice Adnan (asiente, se lleva las manos a la cabeza en el giro, señala los recortes), protagoniza los "memes" y se despide en el cierre con el móvil "Seguir".
6. SFX en cada entrada (pop en recortes, typing en la cabecera, whoosh en punch-ins, ding en la pregunta final), rango ~0.08–0.2 bajo la voz, sin colchón.
7. Cierre: pregunta para comentarios + móvil "Seguir" con la mascota de avatar.

## Episodios propuestos
1. ¿El modo incógnito te hace invisible? (guion listo: `guiones/modo-incognito.md`)
2. ¿Cómo funcionan los bloqueadores de anuncios? (la referencia, adaptada)
3. ¿Una VPN te hace anónimo?
4. ¿Linux es mejor que Windows? (o Mac vs Windows)
5. ¿Es seguro que el navegador guarde tus contraseñas?
