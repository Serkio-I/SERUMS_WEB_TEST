---
description: Verificar la app SERUMS de punta a punta (sintaxis, datos y navegador)
agent: build
---

Carga la skill `serums-verificar` y ejecuta el checklist completo sobre `C:\Users\sambrosio_hnc\MOCKUP`:

1. Corre `node --check js/app.js` y `node --check sw.js`.
2. Corre `python tools/registro.py stats` y `python tools/registro.py check` (esperado: 3389 y 0 duplicados dentro del mismo examen).
3. Sirve la app con `node tools/servidor_pruebas.js 8765` (no `python -m http.server`: cuelga con 4 MB).
4. Prueba en navegador: los scripts de `_tmp/pruebas/` listados en la skill, marcar → resultado, recarga con persistencia, "Desmarcar" por examen y en "Todas", los dos modos, timer de Flash y resultados.
5. Cierra el servidor y borra solo tus temporales.

Reporta en tabla: prueba | esperado | obtenido | OK. Si algo falla, di exactamente qué y no lo escondas.

Contexto extra del usuario (si hay): $ARGUMENTS
