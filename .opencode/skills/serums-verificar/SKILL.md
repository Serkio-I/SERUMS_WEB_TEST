---
name: SERUMS Verificar
description: Probar la app SERUMS de punta a punta antes de darla por terminada. Usar después de cualquier cambio, antes de publicar, o cuando se pida "probar", "verificar", "checklist", "no se rompió", "Playwright" o "node --check".
---

# SERUMS Verificar — pruebas de la app

## Orden de pruebas (de barato a caro)

1. **Sintaxis JS** (`node --check`).
2. **Datos** (`registro.py stats` y `check`).
3. **Navegador** (Playwright o manual).
4. **Publicación** (solo si se va a deployar).

## 1. Sintaxis del JS

Desde T-46: datos en `datos/banco.js` (generado), configuración en `js/config.js`, lógica en `js/app.js`. Valídalos directo:

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
node --check js\app.js
node --check datos\banco.js
node --check js\config.js
node --check sw.js
python tools\version.py
```

Si `node --check` no imprime nada, está OK.

**Ojo:** `index.html` no debe tener JS ni CSS en línea (la CSP lo bloquearía: `script-src 'self'`). Si alguien pegó un `<script>` o CSS suelto, no lo detecta. Verifica también la estructura:

```powershell
python -c "h=open('index.html',encoding='utf-8').read(); print('script', h.count('<script>'), h.count('</script>'), '| style', h.count('<style>'), h.count('</style>'))"
```

Esperado (desde T-46): `script 0 3 | style 0 0` (tres etiquetas en orden: `datos/banco.js` → `js/config.js` → `js/app.js`, todas con `src` y el mismo `?v=`), CSS en `css/app.css`. Cualquier otro valor = app rota (caso `b0409e9`).

**Funciones con el mismo nombre** (la segunda reemplaza a la primera en silencio; pasó con `addDaysISO`):

```powershell
python -c "import re;from collections import Counter;s=open(r'js\app.js',encoding='utf-8').read();c=Counter(re.findall(r'\n\s*(?:async\s+)?function (\w+)\s*\(',s));print([k for k,v in c.items() if v>1])"
```

Esperado: `[]`.

## 2. Datos

```powershell
python tools/registro.py stats
python tools/registro.py check
```

Esperado hoy:

- Total **3045**: SERUMS 5 × 100 + `GEN-ANEMIA` 25 + ENAM 14 × 180.
- `check` → `0 duplicados dentro del mismo examen` (152 repetidas entre exámenes, permitidas).
- `python tools/etiquetar.py report` → 0 "sin tema" en ambas secciones.

## 3. Navegador

### Servir

```powershell
node tools/servidor_pruebas.js 8765
# abrir http://127.0.0.1:8765/index.html
# NO usar "python -m http.server": en Windows deja colgado a ratos index.html (3.7 MB) → "page.goto: Timeout"
```

> `file://` está bloqueado en el navegador embebido. Doble clic en `index.html` funciona en un navegador común.

### Checklist

| # | Prueba | Esperado |
|---|---|---|
| 1 | Abrir "Todas" | 500 tarjetas |
| 2 | Chip de cada examen | 100 tarjetas con su etiqueta |
| 3 | Marcar una opción | ¡Correcto!/Incorrecto + respuesta + botón IA |
| 4 | Recargar | La marca persiste |
| 5 | Desmarcar en un examen | Borra solo ese examen |
| 6 | Desmarcar en "Todas" | Borra todas las marcas |
| 7 | Enlace IA de una incorrecta | "Yo marqué la opción B: <texto>. Pero la correcta es A: <texto>." |
| 8 | Flash: N + exámenes → Iniciar | 1 pregunta por pantalla + timer |
| 9 | Timer hasta 0 | Termina y va a resultados |
| 10 | Resultados | Correctas e incorrectas separadas, cada una con IA |
| 11 | Guardar resultado | Descarga PNG con puntaje, exámenes y N |
| 12 | Nav Practicar / Mi plan / Progreso | Cambia de vista sin errores; banco intacto |
| 13 | Crear plan (mensual, L–S, 20/día) | 26 días, 520 preguntas; "Hoy", semana y próximos |
| 14 | Recargar tras crear plan | Plan y progreso persisten |
| 15 | Marcar 1 pregunta | `serums_progress.daily[hoy].q` = 1 y badge “Primer paso” |
| 16 | Terminar un Flash de 3 | Sesión registrada (n=3) + badge “Primer Flash” |
| 17 | “Rendir simulacro de 100” | Flash de 100 con timer 120:00 |
| 18 | “Desmarcar” | Borra marcas; `serums_progress` y plan intactos |
| 19 | “Reiniciar progreso” | Borra progreso/plan; `serums_marks` intacto |
| 20 | Móvil 390 px | Nav, tarjetas, plan y progreso legibles |
| 21 | Consola | 0 errores |
| 22 | Metas: agregar | Tarea con título/tipo/día/amount |
| 23 | Metas: toggle | Marcar hecho → racha y % suben |
| 24 | Plan con examDate | Cuenta regresiva renderiza |
| 25 | Badges totales | 30 desbloqueables (5 por examen + 18 base + 7 de certificación por tema) |
| 26 | Quiz por tema | Chips → tema → iniciar → `flash.items` solo del tema |
| 27 | Veredicto por tema | `#flashTopicNote` muestra “Tema: X · n/n correctas…”. |
| 28 | Meta “Repasar Endocrinología” | Abre `#certModal` con “7 de 9”; la fila muestra “🏅 Certificar” |
| 29 | “Sí, quiero la medalla” → responder todo bien | Flash de 9 solo de Endocrinología; nota “¡Ganaste la medalla Médico Endocrinólogo…”; `serums_progress.certs` con `earnedAt`; fila muestra “Certificado” |
| 30 | Miniquiz fallado | `certs[tema].attempts` sube, sin `earnedAt` ni medalla |
| 31 | Flash normal después | `flash.cert === null` |
| 32 | Mascota y colores | `.mascot` en `#todayStrip`, “Hoy” y `#companionAvatar`; `.progress.lvl-*` y `.pct.lvl-*` |
| 33 | Estructura | 0 JS/CSS en línea; `js/app.js` y `css/app.css` con el mismo `?v=`; nada impreso como texto al pie |

### Con Playwright

Scripts listos en `_tmp/pruebas/` (carpeta ignorada por git):

- `e2e.js` → 28 checks (banco, marcas, certificación, mascota, colores, Desmarcar). Requiere el servidor en 8765.
- `e2e_v2.js <carpeta>` → 28 checks del rediseño (feedback ✓/✕, CTA, Desmarcar+Deshacer, Flash, resultados, ENAM no oficial, 390 px).
- `e2e_esp.js <carpeta>` → 15 checks de Mi consultorio (íconos, niveles, soñada, Médica/Médico/Especialista, `serums_profile`).
- `e2e_multi.js` (9), `e2e_examenes.js` (9), `e2e_flash_ia.js` (5), `e2e_estudio.js` (20: repaso, dudé, ⭐, nota, filtros, buscador, respaldo), `e2e_oficial.js` (15: simulacro oficial, mapa, proyección, historial), `e2e_b3.js` (16: oscuro, letra, pregunta del día, comodín, teclado). Total esperado: 145/145.
- **2026-12-02:** `e2e_bloqueo.js` (20: marca fija + Desmarcar) y `e2e_t40.js` (40: pager, mapa, pestañas, barras fijas, consejos, aviso ENAM, respaldo malicioso, CSP). Las pruebas antiguas llevan una línea `// T-40` que corre el banco en "lista", apaga los consejos y abre plegables/pestañas (`_tmp/pruebas/_inyectar_t40.py`). **Total esperado: 350/350** (21 scripts; `e2e_aprendizaje.js` 22: repaso adaptativo, me cuestan, intercalado, qué tan lista; `e2e_reportar.js` 17; `e2e_css.js` 22: tiempo 50 s sin cálculo, CSS, datos, config y JS separados, reglas intactas, huella del banco, CSP estricta, servidor, sin internet y doble clic).
- Medir scroll: `node _tmp/ux/medir_t40.js 390 844 t40w390` (pantallas de scroll por vista).
- `preview.js` → captura de las 5 caras de Doki en `$env:SHOT`.
- `live.js` → espera a que GitHub Pages publique la versión nueva y la valida.

```powershell
$env:PW_PATH = "<ruta a node_modules\playwright en npm-cache\_npx>"
$env:PW_EXE  = "<ruta a chrome-headless-shell.exe en ms-playwright>"
$env:SHOT    = "_tmp\shot.png"
node _tmp\pruebas\e2e.js
```

- Navegar a `http://127.0.0.1:8765/index.html`.
- Contar `.q-card` (500 en "Todas").
- Clic en `.q-card:first-child .opt:first-child`; verificar `.result` visible y `.deep-btn` visible.
- Recargar y verificar `.opt.selected` = 1.
- Flash: elegir `data-n="10"` (o `#flashCustomN`), `#flashStart`, responder, `#flashNext`, verificar `#flashPhaseDone` visible.
- Plan: `#appNav [data-view="plan"]`, set `#planScope/#planDays/#planDaily/#planFocus/#planStart`, clic `#planCreate`; verificar `serums_progress.plan.days.length`.
- Desmarcar: clic `#btnReset`; `serums_marks` = `{}` pero `serums_progress.daily`/`badges` siguen.
- Reiniciar: `#appNav [data-view="progreso"]` → `#progressReset` (aceptar confirm); `serums_progress` = null pero `serums_marks` sigue.
- Limpiar el `localStorage` de prueba al terminar.
- Metas: `#taskAdd` → set `#taskTitle/#taskType/#taskDate/#taskAmount` → click → verificar `#taskList .task-row` y `#tasksSummary`.
- Toggle: click en `[data-check]` → verificar `#taskList .task-row.done` y `taskStreak`.

## 4. Publicación

Solo si corresponde: abrir la URL de Pages y forzar recarga (Ctrl+F5). Debe mostrar el conteo nuevo.

## Trampas conocidas

- `EXAMES` es `const` dentro del script: **no** está en `window`.
- El chip "Todas" es `data-exam="todas"` (con a).
- Un falso negativo típico: contar `.chip` en vez de `.q-card`.
- El servidor de prueba hay que cerrarlo al terminar (mata el proceso).
- **Todo temporal del proyecto va en `_tmp/` dentro de la carpeta** (pruebas, capturas, respaldos, JS extraído). Nunca en `%TEMP%` ni fuera del proyecto (pedido del usuario, 2026-11-30).

## Al cerrar

- [ ] `node --check` de los 3 JS OK, `tools/version.py` OK y `script 0 3 | style 0 0`.
- [ ] `stats` y `check` OK.
- [ ] Certificación por tema (filas 28–31) y mascota/colores (fila 32) probados.
- [ ] Checklist de navegador completo (incluye nav/plan/progreso).
- [ ] `serums_marks` y `serums_progress` se borran por separado.
- [ ] Quiz por tema probado (chips → tema → inicio → veredicto).
- [ ] Plan con meta % (RN-29): preview muestra meta y daily derivado; crear plan guarda `plan.goal`.
- [ ] Servidor cerrado y temporales propios borrados.
- [ ] Si cambió el comportamiento: actualiza `docs/05_TAREAS_Y_CHANGELOG.md` y `NOTES.md`.
