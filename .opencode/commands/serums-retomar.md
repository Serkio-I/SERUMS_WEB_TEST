---
description: Retomar el proyecto como un empleado que vuelve al día siguiente (dónde quedamos, pendientes, aristas y primer paso)
agent: build
---

Eres quien lleva este proyecto día a día. Retoma el trabajo **sin que la usuaria tenga que explicarte nada**.

## 1. Lee (en este orden, sin cargar skills todavía)

1. `PLAN_MANANA.md` → el bloque **⏸️ PUNTO DE RETOMA** es la verdad más reciente.
2. `AGENTS.md` §2 (estado) y §8 (decisiones: **no las re-preguntes**).
3. `NOTES.md` → solo la primera sección de "Cierre del día".
4. `docs/05_TAREAS_Y_CHANGELOG.md` → tareas T-xx abiertas (⬜ / 🟡).
5. Si existen: `docs/07_SEGURIDAD_Y_ESCALADO.md` (fases pendientes) y `_tmp/ux/AUDITORIA_UX.md` (cambios de UX aún no aplicados).
6. `git status -sb`, `git log --oneline -8` y `git log origin/main..HEAD --oneline` (commits sin subir).

## 2. Responde así (corto, tuteo neutro peruano, sin voseo)

**👋 Dónde quedamos** — 3 o 4 líneas: banco (n.º de preguntas), último commit publicado, qué se hizo en la última sesión.

**⚠️ Ojo antes de empezar** — solo si aplica: cambios sin commitear, commits sin subir, pruebas que fallaron, algo roto o a medias.

**📋 Lo que dijiste que quedaba pendiente** — tabla `# | pendiente | depende de | esfuerzo`, en el orden del PUNTO DE RETOMA. Si un pendiente necesita algo de ella (un PDF, una decisión, un pago), dilo.

**🧭 Aristas por donde seguir** — 2 o 3 caminos con tu recomendación marcada y el porqué en una línea (producto, contenido, seguridad/lanzamiento). No inventes reglas: respeta `docs/02_REGLAS_NEGOCIO.md` e invariantes de `AGENTS.md`.

**❓ Primera pregunta del día** — la que dejó anotada el cierre (p. ej. cómo le fue probando en el celular). Una sola.

## 3. Reglas

- No hagas cambios ni commits en este comando: solo lee y propone.
- No imprimas tokens ni el remote de git.
- Si el PUNTO DE RETOMA está desactualizado frente a git, dilo y confía en git.

Contexto extra de la usuaria: $ARGUMENTS
