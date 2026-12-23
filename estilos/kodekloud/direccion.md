# Dirección de vídeo: kodekloud

Léelo entero antes de montar. Sale de mirar fotograma a fotograma los 10 últimos reels de @kodekloud (12–22 dic. 2026) y
el del ZIP (6,5 M). Lo **medido** se midió en 4 de ellos; lo **nuestro** es adaptación a reels de 30–60 s.

## 1. La idea

**Una pizarra que piensa contigo.** Hay un solo dibujo, y crece mientras hablas. El espectador no ve pasar escenas: ve
cómo se construye la respuesta. La prueba: el último fotograma, sin sonido, tiene que contestar la pregunta del principio.

Aquí la dirección no está en la cámara, que no se mueve, sino en **qué se ilumina, qué se aparta y cuándo**.

## 2. Diseñar el dibujo antes de animar

1. **Dibuja primero el final:** el esquema completo que responde a la pregunta.
2. Quítale piezas hacia atrás hasta quedarte con la pregunta y un solo dibujo. Ese es el fotograma 0.
3. El orden en que vuelven a entrar es el vídeo. Cada pieza entra con la palabra que la nombra.
4. Escribe la tabla de estados:

| Frase | Palabra ancla | Entra | Iluminado | Se pliega o apaga | Viaja | Sonido |
|---|---|---|---|---|---|---|
| "Ana abre la app" | *Ana* | Persona Ana | Ana | — | — | tap |
| "y pide su saldo" | *pide* | Flecha y servidor | Servidor | Ana al 40 % | paquete Ana → servidor | whoosh corto |

15–25 estados en 45 s y **3–4 cambios de escena como mucho**.

## 3. Composición

Lienzo de 1080×1920, márgenes de 78 px.

| Zona (y) | Qué va |
|---|---|
| 0–250 | Nada salvo la marca, arriba a la derecha |
| 250–480 | Pregunta o título a rotulador |
| 500–1400 | El esquema |
| 1400–1560 | Frase clave o resultado, si hace falta |
| 1560–1920 | Vacío: interfaz de Instagram |

- **Una dirección de lectura por vídeo:** de arriba abajo (procesos, capas) o de izquierda a derecha (quién pide a quién).
  No la cambies a mitad.
- **A frente a B:** dos columnas idénticas, misma altura y mismas filas. La diferencia salta sola porque es lo único
  distinto.
- Rejilla: todo alineado a los mismos 3–4 ejes. Separación de 24 px dentro de un grupo y 60 o más entre grupos.
- **Aire:** un tercio de la pizarra vacía siempre. Si no cabe, pliega lo anterior; no encojas la letra.
- 5–6 piezas visibles a la vez, como mucho.
- Jerarquía por tamaño: título 64–72 px, cifra clave 80–120, etiquetas 32–38, datos 34–40. Nada por debajo de 30.
- Al empezar, el dibujo es grande y va centrado. Cuando llega más, se encoge y sube para dejar sitio.

## 4. Dirigir la mirada

Es lo que hace que se entienda a la primera. Tres niveles a la vez, nunca más:

| Nivel | Cómo | Cuántas |
|---|---|---|
| **Ahora** | 100 %, recuadro discontinuo de selección, color | 1 |
| **Contexto** | 100 %, gris, sin selección | 2–3 |
| **Ya dicho** | 35–45 % de opacidad o plegado en una línea | El resto |

- La **selección discontinua** es la firma. Salta de pieza en pieza (0,25 s) y va siempre con la voz. Nunca dos.
- Antes de mover la selección, apaga lo anterior: el ojo sigue a lo que cambia, y si cambian dos cosas elige mal.
- El color entra **con significado**: la pieza está gris hasta que se nombra.
- La selección llega 0,1 s antes que la palabra; el dato, justo con ella.

## 5. Movimiento

| Qué | Cómo | Duración |
|---|---|---|
| Entrar o salir | Fundido, sin desplazamiento | 0,2 s (medido) |
| Mover, estirar, encoger | `inOut(cubic)`; las piezas vecinas se apartan **a la vez** | 0,4–0,5 s |
| Dibujar una flecha | De origen a destino | 0,3 s |
| Paquete que viaja | Cuadradito blanco, velocidad constante, frena al llegar | 0,5–0,9 s |
| Llenar una barra | Segmento a segmento, con la cifra al lado | 0,8 s |
| Plegar lo explicado | La tarjeta se encoge hasta una línea con su icono y su resultado | 0,5 s |
| Escribir a rotulador | Palabra a palabra con la voz | 0,18 s cada una |

- **Prohibido:** rebotes, giros, zoom, sombras, brillos, partículas y cámara 3D sobre la pizarra.
- **Todo movimiento explica algo.** Una tarjeta se estira porque va a contener más; un paquete viaja porque algo se envía.
  Si es solo por animar, quítalo.
- **Morph, no corte:** la fila que se vuelve tabla, la tabla que se vuelve servidor. Conserva el color y el nombre.
- **La cadena de causa:** el paquete sale → viaja → llega → el destino reacciona (borde de color, dato nuevo). La reacción
  va 0,05–0,1 s después de la llegada, no a la vez.
- Una entrada por golpe de voz. Listas: 0,12–0,15 s entre filas.

## 6. Ritmo

- **Medido en KodeKloud:** un cambio cada 3,3–4 s de media, la pantalla quieta entre el 18 y el 39 % del tiempo, y la
  pausa más larga de 2,5 a 5,5 s.
- **Nuestro:** cada 2–3 s, con un 20 % de tiempo quieto. Ninguna pausa de más de 3 s.
- Tras un estado difícil, **0,6–1 s sin mover nada**. Ahí es donde se entiende.
- Construcción rápida, conclusión lenta. El error (rojo) entra de golpe; el arreglo (verde), paso a paso.
- Los cambios de escena caen en los giros del guion ("pero…", "¿y entonces…?"), nunca a mitad de una explicación.

## 7. Las seis escenas

1. **Pregunta (0–3 s).** Fotograma 0 con la primera palabra escrita y el dibujo del tema puesto; nunca negro. La
   pregunta se escribe palabra a palabra, con 1–2 palabras en color. La segunda pregunta entra debajo y aprieta.
2. **El caso.** La pregunta sube y se encoge. Entran la persona, con nombre y color, y su dato concreto.
3. **La solución fácil.** Se construye deprisa y parece que funciona. Entonces falla: la pieza culpable se pone roja, el
   paquete se para o la barra se desborda. Quieto 0,8 s.
4. **El truco.** Sobre **el mismo dibujo**, no uno nuevo. Paso a paso y con selección en cada pieza. Al funcionar, el
   recorrido entero se pone verde de principio a fin.
5. **El pero.** Una tarjeta pequeña en ámbar, sin borrar lo verde.
6. **Resumen (3–4 s).** Todo se recoloca en un solo dibujo limpio que contesta la pregunta. Mantener quieto 1,5 s: es el
   fotograma que se guarda y se manda. El CTA, a rotulador debajo.

## 8. Dibujar cada idea

| Se cuenta | Se dibuja |
|---|---|
| Alguien pide algo | Persona → flecha → tarjeta, con un paquete que va y vuelve |
| Mucho frente a poco | Dos barras de segmentos con la misma escala y la cifra al lado |
| Algo que falta, caduca o se borra | Recuadro discontinuo gris, vacío o con "?" |
| Orden, turnos o cola | Fila de tarjetas iguales; sale la primera y las demás avanzan |
| Algo dentro de algo | La tarjeta se estira y enseña sus filas |
| Repetido | Filas iguales con la misma marca de color que se juntan en una |
| Secreto o firma | Fila con candado y valor pixelado o cortado con "…" |
| Tiempo | Regla horizontal con marcas; un punto la recorre |
| Decisión | Una flecha que se parte en dos; se apaga la que no se toma |
| Fallo en cadena | Rojo que avanza por las flechas, pieza a pieza |

Lo concreto gana: "10 millones de filas" se ve como una tabla con su número, no como un icono de base de datos.

## 9. Variantes

- **Examen:** 4 opciones numeradas en tarjetas. Se marcan una a una; la mala se abre, explica el fallo y se pliega en
  rojo; la buena se queda en verde. Pide la respuesta en comentarios y deja 1 s quieto **antes** de resolver.
- **Con 3D:** tramos de 4–8 s con objetos de juguete (portátil, servidor, persona) sobre azul noche `#030815`, con las
  mismas etiquetas a rotulador y la misma selección. Se entra y se sale desde la pieza equivalente de la pizarra. Solo si
  el tema lo pide; luz y cámara, como en [speedy](../speedy/direccion.md).

## 10. Sonido del dibujo

No analizamos su audio; esto es nuestro. Suave y seco, de escritorio: tap al entrar una tarjeta, tic en cada fila,
rotulador en los títulos, whoosh corto en los paquetes y un clic al llegar. Error, un golpe sordo; acierto, dos notas.
Una familia de sonidos por vídeo y nada grave ni épico.

## 11. Fallos que se repiten

| Se ve | Arreglo |
|---|---|
| No sé adónde mirar | Hay dos cosas iluminadas. Deja una y baja el resto al 40 % |
| Parece una presentación | Estás borrando y empezando de nuevo. Transforma lo que ya hay |
| Va lento | Falta un estado cada 2–3 s, no más velocidad en cada animación |
| Agobia | Pliega lo explicado; quita bordes y colores |
| Texto pequeño | Demasiadas piezas: parte la escena |
| No se entiende sin sonido | Falta la causa: enseña el paquete que lo provoca |
| Colores al azar | Escribe la lista color = significado y respétala hasta el final |

## 12. Revisión propia

¿Una sola selección a la vez? ¿Cada color significa siempre lo mismo? ¿Se entiende sin sonido? ¿Nada por debajo de 30 px?
¿El último fotograma contesta la pregunta? ¿Queda algún logo o dibujo de KodeKloud?
