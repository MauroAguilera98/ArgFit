---
version: 0.28.0
---

# F10 · Evolución (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.5.0 (F10, P5, P6, PAR-67). Toma como referencia la vista de historial mensual del test que pasó Mauro, sin copiar su diseño ni sus textos.

Changelog: 0.28.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F10-01, con dos tests el mismo día vale el último, como en el personaje (TST-F10-052). 0.27.0 (2026-12-17) Mauro (2026-12-17): "Saca la explicación redundante “cada sesion de fuerza carga un disco de cada lado”, “x dias entrenados en las ultimas x semanas”, “ semanas cumplidas x de y”, “con 4 la semana queda cumplida…” , “las semanas en pausa no la cortan”" (DES-D4-54): REQ-F10-07 sin el resumen "Semanas cumplidas N de M"; REQ-F10-08 y REQ-F10-11 sin el total "N días entrenados en las últimas N semanas" arriba del mapa: el período elegido marca sus semanas con la raya y los días entrenados quedan en la descripción para el lector de pantalla. TST-F10-013, 015 y 024 reescritos por su pedido. 0.26.0 (2026-12-16) D143 (las planchas de la biblioteca pasan a segundos y sus series viejas quedan en repeticiones, REQ-F2-20): REQ-F10-03, el gráfico de un ejercicio que cambió de medida usa solo la medida de su serie más nueva y nunca mezcla repeticiones y segundos en una misma línea (TST-F10-050); REQ-F10-09, las series por grupo cuentan las de las dos medidas, cada una validada en la suya (TST-F10-051). `[SUPUESTO D143]` el gráfico muestra solo la medida nueva, sin una segunda línea para las repeticiones viejas. 0.25.0 (2026-12-12) Pedido de Mauro (auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"): REQ-F10-06 suma TST-F10-044 a TST-F10-049, que miden que guardar con Evolución y el Plan abiertos no vuelve a leer todo el historial por cada pantalla, que la XP, el personaje y los logros se calculan una vez por cambio y no por pantalla, y que lo que se muestra sigue siendo lo guardado (también después de borrar todo, de importar, de guardar en otra pestaña o al cambiar de día). El texto del REQ no cambia (lote 152, TASK-D2-07). 0.24.0 (2026-12-12) Pedido de Mauro (auditoría: "Revisa a fondo lo que falta. Mientras, aplica todos los puntos que marcaste"): REQ-F10-03, el 1RM estimado de cada serie cuenta las repeticiones en reserva (reps + RIR, PAR-24, el mismo cálculo que Fuerza, REQ-F7-06); las series de más de 10 repeticiones efectivas no dan 1RM. `[SUPUESTO]` para Mauro: la fórmula, el tope y el texto de la nota. TST-F10-038 y 039 lo prueban. 0.23.0 (2026-12-12) Pedido de Mauro ("deberian aparecer en la lista todos los ejercicios y marcarse en gris igualmente, igual que todos los musculos. Porque alguien que no hizo ejercicio pero quiere ver el nombre y destacar cual es no podria hacerlo"): REQ-F10-12, la figura va siempre, también sin series; REQ-F10-15, la lista tiene todos los músculos, los que no tienen series al final en 0; REQ-F10-16, cualquier músculo se elige, tenga series o no. TST-F10-014, TST-F10-018, TST-F10-027 y TST-F10-034 a TST-F10-037 lo prueban. 0.22.0 (2026-12-12) Pedido de Mauro ("Lo que hicimos anda bien, solo hay dos musculos que estan en gris"; ante "¿Qué hacemos con el flexor de cadera?", eligió "Sumarle 4 de fuerza"): REQ-F10-12, el flexor de cadera es un músculo propio, con su fila y al menos 4 ejercicios de fuerza; la elevación de rodillas colgado lo acompaña. TST-F10-036 lo prueba. 0.21.0 (2026-12-12) Pedido de Mauro ("El trapecio  superior no se marca. Ademas, el trapecio y el romboide deben estar separados y deben marcarse cada uno por separado. Igual que los deltoides"; "Y el musculo de abajo del cuello tampoco se marca"): REQ-F10-12, el trapecio superior, el trapecio medio y los romboides son tres músculos propios, y el deltoides se divide en anterior, lateral y posterior; cada uno se marca por separado en la figura y tiene su fila, con al menos 4 ejercicios de fuerza propios (TST-F10-026, 036 y 037). 0.20.0 (2026-12-12) Pedido de Mauro ("Al cuadro de tu constancia sacale la parte de abajo que dice “x sesiones de fuerza”"): REQ-F10-07, el resumen debajo de la constancia ya no dice las sesiones de fuerza del período; quedan las semanas cumplidas (TST-F10-013). 0.19.0 (2026-12-12) Pedido de Mauro (sobre mostrar con su nombre los dos músculos que la figura juntaba como espalda alta: "Separar y sumar 4"): REQ-F10-12, la franja entre los omóplatos (trapecio medio y romboides) y el infraespinoso con los redondos son dos músculos propios, cada uno con su zona de espaldas, su fila y sus ejercicios (TST-F10-026). 0.18.0 (2026-12-12) Pedido de Mauro (sobre separar el hombro posterior, que tenía 3 ejercicios propios: "Separarlo y sumar uno"): REQ-F10-12, el hombro posterior es un músculo propio, con su zona de espaldas y su fila, que se pinta con sus ejercicios y no con el press (TST-F10-026). 0.17.0 (2026-12-12) Pedido de Mauro (sobre separar el tibial, que ya tiene 4 ejercicios de fuerza propios: "Si tiene 4 propios si"): REQ-F10-12, el tibial es un músculo propio, que se pinta y tiene su fila solo con sus ejercicios, y no se pinta con la pantorrilla; REQ-F10-16 deja de nombrarlo entre los que acompañan (TST-F10-036). 0.16.0 (2026-12-12) Pedido de Mauro ("En evolucion, a imagen que marca los musculos sacale los textos [...] Solo deja “Tocá un músculo de la lista para verlo en la imagen.”"; "hay un musculo en la pierna desde el frente que no se marca cuando lo toco, el exterior de los ante-pie"): REQ-F10-09 y REQ-F10-12 sin la aclaración de la media serie ni la leyenda de los tonos, que quedan en "Tocá un músculo de la lista para verlo en la imagen." (TST-F10-021 y 026); REQ-F10-16: tocar un músculo pintado porque acompaña a otro (el tibial, el antebrazo) elige a ese otro (TST-F10-036). 0.15.0 (2026-12-12) Pedido de Mauro ("en la imagen del cuerpo que marca cada musculo trabajado al tocarlo debería marcar el musculo en la lista, trayendolo a la vista"; "Y tambien al reves, si toco un nombre en la lista que se ilumine el musculo"): REQ-F10-16, elegir un músculo en la figura o en la lista y verlo marcado en la otra (TST-F10-036 y 037). 0.14.0 (2026-12-12) Pedido de Mauro ("Quiero que en “Evolución”, la lista de musculos trabajados la muestre de a 5, tenga dos iconos de flecha a cada lado y al tocarlas se mueva para su lado, mostrando los siguientes en la tabla"): REQ-F10-15, la lista de músculos de a cinco con una flecha a cada lado y los nombres de la figura (TST-F10-034 y 035); REQ-F10-09 muestra la lista por músculo y TST-F10-017 dice Dorsales en vez de Espalda. 0.13.0 (2026-12-12) Pedido de Mauro ("Saca todos los botones de “ver como tabla” y esa opción en general. Solo ocupa espacio y si lo necesitan pueden hacer la conversión"): REQ-F10-05 deja de ofrecer cada gráfico como tabla; cada gráfico lleva su resumen en texto, que es lo que oye el lector de pantalla (TST-F10-009 reescrito). REQ-F10-09 y REQ-F10-12 dejan de nombrar la vista de tabla (TST-F10-026). 0.12.0 (2026-12-10) Pedido de Mauro en la revisión de pantallas: REQ-F10-03, el gráfico de carga se titula "Peso máximo estimado" en vez de "1RM estimado" (TST-F10-005). 0.11.0 (2026-12-08) Pedido de Mauro ("quiero que ese detalle lo optimices para que quede mas lindo visualmente. Es puro texto plano"): REQ-F10-10 muestra cada sesión en una tarjeta, con las series iguales seguidas juntas y un botón para cerrar el día (TST-F10-033). 0.10.0 (2026-12-08) Pedido de Mauro (tarjeta "Mapa ancho con flechas"; "no me gusta que no ocupe todo el espacio horizontal"): REQ-F10-08 pasa a ser el mapa a todo el ancho con flechas hasta 12 meses atrás, y el período cambia el total y marca sus semanas (TST-F10-015 y 016). OK de Mauro a los supuestos de la 0.9.0, y "las series cortadas que se vean pero que se marque como serie cortada": REQ-F10-14 deja tocar los días con una sesión cortada, marcados con una raya (TST-F10-031 reescrito con su OK), y REQ-F10-10 la muestra con "cortada" (TST-F10-020). 0.9.0 (2026-12-08) Pedido de Mauro ("me gusta mas la de cuadrados, podrias aplicar los botones de semana mes y tres meses a eso y sacar el grafico/tabla que sobra abajo"; "saca el apartado de “ultimas sesiones”. [...] puede aparecer en los cuadrados"): REQ-F10-08 pasa a ser la constancia según el período, sin gráfico de sesiones por semana (TST-F10-015 y 016 reescritos); REQ-F10-10 pasa a ser el detalle de las sesiones de un día, sin lista aparte (TST-F10-019 y 020 reescritos); REQ-F10-11 deja de tener 12 semanas fijas (TST-F10-024 y 025). 0.8.0 (2026-12-08) Pedido de Mauro (tarjeta: "Sí, las dos cosas"): sin "Ir al plan" en Evolución sin sesiones, porque repite la barra (REQ-F10-07 y TST-F10-014). Pedido de Mauro ("no tiene sentido más que marcarlo en la constancia"): REQ-F10-11 marca las semanas en pausa (TST-F10-032). 0.7.0 (2026-12-08) D122: REQ-F10-14, tocar un día del mapa de constancia para ver sus sesiones (TST-F10-030 y 031). 0.6.0 (2026-12-08) Pedido de Mauro (Evolución: "hace desplegables cada uno de los atributos para que ocupe menos espacio"): REQ-F10-13, atributos plegables (TST-F10-028 y 029). 0.5.0 (2026-12-07) Reforma 3 de la propuesta de interfaz: REQ-F10-12, mapa del cuerpo con lo trabajado (TST-F10-026 y 027). 0.4.0 (2026-12-07) Reforma 7 de la propuesta de interfaz (Mauro: "seguí haciendo y mergeando cosas sin parar"): REQ-F10-11, constancia de un vistazo (TST-F10-024 y 025). 0.3.1 (2026-12-07) D80: TST-F10-017 dice "series" en vez de "series hechas". 0.3.0 (2026-12-07) D80 (pedido de Mauro: que el volumen tenga sentido físico): REQ-F10-09 cuenta el grupo secundario a media serie y se llama "series por grupo" (TST-F10-021 a 023). 0.2.0 (2026-12-03) D66: Evolución con período y resumen (REQ-F10-07), sesiones por semana (REQ-F10-08), series hechas por grupo muscular (REQ-F10-09) e historial reciente (REQ-F10-10), TST-F10-013 a 020. 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que entrena hace meses, quiero ver cómo cambiaron mis atributos, mis cargas y mi constancia.
- Como persona que repite el test cada mes, quiero ver mes a mes mi movilidad global y por zona.

## Requisitos

### REQ-F10-01 · Evolución de cada atributo · Should

EL SISTEMA DEBE mostrar un gráfico por atributo con un punto por medida (test o semana, según el atributo), las líneas de los rangos de PAR-21 y el rango de fechas elegido (3 meses, 6 meses, 1 año o todo).

#### TST-F10-001 · feliz
Dado 4 tests de movilidad en 4 meses (45, 50, 55, 61)
Cuando la persona abre la evolución de Movilidad
Entonces ve 4 puntos en orden con sus fechas y las líneas de rango

#### TST-F10-002 · negativo
Dado ningún test de postura
Cuando la persona abre la evolución de Postura
Entonces ve "todavía no hay medidas" con un acceso al chequeo, y no un gráfico vacío

Con más de un test del mismo atributo en un día, el punto y el rango DEBEN ser los del último, los mismos que muestra el personaje (D153).

#### TST-F10-052 · borde
Dado un test de Movilidad alto a la mañana y otro más bajo a la tarde del mismo día
Cuando la persona mira Movilidad en Evolución
Entonces el punto de ese día y el rango son los del de la tarde, como en Mi perfil

### REQ-F10-02 · Historial del test por mes · Should

EL SISTEMA DEBE mostrar el puntaje global de movilidad del último test de cada mes, y al tocar un mes, el detalle por zona de 0 a 100 de ese test (REQ-F3-09) comparado con el mes anterior.

#### TST-F10-003 · feliz
Dado tests en diciembre (61) y enero (64)
Cuando la persona toca enero
Entonces ve cada zona de enero con su diferencia contra diciembre

#### TST-F10-004 · negativo
Dado dos tests en diciembre (58 y 61)
Cuando la persona ve el historial por mes
Entonces diciembre muestra 61 (el último del mes)

### REQ-F10-03 · Carga por ejercicio · Should

EL SISTEMA DEBE mostrar, para cada ejercicio con registros, un gráfico con el 1RM estimado de cada sesión (series de 1 a 10 repeticiones efectivas, reps + RIR, PAR-24 y REQ-F7-06), titulado "Peso máximo estimado" para que se entienda sin conocer la sigla, o, en ejercicios por tiempo o sin carga, el mejor tiempo o las mejores reps, en la unidad elegida (REQ-F1-08).

D143 (REQ-F2-20): un ejercicio que pasó de repeticiones a segundos tiene series de las dos medidas. EL SISTEMA NO DEBE mezclarlas en un mismo gráfico: el gráfico y su resumen usan solo la medida de la serie más nueva del ejercicio (segundos, una vez que hay alguna serie en segundos). `[SUPUESTO D143]` las repeticiones viejas no se muestran en una segunda línea; siguen en el detalle de cada día (REQ-F10-10).

#### TST-F10-005 · feliz
Dado 10 sesiones de sentadilla en lb
Cuando la persona abre su evolución
Entonces ve 10 puntos de "Peso máximo estimado" en lb

#### TST-F10-006 · negativo
Dado un ejercicio solo con series de 12 reps
Cuando la persona abre su evolución
Entonces ve las reps máximas por sesión, con la nota de que el 1RM se estima con hasta 10 reps

#### TST-F10-038 · feliz
Dado una sesión de sentadilla con una serie de 100 kg × 5 con RIR 3
Cuando la persona abre su evolución
Entonces el punto de "Peso máximo estimado" de esa sesión vale 126,66 kg, lo mismo que una serie de 100 kg × 8 al fallo

#### TST-F10-039 · negativo
Dado un ejercicio con carga cuyas series son todas de 10 reps con RIR 2 (12 repeticiones efectivas)
Cuando la persona abre su evolución
Entonces no ve puntos de "Peso máximo estimado": ve las reps máximas por sesión, con la nota de que el 1RM se estima con hasta 10 repeticiones contando las que quedaban en reserva

#### TST-F10-050 · borde
Dado una plancha frontal con 3 sesiones viejas en repeticiones (12, 14 y 15) y 2 nuevas en segundos (30 y 40 s)
Cuando la persona abre su evolución
Entonces el gráfico es de segundos con 2 puntos, 30 y 40 s, y no muestra las repeticiones
Y el resumen dice "De 30 a 40 s en 2 sesiones. Mejor marca: 40 s."
Y con solo las 3 sesiones viejas el gráfico sigue en repeticiones (12, 14 y 15)

### REQ-F10-04 · XP por semana · Should

EL SISTEMA DEBE mostrar la XP de cada semana de las últimas 12 (o del rango elegido), marcando las semanas cumplidas y las de pausa.

#### TST-F10-007 · feliz
Dado 12 semanas con XP
Cuando la persona abre la XP por semana
Entonces ve 12 barras con las semanas cumplidas marcadas

#### TST-F10-008 · negativo
Dado una semana de pausa en el medio
Cuando la persona ve el gráfico
Entonces esa semana dice "pausa" y no aparece como una semana fallida

### REQ-F10-05 · Gráficos accesibles · Should

EL SISTEMA DEBE acompañar cada gráfico con un resumen en texto, con contraste AA, sin depender solo del color, y legible en 360 px sin scroll horizontal de la página. NO DEBE ofrecer una vista de tabla aparte (pedido de Mauro, 2026-12-12: ocupa espacio y quien la necesite puede convertir los datos).

#### TST-F10-009 · feliz
Dado una persona con lector de pantalla
Cuando abre la evolución de Fuerza
Entonces oye el resumen en texto del gráfico, de dónde a dónde fue el puntaje, en cuánto tiempo y el rango
Y no hay un botón para ver el gráfico como tabla

#### TST-F10-010 · negativo
Dado una pantalla de 360 px
Cuando la persona abre el gráfico de 1 año
Entonces la página no tiene scroll horizontal

### REQ-F10-06 · Rápido con mucho historial · Should

EL SISTEMA DEBE abrir cualquier gráfico en menos de 1 s con 1 año de datos (PAR-67), en un celular de gama media y sin conexión.

#### TST-F10-011 · feliz
Dado 200 sesiones y 5.000 series
Cuando la persona abre la carga de sentadilla de 1 año
Entonces el gráfico aparece en menos de 1 s

#### TST-F10-012 · negativo
Dado el mismo historial sin conexión
Cuando abre la XP por semana
Entonces aparece igual, sin errores de red

#### TST-F10-044 · feliz
Dado 1 año de datos (200 sesiones de 20 series) y el Plan y Evolución abiertos
Cuando la persona guarda 10 series seguidas
Entonces cada pantalla muestra lo mismo que si leyera todo el historial de nuevo
Y el historial se lee a lo sumo una vez por serie guardada, no una vez por cada pantalla abierta

#### TST-F10-045 · negativo
Dado el historial ya leído con Evolución abierta
Cuando se guarda algo que el progreso no usa (un ejercicio propio, una confirmación, el aviso de festejo visto)
Entonces el historial no se vuelve a leer
Y cuando después se guarda algo que sí usa, lo que muestra la pantalla ya lo incluye

#### TST-F10-046 · riesgo
Dado el historial ya leído con Evolución abierta
Cuando la persona borra todo o importa un archivo
Entonces no queda nada de lo leído antes: lo que se muestra sale de los datos nuevos

#### TST-F10-047 · riesgo
Dado dos pestañas abiertas con el historial ya leído
Cuando la otra pestaña guarda una serie
Entonces esta pestaña muestra la serie nueva sin recargar

#### TST-F10-048 · feliz
Dado 1 año de datos y el Personaje, los Logros, Evolución y el aviso de festejo abiertos el mismo día
Cuando las pantallas muestran la XP, el nivel, los atributos y los logros
Entonces la XP se calcula una sola vez para todas
Y lo que muestran es igual a calcularlo de cero a cualquier hora de ese día lógico

#### TST-F10-049 · negativo
Dado la XP, el personaje y los logros ya calculados
Cuando cambia el día lógico, se guarda algo que los cambia o el reloj del teléfono quedó atrasado
Entonces se vuelven a calcular y dan lo mismo que calcularlos de cero, sin repetir lo calculado antes

### REQ-F10-07 · Período y resumen de sesiones · Should

EL SISTEMA DEBE ofrecer arriba de Evolución los períodos Semana (la semana en curso), Mes (las últimas 4 semanas) y 3 meses (las últimas 13 semanas), con Mes elegido de entrada, sin un resumen escrito de cuántas sesiones de fuerza hubo (pedido de Mauro, 2026-12-12) ni de cuántas semanas se cumplieron (pedido de Mauro, 2026-12-17, DES-D4-54): la constancia y la tarjeta "Tu semana" ya lo muestran. SI la persona nunca entrenó, ENTONCES EL SISTEMA DEBE decir que todavía no hay sesiones, sin repetir el acceso al plan de la barra de pestañas; SI el período elegido no tiene sesiones, ENTONCES EL SISTEMA DEBE decirlo con otro texto, sin culpa (REQ-F8-04).

#### TST-F10-013 · feliz
Dado 9 sesiones de fuerza completas en las últimas 4 semanas, con 3 semanas cumplidas
Cuando la persona abre Evolución
Entonces ve "Mes" elegido
Y no ve "Sesiones de fuerza" con la cantidad de sesiones ni "Semanas cumplidas 3 de 4"

#### TST-F10-014 · negativo
Dado sesiones solo de hace 2 meses
Cuando la persona elige "Semana"
Entonces ve que no hay sesiones en este período y no un cero en rojo
Y sin ninguna sesión en todo el historial ve "Todavía no entrenaste", sin un "Ir al plan" que repita la barra
Y aun así ve la figura del cuerpo sin pintar y todos los músculos en 0, para ubicarlos

### REQ-F10-08 · Constancia a todo el ancho y según el período · Should

EL SISTEMA DEBE mostrar el mapa de constancia (REQ-F10-11) a todo el ancho de la pantalla, con las semanas que entran con días de 28 px o más (13 si no se puede medir el ancho), empezando con la semana actual a la derecha. CUANDO la persona toca "← Antes" o desliza el mapa hacia la derecha, EL SISTEMA DEBE mostrar las semanas anteriores, y con "Después →" o deslizando hacia la izquierda, volver hacia la actual, con las fechas que se ven escritas entre las flechas. EL SISTEMA NO DEBE dejar ir más de 12 meses atrás (52 semanas contando la actual): ahí "← Antes" queda apagada y dice "Se puede ver hasta 12 meses atrás"; en la semana actual "Después →" queda apagada. El período elegido (REQ-F10-07: Semana, Mes o 3 meses) marca sus semanas con una raya debajo, con su ítem en la leyenda; no achica el mapa ni lleva un total escrito arriba (pedido de Mauro, 2026-12-17, DES-D4-54). NO DEBE haber además un gráfico ni una tabla de sesiones por semana (pedido de Mauro, 2026-12-08).

#### TST-F10-015 · feliz
Dado 9 sesiones de fuerza completas en las últimas 4 semanas y una de hace 6 meses
Cuando la persona abre Evolución
Entonces ve los botones del período arriba de un mapa a todo el ancho que termina en la semana actual, con la raya debajo de las últimas 4 semanas y sin "9 días entrenados en las últimas 4 semanas" escrito
Y al elegir "3 meses" o "Semana" el mapa sigue del mismo tamaño y cambia la raya
Y al tocar "← Antes" ve las semanas anteriores con sus fechas y puede abrir el día de hace 6 meses, y con "Después →" vuelve a hoy
Y no hay un gráfico ni una tabla de sesiones por semana

#### TST-F10-016 · negativo
Dado una semana en pausa y la persona en la semana actual
Cuando toca "← Antes" hasta llegar a 12 meses atrás
Entonces "← Antes" queda apagada y dice "Se puede ver hasta 12 meses atrás", y la primera semana que ve es la de hace 51 semanas
Y en la semana actual "Después →" está apagada
Y la semana en pausa sigue marcada, sin un cero en rojo

### REQ-F10-09 · Series por grupo muscular · Should

EL SISTEMA DEBE mostrar las series del período por músculo, con los nombres de la figura del cuerpo (REQ-F10-12, REQ-F10-15), contando solo las series de trabajo (sin calentamiento ni marcadas para revisión). Cada serie suma 1 al músculo principal de su ejercicio y 0,5 a cada secundario (REQ-F4-21) `[SUPUESTO D80: 0,5; a validar con un profesional]`. Los ejercicios de movilidad o postura suman solo a "Movilidad", sin secundarios. El número se escribe "series", con coma decimal solo si hace falta (7,5), sin aclarar la media serie (pedido de Mauro, 2026-12-12). NO DEBE sumar kilos ni repeticiones, ni llamarlas "efectivas" ni dar una cantidad recomendada: no hay un objetivo de series ni una indicación de entrenamiento.

D143 (REQ-F2-20): las series de un ejercicio que cambió de medida cuentan en las dos medidas, cada una validada en la suya (una serie en repeticiones con sus repeticiones y una en segundos con sus segundos), porque una serie es una serie.

Base física (D80): en la literatura de hipertrofia el volumen se cuenta como series de trabajo por grupo muscular, normalmente por semana; los músculos que acompañan como secundarios reciben un estímulo parcial y una convención usada es contarlos como media serie. No se suman kilos por repeticiones entre ejercicios distintos porque no son comparables entre músculos ni entre máquinas. La app no mide la cercanía al fallo, por eso no dice "series efectivas". Referencias a revisar: Schoenfeld, Ogborn y Krieger (2017), relación dosis-respuesta entre series semanales y masa muscular; estudios que comparan el conteo directo con el fraccionado.

#### TST-F10-017 · feliz
Dado 6 series de press de banca y 4 de remo con mancuerna en el mes
Cuando la persona abre Evolución
Entonces ve Pecho con 6 series y Dorsales con 4

#### TST-F10-018 · negativo
Dado 2 series de calentamiento y 1 marcada para revisión de press de banca
Cuando la persona ve las series por grupo
Entonces esas 3 no suman a Pecho
Y sin series en el período el bloque dice que todavía no hay series, y muestra la figura sin pintar y todos los músculos en 0

#### TST-F10-021 · feliz
Dado 6 series de press de banca (principal Pecho, secundarios Hombros y Tríceps) en el mes
Cuando la persona abre Evolución
Entonces ve Pecho con 6 series y Hombros y Tríceps con 3 series cada uno
Y no ve una aclaración sobre la media serie

#### TST-F10-022 · negativo
Dado 4 series de calentamiento y 2 marcadas para revisión de un ejercicio con grupo secundario
Cuando la persona ve las series por grupo
Entonces ni el principal ni el secundario suman por esas series
Y un ejercicio de movilidad suma solo a Movilidad

#### TST-F10-023 · negativo
Dado cualquier período con series
Cuando la persona lee el bloque
Entonces no ve kilos por repeticiones, la palabra "efectivas" ni una cantidad recomendada

#### TST-F10-051 · borde
Dado la misma plancha con 3 series en repeticiones y 2 en segundos en el período
Cuando la persona ve las series por grupo
Entonces la plancha suma 5 series, lo mismo que si las 5 fueran en repeticiones
Y una serie en segundos fuera de rango (601 s) no suma

### REQ-F10-10 · Detalle de las sesiones de un día · Should

EL SISTEMA DEBE mostrar las sesiones de un día al tocarlo en el mapa de constancia (REQ-F10-14), cada una en una tarjeta con una etiqueta del tipo, el nombre del día de la rutina (o fuerza, movilidad o postura), "cortada" si quedó incompleta, la duración en minutos ("se cerró sola" si se cerró sola), la cantidad de ejercicios y, por ejercicio, cuántas series hizo y las series hechas (reps × carga o segundos), sin las de calentamiento, con las iguales seguidas juntas ("4 series · 8 × 62,5 kg") y en el orden en que se hicieron. El día abierto tiene un botón "✕" para cerrarlo. NO DEBE haber además una lista aparte de últimas sesiones (pedido de Mauro, 2026-12-08).

#### TST-F10-019 · feliz
Dado una sesión completa de "Empuje" de 60 minutos con una serie de calentamiento y dos de 8 × 60 kg de press de banca
Cuando la persona toca ese día en el mapa de constancia
Entonces ve "Empuje · 60 min · 1 ejercicio" y "8 × 60 kg · 8 × 60 kg", sin la serie de calentamiento
Y no hay un bloque "Últimas sesiones"

#### TST-F10-020 · negativo
Dado una sesión que se cerró sola y otra en curso el mismo día
Cuando la persona toca ese día en el mapa de constancia
Entonces ve la que se cerró sola con "cortada" y "se cerró sola", sin minutos, y no ve la que está en curso
Y no hay una lista aparte de sesiones
Y las series de trabajo de la cortada cuentan en las series por grupo

#### TST-F10-033 · feliz
Dado una sesión de fuerza del día "Piernas" de 50 minutos con un ejercicio y las series 8 × 60 kg, 8 × 60 kg y 6 × 60 kg
Cuando la persona toca ese día en el mapa de constancia
Entonces ve una tarjeta con la etiqueta "Fuerza", el título "Piernas", "50 min", 1 ejercicio, "3 series", "2 series · 8 × 60 kg" y "6 × 60 kg" aparte
Y al tocar "✕" el día se cierra

### REQ-F10-11 · Constancia de un vistazo · Should

MIENTRAS la persona tiene al menos una sesión completa, EL SISTEMA DEBE mostrar arriba de Evolución, debajo de los botones del período, un mapa de semanas (REQ-F10-08), con un cuadrado por día: el día con una sesión de fuerza completa se pinta de un color, el día con solo una sesión de movilidad o de postura completa de otro más oscuro o más claro, y el día sin sesión queda vacío; hoy lleva un borde y los días que todavía no llegaron no se pintan. Arriba del mapa no va un total escrito de días entrenados (pedido de Mauro, 2026-12-17, DES-D4-54). El mapa tiene una leyenda en texto y una descripción para el lector de pantalla con los días entrenados de cada semana, y no depende solo del color (REQ-F10-05). `[SUPUESTO: sin frases que comparen con la semana anterior, para no sumar mensajes que puedan leerse como reproche; lo confirma Mauro al verlo.]` LAS semanas que cayeron dentro de una pausa declarada DEBEN quedar marcadas en el mapa, con su ítem en la leyenda y "(en pausa)" en la descripción para el lector de pantalla, para seguirlas en el tiempo (pedido de Mauro, 2026-12-08).

#### TST-F10-024 · feliz
Dado 3 sesiones de fuerza completas esta semana (lunes, miércoles y viernes), una de movilidad completa el martes de la semana pasada, y hoy viernes
Cuando la persona abre Evolución con "3 meses" elegido y el mapa muestra 13 semanas
Entonces ve un mapa de 13 columnas por 7 filas con esos 4 días pintados, el de movilidad con otro color, y hoy con un borde
Y arriba del mapa no dice "4 días entrenados en las últimas 13 semanas"
Y el lector de pantalla oye cuántos días de fuerza y de movilidad tuvo cada semana con sesiones

#### TST-F10-025 · negativo
Dado una sesión abandonada, una sesión de hace 14 semanas y dos sesiones completas el mismo día
Cuando la persona abre Evolución con "3 meses" elegido
Entonces la abandonada y la de hace 14 semanas no se pintan, y el día con dos sesiones cuenta como 1 día entrenado
Y el sábado y el domingo de esta semana, que todavía no llegaron, no se pintan ni cuentan

#### TST-F10-032 · feliz
Dado una pausa declarada en la semana del 16 de noviembre
Cuando la persona abre Evolución
Entonces la columna de esa semana queda marcada en el mapa de constancia y la leyenda dice "semana en pausa"
Y el lector de pantalla lee "Semana del 16 nov (en pausa)"
Y sin pausas no hay ninguna semana marcada

### REQ-F10-12 · Mapa del cuerpo con lo trabajado · Should

EL SISTEMA DEBE mostrar siempre, en el bloque de series por grupo, también sin series en el período (pedido de Mauro, 2026-12-12), una figura del cuerpo de frente y de espaldas con cada grupo pintado según sus series del período (REQ-F10-09): el grupo con más series lleva el tono más intenso, los demás un tono proporcional en tres pasos, y el grupo sin series queda sin pintar. La figura acompaña a las barras, que siguen mostrando los números; tiene una descripción en texto con las series de cada grupo pintado, y no depende solo del color (REQ-F10-05). Junto a la figura, el único texto es "Tocá un músculo de la lista para verlo en la imagen.", sin leyenda de los tonos (pedido de Mauro, 2026-12-12). "Movilidad" y los ejercicios propios no se pintan en la figura. El tibial es un músculo propio (pedido de Mauro, 2026-12-12): se pinta y tiene su fila en la lista solo con sus ejercicios, y no se pinta con la pantorrilla. El hombro posterior también es un músculo propio (pedido de Mauro, 2026-12-12): se pinta y tiene su fila con los ejercicios que lo trabajan (face pull, pájaros), y el press de hombros no lo pinta. La espalda alta son cuatro músculos propios (pedidos de Mauro, 2026-12-12): el trapecio superior, del cuello a los hombros, con los encogimientos, y que acompaña a los press de hombros, las elevaciones laterales y el peso muerto; el trapecio medio, entre los omóplatos, con las aperturas invertidas y los remos con codos abiertos; los romboides, junto a la columna, con las retracciones escapulares; y el infraespinoso y los redondos, sobre el omóplato, con las rotaciones externas. El hombro también son tres músculos propios: el anterior, con los press; el lateral, con las elevaciones laterales; y el posterior. Cada uno se marca por separado y tiene al menos 4 ejercicios de fuerza que lo trabajan como principal. El flexor de cadera, junto a la ingle, también es un músculo propio (pedido de Mauro, 2026-12-12): se pinta y tiene su fila con las elevaciones de rodilla, y la elevación de rodillas colgado lo acompaña; sus estiramientos, como toda movilidad, no lo pintan. La figura no dibuja ningún músculo que nunca se pinte. NO DEBE decir qué grupo conviene entrenar, cuál está descansado o recuperado, ni cuántas series faltan: pinta lo hecho, sin recomendación. `[SUPUESTO: tres pasos de tono relativos al grupo con más series del período, y pintar lo hecho y no la recuperación, para no dar una indicación de entrenamiento; lo confirma Mauro al verlo.]`

#### TST-F10-026 · feliz
Dado 6 series de press de banca (principal Pecho, secundarios Hombros y Tríceps) en el mes
Cuando la persona abre Evolución
Entonces ve la figura del cuerpo con Pecho en el tono más intenso, Hombros y Tríceps en un tono intermedio y el resto sin pintar
Y el lector de pantalla oye "Pecho 6 series, Hombros 3 series (Hombros anteriores 3), Tríceps 3 series"
Y las barras siguen estando, y la figura no lleva la leyenda de los tonos

#### TST-F10-027 · negativo
Dado un período con series solo de movilidad o de un ejercicio propio
Cuando la persona abre Evolución
Entonces ve la figura del cuerpo sin pintar y las barras
Y con series en el cuerpo, la figura no dice qué entrenar, ni "descansado", "recuperado" o "te falta"

### REQ-F10-13 · Atributos plegables · Should

EL SISTEMA DEBE mostrar cada atributo de la vista "Atributos" de Evolución como un panel plegable, uno debajo del otro: el encabezado dice el nombre del atributo y, en texto, el último puntaje con su rango en el período elegido o "sin medidas"; al tocarlo se abre y muestra el gráfico de REQ-F10-01 o el mensaje de qué hace falta, y al tocarlo otra vez se cierra. Abrir un atributo NO DEBE abrir ni cerrar los otros; abrir o cerrar es solo de la pantalla y no cambia ningún dato. El encabezado tiene 44 px o más de alto y le dice al lector de pantalla si está abierto o cerrado (REQ-F10-05). `[SUPUESTO: todos arrancan cerrados al entrar a Evolución y no se recuerda cuáles estaban abiertos; lo confirma Mauro al verlo.]`

#### TST-F10-028 · feliz
Dado 2 tests de movilidad en el período, el último con 61 puntos
Cuando la persona abre Evolución
Entonces ve los 5 atributos cerrados, sin gráfico, y el encabezado de Movilidad dice "61" y su rango
Y al tocar Movilidad ve su gráfico con 2 puntos
Y al tocarlo otra vez se cierra

#### TST-F10-029 · negativo
Dado que no hay ninguna medida
Cuando la persona abre Fuerza
Entonces el encabezado dice "sin medidas" y el panel muestra el acceso a las marcas de fuerza
Y los otros 4 atributos siguen cerrados

### REQ-F10-14 · Ver un día de la constancia · Could

EL SISTEMA DEBE dejar tocar cada día del mapa de constancia (REQ-F10-11) que tiene al menos una sesión completa o cortada (incompleta) y, al tocarlo, mostrar debajo del mapa las sesiones completas y cortadas de ese día con su detalle (REQ-F10-10): nombre del día de la rutina, duración y los ejercicios con sus series hechas. Tocar otro día cambia el detalle y tocar el mismo lo cierra. Un día con una sesión cortada lleva una raya en diagonal, con su ítem "sesión cortada" en la leyenda, pero no cuenta como día entrenado ni se pinta si no tiene una completa (pedido de Mauro, 2026-12-08). Los días sin sesiones completas ni cortadas y los que todavía no llegaron NO DEBEN poder tocarse. Cada día que se puede tocar mide 24 px o más de lado, y le dice al lector de pantalla la fecha, cuántas sesiones tiene, cuántas cortadas y si está abierto (REQ-F10-05). Abrir o cerrar un día es solo de la pantalla y no cambia ningún dato. `[SUPUESTO: el detalle no muestra XP por sesión, para respetar D60.]`

#### TST-F10-030 · feliz
Dado una sesión de fuerza completa el lunes y una de movilidad completa el martes de esta semana
Cuando la persona toca el lunes en el mapa de constancia
Entonces ve debajo la sesión del lunes con sus ejercicios y sus series
Y al tocar el martes ve la sesión de movilidad
Y al tocar el martes otra vez el detalle se cierra

#### TST-F10-031 · negativo
Dado un día sin sesiones, un día que todavía no llegó y un día con solo una sesión cortada
Cuando la persona los toca
Entonces los dos primeros no abren nada ni se anuncian como botones
Y el día de la sesión cortada no se pinta ni cuenta como día entrenado, lleva la raya en diagonal y al tocarlo muestra la sesión con "cortada"

### REQ-F10-15 · Lista de músculos de a cinco · Could

EL SISTEMA DEBE mostrar la lista de series por músculo (REQ-F10-09) de a cinco músculos, de mayor a menor, con una flecha a cada lado: la de la derecha pasa a los cinco siguientes y la de la izquierda a los cinco anteriores (pedido de Mauro, 2026-12-12). Cada flecha está apagada en su punta, mide 44 px o más y le dice al lector de pantalla qué hace ("Músculos anteriores", "Músculos siguientes"); debajo se lee qué parte de la lista se ve ("1 a 5 de 8"). Con cinco músculos o menos no hay flechas. Los nombres son los de las zonas de la figura (Dorsales, Trapecio medio, Abdominales…), y lo que no tiene zona (movilidad, ejercicios propios) va después con el nombre de su grupo, así ninguna serie queda afuera. La lista tiene siempre todos los músculos de la figura: los que no tienen series en el período van al final, con 0 series y sin barra, en el orden de la figura, así se puede ver el nombre de cualquier músculo y ubicarlo (pedido de Mauro, 2026-12-12). La barra de cada músculo se mide contra el que más series tiene en el período. Al pasar de página la lista entra desde el lado de la flecha; con movimiento reducido cambia quieta. Cambiar de período vuelve a la primera página. Pasar de página es solo de la pantalla y no cambia ningún dato.

#### TST-F10-034 · feliz
Dado 6 series de press de banca y 4 de remo con mancuerna en el mes (7 músculos con series)
Cuando la persona abre Evolución
Entonces ve Pecho, Dorsales, Hombros anteriores, Tríceps y Trapecio medio, con "1 a 5 de 23" y la flecha de la izquierda apagada
Y al tocar la flecha de la derecha ve Romboides con su barra a un tercio y Bíceps, y después los músculos sin series en 0
Y en la última página la flecha de la derecha queda apagada, y con la de la izquierda vuelve a ver Pecho primero

#### TST-F10-035 · negativo
Dado 6 series de press de banca y 2 de una movilidad en el mes
Cuando la persona abre Evolución
Entonces ve Pecho, Hombros anteriores, Tríceps y Movilidad, en ese orden, y después los músculos sin series en 0
Y Pecho, Hombros anteriores y Tríceps son nombres de zonas de la figura

### REQ-F10-16 · Músculo elegido en la figura y en la lista · Could

EL SISTEMA DEBE dejar elegir cualquier músculo, tenga o no series en el período, tocándolo en la figura del cuerpo (REQ-F10-12) o en la lista de músculos (REQ-F10-15), y marcarlo en las dos (pedido de Mauro, 2026-12-12). Al tocarlo en la figura, la lista pasa a la página de ese músculo, lo trae a la vista y lo marca. Al tocarlo en la lista, el músculo se ilumina en la figura (en las dos vistas si aparece en las dos) y los demás bajan. Tocar un músculo lo elige a él, aunque no tenga series, para ver su nombre y ubicarlo (pedido de Mauro, 2026-12-12); al elegir un músculo, el que se pinta solo porque lo acompaña (el antebrazo al bíceps, los aductores a los glúteos, el serrato a los dorsales) se ilumina con él. Tocar el elegido otra vez lo suelta, y cambiar de período también. Las filas sin zona (movilidad, ejercicios propios) NO DEBEN poder elegirse. Cada fila que se puede elegir es un botón de 44 px o más que le dice al lector de pantalla si está elegido; con el teclado se elige desde la lista. Elegir es solo de la pantalla y no cambia ningún dato.

#### TST-F10-036 · feliz
Dado 6 series de press de banca y 4 de remo con mancuerna en el mes
Cuando la persona toca el bíceps en la figura
Entonces la lista pasa a la segunda página y Bíceps queda marcado, y el bíceps se ilumina en la figura con el antebrazo, que lo acompaña
Y al tocarlo otra vez se suelta
Y tocar el cuádriceps, sin series, lo marca en la lista con 0 series y lo ilumina
Y con series de elevación de talones el tibial queda sin color y tocarlo igual lo marca con 0 series; con series de elevación de puntas, el tibial tiene su fila y tocarlo marca Tibial
Y con series de elevación de rodillas colgado el flexor de cadera se pinta como acompañante; con series de elevación de rodilla con banda tiene su fila y tocarlo marca Flexores de cadera

#### TST-F10-037 · negativo
Dado 6 series de press de banca y 2 de una movilidad en el mes
Cuando la persona toca Hombros anteriores en la lista
Entonces se ilumina el deltoides anterior de la figura de frente y ningún otro músculo
Y Movilidad no se puede tocar y cambiar de período suelta el elegido

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Ver la carga estancada empuja a forzarla. | Los topes de F6 siguen; el gráfico no propone cargas. |
| Desmotiva | Un gráfico vacío o una caída sin contexto. | Mensajes sin culpa (REQ-F8-04) y semanas de pausa marcadas. |
| Filtra datos | Capturas de pantalla compartidas por la persona. | Fuera del control de la app; nada sale solo (P2). |

## Casos de uso indebido

- No aplica más allá de F5 y F7: los gráficos solo muestran datos registrados.

## Fuera de alcance de F10

- Compartir gráficos o imágenes desde la app.
- Comparar con otras personas.
- Predicciones de progreso.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí, en parte | Sin conexión: TST-F10-012. Los gráficos solo leen. |
| Tiempo | Sí | Último test del mes: TST-F10-004. Semanas de pausa: TST-F10-008. |
| Reglas | Sí | 1RM hasta 10 reps: TST-F10-006. |
| Seguridad física | No | Solo muestra datos. |
| UI | Sí | REQ-F10-05. |
| Rendimiento | Sí | REQ-F10-06. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: 1 s, 12 semanas, 360 px, AA.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.5.0.
