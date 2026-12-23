---
version: 0.60.0
---

# F2 · Biblioteca de ejercicios (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.3.1).** Deriva de `specs/01-alcance.md` 0.4.0 (F2, PAR-31, PAR-38, PAR-43, D9, D11). La lista de ejercicios de abajo es la propuesta para D14.

Changelog: 0.60.0 (2026-12-23) EJ-258 a EJ-265 nuevos, para entrenar sin equipo (D164; TST-F2-101 nuevo; cuentas de TST-F2-055, 062 y 073). 0.59.0 (2026-12-23) REQ-F2-18: los 257 ejercicios tienen ilustración nueva (TST-F2-055, TST-F2-062, TASK-D4-88). 0.58.0 (2026-12-23) D156: REQ-F2-01, topes del rack también en la sentadilla frontal y los buenos días, y músculos corregidos en 7 fichas (TST-F2-099); REQ-F2-03, qué press reemplaza a uno de hombros (TST-F2-100). 0.57.1 (2026-12-23) D156: EJ-017 pasa a nivel principiante (TASK-F4-35). 0.57.0 (2026-12-23) D156: EJ-256 y EJ-257 nuevos (257 ejercicios); REQ-F2-02, las dominadas asistidas piden la banda (TST-F2-097); REQ-F2-03, variante más fácil y más difícil (TST-F2-098). 0.56.0 (2026-12-23) D156: REQ-F2-06, con barra el salto sale de los discos más chicos de Preferencias (TST-F2-096). 0.55.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F2-10, el dibujo del rezo de dorsal muestra la versión en el piso (TST-F2-095). 0.54.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F2-02, sin banco en casa no se proponen los ejercicios que lo piden (TST-F2-094). 0.53.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F2-20, el acondicionamiento en máquina va en minutos y los paseos en pasos, y cada ejercicio arranca con el rango de su unidad (TST-F2-091 y 092; TST-F2-072, 073 y 076 al día); REQ-F2-01, los topes del rack en la sentadilla y los presses acostados con barra (TST-F2-093). 0.52.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F2-18, una ilustración rehecha llega a quien ya había descargado el paquete (TST-F2-090); antes seguía viendo la vieja para siempre. 0.51.0 (2026-12-22) D154 (Mauro, 2026-12-22: "Hace todo", "Empezá por el dolor"): REQ-F2-03, con dolor la alternativa no es más exigente que el ejercicio (TST-F2-088); las etiquetas siguen a PAR-43 y suman las que faltaban (EJ-242 cadera, EJ-034 hombro, EJ-189, EJ-190 y EJ-191 codo y muñeca, TST-F2-089); el peso muerto sumo sale de la lista de los que no entran, porque EJ-242 está en la biblioteca. 0.50.0 (2026-12-19) REQ-F2-18 y TST-F2-055 (Mauro, 2026-12-19: "Busca la manera de que la imagen que falta salga bien"): EJ-169 tiene su ilustración nueva, hecha en Gemini con un boceto de la pose como referencia; el paquete pasa a 241 y ningún ejercicio queda con el dibujo de contorno. Sin cambios de PAR ni de textos de salud. 0.49.0 (2026-12-19) REQ-F2-18 y TST-F2-055 (Mauro, 2026-12-17: "Hay varios ejercicios que me siguen apareciendo la imagen que generaste en vez de las generadas por nano banana"): el paquete de descarga pasa de 185 a 240 ilustraciones con las de EJ-168 a EJ-223 (55 generadas en Gemini y revisadas contra su ficha); queda solo EJ-169 con su dibujo de contorno, porque el generador no dibuja el apoyo en los talones. Sin cambios de PAR ni de textos de salud. 0.48.0 (2026-12-17) REQ-F2-21 (Mauro, 2026-12-17: "Dale la misma estetica a todas las demás pantallas que faltan de la parte de biblioteca igual que le diste a “los tests” y la otra"): en "Patrones de movimiento" cada patrón es un subtítulo con su explicación y sus ejemplos, como los términos de "Palabras de la app" y "Los tests", en lugar de una sección por patrón (TST-F2-082 y TST-F2-083 al día). 0.47.0 (2026-12-17) REQ-F2-18 y TST-F2-055 (pedido de Mauro: "subilas", con las 32 imágenes de EJ-224 a EJ-255 que generó y aprobó): el paquete de descarga pasa de 153 a 185 ilustraciones y quedan 56 ejercicios con su dibujo de contorno (EJ-168 a EJ-223); se cumple el supuesto de que al llegar pasan al paquete. Sin cambios de PAR ni de textos de salud. 0.46.0 (2026-12-17) REQ-F2-19 (Mauro, 2026-12-16, ante "¿Saco la píldora Equipo de cada tarjeta de la guía de máquinas?": "Sacarla" y "Pero optimizalo vidualmente no pongas un te to basico"): las tarjetas de la guía de máquinas ya no repiten el filtro Equipo; van en tres grupos (Máquinas, Poleas y Barras) y cada grupo lo muestra una sola vez en su encabezado, junto al título (TST-F2-065 y TST-F2-069 al día). 0.45.1 (2026-12-16) D150, decisión de Mauro sobre el lote 11 (#279): TST-F2-022 dice que lo cubren TST-F2-033 y TST-F2-057, y TASK-D4-09 se cierra sin test propio. Sin cambios de código. 0.45.0 (2026-12-16) D142, decisión de Mauro ("Hasta 3"): REQ-F2-21, "Cómo sube la carga" dice que en los ejercicios por segundos el tope sube 5 s si ninguna serie de ese ejercicio tuvo dolor de más de 3 ni punzante (un dolor leve de 1 a 3 no lo frena); TST-F2-084 lo controla con el número de la regla. Texto de salud: borrador para la revisión profesional (PAR-45) (TASK-D3-23). 0.44.1 (2026-12-16) D143, decisión de Mauro ("20 a 45 s"): en REQ-F2-20, el rango por defecto de las planchas por segundos (20 a 45 s) deja de ser supuesto. Sin cambios de código ni de PAR. 0.44.0 (2026-12-16) Decisión de Mauro sobre el issue #283 ("Sumalo así"): REQ-F2-21, "Dolor y cuándo parar" también dice que pare con hormigueo o adormecimiento que baja por un brazo o una pierna, o que no se va al descansar, diferenciado del ardor del músculo cansado y de la mano que se duerme por el agarre; las fichas de fuerza siguen con su texto de "Cuándo parar" (TST-F2-087). Es texto de salud: borrador para la revisión profesional de PAR-45. 0.43.0 (2026-12-16) REQ-F2-21: el último paso del recorrido de bienvenida (REQ-F1-23) ofrece "Ver Primeros pasos", que lo cierra como "Listo" y abre el apartado (Mauro: "Okey a todo"); TST-F2-086 nuevo. 0.42.1 (2026-12-16) Revisión del PR #281: REQ-F2-21 nombra "salto de peso" y "peso más liviano" como en la ficha, el modo prudente es PAR-47 y suma D108 y D138; "Patrones de movimiento" también va como borrador de PAR-45 porque explica técnica; TST-F2-084 dice los topes como son (hasta 5 % por sesión, hasta 10 % con todas las series en 15, aviso solo al escribir a mano). 0.42.0 (2026-12-16) Pedido de Mauro ("En el libro de biblioteca, ademas de las maquinas podriamos hacer otros apartados para ayudar a los principiantes no?"; eligió "Los 6" e "Índice en el libro"): REQ-F2-21 nuevo, la guía para empezar con un índice (Máquinas y 6 apartados: palabras de la app, patrones de movimiento, primeros pasos, dolor y cuándo parar, cómo sube la carga y los tests), TST-F2-080 a 085; REQ-F2-19, el libro abre ese índice y la guía de máquinas es su primera fila (TST-F2-065 con el paso por el índice y dos "Volver"). `[SUPUESTO]` los textos, borrador para la revisión profesional de PAR-45 en primeros pasos, dolor y carga. 0.41.0 (2026-12-16) Hallazgo A3 de la auditoría de pantallas: REQ-F2-07, el ejercicio propio pide el "Salto de peso" en kg solo si lleva carga externa (por repeticiones y con un equipo que no es peso corporal); por segundos o con peso corporal no se muestra ni se pide, y su ficha no habla de kg (TST-F2-078 y 079). `[SUPUESTO]` se guarda el salto escrito si es válido o, si no, 2,5 kg, un dato que las reglas de carga no usan en esos ejercicios; los kg no pasan a libras con la unidad de Preferencias (eso cambiaría cómo se guarda y se calcula la carga, y queda para Mauro). 0.40.0 (2026-12-16) D143, revisión del PR #248: REQ-F2-20, duplicar o empezar una rutina (y cualquier otro camino que cree una versión de rutina) conserva las unidades del catálogo: la copia de una rutina guardada después del cambio no se lee como de antes (la Copenhague de 10 a 15 s no pasa a 20 a 45 s), y la de una rutina de antes sale con la plancha en el rango por defecto en segundos. TST-F2-077 nuevo. 0.39.0 (2026-12-16) D143, pedido de Mauro (las planchas de la biblioteca se miden por segundos de acá en adelante, las series viejas quedan como están, sin migrar): REQ-F2-20 nuevo, la plancha frontal (EJ-058), la plancha lateral (EJ-059) y la plancha de Copenhague con rodilla apoyada (EJ-195) pasan a progresar por segundos (TST-F2-072 a 076). `[SUPUESTO, lo decide Mauro]` rango por defecto de 20 a 45 s, el de la clase C de las plantillas (REQ-F4). `[SUPUESTO D143]` los sostenes de movilidad y postura (colgarse de la barra, sentadilla profunda sostenida, postura contra la pared) no cambian, porque ya se cronometran en su lista de la sesión de movilidad; los ejercicios de core que no son un sostén quieto (dead bug, bird dog, pallof press, leñador) siguen por repeticiones. 0.38.0 (2026-12-12) Pedido de Mauro ("Hay que agregar que si se toca una imagen de la biblioteca de ejercicios abra la pantalla del ejercicio al igual que cuando tocamos el nombre"): REQ-F2-11, tocar la imagen de una tarjeta de la Biblioteca abre la ficha igual que el nombre, sin sumar un segundo enlace para el teclado ni para el lector de pantalla (TST-F2-070 y 071). `[SUPUESTO]` el creador de rutinas queda igual: su lista no muestra imágenes y tocar el nombre despliega la ilustración sin salir del creador (REQ-F4-34). 0.37.0 (2026-12-12) Pedido de Mauro ("Revisa que maquinas que hay en la biblioteca no se usan en los ejercicios, asi agregamos algunos. Además, revisá que ejercicios comunes no tenemos hoy en día"; ante las dos listas, eligió "Todos"): EJ-224 a EJ-255, 32 ejercicios de fuerza comunes que faltaban, para pecho (aperturas en máquina y con mancuernas, press banca en Smith, press inclinado en máquina y con barra, press declinado con barra), espalda (pullover con mancuerna, remo en T con barra, dominadas con agarre supino), piernas y cadera (hip thrust en Smith, prensa a una pierna, elevación de talones en la prensa, peso muerto rumano y sumo con barra), hombros y trapecio (elevaciones frontales, press Arnold, encogimientos con barra hexagonal), bíceps (curl y curl predicador con barra Z, curl concentrado, curl inclinado), tríceps (press francés con barra Z, extensión en polea con barra, press banca con agarre cerrado, patada con mancuerna, fondos en banco, fondos asistidos en máquina) y core (crunch abdominal, crunch en polea de rodillas, rueda abdominal, elevación de piernas acostado y elevación de rodillas en paralelas). La lista pasa a 255 (171 de fuerza). La barra Z tiene sus primeros ejercicios, y la prensa, la máquina Smith, la máquina de aperturas, la de press de pecho, la de dominadas asistidas, las paralelas y la torre de poleas de la guía (REQ-F2-19) suman los suyos. `[SUPUESTO]` textos de las fichas; las zonas de carga alta y sus alternativas son las del ejercicio más parecido de la lista (PAR-43); los de barra Z llevan el equipo "Barra", como el resto de las barras; los fondos asistidos y la elevación de rodillas en paralelas progresan por repeticiones; la rueda abdominal y los fondos en banco cuentan como peso corporal y se ofrecen también en casa (REQ-F2-02); las aperturas con mancuernas, las elevaciones frontales, el press Arnold y el curl inclinado usan dos mancuernas (REQ-F5-22); los encogimientos con barra hexagonal se dibujan quietos y los 32 se dibujan con el contorno hasta tener su ilustración nueva (REQ-F2-18). Entran en la revisión profesional de PAR-45. 0.36.0 (2026-12-12) Pedido de Mauro ("Lo que hicimos anda bien, solo hay dos musculos que estan en gris"; ante "¿Qué hacemos con el flexor de cadera?", eligió "Sumarle 4 de fuerza"): EJ-220 a EJ-223, cuatro elevaciones de rodilla para el flexor de cadera (de pie con banda, en polea baja con tobillera, boca arriba con banda en los pies y sentado con mancuerna), de fuerza y en el patrón core; EJ-221 va en la torre de poleas de la guía. La lista pasa a 223. 0.35.0 (2026-12-12) Pedido de Mauro ("El trapecio  superior no se marca. Ademas, el trapecio y el romboide deben estar separados y deben marcarse cada uno por separado. Igual que los deltoides"; "Y el musculo de abajo del cuello tampoco se marca"): EJ-214 y EJ-215, dos elevaciones laterales (con banda y acostado de costado), y EJ-216 a EJ-219, cuatro retracciones escapulares (polea baja, máquina de remo con apoyo en el pecho, colgado de la máquina Smith y boca abajo en banco inclinado), para que el deltoides lateral y los romboides tengan cuatro ejercicios de fuerza propios cada uno; quedan pendientes de ilustración nueva (TST-F2-055). 0.34.0 (2026-12-12) Pedido de Mauro ("Agrega como ejercicios pallof press y leñador. Y agrega los distintos tipos de barra y como diferenciar el peso en la imagen"): EJ-212 "Pallof press en polea" y EJ-213 "Leñador en polea", de fuerza, en el patrón core y en la torre de poleas de la guía; EJ-062 y EJ-077, que ya decían "con banda o polea" pero eran de banda y se dibujan con banda, pasan a llamarse "Pallof press con banda" y "Leñador con banda". La lista pasa a 213 (129 de fuerza). REQ-F2-19 suma los tipos de barra a la guía, debajo de las máquinas, con cuánto pesa cada una y cómo reconocerla (TST-F2-069). `[SUPUESTO]` textos de las fichas; los 6 tipos de barra (olímpica, olímpica de mujeres, hexagonal, Z, recta corta y de peso fijo), sus pesos usuales (los de las olímpicas son los de la norma de halterofilia; los demás varían según la marca) y cómo reconocerlas; el peso va escrito en la tarjeta y la imagen muestra lo que distingue a cada barra; los 2 ejercicios se dibujan con el contorno hasta tener su ilustración nueva (REQ-F2-18). Entran en la revisión profesional de PAR-45. 0.33.0 (2026-12-12) Pedido de Mauro (sobre mostrar con su nombre los dos músculos que la figura juntaba como espalda alta: "Separar y sumar 4"): EJ-208 a EJ-211, cuatro rotaciones externas de hombro (dos en polea y dos con mancuerna) con el infraespinoso y los redondos como músculo principal ("infraespinoso y redondos", grupo Espalda); quedan pendientes de ilustración nueva (TST-F2-055) y entran en la revisión profesional de PAR-45. 0.32.0 (2026-12-12) Pedido de Mauro (sobre separar el hombro posterior, que tenía 3 ejercicios propios: "Separarlo y sumar uno"): EJ-207, pájaros con mancuernas acostado en banco inclinado, el cuarto ejercicio de fuerza con el hombro posterior como principal; queda pendiente de ilustración nueva (TST-F2-055) y entra en la revisión profesional de PAR-45. 0.31.0 (2026-12-12) Pedido de Mauro, sobre las 9 máquinas que le faltaban a la guía (REQ-F2-19): "Okey. Mergealo y despues agrega esas 9 con ejercicios para cada una". 9 ejercicios de fuerza (EJ-198 a EJ-206), uno por máquina: sentadilla en máquina Smith, sentadilla hack en máquina, patada de glúteo en máquina, remo en máquina con apoyo en el pecho, dominadas asistidas en máquina, caminata en cinta con inclinación, elíptico, remo ergómetro y escaladora. La lista pasa a 206 (122 de fuerza) y la guía a 25 máquinas. `[SUPUESTO]` textos de las fichas; los nombres de las máquinas y sus otros nombres; la sentadilla en Smith lleva las mismas zonas de carga alta y alternativas que la sentadilla trasera con barra (PAR-43) y la hack, carga alta en la rodilla con las alternativas de la rodilla de la sentadilla; las dos sentadillas son de nivel intermedio; las dominadas asistidas progresan por repeticiones (en la máquina más peso es más ayuda); la cinta, el elíptico, el remo ergómetro y la escaladora van en el patrón acondicionamiento con la bicicleta fija, sin zonas de carga alta, así que la bicicleta ya no es la única de su patrón y con dolor ofrece otra máquina de cardio (TST-F2-045 se comprueba con las otras pausadas); los 9 se dibujan con el contorno hasta tener su ilustración nueva (REQ-F2-18). Entran en la revisión profesional de PAR-45. 0.30.0 (2026-12-12) Cuarta tanda y última del pedido de Mauro ("Cada musculo debe tener al menos 4 ejercicios de fuerza"; lista aprobada con "Sí, arrancá"): 9 ejercicios de fuerza (EJ-189 a EJ-197), 3 para el antebrazo (curl de muñeca con mancuernas, curl de muñeca invertido con mancuernas y curl invertido con barra), 2 para los isquiotibiales (curl nórdico asistido y curl femoral con fitball), 2 para los aductores (aducción de cadera en máquina y plancha de Copenhague con rodilla apoyada) y 2 para los oblicuos (crunch con giro e inclinación lateral con mancuerna). La lista pasa a 197 (113 de fuerza). `[SUPUESTO]` textos de las fichas; los curls nórdico y femoral van en el patrón bisagra de cadera, como los demás curls femorales; la aducción en máquina va en piernas y la plancha de Copenhague y los 2 de oblicuos en core; el curl nórdico asistido y el curl femoral con fitball cuentan como peso corporal y se ofrecen también en casa (REQ-F2-02); el curl nórdico es de nivel intermedio; los curls de muñeca usan dos mancuernas (REQ-F5-22) y no llevan carga alta en el codo ni en la muñeca (PAR-43); la aducción en máquina se suma a la máquina de abductores de la guía (REQ-F2-19), que pasa a llamarse "Máquina de abductores y aductores" porque en casi todos los gimnasios es la misma con las almohadillas cambiadas (Mauro, 2026-12-12: "Okey entonces si"); los 2 curls de muñeca y la plancha de Copenhague se dibujan quietos en una sola posición hasta tener su ilustración nueva. Entran en la revisión profesional de PAR-45. 0.29.0 (2026-12-12) Pedido de Mauro ("En el apartado de biblioteca saca el texto “buscar ejercicio” arriba de donde se buscan. Dentro del libro al lado de biblioteca, primero averigua si faltan maquinas. Luego optimizalo visualmente. Sacale el “ejercicios(1)”. No hace falta, solo es para que vean las maquinas y las puedan reconocer"): REQ-F2-19 sin la lista de ejercicios de cada máquina (TST-F2-065 al día) y TST-F2-068 en REQ-F2-04: el buscador de la Biblioteca sin el texto "Buscar ejercicio" arriba. 0.28.0 (2026-12-12) REQ-F2-19, TST-F2-065 a TST-F2-067: guía de máquinas del gimnasio a la derecha del título de la Biblioteca (pedido de Mauro: "A la derecha de biblioteca podriamos agregar un icono de libro con un signo de pregunta en el medio y que cuando se clickee muestre imagenes de las maquinas que existen de gym (hechas por mi con la ia) con el nombre, para que la gente pueda buscar luego en los filtros sabiendo que maquina es"). `[SUPUESTO]` las 16 máquinas, sus nombres y otros nombres; pantalla aparte con "Volver"; la inicial mientras no hay imagen; ejercicios plegados; tocar una máquina no filtra la Biblioteca. 0.27.0 (2026-12-12) Tercera tanda del pedido de Mauro ("Cada musculo debe tener al menos 4 ejercicios de fuerza"; lista aprobada con "Sí, arrancá"): 8 ejercicios de fuerza (EJ-181 a EJ-188), 4 para el serrato (flexiones con protracción, puñetazo acostado con mancuerna, puñetazo en polea y puñetazo con banda de pie) y 4 para la zona lumbar (hiperextensión a 45 grados, extensión lumbar en máquina, hiperextensión inversa en banco y extensión de espalda en fitball). La lista pasa a 188 (104 de fuerza). `[SUPUESTO]` textos de las fichas; los 4 de la zona lumbar llevan carga alta lumbar, con las mismas alternativas que el peso muerto (PAR-43), van en el patrón bisagra de cadera; la hiperextensión inversa (en un banco o una mesa firme) y la extensión de espalda en fitball cuentan como peso corporal, sin equipo propio, y por eso también se ofrecen en casa (REQ-F2-02); la hiperextensión inversa es de nivel intermedio; los 3 puñetazos se dibujan quietos en una sola posición hasta tener su ilustración nueva, porque el dibujo de contorno no mueve el omóplato. Entran en la revisión profesional de PAR-45. 0.26.0 (2026-12-12) Segunda tanda del pedido de Mauro ("Cada musculo debe tener al menos 4 ejercicios de fuerza"; lista aprobada con "Sí, arrancá"): 7 ejercicios de fuerza (EJ-174 a EJ-180), 3 de encogimientos para el trapecio (con mancuernas, en polea y con banda) y 4 para la espalda alta (apertura invertida en polea y en máquina, remo con codos abiertos en banco inclinado y en polea). La lista pasa a 180 (96 de fuerza). `[SUPUESTO]` textos de las fichas; zona de carga alta cervical en los encogimientos con mancuernas y en polea (como los de barra, PAR-43) y no en los de banda; los encogimientos se dibujan quietos en una sola posición hasta tener su ilustración nueva, porque el dibujo de contorno no sube los hombros. Entran en la revisión profesional de PAR-45. 0.25.0 (2026-12-12) Mauro (2026-12-11): "a esos musculos hay que agregarles ejercicios. Cada musculo debe tener al menos 4 ejercicios de fuerza" y, sobre la lista corregida, "Sí, arrancá": primera tanda de 6 ejercicios de fuerza (EJ-168 a EJ-173), 4 para el tibial, 1 de pantorrillas con mancuernas y 1 de tríceps por encima de la cabeza. La lista pasa a 173 (89 de fuerza). REQ-F2-18: los ejercicios sumados después de D135 muestran su dibujo de contorno hasta que tengan su ilustración nueva (TST-F2-055). `[SUPUESTO]` textos de las fichas y zona de carga alta tobillo en la elevación de talones con mancuernas (igual que las otras elevaciones de talones de pie); entran en la revisión profesional de PAR-45. 0.24.0 (2026-12-10) Mauro (2026-12-10): "Remo invertido en barra baja y balanceos laterales siguen viendose dos personas en vez de una persona en movimiento. Revisalo y arreglalo": REQ-F2-18, el remo invertido y los balanceos laterales también alternan; quedan quietos solo los 3 ejercicios de una sola posición (TST-F2-062: 164 con recorte y 3 quietos). 0.23.0 (2026-12-10) Mauro (2026-12-10): "Dale sumalo y mergea": el buscador de "Añadir ejercicios" del creador de rutinas busca igual que el de la Biblioteca (REQ-F4-22, TST-F4-142); cae ese supuesto de REQ-F2-04 y TST-F2-064 pierde su última línea. Mauro aceptó los demás supuestos del buscador. 0.22.0 (2026-12-10) Mauro (2026-12-10, sobre el buscador que solo miraba el nombre: "Si, hacelo"): REQ-F2-04, el buscador de la Biblioteca también encuentra por equipo, por músculo y por parte del cuerpo, con los que coinciden por nombre primero (TST-F2-063 y 064). 0.21.0 (2026-12-10) Mauro (2026-12-10): "Hay alguna manera de que las imagenes que tienen los ejercicios funcionen como las anteriores que tenian 'movimiento'?" y, ante la propuesta, "Hace lo de las imagenes": REQ-F2-18, la ilustración nueva alterna la posición de inicio y la final con un fundido, como los dibujos de siempre, y queda quieta con las dos posiciones si el dispositivo pide reducir el movimiento (TST-F2-060 a 062); TST-F2-052 se reescribe a ese comportamiento; cae el supuesto (2) de D135 en lo que toca al movimiento. 0.20.0 (2026-12-10) Mauro (2026-12-10): "Cuando abro las cards de ejercicios si veo las nuevas imagenes, pero las viejas siguen viendose al abrir la biblioteca": REQ-F2-18, las tarjetas de la Biblioteca también muestran la ilustración nueva cuando está disponible (TST-F2-058 y 059); cae el supuesto (1) de D135. 0.19.0 (2026-12-10) D136 (Mauro, tarjeta "a) Incluirlas, tope a 1,5 MB"): las ilustraciones nuevas de los 14 ejercicios que no tenían ningún dibujo incluido vienen con la app (TST-F2-057) y la descarga queda con las otras 153. D135 (Mauro, tarjeta "a) Con el botón de descarga"): REQ-F2-18 nuevo, las ilustraciones nuevas de los 167 ejercicios llegan con "Descargar ilustraciones" y, una vez descargadas, son las que se ven en la ficha (TST-F2-052 a 056), con el aviso de que pueden tener errores y cómo reportarlos (pedido de Mauro); REQ-F2-14 deja de nombrar una fuente y TST-F2-035 y 036 cambian de ejemplo porque el paquete ya no trae los 14 dibujos de fuente abierta y esos ejercicios pasan a tener su ilustración incluida `[SUPUESTO: lo aprueba Mauro al ver esta spec]`. 0.18.0 (2026-12-09) Pedido de Mauro ("cada vez que busco por filtrado y toco la card de un ejercicio, y luego toco 'volver' el filtro se va. Debería seguir el mismo filtro si toco el botón 'volver' y reiniciarse si toco alguna pantalla de la barra de abajo"): REQ-F2-17 nuevo, la búsqueda y los filtros se conservan al volver de una ficha y se reinician desde la barra de pestañas (TST-F2-050 y 051). 0.17.0 (2026-12-09) Pedido de Mauro ("si en patrón pongo hombros no aparece ningún ejercicio… que no se repitan categorías entre los distintos tipos de filtro"): REQ-F2-04 pasa de cuatro filtros plegados a tres que no comparten ningún nombre (patrón solo de fuerza, parte del cuerpo y equipo; "músculo" y "zona de movilidad" se unen en "parte del cuerpo") y cada lista ofrece solo lo que tiene algún ejercicio con lo ya elegido (TST-F2-048 y 049); REQ-F2-15 y sus TST-F2-038 y 039 nombran los tres filtros. `[SUPUESTO]` la unión en "parte del cuerpo", sus 16 nombres, que el filtro sin opciones no se muestre y que al cambiar el tipo se quite lo que ya no corresponde. 0.16.0 (2026-12-09) Pedido de Mauro ("corregi las alternativas"; bug: con rodilla declarada la sentadilla frontal ofrecía la extensión de tríceps en polea): REQ-F2-03 aclara que la alternativa sale de las zonas que la persona declaró (o de la zona del dolor), que nunca es de otro patrón y que, si no queda ninguna del mismo patrón, no se ofrece ninguna (TST-F2-044 a 046); la alternativa de un ejercicio pausado por dolor evita todas las zonas que carga ese ejercicio (TST-F2-047, `[SUPUESTO]`). `[SUPUESTO]` entre las del mismo patrón van primero las que trabajan el mismo músculo principal. 0.15.0 (2026-12-09) Pedido de Mauro ("dice \"167 ejercicios\" super simple y molesto. Optimizalo y buscale un buen lugar"): REQ-F2-16, la cuenta de resultados va en el renglón de "Más filtros", dice cuántos quedan del total al filtrar y suma "Limpiar" (TST-F2-042 y 043). `[SUPUESTO]` el lugar, la forma y el botón. 0.14.0 (2026-12-08) Pedido de Mauro ("no se entiende bien … que es aumento de peso de tu equipo ni carga minima"): REQ-F2-06 nombra los dos datos del equipo en palabras simples, "Salto de peso" y "Peso más liviano", cada uno plegado con su valor en el encabezado y, adentro, su explicación y un ejemplo (TST-F2-040 y 041). `[SUPUESTO]` los nombres y los ejemplos; reemplaza el nombre de D65. 0.13.0 (2026-12-08) D117: suma 5 ejercicios de fuerza que pedía el informe de contenido (EJ-163 a EJ-167): progresiones sin máquina para pantorrilla, hombro y dominadas, y una carga de un solo lado para el core. La lista pasa a 167 (83 de fuerza). `[SUPUESTO]` zonas de carga alta: tobillo en la elevación a una pierna (igual que la de máquina) y hombro, codo y muñeca en las flexiones en pica (codo va junto con muñeca, como en los fondos). Mauro aceptó los supuestos (2026-12-08: "ok a los supuestos, marcalos"); el press con banda queda sin marca lumbar. 0.12.1 (2026-12-08) D113: codo y muñeca son dos zonas; EJ-002, 032, 052 y 055 llevan las dos etiquetas `[SUPUESTO]` y la cobertura se comprueba sobre 8 zonas. 0.12.0 (2026-12-07) Reforma 6 de la propuesta de interfaz (Mauro: "seguí haciendo y mergeando cosas sin parar"): REQ-F2-15, los filtros de patrón, músculo, equipo y zona quedan plegados en "Más filtros" (TST-F2-038 y 039). 0.11.1 (2026-12-07) D100: Mauro elige la descarga con un botón y todas juntas (deja de ser supuesto). 0.11.0 (2026-12-07) D100 (Mauro): REQ-F2-14 Ilustraciones que se descargan aparte (TST-F2-035 a 037). 0.10.0 (2026-12-07) D99 (Mauro): REQ-F2-13 incluye en la app las ilustraciones de fuente abierta de los demás ejercicios, además de los básicos. 0.9.0 (2026-12-07) D98 (Mauro): REQ-F2-13 Ilustración de fuente abierta en los ejercicios básicos (TST-F2-032 a 034). 0.8.0 (2026-12-07) D79: REQ-F2-12 Biblioteca sin resultados (TST-F2-030 y 031). 0.7.0 (2026-12-07) D76 (Mauro): REQ-F2-03 suma la marca de nivel en la alternativa (TST-F2-028 y 029). 0.6.0 (2026-12-03) D65: REQ-F2-02 con la máquina multiuso (TST-F2-026 y 027) y REQ-F2-06 se muestra como "Aumento de peso". 0.5.0 (2026-12-03) D60: REQ-F2-11 Filtro por tipo con opciones visibles y lista con tipo, zona y equipo (TST-F2-024 y 025). 0.4.0 (2026-12-03) D52, D56 y D58 (alcance 0.16.0): REQ-F2-10 Ilustración de cada ejercicio con TST-F2-021 a 023; las ilustraciones propias dejan de estar fuera de alcance. 0.3.1 (2026-12-02) OK de Mauro; D14 respondida (lista de 162 ejercicios). 0.3.0 (2026-12-02) Movilidad ampliada de 45 a 72 con los ejercicios más usados por zona, tomando como referencia las capturas que pasó Mauro (nombres y textos propios, en español); suma la zona aductores. Cobra activa, arcoíris y puente con alcance quedan marcados para lumbar porque mueven mucho esa zona. Postura de 11 a 12. 0.2.0 (2026-12-02) Mauro pide más ejercicios, sobre todo de movilidad: la lista pasa de 85 a 134 (movilidad de 16 a 45, con cuello y muñecas; postura de 6 a 11; fuerza de 63 a 78). D15 respondida: el peso muerto rumano (con mancuernas y a una pierna) pasa a la lista lumbar. 0.1.0 (2026-12-02) primer borrador con la lista de 85 ejercicios.

## Historias de usuario

- Como persona que entrena sola, quiero una ficha clara de cada ejercicio, para hacerlo bien sin ver un video.
- Como persona con una zona sensible, quiero ver qué ejercicios la cargan y cuál es la alternativa, para elegir sin miedo.
- Como persona que entrena en casa, quiero ver solo los ejercicios que puedo hacer con mi equipo.

## Lista de ejercicios propuesta (D14)

265 ejercicios: 181 de fuerza (incluidas la bicicleta fija, la cinta, el elíptico, el remo ergómetro y la escaladora como acondicionamiento suave), 72 de movilidad (las 5 zonas del test de PAR-26, más aductores, cuello y muñecas) y 12 de postura. Movilidad por zona: cadera 17, hombros 13, columna torácica 11, aductores 9, isquiotibiales 8, tobillos 8, muñecas 3, cuello 3. Los ejercicios de movilidad que mueven mucho la zona lumbar (cobra activa, arcoíris, puente con alcance) quedan marcados como carga alta lumbar, para que no se propongan a quien la declara. Los de isquiotibiales no cargan la zona lumbar (sin tocarse la punta de los pies de pie, PAR-26). "Carga alta para" sale de PAR-43 (D7 y D11). "Paso" es el menor aumento sugerido (PAR-31); "reps" quiere decir que progresa por repeticiones o por banda, no por kg. "segundos" quiere decir que progresa por tiempo sostenido (REQ-F2-20). Nivel: "intermedio" pide técnica previa; la app no lo propone en las plantillas a quien declara menos de 6 meses de experiencia.

Cómo se mapearon las listas de PAR-43 a la biblioteca:
- "Sentadilla profunda con barra" (cadera y rodilla) son la sentadilla trasera y la frontal con barra.
- "Prensa con recorrido profundo" (cadera) no entra: la prensa de la biblioteca se describe con la rodilla hasta 90°.
- **No entran en la biblioteca** (son de carga alta para alguna zona y la persona que no declara ninguna tampoco los necesita para cubrir un patrón): press tras nuca, jalón tras nuca, remo al mentón, estocadas con salto, saltos y pliometría. Quien los quiera hacer igual puede cargarlos como ejercicio propio (REQ-F2-07).

| N.º | Ejercicio | Tipo | Patrón o zona | Equipo | Dónde | Nivel | Carga alta para | Paso |
|---|---|---|---|---|---|---|---|---|
| EJ-001 | Sentadilla trasera con barra | fuerza | piernas | barra | gimnasio | intermedio | lumbar, cervical, cadera, rodilla | 2,5 kg |
| EJ-002 | Sentadilla frontal con barra | fuerza | piernas | barra | gimnasio | intermedio | codo, muñeca, cadera, rodilla | 2,5 kg |
| EJ-003 | Sentadilla goblet con mancuerna | fuerza | piernas | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-004 | Sentadilla a cajón (con o sin mancuerna) | fuerza | piernas | peso corporal | gimnasio y casa | principiante | — | 2 kg |
| EJ-005 | Sentadilla con banda | fuerza | piernas | bandas | gimnasio y casa | principiante | — | reps |
| EJ-006 | Prensa de piernas (rodilla hasta 90°) | fuerza | piernas | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-007 | Sentadilla búlgara con mancuernas | fuerza | piernas | mancuernas | gimnasio y casa | intermedio | cadera, rodilla | 2 kg |
| EJ-008 | Estocada hacia atrás (con o sin mancuernas) | fuerza | piernas | peso corporal | gimnasio y casa | principiante | — | 2 kg |
| EJ-009 | Estocada caminando con mancuernas | fuerza | piernas | mancuernas | gimnasio y casa | intermedio | tobillo | 2 kg |
| EJ-010 | Subida a cajón con mancuernas | fuerza | piernas | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-011 | Extensión de cuádriceps en máquina | fuerza | piernas | máquina | gimnasio | principiante | rodilla | 2,5 kg |
| EJ-012 | Elevación de talones de pie con carga | fuerza | piernas | máquina | gimnasio | principiante | tobillo | 2,5 kg |
| EJ-013 | Elevación de talones sentado | fuerza | piernas | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-014 | Abducción de cadera en máquina | fuerza | piernas | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-015 | Peso muerto convencional con barra | fuerza | bisagra de cadera | barra | gimnasio | intermedio | lumbar | 2,5 kg |
| EJ-016 | Buenos días con barra | fuerza | bisagra de cadera | barra | gimnasio | intermedio | lumbar | 2,5 kg |
| EJ-017 | Peso muerto rumano con mancuernas | fuerza | bisagra de cadera | mancuernas | gimnasio y casa | principiante | lumbar | 2 kg |
| EJ-018 | Hip thrust con barra | fuerza | bisagra de cadera | barra | gimnasio | principiante | — | 2,5 kg |
| EJ-019 | Hip thrust con mancuerna | fuerza | bisagra de cadera | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-020 | Puente de glúteos | fuerza | bisagra de cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-021 | Puente de glúteos a una pierna | fuerza | bisagra de cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-022 | Curl femoral en máquina | fuerza | bisagra de cadera | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-023 | Patada de glúteo en polea | fuerza | bisagra de cadera | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-024 | Peso muerto rumano a una pierna con mancuerna | fuerza | bisagra de cadera | mancuernas | gimnasio y casa | intermedio | lumbar | 2 kg |
| EJ-025 | Press banca con barra | fuerza | empuje | barra | gimnasio | intermedio | hombro | 1,25 kg |
| EJ-026 | Press con mancuernas en banco plano, agarre neutro | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-027 | Press inclinado con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-028 | Press de pecho en máquina | fuerza | empuje | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-029 | Flexiones de brazos | fuerza | empuje | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-030 | Flexiones con agarre neutro (agarraderas o mancuernas) | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | reps |
| EJ-031 | Press de pecho con banda | fuerza | empuje | bandas | gimnasio y casa | principiante | — | reps |
| EJ-032 | Fondos en paralelas | fuerza | empuje | máquina | gimnasio | intermedio | hombro, codo, muñeca | 1,25 kg |
| EJ-033 | Aperturas en polea | fuerza | empuje | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-034 | Press militar de pie con barra | fuerza | empuje | barra | gimnasio | intermedio | lumbar, cervical, hombro | 1,25 kg |
| EJ-035 | Press sentado con respaldo con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-036 | Press de hombros en máquina | fuerza | empuje | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-037 | Elevaciones laterales con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-038 | Flexiones inclinadas (manos en un banco o mesa) | fuerza | empuje | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-039 | Remo con barra inclinado | fuerza | tirón | barra | gimnasio | intermedio | lumbar | 2,5 kg |
| EJ-040 | Remo con apoyo en el pecho con mancuernas | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-041 | Remo con mancuerna a una mano apoyado en banco | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-042 | Remo sentado en polea | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-043 | Remo con banda | fuerza | tirón | bandas | gimnasio y casa | principiante | — | reps |
| EJ-044 | Dominadas | fuerza | tirón | barra de dominadas | gimnasio y casa | intermedio | — | reps |
| EJ-045 | Dominadas con lastre | fuerza | tirón | barra de dominadas | gimnasio y casa | intermedio | hombro | 1,25 kg |
| EJ-046 | Dominadas asistidas con banda | fuerza | tirón | barra de dominadas | gimnasio y casa | principiante | — | reps |
| EJ-047 | Jalón al pecho en polea | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-048 | Jalón al pecho agarre neutro | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-049 | Face pull en polea | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-050 | Face pull con banda | fuerza | tirón | bandas | gimnasio y casa | principiante | — | reps |
| EJ-051 | Encogimientos con barra | fuerza | tirón | barra | gimnasio | principiante | cervical | 2,5 kg |
| EJ-052 | Curl con barra recta | fuerza | tirón | barra | gimnasio | principiante | codo, muñeca | 1,25 kg |
| EJ-053 | Curl con mancuernas | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-054 | Curl martillo con mancuernas | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-055 | Press francés con barra recta | fuerza | empuje | barra | gimnasio | intermedio | codo, muñeca | 1,25 kg |
| EJ-056 | Extensión de tríceps en polea con cuerda | fuerza | empuje | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-057 | Extensión de tríceps con banda | fuerza | empuje | bandas | gimnasio y casa | principiante | — | reps |
| EJ-058 | Plancha frontal | fuerza | core | peso corporal | gimnasio y casa | principiante | — | segundos |
| EJ-059 | Plancha lateral | fuerza | core | peso corporal | gimnasio y casa | principiante | — | segundos |
| EJ-060 | Dead bug | fuerza | core | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-061 | Bird dog | fuerza | core | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-062 | Pallof press con banda | fuerza | core | bandas | gimnasio y casa | principiante | — | reps |
| EJ-063 | Bicicleta fija | fuerza | acondicionamiento | máquina | gimnasio | principiante | — | segundos |
| EJ-064 | Peso muerto con barra hexagonal | fuerza | bisagra de cadera | barra | gimnasio | intermedio | lumbar | 2,5 kg |
| EJ-065 | Remo invertido en barra baja | fuerza | tirón | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-066 | Pájaros con mancuernas (aperturas invertidas) | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-067 | Jalón con banda | fuerza | tirón | bandas | gimnasio y casa | principiante | — | reps |
| EJ-068 | Curl en polea | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-069 | Pullover en polea con brazos rectos | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-070 | Elevaciones laterales en polea | fuerza | empuje | polea | gimnasio | principiante | — | 1,25 kg |
| EJ-071 | Press con mancuerna a un brazo en banco | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-072 | Sentadilla sumo con mancuerna | fuerza | piernas | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-073 | Zancada lateral con mancuerna | fuerza | piernas | mancuernas | gimnasio y casa | intermedio | — | 2 kg |
| EJ-074 | Abducción de cadera con banda | fuerza | piernas | bandas | gimnasio y casa | principiante | — | reps |
| EJ-075 | Curl femoral con banda | fuerza | bisagra de cadera | bandas | gimnasio y casa | principiante | — | reps |
| EJ-076 | Elevación de rodillas colgado de la barra | fuerza | core | barra de dominadas | gimnasio y casa | intermedio | — | reps |
| EJ-077 | Leñador con banda | fuerza | core | bandas | gimnasio y casa | principiante | — | reps |
| EJ-078 | Paseo del granjero con mancuernas | fuerza | core | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-079 | Dislocaciones de hombro con banda o palo | movilidad | hombros | bandas | gimnasio y casa | principiante | — | reps |
| EJ-080 | Deslizamientos en la pared | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-081 | Estiramiento de pectoral en el marco de una puerta | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-082 | Rotación externa de hombro con banda | movilidad | hombros | bandas | gimnasio y casa | principiante | — | reps |
| EJ-083 | Libro abierto acostado de costado | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-084 | Extensión torácica sobre el respaldo de una silla | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-085 | Gato y camello | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-086 | Hilo de la aguja en cuadrupedia | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-087 | Estiramiento de flexores de cadera semiarrodillado | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-088 | Cadera 90/90 | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-089 | Figura 4 boca arriba | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-090 | Rana activa | movilidad | aductores | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-091 | Estiramiento de isquiotibiales boca arriba con banda | movilidad | isquiotibiales | bandas | gimnasio y casa | principiante | — | reps |
| EJ-092 | Elevación activa de pierna recta boca arriba | movilidad | isquiotibiales | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-093 | Rodilla a la pared (tobillo) | movilidad | tobillos | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-094 | Estiramiento de pantorrilla en la pared | movilidad | tobillos | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-095 | Círculos de hombro controlados | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-096 | Deslizamientos en el piso boca arriba | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-097 | Estiramiento de dorsal con manos en un banco | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-098 | Colgarse de la barra (suspensión pasiva) | movilidad | hombros | barra de dominadas | gimnasio y casa | principiante | — | reps |
| EJ-099 | Estiramiento de tríceps y dorsal por encima de la cabeza | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-100 | Rotación torácica sentado con palo | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-101 | Rotación torácica semiarrodillado | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-102 | Extensión torácica en cuadrupedia con mano en la nuca | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-103 | Postura del niño con desplazamiento lateral | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-104 | Círculos de cadera en cuadrupedia | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-105 | Sentadilla profunda asistida sostenida | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-106 | Estocada profunda con rotación de tronco | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-107 | Mariposa activa sentado | movilidad | aductores | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-108 | Balanceos de pierna adelante y atrás | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-109 | Balanceos laterales de pierna | movilidad | aductores | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-110 | Estiramiento de glúteo sentado | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-111 | Bisagra con palo en la espalda | movilidad | isquiotibiales | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-112 | Deslizamiento de isquios boca arriba con toalla | movilidad | isquiotibiales | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-113 | Estiramiento de isquios sentado en el borde de una silla, espalda recta | movilidad | isquiotibiales | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-114 | Estiramiento de isquios de pie con el talón en un escalón bajo | movilidad | isquiotibiales | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-115 | Círculos de tobillo | movilidad | tobillos | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-116 | Estiramiento de sóleo con rodilla flexionada | movilidad | tobillos | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-117 | Movilidad de tobillo con banda | movilidad | tobillos | bandas | gimnasio y casa | principiante | — | reps |
| EJ-118 | Elevación de puntas de pie contra la pared (tibial) | movilidad | tobillos | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-119 | Transición de cadera 0 a 90 sentado | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-120 | Rotaciones externas de cadera en 90/90 | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-121 | Rotaciones internas de cadera en 90/90 | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-122 | Paloma activa | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-123 | Rodilla al pecho alternada de pie | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-124 | Tirón de tibia al pecho de pie | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-125 | Estocada con brazos arriba | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-126 | Estiramiento de cuádriceps semiarrodillado contra la pared | movilidad | cadera | peso corporal | gimnasio y casa | intermedio | — | reps |
| EJ-127 | Estocada de caballero alternada | movilidad | cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-128 | Rotación en rana alternada | movilidad | aductores | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-129 | V sentado activa | movilidad | aductores | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-130 | V de pie activa | movilidad | aductores | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-131 | Balanceo de aductores en cuadrupedia | movilidad | aductores | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-132 | Hilo de la aguja de aductores | movilidad | aductores | peso corporal | gimnasio y casa | intermedio | — | reps |
| EJ-133 | Cosaco asistido | movilidad | aductores | peso corporal | gimnasio y casa | intermedio | — | reps |
| EJ-134 | Patada de isquios alternada de pie | movilidad | isquiotibiales | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-135 | Bisagra activa con manos en la pared | movilidad | isquiotibiales | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-136 | Rezo de dorsal en el piso | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-137 | Rezo con codos en un cajón | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-138 | Estiramiento activo de dorsal en la pared | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-139 | Estiramiento activo de pectoral en la pared | movilidad | hombros | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-140 | Cobra activa | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | lumbar | reps |
| EJ-141 | Arcoíris sentado con piernas abiertas | movilidad | columna torácica | peso corporal | gimnasio y casa | principiante | lumbar | reps |
| EJ-142 | Puente con alcance de brazo | movilidad | columna torácica | peso corporal | gimnasio y casa | intermedio | lumbar | reps |
| EJ-143 | Activación de pantorrilla alternada en la pared | movilidad | tobillos | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-144 | Bajada lenta de pantorrilla alternada | movilidad | tobillos | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-145 | Estiramiento activo de dedos y muñeca en cuadrupedia | movilidad | muñecas | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-146 | Inclinaciones y rotaciones suaves de cuello | movilidad | cuello | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-147 | Estiramiento de trapecio superior | movilidad | cuello | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-148 | Estiramiento del elevador de la escápula | movilidad | cuello | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-149 | Movilidad de muñecas en cuadrupedia | movilidad | muñecas | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-150 | Estiramiento de flexores y extensores de muñeca | movilidad | muñecas | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-151 | Retracción de mentón | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-152 | Ángeles en la pared | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-153 | Blackburn alternado boca abajo | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-154 | Y-T-W boca abajo | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-155 | Retracción escapular con banda | postura | postura | bandas | gimnasio y casa | principiante | — | reps |
| EJ-156 | Inclinación pélvica boca arriba | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-157 | Respiración diafragmática 90/90 | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-158 | Separación de banda con brazos rectos | postura | postura | bandas | gimnasio y casa | principiante | — | reps |
| EJ-159 | Deslizamiento escapular en la pared | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-160 | Protracción escapular en cuadrupedia | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-161 | Extensión de cadera boca abajo | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-162 | Postura de pared sostenida con respiración | postura | postura | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-163 | Elevación de talones a una pierna en un escalón | fuerza | piernas | peso corporal | gimnasio y casa | principiante | tobillo | reps |
| EJ-164 | Press de hombros de pie con banda | fuerza | empuje | bandas | gimnasio y casa | principiante | — | reps |
| EJ-165 | Flexiones en pica (cadera arriba) | fuerza | empuje | peso corporal | gimnasio y casa | intermedio | hombro, codo, muñeca | reps |
| EJ-166 | Dominadas negativas (bajada lenta) | fuerza | tirón | barra de dominadas | gimnasio y casa | principiante | — | reps |
| EJ-167 | Paseo con una mancuerna de un solo lado | fuerza | core | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-168 | Elevación de puntas con banda, sentado | fuerza | piernas | bandas | gimnasio y casa | principiante | — | reps |
| EJ-169 | Caminata en talones | fuerza | piernas | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-170 | Elevación de puntas sentado con mancuerna | fuerza | piernas | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-171 | Elevación de puntas con los talones en un escalón | fuerza | piernas | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-172 | Elevación de talones con mancuernas | fuerza | piernas | mancuernas | gimnasio y casa | principiante | tobillo | 2 kg |
| EJ-173 | Extensión de tríceps por encima de la cabeza con mancuerna | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-174 | Encogimientos con mancuernas | fuerza | tirón | mancuernas | gimnasio y casa | principiante | cervical | 2 kg |
| EJ-175 | Encogimientos en polea | fuerza | tirón | polea | gimnasio | principiante | cervical | 2,5 kg |
| EJ-176 | Encogimientos con banda | fuerza | tirón | bandas | gimnasio y casa | principiante | — | reps |
| EJ-177 | Apertura invertida en polea | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-178 | Remo con mancuernas y codos abiertos en banco inclinado | fuerza | tirón | mancuernas | gimnasio | principiante | — | 2 kg |
| EJ-179 | Apertura invertida en máquina | fuerza | tirón | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-180 | Remo con codos abiertos en polea | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-181 | Flexiones con protracción | fuerza | empuje | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-182 | Puñetazo acostado con mancuerna | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-183 | Puñetazo en polea | fuerza | empuje | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-184 | Puñetazo con banda de pie | fuerza | empuje | bandas | gimnasio y casa | principiante | — | reps |
| EJ-185 | Hiperextensión a 45 grados | fuerza | bisagra de cadera | máquina | gimnasio | principiante | lumbar | reps |
| EJ-186 | Extensión lumbar en máquina | fuerza | bisagra de cadera | máquina | gimnasio | principiante | lumbar | 2,5 kg |
| EJ-187 | Hiperextensión inversa en banco | fuerza | bisagra de cadera | peso corporal | gimnasio y casa | intermedio | lumbar | reps |
| EJ-188 | Extensión de espalda en fitball | fuerza | bisagra de cadera | peso corporal | gimnasio y casa | principiante | lumbar | reps |
| EJ-189 | Curl de muñeca con mancuernas | fuerza | tirón | mancuernas | gimnasio y casa | principiante | codo, muñeca | 1 kg |
| EJ-190 | Curl de muñeca invertido con mancuernas | fuerza | tirón | mancuernas | gimnasio y casa | principiante | codo, muñeca | 1 kg |
| EJ-191 | Curl invertido con barra | fuerza | tirón | barra | gimnasio | principiante | codo, muñeca | 1,25 kg |
| EJ-192 | Curl nórdico asistido | fuerza | bisagra de cadera | peso corporal | gimnasio y casa | intermedio | — | reps |
| EJ-193 | Curl femoral con fitball | fuerza | bisagra de cadera | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-194 | Aducción de cadera en máquina | fuerza | piernas | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-195 | Plancha de Copenhague con rodilla apoyada | fuerza | core | peso corporal | gimnasio y casa | principiante | — | segundos |
| EJ-196 | Crunch con giro | fuerza | core | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-197 | Inclinación lateral con mancuerna | fuerza | core | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-198 | Sentadilla en máquina Smith | fuerza | piernas | máquina | gimnasio | intermedio | lumbar, cervical, cadera, rodilla | 2,5 kg |
| EJ-199 | Sentadilla hack en máquina | fuerza | piernas | máquina | gimnasio | intermedio | rodilla | 2,5 kg |
| EJ-200 | Patada de glúteo en máquina | fuerza | bisagra de cadera | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-201 | Remo en máquina con apoyo en el pecho | fuerza | tirón | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-202 | Dominadas asistidas en máquina | fuerza | tirón | máquina | gimnasio | principiante | — | reps |
| EJ-203 | Caminata en cinta con inclinación | fuerza | acondicionamiento | máquina | gimnasio | principiante | — | segundos |
| EJ-204 | Elíptico | fuerza | acondicionamiento | máquina | gimnasio | principiante | — | segundos |
| EJ-205 | Remo ergómetro | fuerza | acondicionamiento | máquina | gimnasio | principiante | — | segundos |
| EJ-206 | Escaladora | fuerza | acondicionamiento | máquina | gimnasio | principiante | — | segundos |
| EJ-207 | Pájaros con mancuernas acostado en banco inclinado | fuerza | tirón | mancuernas | gimnasio | principiante | — | 1 kg |
| EJ-208 | Rotación externa en polea con el codo pegado al cuerpo | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-209 | Rotación externa en polea con el brazo a la altura del hombro | fuerza | tirón | polea | gimnasio | intermedio | — | 2,5 kg |
| EJ-210 | Rotación externa con mancuernas con los brazos a la altura de los hombros | fuerza | tirón | mancuernas | gimnasio y casa | intermedio | — | 1 kg |
| EJ-211 | Rotación externa con mancuerna sentado y el codo apoyado en el muslo | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-212 | Pallof press en polea | fuerza | core | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-213 | Leñador en polea | fuerza | core | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-214 | Elevaciones laterales con banda | fuerza | empuje | bandas | gimnasio y casa | principiante | — | reps |
| EJ-215 | Elevación lateral acostado de costado con mancuerna | fuerza | empuje | mancuernas | gimnasio y casa | intermedio | — | 1 kg |
| EJ-216 | Retracción escapular en polea baja sentado | fuerza | tirón | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-217 | Retracción escapular en máquina de remo con apoyo en el pecho | fuerza | tirón | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-218 | Retracción escapular colgado de la máquina Smith con los brazos estirados | fuerza | tirón | máquina | gimnasio | principiante | — | reps |
| EJ-219 | Retracción escapular boca abajo en banco inclinado con mancuernas | fuerza | tirón | mancuernas | gimnasio | principiante | — | 2 kg |
| EJ-220 | Elevación de rodilla de pie con banda en el tobillo | fuerza | core | bandas | gimnasio y casa | principiante | — | reps |
| EJ-221 | Elevación de rodilla en polea baja con tobillera | fuerza | core | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-222 | Marcha boca arriba con banda en los pies | fuerza | core | bandas | gimnasio y casa | principiante | — | reps |
| EJ-223 | Elevación de rodilla sentado con mancuerna sobre el muslo | fuerza | core | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-224 | Curl con barra Z | fuerza | tirón | barra | gimnasio | principiante | codo, muñeca | 1,25 kg |
| EJ-225 | Press francés con barra Z | fuerza | empuje | barra | gimnasio | intermedio | codo, muñeca | 1,25 kg |
| EJ-226 | Aperturas de pecho en máquina | fuerza | empuje | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-227 | Press banca en máquina Smith | fuerza | empuje | máquina | gimnasio | intermedio | hombro | 1,25 kg |
| EJ-228 | Hip thrust en máquina Smith | fuerza | bisagra de cadera | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-229 | Prensa de piernas a una pierna | fuerza | piernas | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-230 | Elevación de talones en la prensa | fuerza | piernas | máquina | gimnasio | principiante | tobillo | 2,5 kg |
| EJ-231 | Elevación de rodillas en paralelas | fuerza | core | máquina | gimnasio | principiante | — | reps |
| EJ-232 | Fondos asistidos en máquina | fuerza | empuje | máquina | gimnasio | principiante | hombro, codo, muñeca | reps |
| EJ-233 | Press inclinado en máquina | fuerza | empuje | máquina | gimnasio | principiante | — | 2,5 kg |
| EJ-234 | Encogimientos con barra hexagonal | fuerza | tirón | barra | gimnasio | principiante | cervical | 2,5 kg |
| EJ-235 | Press inclinado con barra | fuerza | empuje | barra | gimnasio | intermedio | hombro | 1,25 kg |
| EJ-236 | Aperturas con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | principiante | hombro | 1 kg |
| EJ-237 | Press declinado con barra | fuerza | empuje | barra | gimnasio | intermedio | hombro | 1,25 kg |
| EJ-238 | Pullover con mancuerna | fuerza | tirón | mancuernas | gimnasio y casa | intermedio | hombro | 2 kg |
| EJ-239 | Remo en T con barra | fuerza | tirón | barra | gimnasio | intermedio | lumbar | 2,5 kg |
| EJ-240 | Dominadas con agarre supino | fuerza | tirón | barra de dominadas | gimnasio y casa | intermedio | — | reps |
| EJ-241 | Peso muerto rumano con barra | fuerza | bisagra de cadera | barra | gimnasio | intermedio | lumbar | 2,5 kg |
| EJ-242 | Peso muerto sumo con barra | fuerza | bisagra de cadera | barra | gimnasio | intermedio | lumbar, cadera | 2,5 kg |
| EJ-243 | Elevaciones frontales con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-244 | Press Arnold con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | intermedio | hombro | 2 kg |
| EJ-245 | Curl predicador con barra Z | fuerza | tirón | barra | gimnasio | principiante | codo, muñeca | 1,25 kg |
| EJ-246 | Curl concentrado con mancuerna | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-247 | Curl inclinado con mancuernas | fuerza | tirón | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-248 | Extensión de tríceps en polea con barra | fuerza | empuje | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-249 | Press banca con agarre cerrado | fuerza | empuje | barra | gimnasio | intermedio | hombro, codo, muñeca | 1,25 kg |
| EJ-250 | Patada de tríceps con mancuerna | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 1 kg |
| EJ-251 | Fondos en banco | fuerza | empuje | peso corporal | gimnasio y casa | intermedio | hombro, codo, muñeca | reps |
| EJ-252 | Crunch abdominal | fuerza | core | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-253 | Crunch en polea de rodillas | fuerza | core | polea | gimnasio | principiante | — | 2,5 kg |
| EJ-254 | Rueda abdominal | fuerza | core | peso corporal | gimnasio y casa | intermedio | — | reps |
| EJ-255 | Elevación de piernas acostado | fuerza | core | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-256 | Press de hombros de pie con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | principiante | lumbar | 2 kg |
| EJ-257 | Press en el piso con mancuernas | fuerza | empuje | mancuernas | gimnasio y casa | principiante | — | 2 kg |
| EJ-258 | Remo a una mano con mochila | fuerza | tirón | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-259 | Remo inclinado con mochila | fuerza | tirón | peso corporal | gimnasio y casa | intermedio | lumbar | reps |
| EJ-260 | Curl de bíceps con mochila | fuerza | tirón | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-261 | Jalón boca abajo en el piso | fuerza | tirón | peso corporal | gimnasio y casa | principiante | — | reps |
| EJ-262 | Flexiones con los pies en una silla | fuerza | empuje | peso corporal | gimnasio y casa | intermedio | hombro, codo, muñeca | reps |
| EJ-263 | Sentadilla búlgara con mochila | fuerza | piernas | peso corporal | gimnasio y casa | intermedio | cadera, rodilla | reps |
| EJ-264 | Sentadilla a una pierna hasta una silla | fuerza | piernas | peso corporal | gimnasio y casa | intermedio | cadera, rodilla | reps |
| EJ-265 | Empuje de cadera a una pierna con la espalda apoyada | fuerza | bisagra de cadera | peso corporal | gimnasio y casa | intermedio | — | reps |

Cobertura comprobada con un script sobre esta tabla: para el gimnasio, para la casa con cualquier combinación de mancuernas, bandas y barra de dominadas y para la casa sin equipo (D164), cada patrón (empuje, tirón, piernas, bisagra de cadera, core) tiene 2 ejercicios o más, y al menos 1 sin carga alta para cada una de las 8 zonas.

## Requisitos

### REQ-F2-01 · Ficha completa de cada ejercicio · Must

EL SISTEMA DEBE tener para cada ejercicio de la biblioteca: nombre, tipo, patrón o zona de movilidad, músculos principales, equipo, dónde se hace, nivel, zonas que carga mucho (o "ninguna"), paso del equipo, alternativas por zona, y un texto propio en español con cómo se hace (5 pasos o menos), hasta 3 errores comunes y cuándo parar (dolor de 4 o más, o punzante: PAR-34). Medida: 100 % de los ejercicios con todos los campos y con nombre y texto en español; 0 nombres ni textos copiados de otras apps.

#### TST-F2-001 · feliz
Dado la biblioteca completa
Cuando se revisan todos los ejercicios
Entonces cada uno tiene todos los campos de la ficha
Y ninguno tiene "zonas que carga" vacío (vale "ninguna")

#### TST-F2-002 · negativo
Dado un ejercicio nuevo al que le falta el campo de zonas que carga
Cuando se agrega a la biblioteca
Entonces el control de la biblioteca falla y nombra el ejercicio y el campo

Las sentadillas con barra (trasera y frontal), los buenos días y los presses acostados con barra DEBEN pedir los topes del rack puestos o alguien que asista, y decir por qué.

#### TST-F2-093 · riesgo
Dado la ficha de la sentadilla trasera, la frontal, los buenos días, el press banca, el press inclinado con barra o el press cerrado
Cuando la persona lee cómo se hace
Entonces el primer paso son los topes del rack o alguien que asista
Y un error común es entrenar solo sin eso, porque no hay cómo salir si la barra no sube

Los músculos de la ficha DEBEN ser los que el ejercicio mueve, del que más trabaja al que menos; el que solo sostiene la postura no va (D156).

#### TST-F2-099 · riesgo
Dado las fichas de los presses de pecho y de las flexiones
Cuando la persona mira qué músculos trabajan
Entonces todas dicen pecho primero y suman los hombros anteriores
Y la del remo con barra no dice isquiotibiales

### REQ-F2-02 · Filtrar por el lugar y el equipo del perfil · Must

EL SISTEMA DEBE proponer, en plantillas, alternativas y recomendaciones, solo ejercicios que se pueden hacer con el lugar y el equipo declarados en el perfil (REQ-F1-05). Los de peso corporal están disponibles en cualquier lugar. La máquina multiuso de casa habilita los de polea y las estaciones de extensión de cuádriceps, curl femoral y press de pecho (D65) `[SUPUESTO: lo que trae una máquina multiuso común]`.

#### TST-F2-003 · feliz
Dado una persona que entrena en casa con mancuernas y bandas
Cuando pide alternativas para el patrón tirón
Entonces todas las opciones usan mancuernas, bandas o peso corporal

#### TST-F2-004 · negativo
Dado la misma persona
Cuando se arma su plantilla
Entonces no aparece ningún ejercicio con barra, máquina, polea ni barra de dominadas

#### TST-F2-026 · feliz
Dado una persona que entrena en casa con máquina multiuso
Cuando se arma su plantilla o pide alternativas
Entonces pueden aparecer los ejercicios de polea, la extensión de cuádriceps, el curl femoral y el press de pecho en máquina

#### TST-F2-027 · negativo
Dado la misma persona
Cuando se arma su plantilla
Entonces no aparecen la prensa de piernas, los fondos en paralelas, el press de hombros en máquina ni los de barra

SI la persona entrena en casa y no tiene banco, ENTONCES EL SISTEMA NO DEBE proponer los que lo piden (`PIDEN_BANCO`: presses y aperturas acostado, press con respaldo, hip thrust, subida a cajón, sentadilla búlgara, fondos en banco y los demás de esa lista) `[SUPUESTO D154: cuáles son]`. Los que salen con una silla, un escalón o el piso siguen.

#### TST-F2-094 · negativo
Dado una persona que entrena en casa sin banco, con cualquier equipo, nivel y zonas declaradas
Cuando se arma su semana o pide una alternativa
Entonces ningún ejercicio pide banco
Y cada día tiene sus obligatorios completos y la semana cubre los 5 patrones

Las dominadas asistidas con banda piden, en casa, la banda además de la barra: sin las dos, EL SISTEMA NO DEBE proponerlas (`PIDEN_BANDA`, D156).

#### TST-F2-097 · negativo
Dado una persona que en casa tiene la barra de dominadas y no tiene bandas
Cuando se arma su semana o pide una alternativa
Entonces no aparecen las dominadas asistidas con banda, y sí las negativas
Y con la barra y las bandas aparecen, como en el gimnasio

### REQ-F2-03 · Alternativas para cada ejercicio de carga alta · Must

EL SISTEMA DEBE ofrecer, para cada ejercicio con carga alta para una zona, al menos 1 alternativa del mismo patrón, disponible en el mismo lugar y sin carga alta para esa zona ni para ninguna otra zona declarada por la persona. La alternativa DEBE elegirse mirando las zonas que la persona declaró (y la zona del dolor recién reportado, si lo hay) y NO las demás zonas que carga el ejercicio; NO DEBE ser de otro patrón y, SI no queda ninguna del mismo patrón que la persona pueda hacer, EL SISTEMA DEBE decir que no hay alternativa en vez de ofrecer un ejercicio de otro patrón. SI el ejercicio está pausado por dolor, su alternativa NO DEBE ser de carga alta para ninguna de las zonas que carga el ejercicio pausado, aunque la persona no las haya declarado `[SUPUESTO: del bloqueo no se guarda la zona del dolor, así que se evitan todas las del ejercicio, como cuando el dolor es en "otra" zona; lo revisa Mauro]`. `[SUPUESTO: entre las alternativas del mismo patrón van primero las que tienen entre sus músculos el músculo principal del ejercicio (el primero de su ficha); lo revisa Mauro]` SI hay un dolor de por medio (la zona del dolor recién reportado, una zona del chequeo del día o el ejercicio pausado), la alternativa NO DEBE ser más exigente que el ejercicio: ni de un nivel más alto ni de carga alta para una zona que el ejercicio no carga; de las que quedan se ofrece una de las que cargan menos zonas y, si el ejercicio era sin peso, que tampoco lleve peso mientras haya `[SUPUESTO D154]`. SI no queda ninguna, EL SISTEMA DEBE decir que no hay alternativa. Para cada lugar, patrón y zona DEBE haber al menos 1 ejercicio sin carga alta para esa zona (cobertura de la tabla). SI la alternativa es de un nivel más alto que el que declaró la persona, EL SISTEMA DEBE ofrecerla igual y mostrar junto a ella una marca con el nombre de ese nivel: "Intermedio" en amarillo para una persona principiante, y "Avanzado" en rojo para una principiante y en ese mismo amarillo para una intermedia; en la tarjeta de un ejercicio la marca va abajo a la izquierda (D76, pedido de Mauro). La marca NO DEBE depender solo del color: lleva el nombre del nivel en texto. `[SUPUESTO: hoy la biblioteca no tiene ejercicios de nivel avanzado; la marca "Avanzado" queda lista para cuando los haya]`

#### TST-F2-005 · feliz
Dado una persona de gimnasio con zona lumbar
Cuando pide la alternativa del peso muerto convencional
Entonces ve opciones de bisagra sin carga alta lumbar, como hip thrust con barra

#### TST-F2-006 · negativo
Dado una persona de gimnasio con zonas lumbar y rodilla
Cuando pide la alternativa de la sentadilla trasera con barra
Entonces no aparece la sentadilla búlgara (carga alta para rodilla)
Y sí aparece al menos una opción, como la prensa de piernas

#### TST-F2-007 · riesgo
Dado cada combinación de lugar (gimnasio y las 7 combinaciones de equipo en casa), patrón y zona
Cuando se cuentan los ejercicios disponibles sin carga alta para esa zona
Entonces hay al menos 1 en todas las combinaciones

#### TST-F2-028 · feliz
Dado una persona principiante con una zona sensible
Cuando ve la alternativa de un ejercicio y esa alternativa es de nivel intermedio
Entonces la alternativa aparece igual
Y lleva la marca "Intermedio" en amarillo

#### TST-F2-029 · negativo
Dado una persona intermedia
Cuando ve una alternativa de nivel intermedio o principiante
Entonces la alternativa no lleva ninguna marca de nivel

#### TST-F2-044 · feliz
Dado una persona de gimnasio con zona rodilla
Cuando pide la alternativa de la sentadilla frontal con barra
Entonces ve una opción del patrón piernas, como la prensa de piernas
Y no ve la extensión de tríceps en polea con cuerda

#### TST-F2-045 · negativo
Dado una persona con una zona declarada y un ejercicio de carga alta para esa zona
Y no queda ningún ejercicio del mismo patrón que la persona pueda hacer
Cuando pide la alternativa
Entonces la app dice que no hay alternativa
Y no ofrece un ejercicio de otro patrón

#### TST-F2-101 · feliz
Dado una persona de nivel intermedio que entrena en casa sin equipo (D164)
Cuando un ejercicio le queda corto
Entonces la app le nombra uno más difícil que también se hace sin equipo: del jalón boca abajo al remo con mochila, de las flexiones a las flexiones con los pies en una silla, de la estocada a la sentadilla búlgara con mochila y del puente a una pierna al empuje de cadera a una pierna
Y con mancuernas nombra el que lleva peso medido y no el de mochila

#### TST-F2-046 · riesgo
Dado cada ejercicio de fuerza, cada lugar y equipo, cada combinación de zonas declaradas y cada zona de dolor
Cuando se pide la alternativa
Entonces toda alternativa ofrecida es del mismo patrón que el ejercicio

#### TST-F2-047 · negativo
Dado una persona sin zonas declaradas y la extensión de cuádriceps en máquina pausada por dolor
Cuando la app propone su alternativa
Entonces la alternativa no es de carga alta para rodilla, como la prensa de piernas
Y no es la sentadilla trasera con barra

#### TST-F2-088 · negativo
Dado cada ejercicio de fuerza, cada lugar y equipo y un dolor en cada zona o en "otra zona"
Cuando la app ofrece la alternativa
Entonces ninguna es de un nivel más alto que el ejercicio ni de carga alta para una zona que el ejercicio no carga
Y con dolor en "otra zona" en la prensa de piernas no ofrece la sentadilla trasera con barra
Y con dolor en cualquier zona en el puente de glúteos ofrece otro ejercicio sin peso, no uno con barra

#### TST-F2-089 · riesgo
Dado los ejercicios que PAR-43 nombra como de carga alta para cada zona y que están en la biblioteca
Cuando se miran sus etiquetas
Entonces cada uno lleva la de esa zona, también el peso muerto sumo la de cadera
Y el press militar de pie con barra lleva la de hombro, y los curls de muñeca y el curl invertido con barra las de codo y muñeca

**Variante más fácil y más difícil (D156).** EL SISTEMA DEBE tener, para los ejercicios sin peso, con bandas o con pesos livianos, cuál es la versión más difícil y, donde hay, la más fácil, siempre del mismo patrón (`VARIANTES`) `[SUPUESTO D156: la tabla, a la revisión profesional de PAR-45]`. De esa lista DEBE nombrar solo un ejercicio que la persona puede hacer: con su lugar, su equipo y su nivel, sin carga alta para una zona declarada o que duele y sin bloqueo por dolor. SI no hay ninguno, ENTONCES EL SISTEMA NO DEBE nombrar ninguno. Lo usan REQ-F6-02 y REQ-F4-08.

#### TST-F2-100 · borde
Dado una persona que quiere cambiar un press de hombros sin declarar ninguna zona
Cuando la app elige la alternativa
Entonces va primero la que trabaja más el hombro anterior, y un press de pecho plano solo si no queda otra

#### TST-F2-098 · feliz
Dado las dominadas de una persona que entrena en casa
Cuando la app busca una versión más fácil
Entonces es "Dominadas asistidas con banda" si tiene bandas y "Dominadas negativas (bajada lenta)" si tiene la barra sola
Y con cualquier perfil nunca nombra un ejercicio que el plan no propondría, ni uno que ya está en la misma sesión
Y a un principiante no le nombra uno de nivel intermedio

### REQ-F2-04 · Buscar y filtrar · Should

EL SISTEMA DEBE permitir buscar por texto (sin distinguir mayúsculas ni tildes) y filtrar por tipo, patrón, parte del cuerpo y equipo, mostrando el resultado en menos de 200 ms con la biblioteca completa en un celular de gama media. El patrón es el patrón de movimiento de los ejercicios de fuerza y no incluye zonas de movilidad ni "postura"; la parte del cuerpo reúne los músculos que trabaja un ejercicio y la zona que moviliza. EL SISTEMA DEBE ofrecer cada nombre en un solo filtro: ninguna opción se repite entre tipo, patrón, parte del cuerpo y equipo. MIENTRAS haya un tipo u otros filtros elegidos, EL SISTEMA DEBE ofrecer en cada filtro solo las opciones que tienen al menos 1 ejercicio junto con lo ya elegido (sin contar el texto de búsqueda), y no mostrar un filtro que se queda sin opciones. CUANDO la persona cambia el tipo y lo elegido en los otros filtros ya no tiene ningún ejercicio, EL SISTEMA DEBE quitar esos filtros hasta que la lista tenga resultados. CUANDO la persona escribe en el buscador de la Biblioteca, EL SISTEMA DEBE mostrar los ejercicios en los que cada palabra escrita está en el nombre, en el equipo, en alguno de sus músculos o en alguna de sus partes del cuerpo, y DEBE listar primero los que tienen todas las palabras en el nombre, sin cambiar el orden dentro de cada grupo. Las palabras se buscan por separado y tienen que estar todas ("remo polea"); el patrón y el tipo no se buscan por texto porque tienen su filtro; no se corrigen plurales ni errores de tipeo (supuestos aceptados por Mauro el 2026-12-10). El buscador de "Añadir ejercicios" del creador de rutinas busca igual (REQ-F4-22). `[SUPUESTO: unir "músculo" y "zona de movilidad" en "parte del cuerpo" (pedido de Mauro: que no se repitan categorías entre filtros), los 16 nombres de la lista de DES-F2-03, que el filtro sin opciones se esconda y que al cambiar el tipo se quite lo que ya no corresponde; lo confirma Mauro en el PR]`

#### TST-F2-008 · feliz
Dado la biblioteca completa
Cuando la persona escribe "jalon"
Entonces ve "Jalón al pecho en polea" y "Jalón al pecho agarre neutro"

#### TST-F2-009 · negativo
Dado la biblioteca completa
Cuando la persona busca "zzz"
Entonces ve "sin resultados" y la opción de cargar un ejercicio propio

#### TST-F2-048 · feliz
Dado la biblioteca completa y los filtros desplegados
Cuando la persona mira las listas de patrón, parte del cuerpo y equipo
Entonces ningún nombre aparece en más de una lista ni repite un tipo, sin distinguir mayúsculas ni tildes
Y la lista de patrón tiene solo patrones de fuerza (no "hombros", "cadera" ni "postura")
Y al elegir "Hombros" en parte del cuerpo ve ejercicios de fuerza y de movilidad de hombros

#### TST-F2-049 · negativo
Dado la biblioteca completa
Cuando la persona elige cada tipo y, con él, cada opción que ofrecen los filtros
Entonces ninguna opción ofrecida deja la lista sin ejercicios
Y con el tipo "Movilidad" no se ofrece el filtro de patrón
Y con un patrón elegido, al pasar al tipo "Movilidad" el patrón se quita, el botón deja de contarlo y la lista muestra ejercicios

#### TST-F2-063 · feliz
Dado la biblioteca completa
Cuando la persona escribe "polea" en el buscador de la Biblioteca
Entonces ve todos los ejercicios cuyo equipo es la polea, tengan o no "polea" en el nombre
Y los que tienen "polea" en el nombre van primero
Y al escribir "GLUTEOS" ve los ejercicios que trabajan los glúteos, y los que lo dicen en el nombre van primero
Y al escribir "remo polea" ve solo ejercicios que tienen las dos palabras entre el nombre, el equipo, los músculos y las partes del cuerpo

#### TST-F2-064 · negativo
Dado la biblioteca completa
Cuando la persona escribe "polea zzz" en el buscador de la Biblioteca
Entonces ve "sin resultados", porque una de las palabras no está en ningún ejercicio

#### TST-F2-068 · borde
Dado la Biblioteca abierta
Cuando la persona mira el buscador
Entonces no ve el texto "Buscar ejercicio" arriba del campo (pedido de Mauro, 2026-12-12)
Y el campo muestra adentro "Nombre, equipo o músculo" y un lector de pantalla lo sigue anunciando como "Buscar ejercicio"
Y al escribir "polea" con el equipo "mancuernas" elegido en los filtros tampoco ve ejercicios de polea: el texto y los filtros se siguen combinando con Y

### REQ-F2-05 · Ver qué zonas carga cada ejercicio · Must

MIENTRAS la persona tenga zonas declaradas, EL SISTEMA DEBE marcar en la lista y en la ficha cada ejercicio con carga alta para alguna de ellas, con el nombre de la zona y un acceso de un toque a su alternativa.

#### TST-F2-010 · feliz
Dado una persona con zona hombro
Cuando abre la ficha de fondos en paralelas
Entonces ve la marca "carga alta para hombro" y la alternativa sugerida

#### TST-F2-011 · negativo
Dado una persona sin zonas declaradas
Cuando abre la misma ficha
Entonces ve las zonas que carga como dato, sin marca de alerta

### REQ-F2-06 · Paso del equipo editable · Should

EL SISTEMA DEBE permitir cambiar el paso de cada ejercicio entre 0,25 y 5 kg (por ejemplo, si el gimnasio tiene discos chicos); las reglas de F6 usan ese paso. MIENTRAS la persona no lo cambie, en los ejercicios de la biblioteca con barra el paso DEBE ser lo menos que se puede sumar con los discos marcados en Preferencias, uno de cada lado (D156): ninguna sugerencia pide un peso que la barra no arma. En pantalla se llama "Salto de peso" y la carga mínima del equipo, "Peso más liviano"; cada uno va plegado con su valor a la vista y, al abrirlo, una explicación corta con un ejemplo (`[SUPUESTO]` nombres y ejemplos, pedido de Mauro del 2026-12-08; reemplaza el "Aumento de peso" de D65).

#### TST-F2-012 · feliz
Dado el press banca con paso de 1,25 kg
Cuando la persona lo cambia a 0,5 kg
Entonces la próxima subida sugerida usa 0,5 kg

#### TST-F2-096 · borde
Dado un press banca de 60 kg que cumplió para subir
Cuando los discos más chicos de Preferencias son de 1,25 kg
Entonces la próxima carga es 62,5 kg, que se arma exacta con esos discos
Y ningún ejercicio con barra propone un salto que esos discos no arman, salvo que la persona haya puesto su propio salto

#### TST-F2-013 · negativo
Dado el mismo ejercicio
Cuando la persona escribe un paso de 0 o de 10 kg
Entonces el sistema lo rechaza y muestra el rango válido

#### TST-F2-040 · feliz
Dada la ficha del press banca en "Tu equipo"
Cuando la persona la mira
Entonces "Salto de peso" y "Peso más liviano" están plegados y su encabezado dice el valor en kg
Y al abrirlos, el encabezado dice solo el nombre y cada campo dice qué es con un ejemplo, sin las palabras "aumento de peso" ni "carga mínima"
Y el "+" y el "−" del peso más liviano lo mueven de a un salto de peso

#### TST-F2-041 · negativo
Dado un peso más liviano de 1 kg con un salto de 2,5 kg
Cuando la persona toca "−", o escribe 600 kg, pliega el panel y guarda
Entonces el campo queda en 0 y no baja más, y con 600 kg no se guarda, se muestra "El peso más liviano va de 0 a 500 kg, de a 0,25." y el panel se vuelve a abrir

### REQ-F2-07 · Ejercicio propio · Should

EL SISTEMA DEBE permitir crear un ejercicio propio con nombre, tipo, patrón, equipo y paso. El paso ("Salto de peso", en kg) DEBE pedirse solo si el ejercicio lleva carga externa: por repeticiones y con un equipo que no es peso corporal. SI el ejercicio va por segundos o con peso corporal, ENTONCES EL SISTEMA NO DEBE mostrar ni pedir el salto de peso ni ningún otro dato en kg, ni en el formulario ni en su ficha (`[SUPUESTO]` se guarda el salto escrito si es válido o, si no, 2,5 kg, que las reglas de carga no usan en esos ejercicios). DEBE exigir una respuesta explícita sobre qué zonas carga mucho (zonas o "ninguna", sin opción preseleccionada). SI la persona marca alguna de sus zonas declaradas, ENTONCES el ejercicio queda con las reglas de REQ-F6-08 y REQ-F6-09 desde su creación.

#### TST-F2-014 · feliz
Dado una persona sin zonas declaradas
Cuando crea "Remo en máquina Hammer" con patrón tirón y zonas "ninguna"
Entonces puede sumarlo a su rutina y registrar series

#### TST-F2-015 · negativo
Dado una persona creando un ejercicio propio
Cuando no responde la pregunta de zonas que carga
Entonces el sistema no lo guarda y señala la pregunta

#### TST-F2-016 · borde
Dado una persona con zona lumbar
Cuando crea "Peso muerto sumo" y marca que carga lumbar
Entonces el ejercicio aparece marcado y, si lo mantiene, usa los topes de REQ-F6-09

#### TST-F2-078 · feliz
Dado una persona creando el ejercicio propio "Plancha con toalla" con peso corporal
Cuando elige "Por segundos", responde "Ninguna" en las zonas y toca "Guardar" sin escribir ningún salto de peso
Entonces el formulario nunca mostró "Salto de peso (kg)" ni otro texto en kg, y el ejercicio se guarda
Y su ficha dice "Cómo progresa: sumando segundos", sin "Tu equipo" ni ningún "kg"

#### TST-F2-079 · negativo
Dado una persona creando un ejercicio propio con mancuernas y por repeticiones
Cuando toca "Guardar" sin escribir el salto de peso
Entonces no se guarda y se señala "Falta responder" junto a "Salto de peso (kg)"
Y si cambia el equipo a peso corporal, el campo deja de mostrarse y el ejercicio se guarda sin pedirlo

### REQ-F2-08 · Biblioteca sin conexión · Must

EL SISTEMA DEBE mostrar el 100 % de la biblioteca y de las fichas sin conexión, desde la primera vez que la app quedó instalada.

#### TST-F2-017 · feliz
Dado la app instalada y el dispositivo sin conexión
Cuando la persona abre 10 fichas al azar
Entonces todas se ven completas

#### TST-F2-018 · negativo
Dado la app instalada y sin conexión
Cuando la persona busca un ejercicio
Entonces no aparece ningún error de red

### REQ-F2-09 · Cambios en la biblioteca sin romper el historial · Must

CUANDO una actualización de la app cambia, renombra o retira un ejercicio, EL SISTEMA DEBE conservar todos los registros que lo usan, mostrarlos con el nombre vigente (o el último, si se retiró) y no cambiar su carga, reps ni XP. Los ejercicios se identifican por un código que nunca se reutiliza.

#### TST-F2-019 · feliz
Dado 20 sesiones con "Remo con banda"
Cuando una actualización lo renombra "Remo sentado con banda"
Entonces las 20 sesiones lo muestran con el nombre nuevo y los mismos datos

#### TST-F2-020 · negativo
Dado 5 sesiones con un ejercicio que una actualización retira
Cuando la persona abre su historial
Entonces las 5 sesiones siguen ahí con el último nombre y la marca "retirado"
Y el ejercicio no se puede sumar a una rutina nueva

### REQ-F2-10 · Ilustración de cada ejercicio · Must

EL SISTEMA DEBE mostrar en la ficha de cada ejercicio de la biblioteca una ilustración propia con la posición de inicio y la final, con un texto alternativo que nombra el ejercicio y las dos posiciones, que muestre lo mismo que los pasos escritos sin sumar indicaciones, que se vea completa sin conexión y que respete el tope de peso de PAR-72. SI el dispositivo pide reducir el movimiento, ENTONCES EL SISTEMA DEBE mostrar las dos posiciones quietas, una al lado de la otra.

#### TST-F2-021 · feliz
Dado la app instalada y sin conexión
Cuando la persona abre la ficha de "Sentadilla trasera con barra"
Entonces ve la ilustración con la posición de inicio y la final
Y el lector de pantalla anuncia el nombre del ejercicio y las dos posiciones

#### TST-F2-022 · negativo
Dado una actualización que suma un ejercicio sin ilustración
Cuando corren los controles de la app
Entonces fallan y nombran el código del ejercicio que falta
Y lo cubren TST-F2-033 (archivos y peso de PAR-72) y TST-F2-057 (ningún ejercicio sin ilustración nueva): TASK-D4-09 se cierra sin test propio (D150)

#### TST-F2-023 · borde
Dado un dispositivo que pide reducir el movimiento
Cuando la persona abre una ficha
Entonces las dos posiciones se ven quietas, una al lado de la otra

#### TST-F2-095 · borde
Dado "Rezo de dorsal en el piso"
Cuando la persona ve su dibujo
Entonces no hay banco: las manos quedan quietas en el piso, la cadera va hacia los talones y el pecho baja, como dicen los pasos

### REQ-F2-11 · Filtro por tipo y lista legible · Should

CUANDO la persona abre la biblioteca, EL SISTEMA DEBE ofrecer el filtro de tipo como cuatro opciones visibles al mismo tiempo (Todos, Fuerza, Movilidad y Postura), marcar la elegida con un texto que el lector de pantalla anuncia y no solo con el color, y mostrar en cada ejercicio de la lista su tipo, su zona o patrón y su equipo. CUANDO la persona toca la imagen de un ejercicio de la lista, EL SISTEMA DEBE abrir su ficha igual que al tocar su nombre, sin sumar otro enlace para el teclado ni para el lector de pantalla. La búsqueda sigue sin distinguir mayúsculas ni acentos.

#### TST-F2-024 · feliz
Dado la biblioteca abierta con "Todos" elegido
Cuando la persona toca "Movilidad"
Entonces la lista muestra solo ejercicios de movilidad
Y "Movilidad" queda marcada como elegida para el lector de pantalla
Y cada ejercicio muestra su tipo, su zona y su equipo

#### TST-F2-025 · negativo
Dado "Postura" elegida y una búsqueda sin coincidencias
Cuando la persona mira la lista
Entonces ve "No encontramos ese ejercicio" y el botón para crear un ejercicio propio
Y al tocar "Todos" vuelve la lista completa

#### TST-F2-070 · feliz
Dado la biblioteca abierta con la tarjeta de "Sentadilla trasera con barra" a la vista
Cuando la persona toca la imagen de esa tarjeta
Entonces se abre la ficha de "Sentadilla trasera con barra", la misma que abre tocar su nombre

#### TST-F2-071 · negativo
Dado la biblioteca abierta
Cuando la persona recorre las tarjetas con el teclado o con el lector de pantalla
Entonces cada tarjeta ofrece un solo enlace a su ficha, el del nombre
Y la imagen no se anuncia ni recibe el foco

### REQ-F2-12 · Biblioteca sin resultados · Should

CUANDO la búsqueda o los filtros no encuentran ningún ejercicio, EL SISTEMA DEBE decir "No encontramos ejercicios con ese nombre" (o "No hay ejercicios con esos filtros" si solo hay filtros), sugerir "Probá con otra palabra o sacá un filtro" y ofrecer "Limpiar búsqueda", que vuelve a mostrar todos los ejercicios al sacar el texto y los filtros. SI la biblioteca no tiene ningún ejercicio, ENTONCES EL SISTEMA DEBE decir "Todavía no hay ejercicios cargados" sin ofrecer "Limpiar búsqueda". "Crear un ejercicio propio" se mantiene en ambos casos. EL SISTEMA NO DEBE mostrar ejercicios inventados.

#### TST-F2-030 · feliz
Dado la persona que busca "zzz" con el filtro de un grupo muscular
Cuando no hay coincidencias
Entonces ve "No encontramos ejercicios con ese nombre", la sugerencia y "Limpiar búsqueda"
Y al tocar "Limpiar búsqueda" vuelve a ver todos los ejercicios, sin texto ni filtros

#### TST-F2-031 · negativo
Dado una biblioteca sin ningún ejercicio
Cuando la persona la abre
Entonces ve "Todavía no hay ejercicios cargados" y no ve "Limpiar búsqueda"

### REQ-F2-13 · Ilustración de fuente abierta en los ejercicios básicos · Should

DONDE un ejercicio de la biblioteca tiene una ilustración de una fuente abierta cuya licencia permite el uso comercial, EL SISTEMA DEBE mostrarla en su ficha en lugar de la ilustración propia, con las mismas reglas de REQ-F2-10 (posición de inicio y final cuando el ejercicio tiene movimiento, texto alternativo, completa sin conexión, quieta si el dispositivo pide reducir el movimiento y dentro del tope de PAR-72), y nombrar junto a ella a los autores y la licencia. EL SISTEMA DEBE traer incluidas las ilustraciones de hasta 3 ejercicios básicos por grupo muscular y las de los demás ejercicios que tengan una de fuente abierta (D99), y mostrar en "Sobre la app" los autores, la licencia, de dónde salen y qué se les cambió. SI un ejercicio no tiene ilustración de fuente abierta, ENTONCES EL SISTEMA DEBE mostrar la propia si la tiene.

`[SUPUESTO D98: la lista de ejercicios básicos por grupo la eligió Claude y la revisa Mauro; un grupo puede tener menos de 3 si la fuente no trae un dibujo que muestre lo mismo que los pasos de la ficha. Estas ilustraciones entran en la revisión profesional de PAR-45, como las propias.]`

#### TST-F2-032 · feliz
Dado la app instalada y sin conexión
Cuando la persona abre la ficha de "Press banca con barra"
Entonces ve la ilustración de fuente abierta con la posición de inicio y la final
Y ve junto a ella "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0"
Y el lector de pantalla anuncia el nombre del ejercicio y las dos posiciones

#### TST-F2-033 · negativo
Dado una actualización que suma una ilustración de fuente abierta sin autor ni licencia, un cuarto ejercicio básico en un grupo muscular, o que lleva el total de las ilustraciones por encima del tope de PAR-72
Cuando corren los controles de la app
Entonces fallan y nombran el motivo
Y un ejercicio sin ilustración de fuente abierta sigue mostrando la propia

#### TST-F2-034 · feliz
Dado la persona en "Mis datos"
Cuando lee "Sobre la app"
Entonces ve los créditos de las ilustraciones: Everkinetic y Bryl Lim, la licencia CC BY-SA 4.0, de dónde salen y qué se les cambió

### REQ-F2-14 · Ilustraciones que se descargan aparte · Should

DONDE hay ilustraciones de ejercicios que no vienen incluidas en la app, EL SISTEMA DEBE ofrecer en la Biblioteca descargarlas todas juntas, diciendo cuántas son y cuánto pesan, y descargarlas solo CUANDO la persona lo pide. CUANDO la descarga termina, EL SISTEMA DEBE mostrar cada una en la ficha y en la tarjeta de su ejercicio con las reglas de REQ-F2-18 y dejarlas disponibles sin conexión. SI la descarga falla o queda incompleta, ENTONCES EL SISTEMA DEBE avisarlo, no mostrar ninguna ilustración a medias y dejar intentarlo de nuevo. EL SISTEMA NO DEBE pedir una ilustración a la red al abrir una ficha ni mandar ningún dato de la persona con la descarga (REQ-F9-07). Medida: 0 pedidos de red por ilustraciones hasta que la persona toca "Descargar ilustraciones"; después de la descarga, 0 pedidos de red al ver las fichas.

D100 (Mauro, 2026-12-07): estas ilustraciones se descargan aparte, con un botón y todas juntas (opción a de la tarjeta): así la descarga la pide la persona y no deja ver qué ejercicios mira. `[SUPUESTO D100: la lista de ilustraciones la eligió Claude y la revisa Mauro; entran en la revisión profesional de PAR-45.]` D135 (Mauro, 2026-12-10): el paquete pasa a ser el de las ilustraciones nuevas de REQ-F2-18; los 14 dibujos de fuente abierta que traía salen, porque esos ejercicios ya tienen ilustración nueva.

#### TST-F2-035 · feliz
Dado la app instalada, con conexión y sin las ilustraciones que se descargan aparte
Cuando la persona abre la Biblioteca y toca "Descargar ilustraciones"
Entonces ve que las ilustraciones quedaron descargadas
Y la ficha de "Sentadilla frontal con barra" muestra la ilustración descargada, con la posición de inicio y la final
Y sin conexión la sigue mostrando

#### TST-F2-036 · negativo
Dado la app instalada, con conexión y sin haber descargado las ilustraciones
Cuando la persona abre la ficha de "Sentadilla frontal con barra"
Entonces ve el dibujo incluido en la app y ninguna ilustración de las que se descargan
Y la app no hace ningún pedido de red

#### TST-F2-037 · negativo
Dado la app instalada y sin conexión
Cuando la persona toca "Descargar ilustraciones"
Entonces ve "No se pudieron descargar. Revisá tu conexión y probá de nuevo."
Y ninguna ficha muestra una ilustración a medias
Y puede volver a tocar "Descargar ilustraciones"

### REQ-F2-18 · Ilustraciones nuevas de los ejercicios · Should

EL SISTEMA DEBE traer incluida, y mostrar siempre y sin conexión, la ilustración nueva de los ejercicios de la biblioteca que no tienen ninguna otra ilustración incluida (14 ejercicios, D136), dentro del tope de PAR-72. DONDE la persona descargó las ilustraciones (REQ-F2-14), EL SISTEMA DEBE mostrar en la ficha de cada ejercicio de la biblioteca, y en los demás lugares donde hoy se ve su ilustración en grande, la ilustración nueva de ese ejercicio en lugar de cualquier otra, y mostrarla también en su tarjeta de la lista de la Biblioteca, sin el aviso: la figura en la posición de inicio y en la final, una por vez y en el mismo lugar, alternando con un fundido suave y al mismo ritmo que las demás ilustraciones de la app, con un texto alternativo que nombra el ejercicio y las dos posiciones, y que muestra lo mismo que los pasos escritos sin sumar indicaciones (REQ-F2-10). MIENTRAS la persona no las descargó, EL SISTEMA DEBE seguir mostrando la ilustración que mostraba hasta ahora (REQ-F2-10 y REQ-F2-13). SI el dispositivo pide reducir el movimiento, o la ilustración nueva de un ejercicio no tiene dos posiciones que se puedan separar, ENTONCES EL SISTEMA DEBE mostrarla quieta y entera, con la posición de inicio a la izquierda y la final a la derecha. SI la ilustración nueva de un ejercicio no se puede leer, ENTONCES EL SISTEMA DEBE mostrar la que mostraba hasta ahora y no un recuadro vacío ni una imagen rota. EL SISTEMA DEBE avisar, en el recuadro de la descarga, debajo de cada ilustración nueva y en "Sobre la app", que estas ilustraciones pueden tener errores y que, si la persona encuentra uno, lo puede avisar con "Reportar un problema" (REQ-F9-09); MIENTRAS la app no tiene formulario de reportes, el aviso no nombra el formulario. EL SISTEMA DEBE decir en "Sobre la app" que estas ilustraciones se hicieron con un generador de imágenes y que cada una se revisó contra los pasos de su ficha. MIENTRAS un ejercicio sumado a la biblioteca después de D135 no tiene su ilustración nueva, EL SISTEMA DEBE mostrar su dibujo de contorno propio (REQ-F2-10) en la ficha y en la tarjeta. Medida: los 257 ejercicios de la biblioteca con ilustración nueva, 14 incluidas y 243 en el paquete de descarga; 0 ejercicios sin ninguna ilustración antes de la descarga; 0 pedidos de red al ver las fichas, antes y después de la descarga.

D135 (Mauro, 2026-12-10, tarjeta "a) Con el botón de descarga"). D136 (Mauro, 2026-12-10, tarjeta "a) Incluirlas, tope a 1,5 MB"): los 14 ejercicios que solo tenían dibujo en la descarga traen su ilustración nueva incluida. Pedido de Mauro (2026-12-10): "Aclara que las imagenes pueden contener errores. Si se encuentra alguno enviarlo a traves del formulario". `[SUPUESTO: el texto del aviso es "Las ilustraciones pueden tener errores. Si un dibujo no coincide con los pasos, valen los pasos. Si encontrás un error, avisanos con 'Reportar un problema'."; la frase "valen los pasos" la sumó Claude y la aprueba Mauro.]` Mauro (2026-12-10): "Cuando abro las cards de ejercicios si veo las nuevas imagenes, pero las viejas siguen viendose al abrir la biblioteca": las tarjetas de la Biblioteca muestran la ilustración nueva igual que la ficha (antes era el supuesto 1 de D135). `[SUPUESTO: en la tarjeta va la imagen entera, con el inicio y el final, sin recortar; lo mira Mauro en las capturas.]` Mauro (2026-12-10): "Hay alguna manera de que las imagenes que tienen los ejercicios funcionen como las anteriores que tenian 'movimiento'?" y, ante la propuesta, "Hace lo de las imagenes": la ilustración nueva alterna inicio y final (antes era parte del supuesto 2 de D135). Mauro (2026-12-10): "Remo invertido en barra baja y balanceos laterales siguen viendose dos personas en vez de una persona en movimiento. Revisalo y arreglalo": esos dos también alternan. `[SUPUESTO: (a) en 3 ejercicios la imagen queda quieta porque muestra una sola posición: plancha frontal, bicicleta fija y colgarse de la barra; (b) el recorte y la alineación de cada ejercicio los calculó un script y los revisó Claude a ojo, uno por uno; en los que la figura cambia de tamaño entre inicio y final queda un pequeño salto; (c) las tarjetas de la Biblioteca también alternan. Lo mira Mauro en la app.]` `[SUPUESTO D135: (2) la ilustración nueva no lleva la flecha del recorrido ni la lupa; (3) va sobre su propio fondo claro también con el tema oscuro, dentro de un recuadro de bordes redondeados; (4) el texto de "Sobre la app". Los mira Mauro en las capturas del PR.]` `[SUPUESTO D135: las 167 las revisaron Claude y Mauro una por una contra los pasos y los errores de cada ficha; entran en la revisión profesional de PAR-45.]` `[NECESITA ACLARACIÓN: si las condiciones del generador permiten usar las imágenes en una app paga (D135); no frena al grupo de prueba.]`

#### TST-F2-052 · feliz
Dado la app instalada y las ilustraciones descargadas
Cuando la persona abre la ficha de "Sentadilla trasera con barra"
Entonces ve la ilustración nueva con la figura en la posición de inicio y en la final, una por vez y en el mismo lugar
Y su texto alternativo dice "Sentadilla trasera con barra: posición de inicio y posición final"
Y no ve el dibujo que mostraba antes de la descarga
Y debajo de la imagen lee que las ilustraciones pueden tener errores y cómo avisar si encuentra uno
Y sin conexión la sigue viendo

#### TST-F2-053 · negativo
Dado la app instalada y sin haber descargado las ilustraciones
Cuando la persona abre la ficha de "Sentadilla trasera con barra"
Entonces ve el mismo dibujo que mostraba la app hasta ahora, con su crédito
Y la app no hace ningún pedido de red

#### TST-F2-054 · negativo
Dado las ilustraciones descargadas y la de "Sentadilla trasera con barra" guardada con un contenido que no es una imagen
Cuando la persona abre la ficha de "Sentadilla trasera con barra"
Entonces ve el dibujo que mostraba la app antes de la descarga
Y no ve un recuadro vacío ni una imagen rota

#### TST-F2-055 · borde
Dado el paquete de ilustraciones que se descargan
Cuando se cuenta cuántos ejercicios de la biblioteca tienen ilustración nueva
Entonces son los 265: 14 incluidas en la app y 251 en el paquete
Y el recuadro de la Biblioteca dice "Hay 251 ilustraciones más para descargar" con su peso
Y las ilustraciones incluidas en la app pesan 1.500 KB o menos en total (PAR-72)
Y "Sobre la app" dice que se hicieron con un generador de imágenes, que cada una se revisó contra los pasos de su ficha y que pueden tener errores

#### TST-F2-056 · negativo
Dado un build sin formulario de reportes y las ilustraciones descargadas
Cuando la persona abre la ficha de "Sentadilla trasera con barra"
Entonces el aviso dice que las ilustraciones pueden tener errores y que, si un dibujo no coincide con los pasos, valen los pasos
Y no nombra "Reportar un problema" ni muestra un enlace

#### TST-F2-057 · feliz
Dado la app recién instalada, sin haber descargado las ilustraciones y sin conexión
Cuando la persona abre la ficha de "Colgarse de la barra (suspensión pasiva)"
Entonces ve su ilustración nueva, con la posición de inicio a la izquierda y la final a la derecha
Y debajo lee el aviso de que las ilustraciones pueden tener errores
Y ningún ejercicio de la biblioteca queda sin ilustración

#### TST-F2-058 · feliz
Dado la app instalada y las ilustraciones descargadas
Cuando la persona abre la Biblioteca
Entonces la tarjeta de "Sentadilla trasera con barra" muestra su ilustración nueva, con el inicio y el final
Y no muestra el dibujo que mostraba antes de la descarga
Y la app no hace ningún pedido de red por las ilustraciones

#### TST-F2-059 · negativo
Dado la app instalada y sin haber descargado las ilustraciones
Cuando la persona abre la Biblioteca
Entonces la tarjeta de "Sentadilla trasera con barra" muestra el dibujo de siempre
Y la tarjeta de "Colgarse de la barra (suspensión pasiva)" muestra su ilustración nueva, que viene incluida
Y la app no hace ningún pedido de red por las ilustraciones

#### TST-F2-060 · feliz
Dado las ilustraciones descargadas y un dispositivo que no pide reducir el movimiento
Cuando la persona mira la ficha de "Sentadilla trasera con barra" durante un ciclo completo
Entonces la ilustración muestra la posición de inicio, pasa con un fundido a la final y vuelve a la de inicio
Y en ningún momento se ven las dos figuras lado a lado ni un trozo de la otra figura
Y la tarjeta de ese ejercicio en la Biblioteca alterna igual

#### TST-F2-061 · negativo
Dado las ilustraciones descargadas y un dispositivo que pide reducir el movimiento
Cuando la persona abre la ficha de "Sentadilla trasera con barra"
Entonces ve una sola imagen quieta, con la posición de inicio a la izquierda y la final a la derecha
Y su texto alternativo dice "Sentadilla trasera con barra: posición de inicio a la izquierda y posición final a la derecha"
Y nada se mueve en la ilustración

#### TST-F2-062 · borde
Dado un dispositivo que no pide reducir el movimiento
Cuando la persona abre la ficha de "Colgarse de la barra (suspensión pasiva)"
Entonces ve su ilustración nueva quieta y entera, porque tiene una sola posición
Y de los 265 ejercicios con ilustración nueva, 262 tienen el recorte de sus dos posiciones y 3 quedan quietos

CUANDO una ilustración ya publicada se rehace, EL SISTEMA DEBE ofrecerla como una que falta a quien ya había descargado las demás, y mientras tanto seguir mostrando las otras.

#### TST-F2-090 · borde
Dado una persona con todas las ilustraciones descargadas y una actualización que rehízo una
Cuando abre la Biblioteca
Entonces el recuadro ofrece 1 ilustración, las demás se siguen viendo y al descargar baja solo esa
Y la tarjeta de ese ejercicio pasa a mostrar la nueva

### REQ-F2-15 · Filtros plegados · Should

EL SISTEMA DEBE mostrar a la vista, en la Biblioteca, la búsqueda y el filtro de tipo, y dejar los filtros de patrón, parte del cuerpo y equipo plegados detrás de un botón "Más filtros" que arranca cerrado y dice cuántos de esos filtros están activos. CUANDO la persona toca el botón, EL SISTEMA DEBE desplegar o plegar esos filtros sin perder lo elegido, y anunciar al lector de pantalla si están desplegados. `[SUPUESTO: versión simple de la hoja de filtros de la propuesta; los filtros siguen siendo listas desplegables. Lo confirma Mauro al verlo.]`

#### TST-F2-038 · feliz
Dado la Biblioteca recién abierta
Cuando la persona la mira
Entonces ve la búsqueda, el filtro de tipo y el botón "Más filtros", y no ve los filtros de patrón, parte del cuerpo y equipo
Y al tocar "Más filtros" los ve, elige un patrón, y el botón dice "Más filtros (1)"

#### TST-F2-039 · negativo
Dado un patrón y un equipo elegidos
Cuando la persona pliega los filtros
Entonces la lista sigue filtrada, el botón dice "Más filtros (2)" y avisa al lector de pantalla que está plegado
Y al limpiar la búsqueda el botón vuelve a decir "Más filtros", sin número

### REQ-F2-16 · Cuenta de resultados junto a los filtros · Should

EL SISTEMA DEBE mostrar cuántos ejercicios muestra la lista de la Biblioteca en el mismo renglón del botón "Más filtros", y no como un texto suelto entre los filtros y la lista. MIENTRAS no hay texto de búsqueda ni filtros, la cuenta dice el total ("167 ejercicios"). MIENTRAS hay texto o algún filtro (el tipo incluido), la cuenta dice cuántos quedan del total ("23 de 167") y, a su lado, un botón "Limpiar" borra el texto y todos los filtros. CUANDO la cuenta cambia, EL SISTEMA DEBE anunciarla al lector de pantalla con la palabra "ejercicios". MIENTRAS la lista no tiene resultados, la cuenta no se muestra, porque el aviso de REQ-F2-12 ya lo dice. `[SUPUESTO: el lugar (a la derecha de "Más filtros"), la forma "23 de 167" y el botón "Limpiar"; lo mira Mauro en las capturas del PR]`

#### TST-F2-042 · feliz
Dado la Biblioteca recién abierta con 265 ejercicios
Cuando la persona la mira
Entonces la cuenta dice "265 ejercicios" en el renglón de "Más filtros" y no hay botón "Limpiar"
Y al elegir el tipo "Postura" la cuenta dice "12 de 265" y el lector de pantalla escucha "12 de 265 ejercicios"

#### TST-F2-043 · negativo
Dado un texto de búsqueda y un filtro elegidos
Cuando la persona toca "Limpiar"
Entonces el texto y los filtros quedan vacíos, la cuenta vuelve a decir el total y "Limpiar" desaparece
Y con una búsqueda sin resultados la cuenta no se muestra y queda solo el aviso de "No encontramos ejercicios con ese nombre"
Y con un solo resultado la cuenta dice "1 de 265" y el lector de pantalla escucha "1 de 265 ejercicios"

### REQ-F2-17 · La búsqueda se conserva al volver de una ficha · Should

CUANDO la persona abre la ficha de un ejercicio desde la lista de la Biblioteca y vuelve a la lista con "Volver" o con el atrás del dispositivo, EL SISTEMA DEBE mostrar la lista con el mismo texto de búsqueda, el mismo tipo y los mismos filtros que tenía, y con el panel de filtros abierto o cerrado como estaba. CUANDO la persona toca cualquier pestaña de la barra de navegación principal (la de la Biblioteca incluida, aunque ya esté en ella), EL SISTEMA DEBE mostrar la Biblioteca sin texto ni filtros la próxima vez que se vea. La búsqueda no se guarda en el dispositivo: al cerrar o recargar la app, la Biblioteca arranca sin texto ni filtros. `[SUPUESTO: también se conserva al volver de las otras pantallas que se abren desde la Biblioteca (cargar o editar un ejercicio propio, la ficha de una alternativa); no se recuerda en qué lugar de la lista estaba la persona]`

#### TST-F2-050 · feliz
Dado la Biblioteca con el texto "press", el tipo "Fuerza" y la parte del cuerpo "Hombros" elegidos
Cuando la persona abre la ficha de un ejercicio de la lista y toca "Volver"
Entonces ve la lista con el texto "press", el tipo "Fuerza" y "Hombros" elegidos
Y la cuenta y los ejercicios son los mismos que antes de abrir la ficha

#### TST-F2-051 · negativo
Dado la Biblioteca con el tipo "Movilidad" elegido y la ficha de un ejercicio abierta desde la lista
Cuando la persona toca una pestaña de la barra de navegación principal y después entra a la Biblioteca
Entonces la lista no tiene texto ni filtros y la cuenta dice el total
Y lo mismo pasa si, con la lista filtrada a la vista, toca la pestaña de la Biblioteca

### REQ-F2-19 · Guía de máquinas del gimnasio · Should

CUANDO la persona toca el botón con un libro y un signo de pregunta que está a la derecha del título de la Biblioteca, EL SISTEMA DEBE mostrar el índice de la guía para empezar (REQ-F2-21), y CUANDO toca "Máquinas" en ese índice, la guía de máquinas: una tarjeta por cada máquina del gimnasio que usan los ejercicios de la biblioteca con equipo "máquina" o "polea", con su imagen, su nombre y los otros nombres con que se la conoce si los tiene, en dos grupos según el valor del filtro "Equipo" con que se encuentran sus ejercicios en la Biblioteca ("Máquinas" con "Equipo: Máquina" y "Poleas" con "Equipo: Polea"). Debajo, EL SISTEMA DEBE mostrar los tipos de barra del gimnasio en el grupo "Barras" ("Equipo: Barra"), cada uno con su imagen, su nombre, otros nombres, cuánto pesa la barra sola y cómo reconocerla, y avisar que el peso de la barra se suma al de los discos y que la app cuenta el de Preferencias (Mauro, 2026-12-12: "Agrega como ejercicios pallof press y leñador. Y agrega los distintos tipos de barra y como diferenciar el peso en la imagen"). El valor del filtro va una sola vez, en el encabezado de cada grupo, y no en cada tarjeta (Mauro, 2026-12-16, ante "¿Saco la píldora Equipo de cada tarjeta de la guía de máquinas?": "Sacarla" y "Pero optimizalo vidualmente no pongas un te to basico"). La guía es solo para reconocer las máquinas: no muestra la lista de ejercicios de cada una (Mauro, 2026-12-12: "Sacale el “ejercicios(1)”. No hace falta, solo es para que vean las maquinas y las puedan reconocer"). Cada ejercicio de la biblioteca con equipo "máquina" o "polea" está en una sola máquina de la guía. MIENTRAS una máquina no tiene imagen, o su imagen no carga, EL SISTEMA DEBE mostrar en su lugar la inicial del nombre, como las tarjetas de la Biblioteca. "Volver" lleva al índice de la guía y, desde ahí, a la Biblioteca con la búsqueda como estaba (REQ-F2-17). Las imágenes las hace Mauro y entran en la app como el resto de las ilustraciones incluidas (PAR-72).

Pedido de Mauro (2026-12-12): "A la derecha de biblioteca podriamos agregar un icono de libro con un signo de pregunta en el medio y que cuando se clickee muestre imagenes de las maquinas que existen de gym (hechas por mi con la ia) con el nombre, para que la gente pueda buscar luego en los filtros sabiendo que maquina es".

`[SUPUESTO: las 25 máquinas y sus nombres (prensa de piernas; Smith; sentadilla hack; extensión de cuádriceps; curl femoral; abductores y aductores, con la aducción desde la cuarta tanda de ejercicios; glúteos; talones de pie; talones sentado; press de pecho; press de hombros; aperturas; banco de hiperextensiones; extensión lumbar; remo con apoyo en el pecho; dominadas asistidas; paralelas; bicicleta fija; cinta; elíptico; remo ergómetro; escaladora; torre de poleas; jalón al pecho; remo sentado en polea; las 9 que faltaban, con un ejercicio cada una, a pedido de Mauro: "Okey. Mergealo y despues agrega esas 9 con ejercicios para cada una") y los otros nombres; la guía es una pantalla aparte y no una ventana encima; la inicial mientras no hay imagen; tocar una máquina no filtra la Biblioteca (queda propuesto para que lo decida Mauro); los 6 tipos de barra, sus pesos usuales y cómo reconocerlas]`

#### TST-F2-065 · feliz
Dado la Biblioteca con el texto "prensa" escrito
Cuando la persona toca el botón "Guía para empezar" a la derecha del título y después "Máquinas"
Entonces ve una tarjeta por máquina, cada una con su imagen y su nombre, en el grupo "Máquinas" o "Poleas"
Y cada grupo dice una sola vez su filtro ("Equipo: Máquina" o "Equipo: Polea") en el encabezado, y ninguna tarjeta lo repite
Y ninguna tarjeta lista ejercicios
Y al tocar "Volver" ve el índice de la guía, y al tocarlo otra vez, la Biblioteca con el texto "prensa"

#### TST-F2-066 · negativo
Dado un ejercicio de la biblioteca con equipo "máquina" o "polea" que no está en ninguna máquina de la guía, o una máquina con un ejercicio que no existe, de otro equipo o que ya está en otra máquina
Cuando se controla la guía
Entonces el control falla y nombra el ejercicio y la máquina

#### TST-F2-067 · borde
Dado una máquina sin imagen, o con una imagen que no carga
Cuando la persona abre la guía
Entonces en el lugar de la imagen ve la inicial del nombre de la máquina
Y el resto de la tarjeta se ve igual

#### TST-F2-069 · feliz
Dado la guía de máquinas abierta
Cuando la persona baja hasta después de las máquinas
Entonces ve el grupo "Barras" con "Equipo: Barra" una sola vez en su encabezado y una tarjeta por tipo de barra, cada una con su nombre, "Pesa:" y su peso y cómo reconocerla
Y la barra olímpica dice "Pesa: 20 kg"
Y una barra con el id de una máquina, o sin peso, hace fallar el control de la guía

### REQ-F2-20 · Isométricos de sostén por segundos · Must

Los isométricos de sostén de fuerza de la biblioteca, la plancha frontal (EJ-058), la plancha lateral (EJ-059) y la plancha de Copenhague con rodilla apoyada (EJ-195), se miden por segundos: EL SISTEMA DEBE registrarlos y sugerirlos como cualquier ejercicio por segundos (sin RIR, +5 s al tope sin dolor hasta 60 s y después una variante, la primera serie vacía; REQ-F5 y REQ-F6-02, D142). El acondicionamiento en máquina (EJ-063 bicicleta, EJ-203 cinta, EJ-204 elíptico, EJ-205 remo ergómetro y EJ-206 escaladora) también va por tiempo, pero la persona lo lee y lo escribe en minutos; los paseos con peso (EJ-078, EJ-167 y EJ-169) se cuentan en pasos, que se guardan como repeticiones con su carga (D154). Los demás ejercicios de la biblioteca no cambian de medida. Las series viejas de esos ejercicios, anotadas en repeticiones, quedan como están: EL SISTEMA NO DEBE migrarlas ni leerlas como segundos.

- **Rutinas guardadas.** CUANDO se lee una versión de rutina guardada antes de este cambio que tiene alguno de esos tres ejercicios, EL SISTEMA DEBE tomar para ellos el rango por defecto por segundos, sin tocar lo guardado, y dejar igual el resto de la rutina. Lo mismo vale para una rutina vieja pegada como texto (REQ-F4-31) que da el rango de esos ejercicios sin "s".
- **Copias.** CUANDO se duplica o se empieza una rutina (o se crea una versión de rutina por cualquier otro camino), EL SISTEMA DEBE guardar la versión nueva como posterior al cambio, con los rangos de la original tal como se leen: la copia de una rutina nueva conserva sus segundos y la de una rutina de antes sale con el rango por defecto.
- **Primera sesión por segundos.** Las series viejas en repeticiones no cuentan para la sugerencia por segundos: la primera sesión por segundos se sugiere como la primera vez (REQ-F6-02).
- **Evolución.** El gráfico y el resumen del ejercicio no mezclan repeticiones y segundos en una misma línea (REQ-F10-03).
- **Respaldos.** Un respaldo exportado antes del cambio se importa igual, con sus series en repeticiones (REQ-F9).

Pedido de Mauro (2026-12-16): las planchas de la biblioteca se miden por segundos de acá en adelante, y las series viejas quedan como están, sin migrar.

Rango por defecto de 20 a 45 s (Mauro, 2026-12-16: "20 a 45 s"; el de la clase C de las plantillas, "core por tiempo", REQ-F4). `[SUPUESTO D143]` los sostenes de movilidad y postura (EJ-098 colgarse de la barra, EJ-105 sentadilla profunda sostenida, EJ-162 postura contra la pared) no cambian, porque la sesión de movilidad ya los cronometra en su lista; dead bug, bird dog, pallof press y leñador no son un sostén quieto y siguen por repeticiones.

#### TST-F2-072 · feliz
Dado la biblioteca
Cuando se buscan los ejercicios que progresan por segundos
Entonces son exactamente la plancha frontal (EJ-058), la plancha lateral (EJ-059), la plancha de Copenhague con rodilla apoyada (EJ-195) y el acondicionamiento en máquina (EJ-063 y EJ-203 a EJ-206)

#### TST-F2-073 · negativo
Dado la biblioteca
Cuando se cuentan los ejercicios que progresan por repeticiones
Entonces son 141
Y el dead bug, el bird dog, los pallof press, el leñador con banda, colgarse de la barra, la sentadilla profunda sostenida y la postura contra la pared siguen por repeticiones

#### TST-F2-074 · borde
Dado una versión de rutina guardada antes del cambio con la plancha frontal de 8 a 12 y una sentadilla de 6 a 10
Cuando se lee la rutina
Entonces la plancha tiene de 20 a 45 s y la sentadilla sigue de 6 a 10
Y la fila guardada sigue diciendo 8 a 12
Y una versión guardada después del cambio, o sin planchas, se lee tal como está
Y una rutina o una sesión nuevas quedan marcadas como guardadas después del cambio

#### TST-F2-075 · borde
Dado el texto de una rutina vieja con la plancha frontal de 8 a 12, sin "s"
Cuando se pega en el creador de rutinas
Entonces la plancha queda de 20 a 45 s

#### TST-F2-076 · riesgo
Dado un respaldo exportado antes del cambio, con series de plancha en repeticiones y sin la marca de unidades
Cuando se importa
Entonces entra completo, las series siguen en repeticiones y exportarlo de nuevo da lo mismo
Y un respaldo con una marca de unidades fuera de rango (0, 4 o 1,5) se rechaza sin tocar los datos

#### TST-F2-077 · negativo
Dado una rutina guardada después del cambio con la plancha de Copenhague en 3 × 10 a 15 s y la plancha lateral en 25 a 40 s
Cuando se duplica y después se empieza la copia
Entonces la copia y la versión empezada tienen 10 a 15 s y 25 a 40 s, no 20 a 45 s
Y una rutina de antes con la Copenhague de 50 a 90 repeticiones, duplicada o empezada, queda en 20 a 45 s y marcada como posterior al cambio, nunca con 50 a 90 leído como segundos

**Rango con que arranca cada uno (D154).** Al sumar un ejercicio a una rutina, EL SISTEMA DEBE proponer el rango de su unidad: 3 × 20 a 45 s las planchas, 1 × 5 a 10 min el acondicionamiento, 3 × 20 a 40 pasos los paseos y 3 × 8 a 12 repeticiones el resto. Una rutina guardada antes con el rango por defecto de otra unidad se lee con el que corresponde; un rango que la persona eligió queda igual. `[SUPUESTO D154]` los rangos en minutos y en pasos; los revisa un profesional (PAR-45).

#### TST-F2-091 · feliz
Dado la biblioteca
Cuando la persona suma la bicicleta, un paseo del granjero, una plancha y una sentadilla a su rutina
Entonces arrancan en 1 × 5 a 10 min, 3 × 20 a 40 pasos, 3 × 20 a 45 s y 3 × 8 a 12

#### TST-F2-092 · borde
Dado una rutina guardada antes con la bicicleta de 8 a 12, un dead bug de 20 a 45 repeticiones y un paseo de 30 a 50 pasos elegido por la persona
Cuando se lee la rutina, la foto de una sesión o el texto de esa rutina
Entonces la bicicleta queda en 1 × 5 a 10 min y el dead bug en 10 a 15 repeticiones
Y el paseo sigue de 30 a 50 pasos

### REQ-F2-21 · Guía para empezar · Should

CUANDO la persona toca el libro de la Biblioteca (REQ-F2-19), EL SISTEMA DEBE mostrar el índice de la guía para empezar: primero "Máquinas" (la guía de máquinas de REQ-F2-19) y después 6 apartados para principiantes, en este orden, cada uno con su título y una línea de qué tiene:

1. **Palabras de la app.** Qué quiere decir cada palabra que la app usa al entrenar (serie, repetición, rango, RIR, carga, salto de peso, peso más liviano, descanso, por segundos, top set y back-off, series de aproximación, semana de descarga, zona sensible, carga alta, alternativa, 1RM estimado). El RIR se explica con las mismas palabras que la ayuda de la serie (REQ-F5-17).
2. **Patrones de movimiento.** Qué hace cada patrón de los ejercicios de fuerza, con ejemplos de la biblioteca que abren su ficha. Cada patrón de fuerza de la biblioteca tiene su subtítulo, con su explicación y sus ejemplos debajo, como los términos de "Palabras de la app" (Mauro, 2026-12-17: "Dale la misma estetica a todas las demás pantallas que faltan de la parte de biblioteca igual que le diste a “los tests” y la otra"), y cada ejemplo existe y es de ese patrón.
3. **Primeros pasos en el gimnasio.** Cómo arrancar: días por semana (PAR-59), la primera carga (REQ-F6-14), la ficha de cada ejercicio, el descanso, el RIR sincero y cuándo el dolor no es normal.
4. **Dolor y cuándo parar.** El mismo texto de "Cuándo parar" de las fichas de fuerza; parar también con hormigueo o adormecimiento que baja por un brazo o una pierna, o que no se va al descansar, a diferencia del ardor del músculo cansado y de la mano que se duerme por el agarre y se pasa al soltar; qué hace la app con el dolor y con las zonas sensibles (PAR-34, PAR-35, PAR-38), el enlace al perfil para cambiar las zonas y que la app no reemplaza a un profesional.
5. **Cómo sube la carga.** Cuándo sube y cuándo baja (PAR-30 a PAR-33, PAR-36, PAR-37, D108, D138, D139, D142) y por qué importa el RIR sincero, con el modo prudente (PAR-47). En los ejercicios por segundos dice que el tope sube 5 s si ninguna serie de ese ejercicio tuvo dolor de más de 3 ni punzante, y que un dolor leve de 1 a 3 no lo frena (D142, decisión de Mauro "Hasta 3").
6. **Los tests.** Qué mide cada test y de dónde sale Disciplina, la tabla de rangos de E a S con sus puntos (PAR-21) y los de Fuerza con sus cortes (PAR-74), que repetir los tests es opcional (PAR-39) y el enlace a los resultados.

Cada apartado tiene su dirección y "Volver" lleva al índice. Todo está a la vista, sin plegables: el aviso de cuándo parar nunca queda escondido. La guía solo explica: no cambia ninguna regla ni dato, y los números que da son los de las reglas de la app. MIENTRAS la dirección nombra un apartado que no existe, EL SISTEMA DEBE mostrar la pantalla de no encontrada.

CUANDO la persona llega al último paso del recorrido de bienvenida (REQ-F1-23), EL SISTEMA DEBE ofrecer, además de "Listo", el botón "Ver Primeros pasos": cierra el recorrido igual que "Listo" (queda visto) y abre "Primeros pasos en el gimnasio".

Pedido de Mauro (2026-12-16): "En el libro de biblioteca, ademas de las maquinas podriamos hacer otros apartados para ayudar a los principiantes no?". Eligió los 6 apartados en este orden ("Los 6") y el índice en el libro ("Índice en el libro"). El botón al final del recorrido lo aceptó con "Okey a todo" (2026-12-16). El hormigueo en "Dolor y cuándo parar" lo decidió con "Sumalo así" (2026-12-16, issue #283), con la frase "Pará si sentís hormigueo o adormecimiento que baja por un brazo o una pierna, o que no se va al descansar.".

`[SUPUESTO]` los textos son propios y los de "Patrones de movimiento", "Primeros pasos", "Dolor y cuándo parar" y "Cómo sube la carga" son borrador hasta la revisión profesional (PAR-45). Los ejemplos de cada patrón y la línea de cada apartado los eligió Claude.

#### TST-F2-080 · feliz
Dado la Biblioteca
Cuando la persona toca el libro "Guía para empezar"
Entonces ve el índice con "Máquinas", "Palabras de la app", "Patrones de movimiento", "Primeros pasos en el gimnasio", "Dolor y cuándo parar", "Cómo sube la carga" y "Los tests", en ese orden, cada uno con una línea de qué tiene
Y cada apartado se abre con su título, sin plegables y sin desplazarse de costado a 360 px
Y "Palabras de la app" explica el RIR con las mismas palabras que la ayuda de la serie

#### TST-F2-081 · negativo
Dado la dirección de un apartado de la guía que no existe
Cuando la persona la abre
Entonces ve la pantalla de no encontrada, no una pantalla vacía

#### TST-F2-082 · feliz
Dado el apartado "Patrones de movimiento"
Cuando la persona mira los ejemplos
Entonces cada patrón de fuerza de la biblioteca tiene su subtítulo, con su explicación y ejemplos que son de ese patrón, con el nombre de la biblioteca
Y al tocar "Sentadilla goblet con mancuerna" ve su ficha, y "Volver" la lleva de nuevo al apartado

#### TST-F2-083 · negativo
Dado una guía con un ejemplo que no existe, un ejemplo de otro patrón o un patrón de fuerza que no está
Cuando se controla la guía
Entonces el control falla y nombra el ejercicio y el patrón

#### TST-F2-084 · riesgo
Dado los apartados "Patrones de movimiento", "Primeros pasos en el gimnasio", "Dolor y cuándo parar" y "Cómo sube la carga"
Cuando se controlan
Entonces son los marcados como borrador para la revisión profesional (PAR-45)
Y "Dolor y cuándo parar" muestra a la vista el mismo texto de "Cuándo parar" que la ficha de cada ejercicio de fuerza, con el corte en 4 de 10 que usa la app
Y los números de "Cómo sube la carga" (RIR 2, hasta 5 % por sesión, hasta 10 % con todas las series en 15, aviso al escribir a mano más de 10 % en la semana, −10 %, +5 s hasta 60 s con dolor de hasta 3 y sin punzante, la mitad y RIR 3 en modo prudente) son los de las reglas

#### TST-F2-085 · borde
Dado el apartado "Los tests"
Cuando la persona mira los rangos
Entonces ve los 6 rangos, de E a S, con la insignia de la app, sus puntos y los de Fuerza con sus propios cortes (0 a 36 para E y 100 para S)
Y el enlace "Ver tus tests" lleva a los resultados

#### TST-F2-086 · feliz
Dado el recorrido de bienvenida en su último paso
Cuando la persona toca "Ver Primeros pasos"
Entonces el recorrido se cierra y queda visto, como con "Listo"
Y ve "Primeros pasos en el gimnasio" en la dirección del apartado
Y en los pasos anteriores el botón no está

#### TST-F2-087 · riesgo
Dado el apartado "Dolor y cuándo parar"
Cuando la persona lo abre
Entonces ve a la vista, después del texto de "Cuándo parar" de las fichas, "Pará si sentís hormigueo o adormecimiento que baja por un brazo o una pierna, o que no se va al descansar."
Y que el ardor del músculo cansado es normal y que la mano que se duerme por el agarre y se pasa al soltar no preocupa
Y la ficha de cada ejercicio de fuerza sigue con su texto de "Cuándo parar", sin el hormigueo

## Decisiones para Mauro

| # | Pregunta | Opciones | Recomendación |
|---|---|---|---|
| D14 | ¿La lista de 162 ejercicios de arriba? | a) Como está · b) Sumar o sacar ejercicios (decime cuáles) · c) Cambiar el reparto (más fuerza, más movilidad o más postura) | **Respondida (2026-12-02): a) como está, ampliada a 162** |
| D15 | ¿Sumamos el peso muerto rumano (con mancuernas y a una pierna) a la lista lumbar de PAR-43? | a) Sí · b) No, se queda como está | **Respondida (2026-12-02): a) sí.** Queda como opción: quien declara la zona lumbar lo puede mantener confirmando, con los topes de REQ-F6-09 |

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Lastima | Una etiqueta de zona faltante o mal puesta. | REQ-F2-01 (campo obligatorio), D11, D15 y la revisión profesional (PAR-45). |
| Lastima | Texto de técnica ambiguo. | Texto propio con pasos cortos y "cuándo parar"; lo revisa el grupo de prueba. |
| Lastima | Ejercicio propio mal etiquetado. | Pregunta explícita de zonas (REQ-F2-07); el corte por dolor sigue activo. |
| Pierde datos | Una actualización renombra o retira un ejercicio. | REQ-F2-09. |
| Filtra datos | No aplica: la biblioteca no tiene datos personales. Los ejercicios propios quedan en el dispositivo (P2). | — |

## Casos de uso indebido

- Crear como ejercicio propio uno de los que no entran en la biblioteca: se permite, con la pregunta de zonas y las reglas de F6.
- Marcar "ninguna" zona en un ejercicio propio que sí carga una: no se puede verificar; el chequeo diario y el corte por dolor siguen.

## Fuera de alcance de F2

- Videos y fotos (las ilustraciones propias entran con REQ-F2-10; las guías de los tests van en F3).
- Ejercicios solo con peso corporal como programa completo (D9); los de peso corporal de la tabla se usan como parte de una rutina.
- Pliometría y saltos.
- Ejercicios de rehabilitación.

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | Sin conexión: REQ-F2-08. Actualización: REQ-F2-09. |
| Tiempo | No | La biblioteca no depende de la fecha. |
| Reglas | Sí | Paso inválido: TST-F2-013. Cobertura: TST-F2-007. |
| Seguridad física | Sí | REQ-F2-03, 05, 07. |
| UI | Sí, en parte | Búsqueda y fichas siguen PAR-63 a PAR-65 por la DoD. |
| Rendimiento | Sí | REQ-F2-04 (< 200 ms). |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: 100 % de campos, cobertura por combinación, 200 ms.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.4.0.
- [x] D15: respondida.
- [x] D14: respondida.
