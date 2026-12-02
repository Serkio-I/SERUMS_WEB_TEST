# ARNES.md — Manual del arnés del proyecto

> Documento para la persona (no para la IA). Explica qué se creó, dónde está, cómo comprobarlo y cómo pedir cambios.

## 1. Qué es el arnés

Es la capa que hace que **cualquier IA que abra esta carpeta sepa cómo trabajar** sin que le expliques todo:

- **`AGENTS.md`** (raíz): se carga **solo** al abrir la carpeta. Tiene las reglas, invariantes, comandos y el registro de tus instrucciones.
- **`.opencode/skills/`**: instrucciones profundas que la IA carga cuando la tarea coincide (editar la app, importar preguntas, probar, publicar).
- **`.opencode/commands/`**: atajos de un paso que se ejecutan escribiendo `/serums-test`, etc.
- **`docs/`**: la documentación de fondo (reglas de negocio, spec de modos, historial).

Diferencia clave: `docs/` es **pasivo** (hay que pedir que lo lean). `AGENTS.md` + skills + comandos son **activos** (se cargan solos).

## 2. Cómo se activa

1. Abres OpenCode en `C:\Users\sambrosio_hnc\MOCKUP`.
2. OpenCode lee `AGENTS.md` de la raíz automáticamente.
3. Las skills se anuncian por su `description`; la IA las carga cuando la tarea coincide (o cuando dices `@serums-app`).
4. Los comandos aparecen al escribir `/`.

No hay que reiniciar: OpenCode recarga configuración, skills y comandos al guardar. Si algo no aparece, usa `/reload`.

## 3. Mapa del arnés

```text
MOCKUP/
├─ AGENTS.md                     ← reglas auto-cargadas (lo primero que lee la IA)
├─ ARNES.md                      ← este manual
├─ .opencode/
│  ├─ README.md                  ← índice del arnés
│  ├─ skills/
│  │  ├─ serums-app/SKILL.md     ← editar index.html sin romper
│  │  ├─ serums-datos/SKILL.md   ← importar preguntas + sync
│  │  ├─ serums-verificar/SKILL.md ← pruebas (sintaxis, datos, navegador)
│  │  ├─ serums-deploy/SKILL.md  ← GitHub Pages
│  │  └─ serums-arnes/SKILL.md   ← mantener/mejorar el arnés
│  └─ commands/
│     ├─ serums-test.md
│     ├─ serums-nueva-pregunta.md
│     ├─ serums-deploy.md
│     ├─ serums-estado.md
│     ├─ serums-retomar.md      ← al empezar el día: dónde quedamos y por dónde seguir
│     └─ serums-cierre.md       ← al terminar: deja escrito el punto de retoma
├─ .claude/commands/            ← los mismos comandos para Claude Code
└─ docs/                         ← documentación de fondo (no se toca en el día a día)
```

## 4. Qué revisar en cada archivo

| Archivo | Qué contiene | Cuándo revisarlo |
|---|---|---|
| `AGENTS.md` | Reglas, invariantes, comandos, registro de decisiones | Cuando cambie una regla del proyecto |
| `.opencode/skills/serums-app/SKILL.md` | Mapa de `index.html`, funciones y dónde tocar cada cosa | Antes de cambiar la UI o los modos |
| `.opencode/skills/serums-datos/SKILL.md` | Pipeline de importación y esquema de preguntas | Antes de agregar preguntas |
| `.opencode/skills/serums-verificar/SKILL.md` | Checklist de pruebas y resultados esperados | Después de cualquier cambio |
| `.opencode/skills/serums-deploy/SKILL.md` | Repo, branch, Pages, publicación | Antes de publicar |
| `.opencode/skills/serums-arnes/SKILL.md` | Cómo agregar skills/comandos y registrar instrucciones | Cuando quieras mejorar el arnés |
| `docs/02_REGLAS_NEGOCIO.md` | Las reglas RN-xx (fuente de verdad) | Si hay duda sobre comportamiento |
| `docs/05_TAREAS_Y_CHANGELOG.md` | Cola de tareas e historial | Para saber qué sigue |

Cada skill tiene además un `README.md` corto dentro de su carpeta, con: qué hace, cuándo se activa, qué revisar y cómo editarlo.

## 5. Cómo comprobar que está activo

1. Abre OpenCode en `C:\Users\sambrosio_hnc\MOCKUP`.
2. Escribe `/` → deben aparecer `serums-test`, `serums-nueva-pregunta`, `serums-deploy`, `serums-estado`, `serums-retomar`, `serums-cierre` (también en Claude Code, desde `.claude/commands/`).
3. Pregunta: **"¿Qué skills del proyecto tienes?"** → deben salir `serums-app`, `serums-datos`, `serums-verificar`, `serums-deploy`, `serums-arnes`.
4. Pide: **"carga la skill serums-app"** → debe cargarla sin error.

Si no aparece algo:

- El archivo debe llamarse exactamente `SKILL.md` (mayúsculas).
- Debe estar en `.opencode/skills/<id>/SKILL.md`.
- Debe tener `description` en el frontmatter (sin descripción no se anuncia).
- El `id` sale del nombre de la carpeta, no del `name`.
- Prueba `/reload`.

## 6. Cómo chequear después de un cambio

| Nivel | Qué comprueba | Comando |
|---|---|---|
| 1. Sintaxis | Que el JS no tenga errores | `node --check` del JS extraído |
| 2. Datos | Conteos y duplicados | `python tools/registro.py stats` y `check` |
| 3. Navegador | Que la app funciona de verdad | `/serums-test` (Playwright o manual) |
| 4. Publicación | Que Pages sirve la versión nueva | abrir la URL y forzar recarga |

Resultados esperados hoy: **500 preguntas**, **6 pestañas** (Todas + 5 exámenes), **0 duplicados**, **3 secciones** (Practicar, Mi plan, Progreso), **23 medallas**, **metas/tareas**, **quiz por tema**.

## 7. Cómo pedirle a la IA que mejore el arnés

Frases que funcionan:

- "Registra esta instrucción en `AGENTS.md` §8 con la fecha."
- "Crea una skill para [tarea repetitiva]."
- "Crea un comando `/serums-xxx` que haga [pasos]."
- "Actualiza `ARNES.md` y `.opencode/README.md` con lo que cambiaste."

La IA debe cargar `serums-arnes` y seguir su checklist.

## 8. Checklist de aceptación del arnés

- [ ] `AGENTS.md` existe en la raíz y menciona los invariantes.
- [ ] Hay 5 skills en `.opencode/skills/`, cada una con `SKILL.md` + `README.md`.
- [ ] Hay 4 comandos en `.opencode/commands/`.
- [ ] Los comandos aparecen al escribir `/`.
- [ ] Las skills aparecen al preguntar por ellas.
- [ ] `serums-verificar` reproduce el checklist y los números reales (500 / 6 / 0).
- [ ] Ningún archivo del arnés contiene tokens ni datos personales.

## 9. Mantenimiento

- Una instrucción nueva y puntual → tabla §8 de `AGENTS.md`.
- Un flujo que se repite → skill nueva o editada.
- Una acción de un paso → comando nuevo.
- Nunca borres una skill sin mover su contenido útil a `docs/`.
- Revisa este manual cuando cambie la estructura del arnés.
