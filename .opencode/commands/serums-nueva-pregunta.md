---
description: Importar preguntas nuevas al banco, sincronizar la app y verificar
agent: build
---

Carga la skill `serums-datos` y agrega preguntas al banco SERUMS.

Archivo o URL de origen: **$ARGUMENTS**

Pasos:

1. Si el argumento es un JSON de importación, valídalo contra el esquema de la skill (4 opciones con prefijo `"X. "`, `ans.letra` válida, `exam` y `meta`).
2. Si es una URL de examprazol, usa `tools/parse_examprazol.py` para extraer y revisa que traiga 100 preguntas, 4 opciones y letra válida.
3. Corre `python tools/registro.py import <archivo>`.
4. Corre **siempre** `python tools/sync_index.py`.
5. Verifica con `python tools/registro.py stats` y `python tools/registro.py check` (0 duplicados).
6. Prueba la app en navegador: la pestaña nueva debe mostrar sus 100 tarjetas.
7. Actualiza `docs/05_TAREAS_Y_CHANGELOG.md` y `NOTES.md` con el cambio.

Si falta el archivo o el argumento está vacío, pide el JSON y no inventes preguntas. No commitees `tools/_import_*.json` (está en `.gitignore`).
