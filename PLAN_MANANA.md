# Plan de trabajo — siguiente tanda (banco Salud Ocupacional + ENAM)

Actualizado: **2026-12-02**. Ubicación: `C:\Users\sambrosio_hnc\MOCKUP`.

> ## ⏸️ PUNTO DE RETOMA (2026-12-02, tarde) — empezar con `/serums-retomar`
> - **Publicado:** v0.15.1 → v0.17.0 en GitHub Pages (tags `v0.15.1` … `v0.17.0`). **v0.18.0 lista en local, sin publicar** (espera el OK de la usuaria y, si lo trae, el contacto para reportes).
> - **Hecho hoy (detalle en `docs/05`):**
>   - Cambios pequeños sin cambios visibles: CSS → `css/app.css` (T-43), JS → `js/app.js` + CSP estricta (T-44), datos → `datos/banco.js` con huella `BANK_VERSION` (T-45), `js/config.js` + `tools/version.py` (T-46).
>   - **RN-08 = 50 s por pregunta** (180 en 2 h 30 min), "tiempo estimado" sin cálculo; Flash, música y ritmo ajustados (T-47).
>   - **⚠️ Reportar pregunta** (T-48) + botón Enviar por correo/WhatsApp que aparece al poner un contacto del proyecto en `js/config.js → contacto` (T-48b).
>   - **Repaso adaptativo** + 🧱 Me cuestan (T-49), **Tus preguntas del día** con la pregunta del día, fallas × peso e intercalado (T-50), **¿Qué tan lista estás?** (T-51).
> - **Primera pregunta de mañana:** ¿publicamos la v0.18.0? ¿Ya tienes el correo/WhatsApp **del proyecto** (no personal) para los reportes?
> - **Decisiones que esperan a la usuaria:** contacto para reportes; `docs/07` §8 (A/B/C para cobrar, recomendado B freemium; Banco Selecto; repo privado; token; CAPTCHA; deep-link en Premium; contador y abogado).
> - **No aún (decisión de la usuaria):** "% de alumnas que acertó" (requiere login) y explicaciones (requiere apoyo pedagógico).
> - **Pendientes, en orden:**
>   1. Publicar v0.18.0 y verla en el celular.
>   2. Cuentas (correo del proyecto + Bitwarden + 2FA, GitHub privado `pacha-med`, Cloudflare) → `docs/08` §4b.
>   3. PDF de subtemas SERUMS de Medicina (gob.pe) → taxonomía; OCR NTS 246 (inmunizaciones).
>   4. UX de la auditoría: hoja inferior para nueva meta y certificar, carrusel "Próximos días", máximo 1 toast a la vez.
> - **Pruebas:** `node tools/servidor_pruebas.js 8765` + los **21** scripts de `_tmp/pruebas/` (lista en la skill `serums-verificar`); esperado **350/350**.
> - **Antes de cualquier commit:** 0 JS/CSS en línea (`css/app.css` + `datos/banco.js` + `js/config.js` + `js/app.js`), `node --check` de los JS, `python tools/version.py` OK, Playwright completo. Publicar: `python tools/version.py X.Y.Z` → commit → push → `git tag vX.Y.Z`.

## Estado al cerrar hoy

- **3020 preguntas** integradas y verificadas en la app (`index.html`).
  - Salud Ocupacional: 2024-II-I, 2025-I, 2025-II, 2026-I, 2026-II (100 c/u) — **500**
  - ENAM: 2020-E, 2020-O, 2021-E1, 2021-E2, 2023-O, 2024-E1, 2024-E2, 2024-O, 2025-E1, 2025-O, 2025-PRE, 2025-E2, 2026-E1, 2026-E2 (180 c/u) — **2520**
- App probada en navegador (local y producción): secciones, chips por sección, marcar→evaluar→IA, persistencia, “Desmarcar”, Flash por tema, plan con 19 exámenes, etiquetado con guardar/automático/importar, 390 px sin overflow.
- Verificaciones: `node --check` OK, 0 duplicados **dentro del mismo examen**, 152 repetidas entre exámenes conservadas.

## Cómo está armado (no romper)

| Archivo | Rol |
|---|---|
| `serums_banco_data.js` | **Fuente única de datos** (`EXAMES`, 3020 preguntas). |
| `index.html` | App. Tiene los datos **embebidos** (autocontenida). |
| `tools/registro.py` | `build` / `stats` / `check` / `import` + registro anti-solape v2 (`EXAMEN:n`). |
| `tools/sync_index.py` | Re-embebe datos en `index.html` y regenera etiquetas. **Correr SIEMPRE después de importar.** |
| `tools/parse_examprazol.py` | Extrae preguntas de páginas `/rendir` de examprazol. |
| `banco_registro.json` | Registro de huellas SHA-1 por examen (3020). |
| `docs/06_ETIQUETADO.md` | Protocolo y taxonomía del etiquetado por pregunta. |
| `normas/` | PDFs oficiales (NTS 246-2026 inmunizaciones, NTS 213-2024 anemia) + fichas coteadas. |

### Flujo estándar para sumar un examen oficial
```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
# 1) extraer (ejemplo: 2024-II Medicina II)
python tools/parse_examprazol.py "https://examprazol.com/examenes-pasados/serums-2024-ii-medicina-ii/rendir" "tools/_prueba_2024II-II.json" "2024-II-II" "MINSA - SERUMS 2024-II Medicina II" 2024
# 2) revisar que traiga 100, opts=4, letra válida (mismo chequeo que ya usamos)
# 3) importar
python tools/registro.py import tools/_import_2024II-II.json
# 4) sincronizar la app
python tools/sync_index.py
# 5) verificar
python tools/registro.py check
```
> Al importar, el archivo debe tener `"exam": "2024-II-II"` y `"meta": {"origen":"oficial","fuente":"...","anio":2024,"verificado":"<fecha>"}`. El `_prueba_*.json` sale con `exam:"TMP"`; cambiar a la clave real (o generar `_import_*.json` con un mini script, como se hizo hoy).

## Mañana — Paso 1: cerrar los oficiales 2024+ (100)

- **2024-II · Medicina II** → 100 preguntas oficiales, mismo parser. Deja el banco en **600**.
- Con esto se agota lo oficial SERUMS ≥ 2024 (piso fijado por el usuario). Lo anterior a 2024 NO se usa (cambió el examen).

## Mañana — Paso 2: generación coteada (meta 25)

**Áreas de trabajo (taxonomía para filtros):**
1. Salud pública y epidemiología
2. Gestión y administración en salud
3. Investigación y bioestadística
4. Ética y bioética
5. Clínica y cuidados integrales

**Fuentes ya listas:**
- **Anemia:** `normas/FICHA_ANEMIA_213-2024.md` — datos exactos (prevención 2 mg/kg/día vs tratamiento 3 mg/kg/día, cortes de Hb, gestante). **Lista para generar YA.**
- **Inmunizaciones:** `normas/NTS-246-2026-parte-1.pdf` (97 págs) y `parte-2.pdf` (43 págs). ⚠️ **Son escaneadas: no tienen capa de texto.** Para generar hay que aplicar **OCR** (tesseract no está instalado). Opciones:
  - Instalar: `winget install UB-Mannheim.TesseractOCR` y luego `pytesseract` sobre las páginas del esquema (anexo, casi al final).
  - O usar OCR en la nube / leer las imágenes del esquema.
  - Mientras no haya OCR, **generar solo de anemia** y dejar inmunizaciones para cuando esté el OCR.

**Plantilla de pregunta generada** (archivo `tools/_gen_*.json`):
```json
{
  "exam": "GEN-2026",
  "meta": {"origen": "generada", "fuente": "NTS 213-2024 (R.M. 251-2024/MINSA)", "anio": 2026, "verificado": "2026-11-25"},
  "preguntas": [
    {
      "n": 1,
      "stem": "Niño de 8 meses, a término, buen peso, Hb 11.0 g/dL. ¿Qué suplementación preventiva de hierro corresponde?",
      "opts": ["A. 2 mg/kg/día", "B. 3 mg/kg/día", "C. 6 mg/kg/día", "D. 1 mg/kg/día"],
      "ans": {"letra": "A", "texto": "2 mg/kg/día"},
      "meta": {"area": "Clínica y cuidados integrales", "tema": "Anemia - suplementación preventiva", "ref": "NTS 213-2024, Tabla N° 6"}
    }
  ]
}
```
Importar y sincronizar:
```powershell
python tools/registro.py import tools/_gen_anemia.json
python tools/sync_index.py
```

**Regla de cotejo (no negociable):** cada pregunta generada lleva `ref` a la tabla/sección exacta de la norma, y su clave se contrasta con la ficha. Si un dato no está en la norma, no se genera.

## Cola pendiente (después)

1. 2024-II-II (100 oficiales) — Paso 1 de mañana.
2. Generación desde anemia (25) — Paso 2.
3. Inmunizaciones (OCR NTS 246) → más generadas.
4. Simulacros públicos de academias: Usamedic (100 resueltas, pide correo → no 100% abierto), SeruMaster (10 gratis, 3 opciones). Bajo rendimiento; evaluar después de los oficiales.
5. ENAM 2026-I / 2026-II Extraordinario (ASPEFAM) — exámenes completos, pero **son ENAM**, no SERUMS. Decidir si se suman como sección aparte.

## URLs clave
- Exámenes oficiales (gratis, sin cuenta): https://examprazol.com/examenes-pasados
- 2024-II Med II (rendir): https://examprazol.com/examenes-pasados/serums-2024-ii-medicina-ii/rendir
- NTS 246-2026 (R.M. 561-2026): https://www.gob.pe/institucion/minsa/normas-legales/8265031-561-2026-minsa
- NTS 213-2024 anemia (R.M. 251-2024): https://www.gob.pe/institucion/minsa/normas-legales/5440166-251-2024-minsa
