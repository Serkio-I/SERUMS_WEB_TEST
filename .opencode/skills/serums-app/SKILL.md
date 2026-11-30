---
name: SERUMS App
description: Editar la app SERUMS/ENCAPS en index.html sin romper nada. Usar cuando la tarea toque la interfaz, botones, pestañas, modos Simulacro/Flash, estilos, resultados, persistencia de marcas o el deep-link a IA.
---

# SERUMS App — editar `index.html` con seguridad

## Objetivo

Cambiar la app (UI, lógica, modos) **de forma incremental**, sin romper el Modo Simulacro, el Modo Flash ni la persistencia.

## Mapa de `index.html`

| Zona | Ancla | Contenido |
|---|---|---|
| Estilos | `<style>` … `</style>` | Variables CSS (`--primary`, etc.), clases `.q-card`, `.chip`, `.flash-*` |
| Cabecera | `<header>` | Título, subtítulo, `#sourceInfo` |
| Selector de modo | `#modeSwitch` | Botones `.mode-btn[data-mode="simulacro|flash"]` |
| Modo Simulacro | `#viewSimulacro` | `#examFilter`, `#btnReset`, `#bankContent` |
| Modo Flash | `#viewFlash` | `#flashPhaseConfig`, `#flashPhaseExam`, `#flashPhaseDone` |
| Datos | `const EXAMES = {...}` | 500 preguntas embebidas (no editar a mano) |
| Etiquetas | `const EXAM_LABELS = {...}` | Nombre visible de cada examen |
| Lógica | resto del `<script>` | Simulacro + Flash |

## Funciones clave

### Simulacro
- `optText(q, letra)` → texto de una opción sin la letra.
- `deepUrl(q, picked)` → arma `https://chatgpt.com/?q=…` (RN-13).
- `getMarks()` / `saveMarks(m)` / `markKey(exam, n)` → `localStorage['serums_marks']`.
- `applyMark(card, q)` → repinta una tarjeta marcada al renderizar.
- `render()` → dibuja el banco según el chip activo.
- `desmarcarBank()` → borra marcas de la pestaña activa (no borra preguntas).
- Listeners: `#examFilter`, `#bankContent`, `#modeSwitch`.

### Flash
- Estado: `flash = { phase, n, exams, items, idx, picked, marks, status, startedAt, remainingMs, totalMs, finished }`.
- `flashKeys()`, `flashShuffle()`, `flashFmt()`.
- `flashSetPhase(ph)` → `config` / `exam` / `done`.
- `flashRenderExamChips()`, `flashRenderConfig()`.
- `flashStart()` → sortea N y arranca timer.
- `flashRenderExam()`, `flashEvaluateMark()`, `flashMark()`, `flashNext()`.
- `flashStartTimer()` / `flashStopTimer()` → 1 s; `FLASH_TIME_PER_Q_MS = 72 * 1000`.
- `flashFinish()` → puntaje + listas correctas/incorrectas.
- `flashExit()`, `flashResetAll()`.
- `#flashSaveImg` → PNG con Canvas (1080×1350).

## Dónde tocar cada cosa

| Quieres cambiar… | Toca… |
|---|---|
| Texto del botón Desmarcar | `#btnReset` en el HTML (y el texto "Desmarcar" en `README` si aplica) |
| Tiempo por pregunta | `FLASH_TIME_PER_Q_MS` (solo con confirmación: RN-08) |
| Puntaje o pantalla final | `flashFinish()` |
| Texto del deep-link a IA | `deepUrl()` (RN-13) |
| Colores / tipografía | variables `:root` y clases en `<style>` |
| Pestañas y etiquetas de examen | `tools/sync_index.py` (`LABELS`, `ORDER`) |
| Preguntas | `serums_banco_data.js` + `tools/` (skill `serums-datos`) |
| Comportamiento de "Desmarcar" | `desmarcarBank()` (RN-16) |

## Reglas de edición (obligatorias)

1. **Cambios incrementales.** No reescribas `index.html` completo.
2. **No toques la línea de datos** (`const EXAMES = …`): se actualiza con `tools/sync_index.py`.
3. **Sin frameworks, sin CDN, sin build.** HTML/CSS/JS puro.
4. **Mobile-first** (~360–480 px). Prueba en ancho de celular.
5. **No rompas** `localStorage['serums_marks']` ni el formato `{ "EXAM:N": { picked: "A" } }`.
6. **Textos en tuteo neutro peruano**, sin voseo.
7. Si agregas un modo nuevo: botón en `#modeSwitch`, sección propia, y lógica de `hidden` en el listener.
8. Después de editar: `node --check` del JS y prueba en navegador (skill `serums-verificar`).

## Trampas conocidas

- El chip de todas es `data-exam="todas"` (**con a**), no `"todos"`.
- `EXAMES` es `const` dentro del script: **no** está en `window`, no lo inspecciones con `window.EXAMES`.
- `render()` usa `.chip.active`; los chips de Flash usan `.chip.selected` (no mezclar).
- El listener de `#bankContent` y el de `#examFilter` pueden dispararse por delegación: usa `closest()`.
- `flash.marks` se indexa por **posición** (`idx`), no por `exam:n`.

## Checklist al cerrar

- [ ] `node --check` del JS extraído pasa.
- [ ] 500 tarjetas en "Todas"; 100 por examen.
- [ ] Marcar → resultado + respuesta + botón IA.
- [ ] Recargar → la marca persiste.
- [ ] "Desmarcar" en examen borra solo ese; en "Todas" borra todo.
- [ ] Flash: config → iniciar → responder → siguiente → resultados.
- [ ] Timer cuenta y termina a 0.
- [ ] Sin errores en consola.
