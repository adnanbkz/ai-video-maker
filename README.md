# Manual de noticiasde.ia

Reels verticales en español (España) sobre IA, software y ciberseguridad, para gente que no es experta.
1080×1920, 30 fps, 30–60 s (máximo 1:30). Si Adnan pide una duración, es aproximada.

## Carpetas

Cada una tiene su `README.md`. Lee solo la del paso en el que estés.

| Carpeta | Qué es | Cuándo |
|---|---|---|
| [estilos/](estilos/README.md) | speedy, kodekloud, sello, explicacion-2d y lo común a todos | Al elegir estilo y al montar |
| [guion/](guion/README.md) | Cómo se escribe el guion | Se le pasa entero al subagente Opus 5.6 |
| [produccion/material/](produccion/material/README.md) | 3D, capturas, logos, imágenes IA | Al buscar material |
| [produccion/portada/](produccion/portada/README.md) | Miniatura | Al acabar el vídeo |
| [produccion/entrega/](produccion/entrega/README.md) | Nombres y Drive | Al entregar |
| [produccion/publicacion/](produccion/publicacion/README.md) | Redes y web | Solo con su sí |
| [proyecto/](proyecto/README.md) | Código y comandos: voz, transcripción, mezcla, render | Al trabajar en el ordenador |
| [snacksde-ia/](snacksde-ia/README.md) | La cuenta hermana snacksde.ia: su flujo, su voz, su plantilla y sus herramientas | En los vídeos de snacksde.ia |

`herdr-video/` y `solitario/` son proyectos aparte.

## Reglas de oro

1. **Preguntar el estilo** antes de cada vídeo, salvo que ya lo haya dicho (2026-12-22).
2. **Su voz siempre.** TTS solo si él lo pide.
3. **El guion lo escribe Claude Opus 5.6** (`claude-opus-5-6`, subagente con model `opus`; 2026-12-27).
   A Adnan se le pasa solo el texto plano.
4. **Datos comprobados** en fuentes recientes. Lo no confirmado se dice como rumor. Un reel de otro es solo la fuente.
5. **Sin mascota ni personaje de marca** en vídeos, portadas ni web (2026-12-23).
6. **Material real o generado, sin engañar:** nada generado que finja ser una captura o foto real.
7. **Todo se ancla a la transcripción real**, nunca a los tiempos del guion. El fotograma 0 es el gancho.
8. **Sonido:** solo la música que Adnan da o aprueba (ahora "I Can Do Anything", bajita en todos) + SFX del banco.
9. **Audio aprobado antes de renderizar**, salvo "hazlo de una" / "no me pidas okey".
10. **Final:** termina diciendo "Sígueme en noticiasde.ia para no perderte más información útil" (2026-12-23), y ~1 s
    después de su última palabra, con un fundido corto. Se dice, pero sin enseñar el perfil ni un móvil de "Sígueme".
11. **3D bonito, nunca cajas.** Fotogramas de prueba antes del render largo.
12. **Que no se note hecho con IA** y **revisar fotograma a fotograma** ([lista](estilos/comun/README.md)).
13. **Entrega solo en Google Drive**, a máxima calidad. Descripción y tags, en el chat.
14. **Nunca publicar sin confirmar** qué y cómo. Un "ok" suelto no responde a una pregunta abierta.

**Pedir permiso para:** aprobar el audio, publicar, borrar, gastar créditos o mucho uso (decir el precio antes) y tocar
configuraciones. "Déjalo para la noche" = no gastar su uso de día.

## Flujo

1. **Estilo**, preguntado.
2. **Noticia:** la da Adnan o se buscan tendencias (Xataka, Infobae, webs oficiales, vidIQ). Reciente, verificable y, mejor,
   útil. Apuntar las fuentes.
3. **Guion** → revisar los datos → mandarle el texto plano.
4. **Adnan graba** (.m4a; suelen estar en `~/Downloads`, `New Recording N.m4a`).
5. **Limpiar la voz**, mandarle `…_audio-para-aprobar-tu-voz.m4a` y esperar su OK. Transcribir palabra a palabra.
6. **Guion de planos** con la `direccion.md` del estilo. Después, el material.
7. **Montar** en Remotion → voz, SFX y música.
8. **Render de revisión** → mosaicos → corregir → **render final**.
9. **Portada y descripción** → Drive → chat.
10. **Publicar**, solo con su sí.

Cada reel trabaja en `~/Documents/noticiasde.ia.videos/AAAA-MM-DD_<tema>/` y su código en `proyecto/src/reels/<tema>/`.

## Mantener este manual

- Regla nueva de Adnan → se escribe en el momento en el archivo que toque, con fecha, y se quita la vieja. Si dos
  chocan, manda la más reciente.
- Breve en todas partes, salvo `direccion.md`: ahí hace falta el detalle (2026-12-23).
- Carpeta nueva → con su `README.md` y su fila arriba. Nunca tokens ni claves.
- Desde otro Claude: acceso a `adnanbkz/ai-video-maker` y que empiece por `CLAUDE.md`.
