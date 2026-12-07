---
version: 0.3.0
---

# F1 · Inicio y perfil (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.3.0 (2026-12-06) TASK-F1-04: "Cambiar" a la derecha en Preferencias (D72). 0.2.2 (2026-12-02) OK de Mauro: archivos de apoyo del lote 5 en sus filas. 0.2.1 (2026-12-02) OK de Mauro: TASK-F1-01 suma los archivos de apoyo del lote 3. 0.2.0 (2026-12-02) D42: REQ-F1-12 (términos y privacidad) en TASK-F1-01. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F1-01 | Aviso de salud y términos versionados, edad mínima, cuestionario de aptitud y salida del modo prudente | REQ-F1-01, REQ-F1-02, REQ-F1-03, REQ-F1-04, REQ-F1-12 | TST-F1-001, TST-F1-002, TST-F1-003, TST-F1-004, TST-F1-005, TST-F1-006, TST-F1-007, TST-F1-008, TST-F1-009, TST-F1-010, TST-F1-011, TST-F1-012, TST-F1-031, TST-F1-032 | DES-F1-01 | TASK-D2-01 | — | sí | `src/catalogo/aviso.ts`, `src/features/inicio/Aviso.tsx`, `src/features/inicio/Edad.tsx`, `src/features/inicio/Aptitud.tsx`, `src/features/inicio/Terminos.tsx`, `src/features/inicio/inicio.test.tsx`, `src/features/inicio/Inicio.tsx`, `src/data/inicio.ts`, `src/data/inicio.test.ts`, `src/app/rutas.tsx`, `src/features/estilos.ts`, `index.html` |
| TASK-F1-02 | Cuestionario de perfil en 10 pantallas, retomar a mitad, `puedeEntrenar`, un perfil, sin red y accesible | REQ-F1-05, REQ-F1-06, REQ-F1-09, REQ-F1-10, REQ-F1-11 | TST-F1-013, TST-F1-014, TST-F1-015, TST-F1-016, TST-F1-017, TST-F1-018, TST-F1-019, TST-F1-025, TST-F1-026, TST-F1-027, TST-F1-028, TST-F1-029, TST-F1-030 | DES-D1-01, DES-D1-05, DES-D1-06, DES-D2-01, DES-F1-02, DES-F1-03 | TASK-F1-01 | — | sí | `src/features/inicio/Perfil.tsx`, `src/domain/puedeEntrenar.ts`, `src/domain/puedeEntrenar.test.ts`, `e2e/inicio.spec.ts` |
| TASK-F1-03 | Editar el perfil (con recomendaciones para aceptar y confirmación al sacar una zona), peso corporal y unidades kg o lb | REQ-F1-07, REQ-F1-08 | TST-F1-020, TST-F1-021, TST-F1-022, TST-F1-023, TST-F1-024 | DES-F1-04 | TASK-F1-02, TASK-F4-04 | — | sí | `src/features/perfil/EditarPerfil.tsx`, `src/features/perfil/editarPerfil.test.tsx`, `src/domain/unidades.ts`, `src/domain/unidades.test.ts`, `src/data/inicio.ts`, `src/data/perfilEditar.test.ts` |
| TASK-F1-04 | Preferencias: nombre y valor a la izquierda y "Cambiar" a la derecha (solo presentación) | REQ-F1-07 | TST-F1-039 | DES-D4-15, DES-F1-04 | TASK-F1-03, TASK-F7-03 | — | sí | `src/features/perfil/EditarPerfil.tsx`, `src/features/perfil/editarPerfil.test.tsx`, `src/ui/tema.css` |
