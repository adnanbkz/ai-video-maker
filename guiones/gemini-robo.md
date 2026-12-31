# gemini-robo · guion

Fecha: 2026-12-31. Estilo: Gotham hacker (regla fija para ciberseguridad), música Matryoshka a -20 dB desde el segundo 0. Sale de la idea del bot de Grok (PR 42).
El guion lo ha escrito Claude Opus 5.6 el 31-12-2026 y sustituye al del bot de Grok. Voz: IA (Emilio). Montaje nuevo con modelos 3D de Sketchfab.

## Guion final

Alguien ha entrado en Google y se ha llevado código de Gemini.
Fue en plena Navidad, entre el 24 y el 25 de diciembre.
¿Por dónde entró? Por un fallo con la credencial de un empleado.
Con ella llegó a un entorno de pruebas en la nube.
Y ahí copió código de dos modelos: Gemini 4 Hydrogen y Gemini 4 Carbon.
Vale, ¿y tus datos? Google dice que no hay señales de que los tocaran.
Pero su nota se calla una cosa: si también se llevaron los pesos.
Los pesos son el cerebro de la IA, todo lo que ha aprendido.
Y todavía no se sabe quién ha sido.
Si a Google se le cuelan por una cuenta, imagina en la tuya.
Activa la verificación en dos pasos y mándaselo a quien usa la misma contraseña para todo.
Sígueme en noticiasde.ia.

## Fuentes

- Nota oficial de Google, 29 dic 2026, «Unauthorized exfiltration from a testing environment» (captura en `proyecto/tools/reels/material_gemini-robo.mjs`): intrusión el 24 y 25 de diciembre en un entorno de pruebas aislado en la nube, a través de una vulnerabilidad con la credencial de un empleado; copias de código de Gemini 4 Hydrogen y Gemini 4 Carbon; sin señales de acceso a datos de clientes, usuarios o entrenamiento; trabajan con las fuerzas del orden.
- La nota no dice si se llevaron los pesos. El vídeo lo cuenta como algo que Google no aclara, no como un hecho.
- La verificación en dos pasos es el consejo del vídeo. No consta que la cuenta del empleado no la tuviera.

## Montaje

`proyecto/src/reels/gemini-robo`. Mezcla: `MATRYOSHKA=ruta.wav python3 tools/reels/mix_grok3.py gemini-robo`. Modelos de Sketchfab (CC-BY; iPhone con licencia Sketchfab Standard), no incluidos en el repo.
