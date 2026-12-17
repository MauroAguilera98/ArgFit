---
version: 0.13.0
---

# F8 · Misiones y racha (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.5.0 (F8, P1, P4, PAR-04 a PAR-06, PAR-50 a PAR-56).

Changelog: 0.13.0 (2026-12-17) Mauro (2026-12-17): "Saca la explicación redundante “cada sesion de fuerza carga un disco de cada lado”, “x dias entrenados en las ultimas x semanas”, “ semanas cumplidas x de y”, “con 4 la semana queda cumplida…” , “las semanas en pausa no la cortan”" (DES-D4-54): REQ-F8-10, la tarjeta "Tu semana" no lleva "Con N la semana queda cumplida y suma 150 XP al cerrar…" ni "Las semanas en pausa no la cortan" (TST-F8-024). Las reglas de la semana y la racha no cambian. 0.12.0 (2026-12-16) D146, decisión de Mauro ("Las dos cosas"; TASK-D2-10, lote 173): REQ-F8-06, el motivo de la pausa (opcional) se elige entre opciones fijas, sin motivo, viaje, lesión, enfermedad u otro, y se guarda solo su código, nunca texto libre (detalle y tests en REQ-F9-15, TST-F9-069). 0.11.0 (2026-12-13) D142 (en los ejercicios por segundos no se pide RIR): REQ-F8-02, la misión "Anotá el RIR de todas tus series" ignora las series por segundos (TST-F8-036); las misiones siguen escondidas (D124). 0.10.0 (2026-12-09) D130, Mauro (2026-12-09): "'vuelta a la calma' tiene que tener un nombre acorde a lo que significa el post entreno" y el cierre de postura "debería ser algo más específico a lo que buscan los ejercicios": la vuelta a la calma pasa a llamarse "Estiramientos" y el cierre de postura, "Refuerzo de postura" `[SUPUESTO: los dos nombres los confirma Mauro]`; solo cambia el nombre. (REQ-F8-11 y sus TST). 0.9.0 (2026-12-08) Mauro (tarjeta "Los 6 y también 7 a 9" de la auditoría de pantallas): REQ-F8-10, la semana, la racha y las semanas anteriores pasan a Evolución y la sección del Plan se llama "Pausas y descarga"; TST-F8-024 reescrito con su OK (mismo contenido, otra pantalla), TST-F8-030 y 032 con el nombre nuevo. 0.8.0 (2026-12-08) D124 (Mauro, tarjeta): REQ-F8-11, misiones escondidas y XP por bloque completo (TST-F8-033 a 035). 0.7.1 (2026-12-08) Pedido de Mauro ("el botón declarar otra pausa no sirve de nada"): con una pausa vigente no se ofrece otra; TST-F8-030 y 031 reescritos. Pedido de Mauro ("sacá eso que marca una pausa pasada"): la lista muestra solo las pausas en curso o por empezar; las pasadas se marcan en la constancia de Evolución (REQ-F10-11) (TST-F8-032). 0.7.0 (2026-12-08) Pedido de Mauro: con una pausa en curso o por empezar, el formulario de una pausa nueva queda plegado (REQ-F8-10, TST-F8-030 y 031). 0.6.0 (2026-12-07) D97 (Mauro, opción a): terminar una pausa la termina ya, con un aviso antes de confirmar; la semana actual vuelve a contar (REQ-F8-06, TST-F8-028 y 029). 0.5.0 (2026-12-07) D77: REQ-F8-06 con el tope de 4 semanas de pausa en cualquier tramo de 8 (TST-F8-016 reescrito por decisión de Mauro; TST-F8-026 y 027 nuevos). 0.4.0 (2026-12-03) D71: misiones de hoy plegables (REQ-F8-09, TST-F8-022 y 023) y "Semana y pausas" en tarjetas (REQ-F8-10, TST-F8-024 y 025). 0.3.0 (2026-12-02) D32 respondida por Mauro (a): REQ-F8-03. 0.2.0 (2026-12-02) D26: los 150 XP de la misión semanal van aparte del tope diario de PAR-06 (REQ-F8-03, TST-F8-021). 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que entrena, quiero una razón chica para abrir la app cada día, alineada con mi plan.
- Como persona que se enfermó, quiero pausar sin perder mi racha.
- Como persona que no cumplió una misión, quiero que no pase nada malo.

## Requisitos

### REQ-F8-01 · Tres misiones diarias desde el plan · Should

EL SISTEMA DEBE generar a las 04:00 de cada día (PAR-55) 3 misiones diarias que salen del plan (PAR-50): en día de entrenamiento, al menos una es "completá la sesión de hoy"; en día de descanso, son livianas (caminar, respirar, movilidad suave). Las misiones se eligen de una lista fija con una regla determinista: los mismos datos dan las mismas misiones. `[SUPUESTO: la lista de misiones se arma en el diseño; Mauro la aprueba]`

#### TST-F8-001 · feliz
Dado un martes de entrenamiento con cadera como zona débil
Cuando la persona abre la app a las 08:00
Entonces ve 3 misiones, entre ellas "completá la sesión de hoy" y una de movilidad de cadera

#### TST-F8-002 · negativo
Dado un día de descanso
Cuando la persona abre la app
Entonces ninguna misión pide entrenar fuerza

#### TST-F8-003 · borde
Dado las misiones del lunes
Cuando la persona abre la app el martes a las 03:00
Entonces todavía ve las misiones del lunes

### REQ-F8-02 · Las misiones se cumplen solas · Should

CUANDO un registro cumple una misión (sesión terminada, minutos de movilidad, chequeo hecho), EL SISTEMA DEBE marcarla cumplida y sumar 20 XP (PAR-04), dentro del tope diario (PAR-06). Las misiones sin registro posible (caminar, respirar) se marcan con 1 toque. Una misma misión da XP una sola vez.

#### TST-F8-004 · feliz
Dado la misión "completá la sesión de hoy"
Cuando la persona termina la sesión
Entonces la misión queda cumplida y suma 20 XP

#### TST-F8-005 · negativo
Dado una misión ya cumplida
Cuando la persona la toca de nuevo o termina otra sesión
Entonces no suma XP otra vez

#### TST-F8-006 · borde
Dado un chequeo de dolor de 5 que adaptó la sesión (REQ-F6-10)
Cuando la persona termina la sesión adaptada
Entonces "completá la sesión de hoy" queda cumplida

#### TST-F8-036 · borde
Dado la misión "Anotá el RIR de todas tus series" y una sesión con series por reps con RIR y series por segundos sin RIR (D142)
Cuando la persona termina la sesión
Entonces la misión queda cumplida, porque las series por segundos no piden RIR
Y una serie por reps sin RIR la sigue impidiendo, y una sesión con solo series por segundos no la cumple

### REQ-F8-03 · Misión semanal · Should

CUANDO la semana termina (lunes 04:00) con al menos 2/3 de las sesiones planificadas hechas, redondeado para arriba (PAR-53), EL SISTEMA DEBE sumar 150 XP (PAR-05) a esa semana, aparte del tope diario de PAR-06 (D26). Si después se borra una sesión y la semana deja de llegar a ese mínimo, los 150 XP se restan (D32).

#### TST-F8-007 · feliz
Dado un plan de 3 días y 2 sesiones hechas
Cuando termina la semana
Entonces la semana queda cumplida y suma 150 XP

#### TST-F8-008 · negativo
Dado un plan de 4 días y 2 sesiones hechas
Cuando termina la semana
Entonces la semana no queda cumplida (hacían falta 3) y no suma XP

#### TST-F8-021 · borde
Dado una semana cumplida cuyo domingo ya sumó 250 XP
Cuando la semana cierra el lunes a las 04:00
Entonces la misión semanal suma 150 XP completos

### REQ-F8-04 · No cumplir no castiga · Should

SI una misión vence sin cumplirse, ENTONCES EL SISTEMA NO DEBE restar XP, rachas ni rangos, ni mostrar mensajes de culpa, cuentas regresivas ni urgencia (PAR-52, P4). Medida: 0 textos de la app con culpa o urgencia en la revisión de textos.

#### TST-F8-009 · feliz
Dado 3 misiones del lunes sin cumplir
Cuando llega el martes
Entonces aparecen las 3 del martes y la XP no cambió

#### TST-F8-010 · negativo
Dado el catálogo de textos de la app
Cuando se revisa con la lista de palabras prohibidas (por ejemplo "perdiste", "última oportunidad", "fallaste")
Entonces no aparece ninguna

### REQ-F8-05 · Racha semanal · Should

EL SISTEMA DEBE contar la racha como semanas cumplidas seguidas (PAR-54): una semana no cumplida la corta a 0, una semana de pausa la deja igual. La racha no se compra ni se recupera.

#### TST-F8-011 · feliz
Dado una racha de 5 semanas
Cuando termina una semana cumplida
Entonces la racha pasa a 6

#### TST-F8-012 · negativo
Dado una racha de 5 semanas
Cuando termina una semana no cumplida
Entonces la racha pasa a 0

#### TST-F8-013 · borde
Dado una racha de 5 semanas y la semana siguiente en pausa
Cuando termina la pausa
Entonces la racha sigue en 5

### REQ-F8-06 · Pausas declaradas · Should

EL SISTEMA DEBE permitir declarar una pausa de 1 a 4 semanas seguidas (PAR-56), con un motivo opcional elegido entre opciones fijas ("Sin motivo", "Viaje", "Lesión", "Enfermedad", "Otro"), del que se guarda solo el código y nunca texto libre (D146, REQ-F9-15), que empieza en la semana actual o en una futura, se puede terminar antes y no tiene límite por año. SI con la pausa nueva quedaran más de 4 semanas en pausa dentro de algún tramo de 8 semanas seguidas, ENTONCES EL SISTEMA DEBE rechazarla y decir desde qué semana se puede declarar (D77). Durante la pausa no hay misiones de entrenamiento, la racha queda congelada y Disciplina no cuenta esas semanas. Al volver, la carga sigue REQ-F6-07 (D13). `[SUPUESTO: la semana actual se puede declarar en pausa aunque ya haya empezado; las semanas pasadas no]` CUANDO la persona termina una pausa que ya está corriendo, EL SISTEMA DEBE avisarle antes de confirmar que la semana actual vuelve a contar para la racha y, si confirma, sacar de la pausa la semana actual y las que faltaban (D97). Una pausa que todavía no empezó se cancela sin ese aviso; una que ya pasó no se puede terminar. `[SUPUESTO: la lista de misiones de hoy ya está guardada (REQ-F8-01) y no se rehace al terminar la pausa; las misiones de entrenamiento vuelven al día siguiente]`

#### TST-F8-014 · feliz
Dado una persona que se enferma un miércoles
Cuando declara pausa por 2 semanas
Entonces la semana actual y la siguiente quedan en pausa y la racha no se corta

#### TST-F8-015 · negativo
Dado una persona
Cuando intenta declarar una pausa de 5 semanas o una pausa para la semana pasada
Entonces el sistema lo rechaza y explica el rango válido

#### TST-F8-016 · borde
Dado una pausa de 4 semanas que ya terminó
Cuando la persona declara otra pausa la semana siguiente
Entonces el sistema la rechaza y dice desde qué semana puede declararla

#### TST-F8-028 · feliz
Dado una persona con una pausa que cubre la semana actual
Cuando elige terminar la pausa y confirma después de leer el aviso
Entonces la semana actual y las que faltaban dejan de estar en pausa
Y la semana actual vuelve a contar para la racha

#### TST-F8-029 · negativo
Dado el aviso de terminar la pausa abierto
Cuando la persona elige seguir en pausa
Entonces la pausa queda como estaba

#### TST-F8-026 · feliz
Dado una pausa de 4 semanas que terminó hace 4 semanas
Cuando la persona declara otra pausa de 4 semanas
Entonces se permite

#### TST-F8-027 · borde
Dado una pausa de 1 semana que terminó la semana pasada
Cuando la persona declara una pausa de 3 semanas, y cuando declara una de 4
Entonces la de 3 se permite y la de 4 se rechaza

### REQ-F8-07 · Las misiones nunca empujan contra la seguridad · Must

EL SISTEMA NO DEBE proponer misiones que pidan más carga, más series que las del plan, una segunda sesión de fuerza en el día ni entrenar un ejercicio bloqueado o con dolor del día de 4 o más.

#### TST-F8-017 · feliz
Dado el catálogo de misiones
Cuando se revisa
Entonces ninguna pide carga, series extra ni una segunda sesión

#### TST-F8-018 · negativo
Dado un chequeo de dolor de 7 (proponer descanso)
Cuando se generan las misiones del día
Entonces son las de día de descanso

### REQ-F8-08 · Zona horaria y reloj · Should

EL SISTEMA DEBE calcular días y semanas con la hora local del dispositivo. SI la zona horaria o el reloj cambian, ENTONCES NO DEBE generar misiones duplicadas para un mismo día ni dar dos veces la XP de una misión.

#### TST-F8-019 · feliz
Dado una persona que viaja de Buenos Aires a Madrid
Cuando abre la app al llegar
Entonces ve las misiones del día local, sin duplicados

#### TST-F8-020 · negativo
Dado una misión cumplida hoy
Cuando el reloj se atrasa 6 horas
Entonces la misión no se puede volver a cumplir ni sumar XP

### REQ-F8-09 · Misiones de hoy plegables · Should

EL SISTEMA DEBE mostrar las misiones de hoy como un panel que se abre y se cierra con un toque, cerrado al entrar a la pantalla, cuyo título dice cuántas van cumplidas (por ejemplo, "Misiones de hoy · 1 de 3"). Abierto, cada misión dice con texto su estado y, si es de "1 toque", tiene su botón "Hecha" (REQ-F8-01). Abrir o cerrar el panel NO DEBE cambiar el estado de ninguna misión ni dar XP (D71).

#### TST-F8-022 · feliz
Dado tres misiones de hoy, una cumplida
Cuando la persona abre "Tu plan"
Entonces ve el panel cerrado con "Misiones de hoy · 1 de 3"
Y al tocarlo ve las tres con su estado y, al tocar "Hecha" en una de 1 toque, el título pasa a "2 de 3"

#### TST-F8-023 · negativo
Dado el panel abierto con una misión pendiente
Cuando la persona lo cierra y lo vuelve a abrir
Entonces la misión sigue pendiente y no sumó XP
Y el lector de pantalla anuncia el panel como abierto o cerrado

### REQ-F8-10 · Semana en Evolución y pausas en tarjetas · Should

EL SISTEMA DEBE mostrar en Evolución, debajo de la constancia, una tarjeta de la semana en curso con una barra de progreso (sesiones hechas sobre las planificadas, con la marca del mínimo de PAR-53) y su texto ("Llevás 2 de 4 sesiones"), la racha como una insignia, sin textos que expliquen cuándo se cumple la semana ni qué pasa con la racha en una pausa (pedido de Mauro, 2026-12-17, DES-D4-54), y las semanas anteriores como filas con su estado escrito, plegadas detrás de "Semanas anteriores" (cerrado al entrar); y en "Pausas y descarga", la sección del Plan que antes se llamaba "Semana y pausas" y que ya NO DEBE mostrar la semana, la racha ni las semanas anteriores (Mauro, 2026-12-08: el historial va en Evolución), una tarjeta de pausas donde se elige cuándo empieza y cuántas semanas dura con opciones táctiles de 44 px, sin listas desplegables, y el botón "Declarar pausa" en amarillo sol (D71). Las reglas de las pausas no cambian (REQ-F8-06).

MIENTRAS haya una pausa en curso o por empezar, EL SISTEMA NO DEBE mostrar debajo de ella las opciones ni un botón para declarar otra; al terminarla o cancelarla vuelven las opciones de siempre, con las mismas reglas. Cada pausa en curso o por empezar se muestra como una fila con sus fechas ("Del 30 nov al 13 dic"), el motivo y su estado escrito (en curso, por empezar); las que ya pasaron o se terminaron antes no se listan, porque quedan marcadas en la constancia de Evolución (REQ-F10-11) (pedidos de Mauro, 2026-12-08).

#### TST-F8-024 · feliz
Dado una semana con 2 de 4 sesiones hechas y mínimo de 3
Cuando la persona abre Evolución
Entonces ve, debajo de la constancia, la barra a la mitad con la marca del mínimo y el texto "Llevás 2 de 4 sesiones"
Y ve la racha en una insignia y, al abrir "Semanas anteriores", las semanas anteriores con "cumplida" o "sin cumplir" escrito
Y no ve "Con 3 la semana queda cumplida…" ni "Las semanas en pausa no la cortan"
Y "Pausas y descarga" no muestra la semana, la racha ni las semanas anteriores

#### TST-F8-025 · negativo
Dado una pausa que se superpone con otra ya declarada
Cuando la persona toca "Declarar pausa"
Entonces ve el error de REQ-F8-06 junto a las opciones y la pausa no se guarda

#### TST-F8-030 · feliz
Dado una pausa en curso o una que todavía no empezó
Cuando la persona abre "Pausas y descarga"
Entonces ve la pausa con su estado y "Terminar pausa" o "Cancelar pausa"
Y no ve "Empieza", "Semanas", el motivo ni ningún botón para declarar otra

#### TST-F8-031 · negativo
Dado una pausa en curso
Cuando la persona busca declarar otra antes de terminarla
Entonces no encuentra cómo hacerlo
Y al terminar la que corre vuelven las opciones para declarar una nueva

#### TST-F8-032 · negativo
Dado una pausa que ya pasó y otra terminada antes
Cuando la persona abre "Pausas y descarga"
Entonces no ve ninguna de las dos en la lista
Y ve "No tenés pausas en curso ni por empezar." y las opciones para declarar una nueva

### REQ-F8-11 · Misiones escondidas · Should

MIENTRAS las misiones están escondidas (D124, hasta que Mauro diga lo contrario), EL SISTEMA NO DEBE mostrar ni generar las misiones diarias ni aceptar misiones de 1 toque, y DEBE sumar 20 XP (PAR-80) por cada bloque completo de una sesión de fuerza hecha (calentamiento, refuerzo de postura y estiramientos, con todos sus pasos marcados), una vez por bloque y día lógico, dentro del tope diario (PAR-06). Borrar o editar la sesión vuelve a evaluar sus bloques y resta los que dejan de cumplirse (D32). La XP de misiones ya cumplidas NO DEBE restarse, y la misión semanal (REQ-F8-03) y la racha (REQ-F8-05) siguen igual.

#### TST-F8-033 · feliz
Dado una sesión de fuerza hecha con todo el calentamiento, todo el refuerzo de postura y todos los estiramientos marcados
Cuando la persona la termina
Entonces suma 100 XP de la sesión y 60 XP de los tres bloques
Y la pantalla del plan no muestra el panel de misiones de hoy

#### TST-F8-034 · negativo
Dado una sesión de fuerza hecha con 2 de 3 pasos de los estiramientos marcados y una segunda sesión de fuerza el mismo día con todo el calentamiento
Cuando se calcula la XP del día
Entonces los estiramientos no suman
Y el calentamiento suma 20 XP una sola vez en el día

#### TST-F8-035 · borde
Dado una persona con 3 misiones cumplidas ayer (60 XP) y una sesión de hoy con su calentamiento completo
Cuando se esconden las misiones y después borra la sesión de hoy
Entonces conserva los 60 XP de ayer
Y pierde los 20 XP del calentamiento de hoy

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Una misión empuja a entrenar con dolor o de más. | REQ-F8-07. |
| Lastima | La racha presiona a entrenar enfermo. | Pausas declaradas (REQ-F8-06) y racha semanal en vez de diaria. |
| Pierde datos | Cambio de reloj duplica o borra misiones. | REQ-F8-08. |
| Filtra datos | No aplica: todo queda en el dispositivo (P2). | — |

## Casos de uso indebido

- Declarar pausas seguidas para no cortar nunca la racha: se permite; la racha no da XP y Disciplina no cuenta esas semanas.
- Marcar misiones manuales sin hacerlas: 20 XP por misión dentro del tope diario.

## Fuera de alcance de F8

- Notificaciones push y recordatorios con la app cerrada.
- Misiones con amigos, jefes o eventos.
- Comprar o recuperar rachas.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | XP de misión una sola vez: TST-F8-005, 020. |
| Tiempo | Sí | 04:00: TST-F8-003. Fin de semana: REQ-F8-03. Zona horaria y reloj: REQ-F8-08. Semanas sin entrenar: REQ-F8-05, 06. |
| Reglas | Sí | 2/3 redondeado: TST-F8-007, 008. Tope diario: REQ-F8-02. |
| Seguridad física | Sí | REQ-F8-07. |
| UI | Sí, en parte | Misiones con 1 toque, PAR-65, por la DoD. |
| Rendimiento | No | Pocas misiones por día. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: XP, semanas, horas, textos prohibidos.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.5.0.
- [ ] Lista de misiones: se arma en el diseño y la aprueba Mauro.
