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
| Estilos | **`css/app.css`** (desde T-43; enlazado con `?v=APP_VERSION`) | Variables CSS (`--primary`, etc.), clases `.q-card`, `.chip`, `.flash-*`, `.app-nav*`, `.card`, `.badge*` |
| Cabecera | `<header>` | Título, subtítulo, `#sourceInfo` |
| Navegación | `#appNav` | `.app-nav-btn[data-view="practicar|plan|progreso"]` |
| Practicar | `#viewPracticar` | Envuelve `#todayStrip` + `#modeSwitch` + Simulacro + Flash |
| Selector de modo | `#modeSwitch` | Botones `.mode-btn[data-mode="simulacro|flash"]` |
| Práctica libre (ex "Simulacro"; id interno `simulacro`) | `#viewSimulacro` | `#examFilter`, `#btnReset`, `#bankContent` |
| Modo Flash | `#viewFlash` | `#flashPhaseConfig`, `#flashPhaseExam`, `#flashPhaseDone` |
| Mi plan | `#viewPlan` | `#planEmpty` (formulario), `#planActive` (resumen/hoy/semana/próximos) |
| Progreso | `#viewProgreso` | Stats, `#badgeGrid`, `#examProgress`, `#progressReset` |
| Toasts | `#toastHost` | Refuerzos y medallas |
| Datos | `datos/banco.js` (generado): `const EXAMES = {...}` | 500 preguntas embebidas (no editar a mano) |
| Etiquetas | `datos/banco.js`: `const EXAM_LABELS = {...}` + `BANK_VERSION` | Nombre visible de cada examen |
| Lógica | **`js/app.js`** (desde T-44; `<script src="js/app.js?v=…">` al final del body) | Práctica libre + Flash + Progreso/Plan |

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
- Estado: `flash = { phase, n, exams, topic, items, idx, picked, marks, status, startedAt, remainingMs, totalMs, finished }`.
- `flashKeys()` → sortea N; filtra por `flash.topic` si hay tema.
- `flashShuffle(arr)`, `flashFmt(ms)`.
- `flashSetPhase(ph)` → `config` / `exam` / `done`.
- `topicOf(exam, q)`, `topicGroups()` → agrupa por tema (palabras clave `TOPIC_KEYWORDS`).
- `flashRenderExamChips()`, `flashRenderTopics()`, `flashRenderConfig()`.
- `flashStart()` → sortea N y arranca timer (respeta tema).
- `flashRenderExam()`, `flashEvaluateMark()`, `flashMark()`, `flashNext()`.
- `flashStartTimer()` / `flashStopTimer()` → 1 s; `FLASH_TIME_PER_Q_MS = SEG_Q * 1000` (`SEG_Q` = `APP_CONFIG.reglas.segundosPorPregunta` = 50). Nunca escribas los segundos a mano: usa `SEG_Q` (JS) o `<span data-seg-q>` (HTML).
- `flashFinish()` → puntaje + listas + veredicto por tema (`#flashTopicNote`).
- `flashExit()`, `flashResetAll()`.
- `#flashSaveImg` → PNG con Canvas (1080×1350).

### Progreso y plan
- Clave: `localStorage['serums_progress']` (estructura: `{ version, plan, daily, sessions, badges, totals, best }`).
- `loadProgress()` / `saveProgress(p)` / `defaultProgress()`.
- `dayRec(p, date)` → registro diario `{ q, ok, sec, keys }`.
- `trackAnswer(exam, n, ok)` → suma 1 pregunta/día (`keys` evita doble conteo el mismo día), reevalúa medallas.
- `recordFlashSession(ok, n, exams, ms)` → guarda sesión Flash.
- `marksStats()` / `totalsFromDaily(p)` → conteos para progreso y avance por examen.
- `buildPlanDays(start, scope, daysPerWeek, daily, focus)`
- Meta en % (RN-29): `initPlanForm()` bindea `#planGoalExam` + `#planGoal`; `planPreview()` deriva `daily` de `goal.pct`; `createPlan()` guarda `plan.goal = { exam, pct }`. → días de estudio según horizonte y días permitidos.
- `planDay()`, `planDayDone()`, `planDaysDone()`, `planMissed()`, `planStreak()`, `activityStreak()`.
- `evaluateBadges(silent)` → 14 medallas base + 1 por examen completo; `showToast()`.
- `flushTime()` + `startTimeTracker()` → tiempo solo con pestaña visible (tick 10 s, vuelca cada 30 s).
- `renderPlan()`, `renderProgress()`, `renderTodayStrip()`, `switchView(view)`, `bindNav()`, `bindPlan()`, `bindProgress()`.
- `startSimulacroExam(exam)` → arranca Flash de 100 de un examen (botón en Progreso).
- `initApp()` reemplaza al antiguo `load → render()`.

### Certificación por tema, mascota y colores (T-15, RN-30…RN-33)
- `TOPIC_KEYWORDS[i] = { tema, icon, cert, kw, re }` → `re` = `\b(?:kw…)` (prefijo de palabra), calculada una vez.
- `certPools()` (conteo por tema, cacheado), `certTopics()` (temas con ≥ `CERT_MIN_POOL` = 5), `certInfo(tema)`, `certSize(tema)` (= min(20, pool)), `certPassMark(n)` (= ceil(0,75·n)), `certTopicFor(texto)`, `certEarned(p, tema)`.
- `offerCert(tema)` / `closeCertModal()` → modal `#certModal` (`#certYes`, `#certNo`, Esc, clic fuera).
- `startCertQuiz(tema)` → Flash con `flash.cert = { tema }`, `flash.topic = tema`, `flash.exams = []`.
- `recordCertAttempt(tema, ok, n)` → `serums_progress.certs[tema] = { attempts, bestOk, bestN, earnedAt }`; lo llama `flashFinish()` si `flash.cert`.
- `certBadges()` → 1 medalla `cert-<tema>` por tema certificable (entra en `allBadges()`).
- `addTask()` ofrece el modal; `taskRowHTML()` pinta `[data-cert]` o “Certificado”. Clic en `[data-cert]` → listener en `document` (fase de captura) dentro de `bindPlan()`.
- `pctLevel(pct)` → `lvl-low|lvl-mid|lvl-high|lvl-max`; `progressBarHTML(pct, style)`; clase `.pct` para el texto.
- `MASCOT_NAME = "Pacha"`, `MOODS` (`label` + `line`), `moodFor(p)`, `moodLine(p)`, `mascotSVG(mood)` (alpaca doctora en SVG inline, viewBox 120×120), `svgStar()`, `mascotHTML(p, size)` (`size = "sm"` → 40 px). Tamaños por CSS: `#todayStrip` 84 px (con `.bubble` + `.hero-stats`), `#companionAvatar` 120 px.
- Animación por clases dentro del SVG: `.mc-char` (cuerpo), `.mc-eyes` (parpadeo), `.mc-ear-l/-r`, `.mc-steth`, `.mc-shadow`, `.mc-tear`, `.mc-z`, `.mc-conf`, `.mc-spark`; estados con `.mascot.m-<estado>`. Usan `transform-box: fill-box`. No pongas `transform` CSS en elementos que ya tengan atributo `transform` (el confeti solo anima `opacity`).

### Tareas y metas (plan personalizado)
- `taskId()`, `tasksFor(p, date)`, `tasksDoneCount(p)`, `taskDayDone(p, date)`, `taskStreak(p)`, `dayComplete(p, date)`, `dayProgress(p, date)`, `overallProgress(p)`, `examCountdown(p)`.
- `addTask()` / `toggleTask(id)` / `deleteTask(id)` / `renderTasks()`.
- `taskRowHTML(t)`, `typeLabel(type)`, `escapeHtml(s)`, `bindTaskCheckboxes(scope)`.
- HTML: `#tasksCard`, `#taskTitle`, `#taskType`, `#taskDate`, `#taskAmount`, `#taskAdd`, `#taskList`, `#tasksSummary`, `#planExamCountdown`.

### Celular primero (T-39…T-41, RN-42…RN-45)
- **Marca fija**: el listener de `#bankContent` ignora opciones si `card._picked` (llama `lockedHint`); `.q-unmark` desmarca; `.q-next` → `goToNextCard`. En Flash: si `flash.marks[idx].answered` no cambia; `.flash-unmark` → `flashUnmark()`. Botones en `addResultActions(res)`.
- **Pager del banco**: `bankLayout()` (`serums_profile.bankLayout`, "pager" por defecto), `setBankLayout`, `pagerShow(i)`, `pagerStep(±1)`, `bankFirstPending(from)`, `openBankMap()`; `appendChunk()` delega al pager. Posición en `sessionStorage['serums_bank_pos']`. Hoja inferior genérica: `openSheet(html, onClick)` / `closeSheet()`.
- **Cabecera**: `#areaSwitch` vive dentro de `<header>` (sticky). `#areaPanel` solo se ve en ENAM (`.is-enam`, insignia `#noOficialBadge`).
- **Flash**: `#flashExamAll` + `#flashExamList` en `.flash-exam-row`; temas en `<details id="flashTopicsFold">`; CTA en `.flash-cta-bar` (sticky); `#flashExit` + `#flashNext` en `.flash-actionbar` (fija con `body.in-exam`, que oculta `#appNav`).
- **Progreso**: `#progTabs` + `[data-ptab-panel]` en cada tarjeta; `setProgTab(t)`. Si agregas una tarjeta, ponle `data-ptab-panel` o no se verá.
- **Consejos**: `HINTS = [[id, selector, html, condición]]`, `hintCycle()`, `showCoach()`, `closeCoach(markSeen)`; `serums_hints = { id: 1, off }`. Nunca durante `in-exam`.
- **Seguridad**: `sanitizeBackupValue()` en `restoreBackup`; CSP en `<meta>` (si algún día se agrega un recurso, revisa la CSP).

## Dónde tocar cada cosa

| Quieres cambiar… | Toca… |
|---|---|
| Texto del botón Desmarcar | `#btnReset` en el HTML (y el texto "Desmarcar" en `README` si aplica) |
| Tiempo por pregunta | `FLASH_TIME_PER_Q_MS` (solo con confirmación: RN-08) |
| Puntaje o pantalla final | `flashFinish()` |
| Texto del deep-link a IA | `deepUrl()` (RN-13) |
| Colores / tipografía | variables `:root` y clases en `css/app.css` |
| Pestañas y etiquetas de examen | `tools/sync_index.py` (`LABELS`, `ORDER`) |
| Preguntas | `serums_banco_data.js` + `tools/` (skill `serums-datos`) |
| Comportamiento de "Desmarcar" | `desmarcarBank()` (RN-16/RN-24) |
| Horas/días del plan | `planHorizon()`, `planAllowed()`, `buildPlanDays()` (RN-22) |
| Medallas | `baseBadges()` / `examBadges()` (RN-25) |
| Reglas del conteo diario | `trackAnswer()` (RN-23) |
| Meta en % del plan | `#planGoal` + `#planGoalExam` en `#viewPlan` (RN-29) |
| Medición de tiempo | `startTimeTracker()` / `flushTime()` (RN-26) |
| Temas, palabras clave, nombre de medalla por tema | `TOPIC_KEYWORDS` (RN-28/RN-30) |
| Mínimo para certificar / tamaño / % para aprobar | `CERT_MIN_POOL`, `CERT_MAX_Q`, `CERT_PASS_RATIO` (RN-30/31) |
| Caras/estados de la mascota | `MOODS` + `moodFor()` + CSS `.mascot.m-*` (RN-32) |
| Umbrales y colores del % | `pctLevel()` + CSS `.progress.lvl-*` / `.pct.lvl-*` (RN-33) |

## Reglas de edición (obligatorias)

1. **Cambios incrementales.** No reescribas `index.html` completo.
2. **Números ajustables y reglas van en `js/config.js` (`APP_CONFIG`)**, no sueltos en `js/app.js`. Las `reglas` (50 s por pregunta, certificación, repaso) solo cambian con confirmación de la usuaria.
3. **No toques `datos/banco.js`** (`EXAMES`, `EXAM_LABELS`, `BANK_VERSION`): lo genera `tools/sync_index.py`. Se carga **antes** de `js/app.js`.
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
- `flash` y otras `const` de nivel superior **sí** se pueden leer desde `page.evaluate` (binding global), pero **no** están en `window`. En cambio `EXAMES` no se expone así: no lo busques con `window.EXAMES`.
- El chip “Desmarcar” (`#btnReset`) también tiene clase `.chip` y vive dentro de `#examFilter`: al contar exámenes, exclúyelo (`data-exam` nulo).
- `#flashCustomN` define N personalizado; si lo cambias por JS, dispara `input` para actualizar el tiempo estimado.
- El timer del Flash solo repinta en el primer tick (1 s): tras iniciar, el texto puede quedar un instante con el valor anterior.
- `serums_progress` y `serums_marks` son **independientes**: no mezcles sus operaciones de borrado (RN-24). Las certificaciones van en `serums_progress.certs`.
- **CSS solo en `css/app.css` y JS solo en `js/app.js`** (0 `<style>` y 0 JS en línea en `index.html`). El CSS nuevo va al final de `css/app.css`; el JS nuevo, en `js/app.js` antes de `initApp()`. **Nada de `onclick=` ni `javascript:`**: la CSP (`script-src 'self'`) los bloquea; usa `addEventListener`. No pegues CSS ni otro `<script>` al final del archivo: así se rompió producción en `b0409e9` (CSS impreso como texto, “Unexpected token '<'”). El CSS nuevo va antes de `</style>`; el JS nuevo, dentro del único script, antes de `initApp()`.
- No “sobrescribas” funciones con `const orig = f; f = function…`: las funciones son declaraciones; edita la función original.
- El botón del modo Flash llama `flashResetAll()`: si arrancas un Flash por código (simulacro de 100, certificación), configura `flash` **después** de hacer clic en el botón.
- Al cambiar `TOPIC_KEYWORDS`, recuerda que cambian el quiz por tema, los temas certificables y el número de medallas.

## Checklist al cerrar

- [ ] `node --check js\app.js` y `js\config.js` pasan; `python tools/version.py` dice OK.
- [ ] 500 tarjetas en "Todas"; 100 por examen.
- [ ] Marcar → resultado + respuesta + botón IA.
- [ ] Recargar → la marca persiste.
- [ ] "Desmarcar" en examen borra solo ese; en "Todas" borra todo; **no** toca `serums_progress`.
- [ ] Flash: config → iniciar → responder → siguiente → resultados.
- [ ] Timer cuenta y termina a 0.
- [ ] Nav Practicar/Mi plan/Progreso cambia de vista sin romper el banco.
- [ ] Plan: crear (semanal/mensual/anual) → hoy/semana/próximos; recargar → persiste.
- [ ] Tareas: agregar → toggle → racha; borrar.
- [ ] Cuenta regresiva: plan con examDate → se muestra.
- [ ] Plan con meta % (RN-29): preview muestra meta y daily derivado; crear guarda `plan.goal`.
- [ ] Progreso: medallas, avance por examen y "Rendir simulacro de 100".
- [ ] "Reiniciar progreso" borra progreso y **no** las marcas.
- [ ] Certificación (RN-30/31): meta “Repasar Endocrinología” → modal → miniquiz solo del tema → aprobar da medalla; fallar suma intento.
- [ ] Mascota y colores (RN-32/33) visibles en Practicar, Mi plan y Progreso.
- [ ] `index.html` tiene 0 JS/CSS en línea, 1 `<script src="js/app.js?v=…">` y 1 `<link href="css/app.css?v=…">` con la misma versión.
- [ ] Sin errores en consola.
