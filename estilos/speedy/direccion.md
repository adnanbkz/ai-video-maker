# Dirección de vídeo: speedy

Léelo entero antes de montar. Aquí sí hay detalle: es lo que separa un reel que parece producido de una presentación
animada. Los números son los de nuestro código (`SpeedyTest`, `AG2Reel`); se pueden mover, pero sabiendo por qué.

## 1. La idea

**Un plano secuencia dentro de un objeto.** La cámara se acerca a algo que el espectador conoce, entra, y lo de dentro
se convierte en la explicación. No son diapositivas: es un sitio, y la cámara lo recorre. Antes de montar, responde en
una línea: *¿cuál es el objeto, y qué se ve dentro que no se veía fuera?* Si no hay respuesta, falta idea visual.

## 2. Guion de planos (antes de escribir código)

Una fila por frase del guion. Si una fila no se puede rellenar, esa frase todavía no tiene imagen.

| Frase | Palabra ancla | Qué se ve | Plano y cámara | Qué cambia dentro | Sonido | Pasa a la siguiente por |
|---|---|---|---|---|---|---|
| "Tu router guarda…" | *router* | Router entero | Medio, push-in | La tapa se levanta | whoosh + snap | la cámara entra en el chip |

- 8–12 escenas en 40 s. Más de 14 marea; menos de 6 se queda quieto.
- Marca los **3 planos estrella**: el gancho, el giro y el final. Ahí va el 60 % del trabajo.
- Alterna tamaños: dos escenas seguidas nunca con el mismo tamaño de plano ni el mismo movimiento.

## 3. Encuadre en vertical

Lienzo de 1080×1920. En 9:16 el campo horizontal es muy estrecho: un objeto ancho se ve pequeño o se corta.

| Zona (y) | Qué va |
|---|---|
| 0–250 | Nada importante: lo tapa Instagram |
| 290–380 | Subtítulos |
| 420–1500 | **El mundo.** Centro del objeto en y ≈ 900 |
| 1500–1920 | Suelo, sombra o fondo que respira. Sin texto: ahí van el nombre y la descripción |

- El protagonista ocupa **60–75 % del ancho**. Más pequeño se pierde en el móvil; más grande no deja sitio a etiquetas.
- Gira los objetos anchos 25–40° para que quepan en vertical y enseñen dos caras. De frente, casi todo parece plano.
- Uno solo. Si hacen falta dos (comparar), uno arriba y otro abajo, nunca lado a lado apretados.
- Desde el 2026-12-23 no hay personaje abajo: el objeto baja y crece hasta llenar esa zona. Que no quede un hueco.
- **Profundidad en tres capas:** algo desenfocado u oscuro delante, el objeto, y un fondo con forma. Un objeto flotando
  sobre un color liso es lo que más delata una plantilla.

### Tamaños de plano

| Plano | Para qué | Ocupa |
|---|---|---|
| General | Situar: la habitación, la ciudad, el centro de datos. 1,5 s como mucho | Objeto ~30 % |
| Medio | Presentar el objeto. El de por defecto | 60–75 % |
| Detalle | Una pieza que se nombra | La pieza, 50 % |
| Macro | Entrar en la pieza: superficie, pistas, texto | Se sale del cuadro |
| Cenital | Mapas, placas, "cómo está repartido" | Todo el ancho |

## 4. Cámara

**Nunca se para, pero nunca se nota.** Hay dos capas a la vez:

1. **Movimiento con intención:** un solo gesto por idea, con `Easing.inOut(cubic)`. 0,7–0,8 s para reaccionar a una
   palabra; 1,4–1,6 s para presentar; toda la escena para un push-in lento.
2. **Respiración:** `sin(t·0,6)·0,06` en x y `cos(t·0,8)·0,05` en y. Está siempre, también cuando el gesto termina.

| Movimiento | Cuándo | Cómo |
|---|---|---|
| Push-in | Presentar, dar importancia | De 8 a 6 unidades en lo que dura la frase |
| Órbita corta | Enseñar volumen | 20–35°, nunca una vuelta entera |
| Entrada (macro) | "Por dentro…" | De medio a macro en 0,8 s; el fondo se va a negro y aparece el interior |
| Retroceso | Revelar que era parte de algo mayor. El mejor giro | 0,8–1,2 s, y se queda quieto 1 s para que se entienda |
| Subida / cenital | Pasar de un caso a todos | 1 s, mirando siempre al mismo punto |
| Travelling lateral | Comparar, recorrer una lista | Velocidad constante, 1 parada por elemento |
| Sacudida | Un golpe (cifra, rotura, alarma) | 0,35 s, amplitud 0,06 que se apaga. **Máximo 5 en el vídeo** |

- **Lente:** `fov` 40–42. Con menos de 30 se aplana; con más de 55 deforma el producto. Para un macro acércate, no
  cambies la lente.
- La cámara mira siempre al sujeto de la frase. Si el sujeto cambia, primero gira la mirada (`lookAt`) y después viaja.
- Llega **0,1–0,2 s antes** de la palabra ancla: la imagen abre la puerta y la voz entra.
- Nunca dos movimientos contrarios seguidos (acercar y alejar): marea. Encadena en la misma dirección.
- El objeto o la cámara, no los dos a la vez a toda velocidad.

## 5. Luz, color y textura

Sobre azul petróleo `#0A1A24`, nunca negro plano:

- **Ambiente baja** (0,35–0,45): si se ve todo por igual, parece un visor de modelos.
- **Principal** arriba, delante y a un lado (`[3, 5, 6]`, 1,1–1,6): dibuja el volumen.
- **Contraluz de color** detrás (`[-4, 2, -3]`, 0,8, cian): recorta la silueta. **Es la luz que más cambia el
  resultado**; si un plano se ve pobre, súbela antes de añadir nada.
- Una sombra de contacto en el suelo siempre. Sin ella el objeto flota.
- Materiales con contraste: plástico `roughness` 0,3–0,45; metal `metalness` 0,6–0,85 con `roughness` 0,25–0,35; suelo
  0,95. Todo con la misma rugosidad parece juguete.
- HDRI de Poly Haven para los reflejos cuando haya metal, cristal o pantalla.
- **Un acento por vídeo.** Verde, rojo y ámbar solo para estados (bien, mal, cuidado). El acento sale en lo que se
  nombra; el resto se queda en grises azulados.
- **La luz también cuenta:** el giro malo enfría y oscurece la escena (0,5 s); la solución la enciende.
- Viñeta y grano suaves. Degradado oscuro arriba (hasta el 24 %) para que se lean los subtítulos.

## 6. Movimiento dentro del plano

- **Vista explotada, el truco estrella:** las capas se separan en un eje, de fuera adentro, con 0,08–0,12 s entre una y
  otra. Quieta 1 s, etiquetas, y se vuelve a cerrar o la cámara entra por el hueco. Una por vídeo, dos como mucho.
- **Todo lo que entra tiene peso:** sale rápido y frena (`out(cubic)`, 0,3–0,5 s). Un rebote mínimo (`back` 1,6) solo al
  encajar piezas físicas.
- **Nada aparece de la nada:** crece desde una pieza, sale de detrás, se enciende o llega volando.
- **Cifras:** cuentan en vivo 0,6–0,9 s y se paran justo en la palabra. Al parar, golpe de sonido y 0,8 s quietas.
- **Etiquetas:** primero el punto, luego la línea (0,2 s), luego el texto. A un solo lado, 3 a la vez como mucho, y salen
  antes de que la cámara se vaya.
- **Vida de fondo:** LEDs que parpadean, polvo, ventanas que se encienden. Lento y oscuro, nunca compite.
- **Anticipación:** antes de un golpe, 0,2–0,3 s de casi nada (la cámara frena, el sonido baja). El golpe pega el doble.

## 7. Pasar de una escena a otra

Por orden de preferencia:

1. **Entrar:** la cámara se mete en una pieza y dentro está la escena siguiente.
2. **Transformar:** el objeto se convierte en el siguiente manteniendo silueta, posición o color.
3. **Relevo de forma:** acaba en un círculo y la siguiente empieza en otro círculo, en el mismo sitio.
4. **Tapar:** algo pasa por delante de la cámara y detrás ya es otra escena.
5. **Corte duro:** solo en comparaciones y golpes, sobre la palabra, con un destello blanco al 10 % de 0,12 s.

Nunca fundidos cruzados largos, cortinillas ni zooms con desenfoque. Si dos escenas no se pueden unir con 1–4, casi
siempre están en mal orden.

## 8. Ritmo

- Algo cambia cada **1–2,5 s** en la misma escena (cámara, pieza, etiqueta, cifra). Idea nueva cada **3–4 s**.
- **No es metralleta:** se acelera hasta el giro y se frena en él. Curva: gancho rápido → explicación en crescendo →
  silencio visual de 0,8–1 s antes del giro → giro → final con aire.
- Cada texto en pantalla dura lo que se tarda en leerlo dos veces, y como poco 0,8 s.
- Si quitas un cambio y no se pierde nada, sobraba.

## 9. Los planos estrella

- **Gancho (0–3 s).** El fotograma 0 ya es una imagen completa y rara: el objeto en primer plano, algo que no debería
  estar ahí, o una cifra enorme. Nada de fundido desde negro. "Prueba C": imagen generada del objeto con etiquetas, y a
  los ~2 s esa imagen se vuelve 3D **con la misma posición y tamaño**. La primera palabra suena antes de 0,2 s.
- **Giro.** Un cambio que se note sin sonido: retroceso que revela, luz que cambia o el objeto que se rompe.
- **Final.** Vuelve al objeto del principio, ahora cambiado (abierto, encendido, arreglado), para que el vídeo enlace
  consigo mismo. Un movimiento lento de 1 s después de la última palabra y fundido corto.

## 10. Recetas según lo que se cuenta

| Se cuenta | Plano |
|---|---|
| Un aparato nuevo | Medio en contraluz → órbita de 30° → vista explotada → macro del chip |
| Cómo viaja algo | La cámara va pegada al paquete, a su velocidad, y para en cada estación |
| Una cifra enorme | Un objeto conocido a escala, retroceso hasta ver miles iguales |
| Antes / después | Mismo encuadre exacto, corte duro sobre "ahora" |
| Un dato de una web | Captura entera sobre una pantalla 3D, la cámara se acerca a la línea y el resto se oscurece |
| Una idea abstracta | Esquema 2D vectorial con la misma luz y paleta, dentro del mundo (en una mesa, una pared) |
| Un fallo o ataque | Mundo Gotham: ciudad de noche, lluvia, ventanas que se apagan. Base `src/reels/sap/` y `src/reels/batman/` |

## 11. Sonido del plano

- Cada movimiento de cámara, un whoosh que **empieza con él y acaba al frenar**. Cada pieza que encaja, un snap en el
  fotograma exacto del contacto.
- Tres distancias: cerca (clics, snaps), media (whoosh), lejos (ambiente muy bajo). Sin capa lejana suena hueco.
- Golpe grave solo en los planos estrella. Tics en contadores, cada vez más seguidos.
- 0,2–0,3 s de casi silencio antes del giro.

## 12. Fallos que se repiten

| Se ve | Arreglo |
|---|---|
| Parece un visor de modelos 3D | Baja la ambiente, sube el contraluz, añade suelo con sombra |
| Parece una presentación | Une las escenas por dentro del objeto; quita tarjetas y títulos |
| Marea | Un solo gesto de cámara por idea y todos hacia el mismo lado |
| Se ve pequeño | Acerca la cámara y gira el objeto 30° |
| Etiqueta sobre la pieza equivocada | Ánclala a la malla, no a la pantalla; mírala en el primer y el último fotograma |
| La imagen llega tarde | Adelanta la cámara 0,15 s respecto a la palabra |
| Todo grita | Elige 3 planos estrella y baja el resto |
