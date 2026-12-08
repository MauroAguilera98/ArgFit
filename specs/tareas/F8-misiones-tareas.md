---
version: 0.3.0
---

# F8 · Misiones y racha (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.3.0 (2026-12-08) D124: TASK-F8-04, misiones escondidas, XP por bloque y XP en el resumen de cierre (lote 89). 0.2.0 (2026-12-03) TASK-F8-03: misiones plegables y "Semana y pausas" en tarjetas (D71). 0.1.1 (2026-12-02) OK de Mauro: archivos de apoyo del lote 7 en sus filas. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F8-01 | `misionesDelDia` guardadas por día, misiones que se cumplen solas o con 1 toque, lista sin riesgo | REQ-F8-01, REQ-F8-02, REQ-F8-07 | TST-F8-001, TST-F8-002, TST-F8-003, TST-F8-004, TST-F8-005, TST-F8-006, TST-F8-017, TST-F8-018 | DES-D3-01, DES-D3-04, DES-F8-01, DES-F8-02 | TASK-D3-01, TASK-F4-02 | — | sí | `src/domain/misiones.ts`, `src/domain/misiones.test.ts`, `src/features/misiones/Misiones.tsx`, `src/data/progreso.ts`, `src/data/progreso.test.ts`, `src/data/sesiones.ts`, `src/data/sesiones.test.ts`, `src/data/series.ts`, `src/data/importar.ts`, `src/data/exportar-importar.test.ts`, `src/domain/tipos.ts`, `src/features/sesion/ChequeoZonas.tsx`, `src/app/rutasSesion.tsx` |
| TASK-F8-02 | Misión semanal, racha y pausas en pantalla | REQ-F8-03 | TST-F8-007, TST-F8-008, TST-F8-021 | DES-D3-01 | TASK-D3-08, TASK-F8-01 | — | no | `src/features/misiones/Semana.tsx`, `src/features/misiones/Pausas.tsx`, `src/features/misiones/semana.test.tsx` |
| TASK-F8-03 | Misiones de hoy plegables y "Semana y pausas" en tarjetas | REQ-F8-09, REQ-F8-10 | TST-F8-022, TST-F8-023, TST-F8-024, TST-F8-025 | DES-D4-14 | TASK-F8-02, TASK-F4-12 | — | no | `src/features/misiones/Misiones.tsx`, `src/features/misiones/Semana.tsx`, `src/features/misiones/Pausas.tsx`, `src/features/misiones/semana.test.tsx`, `src/features/misiones/misiones.test.tsx`, `src/app/rutasProgreso.tsx`, `src/ui/tema.css` |
| TASK-F8-04 | Misiones escondidas, XP por bloque completo y XP con la barra del nivel en el resumen de cierre | REQ-F8-11, REQ-F7-16, REQ-F5-09 | TST-F8-033, TST-F8-034, TST-F8-035, TST-F7-046, TST-F7-047, TST-F5-057, TST-F5-058 | DES-F8-03, DES-D3-01 | TASK-F8-03, TASK-F5-16 | — | sí | `src/domain/misiones.ts`, `src/domain/misiones.test.ts`, `src/domain/xp.ts`, `src/domain/xp.test.ts`, `src/data/progreso.ts`, `src/app/rutasAviso.tsx`, `src/app/rutasSesion.tsx`, `src/features/sesion/Resumen.tsx`, `src/features/sesion/terminar.test.tsx`, `src/data/progreso.test.ts`, `src/app/misionesHoy.test.tsx`, `src/domain/tipos.ts`, `src/data/importar.ts`, `src/data/sesiones.ts`, `src/data/sesiones.test.ts`, `src/data/exportar-importar.test.ts` |
