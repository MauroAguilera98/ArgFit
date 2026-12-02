---
version: 0.1.1
---

# F10 · Evolución (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.5.0 (F10, P5, P6, PAR-67). Toma como referencia la vista de historial mensual del test que pasó Mauro, sin copiar su diseño ni sus textos.

Changelog: 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que entrena hace meses, quiero ver cómo cambiaron mis atributos, mis cargas y mi constancia.
- Como persona que repite el test cada mes, quiero ver mes a mes mi movilidad global y por zona.

## Requisitos

### REQ-F10-01 · Evolución de cada atributo · Should

EL SISTEMA DEBE mostrar un gráfico por atributo con un punto por medida (test o semana, según el atributo), las líneas de los rangos de PAR-21 y el rango de fechas elegido (3 meses, 6 meses, 1 año o todo).

#### TST-F10-001 · feliz
Dado 4 tests de movilidad en 4 meses (45, 50, 55, 61)
Cuando la persona abre la evolución de Movilidad
Entonces ve 4 puntos en orden con sus fechas y las líneas de rango

#### TST-F10-002 · negativo
Dado ningún test de postura
Cuando la persona abre la evolución de Postura
Entonces ve "todavía no hay medidas" con un acceso al chequeo, y no un gráfico vacío

### REQ-F10-02 · Historial del test por mes · Should

EL SISTEMA DEBE mostrar el puntaje global de movilidad del último test de cada mes, y al tocar un mes, el detalle por zona de 0 a 100 de ese test (REQ-F3-09) comparado con el mes anterior.

#### TST-F10-003 · feliz
Dado tests en diciembre (61) y enero (64)
Cuando la persona toca enero
Entonces ve cada zona de enero con su diferencia contra diciembre

#### TST-F10-004 · negativo
Dado dos tests en diciembre (58 y 61)
Cuando la persona ve el historial por mes
Entonces diciembre muestra 61 (el último del mes)

### REQ-F10-03 · Carga por ejercicio · Should

EL SISTEMA DEBE mostrar, para cada ejercicio con registros, un gráfico con el 1RM estimado de cada sesión (series de 1 a 10 reps, PAR-24) o, en ejercicios por tiempo o sin carga, el mejor tiempo o las mejores reps, en la unidad elegida (REQ-F1-08).

#### TST-F10-005 · feliz
Dado 10 sesiones de sentadilla en lb
Cuando la persona abre su evolución
Entonces ve 10 puntos de 1RM estimado en lb

#### TST-F10-006 · negativo
Dado un ejercicio solo con series de 12 reps
Cuando la persona abre su evolución
Entonces ve las reps máximas por sesión, con la nota de que el 1RM se estima con hasta 10 reps

### REQ-F10-04 · XP por semana · Should

EL SISTEMA DEBE mostrar la XP de cada semana de las últimas 12 (o del rango elegido), marcando las semanas cumplidas y las de pausa.

#### TST-F10-007 · feliz
Dado 12 semanas con XP
Cuando la persona abre la XP por semana
Entonces ve 12 barras con las semanas cumplidas marcadas

#### TST-F10-008 · negativo
Dado una semana de pausa en el medio
Cuando la persona ve el gráfico
Entonces esa semana dice "pausa" y no aparece como una semana fallida

### REQ-F10-05 · Gráficos accesibles · Should

EL SISTEMA DEBE ofrecer cada gráfico también como tabla o texto, con contraste AA, sin depender solo del color, y legible en 360 px sin scroll horizontal de la página.

#### TST-F10-009 · feliz
Dado una persona con lector de pantalla
Cuando abre la evolución de Fuerza
Entonces puede recorrer los valores como tabla con fecha y puntaje

#### TST-F10-010 · negativo
Dado una pantalla de 360 px
Cuando la persona abre el gráfico de 1 año
Entonces la página no tiene scroll horizontal

### REQ-F10-06 · Rápido con mucho historial · Should

EL SISTEMA DEBE abrir cualquier gráfico en menos de 1 s con 1 año de datos (PAR-67), en un celular de gama media y sin conexión.

#### TST-F10-011 · feliz
Dado 200 sesiones y 5.000 series
Cuando la persona abre la carga de sentadilla de 1 año
Entonces el gráfico aparece en menos de 1 s

#### TST-F10-012 · negativo
Dado el mismo historial sin conexión
Cuando abre la XP por semana
Entonces aparece igual, sin errores de red

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Ver la carga estancada empuja a forzarla. | Los topes de F6 siguen; el gráfico no propone cargas. |
| Desmotiva | Un gráfico vacío o una caída sin contexto. | Mensajes sin culpa (REQ-F8-04) y semanas de pausa marcadas. |
| Filtra datos | Capturas de pantalla compartidas por la persona. | Fuera del control de la app; nada sale solo (P2). |

## Casos de uso indebido

- No aplica más allá de F5 y F7: los gráficos solo muestran datos registrados.

## Fuera de alcance de F10

- Compartir gráficos o imágenes desde la app.
- Comparar con otras personas.
- Predicciones de progreso.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí, en parte | Sin conexión: TST-F10-012. Los gráficos solo leen. |
| Tiempo | Sí | Último test del mes: TST-F10-004. Semanas de pausa: TST-F10-008. |
| Reglas | Sí | 1RM hasta 10 reps: TST-F10-006. |
| Seguridad física | No | Solo muestra datos. |
| UI | Sí | REQ-F10-05. |
| Rendimiento | Sí | REQ-F10-06. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: 1 s, 12 semanas, 360 px, AA.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.5.0.
