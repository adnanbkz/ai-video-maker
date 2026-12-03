# 06 · La mascota

## Aspecto

Nudo turquesa de seis bucles con cara, guantes blancos, piernas finas y zapatos crema, con:
- **Máscara de murciélago** (desde 2026-11-02): capucha `#1E2430` hasta debajo de los ojos, orejas puntiagudas,
  lentes blancas, boca sonriente al aire.
- **Capa de vigilante** (desde 2026-11-07): índigo con forro turquesa y borde festoneado.
- Emblema propio: nudo con alas. **Nada de Batman/DC**: ni nombre, ni logo.

Colores: contorno `#18222F`, turquesas `#14D3D6 #0BC5CE #35E5E4 #10CCD1 #26DADD #09B8CA`, crema `#FFF9E6`, boca `#4B2026`.

## Reglas

1. **Sale en todos los vídeos, explicando**: presenta, reacciona, explica y se despide en el "Sígueme". En la
   miniatura también. Excepción: formato Historia (sin mascota).
2. **Nunca en los primeros fotogramas**: entra por un lado cuando el gancho ya está en pantalla.
3. **Nunca deformarla, estirarla ni cambiarle colores o proporciones.** Se anima por partes (brazos, boca con la voz,
   rebote, giro del nudo).
4. **Nunca pixelarla** (2026-11-27: "si digo que quiero un vídeo pixelado, no me pixeles mi personaje, que se ve
   fatal"). En vídeos pixel art el mundo va pixelado y la mascota se dibuja a resolución completa encima.
5. En el lateral (formato laterales/Nemotron): abajo a un lado, cambia de lado en cada bloque, gesto distinto por frase,
   salta en las palabras golpe; desaparece en el móvil final.
6. Es el avatar del perfil: en el móvil final "Seguir" el avatar es la mascota sobre fondo pastel, nunca un círculo
   con "IA".

## Archivos y código

- 2D: `src/kit/mascota.ts` → `mascot()` con gestos (idle, wave, point, explain, cheer, shrug); capa por defecto.
- 3D: `src/kit/mascota3d.tsx` → `<Mascota3D />` (todavía sin capa).
- PNG/SVG: `public/mascota/` (sin capa todavía). PNG con capa y diseños: "noticIAs Misc/munecos/" en Drive y Mac.
- Copias antiguas: `backups/mascota_original_2026-11-02/`, `backups/mascota_sin_capa_2026-11-07/`.
