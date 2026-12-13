# AI-VIDEO-MAKER · Manual de noticiasde.ia

Todo lo que hace falta saber para crear un reel de **noticiasde.ia** igual que los mejores: reglas de Adnan, formatos
que funcionan, voz, estilo, sonido, mascota, miniaturas, entrega y publicación.

> **Para cualquier Claude (o persona) que vaya a hacer un vídeo: lee este README entero y luego el archivo de cada
> paso que toques.** Si una regla nueva choca con una antigua, **manda la más reciente** y se corrige aquí en el
> momento (con fecha).

Última revisión: **2026-12-13** (se permiten imágenes, ilustraciones, 3D y clips generados con IA; Sculta para 3D;
música solo aprobada por Adnan; portadas sin su cara; limpieza de reglas legacy).

> **¿Vienes de otro Claude u otra cuenta?** Empieza por [16-usar-desde-otro-claude.md](16-usar-desde-otro-claude.md):
> tiene el prompt de arranque para pegar. Todo el código para renderizar está en [proyecto/](proyecto/).

---

## Las reglas que no se rompen nunca

1. **Voz = la de Adnan.** Desde el 2026-12-02 todos los vídeos nuevos van con su voz grabada. Nada de TTS salvo que él
   lo pida. → [04-voz-y-audio.md](04-voz-y-audio.md)
2. **El guion lo escribe Claude Haiku 5.5** (`claude-haiku-5-5`, desde 2026-12-04): un subagente con model `haiku`
   redacta siguiendo `guion-viral` + pase humanize; el resto del trabajo sigue en el hilo principal. → [03-guion.md](03-guion.md)
3. **Guion humanizado y en texto plano:** natural, hablado, humano. A Adnan se le entrega **solo el texto para leer tal
   cual**, sin títulos ni bloques.
4. **Frases prohibidas:** nunca "y es gratis" ni variantes (2026-12-05); nunca "aquí viene lo bestia" ni "lo más
   curioso" (2026-12-03). Para cada guion, 10+ ganchos y 10+ conectores y se elige el mejor.
5. **Reels de referencia = solo fuente de la noticia** (2026-12-05). Si Adnan pasa un reel ya hecho, NO se copia su
   guion: estructura, frases y gancho 100 % propios.
6. **Estructura de engagement:** Gancho → Retraso 1 → Re-gancho → Retraso 2 → Respuesta. La pregunta del gancho no se
   responde hasta el final.
7. **Directo:** gancho de ≤ 10–12 palabras y < 3 s, frases cortas, cero relleno, reels de 30–60 s. Máximo 1:30.
8. **RITMO TRANQUILO** (2026-12-07): nada de vídeos súper rápidos. Cada elemento en pantalla se queda **el tiempo
   suficiente para leerlo**. Ritmo calmado por defecto, como el reel del Flipper One ("buen ritmo"). Rápido solo si
   Adnan lo pide. → [05-estilo-visual.md](05-estilo-visual.md)
9. **Material visual real o generado** (2026-12-13, Adnan: "quita la regla de nada de imágenes generadas"): imágenes,
   ilustraciones, 3D y clips generados con IA permitidos (anula el "material real primero" del 2026-11-27). Las
   capturas reales siguen valiendo para probar datos: **enteras y legibles** (nunca recortadas) y con códigos, tokens y
   correos pixelados. → [05-estilo-visual.md](05-estilo-visual.md)
10. **Estilo "firewall" por defecto:** pantallas reales que se suceden, fondos que cambian por bloque, nada plano ni
    negro; pero al ritmo de la regla 8.
11. **Ciberseguridad = estilo Gotham hacker** (ciudad nocturna de Gotham, edificios, estética hacker).
12. **Los primeros fotogramas son del gancho**, nunca de la mascota.
13. **La mascota sale en todos los vídeos**, explicando (salvo formato Historia). Nunca pixelada ni deformada. → [06-mascota.md](06-mascota.md)
14. **Poca letra:** subtítulos de 1–3 palabras estilo TikTok, sin emojis, sin titulares grandes. Nada se solapa.
15. **Música solo la que Adnan dé o apruebe** (2026-12-08), muy baja; si no hay, solo voz + SFX del banco. → [07-sonido.md](07-sonido.md)
15b. **Portadas sin la cara de Adnan** (2026-12-10). → [09-miniaturas.md](09-miniaturas.md)
16. **Audio aprobado antes de renderizar** (salvo "hazlo de una" / "no me pidas okey").
17. **Escenas y subtítulos anclados a la transcripción real** (faster-whisper), nunca a los tiempos del guion.
18. **Revisar fotograma a fotograma** antes de entregar: incoherencias, solapes, fantasmas en transiciones, zooms
    descentrados, recuadros sobre la palabra equivocada, y que todo se pueda leer.
19. **Datos correctos**, fuentes recientes y fiables. Nada inventado ni exagerado.
20. **Entrega SOLO en Google Drive**, carpeta `VIDEOS/AAAA-MM-DD_slug/` con vídeo (nombre descriptivo), miniatura y
    descripción (.md). **Nunca en el Mac** (2026-12-03) y **solo el render a máxima calidad** (2026-12-04): nada de
    previews ni versiones comprimidas. → [11-entrega.md](11-entrega.md)
21. **Descripción de IG + tags de YouTube pegados en el chat** en cada entrega.
22. **Publicar = IG Trial con graduación automática.** TikTok y YouTube solo cuando el Trial funciona bien. Nunca
    publicar con un ajuste por defecto sin confirmar: un "ok" suelto no responde preguntas abiertas. → [12-publicacion.md](12-publicacion.md)
23. **Nombres claros:** `AAAA-MM-DD_<tema>_<qué-es>.<ext>`, nunca `video.mp4` a secas.
24. **Portadas SIN la cara de Adnan** (2026-12-10, anula la de 2026-12-08): 1 visual de los formatos del reel
    DgklN2Cy71l (objeto, split, gráfica, niveles…) + 1–3 palabras con una en caja. 9:16 y 16:9.
    Plantilla `proyecto/tools/portada/` sin la capa de la cara. → [09-miniaturas.md](09-miniaturas.md)

---

## Índice

| Archivo | Qué contiene |
|---|---|
| [01-canal.md](01-canal.md) | Qué es noticiasde.ia, objetivo, redes, web, marca y branding |
| [02-flujo-de-trabajo.md](02-flujo-de-trabajo.md) | El modus operandi paso a paso, de la noticia a la publicación |
| [03-guion.md](03-guion.md) | Estructura de engagement, reglas de escritura, humanize, esqueletos ganadores |
| [04-voz-y-audio.md](04-voz-y-audio.md) | Grabaciones de Adnan, limpieza "gold standard", TTS (solo si la pide) |
| [05-estilo-visual.md](05-estilo-visual.md) | Firewall, material real o generado, 3D, Gotham, poca letra, transiciones, revisión |
| [06-mascota.md](06-mascota.md) | La mascota del canal: aspecto, uso y prohibiciones |
| [07-sonido.md](07-sonido.md) | Música solo aprobada, banco de SFX, clics reales, volúmenes |
| [08-formatos.md](08-formatos.md) | Formatos que funcionan (Nemotron, Flipper, Historia, Laterales, Algoritmos…) |
| [09-miniaturas.md](09-miniaturas.md) | Portadas sin cara (receta + plantilla) |
| [10-montaje-y-render.md](10-montaje-y-render.md) | Remotion, kits, render final, comprobaciones técnicas |
| [11-entrega.md](11-entrega.md) | Solo Drive y solo máxima calidad, nombres de archivos, descripción y tags |
| [12-publicacion.md](12-publicacion.md) | vidIQ, Trial Reels, TikTok, YouTube, Edits |
| [13-herramientas.md](13-herramientas.md) | Conectores, skills y servicios que se usan (y sus límites) |
| [14-recursos.md](14-recursos.md) | Dónde vive cada cosa: proyecto, assets reutilizables, banco de sonidos |
| [15-aprendizajes.md](15-aprendizajes.md) | Qué ha funcionado, qué ha fallado y por qué |
| [16-usar-desde-otro-claude.md](16-usar-desde-otro-claude.md) | **Cómo hacer los mismos vídeos desde otro Claude u otra cuenta** (prompt de arranque) |
| [proyecto/](proyecto/) | **El código**: proyecto Remotion, herramientas de voz y mezcla, banco de SFX, mascota (listo para `npm ci`) |
| [checklist-antes-de-entregar.md](checklist-antes-de-entregar.md) | Lista de comprobación final |
| [formatos/](formatos/) | Recetas completas de cada formato |
| [skills/](skills/) | Copia de referencia de las skills propias (`guion-viral`, `video-explicativo`) |

## Cómo mantener este repo

- Cada vez que Adnan dé una regla nueva o cambie una, se escribe aquí **en el momento**, con la fecha y su frase
  literal si la hay.
- Nunca guardar tokens, contraseñas ni claves aquí.
- El proyecto de vídeo original (código, guiones, audios, material) vive en `/mnt/project-files/noticiasde-ia/` (solo
  en el proyecto de Claude de Adnan) con su `CLAUDE.md` técnico. Una copia del código y del manual técnico está en
  [proyecto/](proyecto/) para trabajar desde cualquier otro sitio. Si chocan, manda la regla más reciente y se
  corrigen los dos.
- Cuando se mejore el motor o una herramienta, copiar lo cambiado a `proyecto/` (sin audios, vídeos ni tokens).
