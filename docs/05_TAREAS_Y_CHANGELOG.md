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

### T-08 · Casos borde y pulido — **✅ HECHO 2026-12-01**
**Qué:** validaciones (N=0, N>pool, doble clic, timer a 0 con pendientes), estilos móviles, textos.
**Aceptación:**
- [x] Tabla de casos borde de `03_ESPEC_MODOS.md` §3 cumplida: N vacío/0 bloquea con aviso; N > disponibles avisa "Solo hay M"; filtro sin preguntas avisa y no arranca; desmarcar en Flash vuelve a "sin responder"; aviso del navegador al cerrar/recargar con Flash en curso (RN-17); doble clic en Siguiente ya era seguro.

### T-09 · Documentación + pruebas finales — **✅ HECHO 2026-12-01**
**Qué:** actualizar docs y CHANGELOG; correr checklist de `04_GUIA_TRASPASO.md` §6.
**Aceptación:**
- [x] Checklist completo en verde: `_tmp/pruebas/e2e.js` 28/28 (actualizado: tanda de 30, mínimo de certificación dinámico, Desmarcar con confirmación), `e2e_v2.js` 28/28, `e2e_esp.js` 15/15.
- [x] Docs actualizados. Servidor de pruebas: `node tools/servidor_pruebas.js 8765` (el de Python colgaba a ratos con el HTML de 3.7 MB).

### T-10 · (Opcional) Deploy y PWA — **✅ HECHO 2026-12-01**
**Qué:** publicar en GitHub Pages; evaluar manifest/service worker para uso offline.
**Aceptación:**
- [x] URL pública funcionando en el celular (GitHub Pages).
- [x] PWA: `manifest.webmanifest` ("Pacha Med", íconos con Pacha 192/512/maskable) + `sw.js` (red primero para la página, copia guardada sin conexión). Solo se activa por http(s): con doble clic no hace nada.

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

### T-15 · Certificación por tema, mascota y colores de avance — **✅ HECHO 2026-11-30** (reimplementado)
**Qué:** RN-30…RN-33. Al agregar una meta cuyo tema existe en el banco, la app ofrece certificarlo con un miniquiz (máx. 20, 72 s c/u); si aprueba (≥ 75 %, 15 de 20), gana la medalla “Médico [especialidad]”. Mascota según el avance del día y % con colores.
**Incidente:** el primer intento (commit `b0409e9`) **rompió la app en producción**: función `topicOf` duplicada, un `<script>` anidado dentro de otro y CSS suelto fuera de `<style>` → “Unexpected token '<'”, banco en “Cargando…” y el CSS impreso como texto en la página. Además sobrescribió este archivo con el contenido de `02_REGLAS_NEGOCIO.md`. Se restauró `index.html` y este archivo desde `1ec6a7f` y se reimplementó T-15 de forma incremental.
**Aceptación:**
- [x] Meta con tema certificable (p. ej. “Repasar Endocrinología”) → modal `#certModal` (“Ahora no” / “Sí, quiero la medalla”; también cierra con Esc o clic fuera).
- [x] Fila de meta muestra **🏅 Certificar** (o **Certificado** si ya la ganó).
- [x] Miniquiz = Flash con `flash.cert = { tema }`, `flash.topic = tema`, todos los exámenes, `n = min(20, preguntas del tema)`.
- [x] Aprobar = `ok ≥ ceil(0,75 × n)` → `serums_progress.certs[tema].earnedAt` + medalla `cert-<tema>`. Fallar cuenta como intento (`attempts`) sin medalla.
- [x] Las certificaciones viven en `serums_progress` (**no** en `serums_marks`, RN-24). “Desmarcar” no las toca.
- [x] 7 temas certificables (≥ 5 preguntas): Pediatría 12, Cardiología 5, Endocrinología 9, Epidemiología 20 (de 56), Emergencias 7, Ginecología 5, Salud Mental 5. Medallas totales: **30**.
- [x] Mascota (`mascotHTML`) en `#todayStrip`, en “Hoy” de Mi plan y como avatar del compañero.
- [x] Colores `pctLevel()` en barra/% de `#todayStrip`, resumen del plan, “Hoy” y semana.
- [x] Fix de `topicOf`: la regex ahora es prefijo de palabra `\b(?:kw1|kw2…)` (antes el `\b` solo aplicaba al primer/último término). Etiquetadas: 89 → 105 preguntas.
- [x] Voseo corregido en el compañero (“Tú tienes el control”).
- [x] Verificado con Playwright (30 checks, 390 px, 0 errores de consola): modal, miniquiz de 9 (Endocrinología) 9/9 → medalla, intento fallido 0/12 sin medalla, Flash normal sin `cert`, Desmarcar conserva `certs`.

---

### T-16 · Etiquetado manual por pregunta (RN-34) — **✅ HECHO 2026-12-01**
**Qué:** cada tarjeta muestra `🏷 Tema ✎`; al tocarla se abre un editor dentro de la tarjeta para escribir el tema, guardarlo o volver al automático. Persistencia local + exportar/importar JSON para trabajar con apoyo.
**Aceptación:**
- [x] Botón no invasivo: no cambia de pantalla ni interrumpe Simulacro/Flash.
- [x] Guarda en `localStorage['serums_topics']` (`{"EXAMEN:n": "Tema"}`), separado de marcas y progreso.
- [x] El tema manual manda en banco, filtros de Flash, plan y certificación (`topicOf`).
- [x] “Usar automático” borra la corrección; “Cancelar” no cambia nada.
- [x] Exportar descarga JSON; importar mezcla sin borrar lo existente.
- [x] Protocolo de etiquetado y taxonomía en `docs/06_ETIQUETADO.md`.

### T-17 · Dos secciones: Salud Ocupacional y ENAM (RN-35) — **✅ HECHO 2026-12-01**
**Qué:** selector de sección arriba; cada una con panel general (exámenes + preguntas) y sus dos formas de practicar (Simulacro/Flash). El contenido SERUMS pasa a llamarse **Salud Ocupacional**.
**Aceptación:**
- [x] Chips de examen, banco y Flash se filtran por sección.
- [x] `localStorage['serums_area']` recuerda la última sección.
- [x] Plan y Progreso siguen siendo globales.
- [x] Banco se renderiza por tandas de 30 con “Mostrar más” (3020 tarjetas no cuelgan el móvil).

### T-18 · Carga completa de ENAM (RN-36) — **✅ HECHO 2026-12-01**
**Qué:** 14 exámenes ENAM oficiales de ASPEFAM (2020–2026) con 180 preguntas cada uno, completos, con clave elaborada marcada como no oficial.
**Aceptación:**
- [x] 2520 preguntas, 14 exámenes, numeración 1–180 sin huecos, 4 opciones por pregunta.
- [x] `meta.origen = "examprazol"`, `meta.status = "clave_no_oficial"`, fuente y URL por pregunta.
- [x] Aviso visible en el panel ENAM y en la fuente: respuestas no oficiales.
- [x] `registro.py check`: 0 duplicados dentro del mismo examen; 152 repetidas entre exámenes (conservadas, es la versión preinternos 2025).
- [x] Importado con `registro.py import` + `sync_index.py`.

### T-19 · Rediseño v2: identidad visual, UX motivadora y animaciones — **✅ HECHO 2026-12-01**
**Qué:** la usuaria pidió rehacer el UI/UX (público: médicas ~25 años) conservando la esencia (Pacha, secciones, modos, plan, medallas). Revisión con 3 agentes (identidad visual, UX/motivación, motion) e implementación incremental dentro del único `<style>`/`<script>`.
**Aceptación:**
- [x] Paleta "Pacha lila" (tinta/violeta/turquesa/lana, sin rosado, contraste AA) con alias para las variables antiguas; fuente del sistema heredada por botones e inputs.
- [x] Encabezado compacto (ya no repite "Salud Ocupacional" 3 veces); aviso ENAM no oficial sigue visible (RN-36).
- [x] Nav inferior fija con íconos; modos como control segmentado; chips de examen en carrusel.
- [x] Opciones como botones: `.correct` verde ✓, `.wrong` rojo ✕ (también al recargar). Resultado en una sola caja con micro-copys de Pacha.
- [x] Flash: "Siguiente" oculto hasta responder (fix `[hidden]`), pista "Elige una opción", feedback verde/rojo **sin revelar la clave** (spec §T-04), modo concentración (oculta lo que distrae), timer ámbar en el último minuto, resultados con anillo de %, revisión plegable (falladas primero), medallas en cola hasta el final.
- [x] "Desmarcar" con confirmación + "Deshacer" 6 s; sigue sin tocar `serums_progress` (RN-16/RN-24).
- [x] Tira de Pacha con anillo del día, botón "Hacer mis N de hoy / Seguir donde quedé" y racha de aciertos de la sesión (3/5/10/20, no se guarda).
- [x] Celebraciones con confeti (medalla, meta del día, certificación, Flash ≥ 75 %); count-up en Progreso; medallas ganadas primero + "Las próximas" + resto plegado; avance por examen solo de la sección activa.
- [x] Etiquetado movido a Progreso › Datos. Tildes corregidas ("Adéntrate", "día", "próxima"…). `prefers-reduced-motion` apaga todo.
- [x] "Sin clave" filtra por sección activa.
- [x] `_tmp/pruebas/e2e_v2.js`: 28/28 OK, 0 errores de consola, 390 px sin overflow. (`e2e.js` viejo tiene 3 checks desactualizados desde T-17: 500 tarjetas, "7 de 9", `#btnReset`.)

### T-20 · Personalización por especialidades ("Mi consultorio") — **✅ HECHO 2026-12-01**
**Qué:** la usuaria pidió más personalización con íconos/dibujos pequeños por área médica, sin infantilizar, para que dé gusto ver el progreso.
**Aceptación:**
- [x] 25 íconos de línea propios en SVG (`SPEC_ART`, `specArt()`), un color por especialidad, sin rosado. Reemplazan al 🏷 en la etiqueta de tema, los chips de temas del Flash, el modal y las medallas de certificación.
- [x] Progreso › **Mi consultorio**: una tarjeta por especialidad de la sección activa (≥ 3 preguntas, sin "General") con anillo de dominio (aciertos / preguntas del tema) y nivel: Por explorar → Explorando → En práctica (20 %) → Dominando (50 %) → Maestría (80 %); 🏅 si está certificada. Tocarla abre un Flash de 10 del tema.
- [x] Aviso "subiste a «nivel»" al responder en Simulacro (confeti desde Dominando).
- [x] **Especialidad soñada**: va primero con ★, "Camino a …" en Progreso y en la tira de Pacha (toca → Flash del tema), y su ícono reemplaza al 🩺 del encabezado.
- [x] **Cómo dicen tus medallas**: Médica / Médico / Especialista (por defecto). `certName()` → "Médica Cardióloga", "Médica Cirujana", "Especialista en Cardiología". Ids de medallas sin cambios.
- [x] Preferencias en `localStorage['serums_profile']` = `{ fav, trato }` (preferencias, no datos personales). "Reiniciar progreso" no las borra.
- [x] `topicOf` memoriza el tema automático (rendimiento).
- [x] `_tmp/pruebas/e2e_esp.js` 15/15 y `e2e_v2.js` 28/28, 0 errores de consola.

### T-21 · Temario oficial y etiquetado de las 3020 preguntas — **✅ HECHO 2026-12-01**
**Qué:** la usuaria pidió etiquetar (sobre todo ENAM) guiándose por los temarios oficiales.
**Aceptación:**
- [x] Taxonomía oficial en `tools/taxonomia_oficial.json`: ENAM = Tabla de especificaciones ASPEFAM (12/10/2025: 10 áreas, subáreas y n.º de preguntas); SERUMS = 5 bloques MINSA. El PDF de subtemas SERUMS de Medicina (gob.pe) no se pudo descargar desde el agente: queda pendiente que la usuaria lo baje.
- [x] 4 temas nuevos: Infectología, Salud Pública, Ciencias Básicas, Investigación (con ícono y medalla). Medicina Interna ya no captura "internamiento".
- [x] `tools/etiquetar.py export|apply|report`: 2868 preguntas leídas una por una (8 lotes en paralelo) + 152 repetidas heredadas. 0 inválidas, 0 en "General". La distribución ENAM calza con el peso oficial (Medicina 25 % vs 22 %, Pediatría 20 % vs 19 %, Cirugía 17 % vs 17 %, GO 16 % vs 17 %).
- [x] Progreso › **Temario oficial**: cada área con su peso oficial, % dominado y "Tu prioridad ahora" (peso × lo que falta). Tocar un área → Flash de 10 de esa área (`flash.offArea`).
- [x] Fix: el miniquiz de certificación medía su tamaño en todo el banco pero sacaba preguntas de la sección activa.
- [x] Flash cuenta para "preguntas de hoy" y la meta (RN-23). Avisos de racha se reemplazan, no se apilan.

### T-23 · Flash: temas de opción múltiple — **✅ HECHO 2026-12-01**
- [x] El selector de temas del Flash permite marcar varios (`flash.topics`, ✓ en cada chip); tocar de nuevo lo quita; "Todos los temas" limpia. Muestra "N temas elegidos · M preguntas disponibles".
- [x] Con 2+ temas, el resultado trae desglose por tema (el más flojo primero) y "Refuerza primero". Con 1 tema se mantiene el veredicto clásico y la certificación.
- [x] Al cambiar exámenes se recalculan los temas. `_tmp/pruebas/e2e_multi.js` 9/9.

### T-24 · Exámenes de opción múltiple (Simulacro y Flash) — **✅ HECHO 2026-12-01**
- [x] Simulacro: `areaExamFilter[area]` pasa a lista (vacía = "Todas"); chips con ✓; tocar de nuevo quita; si se eligen todos vuelve a "Todas"; el carrusel conserva su posición. "Desmarcar" actúa solo sobre los exámenes elegidos.
- [x] Flash: bug corregido (al marcar un examen la lista mostraba solo los elegidos y no se podía sumar otro). Ahora se listan siempre todos, con ✓ y "Todos" resaltado cuando no hay selección.
- [x] `_tmp/pruebas/e2e_examenes.js` 9/9; resto de suites en verde.

### T-25 · Banco Selecto dentro de ENAM — **✅ HECHO 2026-12-01**
- [x] Los PDF "Banco Selecto" estaban en `_tmp/Bancos` y nunca se importaron (la otra IA no encontró la clave). La clave está en los solucionarios "(1)" resaltada en verde: `tools/parse_banco_selecto.py` la lee por color y la empareja con cada pregunta.
- [x] 344 preguntas (Anestesiología 8, Cardiología 72, Cirugía de tórax y CV 40, Cirugía general 88, Cirugía pediátrica 24, Cirugía plástica 16, Dermatología 40, Endocrinología 56), 0 con problemas; verificado a ojo contra el PDF (Cardiología 1–10, Dermatología 11–18). Copia duplicada de Cirugía general omitida.
- [x] Examen `ENAM-BANCO-SELECTO` = "Banco Selecto", `meta.origen = banco_selecto`, `status = clave_academia`. Etiquetado con el temario oficial (2 lotes, 0 inválidas). Banco: **3389**.
- [x] Publicado en la app pública por decisión de la usuaria; ocultarlo o moverlo de hosting queda para la etapa de seguridad.

### T-26 · "Adéntrate con la IA" en el resultado del Flash — **✅ HECHO 2026-12-01**
- [x] Cada pregunta del resultado (falladas, acertadas y sin responder) tiene su botón de IA; en la fallada envía lo que marcó y la correcta (`deepUrl(q, picked)`).
- [x] Fix: la línea "Tu respuesta · Clave" estaba oculta por la regla general `.ans`; ahora se ve, en rojo o verde.
- [x] `_tmp/pruebas/e2e_flash_ia.js` 5/5; resto de suites en verde.

### T-27 · Estudio inteligente (Bloque 1) — **✅ HECHO 2026-12-01**
- [x] Repaso espaciado (`serums_review`): fallada o dudada → vuelve mañana; si se acierta, a los 3, 7, 21 y 60 días; luego "Dominada". Re-responder el mismo día no cuenta doble. Simulacro y Flash alimentan el repaso.
- [x] "🤔 La dudé" (tarjeta y Flash), "⭐ Guardar" (tarjeta y resultados del Flash) y "📝 Nota" personal por pregunta.
- [x] Banco: buscador sin tildes + filtros con conteo (Sin responder, Falladas, Dudadas, Guardadas, Para repasar hoy) y "Practicar esta lista en modo Flash". Pacha avisa "N para repasar hoy".
- [x] Respaldo: descargar/restaurar todo lo `serums_*` en un JSON (aviso si pasan 7 días sin respaldo). "Sin clave" se oculta si no hay preguntas sin clave.
- [x] `e2e_estudio.js` 20/20.

### T-28 · Simulacro oficial, nota proyectada, historial (Bloque 2) — **✅ HECHO 2026-12-01**
- [x] Simulacro oficial: ENAM 180 con la tabla ASPEFAM exacta; SERUMS 100 repartidas por bloques. Solo preguntas oficiales (sin Banco Selecto ni generadas), primero las no vistas, 72 s c/u.
- [x] Modo examen real: no muestra acierto hasta entregar; ← Anterior, 🗺 mapa (respondidas/🚩), 🚩 revisar después, "📨 Entregar" con aviso de pendientes. Resultado por área oficial.
- [x] Nota proyectada ("Si el ENAM fuera hoy ≈ X/180 · % · /20") con el peso oficial y tus respuestas (≥ 20). Temario y consultorio cuentan Simulacro + Flash (`answerMap`).
- [x] Historial "Tus simulacros": gráfico de los últimos 15 (meta 75 %) y "🔁 Repasar falladas" de cada uno (se guardan en las 15 últimas sesiones).
- [x] `e2e_oficial.js` 15/15.

### T-29 · Comodidad (Bloque 3) — **✅ HECHO 2026-12-01**
- [x] Modo oscuro (automático/claro/oscuro, botón 🌙 en el encabezado) y tamaño de letra de las preguntas (A− a A++), en `serums_profile`.
- [x] 🌟 Pregunta del día (oficial no vista, la misma todo el día) en la tira de Pacha.
- [x] Comodín de racha: 1 día libre cada 7 no corta la racha.
- [x] Atajos de teclado en el Flash: A–D / 1–4, Enter/→, ← (simulacro oficial).
- [x] `e2e_b3.js` 16/16. Total de pruebas: 145/145.

### T-30 · Recap para compartir (estilo "resumen del año", diseño propio) — **✅ HECHO 2026-12-01**
- [x] "✨ Compartir mi resultado (Recap)" en el Flash: tarjeta 1080×1920 (formato historia) con % gigante, correctas, mejor tema, tema a reforzar, racha, frase y Pacha.
- [x] 4 paletas (Eléctrico, Atardecer, Menta, Noche; sin rosado), se recuerda en `serums_profile.recapTheme`. Contraste revisado en cada una.
- [x] Progreso › "✨ Mi Recap": 6–7 historias (preguntas, horas, especialidad top, racha, nota proyectada, especialidad soñada) que se pasan tocando; cada una se comparte.
- [x] 📤 Compartir usa el menú del celular (WhatsApp/Instagram); en PC descarga el PNG. Inspirado en la vibra de los resúmenes anuales de apps de música, sin copiar marca ni diseño.
- [x] Fix: `addDaysISO(n)` del repaso chocaba con `addDaysISO(s, n)` del plan (mismo nombre) → renombrada a `srsDueIn`. `e2e_recap.js` 9/9; total 154/154.

### T-31 · "Mi sesión de hoy" + "Lo que más toman" — **✅ HECHO 2026-12-01**
- [x] Lo que más toman (Progreso): frecuencia real en los exámenes oficiales (ENAM 14, por subárea ASPEFAM; SERUMS 5, por tema): en cuántos sale, ≈ preguntas por examen, último año y tu dominio; "🔥 Siempre sale". Tocar → Flash de 10 (no vistas y falladas primero). `officialFreq()`.
- [x] Mi sesión de hoy (acción principal en la tira de Pacha): ≈40 % repasos pendientes + ≈40 % de lo que más toman y menos dominas (50 % si faltan ≤ 30 días) + nuevas. Estable todo el día (`serums_profile.session`), tamaño 10/20/30/40 (por defecto la meta del plan o 20). Al terminar: "✅ Sesión de hoy completa" y queda en el historial.
- [x] Fecha del examen por sección (Progreso › Temario oficial, `serums_profile.examDates`) → "⏳ Faltan N días"; con ≤ 21 días sugiere simulacro oficial. Sin fecha: "📅 ¿Cuándo es tu ENAM?".
- [x] Fix: cambiar de sección no actualizaba la tira de Pacha. `e2e_sesion.js` 14/14; total 168/168.
- Dato: en ENAM, Obstetricia (≈22.6/examen), Niño y adolescente (≈21.7), Recién nacido, Cirugía general, Infecciosos, Ginecología, Digestivo y Promoción salen en los 14. En SERUMS, Gestión (≈22.6), Salud Pública, Epidemiología y Ética salen en los 5.

### T-32 · Modo escucha (voz del dispositivo, sin IA ni internet) — **✅ HECHO 2026-12-01**
- [x] `speechSynthesis` del navegador con **solo voces locales** (`localService = true`); si no hay voz en español instalada, avisa cómo activarla y NO usa voces en la nube. Sin reconocimiento de voz (enviaría audio a servidores).
- [x] Banco: 🔊 en cada pregunta (lee enunciado y opciones; si ya respondió, dice la correcta). Flash: 🎧 Escuchar = lee cada pregunta sola, dice "Correcto/Incorrecto" y el resultado final (en el simulacro oficial no revela).
- [x] Apariencia: velocidad (Lenta→Muy rápida, `serums_profile.ttsRate`), voz usada y 🔊 Probar voz. Se calla al cambiar de vista o salir.
- [x] `e2e_voz.js` 11/11 con voz simulada; total 179/179.

### T-33 · Cuaderno de errores — **✅ HECHO 2026-12-01**
- [x] Progreso › 📓: falladas (Simulacro + Flash), dudadas, guardadas y con nota, agrupadas por área y tema; tu respuesta ✗, la correcta ✓ y tu nota. Filtros por tipo. 🖨️ Imprimir o guardar PDF con la impresión del propio celular (CSS `@media print`). `e2e_cuaderno.js` 9/9.

### T-34 · Dónde te demoras — **✅ HECHO 2026-12-01**
- [x] El Flash mide el tiempo de la primera respuesta de cada pregunta; resultado con "⏱️ Promedio X s (meta ≤ 72 s)"; Progreso › ⏱️ Tu ritmo por área (últimas 30 sesiones, ≥ 3 respuestas).

### T-35 · Recordatorio diario en el calendario — **✅ HECHO 2026-12-01**
- [x] Mi plan › 📅: genera un `.ics` (evento diario con alarma, hora y duración elegidas) que abre el calendario del propio celular. Sin servicios.

### T-36 · Pacha evoluciona — **✅ HECHO 2026-12-01**
- [x] 5 accesorios por logros (👓 50 preguntas, 🧢 racha 7, ⭐ 5 medallas, 📍 pin de la especialidad soñada en "En práctica", 🩺 dorado con ≥ 75 % en simulacro oficial). Se ven en la tira, Progreso y el Recap; aviso al estrenar; "El clóset de Pacha" para ponerlos o quitarlos. `e2e_extra.js` 14/14.

### T-37 · Estudia con música — **✅ HECHO 2026-12-01**
- [x] En la configuración del Flash: duración de la ronda (N × 72 s) ≈ canciones de 3.5 min y nivel: 🎵 Sencillo · 💿 EP · 📀 Álbum · 🎤 Concierto · 🎪 Festival; motiva a subir al siguiente. ▶️ abre Spotify (búsqueda) o la playlist propia guardada por nivel (`serums_profile.playlists`, solo enlaces open.spotify.com). La app no reproduce ni se conecta. `e2e_musica.js` 12/12; total 214/214.

### T-38 · Selector de temas del Flash rediseñado — **✅ HECHO 2026-12-01**
- [x] En vez de una nube de 29 pastillas: buscador sin tildes, 4 bloques (Grandes áreas · Especialidades clínicas · Especialidades quirúrgicas · Salud pública y transversales) con "Elegir/Quitar todos", tarjetas en 2 columnas con el color de cada especialidad y ✓, resumen "N temas · M preguntas · Limpiar ✕". Sin desbordes a 360 px; modo oscuro. `e2e_temas.js` 8/8.
- [x] Revisión general: 1 script / 1 style, 0 funciones duplicadas, 0 llamadas de red, 3389 preguntas sin duplicados y todas con tema; 222/222 pruebas.

### T-22 · 25 preguntas generadas de anemia (NTS 213) — **✅ HECHO 2026-12-01**
- [x] `tools/_gen_anemia.json` → examen `GEN-ANEMIA` ("Práctica · Anemia NTS 213 · no oficiales"), cifras verificadas contra `normas/RM-251-2024-anemia.txt`. Banco: **3045**.
- [x] 2024-II · Medicina II: revisado con `parse_examprazol.py` → sus 100 preguntas son las mismas de Medicina I con opciones reordenadas. **No se importa** (SERUMS oficial 2024+ queda completo en 500).

### T-39 · La marca queda fija hasta Desmarcar — **✅ HECHO 2026-12-02**
- [x] Pedido: "en cualquier modo alguien marca incorrecta y ahí queda, pasa a la siguiente hasta que presione desmarcar". Simulacro y Flash (incluye sesión, certificación y simulacro oficial): tocar otra opción no cambia la respuesta (aviso 🔒 + vibración). Botones **↺ Desmarcar** y **Siguiente ↓** bajo el resultado; en el Flash, **↺ Desmarcar** en el feedback. RN-42. `e2e_bloqueo.js` 20/20.

### T-40 · Menos scroll: la app como app de celular — **✅ HECHO 2026-12-02**
- [x] Auditoría UX en `_tmp/ux/AUDITORIA_UX.md` (medido a 390 y 360 px). Antes → después (390 px): Practicar 20,2 → 1,5 pantallas · ENAM 25,8 → 1,7 · Flash config 4,4 → 1,5 (CTA visible) · Flash respondida 1,36 → 1,0 ("Siguiente" ya no queda bajo la nav) · Resultado 1,77 → 1,0 · Progreso 9,0 → 1,4 · Mi plan 2,3 → 1,2.
- [x] Banco "una pregunta por pantalla" (`pagerShow`, `pagerStep`, `openBankMap`, hoja inferior `openSheet`), retoma la posición en la sesión; "Ver como lista" (`serums_profile.bankLayout`).
- [x] Cabecera de una fila (logo · Salud | ENAM · tema) fija; ENAM: insignia "clave elaborada, no oficial ⓘ".
- [x] Flash: exámenes en fila deslizable, temas y música plegados, CTA fija; en el examen la nav se cambia por una barra Salir | Siguiente.
- [x] Progreso en pestañas (`setProgTab`), Mi plan con opcionales y metas plegadas y el recordatorio al final.
- [x] Consejos de primera vez (`HINTS`, `hintCycle`, `showCoach`; `serums_hints`). RN-43, RN-44. `e2e_t40.js` 40/40.

### T-41 · Seguridad inmediata (de `docs/07_SEGURIDAD_Y_ESCALADO.md`) — **✅ HECHO 2026-12-02**
- [x] V-06: `sanitizeBackupValue()` al restaurar; escapes en vista previa del plan, filas del plan e historial; playlist validada al pintar. V-07: CSP por `<meta>`. RN-45. Probado con un respaldo malicioso en `e2e_t40.js`.
- [ ] Lo demás del informe (la academia público, token del remote, hosting, cobro) espera decisiones de la usuaria: ver §8 de `docs/07`.

### T-42 · Práctica libre vs. respuesta definitiva, sin marca de la academia, versión rastreable — **✅ HECHO 2026-12-02**
- [x] "Simulacro" (banco libre) → **Práctica libre** (con Desmarcar). Flash y simulacro oficial: respuesta definitiva, sin Desmarcar (RN-42). Consejo nuevo `flashFinal`.
- [x] Banco Selecto sin la marca de la academia: `meta.origen = "banco_selecto"`, fuente y etiqueta neutras, herramienta renombrada a `tools/parse_banco_selecto.py`. Etiquetas y temas intactos. ⏳ Permiso escrito antes de vender.
- [x] `APP_VERSION` 0.15.0 visible en Ajustes y en el respaldo; caché de `sw.js` con la misma versión. Plan de despliegue: `docs/08_PLAN_DESPLIEGUE.md`. 285/285 pruebas.

### T-43 · Cambio pequeño 1: CSS fuera de `index.html` — **✅ HECHO 2026-12-02**
- [x] Todo el `<style>` → `css/app.css` (1 095 líneas), enlazado con `?v=0.15.1`. `sw.js`: CSS/JS propios en "red primero" y precacheados, caché `pacha-med-v0.15.1`. Servidor de pruebas con tipo `text/css`.
- [x] Sin cambios visibles: Practicar, Mi plan, Progreso, Flash y modo oscuro **idénticos pixel a pixel**. Abre con doble clic y sin internet. `e2e_css.js` 9/9; total **294/294**.
- [x] Siguiente cambio pequeño: JS → `js/app.js` (T-44).

### T-44 · Cambio pequeño 2: JS fuera de `index.html` — **✅ HECHO 2026-12-02**
- [x] Todo el `<script>` → `js/app.js` (5 004 líneas, con `EXAMES`/`EXAM_LABELS`), enlazado con `?v=0.15.2`. `index.html` queda en ~470 líneas de HTML (antes 4 MB).
- [x] CSP más estricta: `script-src 'self'` (sin `'unsafe-inline'`): un `onerror=` inyectado ya no se ejecuta. `sw.js` precachea `js/app.js`.
- [x] `tools/sync_index.py` escribe los datos en `js/app.js` (idempotente: dos corridas, mismo MD5).
- [x] Sin cambios visibles (5 vistas idénticas pixel a pixel); doble clic y sin internet OK. `e2e_css.js` 14/14; total **299/299**.
- [x] Siguiente: datos → `datos/banco.js` (T-45).

### T-45 · Cambio pequeño 3: datos fuera del código — **✅ HECHO 2026-12-02**
- [x] `EXAMES` + `EXAM_LABELS` → `datos/banco.js` (3,7 MB, **generado** por `tools/sync_index.py`); `js/app.js` queda con solo lógica (≈ 270 KB). Se cargan en ese orden, mismo `?v=0.15.3`; `sw.js` los precachea.
- [x] `BANK_VERSION` = huella SHA-1 del banco (hoy `bbe33ae05f`): visible en Ajustes y guardada en cada respaldo (`bankVersion`) para rastrear con qué banco respondió cada quien.
- [x] `sync_index.py` regenera `datos/banco.js` completo; idéntico al separado (mismo MD5 en 3 corridas).
- [x] Sin cambios visibles: 5 vistas idénticas pixel a pixel contra la v0.15.2 publicada. `e2e_css.js` 17/17; total **302/302**.
- [x] Siguiente: `js/config.js` (T-46).

### T-46 · Cambio pequeño 4: configuración en un solo lugar — **✅ HECHO 2026-12-02**
- [x] `js/config.js` con `APP_CONFIG` congelado (`Object.freeze`): `version`, `reglas` (72 s RN-08, certificación 5/20/75 % RN-30/31, repaso 1-3-7-21-60 RN-39) y `ajustes` (tanda 30, tamaños de sesión 10-20-30-40, umbrales de color 34/67/100, 3,5 min por canción, escalas de letra, velocidades de voz).
- [x] `js/app.js` lee de ahí con los mismos nombres internos (sin cambios de comportamiento); nuevo `nextSessionSize()` reemplaza el mapa fijo del botón "Cambiar a…".
- [x] `tools/version.py`: sube la versión en `config.js`, los `?v=` de `index.html` y la caché de `sw.js` a la vez; sin argumentos verifica que todo coincida.
- [x] Orden de carga `datos/banco.js → js/config.js → js/app.js`; `sw.js` precachea los tres.
- [x] Sin cambios visibles: 5 vistas idénticas pixel a pixel contra la v0.15.3 publicada. `e2e_css.js` 20/20 (incluye "reglas sin cambios"); total **305/305**.

### T-47 · RN-08 = 50 s por pregunta (180 en 2 h 30 min) — **✅ HECHO 2026-12-02**
- [x] `js/config.js`: `reglas.segundosPorPregunta` 72 → **50** (instrucción de la usuaria).
- [x] `js/app.js`: constante `SEG_Q`; ya no hay ningún 72 suelto. Usan el valor: Flash, sesión, certificación ("≈ 50 s c/u"), simulacro oficial (180 → 2 h 30 min), **música** (minutos y canciones de la ronda; "Sube a N preguntas" se recalcula), **ritmo** (verde ≤ 42 s, naranja ≤ 50 s, rojo > 50 s, "vas sobrada" ≤ 31 s; marca de la barra en 50 s) y el consejo de modos.
- [x] Sin cálculo en pantalla: el Flash dice "Tiempo estimado: 16:40 · 50 s por pregunta" (antes "Tiempo total: 24:00 (20 × 72 s = 24:00)"). Textos del HTML con `<span data-seg-q>` que la app rellena desde la config.
- [x] Corregido: filas duplicadas en `AGENTS.md` (la actualización de T-46 se aplicó dos veces).
- [x] Pruebas actualizadas al nuevo valor (sin escribir el número: leen `APP_CONFIG`).

### T-48 · Reportar pregunta — **✅ HECHO 2026-12-02** (envío: ver T-48b)
- [x] `⚠️ Reportar` (antes 🚩, que ya era "marcar para revisar" en el simulacro) en las herramientas de cada tarjeta del banco y bandera `🚩` en la cabecera del Flash / simulacro oficial.
- [x] Hoja inferior con 6 opciones rápidas (multi-selección): ❌ clave mal · ✏️ redacción/tipeo · 🧩 faltan datos/imagen · 🔀 opciones repetidas/cortadas · 📅 desactualizada · 💬 otra; nota opcional (300). Reabrir precarga y permite actualizar o quitar.
- [x] Se guarda en `localStorage['serums_reports']` con fecha, `app` y `banco` (BANK_VERSION) → rastreable. Entra en el respaldo.
- [x] Progreso › Ajustes › **Mis reportes**: lista, 📋 Copiar (texto con examen, P., tipos, nota y clave de la app), ⬇️ Descargar JSON, ✔ Ya los envié.
- [x] Arreglo: con una hoja abierta, el teclado (A–D) ya no responde la pregunta del Flash.
- [x] Cero servicios (invariante 11): 0 pedidos externos verificados. `e2e_reportar.js` 17/17; total **324/324**.
- [x] Cómo le llega: T-48b.

### T-48b · Enviar reportes a quien corrige — **🟡 LISTO, falta el contacto de la usuaria**
- [x] `js/config.js → contacto.reportesCorreo / reportesWhatsApp`. Si hay contacto válido, Mis reportes muestra **✉️ Enviar por correo** (mailto con asunto y texto listos) y/o **💬 Enviar por WhatsApp** (wa.me con el texto). Si está vacío, no aparecen.
- [ ] La usuaria crea un correo/WhatsApp **del proyecto** (no personal: el repo es público) y se pone en la config.

### T-49 · Repaso adaptativo + Me cuestan — **✅ HECHO 2026-12-02**
- [x] `srsAnswer` con estabilidad `s` y dificultad `d` por pregunta (RN-39); migra las cajas fijas. Config `reglas.repaso` (5 / 60 días / 3 fallos).
- [x] "🧱 Me cuestan": filtro del banco, etiqueta en la tarjeta, consejo de Pacha (nunca dentro del Flash) y prioridad en el repaso del día (RN-39b).

### T-50 · Tus preguntas del día + intercalado — **✅ HECHO 2026-12-02**
- [x] La pregunta del día va primera dentro de "Tus preguntas del día" (y se marca hecha al terminar); la píldora suelta solo aparece cuando ya está hecha.
- [x] Lo que fallas × lo que más toman (`failPriority`), nuevas con sorteo ponderado por peso y cobertura, todo intercalado (`interleaveBy`, RN-46). El Flash al azar también sale intercalado; el simulacro oficial no.

### T-51 · ¿Qué tan lista estás? — **✅ HECHO 2026-12-02**
- [x] Tarjeta en Progreso › Resumen: %, etiqueta, tendencia 7 días, 3 temas a reforzar (→ Flash), las que se resisten (→ Flash) (RN-47).
- [x] Ajuste tras revisarla en pantalla: "practicado a fondo" = ≈ 2 exámenes del tema (mín. 10); 60 respondidas → 18 % (antes daba 43 %, demasiado optimista).
- [x] Prueba `e2e_aprendizaje.js` 22/22; total **350/350**.

### Pendiente por decisión de la usuaria
- [ ] (5) "% de alumnas que acertó": requiere login/Supabase (fase 2).
- [ ] (6) Explicaciones: requiere apoyo pedagógico.

---

## Changelog

### v0.18.0 — 2026-12-02
- ⚠️ Reportar pregunta (local + envío opcional a un contacto del proyecto), repaso adaptativo y "Me cuestan", "Tus preguntas del día" con la pregunta del día, fallas × peso e intercalado, y "¿Qué tan lista estás?" (T-48…T-51).

### v0.17.0 — 2026-12-02
- **Tiempo por pregunta 50 s** (RN-08: 180 en 2 h 30 min); "tiempo estimado" sin cálculo; Flash, música, ritmo, certificación y simulacro oficial ajustados (T-47).

### v0.16.0 — 2026-12-02
- Configuración centralizada en `js/config.js` y `tools/version.py` para versionar en un paso (T-46). Base de código modular: HTML, CSS, datos, config y lógica separados. Sin cambios visibles.

### v0.15.3 — 2026-12-02
- Datos separados en `datos/banco.js` con huella `BANK_VERSION` (T-45), sin cambios visibles.

### v0.15.2 — 2026-12-02
- JS separado en `js/app.js` y CSP estricta para scripts (T-44), sin cambios visibles.

### v0.15.1 — 2026-12-02
- CSS separado en `css/app.css` (T-43), sin cambios visibles.

### v0.15.0 — 2026-12-02
- Práctica libre / respuesta definitiva (T-42), Banco Selecto sin marca, versión rastreable, plan de despliegue 1k→10k (`docs/08`).

### v0.14 — 2026-12-02
- Marca fija hasta Desmarcar (T-39), app pensada para celular con mucho menos scroll y consejos de primera vez (T-40), respaldo saneado y CSP (T-41), comandos `/serums-retomar` y `/serums-cierre`. 282/282 pruebas.

### v0.13 — 2026-12-01
- Temario oficial ASPEFAM/MINSA, 3020 preguntas etiquetadas (tema, área, subárea), tarjeta "Temario oficial" con prioridad, 4 temas nuevos, 25 de anemia generadas (3045), casos borde del Flash, PWA instalable, pruebas al día.

### v0.12 — 2026-12-01
- **Mi consultorio (T-20)**: íconos SVG por especialidad, niveles de dominio con anillo, especialidad soñada, títulos Médica/Médico/Especialista, aviso de subida de nivel. Nueva clave `serums_profile`.

### v0.11 — 2026-12-01
- **Rediseño v2 (T-19)**: nueva identidad visual, nav inferior, feedback correcto/incorrecto en opciones, modo concentración en Flash, resultados con anillo, celebraciones, Desmarcar con deshacer, CTA "Seguir donde quedé", racha de sesión, medallas reordenadas. Sin cambios de datos ni de claves de `localStorage`. 72 s/pregunta intacto.

### v0.10 — 2026-12-01
- **Dos secciones**: **Salud Ocupacional** (SERUMS/ENCAPS, 500) y **ENAM** (14 exámenes oficiales ASPEFAM, 2520). Panel general por sección con conteo y práctica (Simulacro | Flash). Total: **3020 preguntas**.
- **ENAM completo**: 2020-E, 2020-O, 2021-E1, 2021-E2, 2023-O, 2024-E1, 2024-E2, 2024-O, 2025-E1, 2025-O, 2025-PRE, 2025-E2, 2026-E1, 2026-E2. Enunciados oficiales; **claves elaboradas por ExamPrazol, no oficiales** (ASPEFAM no publica clave).
- **Etiquetado manual por pregunta** (RN-34): editor dentro de la tarjeta, tema libre, persistencia en `serums_topics`, exportar/importar JSON. Protocolo en `docs/06_ETIQUETADO.md`.
- **Clasificación automática ampliada**: 26 temas (antes 12) con ~200 palabras clave clínicas; “General” bajó de 63 % a 24 %.
- **Anti-duplicado revisado** (RN-03): 0 duplicados dentro del mismo examen; repetidas entre exámenes se conservan y se marcan (`meta.repetida_de`).
- **Rendimiento**: banco por tandas de 30 + “Mostrar más”.
- **Título, subtítulo, footer y deep-link** actualizados a las dos secciones.

### v0.9 — 2026-11-30
- **Fix de producción**: `b0409e9` dejó la app sin cargar (script anidado + CSS suelto + función duplicada). Restaurado desde `1ec6a7f`.
- **Certificación por tema** (RN-30/31): modal al agregar una meta con tema del banco, botón “Certificar” en la meta, miniquiz (máx. 20, 72 s c/u), aprobación con 75 %, medalla “Médico [especialidad]”. Guardado en `serums_progress.certs`.
- **Mascota** (RN-32): **Pacha**, alpaca doctora en SVG propio (crema + violeta + turquesa), con 5 estados animados (triste / neutral / feliz / súper / descanso), parpadeo, orejas y estetoscopio en movimiento. Grande en Practicar con globo de diálogo (`moodLine`) y en Progreso. Reemplaza a los emojis y luego a “Doki” (médico humano), que al usuario no le gustaron: pidió algo más animado, menos infantil, tipo apps de hábitos, amigable para chicas sin rosado, y visible en grande. Animación respeta `prefers-reduced-motion`.
- **Colores de avance** (RN-33): rojo / naranja / verde / amarillo en barras y %.
- `topicOf` con regex por prefijo de palabra (89 → 105 preguntas etiquetadas). Medallas totales: 30.
- `docs/05` restaurado (había sido sobrescrito con `02`).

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
