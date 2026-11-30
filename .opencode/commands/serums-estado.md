---
description: Resumir el estado del proyecto SERUMS y proponer la siguiente tarea
agent: build
---

Carga la skill `serums-arnes` solo si hay que actualizar el arnés; para el resumen, lee directamente.

Lee, en este orden:

1. `PLAN_MANANA.md`
2. `NOTES.md`
3. `docs/05_TAREAS_Y_CHANGELOG.md`
4. `git status` y `git log --oneline -5`

Devuelve:

- **Estado en 4 líneas**: preguntas en el banco, modos funcionando, último commit, pendientes.
- **Qué está sin terminar**: tareas T-xx abiertas y datos pendientes.
- **Siguiente paso recomendado**: uno solo, concreto y verificable.
- **Riesgos**: si hay cambios sin commitear o algo roto.

No re-preguntes decisiones ya tomadas en `AGENTS.md` §8. Contexto extra: $ARGUMENTS
