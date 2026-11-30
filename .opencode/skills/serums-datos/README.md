# README — skill `serums-datos`

## Qué hace
Documenta el pipeline para agregar, importar o corregir preguntas: `registro.py import` → `sync_index.py` → `check`.

## Cuándo se activa
Cuando se habla de nuevas preguntas, importar un examen, claves, duplicados, `banco_registro.json` o sincronizar la app.

## Qué contiene
- Pipeline obligatorio y comandos exactos.
- Esquema del JSON de importación.
- Validaciones (4 opciones, clave válida, 100 por examen, 0 duplicados).
- Cómo funciona el anti-duplicado SHA-1.
- Etiquetas/orden de pestañas en `tools/sync_index.py`.

## Cómo editarlo
- Si cambia el esquema de datos, actualiza también `docs/01_ARQUITECTURA_Y_DATOS.md`.
- Si agregas un examen, actualiza `LABELS` y `ORDER` en `tools/sync_index.py`.
- No pongas aquí el detalle de la UI: eso vive en `serums-app`.

## Archivo principal
`SKILL.md`
