// Pacha Med · configuración en un solo lugar (T-46, 2026-12-02).
// Se carga después de datos/banco.js y ANTES de js/app.js. Solo datos: nada de lógica aquí.
//
// · "version": NO la edites a mano. Usa:  python tools/version.py 0.16.0
//   (cambia esto, los ?v= de index.html y la caché de sw.js a la vez).
// · "reglas": son reglas de negocio (docs/02_REGLAS_NEGOCIO.md). Cambiarlas exige confirmación de la usuaria
//   y una entrada en AGENTS.md §8 (p. ej. los segundos por pregunta, RN-08).
// · "ajustes": se pueden afinar libremente; anota el cambio en docs/05_TAREAS_Y_CHANGELOG.md.
const APP_CONFIG = Object.freeze({
  version: Object.freeze({ app: "0.17.0", build: "2026-12-02" }),

  reglas: Object.freeze({
    segundosPorPregunta: 50,          // RN-08 · 180 preguntas en 2 h 30 min (9000 s / 180). Flash, sesión, certificación, simulacro oficial, música y ritmo
    certMinPreguntasTema: 5,          // RN-30 · un tema es certificable si el banco tiene al menos 5
    certMaxPreguntas: 20,             // RN-31 · miniquiz de certificación
    certAprobacion: 0.75,             // RN-31 · 15 de 20 (redondeo hacia arriba)
    repasoDias: Object.freeze([1, 3, 7, 21, 60])  // RN-39 · repaso espaciado
  }),

  ajustes: Object.freeze({
    bancoTanda: 30,                   // preguntas por tanda en la vista "lista" de Práctica libre
    sesionTamanos: Object.freeze([10, 20, 30, 40]),  // "Cambiar a…" en Mi sesión de hoy (ciclo)
    colorPct: Object.freeze({ medio: 34, alto: 67, max: 100 }),  // RN-33 · rojo < medio ≤ naranja < alto ≤ verde < max = dorado
    minutosPorCancion: 3.5,           // música del Flash (T-37)
    letraEscalas: Object.freeze([0.92, 1, 1.1, 1.22]),   // A− · A · A+ · A++
    vozVelocidades: Object.freeze([0.85, 1, 1.15, 1.3])  // Lenta · Normal · Rápida · Muy rápida
  })
});
