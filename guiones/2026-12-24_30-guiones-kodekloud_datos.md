# Datos comprobados y límites (mandan sobre temas.txt)
General: temas.txt son resúmenes de otro creador. Sirven para saber el tema. No traduzcas ni parafrasees: otro ejemplo, otros nombres, otro orden. Conceptos técnicos estándar, libres. Cifras: solo las de aquí, las que calcules tú bien o las de un ejemplo inventado que suene claramente a ejemplo ("imagina…").
1 FDE: sin cifras de sueldo. 
2 OpenAI, marzo 2025: castigar los "malos pensamientos" no quitó la trampa; el modelo aprendió a ocultar la intención. Recomiendan no castigar el razonamiento.
4 Opus 5.6: sale el 21-12-2026, mismo precio que Opus 5.5 (4 $ / 20 $ por millón de tokens de entrada/salida). FrontierCode 2.0: 57,6 % frente a 47,3 % de Opus 5.5. AutomationBench: del 27 % al 63 %. Notas de la propia Anthropic. Una prueba externa: la mitad de tiempo y 44 % menos de coste que Opus 5.5. No cites a Gemini ni "esfuerzo medio".
7 Autoescalado: la métrica buena es la cola de peticiones en espera, no la CPU ni el uso de GPU. Cifras solo como ejemplo.
8 Modelo de 30.000 millones de parámetros a 2 bytes = 60 GB. Decodificación especulativa: modelo pequeño propone, grande comprueba de una pasada; mismo resultado.
9 Ejemplo propio con recuento correcto (verifícalo nodo a nodo).
11 Tensor = partir cada capa; pipeline = repartir capas en cadena.
12 Copia + registro de cambios hasta un minuto antes, en un servidor aparte; copiar solo lo perdido.
13 AVL: diferencia máxima de 1 nivel. Árbol equilibrado con 1.000.000 de datos: unos 20 pasos; sin equilibrar, hasta 1.000.000.
15 10 millones de datos: árbol, unas 24 comparaciones; tabla hash, normalmente un salto (hay choques).
16 Amazon Textract extrae texto y campos; Amazon Comprehend detecta datos personales. Sin entrenar nada.
18 YA ESCRITO, no lo hagas.
19 METR, 20-11-2026: tareas verificables de hasta 27 horas de trabajo humano (con 50 % de acierto), duplicándose cada 3,6 meses aprox.; en marzo de 2025 era 1 hora. No menciones Riemann, Erdős ni porcentajes de Anthropic.
20 El DNS y el nombre de la web a menudo van sin cifrar aunque haya HTTPS.
21 Ergo: 1-12-2026, 1,1 billones de parámetros (billón español), pesos descargables, uso comercial permitido; quien lo venda como servicio alojado con más de 20 millones de ingresos necesita acuerdo. Prueba de la propia Amazon: 65,4 frente a 55,3 de GPT-5.5. Entre los abiertos le gana el chino Kimi K3.1 Pro. El porqué de regalarlo es interpretación: dilo como tal ("la jugada parece…": Amazon vive de alquilar servidores).
22 Septiembre 2026: Devin (agente de Cognition) ayudó a factorizar un número RSA de 260 cifras (récord anterior de 250, de 2020); 16 días después, otro de 270 cifras con ayuda de Claude. Las claves normales de hoy (RSA-2048) tienen 617 cifras y siguen lejísimos. Conclusión: no hay pánico.
23 "Guardar hoy, descifrar mañana". Sin fechas de ordenador cuántico.
24 196 cuadraditos = 14 × 14, "un modelo típico".
26 Según Anthropic (25-11-2026): tráfico ×1.800 desde principios de 2024; 70 % menos CPU por petición, 80 % menos memoria, empieza a responder un 20 % antes. Agentes de Claude escribieron la mayor parte.
27 70.000 millones de parámetros a 2 bytes = 140 GB.
29 "Cada pocos segundos" (los 4 s no están confirmados). Interpolación.
30 Docker Sandboxes: cada agente en una microVM con su propio núcleo y su propio motor de Docker. Fase experimental.
