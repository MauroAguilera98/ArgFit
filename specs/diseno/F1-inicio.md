---
version: 0.14.0
---

# F1 · Inicio y perfil (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Es código crítico (`CLAUDE.md`): datos personales y de salud (perfil, aptitud, zonas). Deriva de `specs/requisitos/F1-inicio-perfil.md`, PAR-47, PAR-48, PAR-57 y PAR-58. Los datos están en D2 (`perfil`, `aptitud`, `confirmaciones`, `meta.inicio`) y las reglas de modo prudente en D3 (DES-D3-05). Lote 3 de la Fase 3.

Changelog: 0.14.0 (2026-12-22) D155: DES-F1-13 nuevo, fuerza en pausa por síntomas (TASK-F1-20). 0.13.0 (2026-12-17) DES-F1-11: el recorrido pasa por Mis rutinas y la Biblioteca, vive en toda la app y muestra el avance como barras y "N/M"; burbuja con punta, pulso en el hueco y tipografía nueva (pedido de Mauro, TASK-F1-19, REQ-F1-23, TST-F1-122 y 123). 0.12.1 (2026-12-12) DES-F1-10: los avisos son de su pregunta, "Atrás" anula el guardado en curso y el campo de minutos con aviso se centra (revisión crítica de TASK-F1-16). 0.12.0 (2026-12-12) DES-F1-10: avisos del cuestionario en el pie fijo, "Recargar" y tope de espera del guardado (bug de un tester en Android, REQ-F1-05, TST-F1-105 a 108). 0.11.0 (2026-12-16) DES-F1-12: la aptitud vence tras 8 semanas sin entrenar o un año (D144, REQ-F1-24, TST-F1-115 a 121). Al unir main (#280) DES-F1-11 pasa a DES-F1-12. 0.10.0 (2026-12-16) DES-F1-11: recorrido de bienvenida que señala la pantalla real, hecho a mano (REQ-F1-23, ADR 0009). 0.9.0 (2026-12-11) DES-F1-02: la barra de progreso del cuestionario es una barra de pesas que se arma, idea original que eligió Mauro (TST-F1-046). 0.8.0 (2026-12-10) DES-F1-09: el sexo antes de la aptitud y la pregunta de embarazo según el sexo (REQ-F1-03, TST-F1-101 a 104). 0.7.0 (2026-12-09) D129: DES-F1-08, "Ninguna" primera y marcada de entrada, series de aproximación en un grupo aparte y minutos por sesión a medida (REQ-F1-05, 16, 18 y 22). 0.6.0 (2026-12-08) D122: DES-F1-07, barra y discos en Preferencias (REQ-F1-20). 0.5.0 (2026-12-08) D113 a D115: DES-F1-06, codo y muñeca separadas con el valor anterior en los hechos, condiciones con notas y horario de entrenamiento; orden y cuenta de toques del cuestionario con las dos preguntas nuevas. 0.4.0 (2026-12-07) D109: DES-F1-05, preferencia de series de aproximación. 0.3.1 (2026-12-07) D74: camino más corto de 29 toques, tope 30. 0.3.0 (2026-12-02) D42: textos aprobados y pantalla de términos (REQ-F1-12). 0.2.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.2.0 (2026-12-02) Tercera revisión crítica: el aviso deja exportar y borrar (D39, recomendada), botones que señalan lo que falta en vez de deshabilitarse, parseo de la edad, `puedeEntrenar` en todas las rutas de sesión. 0.1.0 (2026-12-02) primer borrador.

## DES-F1-01 · Aviso de salud, edad y cuestionario de aptitud

Cubre: REQ-F1-01, REQ-F1-02, REQ-F1-03, REQ-F1-04, REQ-F1-12

- **Aviso:** el texto vive en `src/catalogo/aviso.ts` con un número de versión. Al abrir, `app/` compara `perfil.aviso.version` (o `meta.inicio.aviso` si todavía no hay perfil) con la vigente; si no coincide, el router solo deja ver la pantalla del aviso (D39, respondida por Mauro: a), que trae además "Exportar mis datos" y "Borrar todo" (DES-D2-04) para cumplir P2 sin aceptarlo. Un solo botón "Acepto"; no hay "más tarde". Se guarda versión y fecha. Cambiar el texto sube la versión y vuelve a pedirlo, sin borrar nada. Los textos son los de F1 "Textos aprobados" (D42).
- **Términos y privacidad** (REQ-F1-12): pantalla de solo lectura con los 8 puntos, enlazada desde el aviso y desde el menú; vuelve con 1 toque. `aviso.ts` tiene una sola versión para el aviso y los términos: aceptar guarda las dos juntas, y cualquier cambio de texto pide aceptar de nuevo.
- **Edad:** campo numérico con teclado numérico, entero de 18 a 100, con el parseo de D2 (sin decimales ni exponente). Hasta que la edad es válida, el aviso aceptado y la edad viven solo en `meta.inicio` (no hay perfil). Con menos de 18: pantalla que explica que la app es para mayores, botón "Corregir la edad" y nada más; no se crea `perfil` ni se guarda ninguna respuesta de aptitud. Con 18 o más se crea `perfil` con el aviso y la edad en una transacción.
- **Aptitud:** una pantalla con las 7 preguntas de PAR-47, cada una con "Sí" y "No" sin nada elegido. "Seguir" está siempre habilitado: si falta alguna, mueve el foco a la primera sin responder, la resalta con texto ("Falta responder") y lo anuncia por `aria-live`. Es el mismo patrón en todos los formularios de la app (zonas, ejercicio propio). Se guarda una fila nueva en `aptitud` (nunca se pisa). Con algún sí: pantalla con la recomendación de consultar a un médico y aviso de que queda el modo prudente (DES-D3-05). Las preguntas y la pantalla con algún sí son las de F1 "Textos aprobados" (D42).
- **Salir del modo prudente:** en el perfil, "Un médico me dio el visto bueno" con confirmación; se guarda la fecha en esa fila de `aptitud`. "Volver a responder" crea otra fila; un sí nuevo sin visto bueno vuelve a prender el modo prudente desde la próxima sugerencia.

## DES-F1-02 · Cuestionario de perfil

Cubre: REQ-F1-05, REQ-F1-11

Una pregunta por pantalla; con respuesta única, tocar la opción guarda y avanza (1 toque); con varias, opciones más "Seguir" (2 toques o más). Cada respuesta se guarda en `perfil` al tocar, en su propia transacción.

| # | Pantalla | Toques en el camino más corto |
|---|---|---|
| 1 | Objetivo | 1 |
| 2 | Nivel de experiencia (con la línea de PAR-59) | 1 |
| 3 | Lugar | 1 |
| 4 | Equipo en casa (solo si eligió casa; al menos 1) | 0 con gimnasio, 2 con casa |
| 5 | Días por semana (1 a 6) | 1 |
| 6 | Minutos por sesión | 1 |
| 7 | Trabajo sentado | 1 |
| 8 | Zonas sensibles: chips de las 7 zonas y "Ninguna" (excluyente); "Seguir" sin respuesta señala lo que falta (DES-F1-01) | 2 ("Ninguna" + Seguir) |
| 9 | Sexo, con "Prefiero no decirlo" y "Saltear" | 1 |
| 10 | Unidades (kg elegido) y "Listo" | 1 |

Arriba de cada pregunta, "N de M" y la barra que se arma (idea original que eligió Mauro, 2026-12-11): el `progressbar` del cuestionario envuelve un dibujo de una barra de pesas (`src/ui/BarraArmando.tsx`, oculto para el lector, que lee el `progressbar`). Cada pregunta suma un par de discos, uno a cada lado, del más alto junto al tope al más bajo en la punta; el lugar del par siguiente se ve punteado. Al avanzar, solo el par nuevo entra deslizándose (el mismo movimiento de la barra de la semana, DES-D4-07); al volver con "Atrás" no se repite. Con la última pregunta la barra queda cargada y hace una repetición: sube y baja una vez. Solo transform, y nada con movimiento reducido (TST-F1-046).

(D40, respondida por Mauro: a) El peso corporal (opcional, 30 a 250 kg) se carga en el perfil, fuera del camino más corto, y se actualiza en el test de marcas; Fuerza lo pide para medirse.

(D114 y D115: DES-F1-06 suma las pantallas de horario y de condiciones y fija el orden y la cuenta vigentes: tope 33.) Camino más corto anterior (D74, elegir + Continuar): 17 toques en 9 pantallas. Con aviso (1), edad (2 dígitos + Seguir = 3) y aptitud (7 + Seguir = 8), el total desde el aviso es 29 ≤ 30. Lo cuenta un e2e (TST-F1-013).

- **Un perfil:** `perfil` tiene id fijo `"yo"`; no hay pantalla para crear otro. Para empezar de cero, "Borrar todo" (DES-D2-04).

## DES-F1-03 · Retomar a mitad y qué bloquea entrenar

Cubre: REQ-F1-06

- `meta.inicio` guarda el último paso completado. Al abrir con el inicio sin terminar, se va a la primera pantalla sin respuesta (las respuestas ya guardadas aparecen elegidas).
- `puedeEntrenar(perfil, aptitud)` (pura, en `domain/`) es falsa mientras falten aviso vigente, edad, una fila de aptitud o la respuesta de zonas. El botón "Empezar", "Cargar una sesión de otro día", el test de marcas y toda ruta que crea una sesión la consultan; sin ella, muestran qué falta con un acceso directo.

## DES-F1-04 · Editar el perfil y unidades

Cubre: REQ-F1-07, REQ-F1-08

- Cada dato se edita con la misma pantalla del cuestionario. La edad no acepta menos de 18.
- Cambiar zonas, lugar, equipo, días o minutos corre `recomendaciones` (DES-F4-06) y deja las propuestas para aceptar una por una antes de la próxima sesión; la rutina no cambia sola y el historial no se toca. Una zona nueva aplica desde la próxima sesión (la sesión en curso sigue con su foto del plan).
- Sacar una zona: pantalla con la lista de ejercicios que vuelven a proponerse (los de carga alta para esa zona en la biblioteca y la rutina); confirmar escribe una fila de `confirmaciones` de tipo sacar-zona con su `zona`.
- **Unidades:** cambiar kg ↔ lb cambia solo `perfil.unidades`. Las series guardan kg en centésimas y lo escrito (D2); se muestra lo escrito si coincide la unidad y, si no, la conversión con 1 lb = 0,45359237 kg redondeada al paso de visualización (0,25 kg o 0,5 lb). No se reescribe ninguna fila.

## DES-F1-05 · Preferencia de series de aproximación

Cubre: REQ-F1-16

- `perfil.seriesAproximacion` es un sí o no **opcional**: si falta vale "no", así los perfiles ya guardados y los respaldos viejos siguen valiendo sin cambiar el esquema (D2).
- En el cuestionario, la pantalla del nivel suma debajo de las tarjetas una casilla "Proponerme series de aproximación", con la frase "Una o dos series livianas antes de la primera serie pesada de un ejercicio, para entrar en calor con el mismo movimiento. No se registran.", solo con intermedio o avanzado elegido. "Continuar" guarda el nivel y la casilla en la misma escritura; con principiante guarda "no".
- En las preferencias, la fila "Series de aproximación" (Sí o No) figura solo con nivel intermedio o avanzado y se cambia con dos tarjetas, Sí y No. Cambiar el nivel a principiante escribe "no" en la misma transacción.
- Al importar, un valor presente que no sea sí o no rechaza el archivo entero (misma regla que el resto del perfil, D91); un "sí" con nivel principiante o vacío también, porque la app no lo escribe.

## DES-F1-06 · Codo y muñeca separadas, condiciones y horario

Cubre: REQ-F1-17, REQ-F1-18, REQ-F1-19

- **Zonas:** `ZONAS_CARGA` pasa a 8 valores, con `"codo"` y `"muñeca"` en el lugar de `"codo y muñeca"`. En la biblioteca, cada ejercicio que tenía la etiqueta combinada lleva las dos en `cargaAltaPara` y la misma lista de alternativas en `alternativas.codo` y `alternativas["muñeca"]`; `ALTERNATIVAS_PAR43` igual. El aviso de la prueba de flexiones usa hombro, codo o muñeca. Los datos guardados pasan por la migración 2 (DES-D2-08).
- **Valor anterior en los hechos:** `series.zonaDolor` y `confirmaciones.zona` guardan una sola zona y no se pueden partir en dos: conservan `"codo y muñeca"` (constante `ZONA_CODO_MUNECA_ANTERIOR`). Una sola función pura, `zonasDe(zona)`, la convierte en `["codo", "muñeca"]`, y la usa todo lo que aplica reglas a partir de una zona guardada (el modo estricto por dolor en una zona no declarada, DES-D3-05). Las pantallas no ofrecen el valor anterior para elegir; en el historial se muestra tal como se guardó.
- **Condiciones:** `src/catalogo/condiciones.ts` tiene la lista (`id`, nombre, detalle y notas por tipo de ejercicio) y `notasDeCondiciones(condiciones, tipo)`, pura, que devuelve los textos a mostrar. `perfil.condiciones` guarda `[]` (sin responder), `["ninguna"]` o los ids. La pregunta va después de zonas, con el mismo patrón de tarjetas con casilla y "Ninguna" excluyente. Las notas se muestran como texto informativo (no como alerta) en la ficha (movilidad: nota de movilidad; fuerza: nota de fuerza; postura: ninguna), arriba de la sesión de movilidad y postura y en el test de movilidad. Ninguna función de `domain/progresion/`, `domain/plan.ts` ni `domain/recomendaciones.ts` lee `perfil.condiciones`: un test de arquitectura lo comprueba.
- **Horario:** `perfil.horaEntrenamiento` guarda `""` (sin horario) o `"HH:MM"` de 24 horas, validado con una expresión exacta (`00:00` a `23:59`). La pregunta va después de días por semana, con un campo de hora nativo, "Saltear" (guarda `""`) y "Continuar". Tu plan muestra "Tu horario: HH:MM" en la tarjeta de la sesión de hoy solo si hay horario. En Preferencias, la fila "Horario de entrenamiento" permite cambiarlo o quitarlo. No hay notificaciones.
- **Orden del cuestionario:** sexo (antes de la aptitud, DES-F1-09), objetivo, experiencia, lugar, equipo (solo en casa), días, horario, minutos, trabajo sentado, zonas, condiciones, unidades. Camino más corto: 20 toques en 11 pantallas; con aviso (1), edad (3) y aptitud (8) da 32 ≤ 33, y con el foco en el campo de edad que cuenta el test, 33.
- **Perfil ya listo:** la migración 2 marca "horario" como respondida si la persona ya había respondido los días, así que a quien ya tenía el perfil listo solo se le pide la pregunta de condiciones, y después ve el resumen (REQ-F1-14).

## DES-F1-07 · Barra y discos

Cubre: REQ-F1-20

- `perfil.barraDiscos` es **opcional**, como `perfil.seriesAproximacion` (DES-F1-05): `{ unidad, barra, discos }`, con la barra y los discos en centésimas de esa unidad (20 kg = 2000; 45 lb = 4500). Si falta, o si su `unidad` no es `perfil.unidades`, valen los valores por defecto de la unidad actual. Sin cambio de esquema ni migración (D2).
- `src/domain/discos.ts` (puro): `DISCOS_POSIBLES[unidad]` con la lista fija de REQ-F1-20 (cada disco guardado tiene que estar en ella, sin repetir, de mayor a menor), `BARRA_POR_DEFECTO`, `validarBarraDiscos(valor)` (barra entera, múltiplo de `PASO_VISTA` de la unidad, de 100 a 5000 en kg y de 200 a 11000 en lb; al menos un disco) y `barraYDiscos(perfil)`, que devuelve lo que usa la calculadora.
- En Preferencias (`EditarPerfil`), la fila "Mi barra y mis discos" muestra la barra y la lista de discos, y al tocarla, un campo numérico para la barra (con coma o punto) y una casilla por disco, con "Guardar". Guardar escribe solo `perfil.barraDiscos`.
- Al importar, un `barraDiscos` presente que no pase `validarBarraDiscos` rechaza el archivo entero (D91).
- Nada de `domain/progresion/`, `domain/plan.ts` ni `domain/recomendaciones.ts` lee `perfil.barraDiscos` ni importa `domain/discos.ts`: un test de arquitectura lo comprueba.

## DES-F1-08 · "Ninguna" primero, series de aproximación aparte y minutos a medida

Cubre: REQ-F1-05, REQ-F1-16, REQ-F1-18, REQ-F1-22

- **"Ninguna" primero y marcada (D129).** En las pantallas de zonas sensibles y de condiciones del cuestionario, la tarjeta "Ninguna" es la primera de la lista. Mientras el campo no está entre las respondidas (`meta.inicio.respondidas`) y no hay un borrador de esa pantalla, el valor de entrada del borrador es `["ninguna"]`, y debajo del título va la línea `AYUDA_NINGUNA`: "Viene marcada "Ninguna". Si tenés alguna, marcala." `[SUPUESTO]`. Es solo el estado de la pantalla: `perfil.zonasSensibles` y `perfil.condiciones` siguen en `[]` hasta "Continuar", así que `faltaParaEntrenar`, `perfilListo` y el retomar (DES-F1-03) no cambian, y `validarRespuesta` tampoco (vacío sigue rechazado). Con el campo ya respondido se muestra lo guardado. Marcar una zona o condición quita "Ninguna"; marcar "Ninguna" quita las demás; desmarcar todo deja la lista vacía y "Continuar" pide la respuesta. Si el campo no está entre las respondidas pero el perfil ya trae zonas o condiciones (un respaldo importado), se parte de lo guardado y no se muestra la línea. **Toques que no cuentan:** como la pantalla llega con una respuesta ya marcada, un toque de más sobre "Continuar" podría guardarla sin que la persona la vea. Dos reglas lo evitan. (1) Mientras zonas o condiciones muestran "Ninguna" marcada de entrada (sin responder, nada guardado y sin que la persona haya tocado una tarjeta), "Continuar" no hace nada hasta que la pregunta lleve `ESPERA_ENTRE_PREGUNTAS_MS = 600` a la vista `[SUPUESTO]`, medido con un reloj que no retrocede desde que se montó o cambió la pregunta. (2) El cuestionario recuerda lo que la persona respondió en esa pantalla (`locales`, en orden) y todo lo que muestra o decide sale de la vista efectiva, que son los datos recibidos con esas respuestas aplicadas encima (`perfilEfectivo`, `respondidasEfectivas`): qué pregunta va, qué está respondido y qué valor se ve. Así, aunque los datos guardados lleguen tarde o antes de tiempo, una zona o condición recién guardada nunca se ve reemplazada por "Ninguna", ni al avanzar ni al volver con "Atrás". Mientras se guarda una pregunta, sus toques no cuentan. El botón no cambia de aspecto; lleva `data-espera="true"` mientras rige la espera o se está guardando. El camino más corto baja 2 toques (zonas y condiciones: solo "Continuar"); el tope de 33 no se toca. Preferencias no cambia: ahí no hay tarjeta "Ninguna" (sin ninguna marcada queda "Ninguna"). El ejercicio propio (`EjercicioPropio.tsx`) tampoco cambia: su "Ninguna" sigue sin marcar `[SUPUESTO]`.
- **Series de aproximación aparte (D129).** En la pantalla del nivel, la casilla de DES-F1-05 sale de la lista pegada a los niveles y va en un bloque propio (`grupo-opcional`): separado de la lista de niveles por `--espacio-tarjetas` y una línea fina, con el subtítulo "Opcional" (`h2`) y su tarjeta con casilla. Es un `fieldset` aparte con el subtítulo como leyenda, para que el lector de pantalla no la lea dentro del grupo "¿Qué nivel de experiencia tenés?". Los textos, cuándo aparece y qué guarda no cambian.
- **Minutos a medida (D129).** `perfil.minutosPorSesion` ya es un número; no cambia el esquema ni hace falta migración. `MINUTOS_FIJOS = [30, 45, 60]`, `MINUTOS_MIN = 20`, `MINUTOS_MAX = 180`, `MINUTOS_PASO = 5` y `MINUTOS_DE_ENTRADA = 90` en `src/domain/puedeEntrenar.ts`; `validarRespuesta` acepta en `minutos` un entero de 20 a 180 y, si no, devuelve `MENSAJE_MINUTOS` ("Los minutos por sesión van de 20 a 180."). El cuestionario muestra cuatro tarjetas con radio (30, 45, 60 minutos y "Personalizado"); con "Personalizado" elegido aparece debajo una fila "−", campo numérico con "min" y "+" (misma fila pareja que el aumento de peso de la ficha, DES-D4-33): los botones suman o restan 5 sin salir del rango y el campo admite cualquier entero del rango. Un perfil guardado con un valor que no es 30, 45 ni 60 muestra "Personalizado" elegido con ese valor. En Preferencias, la fila "Minutos por sesión" suma el radio "Personalizado" con el mismo campo. Al importar no cambia nada: el tope de sensatez de `minutosPorSesion` sigue siendo de 0 a 600 (DES-D2). El armador (DES-F4-01) ya toma los minutos como número: con más minutos entran más opcionales de la plantilla del día y nada más; la verificación de invariantes del armado suma los minutos 20, 90, 120 y 180 a los 30, 45 y 60.

## DES-F1-09 · El sexo antes de la aptitud y la pregunta de embarazo

Cubre: REQ-F1-03, REQ-F1-04, REQ-F1-06

- **Orden:** aviso → edad → sexo → aptitud → resto del perfil. `"sexo"` es el primero de `CAMPOS_PERFIL`; `Inicio` muestra `Perfil` con `soloCampo="sexo"` mientras falte la aptitud y el sexo no esté entre las respondidas. La pantalla del sexo no cambia (opciones y "Saltear").
- **Regla pura** en `src/domain/aptitud.ts`: `muestraEmbarazo(sexo)` es falsa solo con `"hombre"`; `preguntasAptitud(sexo)` da los índices visibles; `respuestasAptitud` arma los 7 booleanos con la oculta en `false`. El índice vive solo en `APTITUD_EMBARAZO` (`catalogo/aviso.ts`); `introAptitud(n)` cambia solo el número del texto aprobado, sin subir `AVISO_VERSION`. La validación, el foco y el anuncio cuentan solo las visibles.
- **Dato guardado:** la fila de `aptitud` suma el campo opcional `sinEmbarazo: true` cuando la pregunta no se mostró (sin índice, sin versión de esquema ni migración; las filas viejas valen como "se mostraron las 7"). `guardarAptitud` rechaza `sinEmbarazo` con un "sí" en esa respuesta y deja la fila nueva siempre última (fecha mayor que la anterior).
- **Volver a pedir:** `faltaPreguntaEmbarazo(ultimaAptitud(aptitudes), sexo)` es verdadera si la última fila tiene `sinEmbarazo` y el sexo actual la muestra. La usan `faltaAptitud` (inicio, que vuelve a mostrar el cuestionario aunque el inicio ya estuviera terminado: al cambiar el sexo en Mi perfil, el cuestionario toma la pantalla y al responder vuelve a Mi perfil) y `faltaParaEntrenar`. El aviso de Mi perfil queda como defensa extra y casi nunca se ve. Sale de los datos: sobrevive a recargar. El id de la respuesta se renueva si cambia qué preguntas se ven.
- **Importar:** `sinEmbarazo` solo acepta `true` y no con un "sí" en embarazo; `respuestas` tiene que tener 7 elementos; `fecha` y `vistoBuenoEn` no negativas (`ARGFIT-D2-RANGO`) ni más allá de la hora del dispositivo más el techo de 10 años de D70 (`ARGFIT-D2-FUTURO`): un respaldo hecho con el reloj adelantado se sigue importando. `guardarAptitud` lanza `ARGFIT-F1-FECHA` solo si la fila nueva no puede quedar última (una fecha previa absurda).
- `[SUPUESTO]` Textos: "Cambiaste el sexo: volvé a responder el cuestionario de aptitud para sumar la pregunta de embarazo." y el botón "Responder el cuestionario de aptitud".

## DES-F1-10 · Avisos del cuestionario a la vista y guardado que no traba

Cubre: REQ-F1-05

- **Causa (bug de un tester en Android, 2026-12-12):** el aviso de error de `Perfil` iba en el flujo, arriba del pie fijo (`.pie-eleccion`, `position: sticky`). En una pregunta más alta que la pantalla (el nivel con la casilla opcional, zonas, condiciones) quedaba debajo del pie y fuera de la vista: con el guardado fallando, "Continuar" parecía no hacer nada en todas las preguntas y "Atrás" sí andaba. Por qué falló el guardado en ese teléfono queda abierto `[NECESITA ACLARACIÓN: datos del tester]`.
- **Lugar:** el aviso de la pregunta (falta elegir, minutos fuera de rango, no se pudo guardar) va dentro de `.pie-eleccion`, arriba de la fila de "Atrás" y "Continuar", con `role="alert"`; el campo de minutos lo sigue nombrando con `aria-describedby`. La fila de botones no cambia (DES-D4-33).
- **Recargar:** con el guardado fallido el aviso dice `MENSAJE_ERROR_GUARDAR` y lleva un botón "Recargar" (`window.location.reload()`), secundario, en el mismo aviso. `[SUPUESTO]` Texto y que vaya siempre que falla, no solo al segundo fallo.
- **Tope de espera:** si `alResponder` no termina en `ESPERA_GUARDADO_MS` (8000) `[SUPUESTO]`, la pantalla deja de esperar y muestra el aviso de fallo; el resultado que llegue tarde de esa respuesta se ignora en la pantalla (los datos, si se guardaron, llegan por la lectura en vivo). Mientras espera, "Continuar" lleva `aria-busy`. Sin cambios en `data/` ni en lo que se guarda.
- **Avisos de su pregunta:** si la pantalla pasa a otra pregunta (por "Atrás", por un guardado tardío que llega por la lectura en vivo o porque el inicio reusa la pantalla), los avisos se borran. "Atrás" mientras guarda anula ese envío en la pantalla y libera "Continuar"; el guardado puede terminar igual en los datos `[SUPUESTO]`. Con el aviso de minutos fuera de rango, el campo se lleva al centro para que el pie no lo tape (PV-10).

## DES-F1-11 · Recorrido de bienvenida sobre Tu plan

Cubre: REQ-F1-23

- **Decisión:** ADR 0009. Formato "Señalar en la pantalla" (Mauro, 2026-12-16): un hueco sobre el elemento real y una burbuja con el texto. Hecho a mano, sin dependencias (ADR 0006). La decisión viaja en el pedazo de la pantalla del plan; la burbuja, en su propio pedazo, que se baja la primera vez que se abre (TASK-F1-19). Ninguno va en el JavaScript inicial.
- **Pasos** (`src/features/recorrido/recorrido.ts`, `PASOS`): cada uno apunta a valores de `data-recorrido` y dice en qué pantalla está (`ruta`): bienvenida (al centro, sin objetivo), `semana` (`.plan-medidor`, solo si se dibuja la barra), `hoy` (el enlace "Empezar sesión" o "Retomar la sesión de hoy"), `rutinas` (la sección "Mis rutinas" de la barra del Plan, `SubNavegacion`), `crear-rutina` (en `/plan/rutinas`, el enlace "Crear mi primera rutina" o "Crear otra rutina", con una lista numerada de 4 pasos para armar una rutina), `libro` (en `/biblioteca`, el libro de la guía para empezar), `/evolucion` + `/personaje` (un solo hueco que junta las dos pestañas) y `/mis-datos` (las pestañas de `NavegacionInferior`). Al abrirse se eligen los de la pantalla actual cuyo elemento está y ocupa lugar, y todos los de otras pantallas (`pasosVisibles`).
- **Varias pantallas:** el estado abierto vive en un almacén chico fuera de las rutas (`abierto.ts`, `useSyncExternalStore`). `RecorridoDelPlan` solo decide y lo abre; `RecorridoAbierto`, montado en `rutas.tsx` fuera del `Switch` (perezoso, la primera vez que se abre), dibuja la burbuja y sigue al cambiar de pantalla. Un paso con otra `ruta` la abre con `replace` (no suma al historial) y espera su elemento con `requestAnimationFrame` hasta 3 s (`ESPERA_OBJETIVO_MS`); mientras tanto la burbuja queda oculta y la capa con `aria-busy`. Si no aparece, el paso va al centro sin hueco. Los dos últimos pasos vuelven a Tu plan. Al cerrar, vuelve a "/" (con `replace`) y el foco va a su `h1`; "Ver Primeros pasos" vuelve a "/" y abre la guía encima, así "Volver" lleva a Tu plan. `AnuncioDeRuta` no le saca el foco a un diálogo modal a la vista.
- **Cuándo:** regla pura `debeMostrarRecorrido({ hayPlan, sesiones, visto, pedido })`: con plan vigente, si se pidió desde Ajustes; si no, solo con `visto === false` y 0 sesiones. Con las sesiones sin leer o un error al leerlas, no. `RecorridoDelPlan` decide una vez por visita a "/" (prop `recorrido` de `PlanRuta`, que solo pasa `rutas.tsx`: los tests de la pantalla no lo ven); sin plan espera a que se elija uno en la misma pantalla. Abrirlo dos veces es lo mismo que una.
- **Marca:** `argfit.recorridoVisto = "1"` en `localStorage` (como `argfit.personajeVisto`, D85); si leerla falla, `recorridoVisto()` da `null` y no se muestra solo. No está en D2 ni en la exportación; "Borrar todo" vacía `localStorage` (DES-D2-04). "Ver el recorrido" (tarjeta "Recorrido" de Ajustes, botón secundario) deja un pedido en memoria y lleva a "/"; "Saltear" y "Listo" marcan visto y olvidan el pedido.
- **Pantalla:** capa `position: fixed` en `document.body` (portal), z-index 30, que no deja tocar la app. El hueco es un rectángulo fijo 6 px más grande que el elemento, con borde `--primario` y una sombra que oscurece el resto (el mismo tono que `.ventana-fondo`); al llegar a un paso, un borde amarillo sale de él dos veces (opacidad y escala, 1,4 s). La burbuja va del lado del elemento con más lugar, a 12 px, con alto máximo de ese lugar; la bienvenida va al centro sobre el fondo oscuro. Radio 16 px, borde `--superficie-2`, sombra más marcada que la de las tarjetas y una punta (cuadrado girado de 16 px) que apunta al centro del hueco, medida en cada pintada. Si el texto no entra, se desplaza el cuerpo y los botones quedan a la vista. Antes de medir, `scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" })`; se vuelve a medir con `resize`, `scroll` y `ResizeObserver`. Sin transiciones de posición.
- **Avance y textos:** arriba, una barra de 6 px por paso (`--superficie-2`; las hechas y la actual, llenas de `--primario`) y "N/M" en `--fuente-titulos` con números tabulares. Al pasar de paso, la barra actual se llena de izquierda a derecha (`scaleX`, 450 ms), el número entra de arriba (220 ms) y el texto entra de abajo (150 ms, opacidad y 6 px); la burbuja aparece con opacidad y escala de 0,96 (180 ms). Con movimiento reducido no se anima nada (regla global de `tema.css`). Título h2 de 1,5 rem; texto de 1 rem con interlineado 1,5 en `--texto-suave`; la lista de pasos numerada en círculos de 24 px `--primario`. "Saltear" es un botón de texto, sin borde; "Siguiente" es el primario, a la derecha, con una flecha; en el último paso, "Ver Primeros pasos" ocupa su fila arriba de "Atrás" y "Listo".
- **Accesibilidad:** la burbuja es `role="dialog"` `aria-modal`, con título y texto (con la lista) enlazados; la barra y "N/M" van con `aria-hidden` y el lector oye "Paso N de M" (`.solo-lector`). El foco entra en cada paso cuando la burbuja se ve y queda atrapado (`useFocoAtrapado`); Escape no cierra (DES-D4-23). Al cerrarse, el foco va al `h1` "Tu plan". Botones de 44 px con 8 px entre ellos.
- **e2e:** `e2e/recorrido.spec.ts` compara el hueco con la caja de su elemento (±1 px) en un Pixel 7 y a 1280 × 800, que la burbuja no lo tape, y que los pasos de Mis rutinas y la Biblioteca abran esas pantallas sin sumar al historial. Los demás e2e arrancan con la marca puesta (`storageState` en `playwright.config.mjs`).
- `[SUPUESTO]` Textos de los pasos y de la tarjeta de Ajustes ("Mirá de nuevo lo básico de la app, paso a paso, sobre tu plan."). Si hoy no hay sesión (día libre o ya terminada), el paso de "Empezar sesión" se saltea.

## DES-F1-12 · La aptitud vence: 8 semanas sin entrenar o un año

Cubre: REQ-F1-24 (D144, PAR-83, PAR-84)

- **Regla pura** en `src/domain/aptitud.ts`: `aptitudVencida(ultima, ultimoEntreno, ahora)` con `DIAS_SIN_ENTRENAR_APTITUD = 56` (PAR-83) y `DIAS_VIGENCIA_APTITUD = 365` (PAR-84). Cuenta con `diasSinEntrenar` (días lógicos, PAR-55): vence con 365 días desde el día de la última respuesta, o con 56 desde lo último entre ese día y el de la última sesión de fuerza terminada. Sin respuesta no vence (falta, que es otra cosa); una fecha futura o que no se puede contar (1e300, NaN) no vence, así una respuesta nueva siempre la apaga.
- **Lectura** en `src/data/inicio.ts`: `leerAptitudVencida(db, ahora)` lee la aptitud, `meta.maxAhora` (hora efectiva, `horaEfectiva`), la última sesión de fuerza `completa` o `incompleta` por el índice `[tipo+diaLogico]` y si hay alguna sesión `en curso`. Con una sesión en curso, de fuerza o de movilidad, da falso: una sesión empezada no se corta. Una fuerza `cargando despues` todavía no cuenta como entrenada ni como sesión en curso (no tiene cierre por abandono). Es una lectura suelta, fuera de `leerEstadoInicio`: la lectura en vivo del inicio no observa sesiones ni `maxAhora`, así guardar una serie no vuelve a armar las pantallas.
- **Dónde se mira** (`src/app/rutas.tsx`, `useEstadoConVencimiento`): al abrir la app, al volver a ella (`visibilitychange`), al cambiar la última respuesta y con `EVENTO_REVISAR_APTITUD` (`src/app/eventos.ts`). Suma `aptitudVencida: true` al `EstadoInicio` (campo opcional; ausente = no vencida). Hasta la primera vuelta no se muestra nada, como hasta leer el inicio. Una respuesta nueva (otro id) no se toma como vencida mientras se vuelve a mirar. `[SUPUESTO]` Si la lectura falla, no se da por vencida.
- **Volver a pedir:** `faltaAptitud` (inicio) y `faltaParaEntrenar` (cuarto argumento) suman la marca, con el mismo recorrido que DES-F1-09: `Protegida` monta `Inicio`, que muestra `Aptitud` en vez de la pantalla; al responder, `guardarAptitud` guarda una fila nueva con la hora efectiva (la anterior queda) y se vuelve a donde estaba. La recomendación médica y el modo prudente, como siempre.
- **Al empezar:** `empezar` de `SesionRuta` vuelve a mirar `leerAptitudVencida` antes de crear la sesión de fuerza (la app pudo quedar abierta mientras vencía); si venció, no crea nada y emite `EVENTO_REVISAR_APTITUD`, y el inicio toma la pantalla. `SesionRuta` con la marca lleva a `/inicio`.
- **Importar:** sin cambios; las fechas viejas se importan como están y el vencimiento sale de ellas.

## DES-F1-13 · Fuerza en pausa por síntomas

Cubre: REQ-F1-25 (D155)

- **Regla pura** en `src/domain/aptitud.ts`: `bloqueadaPorSintomas(aptitudes)`, con la última respuesta y `APTITUD_BLOQUEAN` (posiciones 1 y 2 de `APTITUD.preguntas`). Es más estrecha que `modoPrudenteActivo`, que sigue prendido a la vez.
- **Dónde frena**: `SesionRuta`, después de buscar una sesión en curso y antes de armar la previa. La pantalla es `FuerzaEnPausa`. La prueba de resistencia ya no se toma con el modo prudente (REQ-F3-03).
- **Textos**: `APTITUD.conSintomas` y `APTITUD.urgente`, en la recomendación del inicio, en la de Mi perfil y en `FuerzaEnPausa`. `AVISO_VERSION` pasa a "2" y la "1" sigue entre las que un respaldo puede traer.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Revisión de dos verificadores críticos y OK de Mauro.
