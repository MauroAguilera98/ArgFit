---
version: 0.2.1
---

# D3 · Motor de reglas (diseño)

Estado: **aprobado por Mauro el 2026-12-02 (0.2.1).** Las reglas de progresión de carga, dolor y zonas son código crítico (seguridad física). Deriva de `specs/01-alcance.md` 0.6.0 (PAR-01 a PAR-57) y de F6, F7 y F8. Todas las reglas son funciones puras en `src/domain/` (D1, DES-D1-02): reciben los hechos y la hora como argumentos y devuelven `{ valor, regla, datos }`.

Changelog: 0.2.1 (2026-12-02) OK de Mauro (lote 1, PR #7). 0.2.0 (2026-12-02) D19 respondida por Mauro: a) recalcular siempre. 0.1.0 (2026-12-02) primer borrador.

Todos los ejemplos de este archivo se calcularon con un script (prototipo del motor) antes de escribirlos.

## DES-D3-01 · XP y nivel

Cubre: REQ-F7-01, REQ-F7-02, REQ-F7-03, REQ-F7-04, REQ-F7-05, REQ-F8-02, REQ-F8-03

```ts
xpDeRegistro(r): number            // PAR-01 a PAR-05, sin topes
xpTotal(hechos): { xp, porDia, explicacion }
nivelDe(xp): { nivel, xpEnNivel, xpParaSiguiente }   // PAR-08, PAR-09
```

Algoritmo de `xpTotal`, determinista (REQ-F7-05):
1. Arma la lista de eventos con XP: sesiones terminadas, misiones cumplidas (las que se derivan de registros y las marcadas a mano) y misiones semanales.
2. Agrupa por día lógico y ordena dentro del día por (instante de cierre, id). El orden de carga no importa porque se ordena siempre igual.
3. Aplica en ese orden: solo la primera sesión de fuerza del día da XP (PAR-07) y el día no pasa 250 (PAR-06); el evento que cruza el tope recibe lo que falta.
4. La misión semanal se asigna al último día lógico de la semana (domingo) `[SUPUESTO]` y entra en su tope.

| Caso | Cálculo | Resultado |
|---|---|---|
| XP acumulada para los niveles 2, 3, 5, 10, 20, 50, 100 | suma de 200 + 50 × (n − 1) | 200 · 450 · 1.100 · 3.600 · 12.350 · 68.600 · 262.350 |
| Nivel con 199 · 200 · 449 · 450 · 3.600 XP | | 1 · 2 · 2 · 3 · 10 |
| 1.000 XP | nivel 4 (desde 750); el 5 pide 1.100 | nivel 4, faltan 100 |
| Día: fuerza 100, movilidad 50, 3 misiones de 20, otra movilidad 50 | 100 + 50 + 60 = 210; la segunda movilidad recibe 40 | 250 |
| Sesión de fuerza con 9 de 15 series | ⌊100 × 9 ÷ 15⌋ | 60 |

**Decisión D19** (borrar con el tope del día). **Respondida por Mauro (2026-12-02): a) recalcular siempre.** PAR-11, REQ-F5-08 y REQ-F7-04 quedan enmendados con esta aclaración. PAR-11 dice que borrar resta "exactamente la XP que ese registro había dado". Con el recálculo, si se borra la primera movilidad del día del ejemplo (que dio 50), la segunda deja de estar topeada y pasa de 40 a 50: el total baja 40, no 50.
- a) **Recalcular siempre** (recomendada): el total es siempre el que sale de los registros que quedan, P5 se cumple sin excepciones, y el caso solo pasa en días que tocaron el tope. La explicación lo dice ("la otra movilidad ahora suma 10 más").
- b) Libro de XP: cada registro guarda la XP que dio y borrar resta eso; recalcular desde cero puede dar distinto que el libro después de un borrado, lo que choca con REQ-F7-05.
- c) Recalcular, pero sin que un borrado suba la XP de otro registro del mismo día: más reglas, más difícil de explicar.

## DES-D3-02 · Atributos y rangos

Cubre: REQ-F7-06, REQ-F7-07, REQ-F7-08, REQ-F7-09, REQ-F7-10

```ts
fuerza(series, tests, perfil, ahora)       // PAR-23, 24, 25, 49
movilidad(tests) · postura(tests) · resistencia(tests)   // PAR-26, 27, 28
disciplina(sesiones, plan, pausas, ahora)  // PAR-29
rangoMostrado(historialDePuntajes, ultimoDato, ahora)    // PAR-21, 22, 41, 42
```

- **Fuerza:** por cada ejercicio base con series de 1 a 10 reps en las últimas 8 semanas (o marca de F3), el mejor 1RM estimado (Epley) sobre el último peso corporal, dividido por el estándar × el factor de sexo; tope 100; promedio y redondeo hacia abajo al final.
- **Movilidad, Postura, Resistencia:** el último test completo; sin test, `sin medir` (nunca 0 ni E).
- **Disciplina:** sesiones de fuerza hechas ÷ planificadas en las últimas 4 semanas completas sin pausa. Planificadas de una semana = días de entrenamiento del plan vigente el lunes 04:00 `[SUPUESTO]`. La semana del alta, si empezó a mitad, no cuenta `[SUPUESTO]`; antes de la primera semana completa, `sin medir`.
- **Rango:** el mejor rango que dio una medida real; si el último dato del atributo tiene 8 semanas o más, se marca `a revalidar` sin bajar; la próxima medida fija el rango aunque sea más bajo.

| Caso | Cálculo | Resultado |
|---|---|---|
| Fuerza de Mauro con zona lumbar (75 kg, hombre): prensa 160 × 10, hip thrust 100 × 8, remo con apoyo 50 × 10 | 1RM 213,3 → 56,9 · 126,7 → 56,3 · 66,7 → 59,3 · promedio 57,48 | 57 (C) |
| Fuerza: sentadilla 80 × 8 y press banca 60 × 8, 75 kg, hombre (ejemplo de F7) | 54,0 y 57,9 → 55,97 | 55 (C) |
| Movilidad 2, 3, 1, 2, 3 | 100 × 11 ÷ 20 | 55 (C) |
| Postura con 7 de 12 | ⌊100 × 7 ÷ 12⌋ | 58 (C) |
| Resistencia: 22 flexiones y plancha de 75 s | (55 + 41,7) ÷ 2 | 48 (C) |
| Disciplina: 3 por semana, 10 de 12 en 4 semanas | ⌊100 × 10 ÷ 12⌋ | 83 (A) |
| Igual, con una de esas semanas en pausa: 8 de 9 | ⌊100 × 8 ÷ 9⌋ | 88 (A) |

## DES-D3-03 · Sugerencia de carga

Cubre: REQ-F6-01, REQ-F6-02, REQ-F6-03, REQ-F6-06, REQ-F6-07, REQ-F6-12, REQ-F6-14, REQ-F6-15, REQ-F6-16

```ts
sugerirCarga(ejercicio, historial, contexto, ahora): Sugerencia | PedirCargaInicial
// contexto: zonas declaradas, confirmaciones, modo prudente, pausas, paso del equipo
// Sugerencia: { carga, repsMax, regla, datos, topeSesion, topeSemana }
```

Pasos, en este orden (orden de prioridad de F6, REQ-F6-12):
1. **Datos:** se descartan las series fuera de PAR-40 (quedan marcadas para revisión). Sin series de trabajo válidas en este ejercicio → `PedirCargaInicial` (REQ-F6-14).
2. **Base** = la carga de trabajo más alta de la última sesión del ejercicio. **Referencia semanal** = la carga de trabajo más alta antes del lunes 04:00 de esta semana.
3. **Modo estricto** si se cumple alguna: ejercicio de carga alta para una zona declarada mantenido a mano, modo prudente, o 14 días desde un desbloqueo. Estricto = topes de 2,5 % por sesión y 5 % por semana, RIR 3 para subir; normal = 5 %, 10 % y RIR 2.
4. **Bajadas** (se calcula cada una y gana la carga más baja, sin acumular): desbloqueo −30 % (primera sesión después de desbloquear); pausa del patrón 14–27 días −10 %, 28–55 −20 %, 56 o más −30 % (las semanas de pausa declarada cuentan como días sin entrenar); 2 malas sesiones seguidas −10 %. Se redondea hacia abajo al paso del equipo. Si hay bajada, esa es la sugerencia.
5. **Freno por dolor:** si el patrón tuvo un corte por dolor en alguna de sus 2 últimas sesiones, o el reloj está atrasado → misma carga.
6. **Progresión:** si todas las series de trabajo llegaron al tope del rango con el RIR exigido → base + paso. Si eso pasa el tope por sesión o el semanal → misma carga y tope del rango +2 reps (hasta 15).
7. Si nada de lo anterior aplica → misma carga.

Cada salida trae su explicación, por ejemplo "82,5 kg: +2,5 kg porque hiciste 3 series de 10 con RIR 2" o "70 kg: −10 % por 2 sesiones seguidas sin llegar a 6 reps".

| Caso | Cálculo | Resultado |
|---|---|---|
| Sentadilla 80 kg, rango completo con RIR 2 | +2,5 = 3,1 % ≤ 5 % | 82,5 kg |
| Elevación lateral 8 kg, paso 1,25, rango 8–12 | 15,6 % > 5 % | 8 kg y rango hasta 14 |
| Press con mancuernas 20 kg, paso 2 | 10 % > 5 % | 20 kg y rango +2 |
| Press con mancuernas 40 kg, paso 2 | 5 % ≤ 5 % | 42 kg |
| Zona declarada, sentadilla trasera 80 kg mantenida | 3,1 % > 2,5 % | 80 kg y rango +2 |
| Zona declarada, mismo ejercicio en 100 kg | 2,5 % ≤ 2,5 % | 102,5 kg |
| Tope semanal: referencia 100 kg, hoy en 107,5 | 110 ≤ 110 | 110 kg |
| Tope semanal: referencia 100 kg, hoy en 110 | 112,5 > 110 | 110 kg y rango +2 |
| Mala sesión 2 veces, sentadilla 80 kg | 72 → paso 2,5 | 70 kg |
| Pausa de 30 días, press banca 60 kg, paso 1,25 | 48 | 47,5 kg |
| Pausa de 60 días, sentadilla 100 kg | 70 | 70 kg |
| Desbloqueo, sentadilla 80 kg | 56 → paso 2,5 | 55 kg, después topes estrictos 14 días |
| Pausa de 30 días y 2 malas sesiones, sentadilla 80 kg | −20 % = 64 → 62,5; −10 % = 70; gana la más baja | 62,5 kg (acumulando habría sido 57,5) |

## DES-D3-04 · Dolor, bloqueos y chequeo del día

Cubre: REQ-F6-04, REQ-F6-05, REQ-F6-10, REQ-F8-07

```ts
reaccionDolor(serie, historialEjercicio): { cortar, bloquear, alternativa, sugerirProfesional }
estadoEjercicio(historial, confirmaciones): 'libre' | 'bloqueado'
adaptarDia(chequeoZonas, sesionPlanificada, biblioteca): SesionDelDia
```

- **Corte** (PAR-34): dolor ≥ 4 o punzante → se termina el ejercicio, se pide la zona (1 toque), se propone la alternativa de la ficha para esa zona y el patrón queda sin subidas por sus 2 sesiones siguientes (DES-D3-03, paso 5).
- **Bloqueo** (PAR-35): dolor ≥ 7, o ≥ 4 en el mismo ejercicio en 2 sesiones seguidas → `bloqueado`. Se deriva de las series: no hay una tabla de bloqueos. Lo desbloquea una fila de `confirmaciones` de tipo desbloqueo posterior al dolor. Un bloqueado sale de la sesión del día sin pedir aceptación (excepción de PAR-57).
- **Chequeo del día** (PAR-46): con 4 o más en una zona, la sesión del día deja afuera los ejercicios de carga alta para esa zona y suma movilidad suave; con 7 o más, propone descansar y, si la persona entrena igual, aplica lo de 4. La sesión adaptada da XP normal.
- **Misiones:** el generador (lote 2) recibe el estado de bloqueos y el chequeo del día y nunca propone ejercicios bloqueados, más series, más carga ni una segunda sesión de fuerza.

## DES-D3-05 · Zonas declaradas y modo prudente

Cubre: REQ-F6-08, REQ-F6-09, REQ-F6-11

- `cargaAltaPara(ejercicio, zonas)` lee las etiquetas de la ficha (PAR-43). Con varias zonas, se toma la regla más estricta.
- Plantillas y recomendaciones filtran esos ejercicios. Si ya están en la rutina, la UI los marca con la alternativa; mantenerlo crea una `confirmación` por ejercicio y activa el modo estricto (DES-D3-03, paso 3).
- Modo prudente: activo si la última respuesta del cuestionario tiene algún sí y no hay confirmación del visto bueno médico. Pone el modo estricto en todos los ejercicios y un aviso en cada sesión.

## DES-D3-06 · Ninguna sugerencia supera los topes

Cubre: REQ-F6-13

Test de propiedades con `fast-check`: 10.000 historiales al azar (cargas, reps, RIR, dolor, pausas, zonas, modo prudente, desbloqueos, pasos de 1, 1,25, 2 y 2,5 kg). Para cada uno se comprueba:
- carga sugerida ≤ base × (1 + tope por sesión) y ≤ referencia semanal × (1 + tope semanal);
- con dolor de corte reciente o reloj atrasado, carga sugerida ≤ base;
- con bajada, la carga es la más baja de las bajadas que aplican, nunca el producto;
- mismos datos en distinto orden → misma sugerencia.

Pasa con 0 violaciones. Con la semilla fija en la CI, para que una falla se pueda reproducir.

## DES-D3-07 · Semana cumplida, racha y pausas

Cubre: REQ-F8-05, REQ-F8-06, REQ-F8-04

```ts
semanaCumplida(semana, sesiones, plan): boolean   // ≥ ⌈2/3 × planificadas⌉ (PAR-53)
racha(semanas, pausas, ahora): number             // PAR-54
```

- Planificadas de la semana: igual que Disciplina (DES-D3-02).
- Racha: se recorren las semanas cerradas hacia atrás; cumplida suma 1, en pausa no suma ni corta, no cumplida corta. La semana en curso suma solo cuando se cumple.
- Ejemplos: 3 planificadas → hacen falta 2; 4 → 3. Semanas cumplida, cumplida, pausa, cumplida → racha 3.
- Ninguna función devuelve un valor negativo de XP, racha o rango por inactividad (P4); lo controla un test de propiedades sobre `xpTotal`, `racha` y `rangoMostrado`.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Ejemplos calculados con el prototipo del motor.
- [x] Orden de prioridad de F6 explícito.
- [x] D19 respondida por Mauro: a).
- [ ] Revisión de dos verificadores críticos y OK de Mauro.
