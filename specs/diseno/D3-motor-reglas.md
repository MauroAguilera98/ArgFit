---
version: 0.18.0
---

# D3 · Motor de reglas (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Donde una regla depende de una decisión abierta, el texto ya trae la opción recomendada y lo marca. Las reglas de progresión de carga, dolor y zonas son código crítico (seguridad física). Deriva de `specs/01-alcance.md` (PAR-01 a PAR-59) y de F4, F6, F7 y F8. Todas las reglas son funciones puras en `src/domain/` (D1, DES-D1-02): reciben los hechos y la hora como argumentos y devuelven `{ valor, regla, datos }`.

Changelog: 0.18.0 (2026-12-12) D139, revisión crítica: `motivoMasPesada` reemplaza a `cumpleMasPesada` y devuelve el motivo; con series de distinta carga no sube si a alguna serie planificada le falta el RIR; `explicar` da el motivo verdadero de cada caso; `[SUPUESTO D139]` cargas a menos de medio paso (0,5 kg sin paso) son la misma carga, en cadena desde la más alta. 0.17.0 (2026-12-12) D139 (Mauro, auditoría: "mirar la serie más pesada"): en el paso 7 de DES-D3-03, con series planificadas de distinta carga, la doble progresión mira las series con la carga más alta (`cumpleMasPesada`); la propuesta sigue siendo base (D30) + paso, con los mismos topes, frenos y bajadas; el rango, el menor salto y el salto con menos reps siguen pidiendo todas las series con la carga base. 0.16.1 (2026-12-12) Pedido de Mauro (auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"): en DES-D3-02 el 1RM estimado cuenta el RIR (PAR-24) y sale de una sola función del dominio, `unoRm` (`src/domain/unoRm.ts`), que usan Fuerza, Evolución, la planilla, la marca nueva y las marcas del test; los `puntajesMedidos` guardados no se recalculan. 0.15.1 (2026-12-11) D138, revisión crítica ronda 3: el texto sigue al código: un solo salto con menos reps por ejercicio y semana (el primero reconocido), y el oráculo lo deriva de la primera serie de la semana que supera la referencia con las condiciones del salto. 0.15.0 (2026-12-11) D138, revisión crítica: el salto con menos reps exige propuesta ≤ base × 1,5; después del salto, el tope de la semana es la carga del salto (no se sube a la referencia); el oráculo lo deriva de las series registradas. 0.14.1 (2026-12-11) D138: el tope de reps del salto con menos reps no pasa del máximo del rango vigente. 0.14.0 (2026-12-11) D138: paso 7 suma la regla `salto-menos-reps` (el menor salto con el tope de reps bajado por volumen) cuando el salto mínimo pasa el 10 %; el paso 8 no la acota y la referencia semanal la toma hasta el lunes; el oráculo de REQ-F6-13 la admite con sus condiciones. 0.13.1 (2026-12-10) DES-D3-09: en la confirmación de empezar la descarga, "No, seguir sin descarga" va primero y recibe el foco (DES-D4-50, opción elegida por Mauro en la auditoría de pulido visual). 0.13.0 (2026-12-10) D133: en DES-D3-02 las series de las sesiones se reconocen por el código del ejercicio, el remo con mancuernas suma las dos y las dominadas suman el peso corporal. 0.12.0 (2026-12-09) D130: el cierre de postura se llama "Refuerzo de postura" y la vuelta a la calma, "Estiramientos"; solo cambia el nombre. 0.11.1 (2026-12-09) La alternativa de la marca de carga alta (DES-D3-05) y la del corte por dolor salen de la misma elección que `alternativaPara` (DES-F2-02): solo zonas declaradas o del dolor, mismo patrón, primero el mismo músculo principal. 0.11.0 (2026-12-08) D121: en DES-D3-09 las dos malas sesiones seguidas saltean las marcadas solo si la última es normal (sin doble bajada), y empezar la descarga con una sesión de fuerza en la semana pide confirmar. 0.10.2 (2026-12-08) D120: la carga de la sesión de descarga ya no dice "la de la última sesión válida" (aplican las bajadas). 0.10.1 (2026-12-08) D120, revisión crítica: en DES-D3-09 `sugerirCarga` cuenta las sesiones marcadas como normales, salvo que nunca suben ni son mala sesión; sale el techo de vuelta. 0.10.0 (2026-12-08) D120: DES-D3-09, semana de descarga. 0.9.0 (2026-12-08) D119: ejemplo de Postura con 3 ítems. 0.8.1 (2026-12-08) Tabla de ejemplos anonimizado: el ejemplo ya no lleva el nombre de Mauro ni sus datos de salud (repo público). 0.8.0 (2026-12-07) D108: paso 7 con el menor salto del equipo hasta el 10 % (`salto-minimo`) y el tope del rango contado desde las reps logradas; DES-D3-06 nombra la cota del 10 % de esa regla. 0.7.3 (2026-12-07) D97 (Mauro, opción a): terminar una pausa saca también la semana actual (antes seguía en pausa hasta el domingo). 0.7.2 (2026-12-07) D94: en DES-D3-05, la marca de un ejercicio de carga alta que ya está en la rutina sugiere primero las alternativas de su ficha y, si ninguna pasa el filtro, la primera del mismo patrón que lo pasa (como REQ-F2-03); un ejercicio propio sigue sin sugerencia. 0.7.1 (2026-12-07) D93 (Mauro, opción a): DES-D3-01 precisa "Mi reloj estaba mal" (REQ-F9-11): cuándo se ofrece, a qué instante vuelve, que no toca ningún registro y que avisa que los puntos y la racha pueden bajar. 0.7.0 (2026-12-07) D77: paso 5 de DES-D3-03 con la pausa por ejercicio y el escalón del patrón; `validarPausa` con el tope de 4 semanas en 8; Resistencia provisoria en DES-D3-02. 0.6.0 (2026-12-03) D69: DES-D3-02 con los cortes de Fuerza (PAR-74) y su percentil aproximado. 0.5.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.5.0 (2026-12-02) Tercera revisión crítica: `maxAhora` solo avanza con hechos y se puede corregir; puntajes medidos reescritos desde el día tocado en adelante y Disciplina al cerrar semanas; Fuerza sin peso corporal queda sin medir; referencia semanal con el mismo criterio que la base; alternativa que excluye la zona del dolor; XP por posición (la alternativa cuenta); bloqueo que no se reescribe; D31, D35 y D36 con recomendación revisada; D38 a D41 abiertas. 0.4.0 (2026-12-02) Correcciones de la segunda revisión crítica: hora efectiva `máx(ahora, meta.maxAhora)` para XP y racha; orden explícito de tipos de evento; XP de fuerza con mín(hechas, planificadas) por ejercicio; puntajes medidos por día de medida, reconstruibles al editar o borrar; carga mínima del equipo; redondeo del paso 8 que no baja de la base; rango vigente leído de la foto del plan; bloqueo también al editar o cargar una sesión olvidada; test de propiedades del filtro de zonas en todo lo que se propone; decisiones D28 a D37 abiertas. 0.3.0 (2026-12-02) Correcciones de la revisión de dos verificadores críticos: aritmética entera en los topes, orden fijo de sesiones y eventos, tope semanal que acota toda salida, modo estricto por etiqueta (no por confirmación), freno por dolor por patrón, progresión solo con todas las series planificadas, bloqueos guardados como hecho, dolor leído en todas las series, Disciplina acotada a 100, rango mejor alcanzado guardado, XP de movilidad, primera sesión con XP, festejo, validación de pausas, carga inicial de D20 y ejercicios sin carga en kg; D24 respondida (a: la referencia semanal es la carga con la que empezó la semana) y D26 respondida (a: la misión semanal va aparte del tope diario); D25 respondida (a: +2 reps hasta 15 o +5 s hasta 60 s, después variante más difícil). 0.2.1 (2026-12-02) OK de Mauro (lote 1, PR #7). 0.2.0 (2026-12-02) D19 respondida por Mauro: a) recalcular siempre. 0.1.0 (2026-12-02) primer borrador.

Todos los ejemplos de este archivo se calcularon con un script (prototipo del motor) antes de escribirlos.

## Reglas comunes a todo el motor

- **Aritmética entera.** Las cargas se manejan en centésimas de kg (enteros) y los porcentajes en milésimas. Un tope se compara como `nueva × 1000 ≤ base × (1000 + tope)`. Así 100 kg con tope de 2,5 % deja exactamente 102,5 kg (en coma flotante, 100 × 1,025 da 102,4999…). `⌈2n/3⌉` se calcula como `⌊(2n + 2) / 3⌋`.
- **Orden fijo.** Las sesiones se ordenan siempre por (día lógico, inicio, id); las series, por (sesión, posición del ejercicio en la foto del plan, número de serie). "La última sesión" y "2 sesiones seguidas" se cuentan en ese orden. Nada depende del orden en que se cargaron los datos (REQ-F7-05).
- **La hora entra como argumento** (`ahora`) en toda función que mira la semana en curso, ventanas de 8 semanas o el reloj atrasado.
- **Hora efectiva.** La XP, el nivel, la racha, Fuerza y los rangos usan `ahoraEf = máx(ahora, meta.maxAhora)` (D2): atrasar el reloj no reabre semanas cerradas ni baja nada (P4). `meta.maxAhora` avanza solo cuando se escribe un hecho (serie, sesión, test, misión), no al abrir la app, así un reloj adelantado sin registrar nada no deja huella. Si quedó adelantado con registros, "Mi reloj estaba mal" en Mis datos lo vuelve al instante del último hecho que no esté en el futuro, con confirmación (REQ-F9-11, D93): se ofrece solo si `meta.maxAhora` supera a `ahora` por más de 1 día `[SUPUESTO]` (el mismo margen que importar); al confirmar, en una transacción, `meta.maxAhora` pasa a ser el instante más alto de los hechos (confirmación de una serie; inicio, fin y creación de una sesión; fecha de un test; misión hecha) que no supere a `ahora`, o se quita si no hay ninguno; nunca sube. Ninguna serie, sesión, test ni misión se borra ni se cambia: los de fecha futura quedan como están (Mauro, opción a). Los puntajes medidos ya guardados tampoco se tocan `[SUPUESTO]`. Como la hora efectiva baja, las semanas que se habían cerrado con la fecha adelantada vuelven a estar abiertas: la XP, el nivel y la racha pueden bajar hasta que llegue esa fecha, y la confirmación lo avisa antes (Mauro, D93). El respaldo exportado después se sigue pudiendo importar (DES-D2-04). Con una hora que no sirve no se ofrece ni se corrige. Solo la detección de reloj atrasado (REQ-F6-16) usa `ahora` tal cual.
- **Sesión hecha** (D31, respondida por Mauro: a): sesión de fuerza terminada con al menos una serie de trabajo, **o cortada por dolor** (reportar dolor nunca cuesta la sesión). Cuenta para XP, Disciplina, semana cumplida, racha y misiones. Una semana con 0 sesiones planificadas no cuenta, igual que una semana en pausa.

## DES-D3-01 · XP y nivel

Cubre: REQ-F7-01, REQ-F7-02, REQ-F7-03, REQ-F7-04, REQ-F7-05, REQ-F8-02, REQ-F8-03, REQ-F9-11 (la hora efectiva y "Mi reloj estaba mal", en "Hora efectiva" de arriba)

```ts
xpDeRegistro(r): number            // PAR-01 a PAR-05, sin topes
xpTotal(hechos, ahora): { xp, porDia, explicacion }
nivelDe(xp): { nivel, xpEnNivel, xpParaSiguiente }   // PAR-08, PAR-09
```

- **Fuerza:** 100 si está completa; si no, ⌊100 × Σ mín(hechas, planificadas) ÷ planificadas⌋, contando por **posición** de la foto del plan (PAR-02): las series de la alternativa por dolor cuentan para la posición del ejercicio cortado, y las extra de una posición no tapan las que faltan de otra.
- **Movilidad o postura:** 50 si se marcaron todos los ejercicios; si no, ⌊50 × hechos ÷ planificados⌋ (REQ-F7-02). El calentamiento y el cierre de una sesión de fuerza dan 0 XP aparte; el bloque de movilidad de 8 minutos de D23 es una sesión de movilidad propia.
- **Misiones:** 20 cada una, una sola vez por día y misión.

Algoritmo de `xpTotal`, determinista:
1. Arma los eventos con XP: sesiones terminadas, misiones cumplidas y misiones semanales de **semanas cerradas** (antes de `ahoraEf`).
2. Cada evento tiene un instante de orden: una sesión, su `fin` (si se cerró sola, el instante de su última serie o, sin series, su inicio); una misión que se cumple sola, el instante del registro que la cumplió; una marcada a mano, su `hechaEn`. Se ordena por (día lógico, instante, tipo, `creadaEn`, id), con los tipos en este orden: sesión de fuerza, sesión de movilidad o postura, misión.
3. En ese orden: solo **una sesión de fuerza hecha por día** da XP (PAR-07): (D33, respondida por Mauro: a) la que más XP da (empate: la primera en el orden), y el día no pasa de 250 (PAR-06); el evento que cruza el tope recibe lo que falta. Borrar un registro resta su XP y la de las misiones y la semana que dependían de él (D32, recomendada).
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

Cubre: REQ-F7-06, REQ-F7-07, REQ-F7-08, REQ-F7-09, REQ-F7-10, REQ-F7-14

```ts
fuerza(series, tests, perfil, ahora)       // PAR-23, 24, 25, 49
movilidad(tests) · postura(tests) · resistencia(tests)   // PAR-26, 27, 28
disciplina(sesiones, plan, pausas, ahora)  // PAR-29
rangoMostrado(puntajesMedidos, ahora)      // PAR-21, 22, 41, 42
rangoDe(puntaje, atributo)                 // PAR-21, y PAR-74 si el atributo es fuerza
percentilAprox(puntaje)                    // PAR-74, solo para Fuerza
```

- **Ejercicios base y cómo se leen sus cargas (D133):** un solo mapa en el dominio (`EJERCICIOS_BASE`, clave de PAR-25 → código del ejercicio; `data/tests.ts` y la carga inicial de la sesión lo importan) dice qué series cuentan: las marcas del test vienen por clave y las series de las sesiones, por código (`EJ-001`); `fuerza` y la lectura por índice de `leerHechosDesde` aceptan los dos. La carga de `remo-con-apoyo` (EJ-040) es por mancuerna y se multiplica por 2 antes de comparar. Para `dominada` cuentan las series de EJ-044 (carga 0) y de EJ-045 (lastre) `[SUPUESTO]`: carga = último peso corporal en centésimas + la carga de la serie; la marca del test ya trae el peso corporal y no se le suma nada. Los `puntajesMedidos` guardados no se migran: la fila de Fuerza se reescribe con la próxima serie o marca.
- **1RM estimado, una sola función (PAR-24):** `unoRm(carga, reps, rir)` en `src/domain/unoRm.ts` devuelve `carga × (30 + reps + rir) ÷ 30` sin redondear, o `null` si la carga no es mayor que 0, las reps no son un entero de 1 o más, el RIR anotado no es un entero de 0 o más, o reps + RIR pasa de 10. RIR `null` cuenta como 0. Es la única fórmula de la app: `fuerza` la usa con la carga comparable (D133) y sin redondear; `unoRmEstimado` (Evolución, la planilla de REQ-F9-13 y la marca nueva de DES-D4-10) la redondea hacia abajo en centésimas; las marcas del test (`unRMEstimado`, F3) la llaman con RIR 0. Un test de `src/domain/unoRm.test.ts` revisa que ningún otro archivo de `src/` escriba la fórmula. Ejemplo: 100 kg × 5 con RIR 3 → 126,66 kg, igual que 100 kg × 8 al fallo (antes, 116,66 kg); 100 kg × 8 con RIR 3 → no cuenta (antes, 126,66 kg).
- **Recalcular lo guardado al contar el RIR:** no se migra ni se recalcula `puntajesMedidos`. La fila de Fuerza de un día se reescribe, desde ese día en adelante, con la próxima serie o marca (como en D133), y Evolución y la planilla se calculan al abrirse, así que ya muestran el número nuevo. Una fila vieja más baja no baja el rango mostrado (PAR-22 toma el mejor); una serie que deja de contar (más de 10 repeticiones efectivas) tampoco lo baja hasta la revalidación de PAR-41.
- **Fuerza:** sin peso corporal cargado, `sin medir` (dónde se pide lo decide D40). Con peso: por cada ejercicio base con series de trabajo de 1 a 10 repeticiones efectivas (reps + RIR) en las 8 semanas anteriores a `ahoraEf` (o marca de F3), el mejor 1RM estimado sobre el último peso corporal, dividido por el estándar × el factor de sexo de PAR-73 (no el de PAR-49, que sigue solo en la carga inicial, DES-D3-03); tope 100; promedio y redondeo hacia abajo al final. El rango de Fuerza sale de `rangoDe(puntaje, "fuerza")` con los cortes de PAR-74 y los demás atributos con PAR-21; `rangoMostrado`, las líneas de rango de los gráficos (REQ-F10-01) y los logros por rango reciben el atributo. `percentilAprox` interpola la recta de PAR-74 y redondea hacia abajo a un múltiplo de 5; el personaje trae `percentil` (o null) solo para Fuerza. El rango mostrado se recalcula siempre desde `puntajesMedidos`, así que cambiar los cortes recalcula también el de quienes ya midieron.
- **Movilidad, Postura, Resistencia:** el último test completo; sin test, `sin medir`. Resistencia con una sola prueba medida devuelve además `provisorio: "plancha" | "flexiones"` (D77): el puntaje no cambia y la pantalla muestra "Provisorio: medido solo con la plancha" o "… con las flexiones".
- **Disciplina:** por cada una de las últimas 4 semanas cerradas sin pausa, `mín(hechas, planificadas)`; se suman y se dividen por la suma de planificadas, × 100, hacia abajo. Hacer más sesiones que las planificadas no pasa de 100. Planificadas = días de entrenamiento del plan vigente el lunes 04:00 de esa semana `[SUPUESTO]`. La semana del alta, si empezó a mitad, no cuenta `[SUPUESTO]`. Sin semanas que cuenten (todas en pausa, o antes de la primera completa): `sin medir`.
- **Rango mejor alcanzado (PAR-22) guardado como hecho.** Cada día con una medida real del atributo (test; sesión con ejercicios base para Fuerza; cierre de semana que cuenta para Disciplina) hay una fila en `puntajesMedidos` (D2) con el puntaje de ese día, haya cambiado o no; con varias medidas el mismo día, el máximo. La fila se calcula solo con los hechos hasta ese día y los datos del perfil de ese momento. Crear, editar o borrar una medida reescribe, en la misma transacción, la fila de ese día **y todas las posteriores** del atributo (las de Fuerza dependen de la ventana de 8 semanas). Las filas de Disciplina las escribe `cerrarSemanas(ahoraEf)` al abrir y antes de cada cálculo: agrega, idempotente, las de las semanas cerradas que faltan, con id `disciplina:<lunes>`; editar o borrar una sesión reescribe las de esa semana y las 4 siguientes. Así corregir un 85 tipeado en vez de 80 corrige el rango, y cargar las sesiones en otro orden da las mismas filas (lo prueba un test de propiedades). `rangoMostrado` toma el mejor rango de las filas desde la última revalidación. Cambiar el sexo o el peso después no reescribe filas viejas, así que no baja un rango ya ganado (P4).
- **A revalidar:** si la última fila del atributo tiene 8 semanas o más respecto de `ahoraEf` (8 semanas **sin medidas**, PAR-41), el rango se atenúa sin bajar; la próxima medida fija el rango aunque sea más bajo (PAR-42) y marca el inicio de una nueva ventana. Mientras haya medidas, no hay revalidación aunque el puntaje no cambie.

| Caso | Cálculo | Resultado |
|---|---|---|
| Fuerza de una persona de ejemplo con zona lumbar (75 kg, hombre): prensa 160 × 10, hip thrust 100 × 8, remo con apoyo con mancuernas 25 kg por mancuerna × 10 (50 entre las dos, D133) | 1RM 213,3 → 56,9 · 126,7 → 56,3 · 66,7 → 59,3 · promedio 57,48 | 57 (C) |
| Fuerza: sentadilla 80 × 8 y press banca 60 × 8, 75 kg, hombre (ejemplo de F7) | 54,0 y 57,9 → 55,97 | 55 (C) |
| Fuerza: las mismas series con RIR 2 (10 repeticiones efectivas, PAR-24) | 1RM 106,7 y 80 → 56,9 y 60,9 → 58,92 | 58 (C) |
| Movilidad 2, 3, 1, 2, 3 | 100 × 11 ÷ 20 | 55 (C) |
| Postura con 5 de 9 | ⌊100 × 5 ÷ 9⌋ | 55 (C) |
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
2. **Primera vez** (sin series de trabajo válidas de este ejercicio): carga inicial de REQ-F6-14 (D20) en su orden: (1) zona declarada para ese ejercicio o modo prudente → carga mínima del equipo; (2) marca de fuerza del test → 60 % del 1RM estimado; (3) sin marca: principiante → carga mínima; intermedio 30 % y avanzado 40 % del estándar de PAR-25 × peso corporal × factor de PAR-49; (4) sin estándar o sin peso corporal → carga mínima. Hacia abajo al paso del equipo, nunca por debajo de la carga mínima del equipo (`ajustesEjercicio`, D2). Los ejemplos calculados están en F6 (REQ-F6-14). La persona la puede cambiar antes de confirmar.
3. **Base** (D30, respondida por Mauro: a) = la carga más baja entre las series de trabajo planificadas de la última sesión del ejercicio (una serie suelta más pesada no sube la base). **Referencia semanal** (D24, respondida por Mauro: a): la base (mismo criterio de arriba) de la última sesión de ese ejercicio anterior al lunes 04:00 de esta semana, es decir, la carga con la que empezó la semana. Con series piramidales (90, 100, 110) la referencia es 90, no 110. (D28, respondida por Mauro: a) Si después hubo una bajada (pausa, desbloqueo o 2 malas sesiones), la referencia es la más baja entre esa y la carga bajada, así la semana de regreso también queda limitada al 10 % (5 % en modo estricto). Sin sesiones anteriores al lunes (ejercicio nuevo esta semana): la primera carga de trabajo de esta semana. **Rango vigente:** el de la foto del plan de la última sesión del ejercicio (que ya trae los +2 ganados), o el de la rutina si su versión es más nueva que esa sesión.
4. **Modo estricto** si se cumple alguna: el ejercicio tiene etiqueta de carga alta para una zona declarada (esté confirmado o no: la confirmación solo decide si queda en la rutina), modo prudente, o menos de 14 días desde un desbloqueo. Estricto = 2,5 % por sesión, 5 % por semana, RIR 3 para subir; normal = 5 %, 10 %, RIR 2.
5. **Bajadas** (se calcula cada una y gana la carga más baja, sin acumular): desbloqueo −30 % (primera sesión después de desbloquear); pausa del ejercicio (D77): por los días desde su última sesión terminada, 14–27 −10 %, 28–55 −20 %, 56 o más −30 %, y un escalón menos (0, −10 %, −20 %) si hay una sesión terminada con otro ejercicio del mismo patrón en los últimos 13 días (`porcentajePorPausa(diasSinEjercicio, diasSinPatron)`; las semanas de pausa declarada cuentan como días sin entrenar); 2 malas sesiones seguidas del ejercicio −10 %. Hacia abajo al paso del equipo.
6. **Freno por dolor:** si en las 2 últimas sesiones que incluyeron el **patrón** hubo un corte por dolor en cualquier ejercicio de ese patrón, o el reloj está atrasado → no sube.
7. **Progresión:** sube solo si en la última sesión se hicieron **todas las series planificadas** de la foto del plan, todas con la carga base, todas al tope del rango con el RIR exigido. Propuesta = base + paso (D36, respondida por Mauro: a): el paso del equipo (`pasoDe`, DES-F2-04), como pide REQ-F6-01. Si pasa el tope por sesión o el semanal → misma carga y tope del rango +2 reps, hasta 15, contando desde las reps logradas: `logrado` = el mínimo de reps de las series planificadas (nunca menos que el tope del rango de la foto). Con `logrado` ≥ 15 en un ejercicio con carga en kg: si la propuesta no pasa `TOPE_SALTO_MINIMO` sobre la base (10 %; en modo estricto es el mismo 2,5 % del tope por sesión, así que no aplica) ni el tope semanal → carga = propuesta, regla `salto-minimo` y el rango de la rutina sin ampliar (D108); si lo pasa, en modo normal, sin otra carga de salto reconocida en la semana (uno solo por ejercicio y semana, el primero), con `base ≤ referencia` y `propuesta × 100 ≤ base × 150` (no más de 50 % sobre la base, `[SUPUESTO D138]`) (la carga de ese ejercicio no subió en la semana) se calcula `topeReps = ⌊base × logrado × (1000 + tope por sesión) ÷ (propuesta × 1000)⌋` en aritmética entera; si `topeReps ≥` el mínimo del rango vigente → carga = propuesta, regla `salto-menos-reps`, `repsMax = mín(topeReps, máximo del rango vigente)` (D138: 8 kg × 15 con paso 2 → 10 kg, tope 12). Si no, la sugerencia trae `variante`: los ejercicios del mismo patrón con saltos más chicos o con carga, filtrados como en F4 (REQ-F6-02). Las reglas siguientes no cambian: la progresión de la sesión después sigue con el rango de la foto, sin estado guardado.
   **Series de distinta carga** (D139, Mauro): si las series planificadas de un ejercicio en kg no tienen todas la misma carga (top set y back-off, pirámide), la subida mira las series con la carga más alta de la sesión: todas al tope del rango vigente con el RIR exigido, con todas las planificadas hechas, válidas y con el RIR anotado (ante la duda, no sube) y la sesión sin marca de descarga; las más livianas no necesitan llegar al tope. La base no cambia (D30: la más baja) y la propuesta es base + paso, que pasa por los mismos topes por sesión y semanal (paso 8), frenos (paso 6, reloj, descarga) y bajadas (paso 5), así que nunca supera base × (1 + tope por sesión) ni, por lo tanto, la más pesada × (1 + tope por sesión). `[SUPUESTO D139, lo decide Mauro]` Con series de distinta carga no sube si la sesión es mala (`esMalaSesion`, PAR-36), y si base + paso pasa el tope por sesión o el semanal queda `misma-carga`, sin `sube-rango`, `salto-minimo`, `salto-menos-reps` ni variante (esas reglas y `logrado` siguen pidiendo todas las series con la carga base). Con series rectas la regla es la de arriba, idéntica; `explicar` nombra "tu serie más pesada" solo con series de distinta carga. `motivoMasPesada` devuelve por qué no sube (`descarga`, `plan-invalido`, `plan-incompleto`, `sin-rir`, `no-llega`, `sesion-mala`) o `sube`, y el paso 7 suma `tope`, `sin-paso` (paso 0) y `maximo` (500 kg, PAR-40): cada motivo tiene su texto y ninguno dice que la más pesada no llegó si llegó (REQ-F6-15). `[SUPUESTO D139, lo decide Mauro]` Dos cargas son la misma si difieren menos que paso ÷ 2 (50 centésimas si el paso es 0); el grupo de las más pesadas baja en cadena desde la carga más alta mientras cada carga difiera de la anterior menos que eso (el grupo más grande, la opción que sube menos). Si el grupo abarca todas las series, no es una sesión de distinta carga y rige `cumple`, que pide la misma carga exacta (100 kg y 220,5 lb no suben); si además todas llegaron al tope con el RIR exigido, el texto dice que las cargas son apenas distintas.
8. **Acotar siempre.** Toda salida, también "misma carga", se acota a `mín(carga, ⌊referencia × (1 + tope semanal)⌋)`. El tope se redondea hacia abajo al paso; si la carga ya era menor o igual al tope, queda como está aunque no caiga en la grilla del paso (19 kg con paso 2 sigue en 19). Si la base ya estaba arriba del tope semanal (porque la persona confirmó a mano una carga mayor, REQ-F6-03, o porque se activó el modo prudente a mitad de semana), la sugerencia baja al tope y lo explica. Salvedad (D138): una salida `salto-menos-reps` no se acota; y si la base de la última sesión es la carga de un `salto-menos-reps` sugerido antes en esta semana (se reconoce recalculando la sugerencia con el historial hasta la sesión anterior), el tope de la semana para ese ejercicio pasa a ser exactamente esa base hasta el lunes (`topeSemana = máx(⌊referencia × (1 + tope semanal)⌋, base del salto)`, sin multiplicar la base del salto por el tope): ninguna sugerencia la pasa (ni `salto-minimo` ni doble progresión en el resto de la semana), el aviso de REQ-F6-03 usa ese mismo tope (escribir esa carga no avisa, una mayor sí) y `datos.referencia` no cambia. `[SUPUESTO D138]` el reconocimiento usa el contexto de hoy (zonas, modo prudente): si la persona forzó a mano la carga en modo estricto y después sacó la zona, esa carga puede quedar reconocida, pero nunca sube más en la semana.

**Ejercicios sin carga en kg** (paso "reps", bandas, peso corporal, o por segundos) (D25, respondida por Mauro: a): no hay carga; la doble progresión sube el tope del rango +2 reps (o +5 s) cuando todas las series planificadas llegan al tope con el RIR exigido, hasta 15 reps o 60 s, y ahí sugiere una variante más difícil. El freno por dolor congela el rango. Las bajadas (D29, respondida por Mauro: a) bajan el tope del rango en proporción al tramo (−10 % → −1 rep o −3 s; −20 % → −2 reps o −6 s; −30 % → −3 reps o −9 s, redondeando hacia arriba el descuento), nunca por debajo del mínimo original. Los topes en % no aplican porque no hay carga; el paso 8 no se usa.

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

- **Corte** (PAR-34): dolor ≥ 4 o punzante en cualquier serie (calentamiento incluido) → se termina el ejercicio, se pide la zona (1 toque), se propone la alternativa de la ficha para esa zona y el patrón queda sin subidas por sus 2 sesiones siguientes (DES-D3-03, paso 6). La alternativa se vuelve a filtrar contra **todas** las zonas declaradas **más la zona del dolor recién reportada**, el equipo y los bloqueos (`alternativaPara`, DES-F2-02). Si no queda ninguna, se corta el ejercicio sin alternativa y se dice; la sesión sigue con el próximo.
- **Bloqueo** (PAR-35): dolor ≥ 7, o ≥ 4 en el mismo ejercicio en 2 sesiones seguidas → en la **misma transacción** que guarda la serie (al confirmarla, al editarla o al cargar una sesión olvidada) se **agrega**, solo si no existe, una fila en `bloqueos` (D2) con id = id de esa serie, el ejercicio y la fecha de esa primera escritura. Nunca se reescribe: corregir después las reps de esa serie no mueve la fecha ni vuelve a bloquear algo ya desbloqueado. Al abrir, `reconciliarBloqueos` agrega los que falten (dolor ≥ 7, o ≥ 4 en el mismo ejercicio en 2 sesiones seguidas), con la misma regla. Es un hecho: editar o borrar esa serie después **no** desbloquea. Solo lo desbloquea una fila de `confirmaciones` de tipo desbloqueo posterior, con el aviso aceptado (y ahí aplica el −30 % y los topes estrictos 14 días). Un bloqueado sale de la sesión del día y de la rutina sin pedir aceptación (excepción de PAR-57); agregarlo de nuevo a una rutina pasa por ese mismo desbloqueo.
- **Chequeo del día** (PAR-46): con 4 o más en una zona, la sesión del día deja afuera los ejercicios de carga alta para esa zona y suma movilidad suave **filtrada por todas las zonas declaradas**; con 7 o más, propone descansar y, si la persona entrena igual, aplica lo de 4. La sesión adaptada da XP normal.
- **Misiones:** la lista de F8 no tiene misiones que pidan carga, series extra, una segunda sesión ni un ejercicio bloqueado (DES-F8-02).

## DES-D3-05 · Zonas declaradas y modo prudente

Cubre: REQ-F6-08, REQ-F6-09, REQ-F6-11

- `cargaAltaPara(ejercicio, zonas)` lee las etiquetas de la ficha (PAR-43), o las que la persona marcó en un ejercicio propio (REQ-F2-07). Con varias zonas, se toma la regla más estricta.
- El **mismo filtro** se aplica a todo lo que la app propone: plantillas, recomendaciones, calentamiento, sesiones y bloques de movilidad, refuerzo de postura, sesión adaptada del día y alternativas por dolor. Por ejemplo, la cobra activa, el arcoíris y el puente con alcance (carga alta lumbar en F2) nunca salen en la movilidad de alguien con zona lumbar. Lo controla un test de propiedades: para cada combinación de zonas (2⁷ = 128) y equipo, ninguna salida de las funciones que proponen ejercicios (plantilla, calentamiento, movilidad, cierre, sesión adaptada, alternativa, misión) trae un ejercicio de carga alta para una zona declarada ni uno bloqueado.
- Si un ejercicio de carga alta ya está en la rutina, la UI lo marca con su alternativa: la primera de su ficha para las zonas declaradas que carga que pasa el mismo filtro (disponible con el lugar y el equipo de la persona, sin carga alta para ninguna zona declarada y sin bloqueo por dolor) y es del mismo patrón de movimiento, y, si ninguna lo pasa, el primer ejercicio del mismo patrón que lo pasa, en el orden de la biblioteca y nunca el mismo ejercicio (REQ-F2-03, D94); en los dos pasos van primero los que trabajan el mismo músculo principal (la misma elección de `alternativaPara`, DES-F2-02). Si tampoco hay, o es un ejercicio propio, queda marcado sin sugerencia. Confirmar "mantener" lo deja sin volver a preguntar, pero **el modo estricto aplica igual, confirmado o no** (DES-D3-03, paso 4).
- Modo prudente: activo si la última respuesta del cuestionario tiene algún sí y no hay confirmación del visto bueno médico. Pone el modo estricto en todos los ejercicios, la carga inicial mínima (D20) y un aviso en cada sesión.

## DES-D3-06 · Ninguna sugerencia supera los topes

Cubre: REQ-F6-13

Test de propiedades con `fast-check`: 10.000 historiales al azar (cargas, reps, RIR, dolor en series de trabajo y de calentamiento, series sin hacer, cargas confirmadas sobre el tope, pausas, zonas, modo prudente que se prende a mitad de semana, desbloqueos, pasos de 0,25 a 5 kg, personas que cargan en lb y ejercicios por reps o segundos). El oráculo del test **no usa el contexto del motor**: deriva el modo estricto de las etiquetas de la biblioteca, de las zonas y del cuestionario, para que una falla del motor no se esconda en el test. Para cada historial se comprueba:
- carga sugerida ≤ base × (1 + tope por sesión) y ≤ referencia × (1 + tope semanal), en aritmética entera, aun si la base ya pasaba el tope; con la regla `salto-minimo` (paso 7 de DES-D3-03, D108) la cota por sesión es el 10 % y el oráculo exige además modo normal y todas las series planificadas en 15 reps o más con la carga base; con la regla `salto-menos-reps` (D138) no hay cota sobre la carga: el oráculo exige modo normal, todas las series planificadas en 15 reps o más con la carga base, carga = base + paso, base ≤ referencia, `carga × repsMax ≤ base × logrado × 1,05`, `carga ≤ base × 1,5` y `repsMax ≥` el mínimo del rango; y en el resto de la semana después de un salto, ninguna sugerencia pasa la carga de ese salto (el oráculo lo deriva de las series registradas, sin llamar al motor: la primera serie de la semana que supera la referencia, sin confirmación `sobre-tope`, igual a la base previa + paso, con la sesión previa en modo normal, todas sus series planificadas en 15 o más con el RIR exigido, base previa ≤ referencia, ≤ 50 % y tope de reps ≥ el mínimo; solo la primera de la semana);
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

- Planificadas de la semana: igual que Disciplina (DES-D3-02). Semana con 0 planificadas: no cuenta (ni suma ni corta), como una pausa. Hechas: sesiones hechas (reglas comunes).
- Racha: se recorren las semanas cerradas hacia atrás; cumplida suma 1, en pausa no suma ni corta, no cumplida corta. La semana en curso suma solo cuando se cumple.
- `validarPausa`: de 1 a 4 semanas seguidas; con la pausa nueva, ningún tramo de 8 semanas seguidas puede tener más de 4 en pausa (D77; el error dice el primer lunes desde el que se puede declarar); empieza en la semana actual o en una futura, nunca en una pasada; no se superpone con otra pausa; terminar una pausa la termina ya (D97): la semana actual y las que faltaban dejan de estar en pausa, así que la semana actual vuelve a contar para la racha; si la pausa empezó esta semana o todavía no empezó se saca entera, si empezó antes queda hasta la semana pasada, y una que ya pasó no cambia. La semana se mira al confirmar: si cambió desde que la pantalla ofreció terminar o cancelar, no se cambia nada y la pantalla se vuelve a dibujar para que la persona decida de nuevo.
- Ejemplos: 3 planificadas → hacen falta 2; 4 → 3. Semanas cumplida, cumplida, pausa, cumplida → racha 3. Una pausa de 5 semanas o que empieza la semana pasada se rechaza con el motivo.
- Ninguna función devuelve un valor negativo de XP, racha o rango por inactividad (P4); lo controla un test de propiedades sobre `xpTotal`, `racha` y `rangoMostrado`.

## DES-D3-08 · Festejo al subir de nivel o de rango

Cubre: REQ-F7-12

- Después de cada escritura que cambia la XP o un puntaje medido (sesión terminada, misión cumplida, test, cierre de semana), se compara nivel y rangos con `meta.ultimoFestejado` (D2).
- Si subió, el festejo queda pendiente y se muestra al terminar la sesión en curso, o al abrir la pantalla siguiente si no hay sesión; se cierra con 1 toque y actualiza `meta.ultimoFestejado`. Varias subidas juntas van en un solo aviso.
- Si un borrado baja la XP, no hay festejo ni aviso negativo; `ultimoFestejado` no baja, así que volver a subir al mismo nivel no repite el festejo.

## DES-D3-09 · Semana de descarga

Cubre: REQ-F6-17

- `ofrecerDescarga(sesiones, pausas, descargas, ahora): boolean`: cuenta hacia atrás las semanas cerradas seguidas con al menos una sesión de fuerza hecha, desde la última descarga o el inicio; una semana en pausa o sin fuerza corta la cuenta; con 6 (PAR-78) y sin descarga en la semana actual, ofrece.
- La descarga se guarda como la semana (lunes del día lógico) en que se declaró, en el dispositivo y en el respaldo, igual que las pausas; cancelar la saca. Solo la semana actual: no hay descargas futuras ni pasadas.
- `seriesDeDescarga(series) = ⌈series ÷ 2⌉`. La sesión de hoy se arma con la rutina guardada y, si la semana es de descarga, con esas series; la carga sugerida es la que daría `sugerirCarga` sin subir (con las bajadas que correspondan).
- La sesión de fuerza que se empieza en descarga queda marcada (`descarga: true`). Al empezar se vuelve a mirar la semana (hora efectiva) dentro de la transacción: si la previa se armó en descarga y la semana ya no lo es, o al revés, no se empieza y la pantalla la vuelve a armar.
- `sugerirCarga` trata las sesiones marcadas como cualquier otra: dan la base (D30) con su carga real, los días sin entrenar (PAR-37), la referencia del tope semanal (PAR-33, D28) y entran en las bajadas por pausa, mala sesión y desbloqueo y en el dolor (DES-D3-04). Así una bajada aplicada al empezar la descarga (o la carga que la persona bajó a mano) se aplica una sola vez y la semana siguiente parte de ahí. Dos excepciones, por la marca de cada sesión: una marcada nunca cumple la suba (PAR-30), aunque haya hecho todas las reps, y nunca es mala sesión (PAR-36). Para buscar las dos malas seguidas (`dosMalasEn`) se saltean las marcadas, solo si la última sesión del ejercicio es normal: mala, descarga, mala baja; si la última es marcada no hay bajada por mala sesión, porque la de las dos malas de antes ya se aplicó al empezar la descarga y su carga ya viene bajada (D121). Vale igual para la reconstrucción de la referencia semanal (D28), con las sesiones anteriores al lunes. No sube mientras la sesión en curso está marcada ni con la semana actual en descarga, tampoco en el resumen al terminar. Importar valida la marca (solo en fuerza) y descarta, sin rechazar el archivo, las descargas de semanas posteriores a la de la referencia.
- Empezar: si en la semana ya hay una sesión de fuerza (`hayFuerzaEnSemana`, la misma condición que impide cancelar), el botón abre una confirmación en la tarjeta (`role="alertdialog"`, el foco va a "No, seguir sin descarga", que va primero (DES-D4-50, Mauro 2026-12-10), y al cerrar vuelve a "Empezar la semana de descarga"; Escape cierra) que dice que esa semana ya no se va a poder cancelar; sin sesión de fuerza, empieza con un toque (D121).
- Racha, Disciplina, XP y misiones cuentan la semana como una normal (`[SUPUESTO]` PAR-78).

## Decisiones para Mauro

Salieron de la segunda revisión crítica. El texto de arriba ya usa la opción recomendada (la a) y la marca como pendiente.

| ID | Pregunta | Opciones | Estado |
|---|---|---|---|
| D28 | La semana en que volvés de una pausa, ¿contra qué se mide el tope semanal (10 %)? | a) Contra la carga bajada (70 kg si bajó de 100), así la semana de regreso también queda limitada · b) Contra la carga de antes de la pausa (100); solo limita el 5 % por sesión | **Respondida (2026-12-02): a)** |
| D29 | Ejercicios sin kg (peso corporal, bandas, segundos): ¿cuánto baja el rango después de una pausa o un desbloqueo? | a) Proporcional al tramo: −1, −2 o −3 reps (−3, −6 o −9 s) · b) Siempre −2 reps o −5 s · c) Volver al mínimo del rango | **Respondida (2026-12-02): a)** |
| D30 | ¿Cuál es la carga base para la próxima sesión? | a) La más baja de las series de trabajo planificadas (una serie suelta más pesada no cuenta) · b) La más repetida · c) La más alta (como estaba) | **Respondida (2026-12-02): a)** |
| D31 | ¿Qué es una "sesión hecha" para XP, Disciplina, racha y semana cumplida? | a) Sesión de fuerza con al menos una serie de trabajo, o cortada por dolor; las semanas sin sesiones planificadas no cuentan · b) Cualquier sesión con algo hecho, movilidad incluida | **Respondida (2026-12-02): a)** |
| D32 | Borrar una sesión, ¿resta solo su XP o también la de las misiones y la semana que cumplía? (PAR-11 dice "exactamente la XP de ese registro") | a) También las misiones y la semana que dependían de ella; PAR-11, REQ-F5-08, REQ-F7-04 y REQ-F8-03 se enmiendan · b) Solo la suya, y las misiones ya ganadas quedan | **Respondida (2026-12-02): a)** |
| D33 | Si hacés una sesión vacía o de 1 serie a la mañana y la real a la tarde, ¿cuál da los 100 XP? (PAR-07) | a) La que más XP da del día (empate: la primera) · b) La primera hecha (con al menos una serie de trabajo) | **Respondida (2026-12-02): a)** |
| D34 | Tu propio archivo trae series viejas que la app ya marcó fuera de rango. Con D27 se rechazaría entero. | a) Se validan contra los rangos de la versión con que se exportó y entran marcadas · b) Se rechaza igual | **Respondida (2026-12-02): a)** |
| D35 | Exportar: el aviso de datos de salud es un toque más que los 3 de REQ-F9-01 y de P2. | a) Acceso a exportar en el menú principal (menú → Exportar → aviso = 3 toques), sin tocar P2 ni el REQ · b) Enmendar P2 y REQ-F9-01 a "3 toques hasta el aviso" | **Respondida (2026-12-02): a)** |
| D36 | ¿Cuánto sube la carga cuando sube? (PAR-31: 2,5 kg piernas, 1,25 kg torso, o el menor salto del equipo) | a) El paso del equipo, como dice REQ-F6-01 (con mancuernas de 2 en 2 kg, sube 2 kg) · b) El menor múltiplo del paso que llegue a PAR-31 (con mancuernas de 2 en 2, piernas suben 4 kg) | **Respondida (2026-12-02): a)** |
| D37 | Enmiendas de texto para que los REQ digan lo que ya se decidió: REQ-F4-02 (si los bloqueos vacían un hueco, se saltea con el aviso de REQ-F4-06), REQ-F6-01 (sube con todas las series planificadas hechas con la carga base), PAR-29 (mín(hechas, planificadas) por semana), REQ-F7-03 (la misión semanal va aparte del tope, D26) | a) Sí, se enmiendan · b) No, se revisa el diseño | **Respondida (2026-12-02): a)** |
| D38 | Si te duele una zona que no declaraste (por ejemplo, rodilla 8), ¿qué hace la app después? | a) Te propone declararla (1 toque) y, mientras, aplica el modo estricto a los ejercicios de carga alta para esa zona por 14 días · b) Solo te propone declararla · c) Nada más que el corte y el bloqueo | **Respondida (2026-12-02): a)** |
| D39 | Cuando cambia el texto del aviso de salud, ¿podés exportar o borrar tus datos sin aceptarlo? (P2 dice "en cualquier momento") | a) Sí: la pantalla del aviso trae "Exportar mis datos" y "Borrar todo"; se enmienda REQ-F1-01 · b) No, primero hay que aceptar | **Respondida (2026-12-02): a)** |
| D40 | ¿Dónde se pide el peso corporal? Sin peso, Fuerza queda "sin medir". | a) En el perfil, opcional (30 a 250 kg), y se actualiza en el test · b) Al registrar el primer ejercicio base · c) Solo en el test de marcas, como está | **Respondida (2026-12-02): a)** |
| D41 | Textos de misión que nombran una zona (M02, M14) y la lista con dolor 7 o más. | a) Eligen la zona más baja del test que no esté declarada ni haya dolido hoy; con chequeo de 7 o más, las 3 son "Respirá lento", "Revisá tu postura" y "Descansá hoy" (sin caminar) · b) Como están | **Respondida (2026-12-02): a)** |

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Ejemplos calculados con el prototipo del motor.
- [x] Orden de prioridad de F6 explícito.
- [x] D19 respondida por Mauro: a).
- [x] Revisión de dos verificadores críticos: fallas corregidas en 0.3.0.
- [x] D26 respondida: a).
- [x] D24 respondida: a).
- [x] D25 respondida: a).
- [x] Segunda revisión crítica: fallas corregidas en 0.4.0.
- [x] Tercera revisión crítica: fallas de diseño corregidas en 0.5.0.
- [x] D28 a D41 y OK de Mauro.
