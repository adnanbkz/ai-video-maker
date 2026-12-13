# 09 · Miniaturas

Obligatorio desde 2026-10-27, sea cual sea el estilo del vídeo ("ASÍ ME ENCANTA"). 1080×1920 PNG (+ 1280×720 si va a
YouTube).

**Nunca la cara de Adnan** (2026-12-10: "deja de usar mi cara en las portadas pls"; anula la regla de portadas con cara
del 2026-12-08). Del reel DgklN2Cy71l sigue valiendo: 1 visual protagonista (objeto con flecha, split de años, gráfica
numerada, niveles) + 1–3 palabras con UNA en caja. Plantilla `tools/portada/` sin la capa de la cara.

- **Fondo:** degradado morado → ámbar (`PAL.dusk`); rojo (`PAL.alerta`) para hackeos/peligro; azul-turquesa
  (`PAL.ia`) para ciencia. Ciudad desenfocada con ventanas cálidas. **Nunca negro con rejilla.**
- Rayos de cómic y destellos desde el protagonista.
- **Objeto protagonista grande y con volumen** (degradados, contorno oscuro grueso, sombra en el suelo) en y≈850–1480.
  Real, generado o 3D. Dos objetos con flecha curva si es "A pasa a B". Logos o capturas en tarjetas inclinadas.
- **Mascota grande** (escala ≈0,4–0,45), boca abierta, gesto exagerado.
- **Titular pegatina** de 2–4 palabras en y≈330–820: Montserrat 900 mayúsculas, contorno grueso, sombra sólida; línea 1
  crema, línea 2 más grande turquesa (IA) o roja (peligro). Una pegatina roja y como mucho una estrella amarilla.
- Marca abajo.
- Prohibido: titular blanco plano, objetos pequeños y planos, miniaturas oscuras minimalistas.
- Formato Historia: la miniatura no destripa el final.

Kit: `src/kit/thumb.ts`. Ejemplo aprobado: `src/ps5/Thumb.tsx`.
