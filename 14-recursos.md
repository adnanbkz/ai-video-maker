# 14 · Dónde vive cada cosa

## Proyecto de vídeo

| Qué | Dónde |
|---|---|
| Proyecto Remotion + guiones + herramientas | `/mnt/project-files/noticiasde-ia/` (original) · copia del código en [proyecto/](proyecto/) |
| Manual técnico de comandos | `/mnt/project-files/noticiasde-ia/CLAUDE.md` · copia en [proyecto/MANUAL-TECNICO.md](proyecto/MANUAL-TECNICO.md) |
| Guiones | `guiones/<tema>.md`, `<tema>_texto-para-grabar.txt`, `<tema>_descripcion.md` |
| Recetas de formatos | `formatos/` (copiadas también en este repo) |
| Banco de SFX | `sfx/lib/` + `tools/sfx_banco.py` + `tools/mix_plantilla.py` |
| Herramientas de voz | `tools/voz/` (`pronunciar.py`, `pausas.py`, `unir_tomas.py`, `render_final.sh`), `tools/tighten.py`, `tools/transcribe_local.py`, `tools/check_voz.py` |
| Mascota | `src/kit/mascota.ts`, `src/kit/mascota3d.tsx`, `public/mascota/` |
| Kit de miniaturas | `src/kit/thumb.ts` |
| Modelos 3D | `public/modelos3d/` |
| Entregas en la nube | `/mnt/project-files/entregas/AAAA-MM-DD_slug/` |
| Análisis de formatos | `/mnt/project-files/analisis/` |

## En el Mac de Adnan

| Qué | Dónde |
|---|---|
| Vídeos terminados | **Ya no** (desde 2026-12-03 los vídeos van solo a Drive; los del Mac se movieron a la papelera) |
| Assets reutilizables | `~/Documents/noticiasde.ia.videos/noticIAs Misc/` (`banners/`, `fotos/`, `munecos/`, y las que hagan falta: `logos/`, `personajes-comic/`…) |
| Banner | `~/Documents/noticiasde.ia.videos/2026-11-27_banner-noticiasde-ia/` |

## En Google Drive

| Qué | Dónde |
|---|---|
| Vídeos | `My Drive/VIDEOS/AAAA-MM-DD_slug/` (calidad máxima) |
| Grabaciones en bruto | `My Drive/VIDEOS/_grabaciones-en-bruto/` |
| Assets reutilizables | `My Drive/noticIAs Misc/` (misma estructura que en el Mac) |

**Regla (2026-11-27):** fotos, banners, diseños de la mascota y personajes, y cualquier cosa que se pueda volver a
usar se guarda en "noticIAs Misc" (Drive). Los vídeos, nunca en el Mac.

## Web

Repo `adnanbkz/noticiasde.ia` (Astro), en Netlify: noticiasdeia.netlify.app. Artículos en `src/content/articulos/`,
portadas de reels en `public/img/reels/<slug>.webp`.
