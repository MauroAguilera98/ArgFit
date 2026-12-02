---
version: 0.1.1
---

# F11 · Logros (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.1.1 (2026-12-02) OK de Mauro: archivos de apoyo del lote 7 en sus filas. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F11-01 | Logros calculados, aviso de logro nuevo y pantalla de logros | REQ-F11-01, REQ-F11-02, REQ-F11-03, REQ-F11-04 | TST-F11-001, TST-F11-002, TST-F11-003, TST-F11-004, TST-F11-005, TST-F11-006, TST-F11-007, TST-F11-008 | DES-D1-03, DES-F11-01, DES-F11-02 | TASK-D3-01, TASK-D3-02, TASK-D3-08 | — | no | `src/domain/logros.ts`, `src/domain/logros.test.ts`, `src/features/logros/Logros.tsx`, `src/data/exportar.ts` |
