---
name: SERUMS Deploy
description: Publicar o revisar la app SERUMS en GitHub Pages. Usar cuando se pida subir, publicar, deploy, push, actualizar la web, GitHub Pages o compartir el link.
---

# SERUMS Deploy — GitHub Pages

## Destino real

| Dato | Valor |
|---|---|
| Repo | `Serkio-I/SERUMS_WEB_TEST` |
| Branch | `main` |
| Entrada | `index.html` (raíz) |
| Pages | Deploy from a branch → `main` / `/ (root)` |
| URL esperada | `https://serkio-i.github.io/SERUMS_WEB_TEST/` |
| `.nojekyll` | Presente (no borrar) |

> Verifica la URL en **Settings → Pages** del repo; el nombre de la ruta distingue mayúsculas.

## Publicar

```powershell
cd C:\Users\sambrosio_hnc\MOCKUP
git status
git add -A
git commit -m "Descripción corta del cambio"
git push origin main
```

Espera 1–2 minutos y abre la URL con recarga forzada (Ctrl+F5).

## Antes de publicar

- [ ] **Versión (desde 0.16.0):** `python tools/version.py X.Y.Z` (cambia `APP_CONFIG.version` en `js/config.js`, todos los `?v=` de `index.html` y `CACHE` + `ASSETS` de `sw.js` a la vez; sin argumento verifica que coincidan). No lo hagas a mano; entrada en `docs/05`; después del push, `git tag vX.Y.Z` y `git push origin vX.Y.Z`.

- [ ] `node --check` OK.
- [ ] `registro.py stats` y `check` OK.
- [ ] Checklist de navegador completo (skill `serums-verificar`).
- [ ] `index.html` abre con doble clic.
- [ ] No hay archivos temporales ni secretos en el commit.

## Después de publicar

- [ ] La URL carga, Ajustes muestra la versión nueva y el conteo correcto (hoy: 3389).
- [ ] Las pestañas y los dos modos funcionan.
- [ ] Los enlaces a IA abren ChatGPT con el texto correcto.
- [ ] En el celular: se ve bien y las marcas persisten.

## Si algo falla

| Síntoma | Revisar |
|---|---|
| 404 en la URL | Pages habilitado, branch `main`, carpeta `/ (root)`, `index.html` en la raíz |
| Se ve la versión vieja | Caché del navegador (Ctrl+F5) o esperar el deploy |
| La app no carga datos | `sync_index.py` no se corrió después del import |
| Estilos roto | Ruta/archivo equivocado; la app es single-file |

## Advertencias

- **Token:** el remote ya tiene credenciales configuradas. Decisión del usuario (2026-11-30): **dejarlo como está**. No lo imprimas, no lo commitees y no lo muevas a un archivo.
- **`subir_serums_banco.ps1` es legacy:** tiene `$Repo = "serums-banco"` (no es el repo real) e intenta crear el repo por API. **No lo uses tal cual.** Para publicar usa `git push origin main`.
- No borres `.nojekyll`: sirve para que Pages no procese el sitio con Jekyll.

## Checklist de cierre

- [ ] Push exitoso.
- [ ] URL pública con la versión nueva.
- [ ] `NOTES.md` actualizado con la fecha y el cambio.
