---
version: 0.51.0
---

# F5 · Registro de sesión (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.4.0 (F5, P3, P6, PAR-02, PAR-07, PAR-11, PAR-34, PAR-40, PAR-55, PAR-61, PAR-66, PAR-67). Las sugerencias de carga y las reacciones al dolor son de F6; la XP, de F7.

Changelog: 0.51.0 (2026-12-23) REQ-F5-24: los discos se cuentan con la barra del ejercicio (D162, TST-F5-158). 0.50.0 (2026-12-23) REQ-F5-23: solo con barra y para todos los niveles (D159). 0.49.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F5-29 (cronómetro) y REQ-F5-30 (retomar lo que había en pantalla), nuevos (TST-F5-154 a 157). 0.48.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F5-28 nuevo, "Hoy me siento mal" antes de la primera serie (TST-F5-152 y 153). 0.47.0 (2026-12-22) D154: REQ-F5-22, minutos en el acondicionamiento y pasos en los paseos (TST-F5-151). 0.46.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F5-04, la sesión olvidada se cierra al abrir la app en cualquier pantalla (TST-F5-147 y 148); REQ-F5-07, la movilidad se entera al perder la sesión (TST-F5-149); REQ-F5-16, el foco después de "Hecha" (TST-F5-150). 0.45.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F5-04, una sesión empezada con el reloj adelantado se puede terminar y se cierra sola (TST-F5-145 y 146); antes quedaba trabada hasta que llegara ese día. El caso de TST-F5-008 que esperaba el rechazo pasa a TST-F5-145. 0.44.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F5-08, corregir y borrar series, borrar una sesión y descartar la que está en curso ahora tienen pantalla (antes solo existían en los datos): TST-F5-140, 141, 143 y 144 nuevos. REQ-F5-09, "Terminar sesión" pregunta si quedan series sin hacer (TST-F5-142). 0.43.0 (2026-12-17) Mauro: "Sesion de hoy : x no esta al lado derecho como habiamos hablado. Y los ejercicios que haces en la sesion debian ser un desplegable, ahora se ven todos otra vez": en REQ-F5-26 la lista de la sesión de hoy (la previa) va plegada bajo "Ver la sesión" y con "series × repeticiones" en una ficha a la derecha, como la tarjeta del plan (TST-F5-139). 0.42.1 (2026-12-16) D142, decisión de Mauro ("Dejarla así", issue #333): en REQ-F5-01 el objetivo de la tarjeta de los ejercicios por segundos sigue diciendo "sin dolor" ("Objetivo de hoy: llegar a 45 s en cada serie, sin dolor."), aunque desde "Hasta 3" un dolor de 1 a 3 sin punzante no frena la subida, porque apuntar a no sentir dolor es el mensaje más prudente. TST-F5-132 conserva `[SUPUESTO D142]` porque también prueba el tope vigente guardado con el plan, que sigue como supuesto. Sin cambios de código ni de PAR. 0.42.0 (2026-12-16) Auditoría pedida por Mauro, hallazgo A6 (TASK-D2-09, lote 162): REQ-F5-13, cuando una escritura de la sesión falla porque el dispositivo se quedó sin espacio, el aviso lo dice en palabras (qué no se guardó, por qué y qué hacer: liberar espacio, volver a intentar y exportar un respaldo desde "Mis datos"), también al empezar, al tildar y al terminar la sesión de fuerza o de movilidad; con otra causa el aviso sigue siendo el general. Antes el aviso era el general aunque faltara espacio, sin la sugerencia de exportar que pedía el REQ. TST-F5-136 a 138 nuevos. `[SUPUESTO]` los textos los revisa Mauro. 0.41.0 (2026-12-15) D142, sexta revisión del PR #234: REQ-F5-01, `[SUPUESTO D142]` con una sesión de fuerza de hoy (en curso o terminada), el detalle del día en el plan muestra en los ejercicios por segundos el objetivo de esa sesión (su foto y los objetivos guardados de las alternativas), no el de la sesión siguiente. TST-F5-135 nuevo. 0.40.0 (2026-12-15) D142, quinta revisión crítica del PR #234: REQ-F5-01, `[SUPUESTO D142]` el detalle del día en el plan ("Ver la sesión") también muestra en los ejercicios por segundos el rango con el tope vigente, como la previa y la tarjeta. TST-F5-134 nuevo. 0.39.0 (2026-12-13) D142, cuarta revisión crítica del PR #234: REQ-F5-01, `[SUPUESTO D142]` con un ejercicio por segundos la previa de la sesión muestra el mismo rango que la tarjeta (el que se guarda con el plan al empezar, con el tope vigente), no el de la rutina. TST-F5-133 nuevo. 0.38.0 (2026-12-13) D142, segunda revisión crítica del PR #234: REQ-F5-01, `[SUPUESTO D142]` en los ejercicios por segundos la tarjeta muestra el objetivo de la sesión (el tope vigente de REQ-F6-02) sin precargarlo; la primera serie sigue vacía. TST-F5-132 nuevo. 0.37.1 (2026-12-13) merge de main (#233): la nota de TST-F5-111 nombra TST-F6-109 (antes TST-F6-100, renumerado porque main ya lo usa). 0.37.0 (2026-12-13) Decisión de Mauro (2026-12-13, tarjeta "Primera serie vacía"), sobre el hallazgo de la revisión del PR #234 de que la primera serie por segundos venía con los segundos en el tope del rango y el dolor en 0, y "Hecha" sin hacer nada alcanzaba para subir el tope sesión tras sesión hasta 60 s: REQ-F5-01, en los ejercicios por segundos los segundos de la primera serie de trabajo de cada ejercicio en la sesión arrancan vacíos (también en una alternativa por dolor) y las siguientes repiten los de la serie anterior de ese ejercicio, nunca el tope; REQ-F5-02, sin segundos escritos la serie no se guarda, con el aviso y el foco del RIR vacío. TST-F5-111 reescrito (antes la primera se guardaba con 1 toque), TST-F5-126 ampliado y TST-F5-128 a 131 nuevos. Reps y kg sin cambios. 0.36.0 (2026-12-12) D142 (Mauro: "en los ejercicios por segundos no se pide RIR"): REQ-F5-01, en los ejercicios por segundos la serie no tiene campo de RIR y se confirma en 1 toque si se repiten los segundos; REQ-F5-17, la explicación del RIR va solo donde se pide; TST-F5-111 reescrito (antes pedía el RIR también en segundos) y TST-F5-125 a 127 (reps y kg siguen pidiéndolo; una serie vieja en segundos con RIR se muestra como estaba). 0.35.0 (2026-12-12) Revisión crítica del lote 156 (dos verificadores rechazaron): REQ-F5-27 suma la elevación de puntas con banda sentado (EJ-168, sus pasos dicen "cambiá de lado"): 35 ejercicios; el criterio "alterna las piernas avanzando" pasa a "las estocadas que alternan al avanzar"; la copia de los datos guarda solo la izquierda y la derecha y limpia los lados de un ejercicio que no es unilateral (el archivo entra igual); la lista de series hechas muestra lados solo en un ejercicio unilateral; "Mismas reps en los dos lados" deja el menor de los lados válidos, o las reps vacías si no hay ninguno. TST-F5-114, 115, 119, 120 y 121 ampliados; TST-F5-122 nuevo (la lista contra los pasos de cada ficha). 0.34.0 (2026-12-12) D140 (Mauro, auditoría: marcar como unilaterales los ejercicios a una pierna o un brazo, "por lado" junto a reps y carga, y anotar cada lado como paso opcional; con lados distintos la regla de subida cuenta el peor): definición de Serie (reps de cada lado, opcional); REQ-F5-27 nuevo, con TST-F5-112 a 121. Sin lados anotados todo queda como antes y las reps valen para cada lado; las series viejas no cambian. `[SUPUESTO]` la lista de ejercicios y los textos los revisa Mauro en el PR. 0.33.0 (2026-12-12) Mauro (2026-12-12, tarjeta "Vacío en la primera serie": "El primer RIR de cada ejercicio lo elegís vos; las siguientes repiten el que pusiste"), sobre el hallazgo de la auditoría de que el RIR por defecto (2) habilitaba subas de carga con un dato que la persona nunca dio: definición de Serie; REQ-F5-01, la primera serie de trabajo de cada ejercicio de la sesión arranca sin RIR (también la de una alternativa por dolor) y las siguientes repiten el RIR elegido en la serie anterior de ese ejercicio en esa sesión; el RIR se elige con 1 toque entre 0 y 5 y en la primera serie PAR-66 suma ese toque; REQ-F5-02, sin RIR elegido la serie no se guarda y el RIR queda marcado con el error; REQ-F5-22, el RIR va como una fila de seis números a todo el ancho. TST-F5-106 a 111 nuevos; TST-F5-001, 003, 004 y 059 reescritos (asumían el RIR precargado). El motor de progresión, los topes, el RIR exigido y el modo segundos no cambian. 0.32.0 (2026-12-12) Pedido de Mauro (2026-12-12, auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"), puntos 4 y 5 de la auditoría de rendimiento: REQ-F5-03, una serie sin dolor de 4 o más, sin punzante y sin pasar el tope semanal se muestra hecha y arranca el descanso al toque, sin esperar a que termine de guardarse; con dolor, punzante o sobre el tope se sigue esperando lo guardado, porque de eso salen el corte, el bloqueo y la alternativa (TST-F5-100 y 101). REQ-F5-13, si esa escritura falla la serie vuelve a figurar sin guardar con sus valores (TST-F5-102). REQ-F5-05 suma TST-F5-103: los toques seguidos sobre "Hecha" no registran la serie siguiente. REQ-F5-09 suma TST-F5-104: terminar lee el historial entero una sola vez y la XP del resumen es la misma. REQ-F5-15 suma TST-F5-105: guardar una serie lee solo lo que la regla del dolor necesita, con la misma reacción. `[SUPUESTO]` lo revisa Mauro en el PR. 0.31.0 (2026-12-12) Pedido de Mauro (2026-12-12, auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"): REQ-F5-12, el descanso pasa de una ventana que tapaba la serie siguiente y se llevaba el foco a una barra fija al pie, encima de la navegación: la serie siguiente se ve, se cambia y se confirma con la cuenta corriendo, y al llegar a cero la barra avisa y se va sola a los 4 s (sin el toque de más en "Saltear descanso"); mientras la sesión de fuerza o de movilidad está abierta y a la vista, la pantalla no se apaga; y un descanso en curso se retoma con lo que falte si el sistema vuelve a cargar la página (TST-F5-094 a 099). Los TST-F5-025, 026, 040, 041 y 065 siguen con el mismo sentido; solo sus pruebas de código dejan de buscar la ventana "Descanso" y buscan la barra. `[SUPUESTO]` lo revisa Mauro en el PR. 0.30.0 (2026-12-11) D138 (Mauro (2026-12-11, con captura de la serie de curl con barra): "Aca se debe aclarar el peso y si cuenta la barra o solo los discos/ el peso de una mancuerna sola o las dos juntas. Esos avisos que esten visualmente optimizados, que no sean solo texto"): REQ-F5-22, junto a la carga una etiqueta con ícono dice qué peso se anota (TST-F5-092 y 093; TST-F5-083 y 084 siguen). 0.29.0 (2026-12-11) Mauro (2026-12-11, con capturas): "'Hechos x de y' en texto gris esta de mas en esa pantalla" y, del resumen, "se repite dos veces que hice 8 de 8. Optimizalas y dejalas bonitas": REQ-F5-11, la sesión de movilidad ya no muestra "Hechos: N de M" (el avance lo dan la barra y "Ejercicio N de M", TST-F5-089); REQ-F5-09, el resumen dice la cuenta una sola vez y el estado va sin números (TST-F5-058 ajustado: la cifra grande ya no es decorativa; TST-F5-090), y una sesión de movilidad suma su XP en el cierre (arreglo: daba "+0 XP", TST-F5-091). `[SUPUESTO]` lo revisa Mauro en el PR. 0.28.0 (2026-12-10) Mauro (2026-12-10, con captura de la pantalla "Hechos: 8 de 8 · Listo: hiciste todo el ejercicios · Terminar"): "Esta pantalla esta de más. Que el boton de terminar este en la card del ultimo ejercicio por hacer en movilidad y postura": REQ-F5-11, en el último ejercicio pendiente "Terminar" reemplaza a "Listo" y cierra la sesión sin pantalla intermedia (TST-F5-087 y 088). 0.27.0 (2026-12-10) Mauro: "En los ejercicios de movilidad hay un desplegable 'ver todos los ejercicios', está de más. Hay que sacarlo": REQ-F5-11, la sesión de movilidad ya no muestra la lista completa (TST-F5-085 y 086). 0.26.0 (2026-12-10) Mauro, revisión de pantallas ("si me parece molesto. Revisá como optimizarlo sin cambiar de lugar el boton"): TST-F5-068 reescrito, la escala de dolor se abre debajo de la fila y "Hecha" no cambia de lugar. 0.25.0 (2026-12-10) D134, Mauro (2026-12-10) "Los desplegados siempre empiezan cerrados": REQ-F5-21 y TST-F5-066, la explicación arranca plegada también en las pruebas de la evaluación, con "Cuándo parar" a la vista. 0.24.0 (2026-12-10) D133: REQ-F5-22, la carga de los ejercicios con dos mancuernas dice "por mancuerna" (TST-F5-083 y 084). 0.23.0 (2026-12-09) D130, Mauro (2026-12-09): "'vuelta a la calma' tiene que tener un nombre acorde a lo que significa el post entreno" y el cierre de postura "debería ser algo más específico a lo que buscan los ejercicios": la vuelta a la calma pasa a llamarse "Estiramientos" y el cierre de postura, "Refuerzo de postura" `[SUPUESTO: los dos nombres los confirma Mauro]`; solo cambia el nombre. Y (Mauro: "la postura tiene que venir después del post entreno"): REQ-F5-25 y REQ-F5-21, los estiramientos y el refuerzo de postura van cada uno en su etapa, en ese orden; TST-F5-074 reescrito por eso (lo revisa Mauro en el PR) y TST-F5-081 y 082 nuevos. Se saca de REQ-F5-21 un supuesto viejo que ya no valía desde el lote 86. 0.22.0 (2026-12-09) D128: REQ-F5-25, la vuelta a la calma sigue las zonas de los ejercicios de la sesión (TST-F5-080). 0.21.0 (2026-12-09) Mauro ("La idea es que se vea solo calentamiento, solo ejercicios, solo post entrenamiento"): REQ-F5-21, la sesión de fuerza muestra una etapa por vez, el calentamiento es la primera y los bloques opcionales no listan los ejercicios que vienen ("esa lista sobra") (TST-F5-078 y 079). 0.20.0 (2026-12-08) Mauro (auditoría de pantallas, punto 9): REQ-F5-26, entrar directo a la sesión desde el plan sin la lista repetida, con un permiso de 1 solo uso (TST-F5-075 a 077). 0.19.0 (2026-12-08) D124 (Mauro, tarjeta): el resumen de cierre muestra la XP de la sesión (REQ-F7-16); TST-F5-058 reescrito por esa decisión. 0.18.0 (2026-12-08) Respuesta de Mauro al PR #117: REQ-F5-12 avisa con vibración y solo sin vibración con dos pitidos; REQ-F5-25, vuelta a la calma después de la fuerza (TST-F5-072 a 074, PAR-79 `[SUPUESTO]`). 0.17.0 (2026-12-08) D122: REQ-F5-24, qué discos poner en un ejercicio con barra (TST-F5-069 a 071); solo muestra. 0.16.0 (2026-12-08) Pedido de Mauro sobre la pantalla de la sesión: REQ-F5-12 recuerda el aviso del descanso y avisa con sonido donde no hay vibración (TST-F5-065); REQ-F5-21 deja plegada la explicación durante la rutina y ofrece el cierre de postura al terminar la fuerza (TST-F5-066 y 067); REQ-F5-22 pone el dolor al lado de "Hecha" (TST-F5-068). Tras la revisión crítica, con la escala abierta "Hecha" baja debajo de los números, para que el orden en pantalla sea el del teclado. Solo presentación y aviso: reglas, dolor y guardado no cambian. 0.15.0 (2026-12-07) D109: REQ-F5-23, series de aproximación propuestas antes de la primera serie de trabajo, sin registrarse (TST-F5-061 a 064). 0.14.0 (2026-12-07) Reforma 2 de la propuesta de interfaz: REQ-F5-22, la serie en foco con el valor principal en grande (TST-F5-059 y 060); solo presentación. 0.13.0 (2026-12-07) Reforma 5 de la propuesta de interfaz (Mauro: "Hacé lo que veas conveniente"): el resumen de cierre abre con la cuenta de la sesión en grande, sin XP para respetar D60 (REQ-F5-09, TST-F5-057 y 058). 0.12.0 (2026-12-07) D102: el calentamiento y el cierre de postura son opcionales y se hacen como la movilidad, y todo ejercicio de la sesión muestra su imagen y explicación (REQ-F5-21, TST-F5-053 a 056). 0.11.0 (2026-12-07) D87: la app busca una versión nueva al volver a abrirse y cada tanto (REQ-F5-20, TST-F5-051 y 052). 0.10.0 (2026-12-07) D86: la sesión de movilidad se hace de a un ejercicio, con 'Listo' y 'Pasar' (REQ-F5-11, TST-F5-049 y 050). 0.9.0 (2026-12-07) D84: el resumen de cierre es una ventana emergente (REQ-F5-09, TST-F5-048). 0.8.0 (2026-12-07) D82: resumen de cierre con barra de progreso, tarjetas y salida a Evolución (REQ-F5-09, TST-F5-046 y 047). 0.7.0 (2026-12-07) Pedido de Mauro en la prueba: el resumen del RIR tiene que verse como algo que se abre, con una flecha hacia abajo (REQ-F5-17, TST-F5-045). 0.6.0 (2026-12-07) D73 [AUTO]: REQ-F5-16 suma TST-F5-042 a 044 (el foco no sale del aviso de carga sobre el tope semanal y vuelve al cerrarlo; el botón se anuncia ocupado mientras guarda). 0.5.0 (2026-12-03) D60: REQ-F5-18 Sesión de a un ejercicio (TST-F5-037 a 039) y REQ-F5-19 Pausar el descanso (TST-F5-040 y 041). 0.4.0 (2026-12-03) Prueba de Mauro: REQ-F5-17 (explicar qué es el RIR junto al campo). 0.3.0 (2026-12-02) D32 respondida por Mauro (a): REQ-F5-08 y TST-F5-017 (también resta la misión que dependía de la sesión). 0.2.0 (2026-12-02) D19: borrar recalcula la XP del día (REQ-F5-08). 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona en el gimnasio, quiero registrar una serie en 3 toques, para no cortar el entrenamiento.
- Como persona sin señal en el sótano del gimnasio, quiero que todo funcione igual.
- Como persona a la que se le cerró la app a mitad de sesión, quiero volver y encontrar todo lo que hice.

## Definiciones

- **Serie:** carga (kg, guardada en kg aunque se muestre en lb, REQ-F1-08), reps o segundos, RIR y dolor (0 a 10 y "punzante" sí o no). Dolor arranca en 0 ("sin dolor"). En los ejercicios por segundos no hay RIR (D142): la serie se guarda sin RIR; las series viejas por segundos que lo tienen guardado lo conservan. El RIR arranca vacío en la primera serie de trabajo de cada ejercicio de la sesión (también en la de una alternativa por dolor, que cuenta como ejercicio nuevo), sin tomar el de una sesión anterior; en las series siguientes de ese ejercicio arranca en el que la persona eligió en la serie anterior de esa sesión.
- **Ejercicio a un lado (unilateral):** el que, según sus pasos, trabaja una pierna, un brazo o un lado por vez y después el otro, más las estocadas que alternan al avanzar (D140). Sus reps y su carga se leen **por lado**. La serie puede guardar además las reps de cada lado (izquierda y derecha, de 1 a 100); entonces sus reps son las del lado con menos. Sin ese dato, las reps valen para cada lado.
- **Sesión en curso:** abierta y sin terminar. Hay como máximo una por dispositivo.
- **Fecha de la sesión:** el día (PAR-55) en que empezó.
- Ejercicios por tiempo (plancha, plancha lateral): se registran en segundos (0 a 600) y la doble progresión de REQ-F6-01 usa segundos en vez de reps, sin carga `[SUPUESTO]`. No se pide RIR: para subir alcanza con llegar al tope de segundos sin dolor (D142, REQ-F6-02).

## Requisitos

### REQ-F5-01 · Registrar una serie rápido · Must

EL SISTEMA DEBE precargar cada serie con la carga sugerida (F6) o la de la serie anterior y las reps del rango; desde la segunda serie de trabajo de cada ejercicio en la sesión, también el RIR que la persona eligió en la serie anterior de ese ejercicio. EL SISTEMA NO DEBE precargar el RIR de la primera serie de trabajo de cada ejercicio de la sesión, ni con un valor por defecto ni con el de una sesión anterior: lo elige la persona (una alternativa por dolor cuenta como ejercicio nuevo). DEBE permitir confirmar una serie en 3 toques o menos si se repite la carga, las reps y el RIR de la serie anterior (PAR-66); en la primera serie de cada ejercicio se suma 1 toque, el de elegir el RIR. Cambiar la carga o las reps DEBE llevar 2 toques o menos por valor con botones de más y menos, además del teclado; el RIR se elige con 1 toque sobre su número, de 0 a 5. En los ejercicios por segundos (D142) EL SISTEMA NO DEBE mostrar ni pedir el RIR, y la serie se guarda sin RIR; una serie vieja por segundos que tiene RIR guardado se sigue mostrando con su RIR y no se cambia. Con reps o carga en kg el RIR se pide igual que antes. **Decisión de Mauro (2026-12-13, tarjeta "Primera serie vacía"):** en los ejercicios por segundos EL SISTEMA NO DEBE precargar los segundos de la primera serie de trabajo de cada ejercicio en la sesión, ni con el tope del rango ni con un valor de una sesión anterior: lo escribe la persona (una alternativa por dolor cuenta como ejercicio nuevo). Desde la segunda serie EL SISTEMA DEBE precargar los segundos anotados en la serie anterior de ese ejercicio en la sesión, nunca el tope, y la serie se confirma en 1 toque si se repiten; la primera suma el paso de escribir los segundos. Una serie que vuelve sin guardar (REQ-F5-13) conserva lo que la persona escribió. `[SUPUESTO D142, lo decide Mauro]` En los ejercicios por segundos EL SISTEMA DEBE mostrar en la tarjeta del ejercicio el objetivo de la sesión, el tope vigente de REQ-F6-02 ("Objetivo de hoy: llegar a 50 s en cada serie, sin dolor."; con una sola serie, sin "en cada serie"), sin precargarlo en ningún campo: la primera serie sigue vacía. Decisión de Mauro (2026-12-16, "Dejarla así", issue #333): el objetivo sigue diciendo "sin dolor" aunque desde "Hasta 3" (REQ-F6-02) un dolor de 1 a 3 sin punzante no frena la subida, porque apuntar a no sentir dolor es el mensaje más prudente; es el objetivo de la sesión, no la regla de subida, y va a la revisión profesional (PAR-45). La previa de la sesión (antes de "Empezar") DEBE mostrar en esos ejercicios el mismo rango que el título de la tarjeta, el que se guarda con el plan de la sesión, no el de la rutina; lo mismo el detalle del día en el plan ("Ver la sesión") `[SUPUESTO D142]`. Con una sesión de fuerza de hoy, en curso o terminada, el detalle del día muestra el objetivo de esa sesión (el de su foto, o el guardado de una alternativa, el menor), no el de la sesión siguiente `[SUPUESTO D142]`.

#### TST-F5-001 · feliz
Dado la serie 1 de press banca registrada con 60 kg × 8, RIR 2, sin dolor
Cuando la persona registra la serie 2 igual
Entonces la serie 2 arranca con el RIR 2 que eligió en la serie 1
Y la confirma en 3 toques o menos

_Reescrito en 0.33.0 (TASK-F5-23): suma que el RIR de la serie 2 es el elegido en la serie 1._

#### TST-F5-002 · negativo
Dado la misma serie 2
Cuando la persona cambia las reps a 7 con el botón de menos y confirma
Entonces queda guardada con 7 reps y los demás valores precargados

#### TST-F5-106 · feliz
Dado un press banca cuya última serie de una sesión anterior se registró con RIR 3
Cuando la persona abre la primera serie del press banca en la sesión de hoy
Entonces el RIR arranca sin ningún número elegido, ni el 3 de la sesión anterior ni un 2 por defecto
Y con 1 toque elige el 1 y con 1 toque en "Hecha" la serie queda guardada con RIR 1

#### TST-F5-107 · negativo
Dado la primera serie del press banca con la carga y las reps precargadas y el RIR sin elegir
Cuando la persona toca "Hecha" sin elegir el RIR
Entonces la serie no se guarda
Y el RIR queda marcado con el error (borde de error y el texto "Falta el RIR" ligado al campo para el lector de pantalla)
Y el foco pasa al RIR

#### TST-F5-108 · feliz
Dado la serie 1 del press banca guardada en esta sesión con RIR 1
Cuando la persona abre la serie 2, y también cuando recarga la pantalla a mitad de la sesión y vuelve a la serie que sigue
Entonces el RIR arranca en 1, el de la última serie guardada de ese ejercicio en esta sesión
Y la confirma tal cual con 1 toque en "Hecha"

#### TST-F5-109 · negativo
Dado un ejercicio cortado por dolor con su serie guardada con RIR 2
Cuando la persona elige "Hacer esta alternativa"
Entonces la primera serie de la alternativa arranca sin RIR elegido
Y "Hecha" sin elegirlo no guarda la serie

#### TST-F5-110 · negativo
Dado un press banca con 3 series planificadas de 6 a 10 y la sugerencia precargada en 10 reps
Cuando la persona toca "Hecha" en cada serie sin tocar nunca el RIR
Entonces ninguna serie queda guardada
Y la sugerencia de carga de la próxima sesión es la misma que la de hoy, sin suba

#### TST-F5-111 · feliz
Dado una plancha, que se registra en segundos
Cuando la persona abre su primera serie y después la segunda
Entonces ninguna muestra el campo del RIR ni "¿Qué es el RIR?"
Y la primera arranca sin segundos y, con 30 escritos, se guarda con 1 toque en "Hecha", sin RIR
Y la lista la muestra como "Serie 1: 30 s · dolor 0"
Y la segunda también se guarda sin RIR

_Reescrito en 0.35.0 (TASK-D3-18, D142): antes la primera serie en segundos arrancaba sin RIR y lo pedía igual que con carga. Reescrito en 0.37.0 (decisión de Mauro del 2026-12-13): antes la primera se guardaba con 1 toque en los segundos del tope._

#### TST-F5-125 · negativo
Dado un press banca por kg y unas flexiones por reps, en su primera serie
Cuando la persona toca "Hecha" sin elegir el RIR
Entonces la serie no se guarda y el RIR marca "Falta el RIR", igual que antes de D142

#### TST-F5-126 · borde
Dado cualquier combinación de carga, reps, RIR y dolor escrita en una serie por kg o por reps, en kg o en lb
Cuando se valida la serie
Entonces el resultado es el mismo que antes de D142
Y en una serie por segundos lo escrito en el RIR no cuenta: se guarda sin RIR, y 601 s se rechaza
Y en una serie por segundos sin segundos escritos el aviso es "Faltan los segundos: escribí de 0 a 600."

#### TST-F5-127 · borde
Dado una sesión en curso con una serie por segundos guardada antes de D142 con RIR 2
Cuando la persona vuelve a la sesión
Entonces la lista la muestra como "Serie 1: 25 s · RIR 2 · dolor 0"
Y la serie guardada no cambia
Y la serie siguiente arranca en 25 s, sin campo de RIR

#### TST-F5-128 · negativo
Dado la primera serie de una plancha (de 20 a 30 s) en la sesión
Cuando la persona la abre y toca "Hecha" sin escribir los segundos
Entonces el campo de segundos arranca vacío, no en 30
Y la serie no se guarda
Y el campo queda marcado con el error ("Faltan los segundos: escribí de 0 a 600." ligado al campo para el lector de pantalla) y el foco pasa a él
Y con 40 escritos el aviso se va y "Hecha" la guarda con 40 s

#### TST-F5-129 · feliz
Dado la serie 1 de una plancha (de 20 a 30 s) guardada en esta sesión con 22 s
Cuando la persona abre la serie 2, y también cuando recarga la pantalla a mitad de la sesión
Entonces la serie 2 arranca en 22 s, no en el tope de 30 s
Y la confirma tal cual con 1 toque en "Hecha"

#### TST-F5-130 · negativo
Dado una plancha con 3 series planificadas en su primera serie de la sesión
Cuando la persona toca "Hecha" una y otra vez sin escribir nada
Entonces ninguna serie queda guardada ni se intenta guardar, y la serie sigue siendo la 1
Y la sesión no deja ninguna serie al tope que haga subir el tope de la próxima (antes, 3 series en el tope sin dolor lo subían: TST-F6-109)

#### TST-F5-131 · borde
Dado una plancha cortada por dolor con su serie guardada en 30 s, o una primera serie por segundos con 27 s escritos que no se pudo guardar (también con dolor 5)
Cuando la persona elige "Hacer esta alternativa", o vuelve a la serie que no se guardó
Entonces la primera serie de la alternativa arranca sin segundos y "Hecha" sin escribirlos no la guarda
Y la que no se guardó conserva los 27 s escritos y el reintento guarda 27 s

#### TST-F5-132 · feliz `[SUPUESTO D142]`
Dado un ejercicio propio por segundos con rango de 30 a 45 s en la rutina y una sesión anterior con las 3 series en 45 s sin dolor
Cuando la persona empieza la sesión de hoy
Entonces la sesión guarda 50 s como tope de ese ejercicio y la tarjeta dice "Objetivo de hoy: llegar a 50 s en cada serie, sin dolor."
Y el campo de segundos de la primera serie está vacío
Y la segunda serie se guarda sin RIR con 1 toque en "Hecha" (a 360 px, en el navegador)

#### TST-F5-133 · feliz `[SUPUESTO D142]`
Dado un ejercicio propio por segundos con rango de 30 a 45 s en la rutina y una sesión anterior con las 3 series en 45 s sin dolor
Cuando la persona abre la sesión de hoy
Entonces la previa dice "3 × 30 a 50", no "30 a 45"
Y al tocar "Empezar" el título de la tarjeta dice lo mismo, "3 × 30 a 50", con "Objetivo de hoy: llegar a 50 s en cada serie, sin dolor."

#### TST-F5-134 · feliz `[SUPUESTO D142]`
Dado el mismo ejercicio por segundos con 30 a 45 s en la rutina y una sesión anterior con las 3 series en 45 s sin dolor
Cuando la persona abre el detalle del día de hoy en el plan ("Ver la sesión")
Entonces la fila del ejercicio dice "3 × 30 a 50", lo mismo que la previa y la tarjeta, no "3 × 30 a 45"

#### TST-F5-135 · feliz `[SUPUESTO D142]`
Dado una plancha por segundos con 30 a 45 s en la rutina y la sesión de hoy empezada con la foto en 50 s (la anterior llegó a 45)
Cuando la sesión de hoy ya terminó con 3 × 50 s sin dolor, o sigue en curso con dolor 5 en una serie de la plancha, y la persona abre el detalle del día de hoy en el plan
Entonces la fila del ejercicio dice "3 × 30 a 50", el objetivo de la sesión de hoy (su foto), no el 55 de la sesión siguiente ni el 45 del freno

### REQ-F5-02 · Valores válidos · Must

SI la persona intenta confirmar un valor fuera de PAR-40 (carga 0 a 500 kg en pasos de 0,25; reps 1 a 100; RIR 0 a 5; dolor 0 a 10; segundos 0 a 600), ENTONCES EL SISTEMA DEBE rechazarlo con el rango válido y no guardar la serie. En lb, el rango se muestra convertido (0 a 1.102,3 lb). SI la persona intenta confirmar sin haber elegido el RIR, ENTONCES EL SISTEMA DEBE no guardar la serie, marcar el RIR con el error como los demás campos (borde de error y texto ligado al campo) y llevar el foco a él. SI en un ejercicio por segundos la persona intenta confirmar sin haber escrito los segundos (decisión de Mauro del 2026-12-13), ENTONCES EL SISTEMA DEBE no guardar la serie, marcar el campo de segundos con el error ("Faltan los segundos" con el rango, ligado al campo) y llevar el foco a él.

#### TST-F5-003 · feliz
Dado una serie con 82,25 kg × 6 y el RIR 3 elegido
Cuando la persona confirma
Entonces la serie queda guardada

_Reescrito en 0.33.0 (TASK-F5-23): el RIR 3 lo elige la persona; ya no viene precargado._

#### TST-F5-004 · negativo
Dado una serie
Cuando la persona escribe 999 kg, 0 reps, 82,3 kg, deja la carga vacía o confirma sin elegir el RIR
Entonces el sistema rechaza cada caso con el rango válido y no guarda nada
Y un RIR fuera de 0 a 5 (−1) que llegue a la validación también se rechaza con su rango

_Reescrito en 0.33.0 (TASK-F5-23): el RIR ya no se escribe (se elige entre 0 y 5), así que el −1 se prueba en la validación y se suma el caso sin RIR._

### REQ-F5-03 · Cada serie queda guardada al confirmarla · Must

CUANDO la persona confirma una serie, EL SISTEMA DEBE dejarla guardada en el dispositivo en 1 s o menos (P3), con o sin conexión. Si la serie no tiene dolor de 4 o más, no es punzante y no pasa el tope semanal, EL SISTEMA DEBE mostrarla hecha y arrancar el descanso sin esperar a que termine de guardarse; si tiene dolor de 4 o más, es punzante o pasa el tope semanal, DEBE esperar a que quede guardada antes de mostrar la serie siguiente o el corte por dolor. `[SUPUESTO: el camino sin espera es solo el que no cambia nada de lo que sigue]`

#### TST-F5-005 · feliz
Dado una sesión en curso sin conexión
Cuando la persona confirma una serie y cierra la pestaña 1 s después
Entonces al volver la serie está guardada

#### TST-F5-006 · negativo
Dado una sesión en curso
Cuando la pestaña se cierra mientras se guarda una serie
Entonces al volver la serie está guardada completa o no está, nunca a medias, y la sesión sigue abierta

#### TST-F5-100 · feliz
Dado una sesión en curso con 1 año de datos
Cuando la persona confirma una serie sin dolor
Entonces la ve hecha y el descanso arranca aunque la serie todavía se esté guardando
Y en 1 s o menos la serie queda guardada una sola vez

#### TST-F5-101 · negativo
Dado una serie con dolor 5, una punzante o una que pasa el tope semanal
Cuando la persona la confirma
Entonces la serie siguiente, el corte por dolor y el descanso no aparecen hasta que la serie quedó guardada
Y "Hecha" se anuncia ocupado mientras tanto

### REQ-F5-04 · Retomar una sesión a mitad · Must

CUANDO la persona abre la app con una sesión en curso, EL SISTEMA DEBE mostrarla con todas las series guardadas y ofrecer seguir o terminarla. SI la sesión lleva más de 12 horas sin series nuevas, ENTONCES EL SISTEMA DEBE terminarla como incompleta con lo hecho (PAR-02) y avisarlo al abrir. `[SUPUESTO: 12 horas]`

#### TST-F5-007 · feliz
Dado una sesión con 7 series guardadas
Cuando la persona cierra la app y vuelve a los 20 minutos
Entonces ve la sesión con las 7 series y la opción de seguir

#### TST-F5-008 · negativo
Dado una sesión con la última serie hace 13 horas
Cuando la persona abre la app
Entonces la sesión figura terminada como incompleta con sus series
Y ve el aviso

SI la hora del dispositivo quedó antes de la sesión en curso (se empezó con el reloj adelantado), ENTONCES EL SISTEMA DEBE poder terminarla igual, con fin en su última actividad y nunca antes de su inicio, y DEBE cerrarla sola si la diferencia pasa las 12 horas, como a una olvidada.

#### TST-F5-145 · borde
Dado una sesión empezada con el reloj adelantado y el reloj ya corregido
Cuando la persona la termina
Entonces queda cerrada con fin en su última actividad

#### TST-F5-146 · borde
Dado una sesión en curso con hora de inicio 3 días en el futuro
Cuando la persona abre la app
Entonces la sesión se cierra sola como incompleta y se puede empezar otra

El cierre y el aviso valen al abrir la app en cualquier pantalla, no solo al entrar a la sesión.

#### TST-F5-147 · feliz
Dado una sesión en curso con 13 horas sin series
Cuando la persona abre la app en Mi perfil
Entonces la sesión queda cerrada como incompleta y la pantalla lo avisa

#### TST-F5-148 · negativo
Dado una sesión en curso de hace una hora
Cuando la persona abre la app en Mi perfil
Entonces la sesión sigue en curso y no hay ningún aviso

### REQ-F5-05 · Doble tap sin duplicados · Must

EL SISTEMA NO DEBE crear más de una serie, ni más de una sesión, por muchas veces que se toque el botón de confirmar o de empezar. Medida: 0 duplicados con 5 toques en 300 ms.

#### TST-F5-009 · feliz
Dado una serie lista para confirmar
Cuando la persona toca confirmar una vez
Entonces hay 1 serie nueva

#### TST-F5-010 · negativo
Dado una serie lista para confirmar
Cuando se toca confirmar 5 veces en 300 ms
Entonces hay 1 serie nueva

#### TST-F5-011 · negativo
Dado el plan de hoy
Cuando se toca "empezar sesión" 3 veces seguidas
Entonces hay 1 sesión en curso

#### TST-F5-103 · negativo
Dado una serie sin dolor lista para confirmar, que se muestra hecha al primer toque
Cuando se toca "Hecha" 5 veces en 300 ms
Entonces hay 1 serie nueva y la serie siguiente sigue lista, sin guardar

### REQ-F5-06 · Funciona sin conexión · Must

EL SISTEMA DEBE permitir empezar, registrar, editar y terminar sesiones sin conexión, con 0 pedidos de red necesarios y 0 mensajes de error de red.

#### TST-F5-012 · feliz
Dado la app instalada y sin conexión
Cuando la persona hace una sesión completa
Entonces la sesión queda terminada y guardada

#### TST-F5-013 · negativo
Dado la conexión que se corta en la serie 4
Cuando la persona sigue registrando
Entonces no ve ningún error y todas las series quedan guardadas

### REQ-F5-07 · Dos pestañas · Must

MIENTRAS haya una sesión en curso abierta en otra pestaña o ventana, EL SISTEMA DEBE mostrarla en solo lectura con un aviso y la opción de seguir en esta, sin perder ni duplicar series. Medida: 0 pérdidas y 0 duplicados registrando alternadamente en dos pestañas.

#### TST-F5-014 · feliz
Dado una sesión en curso en la pestaña A
Cuando la persona abre la pestaña B
Entonces B muestra la sesión en solo lectura con el aviso

#### TST-F5-015 · negativo
Dado la sesión en A y B, con B tomada para seguir
Cuando la persona intenta confirmar una serie en A
Entonces A avisa que la sesión sigue en otra pestaña y no guarda
Y la sesión tiene exactamente las series confirmadas en B y antes en A

#### TST-F5-149 · negativo
Dado una sesión de movilidad abierta en la pestaña A
Cuando la persona toca "Seguir en esta pestaña" en B
Entonces A pasa a solo lectura en el momento, sin esperar a que falle una marca

### REQ-F5-08 · Editar o borrar una serie o una sesión · Must

EL SISTEMA DEBE permitir editar y borrar series y sesiones registradas, con confirmación para borrar. CUANDO se edita o se borra, EL SISTEMA DEBE recalcular las sugerencias de F6 y la XP de F7; borrar resta la XP que ese registro había dado y la de las misiones y la misión semanal que dependían de él (PAR-11, D32), salvo que otro registro del mismo día estuviera recortado por el tope diario: ese recupera lo que le faltaba (D19).

#### TST-F5-016 · feliz
Dado una sesión de ayer con una serie de 80 kg cargada por error como 85 kg
Cuando la persona la corrige a 80 kg
Entonces la próxima carga sugerida se recalcula con 80 kg

#### TST-F5-017 · negativo
Dado una sesión completa que dio 100 XP y cumplió la misión "Completá la sesión de hoy" (20 XP)
Cuando la persona la borra y confirma
Entonces la XP total baja exactamente 120 (D32)
Y si cancela, no cambia nada

En la sesión en curso cada serie hecha del ejercicio que se muestra DEBE poder corregirse (carga, repeticiones o segundos, RIR y dolor, en la unidad en que se cargó) o borrarse; en Evolución, el detalle de un día DEBE permitir lo mismo con cada serie y borrar la sesión entera. Si se borra una serie del medio, ese número se vuelve a hacer. Corregir el dolor DEBE volver a decidir el corte del ejercicio; un bloqueo ya escrito se queda (DES-D3-04) y se saca como siempre, con la pregunta por el dolor. SI la corrección sube el dolor hasta cortar, ENTONCES DEBE preguntar la zona también en Evolución (REQ-F6-04), y una carga corregida por encima del tope de la semana DEBE pedir confirmación en la sesión (REQ-F6-03). SI a una sesión completa se le borran series del plan, ENTONCES queda incompleta. Descartar conserva para ese día el dolor marcado en el chequeo. La persona DEBE poder descartar la sesión en curso, con confirmación: se borra con sus series, como si no se hubiera empezado. `[SUPUESTO D154: dónde van los botones y los textos; los revisa Mauro]`

#### TST-F5-140 · feliz
Dado una sesión en curso con la serie 1 cargada como 85 kg
Cuando la persona toca "Corregir", pone 80 y guarda
Entonces la serie 1 queda con 80 kg y es la misma serie, sin una fila nueva
Y con un valor fuera de rango no se guarda, y "Cancelar" no cambia nada

#### TST-F5-141 · negativo
Dado una sesión en curso con las series 1 y 2 hechas
Cuando la persona borra la serie 1 y confirma
Entonces queda solo la serie 2 y la próxima que se guarda es la 1
Y si no confirma, no cambia nada

#### TST-F5-143 · riesgo
Dado una serie guardada con dolor 5 tocado sin querer, que cortó el ejercicio
Cuando la persona la corrige a dolor 0
Entonces el ejercicio se puede seguir y la serie queda sin zona de dolor
Y corregir una serie de 0 a 8 corta el ejercicio, pregunta la zona y lo bloquea

#### TST-F5-144 · negativo
Dado una sesión en curso con 1 serie
Cuando la persona toca "Descartar sesión" y confirma
Entonces la sesión y su serie se borran
Y si no confirma, no cambia nada

### REQ-F5-09 · Terminar la sesión · Must

CUANDO la persona termina la sesión, EL SISTEMA DEBE mostrar un resumen (series hechas sobre planificadas, ejercicios cortados por dolor, próximas cargas) y guardarla como completa si hizo todas las series planificadas o como incompleta si no. La sesión toma la fecha del día en que empezó (PAR-55).

#### TST-F5-018 · feliz
Dado una sesión con 15 de 15 series hechas
Cuando la persona toca "terminar"
Entonces ve el resumen y la sesión queda completa

#### TST-F5-019 · negativo
Dado una sesión con 9 de 15 series y un ejercicio cortado por dolor
Cuando la persona toca "terminar"
Entonces la sesión queda incompleta con 9 de 15
Y el resumen muestra el ejercicio cortado

#### TST-F5-104 · feliz
Dado 1 año de datos (200 sesiones y 4.000 series o más, con misiones, puntajes y tests)
Cuando la persona termina la sesión
Entonces la XP ganada, el nivel y la semana del resumen son los mismos que leyendo el historial antes y después
Y las series del historial se leen enteras una sola vez

#### TST-F5-020 · borde
Dado una sesión empezada el martes a las 23:50
Cuando la persona la termina el miércoles a las 00:40
Entonces la sesión figura el martes

EL resumen de cierre DEBE mostrar el avance como una barra con su valor en texto (series o ejercicios hechos sobre planificados) y ofrecer ir a Evolución además de volver al plan (D82). No cambia qué se cuenta ni cómo se guarda la sesión.

#### TST-F5-046 · feliz
Dado una sesión terminada con 9 de 15 series hechas
Cuando se muestra el resumen
Entonces ve una barra de progreso de 9 sobre 15 con el texto "9 de 15 series"
Y ve los enlaces "Ver mi evolución" y "Volver al plan"

#### TST-F5-047 · negativo
Dado una sesión terminada sin ejercicios cortados por dolor y sin próximas cargas
Cuando se muestra el resumen
Entonces no ve "Ejercicios cortados por dolor" ni "Próximas cargas"
Y sigue viendo el estado de la sesión y los dos enlaces

EL resumen de cierre DEBE mostrarse como una ventana emergente encima de la pantalla, con foco adentro, y NO DEBE cerrarse con Escape ni al tocar el fondo: se sale con "Volver al plan" o "Ver mi evolución" (D84).

#### TST-F5-048 · negativo
Dado el resumen de cierre abierto
Cuando la persona toca Escape o el fondo
Entonces el resumen sigue abierto
Y el foco sigue dentro de la ventana

EL resumen de cierre DEBE abrir con la cuenta de la sesión en grande (lo hecho como número principal y, al lado, "de N series" o "de N ejercicios"), arriba del estado y de la barra, que siguen estando. Debajo va la XP de la sesión con la barra del nivel (REQ-F7-16, D124, que cambia D60 en este punto). NO DEBE mostrar una frase que compare o reproche cuando la sesión queda incompleta. `[SUPUESTO: sin botón de guardar imagen; lo confirma Mauro al verlo.]`

#### TST-F5-057 · feliz
Dado una sesión terminada con 15 de 15 series hechas
Cuando se muestra el resumen
Entonces ve "15" en grande con "de 15 series" al lado, arriba del estado "Sesión completa" y de la barra
Y en una sesión de movilidad dice "de N ejercicios"

#### TST-F5-058 · negativo
Dado una sesión terminada con 9 de 15 series hechas
Cuando se muestra el resumen
Entonces ve "9" en grande con "de 15 series" y, debajo, la XP que sumó (D124)
Y no hay una frase de reproche ni de comparación ("te faltaron", "solo", "apenas")
Y el lector de pantalla no oye la cuenta dos veces: la dice la cifra grande y el estado no repite los números (TASK-D4-75)

EL resumen DEBE decir la cuenta una sola vez: la cifra grande con "de N series" o "de N ejercicios", y debajo el estado solo como "Sesión completa" o "Sesión incompleta", sin repetir los números (Mauro, 2026-12-11: "se repite dos veces que hice 8 de 8"). La XP que muestra una sesión de movilidad o postura es la de PAR-03 según los ejercicios marcados. `[SUPUESTO: el estado va como etiqueta chica, con tilde y en verde solo si está completa; lo confirma Mauro al verlo.]`

#### TST-F5-090 · feliz
Dado una sesión de movilidad terminada con 8 de 8 ejercicios
Cuando se muestra el resumen
Entonces ve "8" en grande con "de 8 ejercicios" una sola vez
Y el estado dice "Sesión completa" sin números

#### TST-F5-091 · negativo
Dado una sesión de movilidad de 4 ejercicios con los 4 marcados
Cuando se calcula la XP del cierre
Entonces suma 50 XP (PAR-03), no 0
Y con 2 de 4 marcados suma 25, también con marcas guardadas por un formato anterior

SI quedan series sin hacer, ENTONCES "Terminar sesión" DEBE preguntar antes de cerrarla, con las series que faltan. NO DEBE contar las de un ejercicio cortado por dolor ni preguntar si esas son las únicas que faltan: no se empuja a seguir con dolor (REQ-F6-04). `[SUPUESTO D154: el texto lo revisa Mauro]`

#### TST-F5-142 · negativo
Dado una sesión con 1 de 3 series hechas
Cuando la persona toca "Terminar sesión"
Entonces ve "Te quedan 2 series sin hacer. ¿Terminás igual?" y la sesión sigue abierta hasta que confirma
Y con todas hechas, o con las que faltan de un ejercicio cortado por dolor, termina sin preguntar

### REQ-F5-10 · Registrar el dolor sin frenar · Must

EL SISTEMA DEBE permitir marcar el dolor de cada serie con 1 toque para abrir la escala y 1 toque para elegir, y "punzante" con 1 toque más. CUANDO el dolor es de 4 o más o punzante, EL SISTEMA DEBE aplicar REQ-F6-04 antes de mostrar la serie siguiente.

#### TST-F5-021 · feliz
Dado una serie de sentadilla goblet
Cuando la persona marca dolor 5 en 2 toques y confirma
Entonces el ejercicio se corta y aparece la pregunta de zona (REQ-F6-04)

#### TST-F5-022 · negativo
Dado una serie sin tocar la escala de dolor
Cuando la persona confirma
Entonces queda guardada con dolor 0

### REQ-F5-11 · Sesión de movilidad o postura · Must

EL SISTEMA DEBE permitir hacer y registrar sesiones de movilidad y postura (y el calentamiento y el cierre) como una lista de ejercicios con tiempo o reps y una marca de hecho por ejercicio; la sesión queda completa si se marcan todos.

#### TST-F5-023 · feliz
Dado una sesión de movilidad de 6 ejercicios
Cuando la persona marca los 6 como hechos
Entonces la sesión queda completa

#### TST-F5-024 · negativo
Dado la misma sesión
Cuando la persona marca 4 y termina
Entonces queda incompleta con 4 de 6

LA sesión de movilidad y postura DEBE mostrar un ejercicio por vez, con su tiempo, una barra de avance y los botones "Listo" (lo marca como hecho) y "Pasar" (sigue al siguiente sin marcarlo), sin la lista completa de ejercicios plegada debajo (Mauro, 2026-12-10: "está de más"; hasta entonces se podía ver y corregir, D86). La sesión sigue quedando completa solo si se marcan todos: pasar un ejercicio no lo cuenta como hecho.

#### TST-F5-049 · feliz
Dado una sesión de movilidad de 6 ejercicios
Cuando la persona toca "Listo" en el primero
Entonces queda marcado como hecho y ve el segundo, con la barra en 1 de 6

#### TST-F5-050 · negativo
Dado la misma sesión
Cuando la persona toca "Pasar" en el primero y "Terminar" después de marcar el resto
Entonces el pasado no cuenta como hecho y la sesión queda incompleta con 5 de 6

#### TST-F5-085 · feliz
Dado una sesión de movilidad de 6 ejercicios
Cuando la persona la abre
Entonces ve el primer ejercicio con "Listo" y "Pasar" y la barra de avance
Y no hay ningún desplegable "Ver todos los ejercicios" ni lista completa en la pantalla

#### TST-F5-086 · negativo
Dado una sesión de fuerza con calentamiento, estiramientos o refuerzo de postura
Cuando la persona recorre esas etapas
Entonces siguen como estaban: este cambio no les agrega ni les quita ninguna lista

EN el último ejercicio pendiente de la sesión de movilidad y postura, EL SISTEMA DEBE ofrecer "Terminar" en lugar de "Listo", dentro de la tarjeta de ese ejercicio: al tocarlo lo marca como hecho y termina la sesión, y la persona ve el resumen sin pasar por una pantalla intermedia (Mauro, 2026-12-10: "Esta pantalla esta de más. Que el boton de terminar este en la card del ultimo ejercicio por hacer"). "Pasar" en ese ejercicio termina la sesión sin marcarlo `[SUPUESTO: lo confirma Mauro]`. Antes del último ejercicio se puede seguir terminando antes de tiempo con el "Terminar" de abajo, que en el último ya no se repite `[SUPUESTO]`. Si la sesión se retoma con todos los ejercicios ya marcados, la pantalla muestra la cuenta y "Terminar", con el texto "Listo: hiciste todos los ejercicios." `[SUPUESTO]`.

#### TST-F5-087 · feliz
Dado una sesión de movilidad de 6 ejercicios con "Listo" tocado en los primeros 5
Cuando la persona ve el sexto
Entonces la tarjeta ofrece "Pasar" y "Terminar", no "Listo", y no hay otro "Terminar" en la pantalla
Y al tocar "Terminar" el sexto queda marcado, la sesión queda completa con 6 de 6 y se ve el resumen, sin la pantalla "Listo: hiciste…"

#### TST-F5-088 · negativo
Dado la misma sesión en el sexto ejercicio
Cuando la persona toca "Pasar"
Entonces la sesión termina incompleta con 5 de 6 y se ve el resumen
Y si al tocar "Terminar" no se puede guardar la marca, la sesión no se termina: sigue en ese ejercicio con el aviso de error

LA sesión de movilidad y postura NO DEBE mostrar un contador de hechos aparte ("Hechos: N de M"): el avance lo dan la barra y "Ejercicio N de M" en la tarjeta (Mauro, 2026-12-11: "esta de mas en esa pantalla").

#### TST-F5-089 · negativo
Dado una sesión de movilidad de 6 ejercicios con 2 marcados
Cuando la persona ve el tercero
Entonces no aparece "Hechos:"
Y la barra marca el avance y la tarjeta dice "Ejercicio 3 de 6"

### REQ-F5-12 · Temporizador de descanso · Should

CUANDO la persona confirma una serie, EL SISTEMA DEBE mostrar una cuenta regresiva con el descanso del ejercicio en una barra fija al pie de la pantalla, encima de la navegación, que se puede pausar (REQ-F5-19), saltear o alargar de a 15 s, con aviso sonoro o vibración opcional al terminar, mientras la app esté abierta. `[SUPUESTO: sin notificaciones con la app cerrada, que están fuera de alcance]` La barra no tapa la serie siguiente ni se lleva el foco: con la cuenta corriendo, la serie siguiente se ve, se cambia y se confirma, y el foco queda donde estaba. Mientras la barra está a la vista, el final de la pantalla se puede llevar por encima de ella. `[SUPUESTO: en la barra van, en este orden, un aro chico con la cuenta, "Pausar" o "Seguir", "+15 s", "Saltear" y la casilla "Avisarme al terminar"]` CUANDO la cuenta llega a cero, EL SISTEMA DEBE avisar si la persona lo activó y sacar la barra sola a los 4 s, sin pedir un toque `[SUPUESTO: 4 s]`; tocar "+15 s" en esos 4 s la vuelve a poner en marcha y la barra se queda. El aviso es vibración donde el dispositivo lo permite; solo si no vibra desde una página (Safari en iPhone) o la vibración falla, el aviso son dos pitidos cortos y la opción lo dice. La elección de avisar o no se recuerda en ese dispositivo para los descansos y las sesiones siguientes. El sonido respeta el modo silencio del teléfono (Mauro, 2026-12-08: "En modo silencio no suena").

MIENTRAS una sesión de fuerza o de movilidad está abierta y la app está a la vista, EL SISTEMA DEBE pedir que la pantalla no se apague y volver a pedirlo cada vez que la app vuelve a la vista; al terminar la sesión o salir de su pantalla, DEBE dejar de pedirlo. SI el dispositivo no puede mantener la pantalla encendida o lo rechaza, ENTONCES la sesión sigue igual, sin ningún aviso de error.

SI la pantalla de la sesión se vuelve a abrir con un descanso en curso (el sistema volvió a cargar la página o la cerró en segundo plano), ENTONCES EL SISTEMA DEBE retomar la cuenta con lo que falte desde el fin original, o en pausa con los segundos que quedaban si estaba en pausa; SI ese fin ya pasó, ENTONCES NO DEBE mostrar la barra. Saltear el descanso, terminar la sesión, cambiar de etapa o cortar el ejercicio por dolor descartan el descanso guardado. `[SUPUESTO: el descanso en curso (sesión, fin, total y pausa) se guarda solo en esa pestaña y mientras está abierta, fuera de los datos de la persona: no es un dato personal, no viaja en la exportación y se pierde al cerrar la pestaña]`

#### TST-F5-025 · feliz
Dado un ejercicio con 90 s de descanso
Cuando la persona confirma una serie
Entonces ve la cuenta de 90 s y al terminar suena el aviso si lo activó

#### TST-F5-065 · feliz
Dado que la persona activó el aviso en un descanso
Cuando confirma la serie siguiente y empieza otro descanso
Entonces el aviso sigue activado sin volver a tildarlo y avisa al terminar
Y si lo desactiva, el descanso siguiente tampoco avisa

#### TST-F5-026 · negativo
Dado la cuenta en curso
Cuando la persona confirma la serie siguiente antes de que termine
Entonces la serie se guarda igual y la cuenta vuelve a empezar

#### TST-F5-094 · feliz
Dado la cuenta de descanso de 90 s corriendo después de confirmar la serie 1
Cuando la persona cambia las reps de la serie 2 y la confirma antes de que termine la cuenta
Entonces la serie 2 estuvo a la vista y se guarda con el valor cambiado
Y al aparecer la barra el foco no se movió, y la barra no tiene foco atrapado

#### TST-F5-095 · feliz
Dado la cuenta de descanso de 5 s con el aviso activado
Cuando llega a cero
Entonces avisa una vez y dice que terminó el descanso
Y a los 4 s la barra se va sola, sin tocar nada

#### TST-F5-096 · negativo
Dado la cuenta de descanso en cero, antes de que pasen los 4 s
Cuando la persona toca "+15 s"
Entonces la cuenta vuelve a correr desde 0:15
Y la barra no se va a los 4 s del cero, sino cuando termine la cuenta nueva

#### TST-F5-097 · feliz
Dado una sesión de fuerza o de movilidad abierta y a la vista
Cuando la persona pasa a otra app y vuelve
Entonces la app pidió que la pantalla no se apague al abrir la sesión y lo vuelve a pedir al volver
Y al terminar la sesión deja de pedirlo
Y si el dispositivo no puede o lo rechaza, la sesión sigue igual y no aparece ningún aviso de error

#### TST-F5-098 · feliz
Dado un descanso de 90 s con 50 s restantes, corriendo o en pausa
Cuando el sistema vuelve a cargar la página y la persona vuelve a la sesión 10 s después
Entonces la cuenta corriendo sigue en 0:40, y la que estaba en pausa sigue en 0:50 y en pausa

#### TST-F5-099 · negativo
Dado un descanso guardado cuyo fin ya pasó, o uno que la persona salteó
Cuando vuelve a abrir la sesión
Entonces no aparece la barra del descanso

### REQ-F5-13 · Sin espacio para guardar · Must

SI el dispositivo no puede guardar una serie (almacenamiento lleno o bloqueado), ENTONCES EL SISTEMA DEBE avisarlo en 1 s, mantener los valores en pantalla para reintentar y sugerir exportar los datos (F9), sin marcar la serie como guardada. Si la serie ya se mostraba hecha (REQ-F5-03), DEBE volver a mostrarla sin guardar, con los valores, el dolor y el aviso, y cortar el descanso que había arrancado. CUANDO la causa es que el dispositivo se quedó sin espacio, el aviso DEBE decirlo en palabras: qué no se guardó (la serie), por qué (el dispositivo se quedó sin espacio) y qué hacer (liberar espacio y volver a tocar "Hecha", y exportar un respaldo desde "Mis datos"); lo mismo, con su forma de reintentar, al empezar la sesión, al tildar un ejercicio y al terminar la sesión de fuerza o de movilidad, que siguen abiertas. Con otra causa (la base cerrada, otra pestaña) EL SISTEMA NO DEBE hablar de espacio: el aviso sigue siendo el de esa causa. `[SUPUESTO: los textos los revisa Mauro]`

#### TST-F5-027 · feliz
Dado un guardado que falla por falta de espacio
Cuando la persona libera espacio y toca "reintentar"
Entonces la serie se guarda una sola vez

#### TST-F5-028 · negativo
Dado un guardado que falla
Cuando la persona mira la sesión
Entonces la serie aparece como "sin guardar" y no figura en el historial

#### TST-F5-102 · negativo
Dado una serie sin dolor que ya se ve hecha, con el descanso en marcha
Cuando su escritura falla
Entonces en 1 s o menos la serie vuelve a figurar sin guardar con la carga, las reps, el RIR y el dolor que tenía, y el aviso
Y el descanso se corta
Y al tocar "Hecha" otra vez queda guardada una sola vez

#### TST-F5-136 · feliz
Dado una serie sin dolor que ya se ve hecha, o una con dolor 5 que espera lo guardado
Cuando su escritura falla porque el dispositivo se quedó sin espacio, también si esa falla llega envuelta en otra
Entonces en 1 s o menos el aviso dice que la serie no se guardó porque el dispositivo se quedó sin espacio, y pide liberar espacio, tocar "Hecha" de nuevo y exportar un respaldo desde "Mis datos"
Y la serie figura sin guardar con sus valores

#### TST-F5-137 · negativo
Dado un guardado de la serie que falla por otra causa (la base cerrada o la sesión tomada por otra pestaña)
Cuando la persona mira el aviso
Entonces el aviso es el general o el de la otra pestaña, y no dice que falta espacio

#### TST-F5-138 · feliz
Dado una sesión de fuerza o de movilidad abierta, o a punto de empezar
Cuando empezar, tildar un ejercicio o terminar falla porque el dispositivo se quedó sin espacio
Entonces el aviso dice qué no se pudo hacer, que el dispositivo se quedó sin espacio, que libere espacio y vuelva a intentar, y que exporte un respaldo desde "Mis datos"
Y la sesión sigue abierta; al empezar, queda "Reintentar"

### REQ-F5-14 · Cargar una sesión olvidada · Could

EL SISTEMA DEBE permitir registrar una sesión de hasta 7 días atrás, nunca en el futuro, con la fecha elegida; cuenta para la progresión y las reglas como si se hubiera hecho ese día.

#### TST-F5-029 · feliz
Dado que hoy es jueves
Cuando la persona carga la sesión del lunes
Entonces figura el lunes y la próxima carga sugerida la tiene en cuenta

#### TST-F5-030 · negativo
Dado que hoy es jueves
Cuando intenta cargar una sesión para el sábado o para hace 10 días
Entonces el sistema lo rechaza y dice el rango válido

### REQ-F5-15 · Abrir la sesión rápido con mucho historial · Must

EL SISTEMA DEBE abrir la sesión de hoy con sus cargas sugeridas en menos de 1 s con la app ya instalada, aun con 1 año de datos (200 sesiones y 5.000 series, PAR-61 y PAR-67), en un celular de gama media.

#### TST-F5-031 · feliz
Dado 200 sesiones y 5.000 series registradas
Cuando la persona abre la sesión de hoy sin conexión
Entonces la ve con las cargas sugeridas en menos de 1 s

#### TST-F5-032 · negativo
Dado el mismo historial
Cuando la persona confirma una serie
Entonces la serie queda guardada en 1 s o menos

#### TST-F5-105 · negativo
Dado el mismo historial, con bloqueos, desbloqueos y series con dolor en sesiones anteriores
Cuando la persona confirma una serie, con dolor o sin él
Entonces cortar, bloquear, pedir la zona y la alternativa dan lo mismo que leyendo todo el historial
Y sin dolor no se leen enteras las sesiones, los bloqueos, las confirmaciones ni los puntajes

### REQ-F5-16 · Registro accesible · Must

EL SISTEMA DEBE permitir registrar una sesión completa en 360 px sin scroll horizontal, solo con teclado y con lector de pantalla, con botones de 44 × 44 px o más y contraste AA en modo claro y oscuro.

#### TST-F5-033 · feliz
Dado una pantalla de 360 px en modo oscuro
Cuando la persona registra una sesión solo con teclado
Entonces la termina sin scroll horizontal y la revisión automática de accesibilidad no encuentra fallas

#### TST-F5-034 · negativo
Dado una persona con lector de pantalla
Cuando confirma una serie con un valor inválido
Entonces el lector anuncia el error y el rango válido

#### TST-F5-042 · feliz
Dado el aviso "Carga sobre el tope semanal" abierto
Cuando la persona recorre la pantalla con Tab y con Mayús + Tab
Entonces el foco no sale del aviso

#### TST-F5-043 · feliz
Dado el aviso "Carga sobre el tope semanal" abierto
Cuando la persona elige "Cambiar la carga"
Entonces el aviso se cierra y el foco vuelve al botón que lo abrió

#### TST-F5-044 · negativo
Dado un guardado que todavía no terminó
Cuando la persona vuelve a activar el mismo botón
Entonces no se guarda dos veces
Y el botón se anuncia como ocupado hasta que el guardado termina

#### TST-F5-150 · feliz
Dado una persona que registra con teclado o con lector de pantalla
Cuando toca "Hecha"
Entonces el foco pasa a la serie siguiente, a "Ejercicio hecho" o al aviso del corte por dolor, y no se pierde

### REQ-F5-17 · Explicar el RIR · Should

EL SISTEMA DEBE mostrar, junto al campo del RIR de cada serie que lo pide (en los ejercicios por segundos no hay campo ni explicación, D142), una explicación corta y plegada de qué es el RIR (las repeticiones que quedaban en reserva al terminar la serie), con un ejemplo y la razón por la que se pide. El resumen DEBE verse como algo que se abre (color de acento, subrayado y una flecha hacia abajo que gira al abrirlo). La explicación NO DEBE indicar cuánta carga usar ni dar consejos de salud. Medida: la explicación se abre con 1 toque; 0 indicaciones de carga o de salud en el texto. `[SUPUESTO: el texto lo aprueba Mauro]`

#### TST-F5-035 · feliz
Dado una serie por registrar
Cuando la persona toca "¿Qué es el RIR?"
Entonces se abre la explicación junto al campo del RIR

#### TST-F5-036 · negativo
Dado el texto de la explicación
Cuando se revisa
Entonces define el RIR y no nombra cargas, unidades, dolor ni indicaciones

#### TST-F5-045 · borde
Dado una serie por registrar
Cuando la persona mira el campo del RIR
Entonces el resumen "¿Qué es el RIR?" lleva el estilo de lo que se abre (acento, subrayado y flecha hacia abajo)

### REQ-F5-18 · Sesión de a un ejercicio · Must

MIENTRAS la persona registra una sesión de fuerza, EL SISTEMA DEBE mostrar un ejercicio a la vez con "Ejercicio N de M", las series hechas sobre las series de toda la sesión y el estado de cada ejercicio (hecho, en curso o pendiente), y permitir pasar al ejercicio siguiente o volver al anterior en cualquier momento sin perder lo registrado. Al retomar una sesión, EL SISTEMA DEBE abrir en el primer ejercicio al que le faltan series. EL SISTEMA NO DEBE ocultar un corte por dolor (REQ-F5-10): queda en el ejercicio donde pasó, con su aviso y su alternativa, y sigue ahí al volver. "Terminar sesión" está disponible en cualquier ejercicio.

#### TST-F5-037 · feliz
Dado una sesión de 3 ejercicios de 3 series cada uno, con una serie hecha del primero
Cuando la persona abre la sesión
Entonces ve "Ejercicio 1 de 3" y solo el formulario de ese ejercicio, con "1 de 9 series"
Y al completar las 3 series ve "Ejercicio hecho" y, con "Siguiente ejercicio", pasa al 2 de 3 sin ver el formulario del primero

#### TST-F5-038 · negativo
Dado un corte por dolor en el primer ejercicio
Cuando la persona pasa al segundo y vuelve al primero
Entonces el corte, su aviso y su alternativa siguen ahí
Y las series del segundo ejercicio no se mezclan con las del primero

#### TST-F5-039 · borde
Dado una sesión retomada con el primero y el segundo ejercicio completos
Cuando la persona la abre
Entonces ve "Ejercicio 3 de 3"

### REQ-F5-19 · Pausar el descanso · Could

MIENTRAS corre la cuenta regresiva del descanso (REQ-F5-12), EL SISTEMA DEBE permitir pausarla y seguirla. En pausa, la cuenta no avanza y no suena el aviso.

#### TST-F5-040 · feliz
Dado la cuenta de descanso con 60 s restantes
Cuando la persona toca "Pausar", espera y toca "Seguir"
Entonces la cuenta se quedó en 60 s mientras estuvo en pausa y sigue desde ahí

#### TST-F5-041 · negativo
Dado la cuenta pausada
Cuando la persona confirma la serie siguiente
Entonces la serie se guarda igual y la cuenta vuelve a empezar, sin quedar en pausa

### REQ-F5-23 · Series de aproximación propuestas · Should

MIENTRAS la preferencia de series de aproximación esté en "sí" (REQ-F1-16), EL SISTEMA DEBE mostrar, en una sesión de fuerza, antes de la primera serie de trabajo del primer ejercicio con barra de cada patrón de movimiento (D159), las series de aproximación de PAR-75 calculadas sobre la carga propuesta para esa serie, en la unidad de la persona, marcadas como opcionales. EL SISTEMA NO DEBE registrarlas, ni contarlas para la XP, la progresión, el descanso o que la sesión quede completa. CUANDO ese puesto de la sesión ya tiene una serie de trabajo registrada, del ejercicio o de uno que se reemplazó por dolor, EL SISTEMA DEBE dejar de mostrarlas. SI la sesión ya tuvo un corte por dolor, ENTONCES EL SISTEMA NO DEBE mostrarlas en ningún ejercicio de esa sesión. SI ninguna serie de PAR-75 queda después del redondeo, ENTONCES EL SISTEMA NO DEBE mostrar el apartado.

#### TST-F5-061 · feliz
Dado un perfil con la preferencia en "sí" y una sesión cuyo primer ejercicio, con barra, propone 60 kg, con carga mínima de 20 kg y saltos de 2,5 kg
Cuando la persona abre ese ejercicio sin series registradas
Entonces ve "Series de aproximación (opcional)" con 8 repeticiones con 30 kg y 4 repeticiones con 45 kg
Y al registrar la primera serie de trabajo el apartado deja de verse y la sesión cuenta solo esa serie

#### TST-F5-062 · negativo
Dado un perfil con la preferencia en "no", o un primer ejercicio con mancuernas, máquina o polea
Cuando la persona abre el ejercicio
Entonces no ve series de aproximación
Y un principiante, o quien nunca eligió la preferencia, las ve en el primero con barra

#### TST-F5-063 · borde
Dado un ejercicio que propone 22,5 kg, con carga mínima de 20 kg y saltos de 2,5 kg
Cuando se calculan las series de aproximación
Entonces no queda ninguna (11,25 y 16,875 kg quedan por debajo de la carga mínima) y el apartado no se muestra
Y con 30 kg propuestos queda una sola: 4 repeticiones con 22,5 kg

#### TST-F5-064 · negativo
Dado una sesión con dos ejercicios con barra del mismo patrón de movimiento y la preferencia en "sí"
Cuando la persona llega al segundo
Entonces no ve series de aproximación en el segundo
Y tampoco en un ejercicio sin carga en kg

### REQ-F5-24 · Qué discos poner · Could

MIENTRAS una serie es de un ejercicio con barra y su carga escrita es mayor que cero, EL SISTEMA DEBE ofrecer "¿Qué discos pongo?" junto a la carga. Al tocarlo, una ventana emergente muestra para la carga escrita en ese momento la barra y los discos que van de cada lado, del más pesado al más liviano, con la barra y los discos de REQ-F1-20; si ese ejercicio lleva otra barra o la persona fijó otro "Peso más liviano", con esa barra (D162). SI con esos discos no se llega justo, ENTONCES EL SISTEMA DEBE mostrar la combinación más pesada que no pasa la carga y decir "Lo más cercano sin pasarte: X". SI la carga es menor o igual que la barra, ENTONCES EL SISTEMA DEBE decir que con esa carga va la barra sola o que no alcanza. La ventana solo muestra: NO DEBE cambiar la carga escrita, la sugerida ni ningún dato guardado. `[SUPUESTO: la carga de un ejercicio con barra es el total, con la barra incluida; a igual peso, gana la combinación con menos discos.]`

#### TST-F5-069 · feliz
Dado una serie de sentadilla trasera con barra con 60 kg y los valores por defecto
Cuando la persona toca "¿Qué discos pongo?"
Entonces ve "Barra de 20 kg" y "De cada lado: 20"
Y con 72,5 kg ve "De cada lado: 25 y 1,25"

#### TST-F5-158 · feliz
Dado una serie de curl con barra Z con 20 kg
Cuando la persona toca "¿Qué discos pongo?"
Entonces ve "Barra de 10 kg" y "De cada lado: 5"

#### TST-F5-070 · negativo
Dado una serie de un ejercicio con mancuernas
Cuando la persona la ve
Entonces no aparece "¿Qué discos pongo?"
Y en un ejercicio con barra con 15 kg, la ventana dice que la carga es menor que la barra
Y al cerrar la ventana la carga escrita sigue igual y no se guardó nada

#### TST-F5-071 · borde
Dado una barra de 20 kg con solo los discos de 20 y 10 marcados
Cuando la persona pide los discos para 75 kg
Entonces ve "De cada lado: 20" y "Lo más cercano sin pasarte: 60 kg"
Y en lb, con los valores por defecto y 135 lb, ve "Barra de 45 lb" y "De cada lado: 45"

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Registrar dolor lleva tantos toques que la persona no lo hace. | REQ-F5-10: 2 toques. |
| Lastima | Un error de tipeo (800 kg) dispara una sugerencia absurda. | REQ-F5-02 y los topes de F6. |
| Pierde datos | Cierre a mitad, sin conexión, dos pestañas, almacenamiento lleno. | REQ-F5-03, 04, 06, 07, 13. |
| Pierde datos | El navegador borra los datos. | Aviso y exportar en F9. |
| Duplica datos | Doble tap. | REQ-F5-05. |
| Filtra datos | Dolor por serie es dato de salud. | Queda en el dispositivo (P2). |

### REQ-F5-22 · La serie en foco · Should

MIENTRAS la persona registra una serie, EL SISTEMA DEBE mostrar el valor principal de esa serie como el elemento más grande del formulario: la carga con su unidad en los ejercicios con carga, las repeticiones en los de peso corporal y los segundos en los de tiempo, con sus botones de menos y más a los costados. Los demás valores van debajo: las repeticiones con sus botones (en los ejercicios con carga) y el RIR como una fila de seis números de 0 a 5 a todo el ancho, que se elige con 1 toque (REQ-F5-01; en los de tiempo no hay RIR, D142). Es un cambio de presentación: salvo el arranque del RIR de REQ-F5-01, EL SISTEMA NO DEBE cambiar los valores precargados, los rangos válidos, los pasos de los botones, el aviso de carga sobre el tope semanal, la escala de dolor ni la cantidad de toques para confirmar (PAR-66), y cada botón sigue midiendo 44 px o más. El botón del dolor va en la misma fila que "Hecha"; con la escala abierta, los números ocupan el ancho debajo del botón del dolor y "Hecha" baja debajo de ellos, en el mismo orden que se recorre con el teclado; las etiquetas visibles son cortas ("Repeticiones", "RIR"; la carga se reconoce por su unidad) y el lector de pantalla sigue oyendo el nombre completo. `[SUPUESTO: la carga es el valor principal cuando hay carga; lo confirma Mauro al verlo.]` Junto a la carga, EL SISTEMA DEBE mostrar una etiqueta con ícono que dice qué peso se anota (D138): en los ejercicios con barra, el total con la barra incluida; en los de dos mancuernas, el peso de cada mancuerna (no la suma); en los de una sola mancuerna, esa mancuerna. Los ejercicios sin carga, con máquina o polea no la llevan.

EN un ejercicio que se hace con dos mancuernas, EL SISTEMA DEBE decir "por mancuerna" junto a la carga de la serie, a la vista y para el lector de pantalla (D133): la carga que se registra y la que se sugiere es la de una sola. Es solo un rótulo: no cambia el valor, el paso ni lo que se guarda. EL SISTEMA NO DEBE mostrarlo en los ejercicios con barra, máquina, peso corporal o una sola mancuerna.

#### TST-F5-083 · feliz
Dado una sesión con press con mancuernas en banco plano
Cuando la persona abre la serie
Entonces junto a la carga lee "por mancuerna"
Y la carga precargada, el paso de los botones y lo que se guarda son los mismos que sin el rótulo

#### TST-F5-084 · negativo
Dado una sesión con sentadilla trasera con barra, sentadilla goblet con mancuerna y dominadas
Cuando la persona abre cada serie
Entonces ninguna dice "por mancuerna"

#### TST-F5-092 · feliz
Dado una sesión con curl con barra recta, press con mancuernas en banco plano y remo con una mancuerna
Cuando la persona abre la serie de cada uno
Entonces junto a la carga ve una etiqueta con ícono: "Total con barra" en el curl, "Por mancuerna (cada una)" en el press y "Una mancuerna" en el remo
Y el lector de pantalla oye la etiqueta como descripción del campo de carga

#### TST-F5-093 · negativo
Dado una sesión con dominadas, prensa de piernas en máquina y plancha
Cuando la persona abre la serie de cada uno
Entonces ninguna muestra la etiqueta de qué peso se anota

#### TST-F5-059 · feliz
Dado la serie 2 de press banca precargada con 60 kg × 8 y el RIR 2 elegido en la serie 1
Cuando la persona abre el ejercicio
Entonces la carga "60" se ve como el valor principal, con "kg" al lado y los botones de menos y más a los costados
Y repeticiones y RIR quedan debajo, y confirma la serie tal cual con un toque en "Hecha"

_Reescrito en 0.33.0 (TASK-F5-23): es la serie 2, porque la primera serie de cada ejercicio arranca sin RIR._

#### TST-F5-060 · negativo
Dado una serie de plancha, que se registra en segundos y sin carga
Cuando la persona abre el ejercicio
Entonces el valor principal son los segundos y no aparece un campo de carga
Y con un valor fuera de rango en el valor principal, la serie no se guarda y el rango válido se lee debajo, igual que antes

#### TST-F5-068 · negativo
Dado una serie a la vista con el dolor en la fila de "Hecha"
Cuando la persona abre la escala y elige 5
Entonces los números aparecen debajo de la fila, "Hecha" queda en el mismo lugar que con la escala cerrada, el aviso de corte se lee y al tocar "Hecha" el ejercicio se corta y pregunta la zona, igual que antes
Y la carga y el RIR conservan su nombre completo para el lector de pantalla

El acondicionamiento en máquina DEBE anotarse en minutos, de 1 a 10, y los paseos con peso en pasos (REQ-F2-20, D154).

#### TST-F5-151 · feliz
Dado la bicicleta y un paseo del granjero en la sesión
Cuando la persona anota 9 minutos y 30 pasos
Entonces se guardan 540 segundos y 30 repeticiones con su carga
Y con 25 minutos el aviso dice que van de 1 a 10

### REQ-F5-25 · Estiramientos después de la fuerza · Should

DESPUÉS de los ejercicios de fuerza, EL SISTEMA DEBE ofrecer unos estiramientos opcionales (PAR-79), de las zonas que trabajaron los ejercicios de la sesión igual que el calentamiento (REQ-F4-04, D128), con los mismos filtros que todo lo que propone la app (zonas declaradas, bloqueos, equipo y nivel), de a un ejercicio como el calentamiento, con "Listo", "Pasar" y "Saltear los estiramientos". Hasta D130 se llamaban "vuelta a la calma" `[SUPUESTO: el nombre "Estiramientos" lo confirma Mauro]`. Son la etapa que sigue a los ejercicios y se llega desde el último ejercicio de fuerza con "Seguir con los estiramientos"; el refuerzo de postura (REQ-F4-05), cuando la rutina lo tiene, es la etapa siguiente y nunca va antes ni a la vista junto con ellos (Mauro, 2026-12-09: "la postura tiene que venir después del post entreno"). Hacerlos, pasarlos o saltearlos NO DEBE cambiar si la sesión queda completa, la XP ni las misiones. Sin candidatos, no se ofrece.

#### TST-F5-072 · feliz
Dado una persona sin test de movilidad y sin zonas declaradas
Cuando se arma los estiramientos
Entonces son 3 estiramientos de movilidad de 60 s, de zonas distintas, que no son los dinámicos del calentamiento

#### TST-F5-073 · negativo
Dado ejercicios bloqueados, zonas declaradas o ejercicios que ya están en el calentamiento o el cierre
Cuando se arma los estiramientos
Entonces no aparece ninguno de esos ni uno de carga alta para esas zonas
Y si no queda ningún candidato, no se ofrece

#### TST-F5-080 · feliz
Dado una sesión solo de empuje y otra solo de piernas, sin test de movilidad
Cuando se arma los estiramientos de cada una
Entonces la de empuje empieza por estiramientos de hombros y de columna torácica y la de piernas por cadera y tobillos
Y las dos tienen 3 estiramientos de 60 s de zonas distintas, sin los dinámicos ni lo que ya está en el calentamiento o el cierre

#### TST-F5-074 · feliz
Dado una sesión de fuerza con estiramientos y refuerzo de postura
Cuando la persona llega al último ejercicio y toca "Seguir con los estiramientos"
Entonces ve solo los estiramientos, marcados como opcionales, sin el refuerzo de postura
Y puede terminar la sesión sin hacerlos

#### TST-F5-081 · feliz
Dado la misma sesión en la etapa de los estiramientos
Cuando la persona toca "Listo" en el último estiramiento, o "Saltear los estiramientos"
Entonces ve solo el refuerzo de postura, marcado como opcional, con "Terminar sesión" y "Volver a los ejercicios"
Y la sesión indica cuatro etapas en este orden: Calentamiento, Ejercicios, Estiramientos y Refuerzo de postura

#### TST-F5-082 · negativo
Dado una sesión de fuerza con estiramientos y sin refuerzo de postura
Cuando la persona resuelve los estiramientos
Entonces sigue en la etapa de los estiramientos, que es la última, y puede terminar la sesión
Y la sesión indica tres etapas, sin ninguna de postura

## Casos de uso indebido

- Registrar sesiones que no se hicieron para subir de nivel: se permite (es su progreso); el tope de XP por día (PAR-06) y una sesión de fuerza con XP por día (PAR-07) lo limitan.
- Cargar sesiones viejas en masa: hasta 7 días atrás (REQ-F5-14).

## Fuera de alcance de F5

- Notificaciones con la app cerrada.
- Contar reps con la cámara.
- Sincronizar entre dispositivos.
- Registro por voz.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | Sin conexión: REQ-F5-06. Cierre a mitad: REQ-F5-03, 04. Dos pestañas: REQ-F5-07. Almacenamiento: REQ-F5-13. Actualización y migración: diseño base y F9. |
| Tiempo | Sí | Medianoche y 04:00: TST-F5-020. Sesión abierta 12 h: TST-F5-008. Fechas pasadas y futuras: TST-F5-030. Cambio de zona horaria: la sesión guarda la hora local de inicio `[SUPUESTO]`. |
| Reglas | Sí | Entradas inválidas: TST-F5-004. Borrar resta XP: TST-F5-017. |
| Seguridad física | Sí | Dolor: REQ-F5-10. |
| UI | Sí | Doble tap: REQ-F5-05. 360 px, teclado, lector, modo oscuro: REQ-F5-16. |
| Rendimiento | Sí | REQ-F5-15. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: toques, 1 s, 300 ms, 12 h, 7 días, 5.000 series.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.4.0.

### REQ-F5-26 · Entrar directo a la sesión desde el plan · Should

CUANDO la persona toca "Empezar sesión" en el plan, EL SISTEMA NO DEBE mostrarle otra vez la lista de la sesión de hoy con un segundo "Empezar": DEBE pasar directo al chequeo de zonas (REQ-F6-10) o, sin zonas declaradas ni nada que explicar, a la sesión (Mauro, 2026-12-08, auditoría de pantallas: "un toque de más"). Ese toque vale 1 sola vez y por 10 segundos: SI la persona llega a la pantalla de la sesión de cualquier otra forma (una dirección escrita o guardada, recargar, o volver con el botón atrás del navegador), ENTONCES EL SISTEMA DEBE mostrar la lista con "Empezar" y NO DEBE crear ninguna sesión sin un toque que la pida. SI hay algo que avisar antes de empezar (una sesión anterior que se cerró sola, o la semana de descarga cambió), o si hoy no quedan ejercicios para la persona, ENTONCES EL SISTEMA DEBE mostrar la lista con su aviso aunque venga del plan. En esa lista, los ejercicios DEBEN ir plegados bajo "Ver la sesión" y cada uno con "series × repeticiones" en una ficha a la derecha, como en la tarjeta de hoy del plan (REQ-F4-16; Mauro, 2026-12-17: "Sesion de hoy : x no esta al lado derecho como habiamos hablado"). El chequeo de zonas, la adaptación por dolor y lo que se guarda al empezar no cambian.

#### TST-F5-075 · feliz
Dado una persona con zonas declaradas y sesión hoy
Cuando toca "Empezar sesión" en el plan
Entonces ve el chequeo de zonas, sin la lista con "Empezar" en el medio, y todavía no se creó ninguna sesión
Y sin zonas declaradas, el mismo toque abre la sesión con 1 sola sesión creada

#### TST-F5-076 · negativo
Dado una persona sin zonas declaradas que entra a la pantalla de la sesión por su dirección, recargando o con el botón atrás después de haber entrado desde el plan
Cuando la pantalla termina de cargar
Entonces ve la lista de la sesión de hoy con "Empezar" y no se creó ninguna sesión

#### TST-F5-077 · borde
Dado una persona cuya sesión anterior se cerró sola por abandono, o a la que hoy no le quedan ejercicios
Cuando toca "Empezar sesión" en el plan
Entonces ve la lista con el aviso que corresponde y no se saltea

#### TST-F5-139 · feliz
Dado una persona que entra a la pantalla de la sesión sin el toque del plan
Cuando ve la lista de la sesión de hoy
Entonces los ejercicios están plegados bajo "Ver la sesión", se abren con 1 toque y cada uno tiene "series × repeticiones" en una ficha a la derecha

### REQ-F5-20 · Buscar una versión nueva · Should

CUANDO la app vuelve a estar a la vista, o recupera la conexión, o pasan 30 minutos abierta, EL SISTEMA DEBE buscar si hay una versión nueva, sin esperar a que la persona la cierre y la abra de nuevo (D87). NO DEBE buscar sin conexión ni más de una vez por minuto, y no cambia cuándo se ofrece aplicarla (REQ-F5-06, DES-D1-04). Medida: como máximo 1 búsqueda por minuto.

#### TST-F5-051 · feliz
Dado la app instalada y abierta con una versión nueva ya publicada
Cuando la persona vuelve a la app desde otra aplicación
Entonces la app busca la versión nueva y, si la hay, muestra "Hay una versión nueva"

#### TST-F5-052 · negativo
Dado la app sin conexión o con una búsqueda hecha hace menos de un minuto
Cuando la persona vuelve a la app
Entonces no se hace otra búsqueda

### REQ-F5-21 · Referencia del ejercicio, y calentamiento y cierre opcionales · Should

EL calentamiento y el refuerzo de postura de una sesión de fuerza DEBEN presentarse como bloques opcionales con su propio apartado: de a un ejercicio, con su ilustración, sus pasos y su tiempo, y con "Listo" y "Pasar" por ejercicio y "Saltear" para todo el bloque (D102). Pasar, saltear o no hacer un bloque NO DEBE cambiar si la sesión de fuerza queda completa ni bloquear "Terminar". CADA ejercicio que se hace en la sesión (de fuerza, del calentamiento o del cierre) DEBE mostrar su ilustración y la explicación de la ficha (cómo se hace, errores comunes y cuándo parar), sin salir de la sesión; un ejercicio propio sin ficha no muestra nada de eso. La ilustración y el texto son los de la ficha del ejercicio. Durante la sesión la explicación arranca plegada y se abre con un toque, para que los botones de la serie queden cerca; en las pruebas de la evaluación también arranca plegada, con "Cuándo parar" a la vista fuera del plegable (D134, REQ-F1-10). El refuerzo de postura NO DEBE estar a la vista mientras se hacen los ejercicios de fuerza: se ofrece desde el último ejercicio de fuerza con "Seguir con el refuerzo de postura", y desde ahí se puede volver a los ejercicios. Sin estiramientos ni refuerzo de postura, no se ofrece nada después del último ejercicio. LA sesión de fuerza DEBE mostrar una etapa por vez, en este orden: el calentamiento, los ejercicios de fuerza los estiramientos (REQ-F5-25) y el refuerzo de postura (REQ-F4-05), cada uno en su etapa cuando la sesión lo tiene. Mientras se ve el calentamiento NO DEBEN estar a la vista los ejercicios de fuerza ni su progreso; al resolver el calentamiento (hecho, pasado o salteado) se pasa a los ejercicios. Los bloques opcionales de la sesión de fuerza NO DEBEN mostrar la lista de los ejercicios que vienen: se ve el ejercicio actual y, si la persona no lo quiere hacer, lo pasa o saltea el bloque (Mauro, 2026-12-09: "esa lista sobra"). La sesión DEBE indicar en qué etapa está. Una sesión sin calentamiento, con el calentamiento ya marcado entero o con alguna serie de fuerza ya registrada arranca en los ejercicios. `[SUPUESTO: al resolver el último ejercicio del calentamiento se pasa solo a los ejercicios, sin un toque más, y no se vuelve atrás al calentamiento (lo pasado o salteado reaparece solo al reabrir la sesión sin series registradas); el indicador de etapas no es tocable; al resolver los estiramientos se pasa solo al refuerzo de postura, igual que del calentamiento a los ejercicios; la sesión de movilidad conserva su lista plegada, que es donde se corrigen sus marcas. Lo mira Mauro.]`

#### TST-F5-053 · feliz
Dado una sesión de fuerza con calentamiento de 3 ejercicios
Cuando la persona la abre
Entonces ve el apartado "Calentamiento" marcado como opcional, con el primer ejercicio, su ilustración y sus pasos
Y al tocar "Listo" queda marcado y ve el segundo

#### TST-F5-054 · negativo
Dado el mismo calentamiento
Cuando la persona toca "Saltear el calentamiento"
Entonces ninguno queda marcado como hecho y el apartado deja de ofrecer ejercicios
Y la sesión de fuerza se puede hacer y terminar igual, y queda completa si se hicieron todas las series

#### TST-F5-055 · feliz
Dado una sesión de fuerza con un ejercicio de la biblioteca
Cuando la persona ve el ejercicio actual
Entonces ve su explicación ("Cómo se hace", "Errores comunes" y "Cuándo parar") además de la carga y las series
Y lo mismo ve en la prueba de flexiones, en la plancha y en cada marca de fuerza que se pide

#### TST-F5-066 · feliz
Dado una sesión de fuerza con un ejercicio de la biblioteca
Cuando la persona ve el ejercicio actual o un ejercicio del calentamiento
Entonces "Cómo se hace" está plegado y se abre con un toque
Y en la prueba de flexiones también arranca plegado (D134)

#### TST-F5-067 · feliz
Dado una sesión de fuerza de 2 ejercicios con refuerzo de postura
Cuando la persona está en el primero
Entonces no ve el refuerzo de postura ni el botón para ir a él
Y en el último ejercicio "Seguir con el refuerzo de postura" muestra el cierre, sin el formulario de la serie, con "Terminar sesión" disponible y "Volver a los ejercicios"
Y sin refuerzo de postura, el último ejercicio no ofrece nada después y se termina igual

#### TST-F5-078 · feliz
Dado una sesión de fuerza recién empezada, con calentamiento, 2 ejercicios y estiramientos
Cuando la persona la abre
Entonces ve solo el calentamiento, sin el progreso ni las series de los ejercicios de fuerza, y la sesión indica que está en la etapa del calentamiento
Y el calentamiento, los estiramientos y el refuerzo de postura no ofrecen ninguna lista de los ejercicios que vienen
Y al tocar "Listo" en el último ejercicio del calentamiento, o "Saltear el calentamiento", ve solo los ejercicios de fuerza, sin el calentamiento

#### TST-F5-079 · negativo
Dado una sesión de fuerza sin calentamiento
Cuando la persona la abre
Entonces ve directo los ejercicios de fuerza
Y lo mismo pasa al reabrir una sesión que ya tiene una serie de fuerza registrada o el calentamiento marcado entero
Y en ningún caso el calentamiento bloquea "Terminar sesión"

#### TST-F5-056 · negativo
Dado un ejercicio propio de la persona, que no tiene ficha
Cuando se muestra en la sesión
Entonces no aparece ninguna explicación ni ilustración inventada y se puede registrar igual

### REQ-F5-27 · Ejercicios a un lado · Should

EN un ejercicio de la biblioteca marcado como unilateral (D140), EL SISTEMA DEBE mostrar "por lado" junto a la carga y junto a las reps (o los segundos) de la serie, a la vista y como descripción accesible de cada campo, sin cambiar su nombre ni tapar nada a 360 px. DEBE ofrecer anotar las reps de cada lado como paso opcional, detrás de 1 toque ("Anotar cada lado"), con un campo para la izquierda y otro para la derecha, de 1 a 100 y con botones de más y menos de 44 px o más; las dos arrancan en las reps que había. Con los dos lados anotados, la serie DEBE guardar las reps de cada lado y, como reps, las del lado con menos: la regla de subida de carga (PAR-30), el 1RM estimado (PAR-24), el volumen, la XP y los puntajes cuentan el peor lado (D140). SI la persona no anota los lados, ENTONCES la serie DEBE registrarse con los mismos toques y guardarse igual que antes, y las reps valen para cada lado. Las series ya guardadas NO DEBEN cambiar ningún número que la persona ya vio. EL SISTEMA NO DEBE mostrar "por lado" ni el paso de los lados en un ejercicio que no es unilateral, en uno propio, ni en modo segundos (el paso de los lados). La copia de los datos DEBE incluir las reps de cada lado y seguir aceptando copias sin ellas; una copia con lados fuera de rango o que no coinciden con las reps se rechaza entera (D27). Al importar, DEBE guardar solo la izquierda y la derecha y, SI la serie es de un ejercicio que no es unilateral, ENTONCES DEBE limpiar los lados y dejar la serie con sus reps, sin rechazar el archivo. La lista de series hechas NO DEBE mostrar lados en un ejercicio que no es unilateral. Los topes, los PAR y las demás reglas no cambian. `[SUPUESTO: los 35 ejercicios marcados salen de leer los pasos de cada ficha (tabla en DES-F5-08); los ejercicios propios nunca son unilaterales; los de core que alternan en el lugar (dead bug, bird dog, crunch con giro, marcha) y los que mueven los dos lados a la vez no lo son; la planilla de series (REQ-F9-13) sigue con una sola columna de reps; la serie siguiente del mismo ejercicio arranca con los lados abiertos si la anterior los tenía; "Mismas reps en los dos lados" cierra el paso y deja las reps del lado válido con menos, o las reps vacías para completar si ningún lado es válido. Lo revisa Mauro.]`

#### TST-F5-112 · feliz
Dado una sesión a 360 px con "Sentadilla búlgara con mancuernas", que es unilateral
Cuando la persona ve la serie
Entonces ve "por lado" junto a la carga y junto a las reps, entero y sin tapar ningún campo, y sin scroll horizontal
Y los campos siguen llamándose "Carga (kg)" y "Repeticiones", con "por lado" en su descripción

#### TST-F5-113 · feliz
Dado la misma serie con 10 reps
Cuando toca "Anotar cada lado", deja la izquierda en 10, baja la derecha a 8, elige el RIR y toca "Hecha"
Entonces se guarda la serie con reps 8 y 10 a la izquierda y 8 a la derecha
Y la lista de series hechas dice "izq. 10 · der. 8"

#### TST-F5-114 · negativo
Dado un ejercicio que trabaja los dos lados a la vez (press banca con barra, curl con mancuernas), uno de core que alterna en el lugar (dead bug) o un ejercicio propio
Cuando la persona ve la serie
Entonces no ve "por lado" ni "Anotar cada lado"
Y si una serie de ese ejercicio trae lados guardados, la lista de series hechas muestra sus reps, sin los lados

#### TST-F5-115 · negativo
Dado el paso de los lados abierto
Cuando la persona escribe 0 o 101 en un lado y toca "Hecha"
Entonces no se guarda nada, el lado queda marcado con "Las repeticiones van de 1 a 100." y el foco va a él
Y la base rechaza una serie cuyas reps no son las del lado con menos, o con lados en modo segundos

#### TST-F5-116 · borde
Dado un ejercicio unilateral
Cuando la persona registra la serie sin abrir el paso de los lados
Entonces la registra con los mismos toques de siempre y se guarda sin reps de cada lado, igual que antes
Y la lista de series hechas dice "10 por lado"

#### TST-F5-117 · feliz
Dado un ejercicio unilateral con rango de 8 a 12 y todas las series en 12, una con 12 a la izquierda y 11 a la derecha
Cuando se calcula la carga de la próxima sesión
Entonces no sube, porque cuenta el lado con 11
Y con 12 en los dos lados de todas las series sube igual que sin lados anotados

#### TST-F5-118 · feliz
Dado una serie de 20 kg con 10 a la izquierda, 8 a la derecha y RIR 0
Cuando se estima el 1RM
Entonces es 25,33 kg, el de 8 reps

#### TST-F5-119 · borde
Dado un historial con series guardadas antes de este cambio, sin reps de cada lado
Cuando se calculan la carga sugerida, el 1RM, el volumen (series por grupo y por zona) y la XP
Entonces dan los mismos números que antes, y los mismos que con esas series anotadas por lado con sus reps como lado peor
Y una serie con lados que no coinciden con sus reps queda para revisar y no hace subir la carga

#### TST-F5-120 · borde
Dado una serie con 10 a la izquierda y 8 a la derecha
Cuando la persona exporta sus datos y los vuelve a importar
Entonces la serie vuelve con sus dos lados
Y una copia vieja sin lados se importa igual, y una con lados fuera de rango o que no coinciden con las reps se rechaza entera sin tocar nada
Y una copia con lados en un ejercicio que no es unilateral se importa con esa serie sin lados, y de los lados solo se guardan la izquierda y la derecha

#### TST-F5-121 · borde
Dado una serie guardada con los dos lados
Cuando arranca la serie siguiente del mismo ejercicio
Entonces arranca con los lados abiertos y los mismos números
Y al tocar "Mismas reps en los dos lados" se cierra el paso y quedan como reps las del lado con menos
Y si un lado está vacío o fuera de rango quedan las del otro, y si ninguno es válido las reps quedan vacías y "Hecha" no guarda hasta completarlas

#### TST-F5-122 · borde
Dado los pasos de cada ejercicio de fuerza de la biblioteca
Cuando un paso dice "cambiá de lado", "cambiá de pierna", "cambiá de brazo", "cambiá de mano" o "del otro lado"
Entonces el ejercicio está marcado como unilateral, salvo los que alternan en el lugar en cada repetición (dead bug, bird dog, crunch con giro), que se excluyen con su motivo
Y cada unilateral que no lo dice en sus pasos está en una lista con el motivo de por qué trabaja un lado por vez

### REQ-F5-28 · Malestar al empezar · Should

MIENTRAS la sesión de fuerza no tiene ninguna serie, EL SISTEMA DEBE ofrecer "Hoy me siento mal": dice que con fiebre, vómitos o dolor de cuerpo conviene descansar, cuándo llamar a emergencias, y deja descansar (la sesión recién abierta se descarta) o seguir. No pregunta qué tiene ni lo guarda. `[SUPUESTO D154]` los textos los revisa un profesional (PAR-45).

#### TST-F5-152 · feliz
Dado una sesión recién abierta, sin series
Cuando la persona toca "Hoy me siento mal" y después "Descansar hoy"
Entonces ve qué conviene hacer, con el 107 y el 911
Y la sesión se descarta

#### TST-F5-153 · negativo
Dado una sesión con una serie hecha
Cuando la persona la mira
Entonces no ve "Hoy me siento mal", porque descansar borraría lo entrenado, y sigue "Terminar sesión"

### REQ-F5-29 · Cronómetro en los ejercicios por tiempo · Should

DONDE un ejercicio se anota en segundos, EL SISTEMA DEBE ofrecer un cronómetro al lado del campo: 5 segundos para acomodarse, la cuenta a la vista y "Paré", que anota los segundos. El campo se puede seguir llenando a mano. A los 600 segundos para solo. `[SUPUESTO D154]`

#### TST-F5-154 · feliz
Dado una serie de un ejercicio por segundos
Cuando la persona toca el cronómetro, se acomoda y a los 30 segundos toca "Paré"
Entonces el campo queda en 30

#### TST-F5-155 · negativo
Dado el cronómetro en los segundos para acomodarse
Cuando la persona toca "Cancelar"
Entonces no se anota nada
Y si lo deja correr, para solo a los 600 segundos y anota una sola vez

### REQ-F5-30 · Retomar lo que había en pantalla · Should

SI el teléfono cierra o recarga la app en plena sesión, ENTONCES EL SISTEMA DEBE volver al ejercicio que la persona estaba mirando, con la serie a medio cargar tal como estaba. Eso vive solo mientras la pestaña siga abierta: no va a la base, al respaldo ni a otro dispositivo, y se borra al confirmar la serie, terminar o descartar. `[SUPUESTO D154]`

#### TST-F5-156 · feliz
Dado el segundo ejercicio a la vista, con carga, repeticiones, RIR y dolor cargados y sin confirmar
Cuando la app se recarga
Entonces muestra ese ejercicio con los mismos valores

#### TST-F5-157 · negativo
Dado una serie ya confirmada, o algo guardado de otra sesión o ilegible
Cuando la app se recarga
Entonces la serie siguiente aparece como siempre, sin esos valores
