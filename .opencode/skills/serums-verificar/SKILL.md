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

El JS está dentro de `index.html`. Extráelo y valídalo:

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
python -c "h=open('index.html',encoding='utf-8').read(); i=h.index('<script>')+8; j=h.index('</script>'); open(r'C:\Users\sambrosio_hnc\AppData\Local\Temp\opencode\check.js','w',encoding='utf-8').write(h[i:j])"
node --check C:\Users\sambrosio_hnc\AppData\Local\Temp\opencode\check.js
```

Si `node --check` no imprime nada, está OK.

## 2. Datos

```powershell
python tools/registro.py stats
python tools/registro.py check
```

Esperado hoy:

- Total **500**.
- 5 exámenes × 100: `2024-II-I`, `2025-I`, `2025-II`, `2026-I`, `2026-II`.
- `check` → `0 duplicados`.

## 3. Navegador

### Servir

```powershell
python -m http.server 8765 --bind 127.0.0.1
# abrir http://127.0.0.1:8765/index.html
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
| 12 | Consola | 0 errores |

### Con Playwright

- Navegar a `http://127.0.0.1:8765/index.html`.
- Contar `.q-card` (500 en "Todas").
- Clic en `.q-card:first-child .opt:first-child`; verificar `.result` visible y `.deep-btn` visible.
- Recargar y verificar `.opt.selected` = 1.
- Clic en `#btnReset` y verificar `localStorage['serums_marks']` = `{}`.
- Flash: elegir `data-n="3"`, `#flashStart`, responder, `#flashNext`, verificar `#flashPhaseDone` visible.
- Limpiar el `localStorage` de prueba al terminar.

## 4. Publicación

Solo si corresponde: abrir la URL de Pages y forzar recarga (Ctrl+F5). Debe mostrar el conteo nuevo.

## Trampas conocidas

- `EXAMES` es `const` dentro del script: **no** está en `window`.
- El chip "Todas" es `data-exam="todas"` (con a).
- Un falso negativo típico: contar `.chip` en vez de `.q-card`.
- El servidor de prueba hay que cerrarlo al terminar (mata el proceso).
- No dejes archivos temporales en `Temp/opencode` de otras sesiones.

## Al cerrar

- [ ] `node --check` OK.
- [ ] `stats` y `check` OK.
- [ ] Checklist de navegador completo.
- [ ] Servidor cerrado y temporales propios borrados.
- [ ] Si cambió el comportamiento: actualiza `docs/05_TAREAS_Y_CHANGELOG.md` y `NOTES.md`.
