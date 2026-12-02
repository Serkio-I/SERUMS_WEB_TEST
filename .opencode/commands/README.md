# README — comandos del proyecto

Los comandos son atajos de un paso. Se ejecutan escribiendo `/` y el nombre.

| Comando | Qué hace | Skill que carga |
|---|---|---|
| `/serums-test` | Sintaxis + datos + navegador | `serums-verificar` |
| `/serums-nueva-pregunta` | Importa un JSON, sincroniza y verifica | `serums-datos` |
| `/serums-deploy` | Commit + push a GitHub Pages + verificación | `serums-deploy` |
| `/serums-estado` | Resume estado y propone la siguiente tarea | — |
| `/serums-retomar` | Retoma el día: dónde quedamos, pendientes, aristas, primera pregunta | — |
| `/serums-cierre` | Deja escrito el punto de retoma para mañana | — |

> Copia para **Claude Code** en `.claude/commands/` (mismo texto sin `agent: build`). Si cambias uno, cambia los dos.

## Formato de un comando

```md
---
description: Qué hace en una línea
agent: build
---

Instrucciones del prompt.

$ARGUMENTS
```

- El nombre del archivo es el nombre del comando.
- `$ARGUMENTS` recibe todo lo que se escribe después del comando.
- El cuerpo es el prompt que se envía.

## Cómo agregar uno

1. Crea `.opencode/commands/<nombre>.md` con el frontmatter de arriba.
2. Actualiza esta tabla y `.opencode/README.md`.
3. Prueba que aparece al escribir `/`.

## Reglas

- Sin secretos.
- Comandos cortos: delegan el detalle a una skill.
- Si un comando crece, conviértelo en skill y deja el comando como disparador.
