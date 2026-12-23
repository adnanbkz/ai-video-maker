# Estilo sello visual (2026-12-14)

El envoltorio es **siempre el mismo**; solo cambia lo que se enseña. En 2 s se tiene que saber que es de noticiasde.ia.
**Para** noticias con pruebas: titulares, webs, documentos y cifras reales.

1. Lee [../comun/README.md](../comun/README.md).
2. Lee entera [direccion.md](direccion.md): composiciones, zoom, ritmo y cifras.
3. Monta con `kit/sello.tsx`. **Solo está en el Mac, sin subir:** en otro PC hay que copiarlo o rehacer las piezas.

La primera versión de app-ia-multas no gustó: capturas fijas unidas por cortes. La captura tiene que moverse hacia el dato.

## Piezas fijas

| Pieza | Regla |
|---|---|
| Fondo "casa" | Petróleo `#0d191b → #091315 → #060d0e`, luz turquesa suave abajo, capas desenfocadas, viñeta y grano (`feTurbulence`, 0,13, `overlay`). Nunca negro plano |
| Letra | **Helvetica Neue Condensed Bold** en todo. Solo existe en macOS: el render se hace en el Mac. Nunca Montserrat en su lugar |
| Color | Blanco + **turquesa `#14D3D6`** como único acento |
| Subtítulo | 1–3 palabras en minúscula (siglas aparte), 112 px, blanco con borde negro de 12 px, a la izquierda: x = 80, y = 1236 |
| Recuadro del dato | Borde turquesa de 6 px, radio 12, sobre la palabra que dice la voz. Único borde de color |
| Capturas | Sin sombra, borde ni brillo |
| Personaje | Ninguno (2026-12-23) |

En el Mac: medidas y ejemplos aprobados en `~/Documents/noticiasde.ia.videos/2026-12-12_sello-visual/sello.html`
(`?l=1|2|3`); reel completo en `src/appiamultas/AppIaMultasReel.tsx`.
