---
name: juez
description: 'Corre el juez determinista de la Fase 5 de la app en una sola corrida (tipos, Biome, Vitest, build, encabezados, restos y trampas, y diff contra la fila de la TASK) y deja lista la línea para el historial. Usalo antes de lanzar al Verificador, al cerrar una TASK o un lote, y cuando Mauro pida "corré el juez".'
argument-hint: "[TASK-F1-001 TASK-F1-002] [--base REF] [--e2e]"
allowed-tools: Bash(npm run juez *) Bash(node scripts/juez.mjs *)
---

# Juez (Fase 5)

v0.1.0 · 2026-12-01 · Adaptada de `juez` 0.1.1 de Infiltown. Automatiza el §3 de la skill `loop-implementacion` y la puerta de la CI (`.github/workflows/ci.yml`). Si el juez da OK y la CI no, manda la CI y se corrige el juez.

Argumentos de este llamado: $ARGUMENTS

## 1. Correr
Desde la raíz del repo, con las TASK detrás de `--task` y el resto de los argumentos tal cual:

```
npm run juez -- --task TASK-F1-001 TASK-F1-002
```

Opciones:
- `--base <ref>`: para un lote ya commiteado, el commit o la rama contra la que se mide (ej. `--base origin/main`). Por defecto mide lo que no está commiteado contra `HEAD`.
- `--e2e`: corre además Playwright (lento; en la CI corre siempre).

## 2. Leer el informe
Una línea por paso: `OK`, `FALLA`, `AVISO` o `PEND`. Sale con código 1 si hay alguna FALLA.

| Resultado | Qué se hace |
|---|---|
| FALLA | Vuelve al Build (Implementer, por `SendMessage`) con las líneas de la falla. Cuenta como intento: tope 3 |
| AVISO | Lo decide el orquestador (ej. un test que cambió de nombre, un diff medido sin `--task`) |
| PEND e2e | En la CI al abrir el PR, o con `--e2e` |
| OK | La línea "Para el historial" va tal cual a la fila de Revisión de `specs/historial.md` |

## 3. Qué mira cada paso
1. `npm run typecheck`.
2. `npm run lint`.
3. `npm test`.
4. `npm run build`.
5. Encabezados de los `.ts`/`.tsx` cambiados en `src/` y `e2e/` (salvo `*.d.ts`).
6. Restos en lo agregado: `console.log` y `debugger` en `src/`, posibles secretos, `@ts-ignore`; en tests, `.only`, `.skip` y `.todo` son FALLA; un archivo de test borrado es FALLA y un `it(`/`test(` quitado es AVISO.
7. Diff: nada de `specs/`, `.claude/` ni `CLAUDE.md`; con `--task`, solo los archivos de la columna *Archivos* de esas filas (`package-lock.json` acompaña a `package.json`). `claude/` (notas del orquestador) no cuenta.
8. E2E: `PEND`, salvo con `--e2e`.

Si falta un script de npm o `node_modules`, ese paso da FALLA: el juez no certifica lo que no corrió.
