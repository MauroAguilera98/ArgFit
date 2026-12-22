---
paths:
  - "specs/**/*.md"
---

# Specs de la app (SDD liviano)

- **La spec es la única fuente de verdad.** Si un hallazgo la contradice, primero se enmienda la spec (versión + changelog) y después se propaga. Si `claude/estado.md` choca con `specs/`, manda `specs/`.
- **Archivos:** `specs/01-alcance.md` (Fase 1), `specs/requisitos/<F>-<tema>.md` (Fase 2), `specs/diseno/<F|D>-<tema>.md` (Fase 3), `specs/tareas/<F>-tareas.md` (Fase 4), `specs/historial.md` (changelog y revisiones), `specs/trazabilidad.md` (generado: no se edita a mano). Mapa y versiones en `specs/00-index.md`.
- **Versiones (SemVer):** cada archivo lleva `version:` en el frontmatter. El OK de Mauro es PATCH; una decisión que cambia texto es MINOR; poner al día tablas de estado o rutas es PATCH. Cada cambio deja una línea en `specs/historial.md`.
- **Formato que leen los scripts** (`scripts/revisar-specs.mjs`):
  - PAR: `| PAR-NN | <nombre> | <valor> | <unidad> | <por qué> |` en el alcance.
  - REQ: encabezado `### REQ-F1-01 · <título> · <Must|Should|Could>` y debajo la oración EARS.
  - TST: encabezado `#### TST-F1-001 · <feliz|negativo|borde|riesgo>` debajo de su REQ, y el Gherkin (Dado / Cuando / Entonces).
  - DES: encabezado `## DES-F1-01 · <título>` con una línea `Cubre: REQ-F1-01, REQ-F1-02`.
  - TASK: fila de la tabla `| ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |`. Listas con comas; rangos de TST como `TST-F1-001 a 005`.
- **Forma:** requisitos EARS sin nombrar tecnologías; un TST feliz y uno negativo por REQ como mínimo; todo medible con número; `[SUPUESTO: …]` o `[NECESITA ACLARACIÓN: …]` en vez de inventar.
- **Decide Mauro:** valores de PAR, REQ (más allá de un PATCH de texto), principios y alcance, todo consejo de salud (contraindicaciones, topes, textos), qué datos personales se guardan, terceros, precios y pagos, borrar o debilitar un TST. Las preguntas van con opciones a/b/c escritas en la spec o en `claude/estado.md`, no solo en el chat. Una decisión [AUTO] que toca 3 archivos de `specs/` o más, se frena.
- **Controles:** `npm run specs` (lo corre también un hook al guardar, en modo parcial; avisa si un REQ Must nuevo solo tiene tests de datos o de dominio: le falta uno desde la pantalla) y, después de cambiar una spec, `npm run specs:matriz`.
- **Números:** los ejemplos de reglas (XP, niveles, progresión) se calculan con un script o un test antes de escribirlos; las fórmulas viven en los PAR.
