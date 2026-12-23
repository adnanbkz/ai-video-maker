---
name: ia-trends-research
description: Investiga qué está petando en Instagram en el nicho de IA/tech en español (reels outlier, hooks, temas) y propone ideas de vídeo para noticiasde.ia.
---

# Investigación de tendencias de Instagram (IA / tech en español)

Adaptado de `instagram-research` del pack Head of Content de bradautomates (MIT,
github.com/bradautomates/head-of-content). Objetivo: decirle a Adnan qué está funcionando
AHORA en su nicho y convertirlo en ideas concretas de reel para noticiasde.ia.

Responde siempre en español de España, corto y directo.

## Archivos

Scripts y lista de cuentas en `/mnt/project-files/noticiasde-ia/tools/ig-research/`:
- `instagram-accounts.md`: cuentas a vigilar (tabla `| Username | Niche | Notes |`). Edítala si Adnan pide añadir o quitar cuentas.
- `fetch_instagram.py`: descarga reels/posts con Apify (necesita `APIFY_TOKEN`).
- `analyze_posts.py`: detecta outliers por engagement y saca hashtags/palabras clave (con stopwords en español).
- `analyze_videos.py`: analiza los vídeos top con Gemini (necesita `GEMINI_API_KEY`, opcional).

Guarda cada ejecución en `/mnt/project-files/noticiasde-ia/investigacion/<AAAA-MM-DD>/`.

## Elegir modo

Comprueba primero si hay claves: `env | grep -E 'APIFY_TOKEN|GEMINI_API_KEY' | sed 's/=.*/=set/'`.
Nunca escribas las claves en archivos del proyecto ni en la memoria.

### Modo A: con APIFY_TOKEN (datos reales de Instagram)

Apify cobra por uso (el plan gratis trae unos 5 $/mes). Avisa del coste si vas a pedir más de ~8 cuentas o más de 50 reels por cuenta.

```bash
pip install -q apify-client python-dotenv
T=/mnt/project-files/noticiasde-ia/tools/ig-research
RUN=/mnt/project-files/noticiasde-ia/investigacion/$(date +%Y-%m-%d) && mkdir -p "$RUN"
python3 $T/fetch_instagram.py -a $T/instagram-accounts.md --type reels --days 14 --limit 30 -o "$RUN/raw.json"
python3 $T/analyze_posts.py -i "$RUN/raw.json" -o "$RUN/outliers.json" --threshold 1.5
```

Análisis de vídeo de los 5 mejores:
- Si hay `GEMINI_API_KEY`: `pip install -q google-genai requests` y luego
  `python3 $T/analyze_videos.py -i "$RUN/outliers.json" -o "$RUN/video-analysis.json" -p instagram --max-videos 5`.
- Si no: usa la skill `watch` sobre la URL de cada uno de los 3 mejores reels, o como mínimo analiza el caption y la primera frase.

### Modo B: sin claves (investigación web)

Instagram no está conectado y no se puede scrapear directamente. Entonces:
1. Busca en la web (WebSearch, en español y en inglés) noticias de IA de los últimos 7 días: medios tech en español (Xataka, Hipertextual, Infobae Tecno, El País Tecnología), newsletters de IA y Wikipedia "2026 in artificial intelligence".
2. Busca los formatos de reel que están en tendencia este mes (blogs de tendencias de Instagram como Later, SocialBee o similares).
3. Puntúa cada noticia del 1 al 5 según su potencial para noticiasde.ia: miedo o sorpresa para el público general, relación con España/Latam, algo visual que se pueda dibujar, polémica sin ser partidista, y si nadie del nicho lo ha cubierto aún.
4. Deja claro en el informe que es una estimación a partir de la web, no datos de Instagram, y ofrece activar el Modo A con Apify.

## Entregable

Escribe `informe.md` en la carpeta de la ejecución con:
1. **Top 5 temas para hacer ya**: título del reel, por qué puede petar, hook de los primeros 2 segundos y fuente con enlace.
2. **Hooks que funcionan** (Modo A): fórmula replicable, frase de apertura y métricas de cada outlier.
3. **Formatos en tendencia** este mes y cómo encajan con el estilo elegido (speedy o kodekloud), siempre sin mascota.
4. **Hashtags y palabras clave** más repetidos.
5. **Qué evitar**: temas ya quemados en el nicho.

Comprueba en la memoria del proyecto y en `guiones/` qué temas ya se han hecho para no repetirlos.
En el chat, da solo el top 5 en una lista corta y adjunta el informe.

Para estimar si un borrador de reel ya hecho puede funcionar, existe `virality_predictor` en el conector de Higgsfield (gasta créditos; pregunta antes).
