# t3feedback · guion

Fecha de la investigación: 2026-12-31, 04:00 (hora de Madrid).
Estilo: speedy.
El guion no lo escribió Claude Opus 5.6: esta pasada no gasta créditos. Este texto sigue `guion/README.md` y queda pendiente de que Adnan lo lea.

## Ángulo

Theo publica a las 03:01 (Madrid) que los agentes pueden enviar feedback al equipo de T3 Code desde T3 Code, y dice que hay que hacerlo más fácil de descubrir. Cita una captura donde un agente abre una tarjeta y dice que todavía no ha enviado nada. La documentación oficial dice que el modo por defecto es When I ask, que hay que revisar las redacciones antes de aprobar, y que Include the conversation añade hasta 16 KB de texto. Si la telemetría está apagada, el informe se queda en el equipo. La función no es nueva: el código público la tiene desde el 22 de noviembre de 2026. Se lo mandaría a quien usa T3 Code.

Este post es posterior al reel de Rauch sobre el aviso postcuántico. Lauren Tan tiene un post propio a las 03:19 (Madrid) con un prompt, sin una página oficial que lo compruebe. El post de Theo de las 03:14 dice «t3os is real» y enlaza una retransmisión que no se ha podido leer; t3os ya se contó y no hay un desarrollo nuevo comprobado. El post de swyx sobre Pangram no da una cifra.

## Ganchos

1. Theo cita una tarjeta de T3 Code.
2. Un agente abre un informe de feedback.
3. La tarjeta pregunta si enviarlo al equipo.
4. La documentación pone el ajuste en Mantenimiento.
5. Por defecto el modo es When I ask.
6. En ese modo revisas las redacciones antes de aprobar.
7. Incluir la conversación añade hasta 16 KB.
8. Si apagas la telemetría, el informe no sale.
9. Que cueste encontrarlo solo lo dice Theo.
10. La captura dice que todavía no se ha enviado.
11. El ajuste también tiene Off y Automatic.
12. Mándaselo a quien usa T3 Code.

Elegido: el 1. Abre con el post de Theo y la captura que cita, y deja la documentación como comprobación.

## Versiones

### A · el post, luego la documentación

Theo cita una tarjeta de T3 Code.
Un agente abre un informe de feedback.
La tarjeta pregunta si enviarlo al equipo.
La documentación pone el ajuste en Mantenimiento.
Por defecto el modo es When I ask.
En ese modo revisas las redacciones antes de aprobar.
Incluir la conversación añade hasta 16 KB.
Si apagas la telemetría, el informe no sale.
Que cueste encontrarlo solo lo dice Theo.
Mándaselo a quien usa T3 Code.
Sígueme en noticiasde.ia para no perderte más información útil.

### B · primero la documentación

La documentación de T3 Code describe el feedback de agentes.
Por defecto el modo es When I ask.
Theo cita una tarjeta de T3 Code.
Un agente abre un informe de feedback.
La tarjeta pregunta si enviarlo al equipo.
En ese modo revisas las redacciones antes de aprobar.
Incluir la conversación añade hasta 16 KB.
Si apagas la telemetría, el informe no sale.
Que cueste encontrarlo solo lo dice Theo.
Mándaselo a quien usa T3 Code.
Sígueme en noticiasde.ia para no perderte más información útil.

### C · primero la captura

Una captura enseña la tarjeta de feedback.
El agente dice que todavía no ha enviado nada.
Theo cita esa tarjeta y habla de T3 Code.
La documentación pone el ajuste en Mantenimiento.
Por defecto el modo es When I ask.
En ese modo revisas las redacciones antes de aprobar.
Incluir la conversación añade hasta 16 KB.
Si apagas la telemetría, el informe no sale.
Que cueste encontrarlo solo lo dice Theo.
Mándaselo a quien usa T3 Code.
Sígueme en noticiasde.ia para no perderte más información útil.

## Notas

| Versión | Gancho | Bucle | Concreción | Utilidad | Voz alta | CTA | Total |
|---|---|---|---|---|---|---|---|
| A | 5 | 4 | 5 | 5 | 4 | 5 | 28 |
| B | 4 | 4 | 5 | 5 | 4 | 5 | 27 |
| C | 4 | 4 | 5 | 5 | 4 | 5 | 27 |

Elegida: A. El gancho es el post de Theo, y la documentación paga el modo por defecto, la revisión y el límite de 16 KB.

## Guion

Theo cita una tarjeta de T3 Code.
Un agente abre un informe de feedback.
La tarjeta pregunta si enviarlo al equipo.
La documentación pone el ajuste en Mantenimiento.
Por defecto el modo es When I ask.
En ese modo revisas las redacciones antes de aprobar.
Incluir la conversación añade hasta 16 KB.
Si apagas la telemetría, el informe no sale.
Que cueste encontrarlo solo lo dice Theo.
Mándaselo a quien usa T3 Code.
Sígueme en noticiasde.ia para no perderte más información útil.

## Fuentes

- Post de Theo, 31 dic 2026, 02:01:25 GMT (03:01, hora de Madrid). Texto: «Agents can send feedback to the T3 Code team directly in T3 Code! Probably need to make this easier to discover tbh». Cita el post de @mostdef_not_m. https://x.com/theo/status/2138455453386588392
- Texto: https://api.fxtwitter.com/theo/status/2138455453386588392
- Post citado, 31 dic 2026, 01:52:30 GMT (02:52, hora de Madrid). El autor dice que configuraba T3 en una máquina nueva y que el prompt sugerido lo escribió en tono sarcástico. La captura muestra una tarjeta «Send this report to the T3 team?», la casilla «Include the conversation» apagada, los botones Send y Don't send, y la frase «It hasn't been sent yet.» https://x.com/mostdef_not_m/status/2138453211585679487
- Texto del post citado: https://api.fxtwitter.com/mostdef_not_m/status/2138453211585679487
- Captura: https://pbs.twimg.com/media/Ha1PPHdWoAExzN_.png
- Documentación oficial, consultada hacia las 04:05 (Madrid): https://t3.codes/docs/telemetry . Sección «Agent feedback»: «In Settings → Maintenance → Agent feedback, choose Off, When I ask (default) or Automatic. Review redactions before approving. Include the conversation adds up to 16 KB of text. Automatic reports omit conversation and free-form text but can include tool names, error codes, provider and model. Reports stay local when telemetry is Off.»
- La misma página dice que Off en Privacy & telemetry detiene el envío de agent feedback.
- Código público, consultado el 31 de diciembre: el informe pedido se muestra en una tarjeta y solo se guarda y se envía si el usuario elige Send. https://github.com/pingdotgg/t3code/blob/main/apps/server/src/feedback/FeedbackService.ts
- El primer commit de esa función es del 22 de noviembre de 2026: «feat: agents can report T3 Code problems when you turn feedback on».

## Qué está comprobado

- El post nuevo es de Theo y cita una captura de T3 Code.
- La captura muestra la tarjeta de envío y dice que el informe no se ha enviado.
- La documentación pone el ajuste en Settings → Maintenance → Agent feedback.
- El modo por defecto es When I ask.
- La documentación pide revisar las redacciones antes de aprobar.
- Include the conversation añade hasta 16 KB de texto.
- Con la telemetría apagada, los informes se quedan en local.

## Qué no se afirma

- No se dice que la función se haya lanzado hoy. El código público la tiene desde el 22 de noviembre de 2026.
- No se dice que el agente enviara el informe. La captura dice que no se ha enviado, y el código pide la aprobación del usuario cuando el informe se pide en el hilo.
- No se dice que el fallo de la tarjeta de emparejamiento sea cierto. Eso solo lo cuenta la captura.
- No se dice que Automatic envíe la conversación. La documentación dice que esos informes omiten la conversación y el texto libre.
- Que cueste descubrir la función solo lo dice Theo.

## Escenas

| Frase | Ancla | Qué se ve |
|---|---|---|
| Theo cita | Theo | Portátil con el post de Theo |
| Un agente abre | agente | La captura de la tarjeta |
| La tarjeta pregunta | tarjeta | El título de la tarjeta |
| La documentación pone | documentación | La página de telemetría |
| Por defecto | defecto | La frase del modo por defecto |
| En ese modo | revisas | La frase de revisar redacciones |
| Incluir la conversación | conversación | La frase de los 16 KB |
| Si apagas | telemetría | La frase de informes locales |
| Que cueste encontrarlo | encontrarlo | El post de Theo |
| Mándaselo | mandaselo | Portátil con la documentación |
| Sígueme | sigueme | Cierre |
