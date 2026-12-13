# ESTILO BASE "SPEEDY" (2026-12-13)

Adnan, 2026-12-13: los vídeos no rinden y el estilo de zooms a capturas y textos marcados es "feo y poco visual". Nuevo
estilo base copiado de **@speedy_devv** (explicadores de tech en inglés: 5 M, 10 M y 13,7 M de vistas), estudiado en
sus 10 últimos reels con vidIQ (`/mnt/project-files/analisis/2026-12-13_estilo-speedy-devv/analisis-10-reels.md`).
Se copia el ESTILO VISUAL, nunca el guion (los guiones siguen siendo 100 % originales, Haiku 5.5 + humanize).

## Qué hace speedy (medido)

| Elemento | Cómo |
|---|---|
| Fondo | Negro puro o casi negro (#000 / #0D0E11), viñeta suave, a veces rejilla tenue o mesa en estudio oscuro. |
| Visual | 3D limpio tipo producto (PBR, luz de estudio, bloom en LEDs y láseres) o 2D vectorial plano con aire skeuomorfo. Un objeto protagonista por escena, grande y centrado. |
| Truco estrella | **Vista explotada**: el objeto se abre en capas (carcasa, placa, chip, pines…) y cada capa lleva su etiqueta. |
| Etiquetas | Finas: punto blanco en la pieza + línea guía + texto blanco en mayúsculas, a menudo monoespaciado ("01 MOTHERBOARD", "LIQUID CRYSTALS"). |
| Cámara | Nunca quieta: push-in, órbita, macro que "entra" en el objeto y se convierte en diagrama. Pasa de perspectiva 3D a vista plana. |
| Transiciones | Casi nunca corte duro: morph y continuidad espacial (el objeto se transforma en el siguiente). Corte duro solo para comparativas. |
| Subtítulos | ARRIBA (tercio superior, y≈290), palabra a palabra, Inter/SF blanca; palabras ya dichas en gris; la palabra clave dentro de una **caja de selección tipo Figma** (borde de color, relleno suave y puntos en las esquinas). |
| Presentador | Avatar 2D plano abajo en el centro, de cintura para arriba, cambiando de pose con cada idea (señala, se lleva las manos a la cabeza, pulgar arriba, encoge hombros). Aquí: **la mascota**. |
| Color | Un acento por vídeo (cian/azul) + verde/rojo/ámbar solo para estados (ok, error, energía). |
| Cifras | Grandes, en negrita, que cuentan hacia arriba o abajo en vivo. |
| Otros textos | Pastillas oscuras con mayúsculas para estado/contexto ("TRASH · EMPTY"); nota gris pequeña abajo a la izquierda ("Illustration", fuente). |
| Ritmo | Algo cambia cada **1–2,5 s**, pero es la MISMA escena evolucionando (no un corte). Concepto nuevo cada ~3–4 s. 35–150 s por vídeo. |
| Sonido | Foley preciso en cada movimiento (clic, whoosh, "snap" al encajar piezas, zumbido al encender un LED, tic en contadores) + cama electrónica muy baja. |
| Gancho (0–2 s) | El objeto ya en acción desde el fotograma 0 (PC que explota en piezas, tele con fuegos artificiales, servidor abierto con su IP y puertos). Pregunta como gancho. |
| Final | Vuelve al plano del principio (bucle) + "Follow for more" con el avatar señalando. |

## Cómo lo hacemos en noticiasde.ia

- Base de código: `src/speedy/SpeedyTest.tsx` (pruebas del PLC, 2026-12-13) y `src/ag2/AG2Reel.tsx` (AlphaGenome 2,
  23-nov). Piezas: `Captions` (caja de selección con 4 esquinas), `Presenter` (mascota abajo, gestos por frase),
  `Label` 3D (punto + línea + texto mono en sprite), `Adapter` (objeto procedural con `explode` 0..1), `CamRig` (cámara
  por planos con `io()` y "respiración"), `WifiRings`, `PowerWave`, `SvgLabel` para 2D.
- Objetos: GLB (Sketchfab, `public/modelos3d/`), piezas a medida con Sculta o three.js procedural, imágenes y clips
  generados con IA (Reglas vigentes 6). Siempre etiquetados como "Ilustración" / "Imagen generada con IA".
- Composición 9:16: subtítulos y≈290–380, mundo en y≈420–1280, mascota de y≈1290 hacia abajo (de cintura para arriba).
  En 3D el plano vertical es estrecho: cámara a 6–8 unidades de un objeto de 1,5 y etiquetas a un lado, nunca a los dos.
- Mascota siempre (regla 2), nunca deformada; primer fotograma = gancho, la mascota entra a ~0,9 s.
- Capturas reales, si salen, enteras (contain) dentro de una tarjeta o pantalla 3D.
- SFX del banco en cada evento (toggle para LEDs, tap al encajar, whoosh en giros de cámara, pop en etiquetas,
  success/error en estados) + zumbido sintético suave para la electricidad. Música solo si Adnan la da.

## Pruebas del 2026-12-13 (gancho del PLC, sin voz)

- **A**: 3D puro sobre negro (copia directa).
- **B**: esquema 2D vectorial sobre negro (planta de la casa que se dibuja, iconos, onda que se transforma).
- **C**: foto generada con IA de gancho (con etiquetas en los LEDs) + el 3D de A, con fondo azul petróleo + grano.
Vídeos en `/mnt/project-files/noticiasde-ia/pruebas/2026-12-13_estilo-speedy/`.

## Decidido por Adnan (2026-12-13)
- **Ritmo:** el de speedy (algo cambia cada 1–2,5 s dentro de la escena; idea nueva cada ~3–4 s).
- **Variante: MEZCLA SEGÚN EL TEMA.** 3D para aparatos y hardware; esquema 2D para conceptos, procesos y datos; imagen o
  clip generado con IA para el gancho cuando haya créditos. En un mismo reel se pueden combinar (ej. PLC: gancho con
  la foto IA del adaptador, casa y onda en 2D o 3D, vista explotada en 3D).
- **PRUEBA C = ESTILO POR DEFECTO (Adnan, 2026-12-13: "deja el c como default"):** la referencia es `pruebas/2026-12-13_estilo-speedy/2026-12-13_estilo-speedy_prueba-C.mp4`: gancho con imagen IA del objeto (etiquetas encima) que pasa a 3D, y el resto en 3D sobre fondo azul petróleo (#0A1A24) con viñeta y grano (componente `World` variante C de `src/speedy/SpeedyTest.tsx`). Esquema 2D solo cuando un concepto no se pueda contar en 3D.
- Fondo oscuro con viñeta o tinte del tema + grano (nunca negro plano sin profundidad).
