---
version: 0.17.0
---

# F7 · Personaje: XP, nivel y atributos (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.2.1).** Deriva de `specs/01-alcance.md` 0.6.0 (F7, P4, P5, PAR-01 a PAR-29, PAR-41, PAR-42, PAR-49, PAR-55). XP, niveles y atributos no son código crítico (`claude/agentes.md` §1.1), pero son funciones puras con tests de invariantes.

Changelog: 0.17.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F7-06, la última marca de cada ejercicio reemplaza lo anterior y cambiar el sexo rehace Fuerza (TST-F7-060 y 062); REQ-F7-08, las semanas sin registrar bajan Disciplina al abrir (TST-F7-061); REQ-F7-09, el rango atenuado se ve atenuado (TST-F7-063). REQ-F7-10: los ejercicios de Fuerza con su puntaje, que estaban pedidos y no se mostraban. 0.16.0 (2026-12-17) D153 (alcance 0.83.0), pedido de Mauro: REQ-F7-09, el rango es el de la medida más reciente, también cuando baja (TST-F7-023 reescrito, TST-F7-024 y 025 ajustados, TST-F7-057 nuevo); REQ-F7-07, con dos tests el mismo día cuenta el último (TST-F7-058); REQ-F7-12, volver a un rango ya festejado no lo festeja (TST-F7-059). 0.15.0 (2026-12-12) Revisión crítica de TASK-D2-07 (lote 152): REQ-F7-12 suma TST-F7-056, que el aviso de festejo no aparezca ni un instante con una sesión en curso cuando los hechos ya están leídos en la caché que comparten las pantallas; el texto del REQ no cambia. 0.14.0 (2026-12-12) Pedido de Mauro (auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"): REQ-F7-06, el 1RM estimado de cada serie cuenta las repeticiones en reserva (reps efectivas = reps + RIR, PAR-24), así una serie de sesión que no llegó al fallo no queda subestimada frente a las marcas del test; las que pasan de 10 reps efectivas no cuentan. Estándares, factor de sexo, rangos y XP sin cambios. `[SUPUESTO]` para Mauro: la fórmula, el tope de 10 reps efectivas y que las marcas del test sigan con RIR 0. TST-F7-052 a 055 lo prueban; en TST-F7-015 a 017 y 048 a 051 las series van sin RIR anotado. 0.13.0 (2026-12-10) Pedido de Mauro en la revisión de pantallas ("La explicación para los cinco atributos me parece bien"): REQ-F7-10, una sola pista "¿De dónde salen tus atributos?" para los cinco atributos, con la fórmula y los datos de cada uno adentro (TST-F7-026, 027, 039 y 043 reescritos). 0.12.0 (2026-12-10) D133: REQ-F7-06, las series de las sesiones cuentan por el código del ejercicio, el remo con mancuernas suma las dos y las dominadas cuentan con el peso corporal (TST-F7-048 a 051). 0.11.0 (2026-12-08) D124 (Mauro, tarjeta): REQ-F7-16, la XP de la sesión y la barra del nivel en el resumen de cierre (TST-F7-046 y 047). 0.10.0 (2026-12-07) Reforma 4 de la propuesta de interfaz (Mauro: "Dale seguí como querés"): REQ-F7-15, atributos de un vistazo en un dibujo de cinco ejes (TST-F7-044 y 045). 0.9.0 (2026-12-07) D85: las pistas de los atributos usan el desplegable de la explicación del RIR (REQ-F7-10, TST-F7-043; TST-F7-040 reescrito). 0.8.0 (2026-12-07) D77: REQ-F7-07 muestra Resistencia como provisoria cuando salió de una sola prueba (TST-F7-041 y 042). 0.7.0 (2026-12-06) D72: pistas "¿De dónde sale medir X?" en gris claro (REQ-F7-10, TST-F7-039 y 040). 0.6.0 (2026-12-03) D69: REQ-F7-06 con el factor de PAR-73 (TST-F7-017 reescrito: da 49) y REQ-F7-14 rango de Fuerza por percentil (TST-F7-035 a 038). 0.5.0 (2026-12-03) D57 (alcance 0.16.0): REQ-F7-13 Figura del personaje con TST-F7-033 y 034. 0.4.0 (2026-12-02) D32, D33 y D37 respondidas por Mauro (a): REQ-F7-03 y REQ-F7-04. 0.3.0 (2026-12-02) D19: borrar recalcula la XP del día (REQ-F7-04). 0.2.1 (2026-12-02) OK de Mauro. 0.2.0 (2026-12-02) D17 respondida: Disciplina = sesiones hechas ÷ sesiones planificadas. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que entrena, quiero ver que mi personaje sube de nivel con cada sesión, para tener ganas de volver.
- Como persona que quiere progreso real, quiero que cada atributo salga de mis medidas y me diga de dónde sale cada número.
- Como persona que faltó unas semanas, quiero no perder lo ganado.

## Ejemplos calculados con un script

| Caso | Cálculo | Resultado |
|---|---|---|
| XP acumulada para llegar al nivel 2, 3, 5, 10, 20, 50, 100 (PAR-08) | suma de 200 + 50 × (n − 1) | 200 · 450 · 1.100 · 3.600 · 12.350 · 68.600 · 262.350 |
| Nivel con 199 · 200 · 449 · 450 XP | | 1 · 2 · 2 · 3 |
| Sesión de fuerza con 9 de 15 series (PAR-02) | 100 × 9 ÷ 15 | 60 XP |
| Fuerza: sentadilla 80 kg × 8 y press banca 60 kg × 8, 75 kg de peso corporal, hombre | 1RM 101,3 → 54,0 · 1RM 76 → 57,9 · promedio 55,97 | 55 |
| Fuerza: sentadilla 50 kg × 8, 60 kg de peso corporal, mujer (estándar × 0,85, PAR-73) | 63,3 ÷ 60 ÷ 2,125 = 0,497 | 49 |
| Misma sentadilla de 80 kg × 8, 75 kg, sin dato de sexo (× 0,925, PAR-73) | 101,3 ÷ 75 ÷ 2,3125 = 0,584 | 58 |

Los puntajes de atributos son enteros redondeados hacia abajo al final del cálculo `[SUPUESTO: igual que F3]`.

## Requisitos

### REQ-F7-01 · XP por sesión de fuerza · Must

CUANDO la persona termina una sesión de fuerza, EL SISTEMA DEBE sumar 100 XP si la completó (PAR-01), o 100 × series hechas ÷ series planificadas redondeado hacia abajo si quedó incompleta (PAR-02). Una sesión adaptada por dolor (REQ-F6-10) cuenta igual.

#### TST-F7-001 · feliz
Dado una sesión con 15 de 15 series
Cuando la persona la termina
Entonces suma 100 XP

#### TST-F7-002 · negativo
Dado una sesión con 9 de 15 series
Cuando la persona la termina
Entonces suma 60 XP y no 100

#### TST-F7-003 · borde
Dado una sesión con 0 series hechas
Cuando la persona la termina
Entonces suma 0 XP y la sesión queda registrada igual

### REQ-F7-02 · XP por sesión de movilidad o postura · Must

CUANDO la persona termina una sesión de movilidad o postura, EL SISTEMA DEBE sumar 50 XP si la completó (PAR-03), o 50 × ejercicios hechos ÷ planificados redondeado hacia abajo si quedó incompleta `[SUPUESTO: misma regla que PAR-02]`. El calentamiento y el cierre de una sesión de fuerza no suman XP aparte.

#### TST-F7-004 · feliz
Dado una sesión de movilidad de 6 ejercicios completa
Cuando la persona la termina
Entonces suma 50 XP

#### TST-F7-005 · negativo
Dado una sesión de fuerza con su calentamiento hecho
Cuando la persona la termina
Entonces suma 100 XP en total, sin XP extra por el calentamiento

### REQ-F7-03 · Topes de XP por día · Must

EL SISTEMA NO DEBE sumar más de 250 XP por día (PAR-06; la misión semanal va aparte, D26) ni dar XP a más de una sesión de fuerza por día (PAR-07: la que más XP da); las otras se registran igual, con 0 XP. El día empieza a las 04:00 (PAR-55).

#### TST-F7-006 · feliz
Dado una sesión de fuerza (100), una de movilidad (50) y 3 misiones (60) en el mismo día
Cuando se suma la XP
Entonces el día da 210 XP

#### TST-F7-007 · negativo
Dado una sesión de fuerza ya hecha hoy
Cuando la persona hace una segunda sesión de fuerza
Entonces la segunda queda registrada con 0 XP

#### TST-F7-008 · borde
Dado una sesión de fuerza a las 23:00 y otra a las 03:30 del día siguiente
Cuando se suma la XP
Entonces la segunda cuenta para el mismo día y da 0 XP

#### TST-F7-009 · negativo
Dado un día con 240 XP
Cuando la persona cumple una misión de 20 XP
Entonces el día queda en 250 XP

### REQ-F7-04 · Nivel · Must

EL SISTEMA DEBE calcular el nivel con la XP total según PAR-08, hasta el nivel 100 (PAR-09). Faltar NUNCA DEBE restar XP ni nivel (PAR-11); solo borrar un registro resta la XP que ese registro había dado y la de las misiones y la misión semanal que dependían de él (D32), salvo que otro registro del mismo día estuviera recortado por el tope diario: ese recupera lo que le faltaba (D19).

#### TST-F7-010 · feliz
Dado 449 XP
Cuando la persona termina una sesión de fuerza
Entonces queda con 549 XP y nivel 3

#### TST-F7-011 · negativo
Dado una persona en nivel 12 que no abre la app durante 10 semanas
Cuando vuelve
Entonces sigue en nivel 12 con la misma XP

#### TST-F7-012 · borde
Dado 262.350 XP (nivel 100)
Cuando la persona suma 100 XP
Entonces la XP sube a 262.450 y el nivel sigue en 100

### REQ-F7-05 · Mismo resultado al recalcular · Must

EL SISTEMA DEBE dar exactamente la misma XP, el mismo nivel y los mismos atributos al recalcular todo desde los registros, sin importar el orden en que se cargaron (P5).

#### TST-F7-032 · feliz
Dado 3 sesiones de fuerza completas en días distintos y 2 misiones cumplidas
Cuando se recalcula todo desde cero
Entonces la XP total es 340 y el nivel es 2, igual que antes de recalcular

#### TST-F7-013 · riesgo
Dado 1.000 historiales generados al azar
Cuando se recalcula todo desde cero dos veces y con los registros en otro orden
Entonces la XP, el nivel y los atributos son idénticos en las tres corridas

#### TST-F7-014 · negativo
Dado una sesión borrada que había dado 100 XP
Cuando se recalcula desde cero
Entonces la XP total es la misma que tenía la app después de borrarla

### REQ-F7-06 · Atributo Fuerza · Must

EL SISTEMA DEBE calcular Fuerza como el promedio de los puntajes de los ejercicios base con datos (PAR-23), usando para cada uno el mejor 1RM estimado (PAR-24) de las últimas 8 semanas `[SUPUESTO: la misma ventana que PAR-41]` desde su última marca del test de fuerza, que reemplaza lo anterior de ese ejercicio aunque dé menos `[SUPUESTO D154: como los demás atributos, D153]`, el último peso corporal y el estándar de PAR-25 ajustado por sexo (PAR-73).

EL SISTEMA DEBE estimar el 1RM de cada serie con sus repeticiones efectivas, las hechas más las que quedaban en reserva (RIR); una serie sin RIR anotado cuenta con RIR 0 (PAR-24):

$$\text{1RM} = \text{carga} \times \frac{30 + \text{reps} + \text{RIR}}{30}$$

Una serie cuyas repeticiones efectivas (reps + RIR) pasan de 10 no cuenta. Las marcas del test (F3) no piden RIR y se estiman con RIR 0, como hasta ahora. `[SUPUESTO: la fórmula, el tope de 10 repeticiones efectivas y que las marcas del test no cambien; lo confirma Mauro]` En los ejemplos de abajo, una serie sin RIR escrito va sin RIR anotado.

Los datos de un ejercicio base son sus marcas del test (F3) y las series de trabajo que la persona registró en sus sesiones con ese ejercicio (D133). EN el remo con apoyo con mancuernas, la carga de la marca y de las series es por mancuerna y EL SISTEMA DEBE compararla con el estándar sumando las dos. EN las dominadas, la marca ya incluye el peso corporal (REQ-F3-04) y a cada serie de una sesión EL SISTEMA DEBE sumarle el último peso corporal (sin lastre, la carga es el peso corporal); `[SUPUESTO]` las dominadas con lastre cuentan para el mismo ejercicio base. Un ejercicio que no es base no cambia el puntaje.

#### TST-F7-015 · feliz
Dado un hombre de 75 kg con sentadilla 80 kg × 8 y press banca 60 kg × 8
Cuando se calcula Fuerza
Entonces da 55

#### TST-F7-016 · negativo
Dado la misma persona que además registra sentadilla 60 kg × 15
Cuando se calcula Fuerza
Entonces la serie de 15 reps no cambia el resultado

#### TST-F7-017 · borde
Dado una mujer de 60 kg con sentadilla 50 kg × 8 y ningún otro ejercicio base
Cuando se calcula Fuerza
Entonces da 49

#### TST-F7-048 · feliz
Dado un hombre de 75 kg que en una sesión registró sentadilla trasera con barra 80 kg × 8 y press de banca 60 kg × 8
Cuando se calcula Fuerza
Entonces da 55, igual que con esas mismas marcas cargadas en el test

#### TST-F7-049 · feliz
Dado un hombre de 75 kg con remo con apoyo en el pecho con mancuernas de 25 kg por mancuerna × 10 y ningún otro ejercicio base
Cuando se calcula Fuerza
Entonces cuentan las dos mancuernas (1RM de 66,6 kg entre las dos) y da 59
Y con una marca del test de 26,66 kg por mancuerna en vez de la serie, da 47

#### TST-F7-050 · feliz
Dado un hombre de 75 kg que en una sesión hizo dominadas sin lastre × 8 y ningún otro ejercicio base
Cuando se calcula Fuerza
Entonces la serie cuenta con su peso corporal (1RM de 95 kg) y da 70
Y si además hizo dominadas con lastre de 10 kg × 5, cuenta la mejor (1RM de 99,1 kg) y da 73

#### TST-F7-051 · negativo
Dado un hombre de 75 kg con sentadilla trasera 80 kg × 8 y press de banca 60 kg × 8
Cuando además registra sentadilla goblet 30 kg × 8 (no es un ejercicio base) y dominadas sin lastre × 12
Entonces Fuerza sigue en 55

#### TST-F7-052 · feliz
Dado una serie de sentadilla de 100 kg × 5 con RIR 3
Cuando se estima su 1RM
Entonces da 126,66 kg, lo mismo que 100 kg × 8 con RIR 0, y no 116,66 kg como 100 kg × 5 al fallo

#### TST-F7-053 · negativo
Dado una serie de sentadilla de 100 kg × 8 con RIR 3 (11 repeticiones efectivas) y otra de 100 kg × 5 sin RIR anotado
Cuando se estima su 1RM
Entonces la de 8 con RIR 3 no da 1RM (no cuenta)
Y la de 5 sin RIR anotado da 116,66 kg, igual que antes de contar el RIR

#### TST-F7-054 · feliz
Dado un hombre de 75 kg que en una sesión registró sentadilla 80 kg × 8 con RIR 2 y press de banca 60 kg × 8 con RIR 2
Cuando se calcula Fuerza
Entonces cada serie cuenta como de 10 repeticiones (1RM de 106,66 kg y 80 kg) y da 58, no 55

#### TST-F7-055 · negativo
Dado un hombre de 75 kg con sentadilla 80 kg × 8 y press de banca 60 kg × 8 cargados como marcas del test
Cuando además registra en una sesión sentadilla 90 kg × 8 con RIR 3 (11 repeticiones efectivas)
Entonces Fuerza sigue en 55: la marca del test vale 101,33 kg como antes y la serie con RIR 3 no cuenta

CUANDO la persona cambia su sexo en el perfil, EL SISTEMA DEBE rehacer las medidas de Fuerza guardadas con el estándar que corresponde (PAR-73), igual que al importar un respaldo, sin festejar lo que suba.

#### TST-F7-060 · borde
Dado una marca de sentadilla de hace un mes y un test nuevo con una marca más baja
Cuando se calcula Fuerza
Entonces la sentadilla cuenta con la marca nueva, y los ejercicios que el test nuevo no midió siguen como estaban
Y una serie registrada después del test sigue contando

#### TST-F7-062 · borde
Dado una persona con Fuerza medida
Cuando cambia su sexo en el perfil
Entonces la lista, el dibujo y Evolución muestran Fuerza con el estándar nuevo, sin festejo

### REQ-F7-07 · Movilidad, Postura y Resistencia · Must

EL SISTEMA DEBE calcular Movilidad (PAR-26), Postura (PAR-27) y Resistencia (PAR-28) con el último test completo de cada uno (REQ-F3-07), también cuando hay más de uno el mismo día (D153). SI no hay ningún test completo de un atributo, ENTONCES EL SISTEMA DEBE mostrarlo como "sin medir", nunca como 0 ni como rango E. SI el último test de Resistencia midió una sola de sus dos pruebas, ENTONCES EL SISTEMA DEBE mostrar el mismo puntaje con el aviso "Provisorio: medido solo con la plancha" o "Provisorio: medido solo con las flexiones" (PAR-28, D77).

#### TST-F7-018 · feliz
Dado un test de movilidad con zonas 2, 3, 1, 2, 3
Cuando se calcula Movilidad
Entonces da 55, rango C

#### TST-F7-019 · negativo
Dado una persona que nunca hizo el chequeo de postura
Cuando abre su personaje
Entonces Postura dice "sin medir" con un acceso al chequeo

#### TST-F7-041 · feliz
Dado un test de Resistencia sin flexiones y con plancha de 90 s
Cuando la persona abre su personaje
Entonces Resistencia muestra 50 con el aviso "Provisorio: medido solo con la plancha"

#### TST-F7-042 · negativo
Dado un test de Resistencia con 20 flexiones y plancha de 90 s
Cuando la persona abre su personaje
Entonces Resistencia muestra 50 sin ningún aviso de provisorio

#### TST-F7-058 · borde
Dado un test de Movilidad, Postura o Resistencia alto a la mañana y otro más bajo a la tarde del mismo día
Cuando la persona abre su personaje
Entonces ve el puntaje y el rango del de la tarde, no el más alto

### REQ-F7-08 · Atributo Disciplina · Must

EL SISTEMA DEBE calcular Disciplina según PAR-29 en las últimas 4 semanas sin contar las semanas de pausa, como sesiones hechas ÷ sesiones planificadas (D17), redondeado hacia abajo; una sesión movida dentro de la semana cuenta. Con menos de 4 semanas de uso, usa las semanas que hay; antes de la primera semana completa, se muestra "sin medir".

#### TST-F7-020 · feliz
Dado un plan de 3 días y 10 de 12 sesiones hechas en 4 semanas
Cuando se calcula Disciplina
Entonces da 83

#### TST-F7-021 · negativo
Dado 4 semanas con 1 semana de pausa declarada
Cuando se calcula Disciplina
Entonces se usan las 3 semanas sin pausa y la de pausa no baja el puntaje

#### TST-F7-022 · borde
Dado una persona con 4 días de uso
Cuando abre su personaje
Entonces Disciplina dice "sin medir"

CUANDO la persona abre la app, EL SISTEMA DEBE medir las semanas que se cerraron desde la última vez, aunque no haya registrado nada.

#### TST-F7-061 · borde
Dado una persona con Disciplina 100 que no registra nada durante 3 semanas con plan
Cuando vuelve a abrir la app
Entonces Disciplina ya bajó, con un punto por semana en Evolución, sin esperar a la sesión siguiente

### REQ-F7-09 · Rangos sin castigo · Must

EL SISTEMA DEBE mostrar para cada atributo el puntaje actual y el rango de la medida más reciente, aunque sea más bajo que uno anterior, en la lista y en el dibujo de cinco ejes (PAR-21, PAR-22, D153). SI pasan 8 semanas sin datos nuevos de ese atributo (PAR-41), ENTONCES el rango se muestra atenuado como "a revalidar", sin bajar, y la app propone el test o una sesión con sus ejercicios base. CUANDO llega una medida nueva, el rango sale de esa medida, aunque sea más bajo (PAR-42).

#### TST-F7-023 · feliz
Dado Movilidad con un test de 70 (B) hace 5 semanas y uno de 55 (C) hace 3 semanas
Cuando la persona abre su personaje
Entonces ve rango C con 55 al lado

#### TST-F7-024 · negativo
Dado Movilidad con rango B en el último test, hace 9 semanas
Cuando la persona abre su personaje
Entonces ve B atenuado con "a revalidar" y la propuesta del test
Y el rango no bajó

#### TST-F7-025 · borde
Dado Movilidad "a revalidar" en B
Cuando el re-test da 45 (C)
Entonces el rango pasa a C y deja de estar atenuado

#### TST-F7-057 · negativo
Dado cualquiera de los cinco atributos con una medida en rango B o más
Cuando la medida siguiente da menos (por ejemplo, Resistencia de 65 a 0)
Entonces la lista dice el puntaje nuevo con su rango ("0 de 100, rango E")
Y en el dibujo de cinco ejes el punto y la letra de ese eje bajan

#### TST-F7-063 · borde
Dado un atributo con más de 8 semanas sin medir
Cuando la persona abre su personaje
Entonces su rango se ve sin el color del rango y con borde cortado, en la lista y en el dibujo, con contraste AA

### REQ-F7-10 · De dónde sale cada número · Must

EL SISTEMA DEBE mostrar, con un toque sobre la pista del nivel o sobre la pista de los atributos, la fórmula en palabras y los datos que usó (ej. "Fuerza 55: sentadilla 54 y press banca 57, promedio; peso corporal 75 kg"). Los cinco atributos DEBEN compartir una sola pista, "¿De dónde salen tus atributos?", que al abrirse muestra para cada atributo su nombre, su fórmula y sus datos, en el mismo orden que la lista; la del nivel dice "¿De dónde sale tu XP?". Las dos pistas usan el color de acento de los desplegables, con contraste AA (D72, D85).

#### TST-F7-026 · feliz
Dado Fuerza 55
Cuando la persona abre la pista de los atributos
Entonces ve los dos ejercicios con su puntaje, el peso corporal y la fórmula

#### TST-F7-027 · negativo
Dado Resistencia calculada solo con la plancha
Cuando la persona abre la pista de los atributos
Entonces la explicación dice que las flexiones no se midieron

#### TST-F7-039 · feliz
Dado el personaje con Fuerza 55
Cuando la persona mira sus atributos
Entonces ve una sola pista "¿De dónde salen tus atributos?" debajo de los cinco, y el nivel ofrece "¿De dónde sale tu XP?"
Y al abrirla ve, para Fuerza, Movilidad, Postura, Resistencia y Disciplina, la fórmula y los datos de siempre

#### TST-F7-040 · negativo
Dado el tema claro y el tema oscuro
Cuando la persona ve esas pistas
Entonces su texto usa el color de acento de los desplegables, con contraste de 4,5:1 o más sobre la tarjeta
Y el lector de pantalla las anuncia con el mismo texto

#### TST-F7-043 · feliz
Dado el personaje con sus cinco atributos
Cuando la persona los mira
Entonces la pista "¿De dónde salen tus atributos?" es el mismo desplegable que "¿Qué es el RIR?": con flecha, subrayado y 44 px de alto

### REQ-F7-11 · Pantalla de personaje · Must

EL SISTEMA DEBE mostrar en una pantalla el nivel, la XP actual y la que falta para el siguiente, y los 5 atributos con puntaje y rango (en texto, no solo en color, con contraste AA), y abrirla en menos de 1 s con 1 año de datos (PAR-67).

#### TST-F7-028 · feliz
Dado 1 año de datos
Cuando la persona abre su personaje
Entonces ve nivel, XP y 5 atributos en menos de 1 s

#### TST-F7-029 · negativo
Dado una persona que usa lector de pantalla
Cuando recorre los atributos
Entonces el lector anuncia nombre, puntaje y rango de cada uno, sin depender del color

### REQ-F7-15 · Atributos de un vistazo · Should

CUANDO la persona abre su personaje, EL SISTEMA DEBE mostrar los 5 atributos juntos en un solo dibujo con un eje por atributo, donde la marca de cada eje queda a una distancia del centro proporcional a su puntaje (0 en el centro, 100 en el borde), y DEBE rotular cada eje con el nombre del atributo y su rango en texto, o "sin medir" si no tiene puntaje, sin quitar el detalle en texto de REQ-F7-11. `[SUPUESTO: el dibujo se suma arriba de la lista de atributos y no la reemplaza; lo confirma Mauro al verlo.]`

#### TST-F7-044 · feliz
Dado un personaje con Fuerza 60, Movilidad 40, Postura 75, Resistencia 25 y Disciplina 90
Cuando la persona abre su personaje
Entonces ve un dibujo con 5 ejes cuyas marcas quedan al 60 %, 40 %, 75 %, 25 % y 90 % del largo de cada eje
Y cada eje lleva el nombre del atributo y su rango en texto
Y el lector de pantalla anuncia en una sola descripción el puntaje y el rango de los 5

#### TST-F7-045 · negativo
Dado un personaje con los 5 atributos sin medir
Cuando la persona abre su personaje
Entonces las 5 marcas quedan en el centro y cada eje dice "sin medir"
Y un puntaje menor que 0 o mayor que 100 se dibuja como 0 o como 100

### REQ-F7-12 · Subir de nivel o de rango · Should

CUANDO la persona sube de nivel o de rango, EL SISTEMA DEBE mostrar un aviso de festejo que se cierra con 1 toque y no tapa el registro de una sesión en curso (se muestra al terminarla). Sin sonidos si el dispositivo está en silencio.

#### TST-F7-030 · feliz
Dado 3.550 XP
Cuando la persona termina una sesión de fuerza
Entonces al terminar ve el aviso de nivel 10 y lo cierra con 1 toque

#### TST-F7-031 · negativo
Dado una sesión en curso
Cuando una misión cumplida hace subir de nivel
Entonces el aviso espera a que termine la sesión

#### TST-F7-056 · negativo
Dado una sesión en curso, datos que hacen subir de nivel y el historial ya leído por otra pantalla
Cuando la persona abre la app y pasa la espera del aviso
Entonces el aviso de festejo no aparece en ningún momento, ni un instante
Y aparece recién al terminar la sesión

#### TST-F7-059 · borde
Dado Resistencia festejada en B que bajó a E con un test
Cuando un test nuevo la vuelve a B
Entonces no aparece el festejo de rango B otra vez

### REQ-F7-13 · Figura del personaje · Should

EL SISTEMA DEBE mostrar en la pantalla de personaje una figura ilustrada cuyo equipo cambia por tramo de nivel `[SUPUESTO: un tramo cada 10 niveles; lo confirma Mauro antes de la TASK]`, con un texto alternativo que nombra el tramo, sin que la figura reemplace al nivel ni a los atributos escritos (REQ-F7-11).

#### TST-F7-033 · feliz
Dado una persona en el nivel 10
Cuando abre su personaje
Entonces ve la figura del segundo tramo y el lector anuncia el nombre del tramo

#### TST-F7-034 · negativo
Dado una persona que borra la sesión que la había llevado al nivel 10
Cuando abre su personaje
Entonces la figura y el nivel coinciden con lo recalculado, sin error

### REQ-F7-14 · Rango de Fuerza por percentil · Should

EL SISTEMA DEBE calcular el rango de Fuerza con los cortes de PAR-74 (no con los de PAR-21) y mostrar, junto al rango, una frase con el percentil aproximado ("alrededor del 50 % de quienes registran sus levantamientos"), el aviso de que son datos autoinformados de una comunidad que entrena más que la población general, y que no es un diagnóstico. Los demás atributos siguen con PAR-21. Un puntaje de Fuerza de 99 es rango A, y solo 100 es S.

#### TST-F7-035 · feliz
Dado un puntaje de Fuerza de 66
Cuando la persona abre su personaje
Entonces ve el rango B
Y la frase dice alrededor del 50 %, con el aviso de datos autoinformados

#### TST-F7-036 · negativo
Dado un puntaje de Fuerza de 99
Cuando la persona abre su personaje
Entonces el rango es A y no S
Y con 100 el rango es S

#### TST-F7-037 · borde
Dado un puntaje de Movilidad de 90 y uno de Fuerza de 90
Cuando la persona abre su personaje
Entonces Movilidad es S (PAR-21) y Fuerza es A (PAR-74)
Y Movilidad no muestra ninguna frase de percentil

#### TST-F7-038 · negativo
Dado una persona que tiene un rango de Fuerza guardado de antes del cambio
Cuando abre su personaje
Entonces el rango se recalcula con PAR-74 desde sus puntajes, sin error
Y la carga inicial sugerida de un ejercicio nuevo no cambia (sigue con PAR-49)

### REQ-F7-16 · XP de la sesión a la vista · Should

CUANDO la persona termina una sesión, EL SISTEMA DEBE mostrar en el resumen de cierre la XP que sumó al terminarla (la de la sesión y la de sus bloques, PAR-80, ya con los topes de REQ-F7-03), su nivel y una barra con la XP que falta para el siguiente. SI la sesión sumó 0 o menos de lo bruto por PAR-06 o PAR-07, ENTONCES EL SISTEMA DEBE decir el motivo en una frase sin culpa ni urgencia (P4).

#### TST-F7-046 · feliz
Dado una persona en el nivel 3 con 500 XP
Cuando termina una sesión de fuerza completa con todo el calentamiento marcado
Entonces el resumen dice "+120 XP", "Nivel 3" y una barra con "Te faltan 130 XP para el nivel 4"

#### TST-F7-047 · negativo
Dado una persona que ya terminó hoy una sesión de fuerza completa
Cuando termina otra sesión de fuerza el mismo día
Entonces el resumen dice "+0 XP" y que hoy ya sumó su sesión de fuerza
Y no hay texto de culpa ni de urgencia

## Decisiones para Mauro

| # | Pregunta | Opciones | Recomendación |
|---|---|---|---|
| D17 | ¿Qué cuenta en Disciplina (PAR-29)? | a) Solo los días de entrenamiento · b) Todos los días | **Respondida (2026-12-02): a)** |

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | La XP empuja a entrenar más. | Topes por día (REQ-F7-03): una segunda sesión no da XP. |
| Lastima | Querer subir Fuerza lleva a cargar de más. | Fuerza usa series de hasta 10 reps y los topes de F6 siguen. |
| Pierde datos | XP o nivel que cambian sin explicación. | Recalcular da lo mismo (REQ-F7-05) y cada número se explica (REQ-F7-10). |
| Filtra datos | Peso y sexo son datos personales. | Quedan en el dispositivo (P2). |

## Casos de uso indebido

- Registrar sesiones falsas para subir de nivel: topes de XP por día.
- Cargar un 1RM inventado: no se puede verificar; solo afecta su propio puntaje.

## Fuera de alcance de F7

- Comparar niveles o atributos con otras personas.
- Clases, equipo, monedas o tienda.
- XP por logros (F11).

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | Recalcular desde cero: REQ-F7-05. Borrar resta XP: TST-F7-014. |
| Tiempo | Sí | Día de las 04:00: TST-F7-008. Semanas sin datos: REQ-F7-09. |
| Reglas | Sí | Bordes de nivel: TST-F7-010, 012. Topes: REQ-F7-03. Reps fuera de rango: TST-F7-016. |
| Seguridad física | Sí | REQ-F7-03 y riesgos. |
| UI | Sí | Lector y contraste: TST-F7-029. |
| Rendimiento | Sí | REQ-F7-11. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: XP, niveles y puntajes calculados con un script.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.5.0 (ventana de 8 semanas para Fuerza y XP proporcional de movilidad: supuestos nuevos, marcados).
- [x] D17: respondida (PAR-29 en el alcance 0.6.0).
