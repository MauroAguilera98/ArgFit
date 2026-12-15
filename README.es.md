# ArgFit

[English](README.md) · **Español**

[![CI](https://github.com/MauroAguilera98/ArgFit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MauroAguilera98/ArgFit/actions/workflows/ci.yml)

App para entrenar fuerza, movilidad y postura con progresión estilo RPG: tus series, tests y medidas reales hacen subir de nivel a tu personaje. Es una web app instalable (PWA), pensada para usar en el celular durante el entrenamiento, que funciona sin conexión y no manda tus datos a ningún servidor.

## Qué hace

- **Plan semanal:** rutinas plantilla o propias, con avisos si falta un patrón de movimiento y alternativas para ejercicios que cargan una zona sensible.
- **Registro de sesiones:** series precargadas (un toque para confirmar), descanso con temporizador, calentamiento y estiramientos armados según la sesión.
- **Progresión segura:** sugerencias de carga con topes numéricos; el dolor reportado siempre gana sobre la progresión.
- **Personaje RPG:** XP, niveles, cinco atributos con rangos, misiones y racha, sin castigar los días que faltás.
- **Evaluación y evolución:** tests de fuerza y movilidad, gráficos de progreso y logros.
- **Tus datos son tuyos:** exportar e importar en un archivo JSON abierto ([formato](docs/formato-datos.md)) y borrar todo en cualquier momento.

## Arquitectura en una mirada

```mermaid
flowchart LR
  subgraph Dispositivo
    UI["features/ + ui/<br/>pantallas React"] --> DATA["data/<br/>Dexie · transacciones · migraciones"]
    UI --> DOM["domain/<br/>reglas puras y explicables"]
    DATA --> DOM
    DATA --> IDB[("IndexedDB")]
    SW["Service worker<br/>precache"] -.-> UI
  end
  CF["Cloudflare<br/>archivos estáticos"] -. "solo la app,<br/>nunca datos" .-> SW
```

- **Local primero, sin backend:** los datos de salud viven solo en IndexedDB. La CSP, un test que prohíbe `fetch` en `src/` y un e2e que cuenta 0 pedidos de red lo garantizan.
- **Se guardan hechos, no resultados:** XP, nivel, atributos y racha se recalculan siempre desde las series y los tests, con reglas deterministas que devuelven el valor y su explicación.
- **Integridad ante todo:** ids deterministas, una transacción por serie, candado entre pestañas y migraciones puras probadas con fixtures.
- **Presupuesto de peso:** el JavaScript inicial no puede pasar 200 KB con gzip; la CI lo mide en cada PR.

Detalle, diagrama de capas y decisiones en [docs/arquitectura.md](docs/arquitectura.md).

## Stack

| Capa | Herramienta |
|---|---|
| Lenguaje | TypeScript estricto (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) |
| UI y ruteo | React 19, Vite, `wouter` |
| Offline e instalable | `vite-plugin-pwa` (Workbox) |
| Datos | IndexedDB con Dexie 4 |
| Tests | Vitest, Testing Library, `fake-indexeddb`, `fast-check` (propiedades), Playwright (e2e) |
| Calidad | Biome (lint y formato), GitHub Actions |
| Publicación | Cloudflare (archivos estáticos) |

Sin librerías de fechas, gráficos ni validación: son funciones propias para cuidar el peso.

## Cómo se construye

El proyecto se especifica con **Spec-Driven Development**: cada cambio arranca en [`specs/`](specs/00-index.md) y recién después llega al código.

| Artefacto | Dónde | Cantidad aprox. |
|---|---|---|
| Requisitos (EARS) | `specs/requisitos/` | 200+ |
| Escenarios de test (Gherkin, felices y negativos) | debajo de cada requisito | 700+ |
| Diseño | `specs/diseno/` (arquitectura, datos, motor de reglas, diseño visual) | 4 documentos base |
| Tareas | `specs/tareas/` | 200+ |
| Matriz REQ → DES → TST → TASK | [`specs/trazabilidad.md`](specs/trazabilidad.md) | generada por script |

`scripts/revisar-specs.mjs` controla en la CI que no haya IDs duplicados, referencias rotas ni requisitos sin test. Cada archivo de `src/` y `e2e/` lleva en su encabezado los requisitos, tests y tareas que cubre.

**Calidad:** más de 2.500 tests de Vitest (unitarios, de componentes y de propiedades con cientos de casos generados al azar) y una suite de Playwright que prueba sin conexión, dos pestañas a la vez, accesibilidad con `axe-core`, recorrido solo con teclado y rendimiento con un año de datos generados.

## Correrlo

Requiere Node 20 o más.

```sh
npm ci
npm run dev        # servidor de desarrollo
npm test           # Vitest
npm run e2e        # Playwright
npm run build      # build de producción
npm run specs      # control de specs
```

## Licencia

Copyright (c) 2026 Mauro Aguilera. **Todos los derechos reservados.** El repositorio es público para que se pueda ver, pero no
concede permiso de uso, copia, modificación ni distribución sin autorización escrita. Las ilustraciones de fuente abierta
(Everkinetic y Bryl Lim, CC BY-SA 4.0) y las tipografías Barlow (SIL OFL 1.1) conservan su propia licencia. Detalle en
[LICENSE](LICENSE).

## Datos personales

La app guarda los datos de cada persona solo en su dispositivo. Este repositorio no tiene ni debe tener claves, tokens ni
respaldos exportados: las claves van en los secretos de GitHub y nunca en el código.
