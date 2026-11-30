# AGENTS.md — Banco SERUMS Medicina Humana (Perú)

> **Este archivo se carga automáticamente al abrir la carpeta.** Léelo antes de tocar código.
> Arnés completo: `.opencode/` (skills + comandos). Manual para la persona: `ARNES.md`.
> Documentación de fondo: `docs/00_INDICE.md` … `docs/05_TAREAS_Y_CHANGELOG.md`.

## 1. Qué es el proyecto

App web **estática** (HTML + CSS + JS puro, sin framework ni build) para practicar preguntas del examen **SERUMS/ENCAPS de Medicina Humana (Perú)**. Corre en el navegador, sin login ni backend. El único tráfico externo es el deep-link a ChatGPT.

## 2. Estado actual (2026-11-30)

- **500 preguntas** oficiales con clave MINSA: `2024-II-I`, `2025-I`, `2025-II`, `2026-I`, `2026-II` (100 cada una). 0 duplicados.
- **Dos modos**:
  - **Simulacro**: se recorre el banco, se marca y se corrige al instante.
  - **Flash**: N preguntas al azar contra reloj (**72 s por pregunta**), resultados al final.
- Marcas del Simulacro persisten en `localStorage['serums_marks']`. Flash es efímero.
- Deploy: **GitHub Pages** del repo `Serkio-I/SERUMS_WEB_TEST`, entrada `index.html`.
- **Practicar | Mi plan | Progreso**: plan con metas y meta en %, quiz por tema, **certificación por tema** con medallas, mascota y % con colores (T-11…T-15). 30 medallas.
- Pendientes: T-08 (casos borde), T-09 (docs/tests), T-10 (deploy/PWA), importar 2024-II-II (→600), generar 25 de anemia.

## 3. Dónde está todo

| Ruta | Rol | ¿Editar? |
|---|---|---|
| `index.html` | **La app**: CSS + HTML + JS + datos embebidos | Sí, con cuidado (skill `serums-app`) |
| `serums_banco_data.js` | **Fuente única de datos** (`const EXAMES = {...}`) | Sí, solo vía `tools/` (skill `serums-datos`) |
| `tools/registro.py` | `build` / `stats` / `check` / `import` + anti-duplicado SHA-1 | Sí |
| `tools/sync_index.py` | Re-embebe datos en `index.html` y regenera pestañas | Sí |
| `tools/parse_examprazol.py` | Extrae exámenes oficiales de examprazol | Sí |
| `banco_registro.json` | Huellas SHA-1 (500), anti-solape | No a mano |
| `docs/` | Arquitectura, reglas (RN-xx), spec de modos, traspaso, tareas | Sí |
| `PLAN_MANANA.md` | Plan operativo del día siguiente | Sí |
| `NOTES.md` | Estado corto del proyecto | Sí |
| `normas/` | PDFs oficiales + fichas coteadas | No |
| `.opencode/` | **Arnés**: skills y comandos | Sí (skill `serums-arnes`) |
| `ARNES.md` | Manual humano del arnés | Sí |

## 4. Invariantes (NO romper)

1. `EXAMES` mantiene el formato de `docs/01_ARQUITECTURA_Y_DATOS.md` §4.
2. Cada pregunta: **4 opciones** con prefijo `"X. "` y `ans.letra` válida.
3. Después de `registro.py import` → **siempre** `python tools/sync_index.py`.
4. La app debe abrir con **doble clic** (sin servidor) y en GitHub Pages.
5. No romper `localStorage['serums_marks']` (marcas del Simulacro).
6. Mobile-first (~360–480 px). **Sin frameworks, sin CDN, sin build.**
7. Textos en **español, tuteo neutro peruano**. Sin voseo.
8. No persistir datos personales ni credenciales.

## 5. Comandos

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
python tools/registro.py stats      # conteos por examen
python tools/registro.py check      # duplicados (debe dar 0)
python tools/registro.py import <archivo.json>
python tools/sync_index.py          # re-embebe datos en index.html
python -m http.server 8765 --bind 127.0.0.1   # probar en navegador
node --check <archivo.js>           # validar sintaxis del JS extraído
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

Comandos rápidos: `/serums-test`, `/serums-nueva-pregunta`, `/serums-deploy`, `/serums-estado`.

## 7. Reglas de producto

- Resultado primero; informes con tablas cuando hay 3+ opciones.
- No inventar reglas: están en `docs/02_REGLAS_NEGOCIO.md`.
- No cambiar los **72 s/pregunta** sin confirmación explícita (RN-08).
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

## 9. Cómo actualizar este arnés

1. Instrucción nueva y puntual → agrégala a la tabla §8 con fecha.
2. Workflow que se repite → crea o edita una skill en `.opencode/skills/`.
3. Acción de un paso → crea un comando en `.opencode/commands/`.
4. Actualiza `.opencode/README.md` y `ARNES.md` si cambia la estructura.
5. Verifica con el checklist de `serums-verificar`.

**No borres una skill sin mover su contenido útil a `docs/`.**
