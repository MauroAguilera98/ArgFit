---
version: 0.1.4
---

# F5 · Registro de la sesión (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.1.4 (2026-12-03) TASK-F5-05: explicar el RIR. 0.1.3 (2026-12-02) [AUTO] TASK-F5-03 suma los archivos de la optimización de retomar la sesión. 0.1.2 (2026-12-02) [AUTO] TASK-F5-04 suma los archivos de D38 (modo estricto de 14 días) y del cableado de la sesión. 0.1.1 (2026-12-02) [AUTO] TASK-F5-01 suma los archivos de apoyo del lote 6 (rutas, enlaces del plan, base de prueba y e2e de la sesión). 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F5-01 | Pantalla de la sesión: serie precargada, steppers, parseo y validación, dolor con zona y alternativa | REQ-F5-01, REQ-F5-02, REQ-F5-10 | TST-F5-001, TST-F5-002, TST-F5-003, TST-F5-004, TST-F5-021, TST-F5-022 | DES-F5-01 | TASK-D2-03, TASK-D3-05 | — | sí | `src/features/sesion/Sesion.tsx`, `src/features/sesion/Serie.tsx`, `src/features/sesion/Dolor.tsx`, `src/features/sesion/sesion.test.tsx`, `src/app/rutasSesion.tsx`, `src/app/rutas.tsx`, `src/features/plan/Plan.tsx`, `src/data/baseDePrueba.ts`, `e2e/sesion.spec.ts` |
| TASK-F5-02 | Terminar con resumen, sesiones de movilidad con marcas y temporizador de descanso | REQ-F5-09, REQ-F5-11, REQ-F5-12 | TST-F5-018, TST-F5-019, TST-F5-020, TST-F5-023, TST-F5-024, TST-F5-025, TST-F5-026 | DES-F5-02 | TASK-F5-01 | — | no | `src/features/sesion/Resumen.tsx`, `src/features/sesion/Movilidad.tsx`, `src/features/sesion/Descanso.tsx`, `src/features/sesion/terminar.test.tsx` |
| TASK-F5-03 | Generador de 1 año de datos y e2e de rendimiento, 360 px, axe y solo teclado en la sesión | REQ-F5-15, REQ-F5-16 | TST-F5-031, TST-F5-032, TST-F5-033, TST-F5-034 | DES-D1-06 | TASK-F5-02 | — | no | `e2e/datos-generados.ts`, `e2e/rendimiento.spec.ts`, `e2e/accesibilidad.spec.ts`, `src/app/rutasSesion.tsx`, `src/app/rutasSesion.test.tsx`, `src/domain/progresion/sugerirCarga.ts`, `src/data/versionDatos.ts` |
| TASK-F5-04 | Chequeo de zonas al empezar y sesión adaptada (`adaptarDia`) | REQ-F6-10 | TST-F6-028, TST-F6-029, TST-F6-030, TST-F6-031 | DES-D3-04, DES-F5-04 | TASK-F5-01 | — | sí | `src/features/sesion/ChequeoZonas.tsx`, `src/domain/adaptarDia.ts`, `src/domain/adaptarDia.test.ts`, `src/data/series.ts`, `src/data/series.test.ts`, `src/domain/progresion/zonas.ts`, `src/domain/progresion/zonas.test.ts`, `src/domain/tipos.ts`, `src/app/rutasSesion.test.tsx`, `e2e/datos-generados.ts` |
| TASK-F5-05 | Explicación plegada de qué es el RIR junto al campo de cada serie | REQ-F5-17 | TST-F5-035, TST-F5-036 | DES-F5-01 | TASK-F5-01 | — | no | `src/features/sesion/Serie.tsx`, `src/features/sesion/sesion.test.tsx` |
