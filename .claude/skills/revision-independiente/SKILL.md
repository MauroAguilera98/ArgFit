---
name: revision-independiente
description: 'Reglas para revisar un artefacto o una TASK de la app con Verificadores independientes. Usalo al lanzar o juzgar una pasada del verificador o del verificador-critico, en las fases 4 y 5: agente nuevo por pasada, rúbrica OK/FALLA con evidencia, grep antes de aplicar, tope de 3 rondas, doble revisor en código crítico, muestra en lotes grandes.'
---

# Revisión independiente

v0.1.0 · 2026-12-01 · Igual que `revision-independiente` 0.1.1 de Infiltown, con la definición de código crítico de la app. Complementa `claude/agentes.md` §1 y §6; si choca con `agentes.md`, manda `agentes.md`.

## Por qué
Un revisor que ya vio el artefacto queda anclado a su primera lectura (en Infiltown, un Verificador retomado repitió como vigentes 34 TST ya borrados). Un revisor que revisa lo suyo infla la nota.

## Reglas
1. **Cada pasada, un Verificador nuevo.** La 2.ª pasada no se hace con `SendMessage` al de la 1.ª: se lanza uno nuevo con el artefacto actual, la consigna original y la lista de lo que cambió. (Las correcciones sí siguen yendo al mismo Implementer.)
2. **Rúbrica con pasa/falla objetivo.** Cada ítem del checklist se responde OK o FALLA con evidencia (ID y fragmento). "Se ve bien" no es un resultado. Lo que un script decide (`npm run specs`, el juez, los tests) no se le pide al Verificador.
3. **Antes de aplicar, se comprueba.** Toda falla de "repetido", "no existe" o "sigue estando" se confirma con un grep antes de pedir el cambio.
4. **Tope de 3 rondas.** Si después de 3 pasadas siguen fallas de criterio (no de ejecución), se frena y se le lleva a Mauro la lista con las opciones.
5. **Doble revisor solo en código crítico** (`agentes.md` §1.1: datos personales o de salud, persistencia y migraciones, auth, sincronización, pagos, reglas de seguridad física): dos Verificadores en paralelo (uno Sonnet y otro Opus), misma rúbrica, sin ver la revisión del otro. Pasa si los dos pasan; una falla que marca uno solo es real.
6. **Lotes grandes: muestra primero.** En un lote de más de 100 ítems, el 2.º revisor de código crítico mira una muestra al azar de 15% (mínimo 5). Si encuentra un patrón, se corrige en todo el lote y se vuelve a muestrear.

## Costo
La regla 1 cuesta una pasada más, pero sin el contexto viejo: suele salir más barata. La regla 5 duplica la revisión: solo en la Fase 5 y solo en código crítico.
