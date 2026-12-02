# 07 — Seguridad, escalado y viabilidad de cobrar

> **Fecha:** 2026-12-02 · **Alcance:** repo `MOCKUP` en su estado actual (commit `49a545f`, con `index.html` en edición) y el plan de cobrar a estudiantes (suscripción, pago por Yape con activación manual, login, Supabase, términos y reembolsos).
>
> **Aviso importante:** esto es una revisión técnica, **no asesoría legal ni tributaria**. Los puntos marcados con ⚖️ necesitan a un abogado (propiedad intelectual y consumo) y los marcados con 🧾 a un contador. Las cifras de tarifas, límites y planes gratuitos son aproximadas a la fecha y **debes verificarlas** en la página oficial de cada proveedor antes de decidir.
>
> Las referencias a líneas de `index.html` son aproximadas (el archivo cambia seguido): busca por el **nombre de la función** que se indica. La línea 1419 es el bloque de datos de 3.6 MB y no se citó.

---

## 1. Resumen ejecutivo

**¿Es viable cobrar?** Sí, pero **no con lo que hay hoy ni con el contenido que hay hoy**. Hay dos problemas de fondo, y ninguno se arregla con un login:

1. **Hoy no existe nada que se pueda "cerrar".** Todo el banco (3389 preguntas, claves y 2620 explicaciones) está dentro de `index.html` y en `serums_banco_data.js`, en un **repo público** de GitHub. Cualquiera ya lo puede descargar, clonar o guardar. Lo que ya se publicó **no se puede despublicar** (clones, forks, cachés del service worker en los celulares, archivos web). Un muro de pago puesto delante de un sitio estático **no es un muro de pago**: es un cartel.
2. **Gran parte del contenido no es tuyo para venderlo.** Las 344 preguntas del Banco Selecto son material de una academia privada (la academia). Las claves ENAM y las explicaciones vienen de un tercero (ExamPrazol). Los cuadernillos ENAM son de ASPEFAM (asociación privada). Distribuirlos gratis ya es un riesgo; **cobrar por ellos lo multiplica** (pasa a ser explotación comercial de obra ajena). ⚖️

**Camino mínimo y seguro para cobrar** (detalle en §4 y §5):

- **Opción recomendada: (B) Freemium.** La app gratuita sigue estática y sin servicios (respetando el espíritu de la invariante 11), **solo con contenido que puedes difundir** (exámenes oficiales MINSA de SERUMS, preguntas propias). Lo pagado vive en **Supabase** (login por código al correo, RLS, preguntas servidas por páginas desde el servidor, con límite diario) y se compone de **valor tuyo**: preguntas originales, explicaciones escritas por ti o tu equipo, sincronización entre dispositivos, simulacros y estadísticas.
- Pago inicial **manual por Yape** con **códigos de activación de un solo uso**, ligados a un correo y que vencen; más adelante, pasarela con activación automática.
- Antes del primer sol: **RUC + boleta electrónica**, **Libro de Reclamaciones virtual**, **Términos y condiciones**, **Política de privacidad** y **registro del banco de datos personales**. ⚖️🧾

**Lo que bloquea el lanzamiento hoy** (en este orden):

| # | Bloqueante | Por qué bloquea |
|---|---|---|
| 1 | Contenido de la academia publicado (y la idea de cobrarlo) | Riesgo legal directo por derechos de autor; si te reclaman, pierdes el producto y la reputación. |
| 2 | Banco completo en un repo público y dentro del HTML | Imposible cobrar por algo que se descarga gratis con un clic derecho. |
| 3 | Sin formalidad (RUC, comprobantes, Libro de Reclamaciones, T&C, privacidad) | Cobrar sin esto expone a multas de SUNAT e INDECOPI y te deja sin defensa ante reclamos. |
| 4 | Token de GitHub en texto plano en el remote | Si se filtra, alguien puede cambiar la página que usarán clientas que pagan. |
| 5 | Sin backend ni control de acceso | Lo "premium" hoy solo podría ser una bandera en el navegador, que cualquiera cambia. |

---

## 2. Vulnerabilidades del repo actual (verificadas leyendo el código)

Severidad: **Crítico** (impide cobrar o expone a riesgo legal/económico serio), **Alto**, **Medio**, **Bajo**.

### V-01 · Todo el banco es público y descargable — **Crítico**

- **Dónde:** `index.html` (bloque `const EXAMES = {...}`, ~3.69 millones de caracteres en la línea 1419), `serums_banco_data.js`, `banco_registro.json`; repo público `Serkio-I/SERUMS_WEB_TEST`; `sw.js` guarda `index.html` completo en la caché del celular.
- **Qué pasa:** cualquiera puede bajar `serums_banco_data.js` directo desde GitHub, o abrir el código fuente de la página. Incluye `stem`, `opts`, `ans.letra`, `ans.texto` y `meta.explicacion` (2620 explicaciones que la app **no muestra** por decisión RN-13, pero que igual **se descargan**).
- **Por qué importa para cobrar:** lo que ya salió no vuelve. Cualquier contenido que quieras vender tiene que ser **nuevo y nunca publicado** en este repo.
- **Cómo se arregla:** separar el contenido gratis (que se queda estático) del pagado (que nunca entra al repo público ni al HTML: vive en la base de datos y se entrega por páginas a usuarias autenticadas). Repo **privado** (ver V-05 sobre por qué eso implica salir de GitHub Pages gratis). Quitar `meta.explicacion` de los datos públicos si no se usa.

### V-02 · Material de la academia redistribuido (y la idea de venderlo) — **Crítico** ⚖️

- **Dónde:** examen `ENAM-BANCO-SELECTO` (344 preguntas) dentro de `index.html` y `serums_banco_data.js`; extractor `tools/parse_banco_selecto.py`; registro en `AGENTS.md` §8 (2026-12-01) y T-25; `PLAN_MANANA.md` ya lo marca como pendiente de seguridad.
- **Qué pasa:** es material de una academia privada, con su clave leída del solucionario. Está publicado sin licencia conocida. Además, el propio extractor en el repo público es **evidencia** de extracción sistemática.
- **Riesgo:** reclamo por derechos de autor (Decreto Legislativo 822, vía INDECOPI) y, si se vende, reclamo por explotación comercial y competencia desleal. GitHub también atiende pedidos DMCA y puede bajar el repo completo (y con él tu sitio).
- **Cómo se arregla:**
  1. Retirarlo de la app y de los datos **ya**, aunque no cobres todavía.
  2. Reescribir el historial de git para sacarlo (por ejemplo con `git filter-repo`) y forzar el push; o, más simple y más limpio, **crear un repo nuevo privado** y archivar/borrar el público. Ten presente que las copias ya hechas por terceros no se pueden recuperar.
  3. Si quieres ese contenido, pedir **licencia por escrito** a la academia (o asociarte con ella).
  4. Mover `tools/parse_banco_selecto.py` fuera de cualquier repo público.

### V-03 · Claves ENAM y explicaciones de un tercero; cuadernillos de ASPEFAM — **Alto** ⚖️

- **Dónde:** RN-36 (`docs/02_REGLAS_NEGOCIO.md`): las claves ENAM son "elaboradas (fuente ExamPrazol)"; `tools/parse_examprazol.py` extrae preguntas, claves y explicaciones de ese sitio; 2520 preguntas ENAM de ASPEFAM.
- **Qué pasa:**
  - ASPEFAM es una asociación **privada**; que publique el cuadernillo no significa que autorice redistribuirlo ni venderlo.
  - La clave y las explicaciones son obra intelectual **de ExamPrazol**, no tuya: llamarlas "clave elaborada" en la app no cambia de quién son.
  - Los exámenes del MINSA (SERUMS/ENCAPS) son de una entidad pública. La ley excluye de la protección a los "textos oficiales" de carácter legislativo, administrativo o judicial, pero **no es seguro** que un examen entre en esa excepción. Es la parte de menor riesgo, pero conviene confirmarlo.
- **Cómo se arregla:** gratis y con atribución es defendible para lo del MINSA; para cobrar, solo **contenido propio** (claves y explicaciones redactadas por ti o tu equipo, preguntas originales) o con **licencia escrita**. Consulta a un abogado de propiedad intelectual antes de cobrar por cualquier cosa basada en ENAM.

### V-04 · Token de GitHub guardado en la URL del remote — **Alto**

- **Dónde:** `.git/config` (remote `origin`, el token va dentro de la URL `https://<token>@github.com/...`). Decisión de la dueña registrada en `AGENTS.md` §8. **No** se imprimió el valor.
- **Verificado:** se buscó en todo el historial (`git log -S`) patrones de tokens de GitHub (`ghp_`, `github_pat_`), claves tipo `sk-`, JWT (`eyJhbGci`) y `service_role` en archivos versionados: **no se encontró ninguno**. El script `subir_serums_banco.ps1` pide el token por parámetro o variable de entorno y no lo guarda en el repo (bien), pero menciona un "classic PAT con scope repo", que da acceso de escritura a **todos** tus repos.
- **Riesgo:** el token queda en texto plano en el disco y en cualquier respaldo, sincronización de carpeta (OneDrive, Drive), zip que compartas o herramienta/IA que lea la carpeta. Con él, alguien puede **modificar `index.html` en producción**. Hoy eso es molesto; con clientas que pagan es grave: podría inyectar un script que robe sesiones o simule un cobro (ataque a la cadena de suministro).
- **Cómo se arregla (sin cambiar tu decisión de fondo, solo endureciéndola):**
  - Reemplazarlo por un **token fine-grained** limitado a **un solo repo**, con permiso solo de "Contents: read & write" y **fecha de vencimiento** (90 días).
  - Mejor aún: usar el **Git Credential Manager** de Git para Windows (el token queda en el almacén de credenciales de Windows, no en `.git/config`).
  - Activar **2FA** en GitHub y **protección de la rama `main`**.
  - Si alguna vez compartiste la carpeta, **revocar** el token actual y crear otro.

### V-05 · Origen compartido `serkio-i.github.io` — **Medio** (sube a **Alto** con login)

- **Dónde:** despliegue en GitHub Pages de proyecto (`https://<usuario>.github.io/SERUMS_WEB_TEST/`).
- **Qué pasa:** todas las páginas de **todos tus repos** con Pages comparten el mismo origen (`<usuario>.github.io`). `localStorage` y los service workers se separan **por origen, no por carpeta**. Cualquier otra página tuya publicada ahí puede leer `serums_*`, y el día de mañana leería los **tokens de sesión** de Supabase.
- **Extra:** los términos de GitHub Pages dicen que no está pensado para operar un negocio en línea o un sitio de comercio, y en el plan gratis **exige repo público** para publicar.
- **Cómo se arregla:** dominio propio (por ejemplo `pachamed.pe` o `.com`) o **Cloudflare Pages** (gratis, admite repo privado y permite cabeceras de seguridad con un archivo `_headers`).

### V-06 · XSS al restaurar un respaldo manipulado — **Medio** (sube a **Alto** con login)

- **Dónde:** `restoreBackup()` (~línea 4542) acepta **cualquier** valor de texto para cualquier clave `serums_*` y lo escribe tal cual en `localStorage`. Luego varios lugares arman HTML con esos valores **sin escapar**:
  - Vista previa del plan (`planPreview`, ~3584): `goalExam` va crudo cuando no es un examen conocido.
  - Filas del plan (~3856): `d.target` va crudo.
  - Historial de sesiones (~4724): `s.n` y otros campos numéricos van crudos.
  - Música (`renderMusic`, ~5227): el enlace de playlist guardado (`profile.playlists`) se escapa con `escapeHtml`, pero **solo se valida con `isSpotifyUrl` al guardarlo**, no al pintarlo. Un respaldo con `javascript:...` produce un enlace que ejecuta código al tocarlo.
- **Escenario real:** "te paso mi respaldo con todo el ENAM avanzado" por WhatsApp. Hoy el daño es bajo (no hay secretos en la página). Con login, ese mismo truco **robaría la sesión** y la cuenta pagada.
- **Lo que está bien (verificado):** la importación de etiquetas (`importTopicsText`) pasa todo por `cleanTopic` y luego se muestra con `textContent` o `escapeHtml`; `specArt()` solo usa valores de su propia tabla; las notas se cargan con `textarea.value` y en el cuaderno con `escapeHtml`; los enlaces externos llevan `rel="noopener"`.
- **Cómo se arregla:** validar el respaldo contra un esquema (tipos y rangos por clave: números como números, fechas `AAAA-MM-DD`, exámenes en `EXAMES`, URLs con `isSpotifyUrl` **también al pintar**); usar `textContent` o `escapeHtml` en **todo** valor que venga de `localStorage`; y la CSP de V-07 como segunda red.

### V-07 · Sin Content-Security-Policy — **Medio**

- **Dónde:** `<head>` de `index.html` (líneas 4–8): solo hay `charset`, `viewport` y metas de PWA. GitHub Pages no permite cabeceras HTTP propias.
- **Cómo se arregla:** agregar una `<meta http-equiv="Content-Security-Policy">`. Bonus: **`connect-src 'none'` convierte la invariante 11 en una regla que el navegador hace cumplir** (ninguna función podría llamar a un servidor aunque alguien lo intente). Ejemplo para la versión estática:

  ```html
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-<hash del script>'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
  ```

  Con un `<script>` de 3.6 MB inline, lo más práctico es mover el código a `app.js` y los datos a `datos.js` (mismo origen) y usar `script-src 'self'`. En la versión pagada: `connect-src 'self' https://<proyecto>.supabase.co`. `frame-ancestors` (contra el clickjacking) solo funciona como cabecera HTTP, por eso conviene Cloudflare Pages.

### V-08 · El enlace a ChatGPT saca la pregunta y la clave — **Bajo** hoy / **Medio** en la versión pagada

- **Dónde:** `deepUrl()` (~1578) y `sinClaveDeepUrl()` (~1882): `https://chatgpt.com/?q=` + enunciado + opción marcada + clave.
- **Qué pasa:** el texto completo viaja en la URL (queda en el historial del navegador, en el historial de ChatGPT y en los registros de un tercero). Es una salida permitida por la invariante 11 y solo ocurre si la usuaria toca, así que hoy está bien. **En la versión pagada es un canal de fuga**: cada contenido premium se puede sacar con un toque.
- **Cómo se arregla:** decisión tuya. Mantenerlo solo en el contenido gratuito; en lo pagado, enviar solo el tema y no el enunciado; o aceptarlo sabiendo que es una fuga.

### V-09 · Manipulación de `localStorage` — **Bajo** hoy / **Crítico** si decide acceso

- **Dónde:** `serums_marks`, `serums_progress`, `serums_profile`, `serums_review`, `serums_topics`.
- **Qué pasa:** cualquiera los edita desde las herramientas del navegador y se da medallas o rachas. Hoy solo se engaña a sí misma. Si mañana pones algo como `premium: true` o la fecha de vencimiento en `localStorage`, **cualquiera se activa gratis**.
- **Cómo se arregla:** regla de oro: **el navegador nunca decide quién pagó**. El acceso lo decide el servidor en cada pedido (RLS y RPC, §5).

### V-10 · El service worker guarda todo el banco — **Bajo** hoy / **Medio** con login

- **Dónde:** `sw.js`: guarda en caché `index.html` (con los datos) y los íconos; solo atiende pedidos del mismo origen (bien); la página va con "red primero" (bien).
- **Con login:** si el contenido pagado o las respuestas de la API llegaran a la caché, quedarían en el celular después de cerrar sesión o de que venza la suscripción, y en un celular prestado los vería otra persona.
- **Cómo se arregla:** nunca guardar en caché respuestas de Supabase ni nada con cabecera `Authorization`; al cerrar sesión, `caches.delete()` y borrar el estado local de la cuenta; versionar el nombre de la caché en cada publicación.

### V-11 · Archivos versionados que exponen más de lo necesario — **Bajo**

- **Dónde:** `tools/parse_examprazol.py` y `tools/parse_banco_selecto.py` (scrapers en un repo público); `docs/` y `AGENTS.md` (describen la procedencia del contenido, útil para quien quiera reclamar); `Banco_SERUMS_Medicina_2025-2026.pdf` (verifica de dónde salió); `fuentes_oficiales/*.pdf` (claves del MINSA, públicas, riesgo bajo); `subir_serums_banco.ps1` crea repos **públicos** por defecto (`private = $false`).
- **Cómo se arregla:** repo privado para el código y las herramientas; el sitio público solo con lo que se publica; cambiar el valor por defecto del script a privado.

### V-12 · Sin páginas legales ni aviso de no afiliación — **Medio** ⚖️

- **Qué pasa:** la app ya avisa que la clave ENAM no es oficial (bien, invariante 9). Falta decir de forma visible que **no está afiliada al MINSA ni a ASPEFAM**, que no reemplaza el criterio médico y quién responde por el sitio. Para cobrar, además: T&C, privacidad, reembolsos y Libro de Reclamaciones (§3.8).

### V-13 · Cosas revisadas que están bien

- No hay `eval`, `new Function` ni `fetch` a terceros en el código (se buscó en `index.html` sin la línea de datos).
- El modo escucha usa solo voces locales (`v.localService`), conforme a la invariante 11.
- Recap, `.ics`, PDF y respaldo se generan en el propio navegador.
- `.gitignore` excluye `_tmp/`, `node_modules/`, los PDFs de `normas/` y los temporales de importación.

---

## 3. Modelo de amenazas de la versión pagada

Supuestos: login, suscripción por tiempo, activación manual tras un Yape, Supabase como backend.

### 3.1 Quién te ataca y qué quiere

| Actor | Qué quiere | Cómo |
|---|---|---|
| Estudiante que no quiere pagar | Acceso gratis | Editar `localStorage`, usar la cuenta de una amiga, captura de Yape falsa |
| Grupo de estudio | Pagar 1 y usar 10 | Compartir la cuenta o el correo |
| Academia competidora o revendedor | **Tu banco completo** | Pagar 1 mes y descargarlo todo por la API (scraping) |
| Bot o curioso técnico | Datos de otras usuarias, ser admin | Probar la API de Supabase con la clave pública, buscar tablas sin RLS |
| Tú misma, por error | — | Subir la clave secreta al repo, olvidar una política, perder la base de datos |

### 3.2 Claves de Supabase: cuál es pública y cuál nunca

- **Clave pública** (`anon`, en proyectos nuevos se llama *publishable key*, `sb_publishable_...`): **está diseñada para ir en el navegador**. Que la vean **no** es un problema. El problema es tener **tablas sin RLS**: con esa clave, cualquiera puede leer o escribir todo lo que RLS no proteja. Lo que leíste ("dejar la key expuesta es malo") se refiere a esto o a la otra clave.
- **Clave secreta** (`service_role`, en proyectos nuevos *secret key*, `sb_secret_...`): **se salta RLS**. **Nunca** en el navegador, en el repo, en capturas ni en un chat con una IA. Solo en Edge Functions (como variable de entorno) o en tu computadora para tareas de administración.
- Prueba obligatoria antes de cobrar: con la clave pública y **sin** sesión, intenta leer cada tabla (`GET /rest/v1/<tabla>?select=*`). Todas deben devolver vacío o un error de permiso. Repite con la sesión de una usuaria normal e intenta leer los datos de otra o cambiarte el rol.

### 3.3 Reglas de acceso (RLS): ejemplos en SQL

Principios: **RLS activado en todas las tablas**, **nada se escribe directo desde el navegador si afecta el acceso o el dinero**, las funciones internas van en un esquema `private` (que la API **no** expone), y las funciones `security definer` llevan `set search_path = ''`.

```sql
-- Esquema interno: la API de Supabase no lo expone (no lo agregues a "Exposed schemas").
create schema if not exists private;
grant usage on schema private to authenticated;

-- ===== Perfiles =====
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "perfil: ver el propio" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "perfil: editar el propio" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- CLAVE: RLS deja editar "tu fila", ¡incluida la columna role!
-- Por eso se limita POR COLUMNA: la usuaria solo puede cambiar su nombre visible.
revoke update on public.profiles from authenticated, anon;
grant update (display_name) on public.profiles to authenticated;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
                 where id = (select auth.uid()) and role = 'admin');
$$;
grant execute on function private.is_admin() to authenticated;

-- ===== Suscripciones (solo lectura para la dueña de la fila) =====
create table public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
create policy "suscripción: ver la propia" on public.subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
-- Sin políticas de insert/update/delete: desde el navegador NADIE puede activarse.

create or replace function private.has_access() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.subscriptions
                 where user_id = (select auth.uid()) and expires_at > now());
$$;
grant execute on function private.has_access() to authenticated;

-- ===== Preguntas (no se leen directo NUNCA) =====
create table public.questions (
  id bigint generated always as identity primary key,
  exam text not null, n int not null,
  tier text not null default 'premium' check (tier in ('free','premium')),
  stem text not null, opts jsonb not null, ans_letra char(1) not null,
  unique (exam, n)
);
alter table public.questions enable row level security;
revoke all on public.questions from anon, authenticated;   -- ni siquiera con RLS

-- ===== Progreso =====
create table public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id bigint not null references public.questions(id),
  picked char(1),
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
alter table public.progress enable row level security;
create policy "progreso: ver el propio" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
-- Se escribe solo por submit_answer() (abajo).

-- Estado libre de la app (plan, metas, perfil) para sincronizar entre dispositivos
create table public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
create policy "estado: CRUD propio" on public.user_state for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
```

**Preguntas por páginas, con límite diario** (la única puerta al banco pagado):

```sql
create table private.usage (
  user_id uuid not null, day date not null, served int not null default 0,
  primary key (user_id, day)
);

create or replace function public.get_questions(p_exam text, p_offset int, p_limit int default 20)
returns table (id bigint, exam text, n int, stem text, opts jsonb)   -- ¡sin la clave!
language plpgsql security definer set search_path = '' as $$
declare v_served int;
begin
  if auth.uid() is null then raise exception 'no autenticada'; end if;
  if not private.has_access() then raise exception 'sin suscripción activa'; end if;
  p_limit := least(greatest(coalesce(p_limit, 20), 1), 30);
  insert into private.usage (user_id, day, served) values (auth.uid(), current_date, p_limit)
  on conflict (user_id, day) do update set served = private.usage.served + excluded.served
  returning served into v_served;
  if v_served > 400 then raise exception 'límite diario alcanzado'; end if;   -- ajusta el número
  return query
    select q.id, q.exam, q.n, q.stem, q.opts from public.questions q
    where q.exam = p_exam order by q.n offset greatest(p_offset, 0) limit p_limit;
end $$;
revoke execute on function public.get_questions(text, int, int) from public, anon;
grant  execute on function public.get_questions(text, int, int) to authenticated;

-- La clave se revela al responder, no antes (sacarla toda exige responder todo, con límite)
create or replace function public.submit_answer(p_qid bigint, p_letra text)
returns table (correcta boolean, clave text)
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_access() then raise exception 'sin suscripción activa'; end if;
  if p_letra not in ('A','B','C','D') then raise exception 'opción inválida'; end if;
  insert into public.progress (user_id, question_id, picked) values (auth.uid(), p_qid, p_letra)
  on conflict (user_id, question_id) do update set picked = excluded.picked, updated_at = now();
  return query select q.ans_letra = p_letra, q.ans_letra::text
               from public.questions q where q.id = p_qid;
end $$;
revoke execute on function public.submit_answer(bigint, text) from public, anon;
grant  execute on function public.submit_answer(bigint, text) to authenticated;
```

Ojo: en Supabase, **toda función del esquema `public` se puede llamar por la API**, y por defecto **también con la clave pública sin sesión**. Por eso cada función lleva `revoke ... from public, anon` y su propia verificación adentro. Revisa el **Security Advisor** del panel de Supabase antes de cada lanzamiento.

### 3.4 Login (Auth)

| Opción | A favor | En contra | Veredicto |
|---|---|---|---|
| **Código de 6 dígitos al correo (OTP)** o enlace mágico | No hay contraseñas que se filtren o se repitan; compartir la cuenta exige compartir el correo | Depende de que llegue el correo; hace falta un SMTP propio | **Recomendado** |
| Correo + contraseña | Conocido | Contraseñas débiles o repetidas, "olvidé mi contraseña", más fácil de compartir | Solo si lo piden mucho |
| Google | Cómodo | Es un servicio más dentro de la página; depende de Google | Opcional, después |

Puntos a cuidar:

- **SMTP propio:** el correo incluido en Supabase es solo para pruebas y envía muy pocos correos por hora. Para producción conecta un SMTP (Resend, Brevo u otro; suelen tener plan gratis de cientos o miles de correos al mes, verifica límites), con un dominio propio y SPF/DKIM configurados para no caer en spam.
- **Límites de intentos:** ajusta en Auth › Rate limits (envíos de OTP por hora, intentos de verificación). Supabase permite agregar CAPTCHA (hCaptcha o Turnstile), pero **es un servicio de terceros dentro de la página**, en conflicto con la invariante 11: es una decisión tuya.
- **Enumeración de correos:** no muestres "ese correo no existe" o "ese correo no pagó". Responde siempre "Si el correo es válido, te enviamos un código". Deja que cualquiera cree su cuenta y que el **acceso** dependa de la suscripción, no de que exista la cuenta.
- **Sesión:** JWT corto (1 h, el valor por defecto) con rotación del refresh token. Guardar la sesión en `localStorage` es lo normal en Supabase, y por eso **el XSS de V-06 se vuelve grave**: arréglalo antes.
- **Cuenta admin:** con **MFA (TOTP)** activado y un correo distinto del que usas para todo.

### 3.5 Cuentas compartidas y "scraping" del banco

Verdad incómoda: **todo lo que se muestra en pantalla se puede copiar.** El objetivo no es hacerlo imposible, sino **caro, lento y rastreable**.

| Amenaza | Medida | Esfuerzo |
|---|---|---|
| 1 cuenta para 10 personas | Máximo 2 dispositivos activos: tabla `devices(user_id, device_id, last_seen)`, se registra al entrar y `get_questions` la verifica. Alerta si una cuenta aparece en muchos lugares distintos en poco tiempo. (Supabase Pro trae opciones de sesión única o tiempo máximo de sesión; verifica.) | M |
| Descarga masiva | Páginas de máximo 30 preguntas, tope diario por usuaria (ej. 400), la clave solo al responder (`submit_answer`) | M |
| Reventa del banco | **Marca de agua por usuaria:** orden de opciones barajado con una semilla por usuaria (una copia filtrada delata quién fue); 2–3 **preguntas trampa** únicas por cuenta; registro de qué se entregó a quién | M–L |
| Capturas de pantalla | No se pueden evitar en web. Aceptarlo; en los T&C, prohibir la redistribución con suspensión sin reembolso | S |
| Contenido pagado en caché offline | Sin caché offline para lo pagado, o paquetes chicos que vencen. "Cifrar en el navegador" no sirve: la llave estaría en el mismo navegador | — |

### 3.6 Activación manual por Yape: riesgos y cómo cubrirlos

| Riesgo | Cómo se cubre |
|---|---|
| **Captura de Yape falsa o editada** | **Nunca actives por captura.** Verifica en **tu** app de Yape o en el banco que el movimiento existe. Pide un **monto único** por pedido (ej. S/ 29.07 en vez de S/ 29.00) o un mensaje con el código del pedido, para emparejar sin dudas. |
| La misma operación usada dos veces | Registra el **número de operación** en una tabla `payments` con `unique`: la base de datos rechaza el segundo uso. |
| Pago con una cuenta robada o reclamo posterior | Yape no tiene contracargos como las tarjetas, pero sí pueden existir reclamos al banco, a INDECOPI o en tu Libro de Reclamaciones. Conserva el registro de cada pago, el comprobante emitido y la fecha de activación. |
| Errores tuyos (activar al correo equivocado, olvidar a alguien) | Flujo con **códigos de activación** (§6.3) en vez de activar a mano en la base de datos; registro de auditoría. |
| Panel de admin descubierto | **El panel se protege por rol + RLS, nunca por una URL escondida.** Aunque alguien encuentre `admin.html`, sin `role = 'admin'` las funciones de admin rechazan todo. Cuenta admin con MFA. |
| Que uses tu Yape personal para un negocio | Los términos del banco pueden limitar el uso comercial y hay topes diarios. Evalúa Yape para negocios o una cuenta a nombre del RUC. 🧾 |
| Volumen | A partir de ~50–100 activaciones al mes, lo manual cansa y produce errores: pasa a una pasarela con activación automática (§6). |

### 3.7 Operación: respaldos, registros e incidentes

- **Respaldos:** el plan gratis de Supabase **no** ofrece respaldos diarios descargables ni recuperación a un momento dado (verifica la oferta vigente). Además, **pausa el proyecto** tras unos días sin actividad. Mientras estés en el plan gratis: un `pg_dump` semanal **cifrado**, guardado fuera de GitHub. Al cobrar en serio: plan Pro (≈ US$ 25/mes), con respaldos diarios.
- **Registros:** tabla `private.audit_log` (quién activó qué, cuándo y con qué pago). Los logs de Supabase se guardan poco tiempo en el plan gratis.
- **Incidentes:** un plan de una página: qué hacer si se filtra la clave secreta (rotarla), si te hackean la cuenta admin y si se filtran datos (avisar a las afectadas y, según el reglamento vigente, a la autoridad). ⚖️

### 3.8 Leyes peruanas que te tocan al cobrar ⚖️🧾

> No soy abogado. Esto es un mapa para que llegues preparada a la consulta, no un dictamen. Verifica la versión vigente de cada norma.

| Tema | Norma (referencia) | Qué implica en la práctica | ¿Profesional? |
|---|---|---|---|
| **Datos personales** | Ley 29733 de Protección de Datos Personales y su reglamento (el nuevo reglamento se aprobó con el D.S. 016-2024-JUS; verifica su vigencia y plazos de adecuación) | **Política de privacidad** clara (qué datos, para qué, cuánto tiempo, a quién). **Consentimiento** con una casilla **sin marcar** por defecto. **Inscribir el banco de datos** (ej. "Usuarias y clientes") en el Registro Nacional de Protección de Datos Personales, ante la Autoridad Nacional (Ministerio de Justicia). Informar la **transferencia internacional** (los servidores de Supabase están fuera del Perú; elige la región São Paulo si puedes). Atender los derechos ARCO (acceso, rectificación, cancelación y oposición). Medidas de seguridad documentadas. Recoger **solo el correo**: nada de DNI salvo que lo exija el comprobante. | Abogado para revisar la política; la inscripción se puede tramitar en línea |
| **Consumidor** | Código de Protección y Defensa del Consumidor (Ley 29571) | Precio total en soles, visible antes de pagar. Qué incluye y qué no; duración; cómo se renueva. **Publicidad veraz:** nada de "aprueba seguro" ni "clave oficial" (la ENAM no lo es). Cláusulas que no sean abusivas. Atender reclamos. | Abogado de consumo para T&C y reembolsos |
| **Libro de Reclamaciones** | Código, art. 150, y su reglamento (D.S. 011-2011-PCM y modificatorias, incluida una actualización de 2022) | Si vendes por internet, debes tener un **Libro de Reclamaciones virtual** accesible desde la web, con aviso visible, entregar copia a quien reclama y **responder dentro del plazo legal** (hoy de pocos días hábiles; confírmalo). Debe guardar los reclamos. INDECOPI ha ofrecido opciones para pequeñas empresas; verifica. | Contador o abogado para confirmar la modalidad |
| **Tributario** | SUNAT: RUC, regímenes (Nuevo RUS, RER, Régimen MYPE Tributario), comprobantes electrónicos | Sacar **RUC** y elegir régimen. El **Nuevo RUS** es el más simple (cuota mensual fija, solo emite **boletas**) y tiene topes de ingresos y actividades excluidas: confirma si tu actividad califica. Emitir **boleta electrónica** por cada venta (el sistema gratuito de SUNAT, SEE-SOL, sirve al inicio). Los cobros por Yape sin comprobante son ingresos no declarados, y las entidades financieras informan movimientos a SUNAT. | **Contador**, sí o sí |
| **Derechos de autor y marcas** | D.L. 822 (Derecho de Autor); INDECOPI | §2 V-02 y V-03. No uses logos del MINSA ni de ASPEFAM; nombrar el examen de forma descriptiva sí es posible. Evalúa registrar tu marca "Pacha Med". | Abogado de propiedad intelectual |
| **Contenido médico** | — | Aviso: material de estudio, no consejo clínico. | Basta con el aviso |

**Términos y reembolsos para contenido digital: sugerencia de política para validar con un abogado**

- Suscripción por **periodo fijo y sin renovación automática** (con Yape es natural: ella vuelve a pagar si quiere). Evita los problemas de los cobros automáticos.
- **Reembolso total** si lo pide dentro de **7 días** desde la activación y respondió menos de, por ejemplo, 50 preguntas pagadas. Pasado eso, sin reembolso, salvo **falla del servicio** atribuible a ti (más de 48 h caído o contenido prometido que no está), en cuyo caso se reembolsa la parte proporcional o se extiende el plazo.
- Causales de **suspensión sin reembolso**: compartir la cuenta o redistribuir el contenido (con aviso y oportunidad de responder).
- Medio y plazo de devolución (el mismo Yape, en X días hábiles), y canal de contacto.
- Qué pasa con sus datos al terminar la suscripción (exportarlos y borrarlos en X días).

---

## 4. Cobrar choca con la invariante 11: **decisión tuya**

La invariante 11 dice: cero IA y **cero servicios** dentro de la página. Un login, una base de datos y una verificación de pago **son servicios**. No hay forma técnica de cobrar con control real sin un servidor que decida quién entra. Entonces hay que elegir:

| Opción | Qué es | Ventajas | Desventajas |
|---|---|---|---|
| **(A) Seguir gratis y estática** | Como hoy; a lo sumo, donaciones por Yape | Cero costo, cero datos personales, cumple la invariante 11 tal cual, sin trámites | No genera ingresos estables; igual hay que limpiar el contenido de terceros (V-02, V-03) |
| **(B) Freemium** | La app gratis sigue estática (sin servicios) con contenido difundible. Una **zona Premium** separada usa Supabase solo para cuenta, acceso y contenido pagado | Lo gratis no cambia y sirve de vitrina; el riesgo y los datos se concentran solo en quienes pagan; la invariante 11 se reformula de forma acotada | Dos modos que mantener; hay que crear contenido propio que valga la pena |
| **(C) Todo con login** | Toda la app detrás de una cuenta | Un solo modelo; control total | Rompe la invariante 11 por completo; pierdes el "abre con doble clic y sin internet"; más datos personales que proteger; frena el crecimiento |

**Recomendación: (B).** Reformula la invariante 11 así: *"Cero IA dentro de la página. La parte gratuita no llama a ningún servicio. La zona Premium solo habla con el backend propio (Supabase) para la cuenta, el acceso y el contenido pagado. Nada de analítica, publicidad ni terceros."* Así conservas el espíritu (privacidad, nada de rastreo) y cobras con control real. Antes de reescribirla en `AGENTS.md` necesitas tu confirmación explícita.

Qué vender en la zona Premium (lo que **sí** es tuyo):

- Preguntas **originales** (como las `GEN-*`, cotejadas con normas), por ejemplo por tema de la tabla ASPEFAM.
- **Explicaciones propias** (hoy la app no muestra ninguna: es un hueco de valor evidente).
- Sincronización entre celular y laptop; respaldo en la nube.
- Simulacros cronometrados con ranking anónimo, estadísticas avanzadas y repaso espaciado entre dispositivos.

---

## 5. Arquitectura recomendada para (B)

```
                 ┌───────────────────────── Navegador ─────────────────────────┐
                 │  App gratis (estática, CSP connect-src 'none')              │
                 │   index.html + app.js + datos_libres.js  (solo MINSA/propio) │
                 │                                                             │
                 │  Zona Premium (premium.html o modo dentro de la app)        │
                 │   supabase-js (copiado al repo, sin CDN)                    │
                 │   CSP connect-src 'self' https://<proyecto>.supabase.co     │
                 └──────────────┬──────────────────────────────────────────────┘
                                │ HTTPS, JWT de la usuaria, clave pública
                 ┌──────────────▼──────────────── Supabase ────────────────────┐
                 │ Auth (OTP por correo, SMTP propio, MFA para admin)          │
                 │ Postgres + RLS: profiles, subscriptions, progress,          │
                 │   user_state; questions SIN acceso directo                  │
                 │ RPC: get_questions, submit_answer, redeem_code,             │
                 │   admin_create_code (solo admin), sync_state                │
                 │ private.*: usage, payments, activation_codes, audit_log     │
                 │ (más adelante) Edge Function: webhook de la pasarela        │
                 └─────────────────────────────────────────────────────────────┘
  Hosting: Cloudflare Pages (gratis, repo privado, _headers con CSP/HSTS/frame-ancestors)
           + dominio propio. Repo: PRIVADO. GitHub Pages público: retirar o dejar solo la versión gratis.
```

**Qué sale de `index.html`:**

- El bloque `EXAMES` se divide en `datos_libres.js` (solo lo publicable) y la carga de lo pagado a `public.questions` mediante un script de administración **en tu computadora** (con la clave secreta en una variable de entorno, nunca en un archivo del repo).
- El JS pasa a `app.js` para poder usar una CSP estricta.
- `meta.explicacion` de terceros se elimina de los datos publicados.
- `tools/` y `docs/` se quedan en el repo privado y **no** se publican.

**`supabase-js` sin CDN:** copia el archivo de la librería al repo (respeta "sin CDN, sin build") y fija la versión.

### 5.1 Fases

**Fase 0 · Hoy (sin cobrar; de horas a 2 días)**

- [ ] Sacar `ENAM-BANCO-SELECTO` de la app y de los datos; decidir si se reescribe el historial o se crea un repo nuevo (V-02).
- [ ] Quitar `meta.explicacion` de los datos publicados (V-01, V-03).
- [ ] Cambiar el token del remote por uno fine-grained, de un solo repo y con vencimiento, o usar el Git Credential Manager; activar 2FA y proteger `main` (V-04).
- [ ] Validar el esquema en `restoreBackup`, escapar los campos crudos y volver a validar la URL de Spotify al pintarla (V-06).
- [ ] CSP por `<meta>` con `connect-src 'none'` (V-07).
- [ ] Aviso de no afiliación al MINSA ni a ASPEFAM + "no es consejo médico" (V-12).
- [ ] Anotar la decisión A/B/C en `AGENTS.md` §8 (cuando la tomes).

**Fase 1 · Antes de cobrar (2–4 semanas a ritmo de una persona)**

- [ ] ⚖️ Consulta con un abogado de propiedad intelectual sobre el uso de ENAM/ASPEFAM y MINSA.
- [ ] 🧾 RUC, régimen tributario y emisión de boleta electrónica.
- [ ] ⚖️ T&C, política de privacidad, política de reembolsos y Libro de Reclamaciones virtual.
- [ ] Inscripción del banco de datos personales.
- [ ] Repo privado + Cloudflare Pages + dominio + `_headers` (CSP, HSTS, `frame-ancestors 'none'`).
- [ ] Proyecto Supabase (región São Paulo), tablas y RLS de §3.3, funciones con `revoke ... from anon`, esquema `private`.
- [ ] Auth por OTP con SMTP propio, límites de intentos y MFA para la admin.
- [ ] Códigos de activación, tabla de pagos con número de operación único y auditoría (§6.3).
- [ ] Panel de admin mínimo (crear código, ver pagos, extender o suspender), protegido por rol.
- [ ] **Contenido Premium propio** listo (mínimo viable: por ejemplo 300–500 preguntas originales con explicación).
- [ ] Pruebas de seguridad: lectura y escritura con la clave pública sin sesión; usuaria A intentando leer a B; usuaria intentando cambiarse el rol; superar el límite diario; canjear un código vencido o ajeno; código usado dos veces; Security Advisor en verde.
- [ ] Respaldo semanal cifrado y prueba de **restauración**.

**Fase 2 · Al crecer (más de ~50–100 pagantes)**

- [ ] Pasarela con link de pago y webhook → Edge Function que activa sola (verificando la firma del webhook).
- [ ] Supabase Pro (respaldos diarios, sin pausas), monitoreo y alertas.
- [ ] Límite de dispositivos, marca de agua por usuaria y preguntas trampa.
- [ ] Plan de incidentes probado; rotación periódica de claves.
- [ ] Revisión externa de seguridad (aunque sea una, corta).

### 5.2 Costos aproximados (verifica los precios vigentes)

| Componente | Inicio | Al crecer |
|---|---|---|
| Hosting (Cloudflare Pages) | US$ 0 | US$ 0 |
| Dominio | ≈ US$ 10–15/año (.com); un `.pe` suele costar más | igual |
| Supabase | US$ 0 (≈ 500 MB de base de datos, decenas de miles de usuarias activas al mes, pausa por inactividad) | ≈ US$ 25/mes (Pro) |
| SMTP (Resend, Brevo u otro) | US$ 0 en el plan gratis | ≈ US$ 15–20/mes |
| Boleta electrónica (SEE-SOL de SUNAT) | S/ 0 | software de facturación si el volumen lo pide |
| Contador | variable (mensual) | variable |
| Abogado (revisión inicial de T&C, privacidad y PI) | pago único, variable | — |
| Comisiones de pago | 0 % con Yape manual | ≈ 3–5 % + IGV con pasarela |

---

## 6. Cómo cobrar en Perú

### 6.1 Comparación

| Medio | Comisión aprox. (verificar) | A favor | En contra |
|---|---|---|---|
| **Yape manual** | 0 % | Todas lo tienen; cero integración; empiezas mañana | Trabajo manual, error humano, capturas falsas, límites diarios de la cuenta personal, posible conflicto con las condiciones del banco si es cuenta personal |
| **Mercado Pago** (link de pago o checkout) | ≈ 3.5–4.5 % + IGV | Link sin programar; acepta tarjetas y, según la configuración, otros medios locales; webhooks | Retención de fondos al inicio; comisión |
| **Culqi** | ≈ 3.5–4 % + IGV (+ fijo) | Peruano; tarjetas, Yape y PagoEfectivo; links y API | Requiere RUC y alta comercial |
| **Izipay** | similar | Links de pago y Yape; muy usado por negocios pequeños | Alta comercial; comisiones según el plan |
| **Niubiz** (Pago Link) | similar | Respaldo grande; tarjetas | Pensado para empresas; trámite más pesado |

**Sugerencia:** empezar con **Yape manual + códigos** mientras validas que hay demanda (Fase 1). Pasar a **Culqi, Izipay o Mercado Pago con webhook** cuando lo manual te quite más de una hora a la semana o superes ~50–100 ventas al mes.

### 6.2 Por qué códigos y no "activo la cuenta a mano"

Activar a mano en la base de datos (o con la clave secreta) es propenso a errores y no deja rastro. Con códigos:

- La alumna **crea su cuenta primero** (su correo ya está verificado por el OTP).
- Tú generas un código **ligado a ese correo**, de **un solo uso**, que **vence** (ej. 72 h), y lo registras junto con el **pago**.
- Ella lo canjea; la base de datos hace todo en una sola transacción y deja registro.

### 6.3 Flujo manual seguro, paso a paso

1. La alumna se registra (OTP) y elige su plan → la app le muestra un **código de pedido** y un **monto único** (ej. S/ 29.07) y tu número de Yape.
2. Paga y envía el número de operación por un canal (formulario o WhatsApp).
3. **Tú verificas en tu app de Yape o en el banco** que el movimiento existe, que el monto es exacto y que es reciente. **Nunca solo por la captura.**
4. En el panel de admin registras el pago (número de operación **único**) → se genera el código → lo copias una vez y se lo envías. La base de datos guarda **solo el hash**, no el código.
5. La alumna lo canjea → se activa o extiende su `subscriptions.expires_at`.
6. Emites la **boleta electrónica** y la envías.

```sql
create table private.payments (
  id bigint generated always as identity primary key,
  email text not null,
  amount_cents int not null check (amount_cents > 0),
  method text not null default 'yape',
  operation_number text not null unique,          -- evita usar el mismo Yape dos veces
  paid_at timestamptz not null,
  verified_by uuid not null,
  receipt_ref text,                               -- serie y número de la boleta
  created_at timestamptz not null default now()
);

create table private.activation_codes (
  code_hash text primary key,                     -- sha256 del código, nunca el código
  email text not null,
  days int not null check (days between 1 and 400),
  payment_id bigint not null references private.payments(id),
  expires_at timestamptz not null,
  used_at timestamptz, used_by uuid
);

create table private.audit_log (
  id bigint generated always as identity primary key,
  actor uuid, action text not null, detail jsonb, at timestamptz not null default now()
);

-- Solo la admin: registra el pago y devuelve el código UNA vez
create or replace function public.admin_create_code(p_email text, p_days int, p_amount_cents int,
                                                    p_operation text, p_paid_at timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare v_code text; v_pay bigint;
begin
  if not private.is_admin() then raise exception 'no autorizada'; end if;
  insert into private.payments (email, amount_cents, operation_number, paid_at, verified_by)
  values (lower(trim(p_email)), p_amount_cents, trim(p_operation), p_paid_at, auth.uid())
  returning id into v_pay;                               -- falla si la operación ya se usó
  v_code := upper(encode(extensions.gen_random_bytes(9), 'hex'));   -- 18 caracteres al azar
  insert into private.activation_codes (code_hash, email, days, payment_id, expires_at)
  values (encode(extensions.digest(v_code, 'sha256'), 'hex'), lower(trim(p_email)), p_days, v_pay,
          now() + interval '72 hours');
  insert into private.audit_log (actor, action, detail)
  values (auth.uid(), 'create_code', jsonb_build_object('email', p_email, 'days', p_days, 'payment', v_pay));
  return v_code;
end $$;
revoke execute on function public.admin_create_code(text, int, int, text, timestamptz) from public, anon;
grant  execute on function public.admin_create_code(text, int, int, text, timestamptz) to authenticated;

-- La alumna canjea su código
create or replace function public.redeem_code(p_code text)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare v private.activation_codes%rowtype; v_email text; v_exp timestamptz;
begin
  if auth.uid() is null then raise exception 'no autenticada'; end if;
  select email into v_email from auth.users where id = auth.uid();
  select * into v from private.activation_codes
   where code_hash = encode(extensions.digest(upper(trim(p_code)), 'sha256'), 'hex')
   for update;
  if not found or v.used_at is not null or v.expires_at < now()
     or lower(v.email) <> lower(v_email) then
    raise exception 'código inválido o vencido';   -- mismo mensaje para todo: no da pistas
  end if;
  update private.activation_codes set used_at = now(), used_by = auth.uid()
   where code_hash = v.code_hash;
  insert into public.subscriptions (user_id, plan, expires_at)
  values (auth.uid(), 'premium', now() + make_interval(days => v.days))
  on conflict (user_id) do update
     set expires_at = greatest(public.subscriptions.expires_at, now()) + make_interval(days => v.days),
         updated_at = now()
  returning expires_at into v_exp;
  insert into private.audit_log (actor, action, detail)
  values (auth.uid(), 'redeem', jsonb_build_object('payment', v.payment_id));
  return v_exp;
end $$;
revoke execute on function public.redeem_code(text) from public, anon;
grant  execute on function public.redeem_code(text) to authenticated;
```

Agrega también un límite de intentos de canje (ej. 10 por hora por usuaria, con una tabla como `private.usage`).

---

## 7. Tabla de todas las vulnerabilidades

Esfuerzo: **S** = horas · **M** = 1–3 días · **L** = una semana o más.

| # | Riesgo | Dónde | Severidad | Cómo se arregla | Esfuerzo |
|---|---|---|---|---|---|
| V-01 | Banco completo público y descargable; un muro de pago estático no protege nada | `index.html` línea 1419, `serums_banco_data.js`, repo público, `sw.js` | **Crítico** | Separar lo gratis de lo pagado; lo pagado solo en la base de datos y por RPC; repo privado | L |
| V-02 | Material de la academia publicado (y la idea de venderlo) | `ENAM-BANCO-SELECTO`, `tools/parse_banco_selecto.py`, historial de git | **Crítico** ⚖️ | Retirar ya; limpiar el historial o crear un repo nuevo; licencia escrita si se quiere usar | M |
| V-03 | Claves y explicaciones de ExamPrazol; cuadernillos de ASPEFAM | RN-36, `tools/parse_examprazol.py`, `meta.explicacion` (2620) | **Alto** ⚖️ | Contenido propio para lo pagado; consulta de propiedad intelectual; quitar explicaciones ajenas | M–L |
| V-04 | Token de GitHub en texto plano en el remote (probablemente classic, con scope `repo`) | `.git/config` | **Alto** | Fine-grained, un solo repo, con vencimiento, o Git Credential Manager; 2FA; proteger `main` | S |
| V-05 | Origen compartido `<usuario>.github.io` (`localStorage` y SW compartidos); Pages no es para comercio y exige repo público | Despliegue | Medio → **Alto** con login | Dominio propio o Cloudflare Pages | S–M |
| V-06 | XSS con un respaldo manipulado | `restoreBackup`, `planPreview`, filas del plan, historial, `renderMusic` | Medio → **Alto** con login | Validar por esquema; `textContent` y `escapeHtml` en todo; revalidar la URL al pintar | S–M |
| V-07 | Sin CSP | `<head>` de `index.html` | Medio | CSP por `<meta>` (`connect-src 'none'`); JS a `app.js`; cabeceras en Cloudflare | S–M |
| V-08 | Deep-link a ChatGPT saca el enunciado y la clave | `deepUrl`, `sinClaveDeepUrl` | Bajo → Medio en Premium | Solo en lo gratis, o enviar solo el tema en lo pagado | S |
| V-09 | `localStorage` editable (medallas hoy; acceso mañana) | `serums_*` | Bajo → **Crítico** si decide acceso | El acceso lo decide el servidor, nunca el navegador | — (diseño) |
| V-10 | El SW guarda el banco; con login podría dejar contenido pagado en el celular | `sw.js` | Bajo → Medio | No cachear la API; borrar cachés al cerrar sesión; versionar la caché | S |
| V-11 | Scrapers, procedencia del contenido y PDFs en el repo público; el script crea repos públicos | `tools/`, `docs/`, `AGENTS.md`, `*.pdf`, `subir_serums_banco.ps1` | Bajo | Repo privado; publicar solo lo necesario; `private = $true` | S |
| V-12 | Sin aviso de no afiliación, T&C, privacidad, reembolsos ni Libro de Reclamaciones | App | Medio ⚖️ | Redactar y publicar; Libro de Reclamaciones virtual | M |
| P-01 | Clave secreta (`service_role`/secret) expuesta | Futuro: front, repo, chats | **Crítico** | Solo en Edge Functions o variables de entorno locales; rotarla si se filtra | S |
| P-02 | Tablas sin RLS o con políticas flojas (ej. editar el propio `role`) | Futuro: Supabase | **Crítico** | RLS en todo; permisos por columna; Security Advisor; pruebas con la clave pública | M |
| P-03 | Funciones `security definer` en `public` llamables sin sesión | Futuro: RPC | **Alto** | `revoke ... from public, anon`; verificar dentro; `search_path = ''`; helpers en `private` | S |
| P-04 | "Premium" decidido en el cliente | Futuro: front | **Crítico** | `has_access()` en el servidor en cada pedido | S |
| P-05 | Descarga masiva del banco por una pagante | Futuro: API | **Alto** | Páginas ≤ 30, tope diario, clave al responder, marca de agua y preguntas trampa | M–L |
| P-06 | Cuentas compartidas | Futuro | Medio | Límite de dispositivos, alertas, OTP al correo, T&C | M |
| P-07 | Activación por captura falsa o la misma operación usada dos veces | Futuro: flujo Yape | **Alto** | Verificar en tu Yape, monto único, `operation_number unique`, códigos | S–M |
| P-08 | Panel de admin protegido solo por URL escondida | Futuro | **Crítico** | Rol + RLS + RPC con `is_admin()`; MFA | S |
| P-09 | Enumeración de correos y abuso del envío de OTP | Futuro: Auth | Medio | Mensaje neutro; límites de intentos; SMTP propio; CAPTCHA (decisión, por la invariante 11) | S |
| P-10 | Fuerza bruta de códigos de activación | Futuro: `redeem_code` | Medio | Códigos de 18 caracteres al azar, ligados al correo, que vencen, con límite de intentos | S |
| P-11 | Pérdida de datos (plan gratis sin respaldos, pausa del proyecto) | Futuro: Supabase | **Alto** | `pg_dump` semanal cifrado + prueba de restauración; Pro al cobrar | S |
| P-12 | Cobrar sin RUC ni boleta | Negocio | **Alto** 🧾 | RUC, régimen, boleta electrónica | M |
| P-13 | Datos personales sin política, consentimiento ni registro | Negocio | **Alto** ⚖️ | Política, casilla sin marcar, inscripción del banco de datos, región São Paulo, ARCO | M |
| P-14 | Sin Libro de Reclamaciones virtual, T&C ni política de reembolsos | Negocio | **Alto** ⚖️ | Implementar antes del primer cobro | M |
| P-15 | Publicidad engañosa ("clave oficial", "aprueba seguro") | Textos de venta | Medio ⚖️ | Revisar los textos; mantener el aviso de clave no oficial | S |
| P-16 | Cadena de suministro del front (token filtrado o librería desde CDN) | Futuro: hosting | **Alto** | Sin CDN (librería copiada y con versión fija), token restringido, 2FA, CSP | S |

---

## 8. Decisiones que te tocan (para anotarlas en `AGENTS.md` §8)

1. **A, B o C** (§4). Recomendación: **B**.
2. Reformular la invariante 11 como se propone en §4 (solo si eliges B o C).
3. Banco Selecto: **retirarlo ya** o pedir licencia a la academia.
4. Repo público → **privado** + Cloudflare Pages + dominio propio.
5. Token: **fine-grained con vencimiento** o Git Credential Manager (mantiene tu decisión de no tocar el flujo de push).
6. CAPTCHA en el login: ¿se acepta como excepción a la invariante 11 o no?
7. Deep-link a ChatGPT en Premium: ¿con enunciado, solo con el tema o sin enlace?
8. Contratar a un **contador** (RUC y régimen) y a un **abogado** (propiedad intelectual + T&C, privacidad y reembolsos) antes del primer cobro.
9. **Reportes de preguntas (T-48): cómo te llegan solo a ti.** (a) Ahora: botón "Enviar" que abre WhatsApp o correo con el texto listo hacia un **contacto dedicado del proyecto** (no tu número personal: el repo es público), como excepción a la invariante 11; (b) Fase 2: tabla `reports` en Supabase con RLS (la alumna solo inserta, solo la cuenta admin lee) y panel para ti. Recomendación: (a) ya, (b) al lanzar el login. **Estado:** (a) programado (T-48b); falta que la usuaria cree el contacto del proyecto y se ponga en `js/config.js`.
