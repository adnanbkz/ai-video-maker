# 01 · El canal

## Qué es

**noticiasde.ia** es la cuenta de Adnan de reels verticales en español sobre **IA, software y ciberseguridad**
(subtítulo de marca: "IA · SOFTWARE · CIBERSEGURIDAD"). Objetivo: vídeos virales para crecer la cuenta.

- Público: gente de habla hispana (España) interesada en tecnología, no necesariamente experta. Todo tiene que
  entenderse sin saber de IA.
- Tono: directo, segunda persona, presente, como un amigo que te cuenta algo que flipa. Ritmo de speedy en pantalla (2026-12-13)
  (2026-12-07).
- Formato: 9:16, 1080×1920, 30 fps, 30–60 s normalmente (máximo 1:30).

## Redes

| Red | Cuenta |
|---|---|
| Instagram | `noticiasde.ia` (principal) |
| TikTok | `@noticiasde.ia` |
| YouTube | `@noticiasde_ia` |
| Web | noticiasdeia.netlify.app (repo `adnanbkz/noticiasde.ia`, Astro) |
| Ko-fi | ko-fi.com/adnanbk |

## Quién es Adnan (para la web y las bios)

Enfoque (2026-12-03): **IoT + IA + Datos**. Programa cobots de Universal Robots (URScript, PLC). **Nunca mencionar
soldadura.** Proyectos: MultiLayer, Touch Sensing, Matrix Replica, FinallyLoseWeight
(React/.NET/Postgres/Azure PWA) y la "fábrica de reels". Meta 2027: ingeniería informática → Cloud Engineer
(Azure/AWS) + IA. GitHub: github.com/adnanbkz · LinkedIn adnan-boukhzar-576b28200 · X @adnanboukhzar · ORCID 0009-0005-8703-029X.

## Web y artículos

- La web se centra en **él** (su historia, su foto, su trabajo); los artículos van en `/articulos`.
- Artículos "humanos y serios", sin emojis. **Nunca poner "escrito a mano, sin IA"** (hasta que él los escriba).
- Cada reel puede tener artículo: el guion menciona la web y la descripción lleva el enlace.
- Cada artículo muestra la **miniatura del vídeo** en la caja "El reel de este artículo" (enlace al reel de IG).
- Ocultar páginas sin terminar y artículos vacíos.
- **Créditos de Netlify:** plan gratis de 300/mes, cada deploy a producción (merge a main) ~15 créditos; a 0 la web se
  pausa. Agrupar cambios en pocos PRs grandes; no fusionar cada cambio pequeño.

## Branding

- Colores: negro + **turquesa `#14D3D6`** (color de la mascota). Miniaturas: degradado morado → ámbar.
- Tipografías: Montserrat 800/900 (miniaturas, titulares, subtítulos), Inter 800/900, JetBrains Mono.
- Banner: negro/turquesa con su foto recortada + mascota con capa, en 1500×500, 3000×1000 y YouTube 2048×1152 (texto
  dentro de la franja segura móvil x406–1642, y407–745). En el Mac: `noticiasde.ia.videos/2026-11-27_banner-noticiasde-ia/`
  y en "noticIAs Misc/banners/".
- Foto de Adnan: `public/redes/adnan.webp` en el repo de la web (terraza de noche, camisa negra). Recorte sin fondo
  hecho con rembg (birefnet-portrait).
- Avatar de perfil = la mascota sobre fondo pastel.
