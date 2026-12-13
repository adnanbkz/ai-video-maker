# Para Claude

Este repositorio (adnanbkz/ai-video-maker) es el manual de criterio de noticiasde.ia. Antes de hacer cualquier vídeo, lee `README.md` (las reglas)
y el archivo del paso que vayas a hacer. El manual técnico de comandos está en
`/mnt/project-files/noticiasde-ia/CLAUDE.md` (copia en `proyecto/MANUAL-TECNICO.md`). El código para renderizar está
en `proyecto/` (ver `proyecto/README.md`). Si trabajas desde otro Claude u otra cuenta, empieza por
`16-usar-desde-otro-claude.md`.

Cuando Adnan dé una regla nueva o cambie una, escríbela aquí en el momento, con fecha. Nunca guardes tokens ni claves.

Cambios recientes:
- 2026-12-13: se permiten imágenes, ilustraciones, 3D y clips generados con IA (anula "material real primero" del
  2026-11-27); Sculta instalado para 3D (ver `10-montaje-y-render.md`); música solo si Adnan la da o aprueba;
  portadas sin su cara (2026-12-10; la plantilla `proyecto/tools/portada/` se usa sin la capa de la cara); TTS
  queda como legacy.
- 2026-12-13: nuevo ESTILO BASE "speedy" (copiado de @speedy_devv) en lugar del "firewall": `formatos/estilo-speedy.md`,
  `05-estilo-visual.md` sección 2, código `proyecto/src/speedy/`. Adnan eligió ritmo de speedy y mezcla según el tema (3D aparatos, 2D conceptos, imagen IA en el gancho). Después dejó la prueba C como estilo por defecto (imagen IA en el gancho + 3D sobre azul petróleo).
