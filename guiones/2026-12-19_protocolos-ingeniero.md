# Protocolos que vas a elegir como ingeniero de software — 2026-12-19

Encargo de Adnan: "Video sobre protocolos de comunicacion que has de saber como ingeniero de software".
Guion: subagente Opus 5.5 con guion.md. Línea de "6 cosas si quieres ser ingeniero de software" (18-12), sin decir "parte 2".
No repite "5 protocolos de internet" (octubre: el viaje DNS→IP→TCP→TLS→HTTP). Aquí: qué protocolo eliges al construir y cuándo.

## Ángulo

- Qué gana el espectador: saber qué protocolo elegir para cada tipo de app (web, chat, backend, IoT, vídeo en directo) antes de
  que se lo pregunten en una entrevista o le toque decidirlo en su primer proyecto.
- Qué pierde si no: un chat que machaca al servidor preguntando cada segundo, una videollamada que se congela.
- A quién se lo manda: al amigo que está empezando a programar.
- Bucle: el gancho (videollamada que se pixela) solo se explica al final (UDP).
- Escalada: HTTP (lo que ya usa) → WebSocket → gRPC → MQTT → UDP (cierra el bucle).
- Descartados: SSH (no es de "cómo hablan tus programas", rompe la escalada), REST vs GraphQL (no son protocolos), TCP por
  separado (va implícito en el contraste con UDP), HTTP/3-QUIC (dato bonito pero alarga y lía al principiante).
- Nada de "en la uni..." ni anécdotas de Adnan.

## Ganchos (12)

1. Si solo sabes HTTP, tu chat va a ir a trompicones.
2. Tu app de chat no pregunta al servidor cada segundo. La tuya tampoco debería.
3. Tu videollamada se pixela a propósito. Y lo decidió un programador.
4. Cinco formas de que dos programas hablen, y cuándo usar cada una.
5. Si vas a ser ingeniero de software, elegir mal esto te hunde la app.
6. Antes de programar tu primera app, decide cómo van a hablar sus piezas.
7. Hay cinco protocolos que vas a usar sí o sí como ingeniero de software.
8. Tu termostato inteligente y tu chat no hablan el mismo idioma.
9. Si tu app pregunta al servidor cada segundo, lo estás haciendo mal.
10. Que tu videollamada se pixele es una decisión. Te digo quién la toma.
11. **ELEGIDO → Que tu videollamada se pixele en vez de congelarse no es un fallo.** (12 palabras, situación que todos han
    vivido, contradice lo que creen, abre bucle; no vale para otro creador porque solo se paga con UDP.)
12. Lo primero que te preguntan en una entrevista de backend no es código.  (descartado: no comprobable)

Pruebas: 4, 7 y 6 podrían abrir el vídeo de cualquiera; 5 promete sin concretar; 8 es cierto solo a medias. 11 gana.

## Conectores posibles (11)

"Pero…", "Por eso…", "¿Y un chat?", "¿Y la videollamada?", "Vale, pero ¿…?", "Fíjate en…", "Ahora te lo digo.",
"Así que…", "Y no es casualidad.", "Ahí entra…", "Pues no.".
**Elegidos:** "Pero… por eso" (HTTP sin estado → cookies), "¿Y un chat?" (problema → WebSocket) y "¿Y la videollamada?"
(vuelta al gancho). "Pues no." descartado: nadie cree de verdad lo contrario de nada aquí.

## Versión A — lista con situaciones y bucle del gancho (ENTREGADA)

Que tu videollamada se pixele en vez de congelarse no es un fallo. Alguien eligió ese protocolo, y como ingeniero de
software lo elegirás tú.
Primero, HTTP: pides algo y te responde. Pero no recuerda quién eres, por eso las webs usan cookies o tokens.
¿Y un chat? Si pregunta al servidor cada segundo, lo ahoga. Pues con WebSocket la conexión se queda abierta y el mensaje llega
solo.
Entre los servicios de tu backend, gRPC, de Google: mensajes binarios, más pequeños que un JSON.
Para sensores con poca batería y mala cobertura, MQTT: una cabecera mínima de dos bytes y un broker que reparte los datos.
¿Y la videollamada? Suele ir por UDP, que no reenvía lo que se pierde. Mejor un fotograma pixelado que una cara congelada.
Mándaselo a ese amigo que está empezando a programar.

137 palabras, ~45 s a ritmo speedy.

| Para el scroll | Bucle hasta el final | Concreción | Valor usable | Voz alta | CTA único |
|---|---|---|---|---|---|
| 5 | 5 | 4 | 4 | 4 | 5 |

Primera pasada: 148 palabras y "lo ahogas a peticiones" trababa (voz alta 3) → recortada y reescrita hasta lo de arriba.

## Versión B — quiz "¿qué usas si…?"

Como ingeniero de software te van a preguntar cómo hablan tus programas. Hay cinco respuestas.
¿Una web normal? HTTP: pides y responde, y no recuerda quién eres. ¿Un chat? WebSocket: conexión abierta en los dos
sentidos. ¿Tus microservicios? gRPC, binario y con contrato. ¿Mil sensores en una fábrica? MQTT y un broker.
¿Una videollamada? UDP: si algo se pierde, sigue adelante.
Mándaselo a quien esté preparando entrevistas.

| Para el scroll | Bucle | Concreción | Valor usable | Voz alta | CTA único |
|---|---|---|---|---|---|
| 3 | 2 | 3 | 4 | 3 | 5 |

Gancho genérico, sin bucle, telegráfico. Descartada.

## Versión C — historia en segunda persona

Abres un chat y el mensaje aparece sin recargar. Cuelgas y entras a una videollamada que se pixela un segundo. Por la
noche el termostato te avisa de que hace frío. Tres cosas, tres protocolos distintos, y como ingeniero de software te tocará
elegirlos… (WebSocket, UDP, MQTT; HTTP y gRPC quedan fuera) → "¿Cuál de los tres te sonaba?"

| Para el scroll | Bucle | Concreción | Valor usable | Voz alta | CTA único |
|---|---|---|---|---|---|
| 3 | 4 | 5 | 3 | 4 | 3 |

Arranque lento para 0–3 s y la pregunta no es binaria. Descartada.

## Fuentes de cada dato

- HTTP sin estado (cada petición se entiende sola): RFC 9110, HTTP Semantics (2022), sección 3.3 / intro.
- Cookies para mantener estado sobre HTTP: RFC 6265, HTTP State Management Mechanism.
- Polling vs conexión abierta; WebSocket nace como petición HTTP con Upgrade → 101 Switching Protocols, bidireccional:
  RFC 6455, The WebSocket Protocol (2011), secciones 1.1 y 4.
- gRPC: creado por Google, sobre HTTP/2 y Protocol Buffers: grpc.io/docs/what-is-grpc/introduction y grpc.io/about.
  Protobuf binario y más compacto que formatos de texto: protobuf.dev/overview ("smaller and faster"). Se dice "más pequeños
  que un JSON" sin cifra.
- MQTT: publicar/suscribirse con broker; cabecera fija de 2 bytes mínimo; pensado para dispositivos limitados y redes poco
  fiables o de bajo ancho de banda: OASIS MQTT v5.0 (2019), sección 2.1.1 (Fixed Header), y mqtt.org.
- UDP no garantiza entrega ni reenvía: RFC 768. Videollamadas: WebRTC transporta el medio con RTP/SRTP preferentemente sobre
  UDP (puede caer a TCP/TURN; por eso "suele ir") — RFC 8834/8835 y webrtc.org. "Mejor pixelado que congelado" es la
  consecuencia: no espera al paquete perdido y el códec sigue con lo que tiene.
- Sin marcas en el chat (WhatsApp usa su propio protocolo en la app; no se afirma nada de ninguna marca).

## Plan visual (una escena por frase, speedy: un objeto grande, cámara que no para, subtítulos arriba, mascota abajo)

1. "Que tu videollamada se pixele…" — fotograma 0: móvil 3D gigante con una videollamada cuya cara se rompe en píxeles
   grandes; cartel "¿FALLO?" tachado.
2. "Alguien eligió ese protocolo…" — mano/cursor 3D eligiendo entre 5 cables de colores enchufados a un servidor; zoom a la
   etiqueta "TÚ".
3. "Primero, HTTP: pides algo y te responde." — 2D: sobre "GET" sale del portátil y vuelve un sobre "200 OK".
4. "Pero no recuerda quién eres, por eso… cookies o tokens." — servidor 3D con cara de amnesia (signos de interrogación);
   entra una galleta 3D con un carné pegado.
5. "¿Y un chat? Si pregunta al servidor cada segundo, lo ahoga." — móvil disparando "¿hay mensajes?" en bucle; el servidor
   se hunde bajo burbujas (contador acelerado).
6. "Pues con WebSocket la conexión se queda abierta…" — tubo 3D brillante fijo entre móvil y servidor; la burbuja de mensaje
   viaja sola con "pop" al llegar. Rótulo "101 Switching Protocols" pequeño.
7. "Entre los servicios de tu backend, gRPC, de Google…" — cajas 3D (microservicios) unidas por raíles; un JSON grande
   se comprime en un bloque binario pequeño 0101 al pasar.
8. "Para sensores… MQTT…" — sensor/termómetro 3D con batería baja y una barra de cobertura; mensaje diminuto "2 bytes" va
   a un broker (centralita/cartero) que lo reparte a móvil, panel y robot.
9. "¿Y la videollamada? Suele ir por UDP…" — vuelve el móvil de la escena 1; paquetes cayendo al vacío y el resto sigue sin
   pararse.
10. "Mejor un fotograma pixelado que una cara congelada." — pantalla partida: izquierda cara pixelada que sigue hablando ✓,
    derecha cara congelada con rueda de carga ✗.
11. "Mándaselo a ese amigo…" — icono de avión de papel de Instagram volando hacia un avatar con portátil y "Hola mundo".

## Cambios de texto

(ninguno todavía)

> 2026-12-22: voz IA (Emilio, eleven_v4 con etiquetas, receta Graphify) por petición de Adnan; "Con WebSocket" pasó a "Pues con WebSocket" (la voz se comía el "Con").
