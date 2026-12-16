---
version: 0.7.0
---

# F8 · Misiones (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/requisitos/F8-misiones-racha.md` 0.1.1 y de `specs/01-alcance.md` 0.9.0 (PAR-04, PAR-06, PAR-50, PAR-52, PAR-55). La racha, la semana cumplida y las pausas están en D3 (DES-D3-07); las fechas y los ids sin duplicados, en D2 (DES-D2-07). Lote 2 de la Fase 3.

Changelog: 0.7.0 (2026-12-13) DES-F8-01 (D142, TASK-D3-18): M04 cuenta solo las series de trabajo por reps o con carga; las series por segundos (reps vacías y segundos anotados) no piden RIR y no cuentan, y una sesión con solo series por segundos no la cumple (TST-F8-036). 0.6.0 (2026-12-12) DES-F8-03, pedido de Mauro ("Cambiá 4,5 y 6 y fijate si hay alguno que no sea necesario (porque se da por entendido) y sacalo si ocupa espacio / da ruido visual"): los motivos del resumen de cierre dicen por qué la sesión no suma y que el entrenamiento queda guardado. 0.5.0 (2026-12-09) D130: nombres nuevos ("Refuerzo de postura" y "Estiramientos") en M03 y en la explicación de la XP por bloque; M03 sigue escondida y con la regla anterior. 0.4.0 (2026-12-08) D124: DES-F8-03, misiones escondidas, XP por bloque y XP en el resumen de cierre. 0.3.2 (2026-12-02) OK de Mauro: ejemplo de dolor 8 alineado con D41 (M13 · M12 · M16). 0.3.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.3.0 (2026-12-02) Tercera revisión crítica: M01 pide una sesión hecha; M20 con la misma regla que la sugerencia de re-test (con descarte); zonas de M02 y M14 y lista con dolor de 7 o más según D41 (recomendada). 0.2.1 (2026-12-02) Segunda revisión crítica: M02 nombra la zona más débil (TST-F8-001); el chequeo con 7 o más conserva las misiones ya cumplidas. 0.2.0 (2026-12-02) Correcciones de la revisión crítica: las 3 misiones del día se calculan con hechos anteriores a ese día y se guardan; así un test o un cambio de perfil posterior no cambia misiones ya cumplidas. 0.1.0 (2026-12-02) primer borrador.

## DES-F8-01 · Lista fija de misiones

Cubre: REQ-F8-01, REQ-F8-02, REQ-F8-04

Cada misión vale 20 XP (PAR-04) dentro del tope de 250 por día (PAR-06). "Sola" quiere decir que se cumple con un registro; "1 toque", que la persona la marca.

| ID | Texto en la app | Cuándo puede salir | Cómo se cumple |
|---|---|---|---|
| M01 | Completá la sesión de hoy | Día de entrenamiento | Sola: una sesión de fuerza hecha ese día (D3, reglas comunes) |
| M02 | Hacé el calentamiento con movilidad de {zona más débil del test} ("de hoy" sin test) | Día de entrenamiento | Sola: marcar todo el calentamiento |
| M03 | Terminá con el refuerzo de postura | Día de entrenamiento con cierre (REQ-F4-05) | Sola: marcar todo el cierre |
| M04 | Anotá el RIR de todas tus series | Día de entrenamiento sin cierre | Sola: todas las series de trabajo del día con RIR, sin contar las series por segundos, que no lo piden (D142); con solo series por segundos no se cumple |
| M10 | Caminá 20 minutos | Descanso | 1 toque |
| M11 | Hacé tu sesión de movilidad de hoy | Descanso con sesión de movilidad propuesta (DES-F4-03) | Sola: terminar esa sesión |
| M12 | Revisá tu postura contra la pared, 2 minutos | Descanso | 1 toque |
| M13 | Respirá lento con el abdomen, 3 minutos | Descanso | 1 toque |
| M14 | Estirá suave tu zona más baja del test, 5 minutos (o hombros, sin test) | Descanso | 1 toque |
| M15 | Parate y movete 5 minutos por cada 2 horas sentado | Descanso, con trabajo sentado declarado | 1 toque |
| M16 | Descansá hoy | Solo con chequeo de zonas de 7 o más (D41) | 1 toque |
| M20 | Hacé el re-test sugerido | Cualquier día en que `sugerirRetest` (DES-F3-03) es verdadera al empezar el día: 28 días o más desde el último test completo (PAR-39) y sin descartar esa semana | Sola: terminar el test ese día |

Los textos no tienen urgencia ni culpa (P4): no hay cuentas regresivas, y una misión que vence desaparece sin mensaje (PAR-52).

## DES-F8-02 · Regla para elegir las 3 del día

Cubre: REQ-F8-01, REQ-F8-07, REQ-F8-08

`misionesDelDia(diaLogico, plan, perfil, tests, pausas, chequeo) → [3 ids]`, función pura en `src/domain/misiones.ts`:

1. **Día de entrenamiento:** M01, M02, y M03 si el día tiene cierre o, si no, M04.
2. **Día de descanso:** si hay sesión de movilidad propuesta, M11 primero. Las que faltan salen de la rueda [M10, M12, M13, M14, y M15 si hay trabajo sentado], empezando en la posición `número de día lógico mod largo de la rueda` (número de día lógico = días desde el 1 de enero de 1970) y siguiendo en orden.
3. **Re-test:** si toca (M20), reemplaza a la última misión del día.
4. **Semana de pausa:** todos los días se tratan como descanso, sin M11 ni M20.
5. **Chequeo de zonas con 7 o más** (REQ-F6-10) (D41, respondida por Mauro: a): las 3 del día se cambian por M13, M12 y M16 ("Descansá hoy", 1 toque); no sale M10 (caminar).
6. **Zona de M02 y M14** (D41, respondida por Mauro: a): la zona más baja del test que no esté declarada ni haya tenido dolor en el chequeo de hoy; si no queda ninguna, el texto no nombra zona ("movilidad suave de hoy"). Con 4 o más, la lista no cambia: M01 se cumple con la sesión adaptada.

**Con qué datos:** solo con hechos anteriores al día (perfil, plan, tests y pausas como estaban al empezar ese día lógico, más el chequeo del día). La lista se guarda en `misionesDia` (D2) la primera vez que se abre la app ese día y ya no se recalcula: si después un test apaga el refuerzo de postura, o el test de hoy hace que "re-test" ya no toque, las misiones cumplidas ese día siguen valiendo (P4). El chequeo de zonas con 7 o más (paso 5) es la única excepción: reemplaza las misiones de ese día que todavía no se cumplieron; las ya cumplidas se conservan con su XP. Un día en que no se abre la app no tiene misiones.

Los mismos datos dan siempre las mismas 3 misiones. Ninguna pide más carga, más series, una segunda sesión ni un ejercicio bloqueado (REQ-F8-07): la lista no tiene misiones de ese tipo, y el test de propiedades de D3 (DES-D3-06) también recorre `misionesDelDia`.

Ejemplos (calculados con la regla):

| Caso | Misiones |
|---|---|
| Mauro, lunes de entrenamiento con refuerzo de postura | M01 · M02 · M03 |
| Persona sin trabajo sentado, martes 1 de diciembre de 2026, descanso con movilidad propuesta (día 20.788; rueda de 4: 20.788 mod 4 = 0) | M11 · M10 · M12 |
| El mismo martes con re-test vencido | M11 · M10 · M20 |
| Día de entrenamiento con dolor 8 en la zona lumbar en el chequeo | M13 · M12 · M16 |

## DES-F8-03 · Misiones escondidas y XP por bloque

Cubre: REQ-F8-11, REQ-F7-16, REQ-F5-09

- Una constante `MISIONES_VISIBLES = false` en `src/domain/misiones.ts` (D124). Con `false`, el plan no muestra el panel de misiones, no se genera la lista del día de DES-F8-02 y `marcarMision` devuelve `false`. Las funciones de DES-F8-01 y 02 y sus tests quedan como están, para volver a prenderlas con `true`.
- Bloques (PAR-80): ids `B-CAL`, `B-CIERRE` y `B-CALMA`, registrados en la misma tabla de misiones cumplidas (id `día:B-…`, sin migración). Se cumplen cuando alguna sesión de fuerza hecha del día tiene todas sus propias claves del bloque marcadas (`cal:`, `cierre:`, `calma:`); sin claves, el bloque no se cumple. Las claves se guardan por sesión en la fila del día (`clavesPorSesion`, opcional, sin migración) al terminarla, y se reevalúan al borrar o editar (D32): borrar una sesión saca sus claves y resta solo los bloques que ninguna otra sostiene. Un día anterior al cambio no tiene `clavesPorSesion` y no da bloques al editarlo. Con las misiones escondidas, una lista del día generada antes del cambio ya no cumple misiones; importar valida `clavesPorSesion` y rechaza el archivo entero si viene mal formado (D27).
- XP: los bloques suman 20 cada uno como un evento de tipo misión (mismo orden y mismo tope de DES-D3-01). Las misiones ya cumplidas siguen en la base y suman como siempre. Para no pagar dos veces lo mismo en el día del cambio, M02 y `B-CAL` del mismo día cuentan una vez, y lo mismo M03 y `B-CIERRE`.
- La explicación de la XP nombra el bloque ("Calentamiento completo", "Refuerzo de postura completo", "Estiramientos completos"), no una misión.
- Resumen de cierre: XP de la sesión = XP total después de terminar − XP total antes (misma `xpTotal`), sin contar la misión semanal si la sesión cruza el lunes 04:00. Debajo de la cuenta: "+N XP", el nivel y una barra con lo que falta para el siguiente (`nivelDe`). Si N = 0 o hubo recorte, el motivo sale del evento: `otra-fuerza` → "Esta no suma XP porque la de fuerza de hoy ya contó. El entrenamiento queda guardado igual."; `tope-diario` → "Por hoy ya no suma más XP. Lo que hiciste queda guardado.". En el nivel máximo, sin barra.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Lista fija con cómo se cumple cada misión.
- [x] OK de Mauro a la lista y a los textos.
