# Guion: 7 comandos para investigar un servidor hackeado (2026-12-24)

Formato: reel vertical ~55 s, estilo Gotham hacker (ciberseguridad), voz de IA tranquila (más calmada que la de los
últimos reels, Emilio eleven_v4). Elección de estilo y voz: coordinador (Adnan no lo dijo; regla Gotham para ciberseguridad).
Fuente: reel IG Dd3zMhwoYoD (descripción en inglés, "7 Linux commands to investigate a compromised server"). Solo fuente:
gancho, estructura, frases y CTA propios.

Guion escrito por subagente Opus 5.5 (3 versiones, notas, pase de humanizar). Elegida A (5/5/5/5/4/5).

## Ganchos (elegido el 1)
1. Si te hackean el servidor, tu primer impulso borra las pruebas. ← elegido: habla de algo suyo, da la vuelta a un instinto, abre bucle.
2. El atacante cuenta con que reinicies el servidor.
3. Reiniciar un servidor hackeado es hacerle el trabajo al atacante.
4. El hacker borró su programa, pero sigue funcionando en tu servidor.
5. Tu ps te puede estar mintiendo ahora mismo.
(+7 más en el borrador del subagente)

## Cambios del hilo principal sobre el TEXTO FINAL del subagente
- "¿www-data con una IP rara…?" → "¿El usuario de la web hablando con una IP rara por el 4444?" (www-data no se puede leer en voz; sale escrito en pantalla).
- "un atacante root" → "un atacante con root".

## TEXTO FINAL (~157 palabras)
Ver `2026-12-24_servidor-hackeado_texto-para-grabar.txt`.

## Fuente de cada dato
Todos de la descripción del reel fuente, comprobados con documentación de Linux (man ss, proc(5), ld.so(8), getcap(8), dpkg(1)):
- No reiniciar: se pierden conexiones vivas, procesos y binarios borrados que siguen en memoria.
- `ss -tnp`: conexiones TCP con el proceso; shell de www-data a IP:4444 = reverse shell.
- `ls -l /proc/*/exe | grep deleted`; `cp /proc/PID/exe` recupera el binario.
- `/etc/ld.so.preload`: librerías forzadas en todos los procesos (rootkit de usuario); lo normal es que no exista; busybox estático lo ignora.
- `/proc/sys/kernel/tainted` ≠ 0: kernel modificado en marcha (LKM rootkit) **o** módulo propietario (p. ej. NVIDIA) → la voz lo dice.
- `find /root /home -name authorized_keys -ls`: puerta trasera sin usuario ni contraseña, sobrevive reinicios.
- `getcap -r /`: python3 con cap_setuid = root, no sale en `find -perm -4000`.
- `dpkg -V` / `rpm -Va`: checksums del paquete; sshd o pam_unix.so cambiados = troyano.
- Aviso: en un host rooteado las herramientas pueden mentir → triaje rápido, luego volcado de memoria y análisis offline.

## Escenas
Una por frase; salidas de ejemplo recreadas y etiquetadas EJEMPLO (IPs de documentación 203.0.113.x).
