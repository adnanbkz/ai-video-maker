# Dirección de vídeo: Explicación 2D

Léelo entero antes de montar. El aspecto y las piezas vienen de la ficha del 2026-12-15; tiempos, medidas y recetas son una
propuesta nuestra **sin probar en un reel**: corrígelos con el primero que se haga.

## 1. La idea

**Un cartel que se va imprimiendo.** Cada escena es una página de revista: una etiqueta, un titular que se entiende solo y
debajo la prueba, que se apila pieza a pieza. Si se quitan las tarjetas, los titulares seguidos tienen que contar el vídeo.

## 2. Guion de planos

Escribe primero **solo los titulares**, uno por escena, y léelos seguidos. Después, las tarjetas.

| Frase | Etiqueta | Titular (negro / rojo) | Tarjetas, en orden | Palabra ancla de cada una | Sonido |
|---|---|---|---|---|---|
| "El problema es la memoria" | ■ EL PROBLEMA | SE OLVIDA / DE TODO | Captura · fila "Ayer = 0" | *memoria*, *ayer* | papel + golpe |

7–10 escenas en 45 s, con 2–4 tarjetas cada una.

## 3. Página (1080×1920)

| y | Qué va |
|---|---|
| 0–250 | Solo papel y marcas de esquina |
| 270–310 | Etiqueta roja |
| 330–640 | Titular, dos líneas de 130–170 px |
| 690–1500 | Tarjetas |
| 1500–1920 | Papel. Sin personaje, aquí no va nada |

- Margen de 70 px y **todo alineado a la izquierda**, titular y tarjetas en el mismo eje.
- El titular llena el ancho: ajusta el tamaño de cada línea hasta que las dos casi igualen. Es lo que da el aire de cartel.
- Titular de 2–5 palabras. La línea roja es la que importa; si las dos importan, el titular está mal.
- Tarjetas a todo el ancho o a medias (dos columnas). Separación de 22 px. Esquinas rectas o casi, borde fino negro, sin
  sombra.
- Contraste fuerte: un panel negro por escena como mucho. Es el que se mira primero.

## 4. Cámara y papel

La página no hace zoom ni gira, pero nunca está muerta:

- Deriva muy lenta de todo el papel: 1–1,5 % de escala en lo que dura la escena.
- El grano cambia cada 2–3 fotogramas, como una impresión.
- Dentro de las imágenes, sí: zoom lento del 4–6 % hacia lo que se nombra.

## 5. Movimiento

| Qué | Cómo | Duración |
|---|---|---|
| Titular negro | Sube desde detrás de una línea invisible (máscara) | 0,25 s |
| Titular rojo | Igual, 0,12 s después y sobre su palabra | 0,25 s |
| Tarjeta | Sube 40 px y se posa, `out(cubic)`, sin rebote | 0,3 s |
| Fila dentro de un panel | Aparece de izquierda a derecha | 0,15 s cada una |
| Código | Se escribe línea a línea, no letra a letra | 0,1 s por línea |
| Barra | Crece desde la izquierda con su cifra | 0,6 s |
| Cifra enorme | Cuenta y se para en la palabra | 0,6–0,8 s |
| Tachado | Una línea roja cruza la palabra de un trazo | 0,2 s |

- **Una tarjeta por golpe de voz.** Nunca entran dos juntas: apilar es el estilo.
- Las que ya están no se mueven. Si no caben, la escena se acaba; no hagas scroll.
- La última pieza de cada escena es la roja (último paso, cifra o "= Y"): es el remate.

## 6. Pasar de una escena a otra

- **Pasar página:** la hoja nueva entra desde abajo y tapa la anterior en 0,3 s. El de por defecto.
- **Corte seco** sobre la palabra, cuando hay contradicción ("pero…").
- **Inversión:** papel → negro, solo en el giro y en el final. Dos veces por vídeo como mucho.

## 7. Ritmo

- Un cambio cada 1,2–2 s dentro de la escena; escena nueva cada 4–6 s.
- Con todo puesto, 0,6–0,8 s quieto antes de pasar página.
- Alterna páginas llenas (3–4 tarjetas) y vacías (titular y una cifra). La vacía después de la llena es la que pega.

## 8. Escenas tipo

1. **Gancho (0–3 s).** Dos imágenes partidas en diagonal con línea blanca: lo de antes y lo de ahora, o la expectativa y la
   realidad. Debajo, bloque negro: la palabra que todos creen, que se tacha al decirla, y la frase enorme en rojo. En el
   fotograma 0 las imágenes y el bloque ya están; solo falta el tachado.
2. **El problema.** Una imagen real y una fila con el dato que duele.
3. **Por qué pasa.** Panel negro con el código, las barras o el esquema.
4. **X = Y.** Imagen con su equivalencia: "TOKEN = TROZO DE PALABRA". Una idea técnica por escena.
5. **Los pasos.** 3 numerados, el último en rojo. Cada uno empieza por un verbo.
6. **La cifra.** Página casi vacía con el número a 400 px o más.
7. **Final.** Fondo negro, "COMENTA" y la palabra en caja roja. Si el guion no pide comentar, acaba en la cifra o en el último
   titular.

## 9. Imágenes

- 3D, IA o capturas enteras, dentro de su marco. Todas con el mismo tratamiento: algo menos de saturación y buen contraste,
  para que convivan con el papel.
- Objetos sobre fondo claro o recortados. Una foto oscura solo en el gancho o en un panel negro.
- La etiqueta "X = Y" va pegada a la imagen, nunca encima de lo importante.

## 10. Sonido

De papel y prensa: hoja al pasar página, golpe seco al caer el titular, tac en cada tarjeta, trazo en el tachado, máquina de
escribir suave en el código. La cifra roja, con un golpe grave.

## 11. Fallos que se repiten

| Se ve | Arreglo |
|---|---|
| Parece un PowerPoint | Titulares más grandes, menos tarjetas y todo al mismo eje |
| No impacta | Hay demasiado rojo: déjalo en una línea y un remate por escena |
| No da tiempo a leer | Titular de 5 palabras como mucho; la voz explica, la página resume |
| El texto repite la voz | El titular concluye ("SE OLVIDA DE TODO"), no transcribe |
| Aburre | Tres páginas iguales seguidas: mete una vacía o el giro en negro |
