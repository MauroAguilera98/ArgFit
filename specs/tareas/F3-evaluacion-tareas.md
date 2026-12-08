---
version: 0.4.0
---

# F3 · Evaluación (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.4.0 (2026-12-08) TASK-F3-06: chequeo de postura sin pelvis (D119). 0.3.0 (2026-12-07) TASK-F3-05: consignas con control de compensaciones y notas de los tests (D107). 0.2.0 (2026-12-07) TASK-F3-04: recorrido de mediciones con barra y tarjetas (D83). 0.1.1 (2026-12-02) OK de Mauro: archivos de apoyo del lote 5 en sus filas. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F3-01 | Test de movilidad y postura con foto guía, guardado por medición, saltear y retomar | REQ-F3-01, REQ-F3-02, REQ-F3-05, REQ-F3-07 | TST-F3-001, TST-F3-002, TST-F3-003, TST-F3-004, TST-F3-005, TST-F3-013, TST-F3-014, TST-F3-018, TST-F3-019 | DES-F3-01 | TASK-F1-02 | — | sí | `src/features/evaluacion/TestMovilidad.tsx`, `src/features/evaluacion/TestPostura.tsx`, `src/data/tests.ts`, `src/features/evaluacion/test.test.tsx`, `src/data/tests.test.ts` |
| TASK-F3-02 | Prueba de resistencia (flexiones con aviso de zona, plancha con cronómetro y corte por dolor) y marcas de fuerza | REQ-F3-03, REQ-F3-04 | TST-F3-006, TST-F3-007, TST-F3-008, TST-F3-009, TST-F3-010, TST-F3-011, TST-F3-012 | DES-F3-02 | TASK-F3-01, TASK-F2-02 | — | sí | `src/features/evaluacion/Resistencia.tsx`, `src/features/evaluacion/MarcasFuerza.tsx`, `src/features/evaluacion/resistencia.test.tsx` |
| TASK-F3-03 | Resultado en una pantalla, historial, sugerencia de re-test con descarte y recálculo de recomendaciones | REQ-F3-06, REQ-F3-08, REQ-F3-09 | TST-F3-015, TST-F3-016, TST-F3-017, TST-F3-020, TST-F3-021, TST-F3-022, TST-F3-023, TST-F3-024 | DES-F3-03 | TASK-F3-01, TASK-F4-04 | — | no | `src/features/evaluacion/Resultado.tsx`, `src/domain/retest.ts`, `src/domain/retest.test.ts` |
| TASK-F3-04 | Recorrido de mediciones con barra de progreso y puntajes como tarjetas | REQ-F3-01 | TST-F3-025, TST-F3-026 | DES-D4-22, DES-F3-01 | TASK-F3-01 | — | no | `src/features/evaluacion/TestMovilidad.tsx`, `src/features/evaluacion/test.test.tsx`, `src/ui/tema.css` |
| TASK-F3-05 | Consignas del test de movilidad con la compensación a evitar, nota de cómo medir y nota del chequeo de postura (referencia, no diagnóstico); sin cambios en cortes, puntajes ni datos | REQ-F3-01, REQ-F3-02 | TST-F3-027 | DES-F3-01 | TASK-F3-01 | — | no | `src/data/tests.ts`, `src/features/evaluacion/TestMovilidad.tsx`, `src/features/evaluacion/test.test.tsx` |
| TASK-F3-06 | Chequeo de postura sin el ítem de pelvis: 3 ítems y ÷ 9 (PAR-27); los chequeos guardados o importados con pelvis conservan el valor y se calculan sin él; guía y textos sin pelvis | REQ-F3-02 | TST-F3-004, TST-F3-005, TST-F3-028 | DES-F3-01 | TASK-F3-05 | — | sí | `src/domain/atributos.ts`, `src/domain/atributos.test.ts`, `src/data/tests.ts`, `src/catalogo/guias.ts`, `src/features/evaluacion/test.test.tsx`, `src/data/tests.test.ts`, `e2e/evaluacion.spec.ts`, `src/features/evaluacion/TestPostura.tsx`, `src/data/posturaSinPelvis.ts`, `src/data/posturaSinPelvis.test.ts`, `src/app/rutas.tsx`, `src/domain/logros.ts`, `src/domain/tipos.ts`, `docs/formato-datos.md`, `src/data/exportar.ts`, `src/data/importar.ts` |
