# 2026-12-24 · Tu Echo Dot viejo contesta con Claude (echo-dot-assist)

Estilo kodekloud (elegido por Adnan para todos los nuevos). Voz IA Emilio (ZCh4e9eZSUf41K4cmCEL, eleven_v4, [calm]),
1,05× y pausas a 0,16 s → 46,5 s. Tiempos: Scribe de ElevenLabs sobre la propia toma, remapeados con pausas.py.
Fuente de la noticia: reel IG DhRL2ghhU4d (@lynxstudiosbcn, 22-12-2026), descargado con yt-dlp. Guion 100 % propio.
Sin música (no está en la nube).

## TEXTO FINAL

Ese Echo Dot que tienes en un cajón puede contestarte con Claude. Y sin hablar ni una vez con Amazon. Ana tiene un Echo
Dot de 2016. Le pregunta algo un poco raro y Alexa le suelta: «No te he entendido». Lo fácil sería meterle una skill con
Claude, pero su voz seguiría pasando por Amazon. El truco es un proyecto de GitHub que se llama echo-dot-assist. Se queda
con los micrófonos del Echo y con la palabra «Alexa», pero le quita Alexa. Ahora el altavoz habla con Home Assistant,
dentro de casa, y Home Assistant le pasa la pregunta a Claude. Ana dice «Alexa»… y contesta Claude. Eso sí: se desbloquea
desde un PC con Linux y puedes cargártelo, así que usa uno que no te importe perder. Mira debajo de tu Echo: si es un Dot
de 2016, como el de Ana, va por USB y sin abrirlo. Sígueme en noticiasde.ia para no perderte más información útil.

## Datos (README de github.com/Gamer92000/echo-dot-assist, 24-12-2026)

- Mantiene el procesado de micrófonos y el motor de palabra de activación de Amazon; quita el cliente de Alexa y pone
  `hassmic`, que Home Assistant ve como dispositivo ESPHome. Firewall: nunca habla con Amazon.
- Claude entra como agente de conversación de Home Assistant (integración de Anthropic), pagado por uso con la API.
- Echo Dot 2.ª gen (2016, RS03QR): micro-USB, sin soldar. Dot 3 (2018, D9N29T) y Echo 2: abrir la carcasa.
- Requisitos: PC con Linux nativo (no macOS, VM ni WSL) para el desbloqueo; puede brickear el Echo.
- Repo: MIT, 3,2k estrellas, 291 forks (captura del 24-12-2026, `public/echodot/github.png`).

## Escenas

Gancho (Echo grande, anillo cian → naranja, Amazon tachado) → caso de Ana (Ana → Echo → Alexa/Amazon, "No te he
entendido") → lo fácil (skill: Claude colgado de Amazon, "tu voz pasa por Amazon") → el truco (captura de GitHub; el Echo se
abre: micrófonos ✓, palabra ✓, asistente Alexa ✗; el hueco de Amazon pasa a Home Assistant, "tu casa"; todo verde) → el pero
(tarjeta ámbar: PC con Linux, riesgo) → resumen (selección en RS03QR, "Dot 2 → USB, sin abrirlo").
