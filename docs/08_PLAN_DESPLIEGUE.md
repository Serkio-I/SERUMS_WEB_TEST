# 08 · Plan de despliegue: 1 000 usuarias (fase 1) → 10 000 (fase 2)

Fecha: 2026-12-02 · Complementa `docs/07_SEGURIDAD_Y_ESCALADO.md` (vulnerabilidades, RLS, cobro y marco legal). Este documento dice **cómo se arma, en qué orden y cómo se rastrea todo**.

> Las cifras de precios y límites de proveedores son aproximadas: **verifícalas** el día que contrates.

## 0. Decisiones ya tomadas (2026-12-02)

| Decisión | Estado |
|---|---|
| "Práctica libre" permite Desmarcar; Flash y simulacro oficial dan respuesta **definitiva** (aciertas o fallas) para alimentar repaso y cuaderno de errores | ✅ Hecho (RN-42) |
| Banco Selecto se queda, **sin la marca de la academia** (solo "Banco Selecto" y sus etiquetas); antes de vender se pide permiso escrito a la academia | ✅ Marca retirada · ⏳ permiso |
| Salir del **repositorio público** antes de cobrar | ⏳ Fase 1 |
| Todo debe poder **rastrearse** (versión, cambios, quién hizo qué) | ✅ Versión visible desde 0.15.0 · resto en §4 |

⚠️ Quitar el nombre no resuelve los derechos: el contenido sigue siendo de la academia aunque lo hayas comprado (comprar el material normalmente da derecho a usarlo, no a redistribuirlo ni a revenderlo). Por eso el permiso escrito va **antes del primer cobro**. Además, el historial del repo público conserva las versiones antiguas: se resuelve al pasar a un repo privado nuevo (§2, paso 1).

## 1. La estructura (una sola, que sirve de 1 000 a 10 000)

```
 Celular / laptop
 ┌──────────────────────────────────────────────────────────────┐
 │ App (PWA)  index.html + css/ + js/ + datos_libres.js         │  ← estática, sin servidor
 │  · Práctica libre / Flash / plan / progreso → todo local      │
 │  · Zona Premium (cuando haya login)                           │
 └───────────────┬───────────────────────────────┬──────────────┘
                 │ archivos (CDN)                │ HTTPS + sesión (solo Premium)
 ┌───────────────▼───────────────┐   ┌───────────▼──────────────────────────────┐
 │ Cloudflare Pages              │   │ Supabase (región São Paulo)               │
 │  · dominio propio             │   │  Auth: código al correo (OTP)             │
 │  · _headers: CSP, HSTS        │   │  Postgres + RLS                           │
 │  · preview por rama           │   │   profiles · subscriptions · user_state   │
 │  · repo PRIVADO conectado     │   │   questions (sin acceso directo)          │
 └───────────────────────────────┘   │  RPC: get_questions (por páginas, tope   │
                                     │   diario) · sync_state · redeem_code      │
                                     │  private.*: payments, activation_codes,   │
                                     │   audit_log, app_errors                   │
                                     └───────────────────────────────────────────┘
```

**Por qué así:**
- **Lo gratis no gasta servidor.** El banco libre (MINSA + propias) va por CDN, con ancho de banda sin costo. Con 10 000 usuarias, servir 3–4 MB por persona desde la base de datos agotaría el tráfico incluido; desde Cloudflare no cuesta.
- **El servidor solo guarda lo que vale.** No guardes una fila por respuesta: con 10 000 usuarias × 50 respuestas al día serían 500 000 filas diarias. Guarda **un estado por usuaria** (`user_state`, JSON comprimido con marcas, repaso y progreso), que se sincroniza cada pocos minutos o al cerrar. Así se queda en el plan gratis o en el Pro sin problemas.
- **Lo pagado nunca está en el navegador completo.** `get_questions` entrega de a 20, con un tope diario por usuaria y marca de agua (`docs/07` §3).

### Capacidad estimada

| | Fase 1 · ~1 000 | Fase 2 · ~10 000 |
|---|---|---|
| Hosting (Cloudflare Pages) | gratis | gratis |
| Supabase | plan gratis (ojo: se pausa tras días sin uso; con usuarias diarias no pasa) | **Pro ≈ US$ 25/mes** (respaldos diarios, sin pausas) |
| Correos de acceso (OTP) | SMTP gratis (≈ 3 000/mes) | SMTP pagado ≈ US$ 15–20/mes |
| Base de datos | < 100 MB | < 1 GB con `user_state` |
| Dominio | ≈ US$ 10–15/año | igual |
| **Total aprox.** | **≈ US$ 1/mes** | **≈ US$ 45/mes** |

## 2. Pasos en orden (cada uno se puede probar solo)

**Fase 1 · antes de las primeras 1 000 (sin cobrar todavía, o con cobro manual)**

1. **Repo privado nuevo** (`pacha-med`, privado), con un solo commit limpio desde la versión actual. El repo público `SERUMS_WEB_TEST` se archiva o queda como demo sin Banco Selecto. Token *fine-grained* de un solo repo con vencimiento.
2. **Separar `index.html` en archivos** sin build: `index.html` (estructura) · `css/app.css` · `js/app.js` (+ módulos por área: `js/banco.js`, `js/flash.js`, `js/progreso.js`, `js/consejos.js`) · `datos/datos_libres.js`. Así cada pequeño cambio toca un archivo chico y el diff se puede leer. La app debe seguir abriendo con doble clic.
3. **`js/config.js`**: un solo objeto `APP_CONFIG` con lo que cambia seguido (tamaños de sesión, umbrales de colores, textos de consejos, niveles de música, límites). Lo que es regla (72 s, 75 % para certificar) también se declara ahí, pero solo se cambia con confirmación (RN-08).
4. **Cloudflare Pages** conectado al repo privado: `main` = producción y `dev` = vista previa con URL propia. `_headers` con CSP, HSTS y `frame-ancestors 'none'`. Dominio propio.
5. **Textos legales** (con abogado): términos, privacidad (Ley 29733), reembolsos, Libro de Reclamaciones virtual, aviso de no afiliación a MINSA/ASPEFAM y "no es consejo médico".
6. **Supabase**: proyecto `staging` y proyecto `prod`. Tablas, RLS y RPC de `docs/07` §3.3 como **migraciones SQL versionadas** en `supabase/migrations/` (nunca a mano en producción).
7. **Login por código al correo + activación por Yape** con códigos de un solo uso (`docs/07` §6.3) y un panel de admin protegido por rol y MFA.
8. **Pruebas de seguridad** de `docs/07` (anónimo no lee nada, A no ve a B, nadie se cambia el rol, códigos vencidos o reusados fallan).

**Fase 2 · hacia 10 000**

9. Supabase Pro y respaldo con prueba de restauración mensual.
10. Pasarela de pago (Mercado Pago, Culqi o Izipay) con webhook → Edge Function que activa sola.
11. Límite de dispositivos por cuenta y marca de agua por usuaria.
12. Alertas: cuota de la base de datos, errores por versión, pagos sin activar en más de 24 h.

## 3. Cómo se mide que aguanta

- **Antes de abrir a cada fase:** prueba de carga con 50–100 sesiones simultáneas contra `staging` (scripts en `tools/carga/`), sobre `get_questions` y `sync_state`. Meta: p95 < 500 ms.
- **Front:** las 18 pruebas Playwright (285 checks) se corren en cada cambio; pasan a ejecutarse solas en cada push (GitHub Actions en el repo privado).

## 4. Trazabilidad: que todo se pueda rastrear

| Qué | Cómo | Dónde se ve |
|---|---|---|
| **Versión de la app** | `APP_VERSION` (MAYOR.MENOR.PARCHE) + `APP_BUILD`; la caché del service worker usa el mismo número | Progreso › Ajustes › Ayuda; dentro de cada respaldo (`appVersion`) |
| **Cada publicación** | tag de git `vX.Y.Z` + entrada en `docs/05` (changelog) + commit con T-xx | `git tag`, `docs/05` |
| **Cada cambio de regla o pedido** | `AGENTS.md` §8 (fecha, pedido, dónde quedó) + RN-xx en `docs/02` | repo |
| **Cada pregunta** | id estable `EXAMEN:n`, huella SHA-1 en `banco_registro.json`, `meta.origen/fuente/status`; con Supabase: tabla `question_revisions` (quién cambió qué y cuándo) | `tools/registro.py stats/check` |
| **Cada versión del banco** | `bank_version` = hash del conjunto de preguntas, guardado con cada respuesta sincronizada | `user_state.bank_version` |
| **Datos de usuarias** | `user_state` guarda `client_version` y `updated_at` en cada sync | Supabase |
| **Pagos y activaciones** | `private.payments` (número de operación único), `activation_codes` (hash, vence, a quién), `audit_log` de solo inserción para toda acción de admin | panel de admin |
| **Errores** | Premium: RPC propia `log_error(version, pantalla, mensaje)` → `private.app_errors`. Sin analítica de terceros (invariante 11) | consulta SQL / panel |
| **Base de datos** | migraciones numeradas en `supabase/migrations/`, aplicadas primero en `staging` | repo |
| **Sesiones de trabajo** | `/serums-cierre` deja el punto de retoma; `/serums-retomar` lo lee | `PLAN_MANANA.md`, `NOTES.md` |

**Regla de publicación (desde 0.15.0):** sube `APP_VERSION`, `APP_BUILD` y la caché de `sw.js` → corre las pruebas → commit con T-xx → tag `vX.Y.Z` → push.

## 4b. Cuentas: paso a paso (lo más barato que sigue siendo seguro)

Las cuentas son **de la usuaria**: el agente no las crea ni recibe contraseñas o claves secretas.

| # | Cuándo | Qué | Costo | Seguridad mínima |
|---|---|---|---|---|
| 0 | Ya | Correo dedicado al proyecto + gestor de contraseñas (Bitwarden) + app de 2FA (Google Authenticator o similar) | 0 | Contraseña única por cuenta; códigos de recuperación guardados en Bitwarden |
| 1 | Ya | GitHub: activar 2FA en tu cuenta y crear un repo **privado** vacío (`pacha-med`) | 0 | 2FA; después reemplazamos el token actual por uno *fine-grained* de solo ese repo, con vencimiento |
| 2 | Ya | Cloudflare (cuenta gratis) con el correo dedicado | 0 | 2FA |
| 3 | Ya | Dominio en **Cloudflare Registrar** (precio de costo, privacidad WHOIS incluida). `.com` ≈ US$ 10–12/año; `.pe` es más caro y se compra en punto.pe | ≈ US$ 10–12/año | Bloqueo de transferencia activado |
| 4 | Cuando empecemos el login | Supabase (plan gratis, región São Paulo): proyectos `staging` y `prod` | 0 | 2FA; la contraseña de la base de datos solo en Bitwarden; la clave secreta (`service_role` / `sb_secret_…`) **nunca** en el chat, el repo ni capturas |
| 5 | Con el login | SMTP para los códigos por correo (Resend o Brevo, plan gratis) | 0 | Registros SPF y DKIM del dominio (te guío) |
| 6 | Antes de cobrar | RUC y boletas (contador), Yape a nombre del negocio | variable | Número de operación registrado por pago |

Qué se le pasa al agente: solo **nombres** (el del repo y el del dominio) y confirmaciones ("ya activé 2FA"). Las conexiones (Pages ↔ repo, claves en variables de entorno) las haces tú siguiendo las instrucciones que te da.

## 5. Lo que necesita a la usuaria

1. Elegir el camino de cobro (`docs/07` §4; recomendado **B, freemium**) y, si es B o C, reformular la invariante 11 ("la zona Premium solo habla con el backend propio").
2. Pedir el **permiso escrito** a la academia del Banco Selecto (o retirarlo de lo que se venda).
3. Crear las cuentas (dominio, Cloudflare, Supabase, SMTP) a su nombre; el agente no crea cuentas ni maneja claves secretas.
4. Contador (RUC y boletas) y abogado (términos, privacidad, reembolsos y propiedad intelectual).
