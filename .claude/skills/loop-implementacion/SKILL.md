---
name: loop-implementacion
description: 'Loop de implementación de la Fase 5 de la app. Usalo al planificar, construir o revisar una TASK de código: roles plan/build/juez, meta con límite (anti-trampa), los pasos del juez determinista, test primero según el tipo de cambio y los frenos (3 intentos, racionalizaciones).'
---

# Loop de implementación (Fase 5)

v0.1.0 · 2026-12-01 · Adaptada de `loop-fase7` 0.2.1 de Infiltown (Luau → TypeScript; Rojo, selene y StyLua → tsc, Biome, Vitest, Vite y Playwright). Complementa `claude/agentes.md` §2 y §6. El juez de §3 se corre con la skill `juez`.

## 1. Tres roles, un juez que no es el que construye
| Rol | Quién | Hace | No puede |
|---|---|---|---|
| Plan | Orquestador | Toma una TASK (Fase 4) con sus REQ y TST; adelanta toda aclaración antes de lanzar | Lanzar con una duda abierta |
| Build | Implementer (Sonnet; Opus en crítico) | Escribe el test de la TASK y después el código | Tocar la spec, los TST ni el criterio de "hecho" |
| Juez | Scripts y tests (determinista) + Verificador nuevo | Corre lo de §3 y revisa contra el checklist de la Fase 5 | Aprobar "porque se ve bien" |

El "hecho" de una TASK crítica lo marca Mauro: el loop la deja en "para revisar". Las no críticas se cierran solas como "hecha (auto)" si pasan el juez, la CI y un Verificador (`claude/agentes.md` §1.3).

## 2. Meta con límite (anti-trampa)
La meta de una TASK no es "pasan los tests". Es: **pasan los tests de la TASK, y no se borró, salteó ni debilitó ningún test, y no cambió ningún archivo de `specs/` ni de `.claude/`, y el diff solo toca lo que nombra la TASK.** Sin el límite, la forma más corta de pasar es borrar el test.

## 3. Juez determinista
En orden; si uno falla, se frena y vuelve al Build con el error:
1. Tipos: `tsc --noEmit` sin errores (`npm run typecheck`).
2. Lint y formato: Biome sin errores (`npm run lint`).
3. Tests: Vitest; los de la TASK pasan y ninguno de los que pasaban antes falla (`npm test`).
4. Build: `npm run build` (incluye el service worker de la PWA).
5. Encabezados: cada `.ts`/`.tsx` cambiado de `src/` y `e2e/` empieza con `// REQ-… · TST-… · TASK-…`.
6. Restos y trampas en lo agregado: `console.log`, `debugger`, posibles secretos, `.only`, `.skip`, `.todo`, `@ts-ignore`, tests borrados.
7. Diff: nada de `specs/` ni `.claude/`; con `--task`, solo los archivos de la columna *Archivos*.
8. E2E: Playwright (`npm run e2e`), con `--e2e` o en la CI.

Informe: una línea por paso con OK/FALLA/AVISO/PEND y el número (errores, tests pasados de total). Lo arma `npm run juez -- --task <TASK…>` (skill `juez`).

## 4. Tests primero, según el tipo de cambio
- **TASK nueva:** el test se escribe antes y tiene que **fallar por la razón correcta** (la función no existe o devuelve lo que no debe), no por un error de tipos o de import. Después, el código mínimo para que pase, y recién ahí refactor.
- **Bug:** primero un test que reproduce el bug tal como pasó (mismo input y mismo camino), en rojo; después el arreglo, en verde. Sin ese test, el bug no está cerrado.
- **Cambio de comportamiento:** es un cambio de spec. Primero la spec (versión + changelog), después sus TST, después el test de código, después el código.

## 5. Freno
- Tope de 3 intentos del Build por TASK; al cuarto, se frena y se le lleva a Mauro el error y lo intentado.
- **Racionalizaciones que frenan la entrega** (el Verificador las busca en el informe del Implementer): "salteo este test por ahora", "es un bug que ya estaba", "lo arreglo después", "el test estaba mal", "no hace falta testear esto". Cualquiera obliga a justificar o a volver al Build.

## 6. Hooks
Dos, deterministas y sin modelo. El PostToolUse de `.claude/settings.json` revisa el archivo recién editado (Biome, encabezado, control de specs parcial). El PreToolUse del agente `implementer` le impide tocar `specs/` y `.claude/`. No reemplazan al juez: adelantan sus fallas al momento de editar.
