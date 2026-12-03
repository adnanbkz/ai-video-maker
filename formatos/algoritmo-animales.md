# Formato "ALGORITMO CON ANIMALES" (Adnan, 2026-11-08)

Copiado de la referencia DeDIsGtEhOK (@leandrohirt.oficial, pingüinos que se ordenan con Bubble Sort, 24 s).
Primer reel: "Bubble Sort con capibaras" (`src/bubble/`, composición `BubbleCapibaras`, miniatura `BubbleThumb`).

## Cómo es
- **Un solo plano 3D fijo** (low-poly), sin cortes: 8 animales en una plataforma (balsa de troncos en una jungla).
  Cada uno lleva su número en la barriga y **su altura es proporcional al número**.
- Arriba: título del algoritmo (dorado) + lenguaje. Abajo (y≈968–1500): tarjeta oscura con el **código real** y una
  barra amarilla que sigue la línea que se ejecuta; anillos dorados bajo los dos que se comparan.
- Intercambio: el grande salta en arco **por delante** del pequeño (muelle al caer), el pequeño se desliza por detrás.
  Al quedar en su sitio, la placa se vuelve verde. Final: consola con el resultado, confeti y todos celebran.
- **Sin voz** (Adnan pone música en Instagram). SFX del banco en cada salto (pop agudo + swipe + tap al aterrizar),
  tap en cada comparación, ding al fijar, fiesta al final: `tools/mix_bubble.py`.
- El fotograma 0 ya enseña la escena (gancho). Mascota con capa pequeña de pie sobre la esquina de la tarjeta,
  entra a 1,6 s, señala en los saltos y celebra al final. Sin móvil "Seguir" al final para que el reel haga bucle.
- Descripción que acaba con pregunta binaria ("¿Quick Sort o Merge Sort?") para comentarios.

## Cómo hacer otro episodio (plantilla)
1. En `src/bubble/algoritmos.ts` escribir la función del algoritmo (como `bubbleSort`): líneas de código + traza de
   `pasos` (`linea`, `dur`, `cmp`, `swap`, `fijo`, `fin`). El reel solo reproduce la traza.
2. En `BubbleReel.tsx` cambiar `ALGO` (o crear otra composición con otro animal/escenario: modelos en
   `public/modelos3d/capibaras/`; Sketchfab con el token de la memoria).
3. `node` + esbuild para sacar los tiempos: `npx esbuild tools/bubble_eventos.ts --bundle --platform=node --outfile=/tmp/ev.js && node /tmp/ev.js > src/bubble.events.json` (exporta `src/bubble.events.json`),
   luego `python3 -I tools/mix_bubble.py`.
4. Revisar stills de cada tramo (regla 12, nada se solapa) y render 3D **sin** `--gl=angle` (swangle): 26 s ≈ 13 min.

## Episodio 2: Quick Sort (2026-11-10)
Referencia Dcej0rHipgX (grúa + cajas en C). `src/quick/` (composición `QuickCapibaras`, miniatura `QuickThumb`),
traza en `src/quick/quickSort.ts` (partición de Lomuto, cada paso lleva una "foto" `info`: rango, pivote, menores/mayores,
contadores, variables y frase). Reutiliza `preparar()` de `src/bubble/algoritmos.ts`. Lista [5,2,8,1,7,3,6,4] como la
referencia: 15 comparaciones / 8 cambios (Burbuja 25). Placas: dorada = pivote (+ gema encima), turquesa = menor,
coral = mayor, verde = colocada. Tarjeta con barra de ventana (quick_sort.py + COMPARA/CAMBIA) y fila de variables al pie
(la consola final ocupa ese hueco). Frase corta en el agua a la izquierda de la mascota (máx. ~28 caracteres a 36 px).
Eventos: `tools/quick_eventos.ts` -> `src/quick.events.json`; mezcla `tools/mix_quick.py`. 25 s.

## Ideas de la serie
Quick Sort, Merge Sort, Selection Sort, Insertion Sort, búsqueda binaria (un animal busca su número), BFS/DFS en una
jungla con caminos. Cambiar de animal/escenario en cada uno (pingüinos no: es la referencia).
