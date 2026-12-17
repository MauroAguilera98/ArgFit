---
version: 0.4.0
---

# F12 · Suscripción, cuentas y roles (tareas)

Estado: **aprobado por Mauro el 2026-12-08 (0.2.1, D125).** Deriva de `specs/diseno/F12-suscripcion.md`. Posterior al MVP (lote 8). Todas son críticas según `CLAUDE.md` (auth, pagos, datos personales). Antes de TASK-F12-04 y TASK-F12-06, Mauro confirma el proveedor de cuentas y de pago web (`[SUPUESTO]` del diseño). Cada TASK dura un día o menos y el test va antes del código.

Changelog: 0.4.0 (2026-12-16) TASK-F12-06 suma TST-F12-045 (renovación junto al botón de compra) y TASK-F12-08 suma REQ-F12-19 con TST-F12-046 y 047 (para qué se usa el correo). 0.3.0 (2026-12-11) TASK-F12-08 nueva: el servidor decide plan, rol y pago, y limita los enlaces de inicio de sesión (REQ-F12-17 y 18). 0.2.1 (2026-12-08) OK de Mauro. 0.2.0 (2026-12-08) D125: TASK-F12-03 pasa de pantalla de bloqueo a baja al plan gratis y entra TASK-F12-07 (candados de Plus). 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-F12-01 | Módulo de red único y filtro de campos permitidos | REQ-F12-02 | TST-F12-003, TST-F12-004, TST-F12-005 | DES-F12-01 | TASK-D1-01 | — | sí | `src/net/servidor.ts`, `src/net/filtro.ts`, `src/net/filtro.test.ts` |
| TASK-F12-02 | Estado local de la suscripción, regla de acceso y verificación | REQ-F12-05, REQ-F12-06, REQ-F12-11 | TST-F12-010, TST-F12-011, TST-F12-012, TST-F12-013, TST-F12-023, TST-F12-024, TST-F12-025 | DES-F12-02 | TASK-F12-01, TASK-D2-01 | — | sí | `src/domain/acceso.ts`, `src/domain/acceso.test.ts`, `src/net/verificar.ts` |
| TASK-F12-03 | Baja al plan gratis con su aviso, y exportar y borrar sin candado | REQ-F12-07, REQ-F12-08 | TST-F12-014, TST-F12-015, TST-F12-016, TST-F12-017, TST-F12-018 | DES-F12-03 | TASK-F12-02, TASK-D2-04 | — | sí | `src/features/cuenta/AvisoBaja.tsx`, `src/features/cuenta/AvisoBaja.test.tsx` |
| TASK-F12-04 | Cuenta, login y paso desde el grupo de prueba | REQ-F12-01, REQ-F12-09 | TST-F12-001, TST-F12-002, TST-F12-019, TST-F12-020 | DES-F12-04 | TASK-F12-01, TASK-F12-02 | — | sí | `src/features/cuenta/Login.tsx`, `src/config/f12.ts`, `src/features/cuenta/Login.test.tsx` |
| TASK-F12-05 | Roles y borrar la cuenta | REQ-F12-03, REQ-F12-10 | TST-F12-006, TST-F12-007, TST-F12-021, TST-F12-022 | DES-F12-05 | TASK-F12-04 | — | sí | `src/features/cuenta/BorrarCuenta.tsx`, `src/features/cuenta/BorrarCuenta.test.tsx` |
| TASK-F12-06 | Planes, cobro por tienda y por web, y prueba gratis | REQ-F12-04, REQ-F12-12 | TST-F12-008, TST-F12-009, TST-F12-026, TST-F12-027, TST-F12-028, TST-F12-045 | DES-F12-06 | TASK-F12-04 | — | sí | `src/features/cuenta/Planes.tsx`, `src/features/cuenta/Planes.test.tsx` |
| TASK-F12-07 | Lista de funciones de Plus, regla de uso, candados y usos gratis de rutinas | REQ-F12-13, REQ-F12-14, REQ-F12-15, REQ-F12-16 | TST-F12-029 a 038 | DES-F12-07 | TASK-F12-02 | — | sí | `src/domain/plus.ts`, `src/domain/plus.test.ts`, `src/ui/CandadoPlus.tsx`, `src/ui/CandadoPlus.test.tsx` |
| TASK-F12-08 | El servidor decide plan, rol y pago, y limita los enlaces de inicio de sesión | REQ-F12-17, REQ-F12-18, REQ-F12-19 | TST-F12-039, TST-F12-040, TST-F12-041, TST-F12-042, TST-F12-043, TST-F12-044, TST-F12-046, TST-F12-047 | DES-F12-08 | TASK-F12-05, TASK-F12-06 | — | sí | `src/net/servidor.ts`, `src/net/servidor.test.ts` |
