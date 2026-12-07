---
version: 0.4.0
---

# F9 · Grupo de prueba (tareas)

Estado: **para revisar.** Deriva del plan del grupo de prueba aprobado por Mauro (D47 a D51, alcance 0.15.0) y de REQ-F9-08 a 10. No es código crítico: no toca datos de la persona, persistencia ni reglas de seguridad física. Lote 9 en `specs/tareas/00-lotes.md`.

Changelog: 0.4.0 (2026-12-07) TASK-F9-06: "Mi reloj estaba mal" (D93). 0.3.0 (2026-12-07) TASK-F9-05: vista previa de la importación (D81). 0.2.0 (2026-12-07) TASK-F9-04: Mis datos con tarjetas, datos exportados e importación fallida (D75). 0.1.1 (2026-12-03) TASK-F9-03 publica en un Worker de archivos estáticos de Cloudflare (lo que hoy ofrece su panel en vez de Pages) y suma `wrangler.jsonc`. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F9-01 | Versión del build (`__APP_VERSION__` desde `ARGFIT_VERSION`, o `<version>-dev`) visible al pie de "Mis datos" | REQ-F9-08 | TST-F9-018, TST-F9-019 | DES-D1-01 | — | [P] | no | `vite.config.ts`, `src/app/version.ts`, `src/app/version.test.ts`, `src/vite-env.d.ts`, `src/features/datos/MisDatos.tsx`, `src/features/datos/AcercaDe.tsx`, `src/features/datos/AcercaDe.test.tsx` |
| TASK-F9-02 | "Reportar un problema": link al formulario de `VITE_URL_REPORTE` (solo `https://`), en otra pestaña con `noopener noreferrer`, sin parámetros; oculto sin formulario | REQ-F9-09 | TST-F9-020, TST-F9-021 | DES-D1-05 | TASK-F9-01 | — | no | `src/app/version.ts`, `src/app/version.test.ts`, `src/features/datos/AcercaDe.tsx`, `src/features/datos/AcercaDe.test.tsx` |
| TASK-F9-03 | Publicación a mano en Cloudflare, Worker de archivos estáticos (D47): workflow por etiqueta `prueba-v*` o a pedido, que corre tipos, lint, tests y build antes de publicar; `noindex` en la página, en `_headers` y `robots.txt` cerrado | REQ-F9-10 | TST-F9-022, TST-F9-023 | DES-D1-04 | TASK-F9-01 | — | no | `.github/workflows/publicar-prueba.yml`, `wrangler.jsonc`, `index.html`, `public/_headers`, `public/robots.txt`, `src/app/noindex.test.ts`, `docs/publicar-prueba.md` |
| TASK-F9-04 | Mis datos con tarjetas, pantalla "Datos exportados" con el nombre real del archivo e importación fallida con "Elegir otro archivo" y "Cancelar" | REQ-F9-01, REQ-F9-02 | TST-F9-024, TST-F9-025, TST-F9-026 | DES-D4-17, DES-D2-04 | TASK-D2-04 | — | sí | `src/features/datos/MisDatos.tsx`, `src/features/datos/misDatos.test.tsx`, `src/app/rutasDatos.tsx`, `src/ui/tema.css`, `e2e/borrar-todo.spec.ts` |
| TASK-F9-05 | Vista previa del archivo antes de confirmar la importación: válido, nombre y cantidades | REQ-F9-02 | TST-F9-027, TST-F9-028 | DES-D4-20, DES-D2-04 | TASK-F9-04 | — | sí | `src/features/datos/MisDatos.tsx`, `src/features/datos/misDatos.test.tsx`, `src/ui/tema.css` |
| TASK-F9-06 | "Mi reloj estaba mal" en Mis datos: se ofrece si la hora más alta registrada está más de 1 día adelante; con confirmación vuelve la hora de referencia al último hecho no futuro, sin tocar registros | REQ-F9-11 | TST-F9-029, TST-F9-030 | DES-D3-01, DES-D2-04 | TASK-D2-04 | — | sí | `src/data/reloj.ts`, `src/data/reloj.test.ts`, `src/data/escribir.ts`, `src/data/exportar.ts`, `src/data/importar.ts`, `src/features/datos/RelojMal.tsx`, `src/features/datos/relojMal.test.tsx`, `src/features/datos/MisDatos.tsx`, `src/app/rutasDatos.tsx` |
