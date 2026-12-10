# ADR 0008 · Spec-Driven Development con trazabilidad verificada

Estado: aceptada · Fuente: `claude/instrucciones-proyecto.md`, `scripts/revisar-specs.mjs`

## Contexto
Un equipo de una persona que trabaja con agentes de IA necesita que cada cambio tenga un porqué escrito y un test que lo pruebe, y que eso se pueda revisar sin leer todo el código.

## Decisión
- Cada cambio arranca en `specs/`, con versión y changelog: requisitos en formato EARS, escenarios Gherkin felices y negativos por requisito, diseño y tareas.
- Los supuestos se marcan `[SUPUESTO]` o `[NECESITA ACLARACIÓN]` en vez de inventarse.
- `scripts/revisar-specs.mjs` controla en la CI IDs, duplicados, referencias rotas y cobertura, y genera la matriz REQ → DES → TST → TASK (`specs/trazabilidad.md`).
- Cada archivo de `src/` y `e2e/` lleva en su encabezado los requisitos, tests y tareas que cubre, y un hook lo controla al guardar.
- El código crítico (datos de salud, persistencia, reglas de seguridad física) pasa por dos revisiones independientes antes del merge.

## Consecuencias
- Se puede ir de un requisito a su test y a su código, y al revés.
- Más trabajo por cambio, compensado con menos regresiones y decisiones auditables.
