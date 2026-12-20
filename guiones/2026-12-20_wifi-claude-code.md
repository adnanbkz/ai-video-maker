# Wifi lento → Claude Code lo diagnostica (2026-12-20)

Guion escrito por el subagente Opus 5.5 con `guion.md`. Fuente del tema: reel de otro creador (solo como fuente; gancho,
estructura y frases propios, sin usar "Tu wifi más rápido sin pagarle un euro más a tu operadora").

## 1. Ángulo

- **Qué gana el espectador:** deja de hacer lo inútil de siempre (reiniciar el router, llamar a la operadora) y sabe
  qué le pasa de verdad a su wifi, con un "técnico" que le pide permiso antes de tocar nada.
- **A quién se lo manda:** al amigo / padre / compañero de piso que se pasa el día quejándose del wifi.
- **Bucle:** abre con "deja de reiniciar el router" y se cierra con "Y ahora sí, reinicia el router" (cuando ya ha
  aplicado los cambios). El extra de los aparatos desconocidos se guarda para el final (escalada).

## 2. Ganchos (12)

1. **Deja de reiniciar el router cuando el wifi va lento.** ← elegido (acción que hace todo el mundo, 9 palabras, se
   dibuja con la mascota quitándole el dedo al botón de reset; abre el bucle que se cierra al final).
2. Tu wifi está en un atasco, y los coches son de tus vecinos. (muy visual; candidato para B)
3. Antes de llamar a tu operadora, deja que Claude mire tu wifi.
4. Muchos creen que el wifi lento es culpa de la operadora. (para C, con "Pues no siempre.")
5. Tu router y el de tus vecinos van por el mismo carril.
6. Le he pedido a Claude que averigüe por qué mi wifi va lento. (narrativo, menos tensión)
7. Si tu wifi va a pedales, no llames todavía a tu operadora.
8. Reiniciar el router no arregla nada si el problema es este.
9. Claude puede entrar en tu router. Y es buena noticia. (asusta más que engancha)
10. Hay un aparato en tu wifi que quizá no conoces. (promesa difícil de cumplir sin exagerar)
11. Tu vecino te está frenando el wifi sin saberlo. (exagera: no siempre es verdad)
12. Este router está en el mismo canal que medio edificio.

Descartados 9–11 por asustar/exagerar; 3 y 7 podrían abrir vídeos de otros creadores.

## 3. Tres versiones

### Versión A — "lo que haces mal → el técnico en tu ordenador" (escalada + bucle) — ELEGIDA

(Texto final idéntico al de `2026-12-20_wifi-claude-code_texto-para-grabar.txt`, 123 palabras, ~42–45 s.)

Puntuación: para el scroll 5 · bucle hasta el final 4 (cierra con "ahora sí, reinicia el router" + extra al final) ·
concreción 5 · valor usable 5 · suena bien en voz alta 4 · CTA único 5.

Primer borrador de A tenía 222 palabras (con 1, 6 y 11, la banda de 5 GHz y el panel 192.168.1.1); se recortó a 123
quitando esos detalles, que van en los mensajes del CTA y en pantalla si se quiere.

### Versión B — "atasco" (metáfora visual de la autopista)

Tu wifi está en un atasco, y los coches son de tus vecinos. Cada router del edificio es un coche, y en 2,4 gigas solo
hay tres carriles que no se pisan: el 1, el 6 y el 11. Si todos vais por el mismo, te frenas. ¿Cómo sabes cuál usan?
Se lo preguntas a Claude Code. Escanea las redes de alrededor, mide tu velocidad y mira qué programa se come tu
conexión. Luego entra en tu router con la clave de la pegatina y te propone cambiarte de carril. No toca nada hasta que
le dices que sí. Cuánto mejora depende de tu casa y tu router, y va con Claude Pro. Comenta WIFI y te paso los mensajes
para copiar y pegar.

Puntuación: scroll 4 (gancho de 12 palabras y algo exagerado: no siempre son los vecinos) · bucle 3 · concreción 5 ·
valor 4 · voz alta 4 · CTA 5. → Por debajo de 4 en bucle; descartada.

### Versión C — "mito roto"

Muchos creen que el wifi lento es culpa de la operadora. Pues no siempre. A veces es una copia en la nube que no
para, o tu router peleándose con los de tus vecinos. ¿Cómo lo sabes? Abres Claude Code y le dices: "averigua por qué
va lento mi wifi". Mide, mira qué se come tu conexión, escanea qué canales usan tus vecinos y entra en tu router para
proponerte arreglos, sin tocar nada hasta que le dices que sí. Depende de tu casa y tu router, y va con Claude Pro. Y si
tienes un amigo que siempre se queja del wifi, mándaselo.

Puntuación: scroll 3 (gancho empieza por contexto, "muchos creen" es fórmula vista) · bucle 3 · concreción 4 · valor 4 ·
voz alta 4 · CTA 4 (cambia a "mándaselo", pero el brief pide WIFI). Descartada.

### Pase de humanizar sobre A

- "Pilla qué se come tu conexión" en vez de "identifica qué consume ancho de banda".
- "Si uno no te suena, fuera" en vez de "si detectas un dispositivo desconocido, bloquéalo".
- "Y ahora sí, reinicia el router" como guiño al gancho (cuando ya has aceptado los cambios).
- Sin "básicamente", "de hecho", ni "y es gratis"/"aquí viene lo bestia"/"lo más curioso". Comprobado.

## 4. Datos y fuentes (para revisar el hilo principal)

| Dato del guion | Fuente / estado |
|---|---|
| Claude Code está en la app de escritorio de Claude (pestaña Code) y en la terminal | code.claude.com/docs/en/desktop y desktop-quickstart. OK |
| Va con plan de pago: Pro, Max, Ultra, Team o Enterprise ("Va con Claude Pro" = Pro o superior) | code.claude.com/docs/en/desktop-quickstart. OK |
| Pide permiso antes de ejecutar comandos | support.claude.com/en/articles/14554922 (FAQ): en modo Manual/por defecto pide permiso antes de comandos; existe un modo Auto que aprueba solo. **Verificar** que el modo por defecto pida permiso, o decir en pantalla "en modo manual". |
| Puede medir velocidad, ver procesos que consumen red, escanear redes wifi cercanas y su canal | Lo hace ejecutando comandos del sistema (p. ej. en Mac `networkQuality`, `nettop`, el escaneo de wifi; en Windows `netsh wlan show networks mode=bssid`). **Verificar en el Mac de Adnan** que el escaneo de canales funciona (en macOS recientes la herramienta `airport` ya no existe y `system_profiler SPAirPortDataType` puede ocultar nombres de red sin permiso de ubicación). |
| Canales que no se pisan en 2,4 GHz: 1, 6 y 11 (no se dice en la voz; solo en pantalla/mensajes) | Computerworld "Wi-Fi channel planning in 2.4 GHz"; Extreme Networks "2.4 GHz Channel Planning". En Europa hay 13 canales (algunos usan 1-5-9-13), pero 1/6/11 es el consejo estándar. OK |
| Entra en el panel del router; IP suele ser 192.168.1.1; la clave de administrador suele venir en la pegatina | Habitual en routers de operadoras en España (Movistar, etc.), pero no comprobado en fuente para todas. Por eso el guion dice "la clave de la pegatina" sin "siempre". Para entrar al panel Claude necesita navegador o que tú le des la clave; **verificar cómo lo haría en la práctica** (normalmente te guía y tú pegas la clave, o usa `curl`/un navegador). |
| No toca nada hasta que dices que sí | Se apoya en el sistema de permisos. Mismo matiz que arriba. |
| Lista de aparatos conectados | Desde el panel del router (o `arp -a` en tu red). OK como "pídele". |
| Cuánto mejora depende de tu casa y tu router; no todos los routers dejan cambiarlo todo | Matiz honesto; el guion lo dice como "depende de tu casa y tu router". Si se quiere más explícito: subtítulo "no todos los routers dejan cambiarlo todo". |
| Sin cifras de velocidad | No se da ninguna. |

## 5. Plan visual (una escena por frase; 3D muy colorido, mascota nudo turquesa con capa abajo en el centro)

1. **"Deja de reiniciar el router cuando el wifi va lento."** Fotograma 0: router 3D con cara agotada, un dedo gigante
   aporreando el botón de reset, barras de wifi parpadeando en rojo. La mascota entra a ~0,9 s y aparta el dedo.
2. **"Que te lo diagnostique Claude Code."** Portátil 3D se abre; en pantalla la app de Claude con la pestaña "Code"
   iluminada (captura real si se graba; si no, maqueta claramente estilizada). La mascota se pone un estetoscopio.
3. **"Le escribes: 'averigua por qué va lento mi wifi'."** Burbuja de chat gigante tecleándose letra a letra.
4. **"Mide la velocidad y pilla qué se come tu conexión."** Velocímetro 3D girando; luego monstruitos-programa
   (nube de copia, flecha de actualización) mordiendo un cable de colores.
5. **"Luego mira qué canal usan tus vecinos: si es el mismo, hay atasco, y te dice a cuál cambiarte."** Autopista
   de colores con carriles numerados (1, 6, 11 rotulados); todos los coches-router del edificio en el mismo carril,
   atasco con pitidos; el coche del espectador cambia a un carril libre y acelera.
6. **"Entra en tu router con la clave de la pegatina y te propone arreglos."** Router se da la vuelta, pegatina debajo
   con clave pixelada; sale una lista/checklist 3D flotando.
7. **"Pero no toca nada hasta que le dices que sí."** Botón gigante "¿Permitir?" con Sí/No; la mascota con la mano
   parada esperando.
8. **"Y ahora sí, reinicia el router."** El mismo dedo del principio pulsa reset; el router sonríe, barras verdes,
   confeti. (Cierre del bucle.)
9. **"Cuánto mejora depende de tu casa y tu router. Va con Claude Pro."** Casas distintas (piso, chalet) con routers
   de varios modelos; etiqueta "Claude Pro" entra con un pop. Subtítulo pequeño opcional: "no todos los routers dejan
   cambiarlo todo".
10. **"Extra: pídele los aparatos conectados. Si uno no te suena, fuera, y cambias la clave."** Fila de aparatos 3D
    (móvil, tele, consola); uno misterioso con capucha; la mascota lo saca de una patada y aparece un candado nuevo.
11. **"Comenta WIFI y te paso los mensajes para copiar y pegar."** Palabra WIFI enorme en caja, burbuja de comentario,
    fundido corto ~1 s después de la última palabra.

## 6. Para el CTA (los mensajes que se mandan a quien comente WIFI) — borrador

1. "Mi wifi va lento. Averigua por qué: mide la velocidad y dime qué programas usan más la red. Pídeme permiso antes de
   cada comando."
2. "Escanea las redes wifi cercanas y dime qué canal usa cada una. ¿A qué canal me cambio? (2,4 GHz: 1, 6 u 11; ¿me
   conviene 5 GHz?)"
3. "Ayúdame a entrar en el panel de mi router (suele ser 192.168.1.1) y hazme una lista de cambios. No cambies nada
   sin que te diga que sí."
4. "Dame la lista de aparatos conectados a mi wifi y dime cuáles no reconoces."

## 2026-12-20 gancho v2 (Adnan: Claude y wifi en la primera frase)

Adnan rechazó "Deja de reiniciar el router cuando el wifi va lento. Que te lo diagnostique Claude Code.": Claude y wifi
tienen que estar ya en la primera frase. Solo cambia el arranque (frases 1 y 2); el resto del guion y el cierre
"Y ahora sí, reinicia el router" se mantienen. Sin copiar el gancho del reel de referencia.

1. **Tu wifi va lento y Claude Code sabe por qué.** ← elegido (10 palabras, ~2,5 s; le toca su wifi lento; abre el
   bucle "por qué" que se paga en el cuerpo; Adnan lo diría así en un bar; no vale para otro tema ni otro creador).
2. Si tu wifi va lento, no reinicies el router: pregúntale a Claude. (12 palabras, justo de tiempo para 3 s)
3. Antes de reiniciar el router, deja que Claude Code mire tu wifi. (12; arranca por el router, la marca llega tarde)
4. Claude Code puede entrar en tu router y arreglarte el wifi. (asusta y promete "arreglar" de más)
5. Pon a Claude Code de técnico de tu wifi. (no le toca nada suyo: no dice que va lento)
6. Reiniciar el router no arregla tu wifi; Claude Code, sí. (exagera por los dos lados)
7. Le he pedido a Claude Code que arregle mi wifi lento. (primera persona, no le habla al espectador)
8. Tu wifi lento tiene arreglo, y te lo dice Claude Code. ("tiene arreglo" no siempre es verdad)

Segunda frase nueva: "Así que no reinicies el router todavía." El "todavía" deja el bucle abierto y se cierra con
"Y ahora sí, reinicia el router" (sin tocar esa frase). Fotograma 0: router 3D con barras rojas parpadeando y el
logo/ventana de Claude Code al lado; en la frase 2, la mascota tapa el botón de reset.

Diccionario de pronunciación: `python3 -I tools/voz/pronunciar.py check` sobre el texto completo → "OK: todo
cubierto" (Claude Code, wifi, router, Claude Pro, WIFI ya están).

Recuento: 124 palabras (antes 123), ~42–45 s.

## Cambios de texto

- 2026-12-20: versión inicial (A).
- 2026-12-20: gancho v2 (Adnan): "Tu wifi va lento y Claude Code sabe por qué. / Así que no reinicies el router todavía."
