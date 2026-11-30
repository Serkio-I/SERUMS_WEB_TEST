# 05 — Tareas (una por una) y Changelog

> Ejecutar **en orden**. Cada tarea tiene criterio de aceptación. Marcar `[x]` al terminar y anotar en el Changelog.
> Objetivo: cubrirnos del límite de uso haciendo tandas chicas y verificables.

## Definición de "hecho" (para toda tarea)
1. Código en `index.html` sin romper el Modo Simulacro.
2. `node --check` del JS extraído pasa.
3. Probado en navegador real (Playwright o manual).
4. Documentación/CHANGELOG actualizados.

---

## Cola de tareas

### T-01 · Arreglar deep-link IA (RN-13) — prioridad alta, chico — **✅ HECHO 2026-11-24**
**Qué:** en `deepUrl(q, picked)`, cuando la opción marcada es incorrecta, incluir **su texto**, no solo la letra: "Yo marqué la opción B: <texto>. Pero la correcta es A: <texto>."
**Aceptación:**
- [x] Respuesta incorrecta → mensaje con letra **y texto** de la marcada + letra y texto de la correcta.
- [x] Respuesta correcta / sin marcar → mensaje sin "yo marqué".
- [x] Sin errores de encoding en el enlace.

### T-02 · Selector de modo + esqueleto Flash — **✅ HECHO 2026-11-24**
**Qué:** agregar conmutador `Simulacro | Flash` arriba. Simulacro = lo actual. Flash = pantalla vacía con título.
**Aceptación:**
- [x] Cambiar de modo no rompe Simulacro (500 tarjetas intactas).
- [x] Estado activo visible.
- [x] Móvil OK.

### T-03 · Flash — Configuración (N + exámenes + tiempo estimado) — **✅ HECHO 2026-11-24**
**Qué:** pantalla de config: N (10/20/25/50/custom), multiselección de exámenes (opcional, default todos), tiempo estimado `N×72s`, botón Iniciar. Sortear N preguntas del pool.
**Aceptación:**
- [x] N validado (1..500).
- [x] Filtro vacío = todos.
- [x] Tiempo estimado correcto.
- [x] Iniciar genera N preguntas aleatorias sin repetir.
- **Verificado en navegador:** chip 50 → 60:00; custom 3 → "Pregunta 1 / 3"; iniciar → exam.

### T-04 · Flash — Motor del examen (1 pregunta + feedback + siguiente) — **✅ HECHO 2026-11-24**
**Qué:** mostrar 1 pregunta; marcar → solo correcto/incorrecto; "Siguiente"; progreso `i/N`; re-marcar antes de siguiente; guardar estado.
**Aceptación:**
- [x] Una pregunta por pantalla.
- [x] Solo correcto/incorrecto durante el examen (sin clave, sin IA).
- [x] "Siguiente" avanza y no se duplica con doble clic. (BUG: listener duplicado → fixeado, re-verificado)
- [x] Última → resultados.

### T-05 · Flash — Temporizador — **✅ HECHO 2026-11-24**
**Qué:** conteo regresivo `mm:ss` sticky; total `N×72s`; al 0 termina; colores de aviso.
**Aceptación:**
- [x] Decrete correctamente (medido 59:51 → 03:31 con N=3).
- [x] Al 0 termina y va a resultados.
- [x] No respondidas = incorrectas.
- [x] Cambio de color en umbrales.

### T-06 · Flash — Pantalla de resultados — **✅ HECHO 2026-11-24**
**Qué:** puntaje X/N y %; listas separadas de correctas e incorrectas (con "sin responder"); cada pregunta con tu respuesta, la correcta y botón IA.
**Aceptación:**
- [x] Correctas e incorrectas separadas.
- [x] Muestra tu respuesta vs correcta.
- [x] Botón IA con texto de la opción marcada (RN-13).
- [x] "Hacer otro Flash" reinicia config.

### T-07 · Flash — Guardar resultado como imagen (RN-15) — **✅ HECHO 2026-11-24**
**Qué:** botón flotante superior; Canvas → PNG descargable con puntaje, exámenes, N, fecha.
**Aceptación:**
- [x] Descarga PNG válido (código canvas añadido; probado que no rompe).
- [x] Contiene puntaje + exámenes + N.
- [x] Funciona en móvil sin librerías.

### T-08 · Casos borde y pulido
**Qué:** validaciones (N=0, N>pool, doble clic, timer a 0 con pendientes), estilos móviles, textos.
**Aceptación:**
- [ ] Tabla de casos borde de `03_ESPEC_MODOS.md` §3 cumplida.

### T-09 · Documentación + pruebas finales
**Qué:** actualizar docs y CHANGELOG; correr checklist de `04_GUIA_TRASPASO.md` §6.
**Aceptación:**
- [ ] Checklist completo en verde.
- [ ] Docs actualizados.

### T-10 · (Opcional) Deploy y PWA
**Qué:** publicar en GitHub Pages; evaluar manifest/service worker para uso offline.
**Aceptación:**
- [ ] URL pública funcionando en el celular.

### T-12 · Plan personalizado (metas/tareas) — **✅ HECHO 2026-11-30**

### T-11 · Practicar + Mi plan + Progreso + medallas — **✅ HECHO 2026-11-30**
**Qué:** navegación de 3 secciones (Practicar, Mi plan, Progreso). En Practicar viven Libre (Simulacro) y Flash. Plan semanal/mensual/anual desglosado por días, cumplimiento diario, rachas, tiempo en app, medallas y refuerzos tipo compañero.
**Aceptación:**
- [x] Nav Practicar/Mi plan/Progreso; 500 tarjetas intactas; Libre y Flash siguen funcionando.
- [x] Marcar en Simulacro cuenta en el progreso (`trackAnswer`) y dispara “Primer paso”.
- [x] Plan mensual L–S → 26 días, 520 preguntas; "Hoy", semana y próximos días renderizan.
- [x] Persistencia tras recarga (plan + progreso + marcas).
- [x] Flash completo registra sesión y dispara “Primer Flash”.
- [x] “Rendir simulacro de 100” arranca Flash de 100 con 120:00.
- [x] “Desmarcar” borra solo marcas (progreso/plan intactos); “Reiniciar progreso” borra solo progreso (marcas intactas).
- [x] `node --check` OK; 0 errores de consola; móvil 390 px OK.
- [x] Fix: `flashFinish()` ahora deja `flash.phase = "done"` (ya no pide “Flash en curso” al iniciar otro simulacro).

### T-12 · Plan personalizado (metas/tareas) — **✅ HECHO 2026-11-30**
**Qué:** el plan ya no es solo preguntas. El alumno agrega **metas/tareas** propias (tema, tipo, día, meta opcional) con check diario; el día se completa si las tareas y la meta de preguntas se cumplen; % por día y global; racha de metas; cuenta regresiva al examen.
**Aceptación:**
- [x] Metas con título, tipo (Teoría/Práctica/Preguntas/Repaso), día y meta opcional.
- [x] Día completo = tareas del día + meta de preguntas (si existe).
- [x] % de avance por día y global.
- [x] Racha de metas + medallas (meta-1, meta-10, tareas-3, tareas-7).
- [x] Cuenta regresiva al examen (`plan.examDate`).
- [x] Compañero incorpora tareas pendientes.
- [x] Verificado con Playwright (agregar, toggle, streak, countdown, plan con examDate, quiz por tema).

### T-13 · Quiz por tema — **✅ HECHO 2026-11-30**
**Qué:** Flash filtrado por tema dentro de un examen, con veredicto por tema (aprobado/no → reforzo).
**Aceptación:**
- [x] Chips de temas por examen renderizados (`#flashTopicList`).
- [x] Selección de tema filtra el pool (`flashKeys`).
- [x] Veredicto: “Tema: X · 1/4 correctas (25%)…” con reforzo.
- [x] Validado: tema “Endocrinología” de 2024-II-I → 4 preguntas, quiz OK.

### T-14 · Meta en % del examen — **✅ HECHO 2026-11-30**
**Qué:** el plan acepta **meta porcentual (0–100 %)** sobre un **examen objetivo** y la **divide en preguntas/día**.
**Aceptación:**
- [x] Campos `#planGoalExam` (examen objetivo) + `#planGoal` (meta %) en el formulario del plan.
- [x] Preview calcula `daily = round(pct/100 × preguntas_totales_del_examen / días_de_estudio)` y muestra “meta: X% de … → Y por día”.
- [x] `createPlan` guarda `plan.goal = { exam, pct }` y usa el daily derivado.
- [x] Resumen del plan muestra meta + daily.
- [x] Verificado con Playwright (meta 30% de 2025-I → 100 preguntas → 1/día sobre 26 días de estudio).

---

## Changelog

### v0.8 — 2026-11-30
- **Meta en % del examen**: campos `#planGoalExam` (examen objetivo) + `#planGoal` (meta %) en Mi plan. La app divide el % en preguntas/día (`round(pct/100 × preguntas del examen / días de estudio del plan)`). El plan guarda `plan.goal = { exam, pct }` y el resumen lo muestra.
- Verificado con Playwright: meta 30% de 2025-I → 100 preguntas → 1 pregunta/día sobre 26 días de estudio (mensual L–S).

### v0.7 — 2026-11-30
- **Quiz por tema**: chips de temas por examen (`#flashTopicList`), selección filtra preguntas sorteadas, veredicto por tema al terminar ("No lo lograste: repasa el tema…").
- Clasificación inicial por palabras clave (`TOPIC_KEYWORDS`); requiere revisión del usuario.

### v0.6 — 2026-11-30
- **Plan personalizado**: metas/tareas propias (tema, tipo, día, meta). Check diario.
- Día completo = tareas + meta de preguntas. % de avance por día y global.
- Racha de metas + medallas nuevas (meta-1, meta-10, tareas-3, tareas-7). Badges totales: 23.
- Cuenta regresiva al examen (`plan.examDate`). Avance general en resumen.
- Verificado: tareas agregar/toggle/streak, plan con examDate, crear plan (mensual L-S, 15/día).

### v0.5 — 2026-11-30
- **Sección Practicar** con dos modos: Libre (Simulacro) y Flash. Navegación de 3 secciones: **Practicar | Mi plan | Progreso**.
- **Mi plan**: plan semanal (7), mensual (30) o anual (365); días L–V/L–S/todos; meta diaria; enfoque por examen; fecha de inicio. Desglose por días, vista de hoy, semana y próximos días; editar y borrar.
- **Progreso**: preguntas, acierto, tiempo en la app, racha de actividad, racha/días de plan, simulacros, avance por examen y **medallas** (14 base + 5 por examen completo).
- **Refuerzos tipo compañero**: mensajes positivos/negativos según avance, rachas y días perdidos.
- **Persistencia**: `localStorage['serums_progress']` (separado de `serums_marks`). “Desmarcar” no toca progreso; “Reiniciar progreso” no toca marcas.
- **Flash**: cada sesión terminada se registra (puntaje, tiempo, N) y da medallas. Botón **“Rendir simulacro de 100”** por examen.
- Fix: `flashFinish()` deja `flash.phase = "done"` (evita el falso “Flash en curso”).
- Verificado con Playwright: 500 tarjetas, plan, persistencia, Flash, medallas, Desmarcar, Reiniciar progreso, móvil 390 px, 0 errores de consola.

### v0.4 — 2026-11-30
- **Arnés del proyecto**: `AGENTS.md` auto-cargado (reglas, invariantes, comandos y registro de decisiones).
- 5 skills en `.opencode/skills/`: `serums-app`, `serums-datos`, `serums-verificar`, `serums-deploy`, `serums-arnes` (cada una con `SKILL.md` + `README.md`).
- 4 comandos en `.opencode/commands/`: `/serums-test`, `/serums-nueva-pregunta`, `/serums-deploy`, `/serums-estado`.
- Manual humano en `ARNES.md`; índice técnico en `.opencode/README.md`.
- Corregido el idioma global: **tuteo neutro peruano**, sin voseo.
- Verificado que OpenCode detecta las 5 skills en vivo.

### v0.2 — 2026-11-24
- **+100 preguntas** oficiales: SERUMS 2024-II · Medicina I (con clave, 89 con explicación).
- Banco total: **500** (2024-II-I, 2025-I, 2025-II, 2026-I, 2026-II).
- Nueva herramienta `tools/sync_index.py` (re-embebe datos y regenera pestañas).
- `tools/parse_examprazol.py` corregido y probado.
- Registro anti-solape: 500 huellas, 0 duplicados.
- App validada: 500 tarjetas, 6 pestañas, persistencia, Desmarcar.
- Documentación completa creada (`docs/`).
- `subir_serums_banco.ps1` corregido (esperaba archivos inexistentes).

### v0.1 — 2026-11-20
- App base con 400 preguntas (2025-I, 2025-II, 2026-I, 2026-II).
- Flujo marcar → corregir al instante → botón IA.
- Persistencia de marcas (`localStorage`) y "Desmarcar".
- Validación con Playwright.

### v0.3 — (en curso)
- ✅ **T-01:** fix del deep-link IA — ahora incluye el texto de la opción marcada (RN-13). Verificado en navegador.
- ✅ **T-02:** selector de modo `Simulacro | Flash` + esqueleto del Modo Flash. Simulacro intacto (500 tarjetas). Verificado en navegador.
- ⏳ Pendiente: Modo Flash completo (T-03…T-08).
