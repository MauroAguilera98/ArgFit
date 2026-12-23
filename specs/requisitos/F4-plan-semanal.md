---
version: 0.63.0
---

# F4 · Plan semanal (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.9.0 (F4, D1, D9, PAR-03, PAR-10, PAR-38, PAR-55, PAR-57). Usa la biblioteca de F2, las medidas de F3 y las reglas de F6.

Changelog: 0.63.0 (2026-12-23) REQ-F4-08: un cambio de a uno sirve para lo mismo y sumar ejercicios no toca una guardada (D165, TST-F4-197 y 198). 0.62.0 (2026-12-23) REQ-F4-01 y REQ-F4-12: en casa sin equipo, solo cuerpo completo y sin equipo (D164; TST-F4-192 a 196). 0.61.0 (2026-12-23) REQ-F4-08: volver a armar la rutina en una sola propuesta (D161, TST-F4-188 a 191). 0.60.0 (2026-12-23) REQ-F4-01: sesiones de menos de 45 minutos con 2 o 3 series y la aproximación contada en los minutos (D159, TST-F4-185 a 187; TST-F4-036 cambia). 0.59.0 (2026-12-23) REQ-F4-13: el tipo recomendado con 3 días es cuerpo completo en todos los niveles (D158; TST-F4-032 cambia). 0.58.0 (2026-12-23) D156: REQ-F4-39 nuevo, la rutina según el objetivo (TST-F4-178 a 184); REQ-F4-08 también se recalcula al cambiarlo. 0.57.0 (2026-12-23) D156: REQ-F4-06, el tibial y los antebrazos no cuentan como pantorrillas ni como bíceps (TST-F4-177). 0.56.0 (2026-12-23) D156: REQ-F4-01, pantorrillas y core en la semana de cuerpo completo y minutos de los ejercicios de a un lado (TST-F4-171 a 173); REQ-F4-10, las semanas de cuerpo completo de 3 días se alternan (TST-F4-174 y 175); REQ-F4-28, descanso en los accesorios (TST-F4-176). 0.55.0 (2026-12-23) D156: REQ-F4-01, empujes con mancuernas sin banco y dominadas según el equipo (TST-F4-167 y 168); REQ-F4-08, el plan ofrece la variante que pide el historial (TST-F4-169 y 170). 0.54.0 (2026-12-22) Mauro (2026-12-22): "“piernas A” aparece abajo de sesion de hoy. Deberia aparecer en la punta derecha y sesion de hoy en la izquierda": REQ-F4-18, TST-F4-166 nuevo, el título de la sesión de hoy en un renglón. 0.53.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F4-06, aviso de músculos sin ejercicios en la semana (TST-F4-164 y 165); TST-F4-120, el banco en su fila. 0.52.0 (2026-12-22) D154 (auditoría del 2026-12-22): el core por repeticiones de 10 a 15 y más candidatos en casa (TST-F4-163), el azar solo entre los buenos (TST-F4-158), cuerpo completo de 4 días separado (TST-F4-162), volver a armar la división al cambiar de lugar y el nombre que la sigue (TST-F4-159 y 161), y sin empuje, tirón y pierna de 3 días para principiantes en el creador (TST-F4-160). 0.51.1 (2026-12-22) D154: TST-F4-145, con una sesión de fuerza de otro día sin terminar la tarjeta de movilidad lleva a retomarla (antes lo pedía sin decir dónde). 0.51.0 (2026-12-17) Mauro (2026-12-17): "Saca la explicación redundante “cada sesion de fuerza carga un disco de cada lado”, “x dias entrenados en las ultimas x semanas”, “ semanas cumplidas x de y”, “con 4 la semana queda cumplida…” , “las semanas en pausa no la cortan”" (DES-D4-54): REQ-F4-17, sin sesiones la barra no lleva la línea "Cada sesión de fuerza carga un disco de cada lado"; la línea queda solo para la barra cargada y la yapa (TST-F4-046). 0.50.0 (2026-12-17) Mauro: "Que te parece si cuando armamos la rutina, las opciones en vez de estar una bajo la otra las elegimos como una card que se va corriendo a medida que seleccionamos? Asi ocupa menos espacio. Debe poder volver para la izquierda por si queremos cambiar alguna cosa seleccionada"; aceptó la propuesta con el avance arriba, la respuesta marcada al volver y una tarjeta final con las respuestas ("Si perfecto"), y sumó "Si podemos hacer que sea deslizable y con flechas a los costados mejor, para no inundar la card de botones": REQ-F4-38 nuevo con TST-F4-154 a 157. `[SUPUESTO]` el orden de las tarjetas, que "Casa" no pase sola, los textos del resumen y cuánto se corre el dedo. 0.49.0 (2026-12-17) Mauro, sobre los días vacíos al elegir una división ("no me da una rutina aleatoriamente prearmada. Me deja días vacíos. Eso esta bien?"; eligió "Que venga prearmada"): en REQ-F4-20 cada día de la división llega prearmado con ejercicios de la biblioteca, con los filtros y el orden al azar de "Armar al azar" (REQ-F4-27); cambiar de división con ejercicios cargados avisa cuántos se reemplazan y pide confirmar. TST-F4-056 y 057 reescritos por su pedido (lo revisa Mauro en el PR) y TST-F4-153 nuevo. `[SUPUESTO]` qué día de plantilla prearma cada día de división. 0.48.0 (2026-12-17) D152, Mauro (2026-12-17): "En “dias de tu rutina” no puedo elegir, por ejemplo, push a domingo y pull a jueves y piernas A martes. Eso debería poderse, yo puedo hacer cuando quiera los ejercicios": en REQ-F4-10 cada sesión va en cualquier día y en cualquier orden (antes, cada una después de la anterior), sin repetir día; TST-F4-049 y 050 reescritos por su pedido. 0.47.0 (2026-12-17) Mauro: "Sesion de hoy … los ejercicios que haces en la sesion debian ser un desplegable, ahora se ven todos otra vez": en REQ-F4-16 la rutina de la tarjeta de hoy queda plegada bajo "Ver la sesión" en todos los estados, no solo con la sesión terminada (TST-F4-079 reescrito por su pedido). 0.46.0 (2026-12-16) Hallazgo A14 de la auditoría de pantallas: REQ-F4-23, cada campo del creador con su etiqueta y su error en la pantalla junto al campo, atado a él y sin ventanas del sistema; un valor fuera de rango marca solo ese campo y lleva el foco ahí, y un ejercicio bloqueado por dolor al guardar o un cambio de ejercicio rechazado se dicen junto a ese ejercicio (TST-F4-151 y 152). REQ-F4-37 nuevo: la rutina a medio armar se conserva si la persona sale del creador o la app se vuelve a cargar, mientras siga abierta en esa pestaña, y se borra al guardar (TST-F4-149 y 150). `[SUPUESTO]` el borrador vive en la pestaña y no en la base, porque guardar más datos en la base lo decide Mauro; textos del aviso y del botón. 0.45.0 (2026-12-12) Pedido de Mauro ("Y en tu plan, a la barra sacale el texto que dice “ te faltan x sesiones para cargar la barra”"): REQ-F4-17, a mitad de semana la barra no lleva línea de cuántas sesiones faltan; la línea queda para la semana sin sesiones, la barra cargada y la yapa (TST-F4-045). 0.44.0 (2026-12-11) Mauro ("El disco que se suma a las sesiones de fuerza que sea un disco de cada lado por cada sesión, así no se ve disparejo"; sobre la barra completa: "Si, que tenga algo más animado tipo festejo porque hizo la semana completa"): REQ-F4-17 pasa a un par de discos por sesión, uno a cada lado, y festeja la semana completa (TST-F4-045 y 046 reescritos, TST-F4-148 nuevo).
Changelog: 0.43.0 (2026-12-11) Mauro ("En “plan” está el recuadro “tu semana” y luego “esta semana”. Tiene sentido tener las dos?"; eligió la barra fina: "Barra fina pero que sea llamativo y original. Es el primer hook al abrir la app"): REQ-F4-17, el progreso de la semana pasa del semicírculo con el rótulo "Tu semana" a una barra de pesas con un disco por sesión planificada, arriba de todo, con una línea de cuánto falta; TST-F4-045 y 046 reescritos con los mismos datos (lo revisa Mauro en el PR). 0.42.1 (2026-12-11) Mauro: "en 'mi perfil', 'test de movilidad y postura' ya le queda viejo el nombre, sirve para hacer todos los tests. Editalo para que tenga sentido": en REQ-F4-24 el atajo de Mi perfil pasa a llamarse "Tus tests", con la línea "Medí tu movilidad, postura, resistencia y fuerza." (TST-F4-076 y TST-F4-088 con el nombre nuevo; REQ-F4-15 dice "a los tests"). 0.42.0 (2026-12-10) Mauro: "Este pop up esta en una pantalla vacia. Tiene que estar en la pantalla 'mis rutinas' y el pop up optimizado… saca el 'volver a mis rutinas', 'empezar esta rutina' y 'volver a mi plan'. Debe tener un seguir editando y un aceptar. Si quiere dejarla activa puede hacerlo luego… El seguir editando debe volver a la pantalla para editar esta rutina": en REQ-F4-23 la confirmación "Rutina guardada" se muestra sobre Mis rutinas con "Seguir editando" y "Aceptar" (TST-F4-062 y 084 reescritos, TST-F4-146 y 147 nuevos). 0.41.0 (2026-12-10) Mauro: "En 'mi plan' los días de movilidad no ofrecen empezar la sesión de movilidad, hay que ir hasta abajo y tocar varias veces botones… agregá un botón como el de iniciar sesión pero de movilidad, que se distinga del de la rutina": REQ-F4-11 suma la tarjeta "Movilidad de hoy" con "Empezar movilidad" (TST-F4-143 a 145). 0.40.0 (2026-12-10) Mauro (2026-12-10): "Dale sumalo y mergea": en REQ-F4-22 el buscador de "Añadir ejercicios" encuentra por nombre, equipo, músculo y parte del cuerpo, como el de la Biblioteca (REQ-F2-04), con TST-F4-142. 0.39.0 (2026-12-09) Pedido de Mauro ("Al tocar en 'añadir ejercicios', el desplegable 'ya elegidos' aparece abierto, tiene que aparecer cerrado"): en REQ-F4-22 el recuadro "Ya elegidos" arranca cerrado cada vez que se abre el panel (TST-F4-141 nuevo; TST-F4-061 lo abre antes de quitar). 0.38.0 (2026-12-09) D130, Mauro (2026-12-09): "'vuelta a la calma' tiene que tener un nombre acorde a lo que significa el post entreno" y el cierre de postura "debería ser algo más específico a lo que buscan los ejercicios": la vuelta a la calma pasa a llamarse "Estiramientos" y el cierre de postura, "Refuerzo de postura" `[SUPUESTO: los dos nombres los confirma Mauro]`; solo cambia el nombre. Además (Mauro: "al ser opcional y no ser parte de calentamiento-entrenamiento-post entrenamiento debemos preguntarle al usuario cuando arma la rutina si quiere agregar"): REQ-F4-05 depende de la elección guardada con la rutina y REQ-F4-36 nuevo con TST-F4-135 a 140; TST-F4-010 y 011 aclaran que son rutinas sin elección guardada (lo revisa Mauro en el PR). 0.37.0 (2026-12-09) D128 (Mauro, hilo y tarjeta): REQ-F4-04, el calentamiento sale de los ejercicios de la sesión con las zonas débiles primero; TST-F4-008 y 009 reescritos por eso (lo revisa Mauro en el PR) y TST-F4-132 a 134 nuevos. 0.36.0 (2026-12-09) Pedido de Mauro ("Se me va el desplegable por debajo de la barra de abajo y no puedo tocar eliminar"): REQ-F4-25, las opciones del menú de una rutina quedan siempre enteras a la vista y se pueden tocar (TST-F4-129 a 131). 0.35.0 (2026-12-09) Pedidos de Mauro sobre el creador (D127; incluye el bug "cuando apreto el cambiar ejercicio para desplegarlo se rompe la interfaz", TST-F4-125): REQ-F4-33 saca la nota del perfil al tocar "Gimnasio" o "Casa" y ordena el equipo de casa en una grilla pareja (TST-F4-120); REQ-F4-34 con TST-F4-121 a 124, ver la imagen de un ejercicio desde la lista para añadir y desde el día, y el grupo muscular arriba a la derecha. REQ-F4-35 con TST-F4-126 a 128: los ejercicios de cada día en un desplegable ("los días tanto en editar rutina como armándola la primera vez debe tener como desplegable todos los ejercicios del día"). 0.34.0 (2026-12-09) Pedido de Mauro ("si la persona quiere, puede cambiar esa opción para que los ejercicios que aparezcan para elegir y los que usa el botón \"elegir al azar\" tengan sentido … un día no puede ir al gym y quiere armar su rutina de casa", D126): REQ-F4-33 con TST-F4-115 a 119, elegir gimnasio o casa al armar una rutina. 0.33.0 (2026-12-08) Pedido de Mauro ("ese seguir: empezar a entrenar no deberia estar ahi ya"): REQ-F4-15 y REQ-F4-16, sin "Seguir" al pie del plan (después también pidió sacar "hacer el test" y "ver mi personaje": "sacalos"); en un día sin sesión en el plan, una sesión en curso se retoma desde una tarjeta arriba ("Si, hace lo de retomar sesion"); TST-F4-039, 040, 042, 043 y 087 reescritos con su pedido. 0.32.0 (2026-12-08) Mauro (auditoría de pantallas, "Opcion B pero que todo este en un menu desplegable"): REQ-F4-11 y REQ-F4-24, movilidad y postura vuelve a "Tu plan" dentro de un solo panel plegable y Mi perfil pierde la sección "Movilidad" (revierte D103); TST-F4-076, 092, 113 y 114 reescritos con su pedido. La sección "Semana y pausas" se llama "Pausas y descarga" (REQ-F8-10). 0.31.0 (2026-12-08) Pedidos de Mauro ("El pop up de 'Podés empezarla mañana: hoy ya entrenaste con tu plan actual.' Debe tener el boton sceptar a la derecha"; "optimiza el apartado de movilidad en mi perfil. Saca cosas redundantes"): REQ-F4-19 con "Aceptar" a la derecha (TST-F4-110); REQ-F4-11, Movilidad de Mi perfil sin el título "(opcional)" ni la lista de días repetidos (TST-F4-051 a 053 miran el panel y la semana del plan; TST-F4-113 y 114). 0.30.0 (2026-12-08) Pedido de Mauro ("En el apartado 'movilidad' en 'mi perfil' los dias de movilidad tiene que usar el mismo formato de 'dias de tu rutina' de 'mi plan'"): REQ-F4-11 con los días de movilidad como tarjetas y el encabezado del recuadro como en REQ-F4-32 (TST-F4-111 y 112; TST-F4-075 mira el título al cerrar). 0.29.0 (2026-12-08) Pedido de Mauro: en Mis rutinas, lo que impide empezar otra rutina hoy ("Podés empezarla mañana…") va en una ventana emergente con "Aceptar" (REQ-F4-19, TST-F4-110). 0.28.0 (2026-12-08) Pedido de Mauro ("Que 'dias de tu rutina' sea desplegable también"): REQ-F4-32, "Días de tu rutina" plegable (TST-F4-108 y 109); abierto, el encabezado no repite los días ("Cuando se despliegue se pueden ocultar los nombres de los dias"). 0.27.1 (2026-12-08) Revisión crítica de D123: REQ-F4-31 rechaza al revisar nombres largos y ejercicios repetidos en un día; un pausado por dolor sin alternativa se quita de entrada y el desbloqueo va junto con la rutina. 0.27.0 (2026-12-08) D123 (Mauro: exportar e importar rutinas desde Mis rutinas; preguntar antes de cambiar un ejercicio): REQ-F4-30 y REQ-F4-31 (TST-F4-102 a 106). 0.26.0 (2026-12-08) D120: la semana de descarga sale de "fuera de alcance" (va en REQ-F6-17). 0.25.0 (2026-12-08) Pedido de Mauro ("Hay que cambiar el 'en blanco' por 'personalizado' al elegir la rutina para armar"): REQ-F4-20 llama "Personalizado" a la opción de empezar sin división (TST-F4-056). 0.24.0 (2026-12-08) D118: REQ-F4-29, 4 series en los principales para intermedio y avanzado y sin push/pull/piernas de 3 días para principiantes (TST-F4-099 a 101); TST-F4-028 dice el nivel (intermedio). 0.23.1 (2026-12-08) Ejemplo de REQ anonimizado: el ejemplo ya no lleva el nombre de Mauro ni sus datos de salud (repo público). 0.23.0 (2026-12-07) D111: REQ-F4-28, 150 s de descanso en los principales con barra; cuenta en los minutos (TST-F4-097 y 098). 0.22.0 (2026-12-07) D110 (pedido de Mauro: "un generador de rutina aleatoria según los días marcados y la experiencia del usuario"): REQ-F4-27, rutina al azar en el creador, con TST-F4-093 a 096; los supuestos van marcados en el REQ. 0.21.0 (2026-12-07) Reforma 1 de la propuesta de interfaz (Mauro: "Dale seguí como querés"): en REQ-F4-18 la semana pasa de una fila de recuadros a un camino de siete paradas con el día y lo que toca; TST-F4-047, 072 y 073 reescritos con los mismos estados y colores. 0.20.0 (2026-12-07) D103 (pedido de Mauro: "sacarlo de mi plan y pasarlo a mi perfil"): el recuadro de movilidad y postura y su sesión pasan del Plan a Mi perfil (REQ-F4-11, REQ-F4-24, TST-F4-076 reescrito, TST-F4-092). 0.19.0 (2026-12-07) D85: ajustes de pantallas pedidos por Mauro: pestañas fijas (REQ-F4-26, TST-F4-089 y 090), 'Seguir' sin personaje ya visto (REQ-F4-15, TST-F4-086 y 087), divisiones sin días (REQ-F4-20, TST-F4-091), sin 'Mi rutina propia' en el Plan y test de movilidad y postura en Mi perfil (REQ-F4-24, TST-F4-076 reescrito, TST-F4-088). 0.18.0 (2026-12-07) D84: la confirmación de rutina guardada es una ventana emergente (REQ-F4-23, TST-F4-084). 0.17.0 (2026-12-07) D78: REQ-F4-25 Duplicar y eliminar una rutina (TST-F4-080 a 081). 0.16.0 (2026-12-07) Pedido de Mauro en la prueba: con la sesión de hoy terminada, la rutina queda plegada bajo "Ver la sesión" con una flecha hacia abajo (REQ-F4-16, TST-F4-078 y 079); TST-F4-048 dice "Ya terminaste la sesión de hoy". 0.15.0 (2026-12-03) D71: Plan con tarjetas de opción y contador de días (REQ-F4-12, TST-F4-070 y 071), recomendación coherente con los días elegidos (REQ-F4-13), semana con "hecho" y "pasó" (REQ-F4-18, TST-F4-047 reescrito por pedido de Mauro, TST-F4-072 y 073), recuadro de movilidad plegable (REQ-F4-11, TST-F4-074 y 075) y atajos como tarjetas (REQ-F4-24, TST-F4-076 y 077). 0.14.0 (2026-12-03) D68: REQ-F4-06 con el triángulo de atención (TST-F4-068 y 069), REQ-F4-21 con íconos centrados (TST-F4-064 y 065) y REQ-F4-22 con partes del cuerpo, sin "Movilidad" en los grupos y ejercicios elegidos aparte (TST-F4-061 reescrito, TST-F4-066 y 067). 0.13.0 (2026-12-03) D66: creador de rutinas: Mis rutinas (REQ-F4-19), división o en blanco (REQ-F4-20), días con nombre y grupos musculares (REQ-F4-21), panel para añadir ejercicios (REQ-F4-22) y resumen fijo (REQ-F4-23), TST-F4-054 a 063. 0.12.0 (2026-12-03) D62: REQ-F4-10 sin pantalla para mover una sesión de una semana; REQ-F4-14 pasa a la fila compacta de la semana (TST-F4-037 y 038 reescritos). 0.11.0 (2026-12-03) D61: REQ-F4-10 con el día elegido por sesión (TST-F4-049 y 050) y REQ-F4-11 con recuadro opcional de movilidad con días propios y repetibles (TST-F4-051 a 053). 0.10.0 (2026-12-03) D60: REQ-F4-18 Sesión de hoy y semana de un vistazo (TST-F4-047 y 048). 0.9.0 (2026-12-03) D59: REQ-F4-17 Progreso de la semana en el plan, con TST-F4-045 y 046. 0.8.0 (2026-12-03) Prueba de Mauro: REQ-F4-16 (después de entrenar hoy, "Seguir" no repite la sesión). 0.7.0 (2026-12-03) Prueba de Mauro en el celular: REQ-F4-14 (la semana a mitad de semana: hoy marcado, días pasados explicados y fuera de los destinos, el selector muestra el día actual) y REQ-F4-15 (botón para seguir al siguiente paso). 0.6.0 (2026-12-02) D37 respondida por Mauro (a): REQ-F4-02 con el hueco vacío por bloqueos. 0.5.0 (2026-12-02) D22: los ejercicios obligatorios del día van siempre completos aunque la duración estimada pase los minutos elegidos; los minutos son una guía (REQ-F4-01, TST-F4-036). 0.4.0 (2026-12-02) D23: con 6 días, la segunda sesión de movilidad va como bloque opcional de 8 minutos al final de una sesión de fuerza (REQ-F4-11, TST-F4-035). 0.3.1 (2026-12-02) Corrección: son 10 tipos de rutina, no 11 (la tabla de PAR-58 no cambia). 0.3.0 (2026-12-02) Nivel de experiencia (PAR-59): REQ-F4-13 nuevo (recomendación según nivel); los requisitos que decían "menos de 6 meses" ahora dicen "nivel principiante". 0.2.0 (2026-12-02) D21: de 1 a 6 días con tipos de rutina según los días (PAR-58), REQ-F4-01 y REQ-F4-02 actualizados, REQ-F4-12 nuevo (elegir el tipo y aviso a principiantes) y rutina propia de 1 a 6 días. 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que no sabe armar una rutina, quiero elegir una plantilla que encaje con mis días y mi tiempo, para empezar hoy.
- Como persona que ya tiene su rutina, quiero cargarla y que la app me avise qué le falta.
- Como persona con poca movilidad de cadera, quiero que el calentamiento trabaje justo eso, sin tener que pensarlo.
- Como persona que cambia de gimnasio o de horario, quiero editar mi rutina cuando quiera sin perder mi historial.

## Definiciones

- **Tipos de rutina (PAR-58):**

| Días | Tipos (el primero es el recomendado) |
|---|---|
| 1 | Cuerpo completo |
| 2 | Cuerpo completo A y B |
| 3 | Cuerpo completo A, B y A (alternando B, A y B la semana siguiente) · Push, pull y piernas · Torso, piernas y cuerpo completo |
| 4 | Torso y piernas dos veces (torso A, piernas A, torso B, piernas B) · Cuerpo completo cuatro veces |
| 5 | Torso y piernas + push, pull y piernas · Push, pull y piernas + torso y piernas |
| 6 | Push, pull y piernas dos veces |

  Push = empuje (pecho, hombros, tríceps); pull = tirón (espalda, bíceps); piernas = piernas y bisagra de cadera; el core se reparte en la semana. Son 10 tipos, para gimnasio y para casa con equipo; en casa sin equipo, uno de cuerpo completo por cantidad de días (D164). `[SUPUESTO: qué ejercicio va en cada día se arma en el diseño con la biblioteca aprobada (D14), y Mauro lo aprueba]`
- **Rangos por defecto:** ejercicios de patrón principal (sentadillas, bisagras, presses, remos, dominadas) 6 a 10 reps con 3 series para principiantes y 4 para intermedios y avanzados (PAR-77); accesorios 10 a 15 reps con 3 series (según el objetivo cambian como dice PAR-85); core con 3 series, 20 a 45 s lo que se sostiene y 10 a 15 reps lo demás `[SUPUESTO D154: antes el dead bug o el Pallof salían de 20 a 45 repeticiones]`.
- **Duración estimada** = calentamiento + suma de series × (45 s + descanso) + cierre. Una serie de un ejercicio de a un lado cuenta 90 s, porque las repeticiones van por lado, y una en minutos cuenta sus minutos `[SUPUESTO D156]`. Descanso: 90 s en patrón principal, 60 s en accesorios y core `[SUPUESTO]`.
- **Zonas débiles:** las 2 zonas de movilidad con menor puntaje en el último test completo; si empatan, gana el orden de la tabla de F3.

Ejemplo: una persona (gimnasio, 3 días, 45 minutos, zona lumbar, más de 2 años) recibe cuerpo completo A, B y A de gimnasio sin los ejercicios de la lista lumbar, con hip thrust, prensa, remo con apoyo en el pecho y press sentado con respaldo en su lugar.

## Requisitos

### REQ-F4-01 · Plantilla según el perfil · Must

CUANDO la persona termina el inicio, EL SISTEMA DEBE proponer el tipo recomendado para sus días (PAR-58) y su lugar, con los ejercicios obligatorios del día (los que cubren los patrones de REQ-F4-02) siempre completos y con los accesorios que entren sin que la duración estimada supere los minutos elegidos. SI los obligatorios solos superan los minutos y la persona eligió 45 o más, ENTONCES EL SISTEMA DEBE proponerlos igual con sus series completas y mostrar la duración estimada, sin recortar series (D22: los minutos son una guía, no un límite). CUANDO la persona eligió menos de 45 minutos, EL SISTEMA DEBE proponer todos los obligatorios con las series y el descanso de PAR-88 (D159, Mauro: "Menos series"). La duración estimada DEBE contar las series de aproximación (PAR-75), salvo que la persona las haya apagado. La persona puede elegir otra plantilla o cargar la suya.

#### TST-F4-001 · feliz
Dado un perfil de gimnasio, 3 días y 45 minutos
Cuando termina el inicio
Entonces se propone cuerpo completo A, B y A de gimnasio
Y la duración estimada de cada sesión es de 45 minutos o menos

#### TST-F4-002 · negativo
Dado un perfil de casa con mancuernas, 4 días y 30 minutos
Cuando se arma la plantilla
Entonces ninguna sesión supera 30 minutos estimados
Y ningún ejercicio pide barra, máquina ni polea

#### TST-F4-036 · borde
Dado un perfil de gimnasio, 1 día, 30 minutos y nivel principiante
Cuando se arma la plantilla de cuerpo completo
Entonces la sesión tiene piernas, empuje, tirón, bisagra y core con 2 o 3 series cada uno
Y la duración estimada es de 30 minutos o menos
Y con 45 minutos todos tienen 3 series

#### TST-F4-185 · feliz
Dado cualquier tipo de rutina, nivel, lugar y objetivo con 30 minutos (PAR-88)
Cuando se arma la semana
Entonces ninguna sesión pasa de 34 minutos estimados, con las series de aproximación incluidas, y no falta ningún obligatorio
Y cada ejercicio tiene 2 o 3 series, y los principales con barra descansan 120 s
Y con 45 minutos un intermedio sigue con 4 series en los principales

#### TST-F4-186 · borde
Dado una sesión con ejercicios con barra
Cuando se estima la duración
Entonces suma 90 s por cada patrón con barra
Y si la persona apagó las series de aproximación, no los suma

#### TST-F4-187 · negativo
Dado una plantilla guardada antes de PAR-88, o una recién armada, con cualquier tipo, nivel, objetivo y minutos
Cuando la persona abre el plan
Entonces no ve propuestas de cambiar ejercicios por los minutos ni por las series

#### TST-F4-163 · feliz
Dado las plantillas de todos los tipos
Cuando se arman
Entonces el core por repeticiones va de 10 a 15 y solo lo que se sostiene va de 20 a 45 s
Y en casa con mancuernas y banda hay ejercicios de hombro lateral, tríceps y pantorrillas

#### TST-F4-167 · feliz
Dado una persona que entrena en casa con mancuernas y sin banco (D156)
Cuando se arma su semana de 2 días o más
Entonces tiene el press en el piso y el press de hombros de pie, los dos con mancuernas

#### TST-F4-168 · borde
Dado una persona que entrena en casa con la barra de dominadas sola (D156)
Cuando se arma su semana de 2 días o más
Entonces el tirón vertical son dominadas, o dominadas negativas si es principiante
Y desde intermedio hay flexiones en pica para los hombros
Y con mancuernas y banco los empujes son los de antes

MIENTRAS la persona entrena en casa sin equipo, EL SISTEMA DEBE proponer y ofrecer solo rutinas de cuerpo completo, con ejercicios que no piden equipo, y cubrir también la espalda y los bíceps. EL SISTEMA NO DEBE proponer los ejercicios con mochila en el gimnasio ni a quien tiene mancuernas, salvo que un hueco obligatorio quede vacío sin ellos (D164).

#### TST-F4-192 · riesgo
Dado una persona que entrena en casa sin equipo, con o sin banco, con cualquier nivel, zonas y minutos
Cuando se arma su semana de 1 a 6 días
Entonces todos los ejercicios son de peso corporal, no falta ningún obligatorio y la semana cubre los 5 patrones

#### TST-F4-193 · feliz
Dado una persona que entrena en casa sin equipo 3 días por semana
Cuando se arma su semana
Entonces trabaja la espalda y los bíceps
Y desde intermedio tiene las versiones más difíciles: remo inclinado con mochila, flexiones con los pies en una silla, sentadilla búlgara con mochila, sentadilla a una pierna y empuje de cadera a una pierna

#### TST-F4-194 · negativo
Dado una persona que entrena en el gimnasio o en casa con mancuernas
Cuando se arma su semana
Entonces ningún ejercicio es con mochila

**La semana de cuerpo completo (D156).** El accesorio del final se alterna: core el día A y pantorrillas el día B, así la semana tiene los dos con los mismos minutos. Las pantorrillas DEBEN ir de pie antes que sentado, y la bisagra del principiante es el peso muerto rumano con mancuernas `[SUPUESTO D156]`.

#### TST-F4-171 · feliz
Dado una semana de cuerpo completo de 2 o de 3 días en el gimnasio
Cuando se arma con 30, 45 o 60 minutos
Entonces tiene pantorrillas, de pie, y tiene core

#### TST-F4-172 · borde
Dado un principiante de gimnasio con cuerpo completo de 3 días
Cuando se arma su semana
Entonces tiene el peso muerto rumano con mancuernas
Y si declaró la zona lumbar tiene el hip thrust con barra en su lugar

#### TST-F4-173 · borde
Dado un ejercicio de a un lado con 3 series y 60 s de descanso
Cuando se estima la duración
Entonces cuenta 3 × (90 + 60) s, y uno de los dos lados a la vez, 3 × (45 + 60) s, más las series de aproximación si es con barra (D159)
Y uno en minutos cuenta los minutos que dura

### REQ-F4-02 · La plantilla respeta zonas, equipo y experiencia · Must

EL SISTEMA NO DEBE incluir en una plantilla ejercicios de carga alta para una zona declarada (REQ-F6-08), ejercicios sin el equipo disponible (REQ-F2-02), ni ejercicios de nivel intermedio si la persona eligió el nivel principiante. Cada sesión de cuerpo completo DEBE tener al menos un ejercicio de piernas o bisagra, uno de empuje y uno de tirón; cada sesión de torso, empuje y tirón; cada sesión de piernas, piernas y bisagra; cada sesión de push, empuje; cada sesión de pull, tirón. Cada semana DEBE cubrir los 5 patrones. SI los bloqueos por dolor dejan un hueco sin ningún candidato, ENTONCES EL SISTEMA DEBE saltear ese hueco y mostrar el aviso de patrón faltante (REQ-F4-06) (D37).

#### TST-F4-003 · feliz
Dado una persona con zonas lumbar y hombro y nivel principiante
Cuando se arma su plantilla de gimnasio
Entonces no hay ejercicios de carga alta para lumbar ni hombro
Y todos son de nivel principiante
Y la semana cubre empuje, tirón, piernas, bisagra de cadera y core

#### TST-F4-004 · negativo
Dado la misma persona
Cuando se revisa cada sesión de cuerpo completo
Entonces ninguna sesión queda sin empuje, sin tirón o sin piernas ni bisagra

### REQ-F4-03 · Rutina propia · Must

EL SISTEMA DEBE permitir armar una rutina propia de 1 a 6 días por semana (siempre al menos 1 día de descanso, PAR-58) con ejercicios de la biblioteca o propios (REQ-F2-07), con series (1 a 10), rango de reps (mínimo de 1 a 100 y máximo mayor o igual al mínimo) o rango de segundos para los ejercicios por tiempo, y descanso (0 a 600 s). Los ejercicios de carga alta para una zona declarada quedan marcados con su alternativa (REQ-F6-08).

#### TST-F4-005 · feliz
Dado una persona que arma "Mi rutina" de 2 días
Cuando suma 5 ejercicios por día con 3 series de 8 a 12
Entonces la rutina queda guardada y es su plan activo

#### TST-F4-006 · negativo
Dado la misma persona
Cuando pone un rango de 12 a 8 reps o 0 series
Entonces el sistema rechaza el valor y dice el rango válido

#### TST-F4-007 · negativo
Dado una persona con zona rodilla
Cuando suma la sentadilla búlgara a su rutina
Entonces el ejercicio queda marcado con la alternativa sugerida
Y no se reemplaza solo

### REQ-F4-04 · Calentamiento de movilidad según los ejercicios de la sesión · Must

EL SISTEMA DEBE proponer al inicio de cada sesión de fuerza un calentamiento de 4 a 6 minutos con ejercicios de movilidad de las zonas que trabajan los ejercicios de fuerza de esa sesión (D128, pedido de Mauro), con los mismos filtros que todo lo que propone la app (zonas declaradas, bloqueos, equipo y nivel). Cada ejercicio de fuerza aporta las zonas de su patrón: empuje y tirón, hombros y columna torácica; piernas, cadera y tobillos; bisagra de cadera, isquiotibiales y cadera; los demás patrones no aportan zonas. `[SUPUESTO: esa tabla es propia; la confirman Mauro y la revisión profesional.]` Entre las zonas de la sesión van primero las zonas débiles vigentes (las 2 más bajas del test de movilidad, REQ-F3-08), después las que más ejercicios de la sesión trabajan. CUANDO la sesión trabaja 1 o 2 zonas, el calentamiento se reparte entre ellas; CUANDO trabaja 3 o más, toma hasta 4 zonas en ese orden. Las zonas se calculan con los ejercicios planificados de la sesión y NO DEBEN cambiar durante la sesión, aunque un ejercicio se reemplace por dolor. SI ningún ejercicio de la sesión aporta zonas, ENTONCES el calentamiento es el de las 2 zonas débiles o, sin test de movilidad, el general. Sin test de movilidad el calentamiento sale solo de los ejercicios de la sesión y lo dice (REQ-F3-05). La sesión y el plan DEBEN mostrar el mismo calentamiento para el mismo día.

#### TST-F4-008 · feliz
Dado un test de movilidad con cadera 1 y tobillos 2 como zonas más bajas y una sesión de hoy con ejercicios de piernas
Cuando la persona abre la sesión de hoy
Entonces el calentamiento tiene ejercicios de cadera y de tobillos y dura entre 4 y 6 minutos

#### TST-F4-009 · negativo
Dado una persona sin test de movilidad
Cuando abre la sesión de hoy
Entonces el calentamiento sale de los ejercicios de la sesión, o es general si ninguno aporta zonas, y en los dos casos dice que falta el test

#### TST-F4-132 · feliz
Dado una sesión solo de empuje, otra solo de piernas y otra de cuerpo completo (empuje, tirón, piernas y bisagra), sin test de movilidad
Cuando se arma el calentamiento de cada una
Entonces el de empuje tiene solo ejercicios de hombros y de columna torácica, el de piernas solo de cadera y de tobillos, y el de cuerpo completo un ejercicio de cada una de 4 zonas distintas
Y los tres duran entre 4 y 6 minutos y los tres son distintos entre sí

#### TST-F4-133 · feliz
Dado una sesión de cuerpo completo y un test de movilidad con tobillos e isquiotibiales como zonas más bajas
Cuando se arma el calentamiento
Entonces los primeros ejercicios son de tobillos y de isquiotibiales
Y con el mismo test, una sesión solo de empuje no tiene ejercicios de tobillos ni de isquiotibiales

#### TST-F4-134 · negativo
Dado una sesión de empuje y una persona con el hombro declarado o con ejercicios de hombros bloqueados
Cuando se arma el calentamiento
Entonces no aparece ningún ejercicio bloqueado ni de carga alta para el hombro, y se completa con las otras zonas hasta 4 minutos o más
Y una sesión solo con ejercicios de core recibe el calentamiento de las zonas débiles (o el general sin test)
Y si a mitad de la sesión un ejercicio se reemplaza por dolor, el calentamiento y los estiramientos no cambian

### REQ-F4-05 · Refuerzo de postura · Must

SI la rutina tiene sumado el refuerzo de postura (REQ-F4-36, D130), ENTONCES EL SISTEMA DEBE proponer al final de cada sesión de fuerza, después de los estiramientos (REQ-F5-25), un refuerzo de postura de 2 a 4 minutos con ejercicios de postura de la biblioteca. SI la rutina no tiene esa elección guardada (plantillas, rutinas importadas como texto y rutinas guardadas antes de D130), ENTONCES vale la regla anterior: se propone si el último puntaje de postura es menor a 60 o la persona declaró trabajo sentado. Hasta D130 se llamaba "cierre de postura". `[SUPUESTO D130: el nombre "Refuerzo de postura" y que sin elección guardada siga la regla anterior; preguntarlo también a quien usa una plantilla es decisión de Mauro.]`

#### TST-F4-010 · feliz
Dado una persona con trabajo sentado y una rutina sin la elección del refuerzo guardada
Cuando abre la sesión de hoy
Entonces la sesión termina con un refuerzo de postura de 2 a 4 minutos

#### TST-F4-011 · negativo
Dado una persona con postura 75 y sin trabajo sentado, con una rutina sin la elección del refuerzo guardada
Cuando abre la sesión de hoy
Entonces la sesión no tiene refuerzo de postura propuesto

### REQ-F4-06 · Aviso de patrón faltante · Must

SI a la rutina de la semana le falta alguno de los patrones empuje, tirón, piernas, bisagra de cadera o core, ENTONCES EL SISTEMA DEBE avisarlo con 1 a 3 ejercicios sugeridos para cubrirlo, sin carga alta para las zonas declaradas y con el equipo disponible. Cada aviso empieza con un triángulo de atención amarillo, que acompaña al texto y no lo reemplaza.

#### TST-F4-012 · feliz
Dado una rutina propia con empuje, tirón, piernas y core
Cuando la persona la guarda
Entonces ve el aviso de que falta bisagra de cadera con sugerencias como hip thrust o puente de glúteos

#### TST-F4-013 · negativo
Dado una rutina con los 5 patrones
Cuando la persona la guarda
Entonces no ve ningún aviso de patrón

#### TST-F4-014 · borde
Dado una persona de casa con solo barra de dominadas y zona lumbar a la que le falta bisagra
Cuando ve el aviso
Entonces las sugerencias son de peso corporal sin carga alta lumbar, como puente de glúteos

#### TST-F4-068 · feliz
Dado una rutina propia a la que le falta bisagra de cadera
Cuando la persona ve el aviso
Entonces el aviso empieza con un triángulo amarillo
Y el texto dice "A tu semana le falta bisagra de cadera" con sus sugerencias

#### TST-F4-069 · negativo
Dado una rutina con los 5 patrones
Cuando la persona ve la pantalla
Entonces no aparece ningún triángulo de atención

SI la semana cubre los 5 patrones pero algún músculo (pecho, espalda, hombros, bíceps, tríceps, cuádriceps, isquiotibiales, glúteos, pantorrillas o core) no lo trabaja ningún ejercicio, ni como secundario, ENTONCES el creador DEBE decirlo en una línea. No lo dice mientras quede un día sin ejercicios ni si hay ejercicios propios, porque de esos no sabe qué trabajan.

#### TST-F4-164 · feliz
Dado una rutina con los 5 patrones y ningún ejercicio de pantorrillas
Cuando la persona la mira en el creador
Entonces ve "Sin ejercicios en la semana: pantorrillas."
Y si además falta un patrón, ve solo el aviso del patrón

#### TST-F4-177 · negativo
Dado una rutina sin pantorrillas que tiene la caminata en talones, o una sin bíceps que tiene el paseo del granjero (D156)
Cuando la persona la mira en el creador
Entonces el aviso sigue nombrando pantorrillas o bíceps
Y esos ejercicios figuran en Tibiales y en Antebrazos

#### TST-F4-165 · negativo
Dado una rutina con un día vacío o con un ejercicio propio
Cuando la persona la mira en el creador
Entonces no ve el aviso de músculos

### REQ-F4-07 · Editar la rutina cuando quiera · Must

EL SISTEMA DEBE permitir sumar, sacar, reemplazar y reordenar ejercicios, y cambiar series, rangos y descansos en cualquier momento, sin borrar ni cambiar el historial. Un cambio hecho con una sesión en curso se aplica desde la sesión siguiente. Cambiar de plantilla conserva el historial y la última carga de cada ejercicio.

#### TST-F4-015 · feliz
Dado una rutina con remo con barra y 10 sesiones registradas
Cuando la persona lo reemplaza por remo sentado en polea
Entonces las 10 sesiones siguen mostrando remo con barra
Y la próxima sesión tiene remo sentado en polea

#### TST-F4-016 · negativo
Dado una sesión en curso
Cuando la persona saca un ejercicio de la rutina
Entonces la sesión en curso no cambia
Y la próxima ya no tiene ese ejercicio

#### TST-F4-017 · borde
Dado una persona que pasa de cuerpo completo de 3 días a torso y piernas de 4 días
Cuando abre la primera sesión nueva con press banca
Entonces la carga sugerida sale de su último press banca (F6)

### REQ-F4-08 · Recomendaciones que se recalculan · Must

CUANDO cambia el perfil (objetivo, zonas, lugar, equipo, días o duración), termina un test o se edita la rutina (PAR-57), EL SISTEMA DEBE recalcular las recomendaciones en menos de 1 s y mostrarlas como propuestas que la persona acepta o rechaza una por una. CUANDO el historial pide otra variante de un ejercicio de la rutina (REQ-F6-02, D156), EL SISTEMA DEBE ofrecerla ahí mismo, con su nombre y el motivo, y no DEBE proponer volver atrás la que la persona aceptó. SI cambiaron los minutos, el nivel o el lugar con que la app armó la rutina, o 3 o más de sus ejercicios ya no se pueden hacer con el equipo, ENTONCES EL SISTEMA DEBE proponer una sola vez volver a armarla, diciendo por qué, en lugar de un cambio por ejercicio; si la persona la rechaza, ofrece de a uno los que ya no puede hacer (D161). Un cambio de a uno DEBE ser por un ejercicio que sirva para lo mismo, y sumar ejercicios a la app NO DEBE proponer cambiarle nada a una rutina guardada con el mismo perfil (D165). EL SISTEMA NO DEBE cambiar la rutina sin aceptación, salvo sacar un ejercicio bloqueado por dolor (REQ-F6-05).

#### TST-F4-018 · feliz
Dado una persona que suma la zona hombro
Cuando abre su plan
Entonces ve la propuesta de cambiar press banca con barra por press con mancuernas agarre neutro
Y si la acepta, la rutina cambia

#### TST-F4-019 · negativo
Dado la misma propuesta
Cuando la persona la rechaza
Entonces el press banca sigue en la rutina, marcado, con los topes de REQ-F6-09 si lo mantiene

#### TST-F4-020 · negativo
Dado un perfil que pasa de 3 a 2 días por semana
Cuando se recalculan las recomendaciones
Entonces la app propone cuerpo completo A y B pero la rutina actual no cambia hasta que la persona acepta

#### TST-F4-169 · negativo
Dado una propuesta de cambiar dominadas por dominadas negativas (D156)
Cuando la persona no la aceptó
Entonces la rutina sigue igual, y si la rechaza no vuelve a aparecer
Y si la acepta, entra con las mismas series y la app no propone volver a cambiarla
Y si el ejercicio nuevo se cuenta en otra cosa (de una plancha a repeticiones), entra con su propio rango

#### TST-F4-170 · feliz
Dado dos sesiones de dominadas de 3, 2 y 1 con la barra sola en casa (D156)
Cuando la persona abre su plan
Entonces ve la propuesta de cambiar "Dominadas" por "Dominadas negativas (bajada lenta)", que es más fácil
Y al aceptarla entra en la rutina y la propuesta se va

#### TST-F4-188 · feliz
Dado una rutina que la app armó para 60 minutos
Cuando la persona pasa a 30 minutos, o cambia de nivel, y abre su plan
Entonces ve una sola propuesta de volver a armarla, que nombra todo lo que cambió
Y al aceptarla queda la rutina de hoy, con un tipo que su nivel ofrece, y no hay más propuestas

#### TST-F4-189 · negativo
Dado una rutina propia, una sin cambios en el perfil o una propuesta ya rechazada
Cuando se recalculan las recomendaciones
Entonces no se propone volver a armarla, salvo que el perfil cambie otra vez

#### TST-F4-190 · feliz
Dado una rutina armada para el gimnasio
Cuando la persona pasa a entrenar en casa
Entonces ve una sola propuesta de volver a armarla, y al aceptarla puede hacer todos los ejercicios
Y si la rechaza, los que no puede hacer se ofrecen de a uno
Y un ejercicio que carga una zona sensible se ofrece siempre aparte

#### TST-F4-191 · borde
Dado una rutina guardada antes de D161
Cuando la persona cambia los minutos, el nivel o el lugar
Entonces la rutina anota los que había justo antes, y vuelven igual al exportar e importar

#### TST-F4-196 · borde
Dado una rutina de torso y piernas armada para casa con mancuernas
Cuando la persona pasa a "Sin equipo"
Entonces ve una sola propuesta de volver a armarla, y al aceptarla queda en cuerpo completo cuatro veces
Y si después vuelve a tener mancuernas, se le propone armarla otra vez

#### TST-F4-197 · negativo
Dado una rutina guardada antes de que la app sumara ejercicios, en el gimnasio, con mancuernas, con solo bandas, con solo barra de dominadas o con máquina, de cualquier nivel y de 1 a 6 días
Cuando la persona abre su plan con el mismo perfil
Entonces no ve ninguna propuesta de cambiar un ejercicio
Y una guardada hoy, también sin equipo, tampoco

#### TST-F4-198 · negativo
Dado una rutina armada para un equipo
Cuando la persona pasa a otro y el plan ofrece cambiar un ejercicio
Entonces el que ofrece sirve para lo mismo que el que reemplaza

### REQ-F4-09 · Duración de la rutina propia · Should

SI la duración estimada de una sesión de la rutina propia supera en más de 10 % los minutos elegidos en el perfil, ENTONCES EL SISTEMA DEBE avisarlo con la duración estimada, sin impedir guardarla.

#### TST-F4-021 · feliz
Dado un perfil de 45 minutos
Cuando la persona arma una sesión de 40 minutos estimados
Entonces no ve aviso

#### TST-F4-022 · negativo
Dado un perfil de 45 minutos
Cuando arma una sesión de 55 minutos estimados
Entonces ve el aviso con "55 min estimados" y puede guardarla igual

### REQ-F4-10 · Días de la semana · Must

EL SISTEMA DEBE permitir elegir el día de cada sesión de la rutina (Sesión 1, Sesión 2…, en cualquier día y en cualquier orden, sin repetir día: la sesión 1 puede ir el domingo y la 3 el martes, D152), y marcar los demás como descanso. El modelo DEBE admitir mover una sesión a otro día de la misma semana, aunque "Tu plan" ya no ofrece ese movimiento (D62). El día y la semana empiezan según PAR-55 (04:00 y lunes 04:00).

#### TST-F4-023 · feliz
Dado un plan de lunes, miércoles y viernes
Cuando la persona mueve la sesión del miércoles al jueves
Entonces el jueves muestra esa sesión y el miércoles queda como descanso

#### TST-F4-024 · negativo
Dado el mismo plan
Cuando la persona intenta mover la sesión del viernes al lunes de la semana siguiente
Entonces el sistema explica que solo se mueve dentro de la misma semana

#### TST-F4-025 · borde
Dado un plan con sesión el martes
Cuando la persona abre la app el miércoles a las 02:00
Entonces la sesión del martes todavía figura como la de hoy

#### TST-F4-049 · feliz
Dado un plan de 3 sesiones (push, pull y piernas A) con lunes, miércoles y viernes
Cuando la persona elige domingo, jueves y martes para las sesiones 1, 2 y 3
Entonces la semana muestra piernas A el martes, pull el jueves y push el domingo, y cada sesión conserva su día al volver a abrir los días

#### TST-F4-050 · negativo
Dado el mismo plan
Cuando la persona elige para la sesión 2 el mismo día que la sesión 1
Entonces el sistema explica que cada sesión va en un día distinto y no guarda el cambio

Con 4 días de cuerpo completo, los días propuestos DEBEN separar las sesiones: lunes, miércoles, viernes y sábado `[SUPUESTO D154]`. Con 4 sesiones en 7 días siempre quedan dos seguidas.

#### TST-F4-162 · borde
Dado el tipo cuerpo completo de 4 días
Cuando la persona toca "Usar este plan"
Entonces queda en lunes, miércoles, viernes y sábado
Y torso y pierna de 4 días sigue en lunes, martes, jueves y viernes

En cuerpo completo de 3 días, EL SISTEMA DEBE alternar las semanas: A, B y A, y la siguiente B, A y B, contadas desde la semana en que empezó esa rutina (D156; la regla ya estaba en REQ-F4-01 y la app repetía siempre A, B y A).

#### TST-F4-174 · feliz
Dado un cuerpo completo de 3 días que empezó esta semana
Cuando la persona mira esta semana y las dos siguientes
Entonces ve A, B y A, después B, A y B, y después A, B y A
Y la sesión de hoy es la que muestra la semana

#### TST-F4-175 · borde
Dado un cuerpo completo de 3 días con una propuesta de cambio aceptada en la segunda semana
Cuando la persona mira su plan
Entonces la cuenta sigue desde la primera semana
Y si pasó por otra rutina y volvió, la cuenta empieza de nuevo
Y una rutina propia de 3 días no alterna

### REQ-F4-12 · Elegir el tipo de rutina · Must

EL SISTEMA DEBE permitir elegir de 1 a 6 días por semana y, para esos días, cualquiera de los tipos de PAR-58 (salvo push/pull/piernas de 3 días para el nivel principiante, REQ-F4-29, y solo cuerpo completo en casa sin equipo, D164), mostrando cuál es el recomendado y qué se entrena cada día. SI la persona eligió el nivel principiante y elige 5 o 6 días, ENTONCES EL SISTEMA DEBE avisar que conviene empezar con menos días y permitirle seguir igual (D21). EL SISTEMA NO DEBE permitir 7 días de entrenamiento por semana. EL SISTEMA DEBE pedir los días con un contador de botones − y + (de 1 a 6) y mostrar los tipos como tarjetas de opción: la elegida con borde y un tilde, y el botón principal "Usar este plan" en amarillo sol (D71).

#### TST-F4-028 · feliz
Dado un perfil de gimnasio de nivel intermedio con 3 días
Cuando la persona abre los tipos de rutina
Entonces ve cuerpo completo (recomendado), push/pull/piernas y torso/piernas/cuerpo completo, con lo que se entrena cada día
Y al elegir push/pull/piernas la rutina tiene un día de empuje, uno de tirón y uno de piernas

#### TST-F4-029 · negativo
Dado una persona de nivel principiante
Cuando elige 6 días
Entonces ve el aviso de empezar con menos días
Y si confirma, queda con push/pull/piernas dos veces

#### TST-F4-030 · negativo
Dado una persona con 6 días elegidos
Cuando intenta sumar un séptimo día a su rutina propia o a la plantilla
Entonces el sistema explica que hace falta al menos 1 día de descanso y no lo suma

#### TST-F4-031 · borde
Dado una persona que elige 1 día
Cuando se arma la rutina
Entonces es una sesión de cuerpo completo que cubre empuje, tirón, piernas, bisagra de cadera y core

#### TST-F4-070 · feliz
Dado una persona de nivel avanzado con 3 días en su perfil
Cuando abre "Elegí tu tipo de rutina"
Entonces ve el contador de días en 3 con los botones − y +, y las tarjetas de los tipos para 3 días con la elegida marcada con un tilde
Y al tocar + el contador pasa a 4, las tarjetas muestran los tipos de 4 días y la elección vuelve al tipo recomendado

#### TST-F4-071 · negativo
Dado la misma persona (recomendado: 4 a 6 días) con 3 días elegidos
Cuando abre "Elegí tu tipo de rutina"
Entonces ve una sola frase, "Elegiste 3 días; para tu nivel recomendamos 4 a 6", y el botón "Usar 4 días", y no ve una recomendación suelta que contradiga al contador
Y si toca "Usar este plan" se guarda con 3 días, y si toca "Usar 4 días" el contador pasa a 4
Y el botón + no pasa de 6 ni el botón − baja de 1

#### TST-F4-195 · borde
Dado una persona que entrena en casa sin equipo
Cuando elige de 1 a 6 días
Entonces ve un solo tipo, de cuerpo completo, que alterna A y B
Y con equipo o en el gimnasio, 5 y 6 días siguen con los tipos de siempre

### REQ-F4-13 · Recomendación según el nivel · Must

EL SISTEMA DEBE mostrar en el inicio y al cambiar el nivel los días recomendados para ese nivel (principiante 2 o 3, intermedio 3 o 4, avanzado 4 a 6) sin impedir otra elección, y proponer el tipo de rutina recomendado para sus días (PAR-58), el mismo en todos los niveles; con 3 días, intermedio y avanzado pueden elegir push/pull/piernas (PAR-59, D158). CUANDO la persona cambia de nivel, EL SISTEMA DEBE recalcular las recomendaciones (REQ-F4-08) sin cambiar la rutina sin que la persona lo acepte. SI los días elegidos quedan fuera del rango recomendado, ENTONCES EL SISTEMA DEBE decirlo en una sola frase (por ejemplo, "Elegiste 3 días; para tu nivel recomendamos 4 a 6") y ofrecer pasar al día recomendado más cercano, sin impedir la elección (D71).

#### TST-F4-032 · feliz
Dado una persona de nivel avanzado que elige 3 días
Cuando termina el inicio
Entonces se propone cuerpo completo como tipo recomendado
Y push/pull/piernas está entre los tipos para elegir (D158)

#### TST-F4-033 · negativo
Dado una persona de nivel principiante que elige 3 días
Cuando termina el inicio
Entonces se propone cuerpo completo A, B y A, y no push/pull/piernas

#### TST-F4-034 · negativo
Dado una persona que pasa de principiante a intermedio
Cuando abre su plan
Entonces ve la propuesta nueva (por ejemplo, sumar ejercicios de nivel intermedio) y su rutina no cambia hasta que la acepta

### REQ-F4-11 · Sesiones de movilidad y postura · Should

EL SISTEMA DEBE proponer 2 sesiones de movilidad o postura por semana, de 8 a 20 minutos, en días de descanso, armadas con las zonas débiles y la postura, como opcionales. CON 6 días de entrenamiento, EL SISTEMA DEBE proponer 1 en el día de descanso y la otra como bloque opcional de 8 minutos al final de la sesión de fuerza más corta de la semana, que cuenta como sesión de movilidad aparte (D23). `[SUPUESTO: 2 por semana, como la semana tipo de PAR-10]` EL SISTEMA DEBE mostrar las sesiones de movilidad y postura en "Tu plan", dentro de 1 solo panel plegable "Movilidad y postura" ubicado debajo de "Días de tu rutina", y no en Mi perfil, que ya no tiene la sección "Movilidad" (Mauro, 2026-12-08: "Opcion B pero que todo este en un menu desplegable. que sea entendible para Ux/Ui y comodo de usar"; revierte D103); ahí la persona elige sus días (D61); esos días pueden repetir los de las sesiones de fuerza. Mientras no los elija, valen los propuestos.

EL SISTEMA DEBE mostrar los días como un panel que se abre y se cierra con un toque, cerrado al entrar, cuyo título resume los días elegidos, y que se cierra solo al guardar con éxito. SI el guardado falla, ENTONCES EL SISTEMA DEBE dejarlo abierto con el error (D71). Entre las sesiones de la rutina y el botón "Guardar días de la rutina" DEBE haber espacio, para que el botón no se confunda con la última sesión. Con el mismo formato que "Días de tu rutina" (REQ-F4-32), EL SISTEMA DEBE: decir los días en el título solo con el panel cerrado, y mostrar cada día de la semana como una tarjeta que se marca o desmarca al tocarla en cualquier parte (44 px o más de alto), con un círculo con tilde si el día está elegido y vacío si no; el lector de pantalla la anuncia como casilla con el nombre del día. Dentro del panel "Movilidad y postura", EL SISTEMA DEBE mostrar, en este orden y sin repetir los días que ya dice la semana del plan: la tarjeta "Hacer una sesión de movilidad" con la duración aproximada, una línea que diga que es opcional y no corta la semana (con 6 días, también el bloque de 8 minutos), las tarjetas de los días y el botón de guardar. El encabezado del panel dice "Movilidad y postura" y, solo cerrado, los días guardados; mide 44 px o más y le dice al lector de pantalla si está abierto. La dirección de la sección anterior DEBE llevar al plan. `[SUPUESTO: sacar el subtítulo "Movilidad y postura (opcional)" y la lista "martes: 15 min, 10 ejercicios" porque repetían el título de la pantalla y los días del panel; lo confirma Mauro al verlo.]`

#### TST-F4-026 · feliz
Dado un plan de 3 días con hombros como zona débil
Cuando la persona ve su semana
Entonces hay 2 sesiones de movilidad opcionales en días de descanso, de 8 a 20 minutos, con ejercicios de hombros

#### TST-F4-035 · borde
Dado un plan de 6 días con el domingo de descanso
Cuando la persona ve su semana
Entonces hay 1 sesión de movilidad opcional el domingo
Y 1 bloque opcional de movilidad de 8 minutos al final de la sesión de fuerza más corta de la semana

#### TST-F4-027 · negativo
Dado un plan de 4 días
Cuando la persona saltea las 2 sesiones de movilidad
Entonces su semana sigue contando como cumplida si hizo las sesiones de fuerza que pide PAR-53

#### TST-F4-051 · feliz
Dado un plan con sesiones de fuerza el lunes y el miércoles
Cuando la persona elige el lunes y el sábado como días de movilidad y postura
Entonces el lunes muestra la sesión de fuerza y la movilidad opcional
Y el sábado muestra la movilidad opcional

#### TST-F4-052 · borde
Dado un plan que nunca eligió días de movilidad
Cuando la persona ve su semana
Entonces ve los días de movilidad propuestos por defecto

#### TST-F4-053 · negativo
Dado el recuadro de movilidad y postura
Cuando la persona no marca ningún día y guarda
Entonces la semana no muestra sesiones de movilidad y su semana sigue contando igual

#### TST-F4-074 · feliz
Dado un plan con el recuadro de movilidad y postura cerrado
Cuando la persona lo abre, marca el lunes y el sábado y toca "Guardar movilidad y postura"
Entonces el recuadro se cierra y su título dice "lunes y sábado"
Y al volver a abrirlo ve esos días marcados

#### TST-F4-075 · negativo
Dado el recuadro abierto con dos días marcados
Cuando el guardado falla
Entonces el recuadro sigue abierto con los días marcados y el mensaje de error, y no dice que se guardó

#### TST-F4-111 · feliz
Dado días de movilidad el martes
Cuando la persona abre el recuadro
Entonces el título dice solo "Días de movilidad y postura" y ve 7 tarjetas, la del martes con tilde
Y al tocar la del sábado queda marcada con tilde

#### TST-F4-112 · negativo
Dado que no eligió ningún día de movilidad
Cuando la persona abre el recuadro
Entonces ninguna tarjeta tiene tilde
Y cerrado, el título dice "sin días"


#### TST-F4-113 · feliz
Dado un plan con días de movilidad propuestos
Cuando la persona abre el panel "Movilidad y postura" de "Tu plan"
Entonces ve "Hacer una sesión de movilidad" con "Unos N min de movilidad y postura, cuando quieras.", la línea de que es opcional y el panel de días
Y no ve el subtítulo "Movilidad y postura (opcional)" ni una lista de días con minutos y ejercicios

#### TST-F4-114 · borde
Dado un plan de 6 días sin días de movilidad elegidos
Cuando la persona abre el panel "Movilidad y postura" de "Tu plan"
Entonces la línea de que es opcional suma el bloque de 8 minutos al final de la sesión de fuerza más corta
EN un día que es de movilidad o postura según el plan (los días elegidos o los propuestos), EL SISTEMA DEBE mostrar en "Tu plan", arriba y a la vista sin abrir ningún panel, una tarjeta "Movilidad de hoy" con la duración y un botón "Empezar movilidad" que lleva con 1 toque a la sesión de movilidad. Ese botón DEBE distinguirse del de la rutina de fuerza por algo más que el color (otro color de la paleta y un ícono propio). SI el día también tiene sesión de fuerza, ENTONCES la tarjeta de movilidad va debajo de la de la sesión de hoy `[SUPUESTO]`. SI hay una sesión de movilidad sin terminar, el botón dice "Retomar la movilidad"; SI la movilidad de hoy ya está hecha, la tarjeta lo dice y no ofrece empezar otra `[SUPUESTO: se puede hacer otra desde el panel "Movilidad y postura"]`; SI hay una sesión de fuerza en curso, la tarjeta no ofrece empezar la movilidad hasta terminarla o retomarla `[SUPUESTO]`. En los días que no son de movilidad la tarjeta no aparece y el panel "Movilidad y postura" sigue igual.

#### TST-F4-143 · feliz
Dado un plan con movilidad hoy y sin sesión de fuerza hoy
Cuando la persona abre "Tu plan"
Entonces ve la tarjeta "Movilidad de hoy" con su duración y "Empezar movilidad", sin abrir ningún panel
Y al tocarlo llega a la sesión de movilidad con el primer ejercicio

#### TST-F4-144 · negativo
Dado un día que no es de movilidad según el plan
Cuando la persona abre "Tu plan"
Entonces no ve la tarjeta "Movilidad de hoy" y la movilidad se sigue empezando desde el panel "Movilidad y postura"
Y con la movilidad de hoy ya hecha, la tarjeta lo dice y no muestra "Empezar movilidad"

#### TST-F4-145 · borde
Dado un día con sesión de fuerza y con movilidad
Cuando la persona abre "Tu plan"
Entonces "Empezar sesión" y "Empezar movilidad" se ven los dos, el de movilidad debajo, con otro color y con su ícono
Y con una sesión de movilidad sin terminar el botón dice "Retomar la movilidad"
Y con una sesión de fuerza de otro día sin terminar, la tarjeta lleva a retomarla

### REQ-F4-14 · La semana a mitad de semana · Must

EL SISTEMA DEBE marcar el día de hoy en la fila de la semana aunque sea de descanso y mostrar las sesiones de los días anteriores a hoy como "ya pasó". EL SISTEMA NO DEBE mostrar en "Tu plan" una lista de los 7 días con selectores para mover sesiones (D62). Medida: 0 selectores de movimiento en "Tu plan".

#### TST-F4-037 · feliz
Dado un plan de martes, jueves y sábado y hoy miércoles
Cuando la persona ve su semana
Entonces el miércoles figura como hoy y la sesión del martes figura como ya pasó

#### TST-F4-038 · negativo
Dado el mismo plan
Cuando la persona abre "Tu plan"
Entonces no hay una lista de los 7 días ni selectores para mover una sesión

### REQ-F4-15 · Seguir al siguiente paso · Must

EL SISTEMA NO DEBE mostrar al pie de "Tu plan" un botón "Seguir" que repita un acceso que ya existe: la sesión de hoy se empieza o se retoma desde su tarjeta, a los tests se llega desde el calentamiento (el de movilidad) y desde Mi perfil, y al personaje desde su pestaña (Mauro, 2026-12-08: "ese seguir: empezar a entrenar no deberia estar ahi ya" y, sobre los otros dos, "sacalos"; reemplaza el orden de pasos anterior y la regla de D85 sobre el personaje ya visto). MIENTRAS haya una sesión en curso en un día que no tiene sesión en el plan, EL SISTEMA DEBE mostrar arriba, en el lugar de la tarjeta de hoy, una tarjeta "Tenés una sesión en curso" con el botón "Retomar la sesión", porque ese día no hay tarjeta de hoy desde donde retomarla (Mauro, 2026-12-08: "Si, hace lo de retomar sesion"). Medida: 0 botones "Seguir" en "Tu plan" en todos los casos; 1 solo acceso para retomar una sesión en curso.

#### TST-F4-039 · feliz
Dado un plan elegido, hoy de descanso y ningún test hecho
Cuando la persona abre "Tu plan"
Entonces no hay botón "Seguir"

#### TST-F4-040 · borde
Dado un plan elegido con sesión hoy
Cuando la persona abre "Tu plan"
Entonces la sesión de hoy se abre con "Empezar sesión" y no hay botón "Seguir" que lo repita

#### TST-F4-041 · negativo
Dado que la persona todavía no eligió un plan
Cuando abre "Tu plan"
Entonces no hay botón "Seguir"

#### TST-F4-086 · borde
Dado una persona con plan, sin sesión pendiente hoy, con tests hechos y que ya vio su personaje
Cuando abre "Tu plan"
Entonces no ve el botón "Seguir"

#### TST-F4-087 · negativo
Dado una persona con plan, sin sesión pendiente, con tests hechos y que todavía no vio su personaje
Cuando abre "Tu plan"
Entonces tampoco ve "Seguir: ver mi personaje": al personaje se llega por su pestaña

### REQ-F4-16 · Después de entrenar hoy · Must

CUANDO la sesión de fuerza de hoy ya está terminada (completa o incompleta), EL SISTEMA NO DEBE ofrecer empezarla de nuevo en "Tu plan": DEBE decir que ya la terminó, sin un "Seguir" al pie (REQ-F4-15). CUANDO está en curso, la tarjeta de hoy DEBE retomarla con "Retomar la sesión de hoy", sin un "Seguir" que lo repita; SI la sesión en curso es de un día sin sesión en el plan, ENTONCES la retoma la tarjeta "Tenés una sesión en curso" (REQ-F4-15). La rutina de la tarjeta (calentamiento, ejercicios y lo que siga) DEBE quedar plegada bajo "Ver la sesión", con una flecha hacia abajo que gira al abrirla, y abrirse con 1 toque, esté la sesión sin empezar, en curso o terminada; cada ejercicio lleva "series × repeticiones" en una ficha a la derecha (pedido de Mauro, 2026-12-17: "los ejercicios que haces en la sesion debian ser un desplegable"). Medida: 0 enlaces a empezar la sesión de hoy con la sesión de hoy terminada; la rutina se abre con 1 toque.

#### TST-F4-042 · feliz
Dado un plan con sesión hoy y esa sesión terminada
Cuando la persona abre "Tu plan"
Entonces no hay botón para empezarla, dice que ya la terminó y no hay botón "Seguir"

#### TST-F4-043 · borde
Dado la sesión de hoy en curso
Cuando la persona abre "Tu plan"
Entonces "Retomar la sesión de hoy" la retoma y hay 1 solo acceso para retomarla
Y si hoy no había sesión en el plan, ve arriba la tarjeta "Tenés una sesión en curso" con "Retomar la sesión", y ningún "Seguir"

#### TST-F4-044 · negativo
Dado un plan con sesión hoy sin empezar
Cuando la persona abre "Tu plan"
Entonces "Seguir" ofrece empezar a entrenar; con la sesión terminada nunca lo ofrece

#### TST-F4-078 · feliz
Dado un plan con sesión hoy y esa sesión terminada
Cuando la persona abre "Tu plan" y toca "Ver la sesión"
Entonces la rutina de hoy (calentamiento, ejercicios y cierre) estaba plegada y ahora se ve

#### TST-F4-079 · borde
Dado un plan con sesión hoy sin empezar o en curso
Cuando la persona abre "Tu plan"
Entonces la rutina de hoy también está plegada bajo "Ver la sesión", con "series × repeticiones" a la derecha de cada ejercicio, y se abre con 1 toque

### REQ-F4-17 · Progreso de la semana en el plan · Should

MIENTRAS la persona tiene un plan elegido, EL SISTEMA DEBE mostrar arriba de todo en "Tu plan" cuántas sesiones de fuerza hizo en la semana en curso sobre las planificadas (por ejemplo, "2 de 4 sesiones"), con una barra de pesas como apoyo visual: un par de discos por sesión planificada, uno a cada lado de la barra para que quede pareja, y un par cargado por cada sesión hecha; el mismo dato va en texto para el lector de pantalla. Debajo, una línea dice que la barra está cargada, sin culpa (P4); sin sesiones y a mitad de semana no hay línea, porque el número y el dibujo ya dicen cuántas van y cómo se carga (pedidos de Mauro, 2026-12-12 y 2026-12-17, DES-D4-54). La barra no muestra grados, kilos ni otra medida corporal: solo la proporción de sesiones. Con la barra cargada, en el medio va el sello "Semana completa"; cuando la persona ve por primera vez el par que la cargó (en "Tu plan" o en el resumen de cierre), la barra lo festeja una sola vez, con movimiento solo si no pidió reducirlo. Con más sesiones hechas que planificadas, todos los discos quedan cargados, no se dibujan discos de más, no se festeja de nuevo, el texto dice el número real y la línea dice cuántas van de yapa. `[SUPUESTO: la barra reemplaza al medidor en semicírculo de D59 y no lleva título propio, para no repetir el "Esta semana" del camino (pedido de Mauro del 2026-12-11: "Barra fina pero que sea llamativo y original. Es el primer hook al abrir la app"). Los textos de la línea los confirma Mauro al verlos.]`

#### TST-F4-045 · feliz
Dado un plan de 4 días y 2 sesiones hechas esta semana
Cuando la persona abre "Tu plan"
Entonces ve "2 de 4 sesiones" y 2 de los 4 pares de discos de la barra cargados, cada par con un disco a cada lado
Y debajo de la barra no hay línea de cuántas sesiones faltan
Y el lector de pantalla anuncia "2 de 4 sesiones de fuerza esta semana"

#### TST-F4-046 · negativo
Dado un plan de 3 días y 4 sesiones hechas esta semana
Cuando la persona abre "Tu plan"
Entonces ve "4 de 3 sesiones" y los 3 pares cargados, sin un cuarto par ni un error
Y la línea dice "Barra cargada y 1 de yapa."

#### TST-F4-148 · feliz
Dado un plan de 4 días y 3 sesiones hechas esta semana que la persona ya vio en la barra
Cuando termina la cuarta sesión de fuerza y ve la barra en el resumen de cierre o en "Tu plan"
Entonces los 4 pares quedan cargados y en el medio de la barra aparece el sello "Semana completa"
Y la barra lo festeja con color: sube como al bloquear un levantamiento, los topes pasan a verde, los discos se encienden en una ola de colores, saltan chispas de las dos puntas y cae el sello con una onda
Y al volver a verla el sello queda quieto, sin otro festejo, igual que con una sesión de yapa

### REQ-F4-18 · Sesión de hoy y semana de un vistazo · Should

MIENTRAS la persona tiene un plan elegido y hoy toca una sesión de fuerza, EL SISTEMA DEBE mostrar en "Tu plan" una tarjeta con el nombre de la sesión, las etiquetas de lo que incluye (Fuerza, y Movilidad o Postura cuando el calentamiento o el cierre las traen), la duración estimada en minutos, la cantidad de ejercicios y el botón principal para empezar o retomar la sesión. Además, EL SISTEMA DEBE mostrar la semana como un camino de siete paradas unidas por una línea, una por día y en orden de lunes a domingo: cada parada dice el día y lo que toca (el nombre de la sesión de fuerza, "Movilidad" o "Libre"); la parada con una sesión hecha dice "hecho" en verde, la del día que pasó con una sesión planificada sin hacer dice "pasó" en rojo, y las demás no llevan texto de estado; la parada de hoy es la más grande y lleva un borde. `[SUPUESTO: reforma 1 de la propuesta de interfaz; el camino reemplaza a la fila de recuadros de D71 y conserva sus estados y colores. La parada de hoy va en amarillo. Lo confirma Mauro al verlo.]` El nombre accesible de cada día dice su estado completo (hecha, hoy, pendiente, ya pasó, descanso o movilidad opcional) y el color nunca es lo único que lo dice (D71). Una sesión de movilidad o de postura hecha cuenta como día hecho, y un día de movilidad opcional que pasó sin hacerse dice "pasó" `[SUPUESTO: por pedido de Mauro; si prefiere que lo opcional no figure como "pasó", se cambia]`. No muestra datos que la app no calcula (intensidad, XP de la sesión, número de semana del programa).

#### TST-F4-047 · feliz
Dado un plan de 4 días, hoy día de "Cuerpo completo B" con 6 ejercicios, y una sesión hecha el lunes
Cuando la persona abre "Tu plan"
Entonces la tarjeta muestra "Cuerpo completo B", la etiqueta "Fuerza", los minutos estimados, "6 ejercicios" y el botón "Empezar sesión"
Y el camino de la semana dice "hecho" en el lunes y señala la parada de hoy con un borde y un tamaño mayor, sin texto de estado

#### TST-F4-048 · negativo
Dado que la sesión de hoy ya terminó
Cuando la persona abre "Tu plan"
Entonces la tarjeta dice "Ya terminaste la sesión de hoy" y no ofrece empezarla de nuevo
Y con la sesión en curso el botón dice "Retomar la sesión de hoy"

#### TST-F4-072 · feliz
Dado un plan con sesiones el lunes, el miércoles y el viernes y movilidad opcional el martes, hoy jueves, con el lunes hecho, el miércoles sin hacer y una sesión de movilidad hecha el martes
Cuando la persona abre "Tu plan"
Entonces el lunes y el martes dicen "hecho" en verde y el miércoles dice "pasó" en rojo
Y el viernes, el sábado y el domingo quedan sin texto de estado, y el jueves lleva el borde de hoy
Y cada parada dice su día y lo que toca: "Push A" el lunes, "Movilidad" el martes y "Libre" el sábado

#### TST-F4-073 · negativo
Dado el mismo plan, con el martes de movilidad opcional sin hacer
Cuando la persona abre "Tu plan" el jueves
Entonces el martes dice "pasó" en rojo y su estado no dice "mov"
Y el nombre accesible de cada día dice su estado completo (por ejemplo, "viernes: pendiente")
Y ningún día depende solo del color para decir su estado

#### TST-F4-166 · borde
Dado una pantalla de 360 px de ancho y una rutina de hoy llamada "Piernas A", "Cuerpo completo B" o con un nombre propio de 30 letras
Cuando la persona abre "Tu plan" o la vista previa de la sesión
Entonces "Sesión de hoy" está a la izquierda y el nombre de la rutina empieza en el mismo renglón, pegado a la punta derecha
Y los nombres de las plantillas entran en un renglón, y uno que no entra sigue abajo, de su lado, sin encimarse ni desbordar la pantalla

### REQ-F4-19 · Mis rutinas · Should

EL SISTEMA DEBE mostrar en el plan una sección "Mis rutinas" con cada rutina propia guardada (nombre, días por semana y hasta 3 grupos musculares principales, REQ-F4-21), marcar la que es el plan activo y ofrecer "Editar" en todas y "Empezar" en las demás; "Empezar" la vuelve el plan activo desde la próxima sesión, con los días de la semana propuestos para esa cantidad (REQ-F4-10). Sin rutinas propias, EL SISTEMA DEBE mostrar "Crear mi primera rutina". SI "Empezar" no se puede hoy (por ejemplo, porque ya entrenó con el plan actual), ENTONCES EL SISTEMA DEBE decirlo en una ventana emergente con "Aceptar" a la derecha, sin cambiar el plan activo (pedido de Mauro, 2026-12-08).

#### TST-F4-054 · feliz
Dado dos rutinas propias guardadas, "Torso y pierna" (activa, 4 días) y "Cuerpo completo" (3 días)
Cuando la persona toca "Empezar" en "Cuerpo completo"
Entonces "Cuerpo completo" pasa a ser el plan activo con 3 días de la semana
Y las sesiones ya registradas no cambian

#### TST-F4-055 · negativo
Dado una persona sin rutinas propias
Cuando abre "Mis rutinas"
Entonces ve "Crear mi primera rutina" y ninguna tarjeta inventada
Y la rutina activa no ofrece "Empezar"

#### TST-F4-110 · negativo
Dado que la persona ya entrenó hoy con su plan actual
Cuando toca "Empezar" en otra rutina de "Mis rutinas"
Entonces ve una ventana emergente con "Podés empezarla mañana: hoy ya entrenaste con tu plan actual." y el botón "Aceptar"
Y al tocar "Aceptar" la ventana se cierra y el plan activo no cambió

### REQ-F4-20 · Crear desde una división o personalizada · Should

CUANDO la persona crea una rutina, EL SISTEMA DEBE ofrecer empezar desde una división de PAR-58 (Cuerpo completo de 3 días, Torso y pierna de 4 días, Empuje, tirón y pierna de 3 días) o "Personalizado", sin división (1 día vacío). La división crea los días con su nombre y sus grupos sugeridos, prearma cada día con ejercicios de la biblioteca que cubren los lugares de su día de plantilla, con los mismos filtros y el mismo orden al azar que "Armar al azar" (REQ-F4-27: lugar y equipo del creador, nivel, zonas declaradas y bloqueos), y dice que es una forma de organizar la semana, no una indicación profesional. Nada se guarda hasta "Guardar rutina". SI un día no tiene ningún ejercicio posible, ENTONCES EL SISTEMA DEBE dejarlo vacío y a la vista y decirlo; SI un lugar obligatorio no tiene candidatos en un día con otros ejercicios, ENTONCES EL SISTEMA DEBE nombrarlo, como en REQ-F4-27. Las tarjetas de división NO DEBEN decir cuántos días tienen (D85). SI la persona cambia de división con ejercicios cargados, ENTONCES EL SISTEMA DEBE decir cuántos ejercicios se reemplazan y pedir confirmación; si cancela, la rutina sigue igual. `[SUPUESTO]` Cuerpo completo usa los días A y B y, como tercero, el de cuerpo completo de 1 día, para no repetir el A; Torso y pierna usa torso A, piernas A, torso B y piernas B; Empuje, tirón y pierna usa push A, pull A y piernas A.

#### TST-F4-056 · feliz
Dado el creador vacío, con gimnasio y nivel intermedio
Cuando la persona elige "Empuje, tirón y pierna"
Entonces ve 3 días llamados Empuje, Tirón y Pierna, cada uno con ejercicios que cubren los lugares de su día de plantilla
Y el texto de que es una forma de organizar la semana
Y no se guardó nada
Y la cuarta opción se llama "Personalizado" y crea 1 día sin ejercicios

#### TST-F4-057 · negativo
Dado "Torso y pierna" prearmada con N ejercicios
Cuando la persona elige "Empuje, tirón y pierna"
Entonces el sistema avisa que se reemplazan N ejercicios y pide confirmar
Y si cancela, la rutina sigue con los 4 días y sus ejercicios
Y si confirma, quedan Empuje, Tirón y Pierna prearmados

#### TST-F4-153 · negativo
Dado una persona con bloqueados todos los candidatos del día de plantilla de Tirón
Cuando elige "Empuje, tirón y pierna"
Entonces Tirón queda vacío y a la vista, y el aviso dice que quedó sin ejercicios posibles con su equipo, su nivel, sus zonas declaradas y sus bloqueos
Y Empuje y Pierna llegan prearmados, sin ningún ejercicio bloqueado, de carga alta para una zona declarada, sin el equipo marcado ni de un nivel por encima del suyo
Y un lugar obligatorio sin candidatos en un día con otros ejercicios se nombra debajo del aviso
Y la rutina no se guarda mientras Tirón siga vacío

#### TST-F4-091 · negativo
Dado la elección de división al crear una rutina
Cuando la persona mira las tarjetas
Entonces ninguna dice cuántos días tiene

CUANDO la persona vuelve a tocar la división que ya eligió y cambió dónde entrena o su equipo, EL SISTEMA DEBE ofrecer volver a armarla para ese lugar, con el mismo aviso de cuántos ejercicios se reemplazan; sin cambios, no pasa nada. El nombre de la rutina que puso la app DEBE cambiar con la división; el que escribió la persona, no.

#### TST-F4-159 · borde
Dado "Torso y pierna" armada para el gimnasio
Cuando la persona pasa a casa y toca "Torso y pierna" otra vez
Entonces la app pregunta si vuelve a armarla y, al confirmar, los ejercicios son de casa
Y sin haber cambiado el lugar, tocarla no hace nada

#### TST-F4-161 · borde
Dado una rutina llamada "Torso y pierna" por la app
Cuando la persona cambia a "Cuerpo completo"
Entonces se llama "Cuerpo completo"
Y un nombre escrito por la persona no cambia

### REQ-F4-21 · Días con nombre y grupos musculares · Should

EL SISTEMA DEBE mostrar en cada día de la rutina su nombre editable (1 a 30 caracteres), los grupos musculares principales y secundarios que salen de sus ejercicios (REQ-F2-01) y acciones para agregar, duplicar, subir, bajar y quitar el día, y para subir, bajar y quitar cada ejercicio. Subir y bajar se muestran como flechas y quitar como un tacho de basura rojo; los tres, centrados en la fila y con la misma separación, cada uno con su nombre para el lector de pantalla ("Subir <ejercicio>", "Bajar <ejercicio>", "Quitar <ejercicio>"). SI se quita un día con ejercicios, ENTONCES EL SISTEMA DEBE pedir confirmación. Con 6 días, agregar y duplicar quedan deshabilitados por el día de descanso (PAR-58).

#### TST-F4-058 · feliz
Dado un día "Empuje" con press de banca y press militar
Cuando la persona ve el día
Entonces el día muestra Pecho y Hombros como grupos principales
Y al duplicarlo aparece "Empuje (copia)" con los mismos ejercicios

#### TST-F4-059 · negativo
Dado una rutina de 6 días y un día con 3 ejercicios
Cuando la persona intenta agregar o duplicar un día, o quita el de 3 ejercicios
Entonces agregar y duplicar están deshabilitados con el motivo
Y quitar el día pide confirmación antes de borrarlo

#### TST-F4-064 · feliz
Dado un día con 3 ejercicios
Cuando la persona ve la fila del segundo
Entonces ve una flecha hacia arriba, una hacia abajo y un tacho de basura rojo, centrados y con la misma separación
Y el lector de pantalla los anuncia como "Subir <ejercicio>", "Bajar <ejercicio>" y "Quitar <ejercicio>"

#### TST-F4-065 · negativo
Dado el mismo día
Cuando la persona ve la fila del primero y la del último
Entonces la flecha hacia arriba del primero y la flecha hacia abajo del último están deshabilitadas

### REQ-F4-22 · Añadir ejercicios sin salir del creador · Should

EL SISTEMA DEBE ofrecer, dentro del creador y para el día que se está editando, un panel de ejercicios de la biblioteca y propios con búsqueda por texto (por nombre, equipo, músculo y parte del cuerpo, con las mismas reglas y el mismo orden que el buscador de la Biblioteca, REQ-F2-04), grupo muscular y tipo (fuerza, movilidad, postura), con el filtro de grupos del día puesto de entrada si salió de una división, y un botón "Añadir" en cada resultado que suma el ejercicio sin cerrar el panel. Los grupos no incluyen "Movilidad" (ya está en el tipo). Los ejercicios de movilidad y de postura dicen de qué parte del cuerpo son, junto al tipo ("Movilidad · Cadera", "Postura · Espalda alta") `[SUPUESTO: en movilidad, la zona de la ficha; en postura, su primer músculo]`. Los ejercicios que el día ya tiene salen de la lista general y se muestran en un recuadro aparte, "Ya elegidos", que se abre y se cierra, con un botón para quitar cada uno. El recuadro arranca cerrado cada vez que se abre el panel, con la cantidad a la vista ("Ya elegidos (2)"), y queda como la persona lo deje mientras el panel siga abierto: añadir o quitar un ejercicio no lo abre ni lo cierra. `[SUPUESTO: tampoco se abre solo al añadir el primero]` El ejercicio entra con los valores iniciales de la rutina propia y editables; los ejercicios por tiempo piden segundos y no reps. Los de carga alta para una zona declarada quedan marcados (REQ-F4-03) y los bloqueados por dolor pasan por el desbloqueo (REQ-F6-05).

#### TST-F4-060 · feliz
Dado el día "Pierna" con el panel abierto
Cuando la persona busca "sentadilla" y toca "Añadir" en dos resultados
Entonces el día suma los 2 ejercicios en ese orden
Y el panel sigue abierto en el mismo día

#### TST-F4-061 · negativo
Dado el día "Pierna" que ya tiene la sentadilla goblet
Cuando la persona abre el panel
Entonces la sentadilla goblet no está en la lista general
Y aparece en el recuadro "Ya elegidos (1)", donde se puede quitar después de abrirlo

#### TST-F4-141 · feliz
Dado el día "Pierna" que ya tiene 2 ejercicios
Cuando la persona toca "Añadir ejercicios"
Entonces el recuadro dice "Ya elegidos (2)" y está cerrado
Y al añadir otro ejercicio dice "Ya elegidos (3)" y sigue cerrado
Y si la persona lo abre, sigue abierto al añadir o quitar otro

#### TST-F4-142 · feliz
Dado el panel "Añadir ejercicios" abierto, sin grupos elegidos
Cuando la persona escribe "polea" en el buscador
Entonces ve ejercicios cuyo equipo es la polea aunque el nombre no lo diga
Y los que tienen "polea" en el nombre van primero
Y con un grupo muscular elegido, solo ve los de ese grupo

#### TST-F4-066 · feliz
Dado el panel de ejercicios con tipo "Movilidad" y un ejercicio de cadera y otro de postura de espalda alta
Cuando la persona ve los resultados
Entonces el de cadera dice "Movilidad · Cadera"
Y el de postura dice "Postura · Espalda alta"

#### TST-F4-067 · negativo
Dado el panel de ejercicios
Cuando la persona mira los grupos musculares
Entonces no hay un grupo "Movilidad" entre ellos
Y el tipo "Movilidad" sigue estando en el filtro de tipo

### REQ-F4-23 · Resumen fijo y guardar · Should

MIENTRAS la persona arma una rutina, EL SISTEMA DEBE mostrar fijo abajo un resumen con la cantidad de días, de ejercicios y de grupos musculares y el botón "Guardar rutina". SI falta el nombre, un día no tiene ejercicios o un valor está fuera de rango (REQ-F4-03), ENTONCES EL SISTEMA DEBE marcar el error junto a ese campo, llevar el foco al primero y no guardar. Cada campo DEBE tener su etiqueta visible y su error escrito en la pantalla junto a él y atado a él para el lector de pantalla, nunca en una ventana del sistema; un valor fuera de rango DEBE marcar solo el campo que está mal y el foco DEBE ir a ese campo. SI un ejercicio bloqueado por dolor impide guardar, o un cambio de ejercicio no se puede hacer, ENTONCES EL SISTEMA DEBE decirlo junto a ese ejercicio. Al guardar, EL SISTEMA DEBE confirmarlo; una rutina nueva o la activa queda como plan activo (TST-F4-005) y otra rutina editada se guarda sin cambiar el plan, con la opción de empezarla.

#### TST-F4-062 · feliz
Dado una rutina de 3 días con 15 ejercicios en total
Cuando la persona la arma
Entonces el resumen fijo dice "3 días · 15 ejercicios" y la cantidad de grupos
Y al guardar ve la confirmación con "Seguir editando" y "Aceptar"

#### TST-F4-063 · negativo
Dado una rutina sin nombre y con un día vacío
Cuando la persona toca "Guardar rutina"
Entonces ve el error junto al nombre y junto al día vacío, el foco va al nombre
Y la rutina no se guarda

LA confirmación de que la rutina se guardó DEBE mostrarse como una ventana emergente encima de la pantalla "Mis rutinas" (que se ve detrás, con la rutina recién guardada en la lista), con foco adentro, sin cerrarse sola (D84) y con solo dos acciones: "Seguir editando", que vuelve al editor de esa misma rutina con lo guardado, y "Aceptar", que cierra la ventana y deja a la persona en Mis rutinas (Mauro, 2026-12-10). La ventana NO DEBE ofrecer "Volver a Mis rutinas", "Ir a mi plan" ni "Empezar esta rutina": dejarla activa se hace después, desde Mis rutinas. La ventana sigue diciendo si la rutina quedó como plan activo o si el plan activo no cambió.

#### TST-F4-151 · negativo
Dado una rutina con un ejercicio bloqueado por dolor en el día 2, que está plegado
Cuando la persona toca "Guardar rutina"
Entonces el día 2 se despliega, el motivo "… está bloqueado por dolor: cambialo o quitalo para guardar la rutina." aparece junto a ese ejercicio y el foco va ahí
Y no aparece ninguna ventana del sistema y la rutina no se guarda

#### TST-F4-152 · borde
Dado un día sin nombre y, en otro día, un ejercicio con 3 series, de 8 a 200 repeticiones y 60 s de descanso
Cuando la persona toca "Guardar rutina"
Entonces "Nombre del día" y "Reps máx." quedan marcados como inválidos, cada uno con su motivo atado, y "Series", "Reps mín." y "Descanso (s)" no
Y el foco va al nombre del día, el primero en pantalla, y al corregirlo y volver a guardar va a "Reps máx."

#### TST-F4-084 · feliz
Dado una rutina recién guardada
Cuando aparece la confirmación
Entonces ve el título "Rutina guardada" dentro de una ventana modal, con la pantalla "Mis rutinas" detrás
Y el foco está dentro de la ventana y Tab no sale de ella

#### TST-F4-146 · feliz
Dado la confirmación "Rutina guardada" de una rutina recién guardada
Cuando la persona toca "Seguir editando"
Entonces vuelve al editor de esa misma rutina, con su nombre, sus días y sus ejercicios guardados
Y si toca "Aceptar", la ventana se cierra y queda en Mis rutinas con esa rutina en la lista

#### TST-F4-147 · negativo
Dado la confirmación "Rutina guardada" de una rutina que no es el plan activo
Cuando la persona mira la ventana
Entonces no hay "Volver a Mis rutinas", "Ir a mi plan" ni "Empezar esta rutina", y el plan activo no cambió
Y al recargar Mis rutinas o volver con el botón atrás la ventana no aparece de nuevo

### REQ-F4-24 · Atajos del plan como tarjetas · Should

EL SISTEMA DEBE mostrar dentro del panel "Movilidad y postura" de "Tu plan" (REQ-F4-11) el atajo "Hacer una sesión de movilidad", en la pantalla Personaje el atajo "Tus tests", que lleva a todos los tests (movilidad, postura, resistencia y fuerza; D85, nombre de Mauro del 2026-12-11) y en la elección de tipo "Armar mi propia rutina", como tarjetas-botón con un ícono, un título y una línea que explica adónde llevan, de al menos 44 px de alto, y no como enlaces sueltos (D71). SI la persona todavía no eligió un plan, ENTONCES EL SISTEMA NO DEBE mostrar "Hacer una sesión de movilidad" ni los días de movilidad.

#### TST-F4-076 · feliz
Dado una persona con un plan elegido
Cuando abre "Tu plan" y el panel "Movilidad y postura"
Entonces ve la tarjeta-botón "Hacer una sesión de movilidad" con ícono, título y una línea de explicación, y lleva a su pantalla
Y con el panel cerrado no se ve, y "Tu plan" no muestra "Mi rutina propia" (se crea y edita en Mis rutinas) ni "Tus tests" (D85)

#### TST-F4-077 · negativo
Dado una persona sin plan elegido
Cuando abre "Tu plan"
Entonces ve "Armar mi propia rutina" como tarjeta-botón
Y no ve "Hacer una sesión de movilidad"

#### TST-F4-092 · feliz
Dado una persona con un plan elegido
Cuando abre el panel "Movilidad y postura" de "Tu plan", elige martes y domingo y guarda
Entonces los días quedan guardados y el panel se cierra con el título "Movilidad y postura · martes y domingo"
Y Mi perfil ya no tiene la sección "Movilidad", y su dirección anterior lleva al plan

#### TST-F4-088 · feliz
Dado una persona en Mi perfil
Cuando abre su personaje
Entonces ve la tarjeta-botón "Tus tests", con la línea "Medí tu movilidad, postura, resistencia y fuerza.", que lleva a los tests
Y "Seguir" del plan deja de ofrecerle ver el personaje

### REQ-F4-25 · Duplicar y eliminar una rutina · Should

CUANDO la persona abre el menú de una rutina en "Mis rutinas", EL SISTEMA DEBE ofrecer "Duplicar" y, solo en las que no son el plan activo, "Eliminar". "Duplicar" crea una rutina nueva con los mismos días y ejercicios y el nombre "<nombre> (copia)", sin volverla el plan activo. "Eliminar" DEBE pedir una confirmación que diga que la rutina se borra y que las sesiones ya registradas no cambian; solo después la saca de "Mis rutinas". Eliminar una rutina NO DEBE borrar ni modificar sesiones, series ni el plan activo. Con el menú abierto, todas sus opciones DEBEN quedar enteras a la vista y poder tocarse: ninguna queda tapada por las barras fijas de la pantalla ni fuera de ella, esté la tarjeta donde esté. `[SUPUESTO D78: la rutina activa no se puede eliminar; hay que empezar otra antes. Así nunca queda la persona sin plan activo.]`

#### TST-F4-080 · feliz
Dado "Torso y pierna" (4 días, 6 ejercicios) en Mis rutinas
Cuando la persona toca "Duplicar" en su menú
Entonces ve "Torso y pierna (copia)" con los mismos 4 días y 6 ejercicios
Y el plan activo sigue siendo el de antes

#### TST-F4-081 · negativo
Dado la rutina que es el plan activo
Cuando la persona abre su menú
Entonces ve "Duplicar" y no ve "Eliminar"

#### TST-F4-082 · feliz
Dado una rutina que no es la activa y con 3 sesiones registradas
Cuando la persona toca "Eliminar" y confirma
Entonces la rutina ya no aparece en Mis rutinas
Y las 3 sesiones, sus series y el plan activo quedan igual

#### TST-F4-083 · negativo
Dado el aviso de eliminar una rutina
Cuando la persona toca "Cancelar"
Entonces la rutina sigue en Mis rutinas y no se borró nada

#### TST-F4-129 · feliz
Dado "Mis rutinas" en un celular, con la última tarjeta pegada a la barra de pestañas de abajo
Cuando la persona abre el menú de esa tarjeta
Entonces "Duplicar", "Exportar" y "Eliminar" quedan enteros por encima de la barra de pestañas
Y al tocar "Eliminar" aparece el aviso de eliminar

#### TST-F4-130 · negativo
Dado una tarjeta con lugar libre debajo de su botón de menú
Cuando la persona abre el menú
Entonces el menú se abre hacia abajo y no queda tapado por la barra fija de secciones

#### TST-F4-131 · negativo
Dado una pantalla tan baja que el menú no entra entero ni hacia arriba ni hacia abajo
Cuando la persona abre el menú
Entonces el menú se abre hacia donde hay más lugar y no pasa de las barras fijas
Y sus 3 opciones se alcanzan deslizando dentro del menú

### REQ-F4-28 · Más descanso en los principales con barra · Should

CUANDO el armador de plantillas pone uno de los ejercicios de PAR-76 en un hueco principal, EL SISTEMA DEBE proponerle el descanso de PAR-76 en vez del de la clase; en un hueco accesorio, el que PAR-76 fija para los accesorios (D156). El descanso más largo DEBE contar en la duración estimada: los ejercicios obligatorios van siempre (D22) y un opcional entra solo si la sesión sigue dentro de los minutos de la persona (REQ-F4-01, D111).

#### TST-F4-097 · feliz
Dado un perfil intermedio de gimnasio con 45 minutos
Cuando el armador pone la sentadilla trasera con barra en el hueco principal de piernas
Entonces su descanso es de 150 s y el de un principal sin barra sigue en 90 s

#### TST-F4-098 · negativo
Dado un día de plantilla que con 90 s de descanso entra justo en los minutos de la persona con un opcional
Cuando uno de sus principales es un ejercicio con barra de PAR-76 y con 150 s el opcional ya no entra
Entonces el opcional queda afuera, los obligatorios siguen completos y la sesión no pasa los minutos

#### TST-F4-176 · borde
Dado un ejercicio de PAR-76 en un hueco accesorio, como el press militar después del press de banca (D156)
Cuando se arma la sesión
Entonces descansa 120 s, y un accesorio que no es de PAR-76 sigue en 60 s

### REQ-F4-29 · Volumen según el nivel · Should

CUANDO el armador de plantillas pone un ejercicio en un hueco principal y la persona eligió el nivel intermedio o avanzado, EL SISTEMA DEBE proponerle las series de PAR-77 en vez de 3. Las series de más DEBEN contar en la duración estimada: los obligatorios van siempre (D22) y un opcional entra solo si la sesión sigue dentro de los minutos (REQ-F4-01). CUANDO la persona eligió el nivel principiante y 3 días, EL SISTEMA NO DEBE ofrecer push/pull/piernas entre los tipos de rutina, ni en el inicio, ni en "Elegí tu tipo de rutina", ni en la rutina al azar, ni en las divisiones de "¿Cómo querés empezar?" (D118). Las rutinas ya guardadas no cambian.

#### TST-F4-099 · feliz
Dado un perfil intermedio de gimnasio con 60 minutos
Cuando se arma la semana del tipo recomendado
Entonces cada ejercicio de un hueco principal tiene 4 series y cada accesorio y core tiene 3

#### TST-F4-100 · negativo
Dado un perfil principiante de gimnasio
Cuando se arma la semana de cualquier tipo
Entonces todos los ejercicios tienen 3 series (2 o 3 en una sesión corta, PAR-88)
Y en un perfil intermedio con 60 minutos los obligatorios siguen completos y un opcional que no entra con 4 series en los principales queda afuera

#### TST-F4-101 · negativo
Dado una persona de nivel principiante con 3 días
Cuando ve los tipos de rutina o pide una rutina al azar
Entonces ve cuerpo completo A, B y A y torso, piernas y cuerpo completo, y no push/pull/piernas
Y con 6 días sigue viendo push/pull/piernas dos veces con el aviso de empezar con menos días

#### TST-F4-160 · negativo
Dado una persona de nivel principiante que crea una rutina
Cuando llega a "¿Cómo querés empezar?"
Entonces no ve "Empuje, tirón y pierna", y sí las demás divisiones y "Personalizado"

### REQ-F4-30 · Exportar una rutina como texto · Should

CUANDO la persona toca "Exportar" en el menú de una rutina de Mis rutinas (REQ-F4-25), EL SISTEMA DEBE armar un texto legible con el nombre de la rutina y cada día con su nombre y sus ejercicios, cada uno con series, rango de repeticiones o segundos, descanso y su código de la biblioteca, y DEBE ofrecer compartirlo con lo que tenga el dispositivo o copiarlo, y confirmar cuál de las dos hizo. El texto NO DEBE incluir datos de la persona: ni perfil, ni zonas, ni cargas, ni dolor, ni sesiones. Un ejercicio propio va con su nombre y la marca de que no se puede importar en otro dispositivo. SI no se pudo copiar ni compartir, ENTONCES EL SISTEMA DEBE mostrar el texto para seleccionarlo a mano.

#### TST-F4-102 · feliz
Dado "Torso y pierna" con 4 días y 6 ejercicios
Cuando la persona toca "Exportar" y elige copiar
Entonces el texto copiado empieza con "ArgFit · rutina", tiene el nombre, los 4 días y los 6 ejercicios con sus series, rango, descanso y código
Y no dice ninguna zona, carga ni dato del perfil

#### TST-F4-103 · negativo
Dado un dispositivo que no deja copiar ni compartir
Cuando la persona toca "Exportar"
Entonces ve el texto en un cuadro para seleccionarlo a mano
Y la app no dice que lo copió

### REQ-F4-31 · Importar una rutina pegada · Should

EL SISTEMA DEBE ofrecer en Mis rutinas "Importar rutina", con un cuadro para pegar el texto de REQ-F4-30. Al tocar "Revisar", EL SISTEMA DEBE leerlo y mostrar la rutina antes de guardar nada. SI el texto no es una rutina de ArgFit, le faltan días, tiene valores fuera de rango (REQ-F4-03), un nombre de rutina de más de 60 letras o de día de más de 30, o el mismo ejercicio dos veces en un día, ENTONCES EL SISTEMA DEBE decir qué está mal y no guardar nada. Los códigos que la biblioteca no conoce y los ejercicios propios quedan afuera, y la revisión los nombra. POR CADA ejercicio que tiene carga alta para una zona declarada, está pausado por dolor o pide un equipo o un lugar que la persona no tiene, EL SISTEMA DEBE explicar el motivo con palabras simples y preguntar si lo cambia por la alternativa que daría el creador con los mismos filtros ("Cambiar por <alternativa>", elegida de entrada) o lo deja ("Dejar el original"), antes de guardar (D123, pedido de Mauro). Si no hay alternativa, da el motivo; si además está pausado por dolor, las opciones son "Quitarlo de la rutina" (elegida de entrada) o "Dejar el original". Dejar un ejercicio pausado por dolor muestra el mismo aviso de desbloqueo que el creador, y el desbloqueo se guarda junto con la rutina o no se guarda. Un ejercicio que se deja queda con las mismas marcas y reglas que al añadirlo en el creador (REQ-F4-22, REQ-F6-05). Al tocar "Guardar rutina", la rutina queda en Mis rutinas sin volverse el plan activo. Si ya hay una con el mismo nombre, la nueva suma " (importada)". SI algún día queda sin ejercicios, ENTONCES EL SISTEMA DEBE decir cuál y no guardar. `[SUPUESTO: la alternativa es la primera que da el creador con los filtros de equipo, lugar, zonas y dolor; el texto pegado puede tener hasta 20.000 caracteres.]`

#### TST-F4-104 · feliz
Dado el texto exportado de "Torso y pierna" y una persona sin zonas declaradas y con el equipo de esa rutina
Cuando lo pega en "Importar rutina", toca "Revisar" y después "Guardar rutina"
Entonces "Torso y pierna" aparece en Mis rutinas con los mismos 4 días, ejercicios, series, rangos y descansos
Y el plan activo sigue siendo el de antes

#### TST-F4-105 · negativo
Dado el cuadro de "Importar rutina"
Cuando la persona pega "hola", un texto cortado sin días o uno con 9 series en un ejercicio y toca "Revisar"
Entonces ve qué está mal y no se guarda ninguna rutina

#### TST-F4-106 · borde
Dado una persona con la zona lumbar declarada y una rutina pegada con peso muerto con barra
Cuando toca "Revisar"
Entonces ve el motivo ("carga mucho la zona lumbar, que marcaste como sensible") con "Cambiar por <alternativa>" elegido y "Dejar el original"
Y si guarda así, la rutina tiene la alternativa; si eligió "Dejar el original", tiene el peso muerto con la marca de carga alta

#### TST-F4-107 · borde
Dado una rutina pegada con un ejercicio propio, un código que no existe y un día que solo tenía esos dos
Cuando la persona toca "Revisar"
Entonces ve que esos dos ejercicios quedan afuera, con sus nombres
Y la app dice qué día quedó sin ejercicios y no deja guardar

### REQ-F4-32 · "Días de tu rutina" plegable · Should

EL SISTEMA DEBE mostrar la sección "Días de tu rutina" de "Tu plan" (REQ-F4-10) como un panel plegable, igual que el de movilidad y postura (REQ-F4-11): cerrado, el encabezado dice "Días de tu rutina" y, en texto, los días guardados ("lunes y miércoles"); al tocarlo se abre, el encabezado dice solo "Días de tu rutina" (los días ya están en los selectores, pedido de Mauro) y muestra el selector de cada sesión y "Guardar días de la rutina", y al tocarlo otra vez se cierra. Al guardar con éxito, el panel se cierra, el encabezado dice los días nuevos y se ve la confirmación; si el guardado se rechaza o falla, el panel sigue abierto con el error y, al cerrarlo, el encabezado sigue con los días guardados antes. Abrir o cerrar es solo de la pantalla y no cambia ningún dato. El encabezado tiene 44 px o más de alto y le dice al lector de pantalla si está abierto o cerrado. `[SUPUESTO: arranca cerrado cada vez que se entra al plan y no se recuerda si estaba abierto, como los atributos de Evolución (REQ-F10-13); lo confirma Mauro al verlo.]`

#### TST-F4-108 · feliz
Dado un plan de 2 sesiones el lunes y el miércoles
Cuando la persona abre "Tu plan"
Entonces ve "Días de tu rutina · lunes y miércoles" cerrado y sin selectores
Y al tocarlo ve los 2 selectores y el encabezado dice solo "Días de tu rutina"; si elige viernes para la sesión 2 y guarda, el panel se cierra y dice "lunes y viernes"
Y al tocarlo dos veces se abre y se vuelve a cerrar

#### TST-F4-109 · negativo
Dado el mismo plan con el panel abierto
Cuando la persona elige para la sesión 2 el lunes y guarda, o el guardado falla
Entonces el panel sigue abierto con el error
Y al cerrarlo el encabezado sigue diciendo "lunes y miércoles"

### REQ-F4-39 · La rutina según el objetivo · Must

CUANDO la app arma una rutina, EL SISTEMA DEBE usar las series, las repeticiones y los descansos que PAR-85 fija para el objetivo del perfil; "equilibrado" DEBE armar lo de siempre. MIENTRAS rija el modo prudente (PAR-47), "fuerza" DEBE armarse como "equilibrado", porque las cargas altas esperan el visto bueno. Las rutinas ya guardadas no cambian: CUANDO el objetivo del perfil no es el de la plantilla vigente y armarla de nuevo cambia algo, EL SISTEMA DEBE proponer una sola vez volver a armarla (REQ-F4-08), con las variantes que la persona ya había aceptado. Una plantilla de antes de D156 cuenta como "equilibrado". EL SISTEMA NO DEBE dar metas de peso, de calorías ni de dieta.

#### TST-F4-178 · feliz
Dado una persona intermedia de gimnasio con el objetivo "fuerza"
Cuando se arma cualquier tipo de rutina
Entonces los principales con barra van de 3 a 6 repeticiones, 4 series y 3 minutos de descanso, y el resto queda como en "equilibrado"

#### TST-F4-179 · feliz
Dado el mismo perfil con "hipertrofia" y con "equilibrado", en gimnasio y en casa, de 1 a 6 días
Cuando se arma la semana
Entonces la de hipertrofia tiene más series de músculo si los minutos alcanzan, y nunca menos
Y los accesorios van de 12 a 20 repeticiones y ningún ejercicio pasa de 4 series

#### TST-F4-180 · feliz
Dado una persona con el objetivo "perder grasa"
Cuando se arma la semana
Entonces en gimnasio, con 45 minutos o más, cada sesión cierra con 5 a 10 minutos de aeróbico, y con 60 entra en los minutos
Y en casa, sin máquina para eso, es la de hipertrofia
Y la descripción del objetivo dice que las sesiones cortas no lo llevan (D161)

#### TST-F4-181 · negativo
Dado un perfil "equilibrado", uno sin objetivo, un principiante con "fuerza" o alguien con "fuerza" en modo prudente
Cuando se arma la semana
Entonces sale la rutina de siempre

#### TST-F4-182 · borde
Dado una persona con el objetivo "movilidad y postura"
Cuando la app arma su plan
Entonces ninguna sesión de fuerza es más larga ni tiene más series de músculo que en "equilibrado", y los principales conservan las suyas
Y si no había elegido días de movilidad, le deja hasta 3 días libres con movilidad

#### TST-F4-183 · negativo
Dado una plantilla guardada y un objetivo nuevo en el perfil
Cuando la persona abre el plan
Entonces la rutina sigue igual y hay una sola propuesta de volver a armarla
Y al aceptarla queda la del objetivo nuevo, con la variante que ya había aceptado, y no se propone nada más

#### TST-F4-184 · negativo
Dado un respaldo con el objetivo con que se armó cada rutina
Cuando la persona lo importa
Entonces el dato vuelve igual, y un respaldo viejo sin el dato se importa como siempre
Y un objetivo que la app no conoce rechaza el archivo sin cambiar nada

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Una rutina propia con demasiado volumen. | Aviso de duración (REQ-F4-09); los topes de F6 limitan la carga, no el volumen `[SUPUESTO: sin tope de series por semana en el MVP]`. |
| Lastima | Un principiante con ejercicios técnicos. | REQ-F4-02 y REQ-F4-13 (nivel elegido). En la rutina propia se permite, con los topes de F6. |
| Lastima | Aceptar sin leer una recomendación. | Nunca se proponen ejercicios de carga alta para zonas declaradas. |
| Pierde datos | Editar o cambiar de plantilla. | REQ-F4-07. |
| Filtra datos | No aplica: la rutina queda en el dispositivo (P2). | — |

## Casos de uso indebido

- Cargar 7 días de piernas pesadas: se permite; avisan la duración y el patrón faltante, y los topes de carga siguen.
- Rechazar todas las recomendaciones: se permite; los ejercicios siguen marcados y con topes más bajos.

## Fuera de alcance de F4

- Generar rutinas desde cero con IA.
- Periodización por bloques. La semana de descarga opcional se especifica en F6 (REQ-F6-17, D120).
- Tope de series por semana.
- Planes solo con peso corporal (D9).

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | Editar y cambiar de plantilla sin perder historial: REQ-F4-07. |
| Tiempo | Sí | Día y semana desde las 04:00: TST-F4-025. |
| Reglas | Sí | Valores inválidos: TST-F4-006. Duración: REQ-F4-09. |
| Seguridad física | Sí | REQ-F4-02, 06, 08. |
| UI | Sí, en parte | Editar la rutina en 360 px con teclado y lector, por la DoD. |
| Rendimiento | Sí | Recalcular en menos de 1 s: REQ-F4-08. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: minutos, cantidad de patrones, rangos, 1 s.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.4.0.
- [ ] Plantillas concretas: se arman en el diseño y las aprueba Mauro.

### REQ-F4-26 · Pestañas fijas · Should

CUANDO la persona baja por una pantalla con pestañas (Plan, Pausas y descarga, Mis rutinas; Personaje, Logros, Preferencias), EL SISTEMA DEBE dejar esas pestañas fijas debajo del encabezado, con fondo opaco para que el contenido no se vea detrás (D85). Medida: 1 barra fija, a la altura del encabezado, sin tapar contenido.

#### TST-F4-089 · feliz
Dado una persona en una pantalla con pestañas
Cuando baja con el dedo
Entonces las pestañas quedan fijas justo debajo del encabezado

#### TST-F4-090 · negativo
Dado las pestañas fijas con contenido que pasa por debajo
Cuando se ven
Entonces tienen fondo opaco y quedan por debajo del encabezado, sin taparlo

### REQ-F4-27 · Rutina al azar · Should

CUANDO la persona crea una rutina y pide armarla al azar, EL SISTEMA DEBE llenar el creador con una rutina de tantos días como los días por semana de su perfil (de 1 a 6), con un tipo de PAR-58 para esa cantidad de días y, en cada día, ejercicios elegidos al azar entre los que una plantilla le propondría en ese lugar del día, con las series, los rangos y los descansos por defecto y sin cargas (D110). El tipo DEBE ser el recomendado para sus días y su nivel (REQ-F4-13) si eligió el nivel principiante, y cualquiera de los tipos de esos días, al azar, en los demás niveles. EL SISTEMA NO DEBE incluir ejercicios de carga alta para una zona declarada (REQ-F6-08), sin el equipo disponible (REQ-F2-02), bloqueados por dolor (REQ-F6-05) ni de nivel intermedio si la persona eligió el nivel principiante; cada día DEBE cumplir los patrones de su clase de día (REQ-F4-02) con sus ejercicios obligatorios completos aunque pasen los minutos (D22), y la rutina DEBE cubrir los 5 patrones. SI los bloqueos por dolor dejan un lugar obligatorio sin ningún ejercicio, ENTONCES EL SISTEMA DEBE saltearlo y mostrar el aviso de patrón faltante (REQ-F4-06); SI un día queda sin ningún ejercicio, ENTONCES EL SISTEMA DEBE dejarlo a la vista, decir cuántos días quedaron vacíos y no guardar la rutina hasta que la persona le sume un ejercicio o quite el día. La rutina al azar NO DEBE guardarse ni cambiar el plan hasta que la persona toque "Guardar rutina", y queda editable como cualquier rutina propia. SI el creador ya tiene ejercicios cargados, ENTONCES EL SISTEMA DEBE decir cuántos se reemplazan y pedir confirmación. CUANDO la persona vuelve a pedirla, EL SISTEMA DEBE armar otra, que puede repetir ejercicios. `[SUPUESTO: los "días marcados" son los días por semana del perfil; el azar elige entre los 3 primeros ejercicios que la persona puede hacer de cada lugar, para no caer siempre en el último recurso; el orden de los días y los opcionales siguen el de la plantilla; se ofrece solo al crear, no al editar una rutina guardada. Lo mira Mauro]`

#### TST-F4-093 · feliz
Dado una persona de gimnasio, nivel intermedio, 4 días, 45 minutos y zona lumbar declarada
Cuando crea una rutina y toca "Armar al azar"
Entonces el creador muestra 4 días con ejercicios, ninguno de carga alta para lumbar
Y los días son de torso y piernas dos veces o de cuerpo completo cuatro veces, cada uno con los patrones de su clase, y la rutina cubre empuje, tirón, piernas, bisagra de cadera y core
Y la lista de rutinas guardadas y el plan activo no cambian hasta que toca "Guardar rutina"

#### TST-F4-094 · negativo
Dado una persona de casa con mancuernas, nivel principiante, 3 días y un ejercicio bloqueado por dolor
Cuando pide la rutina al azar 200 veces
Entonces las 200 son cuerpo completo A, B y A, y nunca push, pull y piernas
Y en ninguna hay un ejercicio que pida barra, máquina o polea, uno de nivel intermedio ni el bloqueado

#### TST-F4-095 · borde
Dado el creador con 2 ejercicios ya cargados
Cuando la persona toca "Armar al azar"
Entonces el sistema avisa que se reemplazan 2 ejercicios y pide confirmar
Y si cancela, la rutina sigue con sus días y sus 2 ejercicios

#### TST-F4-096 · riesgo
Dado 1.000 perfiles al azar (lugar, equipo, nivel, de 1 a 6 días, minutos, zonas declaradas y de 0 a todos los candidatos de un lugar bloqueados) con una tirada distinta cada uno
Cuando se arma la rutina al azar de cada uno
Entonces en 0 de las 1.000 hay un ejercicio bloqueado, de carga alta para una zona declarada, sin el equipo, de nivel intermedio para un principiante o repetido en el mismo día
Y un lugar obligatorio queda vacío solo cuando ninguno de sus candidatos se puede proponer (bloqueado, fuera de zona, sin el equipo o de otro nivel) o los que quedan ya están en otro lugar obligatorio del mismo día
Y la rutina pasa la validación de una rutina propia siempre que ningún día haya quedado sin ejercicios; con un día vacío, la validación la rechaza solo por ese motivo
Y para el perfil de TST-F4-093, 50 tiradas dan al menos 2 rutinas distintas

El azar DEBE elegir entre los ejercicios que valen como primera opción de cada lugar del día; los de último recurso (sin carga o de otro músculo) entran solo si no puede hacer ninguno de esos `[SUPUESTO D154: cuáles son]`.

#### TST-F4-158 · negativo
Dado una persona de gimnasio, nivel intermedio y sin zonas declaradas
Cuando arma 60 rutinas al azar
Entonces nunca sale la sentadilla con banda, el puente de glúteos ni las flexiones en el lugar de un ejercicio principal
Y los ejercicios varían

### REQ-F4-33 · Elegir gimnasio o casa al armar una rutina · Should

CUANDO la persona crea o edita una rutina, EL SISTEMA DEBE preguntar dónde va a hacerla, con las opciones "Gimnasio" y "Casa", y dejar marcada la del perfil (REQ-F1-05). CUANDO la opción marcada es "Casa", EL SISTEMA DEBE mostrar el equipo de casa (las mismas opciones del perfil), con el del perfil ya marcado, y dejar marcar o desmarcar cada uno; sin ningún equipo marcado valen solo los ejercicios de peso corporal, y la pantalla lo dice. Con el lugar y el equipo elegidos y la misma regla de REQ-F2-02, EL SISTEMA DEBE: mostrar en la lista para añadir ejercicios solo los que se pueden hacer así, además de los ejercicios propios de la persona, y decir en la lista con qué lugar y equipo está filtrada; armar la rutina al azar (REQ-F4-27) solo con esos ejercicios; y sugerir para un patrón faltante (REQ-F4-06) y como alternativa de un ejercicio marcado solo ejercicios de esos. SI la persona cambia el lugar o el equipo con ejercicios ya cargados, ENTONCES EL SISTEMA NO DEBE quitar ninguno: DEBE marcar cada ejercicio de la biblioteca que no se puede hacer así con un aviso que lo diga, y dejar guardar la rutina igual. MIENTRAS la persona no tocó ninguna de las dos opciones, EL SISTEMA DEBE decir debajo que la elección arranca con lo que dice su perfil y que cambiarla no cambia sus preferencias; CUANDO toca "Gimnasio" o "Casa" (también la que ya estaba marcada), ese texto DEBE dejar de mostrarse hasta salir del creador (pedido de Mauro). Los equipos de casa DEBEN verse en una grilla pareja de 2 columnas, todos del mismo ancho y alto, con al menos 44 px de alto (pedido de Mauro: "dales el tamaño y el espacio para que se vea organizado"). La elección NO DEBE cambiar el perfil; las zonas declaradas, los bloqueos por dolor y el nivel siguen valiendo igual. `[SUPUESTO: la elección vale mientras se arma o edita la rutina y no se guarda con ella: al volver a editarla arranca otra vez con el lugar del perfil, y el plan y la sesión siguen usando el lugar del perfil para las alternativas; guardarla con la rutina toca la base de datos y lo decide Mauro. Sin equipo marcado se permite una rutina solo de peso corporal dentro del creador, aunque los planes solo de peso corporal siguen fuera del MVP (D9). Los ejercicios propios se muestran siempre.]`

#### TST-F4-115 · feliz
Dado una persona con "Gimnasio" en su perfil
Cuando abre "Nueva rutina"
Entonces "Gimnasio" está marcado y la lista para añadir ofrece ejercicios con barra, máquina y polea
Y al marcar "Casa" sin equipo la lista ofrece solo ejercicios de peso corporal y dice que está filtrada para casa sin equipo
Y al marcar "Mancuernas" la lista suma los de mancuernas y sigue sin ofrecer ninguno con barra, máquina ni polea

#### TST-F4-116 · feliz
Dado la misma persona con "Casa" y "Mancuernas" marcados en el creador
Cuando toca "Armar al azar" 50 veces
Entonces en ninguna de las 50 rutinas hay un ejercicio que pida barra, máquina, polea, bandas o barra de dominadas
Y el perfil guardado sigue diciendo "Gimnasio"

#### TST-F4-117 · negativo
Dado una persona con "Casa" y bandas en su perfil
Cuando abre "Nueva rutina" y no toca el lugar
Entonces "Casa" y "Bandas" están marcados y la lista para añadir no ofrece ningún ejercicio con barra, mancuernas, máquina ni polea
Y al marcar "Gimnasio" la lista ofrece todos los ejercicios de la biblioteca

#### TST-F4-118 · borde
Dado una persona de gimnasio con el press de banca con barra cargado en la rutina que está armando
Cuando marca "Casa" con mancuernas
Entonces el press de banca sigue en la rutina con el aviso de que no se puede hacer en casa con ese equipo
Y la rutina se puede guardar
Y al volver a marcar "Gimnasio" el aviso desaparece

#### TST-F4-120 · borde
Dado el creador recién abierto en una pantalla de 360 px de ancho
Cuando la persona todavía no tocó "Gimnasio" ni "Casa"
Entonces ve el texto que dice que arranca con lo de su perfil
Y al tocar "Casa" (o "Gimnasio", aunque ya estuviera marcado) el texto deja de verse y no vuelve al tocar la otra opción
Y las 6 opciones de casa se ven en 3 filas de 2, todas del mismo ancho y alto, de 44 px de alto o más, sin salirse de la pantalla
Y al marcar "Sin equipo" se desmarcan las demás (D164)

#### TST-F4-119 · negativo
Dado una persona con zona lumbar declarada, un ejercicio bloqueado por dolor y un ejercicio propio
Cuando marca "Casa" sin equipo en el creador
Entonces el ejercicio propio sigue en la lista para añadir
Y los ejercicios de carga alta para lumbar siguen marcados y el bloqueado sigue pidiendo confirmación, igual que con el lugar del perfil

### REQ-F4-34 · Ver la imagen de un ejercicio en el creador · Should

EL SISTEMA DEBE permitir, en la lista para añadir ejercicios (REQ-F4-22) y en cada ejercicio ya cargado en un día, desplegar la ilustración del ejercicio (la misma de su ficha, REQ-F2-10) tocando su nombre, para reconocerlo sin salir del creador (pedido de Mauro: "para que la persona se saque la duda de qué ejercicio es si no lo reconoce por el nombre"). El desplegable DEBE empezar cerrado, mostrar solo la ilustración (sin pasos ni otros textos), cerrarse al tocar otra vez el nombre y decir a un lector de pantalla si está abierto o cerrado. Abrir o cerrar la imagen NO DEBE añadir, quitar ni cambiar ningún ejercicio. Un ejercicio propio de la persona no tiene ilustración: su nombre NO DEBE ofrecer el desplegable. En cada ejercicio cargado en un día, EL SISTEMA DEBE mostrar el grupo muscular (o "Movilidad · zona", "Postura · zona" o "Ejercicio propio") arriba a la derecha de la fila, en la misma línea que el nombre, también con la imagen abierta. CUANDO la persona despliega "Cambiar ejercicio" en un ejercicio del día, EL SISTEMA DEBE mostrar la lista de ejercicios dentro del ancho de la fila, sin ensanchar la pantalla ni correr de lugar el resto del creador (bug que reportó Mauro en el teléfono), y ofrecer en ella solo los ejercicios que se pueden hacer con el lugar y el equipo elegidos (REQ-F4-33), además del que ya está puesto. `[SUPUESTO: la imagen es la ilustración completa de la ficha (con sus dos posiciones y la flecha, si las tiene) y no la miniatura de la Biblioteca; en la lista para añadir se puede tener abierta más de una a la vez; al subir, bajar o quitar un ejercicio del día las imágenes abiertas de ese día se cierran.]`

#### TST-F4-121 · feliz
Dado la lista para añadir ejercicios abierta
Cuando la persona la mira
Entonces ningún ejercicio muestra su imagen
Y al tocar el nombre "Press banca con barra" se ve su ilustración debajo, sin pasos ni otros textos, y el nombre se anuncia como abierto
Y al tocarlo otra vez la ilustración deja de verse
Y en ningún momento el ejercicio se suma al día

#### TST-F4-122 · feliz
Dado un día con "Press banca con barra" cargado
Cuando la persona toca el nombre del ejercicio en el día
Entonces se ve su ilustración debajo del nombre y al tocarlo otra vez deja de verse
Y las series, las repeticiones y el descanso del ejercicio no cambian

#### TST-F4-123 · negativo
Dado un ejercicio propio en la lista para añadir y cargado en un día
Cuando la persona mira su nombre en los dos lugares
Entonces el nombre no se puede desplegar y no se ofrece ninguna imagen

#### TST-F4-124 · borde
Dado un día con un ejercicio de nombre largo y el grupo "Movilidad · Columna torácica" en una pantalla de 360 px
Cuando la persona lo ve, con la imagen cerrada y abierta
Entonces el grupo queda arriba a la derecha de la fila, en la línea del nombre, sin taparlo ni salirse de la pantalla

#### TST-F4-125 · riesgo
Dado un día con ejercicios cargados en una pantalla de 360 px de ancho
Cuando la persona despliega "Cambiar ejercicio" en uno de ellos
Entonces la lista de ejercicios no pasa del ancho de la fila del ejercicio y la pantalla no se puede deslizar hacia los costados
Y con "Casa" sin equipo marcado, la lista ofrece el ejercicio que ya está puesto y solo ejercicios de peso corporal

### REQ-F4-35 · Ejercicios de cada día plegables en el creador · Should

EL SISTEMA DEBE mostrar, al crear y al editar una rutina, los ejercicios de cada día dentro de un desplegable propio de ese día, cuyo encabezado dice cuántos ejercicios tiene ("Ejercicios (6)") y dice a un lector de pantalla si está abierto o cerrado (pedido de Mauro). Plegado, el día DEBE seguir mostrando su nombre, sus acciones (subir, bajar, duplicar, quitar), sus grupos musculares, sus avisos y "Añadir ejercicios". SI un día plegado tiene ejercicios con un aviso (carga alta para una zona declarada, REQ-F6-08, o que no se puede hacer en el lugar elegido, REQ-F4-33), ENTONCES EL SISTEMA DEBE decir debajo del encabezado cuántos son, para que el aviso no quede escondido. Plegar o desplegar NO DEBE cambiar la rutina ni lo que se guarda. CUANDO la persona añade un ejercicio a un día, EL SISTEMA DEBE dejar ese día desplegado. SI al guardar hay un error en un ejercicio de un día plegado, ENTONCES EL SISTEMA DEBE desplegar ese día para que el error se vea. Un día sin ejercicios no muestra el desplegable. `[SUPUESTO: un día arranca plegado si ya tiene ejercicios al abrir el creador (editar una rutina guardada) o al armar la rutina al azar, y desplegado en los demás casos; el creador no recuerda qué días estaban abiertos al salir.]`

#### TST-F4-126 · feliz
Dado una rutina guardada de 2 días con 3 ejercicios cada uno
Cuando la persona la abre para editar
Entonces cada día muestra "Ejercicios (3)" plegado, con su nombre, sus grupos y "Añadir ejercicios" a la vista, y ningún ejercicio visible
Y al tocar "Ejercicios (3)" del día 1 se ven sus 3 ejercicios y los del día 2 siguen plegados; al tocarlo otra vez se pliegan
Y guardar sin tocar nada más guarda los mismos 2 días con sus 6 ejercicios
Y si el día 1 tiene un ejercicio de carga alta para una zona declarada, plegado dice "1 ejercicio con aviso"

#### TST-F4-127 · feliz
Dado una rutina nueva con un día vacío
Cuando la persona le añade 2 ejercicios
Entonces el día muestra "Ejercicios (2)" desplegado con los 2 ejercicios a la vista
Y al armar la rutina al azar, todos los días con ejercicios quedan plegados con su cuenta

#### TST-F4-128 · negativo
Dado una rutina en edición con el día 2 plegado y, en ese día, un ejercicio con 0 series
Cuando la persona toca "Guardar rutina"
Entonces la rutina no se guarda, el día 2 se despliega y el error del ejercicio se ve

### REQ-F4-36 · Refuerzo de postura a elección al armar la rutina · Should

CUANDO la persona crea o edita una rutina propia, EL SISTEMA DEBE preguntarle si quiere sumar el refuerzo de postura al final de cada sesión de esa rutina, con dos opciones ("Sí, sumarlo" y "No") y una línea que dice qué es: 3 ejercicios cortos, unos 3 minutos, después de los estiramientos, y que en cada sesión se puede saltear. La respuesta DEBE guardarse con la rutina y regir sus sesiones de fuerza y lo que muestra el plan, cualquiera sea el puntaje de postura o el trabajo sentado (REQ-F4-05). Al editar, la pregunta DEBE arrancar con la respuesta guardada; en una rutina nueva o sin respuesta guardada, con lo que diría la regla anterior de REQ-F4-05 (sí con trabajo sentado o postura menor a 60). Una sesión ya empezada DEBE conservar la elección de la versión de la rutina con la que empezó. La respuesta DEBE conservarse al duplicar la rutina y viajar en la copia de los datos (exportar e importar, F9); una copia con un valor que no es sí o no en ese dato DEBE rechazarse entera, como cualquier otro dato inválido. El refuerzo pasa por los mismos filtros de siempre (zonas declaradas, bloqueos, equipo y nivel): si no quedan al menos 2 minutos de ejercicios no se ofrece, aunque la respuesta sea sí. `[SUPUESTO D130, lo confirma Mauro: los textos de la pregunta; que arranque respondida según la regla anterior en vez de sin responder; que "Armar al azar" no cambie la respuesta; que exportar la rutina como texto no lleve la elección; y que las plantillas no pregunten.]`

#### TST-F4-135 · feliz
Dado una persona con postura 75 y sin trabajo sentado que crea una rutina
Cuando responde "Sí, sumarlo" a la pregunta del refuerzo de postura, la guarda y la empieza
Entonces el plan muestra el refuerzo de postura después de los estiramientos
Y la sesión de fuerza de esa rutina lo ofrece al final

#### TST-F4-136 · negativo
Dado una persona con trabajo sentado que crea una rutina
Cuando responde "No" a la pregunta del refuerzo de postura, la guarda y la empieza
Entonces ni el plan ni la sesión de fuerza de esa rutina tienen refuerzo de postura
Y los estiramientos se siguen ofreciendo

#### TST-F4-137 · borde
Dado una rutina guardada sin la elección del refuerzo (una plantilla o una anterior a D130)
Cuando una persona con trabajo sentado abre su plan y su sesión
Entonces tienen refuerzo de postura, como antes
Y con postura 75 y sin trabajo sentado no lo tienen

#### TST-F4-138 · feliz
Dado una rutina guardada con el refuerzo de postura en "Sí, sumarlo"
Cuando la persona la abre para editarla
Entonces la pregunta arranca en "Sí, sumarlo", y si la guarda sin tocarla la versión nueva conserva el sí
Y una rutina nueva arranca en "Sí, sumarlo" con trabajo sentado y en "No" sin trabajo sentado y sin test de postura

#### TST-F4-139 · negativo
Dado una copia de los datos donde la elección del refuerzo de una rutina no es sí ni no
Cuando la persona la importa
Entonces la importación se rechaza entera y los datos del dispositivo no cambian
Y una copia con la elección en sí la conserva después de importar, igual que una rutina duplicada

#### TST-F4-140 · borde
Dado una sesión de fuerza en curso, empezada con una rutina con el refuerzo de postura sumado
Cuando la persona edita esa rutina, responde "No" y la guarda
Entonces la sesión en curso sigue ofreciendo su refuerzo de postura
Y la sesión siguiente de esa rutina ya no lo tiene

### REQ-F4-37 · Borrador de la rutina a medio armar · Should

MIENTRAS la persona arma o edita una rutina propia sin guardarla, EL SISTEMA DEBE conservar en el dispositivo lo armado (nombre, lugar y equipo, respuesta del refuerzo de postura, días y ejercicios con sus valores) mientras siga abierta la app en esa pestaña o ventana: SI sale del creador o la app se vuelve a cargar, ENTONCES al volver a esa misma rutina (la nueva o la que editaba) DEBE encontrarla como la dejó, con el aviso "Seguís con la rutina que estabas armando." y el botón "Descartar los cambios", que la deja como arrancó. Al guardar, EL SISTEMA DEBE borrar ese borrador. Un borrador que no se puede leer, o el de una rutina que se volvió a guardar desde que se empezó a editar, NO DEBE usarse. El borrador no viaja en la copia de los datos y "Borrar todo" lo borra. `[SUPUESTO: se conserva en la pestaña y no en la base de la app, porque guardar más datos ahí lo decide Mauro; se pierde al cerrar la pestaña; textos del aviso y del botón.]`

#### TST-F4-149 · feliz
Dado una rutina nueva a medio armar, sin guardar, con el nombre "Mi semana", la división Torso y pierna y el refuerzo de postura en "Sí, sumarlo"
Cuando la persona va a Mis rutinas, o la app se vuelve a cargar, y abre de nuevo la rutina nueva
Entonces ve "Mi semana" con sus 4 días, sus ejercicios y el refuerzo en "Sí, sumarlo", con el aviso "Seguís con la rutina que estabas armando."
Y "Descartar los cambios" deja el creador vacío, sin el aviso, y al volver a abrirlo sigue vacío

#### TST-F4-150 · negativo
Dado un borrador de una rutina nueva
Cuando la persona la guarda y después abre otra vez la rutina nueva
Entonces el creador arranca vacío y sin el aviso
Y un borrador ilegible, o el de la edición de una rutina que se volvió a guardar después, no se usa: el creador muestra lo guardado

### REQ-F4-38 · Preguntas del creador de a una por tarjeta · Should

CUANDO la persona arma o edita una rutina propia, EL SISTEMA DEBE mostrar las preguntas del creador de a una, cada una en su tarjeta y en este orden: "¿Dónde vas a hacer esta rutina?", "¿Querés sumar un refuerzo de postura?", "¿Cómo querés empezar?" (solo al crear) y una última tarjeta "Tus respuestas" con lo elegido en cada pregunta; arriba, un avance con una marca por tarjeta. Al responder una pregunta, EL SISTEMA DEBE pasar solo a la tarjeta siguiente; elegir "Casa" no pasa, porque en la misma tarjeta sigue el equipo. La persona DEBE poder volver a la tarjeta anterior y seguir a la siguiente con las flechas a los costados de la tarjeta o deslizando el dedo de costado, y al volver DEBE ver marcada la respuesta que había elegido. SI una pregunta no tiene respuesta, ENTONCES NO DEBE poder pasarse a la siguiente. Tocar una respuesta de "Tus respuestas" DEBE llevar a esa pregunta y, al responderla, volver al resumen. Al editar una rutina, o al volver a una rutina nueva a medio armar que ya tiene días (REQ-F4-37), el creador DEBE arrancar en "Tus respuestas". `[SUPUESTO, lo mira Mauro: el orden de las tarjetas; que "Casa" no pase sola; los textos del resumen ("Dónde", "Refuerzo de postura", "Cómo empezar"); que el dedo tenga que correrse al menos 48 px de costado.]`

#### TST-F4-154 · feliz
Dado una persona que crea una rutina nueva
Cuando toca "Gimnasio", después "No" y después "Torso y pierna"
Entonces cada respuesta pasa a la tarjeta siguiente y el avance marca en cuál está
Y la última tarjeta, "Tus respuestas", dice Gimnasio, No y Torso y pierna, con los 4 días armados

#### TST-F4-155 · feliz
Dado el creador en "Tus respuestas" con Gimnasio, No y Torso y pierna
Cuando la persona desliza la tarjeta hacia la derecha o toca la flecha de la izquierda
Entonces vuelve a la pregunta anterior con su respuesta marcada, y deslizando hacia la izquierda o con la otra flecha sigue
Y al tocar "Refuerzo de postura" en el resumen va a esa pregunta, y al responder "Sí, sumarlo" vuelve al resumen con Sí y los mismos días

#### TST-F4-156 · negativo
Dado el creador en "¿Cómo querés empezar?" sin división elegida
Cuando la persona busca seguir con una flecha o deslizando hacia la izquierda
Entonces no hay flecha para seguir y la tarjeta no cambia
Y en la primera tarjeta no hay flecha para volver, y un gesto corto o de arriba a abajo no cambia de tarjeta

#### TST-F4-157 · borde
Dado una rutina guardada que la persona abre para editar
Cuando se abre el creador
Entonces arranca en "Tus respuestas", el avance tiene 3 marcas y no está "¿Cómo querés empezar?"
Y al ir a "Dónde" y elegir "Casa" la tarjeta se queda con el equipo a la vista, y la flecha sigue a la pregunta siguiente
