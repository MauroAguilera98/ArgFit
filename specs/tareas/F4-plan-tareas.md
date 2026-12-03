---
version: 0.1.3
---

# F4 · Plan semanal (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.1.3 (2026-12-03) TASK-F4-06: "Seguir" después de entrenar. 0.1.2 (2026-12-03) TASK-F4-05: arreglos de "Tu plan" que salieron de la prueba de Mauro en el celular. 0.1.1 (2026-12-02) OK de Mauro: archivos de apoyo del lote 5 en sus filas. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F4-01 | `armarSemana` por huecos, tipos de rutina, recomendación por días y nivel; test de las 184.320 combinaciones y de propiedades con bloqueos | REQ-F4-01, REQ-F4-02, REQ-F4-12, REQ-F4-13 | TST-F4-001, TST-F4-002, TST-F4-036, TST-F4-003, TST-F4-004, TST-F4-028, TST-F4-029, TST-F4-030, TST-F4-031, TST-F4-032, TST-F4-033, TST-F4-034 | DES-F4-01, DES-F4-02 | TASK-F2-02, TASK-D3-06 | — | sí | `src/catalogo/plantillas.ts`, `src/domain/plan.ts`, `src/domain/plan.test.ts`, `src/domain/plan.propiedades.test.ts`, `src/app/rutasPlan.tsx`, `src/data/rutinas.test.ts`, `src/features/plan/plan.test.tsx` |
| TASK-F4-02 | Calentamiento por zonas débiles, cierre de postura, días de la semana y sesiones o bloque de movilidad | REQ-F4-04, REQ-F4-05, REQ-F4-10, REQ-F4-11 | TST-F4-008, TST-F4-009, TST-F4-010, TST-F4-011, TST-F4-023, TST-F4-024, TST-F4-025, TST-F4-026, TST-F4-035, TST-F4-027 | DES-D2-07, DES-F4-03, DES-F4-04 | TASK-F4-01 | — | sí | `src/domain/calentamiento.ts`, `src/domain/dias.ts`, `src/domain/calentamiento.test.ts`, `src/features/plan/Plan.tsx` |
| TASK-F4-03 | Rutina propia de 1 a 6 días, patrones faltantes, duración estimada y versiones de rutina | REQ-F4-03, REQ-F4-06, REQ-F4-07, REQ-F4-09 | TST-F4-005, TST-F4-006, TST-F4-007, TST-F4-012, TST-F4-013, TST-F4-014, TST-F4-015, TST-F4-016, TST-F4-017, TST-F4-021, TST-F4-022 | DES-D2-01, DES-F4-05 | TASK-F4-01, TASK-D3-05 | — | sí | `src/features/plan/RutinaPropia.tsx`, `src/domain/rutinaPropia.ts`, `src/domain/rutinaPropia.test.ts`, `src/data/rutinas.ts` |
| TASK-F4-04 | Recomendaciones que se recalculan y se aceptan una por una | REQ-F4-08 | TST-F4-018, TST-F4-019, TST-F4-020 | DES-F4-06 | TASK-F4-01 | — | no | `src/domain/recomendaciones.ts`, `src/domain/recomendaciones.test.ts`, `src/features/plan/Recomendaciones.tsx` |
| TASK-F4-05 | "Tu semana" a mitad de semana (hoy marcado, días pasados explicados, selector con el día actual) y botón "Seguir" | REQ-F4-14, REQ-F4-15 | TST-F4-037, TST-F4-038, TST-F4-039, TST-F4-040, TST-F4-041 | DES-F4-03 | TASK-F4-02 | — | no | `src/features/plan/Plan.tsx`, `src/features/plan/plan.test.tsx` |
| TASK-F4-06 | "Seguir" y la sesión de hoy según su estado (sin empezar, en curso, terminada) | REQ-F4-16 | TST-F4-042, TST-F4-043, TST-F4-044 | DES-F4-03 | TASK-F4-05 | — | no | `src/features/plan/Plan.tsx`, `src/features/plan/plan.test.tsx`, `src/app/rutasPlan.tsx`, `e2e/rendimiento.spec.ts` |
