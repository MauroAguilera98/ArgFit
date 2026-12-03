---
version: 0.2.0
---

# F2 · Biblioteca (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.2.0 (2026-12-03) TASK-F2-04: máquina multiuso (D65) y "Aumento de peso". 0.1.1 (2026-12-02) OK de Mauro: TASK-F2-01, F2-02 y F2-03 suman los archivos de apoyo del lote 3. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F2-01 | Biblioteca de 162 ejercicios como datos tipados, ids que no se reutilizan, retirados y tests de ficha y de cobertura de alternativas | REQ-F2-01, REQ-F2-03, REQ-F2-08, REQ-F2-09 | TST-F2-001, TST-F2-002, TST-F2-005, TST-F2-006, TST-F2-007, TST-F2-017, TST-F2-018, TST-F2-019, TST-F2-020 | DES-D1-01, DES-D1-04, DES-D2-01, DES-F2-01, DES-F2-02 | TASK-D1-02 | — | sí | `src/catalogo/biblioteca.ts`, `src/catalogo/retirados.ts`, `src/catalogo/ids-historicos.json`, `src/catalogo/biblioteca.test.ts`, `src/domain/tipos.ts` |
| TASK-F2-02 | `disponible` y `alternativaPara`; lista y ficha con zonas marcadas; búsqueda sin tildes y filtros | REQ-F2-02, REQ-F2-04, REQ-F2-05 | TST-F2-003, TST-F2-004, TST-F2-008, TST-F2-009, TST-F2-010, TST-F2-011 | DES-F2-02, DES-F2-03 | TASK-F2-01, TASK-D2-01 | — | sí | `src/domain/disponible.ts`, `src/domain/disponible.test.ts`, `src/features/biblioteca/Biblioteca.tsx`, `src/features/biblioteca/Ficha.tsx`, `src/features/biblioteca/buscar.ts`, `src/features/biblioteca/biblioteca.test.tsx` |
| TASK-F2-03 | Paso y carga mínima del equipo editables; ejercicio propio con zonas de carga alta obligatorias | REQ-F2-06, REQ-F2-07 | TST-F2-012, TST-F2-013, TST-F2-014, TST-F2-015, TST-F2-016 | DES-F2-04 | TASK-F2-02 | — | sí | `src/data/ajustes.ts`, `src/features/biblioteca/EjercicioPropio.tsx`, `src/features/biblioteca/ejercicioPropio.test.tsx`, `src/data/ajustes.test.ts` |
| TASK-F2-04 | Máquina multiuso como equipo de casa (`disponible`, opciones y mensaje) y "Aumento de peso" en la ficha y el ejercicio propio | REQ-F2-02, REQ-F2-06, REQ-F1-05 | TST-F2-026, TST-F2-027, TST-F2-012, TST-F2-013, TST-F1-015 | DES-F2-02 | TASK-F2-03 | — | sí | `src/domain/disponible.ts`, `src/domain/disponible.test.ts`, `src/domain/puedeEntrenar.ts`, `src/domain/puedeEntrenar.test.ts`, `src/features/inicio/inicio.test.tsx`, `src/features/biblioteca/Ficha.tsx`, `src/features/biblioteca/EjercicioPropio.tsx`, `src/features/biblioteca/ejercicioPropio.test.tsx`, `src/data/ajustes.ts` |
