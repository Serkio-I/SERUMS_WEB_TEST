---
description: Verificar la app SERUMS de punta a punta (sintaxis, datos y navegador)
agent: build
---

Carga la skill `serums-verificar` y ejecuta el checklist completo sobre `C:\Users\sambrosio_hnc\MOCKUP`:

1. Extrae el JS de `index.html` y corre `node --check`.
2. Corre `python tools/registro.py stats` y `python tools/registro.py check` (esperado: 500 y 0 duplicados).
3. Sirve la app con `python -m http.server 8765 --bind 127.0.0.1`.
4. Prueba en navegador: 500 tarjetas en "Todas", 100 por examen, marcar → resultado, recarga con persistencia, "Desmarcar" por examen y en "Todas", los dos modos, timer de Flash y resultados.
5. Cierra el servidor y borra solo tus temporales.

Reporta en tabla: prueba | esperado | obtenido | OK. Si algo falla, di exactamente qué y no lo escondas.

Contexto extra del usuario (si hay): $ARGUMENTS
