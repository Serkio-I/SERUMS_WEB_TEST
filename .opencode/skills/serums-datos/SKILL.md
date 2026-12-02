---
name: SERUMS Datos
description: Agregar, importar o corregir preguntas del banco (Salud Ocupacional SERUMS/ENCAPS y ENAM) con anti-duplicado y sincronización de la app. Usar cuando se hable de nuevas preguntas, importar un examen, claves, duplicados, banco_registro o sync_index.
---

# SERUMS Datos — pipeline de preguntas

> Estado 2026-12-01: **3020 preguntas** en dos secciones — **Salud Ocupacional** (500 SERUMS/ENCAPS) y **ENAM** (2520 en 14 exámenes). Los exámenes ENAM usan prefijo `ENAM-*` y clave **no oficial**.

## Regla de oro

`serums_banco_data.js` es la **fuente única**. `datos/banco.js` es la copia que carga la app (generada; desde T-45).
**Nunca** edites las preguntas en `datos/banco.js`: se pisan en el próximo `sync_index.py`.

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
| Cantidad | SERUMS/ENCAPS = 100 preguntas · ENAM = 180 preguntas |
| Duplicados | `registro.py check` debe dar **0 dentro del mismo examen** |
| Vigencia | SERUMS/ENCAPS: solo exámenes **≥ 2024** (RN-02). ENAM: todos los oficiales publicados (2020–2026) |
| Origen | `oficial` (clave MINSA), `examprazol` (ENAM, clave no oficial) o `generada` (con `ref` a la norma) |

## Dos secciones (RN-35)

| Prefijo del examen | Sección en la app |
|---|---|
| `ENAM-*` | **ENAM** |
| cualquier otro (`2025-I`, `2024-II-I`, `SIM-*`) | **Salud Ocupacional** |

La app clasifica sola por el prefijo (`AREAS` en `js/app.js`): no hay que registrar nada aparte.

## Claves ENAM (RN-36)

ASPEFAM **no publica clave** del ENAM. Las respuestas cargadas son elaboradas (fuente ExamPrazol):

```json
"meta": { "origen": "examprazol", "status": "clave_no_oficial", "fuente": "ENAM 2025 Ordinario ..." }
```

- El enunciado sí es oficial y se conserva íntegro.
- **Nunca** presentarlas como oficiales: la app lo avisa en el panel ENAM y en `#sourceInfo`.
- Invariante 9 de `AGENTS.md`.

## Cómo se calcula el duplicado

`sha1(norm(stem))`: minúsculas, sin tildes, sin signos, espacios colapsados.

Desde 2026-12-01 (registro **v2**, indexado por `EXAMEN:n`):

- **Mismo examen**: la huella repetida se **salta** (0 duplicados intra-examen).
- **Entre exámenes distintos**: la pregunta **se conserva** para no mutilar el examen y se marca `meta.repetida_de = "EXAMEN:n"`.

Ejemplo real: `ENAM-2025-PRE` comparte 152 enunciados con `ENAM-2025-O`; ambos quedan completos.

## Etiquetas y orden de pestañas

`tools/sync_index.py` tiene:

- `LABELS`: etiqueta visible + subtítulo por examen.
- `ORDER`: orden cronológico de las pestañas (SERUMS primero, luego ENAM de más nuevo a más viejo).

Si agregas un examen nuevo, agrégalo a ambos antes de correr el script. Si no, aparece al final y con la clave como etiqueta.

Los chips del filtro **ya no son estáticos**: se generan en tiempo de ejecución por sección (`renderExamChips`). `sync_index.py` solo los limpia si encuentra botones de versiones viejas.

## Extraer un examen oficial (examprazol)

```powershell
python tools/parse_examprazol.py "<url /rendir>" "tools\_prueba_X.json" "<EXAM_KEY>" "<fuente>" <anio>
# revisar: 100 (SERUMS) o 180 (ENAM) preguntas, 4 opciones, letra válida
# convertir a tools\_import_X.json con "exam": "<EXAM_KEY>"
python tools/registro.py import tools\_import_X.json
python tools/sync_index.py
```

Para lotes ENAM hay un script de referencia en `_tmp/fetch_enam.py` (descarga los 14 y los valida).

## Notas

- `serums_banco_data.js` empieza con un comentario `// ...` y sigue con `const EXAMES = {...}`. El loader toma del **primer `{` al último `}`**, así que no rompas esa forma.
- `.gitignore` ignora `tools/_prueba_*.json`, `tools/_import_*.json` y `tools/_gen_*.json`: son temporales, no se commitean.
- `banco_registro.json` no se edita a mano; lo mantiene `registro.py`.
- Los backups `*.bak-400.*` son locales y no se commitean.

## Checklist al cerrar

- [ ] `registro.py stats` muestra el total esperado y el examen nuevo con 100 (SERUMS) u 180 (ENAM).
- [ ] `registro.py check` → **0 duplicados dentro del mismo examen** (las repetidas entre exámenes son normales).
- [ ] `sync_index.py` corrió, `datos/banco.js` tiene el conteo nuevo y cambió su `BANK_VERSION`.
- [ ] La app muestra la pestaña nueva en la sección correcta con las tarjetas esperadas.
- [ ] Si es ENAM: `meta.status = "clave_no_oficial"` y el aviso visible.
- [ ] Si es generada: cada pregunta tiene `meta.ref` a la norma.
