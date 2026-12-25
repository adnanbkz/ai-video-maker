# Estilo kodekloud (2026-12-22)

Pizarra negra con rotulador y un esquema que se construye con la voz. Copia cómo se ve y cómo explica **@kodekloud**, nunca
sus guiones, dibujos ni logo. **Para** cómo funciona algo, A frente a B, pasos y preguntas de entrevista. No para aparatos
ni noticias que viven de la foto: ahí, speedy.

1. Lee [../comun/README.md](../comun/README.md).
2. Lee entera [direccion.md](direccion.md): composición, mirada, movimiento, ritmo y escenas.
3. Monta desde `proyecto/src/estilos/kodekloud/` (`kit.tsx` = piezas, `Demo.tsx` = ejemplo).

Muestras: [piezas](muestra/piezas.png) · [demo](muestra/demo-fotogramas.png) · [portada](muestra/portada.png)

## Piezas fijas

| Pieza | Regla |
|---|---|
| Fondo | Negro liso `#0A0A0A`, sin degradado, viñeta ni grano |
| Ideas | `Permanent Marker` |
| Datos | `Ubuntu Mono` negrita: cifras, código, precios y horas. Nunca una cifra importante a rotulador |
| Tarjetas | `#181818`, borde `#363636`, radio 22, sin sombra. Dentro `#242424`; filas `#2A2A30` |
| Selección | Recuadro discontinuo, uno a la vez |
| Flechas y paquetes | Flechas finas, grises y rectas, de color solo si pasa algo; paquetes blancos |
| Personas | Icono de trazo, nombre y color fijo (Ana violeta, Luis rosa). Sin mascota ni presentador (2026-12-23) |
| Colores | Cian `#3CAED4`, violeta `#A896FF`, ámbar `#FFB42A`, naranja `#FF903C`, rosa `#FF7E9C`. Verde `#42CC7E` = bien, rojo `#F0483C` = mal. Máximo 3 a la vez |
| Arranque | `Arranque`: tema en la etiqueta y de qué va en 2 líneas (máx. 24 letras), **enteros desde el fotograma 0**, 2,5 s o más. Nunca palabra a palabra |
| Subtítulos | No hay. Solo se escriben la pregunta y las 2–3 frases clave |
| Logos | Los reales, pequeños, dentro de su tarjeta |
| Marca | `noticiasde.ia` arriba a la derecha |
| Portada | Etiqueta de papel torcida, pregunta a rotulador con 1–2 palabras en color, y el esquema (`KodekloudPortada`) |

## Primera pantalla

Tiene que quedar claro de qué va el vídeo **sin sonido y aunque la voz no lo diga** (Adnan, 2026-12-25). La jerga va en la
etiqueta («OAuth y JWT») y el titular dice en llano qué te llevas («Imprime tus fotos sin dar tu contraseña»). No promete nada
que el guion no dé. Antes de renderizar, enseña solo el fotograma 0 a alguien que no conozca el guion: si no acierta, se cambia.

## Para el guion

Pásale esto al subagente junto a [guion](../../guion/README.md):

1. **Pregunta** en 3 s y otra que la complica.
2. **Un caso con nombre y cifras**, el mismo hasta el final.
3. **La solución que se le ocurre a cualquiera** y por qué falla.
4. **El truco de verdad**, paso a paso.
5. **El pero:** qué cuesta o cuándo no conviene.
6. **Resumen** en un dibujo que responde a la pregunta, y el CTA.

**Si hay opciones (A, B y C),** después de decirlas van 3 segundos para pensar, con `CuentaAtras` y sin adelantar la respuesta.
En la voz se dejan 3,6 s de hueco y en `timing.json` va `"contador": {"inicio": s, "segundos": 3}`; la mezcla pone el tic.

Los suyos duran 2:20–3:00; los nuestros, 30–60 s: un solo concepto y un solo ejemplo.
