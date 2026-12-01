# Documentación — Banco de preguntas · Salud Ocupacional y ENAM (Medicina Humana, Perú)

> **Proyecto:** app web móvil de práctica de preguntas para **Salud Ocupacional (SERUMS/ENCAPS)** y **ENAM** (Medicina Humana, Perú).
> **Ubicación:** `C:\Users\sambrosio_hnc\MOCKUP`
> **Versión documentada:** v0.10 (3020 preguntas, dos secciones, Simulacro + Flash, plan, progreso y etiquetado) — 2026-12-01.
> **Próxima versión:** v0.11 (casos borde T-08, tests T-09, deploy/PWA T-10) — ver `05_TAREAS_Y_CHANGELOG.md`.

Este paquete de documentación existe para poder **continuar el proyecto en otra IA o en otra sesión** sin perder reglas, decisiones ni contexto.

## Cómo leer esta documentación

| Nº | Archivo | Contenido |
|---|---|---|
| 00 | `00_INDICE.md` | Este archivo. Mapa general y cómo correr la app. |
| 01 | `01_ARQUITECTURA_Y_DATOS.md` | Archivos, tecnologías, flujo de datos, esquema de preguntas, `localStorage`, herramientas. |
| 02 | `02_REGLAS_NEGOCIO.md` | Reglas de negocio numeradas (RN-xx): modos, tiempo, puntaje, fuentes, persistencia. |
| 03 | `03_ESPEC_MODOS.md` | Especificación funcional detallada de **Modo Simulacro** y **Modo Flash**, con criterios de aceptación. |
| 04 | `04_GUIA_TRASPASO.md` | Guía para retomar en otra IA: invariantes, qué tocar / qué no, checklist de pruebas. |
| 05 | `05_TAREAS_Y_CHANGELOG.md` | Lista de tareas ordenadas (T-xx) + historial de versiones. |
| 06 | `06_ETIQUETADO.md` | Protocolo de etiquetado por pregunta, taxonomía base y flujo con apoyo. |
| 07 | `../AGENTS.md` + `../ARNES.md` + `../.opencode/` | **Arnés**: reglas auto-cargadas, 5 skills, 4 comandos y manual humano. |

## Resumen en 12 líneas

- App estática (HTML/CSS/JS puro, sin framework ni build).
- **3020 preguntas** en **dos secciones**:
  - **Salud Ocupacional** (ex-SERUMS/ENCAPS): **500** oficiales MINSA con clave — 2024-II-I, 2025-I, 2025-II, 2026-I, 2026-II.
  - **ENAM**: **2520** de **14 exámenes oficiales ASPEFAM** (2020–2026, 180 c/u). Enunciados oficiales; **clave elaborada, no oficial** (ASPEFAM no publica clave).
- Cada sección tiene panel general (exámenes + preguntas) y práctica dividida en **Simulacro | Flash**.
- Datos en `serums_banco_data.js` (fuente única) y **embebidos** en `index.html` (app autocontenida).
- **Simulacro**: filtra por examen, marca → corrige al instante + botón IA; marcas persisten.
- **Flash**: N preguntas al azar (filtrable por examen y tema), conteo regresivo de **72 s por pregunta**; resultado al final.
- **Mi plan | Progreso**: metas por días con meta en % del examen, quiz y certificación por tema, medallas y mascota Pacha.
- **Etiquetado manual por pregunta** (`🏷 Tema ✎`): tema libre por tarjeta, persistente y exportable/importable como JSON.
- **0 duplicados dentro del mismo examen**; 152 repetidas entre exámenes se conservan y se marcan (`meta.repetida_de`).
- Anti-duplicado por huella SHA-1 del enunciado normalizado; banco renderizado por tandas de 30.
- Sin login, sin backend. Solo el enlace a ChatGPT sale a internet.
- Herramientas: `tools/registro.py`, `tools/sync_index.py`, `tools/parse_examprazol.py`.

## Cómo correr la app localmente

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
python -m http.server 8765 --bind 127.0.0.1
# abrir http://127.0.0.1:8765/index.html
```
> El navegador embebido bloquea `file://`; por eso se sirve por HTTP. Doble clic en `index.html` también funciona en un navegador común.

## Cómo sumar preguntas

Ver `01_ARQUITECTURA_Y_DATOS.md` §"Agregar preguntas" y `PLAN_MANANA.md` en la raíz (flujo `entregar → registro.py import → sync_index.py`).

## Estado actual (implementado vs planificado)

| Capacidad | Estado |
|---|---|
| Dos secciones (Salud Ocupacional y ENAM) con panel propio | ✅ Implementado (RN-35, T-17) |
| Banco 500 SERUMS + 2520 ENAM (3020) | ✅ Implementado (T-18) |
| Marcar → corregir al instante (Simulacro) | ✅ Implementado |
| Botón "Adentrarse con IA" | ✅ Implementado (deep-link corregido, RN-13) |
| Persistencia de marcas (`localStorage`) | ✅ Implementado |
| "Desmarcar" (solo marcas de la sección activa) | ✅ Implementado |
| Modo Flash (N preguntas + timer 72 s) | ✅ Implementado (RN-08) |
| Flash por examen y por tema | ✅ Implementado (RN-28) |
| Resultados del Flash al final | ✅ Implementado |
| Mi plan (días, metas, meta en % del examen) | ✅ Implementado (RN-21, RN-29) |
| Progreso, rachas, % con colores, mascota Pacha | ✅ Implementado (RN-30…RN-33) |
| Certificación por tema con medallas | ✅ Implementado (RN-30) |
| Etiquetado manual por pregunta + exportar/importar JSON | ✅ Implementado (RN-34, T-16) |
| Guardar resultado del Flash como imagen | 🟡 Planificado |
| Casos borde y tests automáticos | 🟡 Pendiente (T-08, T-09) |
| PWA / deploy afinado | 🟡 Pendiente (T-10) |
