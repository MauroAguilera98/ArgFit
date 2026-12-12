---
version: 0.11.1
---

# D2 · Datos, persistencia y migraciones (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Es código crítico (`CLAUDE.md`): persistencia local, migraciones y datos de salud. Deriva de `specs/01-alcance.md` 0.6.0 (P2, P3, PAR-40, PAR-55, PAR-67) y de F1, F4, F5, F8 y F9.

Changelog: 0.11.1 (2026-12-12) D140, revisión crítica: al importar, `porLado` se queda solo con `izq` y `der` y se limpia en una serie de un ejercicio que no es unilateral (DES-F5-08). 0.11.0 (2026-12-12) D140: `series` suma el campo opcional `porLado` (reps de cada lado de un ejercicio unilateral, REQ-F5-27, DES-F5-08), sin índice ni migración; con él, `reps` es el lado con menos; la importación lo valida y las copias sin él siguen entrando. 0.10.0 (2026-12-12) Pedido de Mauro (2026-12-12, auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"): DES-D2-02, la UI ya no espera la transacción para mostrar una serie sin dolor ni tope (vuelve atrás si falla), y la transacción de una serie lee por índice solo lo que la regla necesita (TASK-F5-22). 0.9.0 (2026-12-10) `aptitud` suma el campo opcional `sinEmbarazo` (DES-F1-09), sin índice ni migración. 0.8.0 (2026-12-09) D130: `versionesRutina` suma el campo opcional `refuerzoPostura` (REQ-F4-36), sin migración; la importación lo valida. 0.7.1 (2026-12-08) Revisión crítica de D123: DES-D2-09 suma tabulación y retorno de carro y bloquea cancelar durante la entrega. 0.7.0 (2026-12-08) D123: DES-D2-09, planilla de series (REQ-F9-13). 0.6.1 (2026-12-08) DES-D2-08: la idempotencia de la migración 2 es sobre su propia salida (revisión crítica). 0.6.0 (2026-12-08) D113 a D115: DES-D2-08, esquema versión 2 con la primera migración (separa codo y muñeca en las listas guardadas y suma condiciones y horario al perfil). 0.5.12 (2026-12-07) D109: el perfil suma la preferencia opcional de series de aproximación; al importar se valida (DES-F1-05). 0.5.11 (2026-12-07) D96 (Mauro: "validalo"): al importar, el chequeo de zonas de un día de descanso tiene que ser el que la app guarda; si no, se rechaza el archivo entero. 0.5.10 (2026-12-07) D95 (Mauro, opción a: rechazar el respaldo): al importar, las zonas de dolor de las series, del chequeo de cada sesión y de las confirmaciones tienen que ser las que la app escribe; si no, se rechaza el archivo entero. 0.5.9 (2026-12-07) D93 (Mauro, opción a): en el archivo exportado `meta.maxAhora` nunca queda por debajo del último hecho que trae, para que un respaldo hecho después de "Mi reloj estaba mal" se pueda importar. 0.5.8 (2026-12-07) D92 (Mauro: "valida esas zonas"): al importar, las zonas de carga alta de cada ejercicio propio tienen que ser las que la app guarda (solo "ninguna", o zonas de la biblioteca, nunca vacías); si no, se rechaza el archivo entero. 0.5.7 (2026-12-07) D91 (Mauro: validar las zonas y el resto del perfil con el mismo criterio): al importar, objetivo, lugar, sexo, equipo y zonas sensibles tienen que ser valores que la app escribe, y una pregunta respondida no puede venir vacía ni sin la fila del perfil; si no, se rechaza el archivo entero. 0.5.6 (2026-12-07) D90 (Mauro, opción a): al importar, un nivel de experiencia que la app no escribe rechaza el archivo entero, como cualquier valor fuera de rango (D27). 0.5.5 (2026-12-07) D78 (Mauro, opción a): al importar solo se exige la rutina de la versión del plan vigente; las versiones de rutinas eliminadas pueden quedar sueltas (REQ-F4-25). 0.5.4 (2026-12-07) D70 (Mauro: techo de 10 años): el `maxAhora` del archivo no cuenta más allá de 10 años de la hora del dispositivo. 0.5.3 (2026-12-07) D70 (Mauro: sí): al importar, la fecha de cada hecho se compara con lo más tarde entre la hora del dispositivo y el `maxAhora` del propio archivo, así un respaldo hecho con el reloj adelantado se puede importar. 0.5.2 (2026-12-07) [SUPUESTO] DES-D2-04: al importar también se exigen las referencias plan → versión de rutina y versión → rutina (ya en el código; Mauro lo revisa después). 0.5.1 (2026-12-03) D61: `plan` suma `diasMovilidad` opcional (días 1 a 7 sin repetir; sin el campo valen los propuestos). Sin migración: es un campo opcional. 0.5.0 (2026-12-02) Mauro: lb a kg se redondea a la centésima más cercana, como pide TST-F1-023 (antes, hacia abajo). 0.4.2 (2026-12-02) [AUTO] DES-D2-07 alineado con DES-D3-01: `maxAhora` sube solo con hechos. 0.4.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.4.0 (2026-12-02) Tercera revisión crítica: tablas exactas de la transacción de la serie; candado alrededor de la transacción y chequeo distinto para editar o cargar después; `generacion` en toda escritura y al importar; ids generados al abrir cada formulario; bloqueo que solo se agrega; serie con dolor guardada antes de preguntar la zona; carga mínima acotada; paso en lb. 0.3.0 (2026-12-02) Correcciones de la segunda revisión crítica: bloqueo, confirmaciones y puntajes en la misma transacción que la serie, con id determinista; id de serie con el ejercicio; bloqueo también al editar o cargar una sesión olvidada; `meta.maxAhora` y `meta.generacion`; pestañas congeladas; exportar todas las tablas; importar sin exigir que el bloqueo apunte a una serie; puntajes medidos por día reconstruibles; rango subido guardado en la foto del plan; carga mínima del equipo; parseo de números y unidades en lb sin deriva; sesión olvidada que no se cierra sola; `meta.logrosAvisados` y `meta.retestDescartado` para el lote 3. 0.2.0 (2026-12-02) Correcciones de la revisión de dos verificadores críticos: tablas `bloqueos`, `puntajesMedidos` y `misionesDia`; marcas de hecho; campos de ejercicios propios; id determinista de series; sesión vacía que se cierra sola; borrar sesión con sus series; series con el día de su sesión; sesión olvidada; importar y borrar con otras pestañas abiertas; validar, migrar y volver a validar; test del upgrade real; unidades en lb; D27 respondida (a: rechazar el archivo entero). 0.1.1 (2026-12-02) OK de Mauro (lote 1, PR #7). 0.1.0 (2026-12-02) primer borrador.

## DES-D2-01 · Esquema de IndexedDB, versión 1

Cubre: REQ-F9-01, REQ-F1-06, REQ-F4-07, REQ-F2-09, REQ-F5-27

Base `argfit`, versión de esquema 1. Todos los ids son UUID generados en el dispositivo, salvo donde se indica. Las cargas se guardan en kg (PAR-40); las fechas, como **día lógico** `AAAA-MM-DD` calculado al momento de escribir (PAR-55) más el instante exacto en milisegundos.

| Tabla | Clave e índices | Qué guarda | Dato de salud |
|---|---|---|---|
| `meta` | `clave` | `esquema`, `maxAhora` (el instante más alto de un hecho escrito, DES-D3-01), `generacion` (sube al importar o borrar todo, DES-D2-03), `ultimaExportacion`, `recordatorioExportarHasta`, `persistencia` (concedida o no), `inicio` (paso del inicio a mitad, REQ-F1-06), `ultimoFestejado` (nivel y rangos ya festejados, DES-D3-08), `logrosAvisados` (DES-F11-01), `retestDescartado` (semana en que se descartó la sugerencia, DES-F3-03) | no |
| `perfil` | `id` (siempre `"yo"`) | aviso aceptado (versión, fecha), edad, objetivo, experiencia, lugar, equipo, días y minutos, trabajo sentado, zonas sensibles, condiciones (REQ-F1-18), horario de entrenamiento (REQ-F1-19), sexo, unidades, series de aproximación (sí o no, opcional: si falta vale no, D109) | **sí** |
| `aptitud` | `id`, `fecha` | cada vez que se responde el cuestionario: 7 respuestas, fecha y si confirmó el visto bueno médico (REQ-F1-03, 04); opcional `sinEmbarazo: true` si la pregunta de embarazo no se mostró (DES-F1-09) | **sí** |
| `confirmaciones` | `id`, `[tipo+ejercicioId]` (no único), `fecha` obligatoria | decisiones de la persona que cambian reglas: mantener un ejercicio de carga alta (REQ-F6-08), desbloquear (REQ-F6-05), registrar sobre el tope semanal (REQ-F6-03), sacar una zona (REQ-F1-07). Todas llevan campo `zona` cuando la decisión es por una zona (mantener y sacar zona). La de sobre-tope tiene id determinista `serieId:sobre-tope` y se escribe en la transacción de la serie. Puede haber varias del mismo tipo y ejercicio (bloquear, desbloquear, volver a bloquear); vale la más reciente | **sí** |
| `bloqueos` | `id` = id de la serie que lo causó (determinista), `ejercicioId`, `fecha` | bloqueo por dolor (PAR-35), **agregado solo si no existe** en la misma transacción que la serie que lo causó (al confirmarla, al editarla o al cargar una sesión olvidada); `fecha` = instante de la primera escritura, nunca se reescribe. Editar o borrar la serie no lo borra (DES-D3-04); el id es solo un rastro, no una referencia que se exija | **sí** |
| `ejerciciosPropios` | `id` | ejercicios creados por la persona (REQ-F2-07): nombre, tipo, patrón o zona, equipo, si va por reps o por segundos, paso, **zonas de carga alta** que marcó la persona. Los de la biblioteca no se guardan: vienen en el bundle con id estable | **sí** (zonas) |
| `ajustesEjercicio` | `ejercicioId` | paso del equipo editado (REQ-F2-06) y carga mínima del equipo (por defecto la de la ficha según el equipo: barra 20 kg, mancuerna o máquina = 1 paso; editable de 0 a 25 kg; la carga inicial prudente usa la menor entre la editada y la de la ficha) `[SUPUESTO]`. Quien usa lb ve y edita el paso en lb (de 0,5 a 10 lb); se guarda convertido a kg | no |
| `rutinas` | `id` | nombre y origen (plantilla o propia) | no |
| `versionesRutina` | `id`, `rutinaId` | foto completa de los días y ejercicios (series, rango, descanso) al guardar cada cambio, y si la rutina suma el refuerzo de postura (`refuerzoPostura`, sí o no, opcional: si falta vale la regla de REQ-F4-05; D130, sin migración); nunca se edita, se crea otra | no |
| `plan` | `id`, `desde` | qué versión de rutina y qué días de la semana rigen desde cada instante (historial de cambios de plan); movimientos de sesión dentro de la semana (REQ-F4-10); días de movilidad y postura elegidos, opcional (REQ-F4-11, D61) | no |
| `sesiones` | `id`, `diaLogico`, `estado`, `[tipo+diaLogico]` | tipo (fuerza, movilidad, postura), inicio, fin, `creadaEn`, estado (en curso, completa, incompleta), versión de rutina y día, **foto del plan** (ejercicios, series planificadas y el rango vigente de cada uno, que incluye el +2 de la doble progresión, REQ-F6-02; si la sesión se adaptó por el chequeo del día, la foto es la adaptada, REQ-F6-10), **marcas de hecho** por ejercicio de movilidad o postura y del calentamiento y el cierre (REQ-F5-11, REQ-F7-02), chequeo de zonas del día (REQ-F6-10), si se cerró sola (REQ-F5-04), si se cargó después (REQ-F5-14) | **sí** (dolor) |
| `series` | `id` = `sesionId:posición del ejercicio:ejercicioId:número de serie` (determinista), `sesionId`, `[ejercicioId+diaLogico]` | ejercicio, carga (en centésimas de kg) y la carga tal como se escribió (`cargaIngresada`, `unidad`), reps o segundos, reps de cada lado (`porLado`, opcional: solo en un ejercicio unilateral, la importación lo limpia en los demás; con él, las reps son las del lado con menos, D140), RIR, calentamiento sí o no, dolor, punzante, zona del dolor, instante de confirmación. El `diaLogico` es **el de su sesión**, aunque la serie se confirme pasadas las 04:00 | **sí** (dolor) |
| `tests` | `id`, `[tipo+fecha]` | movilidad, postura, resistencia o marcas de fuerza; valores por ítem, completo o a mitad, peso corporal | **sí** |
| `misionesDia` | `diaLogico` | las 3 misiones del día, guardadas la primera vez que se abre la app ese día (DES-F8-02). Una vez guardadas no se recalculan, así un test o un cambio de perfil posterior no cambia misiones ya cumplidas | no |
| `misiones` | `id` = `diaLogico:misionId` (determinista) | misiones marcadas como cumplidas a mano (caminar, respirar), con `hechaEn`. Las que se cumplen solas se derivan de los registros | no |
| `puntajesMedidos` | `id` = `atributo:diaLogico`, `[atributo+fecha]` | el puntaje de un atributo en cada día con una medida real (test, sesión con ejercicios base, o cierre de semana para Disciplina), haya cambiado o no, con los datos que usó; si hay varias medidas ese día, el máximo. Se reescribe en la misma transacción que crea, edita o borra la medida de ese día. De acá sale el rango mejor alcanzado (DES-D3-02) | **sí** |
| `pausas` | `id`, `semanaDesde` | semana de inicio y de fin, motivo, si terminó antes (REQ-F8-06) | **sí** (motivo) |

No hay tablas de XP, nivel, racha ni logros: se calculan (D1, DES-D1-03). Los bloqueos, los puntajes medidos y las misiones del día sí se guardan, porque son hechos de ese momento: recalcularlos con datos posteriores cambiaría el pasado (P4).

**Unidades y números.** Todo se guarda en kg, en centésimas (enteros). En kg se carga en pasos de 0,25 (PAR-40). En lb `[SUPUESTO]`, se carga en pasos de 0,5 lb y se convierte a centésimas de kg redondeando a la centésima más cercana (100 lb = 45,36 kg, TST-F1-023; decidido por Mauro el 2026-12-02); la serie guarda también lo escrito (`cargaIngresada`, `unidad`) y se muestra tal cual, sin volver a convertir. Las sugerencias para quien usa lb se calculan sobre los valores en lb (paso del equipo en lb), así no derivan hacia abajo de sesión en sesión, y los topes se comparan en centésimas de kg. **Parseo** (`validacion.ts`): acepta coma o punto decimal ("82,5" y "82.5"), rechaza vacío, NaN, Infinity, notación con exponente, signos y separadores de miles; los casos van en TST-F5-004.

`[SUPUESTO: el perfil guarda solo el valor actual; las reglas que dependen del pasado usan las fotos y fechas de las tablas de hechos. Si hiciera falta historial del perfil, entra con una migración.]`

## DES-D2-02 · Guardar sin perder ni duplicar

Cubre: REQ-F5-03, REQ-F5-05, REQ-F5-13, REQ-F5-04, REQ-F5-14

- **Una serie = una transacción** `rw` sobre `series`, `sesiones`, `bloqueos`, `confirmaciones`, `puntajesMedidos` y `meta`, y de lectura sobre `perfil`, `tests` y `aptitud` (para el puntaje de Fuerza): la serie, el bloqueo que cause (DES-D3-04), la confirmación de sobre-tope, los puntajes medidos de ese día en adelante y `meta.maxAhora` se escriben juntos o no se escribe nada. Lo mismo al editar una serie y al cargar una sesión olvidada. Todas las escrituras de la app pasan por un solo `escribir(tablas, fn)` de `data/` que agrega `meta` y el chequeo de `generacion`. Objetivo: ≤ 1 s (medido en e2e; en la práctica, decenas de ms). La UI muestra hecha una serie sin dolor de 4 o más, sin punzante y sin pasar el tope semanal antes de que la transacción resuelva, y la saca si falla (DES-F5-01, REQ-F5-13); con dolor, punzante o sobre el tope, la muestra solo cuando resuelve. Como el id es determinista, reintentar escribe la misma fila. **Lecturas de la transacción** (TASK-F5-22): la reacción al dolor lee nada si la serie no corta (`hayCorteDolor` falso da la reacción nula); si corta, lee por índice las series del ejercicio (`[ejercicioId+diaLogico]`), solo las sesiones de esas series (`bulkGet`), los bloqueos (los necesita la alternativa) y solo las confirmaciones de desbloqueo (`[tipo+ejercicioId]`). Los puntajes medidos existentes se leen por rango de clave (`atributo:día`) desde el día que se reescribe; las sesiones y series, como ya hacía DES-D3-02, por la ventana de días.
- **Id determinista:** el id de una serie es `sesionId:posición:ejercicioId:número` (las series extra siguen numerando). La alternativa por dolor ocupa la misma posición con otro `ejercicioId`, así no pisa las series del ejercicio cortado. El bloqueo usa el id de su serie. Confirmar hace `put` con ese id: cinco toques en 300 ms, o dos pestañas confirmando la misma serie, escriben la misma fila. 0 duplicados aunque falle el botón deshabilitado.
- **Antes de escribir:** registrar una serie nueva en la sesión en curso pide el candado (DES-D2-03), que envuelve a la transacción (`navigator.locks.request` → transacción → soltar), y dentro de la transacción se verifica que la sesión sigue en curso. Editar una serie de una sesión cerrada o cargar una sesión olvidada no pide el candado y verifica que la sesión existe. **Toda** escritura verifica dentro de la transacción que `meta.generacion` es la que la pestaña leyó al abrir; si algo no coincide, no se guarda nada y se pide recargar.
- **Dolor alto:** la serie con dolor ≥ 4 o punzante se guarda al confirmar, con su bloqueo si toca y con la zona en blanco; después la UI pregunta la zona y la agrega con otra escritura. Cerrar la app en la pregunta no pierde el dolor ni el bloqueo.
- **Ids de formularios:** `tests`, `aptitud`, `ejerciciosPropios`, `pausas` y `rutinas` reciben su id al abrir el formulario, no al tocar "Guardar": un doble toque escribe la misma fila.
- **Reconciliar al abrir:** `reconciliarBloqueos` (DES-D3-04) agrega los bloqueos que falten con el id de su serie. Es idempotente y nunca reescribe uno existente.
- **Sesión `cargando después` sin guardar:** si quedó abierta (se cerró la app a mitad), al abrir se ofrece retomarla o descartarla; no se cierra sola ni se pierde en silencio.
- **Empezar sesión:** una transacción que primero busca una sesión `en curso`; si existe, la devuelve en vez de crear otra (REQ-F5-05).
- **Sin espacio o base cerrada** (`QuotaExceededError`, base bloqueada, o base cerrada por una actualización desde otra pestaña): la transacción se aborta entera, la serie queda en pantalla con sus valores y la app muestra el aviso con acceso a exportar (REQ-F5-13).
- **Sesión abandonada:** al abrir y al tocar "empezar", si hay una sesión en curso y pasaron más de 12 h desde `máx(inicio, última serie)`, se cierra como incompleta en una transacción, con `fin` = ese mismo instante, y se avisa (REQ-F5-04). Una sesión empezada sin series también se cierra así.
- **Sesión olvidada** (REQ-F5-14): el día lógico y el inicio salen de la fecha elegida (inicio a las 12:00 locales de ese día `[SUPUESTO]`), `creadaEn` guarda cuándo se cargó, y se marca como cargada después. Se crea con estado propio (`cargando después`), al que no le aplica la regla de 12 h; al guardarla queda completa o incompleta con `fin` = inicio + la duración que escriba la persona (60 min si no la escribe `[SUPUESTO]`). Para las reglas cuenta en su día, ordenada por (día lógico, inicio, id).
- **Borrar** una serie es borrar su fila; borrar una sesión borra la sesión **y todas sus series en una sola transacción** (con confirmación en la UI). Nunca quedan series huérfanas: lo controla un test de propiedad. La XP se recalcula (DES-D3-01) y en la misma transacción se reescribe el puntaje medido de ese día (DES-D3-02). Borrar una serie no borra un bloqueo (DES-D3-04).

## DES-D2-03 · Dos pestañas

Cubre: REQ-F5-07

- La pestaña que registra toma el candado `argfit-sesion` con Web Locks (`navigator.locks.request(…, { ifAvailable: true })`) mientras haya una sesión en curso.
- Otra pestaña que no consigue el candado muestra la sesión en solo lectura (los cambios le llegan solos por `useLiveQuery`) con el botón "Seguir en esta pestaña": manda un mensaje por `BroadcastChannel`, la dueña suelta el candado y la nueva lo toma.
- Sin Web Locks (navegadores viejos), se usa `BroadcastChannel` con latido cada 2 s `[SUPUESTO]`.
- Como cada serie tiene id fijo y se escribe con `put`, aun una escritura cruzada no duplica.
- **Pestaña congelada:** una pestaña que el navegador suspendió y vuelve después de que otra importó, borró todo o terminó la sesión no puede escribir: la verificación de DES-D2-02 (sesión en curso y `meta.generacion`) aborta la transacción y la pestaña pide recargar. Lo prueba un e2e con dos contextos.

## DES-D2-04 · Formato del archivo exportado

Cubre: REQ-F9-01, REQ-F9-02, REQ-F9-03, REQ-F9-11

- Nombre: `argfit-datos-e1-AAAA-MM-DD.json` (`e1` = esquema 1).
- Contenido (JSON, UTF-8, documentado en `docs/formato-datos.md`):

```json
{
  "formato": "argfit",
  "esquema": 1,
  "exportadoEn": "2026-12-02T15:30:00.000Z",
  "versionApp": "0.1.0",
  "datos": { "meta": [], "perfil": [], "aptitud": [], "confirmaciones": [], "bloqueos": [], "ejerciciosPropios": [], "ajustesEjercicio": [], "rutinas": [], "versionesRutina": [], "plan": [], "sesiones": [], "series": [], "tests": [], "misionesDia": [], "misiones": [], "puntajesMedidos": [], "pausas": [] },
  "calculado": { "xp": 0, "nivel": 1, "atributos": {}, "logros": [] }
}
```

- `datos` lleva **todas** las tablas del esquema (`meta` sin `persistencia`, que es del dispositivo). El test de ida y vuelta recorre `db.tables`, no una lista escrita a mano: una tabla nueva que no se exporta hace fallar la CI.
- `calculado` es informativo (para leer el archivo a mano); al importar se ignora y se recalcula.
- **Exportar** (D35, respondida por Mauro: a): "Exportar" está en el menú principal: menú → Exportar → aviso de datos de salud = 3 toques desde cualquier pantalla principal (P2, REQ-F9-01). También en Mis datos. Una transacción de lectura sobre todas las tablas (foto consistente), `JSON.stringify`, descarga o `navigator.share`. Con 5.000 series el archivo pesa ≈ 1,5 MB y se arma en < 1 s; el límite es 3 s. Antes, el aviso de que contiene datos de salud. `meta.ultimaExportacion` se escribe solo cuando la descarga arranca o el share se resuelve con éxito, no si la persona cancela. En el archivo, también en el respaldo de una migración fallida (REQ-F9-06), `meta.maxAhora` es el más alto entre el guardado y los instantes de los hechos que trae (D93): después de "Mi reloj estaba mal" (DES-D3-01) la app guarda una hora de referencia más baja que sus registros de fecha futura, y sin esto importar rechazaría el respaldo (D70). Lo informativo (`calculado`) se arma con la hora de referencia de la app. Al importar ese respaldo, `maxAhora` vuelve a quedar en el último hecho y la corrección se ofrece de nuevo.
- **Importar:** (1) leer y parsear; (2) validar con el esquema **del archivo**: `formato`, `esquema` ≤ al de la app, tipos de cada fila; (3) migrar el objeto en memoria hasta el esquema actual (DES-D2-05); (4) validar de nuevo con el esquema actual: ids únicos por tabla, referencias (series → sesiones; `[SUPUESTO: a revisar con Mauro]` plan → versión de rutina y, para la versión del plan vigente, versión de rutina → rutina (D78, Mauro: una versión de una rutina eliminada puede quedar sin rutina, porque las sesiones guardan su foto); el id de serie de un bloqueo no se exige, porque borrar la serie no borra el bloqueo), como máximo una sesión en curso, rangos de PAR-40 y de cada tabla (paso del equipo de 0,25 a 5 kg, REQ-F2-06; las respuestas del perfil son solo las que la app escribe: nivel de experiencia, objetivo, lugar, sexo, equipo de casa y zonas sensibles con los valores del cuestionario (DES-F1-02), o vacías si el perfil está a medio armar; una pregunta que figura como respondida en `meta.inicio` no puede traer vacío su objetivo, nivel, lugar o zonas, ni venir sin la fila del perfil; "ninguna" no va mezclada con otra zona, D90 y D91; y las zonas de carga alta de un ejercicio propio son solo "ninguna" o zonas de la biblioteca, nunca vacías ni mezcladas, D92; y las zonas de dolor son las que la app escribe: en una serie, una zona de la biblioteca, "otra" o ninguna; en el chequeo de una sesión, `zona:dolor` con una zona de la biblioteca, un dolor entero de 0 a 10 y cada zona una sola vez; en una confirmación del calentamiento (aceptado o rechazado), las zonas de movilidad del test unidas con `|`, sin repetir y nunca vacías; en cualquier otra confirmación, una zona de la biblioteca o ninguna, D95; y el chequeo de zonas de un día de descanso trae un día válido y, por cada zona de la biblioteca, un dolor entero de 0 a 10, D96), y ningún hecho (serie, sesión, test, misión) más de 1 día después de la referencia, que es lo más tarde entre la hora del dispositivo y el `maxAhora` del propio archivo (D70, respondida por Mauro: sí; un respaldo hecho con el reloj adelantado se puede importar; la contra aceptada es que un archivo editado a mano puede traer fechas infladas; por eso la referencia tiene un techo de 10 años sobre la hora del dispositivo, elegido por Mauro); (5) confirmación "reemplaza todos tus datos", que avisa si hay una sesión en curso; (6) cerrar las otras pestañas (abajo); (7) **una** transacción que vacía y carga todas las tablas, `meta` incluida (salvo `persistencia`, que es del dispositivo), con `ultimaExportacion` = ahora, `generacion` = máx(actual, archivo) + 1 y `maxAhora` = máx(actual, archivo). Si cualquier paso falla, no se tocó nada. Valores fuera de rango (D27, respondida por Mauro: a): se rechaza el archivo entero diciendo qué dato y dónde; no se importa nada. Qué pasa con las series viejas que la propia app ya marcó para revisión lo decide D34 (en D3); hasta entonces, se valida contra los rangos de la versión del archivo (D34, respondida por Mauro: a). Exportar e importar da los mismos datos: lo prueba un test de ida y vuelta.
- **Otras pestañas al importar o borrar:** antes de tocar la base, la pestaña que importa o borra manda `cerrar` por `BroadcastChannel`; las demás cierran su conexión con `autoOpen` apagado (así no pueden recrear la base con una escritura tardía) y muestran "Tus datos cambiaron en otra pestaña: recargá". Si alguna no responde y la operación queda `blocked`, la app lo dice y pide cerrar esa pestaña; no sigue a medias.
- **Marcado para revisión** (REQ-F6-16): con D27, un archivo importado nunca trae datos fuera de rango. La marca queda como red de seguridad para datos que ya estaban en la base (por ejemplo, si una versión nueva de la app achica un rango): `fueraDeRango(serie)` se calcula al leer, no se guarda; esas series se muestran con una marca en el historial y el motor las ignora para calcular cargas (DES-D3-03).
- **Borrar todo** (REQ-F9-03): primero ofrece exportar; después un aviso y escribir la palabra "BORRAR". Cierra las otras pestañas (arriba), `db.delete()`, borra `localStorage` y `sessionStorage`, y recarga en el aviso de salud. El service worker no tiene datos personales, así que no se desregistra. Tests: después de borrar, abrir la base da 0 filas en todas las tablas, aun con otra pestaña que tenía una sesión en curso; y `Cache Storage` solo tiene las entradas del precache.

## DES-D2-05 · Migraciones

Cubre: REQ-F9-06, REQ-F9-02

- Cada versión nueva del esquema trae una **migración pura** `migrarAeN(datos de N−1) → datos de N` en `src/data/migraciones/`, sobre la misma forma que el archivo exportado. Es una función sin Dexie, testeable con fixtures.
- Dexie declara `db.version(N).stores(…).upgrade(tx => …)`: el upgrade lee las tablas, aplica `migrarAeN` y escribe. IndexedDB corre todos los upgrades dentro de **una** transacción `versionchange`: si algo falla, se aborta entera y la base queda en la versión anterior, intacta.
- **Desde cualquier versión vieja:** Dexie encadena los upgrades (1 → 2 → … → N). La importación usa las mismas funciones en cadena.
- **Si la migración falla:** la app abre la base en modo dinámico (sin declarar versiones, solo lectura) para ofrecer exportar los datos tal como estaban, y muestra el aviso (REQ-F9-06).
- **Test del upgrade real:** con `fake-indexeddb`, se abre una base en la versión N−1, se carga su fixture, se abre con la versión actual y se comparan conteos y valores. Otro test fuerza un error a mitad del upgrade y comprueba que la base queda en N−1 con todos sus datos.
- **Fixtures obligatorios:** por cada versión hay un archivo `src/data/migraciones/fixtures/e<N>.json` con un año de datos generados. El test migra cada fixture hasta el esquema actual y compara conteos (0 pérdidas, 0 duplicados) y algunos valores. Agregar una versión sin su fixture hace fallar la CI.
- Otra pestaña abierta con la versión vieja recibe `versionchange`, cierra la base y pide recargar.

## DES-D2-08 · Esquema versión 2: codo y muñeca separadas y campos nuevos del perfil

Cubre: REQ-F1-17, REQ-F1-18, REQ-F1-19, REQ-F9-06

Primera migración (DES-D2-05). No cambian tablas, claves ni índices: `db.version(2)` declara el mismo esquema y corre `migrarAe2`, pura, que:

- En `perfil.zonasSensibles`, en `ejerciciosPropios.zonasCargaAlta`, en el chequeo de zonas de cada sesión (`sesiones.chequeoZonas`) y en el chequeo de un día de descanso (`meta.chequeoDescanso`), reemplaza `"codo y muñeca"` por `"codo"` y `"muñeca"` en el mismo lugar, sin repetir; en los chequeos, las dos zonas llevan el valor de dolor que tenía la combinada.
- Deja como están `series.zonaDolor` y `confirmaciones.zona` (una sola zona por fila): conservan el valor anterior y lo interpreta `zonasDe` (DES-F1-06). La importación acepta `"codo y muñeca"` solo en esos dos campos.
- Suma al perfil `condiciones: []` y `horaEntrenamiento: ""` si no están, y conserva cualquier otro campo del perfil tal como venía.
- En `meta.inicio.respondidas`, suma `"horario"` si ya estaba `"dias"`.
- Pone `meta.esquema` en 2.
- No toca la entrada, no pierde ni duplica filas y es idempotente sobre su propia salida: aplicarla dos veces da lo mismo que una. Solo se aplica a datos del esquema 1 (la cadena y Dexie la corren una vez).

Lleva su fixture `fixtures/e2.json` y el test del upgrade real con una base en versión 1 que tiene la zona combinada en todos los lugares donde puede estar, más el del upgrade que falla a mitad (la base queda en 1, intacta). Un archivo exportado con esquema 1 se importa por la misma función.

## DES-D2-09 · Planilla de series

Cubre: REQ-F9-13

- `src/data/planilla.ts`: `armarPlanilla(datos, { desde, hasta, conDolor, unidades })`, pura sobre lo leído de la base, y `exportarPlanilla(...)`, que lee `sesiones`, `series`, `versionesRutina` y los ejercicios en una transacción de solo lectura. No escribe nada.
- Formato: UTF-8 con BOM, separador `;`, fin de línea `\r\n`, decimales con coma (`82,5`), fechas `AAAA-MM-DD` en hora local (DES-D2-07). Toda celda con `;`, comillas o salto de línea va entre comillas dobles, con las comillas duplicadas; la que empieza con `=`, `+`, `-`, `@`, `\t` o `\r` lleva un apóstrofo adelante. "Cancelar" queda deshabilitado mientras se entrega.
- Columnas: Fecha; Rutina; Día; Ejercicio; Serie; Carga (kg o lb); Reps; Segundos; RIR; Descarga (sí o no); 1RM estimado; y, con el dolor, Dolor y Zona. La carga sale como en la sesión (D2: lo escrito si coincide la unidad, si no la conversión). El 1RM usa la misma función que Evolución y va vacío donde no aplica.
- La entrega usa el mismo camino que el respaldo (DES-D2-04: descarga con el nombre real y confirmación), con el nombre `argfit-planilla-AAAA-MM-DD.csv`.
- Mis datos suma la fila "Exportar a planilla" debajo de "Exportar", que abre una ventana emergente con el rango (desde y hasta, vacío = todo), la casilla "Sumar el dolor que marqué" apagada, el aviso de datos de salud, "Exportar" y "Cancelar".

## DES-D2-06 · Que el navegador no borre los datos

Cubre: REQ-F9-04, REQ-F9-05

- Al terminar el inicio se llama a `navigator.storage.persist()` y se guarda el resultado en `meta.persistencia`. Si no se concede (o la API no existe, como en algunos Safari), la app lo dice una vez y siempre en "Mis datos", con el acceso a exportar.
- Recordatorio de exportar: se calcula con `meta.ultimaExportacion` (o la primera sesión) y `meta.recordatorioExportarHasta` (30 y 7 días, REQ-F9-05).

## DES-D2-07 · Fechas y zona horaria

Cubre: REQ-F8-08, REQ-F4-10, REQ-F6-16

- `diaLogico(instante)` usa la hora **local** del dispositivo: si la hora local es antes de las 04:00, el día es el anterior. Se calcula con los componentes locales de la fecha, así un cambio de horario de verano no corre el día.
- El día lógico se guarda **al escribir** y no se recalcula después: si la persona viaja y cambia de zona horaria, sus sesiones pasadas no cambian de día.
- Las misiones cumplidas usan el id `diaLogico:misionId`: aunque cambie el reloj, no puede haber dos filas para la misma misión del mismo día.
- Reloj atrasado: si `ahora` da un día lógico anterior al de la última sesión, el motor no sugiere subidas y la app avisa (REQ-F6-16). La XP y la racha se calculan con `máx(ahora, meta.maxAhora)`, así atrasar el reloj no reabre semanas cerradas ni baja el nivel (DES-D3-01). `meta.maxAhora` se actualiza solo cuando se escribe un hecho (DES-D3-01), no al abrir.

## Riesgos de datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Pierde datos | El navegador limpia el almacenamiento. | `persist()`, aviso y recordatorio de exportar (DES-D2-06). |
| Pierde datos | Migración con error. | Transacción `versionchange` atómica, fixtures por versión, exportar en modo dinámico (DES-D2-05). |
| Duplica | Doble tap, dos pestañas, importar dos veces. | Id fijo + `put`, candado, importar reemplaza (DES-D2-02 a 04). |
| Filtra | El archivo exportado. | Aviso de datos de salud antes de guardarlo; sale solo si la persona lo comparte. |

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Toda tabla con su clave, sus índices y si guarda datos de salud.
- [x] Migración desde todas las versiones, con fixtures.
- [x] Revisión de dos verificadores críticos: fallas corregidas en 0.2.0.
- [x] D27 respondida: a).
- [x] Segunda revisión crítica: fallas corregidas en 0.3.0.
- [x] D34 y D35 (en D3), tercera pasada y OK de Mauro.
