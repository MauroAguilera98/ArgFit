---
name: evidencia-tst
description: 'Cómo se prueba y se da por cubierto un TST de la app. Usalo al escribir tests de una TASK, al cerrar un bug o al leer los estados de TST en la matriz: estados (falta, en curso, sin verificar, cubierto, no aplica), bug a TST, tipos compartidos y asserts por invariantes.'
---

# Evidencia de los TST

v0.1.0 · 2026-12-01 · Adaptada de `evidencia-tst` 0.1.0 de Infiltown (Jest Lua → Vitest y Playwright; contrato D2 → tipos y esquemas compartidos). Para la matriz (`specs/trazabilidad.md`) y el código de la Fase 5.

## 1. Estado de cada TST
Cada TST de `specs/requisitos/` tiene uno de estos estados en la matriz:

| Estado | Significa |
|---|---|
| falta | No hay test de código |
| en curso | Hay una TASK abierta que lo escribe |
| sin verificar | Hay test, pero no se corrió o no se pudo medir lo que pide |
| cubierto | Hay test, corre en la CI, sale verde y verifica el comportamiento (no solo "se llamó" o "no tiró error") |
| no aplica | Lo cubre algo más fuerte (un tipo estricto, un esquema, un script); necesita el motivo. "Es difícil de testear" no es motivo |

`npm run specs:matriz` marca "con test" cuando un archivo de `src/` o `e2e/` nombra el TST en un `it(`/`test(`; "cubierto" pide además la evidencia: archivo del test, comando y resultado de la CI.

## 2. Bug → TST
Todo bug arreglado tiene un TST nuevo o uno existente que lo reproduce (mismo input y camino que el bug real, no uno parecido y más fácil), o una prueba manual escrita con sus pasos. Sin eso, el bug no se cierra. Si el bug muestra un hueco de la spec, primero la spec (regla SDD 1).

## 3. Tipos y esquemas únicos
Los tipos del dominio (perfil, ejercicio, sesión, evento de XP) y sus esquemas de validación viven en un solo lugar (lo fija el diseño). Los tests arman sus datos desde esos tipos y fábricas, no copian campos a mano. Si cambia un tipo del almacenamiento, primero el diseño y la migración, después el código.

## 4. Cómo se escriben los asserts
- Afirmar relaciones e invariantes (XP total = suma de los eventos; 0 sesiones duplicadas; carga nueva ≤ carga anterior × (1 + tope); exportar y volver a importar da lo mismo), no fotos frágiles (textos literales de UI, snapshots enteros, cantidades fijas de un catálogo).
- En reglas críticas, siempre el caso normal y el borde rechazado (la Fase 2 ya pide un Gherkin feliz y uno negativo por REQ).
- Tiempo: los tests que dependen de la fecha usan `vi.useFakeTimers()` y prueban medianoche, cambio de zona horaria y cambio de reloj.
- Nada de mockear la función que se está probando. IndexedDB se prueba con `fake-indexeddb`, no con un mock a mano.
- El nombre del test empieza con su TST: `it("TST-F3-004 no duplica la sesión con doble tap", …)`.
