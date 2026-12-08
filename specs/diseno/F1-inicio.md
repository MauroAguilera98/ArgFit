---
version: 0.6.0
---

# F1 · Inicio y perfil (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Es código crítico (`CLAUDE.md`): datos personales y de salud (perfil, aptitud, zonas). Deriva de `specs/requisitos/F1-inicio-perfil.md`, PAR-47, PAR-48, PAR-57 y PAR-58. Los datos están en D2 (`perfil`, `aptitud`, `confirmaciones`, `meta.inicio`) y las reglas de modo prudente en D3 (DES-D3-05). Lote 3 de la Fase 3.

Changelog: 0.6.0 (2026-12-08) D122: DES-F1-07, barra y discos en Preferencias (REQ-F1-20). 0.5.0 (2026-12-08) D113 a D115: DES-F1-06, codo y muñeca separadas con el valor anterior en los hechos, condiciones con notas y horario de entrenamiento; orden y cuenta de toques del cuestionario con las dos preguntas nuevas. 0.4.0 (2026-12-07) D109: DES-F1-05, preferencia de series de aproximación. 0.3.1 (2026-12-07) D74: camino más corto de 29 toques, tope 30. 0.3.0 (2026-12-02) D42: textos aprobados y pantalla de términos (REQ-F1-12). 0.2.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.2.0 (2026-12-02) Tercera revisión crítica: el aviso deja exportar y borrar (D39, recomendada), botones que señalan lo que falta en vez de deshabilitarse, parseo de la edad, `puedeEntrenar` en todas las rutas de sesión. 0.1.0 (2026-12-02) primer borrador.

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
- **Orden del cuestionario:** objetivo, experiencia, lugar, equipo (solo en casa), días, horario, minutos, trabajo sentado, zonas, condiciones, sexo, unidades. Camino más corto: 20 toques en 11 pantallas; con aviso (1), edad (3) y aptitud (8) da 32 ≤ 33, y con el foco en el campo de edad que cuenta el test, 33.
- **Perfil ya listo:** la migración 2 marca "horario" como respondida si la persona ya había respondido los días, así que a quien ya tenía el perfil listo solo se le pide la pregunta de condiciones, y después ve el resumen (REQ-F1-14).

## DES-F1-07 · Barra y discos

Cubre: REQ-F1-20

- `perfil.barraDiscos` es **opcional**, como `perfil.seriesAproximacion` (DES-F1-05): `{ unidad, barra, discos }`, con la barra y los discos en centésimas de esa unidad (20 kg = 2000; 45 lb = 4500). Si falta, o si su `unidad` no es `perfil.unidades`, valen los valores por defecto de la unidad actual. Sin cambio de esquema ni migración (D2).
- `src/domain/discos.ts` (puro): `DISCOS_POSIBLES[unidad]` con la lista fija de REQ-F1-20 (cada disco guardado tiene que estar en ella, sin repetir, de mayor a menor), `BARRA_POR_DEFECTO`, `validarBarraDiscos(valor)` (barra entera, múltiplo de `PASO_VISTA` de la unidad, de 100 a 5000 en kg y de 200 a 11000 en lb; al menos un disco) y `barraYDiscos(perfil)`, que devuelve lo que usa la calculadora.
- En Preferencias (`EditarPerfil`), la fila "Mi barra y mis discos" muestra la barra y la lista de discos, y al tocarla, un campo numérico para la barra (con coma o punto) y una casilla por disco, con "Guardar". Guardar escribe solo `perfil.barraDiscos`.
- Al importar, un `barraDiscos` presente que no pase `validarBarraDiscos` rechaza el archivo entero (D91).
- Nada de `domain/progresion/`, `domain/plan.ts` ni `domain/recomendaciones.ts` lee `perfil.barraDiscos` ni importa `domain/discos.ts`: un test de arquitectura lo comprueba.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Revisión de dos verificadores críticos y OK de Mauro.
