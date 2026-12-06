---
name: cerrar-task
description: 'Cierre de una TASK o de un lote de la Fase 5 de la app en modo autónomo (claude/agentes.md §1.3): juez, Verificador según criticidad, fila en specs/historial.md, estado, commit, PR con la CI en verde e informe de una pantalla. Usalo cuando el Implementer entrega o cuando Mauro dice "cerrá la TASK" o "cerrá el lote".'
argument-hint: "[TASK-…]"
---

# Cerrar una TASK (Fase 5, modo autónomo)

v0.1.0 · 2026-12-01 · Adaptada de `cerrar-task` 0.1.1 de Infiltown (Jest en Studio y Open Cloud → CI del PR). Ordena lo que fija `claude/agentes.md` §1.3 y §6; si choca con `agentes.md`, manda `agentes.md`. Con "modo manual", nada se cierra solo: todo queda "para revisar".

TASK de este cierre: $ARGUMENTS

Dos preguntas distintas de `claude/agentes.md`:
- **¿Se cierra sola?** (§1.3.1) Solo si la columna *Crítico* dice `no` **y** no toca datos personales o de salud, persistencia, auth, sincronización, pagos ni reglas de seguridad física. Si no, termina en "para revisar" y el "hecha" lo marca Mauro.
- **¿Quién la revisa?** (§1.1) Código crítico: dos `verificador-critico` (uno Sonnet y otro Opus). El resto: un `verificador`.

## 1. Juez
Skill `juez` con las TASK: `npm run juez -- --task <TASK…>`. Tiene que dar OK antes de seguir. Si la TASK vino con un PATCH de spec [AUTO] (primero la spec, §1.3.2), commiteá la spec antes del código y corré el juez con `--base <ese commit>`. Con FALLA, vuelve al Implementer (tope 3 intentos; al cuarto, a Mauro).

## 2. Verificador
- **No crítica:** un agente `verificador` nuevo. Consigna: las TASK, sus archivos, la consigna original del Implementer, el checklist de la Fase 5 (`claude/agentes.md` §6) y la salida del juez.
- **Crítica:** dos `verificador-critico` en paralelo, uno con el modelo por defecto (Sonnet) y otro lanzado con `model: opus`, con la misma consigna y sin ver el uno al otro. Si marcan fallas y se corrigen, se permite una segunda ronda (tope de 3). Pasa si pasan los dos; una falla que marca uno solo es real.
- Cada pasada es un agente nuevo. Antes de aplicar una falla de "repetido", "no existe" o "sigue estando", comprobala con un grep. Las fallas de ejecución van al Implementer por `SendMessage`. Con fallas de criterio después de 3 pasadas, se frena y se le llevan a Mauro con opciones a/b/c.

## 3. Registro
1. Fila en `specs/historial.md`, tabla de Revisión:
   `| <fecha> | Cierre automático: TASK-…, hecha (auto) | <línea "Para el historial" del juez>. CI del PR #n: <verde/rojo>, e2e n/n. Verificador <modelo> n/m: <qué marcó y qué se hizo>. Decisiones [AUTO]: <…>. |`
   Si no se cierra sola: "para revisar" en lugar de "hecha (auto)".
2. Si una decisión [AUTO] tocó una spec: primero la spec (versión + changelog), y nunca 3 archivos de `specs/` o más sin frenar. Después, `npm run specs:matriz`.
3. `claude/estado.md` §1: entrada corta (qué TASK, evidencia en una línea, pendientes que siguen). §2 solo si Mauro tiene que hacer algo (probar en su celular, dar un OK, mergear).

## 4. Commit y PR
Commits en la rama del lote (`lote/<n>-<tema>`), sin force-push y nunca con el juez en rojo. Mensaje en español: `TASK-…: <qué>`. Al cerrar el lote: push, PR a `main` con la tabla del informe, y esperar la CI en verde antes del informe. Mauro mergea.

## 5. Informe de una pantalla
Tabla `TASK | resultado | decisiones [AUTO]`, link al PR, las críticas que esperan OK, lo que frenó y por qué, y qué conviene probar a mano en el celular. Termina con la línea **Para lo siguiente** (`claude/agentes.md` §1.2).
