# 06 · Etiquetado de preguntas (protocolo de estudio)

> Objetivo: que cada pregunta tenga **un tema confiable**, puesto por una persona, y que ese tema se pueda corregir sin tocar el código.
> Estado: implementado 2026-12-01 (RN-34). Aplica a las dos secciones: **Salud Ocupacional** y **ENAM**.

## 1. Cómo funciona en la app

- Cada tarjeta de pregunta muestra una etiqueta: `🏷 Tema ✎`.
  - Borde punteado = tema automático (por palabras clave del enunciado).
  - Borde verde = tema puesto a mano por una persona.
- Al tocar la etiqueta se abre un editor **dentro de la misma tarjeta** (no cambia de pantalla, no interrumpe el estudio).
- El editor permite:
  - **Guardar**: escribe el tema que consideres correcto.
  - **Usar automático**: borra tu corrección y vuelve al tema calculado.
  - **Cancelar**: cierra sin cambios.
- Se guarda en `localStorage['serums_topics']` con la forma `{"EXAMEN:n": "Tema"}`.
  - Ejemplo: `{"2025-I:12": "Nefrología"}`.
- El tema manual **manda sobre todo**: se usa en el banco, en los filtros de Flash, en las metas del plan y en la certificación por tema.
- Herramientas en **Practicar → 🏷 Etiquetado de preguntas**:
  - **Exportar etiquetas**: descarga un JSON con todas tus correcciones.
  - **Importar etiquetas**: mezcla un JSON exportado (sirve para pasar el trabajo de una persona a otra o de un dispositivo a otro).

## 2. Taxonomía base (12 temas + General)

| Tema | Qué entra |
|---|---|
| Pediatría y Neonatología | recién nacido, lactante, niño sano, vacunas infantiles, crecimiento |
| Cardiología | HTA, insuficiencia cardíaca, arritmias, síndrome coronario, soplos |
| Gastroenterología | diarrea, hepatitis, cirrosis, úlcera, abdomen agudo, parasitosis |
| Nefrología | IRA, ERC, electrolitos, ácido-base, infección urinaria, diálisis |
| Endocrinología | diabetes, tiroides, obesidad, suprarrenal, dislipidemia |
| Hematología | anemia, coagulación, leucemia, transfusión, plaquetas |
| Inmunología | alergia, autoinmunidad, inmunodeficiencias, VIH (enfoque inmune) |
| Epidemiología | brotes, vigilancia, prevalencia/incidencia, tamizaje, bioestadística |
| Emergencias | shock, sepsis, paro, trauma, intoxicaciones, triaje |
| Medicina Interna | clínica general del adulto que no encaja en otro tema |
| Ginecología | embarazo, parto, puerperio, anticoncepción, cáncer ginecológico |
| Salud Mental | depresión, ansiedad, psicosis, alcohol, violencia |
| General | administración, ética, legislación, comunicación, SIS, gestión |

> Si un tema nuevo se repite mucho (5+ preguntas), se puede usar tal cual: la app acepta cualquier texto de hasta 40 caracteres. La taxonomía base sirve para que los filtros y medallas sigan funcionando.

## 3. Regla de oro para etiquetar

1. **Un solo tema por pregunta**, el del **núcleo clínico** de la pregunta (qué se está evaluando), no la especialidad del enunciado ni el lugar donde ocurre.
   - "Gestante con cefalea y presión 160/110" → **Ginecología** (trastorno hipertensivo del embarazo), no Cardiología.
   - "Niño con diarrea y deshidratación" → **Pediatría**, no Gastroenterología.
2. Si el enunciado es de **gestión, ética o legislación**, va a **General** aunque mencione una enfermedad.
3. Si hay duda entre dos, elegir el tema del **diagnóstico o conducta** que se pregunta.
4. No inventar subtemas con faltas de ortografía: usar el nombre tal como aparece en la lista (con tilde).
5. Una pregunta **sin tocar** conserva el tema automático: no hace falta revisar las 500 de golpe. Priorizar:
   - preguntas que caen en "General" (suelen ser etiquetas fallidas),
   - preguntas de un tema que no les corresponde por el enunciado,
   - exámenes nuevos (ENAM) primero.

## 4. Flujo de trabajo con apoyo

| Paso | Quién | Qué hace |
|---|---|---|
| 1 | Tú | Exportas etiquetas actuales (para no perder nada) |
| 2 | Apoyo | Abre la app en su dispositivo y etiqueta por examen (ej. "2025-I") |
| 3 | Apoyo | Exporta el JSON y te lo pasa |
| 4 | Tú | Importas el JSON (se mezcla, no borra lo tuyo) |
| 5 | Tú | Revisas una muestra de 10 preguntas al azar y corriges |

Ritmo sugerido: **50 preguntas por sesión de 30 min**. Con dos personas, un examen de 100 se termina en una sesión.

## 5. Control de calidad

- Muestreo del 10 %: elegir 1 de cada 10 preguntas etiquetadas y verificar el tema.
- Si hay más de 2 errores en la muestra, revisar el lote completo de ese examen.
- Las etiquetas son **locales al dispositivo**: el JSON exportado es la copia de seguridad. Guardarlo en `_tmp/` o donde el usuario decida.
- No se suben etiquetas con datos personales: solo `examen:número` → `tema`.

## 7. Etiquetado asistido con el temario oficial (2026-12-01)

Todo el banco ya viene etiquetado en los datos (`meta.tema`, `meta.area`, `meta.subarea`, `meta.tema_fuente = "ia_revisada"`): cada pregunta se leyó completa (enunciado, opciones y clave) y se clasificó con la **Tabla de especificaciones ASPEFAM** (ENAM) y los **5 bloques MINSA** (SERUMS). Taxonomía y reglas: `tools/taxonomia_oficial.json`.

- Corregir una pregunta en la app (`🏷 Tema ✎`) sigue funcionando y **manda** sobre lo de los datos.
- Para etiquetar preguntas nuevas: `python tools/etiquetar.py export` → etiquetar los `_tmp/etiquetado/lote_*.jsonl` (escribir `out_*.json`) → `python tools/etiquetar.py apply` → `python tools/sync_index.py`. `report` muestra conteos.
- Casos frontera ya decididos (para mantener coherencia): paciente pediátrico → Pediatría salvo cirugía pediátrica; gestante/puérpera → Ginecología salvo que lo evaluado sea otra especialidad (p. ej. dengue en gestante → Infectología); TB pulmonar/pleural → Neumología, sistémica → Infectología; quemaduras → Cirugía (Quemados); TEC quirúrgico → Neurocirugía; vacunas como programa → Salud Pública; bioseguridad y exposición ocupacional → Salud Pública; normas del establecimiento → Gestión.

## 6. Por qué no se etiqueta con IA automática

El etiquetado automático por palabras clave es rápido pero falla en preguntas clínicas con varias especialidades. La app lo usa como **punto de partida**; la corrección humana es la que vale. Por eso el botón es pequeño y está en cada pregunta: se corrige mientras se estudia, sin salir del flujo.
