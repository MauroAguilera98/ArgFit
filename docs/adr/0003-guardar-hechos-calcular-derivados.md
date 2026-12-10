# ADR 0003 · Guardar hechos y calcular lo derivado

Estado: aceptada · Fuente: DES-D1-03

## Contexto
XP, nivel, atributos, racha y logros dependen de las series. Si se guardan como totales, editar o borrar una serie los deja desincronizados, y cada migración tiene que recalcularlos.

## Decisión
Se guardan solo hechos: perfil, tests, rutinas, sesiones, series, pausas, bloqueos por dolor, misiones del día y puntajes medidos de cada día. Todo lo demás se calcula cada vez desde esos hechos con funciones de `domain/`. Los bloqueos y los puntajes medidos se guardan porque son hechos de ese momento: recalcularlos con datos posteriores cambiaría el pasado.

## Alternativas descartadas
- **Guardar totales y actualizarlos con cada escritura:** más rápido de leer, pero frágil ante ediciones, borrados y migraciones.

## Consecuencias
- Recalcular desde cero da siempre el mismo resultado, y las migraciones solo mueven hechos.
- Costo de cálculo acotado y medido: con un año de datos (200 sesiones, 5.000 series) el presupuesto es de 50 ms en un celular de gama media, y lo controla un e2e de rendimiento.
