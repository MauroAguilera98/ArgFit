# ADR 0007 · Actualizaciones de la app que nunca cortan una sesión

Estado: aceptada · Fuente: DES-D1-04

## Contexto
Una PWA instalada puede pasar días en segundo plano, y una actualización automática puede recargar la página en medio de una serie.

## Decisión
- `vite-plugin-pwa` en modo `prompt`: la versión nueva se ofrece con un aviso y se aplica al tocarlo, salvo que haya una sesión en curso; en ese caso espera a que termine.
- La app busca versión nueva al volver a estar visible, al recuperar conexión y cada 30 minutos, nunca más de una vez por minuto.
- Cloudflare sirve `sw.js`, `index.html` y el manifiesto con `Cache-Control: no-cache`.
- El service worker solo precachea archivos de la app; nunca datos de la persona.

## Consecuencias
- Una actualización nunca corta una serie a medio guardar.
- Una pestaña con una versión vieja del esquema recibe `versionchange`, cierra la base y pide recargar.
