---
name: SERUMS Arnés
description: Mantener y mejorar el arnés del proyecto SERUMS (AGENTS.md, skills, comandos, README). Usar cuando el usuario dé una instrucción nueva que deba quedar registrada, o pida crear, editar u ordenar skills y comandos.
---

# SERUMS Arnés — mantener el arnés

## Objetivo

Que cada instrucción nueva del usuario **quede escrita** y que otra IA la encuentre sola, sin repetir contexto.

## Dónde va cada cosa

| Tipo de instrucción | Dónde va |
|---|---|
| Regla o decisión puntual | `AGENTS.md` §8 (tabla con fecha) |
| Workflow que se repite | skill en `.opencode/skills/<id>/SKILL.md` |
| Acción de un paso | comando en `.opencode/commands/<nombre>.md` |
| Regla de negocio estable | `docs/02_REGLAS_NEGOCIO.md` (RN-xx) |
| Tarea pendiente | `docs/05_TAREAS_Y_CHANGELOG.md` |
| Estado corto | `NOTES.md` / `PLAN_MANANA.md` |

## Crear una skill

1. Carpeta en kebab-case: `.opencode/skills/<id>/`.
2. Archivo `SKILL.md` con frontmatter:

```md
---
name: Nombre visible
description: Cuándo usarla, con las palabras que usaría la persona (verbos y sustantivos concretos).
---
```

3. Cuerpo: objetivo, pasos, comandos exactos, invariantes, checklist.
4. Un `README.md` corto al lado: qué hace, cuándo se activa, qué revisar, cómo editarlo.
5. Actualiza `.opencode/README.md` y `ARNES.md`.

### Reglas de calidad

- El **ID** sale del nombre de la carpeta (`serums-app`), no del `name`.
- La `description` es lo que hace que la IA la encuentre: sé concreto.
- Menos de ~200 líneas; si crece, divide.
- Sin tokens, claves ni datos personales.
- Comandos en PowerShell, con rutas reales.

## Crear un comando

`.opencode/commands/<nombre>.md`:

```md
---
description: Qué hace en una línea
agent: build
---

Carga la skill `<id>` y ejecuta <pasos>.

$ARGUMENTS
```

- El archivo se llama igual que el comando: `serums-test.md` → `/serums-test`.
- `$ARGUMENTS` recibe todo lo que se escribe después del comando.
- Actualiza el índice de comandos en `.opencode/README.md`.

## Registro de instrucciones (obligatorio)

Cuando el usuario diga algo como "de ahora en adelante…", "no me gusta que…", "siempre hazlo así":

1. Agrega una fila a `AGENTS.md` §8 con la fecha de hoy y dónde quedó.
2. Si cambia un comportamiento de la app, actualiza también `docs/02_REGLAS_NEGOCIO.md`.
3. Si es un workflow nuevo, crea/edita la skill correspondiente.
4. Avisa en una línea al final de la respuesta.

## Deprecar

- No borres una skill sin mover su contenido útil a `docs/`.
- Si reemplazas una skill, deja el ID viejo apuntando a la nueva o elimínalo del índice.
- Actualiza `ARNES.md` cuando cambie la estructura.

## Checklist de cierre

- [ ] `AGENTS.md` §8 actualizado (si hubo instrucción).
- [ ] `SKILL.md` con `description` y `README.md` (si hubo skill).
- [ ] `.opencode/README.md` y `ARNES.md` coherentes.
- [ ] Nada de secretos.
- [ ] Probado: el comando/skill aparece y se carga (`/reload` si hace falta).
