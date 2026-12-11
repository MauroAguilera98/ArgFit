---
version: 0.12.0
---

# F2 · Biblioteca de ejercicios (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/requisitos/F2-biblioteca.md` 0.3.1 (lista de 162 ejercicios aprobada en D14), PAR-31, PAR-34 y PAR-43. La biblioteca es datos del bundle (D1, `src/catalogo/`); lo que edita la persona va en D2 (`ajustesEjercicio`, `ejerciciosPropios`). Lote 3 de la Fase 3.

Changelog: 0.12.0 (2026-12-11) D138: DES-F2-04, la carga mínima de un ejercicio con barra sale del peso de la barra de Preferencias. 0.11.1 (2026-12-10) DES-F2-07: ruta nueva del módulo de la búsqueda (DES-D1-02). 0.11.0 (2026-12-10) DES-F2-03: el panel "Añadir ejercicios" usa la misma búsqueda por todos los campos (REQ-F4-22, pedido de Mauro). 0.10.0 (2026-12-10) DES-F2-03: el buscador de la Biblioteca compara cada palabra con el nombre, el equipo, los músculos y las partes del cuerpo, y pone primero las coincidencias por nombre (REQ-F2-04, pedido de Mauro). 0.9.0 (2026-12-09) DES-F2-07: la búsqueda de la Biblioteca vive en memoria fuera de la pantalla, vuelve con la lista y se borra desde la barra de pestañas (REQ-F2-17, pedido de Mauro). 0.8.0 (2026-12-09) DES-F2-03: tres filtros sin nombres repetidos (patrón solo de fuerza, parte del cuerpo con tabla fija y equipo), opciones según lo ya elegido y limpieza al cambiar el tipo; DES-F2-05 pasa de cuatro `select` a tres (pedido de Mauro, REQ-F2-04). 0.7.0 (2026-12-09) DES-F2-02: `alternativaPara` recorre solo las listas de las zonas a evitar que el ejercicio carga (antes, todas las del ejercicio en su orden), no devuelve nunca otro patrón y prefiere el mismo músculo principal; la marca de carga alta de la rutina usa la misma elección (pedido de Mauro, bug de la sentadilla frontal con rodilla). 0.6.0 (2026-12-09) DES-F2-06: la cuenta de resultados va en el renglón de "Más filtros" (REQ-F2-16, pedido de Mauro) y DES-F2-02 fija "Ver alternativa" al pie de la tarjeta (pedido de Mauro: "Bajalo siempre"). 0.5.0 (2026-12-07) DES-F2-05: filtros plegados en "Más filtros" (REQ-F2-15, reforma 6 de la propuesta de interfaz). 0.4.2 (2026-12-07) DES-F2-02: el lector de pantalla lee "Nivel:" antes de la marca. 0.4.1 (2026-12-07) DES-F2-02: la marca de nivel también va en la alternativa del corte por dolor. 0.4.0 (2026-12-07) D76: marca de nivel en la alternativa (DES-F2-02). 0.3.0 (2026-12-03) D65: `disponible` con la máquina multiuso. 0.2.1 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.2.0 (2026-12-02) Tercera revisión crítica: alternativa que excluye la zona del dolor, caso sin alternativa, ejercicio retirado que no se suma, "sin resultados" y "Guardar" que señala lo que falta. 0.1.0 (2026-12-02) primer borrador.

## DES-F2-01 · La biblioteca como datos tipados

Cubre: REQ-F2-01, REQ-F2-08, REQ-F2-09

- `src/catalogo/biblioteca.ts` exporta un arreglo de `Ejercicio` (tipo en `domain/tipos.ts`): `id` (`EJ-NNN`), `nombre`, `tipo`, `patron` o `zona`, `musculos`, `equipo`, `lugar`, `nivel`, `cargaAltaPara` (lista de zonas, vacía = "ninguna"), `paso` (kg, o `"reps"` / `"segundos"`), `cargaMinima` (D2), `alternativas` (por zona, ids), `pasos` (1 a 5 textos), `errores` (0 a 3), `cuandoParar`. Va en su propio chunk (≈ 60 KB) y en el precache del service worker (DES-D1-04), así está completa sin conexión desde la instalación.
- **Test de la ficha:** recorre los 162 y falla si falta un campo, si `pasos` tiene más de 5, si `errores` más de 3, si `cuandoParar` no menciona dolor de 4 o más o punzante, o si un id de `alternativas` no existe.
- **Ids que no se reutilizan:** `src/catalogo/retirados.ts` lista los ids retirados con su último nombre. Un test falla si un id de la biblioteca está en retirados, si hay ids repetidos, o si un id que estuvo en la versión anterior (`src/catalogo/ids-historicos.json`, que solo crece) desaparece sin pasar a retirados.
- `nombreDe(id)` busca en la biblioteca, después en retirados y después en `ejerciciosPropios`; los registros guardan solo `ejercicioId`, así un renombre se ve en todo el historial y la carga, las reps y la XP no cambian.
- Los ejercicios propios usan ids `P-<uuid>`, que nunca chocan con `EJ-`.

## DES-F2-02 · Filtros por lugar, equipo y zonas, y alternativas

Cubre: REQ-F2-02, REQ-F2-03, REQ-F2-05

- **Marca de nivel (D76).** `marcaDeNivel(experiencia, nivelDelEjercicio)` (pura, en `domain/disponible.ts`) devuelve `null` o `{ texto: "Intermedio" | "Avanzado", tono: "amarillo" | "rojo" }`: principiante con intermedio → Intermedio amarillo; principiante con avanzado → Avanzado rojo; intermedio con avanzado → Avanzado amarillo; el resto, `null`. `alternativaPara` no filtra por nivel. Un componente de `ui/` (`MarcaNivel`) la dibuja como una etiqueta con el texto del nivel, precedido por "Nivel:" que solo lee el lector de pantalla; va junto al nombre de la alternativa en la tarjeta y la ficha de la biblioteca, en "Tu plan", en el creador de rutinas y en la alternativa que la sesión ofrece al cortar un ejercicio por dolor (la ruta de la sesión le pasa a la pantalla el nivel de la persona; sin ese dato no se dibuja la marca). El amarillo es `--primario` con texto azul noche y el rojo es `--peligro`, los dos con contraste AA en claro y oscuro.
- `disponible(ejercicio, perfil)` (pura): el lugar coincide (o es "gimnasio y casa") y, en casa, el equipo del ejercicio está entre el declarado; peso corporal siempre. Con "máquina multiuso" declarada, también los de polea y los de `EN_MULTIUSO` (EJ-011, EJ-022 y EJ-028), aunque sean de gimnasio (D65). Es el mismo filtro que usan el armador (DES-F4-01), las alternativas (DES-D3-04) y las recomendaciones (DES-F4-06).
- `alternativaPara(ejercicio, zonas, perfil, bloqueos, zonaDolor?)`: las zonas a evitar son las declaradas más la del dolor recién reportado y, si el propio ejercicio está entre los bloqueados por dolor, todas las de su `cargaAltaPara` (del bloqueo no se guarda la zona: se evita todo lo que carga, como con el dolor en "otra" zona; `[SUPUESTO]`, TST-F2-047). Las **candidatas** son los ejercicios disponibles, sin carga alta para ninguna zona a evitar, no bloqueados, distintos del ejercicio y **del mismo patrón** (REQ-F2-03). Las **listas** que se miran son, en este orden y sin repetir: la de la zona del dolor (si el ejercicio no trae lista para esa zona, la de PAR-43) y después las de las zonas a evitar que el ejercicio carga, en el orden de `cargaAltaPara` del ejercicio. Las listas de las zonas que no están entre las zonas a evitar no se miran (las de un ejercicio pausado por dolor sí, porque todas sus zonas se evitan). Devuelve, en este orden: (1) la primera candidata de esas listas que comparte el músculo principal del ejercicio (`musculos[0]` del ejercicio está entre los `musculos` de la candidata); (2) la primera candidata de esas listas; (3) la primera candidata en el orden de la biblioteca que comparte el músculo principal; (4) la primera candidata en el orden de la biblioteca; (5) `null`, y `reaccionDolor` corta sin alternativa y lo dice (DES-D3-04). Nunca devuelve un ejercicio de otro patrón. `[SUPUESTO]` la preferencia por el músculo principal (pasos 1 y 3). La elección es una función pura compartida (`elegirAlternativa`, en `domain/progresion/zonas.ts`) que también usa la marca de carga alta de la rutina (`marcarCargaAlta`, DES-D3-05), con las zonas declaradas que el ejercicio carga; si el ejercicio de la rutina está pausado por dolor, la marca tampoco sugiere una alternativa de carga alta para ninguna de sus zonas. Quien revisa una rutina importada (`revisarRutina`, DES-F4) pide la alternativa con los mismos datos que la Biblioteca: el propio ejercicio solo cuenta como pausado si lo está, así que las dos pantallas ofrecen la misma alternativa.
- **Test de cobertura** (REQ-F2-03): para cada lugar, patrón y zona hay al menos 1 ejercicio disponible sin carga alta para esa zona; y para cada ejercicio, cada combinación de zonas declaradas (2⁷ = 128) y cada zona de dolor, `alternativaPara` devuelve algo o el test lista el caso. Los casos sin alternativa sin bloqueos se resuelven en la biblioteca antes de la Fase 5; con bloqueos, el `null` es válido.
- En la lista y en la ficha, un ejercicio con carga alta para una zona declarada muestra una etiqueta con el nombre de la zona (texto, no solo color) y un botón "Ver alternativa" (1 toque).
- **"Ver alternativa" al pie (pedido de Mauro, 2026-12-09).** En la tarjeta de la lista, la etiqueta de carga alta y el botón van en un bloque propio (`.tarjeta-aviso`) empujado al borde de abajo de la tarjeta (`margin-top: auto`): la etiqueta en su renglón y, debajo, el botón "Ver alternativa" a todo el ancho, así queda a la misma altura en las tarjetas de una fila aunque el nombre de las zonas ocupe 1 o 2 renglones. Al abrirlo, el texto de la alternativa y su marca de nivel (D76, que sigue siendo lo último de la tarjeta) aparecen debajo del botón y la tarjeta crece. `[SUPUESTO: con la alternativa abierta el botón queda arriba de ella, para no cambiar D76]`

## DES-F2-03 · Buscar y filtrar

Cubre: REQ-F2-04

- Al cargar el chunk se arma un índice en memoria: nombre normalizado (minúsculas, sin tildes con `normalize('NFD')` y sin diacríticos) y los valores de cada filtro.
- Filtros (`Filtros` en `buscar.ts`): `tipo`, `patron`, `parte` y `equipo`. Ya no hay `musculo` ni `zona`.
- `patron`: sus opciones salen solo de los ejercicios de fuerza (acondicionamiento, bisagra de cadera, core, empuje, piernas y tirón). El `patron` de movilidad es la zona y el de postura repite el tipo: ninguno se ofrece ahí.
- `parte` (parte del cuerpo): tabla fija `PARTE_POR_MUSCULO` en `src/features/biblioteca/partesDelCuerpo.ts`, solo para este filtro (no toca `gruposMusculares.ts` ni el catálogo). 16 partes: Abdomen (abdomen, oblicuos, diafragma), Aductores, Antebrazos y muñecas (antebrazos, muñecas), Bíceps, Cadera (cadera, flexores de cadera), Columna torácica (columna torácica, columna), Cuádriceps (cuádriceps, piernas), Cuello (cuello, trapecio superior, elevador de la escápula, flexores profundos), Espalda (espalda, espalda alta, dorsales, trapecio, serrato), Espalda baja (espalda baja, lumbar), Glúteos, Hombros (hombros, hombros posteriores), Isquiotibiales, Pantorrillas y tobillos (pantorrillas, sóleo, tibial, tobillos), Pecho (pecho, pectoral) y Tríceps. "corazón y pulmón" no tiene parte. Un ejercicio tiene las partes de todos sus músculos y, si es de movilidad, también la de su zona (`patron`). Un test recorre el catálogo: todo músculo y toda zona de movilidad está en la tabla o en la lista de los que no tienen parte, para que uno nuevo rompa el test. `[SUPUESTO]` los nombres y el agrupado.
- Ningún nombre se repite entre las listas ni con los tipos (comparados sin mayúsculas ni tildes): lo comprueba un test sobre el catálogo real.
- `opcionesDeFiltros(indice, filtros)`: para cada filtro plegado devuelve las opciones con al menos 1 resultado junto con el tipo y los otros filtros elegidos, sin contar ese mismo filtro ni el texto. El `select` de un filtro sin opciones no se dibuja. Las opciones se muestran con la primera letra en mayúscula.
- `ajustarFiltros(indice, filtros)`: si lo elegido no tiene resultados (pasa al cambiar el tipo), quita en orden patrón, parte y equipo hasta que haya. Se aplica en cada cambio de tipo o de filtro.
- Búsqueda por texto en la Biblioteca (`buscar(indice, texto, filtros, "todo")`): el texto normalizado se parte en palabras por espacios. Un ejercicio entra si cada palabra es subcadena de su nombre, de su equipo, de alguno de sus `musculos` o de alguna de sus partes del cuerpo (todo normalizado; el índice guarda esos textos ya normalizados en `donde`). Orden: primero los que tienen todas las palabras en el nombre y después el resto; dentro de cada grupo, el orden del catálogo. El patrón y el tipo no se comparan con el texto. El cuarto parámetro vale `"nombre"` por defecto (el texto entero como subcadena del nombre). El panel "Añadir ejercicios" (`PanelEjercicios.tsx`, DES-F4-07) también llama con `"todo"`, junto con su tipo y sus grupos; su etiqueta pasa de "Buscar por nombre" a "Buscar ejercicio" y su texto de ayuda a "Nombre, equipo o músculo" (REQ-F4-22).
- En `Biblioteca.tsx` el campo lleva el texto de ayuda "Nombre, equipo o músculo" (`placeholder`; la etiqueta sigue siendo "Buscar ejercicio") y, sin resultados con texto, el título dice "No encontramos ejercicios con esa búsqueda" (antes "con ese nombre"). La búsqueda guardada (DES-F2-07) no cambia: sigue siendo el mismo `texto`.
- Búsqueda por subcadena sobre el nombre normalizado (o sobre todos los campos, en la Biblioteca) más filtros por tipo, patrón, parte del cuerpo y equipo, combinados con Y. Con 162 ejercicios es un recorrido lineal: muy por debajo de 200 ms. Lo mide un test de rendimiento con CPU ×4 más lenta en Playwright.

## DES-F2-04 · Paso del equipo y ejercicio propio

Cubre: REQ-F2-06, REQ-F2-07

- En la ficha, "Paso de tu equipo": stepper de 0,25 a 5 kg de a 0,25, y la carga mínima del equipo (D2). Se guarda en `ajustesEjercicio`; `pasoDe(id)` lee el ajuste y si no hay, la ficha. Las reglas de D3 solo usan `pasoDe`. `cargaMinimaDe` lee el ajuste; sin ajuste, en un ejercicio de la biblioteca con equipo "barra" usa el peso de la barra de Preferencias (`barraYDiscos(perfil).barra`, pasado a kg si está en lb); si no, la ficha (D138). La ficha muestra ese valor en "Peso más liviano".
- Un ejercicio retirado (DES-F2-01) se ve en el historial pero no aparece en la búsqueda ni se puede sumar a una rutina nueva.
- Búsqueda sin resultados: "No encontramos ese ejercicio" con el botón "Crear un ejercicio propio".
- Ejercicio propio: formulario con nombre (1 a 60 caracteres), tipo, patrón o zona, equipo, si va por reps o por segundos, paso y la pregunta "¿Carga mucho alguna de estas zonas?" con las zonas y "Ninguna", sin nada elegido; "Guardar" sin respuesta señala lo que falta (DES-F1-01). Se guarda en `ejerciciosPropios` con `cargaAltaPara`; desde ese momento `cargaAltaPara` lo trata igual que a uno de la biblioteca (modo estricto, DES-D3-05).

## DES-F2-05 · Filtros plegados

Cubre: REQ-F2-15

- En `Biblioteca.tsx`, los tres `select` (patrón, parte del cuerpo y equipo; DES-F2-03) van dentro de un panel con `hidden` mientras está plegado. Lo abre y lo cierra un botón "Más filtros" con `aria-expanded` y `aria-controls`; arranca cerrado y el estado es solo de la pantalla.
- El botón muestra entre paréntesis cuántos de esos filtros tienen valor ("Más filtros (2)"); el tipo no cuenta, porque está a la vista. `filtrosActivos(filtros)` es una función pura exportada.
- Plegar no cambia los filtros: la búsqueda (`buscar`) y "Limpiar búsqueda" siguen igual. Sin librerías nuevas.

## DES-F2-06 · Cuenta de resultados en el renglón de los filtros

Cubre: REQ-F2-16

- En `Biblioteca.tsx`, el botón "Más filtros" y la cuenta comparten un renglón (`.biblioteca-barra`: el botón a la izquierda, la cuenta y "Limpiar" a la derecha; si no entran en 360 px, la cuenta baja alineada a la derecha). El panel de filtros se abre debajo del renglón. Se saca el párrafo suelto que había antes de la lista.
- La cuenta es un `role="status"` con `aria-live="polite"`. El número va en Barlow Condensed y en negrita; el resto en `--texto-suave`. Sin filtrar: "167 ejercicios" (o "1 ejercicio"). Filtrando: "23 de 167" a la vista, con " ejercicios" en `.solo-lector`.
- `hayFiltro` = texto con algo más que espacios, o cualquier clave de `filtros` con valor (el tipo cuenta). Con `hayFiltro` aparece el botón "Limpiar" (píldora con borde, 44 px de alto), que hace lo mismo que "Limpiar búsqueda": `setTexto("")` y `setFiltros({})`.
- Sin resultados no se dibuja la cuenta ni "Limpiar": queda un solo `role="status"`, el del aviso de DES-F2-03, que ya trae "Limpiar búsqueda".
- Solo variables de `tema.css`; nada de colores sueltos. Sin librerías nuevas.

## DES-F2-07 · La búsqueda vuelve con la lista

Cubre: REQ-F2-17

- La búsqueda de la Biblioteca (`texto`, `filtros` y si "Más filtros" está abierto) vive en un módulo chico en memoria, fuera del chunk de la Biblioteca (`src/features/biblioteca/busquedaBiblioteca.ts`), para que la barra de pestañas lo pueda borrar sin bajar la Biblioteca. Nada en `localStorage`, `sessionStorage` ni IndexedDB: recargar la app la reinicia.
- `Biblioteca.tsx` lee y escribe ahí en vez de en su estado local; al montar pasa lo guardado por `ajustarFiltros` (un ejercicio propio borrado puede haber dejado un filtro sin resultados). Las alternativas abiertas en las tarjetas (`abiertas`) siguen siendo estado local y no se conservan.
- La barra de navegación principal (`NavegacionInferior` en `src/app/Navegacion.tsx`) borra la búsqueda al tocar cualquier pestaña. Si la Biblioteca está a la vista, se entera del borrado y se vacía en el momento (suscripción al módulo), porque tocar su propia pestaña no la vuelve a montar.
- El emblema del encabezado y los enlaces de adentro de las pantallas no la borran. `[SUPUESTO]`
- Sin librerías nuevas.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Revisión y OK de Mauro.
