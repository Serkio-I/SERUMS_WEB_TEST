# 02 — Reglas de negocio (RN)

> Cada regla tiene un ID para citarla en el código, en los tests y en otras IAs.
> Estado: ✅ vigente · 🟡 a implementar · ⚠️ a confirmar.

## A. Alcance y fuentes

**RN-01 · Carrera y examen.** La app es para **Medicina Humana** (SERUMS/ENCAPS, Perú). No mezclar otras carreras en el mismo banco.

**RN-02 · Vigencia de fuentes.** Solo preguntas de exámenes **≥ 2024** (antes cambió el examen). Oficiales = con clave MINSA. Generadas = desde normas MINSA vigentes, marcadas `meta.origen = "generada"`.

**RN-03 · Anti-duplicado.** Toda pregunta se indexa por `sha1(norm(stem))`. Si la huella ya existe, **no se agrega** (evita solape entre exámenes y entre oficiales/generadas).

**RN-04 · Integridad.** Cada pregunta: 4 opciones con prefijo `"X. "`, `ans.letra` válida, `ans.texto` correcto. Se valida con `registro.py check`.

## B. Modos de uso

**RN-05 · Dos modos.** La app tiene dos modos de estudio:
- **Modo Simulacro** = comportamiento actual: recorrer el banco (filtrable por examen), marcar y corregir al instante.
- **Modo Flash** = miniexamen: el alumno elige cuántas preguntas quiere y (opcional) de qué exámenes; se responde una por una contra reloj.

**RN-06 · Selección en Modo Flash.** El alumno define:
1. **Cantidad N** de preguntas (obligatorio). Sugeridos: 10 / 20 / 25 / 50 / personalizado.
2. **Exámenes** (opcional, multiselección). Si no elige ninguno → se usan **todos**.
Las N preguntas se sortean (aleatorio) del pool resultante. Si N > pool disponible → usar el máximo disponible y avisar.

**RN-07 · Orden y flujo Flash.** Una pregunta por pantalla. El alumno marca una opción → se evalúa → botón **"Siguiente"** → siguiente pregunta. Al responder la última → resultados.

## C. Tiempo

**RN-08 · Tiempo por pregunta = 72 s (1:12).** ✅ **Confirmado por el usuario el 2026-11-24.**
- **Tiempo total = N × 72 s.**
- **Conteo regresivo** visible (mm:ss) y fijo/sticky en pantalla.
- Al llegar a **00:00** → el examen **termina de inmediato** y pasa a resultados.
- Las preguntas **sin responder** al agotarse el tiempo se cuentan como **incorrectas**.
- El tiempo corre desde que se inicia el examen, no por pregunta.

**RN-09 · Cálculo del puntaje.** `puntaje = correctas / N`. Mostrar como `X/N` y `%`. Sin responder = incorrecta. No hay puntaje negativo.

## D. Feedback

**RN-10 · Feedback en Modo Simulacro.** Al marcar: se muestra **¡Correcto!/Incorrecto**, se revela la respuesta correcta y aparece el botón **"Adentrarse con IA"**. Marca reversible (se puede desmarcar). Persiste en `localStorage`.

**RN-11 · Feedback en Modo Flash.** Durante el examen: al marcar se muestra **solo correcto/incorrecto** (sin revelar la respuesta correcta, sin IA) y se habilita **"Siguiente"**. *No se muestra la clave ni la explicación hasta el final.*

**RN-12 · Resultados Flash.** Al terminar (por tiempo o por completar):
- Mensaje de cierre + puntaje (X/N, %).
- **Todas las preguntas**, separadas en **Correctas** e **Incorrectas**.
- Cada pregunta mostrada con: enunciado, opciones, **tu respuesta**, **respuesta correcta** y botón **"Adentrarse con IA"** (versión completa, como Simulacro).
- Las no respondidas aparecen en "Incorrectas" como "Sin responder".

## E. Enlace a IA

**RN-13 · Texto del deep-link a IA.** El mensaje a ChatGPT debe incluir:
- Contexto ("Me estoy preparando para mi examen de ENCAPS en Perú").
- El enunciado.
- Si el alumno marcó una opción incorrecta: **"Yo marqué la opción B: <texto de B>. Pero la respuesta correcta es A: <texto de A>."**
- Si marcó la correcta o no marcó: "La respuesta correcta es A: <texto de A>."
> ✅ **Corregido 2026-11-24:** `deepUrl()` ahora incluye el texto de la opción marcada (helper `optText`).

**RN-14 · URL de IA.** `https://chatgpt.com/?q=<mensaje>` (URL-encoded), abierto en pestaña nueva.

## F. Guardar resultado (Flash)

**RN-15 · Imagen del resultado.** Botón **flotante superior** "Guardar resultado" en la pantalla de resultados. Genera y **descarga una imagen (PNG)** con:
- Puntaje (X/N y %).
- Exámenes incluidos (o "Todos").
- Cantidad de preguntas.
- Fecha/hora (opcional, recomendado).
> Solo eso: no se guarda historial ni datos personales. La imagen se genera en el navegador (Canvas → `toDataURL('image/png')` → descarga).

## G. Persistencia y plataforma

**RN-16 · Persistencia Simulacro.** Marcas en `localStorage` (`serums_marks`); sobreviven recarga/cierre. "Desmarcar" borra solo el examen activo (o todas si está en "Todas").

**RN-17 · Persistencia Flash.** Estado **efímero**: al recargar se pierde el examen en curso. (Sin historial por ahora.)

**RN-18 · Sin login / sin backend.** Todo local. Único tráfico externo: el enlace a ChatGPT.

**RN-19 · Móvil y rápido.** Diseño mobile-first (~360–480 px), carga instantánea, sin dependencias externas que rompan el uso con doble clic.

**RN-20 · Idioma y tono.** Español, tuteo neutro peruano. Sin voseo en textos de la app.

## H. Estudio guiado (Practicar, plan y progreso)

**RN-21 · Tres secciones.** La app se organiza en **Practicar | Mi plan | Progreso**. Todo el estudio vive en **Practicar**, que contiene **Libre** (el antiguo Modo Simulacro) y **Flash**.

**RN-22 · Plan de estudio.** El alumno define: horizonte (**semanal 7 / mensual 30 / anual 365 días**), días de estudio (L–V, L–S o todos), meta diaria de preguntas, enfoque (todos los exámenes o uno) y fecha de inicio. La app lo **desglosa por días** y muestra hoy, la semana y los próximos días.

**RN-23 · Cumplimiento diario.** Una pregunta cuenta **una vez por día** para la meta (clave `examen:n`). Re-practicar la misma pregunta **otro día** vuelve a contar. Un día se cumple cuando las preguntas respondidas ese día **≥ meta**.

**RN-24 · Progreso separado de marcas.** El progreso (tiempo en la app, rachas, plan, simulacros y medallas) se guarda en `localStorage['serums_progress']` y es **independiente** de `serums_marks`. **"Desmarcar"** borra solo marcas; **"Reiniciar progreso"** borra solo progreso. Ninguno toca al otro.

**RN-25 · Refuerzos y medallas.** La app actúa como compañero: mensajes positivos/negativos según el avance, racha de actividad (días seguidos con ≥1 pregunta), racha de plan (días seguidos cumplidos) y **medallas** por hitos (primer paso, examen completo, coleccionista 500, rachas 3/7/30, plan 1/7/30, Flash 1/10, perfecto, precisión 80 %, tiempo 1 h/10 h).

**RN-26 · Tiempo en la app.** Se mide con un tick de 10 s **solo con la pestaña visible**; se vuelca cada 30 s o al ocultar/cerrar la pestaña. No se mide tiempo en segundo plano.

**RN-27 · Plan personalizado.** El alumno puede añadir **metas/tareas propias** (tema, tipo: Teoría / Práctica / Preguntas / Repaso, día y meta opcional) en **Mi plan**. El plan puede existir con solo tareas (meta diaria de preguntas = 0). Un día se considera **completo** si la meta de preguntas (si existe) y todas las tareas del día se cumplen. El avance diario se expresa en **%.** La app no inventa contenidos: las tareas son del alumno.

**RN-28 · Quiz por tema.** El Flash puede sortear preguntas de un **tema** (por ejemplo “Endocrinología”) dentro de un examen. El veredicto por tema se da al terminar: si aprueba, premio; si no, reforzo para el tema. El etiquetado inicial es por clasificación de contenido (palabras clave); requiere revisión del usuario.

**RN-29 · Meta en % del examen.** El alumno puede fijar una **meta porcentual (0–100 %)** sobre un **examen objetivo** en **Mi plan** (`plan.goal = { exam, pct }`). La app la **divide en preguntas/día**: `daily = round(pct / 100 × preguntas_totales_del_examen / días_de_estudio_del_plan)`. Preview y resumen muestran meta + daily derivado. Meta en 0 = solo metas/tareas (sin división). No se reescribe RN-08 (72 s/Flash).


**RN-30 · Certificación por tema.** Cuando el alumno agrega una meta en **Mi plan** cuyo título coincide con un tema del banco (`TOPIC_KEYWORDS`, o el nombre del tema), la app le **ofrece** certificarlo (modal “Ahora no” / “Sí, quiero la medalla”). La meta también muestra el botón **🏅 Certificar** para hacerlo después. Un tema es **certificable** si el banco tiene **≥ 5 preguntas** de ese tema. Si aprueba el miniquiz (RN-31) gana la medalla **“Médico [especialidad]”** (p. ej. “Médico Endocrinólogo”). Se guarda en `localStorage['serums_progress'].certs[tema] = { attempts, bestOk, bestN, earnedAt }` — **nunca** en `serums_marks` (RN-24). Si no llega al mínimo, el intento se registra (`attempts`) pero no da medalla. ✅

**RN-31 · Miniquiz de certificación.** Es un Flash con **n = min(20, preguntas del tema)** preguntas al azar del tema, de **todos** los exámenes, con **72 s por pregunta** (RN-08) y el mismo flujo y resultados del Flash. Se **aprueba** con `aciertos ≥ ceil(0,75 × n)` (15 de 20; 7 de 9; 4 de 5). Al terminar, `#flashTopicNote` dice si ganó la medalla o cuántos aciertos le faltaron. Se puede repetir cuantas veces quiera. ✅

**RN-32 · Mascota según el avance del día.** La mascota es **Pacha**, una **alpaca doctora** (personaje original y peruano) dibujada en SVG inline: copete de lana, orejas largas con interior lavanda, pestañas, bata blanca, ambo violeta, credencial turquesa y estetoscopio. Paleta crema + violeta + turquesa (amigable, no infantil, sin rosado). Sin imágenes externas.
- **Dónde y tamaño:** grande en **Practicar** (84 px, con globo de diálogo y la barra del día), 120 px en **Progreso** (compañero) y 40 px en “Hoy” de **Mi plan**.
- **Siempre viva:** respira/flota, parpadea, mueve una oreja y el estetoscopio se balancea.
- **Estados según el % del día** (`dayProgress`):
  - 0–33 %: triste (cejas caídas, párpados bajos, orejas caídas, lágrima que cae, se balancea).
  - 34–66 %: neutral (concentrada).
  - 67–99 %: feliz (ojos sonrientes, boca abierta, rubor; salta).
  - Día completo (`dayComplete`): súper (ojos con brillo de estrella, salto con rebote, confeti y estrellas que titilan).
  - Sin meta ni tareas hoy: descanso (ojos cerrados, orejas relajadas, “Z z” que suben, respira).
- **Globo de diálogo** (`moodLine`): frase corta por estado; sin plan ni metas: “Hola, soy Pacha. Crea tu plan en Mi plan y te acompaño cada día.”
Se recalcula en cada repintado (al responder, marcar una meta o cambiar de vista). Todas las animaciones se apagan con `prefers-reduced-motion`. ✅

**RN-33 · Colores por % de avance.** Barras y porcentajes de avance (franja de hoy, “Hoy” y resumen general de Mi plan, semana) usan:
- 0–33 %: rojo `#ff5f57`.
- 34–66 %: naranja `#ffbd2e`.
- 67–99 %: verde `#2ecc71`.
- 100 %: amarillo `#f1c40f`.
Las **barras** usan el color exacto; el **texto del %** usa un tono más oscuro de la misma familia (`#c62828`, `#a05a00`, `#1e8449`, `#9a7400`) para que se lea sobre fondo claro. Función: `pctLevel(pct)`. ✅

## Resumen de cambios a implementar (para trazabilidad)

| ID | Cambio | Prioridad |
|---|---|---|
| RN-11 | Arreglar texto del deep-link (incluir opción marcada) | Alta (T-01) |
| RN-05/06/07 | Modo Flash (selección + flujo) | Alta (T-02…T-05) |
| RN-08/09 | Timer + puntaje | Alta (T-03) |
| RN-12 | Pantalla de resultados separada | Alta (T-06) |
| RN-15 | Guardar resultado como imagen | Media (T-07) |
| RN-21…RN-27 | Practicar + plan + progreso + medallas + metas | Alta (T-11…T-12) ✅ |
| RN-28 | Quiz por tema | Alta (T-13) ✅ |
| RN-29 | Meta en % del examen (división en preguntas/día) | Alta (T-14) ✅ |
| RN-30…RN-33 | Certificación por tema, mascota y colores de avance | Media (T-15) ✅ |
