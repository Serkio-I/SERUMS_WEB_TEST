# `.opencode/` — Arnés del proyecto SERUMS

> Índice técnico. El manual para la persona está en `../ARNES.md`.

## Skills (`.opencode/skills/<id>/SKILL.md`)

| ID | Se activa cuando… | Qué resuelve |
|---|---|---|
| `serums-app` | hay que tocar `index.html`, UI, botones, modos, estilos | mapa de la app y reglas de edición segura |
| `serums-datos` | hay que agregar, importar o corregir preguntas | pipeline `registro.py` + `sync_index.py` |
| `serums-verificar` | hay que probar que nada se rompió | checklist de sintaxis, datos y navegador |
| `serums-deploy` | hay que publicar o revisar GitHub Pages | repo, branch, push y verificación |
| `serums-arnes` | hay que cambiar el arnés o registrar instrucciones | cómo crear/editar skills y comandos |

Cada carpeta tiene un `README.md` corto con: qué hace, cuándo se activa, qué revisar y cómo editarlo.

## Comandos (`.opencode/commands/<nombre>.md`)

| Comando | Qué hace |
|---|---|
| `/serums-test` | Prueba completa: sintaxis + datos + navegador |
| `/serums-nueva-pregunta` | Importa un JSON de preguntas, sincroniza y verifica |
| `/serums-deploy` | Commit + push a GitHub Pages y verificación |
| `/serums-estado` | Resume el estado y propone la siguiente tarea |
| `/serums-retomar` | Retoma como un empleado: dónde quedamos, pendientes que dijo la usuaria, aristas y primera pregunta |
| `/serums-cierre` | Cierra el día: reescribe el PUNTO DE RETOMA, NOTES y §8; commit sin push |

## Reglas del arnés

1. Un `SKILL.md` por carpeta; el ID es el nombre de la carpeta.
2. La `description` del frontmatter es lo que hace que la IA encuentre la skill: debe nombrar las palabras que usaría la persona.
3. Los comandos usan `$ARGUMENTS` para el texto que se escribe después del comando.
4. Ningún archivo del arnés lleva tokens, claves ni datos personales.
5. Si cambias la estructura, actualiza `../ARNES.md` y este archivo.

## Cómo comprobar que se cargó

- Escribe `/` en OpenCode: deben aparecer los 4 comandos.
- Pregunta "¿qué skills del proyecto tienes?": deben salir los 5 IDs.
- Si algo falta: revisa que el archivo se llame `SKILL.md`, que tenga `description` y ejecuta `/reload`.
