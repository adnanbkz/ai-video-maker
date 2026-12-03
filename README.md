# AI-VIDEO-MAKER · Manual de noticiasde.ia

Todo lo que hace falta saber para crear un reel de **noticiasde.ia** igual que los mejores: reglas de Adnan, formatos
que funcionan, voz, estilo, sonido, mascota, miniaturas, entrega y publicación.

> **Para cualquier Claude (o persona) que vaya a hacer un vídeo: lee este README entero y luego el archivo de cada
> paso que toques.** Si una regla nueva choca con una antigua, **manda la más reciente** y se corrige aquí en el
> momento (con fecha).

Última revisión: 2026-12-03.

---

## Las 20 reglas que no se rompen nunca

1. **Voz = la de Adnan.** Desde el 2026-12-02 todos los vídeos nuevos van con su voz grabada. Nada de TTS salvo que él
   lo pida. → [04-voz-y-audio.md](04-voz-y-audio.md)
2. **Guion humanizado y en texto plano.** Todo guion sale de la skill `guion-viral` y pasa por un repaso "humanize":
   natural, hablado, humano. Se le entrega **solo el texto para leer tal cual**, sin títulos ni bloques. → [03-guion.md](03-guion.md)
3. **Estructura de engagement:** Gancho → Retraso 1 → Re-gancho → Retraso 2 → Respuesta. La pregunta del gancho no se
   responde hasta el final.
4. **Cañero:** gancho de ≤ 10–12 palabras y < 3 s, frases cortas, cero relleno, reels de 30–45 s mejor que de 60.
   Máximo 1:30.
5. **Material REAL primero** (2026-11-27): capturas y grabaciones de webs reales, vídeos reales, fotos reales. No
   generar ilustraciones propias si se puede usar algo real. → [05-estilo-visual.md](05-estilo-visual.md)
6. **Estilo "firewall" por defecto:** muchas pantallas que cambian, fondos que cambian por bloque, nada quieto más de 2 s.
7. **Ciberseguridad = estilo Gotham hacker** (ciudad nocturna de Gotham, edificios, estética hacker).
8. **Los primeros fotogramas son del gancho**, nunca de la mascota.
9. **La mascota sale en todos los vídeos**, explicando (salvo formato Historia). Nunca pixelada ni deformada. → [06-mascota.md](06-mascota.md)
10. **Poca letra:** subtítulos de 1–3 palabras estilo TikTok, sin emojis, sin titulares grandes. Nada se solapa.
11. **Cero música.** Nada de dark jazz. Solo voz + SFX del banco, bajos pero audibles. → [07-sonido.md](07-sonido.md)
12. **Audio aprobado antes de renderizar** (salvo "hazlo de una" / "no me pidas okey").
13. **Escenas y subtítulos anclados a la transcripción real** (faster-whisper), nunca a los tiempos del guion.
14. **Revisar fotograma a fotograma** antes de entregar: incoherencias, solapes, fantasmas en transiciones, zooms
    descentrados, recuadros sobre la palabra equivocada.
15. **Datos correctos**, fuentes recientes y fiables. Nada inventado ni exagerado.
16. **Entrega en el Mac** `~/Documents/noticiasde.ia.videos/AAAA-MM-DD_slug/` **y en Drive** (carpeta VIDEOS), con
    vídeo, miniatura y descripción. Si el Mac no está conectado, decirlo claramente. → [11-entrega.md](11-entrega.md)
17. **Descripción de IG + tags de YouTube pegados en el chat** en cada entrega.
18. **Publicar = IG Trial con graduación automática.** TikTok y YouTube solo cuando el Trial funciona bien. → [12-publicacion.md](12-publicacion.md)
19. **Nunca publicar con un ajuste por defecto sin confirmar.** Un "ok" suelto no responde preguntas abiertas: confirmar
    Trial vs normal y qué se va a publicar exactamente.
20. **Nombres claros:** `AAAA-MM-DD_<tema>_<qué-es>.<ext>`, nunca `video.mp4` a secas.

---

## Índice

| Archivo | Qué contiene |
|---|---|
| [01-canal.md](01-canal.md) | Qué es noticiasde.ia, objetivo, redes, web, marca y branding |
| [02-flujo-de-trabajo.md](02-flujo-de-trabajo.md) | El modus operandi paso a paso, de la noticia a la publicación |
| [03-guion.md](03-guion.md) | Estructura de engagement, reglas de escritura, humanize, esqueletos ganadores |
| [04-voz-y-audio.md](04-voz-y-audio.md) | Grabaciones de Adnan, limpieza "gold standard", TTS (solo si la pide) |
| [05-estilo-visual.md](05-estilo-visual.md) | Firewall, material real, Gotham, poca letra, transiciones, zooms, revisión |
| [06-mascota.md](06-mascota.md) | La mascota del canal: aspecto, uso y prohibiciones |
| [07-sonido.md](07-sonido.md) | Sin música, banco de SFX, clics reales, volúmenes |
| [08-formatos.md](08-formatos.md) | Formatos que funcionan (Nemotron, Flipper, Historia, Laterales, Algoritmos…) |
| [09-miniaturas.md](09-miniaturas.md) | Estilo de miniatura obligatorio |
| [10-montaje-y-render.md](10-montaje-y-render.md) | Remotion, kits, render final, comprobaciones técnicas |
| [11-entrega.md](11-entrega.md) | Mac + Drive, nombres de archivos, descripción y tags |
| [12-publicacion.md](12-publicacion.md) | vidIQ, Trial Reels, TikTok, YouTube, Edits |
| [13-herramientas.md](13-herramientas.md) | Conectores, skills y servicios que se usan (y sus límites) |
| [14-recursos.md](14-recursos.md) | Dónde vive cada cosa: proyecto, assets reutilizables, banco de sonidos |
| [15-aprendizajes.md](15-aprendizajes.md) | Qué ha funcionado, qué ha fallado y por qué |
| [checklist-antes-de-entregar.md](checklist-antes-de-entregar.md) | Lista de comprobación final |
| [formatos/](formatos/) | Recetas completas de cada formato |
| [skills/](skills/) | Copia de referencia de las skills propias (`guion-viral`, `video-explicativo`) |

## Cómo mantener este repo

- Cada vez que Adnan dé una regla nueva o cambie una, se escribe aquí **en el momento**, con la fecha y su frase
  literal si la hay.
- Nunca guardar tokens, contraseñas ni claves aquí.
- El proyecto de vídeo (código Remotion, guiones, herramientas) vive en `/mnt/project-files/noticiasde-ia/` con su
  `CLAUDE.md` técnico. Este repo es la guía de criterio; el `CLAUDE.md` es el manual técnico de comandos. Si chocan,
  manda la regla más reciente y se corrigen los dos.
