# Formato del archivo de datos de ArgFit

Versión del esquema: **3** · Spec: DES-D2-04, DES-D2-05, DES-D2-11 · REQ-F9-01, REQ-F9-02, REQ-F9-15

ArgFit exporta todos tus datos en **un solo archivo de texto JSON** (UTF-8). Es un formato abierto: lo podés leer con cualquier editor de texto, y la app lo vuelve a importar. El archivo contiene **datos de salud** (tu perfil, tus respuestas de aptitud, tus series y el dolor que registraste): guardalo en un lugar seguro.

## Nombre

`argfit-datos-e<esquema>-AAAA-MM-DD.json`, por ejemplo `argfit-datos-e1-2026-12-02.json`. `e1` es la versión del esquema y la fecha es el día en que exportaste.

## Estructura

```json
{
  "formato": "argfit",
  "esquema": 1,
  "exportadoEn": "2026-12-02T15:30:00.000Z",
  "versionApp": "prueba-v1",
  "datos": { "meta": [], "perfil": [], "aptitud": [], "...": [] },
  "calculado": { "xp": 0, "nivel": 1, "atributos": {}, "logros": [] }
}
```

| Campo | Qué es |
|---|---|
| `formato` | Siempre `"argfit"`. Un archivo con otro valor se rechaza. |
| `esquema` | Versión del esquema de datos (entero, desde 1). Si es más nueva que la de la app, la importación se rechaza y pide actualizar. Si es más vieja, se migra. |
| `exportadoEn` | Instante de la exportación, ISO 8601 en UTC. |
| `versionApp` | Versión de la app que escribió el archivo. |
| `datos` | Todas las tablas del esquema, una lista de filas por tabla (abajo). |
| `calculado` | Informativo, para leer el archivo a mano: XP, nivel, último puntaje de cada atributo y logros. **Al importar se ignora** y se recalcula. |

## Reglas generales de los datos

- Todos los instantes son milisegundos desde 1970 (UTC), como número entero.
- `diaLogico` es una fecha `AAAA-MM-DD`: el día arranca a las 04:00 hora local (antes de esa hora cuenta el día anterior).
- Las cargas están en **centésimas de kg** (enteros): 82,5 kg se guarda como `8250`. La serie guarda también `cargaIngresada` y `unidad` (`"kg"` o `"lb"`), tal como se escribió.
- Los ids son UUID generados en el dispositivo, salvo los que se indican (`perfil.id` es siempre `"yo"`; el id de una serie es `sesionId:posición:ejercicioId:número`; el de un puntaje medido, `atributo:diaLogico`; el de una misión cumplida, `diaLogico:misionId`).
- `datos.meta` no incluye `persistencia`, `posturaSinPelvis` ni `puntajesAlDia`: son del dispositivo, no tuyas.

## Tablas de `datos`

| Tabla | Clave | Qué guarda |
|---|---|---|
| `meta` | `clave` | `esquema`, `maxAhora`, `generacion`, `ultimaExportacion`, `recordatorioExportarHasta`, `inicio`, `ultimoFestejado`, `logrosAvisados`, `retestDescartado`, `descargas` (lista de lunes `AAAA-MM-DD` de las semanas de descarga, sin repetir; al importar, los lunes posteriores a la semana actual se descartan), `posturaSinPelvis` (cada una con su `valor`) |
| `perfil` | `id` | Aviso aceptado, `mayorDeEdad` (siempre `true`: confirmaste que tenés de 18 a 100 años; la edad exacta no se guarda, D146), objetivo, experiencia, lugar, equipo, días y minutos, trabajo sentado, zonas sensibles, sexo, unidades |
| `aptitud` | `id` | Cada vez que se respondió el cuestionario: 7 respuestas, fecha, visto bueno médico |
| `confirmaciones` | `id` | Decisiones que cambian reglas (mantener un ejercicio, desbloquear, registrar sobre el tope, sacar una zona) |
| `bloqueos` | `id` | Bloqueos de ejercicios por dolor |
| `ejerciciosPropios` | `id` | Ejercicios que creaste |
| `ajustesEjercicio` | `ejercicioId` | Paso del equipo y carga mínima editados |
| `rutinas` | `id` | Nombre y origen de cada rutina |
| `versionesRutina` | `id` | Cada versión guardada de una rutina (días y ejercicios). Opcional, `unidadesCatalogo`: 2 si se guardó después de que las planchas de la biblioteca pasaron a segundos (D143); si no está vale 1 (archivos de antes, entran igual). Otro valor rechaza el archivo. Una versión de antes con alguna plancha se exporta como la ve la app: con 2 y la plancha de 20 a 45 s |
| `plan` | `id` | Qué versión de rutina y qué días rigen desde cada momento |
| `sesiones` | `id` | Sesiones de fuerza, movilidad y postura, con la foto del plan y su estado (`en curso`, `cargando despues`, `completa`, `incompleta`); una de fuerza empezada en una semana de descarga lleva `descarga: true` (si no, el campo no está; en una sesión que no es de fuerza, el archivo se rechaza). Opcional, `objetivosAlternativa`: lista de `{ejercicioId, repsMin, repsMax}` con el objetivo en segundos que se mostró al elegir un ejercicio por segundos como alternativa por dolor, uno por ejercicio (enteros de 1 a 600, el mínimo no mayor que el máximo, sin repetir ejercicio; si no, el archivo se rechaza). Si no está, la sesión no tiene ese dato (archivos de antes) y entra igual. Opcional, `unidadesCatalogo`: 2 si se guardó después de que las planchas de la biblioteca pasaron a segundos (D143); si no está vale 1 (archivos de antes, entran igual). Otro valor rechaza el archivo. |
| `series` | `id` | Cada serie registrada: carga, repeticiones o segundos, RIR, dolor, zona del dolor |
| `tests` | `id` | Tests de movilidad, postura, resistencia y marcas de fuerza; peso corporal |
| `misionesDia` | `diaLogico` | Las misiones de cada día |
| `misiones` | `id` | Misiones marcadas como cumplidas a mano |
| `puntajesMedidos` | `id` | El puntaje de cada atributo en cada día con una medida real |
| `pausas` | `id` | Pausas declaradas. `motivo` es un código: `""` (sin motivo), `"viaje"`, `"lesion"`, `"enfermedad"` u `"otro"`; nunca texto libre (D146) |

`meta.maxAhora` es la hora más alta que registró la app. En el archivo nunca es menor que el último registro que trae; casi siempre ya es así y no cambia nada. Si corregiste el reloj con "Mi reloj estaba mal" y quedaron registros con fecha futura, el archivo lleva la hora de esos registros para que se pueda volver a importar.

La forma exacta de cada fila está en `src/domain/tipos.ts` (tipos) y se valida con `src/data/importar.ts`.

## Cómo se importa

1. Se lee y se revisa que sea un JSON completo con `formato: "argfit"` y todas las tablas.
2. Se valida con el esquema **del archivo** (`esquema`): tipos de cada fila.
3. Si el archivo es de una versión vieja, se migra en memoria hasta el esquema actual. Desde el esquema 3 (D146), la edad de un archivo viejo se cambia por la marca `mayorDeEdad: true` si es de 18 a 100 y el número no se guarda; un motivo de pausa escrito a mano pasa a `"otro"` y el texto no se guarda. Un archivo de esquema 3 que trae `edad` en el perfil, o un motivo que no es uno de los códigos, se rechaza.
4. Se valida de nuevo con el esquema actual: ids únicos por tabla, cada serie con su sesión, como máximo una sesión en curso, y los rangos (por ejemplo carga de 0 a 500 kg, dolor de 0 a 10, peso corporal de 30 a 250 kg, edad de 18 a 100 en los archivos de esquema 1 y 2, el aviso aceptado del perfil con una versión que la app escribió y una fecha entera de 0 a la hora de la importación más 10 años y 1 día, como el del inicio (la app nunca escribe un perfil sin aviso), y las respuestas del perfil: nivel, objetivo, lugar, sexo, equipo y zonas sensibles con los valores del cuestionario, o vacías si el perfil está a medio armar, y "ninguna" no se mezcla con otra zona; días por semana de 1 a 6 y minutos por sesión de 20 a 180, o 0 sin responder; el equipo solo con el lugar casa; y las zonas de carga alta de cada ejercicio propio: solo "ninguna" o zonas de la biblioteca, nunca vacías). Si un dato está fuera de rango se rechaza **el archivo entero**, diciendo qué tabla y qué campo.
   - La importación acepta todo lo que la app guarda y nada más: el peso más liviano de un ejercicio (`ajustesEjercicio.cargaMinima`) de 0 a 500 kg y su salto de peso (`paso`) de 0,25 a 5 kg, los dos de a 0,25 kg como los deja guardar la ficha (en centésimas enteras: `2500.0000001` no entra), el salto de peso de un ejercicio propio igual, como lo deja guardar su pantalla, y las repeticiones de las rutinas y de la foto del plan según el modo del ejercicio (por tiempo, de 1 a 600 s; por repeticiones, de 1 a 100). En la foto del plan, un ejercicio por repeticiones puede traer el rango en segundos del ejercicio por tiempo del mismo día de la rutina al que reemplazó por dolor.
   - De `meta` se copian solo `recordatorioExportarHasta`, `inicio`, `ultimoFestejado`, `logrosAvisados`, `retestDescartado`, `chequeoDescanso` y `descargas`, y solo con un valor que la app escribe (por ejemplo, el recordatorio pospuesto a lo sumo 8 días después de la hora de la importación, o del último hecho del archivo si es más tarde (no de la hora de referencia, `maxAhora`, que diga el archivo, que no se guarda); `inicio` con el aviso aceptado de una versión que existe y una fecha que la app escribe (un instante entero de 0 a la hora de la importación más 10 años y 1 día; con otra fecha el inicio se descarta, y con una versión que no existe pero una fecha válida, los puntajes se recalculan desde esa fecha igual; si la fecha no sirve, el aviso es nulo o falta, o no hay inicio, los puntajes se recalculan desde la fecha del aviso aceptado del perfil, que en un respaldo de la app es la misma, así ninguna tabla cambia), y de `respondidas` solo las preguntas del cuestionario, sin repetir, en su orden y que el perfil del archivo respalda: una cuya respuesta sigue en el valor con que se crea el perfil y que no es una respuesta (objetivo, nivel o lugar vacíos, equipo, zonas o condiciones vacíos, 0 días o 0 minutos), o cualquiera si no hay perfil, se saca y la app la vuelve a preguntar; sexo, horario, trabajo sentado y unidades quedan, porque su valor vacío también es una respuesta; las demás se sacan y el inicio se conserva; sin aviso válido, o si no es un objeto, se descarta entero; `retestDescartado`, un lunes). De `inicio`, una `recomendacionVista` que no es el id de una aptitud del archivo no se guarda y el inicio entra sin ella. `ultimoFestejado` con su nivel y sus `rangos`, como lo escribe la app; sin `rangos` (`{ "nivel": 8 }`, que ninguna versión de la app escribió y solo traen los fixtures de esquema 1 y 2) se descarta, porque leído sin rangos la app volvería a festejar rangos ya festejados. De `inicio`, `ultimoFestejado` y `chequeoDescanso` se guardan solo los campos que escribe la app (un campo de más no se guarda), y de `logrosAvisados`, solo los ids de logros que existen, sin repetir; una lista con más ids que logros hay se descarta. Una clave desconocida, o una de esas con otro valor, se descarta y el archivo entra igual; antes de validar se descartan también las filas de `meta` que no son un objeto, las que no traen una `clave` de texto y las de una clave desconocida repetida. Una clave conocida repetida (dos `inicio`, dos `maxAhora`) rechaza el archivo: no se sabe cuál vale. `esquema`, `generacion`, `maxAhora` y `ultimaExportacion` los fija la importación.
   - El archivo puede pesar hasta 50 MB (un año de datos pesa ≈ 1,5 MB). Si al exportar pesa más, la confirmación lo avisa: no se podría volver a importar.
   - Si el archivo se rechaza, la app dice qué dato y qué le pasa en palabras, y al final un código para soporte con la tabla y el campo (por ejemplo `ARGFIT-D2-RANGO (ajustesEjercicio.cargaMinima)`), nunca el valor; una tabla que la app no tiene se nombra "tabla desconocida", sin su nombre. Con más de una sesión en curso, el motivo es del archivo: "El archivo trae más de una sesión en curso."
5. Pide confirmación: **reemplaza todos los datos actuales** (no los mezcla) y avisa si hay una sesión en curso.
6. Las otras pestañas de la app se cierran.
7. En **una sola transacción** se vacían y se cargan todas las tablas. Si algo falla, quedan los datos anteriores completos.

Después de importar, `meta.generacion` sube (así una pestaña que quedó abierta no puede escribir con datos viejos) y `meta.ultimaExportacion` es el momento de la importación.

## Cambios del formato

Cada versión nueva del esquema trae su migración (`src/data/migraciones/`) y un archivo de ejemplo `e<N>.json` con un año de datos. Este documento se actualiza con cada versión.

- **Esquema 3** (D146): el perfil guarda `mayorDeEdad: true` en vez de `edad`, y `pausas.motivo` es un código (`""`, `"viaje"`, `"lesion"`, `"enfermedad"`, `"otro"`). La migración saca el número y el texto libre; ejemplo en `src/data/migraciones/fixtures/e3.json`.
