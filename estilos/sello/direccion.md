# Dirección de vídeo: sello visual

Léelo entero antes de montar. Zonas, composiciones, entrada de pantallas, sacudidas y tiempo de lectura vienen de la
guía del 2026-12-14. Los tiempos de cámara, el gancho, el final y el sonido son una propuesta nuestra **sin probar en un
reel**: corrígelos con el primero que se haga.

## 1. La idea

**Un periodista enseñando pruebas.** Cada frase se apoya en algo real que se ve en pantalla, y la cámara va directa a la
palabra que lo demuestra. La marca no compite: está en el fondo, la letra y el turquesa, siempre iguales.

Antes de montar: *¿qué prueba enseño en cada frase?* Si una frase no tiene prueba, es una cifra (Dato) o sobra.

## 2. Guion de planos

| Frase | Palabra ancla | Composición | Prueba | Dato que se marca | Zoom de → a | Sonido |
|---|---|---|---|---|---|---|
| "La multa llega a 15 millones" | *15* | Dato | Recorte del reglamento | 15 M€ | — | golpe |

## 3. Zonas (1080×1920)

| y | Qué va |
|---|---|
| 0–250 | Sin texto: interfaz de Instagram |
| 250–1100 | Contenido |
| 1150–1525 | Subtítulo |
| 1520–1920 | Libre: solo la casa |

- Nada se solapa: cada cosa en su zona.
- Sin personaje, a la derecha del subtítulo queda sitio: el subtítulo puede ocupar hasta 920 px de ancho. Si es corto, ese
  aire se deja; no se rellena.
- Todo cuelga del mismo eje izquierdo, x = 80. Es lo que hace que se vea diseñado.

## 4. Las 3 composiciones (ninguna más)

1. **Captura.** La captura o grabación real a pantalla completa. Zoom lento centrado en el dato y recuadro turquesa. La
   parte de abajo se funde en la casa para que se lea el subtítulo.
2. **Partida.** Imagen o vídeo real arriba (0 a ~1100) que se funde en la casa; abajo, el subtítulo.
3. **Dato.** Casa entera. Arriba, el recorte de la prueba (x = 80, y = 330, ~860 px de ancho); debajo, la cifra a 440 px,
   blanca, con la unidad en turquesa a 190 px.

Se cambia de composición **cuando cambia la idea**, nunca dentro de la misma. No repitas la misma más de dos veces
seguidas: Captura → Dato → Partida respira; tres Capturas seguidas aburren.

El mundo del tema (Gotham, Windows 95, pixel art, 3D) va **solo dentro de la zona de contenido**.

## 5. Cámara sobre la captura

Es donde falló la primera versión. Una captura quieta es una diapositiva.

- **Tres tiempos:** se ve entera 0,6–0,8 s para saber qué web es → zoom hacia el dato en 0,8–1,2 s (`inOut(cubic)`) →
  el recuadro se dibuja con la palabra y la cámara sigue acercándose muy despacio (2–3 % por segundo).
- El dato acaba centrado en x y hacia y ≈ 650, con su línea entera legible.
- Entre dos datos de la misma página, la cámara **viaja** por ella. No cortes a otro recorte.
- Mejor una grabación con scroll real que una captura larga movida a mano.
- Captura a `deviceScaleFactor` 3: si al acercarte se ve borroso, no vale. Webs largas, en vista móvil para que el texto
  llene el ancho.
- Oscurece lo que no es el dato un 40–50 % cuando sale el recuadro. El ojo no debe elegir.
- En Partida, foto y vídeo también respiran: 4–6 % de zoom en lo que dura el plano.

## 6. Movimiento

- **Entrada:** escala 0,82 → 1, opaca, 0,35–0,45 s, sin rebote. Lo que sale se corta limpio, sin fantasmas.
- **Recuadro:** se dibuja en 0,2 s y aparece justo con la palabra. Uno a la vez.
- **Cifra del Dato:** cuenta 0,6–0,8 s y se para en la palabra. La unidad entra después, a 0,1 s.
- **Sacudidas:** 2–3 en todo el reel, solo en golpes.
- La casa se mueve despacio todo el rato (capas a distinta velocidad). Es lo que evita que parezca una plantilla.

## 7. Ritmo

- Tranquilo: algo con texto se queda al menos ~2 s (1 s + 0,3 s por palabra). Una pantalla por idea.
- Aun así, nada pasa más de 2,5 s sin un cambio: zoom, recuadro, subtítulo o cifra.
- Los Dato son los golpes: 2–4 por reel, y el mejor al final.

## 8. Pruebas que funcionan

- Titulares reales y fotos cotidianas antes que documentación densa.
- La prueba de un Dato es una **tira corta que se lee como un titular**, no un párrafo. De un PDF, recorta frases literales
  línea a línea y apílalas.
- La fuente se reconoce: deja a la vista el logo o la cabecera al principio.

## 9. Gancho y final

- **Gancho:** Dato o Partida, nunca una Captura con texto pequeño. La cifra o la foto ya está completa en el fotograma 0.
- **Final:** vuelve a la prueba del principio con el recuadro en otra palabra, la que lo cambia todo.

## 10. Sonido

Whoosh corto en el zoom que acaba al llegar, clic de rotulador en el recuadro, golpe grave en cada Dato. Nada en los
cambios de subtítulo.

## 11. Fallos que se repiten

| Se ve | Arreglo |
|---|---|
| Parece una presentación | Falta cámara: viaja por la captura en vez de cortar |
| No se lee | Acércate más o recorta una frase; no bajes la letra |
| El zoom se descentra | Calcula el centro sobre el dato, no sobre la captura, y míralo en el último fotograma |
| El recuadro no cae en la palabra | Mide su posición en la web al capturar, no a ojo |
| Todas las escenas iguales | Alterna composiciones y guarda los Dato para los golpes |
