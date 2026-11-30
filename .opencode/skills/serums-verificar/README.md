# README — skill `serums-verificar`

## Qué hace
Checklist de pruebas de punta a punta: sintaxis del JS, integridad de datos y navegador real.

## Cuándo se activa
Después de cualquier cambio, antes de publicar, o cuando se pida "probar", "verificar", "checklist", "no se rompió", "Playwright" o "node --check".

## Qué contiene
- Extracción del JS de `index.html` + `node --check`.
- `registro.py stats` y `check` con los números esperados.
- Cómo servir la app y tabla de 12 pruebas.
- Guía con Playwright y trampas conocidas (p. ej. `EXAMES` no está en `window`).
- Checklist de cierre y limpieza.

## Cómo editarlo
- Actualiza la tabla de pruebas cuando agregues una función.
- Actualiza los números esperados (hoy: 500 preguntas, 6 pestañas, 0 duplicados).
- Si cambias el puerto o la forma de servir, actualízalo aquí.

## Archivo principal
`SKILL.md`
