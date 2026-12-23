---
version: 0.38.0
---

# F1 · Inicio y perfil (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.9.0 (F1, P1, P2, P3, PAR-38, PAR-40, PAR-46 a PAR-49, PAR-57). Las reglas que usan estos datos (topes, alternativas, chequeo diario) están en `F6-progresion-seguridad.md`.

Changelog: 0.38.0 (2026-12-23) REQ-F1-05: "Sin equipo" primero y excluyente; el banco solo vale como sin equipo (D164; TST-F1-132 nuevo; TST-F1-015, 037 y 124 cambian). 0.37.0 (2026-12-23) REQ-F1-16: las series de aproximación vienen marcadas, para los tres niveles, y cambiar de nivel no las toca (D159; TST-F1-053 a 056, TST-F1-084 y TST-F1-093 cambian). 0.36.0 (2026-12-23) Mauro (2026-12-23): "Si marco una zona sensible, luego al desmarcarla no puedo apretar el boton para guardar": REQ-F1-07, la confirmación de sacar una zona va en el lugar de "Guardar" y queda a la vista (TST-F1-130 y 131). 0.35.0 (2026-12-23) D156: el objetivo suma hipertrofia y perder grasa, y cada opción dice qué cambia (TST-F1-129). 0.34.0 (2026-12-22) D155, decisión de Mauro: REQ-F1-25 nuevo, fuerza en pausa con dolor de pecho, mareos o desmayos (TST-F1-125 a 128); TST-F1-011 usa la pregunta de la medicación; versión 2 de los textos. 0.33.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F1-05, el equipo en casa pregunta por el banco (TST-F1-124); antes se daba por supuesto. 0.32.2 (2026-12-22) D154: REQ-F1-23, los pasos para armar una rutina dicen lo que la app hace hoy (los días llegan armados y la rutina guardada queda activa). 0.32.1 (2026-12-17) REQ-F1-10: el plegable de la semana de descarga se llama "¿Qué es?" (regla de Mauro sin textos repetidos, DES-D4-54).
Changelog: 0.32.0 (2026-12-17) Pedido de Mauro ("El “paso 1 de 6” tambien puede ser algo mas bonito y atractivo. Y con animación. El tutorial no explica nada de como hacer las rutinas. Tampoco muestra los botones como el libro de biblioteca"; "El recuadro del tutorial y las fuentes tambien pueden tener una optimizacion"; TASK-F1-19, lote 180): REQ-F1-23 pasa a 8 pasos que también abren Mis rutinas (con cómo armar una rutina) y la Biblioteca (el libro de la guía); el avance se ve como una barra por paso y "N/M", y el lector oye "Paso N de M" (TST-F1-109 y 112 ajustados, TST-F1-122 y 123 nuevos). 0.31.2 (2026-12-16) D151, decisión de Mauro ("Dejarlo así", #284): REQ-F1-24 dice que una respuesta de aptitud con fecha futura cuenta con su fecha y el vencimiento se mide desde ahí, como ya hace la app. Sin cambios de código ni de PAR. 0.31.1 (2026-12-16) D148, decisión de Mauro ("Esperar al profesional", hallazgo A11 de la auditoría): REQ-F1-18 queda igual, solo notas; el supuesto suma que el profesional de PAR-45 decide si el test de movilidad puntúa distinto con hiperlaxitud. 0.31.0 (2026-12-16) D146, decisión de Mauro ("Las dos cosas"; TASK-D2-10, lote 173): la edad se sigue pidiendo y validando de 18 a 100 igual, pero el perfil guarda solo la marca de mayor de edad, sin el número (tabla "Datos del perfil", REQ-F1-02, REQ-F1-07 y TST-F1-022; detalle en REQ-F9-15). 0.30.0 (2026-12-12) Bug de un tester en Android ("llegó a la pregunta de … habilidad y no pudo continuar, solo andaba el botón de volver … y en ninguna de las anteriores andaba tampoco"): REQ-F1-05, los avisos del cuestionario (falta elegir o no se pudo guardar) se ven junto a "Atrás" y "Continuar" sin hacer scroll, el de no se pudo guardar ofrece "Recargar", y un guardado que no termina no deja "Continuar" sin efecto (TST-F1-105 a 108). 0.29.0 (2026-12-16) D144, decisión de Mauro ("Pausa y cada año"): REQ-F1-24, el cuestionario de aptitud vence y se vuelve a pedir tras 8 semanas sin entrenar (PAR-83) o un año desde la última respuesta (PAR-84), con TST-F1-115 a 121; la batería de tiempo ahora aplica. Marcado para la revisión profesional (PAR-45). Al unir main (#280) REQ-F1-23 pasa a REQ-F1-24 y TST-F1-109 a 115 pasan a TST-F1-115 a 121. 0.28.0 (2026-12-16) Pedido de Mauro ("podríamos hacer un recorrido-tutorial que explique lo básico") y su elección del formato ("Señalar en la pantalla", ADR 0009): REQ-F1-23, recorrido de bienvenida sobre Tu plan, con TST-F1-109 a 114. 0.27.0 (2026-12-10) Feedback de un tester ("Me pregunta primero si estuve embarazada en los últimos 6 meses y después me pregunta el género") y Mauro: "El embarazo depende de la respuesta del genero": REQ-F1-03, el sexo se pregunta antes que la aptitud y la pregunta de embarazo se muestra salvo con "hombre"; si el sexo pasa de "hombre" a otro, la aptitud se vuelve a pedir (TST-F1-101 a 104). 0.26.0 (2026-12-10) Mauro (2026-12-10): "los desplegables que explican cosas puntuales tienen un simbolo de signo de pregunta encerrado en un circulo con un color que los destaque en vez de la tipica flecha… Ver ejercicio - flecha. Como se hace - signo": REQ-F1-10, los plegables que explican algo llevan un signo de pregunta en un círculo en vez de la flecha (TST-F1-099 y 100); TST-F1-081 ajustado porque la tarjeta de la descarga en curso queda solo en el plan. 0.25.0 (2026-12-10) D134 (Mauro: "Los desplegados siempre empiezan cerrados, guardalo como regla general"): REQ-F1-10, todo contenido plegable arranca cerrado (TST-F1-098). 0.24.0 (2026-12-09) D129 (Mauro: "'Proponerme series de activacion' … esta pegado a los otros. Que quede bien ordenado. No se le deja seleccionar más de una hora para entrenar al usuairo. Que exista la opción de personalizarlo. Las opciones 'ninguna' deben estar al tope de las opciones y marcadas como supuestos"): REQ-F1-05 y REQ-F1-18, "Ninguna" va primera y viene marcada en zonas sensibles y condiciones (TST-F1-089 a 092); REQ-F1-16, la opción de series de aproximación va en un grupo aparte (TST-F1-093); REQ-F1-22 nuevo, minutos por sesión a medida (TST-F1-094 a 097). 0.23.0 (2026-12-08) Mauro ("agregá el anuncio de algo falló (con buen detalle tambien)"): REQ-F1-21 con TST-F1-086 a 088. 0.22.0 (2026-12-08) Mauro ("apariencia podria ser un boton en la punta derecha de ajustes que cambie entre un sol, una luna o mitad sol mitad luna"): REQ-F1-13, el tema se elige con un botón en el encabezado de "Ajustes" en vez de la tarjeta "Apariencia" (TST-F1-033 reescrito con el botón, TST-F1-085 nuevo). 0.21.0 (2026-12-08) Mauro (tarjeta "Los 6 y también 7 a 9" de la auditoría de pantallas): REQ-F1-07, Preferencias con su nombre en el título y 3 grupos (TST-F1-083 y 084); REQ-F1-13, el selector de tema queda en "Ajustes", el nombre nuevo de la pestaña "Mis datos"; TST-F1-081 nombra la sección por su nombre nuevo, "Pausas y descarga". 0.20.0 (2026-12-08) Pedido de Mauro ("Por que cuando apreto en la barra de abajo en tu plan, biblioteca o demas aparece un recuadro azul en los titulos"): REQ-F1-15, el título que recibe el foco al cambiar de pantalla no muestra el recuadro de foco (TST-F1-079 y 080); REQ-F1-10, tarjetas separadas y el número de semanas centrado ("El cartel de 'estas en semana de descarga' en 'mi plan' esta muy pegado al de 'esta semana'", "El numero para aumar o restar semanas debe estar centrado"; TST-F1-081 y 082). 0.19.0 (2026-12-08) Pedido de Mauro: REQ-F1-10, los accesos sueltos ("Ir a…", "Volver…") se ven como botón y no como enlace azul (TST-F1-075); "← Volver" en las subpantallas (TST-F1-076); una acción que hoy no se puede usar se ve apagada con su motivo (TST-F1-077); "Crear rutina" e "Importar rutina" en una fila (TST-F1-078). 0.18.0 (2026-12-08) D122 (Mauro: "Ok a las primeras dos"): REQ-F1-20, barra y discos en Preferencias (TST-F1-072 a 074). 0.17.0 (2026-12-08) Pedido de Mauro: REQ-F1-10 sin salidas que repiten la barra de pestañas al pie de una pantalla (TST-F1-071). 0.16.2 (2026-12-08) TST-F1-069 suma el paso a paso del aumento de peso de la ficha ("−", campo y "+" en una fila). 0.16.1 (2026-12-08) TST-F1-017 nombra la pregunta que sigue a los días con el orden nuevo (horario, D115); la regla de retomar no cambia `[SUPUESTO]`. 0.16.0 (2026-12-08) D113 a D115 (pedido de Mauro): REQ-F1-17 codo y muñeca separadas (TST-F1-058 a 061), REQ-F1-18 condiciones con la hiperlaxitud (TST-F1-062 a 066) y REQ-F1-19 horario de entrenamiento opcional (TST-F1-067, 068 y 070; el 069 es de REQ-F1-10); REQ-F1-05 pasa de 10 a 12 pantallas y de 30 a 33 toques `[SUPUESTO]` (TST-F1-013 y 046 con los números nuevos; REQ-F1-14 nombra los 33). 0.15.0 (2026-12-08) Pedido de Mauro ("dejá organizados los botones … a la misma distancia uno del otro"): REQ-F1-10 suma las filas de botones de una misma elección (TST-F1-069). 0.14.0 (2026-12-07) D109: REQ-F1-16, pregunta opcional de series de aproximación para intermedios y avanzados, editable en las preferencias (TST-F1-053 a 057). 0.13.0 (2026-12-07) D79: REQ-F1-12 suma un índice de puntos en Términos y privacidad (TST-F1-051 y 052); el texto aprobado no cambia. 0.12.0 (2026-12-07) Integra REQ-F1-15 de main con D74. main 0.10.0 (2026-12-07) D73 (aprobado por Mauro): REQ-F1-15 Cambio de pantalla anunciado (TST-F1-041 y 042). 0.11.0 (2026-12-07) D74: tope de REQ-F1-05 y TST-F1-013 de 25 a 30 toques (con elegir y Continuar el camino más corto da 29; lo eligió Mauro, opción a). 0.10.0 (2026-12-07) D74: cuestionario con barra de progreso, tarjetas, "Atrás" y "Continuar" (REQ-F1-05 y 14, TST-F1-046 y 042; TST-F1-035 reescrito por pedido de Mauro), aviso sin botones de exportar y borrar y con enlace a Mis datos (REQ-F1-01, TST-F1-048 y 044) y aptitud con tarjetas Sí/No (REQ-F1-03, TST-F1-050). 0.9.0 (2026-12-06) D72: "Cambiar" a la derecha en las preferencias (REQ-F1-07, TST-F1-039) y barras de secciones centradas (REQ-F1-10, TST-F1-040). 0.8.0 (2026-12-03) D65: la máquina multiuso suma al equipo de casa (TST-F1-015 con el mensaje nuevo). 0.7.0 (2026-12-03) D60: REQ-F1-14 Volver y revisar las respuestas del perfil (TST-F1-035 a 038). 0.6.0 (2026-12-03) D55 (alcance 0.16.0): REQ-F1-13 Tema claro y oscuro con TST-F1-033 y 034. 0.5.0 (2026-12-02) D42: Mauro aprueba el aviso, las 7 preguntas y los términos (contacto pendiente); REQ-F1-12 Términos y privacidad con TST-F1-031 y 032. 0.4.0 (2026-12-02) D39 (REQ-F1-01: exportar y borrar sin aceptar el aviso nuevo) y D40 (peso corporal opcional en el perfil) respondidas por Mauro: a). 0.3.0 (2026-12-02) Nivel de experiencia elegido por la persona: principiante, intermedio o avanzado (PAR-59). 0.2.0 (2026-12-02) D21: días por semana de 1 a 6 (PAR-58). 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que entra por primera vez, quiero entender en menos de 2 minutos qué hace la app y qué no, y dejar mi perfil listo, para empezar a entrenar ese mismo día.
- Como persona con una zona sensible, quiero declararla al inicio y cambiarla cuando quiera, para que la app no me proponga ejercicios que me lastimen.
- Como persona con una condición médica, quiero que la app me frene y me sugiera consultar antes de empezar, para no ponerme en riesgo por entusiasmo.
- Como Mauro, quiero que nadie menor de 18 años pueda crear un perfil, porque las reglas están pensadas para adultos.

## Datos del perfil

| Dato | Opciones o rango | Obligatorio | Uso |
|---|---|---|---|
| Aviso de salud | aceptado (con versión y fecha) | sí | P1 |
| Edad | 18 a 100 años, entero `[SUPUESTO: tope 100 para rechazar errores de tipeo]`. Se pide y se valida, pero se guarda solo la marca de mayor de edad, sin el número (D146, REQ-F9-15) | sí | PAR-48 |
| Cuestionario de aptitud | 7 respuestas sí o no (PAR-47) | sí, antes de la primera sesión | Modo prudente (REQ-F6-11) |
| Objetivo | fuerza · hipertrofia · perder grasa · movilidad y postura · equilibrado (D156) | sí | F4 |
| Nivel de experiencia | principiante · intermedio · avanzado, cada uno con una descripción de una línea (PAR-59), sin opción preseleccionada | sí | F4, F6 |
| Lugar | gimnasio · casa | sí | F2, F4 |
| Equipo en casa | sin equipo (D164), o mancuernas · bandas · barra de dominadas · máquina multiuso (D65) · banco o cajón firme (D154) | sí, si el lugar es casa | F2, F4 |
| Días por semana | 1 a 6 (PAR-58) | sí | F4, F8 |
| Minutos por sesión | 30 · 45 · 60, o "Personalizado": de 20 a 180, entero (REQ-F1-22, D129) | sí | F4 |
| Trabajo sentado | 6 horas o más por día: sí o no `[SUPUESTO: umbral de 6 h]` | sí | F4 (más postura) |
| Horario de entrenamiento | una hora del día, de 00:00 a 23:59 (D115) | no | F4 (se muestra en Tu plan) |
| Zonas sensibles | "ninguna" (primera y marcada de entrada, D129), o lumbar · cervical · hombro · codo · muñeca · cadera · rodilla · tobillo (varias, D113) | sí, con respuesta explícita | PAR-38, PAR-43, PAR-46 |
| Condiciones | "ninguna" (primera y marcada de entrada, D129), o hiperlaxitud (varias cuando la lista crezca, D114) | sí, con respuesta explícita | Notas en movilidad y fuerza (REQ-F1-18) |
| Sexo | mujer · hombre · prefiero no decirlo | no | PAR-49 (F7) |
| Unidades | kg · lb | sí (kg por defecto) | PAR-40 |
| Series de aproximación | sí o no (D109, D159) | sí | REQ-F5-23, PAR-75 |

Peso corporal (D40, respondida por Mauro: a): opcional, de 30 a 250 kg, se carga en el perfil fuera del camino más corto y se actualiza en el test de marcas de F3; sin él, Fuerza queda sin medir.

## Requisitos

### REQ-F1-01 · Aviso de salud antes de usar la app · Must

CUANDO la persona abre la app sin haber aceptado la versión vigente del aviso de salud, EL SISTEMA DEBE mostrar el aviso completo (la app no diagnostica ni trata, no reemplaza a un profesional, y ante dolor hay que parar) y NO DEBE mostrar ninguna otra pantalla hasta que la persona lo acepte con un toque explícito, salvo exportar y borrar sus datos (P2, D39). El sistema guarda la versión del texto y la fecha de aceptación. El texto es el de "Textos aprobados" (D42).

EN el aviso, EL SISTEMA NO DEBE mostrar los botones de exportar y borrar; DEBE mostrar el botón "Acepto" en amarillo, el enlace a los términos y el enlace "Podés gestionar tus datos desde Mis datos", que lleva a Mis datos sin haber aceptado el aviso (D39, D74).

#### TST-F1-001 · feliz
Dado que la app se abre por primera vez
Cuando la persona lee el aviso y toca "Acepto"
Entonces pasa a la pregunta de edad
Y queda guardada la versión del aviso con la fecha de hoy

#### TST-F1-002 · negativo
Dado que la app se abre por primera vez
Cuando la persona intenta ir a cualquier otra pantalla (atrás, un enlace directo o recargar) sin aceptar
Entonces vuelve a ver el aviso
Y no se guarda ningún dato del perfil

#### TST-F1-003 · borde
Dado que la persona aceptó la versión 1 del aviso
Cuando una actualización de la app trae la versión 2 del aviso
Entonces al abrir la app ve la versión 2 y tiene que aceptarla antes de seguir
Y sus datos anteriores siguen intactos

#### TST-F1-048 · feliz
Dado una persona que no aceptó el aviso
Cuando abre la app
Entonces ve los puntos del aviso, "Acepto" en amarillo, "Términos y privacidad" y "Podés gestionar tus datos desde Mis datos"
Y no ve "Exportar mis datos" ni "Borrar todo"
Y al tocar "Mis datos" ve esa pantalla sin haber aceptado

#### TST-F1-049 · negativo
Dado una persona que fue a Mis datos desde el aviso
Cuando vuelve atrás
Entonces el aviso sigue sin aceptar y no se guardó ninguna aceptación

### REQ-F1-02 · Edad mínima · Must

SI la persona declara una edad menor a 18 años (PAR-48), ENTONCES EL SISTEMA DEBE explicar que la app es solo para mayores de edad, NO DEBE crear el perfil ni guardar ninguna respuesta del cuestionario, y DEBE permitir corregir la edad por si fue un error de tipeo. `[SUPUESTO: no se bloquea el dispositivo después de una edad menor, porque la edad no se puede verificar y bloquear solo castiga un error de tipeo]`

CUANDO la persona declara una edad entera de 18 a 100, EL SISTEMA DEBE guardar solo la marca de mayor de edad y NO DEBE guardar el número (D146, REQ-F9-15).

#### TST-F1-004 · feliz
Dado que la persona aceptó el aviso
Cuando declara 18 años
Entonces pasa al cuestionario de aptitud

#### TST-F1-005 · negativo
Dado que la persona aceptó el aviso
Cuando declara 17 años
Entonces ve el mensaje de edad mínima
Y no puede avanzar al cuestionario
Y el almacenamiento del dispositivo no tiene ningún perfil ni respuesta

#### TST-F1-006 · borde
Dado que la persona está en la pregunta de edad
Cuando escribe 0, −5, 101, 25,5 o deja el campo vacío
Entonces el sistema rechaza el valor con un mensaje que dice el rango válido (18 a 100)
Y no avanza

### REQ-F1-03 · Cuestionario de aptitud · Must

EL SISTEMA DEBE pedir las 7 preguntas de sí o no de PAR-47 antes de la primera sesión de entrenamiento, con una respuesta explícita en cada una (sin opción preseleccionada). EL SISTEMA DEBE preguntar el sexo (o permitir saltearlo) antes del cuestionario. La pregunta de embarazo (la 6) DEBE mostrarse salvo que el sexo declarado sea "hombre"; con "hombre" no se muestra, cuenta como "no" y las demás se numeran seguidas. CUANDO el sexo pasa de "hombre" a otro valor (o se saltea) después de responder sin la pregunta de embarazo, EL SISTEMA DEBE volver a pedir el cuestionario completo antes de dejar entrenar, también si la app se cerró en el medio (Mauro, 2026-12-10). `[SUPUESTO: solo "hombre" la oculta; "prefiero no decirlo" y saltear la muestran, que es lo más seguro. Lo mira la revisión profesional (PAR-45).]` SI alguna respuesta es "sí", ENTONCES EL SISTEMA DEBE recomendar consultar a un médico antes de empezar y activar el modo prudente (REQ-F6-11) en todos los ejercicios. Las preguntas son las de "Textos aprobados" (D42).

#### TST-F1-007 · feliz
Dado que la persona declaró una edad válida
Cuando responde "no" a las 7 preguntas
Entonces pasa al cuestionario de perfil
Y el modo prudente queda apagado

#### TST-F1-008 · negativo
Dado que la persona está en el cuestionario de aptitud
Cuando responde "sí" en la pregunta de medicación para presión o corazón
Entonces ve la recomendación de consultar a un médico antes de empezar
Y el modo prudente queda activado para todos los ejercicios

#### TST-F1-009 · negativo
Dado que la persona respondió 6 de las 7 preguntas
Cuando intenta avanzar
Entonces el sistema le señala la pregunta sin responder
Y no avanza

#### TST-F1-050 · feliz
Dado el cuestionario de aptitud
Cuando la persona lo abre
Entonces cada pregunta ofrece "Sí" y "No" como dos tarjetas de opción, la elegida con un tilde
Y las respuestas, el aviso de lo que falta y el resultado son los de siempre

#### TST-F1-101 · feliz
Dado que la persona aceptó el aviso y declaró una edad válida
Cuando sigue
Entonces ve la pregunta del sexo antes que el cuestionario de aptitud
Y si cierra la app a mitad, retoma en el sexo o en la aptitud, la primera que falte

#### TST-F1-102 · feliz
Dado que la persona declaró "hombre"
Cuando abre el cuestionario de aptitud (en el inicio o al volver a responderlo desde el perfil)
Entonces ve 6 preguntas numeradas de 1 a 6, sin la de embarazo, y el texto dice "estas 6 preguntas"
Y se guardan las 7 respuestas con la de embarazo en "no", marcada como no mostrada

#### TST-F1-103 · negativo
Dado que la persona declaró "mujer", "prefiero no decirlo" o salteó el sexo
Cuando abre el cuestionario de aptitud
Entonces ve las 7 preguntas, con la de embarazo
Y no puede seguir sin responderla

#### TST-F1-104 · negativo
Dado que la persona respondió la aptitud como "hombre"
Cuando cambia el sexo a otro valor (con "Atrás" en el inicio, desde el resumen o desde el perfil) y cierra o recarga la app
Entonces no puede entrenar hasta responder de nuevo el cuestionario con la pregunta de embarazo
Y pasar de otro valor a "hombre" no pide nada
Y un respaldo con fechas o respuestas de aptitud fuera de rango se rechaza entero

### REQ-F1-04 · Salir del modo prudente y volver a responder · Must

CUANDO la persona con el modo prudente activo confirma que un médico le dio el visto bueno para entrenar, EL SISTEMA DEBE apagar el modo prudente y guardar la fecha de esa confirmación. EL SISTEMA DEBE permitir volver a responder el cuestionario de aptitud en cualquier momento desde el perfil; un "sí" nuevo vuelve a activar el modo prudente.

#### TST-F1-010 · feliz
Dado que la persona tiene el modo prudente activo
Cuando entra al perfil, toca "Tengo el visto bueno de un médico" y confirma el aviso
Entonces el modo prudente se apaga
Y queda guardada la fecha de la confirmación

#### TST-F1-011 · negativo
Dado que la persona tiene el modo prudente apagado
Cuando vuelve a responder el cuestionario y marca "sí" en la medicación para la presión o el corazón
Entonces el modo prudente se activa de nuevo
Y la próxima sesión ya usa los topes a la mitad

#### TST-F1-012 · negativo
Dado que la persona tiene el modo prudente activo
Cuando abre la confirmación del visto bueno y la cancela
Entonces el modo prudente sigue activo

### REQ-F1-05 · Cuestionario de perfil corto · Must

EL SISTEMA DEBE pedir los datos de la tabla "Datos del perfil" (salvo aviso, edad y aptitud) en 12 pantallas o menos, cada pregunta respondible con 1 o 2 toques, de modo que el camino más corto desde el aviso hasta el perfil listo lleve 33 toques o menos `[SUPUESTO: D114 y D115 suman dos preguntas (condiciones, 2 toques; horario, 1 toque con "Saltear"), así que el tope pasa de 10 a 12 pantallas y de 30 a 33 toques; lo confirma Mauro]`. Las preguntas de zonas sensibles y de condiciones DEBEN exigir una respuesta explícita: marcar opciones o marcar "ninguna". En esas dos preguntas "Ninguna" DEBE ser la primera opción y, MIENTRAS la pregunta no tenga una respuesta guardada, DEBE mostrarse ya marcada, con una línea a la vista que diga que viene marcada y que se cambia marcando lo que corresponda (D129); la respuesta se guarda recién cuando la persona toca "Continuar", y hasta entonces la pregunta sigue sin responder. `[SUPUESTO: dejar "Ninguna" como viene y tocar "Continuar" vale como respuesta explícita; lo pidió Mauro y lo mira la revisión profesional (PAR-45).]` Objetivo de uso: mediana de 2 minutos o menos en el grupo de prueba.

EL SISTEMA DEBE mostrar cada pregunta con una barra de progreso y el texto "N de M", las opciones como tarjetas (la elegida con un tilde) y, al pie, "Atrás" y "Continuar" (D74). En las preguntas de una opción, la persona elige y toca "Continuar", que guarda la respuesta y avanza; en las de varias opciones marca las que quiere y toca "Continuar". SI toca "Continuar" sin elegir, ENTONCES EL SISTEMA DEBE pedirle que elija y no avanzar. En la primera pregunta "Atrás" no hace nada.

EL SISTEMA DEBE mostrar los avisos de una pregunta (falta elegir, un valor fuera de rango o no se pudo guardar) a la vista junto a "Atrás" y "Continuar", sin que la persona tenga que desplazarse, también en las preguntas largas. SI el guardado de una respuesta falla, ENTONCES EL SISTEMA DEBE decirlo en ese lugar, ofrecer "Recargar" y no avanzar. SI el guardado no termina en 8 segundos `[SUPUESTO: 8 s]`, ENTONCES EL SISTEMA DEBE tratarlo como un guardado fallido, para que "Continuar" vuelva a responder; nunca queda sin efecto y sin aviso.

#### TST-F1-013 · feliz
Dado que la persona respondió el cuestionario de aptitud
Cuando elige gimnasio, 3 días, 45 minutos, zona lumbar y el resto de las respuestas
Entonces el perfil queda listo y ve su primera pantalla de plan
Y el recorrido completo usó 33 toques o menos

#### TST-F1-014 · negativo
Dado que la persona está en la pregunta de zonas sensibles
Cuando intenta avanzar sin marcar ninguna zona ni "ninguna"
Entonces el sistema le pide una respuesta
Y no avanza

#### TST-F1-015 · negativo
Dado que la persona eligió "Casa"
Cuando no marca ningún equipo
Entonces el sistema dice "Marcá lo que tenés en casa, o Sin equipo."
Y no avanza

#### TST-F1-016 · borde
Dado que la persona marcó "lumbar" y "rodilla"
Cuando después marca "ninguna"
Entonces se desmarcan lumbar y rodilla
Y el sistema muestra que quedó "ninguna"

#### TST-F1-089 · feliz
Dado la pregunta de zonas sensibles sin responder
Cuando la persona la ve
Entonces "Ninguna" es la primera opción y está marcada, con la línea que dice que viene marcada y que la puede cambiar
Y todavía no hay ninguna zona guardada ni se puede entrenar; al tocar "Continuar" el perfil guarda "ninguna"

#### TST-F1-090 · borde
Dado la pregunta de zonas sensibles con "Ninguna" marcada de entrada
Cuando la persona marca "Lumbar" y toca "Continuar"
Entonces "Ninguna" se desmarca sola al marcar "Lumbar"
Y el perfil guarda solo la zona lumbar

#### TST-F1-091 · negativo
Dado la pregunta de zonas sensibles con "Ninguna" marcada de entrada
Cuando la persona desmarca "Ninguna" y toca "Continuar" sin marcar ninguna zona
Entonces el sistema le pide una respuesta y no avanza
Y no se guarda nada

#### TST-F1-046 · feliz
Dado la persona en la primera pregunta del perfil
Cuando ve la pantalla
Entonces ve la barra de progreso con "1 de 11", las opciones como tarjetas, "Atrás" sin efecto y "Continuar"
Y al elegir "Fuerza" la tarjeta lleva un tilde y al tocar "Continuar" el objetivo queda guardado y pasa a "2 de 11"

#### TST-F1-129 · feliz
Dado la persona en la pregunta del objetivo (D156)
Cuando mira las cinco opciones
Entonces cada una dice qué cambia en la rutina
Y "Perder grasa" dice que lo que come pesa más que la rutina, sin metas de peso, de calorías ni de dieta

#### TST-F1-047 · negativo
Dado la persona en una pregunta sin elegir
Cuando toca "Continuar"
Entonces ve que tiene que elegir una opción y no avanza
Y no se guarda nada

#### TST-F1-105 · negativo
Dado la persona en la pregunta del nivel con "Intermedio" elegido y la casilla opcional a la vista, en un celular de 360 × 740
Cuando toca "Continuar" y el guardado falla
Entonces ve "No se pudo guardar" junto a "Atrás" y "Continuar", sin desplazarse, con el botón "Recargar"
Y no avanza ni la pregunta queda respondida

#### TST-F1-106 · riesgo
Dado la persona en una pregunta del perfil
Cuando toca "Continuar" y el guardado no termina
Entonces a los 8 segundos ve el aviso de no se pudo guardar con "Recargar"
Y "Continuar" vuelve a responder

#### TST-F1-107 · feliz
Dado la persona que vio el aviso de no se pudo guardar
Cuando vuelve a tocar "Continuar" y esta vez se guarda
Entonces el aviso desaparece
Y pasa a la pregunta siguiente

#### TST-F1-108 · borde
Dado la persona en la pregunta de condiciones, que es más larga que la pantalla
Cuando desmarca "Ninguna" y toca "Continuar" sin marcar nada
Entonces ve que tiene que elegir una opción junto a "Atrás" y "Continuar", sin desplazarse
Y no se guarda nada

La pregunta del equipo en casa DEBE tener "Sin equipo" como primera opción; CUANDO la persona la marca, EL SISTEMA DEBE desmarcar las demás, y al marcar otra, desmarcarla (D164). También DEBE incluir "Banco o cajón firme": marcado solo, vale como sin equipo, con banco. Un perfil o un respaldo que nunca lo contestó sigue como estaba: se lo toma con banco `[SUPUESTO D154]`.

#### TST-F1-124 · borde
Dado una persona que entrena en casa
Cuando marca solo "Banco o cajón firme"
Entonces se guarda que entrena sin equipo y con banco
Y si marca mancuernas y banco, se guarda que tiene los dos

#### TST-F1-132 · feliz
Dado la pregunta del equipo en casa con "Bandas" marcada
Cuando la persona marca "Sin equipo", la primera opción
Entonces "Bandas" se desmarca, y al continuar se guarda que entrena sin equipo
Y si después marca otra opción, "Sin equipo" se desmarca

### REQ-F1-06 · Retomar el inicio a mitad · Must

SI la persona cierra la app durante el inicio, ENTONCES EL SISTEMA DEBE retomar en la primera pregunta sin responder, con las respuestas anteriores intactas, y NO DEBE permitir empezar una sesión de entrenamiento mientras falten el aviso, la edad, el cuestionario de aptitud o la respuesta de zonas sensibles.

#### TST-F1-017 · feliz
Dado que la persona respondió hasta "días por semana"
Cuando cierra la pestaña y vuelve a abrir la app
Entonces ve la pregunta del horario de entrenamiento, que sigue a los días desde D115
Y las respuestas anteriores siguen cargadas

#### TST-F1-018 · negativo
Dado que la persona aceptó el aviso y declaró la edad, pero no respondió el cuestionario de aptitud
Cuando intenta abrir una sesión de entrenamiento por un enlace directo
Entonces el sistema la lleva al cuestionario de aptitud
Y no se crea ninguna sesión

#### TST-F1-019 · riesgo
Dado que la persona confirma la última pregunta del inicio
Cuando la pestaña se cierra antes de terminar de guardar
Entonces al volver encuentra el perfil completo, o la última pregunta para confirmar de nuevo
Y nunca un perfil a medias marcado como listo

### REQ-F1-07 · Editar el perfil después · Must

EL SISTEMA DEBE permitir editar cualquier dato del perfil en cualquier momento, salvo la edad por debajo de 18; la edad se muestra como "Mayor de edad" y, al cambiarla, se vuelve a pedir y validar sin guardar el número (D146). CUANDO cambia un dato que usan las recomendaciones (zonas sensibles, lugar, equipo, días o duración), EL SISTEMA DEBE recalcular las recomendaciones (PAR-57) antes de la próxima sesión, sin cambiar la rutina sin que la persona lo acepte y sin borrar el historial. Sumar una zona sensible se aplica desde la próxima sesión. SI la persona saca una zona sensible, ENTONCES EL SISTEMA DEBE pedir una confirmación que diga qué ejercicios vuelven a proponerse. MIENTRAS esa confirmación está abierta, EL SISTEMA DEBE mostrarla en el lugar de los botones de guardar del dato, con su comienzo a la vista sin que la persona se desplace; SI la persona cambia las zonas marcadas, ENTONCES EL SISTEMA DEBE cerrarla y volver a ofrecer "Guardar".

EN la lista de datos de "Preferencias", EL SISTEMA DEBE mostrar en cada fila el nombre y el valor a la izquierda y el botón "Cambiar" a la derecha (D72).

LA pantalla DEBE titularse "Preferencias", igual que su sección de Mi perfil, y mostrar los datos en 3 grupos con su título, en este orden: "Sobre mí" (edad, sexo, trabajo sentado, zonas sensibles, condiciones y el cuestionario de salud), "Mi entrenamiento" (objetivo, nivel, series de aproximación, lugar, días por semana, horario y minutos por sesión) y "Mi equipo" (unidades y "Mi barra y mis discos"). Cada dato va en 1 solo grupo y agrupar no cambia qué se guarda ni cómo se edita (Mauro, 2026-12-08, auditoría de pantallas).

#### TST-F1-020 · feliz
Dado que la persona no tenía zonas sensibles y su rutina tiene sentadilla trasera con barra
Cuando suma la zona lumbar
Entonces la sentadilla trasera aparece marcada con la alternativa sugerida en la próxima sesión
Y su historial de sesiones no cambia

#### TST-F1-021 · negativo
Dado que la persona tiene la zona lumbar declarada
Cuando la saca y cancela la confirmación
Entonces la zona lumbar sigue declarada
Y las recomendaciones no cambian

#### TST-F1-022 · negativo
Dado que la persona edita su edad
Cuando escribe 16
Entonces el sistema rechaza el cambio y conserva la marca de mayor de edad
Y la fila de la edad dice "Mayor de edad", sin un número (D146)

#### TST-F1-039 · feliz
Dado un perfil con edad 30 y lugar gimnasio
Cuando la persona abre "Preferencias" en una pantalla de 360 px
Entonces cada fila muestra el nombre y el valor a la izquierda y "Cambiar" a la derecha, con los botones alineados entre sí
Y no hay scroll horizontal ni texto cortado

#### TST-F1-083 · feliz
Dado un perfil completo
Cuando la persona abre "Preferencias"
Entonces el título de la pantalla dice "Preferencias"
Y ve los grupos "Sobre mí", "Mi entrenamiento" y "Mi equipo", en ese orden, con la edad en el primero, los días por semana en el segundo y las unidades en el tercero

#### TST-F1-084 · negativo
Dado "Preferencias" con sus 3 grupos
Cuando la persona busca un dato
Entonces cada dato aparece 1 sola vez y ningún título dice "Mi perfil"
Y cambiar un dato desde su grupo lo guarda igual que antes

#### TST-F1-130 · borde
Dado que la persona tiene la zona lumbar declarada y ve "Guardar" justo arriba de las pestañas
Cuando desmarca la lumbar y toca "Guardar"
Entonces la confirmación aparece en el lugar de "Guardar" y dice "Vas a sacar: lumbar" sin que tenga que desplazarse
Y al confirmar, si era la única, queda guardado "Ninguna"
Y al cancelar vuelve "Guardar", que se puede tocar de nuevo

#### TST-F1-131 · negativo
Dado que la persona tiene la zona lumbar declarada y la confirmación de sacarla abierta
Cuando marca la rodilla
Entonces la confirmación se cierra sin guardar nada y vuelve "Guardar"
Y al guardar y confirmar, sale la lumbar y queda la rodilla
Y marcar y desmarcar una zona que no estaba guardada no pide confirmación

### REQ-F1-08 · Unidades kg o lb · Must

EL SISTEMA DEBE mostrar y pedir las cargas en la unidad elegida y guardarlas siempre en kg (1 lb = 0,45359237 kg). CUANDO la persona cambia de unidad, EL SISTEMA DEBE mostrar los mismos registros convertidos, sin modificar ningún valor guardado.

#### TST-F1-023 · feliz
Dado que la persona eligió lb
Cuando registra una serie de 100 lb
Entonces queda guardada como 45,36 kg (2 decimales)
Y se muestra como 100 lb

#### TST-F1-024 · negativo
Dado que la persona tiene 50 sesiones registradas en kg
Cuando cambia a lb y después vuelve a kg
Entonces cada carga mostrada es idéntica a la original
Y ningún valor guardado cambió

### REQ-F1-09 · Los datos del perfil no salen del dispositivo · Must

EL SISTEMA NO DEBE enviar a la red ningún dato del perfil, del cuestionario de aptitud ni de las zonas sensibles (P2). Medida: 0 pedidos de red con datos de la persona durante el inicio y la edición del perfil.

#### TST-F1-025 · feliz
Dado que se registran todos los pedidos de red de la app
Cuando la persona completa el inicio con zona lumbar y un "sí" en el cuestionario de aptitud
Entonces ningún pedido de red contiene datos del perfil

#### TST-F1-026 · negativo
Dado que el dispositivo no tiene conexión
Cuando la persona completa el inicio
Entonces el perfil queda listo igual
Y no aparece ningún error de red

### REQ-F1-10 · Inicio accesible en un celular chico · Must

EL SISTEMA DEBE permitir completar el inicio en una pantalla de 360 px de ancho sin scroll horizontal, solo con teclado y con lector de pantalla, con objetivos táctiles de 44 × 44 px o más y contraste AA en modo claro y oscuro (PAR-63 a PAR-65).

LAS barras de secciones de Mi perfil (Personaje, Logros, Preferencias) y de Plan DEBEN mostrar sus botones centrados, con el mismo espacio entre ellos y de 44 px o más de alto (D72).

LAS filas de botones de una misma elección (qué gráfico ver en Evolución, el tipo de la Biblioteca, cuándo empieza una pausa, las secciones de Mi perfil) DEBEN tener sus botones del mismo ancho y con la misma separación; si no entran en una fila, pasan a dos filas alineadas en columnas, sin que ninguno quede estirado solo a todo el ancho. Una barra de hasta 3 secciones va en una sola fila, con la misma separación y sin partir ningún texto en dos renglones.

UNA pantalla con la barra de pestañas a la vista NO DEBE terminar con un enlace que repita una pestaña ("Volver al plan", "Volver al inicio"); las ventanas emergentes, que tapan la barra, y la pantalla de una dirección que no existe sí llevan su salida (pedido de Mauro, 2026-12-08). UN acceso suelto, en su propio renglón, DEBE verse como botón y no como enlace azul; los enlaces dentro de una frase siguen como enlaces. NINGÚN acceso DEBE llevar a una pestaña de la barra ("Ir al plan"). LAS subpantallas que se abren desde otra (ficha de un ejercicio, ejercicio propio nuevo, tests, creador e importación de rutinas, Términos) DEBEN llevar arriba "← Volver", que vuelve a la pantalla anterior, o a la de arriba si se entró directo por la dirección. UNA acción que hoy no se puede usar DEBE verse apagada, con el motivo escrito debajo, en vez de desaparecer. "Crear rutina" e "Importar rutina" DEBEN ir en la misma fila (pedido de Mauro, 2026-12-08).

LAS tarjetas que van una debajo de la otra (como "Esta semana" y "Estás en semana de descarga") DEBEN tener 16 px o más de separación, y un contador con − y + DEBE mostrar su número centrado entre los dos botones (pedido de Mauro, 2026-12-08).

TODO contenido plegable de la app (un panel, una explicación, una lista que se abre y se cierra) DEBE arrancar cerrado cada vez que se entra a la pantalla (D134, regla general de Mauro). Abrirlo es siempre una acción de la persona, o la respuesta a algo que ella hizo (por ejemplo, un error en un campo que está dentro de un plegable lo abre). Un aviso de seguridad que está a la vista NO DEBE pasar a quedar dentro de un plegable cerrado por esta regla. `[SUPUESTO: en el creador de rutinas, un día nuevo que todavía se está llenando sigue mostrando su lista de ejercicios (REQ-F4-35); lo confirma Mauro.]`

UN contenido plegable que explica algo puntual ("Cómo se hace", "¿Qué es el RIR?", "¿Qué es?" de la semana de descarga, de dónde sale un número, qué significa un rango) DEBE mostrar, en lugar de la flecha, un signo de pregunta dentro de un círculo con el color de acento de la app; los plegables que muestran contenido (una lista, un panel, "Ver la sesión", "Ver todos los ejercicios") siguen con la flecha (Mauro, 2026-12-10: "Ver ejercicio - flecha. Como se hace - signo"). El signo es un adorno: el lector de pantalla sigue anunciando el texto y si está abierto o cerrado, y abierto y cerrado se distinguen también a la vista `[SUPUESTO: abierto, el círculo va relleno; qué plegable es de cada tipo lo confirma Mauro]`.

#### TST-F1-099 · feliz
Dado la sesión de fuerza, Mi perfil, el resultado de los tests y la tarjeta de la descarga
Cuando la persona mira "Cómo se hace", "¿Qué es el RIR?", "¿De dónde sale tu XP?", "¿De dónde salen tus atributos?", "Qué significa cada rango" y "¿Qué es?" de la semana de descarga
Entonces cada uno lleva el signo de pregunta en un círculo de color de acento, sin flecha, con 44 px o más de alto y contraste AA en claro y oscuro
Y el lector de pantalla anuncia el texto y si está abierto o cerrado, sin leer el signo

#### TST-F1-100 · negativo
Dado los plegables que muestran contenido ("Ver la sesión", "Ver todos los ejercicios", "Semanas anteriores", "Ya elegidos", "Cambiar ejercicio", "Detalle para reportar")
Cuando la persona los mira
Entonces siguen con la flecha y sin signo de pregunta
Y un plegable de explicación abierto se distingue a la vista de uno cerrado

#### TST-F1-027 · feliz
Dado una pantalla de 360 px de ancho en modo oscuro
Cuando la persona completa el inicio solo con teclado
Entonces llega al perfil listo sin scroll horizontal
Y la revisión automática de accesibilidad no encuentra fallas de contraste ni de etiquetas

#### TST-F1-028 · negativo
Dado que la persona usa lector de pantalla
Cuando llega a una pregunta sin responder y toca "Siguiente"
Entonces el lector anuncia qué falta responder

#### TST-F1-040 · feliz
Dado una pantalla de 360 px
Cuando la persona abre "Mi perfil"
Entonces ve "Personaje", "Logros" y "Preferencias" centrados, con el mismo espacio entre ellos y de 44 px o más de alto
Y en "Plan" pasa lo mismo con sus tres botones

#### TST-F1-069 · negativo
Dado una pantalla de 360 px
Cuando la persona mira los botones de "Tus gráficos" en Evolución, las secciones de Mi perfil, el tipo de la Biblioteca y "Empieza" de una pausa
Entonces en cada fila los botones tienen el mismo ancho, la misma separación (8 px o más) y 44 px o más de alto, y los de la segunda fila quedan en las columnas de la primera
Y ninguno queda solo estirado a todo el ancho
Y las tres secciones del plan van en una fila con la misma separación, sin texto partido en dos renglones
Y en la ficha de un ejercicio, "−", el campo del aumento de peso y "+" quedan en la misma fila con la misma separación

#### TST-F1-071 · negativo
Dado que la barra de pestañas está a la vista
Cuando la persona llega al pie de Preferencias, de Mis datos o de la vista previa de la sesión de hoy
Entonces no ve un enlace "Volver al plan" ni "Volver al inicio" que repita una pestaña
Y las ventanas emergentes y la pantalla de una dirección que no existe siguen con su salida

#### TST-F1-075 · negativo
Dado una pantalla con un acceso suelto, en su propio renglón ("Ir al test de movilidad", "Ir al plan", "Volver a Mis rutinas", "Hacer el test")
Cuando la persona la mira
Entonces el acceso se ve como un botón de 44 px o más, con borde y sin subrayado, y no como texto azul
Y los enlaces dentro de una frase ("Alternativa: …", "tu perfil", "Mis datos" del aviso) siguen como enlaces

#### TST-F1-076 · feliz
Dado que la persona abrió la ficha de un ejercicio desde la Biblioteca
Cuando toca "← Volver"
Entonces vuelve a la pantalla anterior
Y si había entrado directo por la dirección de la ficha, llega a la Biblioteca

#### TST-F1-077 · negativo
Dado una semana de descarga en curso con una sesión de fuerza ya hecha
Cuando la persona mira la tarjeta de la descarga
Entonces ve "Cancelar la descarga" apagado, con el motivo escrito debajo y leído por el lector de pantalla
Y tocarlo no cancela nada

#### TST-F1-078 · feliz
Dado una pantalla de 360 px
Cuando la persona abre "Mis rutinas", con rutinas o sin ninguna
Entonces "Crear rutina" e "Importar rutina" están en la misma fila, del mismo ancho

#### TST-F1-081 · feliz
Dado una semana de descarga en curso
Cuando la persona abre el plan
Entonces la tarjeta "Estás en semana de descarga" queda a 16 px o más de "Esta semana"
Y en "Pausas" el número de semanas está centrado entre − y +, con "semana" debajo

#### TST-F1-082 · negativo
Dado el contador de semanas de una pausa en 1
Cuando la persona toca "Menos semanas"
Entonces el número sigue en 1, centrado, y el botón está apagado

#### TST-F1-098 · negativo
Dado el código de las pantallas de la app
Cuando se lo revisa
Entonces ningún contenido plegable está marcado para arrancar abierto
Y las marcas de fuerza y la prueba de resistencia muestran "Cómo se hace" cerrado al entrar

### REQ-F1-11 · Un perfil por dispositivo · Could

MIENTRAS exista un perfil en el dispositivo, EL SISTEMA NO DEBE ofrecer crear otro; para empezar de cero, la persona usa "borrar todo" de F9.

#### TST-F1-029 · feliz
Dado que la persona tiene el perfil listo
Cuando abre la app
Entonces ve su plan y no el inicio

#### TST-F1-030 · negativo
Dado que la persona tiene el perfil listo
Cuando entra a la dirección de inicio por un enlace directo
Entonces el sistema la lleva a su plan
Y el perfil no cambia

### REQ-F1-12 · Términos y privacidad · Must

EL SISTEMA DEBE mostrar los términos de uso y privacidad de "Textos aprobados" (D42) desde un enlace en la pantalla del aviso de salud y desde el menú en cualquier momento, sin conexión. Aceptar el aviso DEBE incluir aceptar la versión vigente de los términos, y EL SISTEMA DEBE guardar esa versión con la fecha. CUANDO cambia la versión de los términos, EL SISTEMA DEBE volver a pedir la aceptación como en REQ-F1-01.

#### TST-F1-031 · feliz
Dado que la persona está en la pantalla del aviso de salud
Cuando toca "Términos y privacidad"
Entonces ve los 8 puntos de los términos y vuelve al aviso con 1 toque

#### TST-F1-032 · negativo
Dado una persona que aceptó la versión 1 de los términos
Cuando la app trae la versión 2
Entonces vuelve a ver el aviso con los términos nuevos antes de cualquier otra pantalla, salvo exportar y borrar sus datos

EN la pantalla de términos, EL SISTEMA DEBE mostrar un índice con un enlace por cada punto aprobado que lleva a ese punto en la misma pantalla (D79). El índice NO DEBE agregar, quitar ni cambiar el texto aprobado.

#### TST-F1-051 · feliz
Dado la pantalla de términos y privacidad
Cuando la persona toca un enlace del índice
Entonces va al punto correspondiente en la misma pantalla
Y hay un enlace por cada punto aprobado

#### TST-F1-052 · negativo
Dado la pantalla de términos y privacidad con el índice
Cuando se compara con los textos aprobados (D42)
Entonces cada punto conserva su título y su texto sin cambios
Y la pantalla funciona sin conexión

### REQ-F1-13 · Tema claro y oscuro · Should

EL SISTEMA DEBE mostrarse en tema claro u oscuro según el modo del dispositivo y ofrecer en "Ajustes" (la pestaña que antes se llamaba "Mis datos"), a la derecha de su título, un botón de tema que con cada toque pasa de Automático a Claro, de Claro a Oscuro y de Oscuro a Automático, muestra siempre el elegido con su dibujo (mitad sol y mitad luna, sol o luna) y su nombre, se aplica al instante, se recuerda en el dispositivo y mantiene el contraste AA en los dos temas (PAR-64). La preferencia de tema no es un dato personal y no viaja en la exportación.

#### TST-F1-033 · feliz
Dado un celular en modo oscuro y el botón de tema en Automático
Cuando la persona toca el botón de tema una vez
Entonces el botón pasa a Claro y la app cambia a claro sin recargar
Y al volver a abrirla sigue en claro

#### TST-F1-085 · feliz
Dado el botón de tema en Claro
Cuando la persona lo toca dos veces
Entonces pasa por Oscuro y vuelve a Automático
Y en cada paso el botón dice el tema elegido y un lector de pantalla lo anuncia

#### TST-F1-034 · negativo
Dado un valor de tema guardado que no es Automático, Claro ni Oscuro
Cuando la persona abre la app
Entonces la app usa Automático y no muestra ningún error

## Textos aprobados (D42)

Aprobados por Mauro el 2026-12-02. Antes del lanzamiento público los revisan un profesional de la salud y un abogado (PAR-45). Viven en `src/catalogo/aviso.ts` con su número de versión.

### Aviso de salud (versión 2; el texto no cambió, cambió el del cuestionario)

**Antes de empezar**

ArgFit te ayuda a ordenar tu entrenamiento de fuerza, movilidad y postura. No es un servicio médico.

- No diagnostica ni trata lesiones o enfermedades, y no reemplaza a un médico, un kinesiólogo ni un profesor de educación física.
- Las sugerencias de carga son reglas generales y conservadoras. No conocen tu cuerpo como un profesional que te ve en persona.
- **Si algo te duele, pará.** Con un dolor de 4 o más sobre 10, o con un dolor punzante, la app corta ese ejercicio. Si el dolor sigue o vuelve, consultá a un profesional.
- Si tenés una lesión, una enfermedad o estás embarazada, consultá a un médico antes de empezar.
- Tus datos quedan solo en este dispositivo. Nada se manda a internet.

Entrenás bajo tu responsabilidad.

[ Acepto ]

### Cuestionario de aptitud (7 preguntas, sí o no)

Intro: *Antes de tu primer entrenamiento, respondé estas 7 preguntas. Si alguna es "sí", te vamos a recomendar que consultes a un médico y vamos a ir más despacio con las cargas hasta que te dé el visto bueno. Con dolor en el pecho, mareos fuertes o desmayos, la fuerza queda en pausa hasta entonces.* (la última oración, D155)

1. ¿Algún médico te dijo que tenés un problema del corazón, o que solo deberías hacer actividad física con control médico?
2. ¿Sentís dolor en el pecho cuando hacés actividad física, o lo sentiste en el último mes estando en reposo?
3. ¿Te mareaste hasta perder el equilibrio o te desmayaste alguna vez en el último año?
4. ¿Tenés algún problema en huesos, articulaciones o columna que empeore cuando hacés ejercicio?
5. ¿Tomás medicación para la presión o para el corazón?
6. ¿Estás embarazada o tuviste un parto en los últimos 6 meses?
7. ¿Hay alguna otra razón médica por la que no deberías hacer actividad física?

Pantalla con algún "sí": *Te recomendamos consultar a un médico antes de empezar. Mientras tanto, la app va a ir con cuidado: sube las cargas a la mitad de lo normal en todos los ejercicios. Cuando tengas el visto bueno, avisá desde tu perfil.*

Con "sí" en la 2 o la 3 (D155): *El dolor en el pecho, los mareos fuertes y los desmayos los tiene que ver un médico antes de que entrenes. Hasta que te dé el visto bueno, las sesiones de fuerza y la prueba de resistencia quedan en pausa; la movilidad sigue.* **Si ahora te duele el pecho o te falta el aire, llamá a emergencias (107 o 911 en Argentina).**

Nota: la pregunta 6 suma "o tuviste un parto en los últimos 6 meses" a lo que dice PAR-47 (embarazo). Si no la querés, se saca.

### Términos de uso, privacidad y derechos (versión 1)

> **Borrador, no es asesoramiento legal.** Antes del lanzamiento público tiene que revisarlo un abogado, igual que un profesional de la salud revisa las reglas (PAR-45). En Argentina, por ejemplo, la Ley 24.240 de Defensa del Consumidor no permite renunciar a toda responsabilidad, y la Ley 25.326 regula los datos personales, sobre todo los de salud. Para el grupo de prueba de hasta 20 personas alcanza como aviso claro.

Se muestra con un enlace "Términos y privacidad" en la pantalla del aviso de salud, y queda siempre en el menú. Aceptar el aviso incluye aceptar estos términos; la versión y la fecha se guardan juntas.

**1. Qué es ArgFit.** Una herramienta para registrar y ordenar tu entrenamiento. Es información general, no un servicio médico, de kinesiología ni de entrenamiento personal.

**2. Uso bajo tu responsabilidad.** Vos decidís qué ejercicios hacés, con qué carga y cómo. ArgFit no supervisa tu técnica ni tu estado de salud, y no se hace responsable por lesiones, daños o perjuicios que resulten de cómo uses la app o de seguir sus sugerencias, en la medida en que la ley lo permita. Si tenés dudas sobre tu salud, consultá a un profesional antes de entrenar.

**3. Mayores de 18.** La app es solo para personas mayores de edad.

**4. Tus datos.** Todo lo que cargás (perfil, respuestas de salud, entrenamientos) se guarda solo en este dispositivo. ArgFit no tiene servidores, no manda tus datos a internet ni los comparte con nadie. Podés exportarlos o borrarlos cuando quieras desde "Mis datos". Si borrás los datos del navegador o cambiás de celular sin exportar, se pierden: no hay copia en otro lado.

**5. Sin garantías.** La app se ofrece "tal como está". Puede tener errores, y las reglas de carga son generales y pueden cambiar en versiones nuevas.

**6. Derechos reservados.** © 2026 Mauro Aguilera. Todos los derechos reservados. El nombre ArgFit, el diseño, el código, los textos de los ejercicios y las imágenes son propiedad de su autor. No se pueden copiar, distribuir ni usar con fines comerciales sin permiso.

**7. Cambios.** Si estos términos o el aviso de salud cambian, la app te los muestra de nuevo para que los aceptes. Mientras tanto, podés exportar o borrar tus datos igual (D39).

**8. Contacto.** `[NECESITA ACLARACIÓN: contacto; Mauro no pone ninguno por ahora, se completa antes del lanzamiento público]`

### REQ-F1-14 · Volver y revisar las respuestas del perfil · Should

MIENTRAS la persona responde el cuestionario del perfil, EL SISTEMA DEBE ofrecer volver a la pregunta anterior con el botón "Atrás", con su respuesta ya elegida y sin perder las demás respuestas. CUANDO responde la última pregunta, EL SISTEMA DEBE mostrar un resumen con todas las respuestas y, junto a cada una, un botón para cambiarla, y pasar al plan solo cuando la persona confirma el resumen; el toque de confirmar cuenta dentro de los 33 de REQ-F1-05. El resumen NO DEBE interpretar las respuestas ni dar consejos de salud. `[SUPUESTO: el resumen se muestra una sola vez, cuando la persona termina el cuestionario, y no cada vez que abre la app.]`

#### TST-F1-035 · feliz
Dado la persona en la cuarta pregunta, con tres respondidas
Cuando toca "Atrás"
Entonces ve la tercera pregunta con su respuesta marcada
Y al elegir otra respuesta y tocar "Continuar" pasa a la cuarta sin haber perdido ninguna de las demás

#### TST-F1-036 · feliz
Dado la persona que respondió la última pregunta
Cuando ve el resumen y cambia "Minutos por sesión" de 45 a 30
Entonces vuelve al resumen con 30 minutos y el perfil guardado dice 30
Y al tocar "Confirmar y ver mi plan" ve el plan

#### TST-F1-037 · negativo
Dado el resumen con "Gimnasio" como lugar
Cuando la persona cambia el lugar a "Casa"
Entonces la app le pide el equipo antes de volver al resumen
Y sin marcar nada dice qué marcar y no deja confirmar el resumen

#### TST-F1-038 · borde
Dado una persona que ya había completado el cuestionario en una visita anterior
Cuando abre la app
Entonces ve su plan directo, sin el resumen

### REQ-F1-15 · Cambio de pantalla anunciado · Must

CUANDO la persona pasa de una pantalla a otra, EL SISTEMA DEBE llevar el foco al título de la pantalla nueva y nombrar esa pantalla en el título de la pestaña. SI la pantalla nueva lleva el foco a uno de sus campos al abrirse, EL SISTEMA NO DEBE moverlo al título. El título que recibe ese foco NO DEBE mostrar el recuadro de foco, porque no es algo que se toque; los botones, enlaces y campos lo siguen mostrando con el teclado (REQ-F5-16). Medida: vale para el 100 % de las pantallas a las que se llega navegando; el foco llega al título en 1 s o menos.

#### TST-F1-041 · feliz
Dado que la persona usa lector de pantalla
Cuando pasa de una pantalla a otra
Entonces el foco queda en el título de la pantalla nueva
Y el título de la pestaña nombra esa pantalla

#### TST-F1-042 · negativo
Dado una pantalla que al abrirse lleva el foco a uno de sus campos
Cuando la persona llega a esa pantalla
Entonces el foco queda en ese campo y no pasa al título

#### TST-F1-079 · feliz
Dado que la persona está en el plan
Cuando pasa a la Biblioteca con la barra de abajo, tocando o con el teclado
Entonces el título "Biblioteca" tiene el foco y no se le dibuja ningún recuadro

#### TST-F1-080 · negativo
Dado que la persona recorre la pantalla con el teclado
Cuando llega a un enlace de la barra de abajo
Entonces ese enlace muestra el recuadro de foco de 2 px o más

### REQ-F1-16 · Pregunta opcional de series de aproximación · Should

CUANDO la persona elige su nivel en el cuestionario de perfil, EL SISTEMA DEBE ofrecer en esa misma pantalla una opción, marcada por defecto, para que la app le proponga series de aproximación, con una frase que diga qué son; desmarcarla NO DEBE impedir continuar ni sumar pantallas (D159). La opción DEBE mostrarse debajo de las tarjetas del nivel como un grupo aparte, con su propio título y separada de ellas, de modo que no se lea como un nivel más (D129). MIENTRAS el nivel no esté elegido, EL SISTEMA NO DEBE ofrecer la opción. EL SISTEMA DEBE permitir cambiar la respuesta después desde las preferencias del perfil. CUANDO la persona cambia de nivel, EL SISTEMA DEBE conservar la preferencia. SI la persona nunca la eligió, o la tiene guardada de antes de D159, ENTONCES vale "sí".

#### TST-F1-053 · feliz
Dado que la persona está en la pregunta del nivel de experiencia
Cuando elige "Intermedio" y toca "Continuar" sin tocar la opción de series de aproximación, que viene marcada
Entonces el perfil guarda el nivel intermedio y la preferencia en "sí"
Y si la desmarca antes, la guarda en "no"
Y el cuestionario sigue con la pregunta siguiente, sin una pantalla de más

#### TST-F1-054 · negativo
Dado que la persona está en la pregunta del nivel de experiencia
Cuando elige "Principiante"
Entonces ve la misma opción, ya marcada
Y lo que desmarcó sigue desmarcado si cambia de nivel antes de continuar

#### TST-F1-055 · feliz
Dado un perfil con la preferencia en "sí", o uno de antes de D159 con cualquier valor
Cuando la persona toca "Cambiar" en la fila "Series de aproximación" de las preferencias y elige "No"
Entonces la preferencia queda en "no" y la fila lo muestra

#### TST-F1-056 · negativo
Dado un perfil de nivel intermedio con la preferencia en "no"
Cuando la persona cambia su nivel a principiante y después a avanzado
Entonces la preferencia sigue en "no"

#### TST-F1-057 · negativo
Dado un archivo de respaldo cuyo perfil trae en la preferencia de series de aproximación un valor que no es sí ni no
Cuando la persona lo importa
Entonces la app rechaza el archivo entero y no cambia ningún dato

#### TST-F1-093 · feliz
Dado que la persona está en la pregunta del nivel de experiencia
Cuando elige "Avanzado"
Entonces la opción de series de aproximación aparece debajo de los tres niveles, en un grupo aparte con el título "Opcional"
Y no forma parte de la lista de niveles ni queda pegada a la última tarjeta
Y sin un nivel elegido no aparece

### REQ-F1-17 · Codo y muñeca como zonas separadas · Must

EL SISTEMA DEBE ofrecer el codo y la muñeca como dos zonas sensibles distintas en todos los lugares donde se elige o se muestra una zona (D113). CUANDO la app se actualiza o se importa un archivo que tiene declarada la zona combinada "codo y muñeca", EL SISTEMA DEBE dejar declaradas las dos zonas, sin pedirle nada a la persona y sin perder ni duplicar ningún otro dato. Un dolor registrado antes con la zona combinada DEBE contar para las dos zonas. Medida: 0 filas perdidas y 0 duplicadas al actualizar.

#### TST-F1-058 · feliz
Dado la pregunta de zonas sensibles
Cuando la persona la abre
Entonces ve "Codo" y "Muñeca" como dos opciones separadas y no ve "Codo y muñeca"
Y al marcar solo "Muñeca" el perfil guarda la muñeca y no el codo

#### TST-F1-059 · riesgo
Dado datos guardados con la versión anterior, con "codo y muñeca" entre las zonas del perfil, en un ejercicio propio y en el chequeo de una sesión
Cuando la app se actualiza
Entonces el perfil, el ejercicio propio y el chequeo tienen "codo" y "muñeca" en su lugar, sin repetir
Y cada tabla conserva la misma cantidad de filas y el resto de los valores no cambia

#### TST-F1-060 · negativo
Dado que la actualización de los datos falla a mitad
Cuando la persona abre la app
Entonces los datos quedan como estaban antes de actualizar, con la zona combinada
Y la app avisa y ofrece exportarlos

#### TST-F1-061 · borde
Dado una serie guardada antes de actualizar con dolor de 5 en "codo y muñeca" hace 3 días y un perfil sin esas zonas
Cuando se calcula el modo estricto después de actualizar
Entonces un ejercicio de carga alta para el codo va en modo estricto y uno de carga alta para la muñeca también

### REQ-F1-18 · Condiciones que cambian cómo conviene moverse · Must

EL SISTEMA DEBE preguntar en el inicio si la persona tiene alguna condición de la lista de condiciones y exigir una respuesta explícita: marcar condiciones o marcar "Ninguna" (D114); "Ninguna" va primera y viene marcada como en REQ-F1-05 (D129). `[SUPUESTO: la lista tiene hoy una sola condición, la hiperlaxitud; la revisa el profesional. El profesional también decide si el test de movilidad (PAR-26) debe puntuar distinto a quien declaró hiperlaxitud, porque hoy más rango da más puntaje (D148).]` SI la persona declaró hiperlaxitud, ENTONCES EL SISTEMA DEBE mostrar la nota de movilidad en la ficha de cada ejercicio de movilidad, en la sesión de movilidad y postura y en el test de movilidad, y la nota de fuerza en la ficha de cada ejercicio de fuerza. EL SISTEMA NO DEBE cambiar cargas, topes ni ejercicios propuestos por una condición, ni presentar la pregunta o las notas como un diagnóstico. La respuesta se puede cambiar en cualquier momento desde Preferencias. CUANDO una persona con el perfil ya listo abre la app después de actualizar, EL SISTEMA DEBE pedirle esta respuesta antes de seguir. Los textos son los de "Textos de condiciones".

#### TST-F1-062 · feliz
Dado la pregunta de condiciones
Cuando la persona marca "Hiperlaxitud" y toca "Continuar"
Entonces el perfil guarda la hiperlaxitud
Y la ficha de un ejercicio de movilidad muestra la nota de movilidad y la de un ejercicio de fuerza muestra la nota de fuerza

#### TST-F1-063 · negativo
Dado la pregunta de condiciones
Cuando la persona toca "Continuar" sin marcar nada
Entonces el sistema le pide una respuesta y no avanza
Y no se guarda nada

#### TST-F1-092 · feliz
Dado la pregunta de condiciones sin responder
Cuando la persona la ve y toca "Continuar" sin cambiar nada
Entonces "Ninguna" era la primera opción y estaba marcada
Y el perfil guarda "ninguna"; si antes marca "Hiperlaxitud", "Ninguna" se desmarca y se guarda la hiperlaxitud

#### TST-F1-064 · negativo
Dado una persona que marcó "Ninguna"
Cuando abre la ficha de un ejercicio de movilidad, la sesión de movilidad y el test de movilidad
Entonces no ve ninguna nota de condiciones

#### TST-F1-065 · borde
Dado dos personas con el mismo perfil y el mismo historial, una con hiperlaxitud declarada y otra sin
Cuando la app calcula la próxima carga sugerida, los topes y los ejercicios propuestos
Entonces los resultados son idénticos para las dos

#### TST-F1-066 · borde
Dado una persona con el perfil listo de la versión anterior
Cuando abre la app después de actualizar
Entonces ve la pregunta de condiciones antes que su plan y ninguna otra pregunta
Y al responderla y confirmar el resumen ve su plan con todos sus datos anteriores

### REQ-F1-19 · Horario de entrenamiento · Should

EL SISTEMA DEBE ofrecer en el inicio una pregunta opcional con la hora a la que la persona quiere entrenar (de 00:00 a 23:59, en horas y minutos), que se puede saltear con 1 toque (D115). MIENTRAS haya un horario guardado, EL SISTEMA DEBE mostrarlo en Tu plan junto a la sesión de hoy. La persona puede cambiarlo o quitarlo desde Preferencias. EL SISTEMA NO DEBE enviar recordatorios ni notificaciones por el horario `[SUPUESTO: una sola hora para todos los días y sin recordatorios]`.

#### TST-F1-067 · feliz
Dado la pregunta de horario
Cuando la persona elige 18:30 y toca "Continuar"
Entonces el perfil guarda 18:30
Y Tu plan muestra "Tu horario: 18:30" junto a la sesión de hoy

#### TST-F1-068 · negativo
Dado la pregunta de horario
Cuando llega un valor que no es una hora (25:00, 18:75, "tarde" o vacío con "Continuar")
Entonces el sistema lo rechaza con un mensaje que dice el formato y no guarda nada

#### TST-F1-070 · borde
Dado la pregunta de horario
Cuando la persona toca "Saltear"
Entonces pasa a la pregunta siguiente con 1 toque, el perfil queda sin horario y Tu plan no muestra ningún horario
Y al quitar desde Preferencias un horario guardado, Tu plan deja de mostrarlo

### REQ-F1-20 · Mi barra y mis discos · Could

EL SISTEMA DEBE dejar elegir en Preferencias el peso de la barra y qué pesos de disco hay (cada uno se marca o se desmarca), en la unidad de la persona, para la calculadora de discos (REQ-F5-24). MIENTRAS no haya nada elegido para la unidad actual, EL SISTEMA DEBE usar los valores por defecto: en kg, barra de 20 y discos de 25, 20, 15, 10, 5, 2,5 y 1,25; en lb, barra de 45 y discos de 45, 35, 25, 10, 5 y 2,5 (D122). Elegir la barra o los discos NO DEBE cambiar ninguna carga sugerida, ningún salto ni ningún tope. SI la barra pesa menos de 1 kg (2 lb) o más de 50 kg (110 lb), o no queda ningún disco marcado, ENTONCES EL SISTEMA DEBE decir qué está mal y no guardar nada. `[SUPUESTO: los valores por defecto y que haya discos de sobra de cada peso marcado, sin contar cuántos; lo confirma Mauro.]`

#### TST-F1-072 · feliz
Dado Preferencias con unidades en kg
Cuando la persona elige una barra de 15 kg, desmarca el disco de 25 y toca "Guardar"
Entonces el perfil guarda la barra de 15 kg y los discos de 20, 15, 10, 5, 2,5 y 1,25
Y las cargas sugeridas de la próxima sesión son las mismas que antes de guardar

#### TST-F1-073 · negativo
Dado Preferencias con unidades en kg
Cuando la persona escribe una barra de 0 o de 80 kg, o desmarca todos los discos, y toca "Guardar"
Entonces ve un mensaje con el motivo y el perfil no cambia
Y un archivo importado con la barra o los discos fuera de rango o mal escritos se rechaza entero

#### TST-F1-074 · borde
Dado un perfil sin barra ni discos elegidos (perfiles y respaldos de antes)
Cuando la persona usa la calculadora de discos
Entonces se usan los valores por defecto de su unidad
Y si eligió barra y discos en kg y cambia las unidades a lb, se usan los valores por defecto de lb hasta que elija otros

### REQ-F1-21 · Aviso cuando algo falla · Must

SI una pantalla no se puede mostrar por un error de la app o porque una parte de la app no terminó de cargarse, ENTONCES EL SISTEMA DEBE mostrar un aviso que diga que algo falló, que lo ya registrado sigue guardado en el dispositivo, y ofrecer recargar la app, en vez de dejar la pantalla en blanco. El aviso no envía nada fuera del dispositivo (P2) y no cambia ni borra datos. `[SUPUESTO: los textos del aviso los revisa Mauro.]`

#### TST-F1-086 · feliz
Dado una persona con el inicio completo
Cuando una pantalla falla al mostrarse
Entonces ve el aviso "Algo falló" con el botón "Recargar" en lugar de una pantalla en blanco
Y la barra de pestañas sigue a la vista y funciona

#### TST-F1-087 · negativo
Dado el aviso "Algo falló" en una pantalla
Cuando la persona toca otra pestaña que no falla
Entonces ve esa pantalla normalmente, sin el aviso
Y no se borró ni cambió ningún dato, y no salió ningún pedido fuera del dispositivo

#### TST-F1-088 · borde
Dado una parte de la app que no se pudo cargar (por ejemplo, sin conexión después de una actualización)
Cuando la persona entra a esa pantalla
Entonces ve el aviso con el texto de que esa parte no se pudo cargar y el botón "Recargar"
Y el lector de pantalla anuncia el aviso y el foco queda en su título

### REQ-F1-22 · Minutos por sesión a medida · Should

EL SISTEMA DEBE ofrecer, en la pregunta de minutos por sesión y en Preferencias, además de 30, 45 y 60, la opción "Personalizado", con la que la persona elige sus minutos entre 20 y 180, en números enteros (D129). SI el valor no es un entero de 20 a 180, ENTONCES EL SISTEMA DEBE decir el rango y no guardar nada. Los minutos elegidos siguen siendo una guía y no un límite (D22): cambian qué ejercicios opcionales entran en la sesión y NO DEBEN cambiar los ejercicios obligatorios, sus series, las cargas sugeridas ni ningún tope. `[SUPUESTO: el rango de 20 a 180, los botones de a 5 minutos y que "Personalizado" arranque en 90; lo confirma Mauro.]`

#### TST-F1-094 · feliz
Dado la pregunta de minutos por sesión
Cuando la persona elige "Personalizado", deja 90 y toca "Continuar"
Entonces el perfil guarda 90 minutos
Y el resumen y Preferencias muestran 90 minutos

#### TST-F1-095 · negativo
Dado la pregunta de minutos por sesión con "Personalizado" elegido
Cuando llega un valor que no es un entero de 20 a 180 (19, 181, 45,5, vacío o texto)
Entonces el sistema dice que los minutos van de 20 a 180 y no avanza
Y no se guarda nada

#### TST-F1-096 · borde
Dado dos personas iguales salvo los minutos por sesión, una con 60 y otra con 120
Cuando la app arma la misma sesión para las dos
Entonces los ejercicios obligatorios y sus series son los mismos en las dos (con menos de 45 minutos los ejercicios son los mismos y las series, las de PAR-88)
Y la de 120 solo suma ejercicios opcionales de ese día, todos dentro de los filtros de equipo, nivel, zonas y dolor

#### TST-F1-097 · feliz
Dado un perfil con 90 minutos por sesión
Cuando la persona toca "Cambiar" en "Minutos por sesión" de Preferencias
Entonces ve "Personalizado" elegido con 90
Y al elegir "45 minutos" y guardar el perfil queda en 45

### REQ-F1-23 · Recorrido de bienvenida · Should

CUANDO la persona tiene un plan vigente por primera vez y todavía no hay ninguna sesión guardada, EL SISTEMA DEBE mostrar sobre Tu plan un recorrido de bienvenida de hasta 8 pasos que señala elementos reales de la app, con un texto corto en cada uno: bienvenida, la barra de la semana, "Empezar sesión", la sección "Mis rutinas", el botón para crear una rutina (en Mis rutinas, con los pasos para armarla: dónde entrena, la división, sumar ejercicios en cada día y guardar), el libro de la guía en la Biblioteca, las pestañas Evolución y Mi perfil juntas, y Ajustes (ADR 0009). Un paso de otra pantalla DEBE abrirla sin sumar una entrada al historial; al cerrar el recorrido, EL SISTEMA DEBE volver a Tu plan. Cada paso DEBE mostrar el avance como una barra por paso (llenas las hechas y la actual) y "N/M", y el lector de pantalla DEBE oír "Paso N de M"; tiene "Siguiente" (o "Listo" en el último), "Atrás" desde el segundo y "Saltear" salvo en el último. Al saltearlo o terminarlo, EL SISTEMA NO DEBE volver a mostrarlo solo. SI ya hay sesiones guardadas (por ejemplo, de un respaldo importado), no hay plan vigente o el dispositivo no deja guardar la marca de visto, ENTONCES EL SISTEMA NO DEBE mostrarlo solo. CUANDO la persona toca "Ver el recorrido" en Ajustes, EL SISTEMA DEBE llevarla a Tu plan y mostrarlo desde el primer paso. SI el elemento de un paso de Tu plan no está en la pantalla, ENTONCES EL SISTEMA DEBE saltear ese paso y descontarlo de M; SI el de otra pantalla no aparece en 3 segundos, ENTONCES EL SISTEMA DEBE mostrar el paso al centro, sin marcar nada. Mientras está abierto, la pantalla de abajo NO DEBE responder a los toques, el foco queda en el recorrido y Escape no lo cierra (DES-D4-23). La marca de visto no es un dato de la persona: no va en el respaldo y "Borrar todo" la borra. `[SUPUESTO: los textos de cada paso; los aprueba Mauro.]`

#### TST-F1-109 · feliz
Dado una persona que terminó el inicio y no tiene sesiones
Cuando toca "Usar este plan"
Entonces sobre Tu plan aparece el recorrido en el paso 1 de 8
Y con "Siguiente" pasa por la barra de la semana, "Empezar sesión", "Mis rutinas", el botón de crear rutina, el libro de la Biblioteca, Evolución y Mi perfil, y Ajustes, y con "Atrás" vuelve al paso anterior
Y al tocar "Listo" se cierra, el foco vuelve al título "Tu plan" y al recargar no aparece

#### TST-F1-110 · negativo
Dado el recorrido abierto en el primer paso
Cuando la persona aprieta Escape
Entonces el recorrido sigue abierto
Y al tocar "Saltear" se cierra y no vuelve a aparecer solo, ni al recargar ni al volver al Plan

#### TST-F1-111 · negativo
Dado una persona que todavía no eligió plan, o que ya tiene sesiones guardadas (de un respaldo importado), o con el almacenamiento del navegador bloqueado
Cuando abre Tu plan
Entonces el recorrido no aparece
Y si no tenía plan, aparece recién al elegir uno

#### TST-F1-112 · borde
Dado el recorrido abierto en un teléfono o en una pantalla ancha, con la navegación abajo o a la izquierda
Cuando la persona pasa por cada paso
Entonces cada paso marca su elemento real, a la vista, y la burbuja no lo tapa
Y un paso cuyo elemento no está en la pantalla se saltea y la cuenta lo descuenta
Y tocar la pantalla de abajo no hace nada mientras el recorrido está abierto

#### TST-F1-113 · feliz
Dado una persona que ya vio el recorrido
Cuando toca "Ver el recorrido" en Ajustes
Entonces va a Tu plan y el recorrido aparece en el primer paso, aunque tenga sesiones
Y al cerrarlo no vuelve a aparecer solo

#### TST-F1-114 · riesgo
Dado una persona que vio el recorrido
Cuando borra todos sus datos y vuelve a elegir un plan
Entonces el recorrido aparece de nuevo, porque la marca se borra con el almacenamiento local
Y la marca no está en la base ni en el respaldo exportado

#### TST-F1-122 · feliz
Dado el recorrido abierto en Tu plan
Cuando la persona llega al paso del botón de crear rutina y después al del libro
Entonces se abre Mis rutinas con el botón marcado y los 4 pasos para armar una rutina, que dicen que los días llegan con ejercicios y que al guardarla queda como la actual, y después la Biblioteca con el libro de la guía marcado
Y al saltear o terminar vuelve a Tu plan con el foco en su título, y "Atrás" del navegador no pasa por Mis rutinas ni por la Biblioteca

#### TST-F1-123 · borde
Dado el recorrido abierto
Cuando la persona pasa de un paso al siguiente
Entonces ve una barra por paso, llenas las hechas y la actual, y "N/M", y el lector oye "Paso N de M"
Y si el elemento de un paso de otra pantalla no aparece en 3 segundos, la burbuja se muestra al centro sin marcar nada

### REQ-F1-24 · El cuestionario de aptitud vence · Must

CUANDO la persona vuelve a entrenar después de 56 días lógicos (PAR-83, 8 semanas) sin ninguna sesión de fuerza terminada, o CUANDO pasaron 365 días lógicos (PAR-84) desde su última respuesta al cuestionario de aptitud, EL SISTEMA DEBE volver a pedir el cuestionario completo de REQ-F1-03 antes de dejar empezar una sesión de fuerza, con el mismo recorrido que al cambiar el sexo (REQ-F1-03): mientras no lo conteste no puede empezar una sesión de fuerza, también si cierra o recarga la app. Los días se cuentan como en PAR-37 y PAR-55, desde lo último entre la última sesión de fuerza terminada y la última respuesta, con la hora efectiva de la app (un reloj atrasado no la estira). Una respuesta con fecha posterior a la hora efectiva (contestada con el reloj adelantado y después corregido, o importada así de un respaldo) cuenta con la fecha que tiene, así que el vencimiento se mide desde ahí (decisión de Mauro, 2026-12-16, "Dejarlo así", D151, #284). EL SISTEMA DEBE guardar la respuesta nueva con su fecha sin borrar las anteriores; un "sí" activa el modo prudente como siempre (REQ-F1-04). EL SISTEMA NO DEBE cortar una sesión ya empezada: si vence durante una sesión en curso, se pide al terminarla, antes de la próxima (Mauro, 2026-12-16, D144). `[SUPUESTO: 365 días lógicos y no la misma fecha del año siguiente; sin ninguna sesión, los 56 días se cuentan desde la respuesta; solo la fuerza renueva, no la movilidad; se mira al abrir la app, al volver a ella y al tocar "Empezar". Los dos valores y la regla los revisa el profesional (PAR-45).]`

#### TST-F1-115 · borde
Dado que la última sesión de fuerza terminada fue hace 55 días y la última respuesta de aptitud es más vieja
Cuando la persona abre la app para entrenar
Entonces entra sin el cuestionario
Y con 56 días ve el cuestionario de aptitud antes de poder empezar; sin ninguna sesión, cuenta desde la respuesta (55 no, 56 sí)

#### TST-F1-116 · borde
Dado que la persona entrena seguido y su última respuesta de aptitud es de hace 364 días
Cuando abre la app
Entonces entra sin el cuestionario
Y con 365 días ve el cuestionario antes de poder empezar

#### TST-F1-117 · feliz
Dado que la aptitud venció
Cuando la persona responde de nuevo las 7 preguntas
Entonces queda guardada una respuesta nueva con la fecha de hoy y la anterior sigue guardada
Y vuelve a la app y puede entrenar; con un "sí", el modo prudente se activa

#### TST-F1-118 · negativo
Dado que la aptitud venció y la persona no respondió de nuevo
Cuando entra a la sesión (por el plan, por un enlace directo o al recargar), o toca "Empezar" con la pantalla abierta desde antes del vencimiento
Entonces ve el cuestionario de aptitud y no se crea ninguna sesión de fuerza

#### TST-F1-119 · riesgo
Dado una sesión en curso, de fuerza o de movilidad, y la aptitud vencida
Cuando la persona abre la app o vuelve a ella
Entonces la sesión sigue a la vista, sin el cuestionario
Y al terminarla, el cuestionario se pide antes de la próxima

#### TST-F1-120 · borde
Dado un respaldo con la última respuesta de aptitud de hace más de un año, o con la última sesión de fuerza de hace 56 días o más
Cuando la persona lo importa
Entonces se importa entero, con todas sus respuestas de aptitud
Y el cuestionario se pide antes de entrenar; con 364 días y sesiones recientes, no

#### TST-F1-121 · riesgo
Dado que el reloj del dispositivo está atrasado respecto de lo último registrado en la app
Cuando la app cuenta los días para la aptitud
Entonces usa la hora efectiva (lo último registrado) y no la del dispositivo

### REQ-F1-25 · Fuerza en pausa por síntomas · Must

MIENTRAS la última respuesta del cuestionario tenga un "sí" en dolor en el pecho o en mareos y desmayos, sin el visto bueno de un médico, EL SISTEMA NO DEBE abrir una sesión de fuerza nueva ni la prueba de resistencia. DEBE decir por qué, cuándo llamar a emergencias (107 o 911) y dónde marcar el visto bueno. La movilidad sigue disponible, una sesión ya empezada no se corta y los otros "sí" siguen con el modo prudente. `[D155, decisión de Mauro]` `[SUPUESTO: los textos los revisa un profesional, PAR-45]`

#### TST-F1-125 · feliz
Dado una persona con la fuerza en pausa
Cuando confirma que un médico le dio el visto bueno
Entonces puede empezar la sesión de fuerza

#### TST-F1-126 · negativo
Dado un "sí" en dolor en el pecho, o en mareos o desmayos
Cuando la persona termina el cuestionario o entra a la sesión de fuerza, por el plan o por un enlace directo
Entonces lee que la fuerza queda en pausa hasta ver a un médico, con el 107 y el 911
Y no se crea ninguna sesión

#### TST-F1-127 · riesgo
Dado una sesión de fuerza en curso
Cuando la última respuesta tiene ese "sí" y la persona vuelve a la sesión
Entonces la sesión sigue a la vista, con lo ya cargado

#### TST-F1-128 · borde
Dado un "sí" en cualquiera de las otras preguntas, o la movilidad con ese "sí"
Cuando la persona la abre
Entonces entrena como siempre: la fuerza con el modo prudente, y la movilidad

## Textos de condiciones (D114)

`[SUPUESTO]` Escritos sin un profesional; los revisa el profesional de la salud antes del lanzamiento público (PAR-45). Viven en `src/catalogo/condiciones.ts`.

- Pregunta: **¿Tenés alguna de estas condiciones?** Debajo: *No es un diagnóstico. Si no estás seguro, elegí "Ninguna": lo podés cambiar después en Mi perfil.*
- Opción **Hiperlaxitud**, con el detalle: *Tus articulaciones se mueven más de lo habitual; por ejemplo, los codos o las rodillas se te van hacia atrás al estirarlos.*
- Nota de movilidad: *Declaraste hiperlaxitud: no busques llegar más lejos. Quedate en un rango cómodo y sostenelo con control.*
- Nota de fuerza: *Declaraste hiperlaxitud: al final del movimiento, no trabes los codos ni las rodillas hacia atrás.*

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | La persona marca "ninguna" zona aunque tenga una lesión, o responde "no" a todo para evitar los topes. | No se puede verificar. El aviso lo explica, el chequeo diario de dolor (REQ-F6-10) y el corte por dolor (REQ-F6-04) siguen activos para todos. |
| Lastima | Un menor miente la edad. | No se puede verificar. Las reglas siguen siendo conservadoras para todos. |
| Lastima | Alguien con modo prudente confirma un visto bueno que no tiene. | Confirmación explícita con aviso y fecha guardada; no se puede verificar. |
| Pierde datos | Cerrar a mitad del inicio. | REQ-F1-06. |
| Pierde datos | La actualización que separa codo y muñeca falla a mitad. | REQ-F1-17 y REQ-F9-06: la actualización es todo o nada. |
| Lastima | Las notas de hiperlaxitud se leen como una indicación médica, o alguien sin hiperlaxitud las sigue. | REQ-F1-18: solo textos prudentes, sin cambiar cargas; los revisa el profesional (PAR-45). |
| Filtra datos | Zonas sensibles y cuestionario de aptitud son datos de salud. | REQ-F1-09; sin cuentas ni servidor. |
| Filtra datos | Otra persona usa el mismo celular y ve el perfil. | Fuera de alcance del MVP (sin bloqueo con clave); se depende del bloqueo del celular. |

## Casos de uso indebido

- Responder el inicio al azar para llegar rápido al plan: la app no lo impide, pero el plan resultante nunca supera los topes de F6.
- Intentar crear varios perfiles para "resetear" el modo prudente: hay un solo perfil (REQ-F1-11) y borrar todo borra también el historial.
- Cambiar la edad a menos de 18 después: rechazado (TST-F1-022).

## Fuera de alcance de F1

- Cuentas, inicio de sesión y varios perfiles por dispositivo.
- Bloqueo de la app con clave o huella.
- Pedir el peso corporal (va en F3).
- Idiomas además del español.
- Verificar la edad o el visto bueno médico.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos: offline, cierre a mitad, dos pestañas, actualización, migración, almacenamiento borrado | Sí, en parte | Offline y cierre a mitad: TST-F1-019, 026. Actualización: TST-F1-003. Dos pestañas, migración y almacenamiento borrado se cubren en F9 y en el diseño base. |
| Tiempo | Sí, en parte | El perfil no depende de la fecha, salvo el vencimiento de la aptitud (REQ-F1-24): días lógicos con corte a las 04:00, bordes de 55 y 56 días y de 364 y 365, y reloj atrasado (TST-F1-115, 110 y 115). |
| Reglas: entradas inválidas | Sí | TST-F1-006, 022, 024. |
| Seguridad física | Sí | REQ-F1-03, 04, 07. |
| UI: doble tap, 360 px, teclado, lector, modo oscuro | Sí | REQ-F1-10. Doble tap en "Acepto": idempotente por diseño (un solo perfil). |
| Rendimiento | No | El inicio no carga historial; lo cubre PAR-60. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: toques, pantallas, rangos, 0 pedidos de red, 360 px.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.3.3.
- [ ] Textos del aviso y del cuestionario de aptitud: los aprueba Mauro.
