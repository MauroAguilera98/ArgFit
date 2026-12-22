---
version: 0.17.0
---

# F3 · Evaluación inicial y re-test (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.2.1).** Deriva de `specs/01-alcance.md` 0.4.0 (F3, PAR-20, PAR-23 a PAR-28, PAR-39, PAR-40, PAR-57). Los puntajes y rangos que salen de estos tests se muestran en F7; acá se especifica cómo se toman y se guardan las medidas.

Changelog: 0.17.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F3-03, 5 segundos para acomodarse antes de la plancha (TST-F3-058). 0.16.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F3-03, por dónde empezar con 0 flexiones (TST-F3-057). 0.15.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F3-03, la prueba de resistencia no pide el máximo, no se toma con el modo prudente y cuida la zona lumbar y lo que duele hoy (TST-F3-053 a 056). 0.14.0 (2026-12-11) D138 (Mauro (2026-12-11): "En el test de fuerza, los ejercicios con barra se carga el peso de la barra mas los discos o solo los discos?"): REQ-F3-04, en los ejercicios base con barra el campo pide la carga total con la barra incluida y lo dice con una etiqueta con ícono, igual que la sesión (TST-F3-051 y 052). 0.13.0 (2026-12-11) Pedido de Mauro ("al no hacerlo y darle al boton para finalizar el marcado de peso/reps debe recalcar los recuadros faltantes en rojo y llevarlos hasta el más cercano al inicio de ellos, para que mientras baje, vea todos los que faltan"): REQ-F3-04, al guardar con datos faltantes o mal escritos se marcan todos los campos con problema a la vez y se lleva a la persona al primero de arriba (TST-F3-048 a 050). 0.12.0 (2026-12-11) D137 (Mauro (2026-12-11): "El checkeo de postura no muestra las nuevas imagenes", y en la tarjeta: "Incluidas, tope a 1,7 MB"): REQ-F3-01 y REQ-F3-02, las guías de movilidad y postura usan las ilustraciones nuevas con la marca encima y, sin imagen nueva, la figura de contorno (TST-F3-045 a 047; el requisito no cambia). 0.11.0 (2026-12-11) Pedido de Mauro con captura ("Estas pantallas en cada test estan de mas creo. Analiza si no es mejor volver directamente a 'resultado de tus tests' y que al apretar Volver no vuelva al test que acabo de terminar, sino a mi perfil"): REQ-F3-09, al terminar cualquier test se pasa directo al resultado con una confirmación, salvo con el corte por dolor lumbar, y "Volver" desde ahí no reabre el test (TST-F3-042 a 044); REQ-F3-04, TST-F3-036 se comprueba en el resultado en vez de en una pantalla propia de marcas guardadas (misma comprobación). 0.10.0 (2026-12-10) Mauro, revisión de pantallas ("si, podes mostrarlo arriba o como un pop up"): REQ-F3-04 y TST-F3-041, en las marcas de fuerza "Cuándo parar" se lee una sola vez arriba, a la vista, en vez de repetido en cada ejercicio. 0.9.0 (2026-12-10) D134 (Mauro (2026-12-10): "La marca de fuerza aparece el 'como se hace' desplegado. Los desplegados siempre empiezan cerrados, guardalo como regla general. Además, dejá que se vea un resumen de la ultima marca como en movilidad y demas. Por ultimo, las medidas estan bien optimizadas pero esos textos que dicen 'antes x' donde x es la marca anterior en las mediciones no tiene que ir"): REQ-F3-09 y REQ-F3-06, el resultado ya no muestra el puntaje anterior (TST-F3-015 y 034 reescritos, TST-F3-037) y suma el resumen de las últimas marcas de fuerza (TST-F3-038 y 039); REQ-F3-03 y REQ-F3-04, "Cómo se hace" arranca cerrado, con "Cuándo parar" a la vista (TST-F3-040 y 041). 0.8.0 (2026-12-10) Pedido de Mauro con capturas ("Estas pantallas necesitan optimizarse y mejorarlas visualmente con la temática de la app"): REQ-F3-09, cada test en su tarjeta con una sola acción, fecha escrita y la tabla de rangos una sola vez (TST-F3-034 y 035); REQ-F3-04, el 1RM estimado de cada marca guardada a la vista (TST-F3-036). 0.7.0 (2026-12-10) D132 (pedido de Mauro): REQ-F3-04, en las dominadas el resultado se muestra como lastre y, con dos mancuernas, la carga se pide y se muestra por mancuerna (TST-F3-029 a 033). 0.6.0 (2026-12-09) D130: el cierre de postura se llama "Refuerzo de postura" y la vuelta a la calma, "Estiramientos"; solo cambia el nombre. 0.5.0 (2026-12-08) D119: REQ-F3-02, el chequeo de postura pasa a 3 ítems; los chequeos con pelvis se calculan sin ella (TST-F3-004 reescrito, TST-F3-028). 0.4.1 (2026-12-08) D113: el aviso de la prueba de flexiones nombra hombro, codo o muñeca (codo y muñeca son dos zonas). 0.4.0 (2026-12-07) D107 `[SUPUESTO]`: las consignas del test de movilidad nombran la compensación a evitar, nota de cómo medir y nota del chequeo de postura (TST-F3-027); los cortes no cambian. 0.3.0 (2026-12-07) D83: recorrido de mediciones con barra de progreso y puntajes como tarjetas (REQ-F3-01, TST-F3-025 y 026). 0.2.1 (2026-12-02) OK de Mauro. 0.2.0 (2026-12-02) REQ-F3-09: pantalla de resultado con puntaje global y por zona de 0 a 100, a partir de la referencia que pasó Mauro; las pruebas siguen siendo de 0 a 4 (PAR-26 no cambia). 0.1.1 (2026-12-02) D16 respondida: criterios como están. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que empieza, quiero saber en 10 minutos cómo está mi movilidad, mi postura y mi resistencia, para que la app me recomiende qué trabajar.
- Como persona que entrena hace un mes, quiero repetir el test y comparar, para ver si mejoré.
- Como persona con una zona sensible, quiero que ningún test me pida algo que me lastime.

## Pruebas

Criterios `[SUPUESTO: armados por Claude con pruebas de autoevaluación de uso público; los aprueba Mauro con D16]`. Cada prueba tiene una imagen guía con las marcas de cada puntaje. Ninguna carga la zona lumbar (PAR-26) ni pide un máximo de fuerza.

**Movilidad (PAR-26), 0 a 4 por lado; la zona vale el lado peor.**

| Zona | Prueba | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|---|
| Hombros | Espalda, cadera y cintura contra la pared, brazo estirado sube por delante con el pulgar arriba, sin arquear la espalda | < 90° | 90–119° | 120–149° | 150–169° | Toca la pared (≥ 170°) |
| Columna torácica | Sentado con las rodillas juntas, palo sobre los hombros, girar el tronco sin mover la cadera | < 15° | 15–29° | 30–44° | 45–59° | ≥ 60° |
| Cadera | Sentado al borde de una silla, llevar el pie hacia afuera con la rodilla quieta, sin despegar la cola ni inclinar el tronco (rotación interna) | < 10° | 10–19° | 20–29° | 30–39° | ≥ 40° |
| Isquiotibiales | Boca arriba, elevar una pierna recta con el pie suelto, sin doblar la rodilla, girar la cadera ni despegar la otra | < 45° | 45–59° | 60–69° | 70–79° | ≥ 80° |
| Tobillos | Descalzo, rodilla a la pared sin despegar el talón: distancia máxima del dedo gordo a la pared con la rodilla tocando | < 2 cm | 2–4 cm | 5–7 cm | 8–11 cm | ≥ 12 cm |

**Postura (PAR-27), test de pared, 0 a 3 por ítem:** cabeza (la nuca toca la pared sin levantar el mentón), hombros (los dos tocan la pared sin forzar), zona lumbar (entra justo una mano plana). El ítem de pelvis se sacó (D119). 3 = cumple sin esfuerzo, 2 = cumple con esfuerzo, 1 = casi, 0 = lejos.

**Resistencia (PAR-28):** flexiones seguidas con buena técnica (40 = 100 puntos) y plancha frontal (180 s = 100 puntos), cada una con tope de 100.

**Fuerza (PAR-23, PAR-24), opcional:** una serie reciente de 1 a 10 reps por ejercicio base, más el peso corporal.

Ejemplos (calculados con un script; los puntajes son enteros redondeados hacia abajo `[SUPUESTO: hacia abajo para no inflar, P5]`):

| Caso | Cálculo | Puntaje |
|---|---|---|
| Movilidad 2, 3, 1, 2, 3 | 100 × 11 ÷ 20 | 55 |
| Postura 2, 1, 3 | 100 × 6 ÷ 9 = 66,7 | 66 |
| Resistencia: 20 flexiones y 90 s | (50 + 50) ÷ 2 | 50 |
| Resistencia: 30 flexiones y 200 s | (75 + 100) ÷ 2 = 87,5 | 87 |
| Resistencia: sin flexiones, 90 s | solo la plancha | 50 |

## Requisitos

### REQ-F3-01 · Test de movilidad · Must

EL SISTEMA DEBE guiar el test de movilidad de las 5 zonas, por lado, con la imagen guía y los criterios de la tabla, guardar el puntaje de 0 a 4 de cada lado y calcular cada zona con el lado peor. Cada pantalla DEBE recordar que se para ante dolor.

#### TST-F3-001 · feliz
Dado una persona que empieza el test de movilidad
Cuando responde las 10 mediciones (5 zonas por 2 lados)
Entonces queda guardado cada lado y cada zona con su lado peor

#### TST-F3-002 · negativo
Dado una persona en la medición de isquiotibiales derecho
Cuando intenta avanzar sin elegir un puntaje
Entonces el sistema le pide elegir uno o marcar "no la hice"
Y no avanza

#### TST-F3-003 · borde
Dado hombros 4 y 1 por lado
Cuando se calcula la zona
Entonces la zona hombros vale 1 y se marca la asimetría

EL recorrido de mediciones DEBE mostrar el avance como una barra con su valor en texto ("Medición N de M") y cada puntaje como una tarjeta de al menos 44 px con el número y su criterio, marcada cuando está elegida (D83). No cambia los puntajes, los criterios, el recordatorio de dolor ni lo que se guarda.

#### TST-F3-025 · feliz
Dado una persona en la medición 7 de 10 del test de movilidad
Cuando se muestra la pantalla
Entonces ve una barra de progreso con valor 7 sobre 10 y el texto "Medición 7 de 10"
Y cada puntaje es un botón de al menos 44 px con su número y su criterio
Y al tocar uno queda marcado como elegido

#### TST-F3-026 · negativo
Dado una persona que no eligió ningún puntaje
Cuando toca "Seguir"
Entonces ve el aviso de elegir uno o saltear
Y la barra sigue en el mismo valor y no se guarda nada

#### TST-F3-027 · feliz
Dado una persona que abre el test de movilidad o el chequeo de postura
Cuando ve una medición
Entonces el test de movilidad dice cómo medir sin compensar y cada consigna nombra qué no hacer
Y el chequeo de postura aclara que es una referencia y no un diagnóstico

### REQ-F3-02 · Chequeo de postura · Must

EL SISTEMA DEBE guiar el chequeo de postura de 3 ítems (cabeza, hombros y zona lumbar) con imagen guía y guardar el puntaje de 0 a 3 de cada uno. CUANDO un chequeo guardado o importado trae también el ítem de pelvis (anterior a D119), EL SISTEMA DEBE conservar ese valor y calcular la medida solo con los 3 ítems. La primera vez que se abre la app con esta regla, EL SISTEMA DEBE rehacer una sola vez los puntajes de Postura ya guardados con los 3 ítems, sin festejar ni avisar un rango nuevo por ese recálculo (D119).

#### TST-F3-004 · feliz
Dado una persona que hace el chequeo de postura
Cuando responde 2, 1 y 3
Entonces quedan guardados los 3 ítems, no se pregunta por la pelvis y la medida da 66 puntos

#### TST-F3-005 · negativo
Dado el mismo chequeo
Cuando la persona deja un ítem sin responder
Entonces el chequeo queda incompleto y no se calcula la medida de postura

#### TST-F3-028 · negativo
Dado un chequeo guardado antes de D119 con cabeza 2, hombros 1, lumbar 3 y pelvis 0
Cuando se calcula la medida de Postura o se importa un respaldo con ese chequeo
Entonces la medida da 66 puntos (sin la pelvis), el valor de pelvis sigue guardado y el respaldo se importa
Y al abrir la app el puntaje guardado de 58 pasa a 66 una sola vez, sin festejo de rango, y la base local da lo mismo que exportar e importar

#### TST-F3-045 · feliz
Dado una persona que hace el chequeo de postura
Cuando llega a la medición "Cabeza"
Entonces ve la ilustración nueva de la guía, con el aro de la marca sobre la cabeza
Y la imagen viene con la app (se ve sin conexión)

#### TST-F3-046 · negativo
Dado una guía sin imagen nueva o cuya imagen no carga
Cuando la persona llega a esa medición
Entonces ve la figura de contorno de siempre con su marca, nunca una imagen rota ni un recuadro vacío

#### TST-F3-047 · borde
Dado una persona con "reducir movimiento" en el test de movilidad de hombros
Cuando ve la guía
Entonces ve la imagen entera y quieta, con los cuatro puntos numerados sobre las dos figuras

### REQ-F3-03 · Prueba de resistencia · Must

EL SISTEMA DEBE tomar la prueba de flexiones (cantidad, 0 a 100) y la de plancha con un cronómetro en pantalla y un botón grande de "paré" (0 a 600 s). La plancha DEBE cortarse y guardar el tiempo hasta ahí si la persona marca dolor lumbar. SI la persona tiene declarada hombro, codo o muñeca (D113), ENTONCES EL SISTEMA DEBE avisar que la prueba de flexiones carga esa zona y ofrecer saltearla; sin flexiones, la medida usa solo la plancha.

En las pruebas de flexiones y de plancha, la explicación de cómo se hace el ejercicio DEBE arrancar cerrada (REQ-F1-10, D134) y el texto de cuándo parar DEBE quedar a la vista sin abrir nada.

#### TST-F3-006 · feliz
Dado una persona sin zonas declaradas
Cuando hace 20 flexiones y sostiene la plancha 90 s
Entonces quedan guardados 20 y 90 s, y la medida da 50

#### TST-F3-007 · negativo
Dado una persona en la plancha a los 45 s
Cuando toca "me duele la zona lumbar"
Entonces el cronómetro se detiene y queda guardado 45 s
Y se muestra el recordatorio de consultar si el dolor sigue

#### TST-F3-008 · negativo
Dado una persona con zona hombro declarada
Cuando llega a la prueba de flexiones
Entonces ve el aviso y la opción de saltearla
Y si la saltea, la medida usa solo la plancha

#### TST-F3-009 · borde
Dado una persona que escribe 150 flexiones o una plancha de 700 s
Cuando confirma
Entonces el sistema rechaza el valor y muestra el rango válido

#### TST-F3-040 · negativo
Dado una persona que llega a la prueba de plancha o a la de flexiones
Cuando la pantalla se abre
Entonces "Cómo se hace" está cerrado
Y el texto de "Cuándo parar" de ese ejercicio se lee sin abrir nada

Ninguna de las dos pruebas DEBE pedir el máximo: la consigna dice que se pare cuando la técnica se rompe o quedan 1 o 2 flexiones, y en la plancha cuando se cae la cadera, sin aguantar la respiración. SI el modo prudente está activo (PAR-47), ENTONCES EL SISTEMA NO DEBE tomar la prueba y DEBE decir que queda para cuando haya visto bueno médico. SI la zona lumbar está declarada o duele hoy, o la plancha está en pausa por dolor, ENTONCES DEBE avisar y ofrecer dejarla para después; el aviso de las flexiones vale también para una zona que duele hoy y para las flexiones en pausa. Mientras corre la plancha la pantalla NO DEBE apagarse, y "Paré" en el primer segundo no cuenta. `[SUPUESTO D154: los textos y el criterio los revisa un profesional, PAR-45]`

#### TST-F3-056 · negativo
Dado una persona con el modo prudente activo
Cuando abre la prueba de resistencia
Entonces no ve flexiones ni plancha, y lee que queda para cuando tenga el visto bueno de un médico
Y con el visto bueno confirmado la prueba se abre

#### TST-F3-053 · riesgo
Dado una persona sin zonas declaradas
Cuando ve las consignas de flexiones y de plancha
Entonces dicen cuándo parar antes del límite y ninguna pide todas las que pueda

#### TST-F3-054 · negativo
Dado una persona con la zona lumbar declarada, o con la plancha en pausa por dolor
Cuando llega a la plancha
Entonces ve el aviso y puede dejarla para después, con las flexiones ya guardadas

#### TST-F3-055 · borde
Dado una persona en la plancha hace menos de 1 segundo
Cuando toca "Paré" sin querer
Entonces la plancha sigue y no se guarda 0
Y "Me duele la zona lumbar" vale desde el primer instante

CUANDO el resultado es de 0 flexiones, EL SISTEMA DEBE decir en la tarjeta de Resistencia por dónde empezar: las flexiones inclinadas. La medida no cambia.

#### TST-F3-057 · borde
Dado un test de resistencia con 0 flexiones
Cuando la persona ve su resultado
Entonces la tarjeta le sugiere sumar flexiones inclinadas a su rutina
Y con 1 flexión, o si las salteó, no dice nada

CUANDO la persona empieza la plancha, EL SISTEMA DEBE darle 5 segundos para acomodarse, a la vista, y contar recién después `[SUPUESTO D154: 5 s]`.

#### TST-F3-058 · borde
Dado la plancha del test de resistencia
Cuando la persona toca "Empezar"
Entonces ve los 5 segundos para acomodarse y "Paré" todavía no guarda nada
Y el tiempo guardado no cuenta esos 5 segundos

### REQ-F3-04 · Marcas de fuerza opcionales · Should

EL SISTEMA DEBE permitir cargar, para cada ejercicio base de PAR-25, una serie reciente de 1 a 10 reps (carga y reps) y el peso corporal (30 a 250 kg), y guardar el 1RM estimado por PAR-24. EL SISTEMA NO DEBE pedir ni proponer una prueba de máximo (1 rep al fallo). SI un ejercicio base tiene carga alta para una zona declarada, ENTONCES no se pide su marca y se ofrece la de su alternativa.

EN las dominadas, EL SISTEMA DEBE pedir solo el lastre (vacío o 0 = sin lastre) y aclarar que el peso corporal lo suma la app; el 1RM se estima y se guarda con peso corporal + lastre (PAR-25), y el resultado DEBE mostrarse como lastre (1RM estimado menos peso corporal), con el total contando el peso corporal al lado (D132). EL SISTEMA NO DEBE usar esa marca, que incluye el peso corporal, como carga sugerida en kg de ningún ejercicio. EN un ejercicio base con barra, EL SISTEMA DEBE pedir la carga total con la barra incluida (barra más discos) y decirlo en el campo, igual que en la sesión (D138). EN un ejercicio base que se hace con dos mancuernas, EL SISTEMA DEBE pedir la carga de una sola mancuerna, decirlo en el campo, y mostrar el resultado "por mancuerna": es la misma medida con que se registra y se sugiere la carga de ese ejercicio en la sesión (D132). `[SUPUESTO, lo confirma Mauro]` los textos de ayuda y del resultado, y que en el puntaje de Fuerza la marca con mancuernas se siga comparando tal cual (por mancuerna) con el estándar de PAR-25 hasta que Mauro decida si cuentan las dos.

#### TST-F3-010 · feliz
Dado un peso corporal de 75 kg
Cuando la persona carga sentadilla 80 kg × 8
Entonces queda guardado un 1RM estimado de 101,3 kg

#### TST-F3-011 · negativo
Dado la carga de marcas
Cuando la persona escribe 80 kg × 12
Entonces el sistema explica que solo vale de 1 a 10 reps y no lo guarda

#### TST-F3-012 · negativo
Dado una persona con zona lumbar
Cuando abre las marcas de fuerza
Entonces no se le pide sentadilla trasera ni peso muerto convencional
Y se le ofrecen prensa e hip thrust

#### TST-F3-029 · feliz
Dado un peso corporal de 67 kg
Cuando la persona carga dominadas con 5 kg de lastre × 10
Entonces ve "1RM estimado con 29 kg de lastre" y, al lado, "96 kg contando tu peso corporal"
Y queda guardado un 1RM estimado de 96 kg

#### TST-F3-030 · borde
Dado un peso corporal de 67 kg
Cuando la persona carga dominadas sin lastre × 10
Entonces ve "1RM estimado con 22,3 kg de lastre" y, al lado, "89,3 kg contando tu peso corporal"

#### TST-F3-031 · feliz
Dado una persona a la que se le pide el remo con apoyo en el pecho con mancuernas
Cuando abre las marcas de fuerza
Entonces el campo de ese ejercicio dice "Carga por mancuerna" y aclara que es el peso de una sola
Y al cargar 20 kg × 10 ve "1RM estimado 26,6 kg por mancuerna" y queda guardado 26,66 kg
Y los ejercicios con barra o máquina siguen diciendo "Carga", sin "por mancuerna"

#### TST-F3-032 · negativo
Dado la carga de marcas con las dominadas a la vista
Cuando la persona escribe un lastre que no es un número, o carga las dominadas sin un peso corporal válido
Entonces el sistema lo explica y no guarda nada

#### TST-F3-033 · negativo
Dado una marca de dominadas guardada de 96 kg (peso corporal + lastre)
Cuando la app sugiere la primera carga de las dominadas o de las dominadas con lastre
Entonces no sugiere una carga en kg que salga de esa marca
Y con una marca de remo con mancuernas de 26,66 kg por mancuerna, la primera carga sugerida de ese remo es 14 kg por mancuerna (60 % hacia abajo al paso de 2 kg)

CUANDO la persona guarda sus marcas, EL SISTEMA DEBE mostrar el 1RM estimado de cada ejercicio cargado en su propio renglón, con el número y su unidad destacados sobre el resto del texto. Se muestra en la tarjeta de Fuerza del resultado de los tests, adonde se pasa directo al guardar (REQ-F3-09).

#### TST-F3-036 · feliz
Dado una persona que guarda las marcas de press de banca y de prensa
Cuando las guarda
Entonces ve el resultado de sus tests, donde cada ejercicio figura en su renglón con su 1RM estimado y la unidad
Y ve la confirmación de que las marcas quedaron guardadas
Y ve, junto a las marcas, que el 1RM es una estimación y no hace falta probarlo

En la carga de marcas, la explicación de cada ejercicio DEBE arrancar cerrada (REQ-F1-10, D134) y el texto de cuándo parar DEBE quedar a la vista sin abrir nada, una sola vez, arriba de la lista de ejercicios: los textos iguales se muestran una vez y, si el de algún ejercicio es distinto, se muestra también, con el nombre de ese ejercicio. Ningún texto de cuándo parar deja de mostrarse.

#### TST-F3-041 · negativo
Dado una persona que abre las marcas de fuerza
Cuando la pantalla se abre
Entonces "Cómo se hace" de cada ejercicio está cerrado y se puede abrir con un toque
Y el texto de "Cuándo parar" de todos los ejercicios se lee arriba de la lista, sin abrir nada y sin repetir los que son iguales

CUANDO la persona toca guardar las marcas y falta un dato o alguno está mal escrito, EL SISTEMA DEBE marcar a la vez todos los campos con problema (borde en el color de error y, debajo de cada uno, un texto que dice qué falta o qué corregir), llevar la pantalla al primero de ellos contando desde arriba y no guardar nada. Falta un dato cuando el peso corporal no es válido, o cuando de un ejercicio se cargó la carga sin las repeticiones o las repeticiones sin la carga (el lastre de las dominadas puede quedar vacío). Un ejercicio sin ningún dato no es un faltante: las marcas son opcionales. La marca de un campo se va cuando la persona lo vuelve a escribir. SI ningún campo con problema queda dentro de un plegable cerrado no se abre nada; SI quedara, EL SISTEMA DEBE abrirlo (REQ-F1-10). `[SUPUESTO, lo confirma Mauro]` los textos de cada campo, el resumen junto al botón y que, sin ninguna marca cargada, no se pinten de rojo los ejercicios vacíos.

#### TST-F3-048 · feliz
Dado la carga de marcas con un peso corporal de 75 kg, sentadilla con carga 80 sin repeticiones y press de banca con 8 repeticiones sin carga
Cuando la persona toca "Guardar marcas"
Entonces las repeticiones de la sentadilla y la carga del press de banca quedan marcadas en rojo, cada una con su texto debajo
Y la pantalla lleva a las repeticiones de la sentadilla, el primer campo con problema contando desde arriba
Y no se guarda ninguna marca

#### TST-F3-049 · negativo
Dado la carga de marcas sin peso corporal y con una marca a medias más abajo
Cuando la persona toca "Guardar marcas"
Entonces el peso corporal y el campo que falta de la marca quedan marcados en rojo, y la pantalla lleva al peso corporal
Y los ejercicios sin ningún dato no se marcan
Y al escribir en un campo marcado, su marca se va y las demás siguen

#### TST-F3-050 · borde
Dado la carga de marcas con un peso corporal válido y ningún ejercicio cargado
Cuando la persona toca "Guardar marcas"
Entonces se explica que hace falta al menos una marca, ningún ejercicio queda en rojo y la pantalla lleva al primer ejercicio
Y no se guarda nada

#### TST-F3-051 · feliz
Dado la pantalla de marcas de fuerza
Cuando la persona mira el campo de carga de la sentadilla, el peso muerto, el press banca o el press militar con barra
Entonces el campo dice que la carga es total, con la barra incluida (por ejemplo "Anotá el total: barra más discos.")

#### TST-F3-052 · negativo
Dado el campo de carga de las dominadas o de un ejercicio con dos mancuernas
Cuando la persona lo mira
Entonces no dice "barra más discos": sigue con la ayuda del lastre o de "por mancuerna"

### REQ-F3-05 · Ningún test es obligatorio · Must

EL SISTEMA DEBE permitir saltear cualquier prueba o el test entero y empezar a entrenar igual. Las recomendaciones de F4 que dependen de un test faltante usan valores neutros `[SUPUESTO: movilidad general sin zona prioritaria, sin refuerzo de postura extra]` y lo dicen.

#### TST-F3-013 · feliz
Dado una persona que terminó el inicio
Cuando toca "hacerlo después" en el test
Entonces llega a su plan y puede empezar una sesión

#### TST-F3-014 · negativo
Dado la misma persona
Cuando abre su plan
Entonces el calentamiento dice que es general porque falta el test de movilidad
Y no inventa una zona débil

### REQ-F3-06 · Re-test e historial · Must

EL SISTEMA DEBE guardar cada test con su fecha sin pisar los anteriores y sugerir el re-test a las 4 semanas del último (PAR-39), sin obligarlo y sin repetir la sugerencia más de una vez por semana. La comparación con los tests anteriores se ve en Evolución (REQ-F10-02), no en la pantalla de resultado (D134).

#### TST-F3-015 · feliz
Dado un test de movilidad hace 28 días
Cuando la persona abre la app
Entonces ve la sugerencia de re-test
Y puede rehacerlo en el momento o dejarlo para después

#### TST-F3-016 · negativo
Dado un test de movilidad hace 20 días
Cuando la persona abre la app
Entonces no ve la sugerencia de re-test

#### TST-F3-017 · borde
Dado una sugerencia de re-test descartada el lunes
Cuando la persona abre la app el jueves
Entonces no la ve de nuevo hasta el lunes siguiente

### REQ-F3-07 · Test a mitad · Must

SI la persona cierra la app en medio de un test, ENTONCES EL SISTEMA DEBE conservar cada medición confirmada y retomar en la primera sin responder; un test incompleto no reemplaza al último completo.

#### TST-F3-018 · feliz
Dado 6 de 10 mediciones de movilidad confirmadas
Cuando la persona cierra la pestaña y vuelve
Entonces retoma en la séptima con las 6 guardadas

#### TST-F3-019 · negativo
Dado un test de movilidad completo de hace un mes y uno nuevo a medias
Cuando se calcula la medida de movilidad
Entonces se usa el de hace un mes

### REQ-F3-08 · Un test nuevo recalcula las recomendaciones · Must

CUANDO la persona termina un test o un re-test, EL SISTEMA DEBE recalcular las recomendaciones de F4 (PAR-57) y mostrar qué cambió, sin cambiar la rutina sin que la persona lo acepte.

#### TST-F3-020 · feliz
Dado un calentamiento de cadera y tobillos
Cuando el re-test muestra hombros como la zona más débil
Entonces la app propone cambiar el calentamiento a hombros y espera que la persona acepte

#### TST-F3-021 · negativo
Dado la misma propuesta
Cuando la persona la rechaza
Entonces el calentamiento sigue siendo de cadera y tobillos

### REQ-F3-09 · Resultado del test en una pantalla · Must

CUANDO la persona termina un test, EL SISTEMA DEBE mostrar en una pantalla: el puntaje global de movilidad de 0 a 100 (el de PAR-26), el puntaje de cada zona de 0 a 100 (zona de 0 a 4 × 25, con el lado peor), el de postura y el de resistencia, cada uno con su rango y su color según PAR-21, la fecha, la asimetría por zona (si los lados difieren en 2 o más), cuántos días faltan para el re-test sugerido (PAR-39) y la opción de rehacerlo ahora. La pantalla NO DEBE mostrar el puntaje del test anterior ("antes 75", "primer test") al lado de ninguna medida (D134, Mauro: "esos textos que dicen 'antes x' … no tiene que ir"). Los colores DEBEN cumplir contraste AA y el rango DEBE estar también en texto, no solo en color. `[SUPUESTO: se escala de a 25 por zona en vez de cambiar las pruebas a 0–100, porque las pruebas de autoevaluación con imagen guía no dan una precisión mayor; el global se mueve de a 5 puntos]`

Ejemplo: zonas 2, 3, 1, 2, 3 → hombros 50, columna torácica 75, cadera 25, isquiotibiales 50, tobillos 75, global 55.

#### TST-F3-022 · feliz
Dado un test de movilidad con zonas 2, 3, 1, 2, 3
Cuando la persona lo termina
Entonces ve global 55 y las zonas 50, 75, 25, 50 y 75, cada una con su rango en texto
Y ve "próximo test sugerido en 28 días" y la opción de rehacerlo

#### TST-F3-023 · negativo
Dado un test con postura salteada
Cuando la persona ve el resultado
Entonces postura figura como "sin medir" y no como 0

#### TST-F3-024 · borde
Dado hombros con 4 de un lado y 2 del otro
Cuando la persona ve el resultado
Entonces hombros figura con 50 y la marca de asimetría

En esa pantalla, cada test (movilidad, postura y resistencia) DEBE ir en su propia tarjeta, con una sola acción para hacerlo o rehacerlo y la fecha escrita para la persona ("8 dic 2026"). Qué puntajes cubre cada rango (PAR-21) DEBE figurar una sola vez en la pantalla y no en cada renglón. MIENTRAS falten días para el re-test sugerido, la pantalla dice cuántos faltan sin sumar otro botón; la acción "Rehacer ahora" acompaña solo a la sugerencia de re-test (REQ-F3-06). En un teléfono de 360 px de ancho ningún puntaje ni rango DEBE quedar cortado ni obligar a deslizar hacia el costado (REQ-F1-10). `[SUPUESTO: pedido de Mauro (2026-12-10) con captura, sin detalle; la forma la eligió el hilo y la confirma Mauro.]`

#### TST-F3-034 · feliz
Dado tests de movilidad, postura y resistencia hechos el 8 de diciembre de 2026
Cuando la persona ve el resultado
Entonces cada test está en su tarjeta con su puntaje, su rango en texto y la fecha "8 dic 2026"
Y cada tarjeta tiene una sola acción para rehacer ese test
Y el texto de cada rango tiene un contraste de 4,5 a 1 o más sobre su fondo, en tema claro y en oscuro

#### TST-F3-035 · negativo
Dado un resultado al que le faltan 27 días para el re-test sugerido
Cuando la persona lo ve
Entonces lee "Próximo test sugerido en 27 días" sin un botón "Rehacer ahora"
Y los puntajes que cubre cada rango figuran una sola vez, en "Qué significa cada rango"

#### TST-F3-037 · negativo
Dado dos tests de movilidad, el anterior con 25 y el último con 55
Cuando la persona ve el resultado
Entonces ve 55 y no ve "antes 25" ni "primer test" en ninguna medida

CUANDO hay marcas de fuerza guardadas, la tarjeta de Fuerza de esa pantalla DEBE mostrar un resumen de la última carga: su fecha y el 1RM estimado de cada ejercicio cargado esa vez, con la misma forma que al guardarlas (en las dominadas, el lastre con el total al lado; con dos mancuernas, por mancuerna: D132) y en la unidad del perfil. Sin marcas guardadas, la tarjeta invita a cargarlas y no muestra ninguna lista. `[SUPUESTO: el resumen no muestra el puntaje ni el rango de Fuerza, porque ese puntaje también usa las series de las sesiones (D133) y se ve en el personaje y en Evolución; lo confirma Mauro.]`

#### TST-F3-038 · feliz
Dado marcas de fuerza guardadas el 8 de diciembre de 2026 con press de banca y dominadas
Cuando la persona ve el resultado de sus tests
Entonces la tarjeta de Fuerza muestra "8 dic 2026" y una fila por ejercicio con su 1RM estimado y la unidad
Y el botón dice "Actualizar marcas de fuerza"

#### TST-F3-039 · negativo
Dado una persona sin marcas de fuerza guardadas
Cuando ve el resultado de sus tests
Entonces la tarjeta de Fuerza no muestra ninguna fila y ofrece "Cargar marcas de fuerza"

CUANDO la persona termina un test (movilidad, postura, resistencia) o guarda sus marcas de fuerza, EL SISTEMA DEBE llevarla directo a esa pantalla, sin una pantalla intermedia con un botón para verla, y mostrar arriba una confirmación de lo que quedó guardado (en movilidad y postura, cuántas mediciones de cuántas). SI la prueba de resistencia terminó con el corte por dolor lumbar, ENTONCES EL SISTEMA DEBE mostrar primero el recordatorio de consultar a un profesional, a la vista, y pasar al resultado recién cuando la persona lo toca; ese aviso no se esconde ni se acorta. Desde esa pantalla, "Volver" DEBE llevar a donde estaba la persona antes de abrir el resultado (Mi perfil, si lo abrió desde ahí) y NUNCA DEBE reabrir el test que acaba de terminar. `[SUPUESTO: pedido de Mauro (2026-12-11) con captura; si el test se abrió sin pasar por el resultado (por ejemplo, desde Evolución), "Volver" lleva a esa pantalla; los textos de la confirmación los eligió el hilo.]`

#### TST-F3-042 · feliz
Dado una persona en Mi perfil que abre el resultado de sus tests y hace el test de movilidad
Cuando guarda la última medición
Entonces ve el resultado de sus tests con la confirmación "Test de movilidad guardado: N de 10 mediciones."
Y al tocar "Volver" llega a Mi perfil

#### TST-F3-043 · negativo
Dado una persona que terminó la prueba de resistencia sin dolor
Cuando ve el resultado y toca "Volver"
Entonces no ve la prueba de resistencia ni el botón "Ver resultado"

#### TST-F3-044 · borde
Dado una persona que corta la plancha por dolor lumbar
Cuando se guarda la prueba
Entonces ve el recordatorio de consultar a un profesional antes del resultado
Y al tocar "Ver resultado" ve el resultado, y "Volver" no reabre la prueba

## Decisiones para Mauro

| # | Pregunta | Opciones | Recomendación |
|---|---|---|---|
| D16 | ¿Los criterios de las pruebas de movilidad y postura de la tabla? | a) Como están · b) Más simples (3 niveles en vez de 5) · c) Cambiar alguna prueba | **Respondida (2026-12-02): a) como están** |

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Forzar una prueba para sacar más puntaje. | Recordatorio de parar ante dolor en cada pantalla; ninguna prueba pide un máximo. |
| Lastima | La plancha o las flexiones con una zona sensible. | REQ-F3-03: corte por dolor lumbar y flexiones opcionales con hombro, codo o muñeca. |
| Pierde datos | Cerrar a mitad. | REQ-F3-07. |
| Filtra datos | Medidas corporales y peso son datos de salud. | Quedan en el dispositivo (P2). |

## Casos de uso indebido

- Responder puntajes altos sin hacer las pruebas: no se puede verificar; solo afecta el puntaje propio (F7) y las recomendaciones.
- Repetir el test todos los días: se permite; la sugerencia es cada 4 semanas.

## Fuera de alcance de F3

- Medir con la cámara.
- Pruebas de máximo de fuerza.
- Medidas corporales (cintura, grasa) y fotos de progreso.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | Cierre a mitad: REQ-F3-07. Historial: REQ-F3-06. |
| Tiempo | Sí | 4 semanas y una sugerencia por semana: TST-F3-015 a 017. |
| Reglas | Sí | Entradas inválidas: TST-F3-009, 011, 032. Redondeo: ejemplos. |
| Seguridad física | Sí | REQ-F3-03, 04. La marca de dominadas (con el peso corporal) no se usa como carga: TST-F3-033. |
| UI | Sí | Cronómetro y botón "paré" con objetivos de 44 px (PAR-65). |
| Rendimiento | No | Pocas medidas por test. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: escalas, rangos, días, ejemplos calculados.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.4.0 (flexiones opcionales con hombro o codo y muñeca, y redondeo hacia abajo: supuestos nuevos, marcados).
- [x] D16: respondida.
