# Publicar la app del grupo de prueba

REQ-F9-10 · TASK-F9-03 · D47 y D48. La app se publica en Cloudflare (Worker de archivos estáticos), solo a mano y solo cuando Mauro lo decide: la publicación arranca únicamente cuando Mauro crea una etiqueta `prueba-vN` o toca "Run workflow".

## Una sola vez (Mauro)

### 1. Cloudflare (gratis, sin tarjeta)

El Worker `argfit` ya está creado (solo archivos estáticos: Cloudflare no cobra esas visitas). La app vive en `https://argfit.mauroaguilera98.workers.dev`; la configuración está en `wrangler.jsonc`.

1. **Account ID:** en el panel, **Workers & Pages**; está a la derecha ("Account details"). También es el número largo de la dirección: `dash.cloudflare.com/<ACCOUNT_ID>/…`.
2. **Token:** ícono de persona (arriba a la derecha) → **Profile** → **API Tokens** → **Create Token** → plantilla **Edit Cloudflare Workers** → **Use template**. En "Account Resources" elegí tu cuenta y en "Zone Resources" **All zones** → **Continue to summary** → **Create Token**. Copialo: se muestra una sola vez.

### 2. GitHub (secretos del repo)

Repo `ArgFit` → **Settings** → **Secrets and variables** → **Actions**.

- Pestaña **Secrets** → **New repository secret**: `CLOUDFLARE_API_TOKEN` (el token) y `CLOUDFLARE_ACCOUNT_ID` (el Account ID).
- Pestaña **Variables** → **New repository variable**: `URL_REPORTE` con el link del formulario "Reportar un problema" (paso 3).

### 3. Formularios de Google

Los textos están en el doc "Textos para testers de ArgFit".

1. https://forms.google.com → **En blanco**. Armá uno por cada formulario: Inscripción, Check-in, Reportar un problema y Cierre.
2. En cada uno: **Configuración** → **Respuestas** → "Recopilar direcciones de correo electrónico": **No recopilar**. Así no juntás más datos de los necesarios.
3. En Inscripción, la casilla del consentimiento va como pregunta **obligatoria**.
4. En "Reportar un problema": **Enviar** → ícono de link → **Acortar URL** → **Copiar**. Ese link (`https://forms.gle/…`) es la variable `URL_REPORTE`.
5. Opcional: en **Respuestas** → **Vincular con Hojas de cálculo** para ver todo en una planilla.

## Cada versión

1. Con `main` en verde (si no, la publicación se frena sola: pide que el commit esté en `main` y que sus cuatro checks, e2e incluida, hayan pasado), en GitHub: **Actions** → **Publicar prueba** → **Run workflow** (la versión queda `manual-<commit>`). O desde una terminal: `git tag prueba-v1 && git push origin prueba-v1`.
2. Esperá el tilde verde (unos minutos). El link queda en `https://argfit.mauroaguilera98.workers.dev`.
3. La versión aparece en **Mis datos → Sobre la app**; quien tenga la app abierta ve "Hay una versión nueva".

Una versión por semana como máximo, salvo un arreglo de seguridad (plan del grupo de prueba).

## Qué no hace

- No sube datos de nadie: la app es estática y todo queda en cada celular (P2).
- No se indexa: `noindex` en la página, `X-Robots-Tag` en `public/_headers` y `robots.txt` cerrado (REQ-F9-10).
