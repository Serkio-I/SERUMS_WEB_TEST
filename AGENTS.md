# AGENTS.md — Banco SERUMS Medicina Humana (Perú)

> **Este archivo se carga automáticamente al abrir la carpeta.** Léelo antes de tocar código.
> Arnés completo: `.opencode/` (skills + comandos). Manual para la persona: `ARNES.md`.
> Documentación de fondo: `docs/00_INDICE.md` … `docs/05_TAREAS_Y_CHANGELOG.md`.

## 1. Qué es el proyecto

App web **estática** (HTML + CSS + JS puro, sin framework ni build) para practicar preguntas del examen **SERUMS/ENCAPS de Medicina Humana (Perú)**. Corre en el navegador, sin login ni backend. El único tráfico externo es el deep-link a ChatGPT.

## 2. Estado actual (2026-12-01)

- **3389 preguntas** (3020 oficiales + 25 generadas de anemia + 344 Banco Selecto) en **dos secciones**:
  - **Salud Ocupacional** (ex-SERUMS/ENCAPS): **500** oficiales con clave MINSA — `2024-II-I`, `2025-I`, `2025-II`, `2026-I`, `2026-II` (100 cada uno) + `GEN-ANEMIA` (25 generadas, cotejadas con NTS 213, no oficiales). 2024-II · Medicina II = mismo examen que Medicina I (no se importa).
  - **ENAM**: **2520** de **14 exámenes oficiales ASPEFAM** (2020–2026, 180 c/u), enunciados oficiales y **clave elaborada (no oficial)** + **Banco Selecto** (344, la academia, 8 especialidades, clave de la academia).
- **0 duplicados dentro del mismo examen**; 152 repetidas entre exámenes (versión preinternos 2025) conservadas para no mutilar exámenes, marcadas `meta.repetida_de`.
- **Dos modos**: **Práctica libre** (recorrer y corregir al instante, con Desmarcar) y **Flash** (N al azar, 50 s/pregunta, respuesta definitiva).
- **Aprendizaje (v0.18.0)**: repaso adaptativo + 🧱 Me cuestan (RN-39/39b), **Tus preguntas del día** con la pregunta del día, fallas × peso e intercalado (RN-46), **¿Qué tan lista estás?** (RN-47), **⚠️ Reportar** (RN-48).
- **Código modular**: `index.html` (HTML) + `css/app.css` + `datos/banco.js` (generado) + `js/config.js` (reglas/ajustes/versión) + `js/app.js`. Versión: `python tools/version.py X.Y.Z`.
- **Etiquetado manual por pregunta** (RN-34): `🏷 Tema ✎` por tarjeta, editor no invasivo, `localStorage['serums_topics']`, exportar/importar JSON. Protocolo: `docs/06_ETIQUETADO.md`.
- Marcas del Simulacro persisten en `localStorage['serums_marks']`. Flash es efímero.
- Sección activa en `localStorage['serums_area']`.
- Deploy: **GitHub Pages** del repo `Serkio-I/SERUMS_WEB_TEST`, entrada `index.html`.
- **Practicar | Mi plan | Progreso**: plan con metas, meta en %, quiz por tema, **certificación por tema** con medallas, mascota **Pacha** y % con colores. **30 medallas**.
- **Todo etiquetado según el temario oficial** (RN-37): `meta.tema/area/subarea`; Progreso › "Temario oficial" (peso ASPEFAM y prioridad) y "Mi consultorio".
- PWA instalable ("Pacha Med", `manifest.webmanifest` + `sw.js`).
- Estudio inteligente: repaso espaciado (`serums_review`), simulacro oficial por tabla ASPEFAM/MINSA con nota proyectada e historial, modo oscuro, pregunta del día, respaldo.
- Pendientes: subtemas oficiales SERUMS de Medicina (PDF de gob.pe que la usuaria debe bajar), OCR NTS 246 (inmunizaciones) para generar más.

## 3. Dónde está todo

| Ruta | Rol | ¿Editar? |
|---|---|---|
| `index.html` | **La app**: solo HTML (desde T-44) | Sí, con cuidado (skill `serums-app`) |
| `css/app.css` | Estilos (T-43) | Sí |
| `js/app.js` | Lógica de la app (T-44) | Sí, con cuidado (skill `serums-app`) |
| `datos/banco.js` | `EXAMES`, `EXAM_LABELS`, `BANK_VERSION` (T-45). **Generado** por `sync_index.py` | **No a mano** |
| `js/config.js` | `APP_CONFIG` (T-46): versión, **reglas** (50 s por pregunta, certificación, repaso) y **ajustes** (tandas, colores del %, música, letra, voz) | Ajustes sí; reglas solo con confirmación |
| `tools/version.py` | Sube la versión en config.js, `?v=` de index.html y caché de sw.js a la vez | Sí |
| `serums_banco_data.js` | **Fuente única de datos** (`const EXAMES = {...}`) | Sí, solo vía `tools/` (skill `serums-datos`) |
| `tools/registro.py` | `build` / `stats` / `check` / `import` + anti-duplicado SHA-1 | Sí |
| `tools/sync_index.py` | Re-embebe datos en `index.html` y regenera pestañas | Sí |
| `tools/parse_examprazol.py` | Extrae exámenes oficiales de examprazol | Sí |
| `tools/parse_banco_selecto.py` | Extrae solucionarios la academia (clave en verde) | Sí |
| `tools/etiquetar.py` + `tools/taxonomia_oficial.json` | Etiquetado por temario oficial (export/apply/report) | Sí |
| `tools/servidor_pruebas.js` | Servidor local para Playwright (reemplaza `python -m http.server`) | Sí |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | PWA instalable y sin internet | Sí, con cuidado |
| `banco_registro.json` | Huellas SHA-1 por examen, anti-solape | No a mano |
| `docs/` | Arquitectura, reglas (RN-xx), spec de modos, traspaso, tareas | Sí |
| `docs/06_ETIQUETADO.md` | Protocolo y taxonomía para etiquetar preguntas con apoyo | Sí |
| `docs/08_PLAN_DESPLIEGUE.md` | Estructura 1k→10k, pasos, costos y trazabilidad (versión, tags, auditoría) | Sí |
| `docs/07_SEGURIDAD_Y_ESCALADO.md` | Vulnerabilidades, modelo de amenazas, plan para cobrar (Supabase/RLS, Yape, legal Perú) | Sí |
| `PLAN_MANANA.md` | Plan operativo del día siguiente | Sí |
| `NOTES.md` | Estado corto del proyecto | Sí |
| `normas/` | PDFs oficiales + fichas coteadas | No |
| `.opencode/` | **Arnés**: skills y comandos | Sí (skill `serums-arnes`) |
| `ARNES.md` | Manual humano del arnés | Sí |

## 4. Invariantes (NO romper)

1. `EXAMES` mantiene el formato de `docs/01_ARQUITECTURA_Y_DATOS.md` §4.
2. Cada pregunta: **4 opciones** con prefijo `"X. "` y `ans.letra` válida.
3. Después de `registro.py import` → **siempre** `python tools/sync_index.py` (regenera `datos/banco.js` completo).
4. La app debe abrir con **doble clic** (sin servidor) y en GitHub Pages.
5. No romper `localStorage['serums_marks']` (marcas), `['serums_progress']` (plan/progreso), `['serums_topics']` (etiquetas manuales), `['serums_profile']` (especialidad soñada, títulos, tema, letra y `bankLayout`), `['serums_review']` (repaso espaciado, ⭐, notas, dudas) ni `['serums_hints']` (consejos vistos) ni `['serums_reports']` (reportes de preguntas, T-48). `serums_review` guarda además `s` y `d` del repaso adaptativo (T-49) y `serums_profile.readyHist` la tendencia de "¿Qué tan lista estás?" (T-51). El respaldo exporta todo lo `serums_*`.
6. Mobile-first (~360–480 px). **Sin frameworks, sin CDN, sin build.**
7. Textos en **español, tuteo neutro peruano**. Sin voseo.
8. No persistir datos personales ni credenciales.
9. **Claves ENAM no oficiales**: nunca presentarlas como oficiales. `meta.status = "clave_no_oficial"` y aviso visible.
10. **0 duplicados dentro del mismo examen**; las repetidas entre exámenes se conservan y se marcan (`meta.repetida_de`).
11. **Cero IA y cero servicios dentro de la página.** Ninguna función de la app llama a IA, APIs ni servidores (ni `fetch` a terceros, ni reconocimiento de voz, ni analítica). Todo funciona con el propio código y datos locales. La IA solo se usa **para construir** (programar, etiquetar, generar contenido que queda guardado en los datos). Únicas salidas permitidas, y solo si la usuaria toca: el enlace "Adéntrate con la IA" (abre ChatGPT en otra pestaña), "Compartir" del Recap (menú del propio celular), "▶️ Abrir en Spotify" del Flash (enlace a Spotify o a su playlist guardada), "Enviar" de Mis reportes (abre el correo o WhatsApp de la alumna hacia el contacto del proyecto, solo si está configurado; T-48b) y los archivos que la app genera localmente (respaldo, PDF, recordatorio .ics). `sw.js` solo cachea archivos del mismo origen.

## 5. Comandos

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
python tools/registro.py stats      # conteos por examen
python tools/registro.py check      # duplicados (debe dar 0)
python tools/registro.py import <archivo.json>
python tools/sync_index.py          # re-embebe datos en index.html
node tools/servidor_pruebas.js 8765            # probar en navegador (el de Python cuelga a ratos con 3.7 MB)
python tools/etiquetar.py report                # temas/áreas por sección
node --check js/app.js              # validar sintaxis del JS
python tools/version.py             # versión coherente en config.js, index.html y sw.js
python tools/version.py 0.16.1      # subir versión en todos lados (al publicar)
```

> Shell es **PowerShell**: no usar `&&`, `grep`, `sed`, `wc`, `head`. Usar `python` y `node`.

## 6. Flujo de trabajo (qué skill cargar)

| Si la tarea es… | Carga |
|---|---|
| Tocar UI, botones, modos, estilos | `serums-app` |
| Agregar/importar preguntas | `serums-datos` |
| Probar que no se rompió | `serums-verificar` |
| Publicar en GitHub Pages | `serums-deploy` |
| Cambiar el arnés o registrar instrucciones | `serums-arnes` |

Comandos rápidos: `/serums-retomar` (al empezar), `/serums-cierre` (al terminar), `/serums-test`, `/serums-nueva-pregunta`, `/serums-deploy`, `/serums-estado`. Están en `.opencode/commands/` y copiados en `.claude/commands/`.

## 7. Reglas de producto

- Resultado primero; informes con tablas cuando hay 3+ opciones.
- No inventar reglas: están en `docs/02_REGLAS_NEGOCIO.md`.
- No cambiar los **50 s/pregunta** sin confirmación explícita (RN-08). Se cambian solo en `js/config.js` (`reglas.segundosPorPregunta`).
- No reescribir `index.html` completo de golpe: cambios incrementales y probados.
- Toda tarea nueva se anota en `docs/05_TAREAS_Y_CHANGELOG.md`.

## 8. Decisiones e instrucciones del usuario (registro)

> **Regla:** cada instrucción nueva del usuario se agrega acá con fecha y dónde quedó. Así el arnés mejora con el uso y otra IA entiende el porqué.

| Fecha | Instrucción / decisión | Dónde quedó |
|---|---|---|
| 2026-11-20 | Marcas persistentes; botón "Desmarcar" borra solo las marcas de la pestaña activa (no las preguntas) | `index.html`, RN-16 |
| 2026-11-24 | 72 s por pregunta; banco a 500; modos Simulacro/Flash | `docs/`, `index.html` |
| 2026-11-30 | Crear arnés del proyecto (skills + comandos + AGENTS.md) para que otra IA continúe | `.opencode/`, `ARNES.md` |
| 2026-11-30 | Idioma de la app y de las respuestas: **tuteo neutro peruano**, sin voseo | este archivo, `AGENTS.md` global |
| 2026-11-30 | El token del remote se deja como está (decisión del usuario). No imprimirlo ni commitearlo | — |
| 2026-11-30 | Sección **Practicar** (Libre + Flash), plan semanal/mensual/anual por días, progreso, rachas, tiempo en app, medallas y refuerzos tipo compañero | `index.html`, RN-21…RN-26, T-11 |
| 2026-11-30 | “Desmarcar” nunca borra preguntas ni progreso; “Reiniciar progreso” nunca borra marcas | `index.html`, RN-24 |
| 2026-11-30 | El plan debe ser **personalizado** (temas/metas propias, % avance, rachas, cuenta regresiva), no solo preguntas | `index.html`, RN-27, T-12 |
| 2026-11-30 | El quiz debe ser **por tema** (etiquetar preguntas → reforzo por tema) | `index.html`, RN-28, T-13 |
| 2026-11-30 | Las **metas de estudio se fijan en % del examen** (0–100) y la app las **divide en preguntas/día** (`round(pct/100 × preguntas del examen / días del plan)`); el plan guarda `plan.goal = { exam, pct }` | `index.html`, RN-29, T-14 |
| 2026-11-30 | **Certificar temas con medalla** (miniquiz máx. 20, aprueba con 75 %), **mascota** según el avance del día y **% con colores** rojo/naranja/verde/amarillo | `index.html`, RN-30…RN-33, T-15 |
| 2026-11-30 | **Todo lo del proyecto se guarda dentro de la carpeta, aunque sea temporal**: pruebas, capturas y respaldos van en `_tmp/` (ignorado por git), nunca en `%TEMP%` ni fuera | `.gitignore`, skill `serums-verificar` |
| 2026-11-30 | Mascota: ni emojis ni “Doki” (médico humano, se veía infantil y muy pequeño). Ahora es **Pacha, alpaca doctora** en SVG propio: animada, estilo app de hábitos, amigable para chicas **sin rosado** (crema + violeta + turquesa), **grande** en Practicar (84 px + globo) y Progreso (120 px). No copiar personajes de otras apps | `index.html` (`mascotSVG`, `moodLine`), RN-32 |
| 2026-11-30 | Lección: el commit `b0409e9` rompió producción (script anidado, CSS fuera de `<style>`, `docs/05` sobrescrito). **Antes de commitear: 1 solo `<script>` y 1 solo `<style>`, `node --check` y Playwright.** Restaurado y reimplementado | `docs/05` (T-15), skill `serums-verificar` |
| 2026-12-01 | **Dos secciones**: todo lo SERUMS pasa a llamarse **Salud Ocupacional**; **ENAM** es sección nueva. Cada una con panel general y práctica (Simulacro/Flash) | `index.html`, RN-35, T-17 |
| 2026-12-01 | **Material ENAM completo**: los 14 exámenes oficiales ASPEFAM 2020–2026 (2520 preguntas) cargados enteros en Simulacros. Clave **no oficial** (ASPEFAM no publica clave), dicho en la app | `serums_banco_data.js`, RN-36, T-18 |
| 2026-12-01 | **Etiquetado por pregunta**: botón `🏷 Tema ✎` no invasivo, el usuario/apoyo escribe el tema, se guarda y re-etiqueta la pregunta; exportar/importar JSON | `index.html`, RN-34, `docs/06_ETIQUETADO.md`, T-16 |
| 2026-12-01 | **Rediseño v2** ("sin miedo a ser disruptivos"): UI/UX pensada para médicas ~25 años que las motive en cada pantalla, conservando la esencia (Pacha, secciones, modos, plan, medallas). Paleta "Pacha lila" sin rosado, nav inferior, feedback ✓/✕, confeti, Desmarcar con deshacer. En Flash **no** se revela la clave hasta el final | `index.html`, T-19, `_tmp/pruebas/e2e_v2.js` |
| 2026-12-01 | **Personalización por especialidad** sin infantilizar: íconos SVG de línea por área médica, "Mi consultorio" con niveles, especialidad soñada y medallas "Médica / Médico / Especialista". Preferencias en `serums_profile` (no se borra con Reiniciar progreso) | `index.html`, T-20 |
| 2026-12-01 | **Etiquetar guiándose por los temarios oficiales** (ENAM y SERUMS, "para internado de médicos"), especialmente ENAM, manteniendo el botón de edición | `tools/taxonomia_oficial.json`, `tools/etiquetar.py`, RN-37, T-21 |
| 2026-12-01 | "Revisa todo lo que nos falta para culminar": casos borde Flash, PWA, pruebas, 25 de anemia, 2024-II-II (resultó duplicado) | T-08…T-10, T-22 |
| 2026-12-01 | El selector de **temas del Flash debe ser de opción múltiple** | `index.html` (`flash.topics`), T-23 |
| 2026-12-01 | **Exámenes también de opción múltiple** (Simulacro y Flash) | `index.html` (`areaExamFilter` como lista), T-24 |
| 2026-12-01 | **La app NO muestra explicaciones** aunque los datos traigan `meta.explicacion` (2591): la explicación se pide con "Adéntrate en esta pregunta con la IA", que da detalle según la necesidad y es gratis. No "arreglarlo" | `index.html` (`deepUrl`), RN-13 |
| 2026-12-01 | **Banco Selecto** importado en la app pública por decisión de la usuaria (344, `ENAM-BANCO-SELECTO`, clave de la academia leída del solucionario en verde). Ocultarlo/mover a otro hosting se evaluará después (seguridad) | `tools/parse_banco_selecto.py`, T-25 |
| 2026-12-01 | "Llevarla al siguiente nivel": repaso espaciado, dudé/⭐/notas, filtros y buscador, respaldo, simulacro oficial por tabla, nota proyectada, historial, modo oscuro, letra, pregunta del día, comodín, teclado | `index.html`, T-27…T-29, RN-39…RN-41 |
| 2026-12-01 | La imagen para compartir debe tener **vibra de resumen anual tipo Spotify** (sin copiar su marca): formato historia, paletas a elegir y "Mi Recap" en historias | `index.html` (Recap), T-30 |
| 2026-12-01 | App como **entrenadora personal**: "Mi sesión de hoy" de un toque y "Lo que más toman" con frecuencia real de los exámenes oficiales; cuenta regresiva al examen | `index.html`, T-31 |
| 2026-12-01 | **Modo escucha sin IA ni internet**: solo voz instalada en el celular; nada se envía ni se comparte. Todo en el código de la app | `index.html` (`ttsSpeak`), T-32 |
| 2026-12-01 | "Full código: ni por error usar IA en alguna función de la página; la IA solo se usa para construirla". Nada se sube ni se comparte por la app | invariante 11 |
| 2026-12-01 | Flash con **música**: duración de la ronda en canciones (≈ 3.5 min) con niveles Sencillo/EP/Álbum/Concierto/Festival que motivan a hacer más preguntas; enlace a Spotify y playlists propias guardadas en local | `index.html`, T-37 |
| 2026-12-01 | Cuaderno de errores imprimible, ritmo por pregunta, recordatorio .ics y accesorios de Pacha | T-33…T-36 |
| 2026-12-01 | Las repetidas **entre exámenes** se conservan (cada examen completo); el anti-duplicado solo aplica dentro del mismo examen | `tools/registro.py`, RN-03, invariante 10 |
| 2026-12-02 | Comando para **retomar como un empleado** (dónde quedamos, pendientes que dijo, aristas) y otro para dejar el traspaso al cerrar | `/serums-retomar`, `/serums-cierre` (`.opencode/commands/` + `.claude/commands/`) |
| 2026-12-02 | **En cualquier modo la marca queda fija** (aunque sea incorrecta) y se pasa a la siguiente; solo cambia con Desmarcar | `index.html`, RN-42, T-39 |
| 2026-12-02 | **Demasiado scroll**: pensarla como app de celular (revisión de diseñadores UI/UX móviles) | `index.html`, RN-43, T-40, `_tmp/ux/AUDITORIA_UX.md` |
| 2026-12-02 | **Tooltips en puntos clave** que expliquen las funciones | `index.html` (`HINTS`), RN-44 |
| 2026-12-02 | "Simulacro" del banco pasa a **Práctica libre** (con Desmarcar); **Flash y simulacro oficial sin Desmarcar**: aciertan o fallan, para usar repaso y cuaderno | `index.html`, RN-42, T-42 |
| 2026-12-02 | **Quitar la marca de la academia**: queda solo "Banco Selecto" con sus etiquetas; pedir permiso escrito antes de vender | datos + `tools/parse_banco_selecto.py`, T-42 |
| 2026-12-02 | Estructura para **1 000 → 10 000 usuarias**, fuera del repo público; todo **rastreable** y el código listo para pequeñas variaciones | `docs/08_PLAN_DESPLIEGUE.md`, `APP_VERSION` |
| 2026-12-02 | Avanzar en **cambios pequeños, sin romper nada**: primero el CSS a `css/app.css` (idéntico pixel a pixel) | `css/app.css`, `sw.js`, T-43 |
| 2026-12-02 | Cambio pequeño 2: JS a `js/app.js` y CSP sin `'unsafe-inline'` en scripts (idéntico pixel a pixel) | `js/app.js`, `tools/sync_index.py`, T-44 |
| 2026-12-02 | Cambio pequeño 3: datos a `datos/banco.js` con huella `BANK_VERSION` visible en Ajustes y en el respaldo | `datos/banco.js`, `tools/sync_index.py`, T-45 |
| 2026-12-02 | "¿Lo estás documentando para darle seguimiento?": cada cambio queda en docs/05 (T-xx + changelog), §8, commit y tag por versión | `docs/05`, git tags |
| 2026-12-02 | Cambio pequeño 4: `js/config.js` (reglas y ajustes en un solo lugar) + `tools/version.py` | `js/config.js`, `tools/version.py`, T-46 |
| 2026-12-02 | **RN-08 cambia: 50 s por pregunta** (180 preguntas en 2 h 30 min). Sin mostrar el cálculo "N × s": solo "tiempo estimado · 50 s por pregunta". Ajustar Flash y canciones | `js/config.js`, `js/app.js`, `index.html`, RN-08, T-47 |
| 2026-12-02 | **Botón Reportar pregunta** con opciones rápidas "bien bacán" (banco y Flash) | `js/app.js` (`openReportSheet`), `serums_reports`, T-48 |
| 2026-12-02 | "El reporte solo debería llegarme a mí": hoy queda local (copiar/descargar). **Decisión pendiente** de la usuaria sobre cómo le llega (WhatsApp/correo dedicado ahora, o Supabase con RLS en fase 2) | T-48, `docs/07` §8 |
| 2026-12-02 | Qué le falta según expertos/apps: **sí** repaso adaptativo (1), "me cuestan" (2), preguntas del día con la pregunta del día y fallas × peso (3), qué tan lista estás (4) e intercalado (7). **No aún**: % de otras alumnas (5, requiere login) ni explicaciones (6, requiere apoyo pedagógico) | `js/app.js`, `js/config.js`, RN-39/39b/46/47, T-49…T-51 |
| 2026-12-02 | "¿Con un correo a secas me llega el reporte?": botón Enviar por correo/WhatsApp que solo aparece si se pone un **contacto del proyecto** en `js/config.js → contacto` (excepción a la invariante 11, pendiente de su contacto) | `js/config.js`, RN-48, T-48b |
| 2026-12-02 | Revisar **seguridad y escalado para cobrar** (suscripción o Yape con activación manual, login, Supabase, términos y reembolsos) | `docs/07_SEGURIDAD_Y_ESCALADO.md`; arreglos inmediatos T-41. Decisiones pendientes de la usuaria en su §8 |

## 9. Cómo actualizar este arnés

1. Instrucción nueva y puntual → agrégala a la tabla §8 con fecha.
2. Workflow que se repite → crea o edita una skill en `.opencode/skills/`.
3. Acción de un paso → crea un comando en `.opencode/commands/`.
4. Actualiza `.opencode/README.md` y `ARNES.md` si cambia la estructura.
5. Verifica con el checklist de `serums-verificar`.

**No borres una skill sin mover su contenido útil a `docs/`.**
