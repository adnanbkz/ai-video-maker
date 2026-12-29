# snacksde.ia

Cómo se hacen los reels de **snacksde.ia**, la cuenta hermana de noticiasde.ia: noticias y datos de IA, tecnología y
trabajo que se entienden de un bocado. Español de España, 1080×1920, 30 fps.

**Aquí no se pregunta el estilo ni graba Adnan:** siempre es speedy con la voz de Laura (2026-12-29). Para lo que no
esté en esta carpeta vale el [manual general](../README.md); si algo choca, manda esta carpeta.

| Archivo | Qué es | Cuándo |
|---|---|---|
| [guion.md](guion.md) | Estructura, longitud y texto para la voz | Al escribir |
| [voz.md](voz.md) | Laura, ritmo, música y mezcla | Al generar el audio |
| [montaje.md](montaje.md) | Estilo speedy de esta cuenta, plantilla y render | Al montar |
| [entrega.md](entrega.md) | Archivos, descripción y publicación | Al acabar |
| `plantilla/` | Reel completo de ejemplo (beca de Anthropic, aprobado el 2026-12-29) | Se copia con `nuevo.sh` |
| `herramientas/` | Scripts de voz, revisión, render y portada | En cada paso |

## Reglas

1. **Voz de mujer, con entusiasmo y siempre rápida:** Laura López, de ElevenLabs (2026-12-29). Sustituye a Emilio.
2. **Estilo speedy** en todos los vídeos (2026-12-28).
3. **Solo voz y música suave.** Nada de efectos: ni barridos, ni pops, ni sonidos que se repitan (2026-12-22). En esto
   no se sigue la parte de sonido de speedy.
4. **Datos comprobados** en la fuente original y con fecha. Lo no confirmado se dice como rumor.
5. **Material real:** capturas de la web oficial con el dato marcado. Lo dibujado lleva "Ilustración".
6. **Fotograma 0 = el gancho**, y todo se ancla a las palabras de la voz, nunca a segundos a mano.
7. **Nada se publica sin que Adnan lo haya visto** y diga dónde va.
8. **Nunca claves, tokens ni datos de sus cuentas** en este repo: es público.

## Flujo

1. **Tema:** reciente, comprobable y útil. Lo que mejor funciona de trabajo: sueldos altos, qué no decirle al jefe,
   contraofertas, trucos de LinkedIn y derechos nuevos.
2. **[Guion](guion.md)** con sus fuentes.
3. **[Voz](voz.md)** en ElevenLabs → `nuevo.sh` → `voz.py`.
4. **[Montaje](montaje.md):** un objeto 3D para todo el vídeo → `hoja.sh` para revisar → `render.sh`.
5. **[Portada, descripción y entrega](entrega.md)** → Adnan lo ve → se publica.

## Puesta en marcha

Desde la raíz del repo. Hacen falta Node, Python 3 y ffmpeg.

```bash
(cd proyecto && npm ci)
pip install numpy pillow scipy faster-whisper    # scipy, solo para musica_suave.py
snacksde-ia/herramientas/nuevo.sh prueba
snacksde-ia/herramientas/hoja.sh prueba 0 3 8 14   # → proyecto/out/prueba/hoja.png
```

La canción y las tomas de voz no están en el repo: se guardan en los archivos del proyecto de Claude.

## Mantener esta carpeta

Regla nueva de Adnan → se escribe aquí en el momento, con fecha, y se borra la vieja.
