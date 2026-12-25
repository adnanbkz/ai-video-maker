# tools/

Se ejecutan desde `proyecto/`. Los pasos, en orden, están en [../README.md](../README.md).

| Qué | Archivos |
|---|---|
| Limpiar la voz | `tighten.py`, `voz/pausas.py`, `voz/unir_tomas.py`, `check_voz.py`; muchos guiones en una sola grabación: `voz/cortar_lote.py` |
| Transcripción y tiempos | `transcribe_local.py`, `from_transcript.py`; sin voz: `placeholder_timing.py`, `estimar_timing.py`, `align.py` |
| TTS (solo si lo pide) | `voz/pronunciar.py` + `voz/pronunciacion.json`: los términos en inglés se dicen en inglés |
| TTS local y gratis (solo si la pide) | `voz/tts_local.py`: usa el mismo diccionario, con fonética inglesa para lo inglés |
| Mezcla | `sfx_banco.py`, `dump_sfx.ts`, `reels/mix_plantilla.py` |
| Render con controles de voz | `voz/render_final.sh` |
| Portada | `portada/` ([cómo](../../produccion/portada/README.md)) |
| 3D por código | `sculta/` |
| Investigar cuentas | `ig-research/` |
| Comprobar copias de vídeo | `mdat_md5.py` |

`reels/` guarda los scripts de un solo vídeo. Lo que sirva para más de uno sube a esta carpeta.
