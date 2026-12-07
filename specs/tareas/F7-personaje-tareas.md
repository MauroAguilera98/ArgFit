---
version: 0.4.0
---

# F7 · Personaje (tareas)

Estado: **aprobado por Mauro (2026-12-02, PR #11).** Deriva del diseño aprobado (`specs/diseno/`, Fase 3). Cada TASK dura un día o menos, cita sus REQ, TST y DES, y el test se escribe antes que el código. Crítico según `CLAUDE.md`. El orden de los lotes está en `specs/tareas/00-lotes.md`.

Changelog: 0.4.0 (2026-12-07) D77: TASK-F7-04 (Resistencia provisoria). 0.3.0 (2026-12-06) TASK-F7-03: pistas, secciones, insignias con detalle y Logros sin "Para ganar" (D72). 0.2.1 (2026-12-03) TASK-F7-02: `retest.ts` como archivo de apoyo (el parámetro de atributo en `rangoDe`). 0.2.0 (2026-12-03) TASK-F7-02: rango de Fuerza por percentil (D69). 0.1.1 (2026-12-02) OK de Mauro: archivos de apoyo del lote 7 en sus filas. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F7-01 | Pantalla de personaje con de dónde sale cada número, y festejo al subir de nivel o de rango | REQ-F7-11, REQ-F7-12 | TST-F7-028, TST-F7-029, TST-F7-030, TST-F7-031 | DES-D1-06, DES-D3-08 | TASK-D3-01, TASK-D3-02 | — | no | `src/features/personaje/Personaje.tsx`, `src/features/personaje/Festejo.tsx`, `src/features/personaje/personaje.test.tsx`, `src/domain/personaje.ts`, `src/app/rutasProgreso.tsx`, `src/app/rutas.tsx` |
| TASK-F7-02 | Rango de Fuerza por percentil: factor de PAR-73, cortes de PAR-74, frase con el percentil aproximado y rangos de gráficos y logros por atributo | REQ-F7-06, REQ-F7-14 | TST-F7-015, TST-F7-017, TST-F7-035, TST-F7-036, TST-F7-037, TST-F7-038 | DES-D3-02 | TASK-F7-01 | — | no | `src/domain/atributos.ts`, `src/domain/atributos.test.ts`, `src/domain/personaje.ts`, `src/domain/evolucion.ts`, `src/domain/evolucion.test.ts`, `src/domain/logros.ts`, `src/domain/retest.ts`, `src/domain/puntajes.test.ts`, `src/features/personaje/Personaje.tsx`, `src/features/personaje/personaje.test.tsx` |
| TASK-F7-03 | Mi perfil: pistas "¿De dónde sale medir X?" en gris claro, secciones centradas, insignias que muestran su condición al tocarlas y Logros sin "Para ganar" | REQ-F7-10, REQ-F11-04, REQ-F1-10 | TST-F7-039, TST-F7-040, TST-F11-007, TST-F11-008, TST-F11-009, TST-F1-040 | DES-D4-15, DES-D4-12, DES-D4-03 | TASK-F7-02, TASK-F11-01, TASK-D4-20 | — | no | `src/features/personaje/Personaje.tsx`, `src/features/personaje/personaje.test.tsx`, `src/features/personaje/Insignias.tsx`, `src/features/logros/Logros.tsx`, `src/features/logros/logros.test.tsx`, `src/app/SubNavegacion.tsx`, `src/app/navegacion.test.tsx`, `src/ui/tema.css`, `src/ui/tema-contraste.test.ts` |
| TASK-F7-04 | Resistencia provisoria cuando el último test midió una sola prueba | REQ-F7-07 | TST-F7-041, TST-F7-042 | DES-D3-02 | TASK-F7-01 | — | no | `src/domain/atributos.ts`, `src/domain/atributos.test.ts`, `src/features/personaje/Personaje.tsx`, `src/features/personaje/personaje.test.tsx`, `src/app/rutasProgreso.tsx` |
