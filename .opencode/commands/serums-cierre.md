---
description: Cerrar el día dejando escrito dónde quedamos para que /serums-retomar lo recupere mañana
agent: build
---

Cierra la sesión como un empleado que deja el traspaso para mañana.

1. Revisa `git status -sb`, `git log --oneline -10`, `git log origin/main..HEAD --oneline` y lo conversado hoy.
2. Reescribe el bloque **⏸️ PUNTO DE RETOMA** al inicio de `PLAN_MANANA.md` (reemplázalo, no acumules) con:
   - **Fecha y estado**: commiteado / publicado (hash) / pruebas (n/n).
   - **Hecho hoy**: tareas T-xx en una línea.
   - **Pedidos de la usuaria aún no hechos**, con sus palabras resumidas.
   - **Pendientes en orden** (y de qué dependen: PDF, decisión, pago…).
   - **Aristas** posibles con la recomendada.
   - **Primera pregunta de mañana**.
3. Agrega a `NOTES.md` un bloque corto "Cierre del día (fecha)" arriba de los anteriores.
4. Si hubo instrucciones nuevas de la usuaria, regístralas en `AGENTS.md` §8 con fecha.
5. Commit con mensaje "Punto de retoma del cierre del dia". **No hagas push** salvo que ella lo pida.

Contexto extra: $ARGUMENTS
