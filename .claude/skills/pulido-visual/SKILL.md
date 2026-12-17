---
name: pulido-visual
description: 'Lista de revisión de pulido visual y de interacción de las pantallas de la app (móvil a 360 px, claro y oscuro). Usala al auditar pantallas con capturas más código y al revisar una TASK que toca pantallas: 35 reglas PV con cómo se comprueba, las reglas propias de la app (AF) y el formato de los hallazgos. Auditoría de solo lectura.'
---

# Pulido visual

v0.3.0 · 2026-12-17 · Reglas adaptadas y traducidas de hallmark, ui-ux-pro-max, taste-skill y stitch-skills, filtradas contra `specs/` (créditos en §6). Complementa `revision-independiente`; no cambia código. 0.3.0: AF-09, sin textos redundantes (regla de Mauro). 0.2.0: Mauro pidió usarla siempre para contrastar las decisiones de pantallas y aprobó las excepciones de §4.1.

## 1. Cuándo usarla y cuándo no
- **Siempre** (regla de Mauro, 2026-12-10, también en `CLAUDE.md`): toda decisión sobre pantallas se contrasta con esta lista, al proponer un diseño, al escribir la consigna, al implementar y al verificar.
- **Sí:** auditar una o varias pantallas (capturas más código), y revisar una TASK de código que toca pantallas, como un ítem más de la rúbrica del Verificador.
- **No:** no reemplaza a `specs/`. Si una regla de acá choca con un DES o un REQ, manda la spec y el choque se anota en el informe (no se "arregla" la pantalla contra la spec).
- **No decide:** colores, fuentes, paleta, estilo ni valores de PAR. Solo habla de presentación; consejo de salud y textos que suenen a indicación médica los decide Mauro (§5).
- La auditoría es de solo lectura: produce hallazgos, no edita archivos.

## 2. Lo que ya controla la CI (no se repite a mano)
| Qué | Dónde |
|---|---|
| Sin scroll horizontal a 360 × 740, nombre accesible en cada control, objetivos de 44 px, contraste AA de lo que se ve, foco visible y recorrido solo con teclado | `e2e/accesibilidad.spec.ts` (chequeo propio, sin `axe-core`) |
| Pares de contraste de los tokens de `tema.css` en claro y oscuro (texto, acento, primario, borde de campos, peligro, cuidado, bien) | `src/ui/tema-contraste.test.ts` |
| Ningún `<details` con `open` fijo; enlaces sueltos como botón; `summary.ayuda` según DES-D4-49 | `src/app/desplegables.test.ts`, `src/app/enlaces.test.ts` |
| Tipos, Biome, build, tope de 200 KB de JS inicial | `npm run juez`, CI |

Lo de la tabla solo se mira si la captura lo contradice (por ejemplo, un contraste de un texto sobre una imagen o un degradé, que el test de tokens no ve).

## 3. La lista (PV-01 a PV-35)
Formato: **id** regla. *Se comprueba:* cómo. (fuente). Gravedad por defecto: la del §5, según cuánto frena a la persona.

### Consistencia del sistema
- **PV-01** Cada patrón (tarjeta, chip, aviso, fila de botones) usa el mismo componente o clase en todas las pantallas; no hay variantes sueltas. *Se comprueba:* comparar capturas de dos pantallas y `grep -rn "className=" src/<pantalla>` contra las clases de `tema.css`. (hallmark, ui-ux-pro-max)
- **PV-02** Colores, espacios y radios salen de variables de `tema.css`; no hay colores ni medidas literales en componentes. *Se comprueba:* `grep -rnE "#[0-9a-fA-F]{3,8}\b|rgb\(" src --include=*.tsx --include=*.css` fuera de `tema.css`. (hallmark, ui-ux-pro-max; DES-D4-01)
- **PV-03** Cada pantalla tiene una sola acción principal (`.primario`); las demás son secundarias y se ven subordinadas. *Se comprueba:* contar botones rellenos por captura. (ui-ux-pro-max, hallmark)
- **PV-04** Un solo estilo de íconos (SVG del mismo trazo) y ningún emoji que haga de ícono. *Se comprueba:* captura y `grep -rnP "[\x{1F300}-\x{1FAFF}]" src`. (hallmark, ui-ux-pro-max)

### Texto y jerarquía
- **PV-05** La jerarquía se lee por tamaño, peso y aire, no solo por color: achicando la captura se distingue título, dato y apoyo. *Se comprueba:* captura en escala de grises o muy chica. (hallmark, ui-ux-pro-max)
- **PV-06** El texto corrido no baja de 16 px y su interlineado no baja de 1,4; ningún texto funcional baja de 12 px. *Se comprueba:* `grep -n "font-size" src/ui/tema.css`. (hallmark, ui-ux-pro-max) [SUPUESTO: el piso de 16 px viene de las fuentes, no de la spec; si choca con `tema.css`, manda la spec.]
- **PV-07** Los renglones de prosa no pasan de unos 75 caracteres y las cifras que se comparan (cargas, series, tiempos, XP) van con numerales tabulares. *Se comprueba:* captura en pantalla ancha y `grep -n "tabular-nums"`. (hallmark, ui-ux-pro-max, taste-skill)
- **PV-08** Un título tiene más aire arriba que abajo (se pega a lo que encabeza, no a lo anterior). *Se comprueba:* captura. (hallmark)

### Táctil y disposición
- **PV-09** Entre dos objetivos táctiles hay al menos 8 px (`--espacio-botones`), aunque cada uno mida 44 px. *Se comprueba:* captura de filas de botones, íconos y chips; `grep -rn "gap" src/ui/tema.css`. (ui-ux-pro-max, hallmark)
- **PV-10** Ninguna barra fija (encabezado, pestañas, barra de secciones) tapa contenido ni el control que tiene el foco; el contenido deja su margen inferior. *Se comprueba:* capturas al final del scroll y al tabular. (ui-ux-pro-max, hallmark)
- **PV-11** Una etiqueta de botón, pestaña o chip no se parte en dos renglones a 360 px; si no entra, se acorta. *Se comprueba:* captura a 360 px, y de nuevo con la fuente del sistema más grande. (hallmark)
- **PV-12** El texto dentro de una caja con fondo o borde tiene aire a los lados y no queda pegado al borde de la pantalla (margen de 16 px). *Se comprueba:* captura. (hallmark)

### Estados: carga, vacío, error, apagado
- **PV-13** Toda región que carga datos tiene estado de carga con la forma de lo que viene (o el `Cargando` de DES-D4-38) y no salta el diseño al llegar. *Se comprueba:* `grep -rn "Suspense\|useLiveQuery" src/<pantalla>` y captura con datos lentos. (hallmark, taste-skill, stitch, ui-ux-pro-max)
- **PV-14** Un estado vacío dice qué falta y ofrece una acción que lo llena; nunca un "Sin resultados" pelado. *Se comprueba:* captura del estado vacío. (hallmark, ui-ux-pro-max, taste-skill)
- **PV-15** Un error dice qué pasó y qué hacer, y deja claro que lo ya guardado sigue guardado; no deja la pantalla en blanco (DES-D4-39). *Se comprueba:* provocar el error y capturar. (hallmark, ui-ux-pro-max)
- **PV-16** Una acción apagada sigue a la vista, dice el motivo al lado y se distingue por más de la opacidad (`aria-disabled`, `.boton-apagado`, texto). Los controles tienen estados distintos (foco, presionado, apagado) y responden en menos de 100 ms. *Se comprueba:* captura de cada estado y `grep -rn "aria-disabled" src`. (hallmark, ui-ux-pro-max; DES-D4-34)

### Formularios y errores
- **PV-17** Cada campo tiene su etiqueta visible; el placeholder solo muestra un formato, nunca hace de etiqueta. *Se comprueba:* captura y `grep -rn "placeholder=" src`. (hallmark, ui-ux-pro-max, stitch)
- **PV-18** El error va junto al campo, con texto (no solo color), `aria-invalid` y `aria-describedby`, y desaparece apenas el valor es válido. *Se comprueba:* `grep -rn "aria-invalid\|aria-describedby" src/<pantalla>`. (hallmark, ui-ux-pro-max)
- **PV-19** Se valida al salir del campo o al enviar, no en la primera tecla; un envío fallido no borra lo que la persona cargó. *Se comprueba:* probar a mano y leer el manejador de `onChange`/`onBlur`. (hallmark, ui-ux-pro-max)
- **PV-20** Los campos numéricos y de fecha piden el teclado correcto (`type`, `inputMode`) y aceptan el formato local (coma decimal, espacios de más). *Se comprueba:* `grep -rn "inputMode\|type=\"number\"" src`. (ui-ux-pro-max)
- **PV-21** El borde de un campo no cambia de grosor entre estados; el foco se dibuja con `outline`, sin corrimiento de la caja. *Se comprueba:* captura con foco y sin foco, `grep -n "border-width" src/ui/tema.css`. (hallmark)

### Ventanas emergentes y menús
- **PV-22** Una ventana lleva el foco adentro al abrir, lo atrapa, lo devuelve a un lugar lógico al cerrar y deja el resto de la pantalla inerte; el modo de cierre (sin Escape ni fondo) es el de DES-D4-23. *Se comprueba:* `grep -rn "useFocoAtrapado\|aria-modal" src`. (hallmark, ui-ux-pro-max; DES-D4-23)
- **PV-23** Una confirmación de borrado dice qué se pierde y qué no, nombra el verbo en el botón ("Eliminar rutina", no "Aceptar") y separa el botón de peligro del de cancelar. *Se comprueba:* captura de la ventana. (hallmark, ui-ux-pro-max; DES-D4-18)
- **PV-24** Un menú o desplegable flotante no se corta contra el borde de la pantalla ni lo tapan las barras fijas; si no entra abajo, se abre arriba. *Se comprueba:* capturas con el disparador arriba y abajo del scroll. (hallmark; DES-D4-18)

### Movimiento
- **PV-25** Las transiciones nombran sus propiedades y animan solo `transform` y `opacity`; nada de `transition: all` ni de animar `width`, `height`, `top` o `left`. *Se comprueba:* `grep -rnE "transition: *all|transition:.*(width|height|top|left)" src`. (hallmark, ui-ux-pro-max, taste-skill)
- **PV-26** Todo movimiento (animación, `@keyframes`, transición con desplazamiento) tiene su variante quieta en `prefers-reduced-motion: reduce`. *Se comprueba:* `grep -rn "keyframes\|animation:" src` cruzado con `grep -n "prefers-reduced-motion" src/ui/tema.css`. (hallmark, ui-ux-pro-max, taste-skill)
- **PV-27** El movimiento tiene un trabajo (mostrar un cambio de estado), dura 150 ms o menos cuando responde a un toque (las entradas de avisos, paneles y festejos pueden durar más si su DES lo fija), sin rebote, y no bloquea ni retrasa la entrada de la persona. *Se comprueba:* leer duraciones y curvas en el CSS. (hallmark, ui-ux-pro-max, taste-skill; DES-D4-02)

### Tema oscuro
- **PV-28** El oscuro es un diseño propio, no una inversión: las superficies elevadas se aclaran y no dependen de sombras que parecen brillo; los bordes se ven sobre el fondo oscuro. *Se comprueba:* misma pantalla en claro y oscuro a 360 px. (hallmark, ui-ux-pro-max)
- **PV-29** Ilustraciones, gráficos e imágenes se ven bien en los dos temas (nada con fondo blanco pegado, ningún `filter: invert`) y los colores salen de tokens que cambian con el tema. *Se comprueba:* capturas en ambos temas y `grep -rn "invert(" src`. (hallmark, ui-ux-pro-max)

### Gráficos y datos
- **PV-30** En un gráfico el color no es la única señal: cada serie tiene también forma, trazo, etiqueta o valor visible. *Se comprueba:* captura del gráfico en escala de grises. (hallmark, ui-ux-pro-max)
- **PV-31** Cada gráfico tiene leyenda a la vista junto a él y una alternativa en texto o tabla para el lector de pantalla. *Se comprueba:* `grep -rn "aria-label\|<table\|role=\"img\"" src/<pantalla>`. (ui-ux-pro-max)

### Accesibilidad que la CI no ve
- **PV-32** El orden de foco con teclado sigue el orden visual y, al cambiar de pantalla, el foco va al título. *Se comprueba:* recorrer con Tab en el navegador. (ui-ux-pro-max, hallmark)
- **PV-33** Lo que cambia solo (un conteo, un guardado, una copia) se anuncia con `role="status"` sin robar el foco; los errores usan `role="alert"`. *Se comprueba:* `grep -rn "role=\"status\"\|role=\"alert\"" src/<pantalla>`. (ui-ux-pro-max, hallmark)
- **PV-34** Las ilustraciones decorativas van con `aria-hidden`; las que informan, con texto alternativo que dice lo mismo que muestran. *Se comprueba:* `grep -rn "<svg\|<img" src/<pantalla>`. (hallmark, ui-ux-pro-max)

### Textos
- **PV-35** Los botones y enlaces dicen un verbo concreto y no se repiten datos en cuatro lugares de la misma pantalla; los mensajes usan la voz de la app (voseo, sin tecnicismos), con "…" y comillas tipográficas. *Se comprueba:* leer los textos de la captura y `grep -rn "\.\.\." src/<pantalla>`. (hallmark, ui-ux-pro-max)

## 4. Reglas propias de ArgFit (el auditor también las mira)
| Id | Regla | DES |
|---|---|---|
| AF-01 | Todo plegable arranca cerrado (`<details>` sin `open`, paneles con `aria-expanded` cerrado). | CLAUDE.md, REQ-F1-10, DES-D4-41 |
| AF-02 | Un plegable que explica algo puntual lleva `summary.desplegable.ayuda` (signo de pregunta); el que muestra contenido, la flecha. | DES-D4-49 |
| AF-03 | Un aviso de seguridad que está a la vista no pasa a un plegable cerrado ("Cuándo parar" queda fuera). | CLAUDE.md, DES-D4-41 |
| AF-04 | Cada letra de rango se muestra con `src/ui/Rango.tsx` (tokens `--rango-*`), con la letra escrita junto al color; nunca un color suelto. Vale también dentro del radar. | DES-D4-41, DES-D4-50 |
| AF-05 | Filas de botones con `.fila-botones` y `--espacio-botones`; accesos sueltos como `.boton-enlace`; sin enlaces de pie que repitan la barra de pestañas. | DES-D4-33, DES-D4-34 |
| AF-06 | Las confirmaciones van en `Ventana` o en un `alertdialog` dentro de su tarjeta; en los dos casos "Cancelar" va primero y recibe el foco al abrir. No se usa `window.confirm` ni avisos que se cierran solos. | DES-D4-23, DES-D4-18, DES-D4-50 |
| AF-07 | Todo menú flotante queda a la vista: zona libre entre la última barra fija de arriba y la barra de pestañas, 8 px de aire, se abre hacia donde entra. | DES-D4-18 |
| AF-08 | Carga con `Cargando` y fallo con `AlgoFallo`, solo con variables del tema, sin `h1` en la carga. | DES-D4-38, DES-D4-39 |
| AF-09 | Sin textos redundantes (regla de Mauro, 2026-12-17): ningún título, rótulo, leyenda o texto repite lo que ya dice otro a la vista en el mismo bloque (un título sobre otro igual, un título igual al único botón que encabeza, el mismo dato dos veces). Queda el más claro; el nombre para el lector de pantalla va con `solo-lector` o `aria-label`. Cómo se comprueba: leer en orden los títulos, rótulos y textos a la vista de cada bloque. | DES-D4-54 |

### 4.1 Excepciones aprobadas por Mauro (2026-12-10)
- Los días del mapa de constancia miden menos de 44 px (12 semanas no entran a ese tamaño); no es hallazgo de PV-09 (DES-F10-04).
- El enlace "Podés gestionar tus datos desde Mis datos" al pie del aviso de salud se queda (D39); no es hallazgo de AF-05.
- La vista previa de importar datos recibe el foco al abrir, antes que "Cancelar" (DES-D4-20).

## 5. Cómo auditar
1. **Revisor en contexto limpio** (agente nuevo, sin haber visto el diff ni la conversación), con esta skill, las capturas y el código actual.
2. **Capturas a 360 px, en claro y en oscuro**, de cada estado de la pantalla (lleno, vacío, cargando, error, ventana abierta).
3. **Cada hallazgo se confirma en el código actual** (grep o lectura del archivo y la línea) antes de informarlo; lo que no se pueda ubicar queda como "no confirmado".
4. **Solo lectura:** no se edita ningún archivo.
5. **Formato:** `PV-id · pantalla · qué se ve · archivo:línea · gravedad (alta/media/baja) · arreglo sugerido en una línea`. Alta: impide usar o leer la pantalla, o rompe una regla AF. Media: confunde o se ve roto. Baja: pulido.
6. **Tope de 8 hallazgos por pantalla**, ordenados por gravedad; el resto se cuenta ("+3 de gravedad baja") sin detallar.
7. **Aparte, "Decide Mauro":** lo que toca salud (avisos, contraindicaciones, "cuándo parar"), textos que puedan leerse como indicación médica, valores de PAR y cualquier choque entre una regla de acá y un DES. El auditor lo marca y no sugiere el cambio.
8. Cierre del informe: cuántas reglas se miraron, cuáles no aplicaban a la pantalla y qué choques con la spec se anotaron.

## 6. Créditos y licencias
Las reglas PV son adaptaciones propias, traducidas y resumidas al español; no copian el texto original. Se tomaron solo ítems que no imponen colores, fuentes ni estilos, no piden dependencias y no chocan con `specs/`.

| Fuente | Licencia | Aviso |
|---|---|---|
| hallmark (referencias gates, interaction-and-states, dark-mode, responsive, microinteractions, review-finish) | MIT | Copyright (c) 2026 Hallmark contributors |
| ui-ux-pro-max-skill (quick-reference) | MIT | Copyright (c) 2024 Next Level Builder |
| taste-skill (system, motion) | MIT | Copyright (c) 2026 Leonxlnx |
| stitch-skills, plugin stitch-utilities (taste-design) | Apache-2.0 | Sin aviso de copyright propio en el repo; no es un producto oficial de Google |

Permiso MIT: se concede uso, copia, modificación y distribución con el aviso de copyright y el texto del permiso incluidos en las copias o partes sustanciales; el software se da "tal cual", sin garantía. Apache-2.0: el trabajo derivado indica que hubo cambios; acá hubo cambios (selección, traducción al español, reformulación y adaptación a ArgFit), y la licencia completa está en el repo de origen. Si esta skill se redistribuye fuera del repo, hay que copiar los textos completos de esas licencias.
