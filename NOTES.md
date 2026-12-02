# Banco SERUMS Medicina Humana — Estado del proyecto

Ubicación: `C:\Users\sambrosio_hnc\MOCKUP`

> Plan de mañana (paso a paso): ver **`PLAN_MANANA.md`**.
> Ficha de anemia coteada: **`normas/FICHA_ANEMIA_213-2024.md`**.
> **Arnés del proyecto:** `AGENTS.md` (auto-cargado) + skills/comandos en `.opencode/`. Manual: **`ARNES.md`**.
> **Etiquetado de preguntas:** `docs/06_ETIQUETADO.md`.

## Día 2026-12-02 (tarde) — T-43…T-51 · v0.17.0 publicada, v0.18.0 lista

- Código modular sin cambios visibles: `css/app.css`, `js/app.js`, `datos/banco.js` (huella `BANK_VERSION`), `js/config.js` (reglas y ajustes), `tools/version.py`.
- RN-08 = **50 s por pregunta** (180 en 2 h 30 min), "tiempo estimado" sin cálculo.
- v0.18.0: ⚠️ Reportar pregunta (+ Enviar si hay contacto del proyecto), repaso adaptativo + 🧱 Me cuestan, Tus preguntas del día (con la pregunta del día, fallas × peso, intercalado), ¿Qué tan lista estás?. Pruebas 350/350.

## Día 2026-12-02 — T-39…T-42 · v0.15.0 publicada

- T-42: Práctica libre (con Desmarcar) vs. Flash/simulacro oficial definitivos; Banco Selecto sin marca; `APP_VERSION`; plan `docs/08_PLAN_DESPLIEGUE.md`.

- Marca fija hasta Desmarcar en todos los modos; app pensada para celular (banco una por pantalla, cabecera de una fila, Flash con barras fijas, Progreso en pestañas, plan plegado) y 14 consejos de primera vez.
- Seguridad: respaldo saneado + CSP. Informe para cobrar: `docs/07_SEGURIDAD_Y_ESCALADO.md` (recomienda freemium; Banco Selecto es riesgo legal).
- Comandos nuevos: `/serums-retomar` y `/serums-cierre`. Pruebas 282/282.

## Cierre del día (2026-12-01, noche) — T-23…T-38

- Publicado y verificado: `ab93f2f`. Banco 3389 (incluye 344 Banco Selecto en ENAM). 222/222 pruebas.
- Entrenadora personal: Mi sesión de hoy, Lo que más toman, cuenta regresiva, repaso espaciado, simulacro oficial con nota proyectada, cuaderno de errores, ritmo, recordatorio .ics.
- Motivación: Recap para compartir, clóset de Pacha, música por rondas (Spotify), pregunta del día, comodín de racha, modo oscuro, modo escucha (voz local).
- Regla: cero IA/servicios dentro de la página (invariante 11). Retoma y pendientes: bloque al inicio de `PLAN_MANANA.md`.

## Temario oficial + cierre de pendientes (2026-12-01, T-20…T-22)

- **Mi consultorio**: íconos SVG por especialidad, niveles, especialidad soñada, medallas Médica/Médico/Especialista (`serums_profile`).
- **3020 preguntas etiquetadas** con la Tabla de especificaciones ASPEFAM (ENAM) y los 5 bloques MINSA (SERUMS): `meta.tema/area/subarea`. Progreso › "Temario oficial" con peso y prioridad.
- **GEN-ANEMIA**: 25 generadas y cotejadas con la NTS 213 (no oficiales). Banco **3045**.
- Casos borde del Flash, Flash suma a la meta diaria, **PWA** (Pacha Med), pruebas 28/28 + 28/28 + 15/15.
- 2024-II Medicina II = duplicado de Medicina I (no se importa).

## Rediseño v2 (2026-12-01, T-19)

- Nueva identidad "Pacha lila" (sin rosado), nav inferior, feedback ✓/✕ en opciones, modo concentración en Flash, resultados con anillo, confeti en logros, Desmarcar con deshacer, CTA "Seguir donde quedé", racha de sesión, medallas reordenadas.
- Incluye el modo **Sin clave** (lo dejó otra IA sin commitear): ahora filtra por sección; vacío hasta que haya preguntas con `meta.status = "sin_clave"`.
- Prueba: `_tmp/pruebas/e2e_v2.js` (28/28 OK). Respaldo previo: `_tmp/diseno/index_antes_rediseno.html`.

## Dos secciones + ENAM completo (2026-12-01)

- **3020 preguntas** en dos secciones: **Salud Ocupacional** (500 SERUMS/ENCAPS) y **ENAM** (14 exámenes oficiales ASPEFAM 2020–2026, 2520 preguntas).
- Cada sección tiene panel general (exámenes + preguntas) y práctica **Simulacro | Flash**.
- **Clave ENAM no oficial**: ASPEFAM no publica clave; las respuestas son elaboradas y así se avisa en la app.
- **Etiquetado manual** por pregunta (`🏷 Tema ✎`), persistente en `serums_topics`, con exportar/importar JSON para trabajar con apoyo.
- Clasificación automática ampliada a **26 temas** (~200 palabras clave): “General” bajó de 63 % a 24 %.
- Banco renderizado por tandas de 30 con “Mostrar más” para no colgar el móvil.
- Detalle: `docs/02` RN-34…RN-36, `docs/05` T-16…T-18 / v0.10.

## Cierre del día (2026-11-30 ~18:00)

- Producción sana: `fbc06ed` en vivo (500 preguntas, Pacha visible, 0 errores de consola).
- Retoma y pendientes: bloque **PUNTO DE RETOMA** al inicio de `PLAN_MANANA.md`.

## Arnés (2026-11-30)

- Creado `AGENTS.md` en la raíz (reglas, invariantes, comandos y registro de decisiones).
- 5 skills en `.opencode/skills/`: `serums-app`, `serums-datos`, `serums-verificar`, `serums-deploy`, `serums-arnes` (cada una con `SKILL.md` + `README.md`).
- 4 comandos en `.opencode/commands/`: `/serums-test`, `/serums-nueva-pregunta`, `/serums-deploy`, `/serums-estado`.
- Índice técnico: `.opencode/README.md`. Manual humano: `ARNES.md`.
- Verificado que OpenCode detecta las 5 skills en vivo.

## Practicar + plan + progreso (2026-11-30)

- **Navegación de 3 secciones**: Practicar | Mi plan | Progreso. Practicar contiene **Libre** (Simulacro) y **Flash**.
- **Mi plan**: semanal/mensual/anual, días L–V/L–S/todos, meta diaria, enfoque por examen, inicio. Desglose por días + hoy/semana/próximos.
- **Progreso**: preguntas, acierto, tiempo en app, rachas, días de plan, simulacros, avance por examen y **19 medallas** (14 base + 5 por examen completo).
- Persistencia en `localStorage['serums_progress']` (separado de `serums_marks`). “Desmarcar” no toca progreso; “Reiniciar progreso” no toca marcas.
- Flash registra sesiones; “Rendir simulacro de 100” por examen.
- Verificado con Playwright: plan, persistencia, Flash de 3 y de 100, medallas, Desmarcar, Reiniciar, móvil 390 px, 0 errores de consola.
- Detalle en `docs/02_REGLAS_NEGOCIO.md` (RN-21…RN-27) y `docs/05_TAREAS_Y_CHANGELOG.md` (T-11, T-12, v0.5 y v0.6).

## Plan personalizado (T-12, 2026-11-30)

- El plan ya no es solo preguntas: **metas/tareas** propias (tema, tipo, día, meta opcional).
- Día completo = tareas + meta de preguntas. % por día y global.
- Racha de metas + 4 medallas nuevas (23 badges en total).
- Cuenta regresiva al examen. Compañero con pendientes de tareas.

## Quiz por tema (T-13, 2026-11-30)

- Chips de temas por examen (`#flashTopicList`), selección filtra preguntas sorteadas.
- Veredicto por tema al terminar: “Aprobaste el tema” o “No lo lograste: repasa el tema…”.
- Etiquetado inicial por palabras clave (`TOPIC_KEYWORDS`); requiere revisión del usuario.

## Meta en % del examen (T-14, 2026-11-30)

- Plan acepta meta porcentual (0–100 %) sobre examen objetivo (`plan.goal = { exam, pct }`).
- La app divide: `daily = round(pct/100 × preguntas_totales_del_examen / días_de_estudio_del_plan)`.
- Preview + resumen muestran meta y daily derivado.

## Certificación por tema + mascota + colores (T-15, 2026-11-30)

- **Incidente cerrado:** el commit `b0409e9` rompió la app publicada (script anidado, CSS suelto, `topicOf` duplicada) y pisó `docs/05` con el contenido de `docs/02`. Se restauró desde `1ec6a7f` y se reimplementó T-15 limpio.
- Meta con tema del banco → modal para certificar → miniquiz (máx. 20, 50 s c/u, aprueba con 75 %) → medalla “Médico [especialidad]”. 7 temas certificables, 30 medallas en total.
- Guardado en `serums_progress.certs` (no en `serums_marks`).
- Mascota 😔/🙂/😄/🤩/😌 según el % del día; % y barras en rojo/naranja/verde/amarillo.
- `topicOf` corregida (prefijo de palabra): 105 preguntas etiquetadas por tema (antes 89).
- Verificado con Playwright: 30 checks OK, 390 px, 0 errores de consola.

## Estado actual (2026-11-30)

- **500 preguntas** integradas y verificadas en `index.html`.
  - 2024-II · Medicina I: 100 (NUEVO — oficial, clave MINSA)
  - 2025-I: 100 · 2025-II: 100 · 2026-I: 100 · 2026-II: 100
- **6 pestañas** en la app: Todas + 5 exámenes (orden cronológico).
- Registro anti-solape: `banco_registro.json` (500 huellas, 0 duplicados).
- Última verificación: `node --check` OK · Playwright: 500 tarjetas, pestaña 2024-II-I = 100, marcar→evaluar→IA OK, persistencia `localStorage` OK, "Desmarcar" OK.

## Arquitectura

| Archivo | Rol |
|---|---|
| `serums_banco_data.js` | Fuente única de datos (`EXAMES`). |
| `index.html` | App móvil (datos embebidos, autocontenida). |
| `tools/registro.py` | `build`/`stats`/`check`/`import`. Dedupe por `sha1(norm(stem))`. |
| `tools/sync_index.py` | Re-embebe datos y regenera pestañas/etiquetas en `index.html`. **Correr tras cada import.** |
| `tools/parse_examprazol.py` | Extrae exámenes oficiales de examprazol (`/rendir`). |
| `banco_registro.json` | Huellas SHA-1 de todo lo barrido. |
| `normas/` | PDFs oficiales + fichas coteadas. |
| `PLAN_MANANA.md` | Siguiente paso detallado. |

## Flujo para sumar un examen oficial

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
python tools/parse_examprazol.py "<url /rendir>" "tools/_prueba_X.json" "<EXAM_KEY>" "<fuente>" <anio>
# revisar 100 / opts=4 / letra válida; generar _import_X.json con exam=EXAM_KEY
python tools/registro.py import tools/_import_X.json
python tools/sync_index.py
python tools/registro.py check
```

## Qué se hizo el 2026-11-24

1. Parser de examprazol corregido (regex de número/letra con punto). 100/100 preguntas de 2024-II-I, 4 opciones, 89 con explicación.
2. Confirmado que 2025-I tipo A y B son el mismo examen (100/100 coinciden) → no aportan.
3. Importado **2024-II · Medicina I completo (100)** como examen oficial. Banco 400 → 500.
4. Creado `tools/sync_index.py` (sincronización reproducible app↔datos). Elimina el desfase manual.
5. Descargadas las normas para generar: NTS 246-2026 (inmunizaciones, **escaneada**, requiere OCR) y NTS 213-2024 (anemia, con texto). Ficha de anemia extraída y coteada.
6. App validada en navegador real (Playwright) con las 500 preguntas.

## Historia breve

- Banco nació del PDF oficial (229) → completado a 400 parseando 2025-II y 2026-II.
- 2026-11-24: +100 (2024-II-I) → 500.

## Documentación (2026-11-24)

- `docs/00_INDICE.md` … `docs/05_TAREAS_Y_CHANGELOG.md`: arquitectura, modelo de datos, **reglas de negocio (RN-xx)**, especificación de **Modo Simulacro y Modo Flash**, guía de traspaso a otra IA y cola de tareas (T-xx).
- **T-01** (fix deep-link IA: incluir texto de la opción marcada) ✅ hecho y verificado en navegador.

## Pendientes

1. **Modo Flash**: T-03…T-07 ✅ · T-08 (casos borde) ⬜ · T-09 (docs/tests) ⬜ · T-10 (deploy/PWA) ⬜.
2. **Estudio guiado (T-11)** ✅: Practicar + plan + progreso + medallas, verificado 2026-11-30.
3. Importar 2024-II · Medicina II (100 oficiales) → banco 600.
4. Generar 25 desde anemia (ficha lista). Inmunizaciones: OCR pendiente.
5. Deploy: activar GitHub Pages.

## Avance 2026-11-24 (subido)

- Commit `d08aba9` subido a GitHub (`Serkio-I/SERUMS_WEB_TEST`, main). Incluye: Modo Flash completo (T-03..T-07), fix deep-link IA (T-01), selector modo (T-02), banco 500 preguntas, docs.
- Pruebas Playwright: simulacro 500 cards; flash config→start→mark→next→finish→done OK; save imagen OK; "Hacer otro Flash" reset OK.
