# 16 · Hacer los mismos vídeos desde otro Claude (u otra cuenta)

Este repo tiene todo lo necesario: las reglas (README + archivos 01–15), las recetas de formatos, las skills de guion
y **el código para renderizar** en [proyecto/](proyecto/). Otro Claude solo necesita poder leer el repo y unas pocas
conexiones.

## 1. Lo que hace falta (una vez)

| Qué | Para qué | Cómo |
|---|---|---|
| **Acceso al repo** `adnanbkz/ai-video-maker` (privado) | Leer el manual y usar el código | Entrar en claude.ai con esa cuenta → [Conectar GitHub](https://claude.ai/connect-github) con **tu** cuenta de GitHub `adnanbkz` (o invitar a la otra cuenta de GitHub como colaboradora del repo). Instalar la app de Claude en el repo si lo pide |
| **Claude Code** (claude.ai/code, la app de escritorio o un proyecto con el repo añadido) | Ejecutar Remotion, ffmpeg y Python, y lanzar el subagente Haiku de los guiones | Crear una sesión o un proyecto con el repo `adnanbkz/ai-video-maker` |
| **Google Drive** (conector) | Subir miniatura y descripción a `VIDEOS/` | Ajustes → Conectores → Google Drive |
| **Tu Mac** con la app de escritorio de Claude y Google Drive para escritorio | Subir el **vídeo** a Drive (el conector desde la nube solo sube ~3 MB) y capturas que la nube no consigue | Conectar el Mac y dar acceso a `~/Library/CloudStorage` |
| **vidIQ** (conector) | Publicar como IG Trial, buscar tendencias | Ajustes → Conectores → vidIQ, con IG/TikTok/YouTube enlazados |
| ElevenLabs (opcional) | Solo si pides voz TTS | Conector ElevenLabs |

Las skills `guion-viral` y `video-explicativo` **no hace falta instalarlas**: están en [skills/](skills/) y el prompt
de arranque le dice a Claude que las lea de ahí. Si quieres tenerlas también como skills de la cuenta, súbelas en
Ajustes → Capacidades → Skills (cada una en una carpeta con su `SKILL.md`).

## 2. Prompt de arranque (pégalo tal cual al empezar)

```text
Vas a hacer reels para mi cuenta de Instagram noticiasde.ia. Todo el criterio y el código están en el repo
github.com/adnanbkz/ai-video-maker (rama main).

1. Lee el README.md entero y, antes de cada paso, el archivo de ese paso (03-guion, 04-voz-y-audio, 05-estilo-visual,
   08-formatos, 10-montaje-y-render, 11-entrega, 12-publicacion). Si dos reglas chocan, manda la más reciente.
2. El guion lo escribe SIEMPRE un subagente con model "haiku" (Claude Haiku 5.5) siguiendo skills/guion-viral.md y el
   pase humanize; tú revisas datos y me pasas solo el texto plano para grabar. Nunca "y es gratis", nunca "aquí viene
   lo bestia" ni "lo más curioso". Si te paso un reel de otro, es solo la fuente: guion 100 % original.
3. Para montar y renderizar usa la carpeta proyecto/ (lee proyecto/README.md: npm ci, prueba de humo, reel nuevo
   copiando src/ramb/). Estilo base speedy, prueba C por defecto (formatos/estilo-speedy.md): gancho con imagen IA
   que pasa a 3D, resto en 3D, ritmo de speedy (algo cambia cada 1-2,5 s, todo legible). Ciberseguridad = estilo Gotham hacker.
4. Mi voz siempre: te mandaré la grabación; límpiala con el pipeline gold standard y mándamela para aprobar antes de
   renderizar.
5. Entrega SOLO en mi Google Drive, carpeta VIDEOS/AAAA-MM-DD_slug/ (vídeo a máxima calidad, miniatura, descripción
   .md). Nunca en el Mac. Pega la descripción de IG y los tags de YouTube en el chat.
6. No publiques nada sin confirmarme antes exactamente qué y cómo (por defecto: IG Trial con graduación automática).
7. Si te doy una regla nueva, escríbela en el repo en el momento, con fecha (rama + PR), sin tokens ni claves.

Hoy quiero: <tema o enlace de la noticia>
```

## 3. Cómo va un reel (lo que verás)

1. Le das el tema o el enlace. Claude investiga, el subagente Haiku escribe el guion y te llega **solo el texto** para
   leer.
2. Grabas con el móvil y subes el audio al chat.
3. Te devuelve el audio limpio (`…_audio-para-aprobar-tu-voz.m4a`) y espera tu OK (o dile "hazlo de una").
4. Consigue el material visual (real o generado con IA), monta, revisa fotogramas y renderiza a máxima calidad.
5. Lo sube a Drive `VIDEOS/AAAA-MM-DD_slug/` y te pega descripción + tags.
6. Te pregunta cómo publicarlo (IG Trial auto por defecto) y solo publica con tu sí.

## 4. Límites que conviene saber

- Otro Claude **no ve** la carpeta del proyecto original (`/mnt/project-files/noticiasde-ia/`): ni los audios, ni los
  vídeos, ni las capturas de reels antiguos, ni la memoria del proyecto. Todo lo que importa de eso está resumido aquí.
  Los reels antiguos compilan en `proyecto/`, pero solo el de referencia (`ramb`) trae su material para renderizarse.
- Sin la app de escritorio conectada a tu Mac, el vídeo no puede llegar a Drive: Claude te lo adjunta en el chat y te
  dice claramente que **no** está en Drive todavía.
- Los modelos 3D (GLB) y el token de Sketchfab no están en el repo. Si un reel necesita 3D, hay que pasárselos.
- Si Claude no puede lanzar subagentes (chat normal, sin Claude Code), que te avise: la regla es que el guion lo
  escriba Haiku 5.5.
- Las mejoras de código que se hagan en el otro Claude se suben al repo por PR para que no se pierdan.
