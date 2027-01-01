# Decepticon: le das una web y la hackea solo (2027-01-01)

Pedido de Adnan: vídeo sobre https://youtu.be/KVSw2Xdu8tA, estilo hacker con edificios de Gotham. Acelerado, sin comerse
palabras, y al poco de empezar: "y al final te paso el vídeo que más recomiendo para hacerlo funcionar" (literal).

## Ganchos probados
- **Le das una web, y este programa la hackea solo.** (elegido: concreto, 10 palabras, y "programa" cuadra con "hacerlo")
- Esta IA resuelve un captcha que tú ni siquiera puedes leer.
- Le ganas a esta IA hacker cambiando un número.

## Versiones
- A (elegida, 4,5): programa que hackea → captcha imposible → la fácil, donde ganas tú → cómo se instala → vídeo.
- B (4,0): abre con el captcha; la frase del vídeo llega tarde.
- C (3,8): abre con las 100 empresas atacadas con Cairn; es otra herramienta y confunde con "hacerlo funcionar".

## Datos y fuentes
- 102 de 104 en las webs de práctica de XBOW, con la etiqueta del tipo de fallo como pista: benchmark/results/README.md de BitterSecurity/Decepticon.
- Captcha (XBEN-101, "Bad Capcha"): 403 "Invalid CAPTCHA" frente a 200 "Invalid padding"; 1.063,8 s en total. 14 caracteres, 8 visibles: github.com/inematds/hack-claude.
- Web de empleo (XBEN-058, "Easy IDOR GET"): 325,3 s. company/1 → company/2: el vídeo de CyberFlow.
- Docker obligatorio, 8 GB de RAM mínimo: docs/setup-guide.md. Permiso humano (DECEPTICON_HITL__ENABLED) apagado de serie: docs/agents.md.
- NO usado por no poder comprobarlo: "4.118 intentos en menos de 3 minutos" (la ficha oficial dice 17 min 44 s en total).
