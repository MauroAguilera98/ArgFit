---
version: 0.12.0
---

# F5 · Registro de la sesión (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/requisitos/F5-registro-sesion.md` 0.2.0, PAR-34, PAR-40 y PAR-66. Cubre los requisitos de F5 que no estaban en D1 ni D2, como pidió la revisión crítica. Los datos están en D2 y las reglas en D3.

Changelog: 0.12.0 (2026-12-12) DES-F5-02, pedido de Mauro (2026-12-12, auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"): el descanso es una barra fija al pie, sin ventana ni foco atrapado, que se va sola a los 4 s del cero; la pantalla no se apaga durante la sesión (Wake Lock) y el descanso en curso se retoma tras una recarga (`sessionStorage`). `[SUPUESTO]` lo revisa Mauro en el PR. 0.11.0 (2026-12-10) D133: DES-F5-01, "por mancuerna" junto a la carga de los ejercicios con dos mancuernas. 0.10.0 (2026-12-08) DES-F5-07: entrar directo a la sesión desde el plan (REQ-F5-26). 0.9.0 (2026-12-08) DES-F5-02: el aviso del descanso vibra y solo sin vibración suena (dos pitidos), pedido de Mauro. 0.8.0 (2026-12-08) DES-F5-06: la calculadora no se ofrece por encima del tope de carga de PAR-40 (revisión crítica). D122: DES-F5-06, calculadora de discos (REQ-F5-24). 0.7.0 (2026-12-08) DES-F5-01: el dolor al lado de "Hecha" y etiquetas cortas; DES-F5-02: aviso del descanso con sonido y recordado (pedido de Mauro). 0.6.0 (2026-12-07) D109: DES-F5-05, series de aproximación. 0.5.1 (2026-12-07) DES-F5-01: tras la revisión crítica, los tamaños del valor principal son fluidos y van por variables del tema. 0.5.0 (2026-12-07) DES-F5-01: la serie en foco, con el valor principal en grande (REQ-F5-22, reforma 2 de la propuesta de interfaz). 0.4.0 (2026-12-07) DES-F5-02: el resumen de cierre abre con la cuenta en grande (REQ-F5-09, reforma 5 de la propuesta de interfaz). 0.3.2 (2026-12-03) DES-F5-01 cubre REQ-F5-17. 0.3.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.3.0 (2026-12-02) Tercera revisión crítica: la serie con dolor se guarda antes de preguntar la zona; sin alternativa; dolor en zona no declarada (D38, recomendada). 0.2.0 (2026-12-02) Segunda revisión crítica: la alternativa por dolor va en la misma posición con su propio id de serie, parseo de números con coma, chequeo de zonas del día (DES-F5-04) y sesión olvidada que no se cierra sola. 0.1.0 (2026-12-02) primer borrador, a partir de la revisión de dos verificadores críticos.

## DES-F5-01 · Registrar una serie

Cubre: REQ-F5-01, REQ-F5-02, REQ-F5-10, REQ-F5-17, REQ-F5-22, REQ-F6-03

- Junto al campo del RIR, un `<details>` "¿Qué es el RIR?" plegado (summary de 44 px) con el texto de REQ-F5-17: define el RIR con un ejemplo y dice para qué se pide; no habla de cargas ni de salud.

- Cada serie aparece precargada con la carga sugerida (DES-D3-03) o la de la serie anterior, las reps del tope del rango y el último RIR. Si se repite todo, confirmar es 1 toque sobre "Hecha" (PAR-66: 3 toques o menos contando abrir el ejercicio).
- Cambiar un valor: botones − y + de 44 × 44 px (carga de a un paso del equipo, reps de a 1, RIR de a 1) y el teclado numérico decimal al tocar el número; acepta "82,5" y "82.5" (parseo de D2). 2 toques o menos por valor.
- Validación con `validarSerie` de `domain/validacion.ts` (PAR-40, y en lb el rango convertido): un valor fuera de rango deja el botón deshabilitado y muestra el rango válido debajo del campo; la serie no se guarda.
- Dolor: 1 toque abre la escala de 0 a 10 y 1 toque elige; "punzante" es un toque más. Con 4 o más o punzante, `reaccionDolor` (DES-D3-04) corre **antes** de guardar: la serie y el bloqueo, si toca, se guardan juntos con la zona en blanco; después la app pregunta la zona (1 toque), la agrega a la serie, corta el ejercicio y propone la alternativa filtrada también por esa zona, o dice que no hay y sigue con el próximo. (D38, respondida por Mauro: a) Si la zona no estaba declarada, ofrece declararla (1 toque) y, mientras, aplica el modo estricto a los ejercicios de carga alta para esa zona por 14 días. La alternativa ocupa la misma posición del ejercicio cortado; su id de serie lleva su propio `ejercicioId`, así las series del ejercicio cortado no se pisan (DES-D2-02). Editar una serie ya guardada corre la misma reacción y puede escribir un bloqueo, nunca borrarlo.
- "Por mancuerna" (D133): `dosMancuernas(ficha)` en `src/catalogo/biblioteca.ts`, pura: equipo "mancuernas", paso en kg (no por repeticiones) y nombre que dice "mancuernas" (hoy EJ-007, 009, 010, 017, 026, 027, 035, 037, 040, 053, 054, 066 y 078; un test fija la lista). Los ejercicios propios no lo llevan. La ficha de la sesión lleva el dato y la serie muestra "por mancuerna" debajo del número de la carga y su unidad (en la misma fila partiría los botones a 360 px), asociado al campo como descripción accesible (`aria-describedby`); el nombre del campo no cambia. Las marcas de fuerza (DES-F3-02) usan la misma función.
- Carga escrita sobre el tope semanal: aviso y confirmación antes de guardar (DES-D3-03).
- Serie compacta (TST-F5-068): el botón del dolor y "Hecha" van en una fila (`.serie-cierre`, separación `--espacio-botones`); el contenedor de `EscalaDolor` es `display: contents`; con la escala abierta, los números y el aviso ocupan todo el ancho y "Hecha" pasa debajo de ellos, sin `order`, así el orden en pantalla es el del teclado y el lector. La etiqueta de la carga queda solo para el lector (la unidad está al lado del número) y la del RIR se ve "RIR", con "(repeticiones que te quedaban)" solo para el lector. "¿Qué es el RIR?" no cambia.
- Serie en foco (REQ-F5-22): en `Serie.tsx`, el primer campo del formulario (carga si el modo es kg; si no, repeticiones o segundos) se dibuja como principal: número en la tipografía de títulos, grande, con la unidad al lado y los botones − y + a los costados. Los tamaños son fluidos y salen de dos variables de `tema.css` (`--serie-numero`, de 1,75 rem a 3 rem; `--serie-paso`, de 44 a 56 px), para que con pantalla angosta o zoom el número se achique en vez de cortarse; si aun así no entra junto a los botones, la fila se parte en renglones. Los campos restantes van en una grilla de dos columnas desde 360 px, con menos relleno a los costados para que entren 3 cifras. Solo cambian clases y estilos: mismos `label`, `id`, `aria-label`, validación, pasos, diálogo de tope semanal y escala de dolor. Los campos siguen fijando su tamaño con `style`, como el resto del formulario.

## DES-F5-02 · Descanso, terminar y sesiones de movilidad

Cubre: REQ-F5-09, REQ-F5-11, REQ-F5-12

- Temporizador de descanso: arranca al confirmar la serie con el descanso del ejercicio; botones "saltear" y "+15 s"; al terminar, vibración o sonido opcional (respeta el modo silencio). Es una barra fija (`section.descanso-barra`, región "Descanso" con su título solo para el lector), no una `Ventana`: no mueve el foco al aparecer ni lo atrapa, y la serie siguiente queda a la vista y se confirma con la cuenta corriendo (confirmar reinicia la cuenta, TST-F5-026). En el teléfono va encima de `.nav-inferior` (`bottom: calc(var(--alto-nav) + env(safe-area-inset-bottom, 0px))`); en escritorio (960 px o más), al pie, a la derecha de la columna de navegación (`left: var(--ancho-lateral)`). Lleva el aro chico con la cuenta (DES-D4-10), "Pausar" o "Seguir", "+15 s", "Saltear" (nombre accesible "Saltear descanso") y la casilla "Avisarme al terminar" `[SUPUESTO]`. Mientras está a la vista, la pantalla pone `data-descanso="curso"` en el `html` y su alto medido en `--alto-descanso`: el cuerpo y el `scroll-padding-bottom` suman ese alto, así el final de la sesión ("Terminar sesión") se lleva por encima de la barra y un campo con foco no queda debajo (PV-10). Al llegar a cero avisa (como siempre) y la barra se va sola a los `CIERRE_TRAS_CERO_MS` (4000 ms `[SUPUESTO]`); "+15 s" en ese rato la vuelve a poner en marcha y cancela el cierre (TST-F5-095 y 096).
- Descanso que sobrevive (TST-F5-098 y 099): el fin absoluto vive en `sessionStorage` (`argfit-descanso`: id de la sesión, fin en ms, total en s y, en pausa, los segundos que quedaban), no en una referencia del componente. Se escribe al empezar, pausar, seguir y sumar 15 s; se borra al llegar a cero, al saltear, al terminar la sesión, al cambiar de etapa y con un corte por dolor. Al abrir la sesión (`Sesion.tsx`) se lee: si es de esa sesión y el fin no pasó, la barra aparece con lo que falta (o en pausa con lo que quedaba); si pasó, se borra y no aparece. Desmontar la pantalla no lo borra (una recarga o un remontaje lo tienen que encontrar). No es un dato personal: no va a IndexedDB ni a la exportación y se pierde al cerrar la pestaña.
- Pantalla encendida (TST-F5-097, `pantallaEncendida.ts`): mientras la sesión de fuerza o de movilidad está abierta (antes del resumen) y la pestaña a la vista, se pide `navigator.wakeLock.request("screen")`; el navegador lo suelta al ocultarse la pestaña, y en cada `visibilitychange` a visible se vuelve a pedir. Al terminar o desmontar se suelta. Sin `wakeLock` o si la promesa falla, no pasa nada: sin aviso ni error en pantalla. Aviso (`avisoDescanso.ts`, TST-F5-065): si `navigator.vibrate` existe y acepta el patrón, vibra y no suena; si no existe (Safari en iPhone), devuelve `false` o falla, dos pitidos cortos con Web Audio (`PITIDOS`). La opción dice "(vibración)" o "(sonido, este teléfono no vibra desde la app)". El audio se habilita dentro de un toque (al tildar el aviso y en cada "Hecha"), porque Safari no deja sonar audio sin gesto. La elección se guarda en `localStorage` (`argfit-aviso-descanso`), como el tema: no es un dato personal, no viaja en la exportación y "Borrar todo" la limpia. Antes se perdía en cada serie, porque cada descanso es un componente nuevo. Solo con la app abierta. No es una cuenta regresiva de urgencia: no bloquea nada ni cambia la XP.
- Terminar: resumen con series hechas sobre planificadas, ejercicios cortados por dolor y la próxima carga de cada ejercicio con su explicación. Completa si se hicieron todas las series planificadas; si no, incompleta (PAR-02). El día lógico es el del inicio (DES-D2-07). El festejo pendiente, si hay, aparece después del resumen (DES-D3-08).
- Cuenta en grande (reforma 5 de la propuesta de interfaz): `Resumen.tsx` abre la tarjeta de estado con lo hecho en la tipografía de títulos y "de N series" o "de N ejercicios" al lado. Es decorativa para el lector de pantalla (`aria-hidden`): el estado (`role="status"`) y la barra ya dicen la cuenta. Sin XP (D60), sin datos nuevos y sin librerías.
- Movilidad, postura, calentamiento y cierre: lista de ejercicios con tiempo o reps y una marca de hecho por ejercicio (1 toque), guardada en la sesión (D2). La sesión de movilidad queda completa si se marcan todos.

## DES-F5-03 · Cargar una sesión olvidada

Cubre: REQ-F5-14

- Desde el historial, "Cargar una sesión de otro día": elegir una fecha de hasta 7 días atrás (nunca futura), la sesión del plan y, si quiere, la duración. Se registra igual que una sesión normal, con el día lógico y el inicio de esa fecha y `creadaEn` = ahora, en estado `cargando después`, al que no le aplica la regla de 12 h (DES-D2-02). Las series con dolor escriben su bloqueo como en una sesión normal.
- Cuenta para la progresión, la XP y la semana de ese día. Si esa semana ya cerró, la misión semanal y la racha se recalculan (son derivadas).

## DES-F5-04 · Chequeo de zonas al empezar

Cubre: REQ-F6-10

- Solo con zonas declaradas. Al tocar "Empezar", antes de la primera serie, una pantalla con una fila por zona y la escala de 0 a 10 (botones de 44 px, sin valor elegido). Con 1 zona, elegir el número es el único toque y sigue sola; con varias, un botón "Seguir" que se habilita cuando todas tienen valor.
- Se guarda en la sesión (`chequeo de zonas`, D2) y corre `adaptarDia` (DES-D3-04). Con 4 o más, muestra qué ejercicios salen y por cuáles se cambian antes de empezar; con 7 o más, propone descansar con el texto de consultar a un profesional y dos botones: "Descansar hoy" (no crea sesión) y "Entrenar igual" (aplica la regla de 4).
- La foto del plan de la sesión es la adaptada, así la XP de "completa" se mide contra lo que se propuso ese día (REQ-F6-10, 100 XP).

## DES-F5-05 · Series de aproximación

Cubre: REQ-F5-23

- `seriesDeAproximacion(cargaDeTrabajo, cargaMinima, paso)` (pura, en `domain/`, aritmética entera en centésimas de kg) devuelve hasta 2 series `{ reps, carga }` según PAR-75: 50 % con 8 reps y 75 % con 4, cada carga redondeada hacia abajo a `cargaMinima + n × paso`; descarta la que queda en 0 kg o bajo la carga mínima, la que iguala a la anterior y la que no es menor que la carga de trabajo. Con carga de trabajo, mínima o paso no válidos devuelve la lista vacía.
- `ejerciciosConAproximacion(filas)` marca el primer ejercicio en kg de cada patrón, en el orden de la sesión.
- La pantalla de la sesión muestra el apartado arriba del formulario de la serie, solo con la preferencia en "sí", nivel intermedio o avanzado, ejercicio marcado y ninguna serie de trabajo en ese puesto de la sesión (tampoco de un ejercicio reemplazado por dolor: después de un corte por dolor no se proponen en ningún ejercicio de esa sesión, porque el reemplazo puede ser de otro patrón). La carga de trabajo es la sugerida que se precarga en la serie. Es solo texto: no escribe en la base, no arranca el descanso y no entra en la foto del plan. En lb se muestra la conversión de siempre (DES-F1-04).

## DES-F5-06 · Calculadora de discos

Cubre: REQ-F5-24

- `discosPorLado(carga, barra, discos)` en `src/domain/discos.ts`, pura y en centésimas de la unidad: si la carga es menor o igual que la barra, devuelve ese caso; si no, busca por programación dinámica la suma por lado más grande que no pasa `(carga − barra) / 2` con discos de sobra de cada peso, y a igual suma la de menos discos. Devuelve los discos de un lado de mayor a menor, el total armado y si es exacto.
- `Serie` muestra el botón secundario "¿Qué discos pongo?" (44 × 44 px o más) debajo de la carga solo si el ejercicio tiene `equipo: "barra"` y el valor del campo se lee como un número mayor que cero y no pasa el tope de carga de PAR-40 (500 kg o su equivalente en lb), así el cálculo queda acotado. Abre la ventana emergente común (D84) con: "Barra de X", "De cada lado: …" y, si no es exacto, "Lo más cercano sin pasarte: X". Un dibujo simple de la barra con los discos de cada lado acompaña el texto con `aria-hidden`.
- Usa el valor escrito en el campo, en la unidad del campo; no escribe en el campo ni en la base.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] OK de Mauro.

## DES-F5-07 · Entrar directo a la sesión

Cubre: REQ-F5-26

- El plan (`Plan.tsx`: "Empezar sesión" cuando la sesión de hoy no está en curso) navega a `/sesion` con el estado del historial `{ empezar: <hora del toque> }`, que vale solo si tiene 10 segundos o menos (cualquier otro valor se ignora y se borra) (mismo mecanismo que `importada` en `rutasPlan.tsx`). "Retomar la sesión de hoy" no lo lleva.
- `SesionRuta` (`rutasSesion.tsx`) lee ese estado al montar y lo consume en el acto: reemplaza la entrada del historial por la misma dirección sin estado, así recargar o volver con atrás no lo encuentran. Lo guarda en un ref de un solo uso.
- Al armar la vista: si el ref está activo, hay sesión hoy con al menos 1 ejercicio, no hay aviso de sesión cerrada sola y no es un rearmado por cambio de descarga, pasa directo a la vista `chequeo` (la de siempre: sin zonas declaradas `ChequeoZonas` empieza sola, como hoy tras "Empezar") y apaga el ref. En cualquier otro caso dibuja la previa de siempre y apaga el ref. Un día sin sesión en el plan sigue con su lista de días.
- No cambia `empezarSesion`, `adaptarDia`, el chequeo ni lo que se guarda. Sin el estado, el comportamiento es idéntico al anterior.
- En el camino directo, si la semana es de descarga y el chequeo se dibuja, la línea "Semana de descarga: la mitad de las series, con el mismo peso." de la previa va arriba del chequeo.
