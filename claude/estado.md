# Estado del proyecto
Reemplaza a `handoff.md` y `pasos-al-volver.md` de Infiltown. §0 y §1 se leen al arrancar cada chat; el resto es historial (grep).

## 0. Fase actual
Fase 5: MVP mergeado y en mejora continua con el grupo de prueba en preparación. En main hasta el PR #37: rediseño (D59 a D72), rango de Fuerza por percentil (D69), y la inspección de diciembre (PR #33, #34 y #37: arreglos, carga por pantallas y accesibilidad, D73). Mauro tiene Claude Max desde el 2026-12-06: Fable orquesta y elige modelo y esfuerzo (`claude/agentes.md` 0.3.0). Antes del lanzamiento: revisión profesional de los textos de los 162 ejercicios y abogado para los términos.

## 1. Lo último

- 2026-12-07: TASK-D4-43 (lote 58, REQ-F11-05, DES-D4-31): en Logros, cada insignia pendiente por conteo muestra un anillo de avance y "N/M", y arriba se destaca la más cercana ("Con N más la ganás"). `[SUPUESTO]` destacar una sola no es la lista "Para ganar" que sacó D72: lo mira Mauro.
- 2026-12-07: TASK-D4-42 (lote 57, REQ-F4-18 reescrito, DES-D4-30): en Tu plan la fila "Esta semana" pasa a ser un camino de siete paradas con el día, lo que toca y el estado; la sesión de hoy queda antes del camino. Mismos estados y colores de D71; TST-F4-047, 072 y 073 reescritos. `[SUPUESTO]` reemplaza a la fila de recuadros y hoy va en amarillo: lo mira Mauro. Para charlar: que el lector de pantalla diga también lo que toca cada día.
- 2026-12-07: TASK-D4-41 (lote 56, REQ-F7-15, DES-D4-29): radar de atributos en Mi perfil, primera reforma de la propuesta de interfaz (https://claude.ai/artifact/MsJcYj3wVcvt55kempvfdD; Mauro: "Dale seguí como querés"). El pentágono se suma arriba de la lista de atributos y no la reemplaza `[SUPUESTO]`. Siguen, de a un PR por reforma: camino de la semana en el Plan, medallas con progreso, tarjeta de cierre, fichas de la Biblioteca, constancia, mapa del cuerpo y serie en foco (crítica).
- 2026-12-07: TASK-F4-16 (lote 53, D105 `[SUPUESTO]`): el calentamiento antes de fuerza toma primero los ejercicios dinámicos de cada zona (`DINAMICOS_DE_ZONA` en `src/domain/calentamiento.ts`); los estiramientos sostenidos quedan para el cierre y las sesiones de movilidad. Mauro revisa la lista. Sigue de la revisión de contenido: textos de los tests, series de aproximación, bisagra para principiantes y salto mínimo de carga.

- 2026-12-07: TASK-F2-07 (lote 52): revisión de contenido con mirada de entrenador y de movilidad y postura (informe: https://claude.ai/artifact/EsZY8kmjNs2C6RHZdQuLZ8). Entraron 35 precisiones de técnica en pasos y errores de 30 fichas. Esperan a Mauro: progresión trabada en mancuernas y máquinas (PAR-30 y 32), calentamiento solo dinámico, series de aproximación, bisagra para principiantes, control de compensaciones en los tests, ítem de pelvis y 4 textos (EJ-001, 006, 081 y 151). Los 29 dibujos a corregir van por el hilo de imágenes.

- 2026-12-07: TASK-D4-36 (lote 51, séptima tanda): los 21 ejercicios que faltaban. Toda la biblioteca tiene ilustración. [SUPUESTO] para revisar con Mauro: los que se mueven de costado o girando van de frente o desde arriba con la misma figura (EJ-082, 083, 109, 127, 128, 131, 132, 133, 141, 146, 147 y 155), y los 90/90 (EJ-088, 119, 120 y 121) quedan aproximados.
- 2026-12-07: TASK-D4-35 (lote 50, sexta tanda: EJ-079, 086, 102, 115, 117, 122, 129, 130, 149 y 150). Quedan 21 ejercicios de movilidad y postura sin dibujo; casi todos se mueven de frente y la figura de costado los muestra mal: conviene charlarlo con Mauro antes de la séptima tanda.
- 2026-12-07: TASK-D4-34 (lote 49): la marca de las guías de los tests usa `--marca` (azul en el claro, amarillo en el oscuro), a pedido de Mauro.
- 2026-12-07: TASK-D4-33 (lote 48, D104): todas las guías de los tests llevan marca (puntos numerados en hombros e isquiotibiales; aro que acompaña a la figura en las demás) y el chequeo de postura dice "Qué mide" y "Qué buscás ver" (`OBJETIVOS_POSTURA` en `src/catalogo/guias.ts`). Los textos esperan el OK de Mauro.
- 2026-12-07: TASK-D4-32 (lote 47, quinta tanda: EJ-080, 084, 090, 099, 104, 110, 126, 152, 159 y 160). Quedan 31 ejercicios de movilidad y postura sin dibujo. En curso aparte: marca de los dibujos de los tests (Mauro elige el estilo) y textos "Qué mide" y "Qué buscás ver" del chequeo de postura (rama claude/guias-postura-…).
- 2026-12-07: TASK-D4-31 (lote 46, cuarta tanda: EJ-089, 091, 124, 136, 145, 153, 156, 157, 161 y 162) y TASK-D4-10 (imágenes guía de los tests: 5 de movilidad y 4 de postura, en `src/catalogo/guias.ts`). Quedan 41 ejercicios de movilidad y postura sin dibujo. Para charlar con Mauro: marcas de puntaje en torácica, cadera y tobillos, y una guía propia para la pelvis.
- 2026-12-07: TASK-D4-30 (lote 44): tercera tanda de ilustraciones propias, los 12 de fuerza sin ilustración de fuente abierta (EJ-004, 006, 015, 026, 030, 031, 040, 046, 055, 057, 071 y 075), con banda, tabla y plataforma como equipo nuevo de la figura. Mauro mergeó el PR #71 y pidió también los de fuerza. Espera que mire los dibujos.
- 2026-12-07: TASK-D4-29 (lote 43): segunda tanda de 10 ilustraciones propias de movilidad con la figura de contorno (EJ-097, 112, 113, 114, 116, 118, 137, 138, 143 y 144). Mauro aprobó la primera tanda (PR #70 mergeado) y pidió que también se dibujen los ejercicios de fuerza que no tienen ilustración de fuente abierta: es la tanda que sigue.

- 2026-12-07: D101 (TASK-D4-28, lote 42): Mauro eligió que los ejercicios sin ilustración de fuente abierta lleven la figura propia en estilo de contorno, dibujada por Claude, en tandas de 10 que él revisa. La figura de `src/ui/figura/` pasó de trazo grueso a contorno, y entró la primera tanda de movilidad (EJ-092, 093, 096, 105, 123, 125, 134, 135, 140 y 142). Van incluidas en la app (son poses, pesan muy poco). Capturas en `/mnt/project-files/argfit/diseno/lote42-tanda1-*.png`. Sigue: la segunda tanda, cuando Mauro apruebe esta.

- 2026-12-07: D100 (TASK-D4-27, lote 41): Mauro decidió que las ilustraciones nuevas se descargan aparte, sin subir PAR-72. Entran las 14 que quedaban del set de fuente abierta (3 de fuerza, 9 de movilidad y 2 de postura; 357 KB), que la persona baja con "Descargar ilustraciones" en la Biblioteca y quedan sin conexión; la app no pide nada a la red sin ese toque (excepción anotada en DES-D1-04 y DES-D1-05). Mauro eligió en la tarjeta que sea con botón y todas juntas. Sigue: las ilustraciones hechas con IA, revisadas una por una, por el mismo paquete.

- 2026-12-07: D99 (TASK-D4-26, lote 40): Mauro eligió incluir en la app las ilustraciones de fuente abierta de los demás ejercicios y subir PAR-72 a 1,2 MB, en vez de descargarlas aparte. Entran 37 ejercicios de fuerza más (63 de 78 con dibujo abierto; 124 SVG, 1.068 KB en total). El PR #65 (D98, los 26 básicos) ya está en main. Sin dibujo abierto: 15 de fuerza (por técnica, variante distinta, peso o porque el conjunto no los trae) y toda la movilidad y postura. Para decidir Mauro: "Curl con barra recta" usa un dibujo con barra EZ.

- 2026-12-07: D98 (TASK-D4-25, lote 38): Mauro acepta ilustraciones con licencia CC BY-SA 4.0 y pide incluir en la app las de 3 ejercicios básicos por grupo muscular; el resto se descargará aparte. Entraron 26 ejercicios (50 SVG de Everkinetic y Workout Guide, 353 KB; tope de PAR-72: 600 KB), con crédito en la ficha y en "Sobre la app". Investigación: https://claude.ai/artifact/Ha5wrEfg3szd46Xom8LKmw. Para decidir Mauro: la lista de básicos, si le gustan los dibujos y la descarga aparte del resto (cambia DES-D1-04 y DES-D1-05). Cobertura medida del conjunto: 71 de 78 de fuerza por nombre; movilidad y postura, unos 15 de 84.

- 2026-12-07: PR #37 mergeado (D73, TASK-F5-06, crítica): al cambiar de pantalla el foco va al título y la pestaña la nombra (REQ-F1-15), foco atrapado en el aviso del tope semanal y en el panel de ejercicios en celular, botón ocupado al guardar. Mauro dio el OK a los PR listos y pidió dejar como `[SUPUESTO]`, para charlar después, lo que no esté del todo claro: la lista está en §2.

- 2026-12-06: inspección de todo el proyecto con Max (informe: https://claude.ai/artifact/AZsL1opF63QiZsc9AcVz2h). PR #33: la ficha ya no guarda el aumento de peso de otro ejercicio, reparto de modelos para Max, remo invertido sin barra, importar rechaza referencias huérfanas, corte por dolor único. PR #34: carga por pantallas (JS inicial de 196,6 a 162,6 KB; tope 200) y "Alternativa sugerida" según el equipo. PR #35 (D71) y #36 (D72), del hilo de diseño: Plan, semana, misiones y Mi perfil con tarjetas.

- 2026-12-03: D64 (TASK-D4-21 y 22): Mauro mandó un diseño de referencia y dijo "Aplica ese diseño". Biblioteca en grilla de tarjetas (2 columnas en el celular) con ilustración o espacio limpio, lupa y botón de limpiar; Mi perfil con cabecera de nivel, barras de atributos e insignias de logros (candado en las pendientes). Sin avatar ni campana (la app no los tiene); las fotos siguen para antes del lanzamiento público. PR #26 (D63) mergeado.

- 2026-12-03: D63 (TASK-D4-20), segundo brief de v0: navegación sin duplicados. "Personaje" pasa a "Mi perfil" con barra de secciones (Personaje, Logros, Preferencias); "Semana y pausas" es parte del plan; se saca el pie "Más"; Términos queda en el aviso y en Mis datos. 5 pestañas (Mis datos sigue propia para exportar en 3 toques, REQ-F9-01; Mauro lo eligió). Las URL no cambian. Biblioteca y Evolución ya tenían buscador, filtros, ficha y estados vacíos.

- 2026-12-03: D62 (TASK-F4-08): Mauro pidió sacar de "Tu plan" la lista de 7 días de "Tu semana" con "Mover esta sesión". La semana se ve en la fila compacta y los días se eligen en "Días de tu rutina". REQ-F4-14 y TST-F4-037/038 reescritos; el modelo conserva los movimientos de sesión (sin pantalla). PR #24 (D61) mergeado.

- 2026-12-03: lote 15 (D61, TASK-F4-07): el día de cada sesión de la rutina se elige en "Días de tu rutina" y la movilidad y postura es un recuadro opcional con días propios que pueden repetir los de fuerza (`Plan.diasMovilidad`, opcional, sin migración). Crítica, dos verificadores críticos con sus fallas corregidas; queda para revisar hasta el OK de Mauro. La rutina propia sigue con sus 7 casillas.

- 2026-12-03: lote 14 en el PR #23 (TASK-D4-17 a 19): cuestionario con "Volver" y resumen editable, sesión de a un ejercicio y descanso con pausa. TASK-D4-17 y 18 son críticas y quedan para revisar. Para decidir: si el resumen puede cambiar las zonas sensibles sin la confirmación de REQ-F1-07.

- 2026-12-03: PR #22 (lote 12, D59) mergeado. Mauro: "hacele caso a v0 en todo menos las fotos" (D60). Lote 13: navegación de 5 pestañas con Evolución, tarjeta de hoy con semana compacta (REQ-F4-18) y filtro de tipo visible (REQ-F2-11). Siguen en el lote 14 (críticos): cuestionario con volver y resumen editable, y sesión de a un ejercicio. Sin datos que la app no tiene: intensidad, XP de la sesión y "semana N de 8". Fotos de ejercicios: mejora antes del lanzamiento público.

- 2026-12-03: lote 12 (D59, diseño de v0 de Mauro): paleta azul noche, azul argentino, amarillo sol y tiza; Barlow local; títulos en mayúsculas; navegación lateral desde 960 px; goniómetro "N de M sesiones" en Tu plan (REQ-F4-17). Quedan fuera del brief, para que decida Mauro: resumen editable del cuestionario, sesión de a un ejercicio, chips de filtro, pestaña Sesión, XP e intensidad en la tarjeta, "Semana N de 8" y calendario compacto.

- 2026-12-03: lote 10 (diseño: tema Fragua claro/oscuro, navegación inferior, selector de tema, emblema) y piloto de 10 ilustraciones SVG (TASK-D4-01 a 06) en un PR. Espera el OK de Mauro al piloto antes de TASK-D4-07 y 08, y los tramos del personaje antes de TASK-D4-11.

- 2026-12-03: plan de diseño visual e ilustraciones aprobado (D52 a D58, todas a; paleta Fragua). Specs: alcance 0.16.0, REQ-F1-13, REQ-F2-10, REQ-F7-13, `specs/diseno/D4-diseno-visual.md`, lotes 10 y 11 (TASK-D4-01 a 11). Doc: https://claude.ai/artifact/RmVeSm9WsHDQ7rSM3g778v

- 2026-12-02: plan del grupo de prueba aprobado (D47 a D51, alcance 0.15.0; doc https://claude.ai/artifact/LBiKCMNdNhfAZGg2g839bp). Lote 9 (TASK-F9-01 a 03) implementado: 940 tests.
- 2026-12-02: lotes 4 a 7 en el PR #14 (928 tests, 27 e2e), cada uno con dos verificadores críticos y sus fallas corregidas (historial). lb a kg al más cercano (D2 0.5.0).
- 2026-12-02: F12 (suscripción, cuentas y roles, post-MVP) con requisitos 0.3.1, diseño 0.1.1 y 6 TASK (lote 8) aprobados, en el PR #12. D43 = a (Google Play primero), D44 = a (cuenta externa, Google o correo), D45 = a (prueba gratis de 7 días), D46 = a (iPhone y web pagan por la web hasta estar en App Store). Proveedores de cuentas y de pago web como [SUPUESTO] a confirmar antes del lote 8.
- 2026-12-02: PR #11 mergeado (Fase 4 cerrada). D42: aviso, 7 preguntas y términos aprobados (REQ-F1-12). Lote 1 en curso.
- 2026-12-02: PR #10 mergeado (Fase 3 cerrada). Fase 4 en borrador: 39 TASK, 7 lotes.
- 2026-12-02: Fase 3 aprobada: "todas como recomendás" (D28 a D41, a). Enmiendas en alcance 0.12.0 y requisitos F1, F4 a F8.
- 2026-12-02: segunda revisión crítica de la Fase 3: fallas corregidas; D28 a D37 abiertas para Mauro; hueco de DES en F1, F2, F3, F10 y F11 detectado.
- 2026-12-02: revisión crítica de la Fase 3 (dos verificadores): fallas corregidas; D24 a D27 respondidas por Mauro, todas a).
- 2026-12-02: Fase 3, lote 2: `specs/diseno/F4-plan.md` (plantillas por huecos, verificadas en 184.320 combinaciones) y `F8-misiones.md`. D22 respondida: los obligatorios van completos con 3 series aunque pasen los minutos (F4 0.5.0). D23 respondida: b) bloque de 8 minutos tras la sesión más corta (F4 0.4.0).
- 2026-12-02: nivel de experiencia elegido por cada persona (PAR-59, alcance 0.9.0). D20 respondida (a): carga inicial sugerida según marca, nivel y zonas (REQ-F6-14, alcance 0.10.0).
- 2026-12-02: D21 (enmienda de la Fase 2): de 1 a 6 días por semana con tipos de rutina (cuerpo completo, torso/piernas, push/pull/piernas; PAR-58). Alcance 0.8.0, F1 0.2.0, F4 0.2.0.
- 2026-12-02: Fase 3, lote 1: `specs/diseno/D1-arquitectura.md`, `D2-datos.md` y `D3-motor-reglas.md`. Stack confirmado sin cambios. D19 respondida: a) recalcular siempre (PAR-11, REQ-F5-08, REQ-F7-04 y D3 enmendados).
- 2026-12-02: Fase 2 cerrada (PR #5).
- 2026-12-02: Fase 2 aprobada: lote 3 (F7 a F11) con D17 y D18. Sigue la Fase 3: stack, datos, motor de reglas y plantillas concretas por día.
- 2026-12-02: Fase 2, lote 2 (F2 a F5) aprobado, en el PR #4. Sigue el lote 3: F7 a F11 (personaje, misiones, mis datos, evolución y logros).
- 2026-12-02: Fase 2, lote 1 (F1 y F6) aprobado con D11 a D13. Sigue el lote 2: F2 a F5 (biblioteca con la lista de ejercicios para que Mauro la apruebe, evaluación, plan y registro).
- 2026-12-02: Fase 1 aprobada. Sigue la Fase 2: requisitos por feature, de F1 a F11.
- 2026-12-02: alcance 0.3.0: la app es para todo público; cada persona declara lugar, días y zonas sensibles, y las reglas se adaptan.
- 2026-12-02: alcance 0.2.0 con D1 a D6 respondidas (lesión lumbar, gimnasio, rutina plantilla o propia).
- 2026-12-01: borrador del alcance con 47 PAR y 11 features; preguntas D1 a D6 en su §5.
- 2026-12-01: investigación de mercado hecha (https://claude.ai/artifact/JR1L3DD4XPdXHavJGD4Mf9). Configuración de Claude Code adaptada de Infiltown (CLAUDE.md, agentes, skills, reglas, hooks, juez y control de specs en Node).

## 2. Lo que tiene que hacer Mauro
- Antes del lanzamiento público: contacto en los términos y revisión de un abogado y de un profesional de la salud (PAR-45).
- Supuestos para revisar y charlar (pedido de Mauro, 2026-12-07). Ninguno cambia el comportamiento hasta que lo decida:
  - Resuelto (D70, PR #42): importar compara cada fecha con lo más tarde entre la hora del dispositivo y el `maxAhora` del archivo, con un techo de 10 años que eligió Mauro.
  - Decidido por Mauro (2026-12-07, queda así): importar rechaza un plan que apunta a una versión de rutina que no existe, y una versión que apunta a una rutina que no existe (DES-D2-04).
  - Resuelto (D76, PR #42 y siguiente): Mauro decidió no filtrar por nivel; la alternativa de un nivel más alto lleva la marca "Intermedio" o "Avanzado", también en el corte por dolor.
  - Resuelto (D77, PR #44): la vuelta tras una pausa se mide por ejercicio (PAR-37), hasta 4 semanas de pausa cada 8 (PAR-56) y Resistencia "Provisorio" con una sola prueba (PAR-28).
  - Decidido por Mauro (2026-12-07, queda así): el escalón de PAR-37 (un paso menos de bajada si se entrenó el patrón en los últimos 13 días) no lo dan, ante la duda, las sesiones en curso, las de solo calentamiento, las series fuera de rango ni un ejercicio sin patrón conocido.
  - Decidido por Mauro (2026-12-07): se arregla en un lote de accesibilidad que con el aviso del tope semanal abierto no se llegue con teclado a la escala de dolor sin elegir antes "Cambiar la carga", que los botones de empezar del chequeo de zonas y "Hecha" no se anuncien ocupados y que las pantallas sin título dejen la pestaña en "ArgFit".
  - Resuelto (D90 y D91): importar rechaza el respaldo si el nivel, el objetivo, el lugar, el sexo, el equipo o las zonas sensibles no son valores que la app escribe, o si una pregunta respondida viene vacía o sin perfil.
  - Decidido por Mauro (2026-12-07, queda así): importar no cruza los días ni los minutos por sesión con las preguntas respondidas (siguen con su rango de 0 a 7 días y 0 a 600 minutos), ni controla que el equipo de casa venga cargado cuando el lugar es casa.
  - Resuelto (D92): importar rechaza el respaldo si las zonas de carga alta de un ejercicio propio no son las que la app guarda.
  - Resuelto (D95): importar rechaza el respaldo si una zona de dolor de una serie, del chequeo de una sesión o de una confirmación no es de las que la app escribe.
  - Resuelto (D96, Mauro: "validalo"): importar rechaza el respaldo si el chequeo de zonas de un día de descanso (`meta.chequeoDescanso`) no es el que la app guarda.
  - Decidido por Mauro (2026-12-07, queda así): "Mi reloj estaba mal" (REQ-F9-11, D93) se ofrece con más de 1 día de adelanto y la confirmación es la única traba; al corregir no se tocan los puntajes medidos ya guardados y `editarSesion` no sube la hora más alta registrada; una persona con el reloj atrasado a propósito puede usarlo para bajar la hora de referencia hasta su último registro; e importar un respaldo con registros de fecha futura vuelve a ofrecer la corrección.
  - Decididos por Mauro (2026-12-07, quedan así): "exportado" significa que se disparó la descarga; Borrar todo pide escribir BORRAR; "Pasar" un ejercicio de movilidad no se guarda; la media serie del volumen; sin fotos de v0 hasta confirmar origen y licencia (otro hilo investiga recursos gratuitos); el fondo de las ventanas emergentes.
  - Resuelto (Mauro, 2026-12-07): Borrar todo también borra la marca "ya viste tu personaje" (ya lo hacía al limpiar el almacenamiento del navegador; ahora lo fija el e2e TST-F9-007).
- Pendientes técnicos sin decisión: `leerHechos` lee tablas enteras (medido: no es lo que demora la apertura de la sesión).
  - Resuelto (Mauro, 2026-12-07): el test de rendimiento (TST-F5-031 y 032) mide desde el toque real, no desde que Playwright empieza a intentarlo; el tope sigue en 1 s. Medido con un año de datos: abrir la sesión tarda cerca de 0,5 s desde el toque (leer el historial, unos 0,2 s). La primera apertura del test ronda 1,2 s porque incluye el segundo toque en "Empezar"; por eso se mira la mediana.

## 3. Historial
(vacío)
