---
version: 0.2.1
---

# F10 · Evolución (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/requisitos/F10-evolucion.md`, PAR-21, PAR-24 y PAR-67. Gráficos en SVG propio, sin librería (D1, DES-D1-01). Lote 3 de la Fase 3.

Changelog: 0.2.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.2.0 (2026-12-02) Tercera revisión crítica: ejercicios con solo series de más de 10 reps y estados vacíos. 0.1.0 (2026-12-02) primer borrador.

## DES-F10-01 · Datos de cada gráfico

Cubre: REQ-F10-01, REQ-F10-02, REQ-F10-03, REQ-F10-04

Cada gráfico sale de una función pura de `domain/evolucion.ts` que devuelve una serie de puntos `{ fecha, valor, etiqueta }` ya filtrada por el rango elegido (3 meses, 6 meses, 1 año o todo, contados hacia atrás desde `ahoraEf`):

| Gráfico | Función | Un punto por |
|---|---|---|
| Atributo (REQ-F10-01) | `serieAtributo(puntajesMedidos, atributo, rango)` | cada fila de `puntajesMedidos` del atributo (un día con medida, o una semana para Disciplina), con las líneas de los rangos de PAR-21 |
| Test por mes (REQ-F10-02) | `testsPorMes(tests)` | el último test de movilidad completo de cada mes; tocar un mes abre el detalle por zona de ese test al lado del mes anterior (misma vista que DES-F3-03) |
| Carga por ejercicio (REQ-F10-03) | `serieEjercicio(series, ejercicioId, unidad)` | cada sesión con ese ejercicio: el mejor 1RM estimado de sus series de trabajo de 1 a 10 reps (PAR-24); en ejercicios por segundos o sin kg, el mejor tiempo o las mejores reps. En la unidad del perfil |
| XP por semana (REQ-F10-04) | `xpPorSemana(hechos, rango)` | cada semana (12 por defecto), con marca de cumplida o en pausa, usando la misma `xpTotal` de DES-D3-01 |

Las series marcadas para revisión (DES-D2-04) no entran en el 1RM. Un ejercicio con carga que solo tiene series de más de 10 reps muestra las reps máximas con la nota "el 1RM se calcula con series de 1 a 10 reps" (TST-F10-006). Sin datos en el rango elegido, cada gráfico muestra un texto que dice qué hace falta ("Hacé tu primer test para ver tu movilidad") en vez de un gráfico vacío.

## DES-F10-02 · Componente de gráfico accesible y rápido

Cubre: REQ-F10-05, REQ-F10-06

- `ui/Grafico` dibuja líneas o barras en SVG con `viewBox`, ancho 100 % del contenedor y alto fijo, así entra en 360 px sin scroll horizontal. Los puntos y las semanas cumplidas o en pausa se distinguen con forma o patrón además del color; colores con contraste AA en claro y oscuro.
- Cada gráfico tiene "Ver como tabla" (1 toque), con las mismas filas, y un resumen en texto para el lector de pantalla ("Fuerza: de 48 a 57 en 3 meses, rango C").
- Rendimiento: las funciones recorren arrays en memoria (DES-D1-03); con más de 200 puntos, el dibujo agrupa por semana. Lo mide el e2e de 1 año de datos (PAR-67) con CPU ×4 más lenta y sin conexión: cada gráfico abre en menos de 1 s.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Revisión y OK de Mauro.
