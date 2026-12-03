---
version: 0.2.0
---

# D4 · Diseño visual e ilustraciones (tareas)

Estado: **para revisar.** Deriva de `specs/diseno/D4-diseno-visual.md` 0.1.0 (plan aprobado por Mauro, D52 a D58). Lotes 10 y 11 en `specs/tareas/00-lotes.md`. Solo TASK-D4-04 es crítica (escribe en el almacenamiento local y toca borrar todo); las demás son de presentación y no tocan datos ni reglas de seguridad física.

Changelog: 0.2.0 (2026-12-03) D59: TASK-D4-12 (paleta, Barlow y escritorio) y TASK-D4-13 (goniómetro), lote 12. 0.1.1 (2026-12-03) archivos reales de TASK-D4-01 a 06: borrar todo ya limpia `localStorage` (no se toca `borrar.ts`), la ilustración de la ficha va en su propio chunk (`IlustracionFicha.tsx`), Vitest procesa CSS para el test de contraste. 0.1.0 (2026-12-03) primer borrador.

| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |
|---|---|---|---|---|---|---|---|---|
| TASK-D4-01 | Hoja `tema.css` con los tokens Fragua en claro y oscuro, estilos base de elementos y test de contraste AA que lee la hoja | REQ-F1-10 | TST-F1-027 | DES-D4-01, DES-D4-02 | — | — | no | `src/ui/tema.css`, `src/ui/tema-contraste.test.ts`, `src/main.tsx`, `vite.config.ts` |
| TASK-D4-02 | Encabezado con emblema, navegación inferior de 4 pestañas con `aria-current`, pie con los demás links | REQ-F1-10 | TST-F1-027 | DES-D4-03, DES-D4-05 | TASK-D4-01 | — | no | `src/app/rutas.tsx`, `src/app/Navegacion.tsx`, `src/app/navegacion.test.tsx`, `src/ui/Emblema.tsx`, `src/ui/tema.css` |
| TASK-D4-03 | Clases `.primario`, `.peligro`, `.tarjeta`, `.chip` y `.aviso` aplicadas en las pantallas principales (inicio, plan, sesión, ficha, personaje, mis datos) | REQ-F1-10 | TST-F1-027 | DES-D4-02 | TASK-D4-01 | — | no | `src/ui/tema.css`, `src/features/**/*.tsx`, `src/app/*.tsx` |
| TASK-D4-04 | Selector de tema Automático, Claro u Oscuro en "Mis datos", guardado en el dispositivo, aplicado antes de montar; borrar todo lo borra con el resto de `localStorage` | REQ-F1-13 | TST-F1-033, TST-F1-034 | DES-D4-04 | TASK-D4-01 | — | sí | `src/ui/tema.ts`, `src/ui/tema.test.ts`, `src/main.tsx`, `src/features/datos/MisDatos.tsx`, `src/features/datos/SelectorTema.tsx`, `src/features/datos/selectorTema.test.tsx`, `index.html` |
| TASK-D4-05 | Emblema como ícono de la app, colores del manifiesto y `theme-color` por esquema | REQ-F1-10 | TST-F1-027 | DES-D4-05 | TASK-D4-02 | — | no | `vite.config.ts`, `index.html`, `src/ui/Emblema.tsx` |
| TASK-D4-06 | Motor de figuras SVG (esqueleto, poses, apoyo en el piso, equipo, alternancia y modo quieto) y piloto de 10 ilustraciones en la ficha: EJ-001, 017, 020, 025, 029, 041, 044, 058, 085 y 151 | REQ-F2-10 | TST-F2-021, TST-F2-023 | DES-D4-06 | TASK-D4-01 | — | no | `src/ui/figura/*.ts`, `src/ui/figura/*.tsx`, `src/ui/figura/*.test.ts(x)`, `src/catalogo/ilustraciones.ts`, `src/features/biblioteca/Ficha.tsx`, `src/features/biblioteca/IlustracionFicha.tsx` |
| TASK-D4-07 | Ilustraciones de los 78 ejercicios de fuerza | REQ-F2-10 | TST-F2-021 | DES-D4-06 | TASK-D4-06 | — | no | `src/catalogo/ilustraciones.ts`, `src/ui/figura/equipo.tsx` |
| TASK-D4-08 | Ilustraciones de los 72 de movilidad y los 12 de postura | REQ-F2-10 | TST-F2-021 | DES-D4-06 | TASK-D4-06 | — | no | `src/catalogo/ilustraciones.ts`, `src/ui/figura/equipo.tsx` |
| TASK-D4-09 | Control de cobertura (cada ejercicio con ilustración, el que falta se nombra) y de peso (PAR-72) | REQ-F2-10 | TST-F2-022 | DES-D4-06 | TASK-D4-07, TASK-D4-08 | — | no | `src/catalogo/ilustraciones.test.ts` |
| TASK-D4-10 | Guías ilustradas del test de movilidad (5 zonas) y del chequeo de postura (4 ítems) | REQ-F3-01, REQ-F3-02 | TST-F3-001, TST-F3-004 | DES-D4-06 | TASK-D4-06 | — | no | `src/catalogo/guias.ts`, `src/features/evaluacion/TestMovilidad.tsx`, `src/features/evaluacion/TestPostura.tsx`, `src/features/evaluacion/test.test.tsx` |
| TASK-D4-11 | Figura del personaje por tramo de nivel, con texto alternativo | REQ-F7-13 | TST-F7-033, TST-F7-034 | DES-D4-06 | TASK-D4-06 | — | no | `src/features/personaje/Personaje.tsx`, `src/features/personaje/FiguraPersonaje.tsx`, `src/features/personaje/personaje.test.tsx` |
| TASK-D4-12 | Paleta y tipografía del diseño de v0 (D59): tokens nuevos con `--primario`, Barlow y Barlow Condensed locales, títulos en mayúsculas, emblema e ícono con la paleta nueva, navegación lateral desde 960 px | REQ-F1-10, REQ-F1-13 | TST-F1-027, TST-F1-033 | DES-D4-01, DES-D4-03, DES-D4-05 | TASK-D4-01 | — | no | `src/ui/tema.css`, `src/ui/tema-contraste.test.ts`, `src/ui/fuentes/*`, `src/ui/tema.ts`, `src/ui/tema.test.ts`, `src/ui/Emblema.tsx`, `index.html`, `vite.config.ts` |
| TASK-D4-13 | Goniómetro de la semana en "Tu plan" con los datos de `contarSemana` | REQ-F4-17 | TST-F4-045, TST-F4-046 | DES-D4-07 | TASK-D4-12 | — | no | `src/ui/Goniometro.tsx`, `src/ui/goniometro.test.tsx`, `src/features/plan/Plan.tsx`, `src/app/rutasPlan.tsx` |

Antes de TASK-D4-07, Mauro aprueba el piloto de TASK-D4-06 con capturas. Antes de TASK-D4-11, confirma los tramos (`[SUPUESTO]` en REQ-F7-13).
