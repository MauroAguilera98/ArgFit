# Arquitectura de ArgFit

Resumen para leer en cinco minutos. La fuente de verdad es [`specs/diseno/`](../specs/diseno/): `D1-arquitectura.md`, `D2-datos.md` y `D3-motor-reglas.md`. Si este resumen choca con esos archivos, mandan ellos.

## Restricciones que dieron forma al diseño

| Restricción | De dónde sale | Qué obliga |
|---|---|---|
| Los datos de salud no salen del dispositivo | Principio P2 (privacidad) | Sin backend, sin analytics, cero pedidos de red después de la carga |
| Ninguna serie se pierde ni se duplica | Principio P3 (integridad) | Transacciones, ids deterministas, candado entre pestañas |
| Los mismos datos dan siempre el mismo resultado, y cada número se explica | Principio P5 (progreso honesto) | Motor de reglas puro; se guardan hechos y se recalcula lo derivado |
| Se usa en el celular, en el gimnasio, a veces sin señal | Principio P6 (móvil primero) | PWA offline, JavaScript inicial ≤ 200 KB con gzip, pantalla desde 360 px |
| Equipo de una persona | Alcance | Pocas dependencias, todo verificable por la CI |

## Capas

```mermaid
flowchart TB
  APP["app/<br/>arranque, rutas, service worker, candado entre pestañas"]
  FEAT["features/<br/>una carpeta por pantalla: plan, sesion, biblioteca, personaje…"]
  UI["ui/<br/>componentes comunes, tema, accesibilidad"]
  DATA["data/<br/>Dexie: esquema, escrituras, migraciones, exportar e importar"]
  DOM["domain/<br/>reglas puras: XP, atributos, progresión de carga, semana, misiones"]
  CAT["catalogo/<br/>biblioteca de ejercicios y figura como datos tipados"]
  CFG["config/<br/>valores del build: versión y enlace para reportar"]
  APP --> FEAT
  FEAT --> UI
  FEAT --> DATA
  FEAT --> DOM
  UI --> DOM
  DATA --> DOM
  DOM --> CAT
  CAT -. solo tipos .-> DOM
  UI --> CAT
  DATA --> CAT
  FEAT --> CAT
  UI --> CFG
  DATA --> CFG
  FEAT --> CFG
```

Cada capa importa solo de las de abajo; `app/` puede importar de todas. `domain/`, `catalogo/` y `config/` son la base:

| Capa | Puede importar de |
|---|---|
| `config/` | ninguna |
| `domain/` | `catalogo/` |
| `catalogo/` | `domain/`, solo tipos (`import type`) |
| `data/` | `domain/`, `catalogo/`, `config/` |
| `ui/` | `domain/`, `catalogo/`, `config/` |
| `features/` | `ui/`, `data/`, `domain/`, `catalogo/`, `config/` |
| `app/` | todas |

- `domain/` no conoce React, Dexie ni el reloj: la hora entra como argumento (`ahora`). Por eso se prueba con tests de propiedades y da siempre el mismo resultado.
- `features/` escribe solo a través de las funciones de `data/` (sin Dexie ni la instancia de `data/db`) y calcula solo con `domain/`.
- Los tests cumplen las mismas reglas: un test que dibuja una pantalla vive en `features/` o en `app/`.
- Todo número que ve la persona sale de una función de `domain/` que devuelve `{ valor, regla, datos }`: la pantalla puede mostrar de dónde sale cada XP o atributo.
- Las reglas de dependencia las controla `src/app/dependencias.test.ts`, que lee los `import` de todo `src/` y falla si una capa importa de otra que no le toca.

## Flujo de una serie

```mermaid
sequenceDiagram
  actor P as Persona
  participant UI as features/sesion
  participant M as domain
  participant D as data (Dexie)
  P->>UI: Confirmar serie (el id ya existe desde que se mostró)
  UI->>M: validarSerie(valores)
  M-->>UI: ok
  UI->>M: reaccionDolor(serie, historial)
  M-->>UI: cortar, bloquear o nada
  UI->>D: candado de la sesión y una sola transacción: serie + bloqueo si toca + puntajes del día
  D-->>UI: guardada en menos de 1 s (o nada guardado, con aviso)
  UI-->>P: serie guardada, descanso y serie siguiente
```

## Decisiones de arquitectura (ADR)

| # | Decisión | Estado |
|---|---|---|
| [0001](adr/0001-local-primero-sin-backend.md) | Local primero, sin backend en el MVP | Aceptada |
| [0002](adr/0002-nada-sale-del-dispositivo.md) | Nada sale del dispositivo, y se prueba | Aceptada |
| [0003](adr/0003-guardar-hechos-calcular-derivados.md) | Guardar hechos y calcular lo derivado | Aceptada |
| [0004](adr/0004-motor-de-reglas-puro-y-explicable.md) | Motor de reglas puro, entero y explicable | Aceptada |
| [0005](adr/0005-integridad-de-escrituras.md) | Escrituras idempotentes, transaccionales y entre pestañas | Aceptada |
| [0006](adr/0006-presupuesto-de-peso.md) | Presupuesto de peso de 200 KB y dependencias mínimas | Aceptada |
| [0007](adr/0007-actualizaciones-sin-cortar-sesiones.md) | Actualizaciones de la app que nunca cortan una sesión | Aceptada |
| [0008](adr/0008-spec-driven-development.md) | Spec-Driven Development con trazabilidad verificada | Aceptada |

Cada ADR resume una decisión que ya está en `specs/diseno/` y nombra su fuente (`DES-…`).

## Cómo se verifica

| Qué | Cómo |
|---|---|
| Tipos y estilo | `tsc --noEmit` estricto y Biome en la CI |
| Reglas y datos | Vitest con `fake-indexeddb` y `fast-check` |
| Migraciones | Un fixture por versión del esquema, migrado hasta la actual sin pérdidas |
| Privacidad | Test sin `fetch` en `src/`, CSP, e2e con 0 pedidos después de la carga |
| Peso | `scripts/peso-bundle.mjs` falla si el JS inicial pasa 200 KB con gzip |
| Accesibilidad | `axe-core` en cada pantalla y un recorrido solo con teclado |
| Rendimiento | e2e con un año de datos generados a 360 px |
| Specs | `scripts/revisar-specs.mjs`: IDs, referencias y cobertura REQ → TST |
