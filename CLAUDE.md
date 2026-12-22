# ArgFit

<!-- CLAUDE.md 0.1.2 · 2026-12-17 · Lo que todo chat necesita siempre, y nada más (menos de 200 líneas).
Lo que vale para una carpeta va en .claude/rules/; los procedimientos, en .claude/skills/.
Adaptado de Infiltown 1.1.0. Cambios: 0.1.2 (2026-12-17) regla de Mauro: sin textos redundantes (DES-D4-54). 0.1.1 (2026-12-16) D150: el merge de un PR es el OK de Mauro para sus TASK críticas. 0.1.0 (2026-12-01) primera versión, en revisión hasta el OK de Mauro. -->

Web app instalable (PWA) de Mauro para entrenar fuerza, movilidad y postura, con progresión estilo RPG (XP, niveles, atributos, misiones). Se especifica con Spec-Driven Development liviano. Equipo de una persona: Mauro decide, Claude (Fable) planifica y orquesta.

## Arranque de cada chat
1. Decí en una línea en qué fase estamos y qué sigue.
2. Para eso, leé solo `claude/estado.md` §0 (fase actual) y §1 (lo último). El resto es historial: buscá con grep lo que la tarea pida.

## Fuente de verdad
- `specs/` manda: mapa y versiones en `specs/00-index.md`, matriz REQ → DES → TST → TASK en `specs/trazabilidad.md` (la genera `npm run specs:matriz`). Si `claude/estado.md` choca con `specs/`, manda `specs/`.
- Método y fases: `claude/instrucciones-proyecto.md`. Lo no negociable: spec primero (versión + changelog), requisitos EARS sin tecnologías, Gherkin feliz y negativo por REQ, medible o no existe, `[SUPUESTO]` o `[NECESITA ACLARACIÓN]` en vez de inventar, y trazabilidad total.
- Fases: 1 alcance y reglas · 2 requisitos · 3 diseño · 4 tareas · 5 implementación con PRs. Cada fase cierra con el OK de Mauro.

## Fase 5 (implementación), modo autónomo
- Roles, esfuerzo, modo autónomo y checklists: `claude/agentes.md`. Loop de una TASK: skill `loop-implementacion`. Cierre: skill `cerrar-task`.
- Las TASK no críticas se cierran solas; las críticas quedan "para revisar" hasta que Mauro mergea su PR: el merge es su OK (decisión de Mauro, 2026-12-16, D150, #279).
- **Código crítico** = toca datos personales o de salud (perfil, lesiones, medidas, fotos, exportar y borrar), la persistencia local y sus migraciones, auth, sincronización, pagos, o las reglas de seguridad física (progresión de carga, topes, contraindicaciones, qué pasa si hay dolor).
- **Siempre lo decide Mauro.** Frená y preguntá con opciones a/b/c cuando toque:
  - valores de PAR (XP, niveles, umbrales, topes de progresión), REQ, principios o el alcance
  - todo lo que sea consejo de salud: contraindicaciones, límites de carga, textos que puedan leerse como indicación médica
  - qué datos personales se guardan, dónde y por cuánto; sumar un servicio de terceros (analytics, backend, IA)
  - precios, pagos o publicidad
  - mergear un PR o publicar en producción
  - borrar o debilitar un TST
  - una decisión [AUTO] que toque 3 archivos de `specs/` o más
- "modo manual" apaga el modo autónomo; "modo autónomo" lo vuelve a prender.

## Agentes (`.claude/agents/`)
| Agente | Modelo y esfuerzo por defecto | Para |
|---|---|---|
| `lector` | Haiku, low | Citas textuales de `specs/` con archivo |
| `implementer` | Sonnet, high (Opus, high, en crítico) | Código y tests de TASK desde una consigna cerrada; no edita `specs/` ni `.claude/` |
| `verificador` | Sonnet, medium | Revisar una TASK no crítica o un artefacto contra su checklist |
| `verificador-critico` | Dos en paralelo: uno Sonnet y otro Opus (`model: opus` al lanzarlo), high | Código crítico (definición arriba) |

- El orquestador es Fable: planifica, arma las consignas y elige el modelo y el esfuerzo de cada lanzamiento (`claude/agentes.md` §1.1); la tabla es el reparto por defecto.
- Si la tarea entra en 2 o 3 llamadas, hacela directo: los agentes son para lotes. Un lanzamiento por lote.
- Las correcciones van al mismo Implementer por `SendMessage`. Cada pasada del Verificador es un agente nuevo.

## Stack [SUPUESTO hasta la Fase 3]
TypeScript estricto · React + Vite · `vite-plugin-pwa` (instalable y offline) · IndexedDB con Dexie, local primero · Vitest + Testing Library · Playwright para e2e · Biome (lint y formato) · CI en GitHub Actions. Sin backend en el MVP: los datos de salud quedan en el dispositivo. Si la Fase 3 lo cambia, se actualizan este bloque, `scripts/juez.mjs`, el hook y la CI.

## Comandos
- **App** (los crea la TASK base): `npm run dev` · `npm run typecheck` · `npm run lint` (Biome, falla con lint o formato) · `npm test` (Vitest) · `npm run build` · `npm run e2e` (Playwright) · `npm run e2e:safari` (los recorridos principales en WebKit).
- **Juez:** `/juez TASK-…`, o `npm run juez -- --task TASK-…` (`node scripts/juez.mjs`).
- **Specs:** `npm run specs` (control, `node scripts/revisar-specs.mjs`) · `npm run specs:matriz` (regenera `specs/trazabilidad.md`).
- **CI:** cada PR y cada push a `main` corre el control de specs, tipos, Biome, Vitest, el build y Playwright. Un push nuevo cancela la corrida anterior de la misma rama, y los cambios solo de documentación (`README.md`, `README.es.md`, `LICENSE`, `CLAUDE.md`, `docs/`, `claude/` y las guías de `.claude/`) no la disparan.

## Mapa
| Ruta | Qué hay |
|---|---|
| `src/` | App (la estructura interna la fija el diseño, Fase 3) |
| `src/**/*.test.ts(x)` | Tests de Vitest, junto al módulo |
| `e2e/` | Tests de Playwright |
| `specs/` | Alcance, requisitos, diseño, tareas, matriz |
| `scripts/` | Juez y control de specs (Node, sin dependencias) |
| `claude/` | Estado, agentes e instrucciones del proyecto |

## Forma de responder
- Español rioplatense con voseo. Prosa en español; identificadores, componentes y archivos en inglés.
- Markdown ejecutivo: tablas y listas, sin relleno. En el chat va solo qué cambió, nunca un doc entero.
- Cada respuesta que cierra una tarea, una fase o un pedido termina con `**Para lo siguiente:** <Fable | Opus | Sonnet> · <esfuerzo> · <directo, o qué agentes y cuántos> · <qué sigue>`. Criterio en `claude/agentes.md` §1.2.

## Reglas de diseño (pantallas)
- Todo plegable arranca cerrado (REQ-F1-10, D134; lo controla `src/app/desplegables.test.ts`). Un aviso de seguridad que está a la vista no pasa a quedar dentro de un plegable cerrado.
- Cada letra de rango tiene su color fijo en toda la app: se muestra con `src/ui/Rango.tsx` (tokens `--rango-*` de `src/ui/tema.css`), nunca con un color suelto (DES-D4-41).
- Filas de botones, accesos y menús: `specs/diseno/D4-diseno-visual.md` (DES-D4-33, DES-D4-34 y DES-D4-18).
- Sin textos redundantes (regla de Mauro, 2026-12-17, DES-D4-54): ningún título, rótulo, leyenda o texto repite lo que ya dice otro a la vista en el mismo bloque. Ejemplos: un título encima de otro que dice lo mismo ("Resumen y constancia" arriba de "Tu constancia"), un título igual al único botón que encabeza, el mismo dato dos veces. Queda uno, el más claro; si un control necesita nombre para el lector de pantalla, va con `solo-lector` o `aria-label`. Si sacar un texto haría perder información (no la repite), se le pregunta a Mauro. Se revisa al escribir la consigna, al implementar y al verificar cada pantalla.
- Toda decisión sobre pantallas se contrasta con la skill `pulido-visual` (regla de Mauro, 2026-12-10): al proponer un diseño, al escribir la consigna, al implementar y al verificar una TASK que toca pantallas. Si una regla de la skill choca con `specs/`, manda la spec y el choque se le lleva a Mauro.

## Ilustraciones de ejercicios
- Cada imagen del generador se revisa contra los pasos de su ficha antes de subirla. Si no muestra la posición que piden, o queda una duda, no se sube así: se le pasa al generador un boceto simple de las dos posiciones y una ilustración del paquete como referencia de estilo (regla de Mauro, 2026-12-19: "si una imagen no sale como queres, hay que pasarle boceto").

## Git
- Una rama y un PR por lote (`lote/<n>-<tema>`); `main` solo recibe merges con la CI en verde. Mauro mergea. Sin force-push. Mensajes en español: `TASK-…: <qué>`.
- No se commitean `claude/borradores/`, `.env*` ni lo personal: `CLAUDE.local.md`, `.claude/settings.local.json` y `.claude/worktrees/`.

## Hooks y permisos (`.claude/settings.json`)
- Al guardar, un hook revisa el archivo: Biome (formatea y lint), encabezado `// REQ-… · TST-… · TASK-…` en `src/` y `e2e/`, y el control de specs en modo parcial si es un `.md` de `specs/`. Si devuelve un error, corregilo antes de seguir.
- Instalar dependencias, mergear y publicar piden permiso. Force-push y push directo a `main` están bloqueados; `.env*` y `*.key` no se leen con las herramientas de archivos (un comando de Bash no lo frena: igual vale la regla).
