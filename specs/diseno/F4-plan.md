---
version: 0.36.0
---

# F4 · Plan semanal (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/requisitos/F4-plan-semanal.md` 0.5.0 y de `specs/01-alcance.md` 0.9.0 (PAR-38, PAR-43, PAR-55, PAR-57, PAR-58, PAR-59). Usa la biblioteca de F2 (ids `EJ-…`) y las funciones puras de D3. Lote 2 de la Fase 3.

Changelog: 0.36.0 (2026-12-23) DES-F4-06: `sirvenParaLoMismo` y `SUMADOS_D164` (D165). 0.35.0 (2026-12-23) DES-F4-01 y 02: `T5c` y `T6b`, candidatos sin equipo y `paraObligatorio` (D164). 0.34.0 (2026-12-23) DES-F4-06: propuesta `rearmar` y `armadaCon` (D161). 0.33.0 (2026-12-23) DES-F4-01: sesión corta (PAR-88), aproximación en `duracionSeg` y comparación de las guardadas (D159). 0.32.1 (2026-12-23) DES-F4-02: `tipoRecomendado` no depende del nivel (D158). 0.32.0 (2026-12-23) D156: DES-F4-17 nuevo, la rutina según el objetivo (TASK-F4-36). 0.31.0 (2026-12-23) D156: DES-F4-07, 13 grupos: Antebrazos y Tibiales aparte (TASK-F2-33). 0.30.0 (2026-12-23) D156: huecos BIS_A, GEM, CC_B y CC_U, y `alternaDesde` en DES-F4-03 (TASK-F4-35). 0.29.0 (2026-12-23) D156: candidatos nuevos en EMP_H, EMP_V y TIR_V, y las variantes en DES-F4-06 (TASK-F2-32). 0.28.0 (2026-12-22) D154: candidatos nuevos y `buenos` en los huecos, rango por unidad, cuerpo completo de 4 días separado y divisiones del creador (TASK-D3-28). 0.27.0 (2026-12-17) DES-F4-07: las preguntas del creador van de a una por tarjeta (`features/plan/creador/Preguntas.tsx`), con avance, flechas, deslizar y una tarjeta final con las respuestas; DES-F4-15, la pregunta del refuerzo es la tarjeta que sigue a la del lugar (REQ-F4-38, pedido de Mauro). 0.26.0 (2026-12-17) DES-F4-08 y DES-F4-07: elegir una división la prearma con `divisionPrearmada`, el mismo armador y el mismo orden al azar que "Armar al azar"; cambiar de división con ejercicios cargados pide confirmar el reemplazo (REQ-F4-20, pedido de Mauro: "Que venga prearmada"). DES-F4-14: los días de una división prearmada arrancan plegados. 0.25.0 (2026-12-17) D152: DES-F4-03, `diasSemana[i]` es el día de la sesión i en cualquier orden (antes, en orden estricto); solo se rechaza un día repetido (REQ-F4-10, pedido de Mauro). 0.24.0 (2026-12-16) DES-F4-07: errores del creador atados a su campo (solo el campo que está mal, foco ahí; bloqueo por dolor y cambio rechazado en la fila del ejercicio) y borrador de la rutina a medio armar en `sessionStorage` (`features/plan/borradorRutina.ts`), con el creador partido en `features/plan/creador/` (hallazgo A14 de la auditoría de pantallas, REQ-F4-23 y REQ-F4-37). 0.23.1 (2026-12-12) Ruta: `bloquesDe` pasa a `app/sesion/cargarSesion.ts` (TASK-F5-24, lote 153). 0.23.0 (2026-12-12) Grupos musculares: los flexores de cadera van a Core (antes Movilidad), pedido de Mauro ("Lo que hicimos anda bien, solo hay dos musculos que estan en gris"; ante "¿Qué hacemos con el flexor de cadera?", eligió "Sumarle 4 de fuerza"). 0.22.0 (2026-12-12) Grupos musculares: trapecio medio y romboides van a Espalda, y hombros anteriores y laterales a Hombros, Pedido de Mauro ("El trapecio  superior no se marca. Ademas, el trapecio y el romboide deben estar separados y deben marcarse cada uno por separado. Igual que los deltoides"; "Y el musculo de abajo del cuello tampoco se marca"). 0.21.1 (2026-12-12) EJ-062 y EJ-077 se llaman "Pallof press con banda" y "Leñador con banda" (F2 0.34.0); mismos ids y mismas plantillas. 0.21.0 (2026-12-09) DES-F4-13: "Ya elegidos" arranca cerrado al abrir el panel (REQ-F4-22, pedido de Mauro). 0.20.0 (2026-12-09) D130: DES-F4-15, el refuerzo de postura (antes cierre de postura) se elige al armar la rutina y se guarda en la versión; DES-F4-04 con los nombres nuevos. 0.19.0 (2026-12-09) DES-F4-04: zonas del calentamiento y de la vuelta a la calma según los ejercicios de la sesión (D128, REQ-F4-04). 0.18.0 (2026-12-09) DES-F4-13: la nota del perfil se va al tocar el lugar y el equipo va en grilla de 2 columnas; DES-F4-14: imagen desplegable y grupo arriba a la derecha en el creador (REQ-F4-34, D127). 0.17.0 (2026-12-09) DES-F4-13: lugar y equipo de la rutina en el creador (REQ-F4-33, D126). 0.16.0 (2026-12-08) DES-F4-12: Movilidad de Mi perfil sin lo repetido (REQ-F4-11). 0.15.0 (2026-12-08) DES-F4-12 suma los días de movilidad de Mi perfil con las mismas tarjetas (REQ-F4-11). 0.14.0 (2026-12-08) DES-F4-04: vuelta a la calma después de la fuerza (REQ-F5-25, PAR-79). 0.13.0 (2026-12-08) DES-F4-12: "Días de tu rutina" plegable (REQ-F4-32). 0.12.1 (2026-12-08) Revisión crítica de D123: DES-F4-11 valida nombres y repetidos al revisar, `quitar` para pausados sin alternativa y desbloqueo en la misma transacción. 0.12.0 (2026-12-08) D123: DES-F4-11, exportar e importar rutinas como texto (REQ-F4-30 y REQ-F4-31). 0.11.1 (2026-12-08) DES-F4-05: la opción sin división se llama "Personalizado" (el id sigue siendo `en-blanco`). 0.11.0 (2026-12-08) D118: DES-F4-10, volumen según el nivel; tabla de PIE_A con el orden de D112. 0.10.1 (2026-12-08) Ejemplos calculados anonimizado: el ejemplo ya no lleva el nombre de Mauro ni sus datos de salud (repo público). 0.10.0 (2026-12-07) D111: DES-F4-09, descanso de los principales con barra. 0.9.0 (2026-12-07) D110: DES-F4-08, rutina al azar sobre el mismo armador por huecos (REQ-F4-27). 0.8.0 (2026-12-07) D105: el calentamiento toma primero los ejercicios dinámicos de cada zona (DES-F4-04). 0.7.0 (2026-12-03) D68: DES-F4-07 con los íconos, el recuadro de ejercicios elegidos y las partes del cuerpo. 0.6.1 (2026-12-03) Revisión crítica del lote 19: Empezar copia la versión con fecha nueva, no se puede empezar otra rutina con una sesión de hoy, sin efecto sobre la activa, y la activa se decide en la transacción. 0.6.0 (2026-12-03) D66: DES-F4-07 creador de rutinas, Mis rutinas y grupos musculares. 0.5.1 (2026-12-03) D62: DES-F4-03 sin la lista de 7 días ni el movimiento por semana en pantalla. 0.5.0 (2026-12-03) D61: DES-F4-03 con el día elegido por sesión y la movilidad con días propios. 0.4.4 (2026-12-03) DES-F4-03 cubre REQ-F4-16. 0.4.3 (2026-12-03) DES-F4-03 cubre REQ-F4-14 y REQ-F4-15 (arreglos de la prueba de Mauro). 0.4.2 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.4.1 (2026-12-02) Segunda revisión crítica: test de propiedades con bloqueos y filtro de zonas en calentamiento, cierre y movilidad; rutina propia de 1 a 6 días con el séptimo deshabilitado. 0.4.0 (2026-12-02) Correcciones de la revisión crítica: el armador recibe los bloqueos; "saltea y sigue" con los opcionales; el remo invertido pide barra; tirón con mancuernas como último candidato; filtro de zonas también en calentamiento, movilidad y cierre; agregar a mano un ejercicio bloqueado pasa por el desbloqueo. 0.3.0 (2026-12-02) D22 respondida por Mauro: los obligatorios van siempre completos con 3 series aunque pasen los minutos. 0.2.0 (2026-12-02) D23 respondida por Mauro: b) con 6 días, bloque de 8 minutos tras la sesión más corta. 0.1.0 (2026-12-02) primer borrador.

Todo lo de este archivo (huecos, días, tipos, duraciones y ejemplos) sale de un prototipo del armador que se corrió contra la biblioteca aprobada.

## DES-F4-01 · Cómo se arma una plantilla

Cubre: REQ-F4-01, REQ-F4-02, REQ-F4-12

Una plantilla no es una lista fija de ejercicios: es una lista de **huecos** por día. Cada hueco tiene candidatos de la biblioteca en orden de preferencia, y el armador toma el primero que la persona puede hacer. Así una sola plantilla sirve para gimnasio y casa, para cada nivel y para cada combinación de zonas, sin armar cientos de rutinas a mano.

`armarSemana(tipo, perfil, zonasDebiles, bloqueos) → Sesion[]`, en `src/domain/plan.ts`, función pura:
1. Para cada hueco del día, en orden, toma el primer candidato que: se hace en el lugar de la persona (en casa, con su equipo o con peso corporal), no es de nivel intermedio si la persona eligió principiante (PAR-59), no es de carga alta para ninguna zona declarada (PAR-43), no está bloqueado por dolor (PAR-35) y no se usó ya ese día. El remo invertido en barra baja (EJ-065) cuenta como que pide barra de dominadas `[SUPUESTO]`.
2. Mete primero los huecos **obligatorios**, siempre con sus series completas (3, o 4 en los principales para intermedio y avanzado, PAR-77), aunque pasen los minutos elegidos: los minutos son una guía, no un límite (D22). La app muestra la duración estimada y nunca cuenta para atrás. En una sesión corta (`esCorta`, menos de 45 minutos, PAR-88) `dosisDe` da 3 series como máximo y 120 s a los de barra, y después de elegir los obligatorios se saca de a una serie, del último al primero, hasta que entran o quedan todos en 2; con 'completa' (hipertrofia) el máximo es 3. `duracionSeg` suma 2 × 45 s por cada patrón con barra si la persona no apagó las series de aproximación (D159). Una rutina guardada se compara (`recomendaciones`) con tres armados: con sus series sin contar la aproximación, con sus series contándola, y como se arma hoy; por día manda el que menos ejercicios cambia, así ni los minutos ni las series proponen cambios.
3. Recorre los opcionales en orden: si uno entra en los minutos lo agrega, y si no entra lo saltea y sigue con el próximo.
4. Duración estimada (F4): calentamiento de 5 min + series × (45 s + descanso) + cierre de 3 min si corresponde (REQ-F4-05).

Clases de hueco (rangos por defecto de F4): **P** principal, 6 a 10 reps, 90 s de descanso · **A** accesorio, 10 a 15 reps, 60 s · **C** core, 60 s: 20 a 45 s lo que se sostiene y 10 a 15 reps lo demás (`rangoEnHueco`, D154). Con 3 series, un P suma 6,75 min y un A o C, 5,25 min.

Verificación del prototipo: las 184.320 combinaciones (221.184 con los 12 tipos de D164; 10 tipos × gimnasio o casa con cualquier combinación de equipo × 3 niveles × 128 combinaciones de zonas × 30, 45 o 60 minutos × con o sin cierre) dan **0 fallas**: ningún hueco obligatorio queda vacío, cada sesión cumple los patrones de REQ-F4-02, cada semana cubre los 5 patrones, ninguna sesión pasa los minutos elegidos salvo por sus obligatorios (solo pasa en días de cuerpo completo de 30 minutos: de 35,75 a 40,25 min) y ningún ejercicio viola los filtros. Esta misma verificación queda como test de Vitest, más un test de propiedades con `fast-check` que suma bloqueos al azar (de 0 a todos los candidatos de un hueco) y comprueba: ningún ejercicio bloqueado ni de carga alta para una zona declarada en las sesiones, el calentamiento, el cierre ni el bloque de movilidad; y un hueco obligatorio vacío solo cuando todos sus candidatos están bloqueados, siempre con el aviso de REQ-F4-06.

### Huecos y candidatos

| Hueco | Candidatos en orden (se toma el primero que la persona puede hacer) |
|---|---|
| `PIE_A` Piernas principal A | EJ-001 Sentadilla trasera con barra → EJ-003 Sentadilla goblet con mancuerna → EJ-006 Prensa de piernas (rodilla hasta 90°) → EJ-010 Subida a cajón con mancuernas → EJ-264 Sentadilla a una pierna hasta una silla → EJ-004 Sentadilla a cajón (con o sin mancuerna) → EJ-005 Sentadilla con banda |
| `PIE_B` Piernas principal B | EJ-006 Prensa de piernas (rodilla hasta 90°) → EJ-007 Sentadilla búlgara con mancuernas → EJ-010 Subida a cajón con mancuernas → EJ-263 Sentadilla búlgara con mochila → EJ-008 Estocada hacia atrás (con o sin mancuernas) → EJ-004 Sentadilla a cajón (con o sin mancuerna) → EJ-005 Sentadilla con banda |
| `PIE_ACC` Piernas accesorio | EJ-014 Abducción de cadera en máquina → EJ-074 Abducción de cadera con banda → EJ-072 Sentadilla sumo con mancuerna → EJ-008 Estocada hacia atrás (con o sin mancuernas) |
| `BIS_A` Bisagra principal A | EJ-015 Peso muerto convencional con barra → EJ-064 Peso muerto con barra hexagonal → EJ-017 Peso muerto rumano con mancuernas → EJ-018 Hip thrust con barra → EJ-019 Hip thrust con mancuerna → EJ-265 Empuje de cadera a una pierna con la espalda apoyada → EJ-020 Puente de glúteos |
| `BIS_B` Bisagra principal B | EJ-017 Peso muerto rumano con mancuernas → EJ-018 Hip thrust con barra → EJ-019 Hip thrust con mancuerna → EJ-024 Peso muerto rumano a una pierna con mancuerna → EJ-265 Empuje de cadera a una pierna con la espalda apoyada → EJ-021 Puente de glúteos a una pierna → EJ-020 Puente de glúteos |
| `BIS_ACC` Bisagra accesorio | EJ-022 Curl femoral en máquina → EJ-075 Curl femoral con banda → EJ-019 Hip thrust con mancuerna → EJ-021 Puente de glúteos a una pierna → EJ-020 Puente de glúteos |
| `EMP_H` Empuje horizontal | EJ-025 Press banca con barra → EJ-026 Press con mancuernas en banco plano, agarre neutro → EJ-028 Press de pecho en máquina → EJ-257 Press en el piso con mancuernas → EJ-030 Flexiones con agarre neutro (agarraderas o mancuernas) → EJ-262 Flexiones con los pies en una silla → EJ-038 Flexiones inclinadas (manos en un banco o mesa) → EJ-029 Flexiones de brazos → EJ-031 Press de pecho con banda |
| `EMP_V` Empuje vertical | EJ-034 Press militar de pie con barra → EJ-035 Press sentado con respaldo con mancuernas → EJ-036 Press de hombros en máquina → EJ-256 Press de hombros de pie con mancuernas → EJ-164 Press de hombros de pie con banda → EJ-165 Flexiones en pica (cadera arriba) → EJ-031 Press de pecho con banda → EJ-038 Flexiones inclinadas (manos en un banco o mesa) |
| `EMP_INC` Empuje inclinado | EJ-027 Press inclinado con mancuernas → EJ-028 Press de pecho en máquina → EJ-071 Press con mancuerna a un brazo en banco → EJ-031 Press de pecho con banda → EJ-038 Flexiones inclinadas (manos en un banco o mesa) → EJ-029 Flexiones de brazos |
| `PEC_ACC` Pecho accesorio | EJ-033 Aperturas en polea → EJ-027 Press inclinado con mancuernas → EJ-031 Press de pecho con banda → EJ-029 Flexiones de brazos |
| `HOM_LAT` Hombro lateral | EJ-070 Elevaciones laterales en polea → EJ-037 Elevaciones laterales con mancuernas → EJ-214 Elevaciones laterales con banda |
| `TRI` Tríceps | EJ-056 Extensión de tríceps en polea con cuerda → EJ-173 Extensión de tríceps por encima de la cabeza con mancuerna → EJ-057 Extensión de tríceps con banda |
| `TIR_H` Tirón horizontal | EJ-039 Remo con barra inclinado → EJ-042 Remo sentado en polea → EJ-040 Remo con apoyo en el pecho con mancuernas → EJ-041 Remo con mancuerna a una mano apoyado en banco → EJ-043 Remo con banda → EJ-065 Remo invertido en barra baja → EJ-066 Pájaros con mancuernas (aperturas invertidas) → EJ-259 Remo inclinado con mochila → EJ-258 Remo a una mano con mochila → EJ-261 Jalón boca abajo en el piso |
| `TIR_V` Tirón vertical | EJ-044 Dominadas → EJ-047 Jalón al pecho en polea → EJ-048 Jalón al pecho agarre neutro → EJ-046 Dominadas asistidas con banda → EJ-166 Dominadas negativas (bajada lenta) → EJ-067 Jalón con banda → EJ-065 Remo invertido en barra baja → EJ-041 Remo con mancuerna a una mano apoyado en banco → EJ-043 Remo con banda → EJ-258 Remo a una mano con mochila → EJ-261 Jalón boca abajo en el piso |
| `TIR_POST` Hombro posterior | EJ-049 Face pull en polea → EJ-050 Face pull con banda → EJ-066 Pájaros con mancuernas (aperturas invertidas) → EJ-261 Jalón boca abajo en el piso |
| `BIC` Bíceps | EJ-053 Curl con mancuernas → EJ-068 Curl en polea → EJ-054 Curl martillo con mancuernas → EJ-260 Curl de bíceps con mochila |
| `GEM` Pantorrillas | EJ-012 Elevación de talones de pie con carga → EJ-172 Elevación de talones con mancuernas → EJ-013 Elevación de talones sentado → EJ-163 Elevación de talones a una pierna en un escalón |
| `CORE1` Core 1 | EJ-060 Dead bug → EJ-062 Pallof press con banda → EJ-058 Plancha frontal → EJ-061 Bird dog |
| `CORE2` Core 2 | EJ-062 Pallof press con banda → EJ-059 Plancha lateral → EJ-077 Leñador con banda → EJ-061 Bird dog → EJ-058 Plancha frontal |

De cada hueco, `buenos` marca los que valen como primera opción (`src/catalogo/plantillas.ts`, D154): son los que mezcla el azar (DES-F4-08). Los demás son el último recurso.

Con cualquier equipo de casa, los huecos obligatorios siempre tienen candidato (verificado). Si los bloqueos por dolor dejan un hueco obligatorio sin candidato, el hueco se omite y la app muestra el aviso de patrón faltante (REQ-F4-06): la seguridad gana sobre cubrir el patrón.

### Días

| Día | Obligatorios | Opcionales, en orden |
|---|---|---|
| `CC_U` Cuerpo completo | `PIE_A` (P), `EMP_H` (P), `TIR_V` (P), `BIS_A` (P), `CORE1` (C) | `TIR_H` (P), `EMP_V` (P), `GEM` (A), `HOM_LAT` (A), `BIC` (A), `TRI` (A) |
| `CC_A` Cuerpo completo A | `PIE_A` (P), `EMP_H` (P), `TIR_H` (P), `BIS_ACC` (A), `CORE1` (C) | `EMP_V` (P), `HOM_LAT` (A), `BIC` (A), `TRI` (A), `GEM` (A) |
| `CC_B` Cuerpo completo B | `BIS_A` (P), `EMP_V` (P), `TIR_V` (P), `PIE_B` (A), `GEM` (A) | `CORE2` (C), `EMP_INC` (A), `TIR_POST` (A), `TRI` (A), `BIC` (A), `PIE_ACC` (A) |
| `TORSO_A` Torso A | `EMP_H` (P), `TIR_H` (P) | `EMP_V` (P), `TIR_V` (P), `HOM_LAT` (A), `BIC` (A), `TRI` (A), `TIR_POST` (A) |
| `TORSO_B` Torso B | `EMP_V` (P), `TIR_V` (P) | `EMP_INC` (A), `TIR_H` (P), `TIR_POST` (A), `TRI` (A), `BIC` (A), `PEC_ACC` (A) |
| `PIERNAS_A` Piernas A | `PIE_A` (P), `BIS_A` (P), `CORE1` (C) | `PIE_B` (A), `BIS_ACC` (A), `GEM` (A), `PIE_ACC` (A), `CORE2` (C) |
| `PIERNAS_B` Piernas B | `PIE_B` (P), `BIS_B` (P), `CORE2` (C) | `PIE_ACC` (A), `BIS_ACC` (A), `GEM` (A), `CORE1` (C) |
| `PUSH_A` Push A | `EMP_H` (P), `EMP_V` (P) | `EMP_INC` (A), `HOM_LAT` (A), `TRI` (A), `PEC_ACC` (A) |
| `PUSH_B` Push B | `EMP_V` (P), `EMP_INC` (P) | `EMP_H` (A), `HOM_LAT` (A), `TRI` (A), `PEC_ACC` (A) |
| `PULL_A` Pull A | `TIR_V` (P), `TIR_H` (P) | `TIR_POST` (A), `BIC` (A), `CORE1` (C) |
| `PULL_B` Pull B | `TIR_H` (P), `TIR_V` (P) | `TIR_POST` (A), `BIC` (A), `CORE2` (C) |

Qué asegura cada día (REQ-F4-02): cuerpo completo tiene piernas o bisagra, empuje y tirón; torso, empuje y tirón; piernas, piernas y bisagra; push, empuje; pull, tirón. Los días de piernas llevan el core obligatorio, así toda semana cubre los 5 patrones.

### Tipos de rutina (PAR-58)

| Días | Tipo | Sesiones |
|---|---|---|
| 1 | `T1` Cuerpo completo | Cuerpo completo |
| 2 | `T2` Cuerpo completo A y B | Cuerpo completo A, Cuerpo completo B |
| 3 | `T3a` Cuerpo completo A, B y A | Cuerpo completo A, Cuerpo completo B, Cuerpo completo A |
| 3 | `T3b` Push, pull y piernas | Push A, Pull A, Piernas A |
| 3 | `T3c` Torso, piernas y cuerpo completo | Torso A, Piernas A, Cuerpo completo B |
| 4 | `T4a` Torso y piernas dos veces | Torso A, Piernas A, Torso B, Piernas B |
| 4 | `T4b` Cuerpo completo cuatro veces | Cuerpo completo A, Cuerpo completo B, Cuerpo completo A, Cuerpo completo B |
| 5 | `T5a` Torso y piernas + push, pull y piernas | Torso A, Piernas A, Push A, Pull A, Piernas B |
| 5 | `T5b` Push, pull y piernas + torso y piernas | Push A, Pull A, Piernas A, Torso B, Piernas B |
| 6 | `T6` Push, pull y piernas dos veces | Push A, Pull A, Piernas A, Push B, Pull B, Piernas B |
| 5 | `T5c` Cuerpo completo cinco veces, solo sin equipo (D164) | Cuerpo completo A, B, A, B, A |
| 6 | `T6b` Cuerpo completo seis veces, solo sin equipo (D164) | Cuerpo completo A, B, A, B, A, B |

Son 10 tipos (F4 0.3.1 corrige el "11" de las Definiciones). Con D164 hay 2 más para casa sin equipo: `CUERPO_COMPLETO` son los que se ofrecen ahí y `SOLO_SIN_EQUIPO` los que no se ofrecen con equipo. En los huecos obligatorios, `paraObligatorio` agrega al final los de mochila aunque la persona tenga pesas, para que no queden vacíos.

## DES-F4-02 · Recomendación según días y nivel

Cubre: REQ-F4-01, REQ-F4-13, REQ-F4-12

`tipoRecomendado(dias, perfil)`: el primero de los que ofrece `tiposPara(dias, perfil)`, en todos los niveles y según el equipo (D164) (D158; antes `T3b` para avanzado con 3 días). Una rutina guardada con `T3b` no recibe una propuesta de cambio. `diasRecomendados(nivel)`: principiante 2 o 3, intermedio 3 o 4, avanzado 4 a 6. Con 5 o 6 días y nivel principiante, aviso sin bloqueo. 7 días no es una opción del selector (el selector va de 1 a 6).

## DES-F4-03 · Días de la semana y orden de las sesiones

Cubre: REQ-F4-10, REQ-F4-11, REQ-F4-14, REQ-F4-15, REQ-F4-16

Días propuestos por defecto (se cambian en el plan):

| Días | Entrenamiento | Movilidad o postura opcional |
|---|---|---|
| 1 | miércoles | lunes y jueves |
| 2 | lunes y jueves | martes y viernes |
| 3 | lunes, miércoles y viernes | martes y jueves |
| 4 | lunes, martes, jueves y viernes | miércoles y sábado |
| 5 | lunes, martes, miércoles, viernes y sábado | jueves y domingo |
| 6 | lunes a sábado | domingo, y un bloque de 8 minutos al final de la sesión de fuerza más corta (D23) |

- Cada día de entrenamiento tiene su sesión fija dentro de la semana: `diasSemana[i]` es el día de la sesión i (1.ª, 2.ª, …), en cualquier orden (D152). En `T3a` las semanas alternan A, B, A y B, A, B según la paridad de la semana contada desde que empezó el plan. `leerRutinaVigente` calcula `alternaDesde` (el `desde` del primer plan seguido de esa rutina; no se guarda) y `diaDeRutinaDeSesion` elige el día; de ahí salen la sesión de hoy, la semana y los días de la rutina (D156).
- Con 6 días (D23): la segunda sesión es un bloque opcional de 8 minutos al final de la sesión de fuerza con menor duración estimada de la semana (si empatan, la primera). Se registra como sesión de movilidad aparte (50 XP dentro del tope diario, REQ-F7-02); su tiempo no cuenta para los minutos de la sesión de fuerza. En `T6` de gimnasio cae en un día de pull.
- Elegir el día de cada sesión (D61, REQ-F4-10): en "Tu plan", la sección "Días de tu rutina" lista Sesión 1, 2… con un selector de día cada una. Los días van en cualquier orden y sin repetir (D152; antes, en orden estricto): con un día repetido no se guarda y se explica ("Cada sesión va en un día distinto."). Guardar cambia `diasSemana` y borra los movimientos de semanas sueltas (como hoy).
- Movilidad con días propios (D61, REQ-F4-11): el recuadro opcional "Movilidad y postura" guarda `diasMovilidad` en el plan (lista de 0 a 7 días, repetibles con los de fuerza). Sin ese campo valen los propuestos de abajo; con `[]` no hay sesiones de movilidad. En un día de fuerza la movilidad es una sesión aparte y opcional. Las misiones de ese día siguen las de fuerza.
- Sesiones de movilidad por defecto (sin `diasMovilidad`): de los días de descanso, el primero de la semana y después el primero que no sea vecino de ese. Duran de 8 a 20 minutos con ejercicios de las 2 zonas débiles y de postura (o generales sin test).
- Mover una sesión solo dentro de la misma semana (lunes 04:00 a lunes 04:00): se guarda como movimiento en la tabla `plan` (D2). Desde D62 "Tu plan" no tiene pantalla para eso; el modelo y `moverSesion` quedan.
- A mitad de semana (REQ-F4-14): "hoy" es el día lógico de `ahora` y se marca en la fila compacta aunque sea de descanso; una sesión de un día anterior a hoy figura como "ya pasó". No hay lista de 7 días ni selectores de movimiento (D62).
- Después de entrenar (REQ-F4-16): "Tu plan" lee la sesión de fuerza de hoy (día lógico): en curso → "Seguir: retomar la sesión de hoy"; terminada (completa o incompleta) → "Ya terminaste la sesión de hoy" y sin enlace para empezarla, "Seguir" va al test o al personaje.
- Seguir (REQ-F4-15): con plan elegido, un botón al pie con un solo destino: la sesión de hoy si hay; si no, el test de movilidad y postura mientras no haya tests; si no, el personaje.

- **Cuerpo completo de 4 días (D154)**: `diasPropuestos(4, true)` da lunes, miércoles, viernes y sábado. Lo piden "Usar este plan" y la propuesta de cambio de días cuando el tipo es T4b.

## DES-F4-04 · Calentamiento y cierre

Cubre: REQ-F4-04, REQ-F4-05, REQ-F5-25

- **El filtro de zonas y bloqueos aplica a todo lo que se propone acá** (calentamiento, cierre y sesiones o bloques de movilidad), igual que en los ejercicios de fuerza. Por ejemplo, la cobra activa, el arcoíris y el puente con alcance no salen para quien declaró la zona lumbar (DES-D3-05).
- Zonas de la sesión (D128, `zonasDeLaSesion` en `src/domain/calentamiento.ts`, función pura): recibe los patrones de los ejercicios de fuerza planificados y las zonas débiles vigentes (o `null`). `ZONAS_DE_PATRON` `[SUPUESTO]`: empuje y tirón → hombros y torácica; piernas → cadera y tobillos; bisagra de cadera → isquiotibiales y cadera; core, acondicionamiento y cualquier otro → nada. Puntos de una zona = cantidad de ejercicios cuyo patrón la nombra. Orden: primero las zonas débiles que tengan puntos (en su orden), después por puntos de mayor a menor y, a igualdad, el orden de `ZONAS_MOVILIDAD`. Sin zonas con puntos devuelve `null` y vale la regla anterior.
- Reparto del calentamiento (siempre 4 ejercicios de 75 s): con 1 o 2 zonas de la sesión, 2 por zona (con 1 sola, sus 2 y se completa); con 3, 2 de la primera y 1 de las otras dos; con 4 o más, 1 de cada una de las primeras 4. Si una zona no tiene candidatos (zonas declaradas, bloqueos, equipo), se completa primero con las otras zonas de la sesión y después con el resto, como ya se completaba.
- `armarCalentamiento` y `vueltaALaCalma` reciben las zonas de la sesión como un argumento opcional más; sin él se comportan como antes (lo usan las pantallas que no tienen una sesión). La sesión (`bloquesDe` en `app/sesion/cargarSesion.ts`) las calcula con la foto del plan de la sesión (los ejercicios planificados, no los reemplazos por dolor), así las claves `cal:` y `calma:` no cambian a mitad de la sesión; el Plan, con los ejercicios de hoy que muestra. Los ejercicios propios aportan su patrón si es uno de la tabla.
- Aviso sin test: con zonas de la sesión, "Falta el test de movilidad: el calentamiento sale de los ejercicios de hoy."; sin zonas, el aviso general de siempre. `Calentamiento.zonas` lleva las zonas usadas y `general` es verdadero solo en el caso general.
- La propuesta de REQ-F3-08 no cambia: aceptar las zonas débiles nuevas cambia cuáles van primero. Su texto no cambia.
- Calentamiento de 5 minutos: 4 ejercicios de movilidad de 75 s; sin zonas de la sesión, 2 por cada zona débil. Salen primero los dinámicos de la zona (`DINAMICOS_DE_ZONA`, en su orden) y, si no alcanzan por zonas, bloqueos o equipo, el resto en el orden de la biblioteca; los estiramientos sostenidos quedan para el cierre y las sesiones de movilidad (D105). `[SUPUESTO]` la lista de dinámicos por zona es propia de la revisión de contenido: la confirman Mauro y la revisión profesional. Sin test de movilidad: 1 por zona en hombros, columna torácica, cadera y tobillos, con el aviso de que falta el test.
- Refuerzo de postura de 3 minutos (antes "cierre de postura"; en el código sigue `cierrePostura` y las claves `cierre:EJ-…`, que no cambian para no tocar lo guardado): 3 ejercicios de postura de 60 s, si la versión de la rutina lo tiene sumado o, sin elección guardada, si el último puntaje de postura es menor a 60 o hay trabajo sentado (DES-F4-15).
- Estiramientos (`vueltaALaCalma`, PAR-79): 3 ejercicios de movilidad de 60 s, uno por zona (las zonas de la sesión en su orden, después las zonas débiles y después `ZONAS_VUELTA_CALMA`), salteando los de `DINAMICOS_DE_ZONA` y los que recibe en `excluir` (los del calentamiento y del cierre). Mismo `proponible`. La sesión la arma como bloque "Estiramientos" (claves `calma:EJ-…`, que no cambian con el nombre), después de los ejercicios y antes del refuerzo de postura; el Plan la lista como opcional y no suma sus minutos a `duracionSeg` `[SUPUESTO]`. No cuenta para M02 ni M03.

## DES-F4-05 · Rutina propia, avisos y edición

Cubre: REQ-F4-03, REQ-F4-06, REQ-F4-07, REQ-F4-09, REQ-F6-05

- La rutina propia usa la misma forma que una plantilla ya armada (días con ejercicios, series, rango y descanso) y se valida con los rangos de REQ-F4-03. Tiene de 1 a 6 días de la semana distintos: con 6 elegidos, el botón para sumar un día queda deshabilitado con el texto de que hace falta al menos 1 día de descanso (PAR-58, TST-F4-030); la misma regla vale al mover una sesión de día (REQ-F4-10).
- `patronesFaltantes(rutina)` devuelve los patrones que no aparecen en la semana y hasta 3 sugerencias por patrón con el mismo filtro del armador.
- Sumar a mano un ejercicio bloqueado por dolor pasa por el mismo desbloqueo de REQ-F6-05 (aviso, −30 %, topes estrictos 14 días); sin confirmar, no se agrega.
- `duracionEstimada(dia)` da el aviso de REQ-F4-09 si supera en más de 10 % los minutos del perfil.
- Cada edición guarda una versión nueva de la rutina (D2, `versionesRutina`) desde la próxima sesión; las sesiones guardan su foto del plan, así el historial no cambia.

## DES-F4-06 · Recomendaciones que se recalculan

Cubre: REQ-F4-08

`recomendaciones(perfil, rutina, tests, bloqueos) → Propuesta[]` compara la rutina actual con lo que daría `armarSemana` y con los filtros de zonas: cada diferencia es una propuesta (cambiar un ejercicio, cambiar de tipo, sumar un patrón) que se acepta o rechaza una por una. Es pura y corre en memoria: con la biblioteca de 162 ejercicios, muy por debajo de 1 s. Solo un bloqueo por dolor cambia la rutina sin aceptación (DES-D3-04). Las variantes que pide el historial entran como un parámetro más y van primero (DES-F2-11, D156).

Los cambios de a uno de una plantilla se buscan por para qué sirve el ejercicio y no por el puesto (D165): `sirvenParaLoMismo` pide un hueco cuyos candidatos incluyan a los dos. La guardada se compara con las semanas de hoy y con las que se armaban sin los ejercicios de `SUMADOS_D164`, y vale la que menos ejercicios cambia por día.

La versión guarda en `armadaCon` los minutos, el nivel y el lugar con que se armó la plantilla (D161). `motivosParaRearmar` arma la semana con cada valor de antes: si con alguno sale distinta, sale una sola propuesta `rearmar` con sus motivos; el lugar cuenta también con 3 ejercicios o más que piden un equipo que no hay. Mientras esa propuesta está a la vista no van las que ella resuelve (equipo, nivel, plantilla y patrón que falta); las de carga alta y las variantes, sí. A una versión sin `armadaCon`, `responderPerfil` le anota los valores del perfil justo antes de cambiarlos, en la misma transacción.

## DES-F4-07 · Creador de rutinas y Mis rutinas

Cubre: REQ-F4-19, REQ-F4-20, REQ-F4-21, REQ-F4-22, REQ-F4-23, REQ-F4-37, REQ-F4-38

- **Dónde:** la subnavegación del plan suma "Mis rutinas" (`/plan/rutinas`); crear y editar siguen en `/plan/rutina` (nueva) y `/plan/rutina?id=<rutinaId>` (editar). No hay pestaña nueva: siguen las 5 de DES-D4-03.
- **Mis rutinas:** lee `rutinas` con `origen: "propia"` y, de cada una, su última versión (`versionesRutina` por `creadaEn`). La tarjeta muestra nombre, días y hasta 3 grupos principales (los más repetidos). La activa es la de la versión del plan vigente. "Empezar" escribe un `plan` nuevo con esa última versión, `diasSemana` = los propuestos para esa cantidad (DES-F4-03), sin `diasMovilidad` y sin movimientos, en la misma transacción e idempotente por id generado al tocar. Copia la última versión con `creadaEn` de ahora (los mismos días y ejercicios), así los rangos de esa rutina rigen la progresión desde ese momento como al editar (DES-F4-05); no toca sesiones. Si esa rutina ya es la activa, no escribe nada. Si hoy hay una sesión de fuerza en curso o terminada, no se puede empezar otra rutina hasta mañana y se dice así ("Podés empezarla mañana: hoy ya entrenaste con tu plan actual"), para no ofrecer una segunda sesión el mismo día. Revalida la rutina (REQ-F4-03) y que tenga de 1 a 6 días; si un ejercicio no existe, lo dice con su nombre o "un ejercicio propio que ya no está". Los bloqueados por dolor no la frenan: la tarjeta avisa "N ejercicios pausados por dolor: en la sesión se cambian por una alternativa" (REQ-F4-08).
- **Grupos musculares (`domain/gruposMusculares.ts`):** 13 grupos: Pecho, Espalda, Hombros, Bíceps, Tríceps, Antebrazos, Cuádriceps, Isquiotibiales, Glúteos, Pantorrillas, Tibiales, Core y Movilidad. Antebrazos y Tibiales son a gusto: el aviso de músculos sin series no los pide (D156). Cada músculo de la biblioteca va a un grupo con una tabla fija (pecho y pectoral → Pecho; espalda, espalda alta, espalda baja, dorsales, trapecio, trapecio superior, trapecio medio, romboides, infraespinoso y redondos, serrato y lumbar → Espalda; hombros, hombros anteriores, hombros laterales y hombros posteriores → Hombros; bíceps → Bíceps; antebrazos → Antebrazos; tríceps → Tríceps; cuádriceps y piernas → Cuádriceps; isquiotibiales → Isquiotibiales; glúteos y aductores → Glúteos; pantorrillas y sóleo → Pantorrillas; tibial → Tibiales; abdomen, oblicuos, diafragma y flexores de cadera → Core; el resto → Movilidad). El grupo principal es el del primer músculo de la ficha `[SUPUESTO: la biblioteca lista primero el músculo principal]`; los demás son secundarios. Los ejercicios de movilidad o postura van a Movilidad. Un ejercicio propio no tiene músculos: cuenta como "Ejercicio propio" y no suma grupos. Un test recorre toda la biblioteca: cada músculo tiene grupo.
- **Divisiones (`domain/creadorRutina.ts`):** salen de PAR-58: Cuerpo completo (Cuerpo completo A, B y C), Torso y pierna (Torso A, Pierna A, Torso B, Pierna B), Empuje, tirón y pierna (Empuje, Tirón, Pierna) y Personalizado (Día 1; id `en-blanco`). Grupos sugeridos: Torso = Pecho, Espalda, Hombros, Bíceps y Tríceps; Pierna = Cuádriceps, Isquiotibiales, Glúteos, Pantorrillas y Core; Empuje = Pecho, Hombros y Tríceps; Tirón = Espalda y Bíceps; Cuerpo completo = los de Torso y Pierna. Los grupos sugeridos no se guardan: el panel los toma del nombre del día si coincide con uno de la división. Cada día de división lleva su día de plantilla para prearmarse (DES-F4-08): Cuerpo completo A, B y C → `CC_A`, `CC_B` y `CC_U` `[SUPUESTO: el C no repite el A]`; Torso A, Pierna A, Torso B y Pierna B → `TORSO_A`, `PIERNAS_A`, `TORSO_B` y `PIERNAS_B`; Empuje, Tirón y Pierna → `PUSH_A`, `PULL_A` y `PIERNAS_A`; Personalizado no lleva (`null`) y arranca vacío.
- **Cambiar de división:** con ejercicios cargados, el aviso dice cuántos se reemplazan (todos los de la rutina) y pide confirmar, el mismo de "Armar al azar"; al confirmar, la rutina pasa a la división nueva prearmada (DES-F4-08). Sin ejercicios cargados, no pregunta. Elegir la división que ya está marcada no hace nada.
- **Operaciones puras:** agregar, duplicar (nombre + " (copia)", recortado a 30), subir, bajar y quitar día; añadir, subir, bajar y quitar ejercicio; `yaEstaEnElDia`. Todas devuelven una copia nueva. Con 6 días, agregar y duplicar devuelven el mismo arreglo y la UI los deshabilita.
- **Valores iniciales al añadir:** los de `agregarEjercicio` de la rutina propia, que ya valida bloqueos y el tope de 30 por día: 3 series de 8 a 12 y 60 s de descanso; en los ejercicios por tiempo el rango se lee en segundos y la persona lo edita. Sin cargas: la carga sale de F6 al entrenar. Las operaciones nuevas de `creadorRutina.ts` reusan las de `rutinaPropia.ts` donde ya existen.
- **Panel:** en móvil, una hoja que sube desde abajo y tapa el creador, con el nombre del día arriba ("Añadiendo a Pierna") y "Listo" para cerrar; en ≥ 960 px, columna al lado del creador. Reusa `buscar.ts` de la biblioteca con un filtro extra de grupo. Cada resultado: nombre, grupo principal y "Añadir" (≥ 44 px); al añadir, el botón dice "Añadido" 1,5 s, y el lector anuncia "Sumado a Pierna".
- **D68, Crear rutina:** las acciones de cada ejercicio (subir, bajar, quitar) son botones de ícono (`ui/Iconos.tsx`, DES-D4-13) de 44 px, en una fila centrada con `gap` igual, con `aria-label` "Subir <ejercicio>"; el tacho usa `--peligro`. `parteDelCuerpo(ejercicio)` (en `domain/gruposMusculares.ts`) da "Cadera" para un ejercicio de movilidad (su `patron`, la zona) y el primer músculo para uno de postura, con la primera letra en mayúscula; el creador y el panel muestran "Movilidad · Cadera" o "Postura · Espalda alta" en lugar del grupo "Movilidad". Los chips de grupo del panel son `GRUPOS` sin "Movilidad". El panel saca de los resultados los ejercicios que el día ya tiene y los lista en un `<details>` "Ya elegidos (N)", con un botón de tacho por cada uno; sumar un repetido ya no se ofrece desde el panel, y la función `yaEstaEnElDia` sigue en el dominio. Cada aviso "A tu semana le falta …" lleva adelante el ícono de triángulo de atención en `--atencion`, `aria-hidden`.
- **Resumen fijo:** barra pegada abajo (encima de la navegación en móvil) con "N días · M ejercicios · G grupos" y "Guardar rutina". Al guardar usa `guardarRutina` (DES-F4-05); la capa de datos decide dentro de la transacción si la rutina es nueva o la del plan vigente (escribe `plan`) o es otra (guarda solo `rutinas` y `versionesRutina`, sin `plan`). Confirmación con "Ir a mi plan" y "Volver a Mis rutinas".
- **Días de la semana:** el creador no pregunta días; una rutina nueva usa los propuestos y se cambian en "Días de tu rutina" (D61).
- **Errores junto al campo (REQ-F4-23, hallazgo A14):** sin `alert` ni ventanas del sistema. `campoConError(ejercicio, modo)` (en `domain/rutinaPropia.ts`, la misma regla que usa `validarEjercicioDeRutina`) dice cuál de los cuatro valores está mal, en el mismo orden que `validarEjercicioDeRutina` (series, mínimo, máximo, descanso): solo ese campo lleva `aria-invalid` y `aria-describedby` al motivo, y "Guardar rutina" lleva el foco a ese campo (antes, siempre a "Series", y los cuatro quedaban inválidos). Los cuatro campos de una fila van en un grupo con el nombre del ejercicio ("Valores de <ejercicio>"), así cada "Series" tiene contexto sin cambiar su etiqueta visible. El nombre del día y "Añadir ejercicios" (día vacío) se atan a su motivo. El ejercicio bloqueado por dolor que frena el guardado y el cambio de ejercicio rechazado ("Cambiar ejercicio") muestran su motivo dentro de la fila de ese ejercicio, con el día desplegado y el foco en el motivo; los errores de añadir desde el panel siguen en el panel.
- **Borrador (REQ-F4-37):** `features/plan/borradorRutina.ts` guarda en `sessionStorage` (clave `argfit-borrador-rutina`, como el descanso de DES-F5-02: no es parte de la base, no viaja en la exportación, "Borrar todo" lo limpia) un solo borrador `{ v: 1, clave, nombre, lugar, equipo, refuerzo, divisionId, dias }`. La clave la arma la ruta: `nueva` o `editar:<rutinaId>:<versionId>`, así un borrador de una versión vieja no se usa. Se escribe en cada cambio de lo armado (no al abrir sin tocar nada); se borra al guardar bien y con "Descartar los cambios", que vuelve a lo inicial. Al leerlo se valida la forma (textos, hasta 6 días, ejercicios con ids de texto y valores numéricos); si no se puede leer o no coincide, se ignora. Sin almacenamiento disponible, el creador anda igual sin borrador. El borrador no cambia ningún dato guardado ni el esquema.
- **Partes (`features/plan/creador/`):** `AvisoConfirmar.tsx` y `FilaEjercicio.tsx` salen de `RutinaPropia.tsx`, que queda como la composición; sin cambios de comportamiento.
- **Preguntas de a una (REQ-F4-38):** `creador/Preguntas.tsx` recibe las tarjetas (`{ id, pregunta, respondida, contenido }`), la actual y `alIr(i)`; solo muestra y navega. Cada tarjeta es un `fieldset` con la pregunta de `legend`, con `tabIndex=-1`: al cambiar de tarjeta (no al abrir) el foco va al grupo, así el lector oye la pregunta, y un texto oculto dice "N de M". Arriba, el avance: una barra por tarjeta (`aria-hidden`), como la del recorrido, llena hasta la actual. A los costados, flechas de 44 px "Anterior" y "Siguiente" (`IconoFlechaIzquierda` y `IconoFlechaDerecha`); sin anterior o sin respuesta, un hueco del mismo ancho, así la tarjeta no salta. Deslizar: `touchstart` y `touchend` sobre la tarjeta, con `touch-action: pan-y` para que el gesto de arriba a abajo siga moviendo la pantalla; cuenta si el dedo se corrió `DESLIZAR_PX = 48` px de costado y más de costado que de arriba a abajo `[SUPUESTO]`; hacia la derecha vuelve y hacia la izquierda sigue, si se puede. La tarjeta nueva entra desde el lado que corresponde con `transform` y `opacity` en 150 ms, solo sin "reducir movimiento". `RutinaPropia.tsx` arma las tarjetas (`donde`, `refuerzo`, `empezar` solo al crear, `respuestas`) y guarda en qué tarjeta está: arranca en `donde` al crear sin días y en `respuestas` al editar o con un borrador con días. Responder pasa a la siguiente ("Gimnasio", "Sí, sumarlo" y "No", aplicar una división o la rutina al azar, también después de confirmar el reemplazo); "Casa" y los chips de equipo no pasan. Si se llegó desde el resumen, responder vuelve al resumen. Cambiar de tarjeta cierra los avisos de reemplazo abiertos, que van dentro de "¿Cómo querés empezar?". "Tus respuestas" lista una fila por pregunta, botón de ancho completo con el tema arriba en chico y la respuesta abajo ("Cambiar Dónde: Gimnasio" para el lector): Dónde (Gimnasio, Casa sin equipo o Casa con el equipo), Refuerzo de postura (Sí o No) y Cómo empezar (la división, "Al azar" o "Sin elegir"). A 360 px la tarjeta mide unos 230 px entre las flechas: las divisiones van en una columna, y en dos desde 480 px. Los días, el nombre y el resumen fijo siguen debajo de las tarjetas, sin cambios.

- **Divisiones (D154)**: `divisionesPara(experiencia)` saca "Empuje, tirón y pierna" para principiantes. El creador recuerda el lugar y el equipo con que armó la división: si cambiaron, tocarla de nuevo abre el aviso "Volver a armar". `nombreAutomatico` dice si el nombre lo puso la app.

## DES-F4-08 · Rutina al azar

Cubre: REQ-F4-27, REQ-F4-20

La rutina al azar no es un armador nuevo: es el mismo de DES-F4-01 con otro orden de candidatos. Así hereda sin copiarlos el filtro de lugar y equipo, el de nivel (PAR-59), el de carga alta por zona (PAR-43), los bloqueos por dolor (PAR-35), los obligatorios completos (D22) y los opcionales que entran en los minutos.

- **`armarSesion` (en `src/domain/plan.ts`)** suma `opciones.orden?: (candidatos: readonly string[], hueco: IdHueco) => readonly string[]`. Se aplica a los candidatos **ya filtrados** de cada hueco, obligatorio u opcional, y solo puede reordenarlos: si lo que devuelve no es una permutación de lo que recibió, se ignora y queda el orden de la tabla; `orden` recibe una copia, así que cambiarla en el lugar tampoco cuela un ejercicio. Sin `orden`, el resultado es idéntico al de hoy (las plantillas no cambian).
- **`rutinaAlAzar(perfil, bloqueados, azar) → { tipo, nombre, dias, omitidos }` (en `src/domain/rutinaAlAzar.ts`)**, pura para un `azar` dado (`azar: () => number`, de 0 inclusive a 1 exclusive; la pantalla le pasa `Math.random` y los tests, una secuencia fija). Un valor fuera de ese rango o que no es un número cuenta como 0.
  1. Días = `perfil.diasPorSemana`; si no es un entero de 1 a 6, `RangeError("ARGFIT-F4-DIAS")`.
  2. Tipo: `tipoRecomendado(dias, nivel)` si el nivel es principiante; si no, uno al azar de `tiposPara(dias, nivel)`.
  3. Cada día del tipo (`tipo.sesiones`, sin la alternancia de semanas de T3a) se arma con `armarSesion` y `orden = ordenAlAzar(azar)`: mezcla los primeros `VARIEDAD = 3` candidatos buenos del hueco que la persona puede hacer (sin ninguno, los primeros 3 de los que quedan) y deja el resto en el orden de la tabla `[SUPUESTO]`. Minutos del perfil y sin cierre, igual que la duración que muestra el creador.
  4. Devuelve los días como los de una rutina propia (`nombre` del día de plantilla; si se repite, el segundo lleva " 2") con el nombre "Rutina al azar", y los huecos obligatorios omitidos por día.
- **Creador (`RutinaPropia.tsx`):** en "¿Cómo querés empezar?", solo al crear, un botón "Armar al azar" aparte de las divisiones, con el texto "Se arma con tus días, tu nivel, tu equipo y tus zonas declaradas. Podés cambiar lo que quieras antes de guardar." Con ejercicios ya cargados usa el mismo aviso de confirmación que el cambio de división ("Se reemplazan N ejercicios"). Al aplicar: reemplaza los días, pone el nombre si estaba vacío, deja la división sin marcar y anuncia "Rutina al azar armada: N días" (`role="status"`); si algún día quedó sin ejercicios (el equipo y los bloqueos no dejan ningún candidato, igual que le pasa a una plantilla), suma "M quedaron sin ejercicios posibles con tu equipo, tu nivel, tus zonas declaradas y tus bloqueos: sumales uno o quitalos antes de guardar" y el guardado lo frena la validación de siempre; y si un día con ejercicios perdió un lugar obligatorio, lo lista debajo ("No hay un ejercicio posible para: Piernas B: Piernas principal B"). El anuncio se vuelve a montar en cada armado para que el lector de pantalla lo repita. Pedir la rutina al azar cierra el aviso de cambio de división y el de desbloqueo, y elegir una división cierra el de reemplazo. Si el perfil trae los días por semana fuera de 1 a 6 (sin responder o importado), la pantalla arma 3 días, como "Elegí tu tipo de rutina". No escribe en la base: guardar sigue siendo `guardarRutina`, con todos sus controles. Los avisos de patrón faltante, duración y carga alta del creador corren igual sobre el resultado.
- **División prearmada (REQ-F4-20):** `divisionPrearmada(division, perfilLugar, bloqueados, azar) → { dias, omitidos }` (en `src/domain/rutinaAlAzar.ts`) arma cada día de la división con `armarSesion(dia.plantilla, …)`, sin cierre y con el mismo `ordenAlAzar(azar)`; los días llevan el nombre de la división, no el de la plantilla, y "Personalizado" queda con su día vacío. El creador la llama al elegir una división, con el perfil del lugar y el equipo de la pantalla (DES-F4-13); pone el nombre de la división si estaba vacío y usa el mismo anuncio que la rutina al azar, sin la frase "Rutina al azar armada": se muestra solo si algún día quedó vacío ("N días quedaron sin ejercicios posibles…") o perdió un lugar obligatorio. No escribe en la base.
- **Tests:** unitarios con `azar` fijo (TST-F4-093 y 094) y de propiedades con `fast-check` (TST-F4-096) con los mismos invariantes del armador de plantillas; el de pantalla cubre TST-F4-095 y que nada se guarda antes de "Guardar rutina". La división prearmada tiene los suyos: TST-F4-056 y 057 en la pantalla y TST-F4-153 con días vacíos y de propiedades.

## DES-F4-13 · Lugar y equipo de la rutina en el creador

Cubre: REQ-F4-33

No hay filtro nuevo: el creador le pasa a las funciones que ya filtran (`disponiblesPara`, `proponible`, `armarSesion`, `alternativaPara`) un perfil con el lugar y el equipo elegidos en pantalla en vez de los guardados.

- **Dominio (`src/domain/creadorRutina.ts`), funciones puras:**
  - `type LugarRutina = "gimnasio" | "casa"`; `lugarInicial(perfil) → { lugar, equipo }`: `"casa"` con el equipo del perfil (solo los de `EQUIPOS_EN_CASA`) si el perfil dice casa; en cualquier otro caso `"gimnasio"` con el equipo del perfil que haya (hoy vacío: elegir gimnasio en el perfil lo borra).
  - `perfilConLugar(perfil, lugar, equipo)`: copia del perfil con `lugar` y `equipo` cambiados; no toca nivel, zonas ni minutos.
  - `fueraDeLugar(dias, perfilLugar) → string[]`: ids de la biblioteca presentes en la rutina que `disponiblesPara` no devuelve. Un id que no es de la biblioteca (ejercicio propio) nunca sale.
  - `paraAnadir(fichas, perfilLugar)`: las fichas de la biblioteca que `disponiblesPara` devuelve más todas las que no son de la biblioteca (propios), en el orden recibido.
  - `textoLugar(lugar, equipo)`: "en el gimnasio", "en casa con mancuernas y bandas" (en el orden de `EQUIPOS_EN_CASA`, unidos con comas e "y") o "en casa sin equipo".
- **Creador (`RutinaPropia.tsx`):** estado local `lugar` y `equipo`, con `lugarInicial(perfil)` al montar, al crear y al editar. No se escribe en la base ni viaja en `alGuardar`. Todo lo que hoy recibe `perfil` para filtrar (rutina al azar, patrones faltantes, marcas y alternativas, panel) recibe `perfilConLugar(...)`.
- **Dónde va:** un `fieldset` "¿Dónde vas a hacer esta rutina?" debajo del nombre y antes de "¿Cómo querés empezar?". Dos botones con `aria-pressed`, "Gimnasio" y "Casa", en grilla pareja de 2 columnas con `--espacio-botones`, con el mismo aspecto que las divisiones. Con "Casa", debajo, el grupo "Equipo en casa" con un chip por equipo (`.creador-chip`, `aria-pressed`) y, sin ninguno marcado, la nota "Sin equipo marcado se usan solo ejercicios de peso corporal." Al pie, la nota "Arranca con lo que dice tu perfil. Cambiarlo acá vale para esta rutina y no cambia tus preferencias.", que se va al tocar una de las dos opciones (DES-F4-14). Todo con las clases y los tokens de `tema.css`; nada de estilos en línea.
- **Panel (`PanelEjercicios.tsx`):** los resultados pasan por `paraAnadir`; debajo de los filtros, una línea `.creador-nota` "Ejercicios para hacer <textoLugar>." La cuenta y el mensaje de lista vacía usan la lista ya filtrada. "Ya elegidos" no se filtra. El `details` de "Ya elegidos" arranca cerrado en cada apertura del panel (estado local `elegidosAbierto`, `false` al montar) y solo lo cambia la persona con el `summary`; con 0 elegidos queda cerrado.
- **Ejercicios fuera de lugar:** en la fila del ejercicio del creador, una nota con el triángulo de atención (`--atencion`, `aria-hidden`): "No se puede hacer <textoLugar>." No frena el guardado ni cambia el resumen.
- **Rutina al azar:** el texto del botón no cambia; el anuncio de días vacíos tampoco.
- **Tests:** unitarios de las 5 funciones, de pantalla para TST-F4-115 a 119 (creador y panel) y una pasada e2e en 360 px con el cambio a "Casa".

## DES-F4-14 · Imagen desplegable y grupo a la derecha en el creador

Cubre: REQ-F4-34, REQ-F4-33, REQ-F4-35

- **Nota del perfil (REQ-F4-33):** estado local `lugarTocado` (falso al montar) en `RutinaPropia.tsx`; los dos botones de lugar lo ponen en verdadero y la nota "Arranca con lo que dice tu perfil…" solo se pinta mientras es falso. La nota de "Sin equipo marcado…" no cambia.
- **Equipo en casa (REQ-F4-33):** `.creador-equipo` pasa a grilla de 2 columnas iguales (`repeat(2, minmax(0, 1fr))`, `grid-auto-rows: 1fr`, `gap: var(--espacio-botones)`); cada chip ocupa toda su celda, con el texto centrado y `min-height: 44px`; un texto largo ("Barra de dominadas") corta en 2 líneas dentro del chip y los 4 quedan del mismo alto.
- **`ImagenEjercicio` (`src/features/plan/ImagenEjercicio.tsx`):** componente común del panel y del día. Recibe `id`, `nombre`, `abierta` y `alAlternar`. Pinta un botón con el nombre (`aria-expanded`, `aria-controls`, alto mínimo 44 px, nombre en negrita y la flecha `IconoFlecha`/chevron que ya usan los paneles plegables, girada al abrir) y, solo si `abierta`, una región con la ilustración: `IlustracionFicha` de la biblioteca con `lazy` y `Suspense` (el mismo chunk de la ficha, PAR-62), así ninguna ilustración se baja ni se pinta hasta abrir. Cerrada no deja nada en el DOM. La región lleva fondo `--superficie-2`, borde `--borde`, radio del tema y un alto máximo para que no empuje toda la pantalla. Sin estilos en línea.
- **Quién ofrece el desplegable:** los ids de `BIBLIOTECA` (toda la biblioteca tiene ilustración). Un ejercicio propio pinta su nombre como hasta ahora, sin botón.
- **Panel (`PanelEjercicios.tsx`):** en cada resultado, el nombre pasa a ser `ImagenEjercicio`; el grupo, las notas y el botón "Añadir" quedan donde están, y la imagen abierta va a todo el ancho de la tarjeta, debajo de esa fila. Estado local: conjunto de ids abiertos.
- **Día (`RutinaPropia.tsx`):** la cabecera de cada ejercicio es una fila con el nombre (`ImagenEjercicio`) a la izquierda y el grupo a la derecha, alineado arriba (`align-items: start`), como etiqueta `.creador-ejercicio-grupo` en `--texto-suave` que no se achica y, si es larga, corta en 2 líneas con un ancho máximo del 45 %. La imagen abierta va debajo, a todo el ancho de la fila. Estado local: conjunto de claves `día:posición`; subir, bajar o quitar un ejercicio o un día vacía las de ese día.
- **"Cambiar ejercicio" (bug):** el `select` tomaba el ancho de su opción más larga y, en el teléfono, ensanchaba la fila y toda la pantalla. La etiqueta pasa a `display: grid` con `min-width: 0` y el `select` a `width: 100%` con `max-width: 100%` (`.creador-cambiar`); la fila del ejercicio suma `min-width: 0`. Las opciones pasan por `paraAnadir(OPCIONES, perfilLugar)` y conservan la opción del ejercicio actual aunque no entre en el filtro.
- **Días plegables (REQ-F4-35):** en `RutinaPropia.tsx`, estado local `plegados` (conjunto de posiciones de día). Al montar: los días de `inicial` que traen ejercicios; al aplicar la rutina al azar o una división prearmada: todos los que quedaron con ejercicios; en los demás casos, vacío. Encabezado: un botón a todo el ancho, con el mismo patrón que el nombre desplegable de `ImagenEjercicio` (sin fondo de botón, `aria-expanded`, `aria-controls`, chevron que gira, 44 px), con el texto "Ejercicios (N)"; va entre los grupos del día y la lista. Plegada, la lista `ul.creador-ejercicios` no se pinta (no queda en el DOM), así tampoco se cargan sus imágenes. Añadir un ejercicio (panel) o reemplazarlo saca el día de `plegados`; un guardado rechazado por `erroresDelCreador` saca los días que tienen un error de ejercicio antes de llevar el foco al campo. Subir, bajar, duplicar o quitar un día mueve su estado con él (un día duplicado copia el estado del original). "Añadir ejercicios" y los avisos del día quedan fuera del desplegable. Con el día plegado y ejercicios marcados (`marcas` o `fueraDeLugar`), debajo del botón va una nota `.creador-nota` con el triángulo de atención: "N ejercicios con aviso. Desplegá para ver el detalle."
- **Tests:** de pantalla para TST-F4-120 a 128 (con el CSS cargado donde se miden tamaños o posiciones) y una pasada e2e en 360 px que abre y cierra una imagen en el panel y en el día.

## DES-F4-15 · Refuerzo de postura a elección de la rutina

Cubre: REQ-F4-05, REQ-F4-36 (D130). Código crítico: toca la persistencia y la copia de los datos.

- **Dónde se guarda:** en `versionesRutina`, campo opcional `refuerzoPostura` (sí o no). Sin migración: las versiones que no lo tienen se leen como "sin elección" y vale la regla anterior. Cada edición crea una versión nueva con la respuesta de ese momento; las sesiones ya apuntan a su versión, así una sesión empezada conserva la suya.
- **Una sola función decide** (pura, en `src/domain/calentamiento.ts`): recibe la elección de la versión (sí, no o nada), el perfil y los tests; con sí o no manda la elección, y sin elección vale `correspondeCierre`. La usan el Plan, la sesión (`bloquesDe`, con la versión de la sesión) y la pregunta del creador para su valor inicial. `cierrePostura` sigue filtrando con `proponible` y devolviendo `null` con menos de 2 minutos.
- **Pregunta en el creador:** un `fieldset` "¿Querés sumar un refuerzo de postura?" en la tarjeta que sigue a "¿Dónde vas a hacer esta rutina?" (REQ-F4-38), con dos botones `aria-pressed` en grilla pareja ("Sí, sumarlo" y "No") con el aspecto de "Gimnasio" y "Casa", y la nota "Son 3 ejercicios cortos (unos 3 minutos) para la espalda alta, el cuello y los hombros, después de los estiramientos. En cada sesión lo podés saltear." `[SUPUESTO: textos; no promete resultados ni corrige nada, para que no se lea como indicación médica.]` "Armar al azar" no cambia la respuesta.
- **Guardar, duplicar y copia de los datos:** `guardarRutina` escribe el campo en la versión nueva; `duplicarRutina` lo copia; exportar lo lleva tal cual y `importar.ts` lo valida como booleano opcional (otro tipo rechaza la importación entera). Exportar e importar la rutina como texto (DES-F4-11) no lo llevan.
- **Plantillas y minutos del armado:** las plantillas no guardan el campo y siguen con `correspondeCierre`, también para los minutos (`conCierre`).
- **Misiones:** M03 está escondida (D124) y sigue mirando la regla anterior `[SUPUESTO: se alinea cuando las misiones vuelvan]`. La XP por bloque (PAR-80) usa las claves de la sesión y no cambia.

## Ejemplos calculados con el prototipo

**Persona de ejemplo: gimnasio, avanzado, 3 días (push, pull y piernas), 45 minutos, zona lumbar, con refuerzo de postura**

| Sesión | Series | Duración estimada | Ejercicios |
|---|---|---|---|
| Push A | 3 | 42,50 min | Press banca con barra · Press sentado con respaldo con mancuernas · Press inclinado con mancuernas · Elevaciones laterales en polea · Extensión de tríceps en polea con cuerda · Aperturas en polea |
| Pull A | 3 | 37,25 min | Dominadas · Remo sentado en polea · Face pull en polea · Curl con mancuernas · Dead bug |
| Piernas A | 3 | 42,50 min | Prensa de piernas (rodilla hasta 90°) · Hip thrust con barra · Dead bug · Sentadilla búlgara con mancuernas · Curl femoral en máquina · Elevación de talones sentado |

**La misma persona si elige cuerpo completo A, B y A**

| Sesión | Series | Duración estimada | Ejercicios |
|---|---|---|---|
| Cuerpo completo A | 3 | 44,00 min | Prensa de piernas (rodilla hasta 90°) · Press banca con barra · Remo sentado en polea · Curl femoral en máquina · Dead bug · Elevaciones laterales en polea |
| Cuerpo completo B | 3 | 44,00 min | Hip thrust con barra · Press sentado con respaldo con mancuernas · Dominadas · Prensa de piernas (rodilla hasta 90°) · Pallof press con banda · Press inclinado con mancuernas |
| Cuerpo completo A | 3 | 44,00 min | Prensa de piernas (rodilla hasta 90°) · Press banca con barra · Remo sentado en polea · Curl femoral en máquina · Dead bug · Elevaciones laterales en polea |

**Casa con mancuernas, principiante, 2 días, 30 minutos, sin cierre (antes de PAR-88: los obligatorios pasaban los 30 minutos, D22)**

| Sesión | Series | Duración estimada | Ejercicios |
|---|---|---|---|
| Cuerpo completo A | 3 | 35,75 min | Sentadilla goblet con mancuerna · Press con mancuernas en banco plano, agarre neutro · Remo con apoyo en el pecho con mancuernas · Hip thrust con mancuerna · Dead bug |
| Cuerpo completo B | 3 | 35,75 min | Hip thrust con mancuerna · Press sentado con respaldo con mancuernas · Remo con mancuerna a una mano apoyado en banco · Subida a cajón con mancuernas · Plancha lateral |

**Casa con todo el equipo básico, principiante, 4 días, 45 minutos, zona rodilla**

| Sesión | Series | Duración estimada | Ejercicios |
|---|---|---|---|
| Torso A | 3 | 40,25 min | Press con mancuernas en banco plano, agarre neutro · Remo con apoyo en el pecho con mancuernas · Press sentado con respaldo con mancuernas · Dominadas asistidas con banda · Elevaciones laterales con mancuernas |
| Piernas A | 3 | 42,50 min | Sentadilla goblet con mancuerna · Hip thrust con mancuerna · Dead bug · Subida a cajón con mancuernas · Curl femoral con banda · Abducción de cadera con banda |
| Torso B | 3 | 44,00 min | Press sentado con respaldo con mancuernas · Dominadas asistidas con banda · Press inclinado con mancuernas · Remo con apoyo en el pecho con mancuernas · Face pull con banda · Extensión de tríceps con banda |
| Piernas B | 3 | 42,50 min | Subida a cajón con mancuernas · Hip thrust con mancuerna · Pallof press con banda · Abducción de cadera con banda · Curl femoral con banda · Dead bug |

**Gimnasio, intermedio, 6 días, 60 minutos, sin zonas**

| Sesión | Series | Duración estimada | Ejercicios |
|---|---|---|---|
| Push A | 3 | 39,50 min | Press banca con barra · Press militar de pie con barra · Press inclinado con mancuernas · Elevaciones laterales en polea · Extensión de tríceps en polea con cuerda · Aperturas en polea |
| Pull A | 3 | 34,25 min | Dominadas · Remo con barra inclinado · Face pull en polea · Curl con mancuernas · Dead bug |
| Piernas A | 3 | 50,00 min | Sentadilla trasera con barra · Peso muerto convencional con barra · Dead bug · Prensa de piernas (rodilla hasta 90°) · Curl femoral en máquina · Elevación de talones sentado · Abducción de cadera en máquina · Pallof press con banda |
| Push B | 3 | 39,50 min | Press militar de pie con barra · Press inclinado con mancuernas · Press banca con barra · Elevaciones laterales en polea · Extensión de tríceps en polea con cuerda · Aperturas en polea |
| Pull B | 3 | 34,25 min | Remo con barra inclinado · Dominadas · Face pull en polea · Curl con mancuernas · Pallof press con banda |
| Piernas B | 3 | 44,75 min | Prensa de piernas (rodilla hasta 90°) · Peso muerto rumano con mancuernas · Pallof press con banda · Abducción de cadera en máquina · Curl femoral en máquina · Elevación de talones sentado · Dead bug |

## Decisiones para Mauro

| ID | Pregunta | Opciones | Recomendada |
|---|---|---|---|
| D22 | En sesiones de 30 minutos, los ejercicios obligatorios del día (los que aseguran los patrones) no entran con 3 series. ¿Qué hacemos? | a) Ese día pasa a 2 series por ejercicio · b) El core se hace dentro del calentamiento · c) Se dejan afuera y avisa que falta un patrón | **Respondida (2026-12-02), en palabras de Mauro: que tarde más pero se complete toda la rutina; lo importante es tener la rutina a mano, no ir contra reloj.** Los obligatorios van completos con 3 series. Desde D159 (2026-12-23, "Menos series"), con menos de 45 minutos van con 2 o 3 (PAR-88) |
| D23 | Con 6 días hay un solo día de descanso y REQ-F4-11 pide 2 sesiones de movilidad en días de descanso. | a) Se propone 1 sola, el domingo · b) La segunda va como bloque de 8 minutos al final de una sesión de fuerza | **Respondida (2026-12-02): b)** |

## DES-F4-09 · Descanso de los principales con barra

Cubre: REQ-F4-28

- `descansoDe(ejercicioId, clase)` (en `src/catalogo/plantillas.ts`, junto a `CLASES`) devuelve `DESCANSO_PRINCIPAL_CON_BARRA_SEG` (150) si la clase es P y el ejercicio está en `PRINCIPALES_CON_BARRA` (PAR-76); si no, el descanso de la clase. Un principal con barra puesto en un hueco de accesorio conserva los 60 s.
- `armarSesion` guarda en cada ejercicio el descanso de `descansoDe` y lo usa también para decidir si entra un opcional: con un principal con barra puede quedar afuera un opcional que antes entraba (en la tabla de combinaciones, cerca de 4 % de los ejercicios), nunca un obligatorio. Aplica también a la rutina al azar (DES-F4-08), que usa el mismo armador.
- Las rutinas ya guardadas no cambian: el descanso es parte de la versión de la rutina, y la persona lo puede editar en la rutina propia.

## DES-F4-10 · Volumen según el nivel

Cubre: REQ-F4-29

- `seriesDe(clase, nivel)` (en `src/domain/plan.ts`, junto a `SERIES_POR_DEFECTO`) devuelve `SERIES_PRINCIPAL_ENTRENADO` (4, PAR-77) si la clase es P y el nivel es intermedio o avanzado; si no, 3. `armarSesion` la usa al agregar y al decidir si entra un opcional, igual que el descanso de DES-F4-09.
- `tiposPara(dias, nivel)` saca T3b (push, pull y piernas) cuando el nivel es principiante y son 3 días. La rutina al azar (DES-F4-08) y "Elegí tu tipo de rutina" ya usan `tiposPara`, así que no ofrecen T3b a principiantes. `tipoRecomendado` no cambia (T3a para principiante).
- Las rutinas guardadas no cambian: las series son parte de la versión de la rutina. Para no proponer otros opcionales por el volumen nuevo, `recomendaciones` arma el ideal con las series más repetidas entre las filas principales de la rutina guardada (opción `seriesPrincipal` de `armarSemana`; sin filas principales, 3).

## DES-F4-11 · Rutinas como texto

Cubre: REQ-F4-30, REQ-F4-31

- **Formato v1** (`src/domain/rutinaTexto.ts`, puro): primera línea `ArgFit · rutina v1`; segunda, el nombre; después, por día, `Día N · <nombre del día>` y una línea por ejercicio: `- <nombre> · <series> × <min>-<max>[ s] · <descanso> s [EJ-###]`. Un ejercicio propio lleva `[propio]` en lugar del código. Termina con una línea en blanco y `Importalo en ArgFit: Mis rutinas > Importar rutina.`
- **Lectura** tolerante: ignora espacios de más, `\r\n`, mayúsculas, viñetas `•` o `*` y los asteriscos de negrita que suma WhatsApp. Manda el código entre corchetes; el nombre del texto no se usa para buscar. Rechaza más de 20.000 caracteres, más de 6 días o de 30 ejercicios por día, valores fuera de los rangos de REQ-F4-03, un nombre de rutina de más de 60 letras (`NOMBRE_RUTINA_MAX`) o de día de más de 30 (`MAX_NOMBRE_DIA`) y un mismo código dos veces en un día, con un mensaje que dice la línea. Al revisar se corre también `validarRutinaPropia`, así nada que "Guardar rutina" rechace pasa la revisión.
- **Revisión** (`src/domain/importarRutina.ts`, pura): recibe la rutina leída, el perfil, los bloqueos por dolor y la biblioteca, y devuelve por ejercicio `ok`, `afuera` (código desconocido o propio) o `revisar` con el motivo (`zona`, `dolor` o `equipo`) y la alternativa que daría el creador con los mismos filtros (o ninguna). Pausado por dolor y sin alternativa: la elección de entrada es `quitar`. Reusa las funciones de filtros del creador y de la rutina propia; no duplica reglas.
- **Pantalla:** en Mis rutinas, "Importar rutina" abre `/plan/rutinas/importar` con un `textarea`, "Revisar" y, tras revisar, la rutina día por día; cada ejercicio para revisar muestra el motivo y dos tarjetas de radio, "Cambiar por <alternativa>" (elegida) y "Dejar el original". "Guardar rutina" escribe los desbloqueos elegidos y la rutina en una sola transacción (`guardarRutina` con `desbloquear`, DES-F4-05) como una rutina que no es la activa y vuelve a Mis rutinas con la confirmación.
- **Exportar:** en el menú de la rutina, "Exportar" usa `navigator.share` con el texto si existe; si no, el portapapeles; si los dos fallan, una ventana emergente con el texto en un `textarea` de solo lectura y todo seleccionado.

## DES-F4-12 · "Días de tu rutina" plegable

Cubre: REQ-F4-32, REQ-F4-11

- `DiasRutina` (`src/features/plan/DiasRutina.tsx`) usa el patrón de panel plegable (`.panel-plegable`, DES-D4-14) como `MovilidadPerfil`: un `h2` con un botón que lleva `aria-expanded` y `aria-controls`, y debajo el cuerpo con `hidden` mientras está cerrado. La sección conserva su nombre accesible "Días de tu rutina".
- Cerrado, el encabezado dice "Días de tu rutina · <resumenDias de los días guardados>", con la parte de los días en `--texto-suave` (`.panel-atributo-estado`); abierto, solo "Días de tu rutina".
- Estado local: `abierto` (falso al entrar) y `guardados`. Guardar con éxito actualiza `guardados`, cierra el panel y deja el `role="status"` fuera del cuerpo, para que se vea con el panel cerrado. Error o rechazo: el panel queda abierto con el `role="alert"`.
- Va en tarjeta, como el panel de movilidad. Cada sesión es una tarjeta con su número en un círculo de `--acento`, "SESIÓN N" chico en `--texto-suave` y el nombre del día en `--fuente-titulos`, con el selector debajo a todo el ancho; el selector conserva el nombre accesible "Sesión N: <nombre>" y el círculo es `aria-hidden` (pedido de Mauro: "más lindo, siguiendo la estética de la app"). Sin cambios en datos ni en la base.
- Movilidad en Mi perfil (`MovilidadPerfil`, REQ-F4-11): el título deja de repetir los días al abrir, como "Días de tu rutina". Cada día es una `label.tarjeta.dias-movilidad-dia` con el círculo `.dias-sesion-numero` (con `IconoTilde` y fondo `--acento` si está marcado, vacío con borde `--borde` si no) y el nombre en `.dias-sesion-nombre`; la casilla real queda encima de toda la tarjeta con opacidad 0, así se toca en cualquier parte y conserva su nombre y su foco. La tarjeta marcada lleva borde de `--acento`.
- Movilidad en Mi perfil sin lo repetido: `Bloque` deja de pintar el `h2` "Movilidad y postura (opcional)" y la lista por día; arma una sola sesión con `armarSesionMovilidad(0, …)` para decir "Unos N min" en el texto de la tarjeta y deja una línea `.texto-suave` con lo opcional y, con 6 días sin días propios, el bloque de `armarBloqueMovilidad`.

## DES-F4-17 · La rutina según el objetivo

Cubre: REQ-F4-39 (D156)

- **`src/domain/objetivo.ts`** es la única tabla de PAR-85: `dosisDe(id, clase, nivel, objetivo, porSegundos)` da series, rango y descanso de cada fila; lo que se cuenta en segundos, minutos o pasos conserva su rango. Un objetivo que no está en la tabla arma "equilibrado".
- **`armarSesion`** la usa en cada hueco. Con `completa`, los opcionales entran con 3 series, para que quepan más músculos, y después cada ejercicio menos el core suma una serie si entra en los minutos, hasta 4. "Perder grasa" aparta el lugar del aeróbico (`AEROBICOS`, el primero que la persona puede hacer) antes de sumar opcionales; si hace falta, los principales ceden la 4.ª serie.
- **Perfil para armar**: `usePerfilParaArmar` cambia "fuerza" por "equilibrado" en modo prudente y lo reciben el plan, el resultado del test y el creador.
- **Versión de rutina**: `versionesRutina.objetivo` (opcional, DES-D2-01) guarda con qué objetivo se armó. `recomendaciones` compara los ejercicios con ese objetivo, no con el del perfil, y suma la propuesta `cambiar-objetivo` si son distintos. `conSuVariante` conserva las variantes aceptadas (DES-F2-11).
- **Textos**: `src/catalogo/objetivos.ts`, borrador hasta la revisión profesional (PAR-45). Van en la pregunta del inicio y al editar el objetivo en Mi perfil.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Plantillas concretas por día, verificadas contra la biblioteca en todas las combinaciones.
- [x] D23 respondida: b).
- [x] D22 respondida.
- [x] OK de Mauro.
