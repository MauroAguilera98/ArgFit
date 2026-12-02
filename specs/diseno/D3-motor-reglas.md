---
version: 0.3.0
---

# D3 · Motor de reglas (diseño)

Estado: **corregido después de la revisión crítica; espera el OK de Mauro (0.3.0).** Las reglas de progresión de carga, dolor y zonas son código crítico (seguridad física). Deriva de `specs/01-alcance.md` (PAR-01 a PAR-59) y de F4, F6, F7 y F8. Todas las reglas son funciones puras en `src/domain/` (D1, DES-D1-02): reciben los hechos y la hora como argumentos y devuelven `{ valor, regla, datos }`.

Changelog: 0.3.0 (2026-12-02) Correcciones de la revisión de dos verificadores críticos: aritmética entera en los topes, orden fijo de sesiones y eventos, tope semanal que acota toda salida, modo estricto por etiqueta (no por confirmación), freno por dolor por patrón, progresión solo con todas las series planificadas, bloqueos guardados como hecho, dolor leído en todas las series, Disciplina acotada a 100, rango mejor alcanzado guardado, XP de movilidad, primera sesión con XP, festejo, validación de pausas, carga inicial de D20 y ejercicios sin carga en kg; D24 respondida (a: la referencia semanal es la carga con la que empezó la semana) y D26 respondida (a: la misión semanal va aparte del tope diario); D25 respondida (a: +2 reps hasta 15 o +5 s hasta 60 s, después variante más difícil). 0.2.1 (2026-12-02) OK de Mauro (lote 1, PR #7). 0.2.0 (2026-12-02) D19 respondida por Mauro: a) recalcular siempre. 0.1.0 (2026-12-02) primer borrador.

Todos los ejemplos de este archivo se calcularon con un script (prototipo del motor) antes de escribirlos.

## Reglas comunes a todo el motor

- **Aritmética entera.** Las cargas se manejan en centésimas de kg (enteros) y los porcentajes en milésimas. Un tope se compara como `nueva × 1000 ≤ base × (1000 + tope)`. Así 100 kg con tope de 2,5 % deja exactamente 102,5 kg (en coma flotante, 100 × 1,025 da 102,4999…). `⌈2n/3⌉` se calcula como `⌊(2n + 2) / 3⌋`.
- **Orden fijo.** Las sesiones se ordenan siempre por (día lógico, inicio, id); las series, por (sesión, posición del ejercicio en la foto del plan, número de serie). "La última sesión" y "2 sesiones seguidas" se cuentan en ese orden. Nada depende del orden en que se cargaron los datos (REQ-F7-05).
- **La hora entra como argumento** (`ahora`) en toda función que mira la semana en curso, ventanas de 8 semanas o el reloj atrasado.

## DES-D3-01 · XP y nivel

Cubre: REQ-F7-01, REQ-F7-02, REQ-F7-03, REQ-F7-04, REQ-F7-05, REQ-F8-02, REQ-F8-03

```ts
xpDeRegistro(r): number            // PAR-01 a PAR-05, sin topes
xpTotal(hechos, ahora): { xp, porDia, explicacion }
nivelDe(xp): { nivel, xpEnNivel, xpParaSiguiente }   // PAR-08, PAR-09
```

- **Fuerza:** 100 si está completa; si no, ⌊100 × series hechas ÷ planificadas⌋ (PAR-02).
- **Movilidad o postura:** 50 si se marcaron todos los ejercicios; si no, ⌊50 × hechos ÷ planificados⌋ (REQ-F7-02). El calentamiento y el cierre de una sesión de fuerza dan 0 XP aparte; el bloque de movilidad de 8 minutos de D23 es una sesión de movilidad propia.
- **Misiones:** 20 cada una, una sola vez por día y misión.

Algoritmo de `xpTotal`, determinista:
1. Arma los eventos con XP: sesiones terminadas, misiones cumplidas y misiones semanales de **semanas cerradas** (antes de `ahora`).
2. Cada evento tiene un instante de orden: una sesión, su `fin` (si se cerró sola, el instante de su última serie o, sin series, su inicio); una misión que se cumple sola, el instante del registro que la cumplió; una marcada a mano, su `hechaEn`. Se ordena por (día lógico, instante, tipo, id).
3. En ese orden: solo la **primera sesión de fuerza del día con al menos una serie de trabajo** da XP (PAR-07), y el día no pasa de 250 (PAR-06); el evento que cruza el tope recibe lo que falta.
4. Misión semanal (D26, respondida por Mauro: a): suma 150 **aparte del tope diario**, en el lunes 04:00 que cierra la semana.

D19 (recalcular siempre) aplica a los dos topes: si se borra la sesión de fuerza que daba la XP del día, la segunda sesión de ese día pasa a darla. La explicación lo dice.

| Caso | Cálculo | Resultado |
|---|---|---|
| XP acumulada para los niveles 2, 3, 5, 10, 20, 50, 100 | suma de 200 + 50 × (n − 1) | 200 · 450 · 1.100 · 3.600 · 12.350 · 68.600 · 262.350 |
| Nivel con 199 · 200 · 449 · 450 · 3.600 XP | | 1 · 2 · 2 · 3 · 10 |
| 1.000 XP | nivel 4 (desde 750); el 5 pide 1.100 | nivel 4, faltan 100 |
| Día: fuerza 100, movilidad 50, 3 misiones de 20, otra movilidad 50 | 100 + 50 + 60 = 210; la segunda movilidad recibe 40 | 250 |
| Sesión de fuerza con 9 de 15 series | ⌊100 × 9 ÷ 15⌋ | 60 |
| Movilidad con 5 de 7 ejercicios marcados | ⌊50 × 5 ÷ 7⌋ | 35 |
| Sesión vacía a las 10:00 y sesión real a las 18:00 | la vacía no tiene series de trabajo | la de las 18:00 da 100 |

**Decisión D19** (borrar con el tope del día). **Respondida por Mauro (2026-12-02): a) recalcular siempre.** PAR-11, REQ-F5-08 y REQ-F7-04 quedan enmendados con esta aclaración.

## DES-D3-02 · Atributos y rangos

Cubre: REQ-F7-06, REQ-F7-07, REQ-F7-08, REQ-F7-09, REQ-F7-10

```ts
fuerza(series, tests, perfil, ahora)       // PAR-23, 24, 25, 49
movilidad(tests) · postura(tests) · resistencia(tests)   // PAR-26, 27, 28
disciplina(sesiones, plan, pausas, ahora)  // PAR-29
rangoMostrado(puntajesMedidos, ahora)      // PAR-21, 22, 41, 42
```

- **Fuerza:** por cada ejercicio base con series de trabajo de 1 a 10 reps en las 8 semanas anteriores a `ahora` (o marca de F3), el mejor 1RM estimado sobre el último peso corporal, dividido por el estándar × el factor de sexo; tope 100; promedio y redondeo hacia abajo al final.
- **Movilidad, Postura, Resistencia:** el último test completo; sin test, `sin medir`.
- **Disciplina:** por cada una de las últimas 4 semanas cerradas sin pausa, `mín(hechas, planificadas)`; se suman y se dividen por la suma de planificadas, × 100, hacia abajo. Hacer más sesiones que las planificadas no pasa de 100. Planificadas = días de entrenamiento del plan vigente el lunes 04:00 de esa semana `[SUPUESTO]`. La semana del alta, si empezó a mitad, no cuenta `[SUPUESTO]`. Sin semanas que cuenten (todas en pausa, o antes de la primera completa): `sin medir`.
- **Rango mejor alcanzado (PAR-22) guardado como hecho.** Cada vez que una medida real cambia el puntaje de un atributo (test, o sesión con ejercicios base), se guarda una fila en `puntajesMedidos` (D2) con el puntaje, la fecha y los datos que usó. `rangoMostrado` toma el mejor rango de esas filas desde la última revalidación. Así, cambiar el sexo o el peso después no baja un rango ya ganado (P4); los puntajes actuales sí se recalculan con los datos de hoy.
- **A revalidar:** si la última fila del atributo tiene 8 semanas o más respecto de `ahora`, el rango se atenúa sin bajar; la próxima medida fija el rango aunque sea más bajo (PAR-42) y marca el inicio de una nueva ventana.

| Caso | Cálculo | Resultado |
|---|---|---|
| Fuerza de Mauro con zona lumbar (75 kg, hombre): prensa 160 × 10, hip thrust 100 × 8, remo con apoyo 50 × 10 | 1RM 213,3 → 56,9 · 126,7 → 56,3 · 66,7 → 59,3 · promedio 57,48 | 57 (C) |
| Fuerza: sentadilla 80 × 8 y press banca 60 × 8, 75 kg, hombre (ejemplo de F7) | 54,0 y 57,9 → 55,97 | 55 (C) |
| Movilidad 2, 3, 1, 2, 3 | 100 × 11 ÷ 20 | 55 (C) |
| Postura con 7 de 12 | ⌊100 × 7 ÷ 12⌋ | 58 (C) |
| Resistencia: 22 flexiones y plancha de 75 s | (55 + 41,7) ÷ 2 | 48 (C) |
| Disciplina: 3 por semana, 10 de 12 en 4 semanas | ⌊100 × 10 ÷ 12⌋ | 83 (A) |
| Igual, con una de esas semanas en pausa: 8 de 9 | ⌊100 × 8 ÷ 9⌋ | 88 (A) |
| Disciplina: 3 planificadas y 4 hechas cada semana | mín(4, 3) = 3 por semana → 12 ÷ 12 | 100 |

## DES-D3-03 · Sugerencia de carga

Cubre: REQ-F6-01, REQ-F6-02, REQ-F6-03, REQ-F6-06, REQ-F6-07, REQ-F6-12, REQ-F6-14, REQ-F6-15, REQ-F6-16

```ts
sugerirCarga(ejercicio, historialPatron, contexto, ahora): Sugerencia
// historialPatron: todas las sesiones con ejercicios de ese patrón, con todas sus series (calentamiento incluido)
// contexto: zonas declaradas, etiquetas del ejercicio (biblioteca o propio), modo prudente, pausas,
//           bloqueos, desbloqueos, paso del equipo (0,25 a 5 kg, o "reps"/"segundos"), perfil y tests (para D20)
// Sugerencia: { carga, repsMax | segMax, regla, datos, topeSesion, topeSemana, variante? }
```

Pasos, en este orden (orden de prioridad de F6, REQ-F6-12):

1. **Datos.** Para calcular cargas se ignoran las series con carga o reps fuera de PAR-40 (quedan marcadas para revisión, DES-D2-04). El **dolor se lee en todas las series**, también las de calentamiento y las marcadas: un dolor nunca se pierde por un dato mal cargado.
2. **Primera vez** (sin series de trabajo válidas de este ejercicio): carga inicial de REQ-F6-14 (D20) en su orden: (1) zona declarada para ese ejercicio o modo prudente → carga mínima del equipo; (2) marca de fuerza del test → 60 % del 1RM estimado; (3) sin marca: principiante → carga mínima; intermedio 30 % y avanzado 40 % del estándar de PAR-25 × peso corporal × factor de PAR-49; (4) sin estándar o sin peso corporal → carga mínima. Hacia abajo al paso del equipo. Los ejemplos calculados están en F6 (REQ-F6-14). La persona la puede cambiar antes de confirmar.
3. **Base** = la carga de trabajo más alta de la última sesión del ejercicio. **Referencia semanal** (D24, respondida por Mauro: a): la carga de trabajo más alta de la última sesión de ese ejercicio anterior al lunes 04:00 de esta semana, es decir, la carga con la que empezó la semana. Después de una bajada por pausa, la vuelta queda limitada al 10 % por semana (5 % en modo estricto). Sin sesiones anteriores al lunes (ejercicio nuevo esta semana): la primera carga de trabajo de esta semana.
4. **Modo estricto** si se cumple alguna: el ejercicio tiene etiqueta de carga alta para una zona declarada (esté confirmado o no: la confirmación solo decide si queda en la rutina), modo prudente, o menos de 14 días desde un desbloqueo. Estricto = 2,5 % por sesión, 5 % por semana, RIR 3 para subir; normal = 5 %, 10 %, RIR 2.
5. **Bajadas** (se calcula cada una y gana la carga más baja, sin acumular): desbloqueo −30 % (primera sesión después de desbloquear); pausa del patrón 14–27 días −10 %, 28–55 −20 %, 56 o más −30 % (las semanas de pausa declarada cuentan como días sin entrenar); 2 malas sesiones seguidas del ejercicio −10 %. Hacia abajo al paso del equipo.
6. **Freno por dolor:** si en las 2 últimas sesiones que incluyeron el **patrón** hubo un corte por dolor en cualquier ejercicio de ese patrón, o el reloj está atrasado → no sube.
7. **Progresión:** sube solo si en la última sesión se hicieron **todas las series planificadas** de la foto del plan, todas con la carga base, todas al tope del rango con el RIR exigido. Propuesta = base + paso. Si pasa el tope por sesión o el semanal → misma carga y tope del rango +2 reps, hasta 15; al llegar a 15, la sugerencia trae `variante`: los ejercicios del mismo patrón con saltos más chicos o con carga, filtrados como en F4 (REQ-F6-02).
8. **Acotar siempre.** Toda salida, también "misma carga", se acota a `mín(carga, ⌊referencia × (1 + tope semanal)⌋)`, hacia abajo al paso. Si la base ya estaba arriba del tope semanal (porque la persona confirmó a mano una carga mayor, REQ-F6-03, o porque se activó el modo prudente a mitad de semana), la sugerencia baja al tope y lo explica.

**Ejercicios sin carga en kg** (paso "reps", bandas, peso corporal, o por segundos) (D25, respondida por Mauro: a): no hay carga; la doble progresión sube el tope del rango +2 reps (o +5 s) cuando todas las series planificadas llegan al tope con el RIR exigido, hasta 15 reps o 60 s, y ahí sugiere una variante más difícil. Las bajadas y el freno por dolor bajan o congelan el rango (−2 reps o −5 s, nunca por debajo del mínimo original). Los topes en % no aplican porque no hay carga; el paso 8 no se usa.

**Carga escrita a mano sobre el tope** (REQ-F6-03): al confirmar una serie con carga mayor a `⌊referencia × (1 + tope semanal)⌋`, la UI muestra el aviso y pide confirmar; si confirma, se guarda la serie y una fila de `confirmaciones` de tipo `sobre-tope`. Las sugerencias siguientes siguen acotadas por el paso 8.

Cada salida trae su explicación, por ejemplo "82,5 kg: +2,5 kg porque hiciste las 3 series de 10 con RIR 2" o "110 kg: bajamos al tope semanal (10 % sobre 100 kg)".

| Caso | Cálculo | Resultado |
|---|---|---|
| Sentadilla 80 kg, 3 de 3 series al tope con RIR 2 | +2,5 = 3,1 % ≤ 5 % | 82,5 kg |
| Sentadilla 80 kg, 1 de 3 series hecha, al tope con RIR 2 | faltan series planificadas | 80 kg |
| Elevación lateral 8 kg, paso 1,25, rango 8–12 | 15,6 % > 5 % | 8 kg y rango hasta 14 |
| Press con mancuernas 20 kg, paso 2 | 10 % > 5 % | 20 kg y rango +2 |
| Press con mancuernas 40 kg, paso 2 | 5 % ≤ 5 % | 42 kg |
| Zona declarada, sentadilla trasera 80 kg (confirmada o no) | 3,1 % > 2,5 % | 80 kg y rango +2 |
| Zona declarada, mismo ejercicio en 100 kg | 102,5 × 1000 ≤ 100 × 1025 | 102,5 kg |
| Tope semanal: referencia 100 kg, hoy en 107,5 | 110 ≤ 110 | 110 kg |
| Tope semanal: referencia 100 kg, hoy en 110 | 112,5 > 110 | 110 kg y rango +2 |
| Referencia 100 kg y la persona confirmó 115 a mano | "misma carga" 115 se acota a 110 | 110 kg |
| Modo prudente activado a mitad de semana, referencia 100, base 110 | tope semanal pasa a 105 | 105 kg |
| Mala sesión 2 veces, sentadilla 80 kg | 72 → paso 2,5 | 70 kg |
| Pausa de 30 días, press banca 60 kg, paso 1,25 | 48 | 47,5 kg |
| Pausa de 60 días, sentadilla 100 kg | 70 | 70 kg |
| Desbloqueo, sentadilla 80 kg | 56 → paso 2,5 | 55 kg, después topes estrictos 14 días |
| Pausa de 30 días y 2 malas sesiones, sentadilla 80 kg | −20 % = 64 → 62,5; −10 % = 70; gana la más baja | 62,5 kg (acumulando habría sido 57,5) |
| Corte por dolor en press militar; la sesión siguiente tiene press banca (mismo patrón) | freno del patrón | press banca no sube |

## DES-D3-04 · Dolor, bloqueos y chequeo del día

Cubre: REQ-F6-04, REQ-F6-05, REQ-F6-10, REQ-F8-07

```ts
reaccionDolor(serie, historialEjercicio, zonasDeclaradas, biblioteca): { cortar, bloquear, alternativa, sugerirProfesional }
estadoEjercicio(bloqueos, desbloqueos): 'libre' | 'bloqueado'
adaptarDia(chequeoZonas, sesionPlanificada, zonasDeclaradas, bloqueos, biblioteca): SesionDelDia
```

- **Corte** (PAR-34): dolor ≥ 4 o punzante en cualquier serie (calentamiento incluido) → se termina el ejercicio, se pide la zona (1 toque), se propone la alternativa de la ficha para esa zona y el patrón queda sin subidas por sus 2 sesiones siguientes (DES-D3-03, paso 6). La alternativa se vuelve a filtrar contra **todas** las zonas declaradas, el equipo y los bloqueos.
- **Bloqueo** (PAR-35): dolor ≥ 7, o ≥ 4 en el mismo ejercicio en 2 sesiones seguidas → en la **misma transacción** que guarda la serie se escribe una fila en `bloqueos` (D2) con el ejercicio, la fecha y la serie que lo causó. Es un hecho: editar o borrar esa serie después **no** desbloquea. Solo lo desbloquea una fila de `confirmaciones` de tipo desbloqueo posterior, con el aviso aceptado (y ahí aplica el −30 % y los topes estrictos 14 días). Un bloqueado sale de la sesión del día y de la rutina sin pedir aceptación (excepción de PAR-57); agregarlo de nuevo a una rutina pasa por ese mismo desbloqueo.
- **Chequeo del día** (PAR-46): con 4 o más en una zona, la sesión del día deja afuera los ejercicios de carga alta para esa zona y suma movilidad suave **filtrada por todas las zonas declaradas**; con 7 o más, propone descansar y, si la persona entrena igual, aplica lo de 4. La sesión adaptada da XP normal.
- **Misiones:** la lista de F8 no tiene misiones que pidan carga, series extra, una segunda sesión ni un ejercicio bloqueado (DES-F8-02).

## DES-D3-05 · Zonas declaradas y modo prudente

Cubre: REQ-F6-08, REQ-F6-09, REQ-F6-11

- `cargaAltaPara(ejercicio, zonas)` lee las etiquetas de la ficha (PAR-43), o las que la persona marcó en un ejercicio propio (REQ-F2-07). Con varias zonas, se toma la regla más estricta.
- El **mismo filtro** se aplica a todo lo que la app propone: plantillas, recomendaciones, calentamiento, sesiones y bloques de movilidad, cierre de postura, sesión adaptada del día y alternativas por dolor. Por ejemplo, la cobra activa, el arcoíris y el puente con alcance (carga alta lumbar en F2) nunca salen en la movilidad de alguien con zona lumbar.
- Si un ejercicio de carga alta ya está en la rutina, la UI lo marca con su alternativa; confirmar "mantener" lo deja sin volver a preguntar, pero **el modo estricto aplica igual, confirmado o no** (DES-D3-03, paso 4).
- Modo prudente: activo si la última respuesta del cuestionario tiene algún sí y no hay confirmación del visto bueno médico. Pone el modo estricto en todos los ejercicios, la carga inicial mínima (D20) y un aviso en cada sesión.

## DES-D3-06 · Ninguna sugerencia supera los topes

Cubre: REQ-F6-13

Test de propiedades con `fast-check`: 10.000 historiales al azar (cargas, reps, RIR, dolor en series de trabajo y de calentamiento, series sin hacer, cargas confirmadas sobre el tope, pausas, zonas, modo prudente que se prende a mitad de semana, desbloqueos, pasos de 0,25 a 5 kg y ejercicios por reps o segundos). El oráculo del test **no usa el contexto del motor**: deriva el modo estricto de las etiquetas de la biblioteca, de las zonas y del cuestionario, para que una falla del motor no se esconda en el test. Para cada historial se comprueba:
- carga sugerida ≤ base × (1 + tope por sesión) y ≤ referencia × (1 + tope semanal), en aritmética entera, aun si la base ya pasaba el tope;
- con corte por dolor en el patrón en sus 2 últimas sesiones, o reloj atrasado, carga sugerida ≤ base;
- con bajada, la carga es la más baja de las bajadas que aplican, nunca el producto;
- sin todas las series planificadas hechas, no sube;
- mismos datos en distinto orden → misma sugerencia.

Pasa con 0 violaciones. Con la semilla fija en la CI, para que una falla se pueda reproducir.

## DES-D3-07 · Semana cumplida, racha y pausas

Cubre: REQ-F8-05, REQ-F8-06, REQ-F8-04

```ts
semanaCumplida(semana, sesiones, plan): boolean   // ≥ ⌈2/3 × planificadas⌉ (PAR-53)
racha(semanas, pausas, ahora): number             // PAR-54
validarPausa(pausa, pausas, ahora): ok | error    // REQ-F8-06
```

- Planificadas de la semana: igual que Disciplina (DES-D3-02).
- Racha: se recorren las semanas cerradas hacia atrás; cumplida suma 1, en pausa no suma ni corta, no cumplida corta. La semana en curso suma solo cuando se cumple.
- `validarPausa`: de 1 a 4 semanas seguidas; empieza en la semana actual o en una futura, nunca en una pasada; no se superpone con otra pausa; terminar antes cierra la pausa al final de la semana actual (las semanas que faltaban dejan de estar en pausa).
- Ejemplos: 3 planificadas → hacen falta 2; 4 → 3. Semanas cumplida, cumplida, pausa, cumplida → racha 3. Una pausa de 5 semanas o que empieza la semana pasada se rechaza con el motivo.
- Ninguna función devuelve un valor negativo de XP, racha o rango por inactividad (P4); lo controla un test de propiedades sobre `xpTotal`, `racha` y `rangoMostrado`.

## DES-D3-08 · Festejo al subir de nivel o de rango

Cubre: REQ-F7-12

- Después de cada escritura que cambia la XP o un puntaje medido (sesión terminada, misión cumplida, test, cierre de semana), se compara nivel y rangos con `meta.ultimoFestejado` (D2).
- Si subió, el festejo queda pendiente y se muestra al terminar la sesión en curso, o al abrir la pantalla siguiente si no hay sesión; se cierra con 1 toque y actualiza `meta.ultimoFestejado`. Varias subidas juntas van en un solo aviso.
- Si un borrado baja la XP, no hay festejo ni aviso negativo; `ultimoFestejado` no baja, así que volver a subir al mismo nivel no repite el festejo.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Ejemplos calculados con el prototipo del motor.
- [x] Orden de prioridad de F6 explícito.
- [x] D19 respondida por Mauro: a).
- [x] Revisión de dos verificadores críticos: fallas corregidas en 0.3.0.
- [x] D26 respondida: a).
- [x] D24 respondida: a).
- [x] D25 respondida: a).
- [ ] nueva pasada de verificación y OK de Mauro.
