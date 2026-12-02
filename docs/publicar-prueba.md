# Publicar la app del grupo de prueba

REQ-F9-10 · TASK-F9-03 · D47 y D48. La app se publica en Cloudflare Pages, solo a mano y solo cuando Mauro lo decide.

## Una sola vez (Mauro)

1. En Cloudflare (cuenta gratis): **Workers & Pages → Create → Pages → Upload assets**, nombre del proyecto `argfit`. No conectar el repo: así nada se publica solo.
2. Crear un token en **My Profile → API Tokens → Create Token → "Edit Cloudflare Workers"** (o uno propio con permiso *Cloudflare Pages: Edit*). Copiar también el **Account ID** (está en la página de inicio de la cuenta).
3. En GitHub, repo → **Settings → Environments → New environment** `prueba`. Marcar **Required reviewers** con tu usuario: cada publicación espera tu aprobación.
4. En ese environment, **secrets**: `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`. **Variables**: `URL_REPORTE` con el link del formulario "Reportar un problema" (empieza con `https://`). Si el proyecto de Cloudflare no se llama `argfit`, sumar la variable `CLOUDFLARE_PROYECTO`.

## Cada versión

1. Con `main` en verde: crear la etiqueta y empujarla.
   ```
   git tag prueba-v1 && git push origin prueba-v1
   ```
   O en GitHub: **Actions → Publicar prueba → Run workflow** (la versión queda `manual-<commit>`).
2. Aprobar la ejecución en **Actions** (environment `prueba`).
3. El link queda en `https://argfit.pages.dev`. La versión aparece en **Mis datos → Sobre la app**; quien tenga la app abierta ve "Hay una versión nueva".

Una versión por semana como máximo, salvo un arreglo de seguridad (plan del grupo de prueba).

## Qué no hace

- No sube datos de nadie: la app es estática y todo queda en cada celular (P2).
- No se indexa: `noindex` en la página, `X-Robots-Tag` en `public/_headers` y `robots.txt` cerrado (REQ-F9-10).
