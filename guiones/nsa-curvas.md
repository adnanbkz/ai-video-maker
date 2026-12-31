# nsa-curvas · guion

Fecha de la investigación: 2026-12-31.
Estilo: Gotham hacker 3D (regla de ciberseguridad), música Matryoshka a -20 dB.
Guion de Claude Opus 5.6. Voz: IA (Emilio, eleven_v4).

## Ángulo

No repite «Alerta roja» (aviso general de principios de diciembre): aquí se dan los nombres concretos y las fechas, y se aclara que el aviso no habla de curvas ya rotas.

## Guion final

Estados Unidos le ha puesto fecha de caducidad a parte del cifrado de internet.
El aviso es del 30 de diciembre y lo firman la NSA y otras cuatro agencias.
Señalan dos nombres: P-256 y Ed25519.
Suenan raro, pero los usas casi a diario.
El primero protege un montón de webs y tus passkeys.
El segundo, las claves con las que se entra a muchos servidores.
¿Y por qué ahora?
Porque los laboratorios de IA han descubierto matemáticas nuevas que ponen en riesgo parte del cifrado.
El calendario ya ha cambiado: dejan de recomendarse hoy mismo.
Y en 2028, prohibidos en sus normas.
Ojo, el aviso no dice que alguien los haya roto ya.
Y el relevo existe: se llama criptografía poscuántica.
Tú, ten el móvil y el navegador al día.
Mándaselo a quien lleve los servidores de tu empresa.
Sígueme en noticiasde.ia.

## Fuentes

- Declaración conjunta de ODNI, ONCD, NSA, CISA y NIST, 30 dic 2026: https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography
- Calendario del NIST: https://csrc.nist.gov/news/2026/accelerating-cryptographic-algorithm-transition . Curvas de menos de 384 bits, incluidas P-256 y Ed25519: desaconsejadas desde ya y no permitidas después del 31 dic 2027, salvo para verificar firmas y recuperar información ya protegida.
- El motivo que dan: «mathematical discoveries by US frontier SI labs». No dicen que alguien haya roto estas curvas.
- «Prohibidos en sus normas» se refiere a las normas del NIST, no a una ley para todo el mundo.

## Montaje

`proyecto/src/reels/nsa-curvas`, piezas comunes en `src/kit/escenas3d.tsx`. Ciudad de `kit/gotham3d.tsx`. Las dos curvas dibujadas tienen la forma real de cada familia (Weierstrass y Edwards), no están a escala. La pantalla del banco es inventada. Mezcla: `tools/reels/mix_grok3.py nsa-curvas`. Miniatura: `tools/portada/ejemplos/tanda2/nsa-curvas.json`. Modelos de Sketchfab, no incluidos en el repo.
