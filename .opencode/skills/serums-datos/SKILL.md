---
name: SERUMS Datos
description: Agregar, importar o corregir preguntas del banco SERUMS/ENCAPS con anti-duplicado y sincronización de la app. Usar cuando se hable de nuevas preguntas, importar un examen, claves, duplicados, banco_registro o sync_index.
---

# SERUMS Datos — pipeline de preguntas

## Regla de oro

`serums_banco_data.js` es la **fuente única**. `index.html` solo tiene una copia embebida.
**Nunca** edites las preguntas directamente en `index.html`: se pisan en el próximo `sync_index.py`.

## Pipeline obligatorio

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP

# 1) Importar (valida y salta duplicados por huella SHA-1)
python tools/registro.py import tools\_import_<EXAM>.json

# 2) Re-embeker en la app (SIEMPRE después de importar)
python tools/sync_index.py

# 3) Verificar
python tools/registro.py stats
python tools/registro.py check
```

## Esquema del JSON de importación

```json
{
  "exam": "2024-II-II",
  "meta": {
    "origen": "oficial",
    "fuente": "MINSA - SERUMS 2024-II Medicina II",
    "anio": 2024,
    "verificado": "2026-11-30"
  },
  "preguntas": [
    {
      "n": 1,
      "stem": "Enunciado completo...",
      "opts": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "ans": { "letra": "B", "texto": "..." },
      "meta": { "area": "...", "tema": "...", "ref": "..." }
    }
  ]
}
```

## Validaciones

| Regla | Detalle |
|---|---|
| 4 opciones | Exactamente 4, con prefijo `"X. "` (letra + punto + espacio) |
| Clave | `ans.letra` debe existir en `opts` y `ans.texto` coincidir |
| Cantidad | Un examen oficial = 100 preguntas |
| Duplicados | `registro.py check` debe dar **0** |
| Vigencia | Solo exámenes **≥ 2024** (RN-02) |
| Origen | `oficial` (con clave MINSA) o `generada` (con `ref` a la norma) |

## Cómo se calcula el duplicado

`sha1(norm(stem))`: minúsculas, sin tildes, sin signos, espacios colapsados.
Si la huella ya existe en `banco_registro.json`, la pregunta **se salta**. Eso evita solape entre exámenes y entre oficiales/generadas.

## Etiquetas y orden de pestañas

`tools/sync_index.py` tiene:

- `LABELS`: etiqueta visible + subtítulo por examen.
- `ORDER`: orden cronológico de las pestañas.

Si agregas un examen nuevo, agrégalo a ambos antes de correr el script. Si no, aparece al final y con la clave como etiqueta.

## Extraer un examen oficial (examprazol)

```powershell
python tools/parse_examprazol.py "<url /rendir>" "tools\_prueba_X.json" "<EXAM_KEY>" "<fuente>" <anio>
# revisar: 100 preguntas, 4 opciones, letra válida
# convertir a tools\_import_X.json con "exam": "<EXAM_KEY>"
python tools/registro.py import tools\_import_X.json
python tools/sync_index.py
```

## Notas

- `serums_banco_data.js` empieza con un comentario `// ...` y sigue con `const EXAMES = {...}`. El loader toma del **primer `{` al último `}`**, así que no rompas esa forma.
- `.gitignore` ignora `tools/_prueba_*.json`, `tools/_import_*.json` y `tools/_gen_*.json`: son temporales, no se commitean.
- `banco_registro.json` no se edita a mano; lo mantiene `registro.py`.
- Los backups `*.bak-400.*` son locales y no se commitean.

## Checklist al cerrar

- [ ] `registro.py stats` muestra el total esperado y el examen nuevo con 100.
- [ ] `registro.py check` → 0 duplicados.
- [ ] `sync_index.py` corrió y `index.html` tiene el conteo nuevo.
- [ ] La app muestra la pestaña nueva con 100 tarjetas.
- [ ] Si es generada: cada pregunta tiene `meta.ref` a la norma.
