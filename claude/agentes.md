# agentes · Orquestación de la app
v0.3.1 · 2026-12-10 · Adaptado de `agentes.md` 1.8.0 de Infiltown. Cómo se reparte el trabajo entre el orquestador y los subagentes. Para usarlo, Mauro escribe en cualquier chat: "usá los agentes" (o nombra uno). **§1.2 aplica a todos los chats.** **§1.3 (modo autónomo) rige en la Fase 5.** Cada rol es un agente de `.claude/agents/`: este archivo dice quién, cuándo y con qué esfuerzo; el agente, cómo.

## 1. Roles

| Rol | Modelo | Agente | Hace | No hace |
|---|---|---|---|---|
| Orquestador | Fable (el chat principal) | — | Planifica, decide diseño, escribe consignas, elige el modelo y el esfuerzo de cada subagente, juzga contradicciones, habla con Mauro | No lanza agentes para tareas chicas |
| Lector | Haiku | `lector` | Localiza y extrae **citas textuales** con ID y archivo | No resume ni interpreta |
| Implementer | Sonnet · Opus (crítico) | `implementer` (un hook le bloquea `specs/` y `.claude/`) | Código TypeScript + tests desde una consigna cerrada; en la Fase 4, borradores de tareas | No decide diseño |
| Verificador | Sonnet · Sonnet + Opus (crítico) | `verificador` · `verificador-critico` | Compara lo entregado contra un checklist y la consigna, sin haber visto cómo se produjo | No corrige ni reescribe |

Plan Max (desde el 2026-12-06): se gasta más en verificar, que es donde un modelo chico se queda corto. Lo que cuida la calidad del contexto se mantiene: leer solo la parte de `specs/` que pide la tarea (§3).

## 1.1 Esfuerzo

| Rol | Esfuerzo | Por qué |
|---|---|---|
| Lector (Haiku) | `low` | Copia citas |
| Implementer (Sonnet), Fase 4 y código no crítico | `high` | Menos idas y vueltas con el juez |
| Implementer (Opus, `model: opus` al lanzarlo), código crítico | `high` | En datos de salud, persistencia o progresión de carga, un error lastima o borra |
| Verificador (Sonnet) | `medium` | Comparar exige cuidado; Haiku dejaba pasar fallas |
| Verificadores críticos (uno Sonnet y otro Opus, `model: opus` al lanzarlo), código crítico | `high` | Su trabajo es encontrar cómo se rompe; dos modelos distintos encuentran fallas distintas |

Esta tabla es el reparto por defecto. **El orquestador (Fable) elige el modelo y el esfuerzo de cada lanzamiento** según la tarea: puede subir uno (por ejemplo, Opus para una TASK no crítica pero enredada) o bajarlo (Haiku para un control mecánico) y lo dice en una línea del informe. Lo que no baja: el código crítico siempre lleva dos verificadores críticos de modelos distintos. `max` no se usa en ningún agente.

**Código crítico** = toca datos personales o de salud (perfil, lesiones, medidas, fotos, exportar y borrar), la persistencia local y sus migraciones, auth, sincronización, pagos, o las reglas de seguridad física (progresión de carga, topes, contraindicaciones, dolor). Lo revisan **dos `verificador-critico` en paralelo** (uno Sonnet y otro Opus), misma rúbrica, sin ver al otro: pasa si pasan los dos. Si marcan fallas y se corrigen, se permite una segunda ronda (tope de 3). XP, niveles y misiones no son críticos (no hay economía entre usuarios), pero sus reglas son funciones puras con tests de invariantes.

## 1.2 Aviso de modelo, agentes y esfuerzo (todos los chats)
Cada respuesta que cierre una tarea, una fase o un pedido termina con:

> **Para lo siguiente:** `<Fable | Opus | Sonnet>` · `<low | medium | high | xhigh>` · <directo, o qué agentes y cuántos> · <qué sigue y por qué, en ≤ 1 renglón>

Fable para planificar, alcance, diseño, decisiones con criterio, contradicciones y orquestar lotes; Opus para código crítico; Sonnet para tareas acotadas (una TASK no crítica, un PATCH de texto).

## 1.3 Modo autónomo de la Fase 5
Rige por defecto en la Fase 5; "modo manual" lo apaga y "modo autónomo" lo prende.

1. **Cierre automático de TASK no críticas** (`Crítico: no` y sin tocar lo de §1.1): quedan **"hecha (auto)"** si pasan el juez, la CI del PR y **un** Verificador Sonnet. Se anota en `specs/historial.md`. Mauro puede revertir cualquiera. Las críticas quedan "para revisar" hasta su OK.
2. **Decide el orquestador (marca [AUTO] y changelog):** nombres de módulos, componentes, campos y archivos; listas que la spec deja abiertas (ej. textos de misiones, íconos); [SUPUESTO] que no cambian un PAR ni un REQ; PATCH de texto sin cambio de comportamiento; orden y agrupación de lotes.
3. **Decide Mauro (se frena con opciones a/b/c):** valores de PAR, REQ, principios y alcance · todo consejo de salud (contraindicaciones, topes, textos) · qué datos personales se guardan y terceros · precios y pagos · mergear y publicar · borrar o debilitar un TST · una decisión [AUTO] que toque 3 archivos de `specs/` o más.
4. **Lotes:** de 3 a 10 TASK sin dependencias entre sí ([P]), una rama y un PR por lote, informe de una pantalla (skill `cerrar-task`). Mauro revisa y mergea el PR.
5. **Frenos:** 3 intentos por TASK; si 2 TASK seguidas fallan el juez, se frena el lote; las racionalizaciones frenan la entrega; lo que solo se puede probar en un celular real queda "hecha (auto), prueba en celular pendiente" en `claude/estado.md` §2.

## 2. Cuándo usar agentes (y cuándo no)

| Fase | Quién | Por qué |
|---|---|---|
| 1 Alcance y reglas · 2 Requisitos · 3 Diseño | Orquestador directo | Es criterio; delegarlo no ahorra |
| 4 Tareas | Directo si son ≤ 20 TASK; si no, Implementer → Verificador (Sonnet) | Es voluminoso y mecánico |
| 5 Implementación | Implementer por TASK → Verificador (dos Sonnet si es crítico) | Las TASK son atómicas y están trazadas |

**Umbral:** si entra en 2–3 llamadas, se hace directo.

## 3. Reglas de ahorro
1. Un lanzamiento por lote, nunca uno por REQ.
2. Las correcciones van al mismo Implementer por `SendMessage`. El Verificador es al revés: cada pasada es un agente nuevo, con el artefacto actual, la consigna original y lo que cambió.
3. Rutas exactas en la consigna; prohibido leer todo `specs/` "por las dudas".
4. Un ID se ubica en `specs/trazabilidad.md` o con grep.
5. El artefacto va a un archivo, no al chat: el agente devuelve ≤ 15 líneas.
6. Paralelo solo con [P].
7. El orquestador no relee el artefacto completo: lee el informe del Verificador y lo que marcó.
8. Esfuerzo según §1.1, nunca más alto "por las dudas".
9. Después de cambiar una spec: `npm run specs:matriz` y commitear lo que cambió.

## 4. Flujo de un lote
1. **Orquestador:** arma la consigna (§5) con los IDs y las rutas.
2. **Lector** (si hace falta contexto): devuelve las citas.
3. **Implementer:** en la Fase 4 escribe en `claude/borradores/`; en la Fase 5, en los archivos de la fila de la TASK. Corre el juez y devuelve su informe.
4. **Verificador:** artefacto + consigna + checklist (§6) + salida del juez → tabla `ítem | OK/FALLA | evidencia`.
5. **Si hay fallas:** grep antes de aplicar las de "repetido", "no existe" o "sigue estando"; de ejecución, al Implementer; de diseño, las resuelve el orquestador (spec primero); de criterio después de 3 pasadas, a Mauro con opciones.
6. **Si pasa:** Fase 4, el orquestador pasa el borrador a `specs/tareas/` con versión y changelog. Fase 5, cierre con la skill `cerrar-task`.

## 5. Plantillas de consigna
Las reglas fijas de cada rol están en `.claude/agents/<rol>.md` y se cargan solas. Al lanzar alcanza con lo variable:
- **Lector:** IDs o tema · rutas a leer · máximo de filas.
- **Implementer:** TASK (ID, fila completa) · citas de los REQ y TST · rutas que puede tocar · decisiones ya tomadas · `effort: high` si es crítica.
- **Verificador:** rutas del artefacto · consigna original del Implementer · checklist de §6 · salida del juez · lo que cambió (si es 2.ª pasada).

## 6. Checklists del Verificador

**Fase 4 (tareas):** cada TASK ≤ 1 día · cita ≥ 1 REQ y ≥ 1 TST · cada TST que cita prueba un REQ que la TASK nombra · columna Archivos concreta (no "varios") · Crítico según §1.1 · [P] solo si no depende de pendientes · el test se escribe antes que el código. Lo contable (cobertura, IDs, ciclos) lo da `npm run specs`.

**Fase 5 (código):** encabezado con REQ, TST y TASK · cada `it(` empieza con su TST · reglas como funciones puras fuera de la UI · invariantes y borde rechazado en los tests · nada de datos personales en logs, URLs o red · escrituras idempotentes · la recomendación respeta el tope del PAR y el dolor o la lesión ganan · accesible a 360 px · si toca pantallas, las reglas PV y AF de la skill `pulido-visual` que apliquen · sin racionalizaciones en el informe. Meta con límite: pasan los tests de la TASK **y** no se borró, salteó ni debilitó ninguno **y** no cambió `specs/` ni `.claude/` **y** el diff solo toca lo que nombra la TASK. Lo determinista lo da el juez.

## 7. Cambios
- 0.3.1 (2026-12-10): a pedido de Mauro ("Estas reglas usalas siempre para contrastar las decisiones"), el checklist de la Fase 5 suma la skill `pulido-visual` para toda TASK que toca pantallas.
- 0.3.0 (2026-12-06): a pedido de Mauro, el orquestador es Fable: planifica, maneja los subagentes y elige el modelo y el esfuerzo de cada uno; la tabla de §1.1 queda como reparto por defecto.
- 0.2.0 (2026-12-06): reparto para el plan Max, aprobado por Mauro: verificador Haiku → Sonnet; verificadores críticos Sonnet + Opus con segunda ronda permitida; implementer Sonnet high (Opus en crítico); Fable para planificar.
- 0.1.0 (2026-12-01): primera versión, adaptada de Infiltown 1.8.0. Fases 4–7 → 4 y 5; código crítico redefinido para la app; PR por lote en vez de commits en `main`; Jest en Studio y Open Cloud → CI del PR. En revisión hasta el OK de Mauro.
