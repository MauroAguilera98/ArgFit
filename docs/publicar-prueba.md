# Publicar la app del grupo de prueba

REQ-F9-10 · TASK-F9-03 · D47 y D48. La app se publica en Cloudflare Pages, solo a mano y solo cuando Mauro lo decide: la publicación arranca únicamente cuando Mauro crea una etiqueta `prueba-vN` o toca "Run workflow".

## Una sola vez (Mauro)

### 1. Cloudflare (gratis, sin tarjeta)

1. Entrá a https://dash.cloudflare.com/sign-up, creá la cuenta con tu correo y confirmalo. Si te ofrece agregar un dominio o elegir un plan, salteá ese paso: no hace falta.
2. Menú de la izquierda → **Workers & Pages** → **Create** → pestaña **Pages** → **Use direct upload** (o "Upload assets").
3. Nombre del proyecto: `argfit` → **Create project**. Si te pide subir archivos, subí cualquier carpeta chica: la primera publicación la reemplaza.
4. Copiá el **Account ID**: está en **Workers & Pages**, a la derecha ("Account details"), o en la URL del panel (`dash.cloudflare.com/<ACCOUNT_ID>/…`).
5. Arriba a la derecha, ícono de persona → **My Profile** → **API Tokens** → **Create Token** → **Create Custom Token**:
   - Nombre: `argfit-publicar`.
   - Permissions: **Account** · **Cloudflare Pages** · **Edit**.
   - Account Resources: **Include** · tu cuenta.
   - **Continue to summary** → **Create Token**. Copiá el token: se muestra una sola vez.

### 2. GitHub (secretos del repo)

Repo `ArgFit` → **Settings** → **Secrets and variables** → **Actions**.

- Pestaña **Secrets** → **New repository secret**: `CLOUDFLARE_API_TOKEN` (el token) y `CLOUDFLARE_ACCOUNT_ID` (el Account ID).
- Pestaña **Variables** → **New repository variable**: `URL_REPORTE` con el link del formulario "Reportar un problema" (paso 3). Si el proyecto de Cloudflare no se llama `argfit`, sumá `CLOUDFLARE_PROYECTO` con su nombre.

### 3. Formularios de Google

Los textos están en el doc "Textos para testers de ArgFit".

1. https://forms.google.com → **En blanco**. Armá uno por cada formulario: Inscripción, Check-in, Reportar un problema y Cierre.
2. En cada uno: **Configuración** → **Respuestas** → "Recopilar direcciones de correo electrónico": **No recopilar**. Así no juntás más datos de los necesarios.
3. En Inscripción, la casilla del consentimiento va como pregunta **obligatoria**.
4. En "Reportar un problema": **Enviar** → ícono de link → **Acortar URL** → **Copiar**. Ese link (`https://forms.gle/…`) es la variable `URL_REPORTE`.
5. Opcional: en **Respuestas** → **Vincular con Hojas de cálculo** para ver todo en una planilla.

## Cada versión

1. Con `main` en verde, en GitHub: **Actions** → **Publicar prueba** → **Run workflow** (la versión queda `manual-<commit>`). O desde una terminal: `git tag prueba-v1 && git push origin prueba-v1`.
2. Esperá el tilde verde (unos minutos). El link queda en `https://argfit.pages.dev`.
3. La versión aparece en **Mis datos → Sobre la app**; quien tenga la app abierta ve "Hay una versión nueva".

Una versión por semana como máximo, salvo un arreglo de seguridad (plan del grupo de prueba).

## Qué no hace

- No sube datos de nadie: la app es estática y todo queda en cada celular (P2).
- No se indexa: `noindex` en la página, `X-Robots-Tag` en `public/_headers` y `robots.txt` cerrado (REQ-F9-10).
