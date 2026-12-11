---
version: 0.15.0
---

# F10 · Evolución (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/requisitos/F10-evolucion.md`, PAR-21, PAR-24 y PAR-67. Gráficos en SVG propio, sin librería (D1, DES-D1-01). Lote 3 de la Fase 3.

Changelog: 0.15.0 (2026-12-11) DES-F10-05, pedidos de Mauro ("quiero que la figura tenga forma de un hombre musculoso, no detallado solo el contorno. Además, habría que agregar los abdominales oblicuos"; los abdominales centrales, "Dejalos juntos"; con sus dos imágenes de referencia, "Serian esas pero sin color al principio y pintados como los marcamos nosotros"): cada figura es un hombre musculoso como en las referencias, un solo trazo suave con cabeza, manos y pies, con cada músculo dibujado y sin color hasta que tiene series, y el trapecio se ve también de frente; el core se divide en abdominales y oblicuos (`seriesPorZona`, `nivelesZonas`, que reemplazan a `seriesPorZonaEspalda` y `nivelesEspalda`). 0.14.0 (2026-12-11) DES-F10-05, pedidos de Mauro ("La espalda deberia dividirse en sus musculos segun donde estan ubicados y ponerse de color segun lo que trabajan los ejercicios"; "Y se puede hacer que solo cargue cuando entra en la vision de mi pantalla?"): la espalda de la figura se divide en trapecio, espalda alta, dorsales y lumbares, cada zona con sus series (`seriesPorZonaEspalda`, `nivelesEspalda`), y la figura se llena recién cuando entra en pantalla; sin `etiqueta` ni `leyenda`, porque la ficha ya no la usa (DES-F2-01). 0.13.0 (2026-12-11) DES-F10-02: el gráfico de línea se dibuja y sella el punto más alto, idea original que eligió Mauro (TST-F10-009). 0.12.0 (2026-12-11) DES-F10-05 (idea original que eligió Mauro, 2026-12-11: "El 4 no. Lo demas si"): al aparecer, cada zona pintada del mapa del cuerpo se llena de abajo hacia arriba, primero la de más series; la misma figura sirve para la ficha de la biblioteca (DES-F2-01). 0.11.0 (2026-12-08) Pedido de Mauro: en DES-F10-01 el texto de la carga por ejercicio dice el progreso y la mejor marca en vez de repetir el título (REQ-F10-03), y en DES-F10-02 el eje, el dato único y la tabla del gráfico muestran el valor en la unidad ("79,16") y no en centésimas. 0.10.0 (2026-12-08) Pedido de Mauro: DES-F10-07 con el detalle en tarjetas (REQ-F10-10). 0.9.0 (2026-12-08) Pedido de Mauro: DES-F10-04 con el mapa a todo el ancho, flechas hasta 12 meses atrás y raya del período; DES-F10-07 con las sesiones cortadas marcadas (REQ-F10-08, REQ-F10-14). 0.8.0 (2026-12-08) Pedido de Mauro: DES-F10-03 sin gráfico de sesiones por semana ni historial reciente; DES-F10-04 con las semanas del período (REQ-F10-08 y REQ-F10-10). 0.7.0 (2026-12-08) D122: DES-F10-07, tocar un día del mapa de constancia (REQ-F10-14). 0.6.0 (2026-12-08) DES-F10-06: atributos plegables (REQ-F10-13). 0.5.0 (2026-12-07) DES-F10-05: mapa del cuerpo con lo trabajado (REQ-F10-12, reforma 3 de la propuesta de interfaz). 0.4.0 (2026-12-07) DES-F10-04: mapa de constancia de 12 semanas (REQ-F10-11, reforma 7 de la propuesta de interfaz). 0.3.1 (2026-12-07) D80: series por grupo con el secundario a media serie. 0.3.0 (2026-12-03) D66: DES-F10-03 resumen, sesiones por semana, series por grupo e historial. 0.2.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.2.0 (2026-12-02) Tercera revisión crítica: ejercicios con solo series de más de 10 reps y estados vacíos. 0.1.0 (2026-12-02) primer borrador.

## DES-F10-01 · Datos de cada gráfico

Cubre: REQ-F10-01, REQ-F10-02, REQ-F10-03, REQ-F10-04

Cada gráfico sale de una función pura de `domain/evolucion.ts` que devuelve una serie de puntos `{ fecha, valor, etiqueta }` ya filtrada por el rango elegido (3 meses, 6 meses, 1 año o todo, contados hacia atrás desde `ahoraEf`):

| Gráfico | Función | Un punto por |
|---|---|---|
| Atributo (REQ-F10-01) | `serieAtributo(puntajesMedidos, atributo, rango)` | cada fila de `puntajesMedidos` del atributo (un día con medida, o una semana para Disciplina), con las líneas de los rangos de PAR-21 |
| Test por mes (REQ-F10-02) | `testsPorMes(tests)` | el último test de movilidad completo de cada mes; tocar un mes abre el detalle por zona de ese test al lado del mes anterior (misma vista que DES-F3-03) |
| Carga por ejercicio (REQ-F10-03) | `serieEjercicio(series, ejercicioId, unidad)` | cada sesión con ese ejercicio: el mejor 1RM estimado de sus series de trabajo de 1 a 10 reps (PAR-24); en ejercicios por segundos o sin kg, el mejor tiempo o las mejores reps. En la unidad del perfil |
| XP por semana (REQ-F10-04) | `xpPorSemana(hechos, rango)` | cada semana (12 por defecto), con marca de cumplida o en pausa, usando la misma `xpTotal` de DES-D3-01 |

Las series marcadas para revisión (DES-D2-04) no entran en el 1RM. Un ejercicio con carga que solo tiene series de más de 10 reps muestra las reps máximas con la nota "el 1RM se calcula con series de 1 a 10 reps" (TST-F10-006). Sin datos en el rango elegido, cada gráfico muestra un texto que dice qué hace falta ("Hacé tu primer test para ver tu movilidad") en vez de un gráfico vacío.

El texto debajo del título de la carga por ejercicio no repite el título (pedido de Mauro, 2026-12-08): `resumenCarga(serie)` dice el progreso del período y la mejor marca, con la medida del gráfico (kg o lb, repeticiones o s): "De 80 a 92,5 kg en 10 sesiones. Mejor marca: 95 kg."; con una sola sesión, "1 sesión: 80 kg." `[SUPUESTO]` para Mauro: la redacción de ese texto.

## DES-F10-02 · Componente de gráfico accesible y rápido

Cubre: REQ-F10-05, REQ-F10-06

- `ui/Grafico` dibuja líneas o barras en SVG con `viewBox`, ancho 100 % del contenedor y alto fijo, así entra en 360 px sin scroll horizontal. Los puntos y las semanas cumplidas o en pausa se distinguen con forma o patrón además del color; colores con contraste AA en claro y oscuro.
- Cada gráfico tiene "Ver como tabla" (1 toque), con las mismas filas, y un resumen en texto para el lector de pantalla ("Fuerza: de 48 a 57 en 3 meses, rango C").
- Los valores del eje, el aviso de un solo dato y la columna de la tabla se muestran con el `formato` que le pasa cada gráfico; la carga por ejercicio pasa la unidad del perfil con coma decimal ("79,16" y columna "1RM (kg)"), nunca centésimas (pedido de Mauro, 2026-12-09).
- **La línea que se dibuja** (idea original que eligió Mauro, 2026-12-11): el punto más alto lleva además un aro del amarillo sol, su sello. Con movimiento, al aparecer el gráfico la línea se despliega de izquierda a derecha en 0,8 s, cada punto aparece cuando la línea llega a él (`data-t` y `--dibujo-t`, de 0 a 1) y al final el más alto y su aro caen como un sello. Solo transform y opacity, dentro de `prefers-reduced-motion: no-preference`; las barras no se animan (TST-F10-009).
- Rendimiento: las funciones recorren arrays en memoria (DES-D1-03); con más de 200 puntos, el dibujo agrupa por semana. Lo mide el e2e de 1 año de datos (PAR-67) con CPU ×4 más lenta y sin conexión: cada gráfico abre en menos de 1 s.

## DES-F10-03 · Período, resumen, series por grupo y detalle de una sesión

Cubre: REQ-F10-07, REQ-F10-08, REQ-F10-09, REQ-F10-10

- **Período:** `periodo(ahoraEf, "semana" | "mes" | "3meses")` da `{ desde, hasta }` en días lógicos: la semana en curso (lunes a domingo, DES-D2-07), las últimas 4 semanas o las últimas 13, contando la actual. Se recuerda por pestaña con `sessionStorage` (no es un dato personal).
- **Resumen:** `resumenPeriodo(sesiones, rachas, periodo)` cuenta las sesiones de fuerza con estado "completa" y las semanas cumplidas con la misma regla de la racha (REQ-F8-05). Sin plan, no muestra semanas cumplidas.
- **Sesiones por semana:** las muestra el mapa de constancia (DES-F10-04), con las semanas del período (`SEMANAS_DEL_PERIODO`: 1, 4 o 13) marcadas. Sin gráfico de barras ni tabla aparte (pedido de Mauro, 2026-12-08).
- **Series por grupo:** `seriesPorGrupo(series, periodo, fichas)` cuenta las series con `calentamiento: false` y sin marca de revisión (DES-D2-04), y suma 1 al grupo principal de su ejercicio y 0,5 a cada secundario (DES-F4-07, D80); movilidad y postura suman solo a "Movilidad". Ejercicios propios: "Ejercicio propio". Se muestra como barras horizontales ordenadas de mayor a menor, cada una con el número escrito (coma decimal solo si hace falta) y la unidad "series", con la aclaración "el secundario cuenta media serie"; sin gráfico de línea.
- **Detalle de una sesión:** `sesionesDelDia(sesiones, series, dia, versiones, unidad)` da las sesiones completas y las cortadas (`estado: "incompleta"`, con `cortada: true`) del día tocado en el mapa (DES-F10-07), en orden de inicio: nombre del día (de la foto de la versión), minutos (`fin − inicio`, redondeado) y ejercicios distintos, con las series hechas (reps × carga o segundos) sin calentamiento, en `DetalleSesion`. Sin lista aparte de últimas sesiones (pedido de Mauro, 2026-12-08).
- **Orden de la pantalla:** período, mapa de constancia del período, resumen, series por grupo y, debajo, los gráficos de atributos, test por mes, carga y XP que ya estaban (DES-F10-01). Estados: sin sesiones nunca, período sin sesiones y cargando ("Cargando tu evolución…"); si la lectura falla, "No pudimos leer tus datos" con reintentar.

## DES-F10-04 · Mapa de constancia

Cubre: REQ-F10-11

- `constancia(sesiones, ahoraEf, semanas = 13, pausas, atras = 0)` en `domain/evolucion.ts`: función pura que devuelve `semanas` semanas que terminan `atras` semanas antes de la actual de lunes a domingo, de la más vieja a la actual, con sus 7 días. Cada día dice `tipo` ("fuerza" si hubo una sesión de fuerza completa; si no, "movilidad" si hubo una de movilidad o de postura completa; si no, `null`), `hoy` y `futuro`. Devuelve también `diasEntrenados` (días distintos con `tipo`, sin contar los futuros).
- `src/features/evolucion/Constancia.tsx`: SVG con un cuadrado por día (columnas = semanas, filas = lunes a domingo) y las iniciales de los días a la izquierda. Fuerza en `--acento`, movilidad en `--acento` al 45 %, vacío en `--superficie-2`, hoy con borde `--texto`, futuro solo contorno. Debajo, la leyenda en texto.
- Accesible: `role="img"` con el total en el `aria-label` y, aparte, una lista solo para lector de pantalla con una línea por semana con sesiones ("Semana del 30 nov: 3 días de fuerza").
- `ConstanciaAncha` (en `Constancia.tsx`) mide el ancho con `ResizeObserver` y muestra las semanas que entran con un paso de 28 px (`semanasQueEntran`; 13 si no puede medir), con "← Antes" y "Después →" (y deslizar de costado, `touch-action: pan-y`) que corren el mapa de a una pantalla menos una semana, hasta 52 semanas contando la actual (`SEMANAS_MAXIMAS_CONSTANCIA`). Entre las flechas, el rango que se ve ("7 sep – 6 dic"). `ResumenEvolucion` lo muestra debajo del selector de período cuando hay alguna sesión completa; el total de arriba es `constancia(…, SEMANAS_DEL_PERIODO[id])` y una raya debajo marca las semanas del período que se ven. Al cambiar de período se vuelve a montar: vuelve a hoy y cierra el día abierto. Sin librerías nuevas.

## DES-F10-05 · Mapa del cuerpo

Cubre: REQ-F10-12

- `nivelesCuerpo(grupos)` en `domain/evolucion.ts`: función pura que recibe lo que devuelve `seriesPorGrupo` y da, para cada grupo de `GRUPOS_CUERPO` (los de `GRUPOS` menos "Movilidad"), un nivel de 0 a 3: 0 sin series y, si no, `ceil(3 × series / máximo)`, con el máximo tomado solo entre los grupos del cuerpo.
- `src/features/evolucion/MapaCuerpo.tsx`: SVG propio con dos figuras (de frente y de espaldas). De frente: Hombros, Pecho, Bíceps, Core y Cuádriceps. De espaldas: Hombros, Espalda, Tríceps, Glúteos, Isquiotibiales y Pantorrillas. Cada zona lleva `data-grupo` y `data-nivel`; el color es `--acento` con opacidad por nivel sobre una silueta en `--superficie-2`.
- Espalda dividida (pedido de Mauro, 2026-12-11): la zona de Espalda son cuatro, según dónde está cada músculo: trapecio (del cuello a los hombros, en punta hacia la mitad de la espalda), espalda alta (entre los omóplatos), dorsales (dos alas que se angostan hacia la cintura) y lumbares (sobre los glúteos); cada una lleva además `data-zona`. `zonasDeEjercicio` (en `domain/gruposMusculares.ts`) da las zonas de una ficha de fuerza con la regla de los grupos: las del primer músculo son principales y las de los demás, secundarias (trapecio y trapecio superior → Trapecio; espalda alta → Espalda alta; dorsales y serrato → Dorsales; lumbar y espalda baja → Lumbares; "espalda" sin precisar → las cuatro). `seriesPorZona(series, período)` cuenta con las mismas series que `seriesPorGrupo`: 1 por serie a cada zona principal y 0,5 a cada secundaria. `nivelesZonas` usa la misma escala que `nivelesCuerpo` (el grupo del cuerpo con más series); sin el detalle por zona, las cuatro toman el nivel de Espalda. El `aria-label` dice las zonas entre paréntesis ("Espalda 6 series (Dorsales 6, Espalda alta 3)"). Los grupos, el creador de rutinas y las barras siguen con Espalda entera. Las fichas de fuerza dicen qué parte de la espalda trabajan: remos, dorsales y espalda alta; dominadas y jalones, dorsales; pesos muertos y buenos días, espalda baja.
- Silueta musculosa (pedidos de Mauro, 2026-12-11, con dos imágenes de referencia: "Serian esas pero sin color al principio y pintados como los marcamos nosotros"): cada figura es un hombre musculoso de frente y de espaldas, con cabeza, brazos un poco abiertos con la mano, y pies, hombros anchos y cintura angosta. Es un solo `path` por figura (`.mapa-cuerpo-silueta`, `--superficie-2` con borde `--borde`), una curva suave (Catmull-Rom escrita como Bézier cúbicas) que pasa por la mitad derecha del contorno y su espejo; el dibujo es propio, con las proporciones de las referencias. Cada músculo es una zona con su forma (deltoides, trapecio de frente y de espaldas, pectoral, bíceps y tríceps, recto abdominal, oblicuos, cuádriceps, espalda alta, dorsales, lumbares, glúteos, isquiotibiales y las dos cabezas de la pantorrilla), separada de las vecinas por un hueco, como en las referencias. Sin series, la zona queda sin color y se ve solo su borde suave; con series se pinta según su nivel. Un trazo aparte (`.mapa-cuerpo-detalle`, sin relleno y sin grupo) marca la línea y los cortes del abdomen, el antebrazo, la rodilla, la tibia, la clavícula, la división del isquiotibial y el tendón de Aquiles; nunca se pinta.
- Core dividido (pedido de Mauro, 2026-12-11): la zona de Core son dos, abdominales (el recto abdominal, una sola zona: Mauro eligió no separar la parte alta de la baja porque los ejercicios no la separan) y oblicuos, a los costados; abdomen y diafragma → Abdominales, oblicuos → Oblicuos. Las zonas de la espalda y el core salen de `zonasDeEjercicio` con la misma regla; `seriesPorZona` y `nivelesZonas` las cuentan juntas, y sin el detalle por zona cada una toma el nivel de su grupo. El `aria-label` dice también las zonas del core ("Core 3 series (Oblicuos 3, Abdominales 1,5)").
- Accesible: `role="img"` con las series de cada grupo pintado en el `aria-label`, de mayor a menor; debajo, la leyenda en texto. Los números siguen en las barras y en la tabla.
- `ResumenEvolucion` la muestra arriba de las barras o de la tabla cuando algún grupo del cuerpo tiene series. Sin librerías nuevas.
- Mapa que se llena (idea original que eligió Mauro, 2026-12-11): cada zona pintada lleva `data-orden`, su lugar en `grupos` (de más a menos series) entre los grupos pintados, hasta 9; las zonas de la espalda usan el turno de Espalda. Con movimiento permitido, la zona espera vacía (`scaleY(0)`) hasta que la figura entra en pantalla (pedido de Mauro: `useALaVista` en `src/ui/`, con `IntersectionObserver` y un tercio de la figura a la vista, marca `data-visto`; sin el observador, se da por vista) y entonces crece de abajo hacia arriba (`scaleY` de 0 a 1 con `transform-origin` abajo, 560 ms); cada turno entra 90 ms después del anterior. Con movimiento reducido aparece quieta. Solo `transform`.

## DES-F10-06 · Atributos plegables

Cubre: REQ-F10-13

- `PanelAtributo` en `src/features/evolucion/Evolucion.tsx`, con el patrón de panel plegable de las misiones (`.panel-plegable`, DES-D4-14): un `h3` con un botón que lleva `aria-expanded` y `aria-controls`, y una región con el nombre del atributo que tiene `hidden` mientras está cerrada. El gráfico se arma solo al abrir.
- El encabezado dice "Nombre · N · rango X" o "Nombre · sin medidas", con la parte del estado en `--texto-suave`.
- `Evolucion` guarda en su estado la lista de atributos abiertos (vacía al entrar); no se escribe en ningún lado.
- Paneles sin tarjeta alrededor, separados por `--espacio-botones` (DES-D4-33), para que la vista cerrada ocupe poco.

## DES-F10-07 · Día de la constancia

Cubre: REQ-F10-14

- En `Constancia`, cada día con al menos una sesión completa es un `button` con `aria-pressed` y un `aria-label` con la fecha y la cantidad de sesiones; los demás siguen siendo celdas sin rol de botón. Cada celda tocable mide 24 px o más de lado, también en 360 px.
- El día elegido vive en el estado de la pantalla (ninguno al entrar) y no se escribe en ningún lado.
- Debajo del mapa, el título del día con "✕" para cerrarlo y una tarjeta por sesión completa o cortada (`DetalleSesion`, DES-F10-03): borde izquierdo del color del tipo (ámbar si es cortada), etiquetas "Fuerza"/"Movilidad"/"Postura" y "Cortada", el nombre del día de la rutina en Barlow Condensed, duración y ejercicios en grande, y por ejercicio su nombre, "N series" y las series como fichas, con las iguales seguidas juntas (`agruparSeries`). Un día con una cortada (`cortadas` en `DiaConstancia`) lleva una raya en diagonal en `--atencion` y se puede tocar aunque no se pinte.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Revisión y OK de Mauro.
