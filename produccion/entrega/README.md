# Entrega

En Drive, `VIDEOS/AAAA-MM-DD_<tema>/`. Nombres siempre `AAAA-MM-DD_<tema>_<qué-es>.<ext>`:

- `…_video-calidad-maxima.mp4`: el render final tal cual. Nada de previews ni versiones comprimidas.
- `…_miniatura.png`
- `…_descripcion.md`: descripción de Instagram con hashtags (y enlace al artículo si lo hay) y, aparte, `## Tags de
  YouTube` (una línea, separados por comas, sin `#`, 15–25).

**En el chat:** descripción y tags en un bloque de código, y de dónde salen las imágenes. Si el vídeo no se subió, decir
claramente que **no** está en Drive.

| Desde | Dónde |
|---|---|
| Mac | `~/Library/CloudStorage/GoogleDrive-<cuenta>/My Drive/VIDEOS/` (antes, `open -a "Google Drive"`) |
| Windows | `/g/Mi unidad/VIDEOS/` |
| Nube | El conector, pasando la ruta y el sha256 del archivo (2026-12-24: 3,2 MB sin problema). Con `disableConversionToGoogleType: true`, o convierte los PNG en documentos |

Comprobar la copia con `python3 tools/mdat_md5.py <mp4>` (desde `proyecto/`). El vídeo no se queda en el Mac; los fotogramas
renderizados ocupan GB: proponer borrarlos.
