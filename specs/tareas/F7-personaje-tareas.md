---
version: 0.1.1
---

# F7 · Personaje (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.1.1 (2026-12-02) OK de Mauro: archivos de apoyo del lote 7 en sus filas. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F7-01 | Pantalla de personaje con de dónde sale cada número, y festejo al subir de nivel o de rango | REQ-F7-11, REQ-F7-12 | TST-F7-028, TST-F7-029, TST-F7-030, TST-F7-031 | DES-D1-06, DES-D3-08 | TASK-D3-01, TASK-D3-02 | — | no | `src/features/personaje/Personaje.tsx`, `src/features/personaje/Festejo.tsx`, `src/features/personaje/personaje.test.tsx`, `src/domain/personaje.ts`, `src/app/rutasProgreso.tsx`, `src/app/rutas.tsx` |
