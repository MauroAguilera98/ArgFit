---
version: 0.6.0
---

# F10 · Evolución (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.6.0 (2026-12-08) TASK-F10-07: atributos plegables (REQ-F10-13), lote 73. 0.5.0 (2026-12-07) TASK-F10-06: mapa del cuerpo (REQ-F10-12), lote 62. 0.4.0 (2026-12-07) TASK-F10-05: mapa de constancia de 12 semanas (REQ-F10-11), lote 59. 0.3.0 (2026-12-07) TASK-F10-04: series por grupo con secundarios a media serie (D80). 0.2.1 (2026-12-03) TASK-F10-03 suma `e2e/evolucion.spec.ts` (el botón de tabla se acota a su gráfico). 0.2.0 (2026-12-03) TASK-F10-03: resumen, sesiones por semana, series por grupo e historial (D66). 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F10-01 | Funciones de evolución (atributo, test por mes, carga por ejercicio, XP por semana) y sus pantallas | REQ-F10-01, REQ-F10-02, REQ-F10-03, REQ-F10-04 | TST-F10-001, TST-F10-002, TST-F10-003, TST-F10-004, TST-F10-005, TST-F10-006, TST-F10-007, TST-F10-008 | DES-F10-01 | TASK-D3-01, TASK-D3-02 | — | no | `src/domain/evolucion.ts`, `src/domain/evolucion.test.ts`, `src/features/evolucion/Evolucion.tsx` |
| TASK-F10-02 | Gráfico SVG accesible con vista de tabla y e2e de rendimiento con 1 año | REQ-F10-05, REQ-F10-06 | TST-F10-009, TST-F10-010, TST-F10-011, TST-F10-012 | DES-D1-06, DES-F10-02 | TASK-F10-01, TASK-F5-03 | — | no | `src/ui/Grafico.tsx`, `src/ui/grafico.test.tsx`, `e2e/evolucion.spec.ts` |
| TASK-F10-03 | Período, resumen, sesiones por semana, series por grupo muscular e historial reciente en Evolución | REQ-F10-07, REQ-F10-08, REQ-F10-09, REQ-F10-10 | TST-F10-013, TST-F10-014, TST-F10-015, TST-F10-016, TST-F10-017, TST-F10-018, TST-F10-019, TST-F10-020 | DES-F10-03 | TASK-F4-09, TASK-F10-02 | — | no | `src/domain/evolucion.ts`, `src/domain/evolucion.test.ts`, `src/features/evolucion/Evolucion.tsx`, `src/features/evolucion/ResumenEvolucion.tsx`, `src/features/evolucion/evolucion.test.tsx`, `src/app/rutasProgreso.tsx`, `src/ui/tema.css`, `e2e/evolucion.spec.ts` |
| TASK-F10-04 | Series por grupo con el secundario a media serie, aclaración y vista de tabla | REQ-F10-09 | TST-F10-021, TST-F10-022, TST-F10-023 | DES-F10-03, DES-F4-05 | TASK-F10-03 | — | no | `src/domain/evolucion.ts`, `src/domain/evolucion.test.ts`, `src/features/evolucion/ResumenEvolucion.tsx`, `src/features/evolucion/evolucion.test.tsx` |
| TASK-F10-05 | Mapa de constancia de las últimas 12 semanas arriba de Evolución | REQ-F10-11 | TST-F10-024, TST-F10-025 | DES-F10-04 | TASK-F10-03 | — | no | `src/domain/evolucion.ts`, `src/domain/constancia.test.ts`, `src/features/evolucion/Constancia.tsx`, `src/features/evolucion/constancia.test.tsx`, `src/features/evolucion/evolucion.test.tsx`, `src/features/evolucion/ResumenEvolucion.tsx`, `src/ui/tema.css` |
| TASK-F10-06 | Mapa del cuerpo pintado por series en el bloque de series por grupo | REQ-F10-12 | TST-F10-026, TST-F10-027 | DES-F10-05 | TASK-F10-04 | — | no | `src/domain/evolucion.ts`, `src/domain/mapaCuerpo.test.ts`, `src/features/evolucion/MapaCuerpo.tsx`, `src/features/evolucion/mapaCuerpo.test.tsx`, `src/features/evolucion/ResumenEvolucion.tsx`, `src/features/evolucion/evolucion.test.tsx`, `src/ui/tema.css` |
| TASK-F10-07 | Atributos plegables en Evolución, con el último puntaje y el rango en el encabezado | REQ-F10-13 | TST-F10-028, TST-F10-029 | DES-F10-06 | TASK-F10-01 | — | no | `src/features/evolucion/Evolucion.tsx`, `src/ui/grafico.test.tsx`, `src/ui/tema.css` |
