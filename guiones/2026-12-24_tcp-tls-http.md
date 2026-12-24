# TCP, TLS y HTTP: el orden real (2026-12-24)

Traducción del reel de Instagram DengedCymAE (Adnan: "copia el guion y traduce a español, me da igual cuánto dure").
Estilo kodekloud, voz IA tranquila (Emilio). Datos revisados: Chrome usa HTTPS por defecto (443); la primera conexión
a un sitio suele ir por TCP (luego Chrome puede pasar a QUIC); TLS 1.3 intercambia claves sin enviarlas (ECDHE).

## Texto

Mucha gente sabe que TCP sirve para conectarte con el servidor, y que HTTP sirve para pedirle los datos.
Pero cuando pregunto cómo trabajan juntos TCP y HTTP, y en qué orden, casi todo el mundo se lía.
Vamos a dejarlo claro.
Abres Chrome y escribes google.com.
Aunque no escribas HTTP ni HTTPS, Chrome normalmente elige HTTPS, que usa el puerto 443.
Ahora el navegador necesita la dirección IP de Google antes de poder conectarse.
Así que primero mira si ya la conoce, y si no, hace una consulta DNS para conseguirla.
Con la IP en la mano, ya puede conectarse al servidor de Google.
Y para conectarse, lo normal en el navegador y en internet es TCP.
Así que vamos a seguir una conexión por TCP.
El navegador le manda al servidor de Google un paquetito llamado SYN.
Google responde con SYN-ACK, y el navegador contesta con ACK.
Esto es el saludo de tres pasos de TCP, el three-way handshake.
Pero, ¿qué hemos conseguido con esto?
Una conexión fiable.
Si algún paquete se pierde por el camino, TCP lo vuelve a enviar.
Y se asegura de que la aplicación que recibe tenga los bytes en el orden correcto.
Pero queda un problema gordo.
TCP, por sí solo, no cifra nada.
Así que antes de mandar nuestra petición HTTP, hay que proteger esta conexión.
Y para eso está TLS.
Mira lo que pasa.
En TLS, tu navegador manda un mensaje llamado Client Hello. Le dice a Google qué métodos de cifrado soporta, y le pasa parte de su información de clave pública.
Google responde con su propia información de clave pública y un certificado.
El navegador comprueba que el certificado es válido para google.com, y que lo firma una autoridad de confianza.
Con lo que se han intercambiado, los dos calculan las claves de cifrado, sin enviarlas nunca por la red.
Esto es el saludo de TLS, el TLS handshake.
Y es la primera parte de una petición HTTPS.
Ahora sí, vamos con la petición de verdad.
El navegador prepara una petición HTTP GET para Google.
Primero, TLS cifra esa petición con las claves que acaban de calcular.
Después, TCP coge esos bytes cifrados y los parte en trozos más pequeños.
TCP numera los bytes con números de secuencia, para que el servidor pueda volver a ponerlo todo en orden.
Luego, IP añade la dirección de origen y la de destino, y los routers van pasando esos paquetes hasta el servidor de Google.
Cuando los paquetes llegan, todo el proceso se repite al revés.
Pueden llegar desordenados, así que TCP vuelve a poner los bytes en orden.
Luego TLS descifra los datos, y por fin Google puede leer la petición GET que mandó tu navegador.
Entonces Google prepara una respuesta HTTP con el HTML de su página principal.
Esa respuesta vuelve a pasar por TLS, TCP e IP, y viaja de vuelta hasta tu navegador.
Así que recuerda: en una conexión HTTPS nueva sobre TCP, DNS encuentra la IP del servidor, TCP abre una conexión fiable, TLS la protege, y HTTP manda la petición.
Si conoces a alguien que está aprendiendo redes, mándaselo.
Sígueme en noticiasde.ia para no perderte más información útil.
