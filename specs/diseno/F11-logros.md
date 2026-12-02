---
version: 0.2.1
---

# F11 · Logros (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/requisitos/F11-logros.md` (lista aprobada en D18), P4 y P5. Los logros se calculan, no se guardan (D1, DES-D1-03). Lote 3 de la Fase 3.

Changelog: 0.2.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.2.0 (2026-12-02) Tercera revisión crítica: las sesiones se cuentan una por día (la que da XP); estado vacío. 0.1.0 (2026-12-02) primer borrador.

## DES-F11-01 · Cálculo de los logros

Cubre: REQ-F11-01, REQ-F11-02, REQ-F11-03

`logros(hechos, ahoraEf) → { id, fecha }[]`, pura, en `domain/logros.ts`. Recorre los hechos en el orden fijo de D3 y la fecha de cada logro es el día lógico del primer hecho que cumple la condición:

| Logro | Condición sobre los hechos |
|---|---|
| Primera sesión · 10, 50, 100 y 250 sesiones | n-ésimo día con una sesión de fuerza hecha (reglas comunes de D3): una segunda sesión el mismo día no suma (REQ-F11-03) |
| Primera semana cumplida | primera semana cerrada con `semanaCumplida` (DES-D3-07) |
| Racha de 4, 12 y 26 semanas | la racha **más alta alcanzada** en la historia llega a 4, 12 o 26 (no la racha actual), así que faltar no lo quita |
| Primer test | primer test de movilidad completo |
| Mejoré mi movilidad | un test completo con más global que el completo anterior |
| Nuevo rango | primera fila de `puntajesMedidos` con un rango más alto que todos los anteriores del atributo; uno por atributo y rango |
| Nivel 10, 25 y 50 | `nivelDe(xpTotal)` llega a ese nivel |
| Constancia en movilidad | 20 días con una sesión de movilidad o postura terminada |

- Todas las condiciones son "alguna vez pasó", así que ninguna se pierde por faltar (P4). Borrar el registro que la cumplía puede quitarla, porque se recalcula (REQ-F11-02).
- Los logros no suman XP.
- **Sin riesgo:** la lista no tiene condiciones sobre carga, dolor, segunda sesión del día ni días de más (REQ-F11-03). Un test recorre la tabla de condiciones y falla si alguna lee `carga`, `dolor`, sesiones por día o días sobre los planificados.
- **Aviso:** después de cada escritura se compara con `meta.logrosAvisados` (D2); los nuevos se muestran como el festejo de DES-D3-08 (al terminar la sesión si hay una en curso, 1 toque para cerrar, varios en un solo aviso). Borrar no saca ids de `logrosAvisados`, así que volver a ganarlo no repite el aviso.

## DES-F11-02 · Pantalla de logros

Cubre: REQ-F11-04

- Sin logros todavía: "Todavía no ganaste logros. El primero llega con tu primera sesión" y la lista de pendientes.
- Lista de ganados con su fecha y de pendientes con la condición en palabras ("Completá 10 sesiones de fuerza: llevás 7"). Cada fila es un elemento de lista con texto completo para el lector de pantalla; el estado (ganado o pendiente) va en texto, no solo en un ícono.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Revisión y OK de Mauro.
