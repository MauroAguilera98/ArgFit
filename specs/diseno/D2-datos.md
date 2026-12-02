---
version: 0.2.0
---

# D2 · Datos, persistencia y migraciones (diseño)

Estado: **corregido después de la revisión crítica; espera el OK de Mauro (0.2.0).** Es código crítico (`CLAUDE.md`): persistencia local, migraciones y datos de salud. Deriva de `specs/01-alcance.md` 0.6.0 (P2, P3, PAR-40, PAR-55, PAR-67) y de F1, F4, F5, F8 y F9.

Changelog: 0.2.0 (2026-12-02) Correcciones de la revisión de dos verificadores críticos: tablas `bloqueos`, `puntajesMedidos` y `misionesDia`; marcas de hecho; campos de ejercicios propios; id determinista de series; sesión vacía que se cierra sola; borrar sesión con sus series; series con el día de su sesión; sesión olvidada; importar y borrar con otras pestañas abiertas; validar, migrar y volver a validar; test del upgrade real; unidades en lb; D27 respondida (a: rechazar el archivo entero). 0.1.1 (2026-12-02) OK de Mauro (lote 1, PR #7). 0.1.0 (2026-12-02) primer borrador.

## DES-D2-01 · Esquema de IndexedDB, versión 1

Cubre: REQ-F9-01, REQ-F1-06, REQ-F4-07, REQ-F2-09

Base `argfit`, versión de esquema 1. Todos los ids son UUID generados en el dispositivo, salvo donde se indica. Las cargas se guardan en kg (PAR-40); las fechas, como **día lógico** `AAAA-MM-DD` calculado al momento de escribir (PAR-55) más el instante exacto en milisegundos.

| Tabla | Clave e índices | Qué guarda | Dato de salud |
|---|---|---|---|
| `meta` | `clave` | `esquema`, `ultimaExportacion`, `recordatorioExportarHasta`, `persistencia` (concedida o no), `inicio` (paso del inicio a mitad, REQ-F1-06), `ultimoFestejado` (nivel y rangos ya festejados, DES-D3-08) | no |
| `perfil` | `id` (siempre `"yo"`) | aviso aceptado (versión, fecha), edad, objetivo, experiencia, lugar, equipo, días y minutos, trabajo sentado, zonas sensibles, sexo, unidades | **sí** |
| `aptitud` | `id`, `fecha` | cada vez que se responde el cuestionario: 7 respuestas, fecha y si confirmó el visto bueno médico (REQ-F1-03, 04) | **sí** |
| `confirmaciones` | `id`, `[tipo+ejercicioId]` (no único), `fecha` obligatoria | decisiones de la persona que cambian reglas: mantener un ejercicio de carga alta (REQ-F6-08), desbloquear (REQ-F6-05), registrar sobre el tope semanal (REQ-F6-03), sacar una zona (REQ-F1-07, con campo `zona`). Puede haber varias del mismo tipo y ejercicio (bloquear, desbloquear, volver a bloquear); vale la más reciente | **sí** |
| `bloqueos` | `id`, `ejercicioId`, `fecha` | bloqueo por dolor (PAR-35), escrito en la misma transacción que la serie que lo causó, con el id de esa serie. Editar o borrar la serie no lo borra (DES-D3-04) | **sí** |
| `ejerciciosPropios` | `id` | ejercicios creados por la persona (REQ-F2-07): nombre, tipo, patrón o zona, equipo, si va por reps o por segundos, paso, **zonas de carga alta** que marcó la persona. Los de la biblioteca no se guardan: vienen en el bundle con id estable | **sí** (zonas) |
| `ajustesEjercicio` | `ejercicioId` | paso del equipo editado (REQ-F2-06) | no |
| `rutinas` | `id` | nombre y origen (plantilla o propia) | no |
| `versionesRutina` | `id`, `rutinaId` | foto completa de los días y ejercicios (series, rango, descanso) al guardar cada cambio; nunca se edita, se crea otra | no |
| `plan` | `id`, `desde` | qué versión de rutina y qué días de la semana rigen desde cada instante (historial de cambios de plan); movimientos de sesión dentro de la semana (REQ-F4-10) | no |
| `sesiones` | `id`, `diaLogico`, `estado`, `[tipo+diaLogico]` | tipo (fuerza, movilidad, postura), inicio, fin, `creadaEn`, estado (en curso, completa, incompleta), versión de rutina y día, **foto del plan** (ejercicios y series planificadas), **marcas de hecho** por ejercicio de movilidad o postura y del calentamiento y el cierre (REQ-F5-11, REQ-F7-02), chequeo de zonas del día (REQ-F6-10), si se cerró sola (REQ-F5-04), si se cargó después (REQ-F5-14) | **sí** (dolor) |
| `series` | `id` = `sesionId:posición del ejercicio:número de serie` (determinista), `sesionId`, `[ejercicioId+diaLogico]` | ejercicio, carga (en centésimas de kg), reps o segundos, RIR, calentamiento sí o no, dolor, punzante, zona del dolor, instante de confirmación. El `diaLogico` es **el de su sesión**, aunque la serie se confirme pasadas las 04:00 | **sí** (dolor) |
| `tests` | `id`, `[tipo+fecha]` | movilidad, postura, resistencia o marcas de fuerza; valores por ítem, completo o a mitad, peso corporal | **sí** |
| `misionesDia` | `diaLogico` | las 3 misiones del día, guardadas la primera vez que se abre la app ese día (DES-F8-02). Una vez guardadas no se recalculan, así un test o un cambio de perfil posterior no cambia misiones ya cumplidas | no |
| `misiones` | `id` = `diaLogico:misionId` (determinista) | misiones marcadas como cumplidas a mano (caminar, respirar), con `hechaEn`. Las que se cumplen solas se derivan de los registros | no |
| `puntajesMedidos` | `id` = `atributo:diaLogico`, `[atributo+fecha]` | el puntaje de un atributo cada día que una medida real lo cambia, con los datos que usó; de acá sale el rango mejor alcanzado (DES-D3-02) | **sí** |
| `pausas` | `id`, `semanaDesde` | semana de inicio y de fin, motivo, si terminó antes (REQ-F8-06) | **sí** (motivo) |

No hay tablas de XP, nivel, racha ni logros: se calculan (D1, DES-D1-03). Los bloqueos, los puntajes medidos y las misiones del día sí se guardan, porque son hechos de ese momento: recalcularlos con datos posteriores cambiaría el pasado (P4).

**Unidades.** Todo se guarda en kg, en centésimas (enteros). En kg se carga en pasos de 0,25 (PAR-40). En lb `[SUPUESTO]`, se carga en pasos de 0,5 lb, se convierte a kg con 2 decimales y se valida contra el rango de PAR-40 ya convertido; las sugerencias se calculan en kg al paso del equipo y se muestran en lb redondeadas hacia abajo a 0,5 lb.

`[SUPUESTO: el perfil guarda solo el valor actual; las reglas que dependen del pasado usan las fotos y fechas de las tablas de hechos. Si hiciera falta historial del perfil, entra con una migración.]`

## DES-D2-02 · Guardar sin perder ni duplicar

Cubre: REQ-F5-03, REQ-F5-05, REQ-F5-13, REQ-F5-04, REQ-F5-14

- **Una serie = una transacción** `rw` sobre `series` y `sesiones`. La UI marca la serie como guardada solo cuando la transacción resuelve. Objetivo: ≤ 1 s (medido en e2e; en la práctica, decenas de ms).
- **Id determinista:** el id de una serie es `sesionId:posición:número` (las series extra siguen numerando). Confirmar hace `put` con ese id: cinco toques en 300 ms, o dos pestañas confirmando la misma serie, escriben la misma fila. 0 duplicados aunque falle el botón deshabilitado.
- **Antes de escribir** se verifica que esta pestaña tiene el candado de la sesión (DES-D2-03); si no, la serie no se guarda y se avisa.
- **Empezar sesión:** una transacción que primero busca una sesión `en curso`; si existe, la devuelve en vez de crear otra (REQ-F5-05).
- **Sin espacio o base cerrada** (`QuotaExceededError`, base bloqueada, o base cerrada por una actualización desde otra pestaña): la transacción se aborta entera, la serie queda en pantalla con sus valores y la app muestra el aviso con acceso a exportar (REQ-F5-13).
- **Sesión abandonada:** al abrir y al tocar "empezar", si hay una sesión en curso y pasaron más de 12 h desde `máx(inicio, última serie)`, se cierra como incompleta en una transacción, con `fin` = ese mismo instante, y se avisa (REQ-F5-04). Una sesión empezada sin series también se cierra así.
- **Sesión olvidada** (REQ-F5-14): el día lógico y el inicio salen de la fecha elegida (inicio a las 12:00 locales de ese día `[SUPUESTO]`), `creadaEn` guarda cuándo se cargó, y se marca como cargada después. Para las reglas cuenta en su día, ordenada por (día lógico, inicio, id).
- **Borrar** una serie es borrar su fila; borrar una sesión borra la sesión **y todas sus series en una sola transacción** (con confirmación en la UI). Nunca quedan series huérfanas: lo controla un test de propiedad. La XP se recalcula (DES-D3-01). Borrar una serie no borra un bloqueo (DES-D3-04).

## DES-D2-03 · Dos pestañas

Cubre: REQ-F5-07

- La pestaña que registra toma el candado `argfit-sesion` con Web Locks (`navigator.locks.request(…, { ifAvailable: true })`) mientras haya una sesión en curso.
- Otra pestaña que no consigue el candado muestra la sesión en solo lectura (los cambios le llegan solos por `useLiveQuery`) con el botón "Seguir en esta pestaña": manda un mensaje por `BroadcastChannel`, la dueña suelta el candado y la nueva lo toma.
- Sin Web Locks (navegadores viejos), se usa `BroadcastChannel` con latido cada 2 s `[SUPUESTO]`.
- Como cada serie tiene id fijo y se escribe con `put`, aun una escritura cruzada no duplica.

## DES-D2-04 · Formato del archivo exportado

Cubre: REQ-F9-01, REQ-F9-02, REQ-F9-03

- Nombre: `argfit-datos-e1-AAAA-MM-DD.json` (`e1` = esquema 1).
- Contenido (JSON, UTF-8, documentado en `docs/formato-datos.md`):

```json
{
  "formato": "argfit",
  "esquema": 1,
  "exportadoEn": "2026-12-02T15:30:00.000Z",
  "versionApp": "0.1.0",
  "datos": { "perfil": [], "aptitud": [], "confirmaciones": [], "ejerciciosPropios": [], "ajustesEjercicio": [], "rutinas": [], "versionesRutina": [], "plan": [], "sesiones": [], "series": [], "tests": [], "misiones": [], "pausas": [] },
  "calculado": { "xp": 0, "nivel": 1, "atributos": {}, "logros": [] }
}
```

- `calculado` es informativo (para leer el archivo a mano); al importar se ignora y se recalcula.
- **Exportar:** se llega en 3 toques desde cualquier pantalla principal (menú → Mis datos → Exportar, REQ-F9-01). Una transacción de lectura sobre todas las tablas (foto consistente), `JSON.stringify`, descarga o `navigator.share`. Con 5.000 series el archivo pesa ≈ 1,5 MB y se arma en < 1 s; el límite es 3 s. Antes, el aviso de que contiene datos de salud. `meta.ultimaExportacion` se escribe solo cuando la descarga arranca o el share se resuelve con éxito, no si la persona cancela.
- **Importar:** (1) leer y parsear; (2) validar con el esquema **del archivo**: `formato`, `esquema` ≤ al de la app, tipos de cada fila; (3) migrar el objeto en memoria hasta el esquema actual (DES-D2-05); (4) validar de nuevo con el esquema actual: ids únicos por tabla, referencias (series → sesiones, bloqueos → series), como máximo una sesión en curso, rangos de PAR-40 y de cada tabla (paso del equipo de 0,25 a 5 kg, REQ-F2-06); (5) confirmación "reemplaza todos tus datos", que avisa si hay una sesión en curso; (6) cerrar las otras pestañas (abajo); (7) **una** transacción que vacía y carga todas las tablas, `meta` incluida (salvo `persistencia`, que es del dispositivo), con `ultimaExportacion` = ahora. Si cualquier paso falla, no se tocó nada. Valores fuera de rango (D27, respondida por Mauro: a): se rechaza el archivo entero diciendo qué dato y dónde; no se importa nada. Exportar e importar da los mismos datos: lo prueba un test de ida y vuelta.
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

## DES-D2-06 · Que el navegador no borre los datos

Cubre: REQ-F9-04, REQ-F9-05

- Al terminar el inicio se llama a `navigator.storage.persist()` y se guarda el resultado en `meta.persistencia`. Si no se concede (o la API no existe, como en algunos Safari), la app lo dice una vez y siempre en "Mis datos", con el acceso a exportar.
- Recordatorio de exportar: se calcula con `meta.ultimaExportacion` (o la primera sesión) y `meta.recordatorioExportarHasta` (30 y 7 días, REQ-F9-05).

## DES-D2-07 · Fechas y zona horaria

Cubre: REQ-F8-08, REQ-F4-10, REQ-F6-16

- `diaLogico(instante)` usa la hora **local** del dispositivo: si la hora local es antes de las 04:00, el día es el anterior. Se calcula con los componentes locales de la fecha, así un cambio de horario de verano no corre el día.
- El día lógico se guarda **al escribir** y no se recalcula después: si la persona viaja y cambia de zona horaria, sus sesiones pasadas no cambian de día.
- Las misiones cumplidas usan el id `diaLogico:misionId`: aunque cambie el reloj, no puede haber dos filas para la misma misión del mismo día.
- Reloj atrasado: si `ahora` da un día lógico anterior al de la última sesión, el motor no sugiere subidas y la app avisa (REQ-F6-16).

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
- [ ] Nueva pasada de verificación y OK de Mauro.
