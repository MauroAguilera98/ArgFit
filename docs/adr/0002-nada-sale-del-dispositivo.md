# ADR 0002 · Nada sale del dispositivo, y se prueba

Estado: aceptada · Fuente: DES-D1-05

## Contexto
"No mandamos tus datos" es fácil de prometer y fácil de romper sin querer: un `fetch` de una librería, una imagen con datos en la URL o un `console.log` con valores de salud.

## Decisión
La promesa se convierte en controles automáticos:
- Un test busca `fetch`, `XMLHttpRequest`, `sendBeacon` y WebSocket en `src/` y falla si aparecen.
- La `Content-Security-Policy` limita todo a `'self'` (`connect-src`, `form-action`, `base-uri`), sin scripts ni fuentes de terceros.
- Un e2e recorre la app registrando cada pedido y exige 0 pedidos después de la carga inicial, salvo el precache y la revisión de versión del service worker.
- Biome con `noConsole` en `src/`: los errores muestran un código, nunca valores.

## Consecuencias
- La privacidad es una propiedad que la CI verifica en cada PR, no una política escrita.
- Cualquier excepción (por ejemplo, la descarga de ilustraciones que pide la persona) necesita su propio diseño y su propio e2e.
