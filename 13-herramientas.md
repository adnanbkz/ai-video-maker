# 13 · Herramientas y servicios

| Herramienta | Para qué | Notas |
|---|---|---|
| Remotion | Montaje y render | Ver [10-montaje-y-render.md](10-montaje-y-render.md) |
| faster-whisper (local) | Transcripción palabra a palabra | Modelo `small`; nunca Scribe (caro) |
| ElevenLabs (plan Creator) | TTS solo si Adnan lo pide | Voces en [04-voz-y-audio.md](04-voz-y-audio.md) |
| vidIQ | Publicar (IG Trial, TikTok, YT), tendencias, outliers | `vidiq_instagram_tiktok_outlier_search` filtrando español |
| Otto (skill `watch`) | Abrir reels de IG/TikTok: vídeo, fotogramas, descripción | Primera opción para cualquier enlace de IG |
| Subagente Claude Haiku 5.5 (model `haiku`) | **Escribe todos los guiones** (desde 2026-12-04) | Lo lanza el hilo con la herramienta Agent; el resto sigue en el hilo |
| Skill `guion-viral` | Escribir guiones | Copia en [skills/guion-viral.md](skills/guion-viral.md) |
| Skill `video-explicativo` | Flujo completo de un reel explicativo | Copia en [skills/video-explicativo.md](skills/video-explicativo.md) |
| Skill `ia-trends-research` | Ideas virales en el nicho | Modo web sin claves |
| Playwright | Capturas y grabaciones de webs reales | deviceScaleFactor 3; enseñar la captura entera |
| Mac de Adnan (Remote Control, navegador integrado) | Capturas que la nube no consigue, Edits, Roblox Studio, puente para subir a Drive | Los vídeos NO se guardan en el Mac. Si está apagado, decirlo |
| Google Drive (conector + Drive para escritorio en el Mac) | Único destino de los vídeos: `VIDEOS`; assets en "noticIAs Misc" | El conector desde la nube solo sube ~3 MB: el vídeo va por Drive para escritorio |
| Sketchfab / Poly Pizza / Kenney / Quaternius / Poly Haven | Modelos 3D | El token de Sketchfab NO va en este repo |
| Roblox Studio (MCP) | Escenas de los personajes cómicos | **Avisar del coste antes**: gasta muchísimo uso |
| Higgsfield / vidIQ / ElevenLabs | Imágenes, ilustraciones, clips de vídeo e imagen→3D generados con IA | Permitido desde 2026-12-13. Gastan créditos: decir el precio antes de lanzar vídeo |
| **Sculta** (`sculta-3d`, github.com/wrong-nebula/sculta) | 3D por código sin GPU → `.glb` para Remotion, `.blend` con Blender | Instalado 2026-12-13 (devDependency). Ver [10-montaje-y-render.md](10-montaje-y-render.md) |
| Blender (Mac de Adnan) + skill `finn-x-blender-mcp` | Escenas/animaciones 3D más complejas | Vía Remote Control; pedir permiso antes de tocar su config |

## Límites conocidos

- Desde la nube, algunas webs bloquean Playwright (sap.com, techzine, web.archive.org, api.github.com): usar el Mac.
- Freesound y kenney.nl dan 403 desde la nube; opengameart.org funciona.
- Wikimedia limita con 429.
- HuggingFace a veces falla (IP compartida): hay copia del modelo de Whisper en npm (ver `CLAUDE.md`).
