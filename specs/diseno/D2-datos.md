---
version: 0.1.1
---

# D2 · Datos, persistencia y migraciones (diseño)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Es código crítico (`CLAUDE.md`): persistencia local, migraciones y datos de salud. Deriva de `specs/01-alcance.md` 0.6.0 (P2, P3, PAR-40, PAR-55, PAR-67) y de F1, F4, F5, F8 y F9.

Changelog: 0.1.1 (2026-12-02) OK de Mauro (lote 1, PR #7). 0.1.0 (2026-12-02) primer borrador.

## DES-D2-01 · Esquema de IndexedDB, versión 1

Cubre: REQ-F9-01, REQ-F1-06, REQ-F4-07, REQ-F2-09

Base `argfit`, versión de esquema 1. Todos los ids son UUID generados en el dispositivo, salvo donde se indica. Las cargas se guardan en kg (PAR-40); las fechas, como **día lógico** `AAAA-MM-DD` calculado al momento de escribir (PAR-55) más el instante exacto en milisegundos.

| Tabla | Clave e índices | Qué guarda | Dato de salud |
|---|---|---|---|
| `meta` | `clave` | `esquema`, `ultimaExportacion`, `recordatorioExportarHasta`, `persistencia` (concedida o no), `inicio` (paso del inicio a mitad, REQ-F1-06) | no |
| `perfil` | `id` (siempre `"yo"`) | aviso aceptado (versión, fecha), edad, objetivo, experiencia, lugar, equipo, días y minutos, trabajo sentado, zonas sensibles, sexo, unidades | **sí** |
| `aptitud` | `id`, `fecha` | cada vez que se responde el cuestionario: 7 respuestas, fecha y si confirmó el visto bueno médico (REQ-F1-03, 04) | **sí** |
| `confirmaciones` | `id`, `[tipo+ejercicioId]` | decisiones de la persona que cambian reglas: mantener un ejercicio de carga alta (REQ-F6-08), desbloquear (REQ-F6-05), registrar sobre el tope semanal (REQ-F6-03), sacar una zona (REQ-F1-07) | **sí** |
| `ejerciciosPropios` | `id` | ejercicios creados por la persona (REQ-F2-07); los de la biblioteca no se guardan: vienen en el bundle con id estable | no |
| `ajustesEjercicio` | `ejercicioId` | paso del equipo editado (REQ-F2-06) | no |
| `rutinas` | `id` | nombre y origen (plantilla o propia) | no |
| `versionesRutina` | `id`, `rutinaId` | foto completa de los días y ejercicios (series, rango, descanso) al guardar cada cambio; nunca se edita, se crea otra | no |
| `plan` | `id`, `desde` | qué versión de rutina y qué días de la semana rigen desde cada instante (historial de cambios de plan); movimientos de sesión dentro de la semana (REQ-F4-10) | no |
| `sesiones` | `id`, `diaLogico`, `estado`, `[tipo+diaLogico]` | tipo (fuerza, movilidad, postura), inicio, fin, estado (en curso, completa, incompleta), versión de rutina y día, **foto del plan** (ejercicios y series planificadas), chequeo de zonas del día (REQ-F6-10), si se cerró sola (REQ-F5-04) | **sí** (dolor) |
| `series` | `id`, `sesionId`, `[ejercicioId+diaLogico]` | ejercicio, orden, carga, reps o segundos, RIR, calentamiento sí o no, dolor, punzante, zona del dolor, instante de confirmación | **sí** (dolor) |
| `tests` | `id`, `[tipo+fecha]` | movilidad, postura, resistencia o marcas de fuerza; valores por ítem, completo o a mitad, peso corporal | **sí** |
| `misiones` | `id` = `diaLogico:misionId` (determinista) | misiones marcadas como cumplidas a mano (caminar, respirar). Las que se cumplen solas se derivan de los registros | no |
| `pausas` | `id`, `semanaDesde` | semana de inicio y de fin, motivo, si terminó antes (REQ-F8-06) | **sí** (motivo) |

No hay tablas de XP, nivel, atributos, racha, bloqueos ni logros: se calculan (D1, DES-D1-03).

`[SUPUESTO: el perfil guarda solo el valor actual; las reglas que dependen del pasado usan las fotos y fechas de las tablas de hechos. Si hiciera falta historial del perfil, entra con una migración.]`

## DES-D2-02 · Guardar sin perder ni duplicar

Cubre: REQ-F5-03, REQ-F5-05, REQ-F5-13, REQ-F5-04

- **Una serie = una transacción** `rw` sobre `series` y `sesiones`. La UI marca la serie como guardada solo cuando la transacción resuelve. Objetivo: ≤ 1 s (medido en e2e; en la práctica, decenas de ms).
- **Id fijo antes del toque:** cada fila de serie tiene su UUID desde que se muestra; confirmar hace `put` con ese id. Cinco toques en 300 ms escriben la misma fila: 0 duplicados aunque falle el botón deshabilitado.
- **Empezar sesión:** una transacción que primero busca una sesión `en curso`; si existe, la devuelve en vez de crear otra (REQ-F5-05).
- **Sin espacio** (`QuotaExceededError` o base bloqueada): la transacción se aborta entera, la serie queda en pantalla con sus valores y la app muestra el aviso con acceso a exportar (REQ-F5-13).
- **Sesión abandonada:** al abrir, si hay una sesión en curso con la última serie hace más de 12 h, se cierra como incompleta en una transacción y se avisa (REQ-F5-04).
- **Borrar** una serie o sesión es borrar la fila (con confirmación en la UI). La XP se recalcula (DES-D3-01).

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
- **Exportar:** una transacción de lectura sobre todas las tablas (foto consistente), `JSON.stringify`, descarga. Con 5.000 series el archivo pesa ≈ 1,5 MB y se arma en < 1 s; el límite es 3 s (REQ-F9-01). Antes, el aviso de que contiene datos de salud.
- **Importar:** (1) leer y parsear; (2) validar todo: `formato`, `esquema` ≤ al de la app, cada fila con sus tipos y los rangos de PAR-40, referencias (series → sesiones existentes); (3) migrar el objeto en memoria hasta el esquema actual (DES-D2-05); (4) confirmación "reemplaza todos tus datos"; (5) **una** transacción que vacía y carga todas las tablas. Si cualquier paso falla, no se tocó nada. Exportar e importar da los mismos datos: lo prueba un test de ida y vuelta.
- **Borrar todo:** `db.delete()`, borrar `localStorage` y `sessionStorage`, desregistrar nada (el service worker no tiene datos personales) y recargar en el aviso de salud. Test: después de borrar, abrir la base da 0 filas en todas las tablas.

## DES-D2-05 · Migraciones

Cubre: REQ-F9-06, REQ-F9-02

- Cada versión nueva del esquema trae una **migración pura** `migrarAeN(datos de N−1) → datos de N` en `src/data/migraciones/`, sobre la misma forma que el archivo exportado. Es una función sin Dexie, testeable con fixtures.
- Dexie declara `db.version(N).stores(…).upgrade(tx => …)`: el upgrade lee las tablas, aplica `migrarAeN` y escribe. IndexedDB corre todos los upgrades dentro de **una** transacción `versionchange`: si algo falla, se aborta entera y la base queda en la versión anterior, intacta.
- **Desde cualquier versión vieja:** Dexie encadena los upgrades (1 → 2 → … → N). La importación usa las mismas funciones en cadena.
- **Si la migración falla:** la app abre la base en modo dinámico (sin declarar versiones, solo lectura) para ofrecer exportar los datos tal como estaban, y muestra el aviso (REQ-F9-06).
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
- [ ] Revisión de dos verificadores críticos (es código crítico) y OK de Mauro.
