---
description: Publicar la app SERUMS en GitHub Pages y verificar el link
agent: build
---

Carga la skill `serums-deploy` y publica la versión actual.

Nota o mensaje de commit (opcional): **$ARGUMENTS**

Pasos:

1. Corre el checklist previo: `node --check`, `registro.py stats`/`check` y prueba de navegador (skill `serums-verificar`). Si algo falla, **no publiques**.
2. `git status` para ver qué cambia.
3. `git add -A` y `git commit -m "<mensaje>"` (usa el argumento o uno descriptivo).
4. `git push origin main`.
5. Espera el deploy de Pages y verifica `https://serkio-i.github.io/SERUMS_WEB_TEST/` con recarga forzada.
6. Actualiza `NOTES.md` con fecha, cambio y resultado del deploy.

No imprimas ni muevas el token del remote: se deja como está por decisión del usuario (2026-11-30). No uses `subir_serums_banco.ps1` tal cual (es legacy y apunta a otro repo).
