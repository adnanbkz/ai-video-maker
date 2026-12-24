# Raspberry Pi Pico como llave de seguridad (2026-12-24)

Ref IG DhPiDywuMpK (solo fuente). Estilo speedy 3D, mundo Gotham de noche. Voz de IA Emilio (eleven_v4, [calm, relaxed, low-key, conversational]).

## Guion

Te roban la contraseña de Google y aun así no entran.
Basta una placa de cinco dólares.
Pero ojo, hay dos y una tiene trampa.
Una YubiKey, la llave USB que tocas para entrar, cuesta decenas de euros.
Con el firmware Pico FIDO, una Raspberry Pi Pico hace lo mismo.
Pulsas BOOTSEL al conectarla y arrastras un archivo.
Ya es tu llave.
La añades en Google o GitHub y, para entrar, la tocas.
Vale, pero ¿cuál compras?
Si te roban la de cuatro dólares, pueden sacarle las claves.
La Pico dos las guarda en una memoria que nadie puede leer.
Un dólar más.
Mándaselo a quien usa la misma contraseña para todo.
Sígueme en noticiasde.ia para no perderte más información útil.

## Datos comprobados
- pico-fido (github.com/polhenarejos/pico-fido): FIDO2/CTAP2, WebAuthn, U2F; se instala con BOOTSEL + pico_fido.uf2. AGPL-3.0.
- RP2040 sin hardware seguro: las claves se pueden volcar de la flash. RP2350: arranque seguro, clave maestra en OTP.
- Pico 4 $, Pico 2 desde 5 $ (raspberrypi.com).
