# Estilo pov (2026-12-27, a prueba)

Primera persona dentro de un mundo 3D de bloques: tú eres la cámara, tus manos salen abajo y la historia te pasa a ti.
Copia cómo se ve y cómo cuenta **@weirdsecret_** (TikTok, 99 K seguidores, 4,6–9,2 M de vistas en sus fijados), nunca sus
guiones, personajes ni escenarios. **Para** preguntas "¿Y si...?" sobre lo que la tecnología te haría a ti: que una IA
haga tu trabajo, que te roben la cuenta, vivir 30 días sin móvil. No para noticias de producto ni explicaciones con esquema.

Si el tema es de ciberseguridad, la regla del proyecto manda Gotham: preguntar a Adnan si ese vídeo va en pov o en Gotham.

1. Lee [../comun/README.md](../comun/README.md).
2. Lee entera [direccion.md](direccion.md).
3. Monta desde `proyecto/src/estilos/pov/` (`PovTest.tsx` = prueba de 11 s con oficina, monitor, personaje y manos).

Muestras: [original, gancho y etiqueta](muestra/original-gancho-y-etiqueta.jpg) ·
[original cada 3 s](muestra/original-coma-cada-3s.jpg) · [nuestra prueba](muestra/prueba-fotogramas.png)

## Piezas fijas

| Pieza | Regla |
|---|---|
| Mundo | 3D low-poly de bloques: personas de cajas con cara pintada, edificios y muebles de cajas, luz de hora del día, sombras y algo de niebla. Nada de texturas realistas |
| Cámara | Tus ojos, a 1,6 m (1,35 sentado). Al hombro: balanceo suave siempre, pasos al andar. FOV 60–65 |
| Tus manos | Bloques de color piel con manga, abajo, en casi todos los planos. Hacen cosas: sujetan el móvil, empujan una puerta, tiemblan |
| Gancho | "¿Y si ...?" en `EB Garamond` 90 px, blanco, centrado en el tercio de arriba, **una palabra en color** (turquesa o rojo, negrita). Dura 2–3 s sobre la primera imagen ya en movimiento |
| Etiqueta | Arriba a la izquierda, a media altura: lugar y hora en `Inter` 800 mayúsculas; debajo `DÍA` / `SEMANA` en versalitas pequeñas y el número en serif (`1 / 30`); si hay un marcador (dinero, tareas, días), en serif dorado `#F2C84B` |
| Narración | No hay narrador. Frases cortas en `EB Garamond` cursiva 46 px, blancas con sombra, centradas en el tercio de abajo (por encima de y=1500), una a la vez, en segunda persona: "Llegas a las nueve." |
| Diálogo | Los personajes hablan con voz propia (voces IA distintas) y su frase sale entre comillas en la misma cursiva |
| Final | El gancho vuelve sobre el último plano, más oscuro, con la pregunta al espectador en dorado cursiva: "¿Tú qué harías?" |
| Sonido | Ambiente de cada sitio, pasos, puertas y una música baja y triste o tensa. Sin efectos de dibujos animados |
| Marca | Ninguna sobre la imagen. Sin mascota (2026-12-23) |

## Para el guion

1. **"¿Y si...?"** en segunda persona, que te pasa a ti, en 3 s.
2. **El momento exacto en que pasa**, con lugar y hora reales.
3. **El paso del tiempo** con la etiqueta: día 1, día 3, semana 6. Cada salto, un plano y una frase.
4. **Un dato real** dicho como frase corta, sin cifras en pantalla grandes: "4 de cada 10 se equivocan".
5. **Gente alrededor** que reacciona y habla (madre, jefe, amigo): ahí está la emoción.
6. **Giro y pregunta final** al espectador, que es lo que llena los comentarios.

Los suyos duran 75–110 s. Los nuestros: 45–75 s, un solo "¿y si?" y como mucho 5 saltos de tiempo.
