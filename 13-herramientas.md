# 13 · Herramientas y servicios

| Herramienta | Para qué | Notas |
|---|---|---|
| Remotion | Montaje y render | Ver [10-montaje-y-render.md](10-montaje-y-render.md) |
| faster-whisper (local) | Transcripción palabra a palabra | Modelo `small`; nunca Scribe (caro) |
| ElevenLabs (plan Creator) | TTS solo si Adnan lo pide | Voces en [04-voz-y-audio.md](04-voz-y-audio.md) |
| vidIQ | Publicar (IG Trial, TikTok, YT), tendencias, outliers | `vidiq_instagram_tiktok_outlier_search` filtrando español |
| Otto (skill `watch`) | Abrir reels de IG/TikTok: vídeo, fotogramas, descripción | Primera opción para cualquier enlace de IG |
| Skill `guion-viral` | Escribir guiones | Copia en [skills/guion-viral.md](skills/guion-viral.md) |
| Skill `video-explicativo` | Flujo completo de un reel explicativo | Copia en [skills/video-explicativo.md](skills/video-explicativo.md) |
| Skill `ia-trends-research` | Ideas virales en el nicho | Modo web sin claves |
| Playwright | Capturas y grabaciones de webs reales | deviceScaleFactor 3 para zooms |
| Mac de Adnan (Remote Control, navegador integrado) | Capturas que la nube no consigue, Edits, Roblox Studio, entrega | Si está apagado, decirlo |
| Google Drive (para escritorio en el Mac) | Archivo de vídeos `VIDEOS` y "noticIAs Misc" | El conector desde la nube solo sube archivos pequeños |
| Sketchfab / Poly Pizza / Kenney / Quaternius / Poly Haven | Modelos 3D | El token de Sketchfab NO va en este repo |
| Roblox Studio (MCP) | Escenas de los personajes cómicos | **Avisar del coste antes**: gasta muchísimo uso |
| Higgsfield / MiniMax | Generación de imagen/vídeo | Sin créditos; y la regla es material real primero |

## Límites conocidos

- Desde la nube, algunas webs bloquean Playwright (sap.com, techzine, web.archive.org, api.github.com): usar el Mac.
- Freesound y kenney.nl dan 403 desde la nube; opengameart.org funciona.
- Wikimedia limita con 429.
- HuggingFace a veces falla (IP compartida): hay copia del modelo de Whisper en npm (ver `CLAUDE.md`).
