---
version: 0.3.0
---

# F11 · Logros (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.5.0 (F11, P1, P4, P5).

Changelog: 0.3.0 (2026-12-07) Reforma 8 de la propuesta de interfaz (Mauro: "seguí haciendo y mergeando cosas sin parar"): REQ-F11-05, avance a la vista en las insignias y la más cercana destacada (TST-F11-010 y 011). 0.2.0 (2026-12-06) D72: sin lista "Para ganar"; la condición de una insignia pendiente se ve al tocarla (REQ-F11-04; TST-F11-007 y 008 reescritos por pedido de Mauro; TST-F11-009). 0.1.1 (2026-12-02) OK de Mauro; D18 respondida (lista de logros como está). 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que entrena, quiero insignias por hitos reales, para festejar lo que logré.

## Lista de logros

Lista aprobada por Mauro (D18).

| Logro | Cuándo se gana |
|---|---|
| Primera sesión | Primera sesión de fuerza terminada |
| 10, 50, 100 y 250 sesiones | Sesiones de fuerza terminadas (completas o incompletas) |
| Primera semana cumplida | Primera semana con PAR-53 |
| Racha de 4, 12 y 26 semanas | PAR-54 |
| Primer test | Primer test de movilidad completo |
| Mejoré mi movilidad | Un re-test con más puntaje global que el anterior |
| Nuevo rango | Subir un rango en cualquier atributo (uno por atributo y rango) |
| Nivel 10, 25 y 50 | PAR-08 |
| Constancia en movilidad | 20 sesiones de movilidad o postura |

## Requisitos

### REQ-F11-01 · Ganar un logro · Could

CUANDO un registro cumple la condición de un logro de la lista, EL SISTEMA DEBE otorgarlo con su fecha y mostrar un aviso que se cierra con 1 toque, al terminar la sesión si hay una en curso. Los logros no suman XP `[SUPUESTO: para no contar dos veces lo mismo]`.

#### TST-F11-001 · feliz
Dado 9 sesiones de fuerza
Cuando la persona termina la décima
Entonces gana "10 sesiones" con la fecha de hoy y lo ve al terminar

#### TST-F11-002 · negativo
Dado el logro "10 sesiones" ya ganado
Cuando la persona termina la undécima
Entonces no se otorga de nuevo

### REQ-F11-02 · Logros recalculables · Could

EL SISTEMA DEBE calcular los logros desde los registros, con el mismo resultado al recalcular (P5). Faltar NUNCA DEBE quitar un logro (P4); borrar el registro que lo dio sí puede quitarlo.

#### TST-F11-003 · feliz
Dado 1 año de datos
Cuando se recalculan los logros desde cero
Entonces son los mismos, con las mismas fechas

#### TST-F11-004 · negativo
Dado "Racha de 4 semanas" ganado
Cuando la racha se corta
Entonces el logro sigue ganado

### REQ-F11-03 · Logros sin riesgo · Could

EL SISTEMA NO DEBE tener logros por cargas pesadas, por entrenar con dolor, por más de una sesión de fuerza por día ni por entrenar más días que los planificados.

#### TST-F11-005 · feliz
Dado la lista de logros
Cuando se revisa
Entonces ninguno depende de la carga, del dolor ni de sesiones extra

#### TST-F11-006 · negativo
Dado una persona que hace 2 sesiones de fuerza el mismo día
Cuando termina la segunda
Entonces cuenta para "sesiones" como cualquier otra y no da ningún logro especial

### REQ-F11-04 · Ver logros · Could

EL SISTEMA DEBE mostrar los logros ganados con su fecha y los que faltan como insignias pendientes; CUANDO la persona toca una insignia pendiente, EL SISTEMA DEBE mostrar su condición en palabras y el avance, accesibles con lector de pantalla. EL SISTEMA NO DEBE mostrar una lista aparte de pendientes ("Para ganar") (D72).

#### TST-F11-007 · feliz
Dado 3 logros ganados
Cuando la persona abre "Logros"
Entonces ve los 3 con su fecha y el resto como insignias pendientes, sin una lista aparte de "Para ganar"

#### TST-F11-008 · negativo
Dado ningún logro ganado
Cuando abre "Logros"
Entonces ve todas las insignias como pendientes y, al tocar una, su condición, sin mensajes de culpa

#### TST-F11-009 · negativo
Dado una insignia pendiente con avance de 3 de 7
Cuando la persona la toca
Entonces ve su condición en palabras y "llevás 3 de 7"
Y puede cerrar el detalle, con teclado y con lector de pantalla

### REQ-F11-05 · Avance a la vista · Could

EL SISTEMA DEBE mostrar, en cada insignia pendiente que se gana por conteo, su avance como un anillo que se llena en proporción a lo que lleva sobre la meta, con el texto "N/M", y DEBE destacar arriba de las insignias una sola pendiente, la de mayor avance (en empate, la primera de la lista), con su título y cuánto necesita en palabras ("Con 3 más la ganás", sin decir "te falta"). SI ninguna insignia pendiente se gana por conteo, ENTONCES EL SISTEMA NO DEBE destacar ninguna. El avance también llega al lector de pantalla y no depende solo del color. `[SUPUESTO: destacar una sola insignia no es la lista "Para ganar" que D72 sacó; lo confirma Mauro al verlo. El texto no usa mensajes de culpa.]`

#### TST-F11-010 · feliz
Dado una insignia pendiente con avance de 7 de 10 y otra con 4 de 12
Cuando la persona abre "Logros"
Entonces cada una muestra su anillo lleno al 70 % y al 33 % con "7/10" y "4/12"
Y arriba se destaca la de 7 de 10 con su título y "Con 3 más la ganás"
Y el lector de pantalla anuncia el avance de cada insignia

#### TST-F11-011 · negativo
Dado que ninguna insignia pendiente se gana por conteo, o que todas están ganadas
Cuando la persona abre "Logros"
Entonces no se destaca ninguna y las pendientes sin conteo siguen con su candado
Y un avance mayor que la meta o una meta de 0 no rompe el anillo: se dibuja lleno o vacío

## Decisiones para Mauro

| # | Pregunta | Opciones | Recomendación |
|---|---|---|---|
| D18 | ¿La lista de logros de arriba? | a) Como está · b) Sumar o sacar logros (decime cuáles) | **Respondida (2026-12-02): a) como está** |

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Un logro empuja a entrenar de más o con dolor. | REQ-F11-03. |
| Pierde datos | Un logro desaparece sin razón. | REQ-F11-02. |
| Filtra datos | No aplica (P2). | — |

## Casos de uso indebido

- Registrar sesiones falsas para ganar logros: solo afecta sus propios logros.

## Fuera de alcance de F11

- Logros compartibles o públicos.
- Logros con recompensas (XP, objetos).

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | Recalcular: TST-F11-003. |
| Tiempo | Sí | Racha cortada: TST-F11-004. |
| Reglas | Sí | Sin repetir: TST-F11-002. |
| Seguridad física | Sí | REQ-F11-03. |
| UI | Sí, en parte | REQ-F11-04. |
| Rendimiento | No | Lista corta. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: condiciones con número.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.5.0.
- [x] D18: respondida.
