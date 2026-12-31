# Montaje

Antes de montar, lee entera la [dirección de speedy](../estilos/speedy/direccion.md) y [lo común](../estilos/comun/README.md).

## Lo propio de snacksde.ia

- **Un solo objeto 3D grande para todo el vídeo**, que se abre o cambia y guarda dentro cada idea. En la beca es una
  maleta: dinero, currículums, la ONG por pisos y la etiqueta con la fecha.
- Fondo azul petróleo `#0A1A24` y acento **ámbar `#FFB547`**. Rojo y verde, solo para "mal" y "bien".
- La cámara no para. El rechazo y la trampa enfrían la luz; la solución la enciende.
- Subtítulos arriba, de pocas palabras, con la clave en caja de selección.
- Capturas reales dentro de una pantalla 3D, con la frase exacta marcada y el resto oscurecido.
- "Ilustración" abajo a la izquierda y `snacksde.ia` a la derecha. Al final, la etiqueta con el perfil y Seguir.
- **Sin efectos de sonido**, aunque la dirección de speedy los pida.

## Plantilla

`nuevo.sh <tema>` copia `plantilla/` a `proyecto/src/reels/<tema>/` y `proyecto/public/<tema>/`. Trae las escenas de la
beca: se cambian el objeto y las escenas, y se queda lo demás.

| Archivo | Qué se toca |
|---|---|
| `Reel.tsx` | `T`: las palabras que mandan. `SHOTS`: la cámara. `KEY`: las palabras con caja y su color. Y las escenas |
| `Maleta.tsx` | El objeto. Se sustituye por el del tema |
| `util.tsx` | Etiquetas, texturas y curvas. En `NAMES`, las imágenes que se cargan |
| `timing.json` | Lo escribe `voz.py`; no se toca a mano |

Si una palabra de `T` no está en la voz, el render para con "Palabra no encontrada".

## Revisar y renderizar

```bash
snacksde-ia/herramientas/hoja.sh <tema> 0 1.5 3 5 8   # fotogramas sueltos → proyecto/out/<tema>/hoja.png
snacksde-ia/herramientas/render.sh <tema>             # vídeo final → proyecto/out/<tema>/video.mp4
```

1. `hoja.sh` con un fotograma por escena, y otro en cada transición, hasta que no haya solapes ni texto cortado.
2. `render.sh`: tres tramos a la vez, entre 5 y 10 minutos en la nube.
3. Mosaico del vídeo entero con la [lista de revisión](../estilos/comun/README.md), y escucharlo con el vídeo delante.
