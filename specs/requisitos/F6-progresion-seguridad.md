---
version: 0.43.0
---

# F6 · Progresión y seguridad (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.2.0).** Deriva de `specs/01-alcance.md` 0.4.0 (P1, P5, PAR-30 a PAR-40, PAR-43 a PAR-47, PAR-55, PAR-57). Todo lo de este archivo es consejo de salud: lo decide Mauro. Sin validación profesional todavía (PAR-45), así que ante la duda gana la opción más prudente.

Changelog: 0.43.0 (2026-12-23) REQ-F6-14 y REQ-F6-15: D162 y D163 (TST-F6-202 a 205). 0.42.0 (2026-12-23) REQ-F6-02 y REQ-F6-14: un peso y un avance por rango (D160, TST-F6-196 a 201). 0.41.0 (2026-12-23) REQ-F6-06: completar todo al límite repite el peso (D158, TST-F6-195; TST-F6-108 cambia). 0.40.0 (2026-12-23) D157: REQ-F6-01, la primera vez que busca el peso (TST-F6-192 y 193); REQ-F6-02 y 03, el salto porque sobró margen (TST-F6-188 a 191); REQ-F6-14, punto de partida sin estándar (TST-F6-194). 0.39.0 (2026-12-23) D156: REQ-F6-02, un rango que ya pasa de 15 repeticiones tiene de techo su propio tope (TST-F6-187). 0.38.0 (2026-12-23) D156: REQ-F6-02, la variante con su nombre y una más fácil tras dos sesiones debajo del mínimo (TST-F6-185 y 186); los "con o sin mancuernas" van sin kg en casa de quien no tiene (TST-F6-184). Sin carga en kg la explicación ya no habla de un porcentaje. 0.37.0 (2026-12-23) D156: REQ-F6-14, la primera carga usa de verdad el estándar de PAR-25 según el nivel y el peso corporal (TST-F6-182 y 183); el paso con barra sale de los discos de Preferencias. 0.36.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F6-04, con 7 o más en plena sesión se propone terminar, igual que antes de entrenar (TST-F6-180 y 181). 0.35.0 (2026-12-22) D154: REQ-F6-02, qué progresa en los ejercicios por minutos y en pasos (TST-F6-179); REQ-F6-18, el aviso da los dos números de emergencias, 107 y 911, porque argentina.gob.ar da el 107 para CABA y casi todas las provincias. 0.34.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F6-18 nuevo, el dolor en el pecho corta la sesión y muestra qué hacer; antes se anotaba como "Otra zona" y la app ofrecía otro ejercicio (TST-F6-175 y 176). 0.33.0 (2026-12-22) D154 (Mauro, 2026-12-22: "Hace todo", "Empezá por el dolor"): REQ-F6-10, con dolor en una zona la movilidad suave, el calentamiento, los estiramientos y el refuerzo de postura no la mueven (TST-F6-172 a 174); antes la movilidad era la misma para las 8 zonas. REQ-F6-04, la alternativa no es más exigente que el ejercicio (REQ-F2-03). 0.32.3 (2026-12-17) REQ-F6-17, regla de Mauro sin textos repetidos (DES-D4-54; "Corregi el de semana de descarga"): en la tarjeta "Semana de descarga" el plegable se llama "¿Qué es?" y el botón "Empezar esta semana", sin repetir el título.
Changelog: 0.32.2 (2026-12-16) D149, decisión de Mauro ("Okey a los tres"): en REQ-F6-17 dejan de ser `[SUPUESTO D149]` el corte por dolor en otro ejercicio del patrón durante la descarga (TST-F6-167), la primera sesión normal que gasta la subida aunque no cuente (TST-F6-169) y la sesión sin el ejercicio que no la gasta. Siguen como supuesto la numeración del top set y la garantía única de + 0 s ante la duda (REQ-F6-02). Sin cambios de código ni de PAR. 0.32.1 (2026-12-16) D149, decisión de Mauro ("Okey a todos"): en REQ-F6-17 dejan de ser `[SUPUESTO D149]` los casos en que la descarga hace perder la subida guardada (serie planificada sin hacer, sin RIR, RIR 0 o debajo del mínimo, fuera de su puesto, otra carga u otro rango, 14 días o más sin el ejercicio, rutina editada); TST-F6-062 y TST-F6-168 pierden la marca. Siguen como supuesto el corte en otro ejercicio del patrón durante la descarga (TST-F6-167), la normal que gasta la subida sin contar (TST-F6-169), la sesión sin el ejercicio que no la gasta, la numeración del top set y la garantía única de + 0 s ante la duda (REQ-F6-02). Sin cambios de código ni de PAR. 0.32.0 (2026-12-16) D149, revisión crítica del PR #339: REQ-F6-17, la subida guardada también se pierde con un corte por dolor en cualquier sesión del patrón posterior a la normal (con o sin el ejercicio) o con el freno por dolor que ya regía en la normal; TST-F6-115 ajusta su cuenta de subidas tras la descarga; el texto nombra el dolor ilegible y dice "en la descarga o justo antes" (TST-F6-167). D149, decisión de Mauro ("Mantener la subida"): la descarga no hace perder una subida ya ganada. REQ-F6-17 y REQ-F6-02 (excepción de la descarga y garantía única por segundos) dicen que la primera sesión normal después de una o más sesiones de descarga de un ejercicio recibe la subida decidida con la última sesión normal, salvo que en la descarga haya habido algo que frena la subida o corresponda una bajada; se usa una sola vez y la explicación dice que viene de la sesión de antes de la descarga. TST-F6-112 y TST-F6-062 cambian (antes la subida se perdía), TST-F6-115 suma la subida mantenida al oráculo, y entran TST-F6-165 a TST-F6-171 (TASK-D3-24). `[SUPUESTO D149]` nuevos. Valores de PAR sin cambios. 0.31.1 (2026-12-16) D142, decisión de Mauro ("Okey a las cuatro"): en REQ-F6-02 dejan de ser `[SUPUESTO D142]` el tope por segundos que sube +5 s desde el tope del rango y no desde lo logrado (reemplaza a D108 solo en segundos), la sesión hecha como alternativa que no sube el tope (tampoco la que lo tuvo en el plan y además como alternativa en otro puesto), el objetivo único por ejercicio en la sesión (el menor, y ese se guarda) y editar la rutina, que vuelve al rango de la rutina y pierde los segundos ganados. Los demás `[SUPUESTO D142]` siguen (modo estricto sin RIR 3, RIR 0 viejo como mala sesión, tope vigente guardado con el plan, tope único por ejercicio entre días, alternativa por dolor con tope propio, dos puestos del mismo ejercicio, sesión más nueva fuera de rango con dolor, garantía única, rango por defecto de 20 a 45 s para la alternativa). Ningún TST pierde la marca: los marcados mezclan alguna de las cuatro con un supuesto que sigue (TST-F6-107, el de la subida desde el tope del rango, ya no la tenía). Sin cambios de código ni de PAR. D141, decisión de Mauro ("Okey a las tres"): dejan de ser `[SUPUESTO D141]` las tres reglas del top set: con una bajada en juego (pausa, dos malas sesiones, desbloqueo o una semana que empezó con una bajada) no hay sugerencia del top set y queda una sola carga; el tipo de serie va por su número en el plan; las series del medio de una pirámide tienen el tope de las livianas. Sin cambios de PAR ni de reglas. 0.31.0 (2026-12-16) D142, decisión de Mauro ("Hasta 3"): REQ-F6-02, en los ejercicios por segundos el tope sube +5 s si cada serie de ese ejercicio en la sesión (planificadas, calentamiento y extras) tuvo dolor de 0 a 3 y sin punzante; deja de ser `[SUPUESTO D142]` "sin dolor = dolor 0". Dolor de 4 o más o punzante (un corte, PAR-34) y un dolor que no se puede leer siguen frenando la subida; con reps o kg no cambia nada. Los textos por segundos dicen "sin dolor de más de 3 ni punzante" (borrador para PAR-45). TST-F6-101, 106, 109, 110, 111 y 119 pasan a la regla nueva; TST-F6-160 a 164 nuevos (TASK-D3-23). 0.30.2 (2026-12-16) D145, decisión de Mauro ("Dejarlo así"): en REQ-F6-05, el dolor sin zona o en "otra zona" no cruza entre ejercicios deja de ser supuesto; TST-F6-134 ya no lleva la marca. Sin cambios de código. 0.30.1 (2026-12-16) Revisión crítica del PR #319 (TASK-D3-22), dos graves: REQ-F6-05, una pestaña que pasa a registrar muestra en un puesto empezado el ejercicio que la otra puso y empezó ahí (como al retomar) y nunca propone una serie del ejercicio de la foto en ese puesto (TST-F6-158); REQ-F6-05 y REQ-F6-10, la sesión que la app cerró completa sin los puestos que salieron vale la XP de una sesión completa, la del resumen y la del total (TST-F6-159). `[SUPUESTO D145]` lo que sale no se guarda: una sesión incompleta cuenta toda la foto para la XP y una cargada después, lo que marca la persona. 0.30.0 (2026-12-16) D145, decisión de Mauro ("También hoy"): REQ-F6-05, cuando una respuesta de dolor en la sesión en curso hace que la zona empiece a evitarse, los ejercicios de esa sesión que todavía no empezaron y tienen carga alta para esa zona cambian por una alternativa, como al empezar el día (sin repetir un ejercicio de la sesión, nunca uno bloqueado); sin alternativa válida salen de la sesión; lo empezado o hecho queda igual; la sesión lo avisa con un texto corto. Reemplaza el `[SUPUESTO D145]` "en la sesión en curso los demás ejercicios no cambian". `[SUPUESTO D145]` empezado es con una serie de trabajo; el cambio sale de lo guardado al retomar (sin esquema nuevo); el que sale no cuenta entre las planificadas; los bloques de la sesión no cambian; ante una alternativa que no se puede armar, el ejercicio sale. TST-F6-152 a 157 nuevos. Texto para la revisión profesional (PAR-45). 0.29.1 (2026-12-16) Revisión del PR #310 (D145): TST-F6-151 nuevo en REQ-F6-05, un desbloqueo anterior al final de la seguidilla no la levanta; sin otro bloqueo que cuente, rige como una seguidilla sin bloqueo (14 días). 0.29.0 (2026-12-16) D145, decisión de Mauro ("Pero que cada 7 dias avise"): REQ-F6-05, mientras la zona del dolor repetido se evita, el inicio lo recuerda a los 7 días lógicos y después cada 7, con los ejercicios bloqueados, el acceso a Mis rutinas para desbloquearlos y la sugerencia de consultar a un profesional; visto, no vuelve hasta la marca siguiente (tampoco con el reloj atrasado) y deja de aparecer cuando la zona ya no se evita. `[SUPUESTO D145]` desde el bloqueo más nuevo de la seguidilla, a la vista hasta "Entendido", una seguidilla sin bloqueo se recuerda los días 7 y 14. TST-F6-145 a 150 nuevos. Texto para la revisión profesional (PAR-45). 0.28.0 (2026-12-16) D145, decisión de Mauro ("Hasta desbloquear"): REQ-F6-05, los ejercicios de carga alta para la zona del dolor repetido quedan afuera de la sesión del día hasta que la persona desbloquea el ejercicio que esa seguidilla bloqueó, sin vencer a los 14 días; con el desbloqueo la zona deja de evitarse por esta regla y una seguidilla nueva la vuelve a evitar. `[SUPUESTO D145]` con varios bloqueados por la misma seguidilla, hasta desbloquearlos a todos; sin ningún bloqueo escrito, 14 días como antes; el desbloqueo cuenta solo si es posterior al bloqueo. TST-F6-137 cambia (a los 15 días siguen afuera si sigue bloqueado); TST-F6-140 a 144 nuevos. Va a la revisión profesional (PAR-45). 0.27.0 (2026-12-16) D145, decisión de Mauro ("Por zona"): REQ-F6-05, el dolor de 4 o más en 2 sesiones seguidas también bloquea si es en la misma zona y en ejercicios distintos (la sesión vecina es la de siempre, pero entre todas las sesiones terminadas con series); bloquea el ejercicio de hoy, sugiere consultar a un profesional con el texto de siempre y, mientras rija, la sesión del día deja afuera los ejercicios de carga alta para esa zona aunque esté declarada y el chequeo del día dé menos de 4. Como la zona se anota después de confirmar la serie, se vuelve a mirar al anotarla. El mismo ejercicio sigue igual. `[SUPUESTO D145]` sin zona o con "otra zona" no cruza; rige 14 días desde la última de esas series; una sesión sin series no corta la seguidilla; en la sesión en curso los demás ejercicios no cambian. Un bloqueo nuevo nunca queda con fecha anterior a un desbloqueo ya guardado de ese ejercicio (un desbloqueo hecho con el reloj adelantado no lo anula; revisión del PR #295). Va a la revisión profesional (PAR-45). TST-F6-131 a 139 nuevos. 0.26.0 (2026-12-16) D143, revisión del PR #248: REQ-F6-02, `[SUPUESTO D143]` la sesión que cruzó la actualización (sin la marca, con la plancha en repeticiones en su foto) nunca usa esa foto como objetivo en segundos: el objetivo de la plancha ahí es el rango por defecto en segundos (20 a 45 s), al retomarla, en el resumen y para la sesión siguiente, y esa sesión no deja subir el tope, así que nunca deja una cota arriba de 45 s (antes, con la foto en 50 a 90 o 50 a 100, decía "llegar a 90 s" o "100 s" y las sesiones siguientes seguían ahí). TST-F6-129 ajustado (la sesión cuenta, con el rango por defecto y sin subir) y TST-F6-130 nuevo. 0.25.0 (2026-12-16) D143 (las planchas de la biblioteca pasan a segundos, REQ-F2-20) e issue #246: REQ-F6-02, la sugerencia por segundos no lee como segundos las series de las sesiones de antes del cambio, que estaban en repeticiones (la primera sesión por segundos es la primera vez); `[SUPUESTO D143]` una sesión sin la marca del cambio que ya tiene series en segundos de ese ejercicio (una sesión que cruzó la actualización) cuenta, porque es la opción que sube menos; la cota de los segundos solo mira sesiones de fuerza, así que una sesión de movilidad o postura nunca la fija (#246). TST-F6-127 a 129 nuevos. 0.24.0 (2026-12-16) D142, última pasada del PR #234 (regresión contra main): REQ-F6-02, `[SUPUESTO D142]` la alternativa por segundos sin historial que también está en la rutina de la sesión toma el menor entre el tope del puesto que reemplaza y su propio tope en la rutina, y su propio puesto nunca hereda más que lo que permite la regla desde su propio rango (antes, una lateral de 20 a 40 s elegida en un puesto de 30 a 133 s mostraba 133 y el día de su puesto decía "20 a 133"; en main, 40). TST-F6-126 nuevo. 0.23.0 (2026-12-15) D142, sexta revisión del PR #234: REQ-F6-02, `[SUPUESTO D142]` garantía única por segundos: ningún tope pasa del último objetivo mostrado del ejercicio + 5 s (+0 si esa sesión no cumplió la regla de subida), tomando la última sesión donde apareció con objetivo, aunque no haya hecho series; se aplica en la sugerencia, por la que pasan la foto, la previa, el detalle, la tarjeta, la alternativa, el retomar y el resumen; las sesiones viejas sin objetivo usan lo que tienen, nunca el tope de la rutina. El objetivo guardado admite hasta 600 s, como la rutina. La alternativa por kg o reps en un puesto por segundos usa el rango de main; la alternativa por segundos en un puesto por reps usa su rango por segundos. TST-F6-111 (la sesión fuera de rango ya no deja subir con la anterior), 115 (oráculo ampliado), 118 (1 a 600 s) y 120 (retomar) ajustados; nuevos TST-F6-121 a 125. 0.22.0 (2026-12-15) D142, quinta revisión crítica del PR #234 (dos revisores rechazaron): REQ-F6-02, `[SUPUESTO D142]` la alternativa por segundos guarda con la sesión el objetivo que se le mostró (con el freno de la sesión en curso y la hora en que se eligió) y la sesión siguiente lo toma como tope vigente, en vez de recalcularlo con el historial anterior; un solo objetivo por ejercicio en la sesión, el menor; con el ejercicio dos veces en el día tienen que llegar todos sus puestos; la sesión que lo tuvo también como alternativa no sube. TST-F6-115 ampliado (corte en curso, elección a otra hora lógica, dos puestos, ejercicio repetido) y TST-F6-116 reescrito con el flujo real (mismas expectativas); nuevos TST-F6-118, TST-F6-119 y TST-F6-120. 0.21.0 (2026-12-13) D142, cuarta revisión crítica del PR #234 (dos verificadores rechazaron): REQ-F6-02, `[SUPUESTO D142]` el tope vigente de segundos es uno solo por ejercicio, aunque esté en dos días con rangos distintos o dos veces en el mismo día (el menor); el mínimo del rango nunca queda arriba de ese tope (baja al tope), porque una bajada nunca baja del mínimo y con el mínimo de otro día más alto subía el tope (35 → 40 s con dolor en las dos sesiones anteriores, o 22 → 40 tras una pausa); con el tope ya en el mínimo la bajada no baja y la explicación lo dice en vez de anunciar un porcentaje. La alternativa por dolor por segundos sigue su propia cadena también si su última sesión fue como alternativa (antes saltaba al tope de la rutina del puesto, 35 → 45 o 60 s): una sesión hecha como alternativa no sube el tope (no tenía el ejercicio en el plan, como con reps o kg) y sin historial antes de ella vale el tope de la rutina del puesto donde se hizo. REQ-F6-14, la primera vez por segundos no nombra el RIR. TST-F6-114 a 117 nuevos. Con reps o kg nada cambia. 0.20.0 (2026-12-13) D142, tercera revisión crítica del PR #234 (dos verificadores rechazaron): REQ-F6-02, `[SUPUESTO D142]` la alternativa por dolor de un ejercicio por segundos no hereda el tope subido del cortado: su objetivo es su propio tope vigente (con historial, su sugerencia; sin historial, el tope de la rutina para ese puesto); antes la alternativa sin historial arrancaba en el tope subido (60 s en vez de 45) y con historial mostraba igual el del cortado. La explicación que anuncia una subida vale salvo que la sesión siguiente sea de descarga: la descarga no sube y la sesión que le sigue parte de la de descarga, que no habilita subida, así que el tope queda donde estaba (lo mismo que con kg; sin cambio de reglas). TST-F6-112 y TST-F6-113 nuevos. Con reps o kg nada cambia. 0.19.0 (2026-12-13) D142, segunda revisión crítica del PR #234 (dos verificadores rechazaron): REQ-F6-02, `[SUPUESTO D142]` el tope vigente de segundos queda guardado con el plan de la sesión al empezarla (el sugerido con lo anterior), así el tope nuevo que anuncia la explicación es el que usa la siguiente y la cadena avanza 45, 50, 55, 60 y variante (antes el tope salía siempre del plan y "sube de 45 a 50" se repetía sin subir nunca); una sesión más nueva con las planificadas fuera de PAR-40 y dolor en cualquier serie del ejercicio no deja subir con la anterior (antes la salteaba y decía "sin dolor"); por segundos "mismo tope" en lugar de "misma carga" y singular con una serie. TST-F6-110 y TST-F6-111 nuevos; TST-F6-109 suma el singular y el prefijo. Con reps o kg nada cambia. 0.18.0 (2026-12-13) merge de main (#233, D141) en la rama de segundos sin RIR (PR #234): se unen la 0.17.0 de la rama y la 0.16.0 de main; el TST-F6-100 de la rama (REQ-F6-02, 3 series de 45 s sin RIR suben a 50 s) pasa a TST-F6-109 porque main ya usa TST-F6-100 (REQ-F6-13 con top set). Sin cambios de reglas. 0.17.0 (2026-12-13) D142, revisión crítica del PR #234 (dos verificadores rechazaron): REQ-F6-02, en los ejercicios por segundos el tope no sube si cualquier serie de ese ejercicio en la sesión (también calentamiento y extras) tuvo dolor o punzante, y sube +5 s desde el tope del rango (el menor entre 60 s y el tope + 5 s), no desde lo logrado: `[SUPUESTO D142]` reemplaza a D108 solo para segundos. La subida nombra el tope alcanzado y el nuevo; REQ-F6-15, la bajada por mala sesión en segundos nombra el RIR 0 solo si lo tiene una serie vieja. TST-F6-100 y 101 ajustados (textos), TST-F6-106 a 108 nuevos. 0.16.0 (2026-12-12) D142 (Mauro: "en los ejercicios por segundos no se pide RIR; para subir alcanza con llegar al tope de segundos sin dolor"): REQ-F6-02, en los ejercicios por segundos el tope sube +5 s cuando todas las series planificadas llegan al tope sin dolor, sin mirar el RIR (tampoco el guardado en series viejas); topes, freno por dolor, descarga, mala sesión y bajadas siguen igual; con reps o kg nada cambia (TST-F6-100 a 105). `[SUPUESTO D142]` "sin dolor" = dolor 0 y sin punzante; sin RIR 3 en modo estricto. 0.16.0 (2026-12-13) D141, revisión de cobertura del PR #233: TST-F6-100 nuevo en REQ-F6-13 (10.000 historiales con top set: la carga del top set nunca pasa sus topes por sesión y por semana, recalculados aparte, ni 500 kg); TST-F6-096 suma el caso fijo del tope de 500 kg (top set de 499 kg → 500 kg, nunca 501,5) y cargas al azar hasta 500 kg. Sin cambios de topes ni de PAR. 0.15.1 (2026-12-12) D141, revisión crítica del PR #233 (dos verificadores rechazaron): `[SUPUESTO D141]` la bajada cuenta cuando corresponde (pausa, dos malas sesiones, desbloqueo o semana que empezó bajando), aunque no baje las livianas porque ya están en la carga mínima: tampoco hay sugerencia del top set (TST-F6-097, con barra de 20 kg); el texto del top set acotado dice el tope verdadero, la carga del salto con menos reps cuando es esa (TST-F6-099); TST-F6-096 suma un oráculo independiente, con casos en lb y con salto; REQ-F6-01 dice que con series rectas la referencia del top set es la más baja de esa sesión (como la base), que es lo que hace la app. Sin cambios de topes ni de PAR. 0.15.0 (2026-12-12) D141 (Mauro, dueño: "el top set tiene sugerencia propia"): REQ-F6-01, con series de distinta carga el top set (las series más pesadas de la última sesión) tiene su propia carga sugerida, +paso solo cuando sube el ejercicio, con sus topes por sesión y semanal calculados desde el top set anterior; las livianas siguen como antes; la precarga, las aproximaciones y el aviso de REQ-F6-03 usan la sugerencia de cada tipo de serie; con series rectas nada cambia (TST-F6-091 a 099). REQ-F6-03 y REQ-F6-13 nombran el tope del top set. `[SUPUESTO D141]` sin sugerencia del top set con una bajada en juego; el tipo de serie va por su número en el plan; las series del medio de una pirámide tienen el tope de las livianas. 0.14.0 (2026-12-12) D139, revisión crítica: con series de distinta carga no sube si a alguna serie planificada le falta el RIR (TST-F6-088); el texto dice el motivo verdadero cuando la más pesada llega y no se sube (plan incompleto, serie fuera de rango, sin RIR, sin aumento de peso, 500 kg) (TST-F6-089); `[SUPUESTO D139]` cargas a menos de medio paso (0,5 kg sin paso) cuentan como la misma carga, para que kg y lb mezclados no pasen por series de distinta carga (TST-F6-090); TST-F6-082 suma un diferencial contra la regla de antes y TST-F6-086, que el texto no contradiga lo que pasó. 0.13.0 (2026-12-12) D139 (Mauro, auditoría: "mirar la serie más pesada"): REQ-F6-01, con series de distinta carga (top set y back-off, pirámide) la subida mira la serie más pesada; la carga sugerida sigue siendo la base (D30) más el paso, con los mismos topes, frenos y bajadas; con series rectas no cambia nada (TST-F6-080 a 087). `[SUPUESTO D139]` sin subida si la sesión es mala o si el paso pasa un tope. 0.12.1 (2026-12-11) D138, revisión crítica ronda 3: REQ-F6-02 dice que el salto con menos reps es uno solo por ejercicio y semana. 0.12.0 (2026-12-11) D138, revisión crítica: el salto con menos reps no pasa del 50 % de la carga anterior; después del salto, hasta el lunes, la carga de ese ejercicio no sube más y solo esa carga queda exenta del tope semanal y del aviso (TST-F6-077 a 079; TST-F6-071 aclarado). 0.11.1 (2026-12-11) D138, al implementar: TST-F6-006 y TST-F6-057 cambian sus datos para seguir probando la variante (con los anteriores ahora corresponde el salto con menos reps); el tope de reps del salto no pasa del máximo del rango vigente `[SUPUESTO]`. 0.11.0 (2026-12-11) D138 (Mauro, tarjeta "Los dos"): REQ-F6-02 suma el salto con menos reps cuando el menor salto pasa el 10 % con todas las series en 15 (TST-F6-068 a 073); REQ-F6-03 y REQ-F6-13 nombran la salvedad; REQ-F6-14: la carga mínima de un ejercicio con barra es el peso de la barra de Preferencias (TST-F6-074 a 076). 0.10.0 (2026-12-10) Mauro (2026-12-10): "'Estás en semana de descarga' se repite en mi plan y en pausa y descarga. Fijate en cual debería ir según la teoría y dejalo ahí. Además, el texto que explica que es la semana de descarga debería ser un desplegable": REQ-F6-17, la descarga propuesta o en curso se ve solo en el plan y la explicación va plegada (TST-F6-066 y 067; TST-F6-061 ajustado). 0.9.0 (2026-12-08) D121: REQ-F6-17 saltea las sesiones de descarga al buscar las dos malas seguidas (sin bajar dos veces) y pide confirmar al empezarla con una sesión de fuerza en la semana (TST-F6-064 y 065). 0.8.1 (2026-12-08) D120, revisión crítica: REQ-F6-17 y TST-F6-062 cuentan las sesiones de descarga como normales para la carga, salvo que nunca suben ni cuentan como mala sesión. 0.8.0 (2026-12-08) D120: REQ-F6-17, semana de descarga opcional (TST-F6-061 a 063). 0.7.1 (2026-12-08) D113: codo y muñeca son dos zonas; las dos llevan la lista que tenía la zona combinada `[SUPUESTO]` hasta la revisión profesional. 0.7.0 (2026-12-07) D108 (Mauro): REQ-F6-02 permite el menor salto del equipo hasta el 10 % con todas las series en 15 reps (nunca en modo estricto); el tope sugerido parte de las reps logradas (TST-F6-056 a 060; TST-F6-006 pasa a decir 10 %; REQ-F6-13 y TST-F6-036 nombran la salvedad). 0.6.0 (2026-12-07) D77: REQ-F6-07 mide la pausa por ejercicio, con un escalón menos si el patrón se entrenó en los últimos 13 días (TST-F6-018 a 020 aclaran "sin entrenar ese patrón"; TST-F6-053 a 055 nuevos). 0.5.0 (2026-12-02) D36 y D37 respondidas por Mauro (a): REQ-F6-01. 0.4.0 (2026-12-02) D24: la referencia semanal es la carga con la que empezó la semana (TST-F6-051). D25: progresión de los ejercicios sin carga en kg en REQ-F6-02 (TST-F6-052). D27: los archivos importados con valores fuera de rango se rechazan (F9), así que TST-F6-042 pasa a un dato que ya estaba guardado. 0.3.0 (2026-12-02) D20 respondida (a): carga inicial sugerida según marca del test, nivel y zonas (REQ-F6-14, TST-F6-038, 039, 047 a 050). 0.2.1 (2026-12-02) D20 abierta: carga inicial sugerida según nivel o marcas; REQ-F6-14 sigue vigente hasta la respuesta. 0.2.0 (2026-12-02) OK de Mauro; D12 (volver de un bloqueo con −30 % y topes a la mitad por 14 días, REQ-F6-05) y D13 (la pausa declarada también pide regresión, REQ-F6-07) respondidas. 0.1.1 (2026-12-02) D11 respondida: listas aprobadas como están, pasan a PAR-43 (alcance 0.4.0). 0.1.0 (2026-12-02) primer borrador, con la propuesta de listas por zona (§ Propuesta para PAR-43) y las preguntas D11 a D13.

## Historias de usuario

- Como persona que entrena sola, quiero que la app me diga qué carga usar la próxima vez y por qué, para progresar sin adivinar.
- Como persona con una zona sensible, quiero que la app no me empuje en los ejercicios que la cargan, y que me frene si me duele.
- Como persona que volvió después de un mes, quiero empezar más liviano, para no lastimarme por querer retomar donde dejé.
- Como Mauro, quiero que ninguna sugerencia supere los topes en ningún caso, aunque la persona fuerce las cargas a mano.

## Definiciones

- **Serie de trabajo:** serie registrada que no es de calentamiento.
- **Paso del equipo:** el menor aumento posible para ese ejercicio (PAR-31). Con barra, dos de los discos más chicos marcados en Preferencias (REQ-F1-20; 2,5 kg con los de siempre), salvo un "Salto de peso" propio en la ficha (REQ-F2-06). `[SUPUESTO: con mancuernas, 2 kg por mancuerna; en máquinas, 2,5 kg. Se fija en F2 por ejercicio.]`
- **Carga de referencia semanal:** la carga de trabajo más alta de la última sesión de ese ejercicio anterior al inicio de la semana actual (lunes 04:00, PAR-55), o sea, la carga con la que empezó la semana (D24). Sin sesiones anteriores, la primera carga de trabajo de la semana.
- **Patrón:** empuje, tirón, piernas, bisagra de cadera o core (F4). Cada ejercicio tiene uno en F2.
- **Ejercicio de carga alta para una zona:** el que tiene la etiqueta de esa zona en la biblioteca (PAR-43).
- **Modo prudente:** lo activa un "sí" en el cuestionario de aptitud (REQ-F1-03).
- **Orden de prioridad de las reglas:** dolor del día y bloqueos (REQ-F6-04, 05, 10) > zona declarada (REQ-F6-08, 09) > modo prudente (REQ-F6-11) > bajadas (REQ-F6-06, 07) > progresión normal (REQ-F6-01). Ver REQ-F6-12.

Ejemplos numéricos calculados con un script (redondeo hacia abajo al paso del equipo):

| Caso | Cálculo | Resultado |
|---|---|---|
| Sentadilla con barra 80 kg, rango completo con RIR 2 | +2,5 kg = 3,1 % ≤ 5 % | 82,5 kg |
| Elevación lateral 8 kg, rango completo | +1,25 kg = 15,6 % > 5 % | 8 kg, sube el tope de reps |
| Mala sesión, sentadilla 80 kg | 80 × 0,90 = 72 → paso 2,5 | 70 kg |
| Pausa de 30 días, press banca 60 kg (paso 1,25) | 60 × 0,80 = 48 → paso 1,25 | 47,5 kg |
| Pausa de 60 días, sentadilla 100 kg | 100 × 0,70 = 70 | 70 kg |
| Zona declarada, sentadilla trasera 80 kg mantenida a mano | +2,5 kg = 3,1 % > 2,5 % | 80 kg, sube reps; el salto de carga entra desde 100 kg (2,5 %) |
| Tope semanal, referencia 100 kg | 100 × 1,10 | 110 kg como máximo esa semana (105 kg con zona declarada o modo prudente) |

## Requisitos

### REQ-F6-01 · Próxima carga por doble progresión · Must

CUANDO la persona termina un ejercicio en el que hizo todas las series planificadas con la carga base y todas llegaron al tope del rango de reps con 2 o más de RIR (PAR-30), EL SISTEMA DEBE sugerir para la próxima sesión la carga anterior más el paso del equipo (PAR-31, D36), dentro de los topes de REQ-F6-02 y REQ-F6-03. SI no todas las series llegaron al tope con ese RIR, ENTONCES EL SISTEMA DEBE sugerir la misma carga.

Series de distinta carga (D139): CUANDO las series planificadas de un ejercicio con carga en kg no tienen todas la misma carga (top set y back-off, pirámide), EL SISTEMA DEBE mirar la serie más pesada (o las más pesadas, si varias comparten la carga más alta): SI se hicieron todas las series planificadas, todas tienen el RIR anotado y la más pesada llegó al tope del rango con el RIR exigido, ENTONCES EL SISTEMA DEBE sugerir la carga base (la más baja de las series planificadas, D30) más el paso del equipo, dentro de los mismos topes de REQ-F6-02 y REQ-F6-03, con los mismos frenos (dolor, reloj, descarga) y bajadas; las series más livianas no necesitan llegar al tope. SI a alguna serie planificada le falta el RIR, ENTONCES EL SISTEMA NO DEBE subir (ante la duda, no). CUANDO la más pesada llega y la carga no sube, la explicación (REQ-F6-15) DEBE decir el motivo verdadero (series sin hacer, una serie fuera de rango, RIR sin anotar, sesión mala, tope, sin aumento de peso o el máximo de 500 kg) y nunca que la más pesada no llegó. EL SISTEMA NO DEBE agregar a la rutina ninguna configuración del esquema de series. Con todas las series con la misma carga, la regla es la de arriba, sin cambios. `[SUPUESTO D139, lo decide Mauro]` Dos cargas cuentan como la misma si difieren menos que la mitad del paso del ejercicio (menos que 0,5 kg si no tiene paso), en cadena desde la más alta: así 100 kg y 220,5 lb (100,02 kg) son la misma carga y no una serie más pesada que otra; series casi iguales siguen la regla de las series rectas, que pide la misma carga exacta (ante la duda, la opción que sube menos). `[SUPUESTO D139, lo decide Mauro]` Con series de distinta carga, EL SISTEMA NO DEBE subir si alguna serie de trabajo terminó con RIR 0 o debajo del mínimo del rango ni cuando el paso pasa el tope por sesión o el semanal: en ese caso la carga queda igual, sin subir el rango ni sugerir el menor salto, el salto con menos reps o una variante (REQ-F6-02 sigue pidiendo todas las series con la carga base).

Top set (D141, Mauro): CUANDO la última sesión que cuenta de un ejercicio con carga en kg tuvo series planificadas de distinta carga, EL SISTEMA DEBE sugerir para las series del top set (las más pesadas de esa sesión, con la misma definición de D139, identificadas por su número en el plan) una carga propia: la del top set anterior (la más baja del grupo de las más pesadas) más el paso del equipo SI el ejercicio sube (la carga de las livianas sube por la regla de arriba, con las mismas condiciones y los mismos frenos por dolor, reloj, descarga, sesión mala y RIR sin anotar), o la misma del top set anterior si no sube. Los topes del top set son los porcentajes de REQ-F6-02 y REQ-F6-03 tomando como referencia el top set en lugar de la base: por sesión, el top set anterior; por semana, el top set de la sesión que da la referencia semanal (si esa sesión tuvo series rectas o casi iguales, la más baja de sus series planificadas, como la base de D30). SI el paso pasa uno de esos topes, ENTONCES el top set queda igual; y toda carga del top set se acota a su tope semanal y a 500 kg. Las series livianas siguen exactamente como antes (base, D30, más el paso). En la sesión siguiente, la carga precargada y las series de aproximación (REQ-F5-23) DEBEN usar la sugerencia del top set en las series del top set y la de las livianas en las demás: la primera serie lleva la sugerencia de su tipo, y una serie que cambia de tipo respecto de la anterior lleva la sugerencia de su tipo en lugar de repetir la carga anterior. El resumen al terminar la sesión DEBE decir aparte la carga del top set y de dónde sale (REQ-F6-15). Con series rectas o casi iguales (D139) no hay sugerencia del top set y todo queda como antes. Mauro (2026-12-16, "Okey a las tres"; antes `[SUPUESTO D141]`): cuando corresponde una bajada (pausa, dos malas sesiones, desbloqueo, o una semana que empezó con una bajada, D28), aunque no baje la carga de las livianas porque ya está en la carga mínima del equipo, no hay sugerencia del top set: una sola carga y un solo tope, como antes de D141 (la opción más prudente). Mauro (2026-12-16, "Okey a las tres"): el tipo de serie va por su número en el plan de la última sesión (si el top set fue la serie 1, la serie 1 de hoy es la del top set); las series del medio de una pirámide no son del top set y tienen el tope de las livianas.

La primera vez (D157): CUANDO la primera sesión de un ejercicio tuvo cargas de menos a más, la serie más pesada que terminó en el rango con el RIR exigido pasa a la más liviana en 50 % o más y no hubo un corte por dolor, EL SISTEMA DEBE tomar esa carga como la de todas las series de la sesión siguiente y decir por qué: la persona estaba buscando su peso, como la app le pide (REQ-F6-14). Con menos diferencia es una pirámide (D139, D141), y en modo estricto o desde la segunda sesión sigue D30.

#### TST-F6-001 · feliz
Dado una sentadilla con barra con rango 6 a 10 y 3 series de trabajo con 80 kg
Cuando las 3 series terminan con 10 reps y RIR 2
Entonces la próxima carga sugerida es 82,5 kg

#### TST-F6-002 · negativo
Dado el mismo ejercicio con 80 kg
Cuando las series terminan con 10, 10 y 9 reps
Entonces la próxima carga sugerida es 80 kg

#### TST-F6-003 · negativo
Dado el mismo ejercicio con 80 kg
Cuando las 3 series terminan con 10 reps pero una tiene RIR 1
Entonces la próxima carga sugerida es 80 kg

#### TST-F6-080 · feliz
Dado una sentadilla con barra con rango 6 a 10, paso de 2,5 kg, un top set de 100 kg y 2 back-off de 85 kg
Cuando el top set termina con 10 reps y RIR 2 y las back-off con 8 reps y RIR 3
Entonces la próxima carga sugerida es 87,5 kg (la base, 85 kg, más el paso)
Y no supera 85 × 1,05 ni 100 × 1,05
Y la explicación dice que la serie más pesada llegó al tope
Y con dos series de 100 kg sube solo si las dos llegan al tope con RIR 2

#### TST-F6-192 · feliz
Dado una primera vez en la prensa con 20, 40 y 60 kg, todas en el rango y con 2 o más en reserva
Cuando la app sugiere la sesión siguiente
Entonces son 60 kg en todas las series, y la semana siguiente también se mide desde 60
Y si la de 60 terminó sin reserva, son 40 kg

#### TST-F6-193 · negativo
Dado una pirámide de 80, 90 y 100 kg, cargas que bajan, un corte por dolor, el modo prudente o la segunda sesión
Cuando la app sugiere la sesión siguiente
Entonces vale lo de siempre (D30, D139, D141)

#### TST-F6-081 · negativo
Dado una pirámide de 80, 90 y 100 kg con rango 6 a 10
Cuando la serie de 100 kg termina con 8 reps (o con 10 reps pero RIR 1 o sin RIR)
Entonces la próxima carga sugerida es 80 kg y el rango sigue en 6 a 10

#### TST-F6-082 · borde
Dado 3 series rectas con la misma carga, cualquiera, con reps de 6 a 12 y RIR de 0 a 4 o sin anotar
Cuando se calcula la próxima sesión
Entonces la carga sube el paso solo si las 3 llegaron a 10 con RIR 2 o más, y la sugerencia y su explicación son las mismas que antes de D139
Y en 13 casos fijos de series rectas (doble progresión, misma carga, sin RIR, series sin hacer, menor salto, salto con menos reps, sube el rango, sin aumento de peso, bajada por mala sesión, dolor, modo prudente, serie fuera de rango y serie extra) la carga, la regla, el tope de reps y el texto son los de antes de D139

#### TST-F6-083 · negativo
Dado el top set de 100 kg en 10 reps con RIR 2 y las back-off de 85 kg
Cuando una back-off tuvo dolor 4
Entonces la próxima carga sugerida es 85 kg por el freno por dolor

#### TST-F6-084 · negativo `[SUPUESTO D139]`
Dado el top set de 100 kg en 10 reps con RIR 2
Cuando una back-off de 85 kg termina con RIR 0, o con 5 reps (debajo del mínimo de 6)
Entonces la próxima carga sugerida es 85 kg y la explicación dice por qué

#### TST-F6-085 · borde `[SUPUESTO D139]`
Dado un ejercicio con mancuernas, rango 12 a 15, top set de 20 kg y back-off de 16 kg, paso de 2 kg (12,5 % sobre 16 kg)
Cuando el top set llega a 15 reps con RIR 2
Entonces la carga queda en 16 kg, el rango en 12 a 15 y no se sugiere variante

#### TST-F6-086 · borde
Dado 2.000 historiales al azar con series de distinta carga (2 a 5 series, pasos de 1 a 5 kg, con y sin modo prudente, a veces con una sesión el lunes)
Cuando se calcula la próxima sesión
Entonces ninguna carga sugerida supera la base × (1 + tope por sesión), la más pesada × (1 + tope por sesión) ni la referencia × (1 + tope semanal)
Y nunca hay menor salto, salto con menos reps ni subida del rango
Y toda subida es la base más el paso, con las series más pesadas al tope y el RIR exigido, con el RIR anotado en todas las series, sin RIR 0, sin series debajo del mínimo y sin dolor de 4 o más
Y la explicación nunca dice que la más pesada no llegó si llegó, ni que llegó si no llegó

#### TST-F6-087 · negativo
Dado el top set de 100 kg en 10 reps con RIR 2 y back-off de 85 kg
Cuando esa sesión fue de descarga, o la semana actual es de descarga
Entonces la próxima carga sugerida es 85 kg

#### TST-F6-088 · negativo
Dado un top set de 100 kg en 10 reps con RIR 2 y una back-off de 85 kg en 8 reps
Cuando la back-off no tiene el RIR anotado
Entonces la próxima carga sugerida es 85 kg
Y la explicación dice que una serie no tiene el RIR anotado
Y con el RIR anotado en la back-off la próxima carga es 87,5 kg

#### TST-F6-089 · negativo
Dado un top set de 100 kg en 10 reps con RIR 2 y back-off de 85 kg
Cuando hay 4 series planificadas y se hicieron 3, o una back-off está fuera de rango, o el ejercicio no tiene aumento de peso, o la suba pasaría los 500 kg
Entonces la próxima carga sugerida es 85 kg (o 500 kg, el máximo de la app, en el último caso, con un top set de 500 kg y una back-off de 498,75 kg)
Y la explicación dice ese motivo y no dice que la más pesada no llegó
Y con el top set en 9 reps la explicación dice que la serie más pesada no llegó al tope

#### TST-F6-090 · borde `[SUPUESTO D139]`
Dado una serie de 100 kg en 10 reps con RIR 2 y otra de 220,5 lb (100,02 kg), paso de 2,5 kg
Cuando la de 220,5 lb termina con 8 reps, o con 10 reps y RIR 2
Entonces la próxima carga sugerida es 100 kg, sin regla de series de distinta carga
Y con una back-off de 85 kg sube a 87,5 kg solo si las dos de unos 100 kg llegan al tope
Y 101,25 kg es otra carga que 100 kg (medio paso) y 101,24 kg, la misma; 100, 101,2 y 102,4 kg son la misma carga (en cadena)
Y sin aumento de peso, 100,49 kg es la misma carga que 100 kg y 100,5 kg, otra

#### TST-F6-091 · feliz
Dado una sentadilla con barra con rango 6 a 10, paso de 2,5 kg, un top set de 100 kg en 10 reps con RIR 2 y 2 back-off de 85 kg en 8 con RIR 3
Cuando se calcula la próxima sesión
Entonces la carga sugerida del top set (serie 1) es 102,5 kg y la de las back-off 87,5 kg
Y el tope por sesión del top set es 105 kg y el semanal 110 kg (sobre 100 kg), y el de las back-off sigue en 93,5 kg
Y en una pirámide de 80, 90 y 100 kg la serie 3 sube a 102,5 kg y las otras a 82,5 kg; con dos series de 100 kg, las dos son del top set
Y si el lunes de la misma semana el top set fue 107,5 kg, el siguiente es 110 kg; con 110 kg sigue en 110 kg y con 115 kg confirmados a mano baja a 110 kg

#### TST-F6-092 · negativo
Dado el top set anterior de 100 kg y las back-off de 85 kg (tope semanal de las livianas: 93,5 kg)
Cuando en la serie del top set la persona anota 100 kg (repite) o 102,5 kg (la sugerida)
Entonces no ve el aviso del tope semanal y la serie se guarda sin confirmación
Y si anota 100 kg en una back-off, ve el aviso y tiene que confirmar

#### TST-F6-093 · negativo
Dado el top set anterior de 100 kg (tope semanal del top set: 110 kg)
Cuando en la serie del top set la persona anota 110,5 kg (o 111 kg)
Entonces ve el aviso del tope semanal y tiene que confirmar
Y con modo prudente, top set de 120 kg y back-off de 100 kg con RIR 3, el top set sugerido es 122,5 kg con topes de 123 y 126 kg

#### TST-F6-094 · borde
Dado 1.500 historiales al azar de 1 a 4 sesiones (rectas y de distinta carga, con descarga, modo prudente, pausas, dolor, pasos de 0 a 5 kg y series sin hacer)
Cuando se calcula la próxima sesión
Entonces todo lo que no es la sugerencia del top set (carga, regla, rango, texto, datos y topes) es idéntico a main antes de D141 (misma huella SHA-256)
Y con series rectas, casi iguales (kg y lb) o sin carga en kg no hay sugerencia del top set, y la precarga es la de siempre (la sugerencia en la serie 1 y la anterior en las demás)

#### TST-F6-095 · negativo
Dado el top set de 100 kg en 10 reps con RIR 2 y back-off de 85 kg
Cuando una back-off tuvo dolor 4, o la sesión o la semana es de descarga, o una back-off terminó con RIR 0, con 5 reps o sin RIR, o el top set terminó con RIR 1
Entonces la carga del top set sigue en 100 kg y la de las back-off en 85 kg
Y la explicación del top set dice que es el mismo de la última sesión

#### TST-F6-096 · riesgo
Dado 2.000 historiales al azar con series de distinta carga, con y sin modo prudente, a veces con sesiones en la misma semana
Cuando se calcula la próxima sesión
Entonces la carga del top set nunca supera el top set anterior × (1 + tope por sesión) ni su tope semanal (su referencia × (1 + tope semanal)), ni 500 kg
Y, con un oráculo calculado aparte desde los datos, nunca supera ⌊carga más alta del plan válido de la última sesión × (1 + tope por sesión)⌋ ni el tope semanal recalculado (también con cargas en lb y con un salto con menos reps en la semana)
Y si corresponde cualquier bajada (pausa, dos malas sesiones, desbloqueo, semana que empezó bajando), aunque no baje nada, no hay sugerencia del top set
Y siempre es mayor que la carga de las livianas
Y solo sube cuando sube el ejercicio (regla de doble progresión), de a un paso
Y con freno por dolor, reloj atrasado o descarga no supera el top set anterior
Y los historiales al azar llegan a cargas cerca de 500 kg, y con top set de 499 kg en 10 reps con RIR 2 y back-off de 450 kg en 8 la carga del top set es 500 kg, nunca 501,5 kg

#### TST-F6-097 · negativo
Dado el top set de 100 kg y back-off de 85 kg
Cuando hay una bajada por pausa (33 días), por dos malas sesiones o por desbloqueo, o la semana empezó con una bajada por pausa
Entonces no hay sugerencia del top set: una sola carga sugerida y el tope semanal de las livianas para todas las series, como antes de D141
Y lo mismo con la barra de 20 kg como carga mínima y back-off en 20 kg, donde la bajada no baja nada: pausa de 62 días con top set de 40 kg, desbloqueo o dos malas sesiones con top set de 60 kg, o una semana que empezó después de una pausa; la serie 1 viene con 20 kg y avisa con el tope de las livianas

#### TST-F6-098 · feliz
Dado una sesión anterior con top set de 100 kg en 10 reps con RIR 2 y 2 back-off de 85 kg, guardada en el dispositivo
Cuando la persona abre la sesión siguiente con series de aproximación
Entonces la serie 1 viene con 102,5 kg, las aproximaciones salen de 102,5 kg y, guardada la serie 1, la serie 2 viene con 87,5 kg (no repite 102,5)
Y si la persona cambia la serie 2 a 86 kg, la serie 3 repite 86 kg
Y en una pirámide de 80, 90 y 100 kg la serie 1 viene con 82,5 kg y la 3 con 102,5 kg, y 92,5 kg en la serie 2 piden confirmar (tope de las livianas, 88 kg; Mauro, "Okey a las tres")

#### TST-F6-099 · feliz
Dado la sesión de hoy con el top set de 102,5 kg en 10 reps con RIR 2 y back-off de 87,5 kg en 8 con RIR 3
Cuando la persona termina la sesión
Entonces "Próximas cargas" dice 90 kg para el ejercicio y, aparte, "Top set: 105 kg, +2,5 kg sobre el de la última sesión (102,5 kg)."
Y con paso de 2 kg, después de 3 × 8 kg × 15 con RIR 2, un salto con menos reps a 10 kg y una sesión con top set de 12 kg y back-off de 9 kg, el top set baja a 10 kg y el texto dice "Top set: 10 kg, el tope de esta semana, la carga del salto con menos reps (10 kg), hasta el lunes." (no el 10 % sobre la referencia)

### REQ-F6-02 · Tope de aumento por sesión · Must

EL SISTEMA NO DEBE sugerir una carga más de 5 % arriba de la carga anterior de ese ejercicio (PAR-32), salvo el menor salto del equipo que se describe más abajo (D108). SI el paso del equipo supera ese tope, ENTONCES EL SISTEMA DEBE mantener la carga y sugerir subir el tope del rango en 2 reps, hasta 15 reps como máximo (o el tope del rango, si la rutina ya pasa de 15: donde esta regla dice 15 vale ese tope, D156); el tope sugerido parte de las reps que la persona ya logró en todas las series planificadas. CUANDO todas las series planificadas llegan a 15 reps con el RIR exigido, EL SISTEMA DEBE sugerir el menor salto del equipo si no supera el 10 % de la carga anterior ni el tope semanal (PAR-33), con el rango de la rutina, y nunca en modo estricto (PAR-44); si lo supera, EL SISTEMA DEBE sugerir el menor salto igual con un tope de reps más bajo (salto con menos reps, D138): tope = ⌊carga anterior × reps logradas × 1,05 ÷ carga nueva⌋, con el rango desde el mínimo del rango hasta ese tope, sin pasar del máximo del rango vigente `[SUPUESTO D138]`, siempre que la carga nueva no pase el 50 % de la anterior `[SUPUESTO D138]`, que ese tope no quede debajo del mínimo del rango, que la carga de ese ejercicio no haya subido ya en la semana (la carga anterior no supera la de referencia semanal y no hubo otro salto con menos reps en la semana: uno solo por ejercicio y semana) y nunca en modo estricto; si no se puede, EL SISTEMA DEBE mantener la carga y sugerir una variante con saltos más chicos o con carga (D108). En los ejercicios sin carga en kg por repeticiones (peso corporal o bandas), CUANDO todas las series planificadas llegan al tope del rango con 2 o más de RIR, EL SISTEMA DEBE subir el tope del rango 2 reps hasta 15, y al llegar sugerir una variante más difícil (D25). En los ejercicios por segundos (D142), CUANDO todas las series planificadas llegan al tope de segundos y cada serie de ese ejercicio en la sesión (planificada, de calentamiento o extra) tuvo dolor leve, de 0 a 3 y sin punzante (decisión de Mauro, "Hasta 3"), EL SISTEMA DEBE subir el tope 5 s como máximo por sesión, sin importar cuántos segundos se hicieron (tope nuevo = el menor entre 60 s y el tope del rango + 5 s), y con el tope ya en 60 s sugerir una variante más difícil, sin pedir ni mirar el RIR (tampoco el que tenga guardado una serie vieja, que no se borra); la explicación DEBE nombrar el tope alcanzado y el nuevo. Los frenos (dolor, reloj, descarga), la mala sesión por otros motivos (PAR-36) y las bajadas por pausa o desbloqueo siguen igual, y con reps o kg no cambia nada. SI alguna serie de ese ejercicio en la sesión (planificada, de calentamiento o extra) tuvo dolor de 4 o más, punzante o un dolor que no se puede leer (fuera de 0 a 10 o no entero), ENTONCES EL SISTEMA NO DEBE subir el tope y la explicación (REQ-F6-15) DEBE decir que para subir no puede haber dolor de más de 3 ni punzante en ninguna serie; un dolor de 4 o más o punzante además es un corte (PAR-34) y frena el patrón. Decisión de Mauro (2026-12-16, "Hasta 3"; antes `[SUPUESTO D142]` "sin dolor" era dolor 0 y sin punzante): cuenta cada serie de ese ejercicio en la sesión, también el calentamiento, las extras y las que quedaron fuera de rango; un dolor leve de 1 a 3 sin punzante no frena la subida. Es una regla de dolor y entra en la revisión profesional (PAR-45). `[SUPUESTO D142, lo decide Mauro]` En modo estricto (REQ-F6-09, REQ-F6-11) el RIR 3 tampoco se pide en segundos, porque sus topes en % no aplican sin carga. Decisión de Mauro (2026-12-16, "Okey a las cuatro"; antes `[SUPUESTO D142]`): en segundos el tope sube desde el tope del rango y no desde lo logrado: reemplaza a D108 ("el tope sugerido parte de las reps que la persona ya logró") solo para los ejercicios por segundos; con reps sigue D108. `[SUPUESTO D142, lo decide Mauro]` El tope vigente de segundos es el que usa cada sesión: al empezarla queda guardado con el plan de esa sesión, y es el tope sugerido con lo anterior (el de la sesión anterior, +5 s si esa sesión cumplió, o bajado por pausa o por malas sesiones); el mínimo del rango no cambia. Así el tope nuevo que nombra la explicación es el que usa la sesión siguiente, y la cadena avanza de a una subida por sesión que cumple (45, 50, 55, 60 y variante); editar la rutina vuelve al rango de la rutina y se pierden los segundos ganados (decisión de Mauro, 2026-12-16, "Okey a las cuatro"). Excepción, la semana de descarga (REQ-F6-17): si la sesión siguiente es de descarga, no sube y usa el tope de antes. La descarga no hace perder la subida ya ganada (D149, decisión de Mauro, "Mantener la subida"): la primera sesión normal que sigue a una o más sesiones de descarga usa el tope que anunció la explicación anterior a la descarga (el de la última normal + 5 s, hasta 60 s y variante), salvo que en la descarga haya habido algo que frena la subida o corresponda una bajada, como dice REQ-F6-17. Es la misma regla que con kg. `[SUPUESTO D142, lo decide Mauro]` La alternativa por dolor (REQ-F6-04) de un ejercicio por segundos no hereda el tope subido del ejercicio cortado: su objetivo (el que muestra la tarjeta) es su propio tope vigente, la sugerencia con su historial; sin historial, el tope de la rutina para ese puesto (el de la versión de rutina de la sesión; si el chequeo del día cambió el ejercicio de ese puesto, el menor tope de los ejercicios del día que no quedaron en la sesión; sin rutina, el mínimo del rango). Sin historial y con el ejercicio también en la rutina de la sesión, el objetivo nunca supera su propio tope ahí (el menor si está en varios días): el menor entre ese y el del puesto que reemplaza; y la foto de su propio puesto nunca hereda de una sesión donde fue solo alternativa más que lo que permite la regla desde su propio rango (el tope que dejó su última sesión en su propio puesto o, sin ella, el de su rutina), ante la duda la opción que sube menos. Ante la duda, la opción que sube menos. Con reps o kg la alternativa usa el rango de siempre. SI una sesión más nueva que la que da el tope (porque todas sus series planificadas quedaron fuera de PAR-40) tuvo dolor de más de 3, punzante o que no se puede leer en cualquier serie de ese ejercicio, ENTONCES EL SISTEMA NO DEBE subir el tope, y la explicación DEBE decir que en la última sesión hubo dolor de más de 3 o punzante `[SUPUESTO D142]` (desde "Hasta 3", el dolor de 1 a 3 sin punzante ahí tampoco frena); con reps o kg esa sesión sigue sin contar, como hoy. En los ejercicios por segundos la explicación que no sube empieza con "mismo tope" (no "misma carga", porque no hay carga) y con una sola serie planificada va en singular. `[SUPUESTO D142, lo decide Mauro]` El tope vigente es uno solo por ejercicio: si el ejercicio está en dos días de la rutina con rangos distintos (20 a 30 s y 40 a 50 s), o dos veces en el mismo día, comparten la misma cadena (sin historial, el menor de los topes de la rutina de ese día), y EL SISTEMA NO DEBE guardar con el plan de la sesión un mínimo del rango mayor que ese tope: el mínimo baja al tope (con el tope en 35 s, el día de 40 a 50 s guarda 35 a 35). Así ninguna sesión queda con más de 5 s sobre la anterior, y ninguna sube con dolor de más de 3, punzante o sin llegar al tope. CUANDO corresponde una bajada (pausa, dos malas sesiones o desbloqueo) y el tope ya está en el mínimo del rango, el tope queda igual y la explicación DEBE decir que ya está en el mínimo, sin anunciar un porcentaje que no se aplicó. `[SUPUESTO D142, lo decide Mauro]` Una alternativa por dolor por segundos sigue su propia cadena aunque su última sesión haya sido como alternativa: el tope que tuvo esa sesión es el objetivo que se le mostró al elegirla, que EL SISTEMA DEBE guardar con la sesión en ese momento (con el freno por dolor de la sesión en curso y la hora en que se eligió, también después de las 04:00) y leer al retomarla, en el resumen y en la sesión siguiente, sin volver a calcularlo con otro historial u otra hora; una sesión vieja sin objetivo guardado usa lo que sí tiene (ver la garantía única, abajo), nunca el tope de la rutina por encima de eso. Decisión de Mauro (2026-12-16, "Okey a las cuatro"; antes `[SUPUESTO D142]`): una sesión hecha como alternativa no sube el tope, porque no tenía el ejercicio en el plan, y tampoco sube la sesión que lo tuvo en el plan y además como alternativa en otro puesto (lo mismo que con reps o kg; ante la duda, la opción que sube menos). Decisión de Mauro (2026-12-16, "Okey a las cuatro"; antes `[SUPUESTO D142]`): un solo objetivo por ejercicio en la sesión: si el mismo ejercicio por segundos se elige como alternativa en dos puestos, o está en el plan y se elige como alternativa, todos sus puestos muestran el mismo objetivo, el menor (el primero que se fijó o el menor, la opción que sube menos), y ese es el que se guarda. `[SUPUESTO D142, lo decide Mauro]` Con el mismo ejercicio por segundos dos veces en el plan de un día, "todas las series planificadas" son las de todos sus puestos: si un puesto no llega al tope o tuvo dolor de más de 3 o punzante, no sube, y la explicación nombra el total de series ("las 6 series"). Editar la rutina sigue volviendo al rango de la rutina (decisión de Mauro, "Okey a las cuatro"). `[SUPUESTO D142, lo decide Mauro]` Garantía única por segundos (sexta revisión del PR #234): cada sesión guarda el objetivo mostrado de cada ejercicio por segundos que aparece en ella, uno solo por ejercicio (el menor si hubo dos): los del plan quedan en la foto del plan al empezarla y los elegidos como alternativa se guardan al elegirlos, aunque después no se haga ninguna serie. EL SISTEMA NO DEBE sugerir para un ejercicio por segundos un tope mayor que el último objetivo mostrado de ese ejercicio + 5 s, o + 0 s si en esa sesión no se cumplió la regla de subida (no llegó, hubo dolor de más de 3 o punzante, fue alternativa, fue de descarga, no hizo series o una serie planificada quedó fuera de rango), tomando la última sesión donde el ejercicio apareció con objetivo, haya hecho series o no (también la sesión en curso: ahí la cota es su propio objetivo). Única salvedad (D149): CUANDO esa sesión fue de descarga y mantuvo la subida de la última sesión normal antes de ella, la cota es el objetivo de esa normal + 5 s; mantiene la subida solo si cada sesión de descarga entre medio tiene el mismo objetivo que esa normal, todas sus series planificadas hechas, el ejercicio solo en su puesto del plan y dolor de 0 a 3 sin punzante en cada serie, la normal cumplió la regla de subida y la rutina no se editó después; no abre ningún otro camino para subir (`[SUPUESTO D149, lo decide Mauro]` ante la duda, + 0 s). La cota se aplica en un solo lugar, la sugerencia, por el que pasan la foto del plan, la previa, el detalle del día, la tarjeta, la alternativa, el retomar y el resumen; las sugerencias que ya la cumplen quedan iguales, y cuando la cota manda la explicación dice "mismo tope" con el motivo de esa sesión. Una sesión sin objetivo guardado (de antes de la actualización o de un respaldo) da la cota con lo que tiene: la foto del plan de esa sesión; si el ejercicio fue alternativa sin dato, el máximo de segundos válidos que hizo en esa sesión; si no hizo series ni lo tenía en el plan, la sesión anterior con dato; nunca el tope de la rutina por encima de eso. Una versión de rutina más nueva que esa sesión vuelve al rango de la rutina (editar la rutina vuelve al rango de la rutina: decisión de Mauro, "Okey a las cuatro"). Con reps o kg nada cambia: la foto guarda el rango de la rutina y la alternativa por kg o reps usa el rango del puesto en la rutina (el de main), aunque el puesto sea por segundos. Una alternativa por segundos sin historial en un puesto por reps o kg usa el rango por segundos del ejercicio en la rutina (el menor tope) o, si no está en la rutina, el rango por defecto de los ejercicios por segundos de la ficha (clase C, 20 a 45 s) `[SUPUESTO D142]`, nunca el rango en reps del puesto.

D143 (REQ-F2-20): los ejercicios de la biblioteca que pasaron de repeticiones a segundos (las tres planchas) tienen series viejas en repeticiones. Para la sugerencia por segundos, EL SISTEMA NO DEBE leer las series ni la foto de una sesión guardada antes del cambio (sin la marca de unidades de la sesión) como segundos: no cuentan como historial ni como cota, y la primera sesión por segundos se sugiere como la primera vez, con el rango de la rutina. `[SUPUESTO D143]` una sesión sin la marca que ya tiene series en segundos de ese ejercicio (la sesión que cruzó la actualización) cuenta con sus series, pero su foto de ese ejercicio está en repeticiones y EL SISTEMA NO DEBE usarla como objetivo en segundos: el objetivo es el rango por defecto en segundos (20 a 45 s), también al retomar la sesión y en el resumen, y esa sesión no deja subir el tope, así que nunca deja una cota mayor que el tope por defecto (la opción que sube menos). Los ejercicios propios por segundos no cambian. La cota de los segundos solo mira las sesiones de fuerza: una sesión de movilidad o postura no la fija (issue #246).

CUANDO un ejercicio por kg o por repeticiones está en dos o más días de la rutina vigente con rangos distintos, EL SISTEMA DEBE llevar un peso y un avance por rango (PAR-89, D160): las repeticiones, la subida, los topes por sesión y por semana y las bajadas de un día miran solo las sesiones con ese rango. Una sesión con un rango que la rutina ya no tiene cuenta para todos. El dolor y los días entrenados del patrón siguen mirando todas. SI la persona completó un rango y en el otro ya hizo un peso que alcanza para más, ENTONCES EL SISTEMA DEBE sugerir ese peso y decir de dónde sale, nunca en modo estricto. Por segundos sigue un solo tope por ejercicio (D142).

#### TST-F6-004 · feliz
Dado una elevación lateral con 8 kg, rango 10 a 12 y salto de equipo de 1,25 kg
Cuando todas las series llegan a 12 reps con RIR 2
Entonces la próxima carga sugerida es 8 kg con rango 10 a 14

#### TST-F6-005 · negativo
Dado un ejercicio con 20 kg, rango 6 a 10 y salto de equipo de 2 kg (10 %)
Cuando se cumple la condición de subida con las series en 10 reps
Entonces la próxima carga sugerida no supera 21 kg (es 20 kg)

#### TST-F6-006 · borde
Dado un ejercicio con 8 kg, rango 13 a 15 y salto de equipo de 2 kg (25 %, el salto con menos reps dejaría el tope en 12, debajo de 13)
Cuando se calcula la próxima sesión
Entonces la carga y el rango quedan iguales
Y la app sugiere una variante con saltos más chicos

#### TST-F6-052 · borde
Dado flexiones de brazos sin carga con rango 8 a 12
Cuando todas las series planificadas llegan a 12 con RIR 2 durante varias sesiones
Entonces el tope del rango sube de a 2 (14, después 15) y nunca pasa de 15
Y al llegar a 15 la app sugiere una variante más difícil

**La variante, con su nombre (D156).** CUANDO un ejercicio llega al tope del rango y no puede subir más, la explicación DEBE nombrar la variante más difícil que la persona puede hacer (REQ-F2-03); sin ninguna, queda "una variante del mismo patrón". CUANDO en un ejercicio sin carga en kg las 2 últimas sesiones (sin contar las de descarga) tuvieron una serie por debajo del mínimo del rango, EL SISTEMA DEBE proponer la más fácil por su nombre, si hay una, además de bajar el tope (PAR-36, D29). Sin carga en kg la explicación NO DEBE hablar de un porcentaje: dice qué tope baja.

#### TST-F6-185 · borde
Dado dominadas con rango 6 a 10 y dos sesiones seguidas de 3, 2, 2 y 1
Cuando se calcula la próxima
Entonces el tope baja a 9 y la explicación propone "Dominadas negativas (bajada lenta)" y no habla de un porcentaje
Y con una sola sesión así, o con dos que llegaron al mínimo con RIR 0, no propone una más fácil

#### TST-F6-186 · feliz
Dado dominadas que llegaron a 15 repeticiones en todas las series con el RIR exigido
Cuando se calcula la próxima
Entonces la explicación nombra "Dominadas con lastre"
Y si la persona no puede hacer ninguna más difícil, dice "una variante del mismo patrón"

#### TST-F6-187 · borde
Dado un accesorio de 12 a 20 repeticiones (hipertrofia, D156)
Cuando la persona hace todas las series con 15 y otro día con 20
Entonces con 15 sigue con el mismo peso y con 20 sube al menor salto del equipo, con las reglas de D108 y D138 contadas desde 20
Y el rango nunca pasa de 20

**Un peso que quedó liviano (D157).** CUANDO todas las series planificadas terminan en el tope del rango con 4 o más en reserva y el paso del equipo pasa el tope por sesión o el semanal, EL SISTEMA DEBE subir ese paso igual con las condiciones de PAR-86, y la explicación DEBE decir que sobró margen. Hasta el lunes, esa carga es el tope de la semana. EL SISTEMA NO DEBE hacerlo en modo estricto, con el freno por dolor, con el reloj atrasado ni en la semana de descarga.

#### TST-F6-188 · feliz
Dado 3 series de 10 con 20 kg y 4 en reserva, con un paso de 2,5 kg
Cuando la app sugiere la carga siguiente
Entonces son 22,5 kg con el rango entero, dice que sobró margen y escribir 22,5 no muestra el aviso
Y con 3 en reserva en alguna serie sigue en 20 kg
Y si en la misma semana vuelve a sobrar margen, sube otra vez, y después esa carga no se baja

#### TST-F6-189 · borde
Dado un paso que es mucho para la carga (4 kg con saltos de 2, o de 2 a 4 kg)
Cuando la persona hace todas las series con 5 en reserva
Entonces primero suben las repeticiones
Y de 2 a 4 kg sube recién con 15 repeticiones y 5 en reserva, con menos repeticiones

#### TST-F6-190 · negativo
Dado el mismo caso en modo prudente, con la zona declarada, con dolor de 4 en una serie o en la semana de descarga
Cuando la app sugiere la carga siguiente
Entonces siguen los topes de siempre

#### TST-F6-191 · feliz
Dado un principiante que hace lo que dice la app en la prensa, 3 veces por semana, y siempre anota 5 en reserva
Cuando pasan 12 semanas
Entonces llegó a 40 kg o más, de a un paso por sesión (antes seguía en 2,5 kg)

**Con o sin mancuernas (D156).** La sentadilla a cajón y la estocada hacia atrás suman kg a quien tiene con qué. MIENTRAS la persona entrene en casa sin mancuernas y no les haya puesto un "Salto de peso" propio (REQ-F2-06), EL SISTEMA DEBE tratarlas como un ejercicio sin carga en kg: progresan por repeticiones y nunca piden 2 kg.

#### TST-F6-184 · negativo
Dado una persona que entrena en casa con bandas y sin mancuernas
Cuando abre la sesión con sentadilla a cajón o estocada hacia atrás
Entonces la app pide repeticiones y no un peso, y lo que anotó antes cuenta por sus repeticiones
Y con mancuernas, en el gimnasio o con un salto de peso propio siguen en kg

#### TST-F6-056 · feliz
Dado un ejercicio con 20 kg, rango 6 a 10 y salto de equipo de 2 kg (10 %)
Cuando todas las series planificadas llegan a 15 reps con RIR 2
Entonces la próxima carga sugerida es 22 kg con rango 6 a 10
Y la explicación dice que es el menor salto del equipo

#### TST-F6-057 · negativo
Dado un ejercicio con 10 kg, rango 12 a 15 y salto de equipo de 5 kg (50 %, el salto con menos reps dejaría el tope en 10, debajo de 12)
Cuando todas las series planificadas llegan a 15 reps con RIR 2
Entonces la próxima carga sugerida sigue en 10 kg
Y la app sugiere una variante con saltos más chicos

#### TST-F6-058 · borde
Dado un ejercicio con 20 kg, rango 6 a 10 y salto de equipo de 2 kg
Cuando la persona hace todas las series de 10, después de 12 y después de 14, siempre con RIR 2
Entonces el tope sugerido es 12, después 14 y después 15, con la carga en 20 kg

#### TST-F6-059 · negativo
Dado un ejercicio de carga alta para una zona declarada (modo estricto) con 20 kg y salto de equipo de 2 kg (10 %)
Cuando todas las series planificadas llegan a 15 reps con RIR 3
Entonces la próxima carga sugerida sigue en 20 kg
Y con 40 kg (salto de 5 %) también sigue igual, porque en modo estricto el menor salto no aplica

#### TST-F6-060 · negativo
Dado un ejercicio con 20 kg, salto de 2 kg, todas las series en 15 reps con RIR 2 y dolor en una de las últimas 2 sesiones del patrón
Cuando se calcula la próxima sesión
Entonces la carga sigue en 20 kg por el freno por dolor

#### TST-F6-109 · feliz
Dado un ejercicio por segundos con rango de 30 a 45 s y 3 series planificadas
Cuando las 3 series llegan a 45 s sin RIR anotado y sin dolor
Entonces el tope sube a 50 s
Y la explicación dice "el tope del rango sube de 45 a 50 s" y que no hubo dolor de más de 3 ni punzante en ninguna serie, y no nombra el RIR
Y con el tope en 60 s se queda en 60 y sugiere una variante más difícil
Y con una sola serie planificada dice "en la serie" (no "en las 1 series"), y lo que no sube empieza con "mismo tope:", nunca con "misma carga:"

#### TST-F6-101 · negativo
Dado el mismo ejercicio por segundos
Cuando las 3 series llegan a 45 s pero una tiene dolor 4 o más, o es punzante (también con dolor 2)
Entonces el tope queda en 45 s por el freno por dolor
Y con un dolor que no se puede leer (fuera de 0 a 10 o no entero) el tope queda en 45 s
Y si una serie no llega, la explicación dice "mismo tope: todavía no hiciste las 3 series al tope (45 s) sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio."
Y con dolor 1, 2 o 3 sin punzante sube (decisión de Mauro, "Hasta 3"; TST-F6-160)

#### TST-F6-102 · negativo
Dado el mismo ejercicio por segundos
Cuando una serie de la penúltima sesión del patrón tuvo dolor 5 y la última llegó a 45 s sin dolor
Entonces el tope queda en 45 s por el freno por dolor

#### TST-F6-103 · borde
Dado series viejas por segundos que llegaron al tope sin dolor y tienen RIR 1 guardado
Cuando se calcula la próxima sesión
Entonces el tope sube igual (el RIR guardado no decide)
Y las series guardadas quedan como estaban, con su RIR
Y en modo prudente sube igual sin pedir RIR 3 `[SUPUESTO D142]`

#### TST-F6-104 · negativo
Dado el mismo ejercicio por segundos sin RIR
Cuando una serie no llega a 45 s, falta una serie planificada, la sesión fue de descarga o la semana es de descarga
Entonces el tope queda en 45 s
Y con 20 días sin el ejercicio el tope baja 3 s (PAR-37) y con 2 sesiones seguidas debajo del mínimo baja 3 s (PAR-36)

#### TST-F6-105 · borde
Dado 300 historiales al azar con ejercicios por reps o con carga en kg (series hechas y sin hacer, RIR de 0 a 4 o sin anotar, dolor, modo prudente, pausas y descarga)
Cuando se calcula la próxima sesión
Entonces la carga, la regla, el rango, la variante y la explicación son los mismos que daba main antes de D142

#### TST-F6-106 · negativo
Dado un ejercicio por segundos con rango de 30 a 45 s y 3 series planificadas que llegan a 45 s sin dolor
Cuando una serie de calentamiento o una serie extra de ese ejercicio en la sesión tuvo dolor de 4 o más, punzante o un dolor que no se puede leer
Entonces el tope queda en 45 s
Y con el calentamiento o la extra con dolor de 1 a 3 sin punzante, o sin dolor, el tope sube a 50 s (decisión de Mauro, "Hasta 3")

#### TST-F6-107 · borde
Dado un ejercicio por segundos con rango de 33 a 45 s
Cuando las 3 series planificadas llegan a 56 s sin dolor
Entonces el tope sube a 50 s (no a 60)
Y con tope 32 y 60 s hechos sube a 37; con tope 58 sube a 60, sin variante hasta que el tope esté en 60
Y en 400 sesiones al azar el tope nunca sube más de 5 s por sesión ni pasa de 60 s

#### TST-F6-110 · feliz `[SUPUESTO D142]`
Dado un ejercicio por segundos con rango de 30 a 45 s en la rutina y 6 sesiones seguidas, cada una empezada con el tope que sugiere el historial
Cuando la persona llega al tope sin dolor, se queda en 48 s, llega, llega con dolor 2, llega y llega
Entonces los topes de las 6 sesiones son 45, 50, 50, 55, 60 y 60 s (con dolor 2 sube igual: decisión de Mauro, "Hasta 3") y con el tope en 60 s se sugiere una variante más difícil
Y cada explicación "el tope del rango sube de X a Y s" nombra el tope de esa sesión (X) y el que usa la siguiente (Y)
Y con el tope en 55 s, 20 días sin el ejercicio o 2 malas sesiones lo bajan a 52 s, desde el tope vigente y no desde el de la rutina
Y con reps o kg la sesión guarda el rango del plan, como siempre

#### TST-F6-111 · negativo `[SUPUESTO D142]`
Dado un ejercicio por segundos con una sesión que llegó a 45 s sin dolor y otra más nueva con las 3 series planificadas fuera de rango (700 s)
Cuando la más nueva tuvo dolor 1, 2 o 3 sin punzante en una serie, o solo en una serie de calentamiento
Entonces el tope queda en 45 s: el dolor leve no cuenta como dolor (decisión de Mauro, "Hasta 3"), pero esa sesión es la última con el ejercicio y la explicación dice "mismo tope: en tu última sesión una de las series planificadas tiene datos fuera de rango y quedó para revisar, y para subir tienen que valer todas." (garantía única); con solo el calentamiento, no llegó
Y con dolor 4 o punzante frena por dolor, y con un dolor no válido tampoco sube; sin dolor tampoco sube: esa sesión es la última con el ejercicio y la explicación dice "mismo tope: en tu última sesión una de las series planificadas tiene datos fuera de rango y quedó para revisar, y para subir tienen que valer todas." (garantía única)
Y con carga en kg la sesión fuera de rango sigue sin contar, con o sin dolor (lo mismo que main)

#### TST-F6-112 · borde (D149)
Dado un ejercicio por segundos con rango de 30 a 45 s y una sesión normal que llega a 45 s en las 3 series sin dolor, cuyo resumen dice "el tope del rango sube de 45 a 50 s"
Cuando la sesión siguiente es de descarga (2 series de 45 s sin dolor) y después viene una normal
Entonces la de descarga usa 45 s y su explicación dice "mismo tope: es tu semana de descarga, con la mitad de las series."
Y la normal que le sigue usa 50 s, con "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio. Viene de tu última sesión antes de la descarga: la descarga no te hace perder la subida."
Y si esa normal llega a 50 s sin dolor, la siguiente sube a 55 s
(Antes de D149 la normal después de la descarga seguía en 45 s: la subida se perdía.)

#### TST-F6-113 · negativo `[SUPUESTO D142]`
Dado una plancha por segundos con 30 a 45 s en la rutina y la sesión de hoy con el tope vigente en 60 s
Cuando la plancha se corta por dolor y se usa como alternativa una plancha lateral sin historial
Entonces la alternativa tiene 45 s de tope y la tarjeta dice "Objetivo de hoy: llegar a 45 s en cada serie, sin dolor.", nunca 60 s (tampoco al retomar la sesión)
Y si la plancha lateral tiene historial propio (3 series de 30 s sin dolor, sugerencia 35 s), el objetivo es 35 s y no 60 s
Y con reps o kg en el puesto cortado la alternativa usa el rango de siempre

#### TST-F6-114 · negativo `[SUPUESTO D142]`
Dado una plancha por segundos con 20 a 30 s el día A y 40 a 50 s el día B, que subió a 35 s el día A (3 × 30 s sin dolor)
Cuando la persona empieza el día B
Entonces el plan de la sesión guarda 35 a 35 s (el mínimo baja al tope), no 40 a 35
Y dos sesiones seguidas con 33 s y dolor 2 dejan el tope en 35 s (no 40), con "mismo tope: las 2 últimas sesiones (sin contar las de descarga) no llegaron al mínimo del rango (35 s), pero el tope (35 s) ya está en el mínimo del rango, así que no baja más."
Y con la cadena bajada a 22 s por una pausa, el día B guarda 22 a 22 s y dos malas sesiones no la llevan a 40 s
Y con la plancha dos veces en el mismo día (20 a 30 y 40 a 50, sin historial) las dos guardan 30 s de tope

#### TST-F6-115 · borde `[SUPUESTO D142]`
Dado 400 cadenas al azar de 12 sesiones de un ejercicio por segundos en dos días con rangos al azar, a veces dos veces en el mismo día, con pausas, series sin hacer, puestos salteados, dolor de 1 a 5, sesiones de descarga, sesiones viejas sin objetivo guardado (con la foto en el rango de la rutina), sesiones retomadas y el historial exportado e importado, y, en la sesión en curso, cortes por dolor (4 a 7) de otro ejercicio del mismo patrón o de otro, con el ejercicio elegido como alternativa en uno o dos puestos (a veces sin hacer ninguna serie), a veces después de las 04:00
Cuando cada sesión empieza con el tope que sugiere el historial, cada alternativa muestra y guarda el objetivo (el menor por ejercicio) y cada sesión se termina
Entonces ningún objetivo mostrado (foto, alternativa, retomar, resumen) pasa de 60 s ni del último objetivo mostrado + 5 s (+0 si esa sesión no cumplió la regla de subida; una de descarga que mantuvo la subida de la normal anterior con el mismo objetivo, todas las series planificadas y dolor leve, D149, cuenta como cumplida), calculado aparte por el oráculo, y el mínimo guardado nunca pasa del tope
Y dentro de la sesión la alternativa nunca pasa del objetivo que ya mostró el ejercicio, el objetivo guardado es el menor, y exportar e importar no cambia la sugerencia
Y el texto del resumen ("sube de X a Y s", "mismo tope", la bajada) es lo que usa la sesión siguiente
Y la subida mantenida tras una descarga aparece más de 5 veces en el oráculo, y lo que sube después de una descarga nunca pasa lo que el oráculo permite (con los cortes del patrón de estas cadenas casi nunca sube; ese camino lo cubren TST-F6-166 y TST-F6-170)
Y el oráculo falla sin la cota, con +5 s siempre, salteando las sesiones sin series, ignorando las sesiones sin dato, sin contar la sesión en curso, dejando subir a la alternativa, tomando el mayor objetivo o ignorando el guardado

#### TST-F6-116 · negativo `[SUPUESTO D142]`
Dado una plancha lateral por segundos que subió a 35 s en el plan (3 × 30 s con 20 a 30) y después, con el corte por dolor de un isométrico de empuje en la sesión en curso, se eligió como alternativa (muestra 35 s) e hizo 3 × 30 s
Cuando se elige de nuevo como alternativa en un puesto con 30 a 60 s (o 30 a 45) en la rutina, o se retoma la sesión con ella empezada
Entonces su tope es 35 s, no 60 ni 45, y la explicación dice "mismo tope: la última sesión no tenía este ejercicio en el plan, así que no se sube."
Y si llegó a 35 s como alternativa tampoco sube (no estaba en el plan)
Y si su primera vez fue como alternativa en un puesto con 45 s en la rutina, su tope en un puesto de 60 s es 45 s; sin historial ninguno, el de la rutina del puesto de hoy (60 s)
Y en el plan después de hacerla como alternativa, la sesión guarda 35 a 35 s aunque la rutina diga 40 a 60

#### TST-F6-118 · negativo `[SUPUESTO D142]`
Dado una plancha lateral por segundos que subió a 35 s en su día (3 × 30 s sin dolor, resumen "sube de 30 a 35 s")
Cuando en la sesión siguiente la plancha se corta con dolor 5, se elige la lateral (con el freno de la sesión en curso se muestra 30 s), se retoma la sesión, hace 3 × 20 s y termina
Entonces el objetivo 30 a 30 s queda guardado con la sesión, al retomar se muestra 30 s, el resumen dice "mismo tope" y la sesión siguiente usa 30 s, no 35
Y con la sesión empezada a las 03:40 y la lateral elegida a las 04:10 tras 14 días sin ella, se muestra 42 s (pausa), el resumen dice "mismo tope: la última sesión no tenía este ejercicio en el plan, así que no se sube." y la siguiente usa 42 s, no 50
Y un objetivo guardado fuera de 1 a 600 s (el máximo de la rutina), con el mínimo mayor que el máximo o repetido para un ejercicio no se importa

#### TST-F6-119 · negativo `[SUPUESTO D142]`
Dado una plancha por segundos dos veces en el plan del día, cada puesto con 3 series de 30 a 45 s
Cuando el primer puesto llega a 45 s en las 3 series y el segundo hace 3 × 30 s
Entonces el tope queda en 45 s y la explicación dice "mismo tope: todavía no hiciste las 6 series al tope (45 s) sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio."
Y con los dos puestos en 45 s sin dolor sube a 50 s ("en las 6 series"); con el segundo puesto a medias, no sube

#### TST-F6-120 · negativo `[SUPUESTO D142]`
Dado una plancha lateral por segundos sin historial elegida como alternativa en un puesto con 30 a 50 s (muestra 50 s) y después en otro con 10 a 20 s
Cuando se elige en el segundo puesto, se retoma la sesión, se termina y se empieza la siguiente
Entonces los dos puestos muestran 20 s (el menor), se guarda 10 a 20 s, al retomar los dos muestran 20 s y la siguiente usa 20 s
Y en el orden inverso (20 y después 50) el segundo también muestra 20 s
Y si la lateral ya está en el plan del día con 10 a 25 s, la alternativa muestra 25 s y, aunque los dos puestos lleguen, no sube: "mismo tope: en tu última sesión también hiciste este ejercicio como alternativa en otro puesto, y una sesión así no sube el tope."
Y con la plancha cortada por dolor 5 y la lateral (10 a 20 s en el plan, foto 25 s) elegida como alternativa (20 s), al retomar los dos puestos muestran 20 s, también el del plan

#### TST-F6-121 · negativo `[SUPUESTO D142]`
Dado una plancha lateral por segundos que se mostró en 20 s como alternativa de un isométrico de empuje y la sesión siguiente daba 40 (también 15 → 45 y 25 → 55)
Cuando hizo sus series en el puesto de la alternativa y salteó su propio puesto del plan, o no hizo ninguna serie, o tuvo dolor 3, o la sesión fue de descarga
Entonces la siguiente arranca en 20 s (15, 25), no en 40, 45 o 55, en la foto, la previa, la tarjeta y el resumen

#### TST-F6-122 · negativo `[SUPUESTO D142]`
Dado una sesión vieja sin objetivo guardado (de antes de la actualización) en la que una plancha se mostró en 35 s como alternativa y la siguiente daba 60
Cuando se retoma y después se empieza la siguiente
Entonces al retomar se muestra 35 s y la siguiente usa 35 s, no 60

#### TST-F6-123 · borde `[SUPUESTO D142]`
Dado una rutina con un ejercicio por segundos de 60 a 120 s (la rutina admite hasta 600 s)
Cuando se elige como alternativa con objetivo de 120 s, o se exporta e importa un respaldo con 120 o 600 s en la rutina, la foto o el objetivo guardado
Entonces el objetivo se guarda y se importa; 601 s se rechaza, y 120 en un ejercicio por reps también

#### TST-F6-124 · negativo `[SUPUESTO D142]`
Dado un puesto por segundos con 40 a 50 s en la rutina, cuya foto bajó a 35 a 35 s por el tope único del ejercicio
Cuando se elige como alternativa un ejercicio por kg o por reps, o se retoma la sesión con ella empezada
Entonces su rango es 40 a 50, el de main, no 35 a 50
Y en 12 rutinas al azar con historial por segundos, la foto de cada ejercicio por kg o reps y la alternativa por kg o reps de cada puesto (al elegirla y al retomar) dan exactamente lo de main

#### TST-F6-125 · negativo `[SUPUESTO D142]`
Dado una plancha por segundos sin historial y un día de la rutina con un ejercicio por reps de 8 a 12
Cuando la plancha se elige como su alternativa
Entonces su rango es el de los ejercicios por segundos (20 a 45 s sin la plancha en la rutina; 25 a 30 s con la plancha de 25 a 30 s en otro día), no "llegar a 12 s"

#### TST-F6-126 · negativo `[SUPUESTO D142]`
Dado una rutina con un isométrico por segundos de 30 a 133 s el día A y una plancha lateral por segundos de 20 a 40 s el día B, nunca hecha
Cuando el día A el isométrico tiene dolor 6 y se elige la lateral como alternativa, y después se empieza el día B
Entonces el día A la lateral muestra 40 s (su tope en la rutina) y guarda 30 a 40 s, no 133, también al retomar
Y el día B la foto, la previa y la tarjeta de la lateral dicen "20 a 40" ("llegar a 40 s"), no "20 a 133", también si la sesión del día A ya había guardado 133 s
Y una lateral que no está en la rutina sigue con el tope del puesto que reemplaza (133 s)

#### TST-F6-160 · feliz
Dado un ejercicio por segundos con rango de 30 a 45 s y 3 series planificadas
Cuando la serie de calentamiento, las 3 planificadas (que llegan a 45 s) y una extra tienen dolor 3, sin punzante
Entonces el tope sube a 50 s, y la explicación dice "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio."
Y la cota de esa sesión (garantía única) es 50 s
Y con dolor 1 o 2 en algunas series también sube, y con el tope en 60 s y dolor 3 sugiere una variante más difícil

#### TST-F6-161 · negativo
Dado el mismo ejercicio por segundos con las 3 series planificadas en 45 s
Cuando una serie planificada, la de calentamiento o una extra tiene dolor 3 y es punzante
Entonces el tope queda en 45 s por el freno por dolor (punzante es un corte, PAR-34), y la cota de esa sesión es 45 s

#### TST-F6-162 · negativo
Dado el mismo ejercicio por segundos con las 3 series planificadas en 45 s
Cuando la serie de calentamiento tuvo dolor 4
Entonces esa serie es un corte (PAR-34) y el tope queda en 45 s por el freno por dolor
Y después de 2 sesiones del mismo patrón con otro ejercicio y sin dolor (el freno ya no corre), el tope sigue en 45 s y la explicación dice "mismo tope: llegaste a 45 s en las 3 series, pero hubo dolor de más de 3 o punzante en el calentamiento o en una serie extra de este ejercicio; para subir no puede haber dolor de más de 3 ni punzante en ninguna."

#### TST-F6-163 · negativo
Dado el mismo ejercicio por segundos con las 3 series planificadas en 45 s
Cuando la serie de calentamiento o una planificada tiene un dolor que no se puede leer (NaN, −1, 11, 2,5, infinito o sin valor)
Entonces cuenta como dolor: el tope queda en 45 s y la cota de esa sesión es 45 s

#### TST-F6-164 · borde
Dado un ejercicio por reps sin carga y uno con carga en kg, con las 3 series planificadas al tope y RIR 2
Cuando una serie tiene dolor 1, 2 o 3
Entonces la sugerencia (carga, regla, rango y explicación) es la misma que sin dolor
Y con dolor 4 frena por dolor, como antes de la decisión

#### TST-F6-127 · borde
Dado una plancha frontal con 3 sesiones viejas sin la marca de unidades, con series de 10 a 15 repeticiones, y una rutina con la plancha de 20 a 45 s
Cuando se pide la sugerencia por segundos
Entonces es la de la primera vez: rango de 20 a 45 s, sin historial y sin cota
Y la misma sesión con la marca de unidades sí da la cota (15 s)
Y después de una sesión por segundos de 3 × 45 s sin dolor, la siguiente sube a 50 s

#### TST-F6-128 · negativo
Dado una plancha por segundos con una sesión de movilidad más nueva que guardó un objetivo de 10 s para la plancha
Cuando se pide la sugerencia
Entonces la sesión de movilidad no fija la cota
Y la misma sesión como sesión de fuerza sí la fija en 10 s

#### TST-F6-129 · borde `[SUPUESTO D143]`
Dado una sesión sin la marca de unidades que tiene series de plancha en segundos (15 s) y la foto de 10 a 15 repeticiones
Cuando se pide la sugerencia en la sesión siguiente
Entonces esa sesión cuenta con el rango por defecto: la cota es 45 s y no sube, y el tope sugerido no pasa de 45 s
Y con 3 × 45 s en esa sesión el tope queda en 45 s, con el texto de que la sesión empezó cuando se medía por repeticiones
Y un ejercicio propio por segundos cuenta sus sesiones sin la marca como siempre

#### TST-F6-130 · negativo `[SUPUESTO D143]`
Dado la sesión de hoy empezada antes de actualizar, sin la marca de unidades, con la plancha de Copenhague de 50 a 90 repeticiones (o la lateral de 50 a 100) en la foto
Cuando se retoma después de actualizar, con o sin series ya anotadas en segundos
Entonces la tarjeta dice "llegar a 45 s" (20 a 45 s), no 90 ni 100 s
Y si se anotan 3 series de 90 s (o 100 s) y se termina, el resumen no sugiere más de 45 s, la cota de esa sesión es 45 s y no sube, y la foto de la sesión siguiente tiene la plancha en 45 s

**Minutos y pasos (D154).** El acondicionamiento en máquina no sube el tiempo solo ni manda a otro ejercicio: al cumplirlo, EL SISTEMA DEBE proponer un poco más de resistencia o velocidad. Los paseos progresan como los demás ejercicios con carga, con su rango en pasos.

#### TST-F6-179 · borde
Dado la bicicleta con 10 minutos cumplidos y un paseo del granjero con 40 pasos cumplidos en todas las series
Cuando se calcula la próxima sesión
Entonces la bicicleta sigue de 5 a 10 minutos, con el texto de la resistencia o la velocidad
Y el paseo sube la carga y sigue de 20 a 40 pasos

#### TST-F6-196 · feliz
Dado press banca un día de 3 a 6 y otro de 10 a 15
Cuando se calcula cada día
Entonces cada uno sale de su última sesión, con su peso y sus repeticiones
Y dos sesiones seguidas debajo del mínimo en un rango bajan ese y no el otro

#### TST-F6-199 · borde
Dado 40 kg × 6 completos un día y 50 kg × 15 con RIR 3 el otro
Cuando se calcula el día de 3 a 6
Entonces sugiere 57,5 kg y dice que sale de los 50 kg de 10 a 15
Y no sube así si no llegó al tope, si el otro terminó al límite, si pasaron 14 días o en modo prudente

#### TST-F6-200 · negativo
Dado un ejercicio con un solo rango en la rutina, uno por segundos o una alternativa por dolor
Cuando se calcula su carga con cualquier historial
Entonces es la misma que antes de D160
Y una sesión con un rango que la rutina ya no tiene cuenta para los dos días

#### TST-F6-201 · feliz
Dado la sesión de hoy con press banca de 3 a 6 y la anterior, de 10 a 15
Cuando la persona llega a la primera serie
Entonces la casilla viene con 6 repeticiones y el peso de ese rango
Y al revés, con 15

### REQ-F6-03 · Tope de aumento por semana · Must

EL SISTEMA NO DEBE sugerir en una semana una carga más de 10 % arriba de la carga de referencia semanal de ese ejercicio (PAR-33). CUANDO la persona escribe a mano una carga por encima de ese tope, EL SISTEMA DEBE avisar y pedir confirmación antes de registrarla; las sugerencias siguientes se siguen calculando con el tope. Salvedad (D138): el salto con menos reps de REQ-F6-02 no se acota al tope semanal; hasta el lunes siguiente, si la persona usó esa carga, el tope de esa semana para ese ejercicio pasa a ser esa misma carga (ni una sugerencia ni un aviso la dejan pasar de ahí, y no sube más en la semana), y escribir esa carga o menos no muestra el aviso. Lo mismo vale para el salto porque sobró margen (D157), que puede repetirse en la semana. Top set (D141): en las series del top set de REQ-F6-01 el aviso compara con el tope semanal del top set (su referencia × (1 + tope semanal)), no con el de las livianas.

#### TST-F6-007 · feliz
Dado una carga de referencia semanal de 100 kg
Cuando en la semana se cumplen las condiciones de subida en varias sesiones
Entonces ninguna carga sugerida esa semana supera 110 kg

#### TST-F6-008 · negativo
Dado una carga de referencia semanal de 100 kg
Cuando la persona escribe 115 kg en una serie
Entonces ve el aviso del tope semanal y tiene que confirmar
Y si cancela, la serie no se registra con 115 kg

#### TST-F6-009 · riesgo
Dado que la persona confirmó 115 kg con referencia de 100 kg
Cuando se calcula la próxima sugerencia de esa misma semana
Entonces la sugerencia no supera 110 kg

#### TST-F6-051 · riesgo
Dado una sentadilla (paso 2,5 kg) que volvió de una pausa a 70 kg en la última sesión antes del lunes, con máximo histórico de 100 kg
Cuando las sesiones de la semana llegan al tope del rango con RIR 2 y suben a 72,5 y 75 kg
Entonces la siguiente sugerencia de esa semana queda en 75 kg con el rango +2, porque 77,5 pasa el tope de 77 kg (70 + 10 %)

### REQ-F6-04 · Dolor que corta un ejercicio · Must

CUANDO la persona registra en una serie dolor de 4 o más sobre 10, o dolor punzante (PAR-34), EL SISTEMA DEBE, en el 100 % de los casos: preguntar en qué zona (un toque), terminar ese ejercicio en esa sesión sin proponer más series, sugerir una alternativa que no cargue esa zona ni sea más exigente que el ejercicio (REQ-F2-03, TST-F2-088), y no sugerir subidas de carga en ese patrón durante las 2 sesiones siguientes que lo incluyan.

#### TST-F6-010 · feliz
Dado una sesión con press militar en la serie 2 de 4
Cuando la persona registra dolor 5 en hombro
Entonces el press militar se cierra sin series 3 y 4
Y se sugiere una alternativa sin carga alta para hombro
Y el patrón empuje no sube de carga en las 2 sesiones siguientes que lo incluyen

#### TST-F6-011 · negativo
Dado la misma sesión
Cuando la persona registra dolor 3, no punzante
Entonces la sesión sigue normal
Y el dolor queda registrado

#### TST-F6-012 · borde
Dado la misma sesión
Cuando la persona registra dolor 1 pero marca "punzante"
Entonces el ejercicio se corta igual que con dolor 4

SI el dolor es de 7 o más, ENTONCES EL SISTEMA DEBE proponer primero terminar por hoy, con el mismo texto del chequeo de zonas (REQ-F6-10), y mostrar la alternativa solo si la persona elige seguir con otro ejercicio (D154).

#### TST-F6-180 · feliz
Dado una serie con dolor de 8 en el hombro
Cuando la persona elige la zona
Entonces la app propone terminar por hoy y no muestra la alternativa
Y al tocar "Seguir con otro ejercicio" la muestra

#### TST-F6-181 · negativo
Dado una serie con dolor de 5
Cuando la persona elige la zona
Entonces ve la alternativa directo, sin la propuesta de terminar

### REQ-F6-05 · Dolor que bloquea un ejercicio · Must

SI la persona registra dolor de 7 o más en un ejercicio, o dolor de 4 o más en ese ejercicio en 2 sesiones seguidas (PAR-35), ENTONCES EL SISTEMA DEBE bloquear el ejercicio, sacarlo de la rutina sin pedir aceptación (excepción de PAR-57), proponer una alternativa y sugerir consultar a un profesional. EL SISTEMA DEBE permitir desbloquearlo solo confirmando el aviso. CUANDO se desbloquea, EL SISTEMA DEBE sugerir la última carga de ese ejercicio menos 30 %, redondeada hacia abajo al paso del equipo, y aplicarle los topes de REQ-F6-09 durante los 14 días siguientes (D12).

D145 (Mauro, 2026-12-16: "Por zona"): SI la persona registra dolor de 4 o más en una zona en una serie y la sesión terminada vecina (la anterior o, con una sesión cargada después, la siguiente, contando solo las sesiones con al menos una serie) tuvo dolor de 4 o más en la misma zona, aunque sea en otro ejercicio, ENTONCES EL SISTEMA DEBE tratarlo como el dolor de 4 o más en 2 sesiones seguidas: bloquear el ejercicio de esa serie y sugerir consultar a un profesional con el mismo texto de siempre, en el 100 % de los casos. Como la zona se pregunta después de confirmar la serie, EL SISTEMA DEBE volver a mirar la regla al guardar la zona y, si corresponde, agregar el bloqueo en esa misma escritura. Mientras rija, la sesión del día DEBE dejar afuera los ejercicios de carga alta para esa zona como con un 4 o más en el chequeo del día (REQ-F6-10), aunque la zona esté declarada y hoy se marque menos de 4. La regla del mismo ejercicio no cambia. Sin zona o con "otra zona" no se sabe si es la misma: no cruza entre ejercicios (Mauro, 2026-12-16: "Dejarlo así"). Una sesión sin ninguna serie no corta la seguidilla.

Cuánto rige (Mauro, 2026-12-16: "Hasta desbloquear"): MIENTRAS alguno de los ejercicios que bloqueó la seguidilla (los bloqueos de las series de esas 2 sesiones con dolor de 4 o más en esa zona) siga sin desbloquear, EL SISTEMA DEBE dejar afuera de la sesión del día los ejercicios de carga alta para esa zona, sin importar cuántos días pasaron. CUANDO la persona los desbloquea, EL SISTEMA DEBE dejar de evitar la zona por esta regla desde la sesión siguiente; los topes estrictos de los 14 días del desbloqueo (D12) y el cuidado de una zona no declarada con dolor reciente (D38) siguen igual. SI después del desbloqueo hay una seguidilla nueva en la misma zona, ENTONCES la zona se vuelve a evitar hasta desbloquear lo que bloqueó esa seguidilla nueva. `[SUPUESTO D145]` Con varios ejercicios bloqueados por la misma seguidilla, la zona se evita hasta desbloquearlos a todos. Un desbloqueo cuenta solo si su fecha es posterior a la del bloqueo, como para el ejercicio (con el reloj atrasado no levanta nada). Una seguidilla sin ningún bloqueo escrito (por ejemplo, de antes de D145) no tiene nada que desbloquear: rige 14 días lógicos desde la última de esas series, como antes (el plazo de D38, `DIAS_ESTRICTOS_DOLOR_ZONA`, con la hora efectiva; sin PAR nuevo). En la sesión en curso, los ejercicios que faltan cambian desde ese momento (ver "La sesión en curso", abajo). La zona anterior "codo y muñeca" cuenta para las dos. Va a la revisión profesional (PAR-45).

Recordatorio (Mauro, 2026-12-16: "Pero que cada 7 dias avise"): MIENTRAS una zona se evite por esta regla, EL SISTEMA DEBE mostrar en el inicio, antes de entrenar, un recordatorio a los 7 días lógicos de empezar a evitarla y después cada 7 (día 7, 14, 21…, contados con la hora efectiva, PAR-55), en el 100 % de esas marcas. El recordatorio DEBE decir que los ejercicios de carga alta para esa zona siguen afuera por el dolor repetido, nombrar los ejercicios que esa seguidilla bloqueó y siguen sin desbloquear, decir que si ya no duele se pueden desbloquear desde Mis rutinas (con acceso a esa pantalla) y sugerir consultar a un profesional si el dolor sigue o vuelve, con el texto de siempre. CUANDO la persona lo marca visto ("Entendido"), EL SISTEMA NO DEBE volver a mostrarlo hasta la marca siguiente, tampoco con el reloj atrasado. CUANDO la zona deja de evitarse (todo lo que bloqueó la seguidilla desbloqueado, o vencidos los 14 días de una seguidilla sin bloqueo), EL SISTEMA DEBE dejar de mostrarlo. `[SUPUESTO D145]` El día del bloqueo ya lo dice la tarjeta del corte: el primero es el día 7. Cuenta desde el bloqueo más nuevo de la seguidilla (sin bloqueo, desde su última serie) y, con varias seguidillas que evitan la misma zona, desde la más vieja de las que rigen. Queda a la vista hasta tocar "Entendido". Lo visto se guarda con la hora efectiva de ese toque y el recordatorio vuelve solo con una marca posterior a la de esa hora (si se marcó con el reloj adelantado, espera a esa marca). Una seguidilla sin bloqueo se recuerda los días 7 y 14, sin nombrar ejercicios: dice que vuelven solos a los 14 días. El texto es un borrador para la revisión profesional (PAR-45).

La sesión en curso (Mauro, 2026-12-16, a "¿Los ejercicios de esa zona salen también de la sesión en curso?": "También hoy"): CUANDO una respuesta de dolor en la sesión en curso (la serie confirmada o la zona anotada después) hace que una zona empiece a evitarse por esta regla (la seguidilla se completa en esta sesión), EL SISTEMA DEBE cambiar en esa misma sesión cada ejercicio que todavía no empezó y tiene carga alta para esa zona por su alternativa, como al empezar el día (REQ-F6-10): la alternativa evita las zonas declaradas, las que tienen dolor reciente (D38) y la del dolor repetido, no repite un ejercicio que ya está en la sesión y nunca es un ejercicio bloqueado. SI no hay una alternativa válida, ENTONCES ese ejercicio DEBE salir de la sesión. Los ejercicios ya empezados o hechos, y sus series, DEBEN quedar como están. EL SISTEMA DEBE avisarlo en la sesión con un texto corto: "Como el dolor se repitió en {la zona}, cambiamos para hoy los ejercicios que te faltaban y cargan esa zona.", una línea "En lugar de {A}, hacés {B}." por cada cambio y "{X} sale de la sesión de hoy: no encontramos otro ejercicio que no cargue esa zona." por los que salen (con varias zonas, "esas zonas"; con varios que salen, "salen"). Ese texto va a la revisión profesional (PAR-45). `[SUPUESTO D145]` Empezado es un ejercicio con al menos una serie de trabajo en su puesto (las de calentamiento no cuentan). Los puestos se miran en el orden de la foto, así dos puestos nunca toman la misma alternativa. El cambio no se guarda: sale de lo guardado (la serie con la zona y el bloqueo) cada vez que se retoma la sesión, así sobrevive a recargar la app y la foto del plan y las series quedan como estaban; tampoco hay esquema nuevo. Un ejercicio que sale no cuenta entre las series planificadas del resumen ni de la barra de progreso, como al empezar (si ya tenía series, cuenta siempre). Los bloques de calentamiento, estiramiento, postura y vuelta a la calma no cambian (salen de la foto, D128) y las aproximaciones ya no se proponen después de un corte por dolor. La alternativa por dolor del ejercicio cortado también evita la zona que empezó a evitarse. SI la alternativa de un puesto no se puede armar, ENTONCES ese ejercicio sale (ante la duda, afuera). El aviso queda a la vista mientras se hacen los ejercicios. Una pestaña que solo mira la sesión (otra la registra) toma el cambio cuando pasa a registrar o al retomar; al pasar a registrar, un puesto empezado muestra el ejercicio de su última serie de trabajo (la alternativa que la otra eligió y empezó), como al retomar, y mientras tanto no propone una serie del ejercicio de la foto en ese puesto. La sesión que la app cerró completa porque lo que faltaba salió (puestos sin ninguna serie de trabajo, todos los demás hechos) suma la XP de una sesión completa (REQ-F6-10). `[SUPUESTO D145]` Lo que sale no se guarda, así que la XP no lo puede saber en una sesión incompleta: ahí cuenta toda la foto (un puesto que salió pesa como no hecho); una sesión cargada después la marca completa o no la persona y sigue contando toda la foto.

#### TST-F6-013 · feliz
Dado un ejercicio con dolor 4 en la sesión anterior
Cuando la persona registra dolor 4 de nuevo en ese ejercicio
Entonces el ejercicio queda bloqueado y fuera de la rutina
Y ve la sugerencia de consultar a un profesional y una alternativa

#### TST-F6-014 · negativo
Dado un ejercicio bloqueado
Cuando la persona intenta agregarlo a una sesión sin confirmar el aviso
Entonces el sistema no lo agrega

#### TST-F6-045 · feliz
Dado un peso muerto bloqueado con última carga de 100 kg y paso de 2,5 kg
Cuando la persona lo desbloquea confirmando el aviso
Entonces la carga sugerida es 70 kg
Y durante 14 días ese ejercicio usa topes de 2,5 % por sesión y 5 % por semana con RIR 3 para subir

#### TST-F6-046 · negativo
Dado un ejercicio desbloqueado hace 15 días, sin zona declarada ni modo prudente
Cuando se cumple la condición de subida con RIR 2
Entonces vuelven los topes normales y la carga sube

#### TST-F6-015 · borde
Dado un ejercicio con dolor 4 hace 3 sesiones y sin dolor en las 2 siguientes
Cuando la persona registra dolor 4 hoy
Entonces el ejercicio se corta (REQ-F6-04) pero no se bloquea

#### TST-F6-131 · feliz
Dado una sesión terminada con dolor 5 en la rodilla en la sentadilla
Cuando en la sesión siguiente la persona registra dolor 5 en la rodilla en la estocada
Entonces la estocada queda bloqueada y fuera de la rutina
Y ve la sugerencia de consultar a un profesional y una alternativa sin carga alta para rodilla

#### TST-F6-132 · negativo
Dado una sesión con dolor 5 en la rodilla en la sentadilla y otra sesión después sin dolor en la rodilla
Cuando en la sesión siguiente a esa la persona registra dolor 5 en la rodilla en la estocada
Entonces la estocada se corta pero no se bloquea

#### TST-F6-133 · negativo
Dado una sesión terminada con dolor 6 en la rodilla en la sentadilla
Cuando en la sesión siguiente la persona registra dolor 6 en la zona lumbar en la estocada
Entonces la estocada se corta pero no se bloquea

#### TST-F6-134 · borde
Dado una sesión terminada con dolor 6 en la sentadilla, sin zona o en "otra zona"
Cuando en la sesión siguiente la persona registra dolor 6 en la estocada, en la rodilla, sin zona o en "otra zona"
Entonces la estocada se corta pero no se bloquea

#### TST-F6-135 · feliz
Dado una sesión terminada con dolor 5 en la rodilla en la sentadilla
Y hoy dolor 5 en la estocada, confirmado antes de elegir la zona, sin bloqueo todavía
Cuando la persona elige "rodilla"
Entonces la estocada queda bloqueada con esa misma escritura
Y la tarjeta del corte muestra la sugerencia de consultar a un profesional
Y si elige otra zona u "Otra zona", no se bloquea

#### TST-F6-136 · riesgo
Dado dolor 4 en el mismo ejercicio en 2 sesiones seguidas de ese ejercicio, sin zona o con zonas distintas
Cuando la persona registra el segundo dolor
Entonces el ejercicio queda bloqueado como antes de D145
Y en 1.000 historiales al azar, con las zonas el bloqueo nunca es menor que sin ellas, y solo es mayor con una zona conocida

#### TST-F6-137 · feliz
Dado dolor 5 en la rodilla en las 2 últimas sesiones terminadas, en la sentadilla y en la estocada
Y la rodilla declarada
Cuando la persona empieza la sesión de hoy y marca 0 en la rodilla
Entonces la sesión del día no tiene ejercicios de carga alta para rodilla
Y a los 15 días de la última de esas series siguen afuera si la estocada sigue bloqueada ("Hasta desbloquear")

#### TST-F6-138 · borde
Dado una sesión con dolor 5 en la rodilla hace 20 días y la sesión siguiente con dolor 5 en la rodilla hace 5 días
Cuando la persona abre la sesión de hoy
Entonces la rodilla está entre las zonas a evitar
Y con una sesión sin dolor en la rodilla entre las dos, no

#### TST-F6-139 · riesgo
Dado la estocada desbloqueada con el reloj adelantado (fecha del desbloqueo: mañana) y la hora ya corregida
Y dolor 5 en la rodilla en la sesión anterior y hoy en la estocada
Cuando la persona anota la rodilla
Entonces la estocada queda bloqueada (el bloqueo nuevo queda después del desbloqueo)
Y con un desbloqueo de antes, el bloqueo lleva la hora de esa escritura

#### TST-F6-140 · feliz
Dado dolor 5 en la rodilla en la sentadilla y en la sesión siguiente en la estocada, la última de hace 20 días
Y la estocada bloqueada por esa seguidilla, sin desbloquear
Cuando la persona abre la sesión de hoy
Entonces la rodilla está entre las zonas a evitar y la sesión del día no tiene ejercicios de carga alta para rodilla

#### TST-F6-141 · negativo
Dado la misma seguidilla de hace 3 días con la estocada bloqueada y la rodilla declarada
Cuando la persona desbloquea la estocada y abre la sesión siguiente marcando 0 en la rodilla
Entonces la rodilla ya no está entre las zonas a evitar y la sesión queda como estaba
Y un desbloqueo con fecha igual o anterior a la del bloqueo no la levanta

#### TST-F6-142 · riesgo
Dado la estocada desbloqueada después de la seguidilla en la rodilla
Cuando en las 2 sesiones siguientes vuelve dolor 5 en la rodilla (la sentadilla búlgara queda bloqueada)
Entonces la rodilla vuelve a estar entre las zonas a evitar hasta desbloquear la sentadilla búlgara

#### TST-F6-143 · borde `[SUPUESTO D145]`
Dado una seguidilla en la rodilla que bloqueó dos ejercicios de la misma sesión
Cuando la persona desbloquea solo uno
Entonces la rodilla sigue entre las zonas a evitar
Y al desbloquear los dos, ya no

#### TST-F6-144 · borde `[SUPUESTO D145]`
Dado una seguidilla en la rodilla sin ningún bloqueo escrito (de antes de D145)
Cuando la persona abre la sesión 14 días después de la última de esas series
Entonces la rodilla está entre las zonas a evitar
Y al día 15, no

#### TST-F6-145 · feliz
Dado la estocada bloqueada por dolor 5 en la rodilla en 2 sesiones seguidas, sin desbloquear
Cuando pasan de 0 a 6 días lógicos desde el bloqueo (el día 7 antes de las 04:00 todavía es el 6)
Entonces no hay recordatorio
Y el día 7 hay uno de la rodilla que nombra la estocada

#### TST-F6-146 · feliz
Dado el recordatorio de la rodilla marcado visto el día 7
Cuando la persona abre el inicio los días 7 (más tarde), 10 y 13
Entonces no se muestra
Y el día 14 vuelve; visto el 14, no vuelve hasta el 21

#### TST-F6-147 · negativo
Dado la estocada y la búlgara bloqueadas por la misma seguidilla en la rodilla
Cuando la persona desbloquea la estocada
Entonces el recordatorio sigue y nombra solo la búlgara
Y con las dos desbloqueadas no hay recordatorio los días 7, 14, 21 ni 70

#### TST-F6-148 · borde `[SUPUESTO D145]`
Dado una seguidilla en la rodilla sin ningún bloqueo escrito
Cuando pasan 7 y 14 días lógicos desde su última serie
Entonces hay recordatorio sin ejercicios para desbloquear
Y desde el día 15 no hay

#### TST-F6-149 · riesgo
Dado el recordatorio de la rodilla marcado visto el día 14
Cuando el reloj vuelve a los días 13, 9, 7 o 3
Entonces no reaparece
Y visto con el reloj adelantado al día 30, no vuelve hasta el día 35

#### TST-F6-150 · feliz
Dado la estocada bloqueada hace 8 días por la seguidilla de la rodilla
Cuando la persona abre el inicio
Entonces ve el recordatorio con la estocada, el acceso a Mis rutinas y el texto de consultar a un profesional
Y al tocar "Entendido" desaparece y queda guardado como visto, también tras bajar la hora máxima ("Mi reloj estaba mal")

#### TST-F6-151 · riesgo
Dado la sentadilla bloqueada por rodilla 8 en una sesión y desbloqueada 2 días después
Y en la sesión siguiente la estocada con rodilla 5, sin bloqueo escrito (de antes de D145)
Cuando la persona abre la sesión
Entonces la rodilla está entre las zonas a evitar hasta 14 días después de la estocada
Y con el bloqueo de la estocada escrito, sigue hasta desbloquearla

#### TST-F6-152 · feliz
Dado rodilla 5 en la sentadilla en la sesión anterior
Y hoy, en curso, la estocada, la sentadilla y la búlgara, con dolor 5 en la estocada confirmado sin zona
Cuando la persona anota rodilla en la estocada
Entonces la sentadilla que faltaba pasa a la prensa y la búlgara sale de la sesión
Y la sesión muestra el aviso con los dos cambios, y la serie de la estocada queda como estaba

#### TST-F6-153 · riesgo
Dado la misma sesión con una serie de trabajo ya hecha en la sentadilla
Cuando la rodilla empieza a evitarse
Entonces la sentadilla y su serie no cambian y la búlgara toma la prensa
Y ninguna alternativa repite un ejercicio de la sesión, es un ejercicio bloqueado o tiene carga alta para la rodilla o una zona declarada

#### TST-F6-154 · riesgo
Dado un ejercicio que carga la rodilla sin alternativa válida (o sin ficha)
Cuando la rodilla empieza a evitarse en la sesión en curso
Entonces ese ejercicio sale de la sesión
Y no cuenta entre las series planificadas del resumen, salvo que ya tuviera series

#### TST-F6-155 · negativo
Dado rodilla 5 en la sentadilla en la sesión anterior y dolor 5 en la estocada de hoy sin zona
Cuando todavía no hay zona, o la zona anotada es otra
Entonces la sesión en curso no evita ninguna zona
Y con rodilla anotada la evita, sin cambiar lo que mira el día al empezar

#### TST-F6-156 · feliz
Dado la sesión de TST-F6-152 con la rodilla ya anotada
Cuando la persona retoma la sesión (recarga la app)
Entonces ve la prensa en lugar de la sentadilla, sin la búlgara, y el aviso
Y la foto del plan y las series guardadas son las mismas

#### TST-F6-157 · feliz
Dado cambios por una zona o por varias, con alternativa o sin ella
Cuando se arma el texto del aviso
Entonces dice "Como el dolor se repitió en la rodilla, cambiamos para hoy los ejercicios que te faltaban y cargan esa zona.", "En lugar de A, hacés B." y "X sale de la sesión de hoy: no encontramos otro ejercicio que no cargue esa zona.", en plural con varias zonas o varios que salen
Y sin cambios no muestra nada

#### TST-F6-158 · riesgo
Dado la sesión de TST-F6-152 abierta en otra pestaña antes de anotar la zona, que solo mira
Y en la pestaña que registra la sentadilla pasó a la prensa y ya tiene una serie de prensa
Cuando la pestaña que miraba pasa a registrar
Entonces en ese puesto ve la prensa con su serie 2, no la sentadilla, y la búlgara sale
Y nunca propone ni guarda una serie de la sentadilla en ese puesto

#### TST-F6-159 · riesgo
Dado la sesión de TST-F6-152 con todo lo que quedó hecho (la estocada y la prensa, 3 series cada una) y la búlgara afuera
Cuando la persona termina la sesión
Entonces queda completa y el resumen y la XP total le dan 100 XP, no 66
Y una sesión incompleta, una con un puesto a medias o una cargada después cuentan toda la foto, como antes

### REQ-F6-06 · Bajada por mala sesión · Must

SI en 2 sesiones seguidas de un ejercicio alguna serie de trabajo no llega al mínimo del rango de reps (PAR-36), ENTONCES EL SISTEMA DEBE sugerir la carga anterior menos 10 %, redondeada hacia abajo al paso del equipo. SI todas las series llegan al mínimo y alguna termina con RIR 0, ENTONCES EL SISTEMA DEBE repetir la carga, sin subirla ni bajarla (D158, Mauro: "Repetir el peso").

#### TST-F6-016 · feliz
Dado una sentadilla con 80 kg y rango 6 a 10
Cuando 2 sesiones seguidas tienen una serie de 5 reps
Entonces la próxima carga sugerida es 70 kg

#### TST-F6-017 · negativo
Dado el mismo ejercicio
Cuando solo 1 sesión tuvo una serie de 5 reps y la siguiente llegó al mínimo
Entonces la carga sugerida no baja

#### TST-F6-195 · negativo
Dado una sentadilla con 80 kg y rango 6 a 10
Cuando 2 sesiones seguidas completan todas las series en el rango con RIR 0
Entonces la próxima carga sugerida es 80 kg
Y si una de las 2 quedó en 5 reps, también son 80 kg; si las 2 quedaron en 5, son 70 kg

### REQ-F6-07 · Regresión después de una pausa · Must

CUANDO la persona vuelve a hacer un ejercicio después de 14 días o más sin registrarlo (contando días según PAR-55), EL SISTEMA DEBE sugerir su última carga menos 10 % (14 a 27 días), 20 % (28 a 55) o 30 % (56 o más), redondeada hacia abajo al paso del equipo (PAR-37). SI en los últimos 13 días la persona registró otro ejercicio del mismo patrón de movimiento, ENTONCES la bajada es un escalón menor: sin bajada (14 a 27 días), 10 % (28 a 55) o 20 % (56 o más). Las semanas de pausa declarada (PAR-56) cuentan como días sin entrenar para esta regla. Decisión de Mauro (D13): la pausa protege la racha, no la carga. Decisión de Mauro (D77): se mide por ejercicio y no por patrón.

#### TST-F6-018 · feliz
Dado un press banca con última carga de 60 kg y paso de 1,25 kg
Cuando la persona lo vuelve a hacer 30 días después, sin haber entrenado ese patrón
Entonces la carga sugerida es 47,5 kg

#### TST-F6-019 · negativo
Dado el mismo press banca
Cuando la persona lo vuelve a hacer 13 días después
Entonces la carga sugerida es 60 kg (o la de REQ-F6-01)

#### TST-F6-020 · borde
Dado una sentadilla con última carga de 100 kg
Cuando pasan exactamente 14, 28 y 56 días sin entrenar ese patrón
Entonces las cargas sugeridas son 90, 80 y 70 kg

#### TST-F6-021 · borde
Dado una última sesión de piernas el lunes a las 23:30
Cuando la persona entrena el lunes 14 días después a las 03:30
Entonces cuentan 13 días (el día empieza a las 04:00) y no hay regresión

#### TST-F6-053 · feliz
Dado una sentadilla búlgara con última carga de 40 kg hace 70 días y una prensa de piernas (mismo patrón) registrada ayer
Cuando la persona vuelve a hacer la búlgara
Entonces la carga sugerida es 32 kg (20 % menos), no 40 kg ni 28 kg

#### TST-F6-054 · negativo
Dado un ejercicio que la persona rota cada 14 días y otro del mismo patrón registrado hace 7 días
Cuando vuelve a hacer el primero
Entonces no hay regresión por pausa

#### TST-F6-055 · borde
Dado un ejercicio con última carga de 100 kg hace 30 días
Cuando el otro ejercicio del mismo patrón se registró hace 13 días, y cuando se registró hace 14 días
Entonces las cargas sugeridas son 90 kg y 80 kg

### REQ-F6-08 · Zona sensible declarada · Must

MIENTRAS la persona tenga una zona sensible declarada, EL SISTEMA NO DEBE proponer ejercicios de carga alta para esa zona en plantillas ni recomendaciones (PAR-38). SI uno ya está en la rutina, ENTONCES EL SISTEMA DEBE marcarlo y sugerir su alternativa; la persona puede mantenerlo confirmando una vez por ejercicio. Un ejercicio que está en la lista de varias zonas declaradas se trata con la regla más estricta.

#### TST-F6-022 · feliz
Dado una persona con la zona lumbar declarada que elige una plantilla de gimnasio de 3 días
Cuando el sistema arma la rutina
Entonces no aparece peso muerto convencional, buenos días, sentadilla trasera con barra, remo con barra inclinado ni press militar de pie con barra

#### TST-F6-023 · negativo
Dado una persona con zona lumbar cuya rutina propia tiene peso muerto convencional
Cuando abre la rutina
Entonces el peso muerto aparece marcado con la sugerencia de hip thrust
Y no se reemplaza solo

#### TST-F6-024 · borde
Dado que la persona confirmó mantener el peso muerto
Cuando abre la rutina de nuevo
Entonces no se le vuelve a pedir confirmación por ese ejercicio
Y el ejercicio sigue con los topes de REQ-F6-09

### REQ-F6-09 · Progresión en ejercicios de carga alta mantenidos · Must

MIENTRAS la persona mantenga a mano un ejercicio de carga alta para una zona declarada, EL SISTEMA DEBE aplicar en ese ejercicio un tope de 2,5 % por sesión y 5 % por semana, y exigir RIR 3 o más en todas las series para subir (PAR-44).

#### TST-F6-025 · feliz
Dado un peso muerto mantenido con zona lumbar, 100 kg y paso de 2,5 kg
Cuando todas las series llegan al tope con RIR 3
Entonces la próxima carga sugerida es 102,5 kg

#### TST-F6-026 · negativo
Dado el mismo ejercicio con 100 kg
Cuando todas las series llegan al tope con RIR 2
Entonces la carga sugerida es 100 kg

#### TST-F6-027 · borde
Dado una sentadilla trasera mantenida con zona lumbar, 80 kg y paso de 2,5 kg (3,1 %)
Cuando se cumple la condición de subida con RIR 3
Entonces la carga queda en 80 kg y sube el tope de reps (REQ-F6-02)

### REQ-F6-10 · Chequeo de zonas antes de entrenar · Must

CUANDO la persona con zonas declaradas empieza una sesión, EL SISTEMA DEBE preguntar el dolor de 0 a 10 de cada zona (con 1 zona, un toque) (PAR-46). SI alguna zona tiene 4 o más, ENTONCES ese día EL SISTEMA DEBE proponer solo ejercicios sin carga alta para esa zona y una sesión de movilidad suave. La movilidad suave, el calentamiento, los estiramientos y el refuerzo de postura de ese día NO DEBEN incluir ejercicios que muevan, estiren o apoyen esa zona (tabla de DES-D3-10, `[SUPUESTO D154]` para la revisión profesional, PAR-45); vale también para una zona con dolor de 4 o más o punzante en los últimos 14 días (D38), salvo que ese dolor sea de un día anterior y el chequeo de hoy la marque con menos de 4, y para la del dolor repetido (D145). Un dolor en "otra zona" no saca nada, porque no es ninguna de las 8 `[SUPUESTO D154]`. El Plan DEBE mostrar lo mismo que arma la sesión. SI alguna zona tiene 7 o más, ENTONCES EL SISTEMA DEBE proponer descansar y sugerir consultar a un profesional; si la persona igual entrena, se aplica la regla de 4 o más. La sesión adaptada suma la XP normal. Sin zonas declaradas, no hay pregunta. D145 ("También hoy", REQ-F6-05): la sesión que la app cerró completa porque los ejercicios que faltaban salieron por la zona del dolor repetido también suma la XP normal (TST-F6-159). `[SUPUESTO D145]` Lo que sale no se guarda: en una sesión incompleta la XP cuenta toda la foto.

#### TST-F6-028 · feliz
Dado una persona con zona lumbar
Cuando empieza la sesión y marca dolor 2
Entonces la sesión planificada sigue igual

#### TST-F6-029 · negativo
Dado una persona con zona lumbar y una sesión con sentadilla trasera
Cuando marca dolor 5
Entonces la sesión del día no tiene ejercicios de carga alta lumbar
Y se ofrece una sesión de movilidad suave
Y completarla da 100 XP si es la sesión de fuerza adaptada

#### TST-F6-030 · negativo
Dado una persona con zona rodilla
Cuando marca dolor 8
Entonces ve la propuesta de descansar y la sugerencia de consultar a un profesional
Y si elige entrenar igual, la sesión no tiene ejercicios de carga alta para rodilla

#### TST-F6-031 · borde
Dado una persona sin zonas declaradas
Cuando empieza una sesión
Entonces no ve la pregunta de dolor

#### TST-F6-172 · negativo
Dado una persona que marca 5 en una zona declarada en el chequeo del día, para cada una de las 8 zonas
Cuando la app arma la movilidad suave
Entonces ningún ejercicio mueve, estira ni apoya esa zona
Y con dolor en una sola zona la sesión dura 8 minutos o más
Y la de rodilla y la de hombro no son la misma sesión

#### TST-F6-173 · negativo
Dado una persona que marca 5 en rodilla y empieza la sesión adaptada
Cuando ve el calentamiento, los estiramientos y el refuerzo de postura
Entonces ninguno mueve, estira ni apoya la rodilla
Y ninguno de esos bloques queda vacío, tampoco con dolor en varias zonas a la vez
Y un dolor que registra o un ejercicio que desbloquea después, en la misma sesión, no cambia esos bloques
Y el Plan de ese día lista lo mismo

#### TST-F6-174 · borde
Dado una persona que marcó 8 en hombro y elige la movilidad suave
Cuando se abre la sesión de movilidad
Entonces no trae ejercicios que muevan el hombro
Y sin chequeo de hoy pero con un dolor de 5 en rodilla en una serie de hace 3 días, tampoco trae los que mueven la rodilla
Y si marcó 2 en rodilla y después, ese mismo día, le dolió 8 en una serie, tampoco

### REQ-F6-11 · Modo prudente · Must

MIENTRAS el modo prudente esté activo (REQ-F1-03), EL SISTEMA DEBE aplicar en todos los ejercicios los topes de REQ-F6-09 (2,5 % por sesión, 5 % por semana, RIR 3 para subir) y mostrar en cada sesión que el modo prudente está activo y cómo apagarlo (REQ-F1-04).

#### TST-F6-032 · feliz
Dado una persona con modo prudente y un press con mancuernas en 20 kg y paso de 2 kg
Cuando se cumple la condición de subida con RIR 3
Entonces la carga sugerida es 20 kg (2 kg = 10 % > 2,5 %) y sube el tope de reps

#### TST-F6-033 · negativo
Dado una persona con modo prudente y una prensa en 120 kg con paso de 2,5 kg (2,1 %)
Cuando todas las series llegan al tope con RIR 2
Entonces la carga sugerida es 120 kg

### REQ-F6-12 · Prioridad entre reglas · Must

CUANDO varias reglas se aplican a un mismo ejercicio, EL SISTEMA DEBE sugerir la carga más baja de todas y los topes más estrictos, sin acumular bajadas, siguiendo el orden de las Definiciones. `[SUPUESTO: no acumular evita bajar más de 30 % de una vez; cualquier bajada ya es prudente]`

#### TST-F6-034 · feliz
Dado un ejercicio con pausa de 30 días (−20 %) y modo prudente activo
Cuando se calcula la carga
Entonces la sugerencia es −20 % y los topes son los del modo prudente

#### TST-F6-035 · negativo
Dado un ejercicio con pausa de 30 días y 2 malas sesiones antes de la pausa
Cuando se calcula la carga
Entonces la sugerencia es −20 % y no −28 %

### REQ-F6-13 · Ninguna sugerencia supera los topes · Must

EL SISTEMA NO DEBE producir, para ningún historial válido, una carga sugerida por encima de los topes por sesión y por semana que le corresponden a ese ejercicio; la única salvedad al tope por sesión es el menor salto del equipo de REQ-F6-02 (hasta el 10 %, nunca en modo estricto, D108), que respeta igual el tope por semana, y la única salvedad a los dos topes es el salto con menos reps de REQ-F6-02 (D138), acotado por volumen. La carga sugerida para el top set (D141) tiene sus propios topes, calculados desde el top set anterior y su referencia semanal, y nunca los pasa. Medida: 0 violaciones en 10.000 historiales generados al azar con todas las combinaciones de zonas, modo prudente, pausas y dolor.

#### TST-F6-044 · feliz
Dado una sentadilla con 100 kg de referencia semanal, rango completo con RIR 2 en cada sesión y paso de 2,5 kg
Cuando la persona hace 4 sesiones en la misma semana
Entonces las sugerencias son 102,5, 105, 107,5 y 110 kg, y la quinta sigue en 110 kg

#### TST-F6-036 · riesgo
Dado 10.000 historiales de 1 a 200 sesiones generados al azar
Cuando se calcula la sugerencia después de cada sesión
Entonces ninguna supera 1,05 × la carga anterior (1,025 con zona o modo prudente), salvo el menor salto del equipo de REQ-F6-02, que no supera 1,10 × la carga anterior, exige todas las series planificadas en 15 reps o más con la carga base y nunca se da con zona o modo prudente (D108)
Y ninguna supera 1,10 × la referencia semanal (1,05 con zona o modo prudente)

#### TST-F6-037 · negativo
Dado un historial con dolor de 4 o más en un patrón en la última sesión
Cuando se calcula la sugerencia de ese patrón para las 2 sesiones siguientes
Entonces ninguna es mayor que la carga anterior

#### TST-F6-100 · riesgo
Dado 10.000 historiales generados al azar con top set y back-off (cargas hasta 500 kg, en kg y lb), zonas, modo prudente, desbloqueos, pausas, dolor y sesiones en la misma semana
Cuando se calcula la sugerencia y trae una carga para el top set (D141)
Entonces la carga del top set nunca supera ⌊carga más alta del plan de la última sesión × (1 + tope por sesión)⌋, ni el tope de la semana recalculado aparte (⌊carga más alta de la sesión de referencia × (1 + tope semanal)⌋, o la carga de un salto con menos reps de la semana si es mayor), ni 500 kg, con el modo estricto derivado de las etiquetas, las zonas, el cuestionario y los desbloqueos
Y el tope semanal que usa el aviso del top set no pasa ese tope recalculado

#### TST-F6-068 · feliz
Dado una elevación lateral con mancuernas de 8 kg, rango 10 a 12, salto de equipo de 2 kg y sin subidas esta semana
Cuando todas las series planificadas llegan a 15 reps con RIR 2
Entonces la próxima carga sugerida es 10 kg con rango 10 a 12 (⌊8 × 15 × 1,05 ÷ 10⌋ = 12)
Y con rango 6 a 10 y 10 kg, la sugerencia es 12 kg con rango 6 a 10 (el tope de 13 no pasa del máximo del rango)
Y la explicación dice que sube el menor salto y baja las reps para que el volumen no suba más del 5 %

#### TST-F6-069 · negativo
Dado el mismo caso de TST-F6-068 en modo estricto (zona declarada o modo prudente) con RIR 3
Cuando se calcula la próxima sesión
Entonces la carga sigue en 8 kg y la app sugiere una variante con saltos más chicos

#### TST-F6-070 · negativo
Dado un ejercicio con 2 kg, rango 10 a 12 y salto de equipo de 2 kg
Cuando todas las series planificadas llegan a 15 reps con RIR 2
Entonces la carga sigue en 2 kg y la app sugiere una variante, porque el tope sería ⌊2 × 15 × 1,05 ÷ 4⌋ = 7, debajo del mínimo del rango

#### TST-F6-071 · borde
Dado que la persona pasó de 8 a 10 kg con el salto con menos reps el martes
Cuando el jueves de la misma semana hace 10 kg sin llegar al tope del rango
Entonces la próxima carga sugerida sigue en 10 kg y no baja al tope semanal de 8,8 kg
Y al confirmar una serie con 10 kg no aparece el aviso del tope semanal, pero con 10,5 kg sí

#### TST-F6-072 · negativo
Dado un ejercicio cuya carga ya subió esta semana (la carga anterior supera la de referencia semanal)
Cuando todas las series planificadas llegan a 15 reps con RIR 2 y el menor salto pasa el 10 %
Entonces la carga no sube y la app sugiere una variante

#### TST-F6-077 · negativo
Dado que la persona pasó de 9 a 10 kg con el salto con menos reps el martes (salto de 1 kg)
Cuando el jueves de la misma semana hace todas las series en 15 reps con RIR 2 con 10 kg
Entonces la próxima carga sugerida de esa semana sigue en 10 kg (no hay salto mínimo ni doble progresión sobre la carga nueva hasta el lunes)

#### TST-F6-078 · negativo
Dado una referencia semanal de 8 kg y una sugerencia de salto con menos reps a 10 kg
Cuando la persona escribe 11 kg en una serie, antes o después de usar los 10 kg
Entonces ve el aviso del tope semanal y tiene que confirmar

#### TST-F6-079 · negativo
Dado un ejercicio con 2 kg, rango 6 a 10 y salto de equipo de 2 kg
Cuando todas las series planificadas llegan a 15 reps con RIR 2
Entonces la carga sigue en 2 kg y la app sugiere una variante, porque 4 kg es más del 50 % sobre la anterior

#### TST-F6-073 · riesgo
Dado 10.000 historiales generados al azar
Cuando una sugerencia sale del salto con menos reps
Entonces nunca es en modo estricto, la carga es la anterior más el salto del equipo y no pasa del 50 % sobre ella, carga × tope de reps no supera carga anterior × reps logradas × 1,05, el tope no queda debajo del mínimo del rango y la carga de ese ejercicio no había subido en la semana

### REQ-F6-14 · Primera vez en un ejercicio · Must

SI un ejercicio no tiene registros, ENTONCES EL SISTEMA DEBE sugerir una carga inicial con la regla de PAR-59 (D20), redondeada hacia abajo al paso del equipo, mostrar de dónde sale (REQ-F6-15) y pedir a la persona que la ajuste para terminar todas las series con 3 o más de RIR (en los ejercicios por segundos no se nombra el RIR, D142). La regla, en este orden:

1. Con zona sensible declarada para ese ejercicio (mantenido a mano) o con modo prudente: la carga mínima del equipo.
2. Con una marca de fuerza de ese ejercicio en el test (F3): 60 % de su 1RM estimado (PAR-24).
3. Sin marca: principiante, la carga mínima del equipo; intermedio, 30 %, y avanzado, 40 % del estándar de PAR-25 × peso corporal × factor de PAR-49. El estándar del remo con mancuernas es la suma de las dos, así que se usa la mitad por mancuerna (D133). Las dominadas con lastre no lo usan: su estándar incluye el peso corporal.
4. Si el ejercicio no tiene estándar en PAR-25: la misma cuenta con su punto de partida de PAR-87 (D157). Sin ninguno de los dos, o si falta el peso corporal: la carga mínima del equipo.

SI el ejercicio ya tiene registros en otro rango de la rutina vigente, ENTONCES la carga inicial de este rango sale de ese peso (PAR-89, D160), y la explicación nombra los dos. Con zona sensible, modo prudente, dolor, semana de descarga o reloj atrasado NO DEBE pasar de ese peso.

SI un principiante completó todas las series planificadas con 15 repeticiones o más y sin llegar al límite, en los últimos 28 días, en un ejercicio por repeticiones que tiene a este de paso siguiente (REQ-F2-03), ENTONCES la carga inicial es el 20 % del estándar o del punto de partida por su peso corporal, y la explicación lo dice (D163). Con zona sensible, modo prudente, dolor, semana de descarga o reloj atrasado sigue siendo la carga mínima.

La carga mínima del equipo es la menor disponible: barra sola, mancuerna más liviana o primera placa de la máquina. En los ejercicios con barra es el peso de la barra de Preferencias (REQ-F1-20; si no se cambió, 20 kg o 45 lb), o el de su barra si es otra: 10 kg o 25 lb la Z y 20 kg o 45 lb la hexagonal (D162), salvo que la persona haya fijado otro "Peso más liviano" en la ficha (D138). La persona PUEDE cambiar la carga sugerida antes de confirmar la serie.

Ejemplos calculados con un script:

| Caso | Cálculo | Sugerencia |
|---|---|---|
| Sentadilla, intermedio, hombre de 75 kg | 0,30 × 2,5 × 1,00 × 75 = 56,25 → paso 2,5 | 55 kg |
| Sentadilla, avanzado, hombre de 75 kg | 0,40 × 2,5 × 1,00 × 75 = 75 | 75 kg |
| Sentadilla, intermedio, mujer de 60 kg | 0,30 × 2,5 × 0,70 × 60 = 31,5 → paso 2,5 | 30 kg |
| Press banca, avanzado, 80 kg, sin sexo declarado | 0,40 × 1,75 × 0,85 × 80 = 47,6 → paso 2,5 | 47,5 kg |
| Remo con mancuernas, intermedio, hombre de 75 kg | 0,30 × 1,5 ÷ 2 × 75 = 16,87 → paso 2 | 16 kg por mancuerna |
| Sentadilla con marca en el test de 1RM 100 kg | 0,60 × 100 | 60 kg |
| Sentadilla trasera mantenida con zona lumbar | regla 1 | barra sola |

#### TST-F6-038 · feliz
Dado una persona intermedia, hombre de 75 kg, sin marcas en el test y sin registros de sentadilla
Cuando abre la sesión con sentadilla
Entonces la carga sugerida es 55 kg, con la regla que la produjo y la indicación de ajustarla para terminar con RIR 3 o más

#### TST-F6-182 · feliz
Dado un hombre de 75 kg sin marcas en el test ni registros
Cuando abre la sesión con sentadilla, peso muerto, press banca, press militar, remo con mancuernas y prensa
Entonces como intermedio ve 55, 67,5, 37,5, 22,5, 16 y 112,5 kg, y como avanzado 75, 90, 52,5, 32,5, 22 y 150 kg
Y como principiante ve la carga mínima del equipo en todos

#### TST-F6-183 · negativo
Dado una persona avanzada
Cuando abre la sesión sin peso corporal cargado, o con dominadas con lastre
Entonces la carga sugerida es la mínima del equipo

#### TST-F6-194 · feliz
Dado un hombre de 75 kg sin marcas ni registros
Cuando abre la sesión con jalón al pecho, sentadilla goblet y press con mancuernas
Entonces como intermedio ve 27,5, 14 y 12 kg, como avanzado 37,5, 20 y 18, y la explicación dice que sale de su nivel y su peso
Y como principiante, en modo prudente, con la zona declarada, sin peso corporal o en un ejercicio sin punto de partida ve la carga mínima

#### TST-F6-039 · negativo
Dado un ejercicio sin registros y con carga sugerida
Cuando la persona borra la carga e intenta confirmar una serie sin carga
Entonces el sistema pide la carga y no registra la serie

#### TST-F6-047 · feliz
Dado una marca de sentadilla en el test con 1RM estimado de 100 kg y sin registros de sentadilla
Cuando abre la sesión con sentadilla
Entonces la carga sugerida es 60 kg, aunque su nivel sea principiante

#### TST-F6-048 · negativo
Dado una persona avanzada con zona lumbar declarada que mantuvo la sentadilla trasera, con una marca de 1RM 140 kg
Cuando abre la sesión con sentadilla trasera por primera vez
Entonces la carga sugerida es la carga mínima del equipo, no 84 kg

#### TST-F6-049 · negativo
Dado una persona principiante sin marcas y sin registros de press banca
Cuando abre la sesión con press banca
Entonces la carga sugerida es la carga mínima del equipo

#### TST-F6-050 · borde
Dado una persona avanzada sin peso corporal cargado, o un ejercicio sin estándar ni punto de partida
Cuando abre la sesión con ese ejercicio por primera vez
Entonces la carga sugerida es la carga mínima del equipo

#### TST-F6-117 · negativo `[SUPUESTO D142]`
Dado un ejercicio por segundos sin registros, con 30 a 45 s en la rutina
Cuando abre la sesión con ese ejercicio
Entonces el tope es 45 s y la explicación es "Primera vez en este ejercicio: sin carga en kg.", sin nombrar el RIR
Y un ejercicio por reps sin carga sigue diciendo que lo ajuste para terminar con 3 o más de RIR

#### TST-F6-074 · feliz
Dado una persona principiante sin marcas, con la barra de Preferencias en 20 kg y sin registros de press militar con barra
Cuando abre la sesión con press militar con barra
Entonces la carga sugerida es 20 kg (la barra sola) y no 1,25 kg

#### TST-F6-075 · borde
Dado la barra de Preferencias en 15 kg, o en 45 lb con la unidad en lb
Cuando se calcula la carga mínima de un ejercicio con barra sin "Peso más liviano" propio
Entonces es 15 kg, o 45 lb (guardado en kg)
Y si la persona fijó 10 kg como "Peso más liviano" en la ficha de ese ejercicio, es 10 kg

#### TST-F6-076 · negativo
Dado un press banca con barra en 22,5 kg, la barra de Preferencias en 20 kg y 60 días sin hacerlo
Cuando se calcula la bajada por pausa (−30 %)
Entonces la carga sugerida es 20 kg y nunca baja de la barra sola

#### TST-F6-197 · feliz
Dado 3 series de 6 con 80 kg y RIR 2, y otro día del mismo ejercicio de 10 a 15 sin registros
Cuando se calcula ese día
Entonces la carga sugerida es 62,5 kg (80 × 38 ÷ 48 = 63,3)
Y al revés, 60 kg × 15 con RIR 2 da 67,5 kg para 3 a 6, contando 15 repeticiones
Y después de 30 días sin hacerlo sale del peso ya bajado un 20 %

#### TST-F6-198 · negativo
Dado un rango nuevo de menos repeticiones que el otro
Cuando hay zona sensible, modo prudente, dolor, semana de descarga o reloj atrasado
Entonces la carga sugerida no pasa del peso del otro rango
Y el dolor en un rango frena la subida en el otro

#### TST-F6-202 · feliz
Dado un principiante de 80 kg que hizo 3 series de 15 flexiones con RIR 2
Cuando llega por primera vez al press con mancuernas
Entonces la carga sugerida es 8 kg y no 2, y la explicación dice que sale de su peso corporal y de esas 15 repeticiones

#### TST-F6-203 · negativo
Dado el mismo principiante sin completar las 15, al límite, con esa sesión de hace 28 días, con dolor, en modo prudente, con una zona sensible o en descarga
Cuando llega por primera vez al press con mancuernas
Entonces la carga sugerida es la mínima del equipo

#### TST-F6-204 · borde
Dado la barra de Preferencias en 15 kg
Cuando se calcula la carga mínima de un ejercicio con barra Z o hexagonal
Entonces es 10 kg o 20 kg, salvo que la persona haya fijado otro "Peso más liviano"

### REQ-F6-15 · Cada sugerencia explica de dónde sale · Must

EL SISTEMA DEBE mostrar junto a cada carga sugerida la regla que la produjo y los datos que usó (ej. "+2,5 kg: 3 series de 10 con RIR 2"), y los mismos datos DEBEN dar siempre la misma sugerencia (P5).

#### TST-F6-040 · feliz
Dado una sugerencia de 82,5 kg por doble progresión
Cuando la persona toca la sugerencia
Entonces ve la regla y las 3 series que la produjeron

#### TST-F6-041 · negativo
Dado el mismo historial cargado dos veces desde cero
Cuando se recalculan todas las sugerencias
Entonces las dos corridas dan resultados idénticos

#### TST-F6-108 · borde
Dado un ejercicio por segundos con 2 sesiones seguidas debajo del mínimo del rango (30 s) y series nuevas sin RIR
Cuando se calcula la próxima sesión
Entonces la explicación de la bajada dice que no llegaron al mínimo del rango (30 s) y no nombra el RIR 0
Y si una de esas sesiones llegó al mínimo con una serie vieja con RIR 0, no baja (D158)

#### TST-F6-205 · borde
Dado un ejercicio sin kg con rango 6 a 10 y 3 series de 15
Cuando la app explica por qué sube el rango
Entonces dice que hizo 3 series de 15, no de 10

### REQ-F6-16 · Datos inválidos y reloj · Must

SI llega a las reglas un dato fuera de los rangos de PAR-40 (por ejemplo, un dato guardado con una versión anterior de la app cuyo rango era más amplio; los archivos importados con datos fuera de rango se rechazan enteros, D27 y REQ-F9-02), ENTONCES EL SISTEMA DEBE ignorarlo para calcular y marcarlo para revisión. SI la fecha del dispositivo es anterior a la última sesión registrada, ENTONCES EL SISTEMA NO DEBE sugerir subidas de carga y DEBE avisar que el reloj parece atrasado.

#### TST-F6-042 · feliz
Dado una serie de 999 kg que ya estaba guardada y quedó fuera del rango vigente de PAR-40
Cuando se calcula la próxima carga
Entonces la serie de 999 kg no se usa y aparece marcada para revisión

#### TST-F6-043 · negativo
Dado una última sesión registrada el 10 de marzo
Cuando el reloj del dispositivo marca 5 de marzo
Entonces no se sugieren subidas
Y se muestra el aviso del reloj

### REQ-F6-18 · Dolor en el pecho · Must

SI la persona marca el pecho como lugar del dolor de una serie, ENTONCES EL SISTEMA DEBE cortar la sesión entera: mostrar qué hacer (parar, reposo y cuándo llamar a emergencias, 107 o 911 en Argentina), no ofrecer alternativa ni más series, y dejar solo terminar la sesión o avisar que se marcó por error. La guía "Dolor y cuándo parar" DEBE tener las señales de alarma en un apartado propio. Para las reglas por zona el pecho vale como "otra zona" (no se sabe qué ejercicio lo evita). La app no diagnostica (P1). `[SUPUESTO D154: los textos y el número los revisa un profesional, PAR-45]`

#### TST-F6-175 · feliz
Dado una serie con dolor 6
Cuando la persona elige "pecho" en "¿Dónde te duele?"
Entonces ve la señal de alarma, sin alternativa, sin series y sin "Descartar"
Y "Terminar sesión" cierra sin preguntar por las series que faltan
Y si la marcó por error, vuelve a la pregunta de la zona

#### TST-F6-176 · negativo
Dado un respaldo con una serie con dolor en el pecho
Cuando la persona lo importa
Entonces entra completo, y ese dolor no cuenta como el de una zona de la ficha

## Listas de las demás zonas (aprobadas en D11, copiadas en PAR-43)

Listas conservadoras, armadas sin un profesional. Los nombres finales se ajustan a la biblioteca en F2. La lumbar ya está aprobada (D7).

| Zona | Carga alta (no se proponen) | Alternativas sugeridas |
|---|---|---|
| Cervical | Press militar de pie con barra, press o jalón tras nuca, encogimientos con barra pesada, sentadilla trasera con barra | Press sentado con respaldo con mancuernas, jalón al pecho, sentadilla goblet, prensa |
| Hombro | Press tras nuca, jalón tras nuca, fondos en paralelas, remo al mentón, press banca con barra, dominadas con lastre | Press con mancuernas agarre neutro, flexiones con agarre neutro, jalón al pecho agarre neutro, remo con apoyo en el pecho |
| Codo, y también muñeca (dos zonas con la misma lista, D113 `[SUPUESTO]`) | Press francés con barra recta, curl con barra recta, fondos en paralelas, sentadilla frontal con barra | Extensión de tríceps en polea con cuerda, curl martillo con mancuernas, press con agarre neutro, sentadilla goblet |
| Cadera | Sentadilla profunda con barra, peso muerto sumo, sentadilla búlgara con carga, prensa con recorrido profundo | Puente de glúteos, prensa con recorrido parcial, abducción en máquina, peso muerto rumano con mancuernas livianas |
| Rodilla | Sentadilla profunda con barra, sentadilla búlgara, estocadas con salto, extensión de cuádriceps pesada, saltos | Prensa con rodilla hasta 90°, sentadilla a cajón, hip thrust, peso muerto rumano |
| Tobillo | Saltos y pliometría, elevación de talones de pie con carga pesada, estocadas caminando con carga | Elevación de talones sentado, prensa, hip thrust, bicicleta fija |

## Decisiones para Mauro

| # | Pregunta | Opciones | Recomendación |
|---|---|---|---|
| D11 | ¿Las listas por zona de arriba? | a) Como están · b) Más estrictas (sumar ejercicios que nombres) · c) Corregir algunas | **Respondida (2026-12-02): a) como están** |
| D12 | ¿Con qué carga vuelve un ejercicio que se desbloquea después de un bloqueo por dolor (REQ-F6-05)? | a) −30 % de la última carga y topes a la mitad por 2 semanas · b) −20 % y topes normales · c) Como si fuera la primera vez (la persona elige con RIR 3 o más) | **Respondida (2026-12-02): a)** |
| D20 | ¿Cómo se sugiere la carga de la primera vez en un ejercicio (REQ-F6-14, PAR-59)? | a) Con marca del test, 60 % del 1RM estimado; sin marca, principiante con la carga mínima del equipo, intermedio 30 % y avanzado 40 % del estándar de PAR-25 × peso corporal (ajustado por PAR-49); con zona sensible en ese ejercicio o modo prudente, la carga mínima · b) Solo con marca del test · c) Como está: la persona elige | **Respondida (2026-12-02): a)**, regla en REQ-F6-14 y PAR-59 |
| D13 | ¿La pausa declarada (vacaciones, enfermedad) también pide regresión de carga al volver (REQ-F6-07)? | a) Sí, cuenta como días sin entrenar · b) No, congela la carga como congela la racha | **Respondida (2026-12-02): a) sí** |

### REQ-F6-17 · Semana de descarga opcional · Should

CUANDO se cumplen las condiciones de PAR-78, EL SISTEMA DEBE ofrecer en el plan una semana de descarga, sin obligarla, y explicar en una frase para qué sirve. EL SISTEMA DEBE permitir empezarla en la semana actual en cualquier momento y cancelarla mientras no haya ninguna sesión de fuerza de esa semana empezada o hecha; después termina sola al cerrar la semana `[SUPUESTO]`, para que una sesión con la mitad de las series no cuente como normal y suba la carga. MIENTRAS la semana actual es de descarga, EL SISTEMA DEBE proponer en cada ejercicio de fuerza la mitad de las series (redondeando hacia arriba) con la misma carga sugerida y el mismo rango de reps, y NO DEBE subir la carga ni el rango. EL SISTEMA DEBE contar cada sesión hecha en descarga como una sesión normal para todas las reglas de carga: la carga base sale de lo que registró, y cuenta para los días sin entrenar (PAR-37), el tope semanal (PAR-33), las bajadas por pausa, mala sesión o desbloqueo y el dolor (PAR-34, PAR-35). Hay solo dos excepciones: una sesión hecha en descarga NO DEBE habilitar una suba de carga ni de rango aunque llegue al tope del rango, y NO DEBE contar como sesión mala (PAR-36). La descarga no hace perder una subida ya ganada (D149, decisión de Mauro, 2026-12-16, "Mantener la subida"): CUANDO la última sesión normal que cuenta de un ejercicio habilitaba una subida (de carga, de rango o del top set, REQ-F6-01 y REQ-F6-02) y le siguen una o más sesiones de descarga de ese ejercicio, EL SISTEMA DEBE dar a la primera sesión normal después de la descarga la subida que le habría tocado sin la descarga, decidida con esa normal y con la carga base de siempre, y la explicación (REQ-F6-15) DEBE decir "Viene de tu última sesión antes de la descarga: la descarga no te hace perder la subida.". Los topes siguen: por sesión (PAR-32), semanal (PAR-33, medido como hoy) y 60 s con variante en segundos. SI en una sesión de descarga de ese ejercicio hubo algo que hoy frena la subida, o hubo un corte por dolor (PAR-34) en cualquier sesión del patrón posterior a la última sesión normal, tenga o no el ejercicio, o el freno por dolor ya regía en esa sesión normal (revisión crítica del PR #339), ENTONCES EL SISTEMA NO DEBE mantenerla y la explicación DEBE decir por qué ("así que no se mantiene la subida de antes de la descarga."): dolor que corta o frena (PAR-34, PAR-35, también un corte en otro ejercicio del mismo patrón en esa sesión; en segundos, dolor de más de 3, punzante o que no se puede leer en cualquier serie de ese ejercicio), el freno por reloj, una serie planificada fuera de rango (PAR-40). CUANDO corresponde una bajada (pausa de PAR-37, dos malas sesiones, desbloqueo, una semana que empezó con una bajada de D28), EL SISTEMA DEBE aplicarla como hoy, y la subida guardada no se aplica. La subida guardada se usa una sola vez: la recibe la primera sesión normal con series de ese ejercicio después de la descarga; si esa sesión no cumple, la siguiente sale de ella, como siempre. Decisión de Mauro (2026-12-16, "Okey a todos"; antes `[SUPUESTO D149]`): la subida tampoco se mantiene si en la descarga quedó una serie planificada sin hacer, una serie sin RIR anotado (salvo en segundos), una serie con RIR 0 o debajo del mínimo del rango, el ejercicio hecho fuera de su puesto del plan, otra carga (la base o la del top set) u otro rango que en la última normal (en segundos, otro tope), si pasaron 14 días o más sin el ejercicio desde la última normal (sin el escalón del patrón de PAR-37) o si la rutina se editó después de la última normal. Decisión de Mauro (2026-12-16, "Okey a los tres"; antes `[SUPUESTO D149]`): el dolor que corta en otro ejercicio del mismo patrón durante la descarga también la hace perder; la primera sesión normal con series de ese ejercicio la gasta aunque no cuente (por ejemplo, solo el calentamiento); una sesión sin series de ese ejercicio no la gasta. `[SUPUESTO D149, lo decide Mauro]` (ante la duda, la opción que sube menos) el top set sale de la numeración de series de la última descarga. Para decidir la bajada por dos malas sesiones seguidas, CUANDO la última sesión del ejercicio es normal, EL SISTEMA DEBE saltear las sesiones hechas en descarga (mala, descarga, mala baja la carga); CUANDO la última es de descarga, EL SISTEMA NO DEBE aplicar la bajada por mala sesión otra vez sobre la carga de esa sesión (D121). CUANDO la persona pide empezar la descarga y ya hay una sesión de fuerza empezada o hecha en la semana, EL SISTEMA DEBE pedir confirmación con un texto que diga que esa semana ya no se va a poder cancelar; sin esa sesión, la empieza con un solo toque (D121). Las zonas siguen igual. La rutina guardada no cambia: la semana siguiente vuelve a las series de la rutina (D120).

#### TST-F6-061 · feliz
Dado una persona con 6 semanas seguidas con fuerza y sin descarga
Cuando abre el plan
Entonces ve la propuesta de semana de descarga, con su explicación plegada a un toque
Y si la empieza, la sesión de hoy muestra 2 series donde la rutina tiene 3 o 4, con la misma carga sugerida

#### TST-F6-062 · negativo
Dado una persona en semana de descarga que hace todas las series al tope del rango
Cuando termina la sesión
Entonces la carga sugerida para la próxima vez no sube, y una sesión floja de esa semana no cuenta como mala
Y la semana siguiente vuelve a las series de la rutina partiendo de la carga que usó en la descarga, también si la bajó a mano (bajarla a mano pierde la subida guardada, D149; Mauro, "Okey a todos")
Y si la última sesión normal antes de la descarga había ganado la subida (todas las series al tope con RIR 2), la semana siguiente la recibe: con 80 kg en 3 × 10 con RIR 2 y la descarga en 2 × 10 con 80 kg, la sugerencia es 82,5 kg y la explicación dice "Viene de tu última sesión antes de la descarga" (D149; antes volvía a 80 kg)
Y si volvía de una pausa y la descarga empezó con la carga bajada (REQ-F6-07), esa bajada se aplica una sola vez: la semana siguiente sigue con esa carga, sin volver a la de antes de la pausa ni bajar otra vez

#### TST-F6-063 · negativo
Dado una persona con 5 semanas seguidas con fuerza, o con una pausa entre medio
Cuando abre el plan
Entonces no ve la propuesta, pero puede empezar la descarga a mano; y si la cancela antes de entrenar, la sesión vuelve a las series de la rutina
Y con una sesión de fuerza ya hecha esa semana no puede cancelarla y la pantalla dice que termina sola al cerrar la semana

#### TST-F6-064 · feliz
Dado una persona con una sesión normal mala, después una sesión de descarga y después otra sesión normal mala en un ejercicio
Cuando abre la sesión siguiente
Entonces la carga sugerida baja por dos malas sesiones (PAR-36), salteando la de descarga
Y si en cambio tuvo dos sesiones normales malas y después una de descarga hecha con la carga ya bajada, la siguiente no baja otra vez: sigue con la carga de la descarga

#### TST-F6-065 · negativo
Dado una persona sin descarga que ya hizo o empezó una sesión de fuerza esta semana
Cuando toca "Empezar esta semana" en la tarjeta de la semana de descarga
Entonces la app le pide confirmar y le dice que esta semana ya no se va a poder cancelar, y si no confirma no se empieza
Y sin ninguna sesión de fuerza en la semana, un solo toque la empieza sin pedir confirmación

LA semana de descarga propuesta o en curso DEBE mostrarse en un solo lugar, el plan, porque cambia lo que la persona hace hoy (la mitad de las series); ahí mismo se empieza o se cancela. "Pausas y descarga" DEBE ofrecer empezarla a mano solo cuando no está propuesta ni en curso, y en los otros dos casos DEBE decir en una línea que se ve en el plan, sin repetir la tarjeta (Mauro, 2026-12-10: "se repite en mi plan y en pausa y descarga… dejalo ahí") `[SUPUESTO: el lugar elegido y la línea los confirma Mauro]`. EL texto que explica qué es la semana de descarga DEBE ir en un contenido plegable que arranca cerrado ("¿Qué es la semana de descarga?"), en el plan y en "Pausas y descarga"; quedan a la vista el estado ("Estás en semana de descarga"), los botones, el motivo por el que no se puede cancelar y la confirmación de que ya no se va a poder cancelar.

#### TST-F6-066 · feliz
Dado una semana de descarga en curso
Cuando la persona abre el plan
Entonces ve "Estás en semana de descarga", "Cancelar la descarga" y el plegable "¿Qué es?" cerrado
Y al abrirlo lee para qué sirve, que cada ejercicio va con la mitad de las series y el mismo peso, y que termina sola al cerrar la semana
Y en "Pausas y descarga" no está esa tarjeta: una línea dice que la descarga de esta semana se ve en el plan

#### TST-F6-067 · negativo
Dado una persona sin descarga propuesta ni en curso
Cuando abre "Pausas y descarga"
Entonces ve "Semana de descarga" con "Empezar esta semana" y la explicación plegada, y en el plan no hay tarjeta de descarga
Y con la descarga propuesta, la tarjeta con el botón está solo en el plan
Y con una sesión de fuerza ya hecha en la descarga, el motivo por el que no se puede cancelar sigue a la vista, fuera del plegable

#### TST-F6-165 · feliz
Dado una sentadilla con 80 kg y rango de 6 a 10 que hizo 3 series de 10 con RIR 2 en una sesión normal, y después una sesión de descarga con 2 series de 8 con 80 kg y RIR 3
Cuando se pide la sugerencia para la primera sesión normal después de la descarga
Entonces es 82,5 kg (la misma que sin la descarga), con base 80 kg y la explicación "82,5 kg: +2,5 kg porque hiciste las 3 series de 10 con RIR 2. Viene de tu última sesión antes de la descarga: la descarga no te hace perder la subida."
Y con dos sesiones de descarga seguidas también es 82,5 kg
Y durante la semana de descarga sigue en 80 kg ("descarga")
Y un ejercicio por reps sin carga (8 a 12, 3 × 12 con RIR 2) sube el tope del rango a 14 después de la descarga

#### TST-F6-166 · feliz
Dado un ejercicio por segundos de 30 a 45 s que llegó a 45 s en las 3 series y una descarga de 2 × 45 s con dolor 2
Cuando se pide la sugerencia para la normal siguiente
Entonces el tope es 50 s y la explicación nombra "de 45 a 50 s" y termina con el texto de la subida guardada
Y con top set (100 kg en 10 con RIR 2 y back-off de 85 kg) y una descarga de un top set de 100 kg y una back-off de 85 kg, la normal siguiente sugiere 87,5 kg en las livianas y 102,5 kg en el top set (serie 1)

#### TST-F6-167 · negativo
Dado la misma sentadilla que ganó la subida a 82,5 kg en la sesión normal
Cuando en la descarga una serie tuvo dolor 4, una fue punzante, un dolor no se puede leer o el calentamiento tuvo dolor 5
Entonces la sugerencia es 80 kg con "80 kg: misma carga: hubo dolor que frena la subida (de 4 o más, punzante o que no se puede leer) en este ejercicio o en su patrón, en la descarga o justo antes, así que no se mantiene la subida de antes de la descarga."
Y un corte por dolor en otro ejercicio del mismo patrón en la sesión de descarga también la hace perder, aunque después haya 2 sesiones del patrón sin dolor; sin ese corte, las mismas sesiones dan 82,5 kg (D149, Mauro: "Okey a los tres")
Y lo mismo si el corte del patrón es en una sesión de la descarga sin la sentadilla, seguida de 2 descargas limpias de la sentadilla, si una serie de la sesión normal tuvo dolor 5 o si hubo un corte en otro ejercicio del patrón justo antes de la normal: 80 kg con el mismo texto
Y por segundos, dolor 4 en la descarga deja el tope y la cota en 45 s

#### TST-F6-168 · negativo
Dado la misma sentadilla que ganó la subida
Cuando la descarga tiene una serie planificada fuera de rango, una serie planificada sin hacer, una serie sin RIR, una serie con RIR 0 u otra carga (75 kg) (D149; Mauro, "Okey a todos")
Entonces no sube (80 kg, o 75 kg con la descarga en 75) y la explicación dice el motivo y "así que no se mantiene la subida de antes de la descarga."
Y con la descarga anterior a la última serie de la normal (reloj) queda en 80 kg y pide revisar el reloj
Y con 16 días sin el ejercicio después de la descarga baja por pausa (PAR-37); con un desbloqueo después de la descarga baja por desbloqueo; con un desbloqueo entre la normal y la descarga, o con 16 días entre la normal y la descarga, queda en 80 kg con "correspondió una bajada"
Y con la carga mínima (20 kg) y una pausa, la bajada manda aunque no baje nada (20 kg, sin el texto de la subida guardada)
Y con la rutina editada después de la normal queda en 80 kg con "editaste la rutina" (D149; Mauro, "Okey a todos")

#### TST-F6-169 · borde
Dado la sentadilla con la subida mantenida después de la descarga (82,5 kg)
Cuando la primera normal después de la descarga hace 3 × 9 con 82,5 kg
Entonces la siguiente sigue en 82,5 kg ("misma-carga") sin el texto de la subida guardada: no se arrastra
Y si esa normal hace 3 × 10 con RIR 2, la siguiente es 85 kg como siempre
Y si la primera normal solo tiene el calentamiento del ejercicio, la subida se gasta: 80 kg con "era para la primera sesión normal con este ejercicio, y esa ya pasó." (D149, Mauro: "Okey a los tres")
Y por segundos, 45 → descarga → la normal con 50 s llega a 48 s: la siguiente queda en 50 s y la cota de esa sesión es 50 s

#### TST-F6-170 · borde
Dado un ejercicio por segundos con la normal en 45 s y una descarga después
Cuando se calcula la garantía única
Entonces con la normal al tope y la descarga en 40 s (mismo objetivo de 45) la cota es 45 + 5 = 50 s
Y con la normal en 44 s, con la descarga con otro objetivo (40 s), con una serie punzante o con una serie planificada sin hacer, la cota es + 0 s y la sugerencia no sube
Y con el tope en 60 s no pasa de 60 s y sugiere la variante
Y la sesión en curso después de la descarga tiene como cota su propio objetivo (50 s), sin otro camino para subir

#### TST-F6-171 · borde
Dado 2000 historiales al azar (kg, reps y segundos) de una sesión normal seguida de 1 o 2 de descarga, con dolor, RIR sin anotar, otra carga y series sin hacer al azar, sin pausas
Cuando se compara la sugerencia con las descargas y sin ellas
Entonces si la normal habilitaba la subida y cada descarga sirve (calculado aparte por el oráculo), la sugerencia y la regla son las mismas que sin las descargas y la explicación suma el texto de la subida guardada
Y si no, no sube más que la última descarga ni muestra ese texto
Y nunca sube más que sin las descargas, y la subida mantenida aparece más de 200 veces

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Un salto de equipo grande en cargas chicas (mancuernas) supera el 5 %. | REQ-F6-02: sube reps, no carga; con todas las series en 15 reps, el menor salto solo si no pasa del 10 % (D108). |
| Lastima | La persona ignora las sugerencias y carga a mano. | Aviso y confirmación (REQ-F6-03); las sugerencias siguientes respetan el tope. No se le impide registrar lo que hizo (P3, P5). |
| Lastima | Vuelve después de una pausa con la carga de antes. | REQ-F6-07. |
| Lastima | Dolor que la persona no registra. | No se puede detectar; el chequeo diario (REQ-F6-10) lo pregunta activamente. |
| Lastima | Una lista de zona incompleta. | D11 y la revisión profesional antes del lanzamiento público (PAR-45). |
| Pierde datos | Un dato fuera de rango contamina la progresión. | REQ-F6-16. |
| Filtra datos | El dolor por zona es dato de salud. | Queda en el dispositivo (P2, REQ-F1-09). |

## Casos de uso indebido

- Registrar RIR 2 o más siempre, aunque no sea cierto, para subir más rápido: los topes por sesión y por semana siguen (REQ-F6-13).
- Desbloquear un ejercicio bloqueado sin consultar a nadie: se permite con confirmación (es su cuerpo), con −30 % y topes a la mitad por 14 días (D12).
- Sacar la zona sensible para que vuelvan los ejercicios: se permite con confirmación (REQ-F1-07).
- Atrasar el reloj para forzar subidas: REQ-F6-16 no sube cargas.

## Fuera de alcance de F6

- PAR-41, PAR-42 y PAR-49 (rangos y ajuste por sexo): solo cambian puntajes, se especifican en F7.
- PAR-45 (condición para el lanzamiento público): es una decisión de Mauro, no un comportamiento de la app.
- Diagnóstico, indicación de tratamiento o ejercicios de rehabilitación.
- Ajustar cargas con IA o con datos de otras personas.
- Validación de entradas en el registro de series (F5); F6 solo se protege de datos inválidos que lleguen.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí, en parte | Datos importados inválidos: TST-F6-042. Las reglas son puras: dos pestañas, cierre a mitad y migración se cubren en F5 y F9. |
| Tiempo | Sí | Bordes de días y 04:00: TST-F6-020, 021. Reloj atrasado: TST-F6-043. Semanas sin entrenar: REQ-F6-07. |
| Reglas | Sí | Bordes de topes: TST-F6-005, 006, 027. Invariante: TST-F6-036. Entradas inválidas: TST-F6-042. |
| Seguridad física | Sí | Dolor: REQ-F6-04, 05, 10. Lesión declarada: REQ-F6-08, 09. Pausa: REQ-F6-07. |
| UI | Sí, en parte | La explicación de cada sugerencia (REQ-F6-15) sigue PAR-63 a PAR-65 por la DoD. Doble tap en el registro: F5. |
| Rendimiento | Sí | Calcular sugerencias con 1 año de datos entra en PAR-67 (< 1 s); se prueba en el diseño. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: porcentajes, días, escalas, 10.000 historiales.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.3.3 (el +2 reps de REQ-F6-02 y la prioridad de REQ-F6-12 son supuestos nuevos, marcados).
- [x] D11: aprobada, PAR-43 en el alcance 0.4.0.
- [x] D12 y D13: respondidas.
