---
version: 0.7.0
---

# F3 · Evaluación inicial y re-test (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Es código crítico (`CLAUDE.md`): datos de salud y una prueba física (plancha y flexiones). Deriva de `specs/requisitos/F3-evaluacion.md`, PAR-21, PAR-24 a PAR-28 y PAR-39. Los datos van en D2 (`tests`, `puntajesMedidos`, `meta`); los puntajes, en D3 (DES-D3-02). Lote 3 de la Fase 3.

Changelog: 0.7.0 (2026-12-11) DES-F3-03: al terminar un test se pasa directo al resultado con una confirmación (salvo el corte por dolor lumbar) y "Volver" no reabre el test (pedido de Mauro). 0.6.0 (2026-12-10) D134: DES-F3-03 sin el puntaje anterior y con el resumen de las últimas marcas; DES-F3-02, "Cómo se hace" cerrado y "Cuándo parar" a la vista en la resistencia (DES-D4-41). 0.5.0 (2026-12-10) DES-F3-03: el resultado va en tarjetas y "Rehacer ahora" acompaña solo a la sugerencia de re-test (pedido de Mauro, DES-D4-40). 0.4.0 (2026-12-10) D132: DES-F3-02, resultado de las dominadas como lastre y carga por mancuerna en las marcas de fuerza. 0.3.0 (2026-12-08) D119: el chequeo de postura tiene 3 pantallas. 0.2.2 (2026-12-08) D113: flexiones con aviso por hombro, codo o muñeca. 0.2.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.2.0 (2026-12-02) Tercera revisión crítica: flexiones salteadas por zona no dejan el test incompleto; parseo del peso. 0.1.0 (2026-12-02) primer borrador.

## DES-F3-01 · Recorrido del test y guardado por medición

Cubre: REQ-F3-01, REQ-F3-02, REQ-F3-05, REQ-F3-07

- Un test es una fila de `tests` (tipo `movilidad`, `postura`, `resistencia` o `fuerza`) con `completo` falso hasta la última medición. Cada medición confirmada se escribe al tocar "Seguir", en su propia transacción; si se cierra la app, al volver se retoma en la primera medición sin valor.
- **Movilidad:** 10 pantallas (5 zonas × 2 lados), cada una con la foto guía, los criterios de 0 a 4 como 5 botones de 44 px y el texto fijo "Si duele, pará y marcá hasta donde llegaste". La zona = el lado peor (PAR-26).
- **Postura:** 3 pantallas (cabeza, hombros y zona lumbar; sin pelvis desde D119) con foto guía y botones de 0 a 3 (PAR-27).
- **Saltear:** cada pantalla tiene "Saltear esta" y el recorrido tiene "Terminar después"; las mediciones salteadas quedan vacías. Las flexiones salteadas por el aviso de zona (DES-F3-02) quedan marcadas `salteadaPorZona` y no hacen incompleto el test: Resistencia usa solo la plancha. Fuera de eso, un test con alguna vacía queda incompleto: se guarda y se ve en el historial, pero `movilidad(tests)` y compañía usan el último **completo** (DES-D3-02). Sin test completo, F4 usa los valores neutros de REQ-F3-05 y lo dice en la plantilla.

## DES-F3-02 · Resistencia y marcas de fuerza

Cubre: REQ-F3-03, REQ-F3-04

- **Flexiones:** si hay zona hombro, codo o muñeca declarada (D113), primero un aviso de que la prueba carga esa zona con "Hacerla igual" y "Saltear". El número se carga con stepper de 0 a 100.
- **Plancha:** cronómetro en pantalla que mide con `performance.now()` (no con la hora del reloj), botón "Paré" que ocupa la mitad inferior de la pantalla y botón "Me duele la zona lumbar", que corta y guarda el tiempo hasta ahí. Tope 600 s: al llegar, para solo. Si la app pasa a segundo plano, el tiempo que corrió se cuenta igual (se guarda el inicio) `[SUPUESTO]`.
- Sin flexiones, Resistencia usa solo la plancha (PAR-28).
- La referencia de cada ejercicio (flexiones, plancha y cada marca de fuerza) arranca con "Cómo se hace" cerrado (D134). En flexiones, plancha y marcas de fuerza "Cuándo parar" queda fuera del plegable, a la vista (DES-D4-41).
- **Marcas de fuerza:** para cada ejercicio base de PAR-25, carga y reps (1 a 10) de una serie reciente, y el peso corporal (30 a 250 kg, parseo de D2) en la misma fila del test; se guarda el 1RM estimado (PAR-24) con el dato que lo dio. Ningún texto pide ni propone 1 rep al fallo. Si el ejercicio base tiene carga alta para una zona declarada, se pide la marca de su alternativa (`alternativaPara`, DES-F2-02).
- **Dominadas y mancuernas en las marcas (D132):** lo guardado no cambia de forma ni pide migración. `valores.dominada` sigue siendo el 1RM de peso corporal + lastre (PAR-25) y la fila guarda el `pesoCorporal` que lo dio; el resultado se arma con una función pura (`resultadoMarca` en `src/features/evaluacion/MarcasFuerza.tsx`): en las dominadas, lastre = 1RM − peso corporal, a un decimal hacia abajo ("1RM estimado con 29 kg de lastre (96 kg contando tu peso corporal)"); con dos mancuernas, "1RM estimado 26,6 kg por mancuerna". Bajo el campo del lastre: "Solo el peso que te colgás. Tu peso corporal lo suma la app."; el campo de un ejercicio base con dos mancuernas (equipo "mancuernas" en la ficha: hoy solo el remo con apoyo en el pecho, EJ-040) dice "Carga por mancuerna" y, debajo, "Anotá el peso de una sola mancuerna, no la suma de las dos." `[SUPUESTO]` los textos. La marca con mancuernas queda por mancuerna, igual que la carga de la sesión (paso y carga mínima de EJ-040: 2 kg por mancuerna), así el 60 % de la carga inicial (REQ-F6-14) sale en la misma medida. Las dominadas (EJ-044) van por repeticiones y las dominadas con lastre (EJ-045) no tienen marca del test: ninguna recibe una carga en kg que salga de `valores.dominada`.
- Terminar cualquier test completo escribe su `puntajesMedidos` del día en la misma transacción (DES-D3-02).

## DES-F3-03 · Resultado, historial y re-test

Cubre: REQ-F3-06, REQ-F3-08, REQ-F3-09

- **Resultado:** una pantalla con el global de movilidad (0 a 100), cada zona (0 a 4 × 25, lado peor), postura y resistencia, cada uno con rango en texto y color de PAR-21 (tokens con contraste AA en claro y oscuro), la fecha, la asimetría si los lados difieren en 2 o más, los días hasta el re-test, y una acción para rehacer cada test. No muestra el puntaje anterior (D134); la tarjeta de Fuerza resume las últimas marcas guardadas (DES-D4-41). La forma (tarjetas, insignia de rango, barras y dónde va "Rehacer ahora") está en DES-D4-40.
- **Al terminar un test (REQ-F3-09, TST-F3-036, 042 a 044):** movilidad y postura (al resolver la última medición), resistencia y las marcas de fuerza (al guardar) pasan directo al resultado; ya no existen las pantallas "Terminaste el recorrido…", "Listo: plancha de…" ni "Marcas guardadas." con su propio botón. Única excepción: si la plancha se cortó por dolor lumbar, queda la pantalla con el recordatorio (`role="alert"`, mismo texto) y "Ver resultado". Navegación: el resultado abre cada test con `state: { desdeResultado: true }`; al terminar, si la entrada actual tiene esa marca se vuelve con `history.back()` a la entrada del resultado; si no, se reemplaza la entrada del test por `/evaluacion` (`replace`). Así la entrada del test no queda en el historial, "Volver" del resultado vuelve a lo anterior (Mi perfil) y el botón atrás del teléfono hace lo mismo. La confirmación es un renglón `role="status"` arriba del resultado ("Test de movilidad guardado: N de M mediciones.", "Chequeo de postura guardado: N de M mediciones.", "Prueba de resistencia guardada.", "Marcas guardadas."; con todas las mediciones salteadas, "Test de movilidad sin mediciones: no se guardó ninguna." o "Chequeo de postura sin mediciones: no se guardó ninguna."). El id del test se fija al abrir la pantalla (el que estaba a medias o uno nuevo), así retomar un test y guardar la última medición lleva al resultado. Si hubo corte por dolor lumbar en la prueba, el recordatorio sale aunque la plancha se haya cerrado después a mano tras un guardado fallido; se pasa en memoria (una sola vez, como `busquedaBiblioteca.ts`) y no sobrevive a recargar. El festejo no depende de esta pantalla: sale de los datos (DES-D4-40).
- **Historial:** cada test es una fila nueva; nunca se pisa.
- **Sugerencia de re-test:** `sugerirRetest(tests, meta, ahoraEf)` (pura) es verdadera si pasaron 28 días o más desde el último test completo (PAR-39) y la sugerencia no se descartó en la semana actual. Descartar guarda la semana en `meta.retestDescartado`. Se muestra en la pantalla de hoy, sin bloquear nada; la misión M20 sale con la misma regla (DES-F8-02).
- **Recalcular recomendaciones:** al terminar un test completo se corre `recomendaciones` (DES-F4-06) y el resultado muestra "Esto cambia en tu plan" con las propuestas para aceptar una por una; la rutina no cambia sola.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Revisión de dos verificadores críticos y OK de Mauro.
