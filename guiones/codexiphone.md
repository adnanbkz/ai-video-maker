# codexiphone · guion

Fecha de la investigación: 2026-12-29.
Estilo: speedy.
El guion lo ha escrito Claude Opus 5.6 el 31-12-2026 y sustituye al del bot de Grok. Voz: IA (Emilio). Montaje nuevo con modelos 3D de Sketchfab.

## Ángulo

Theo dice que ya no hace falta un Mac. La ayuda oficial de OpenAI dice otra cosa: puedes probar la app en el navegador, y para instalarla sigue haciendo falta un Mac con Xcode. Se lo mandaría a quien quiera hacer una app de iPhone.

## Ganchos

1. Theo dice que ya no hace falta un Mac.
2. Puedes probar una app de iPhone desde el iPhone.
3. El enlace de Codex no instala la app.
4. Theo aún no ha probado la vista previa de OpenAI.
5. Para instalar la app, OpenAI sigue pidiendo un Mac.
6. Codex Cloud enseña la app. No la instala.
7. OpenAI deja probar la app. El Mac sigue haciendo falta.
8. Si quieres una app de iPhone, mira este límite.
9. La vista previa cabe en el móvil. La instalación no.
10. Theo habla del Mac. La ayuda oficial pide Xcode.

Elegido: el 1. Abre con la frase de Theo y deja el giro para la ayuda oficial.

## Versiones

### A · la frase de Theo y luego el límite

Theo dice que ya no hace falta un Mac.
OpenAI deja probar una app de iPhone desde el iPhone.
Él todavía no la ha probado.
Describes la app en Codex Cloud y aparece una vista previa.
Tocas los controles y le pides cambios.
En el móvil abres el enlace privado del chat.
Ese enlace no instala la app.
Para instalarla, la ayuda oficial pide un Mac con Xcode.
Sirve para iPhone y para iPad.
Android y Apple Watch quedan fuera.
Hace falta Codex Cloud en Plus, Pro o Business.
Mándaselo a quien quiera hacer una app de iPhone.
Sígueme en noticiasde.ia para no perderte más información útil.

Notas: gancho 5, bucle 4, concreción 5, utilidad 5, voz alta 4, CTA 4. 107 palabras.

### B · el límite primero

El enlace de Codex no instala tu app de iPhone.
Puedes probarla en el navegador, sin configurar Xcode.
Theo dice que ya no hace falta un Mac. Él todavía no la ha probado.
Describes la app en Codex Cloud y aparece una vista previa.
En el móvil abres el enlace privado del chat.
Para instalarla, la ayuda oficial pide un Mac con Xcode.
Sirve para iPhone y para iPad. Android y Apple Watch quedan fuera.
Mándaselo a quien quiera hacer una app de iPhone.
Sígueme en noticiasde.ia para no perderte más información útil.

Notas: gancho 4, bucle 4, concreción 5, utilidad 5, voz alta 4, CTA 4. Empieza por el límite y llega tarde al post de Theo.

### C · la demo primero

Describes la app y Codex te enseña una vista previa.
Puedes tocar los controles y pedir cambios desde el iPhone.
Theo dice que ya no hace falta un Mac.
Él todavía no la ha probado.
Ese enlace no instala la app.
Para instalarla, la ayuda oficial pide un Mac con Xcode.
Hace falta Codex Cloud en Plus, Pro o Business.
Mándaselo a quien quiera hacer una app de iPhone.
Sígueme en noticiasde.ia para no perderte más información útil.

Notas: gancho 4, bucle 4, concreción 4, utilidad 4, voz alta 4, CTA 4. El gancho no abre con el post nuevo de Theo.

Elegida: A.

## Guion final

Ya puedes probar tu app de iPhone sin tener un Mac.
OpenAI lo ha metido en Codex Cloud.
Describes tu app en el chat y aparece una vista previa.
Tocas los botones y pides cambios sobre la marcha.
Desde el móvil, abres el enlace privado y ahí la tienes.
Pero ese enlace no instala nada.
Para instalarla de verdad, sigues necesitando un Mac con Xcode.
Funciona para iPhone y para iPad.
Android y Apple Watch, de momento, se quedan fuera.
Y necesitas Codex Cloud con un plan Plus, Pro o Business.
Mándaselo a quien tenga una app en la cabeza.
Sígueme en noticiasde.ia.

Las versiones de arriba son las del bot, no se usan. El post de Theo ya no existe (comprobado el 31-12-2026), así que no se le cita.

## Fuentes

- Post de Theo, 28 dic 2026 23:45 UTC (el nitter marca 11:45 PM UTC): dice que no hace falta Mac, que funciona en la nube y que aún no lo ha probado. Solo es su comentario; no dice que lo haya probado. https://x.com/theo/status/2137696475215953931 . Releído el 29 dic en https://nitter.gq/theo/status/2137696475215953931 .
- Post de OpenAI Developers, 28 dic 2026 18:38:40 UTC, con vídeo: se puede construir y previsualizar una app de iPhone desde el iPhone, sin configurar Xcode. https://x.com/OpenAIDevs/status/2137619257206976604 . El vídeo se descargó y el reel usa fotogramas de esa demo.
- Respuesta de OpenAI Developers en ese hilo, capturada en el nitter: la vista previa vale para iPhone e iPad, y en Plus, Pro o Business se elige un entorno de nube y se empieza a construir. La misma disponibilidad de planes está en la ayuda oficial. Captura de https://nitter.gq/OpenAIDevs/status/2137619257206976604 .
- Ayuda oficial, Using Codex Cloud, sección Preview an iPhone or iPad app: con Codex Cloud en ChatGPT Plus, Pro o Business se puede probar una app de iPhone o iPad en el navegador sin configurar Xcode. Abrir el enlace no instala la app. Para construir, firmar e instalar la app nativa hace falta un Mac con Xcode. Android y Apple Watch no están soportados. https://help.openai.com/en/articles/20001545-using-codex-cloud
- Theo, 28 dic 2026 23:48 UTC, escribe «Wait they’re compiling SwiftUI to wasm to get around the tos???» y cita a @muvaff, que afirma que es SwiftUI compilado a WebAssembly. Ni el post de OpenAI ni la ayuda oficial lo confirman, así que no entra en el texto hablado. https://x.com/theo/status/2137697265825272095 . Releído en https://nitter.gq/theo/status/2137697265825272095 .

## Montaje

Estilo speedy, `proyecto/src/reels/codexiphone`. La demo de la pantalla son fotogramas del vídeo de OpenAI Developers. Mezcla: `tools/reels/mix_grok3.py codexiphone`. Modelos de Sketchfab (iPhone 18 Pro Max con licencia Sketchfab Standard, el resto CC-BY), no incluidos en el repo.
