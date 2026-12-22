---
version: 0.12.0
---

# D1 · Arquitectura y stack (diseño)

Estado: **aprobado por Mauro (2026-12-02, con D28 a D41 respondidas: todas a).** Deriva de `specs/01-alcance.md` 0.6.0 (P2, P3, P5, P6, PAR-60 a PAR-67) y de los requisitos aprobados de F1 a F11. Lote 1 de la Fase 3: arquitectura (este archivo), datos (`D2-datos.md`) y motor de reglas (`D3-motor-reglas.md`). Las plantillas de cada día y la lista de misiones van en el lote 2, después de la enmienda de días y tipos de división (alcance y F4).

Changelog: 0.12.0 (2026-12-22) D154: DES-D1-01, los recorridos principales también corren en WebKit; estaba escrito y no se hacía (TASK-D1-10). 0.11.0 (2026-12-16) Auditoría A18 (lote 165, TASK-D1-09, [AUTO]): DES-D1-05 cubre REQ-F9-10, que no tenía diseño; describe el `noindex` que ya publica la app (meta de la página, `X-Robots-Tag` y `robots.txt`), sin cambios de comportamiento. 0.10.0 (2026-12-16) Auditoría (A16, A19), TASK-D1-08, lote 163: DES-D1-05 suma las cabeceras de seguridad de la app publicada (CSP con `frame-ancestors 'none'`, X-Frame-Options, nosniff, Referrer-Policy y Permissions-Policy en `public/_headers`, servidas también por `vite preview` para los e2e); DES-D1-01 fija la zona horaria y el reloj de Vitest y pide e2e con esperas por condición y sin reintentos. 0.9.1 (2026-12-12) DES-D1-07: el aviso de festejo decide si hay una sesión en curso con una consulta que dice con qué se pidió, y mientras la respuesta no es la de ahora no lee los hechos ni se muestra; cubre REQ-F7-12 (revisión crítica de TASK-D2-07, lote 152). 0.9.0 (2026-12-12) DES-D1-07: las pantallas comparten una sola lectura del historial, que se descarta solo al escribir en lo que lee o al cambiar la generación, y XP, personaje y logros salen de una capa de proyecciones que los calcula una vez por lectura y por día de la hora efectiva; DES-D1-03 lo nombra (auditoría pedida por Mauro, puntos 10 y 11, TASK-D2-07, lote 152). 0.8.2 (2026-12-12) DES-D1-02: `app/sesion/` con la carga y los servicios de la sesión, que leen la base y por eso no van en `features/` (TASK-F5-24, lote 153; la 0.8.1 es del lote 154). 0.8.1 (2026-12-12) DES-D1-06: el catálogo de ejercicios y la pantalla del plan salen del JavaScript inicial y se piden apenas carga la app; un test controla que el arranque no los alcance y la CI, que cada chunk esté en el precache (auditoría pedida por Mauro, TASK-D1-07, lote 154). 0.8.0 (2026-12-10) DES-D1-02: `catalogo/` y la nueva `config/` son capas base, cada capa tiene su lista de qué puede importar y el test las controla todas; los tests de pantallas viven en `features/` o `app/` (pedido de Mauro). 0.7.0 (2026-12-08) DES-D1-06: qué queda en el JavaScript inicial y qué se carga al entrar; los textos de la ficha viajan con la ficha (pedido de Mauro, lote 101). 0.6.0 (2026-12-08) DES-D1-06: el `h1` que recibe el foco al cambiar de pantalla no lleva recuadro de foco (REQ-F1-15). 0.5.0 (2026-12-07) D100: DES-D1-04 y DES-D1-05 admiten la descarga de ilustraciones que pide la persona (DES-D4-27). 0.4.0 (2026-12-07) D87: DES-D1-04 busca versiones nuevas al volver a la app y cabeceras sin caché para el service worker. 0.3.4 (2026-12-07) D73: DES-D1-06 cubre REQ-F1-15 (foco y título al cambiar de pantalla, foco atrapado en los diálogos modales). 0.3.3 (2026-12-03) D65: el aviso de versión nueva es un recuadro flotante abajo al centro. 0.3.2 (2026-12-02) OK de Mauro; D28 a D41 respondidas (a). 0.3.1 (2026-12-02) Tercera revisión crítica: diagrama de registro con serie y bloqueo en una transacción, pedidos del service worker permitidos en el e2e, e2e solo con teclado. 0.3.0 (2026-12-02) Segunda revisión crítica: DES-D1-03 alineado con D2 y D3 (bloqueos, puntajes medidos y misiones del día son hechos guardados), diagrama de dolor con la escritura del bloqueo en la misma transacción, regla de lint contra `console.*` con datos. 0.2.0 (2026-12-02) Correcciones de la revisión crítica: el e2e exige 0 pedidos después de la carga (con o sin cuerpo, también imágenes), CSP con `form-action` y `base-uri`. 0.1.1 (2026-12-02) OK de Mauro (lote 1, PR #7). 0.1.0 (2026-12-02) primer borrador.

## DES-D1-01 · Stack confirmado

Cubre: REQ-F5-06, REQ-F2-08, REQ-F9-07, REQ-F1-09

Se confirma el stack que estaba como `[SUPUESTO]` en `CLAUDE.md`, sin cambios. Por eso no hay que tocar `CLAUDE.md`, `scripts/juez.mjs`, el hook ni la CI.

| Pieza | Elección | Por qué | Alternativa descartada |
|---|---|---|---|
| Lenguaje | TypeScript estricto (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | Las reglas de seguridad física y la XP son números: los tipos atajan unidades y nulos. | JavaScript: sin red para el motor de reglas. |
| UI | React 19 + Vite | Ecosistema conocido por el Implementer, carga dividida por pantalla. | Preact (más liviano, pero menos probado con las librerías de PWA y tests). Se reevalúa si PAR-62 no entra. |
| Ruteo | `wouter` (≈ 2 KB) | Alcanza para 10 pantallas; React Router pesa 10 veces más. | React Router. |
| Instalable y sin conexión | `vite-plugin-pwa` (Workbox), modo `prompt` | Precache de todo el bundle; la actualización espera a que no haya una sesión en curso (DES-D1-04). | Service worker a mano. |
| Datos locales | IndexedDB con Dexie 4 (`dexie-react-hooks` para `useLiveQuery`) | Transacciones, índices compuestos, migraciones por versión y aviso entre pestañas. Ver D2. | `localStorage` (sin transacciones ni índices, 5 MB). |
| Fechas | Funciones propias en `src/domain/tiempo.ts` | Solo se necesita "día lógico" (04:00) y "semana" (lunes 04:00); una librería suma KB. | date-fns, Day.js. |
| Gráficos (F10) | SVG propio, sin librería | 4 tipos de gráfico simples; cuidar PAR-62. | Recharts (≈ 100 KB). |
| Validación de datos | Validadores propios en `src/domain/validacion.ts` | Los mismos rangos de PAR-40 sirven al registro, a las reglas y a la importación. | zod. |
| Tests | Vitest + Testing Library + `fake-indexeddb`; `fast-check` para propiedades (REQ-F6-13, REQ-F7-05). Zona horaria fija (Buenos Aires, UTC−3, sin horario de verano) y reloj que arranca siempre en el mismo instante, un miércoles a las 12:00, y corre solo (TASK-D1-08): el resultado no depende de la máquina, del día de la semana ni de cruzar las 04:00 (PAR-55). Un test que necesita otra zona u otro instante los cambia él mismo. | Pruebas puras rápidas y 10.000 historiales al azar, con el mismo resultado en cualquier máquina y a cualquier hora. | — |
| e2e | Playwright: la suite entera en Chromium y, en un check aparte, los recorridos principales con el motor de Safari en un iPhone (`e2e:safari`: inicio, sesión, movilidad, evaluación, respaldo y borrado, recorrido; TASK-D1-10). Sin esperas por tiempo fijo: se espera una condición (lo que se ve, el reloj de la página, que no queden pedidos en curso ni imágenes cargando). Sin reintentos, también en la CI (TASK-D1-08). | Sin conexión, dos pestañas, 360 px, cero pedidos de red. Un e2e que pasa solo a la segunda es una falla. | Cypress. |
| Lint y formato | Biome | Ya configurado. | ESLint + Prettier. |
| Backend, analytics, IA | **Ninguno** en el MVP | P2: los datos de salud quedan en el dispositivo. | — |

Dependencias de producción: `react`, `react-dom`, `wouter`, `dexie`, `dexie-react-hooks`. Instalarlas pide permiso en la TASK base.

## DES-D1-02 · Carpetas de `src/` y dónde viven las reglas

Cubre: REQ-F7-05, REQ-F6-15

```
src/
  domain/        reglas puras: sin React, sin Dexie, sin Date.now() (la hora entra como argumento)
    tipos.ts         tipos compartidos (Serie, Sesion, Perfil, …)
    tiempo.ts        diaLogico(), semanaDe(), diasEntre()  (PAR-55)
    validacion.ts    rangos de PAR-40, kg ↔ lb
    xp.ts            XP por registro, tope diario, nivel (PAR-01 a PAR-11)
    atributos.ts     Fuerza, Movilidad, Postura, Resistencia, Disciplina, rangos (PAR-20 a PAR-29, 41, 42, 49)
    progresion/      sugerirCarga() y sus reglas (PAR-30 a PAR-38, 43, 44, 46, 47)
    semana.ts        semana cumplida, racha, pausas (PAR-53, 54, 56)
    misiones.ts      generación determinista (lote 2)
    plan.ts          patrones faltantes, duración estimada, recomendaciones (F4; plantillas en el lote 2)
    logros.ts        (F11)
  catalogo/      biblioteca de F2 como datos (JSON tipado) y plantillas (lote 2)
    figura.ts        tipos y medidas de la figura y de sus ilustraciones (los usan el catálogo y ui/figura/)
  config/        valores que fija el build: versión de la app y enlace para reportar un problema
  data/          Dexie: esquema, migraciones, repositorios, exportar, importar, borrar (D2)
  app/           arranque, rutas, registro del service worker, bloqueo entre pestañas
    sesion/          carga de la sesión (cargarSesion.ts) y sus servicios con la base (servicios.ts); rutasSesion.tsx solo compone
  features/      una carpeta por feature con sus pantallas: inicio, biblioteca, evaluacion, plan, sesion, personaje, misiones, datos, evolucion, logros
  ui/            componentes comunes (botones de 44 px, stepper +/−, diálogo, gráfico SVG)
```

Reglas de dependencia (las controla `src/app/dependencias.test.ts`, que lee los `import` de todo `src/`, tests incluidos). Ninguna capa importa de una de arriba:
- `config/` no importa de ninguna otra capa.
- `domain/` importa solo de `catalogo/`.
- `catalogo/` importa de `domain/` solo tipos (`import type`), así lo que corre no forma un ciclo. Sus tests pueden usar valores.
- `data/` importa de `domain/`, `catalogo/` y `config/`.
- `ui/` importa de `domain/`, `catalogo/` y `config/`, nunca de una pantalla ni de `app/`.
- `features/` importa de `ui/`, `data/`, `domain/`, `catalogo/` y `config/`. Lee y escribe solo a través de las funciones de `data/` (sin Dexie ni la instancia de `data/db`) y calcula solo con `domain/`.
- `app/` arma todo y puede importar de cualquier capa.
- Los tests cumplen las mismas reglas: un test que dibuja una pantalla vive en `features/` o en `app/`, aunque pruebe una escritura de `data/`.
- Todo número que ve la persona (XP, nivel, atributos, carga sugerida) sale de una función de `domain/` que devuelve el valor **y su explicación** (`{ valor, regla, datos }`), para REQ-F6-15 y REQ-F7-10.

## DES-D1-03 · Lo derivado no se guarda

Cubre: REQ-F7-05, REQ-F11-02, REQ-F5-08

Se guardan solo **hechos**: perfil, respuestas, tests, rutinas, sesiones, series, misiones marcadas, pausas, confirmaciones, **bloqueos por dolor**, **puntajes medidos** de cada día y **misiones del día** (D2). Estos tres últimos son hechos de ese momento: recalcularlos con datos posteriores cambiaría el pasado (P4), y un bloqueo no se levanta por borrar la serie (DES-D3-04). XP, nivel, atributos actuales, racha, semana cumplida y logros **se calculan** cada vez desde los hechos con las funciones de `domain/`; el rango mostrado sale de los puntajes medidos.

- Ventaja: recalcular desde cero da siempre lo mismo (P5), editar o borrar una serie no deja nada desincronizado, y las migraciones solo mueven hechos.
- Costo medido sobre el caso de PAR-67 (200 sesiones, 5.000 series): calcular todo es recorrer arrays en memoria; presupuesto ≤ 50 ms en un celular de gama media, que entra en el segundo de REQ-F5-15 y REQ-F7-11. Lo prueba un test de rendimiento con datos generados (TASK de la Fase 4).
- Calcular cada vez no quiere decir leer y calcular por cada pantalla ni por cada dibujo: la lectura compartida y la capa de proyecciones están en DES-D1-07.
- También se guarda la **foto del plan** dentro de cada sesión (qué ejercicios y cuántas series tocaban), porque es un hecho de ese día y el plan puede cambiar después (REQ-F4-07).

## DES-D1-07 · Una lectura compartida del historial y una capa de proyecciones

Cubre: REQ-F10-06, REQ-F7-11, REQ-F11-02, REQ-F7-12

Antes cada pantalla de progreso (Plan, Evolución, Personaje, Logros, Pausas y el aviso de festejo) leía el historial entero con su propia consulta viva, y cada escritura en cualquier tabla las volvía a correr todas: con el Plan y Evolución abiertos, guardar una serie leía el historial dos veces por pantalla y recalculaba la XP, los logros y el personaje desde cero en cada una.

- **Lectura compartida** (`data/lecturaHechos.ts`): una caché por base guarda la última lectura de los hechos (`leerHechos`) con la generación en que se hizo. Las pantallas la piden con `useHechos` (`app/useHechos.ts`); si dos piden a la vez, comparten la misma lectura en vuelo, y la que abre después recibe lo ya leído sin esperar.
- **Cuándo se descarta:** al completarse una transacción que escribe en una tabla que lee `leerHechos` (sesiones, series, misiones, plan, pausas, puntajes medidos, tests) o en sus claves de `meta` (`maxAhora`, `descargas`, `generacion`), con el aviso `storagemutated` de Dexie, que también llega de otra pestaña por `BroadcastChannel`; ante un aviso que no se puede leer, se descarta. Con otra generación (borrar todo, importar) no se usa nada de lo anterior. Una lectura que estaba en vuelo cuando se escribió, o que falla, no se guarda. Escribir en otras tablas (perfil, ejercicios propios, confirmaciones, festejo visto) no vuelve a leer.
- **Capa de proyecciones** (`data/proyecciones.ts`): cada valor derivado se declara una vez con su modo, sus tablas y quién lo invalida. Las **calculadas** (XP, personaje, logros y las filas de Logros) son funciones puras de `domain/` sobre los hechos, guardadas en memoria por lectura de hechos y por día lógico de la hora efectiva (`máx(ahora, maxAhora)`, DES-D2-07): es lo único de `ahora` que cambia su resultado (semana en curso de la misión semanal, revalidación de los rangos). El personaje y los logros reciben la XP ya calculada. Las **materializadas** (puntajes medidos, DES-D3-02) se siguen reescribiendo en la transacción que cambia sus hechos.
- **Aviso de festejo y sesión en curso:** antes una sola consulta decidía si había una sesión en curso y leía los hechos. Ahora son dos pasos, y la consulta de "en curso" devuelve también con qué base y con qué estado de la pantalla se pidió: `useLiveQuery` conserva el resultado anterior hasta que responde la nueva, así que mientras la respuesta no es la de la consulta de ahora se toma como si hubiera una sesión en curso, no se leen los hechos y el aviso no se muestra ni un instante, aunque los hechos ya estén en la caché (REQ-F7-12, TST-F7-056).
- Lo que se ve y lo que se guarda no cambian: el resultado es siempre igual a leer y calcular todo de cero. Lo controlan TST-F10-044 a TST-F10-049; un test compara las tablas que lee `leerHechos` con las que vigila la caché.
- Medido (TST-F10-044, 1 año de datos, Plan y Evolución abiertos, 10 series guardadas): de 42 lecturas del historial (2 al abrir y 4 por serie) a 11 (1 al abrir y 1 por serie).

## DES-D1-04 · Service worker, caché y actualizaciones

Cubre: REQ-F2-08, REQ-F5-06, REQ-F9-06, REQ-F5-20

- **Precache:** HTML, JS, CSS, íconos, la biblioteca y las fotos guía de los tests. Nada más; las ilustraciones que se descargan aparte (D100, DES-D4-27) quedan fuera. El service worker no guarda ningún dato de la persona (esos viven solo en IndexedDB).
- **Sin caché en tiempo de ejecución** de otras URLs: la app no pide nada a la red una vez instalada, salvo las ilustraciones que la persona pide descargar con su botón (D100, DES-D4-27).
- **Actualización en modo `prompt`:** cuando hay versión nueva, la app muestra "Hay una versión nueva" en un recuadro flotante abajo al centro (encima de la navegación, con la superficie de la app y un borde amarillo que brilla; sin animación con "reducir movimiento", D65) y la aplica al tocar, salvo que haya una sesión en curso: en ese caso espera a que termine. Así una actualización nunca corta una serie a medio guardar (P3).
- **Búsqueda de versión nueva (D87):** el navegador solo revisa el service worker al abrir la app de cero, y una app instalada puede pasar días en segundo plano. Por eso la app pide `registration.update()` cuando vuelve a estar visible, cuando recupera la conexión y cada 30 minutos, nunca sin conexión ni más de una vez por minuto. Cloudflare sirve `sw.js`, `index.html` y el manifiesto con `Cache-Control: no-cache` (`public/_headers`) para que la revisión no use una copia vieja.
- Si otra pestaña tiene abierta una versión vieja de la base, Dexie recibe `versionchange`: esa pestaña cierra la base y pide recargar (D2, DES-D2-05).

## DES-D1-05 · Nada sale del dispositivo

Cubre: REQ-F9-07, REQ-F1-09, REQ-F9-10

- El código de la app no llama a `fetch`, `XMLHttpRequest`, `sendBeacon` ni WebSocket. Lo controla un test que busca esas llamadas en `src/` (fuera de los tests).
- `Content-Security-Policy` en el HTML: `default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; form-action 'self'; base-uri 'self'`; sin scripts ni fuentes de terceros.
- Cabeceras de la app publicada (TASK-D1-08): Cloudflare agrega a todas las respuestas las del bloque `/*` de `public/_headers`. La CSP repite la del HTML directiva por directiva y suma `frame-ancestors 'none'` (en un `<meta>` no vale); además `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` (el formulario de reportes no recibe de dónde se lo abrió, REQ-F9-09) y `Permissions-Policy` sin cámara, micrófono, ubicación, pagos ni USB (la pantalla encendida y compartir el archivo exportado siguen permitidos). `vite preview`, donde corren los e2e, sirve el mismo bloque, así la app, el service worker y la descarga de ilustraciones se prueban con la política publicada. Sin HSTS propio: `workers.dev` está bajo `.dev`, que los navegadores ya abren solo por HTTPS. Un test controla que la cabecera no afloje ninguna directiva del HTML y otro, en el e2e, que otra página no pueda mostrar la app en un marco.
- Sitio no indexado (REQ-F9-10, D48, TASK-F9-03): mientras no se cumpla PAR-45, la página lleva `<meta name="robots" content="noindex, nofollow">`, el bloque `/*` de `public/_headers` suma `X-Robots-Tag: noindex, nofollow` en todas las respuestas y `public/robots.txt` cierra todo el sitio. Lo controla `src/app/noindex.test.ts` (TST-F9-022 y 023).
- e2e: un recorrido completo (inicio, test, sesión, exportar) con Playwright registra todos los pedidos; pasa con 0 pedidos a otro origen y **0 pedidos de cualquier tipo** (con o sin cuerpo, imágenes incluidas) después de la carga inicial, salvo los archivos de la lista del precache y los de la revisión de versión del service worker (`sw.js` y el manifiesto, sin parámetros ni cuerpo). Así un dato en la URL de una imagen tampoco puede salir. Única excepción (D100, DES-D4-27): la descarga de ilustraciones que la persona pide con su botón, que trae archivos fijos del mismo origen, sin parámetros ni cuerpo; el recorrido no toca ese botón y sigue exigiendo 0, y un e2e propio controla que esa descarga pida solo los archivos de su lista.
- Los datos de salud no van a la consola ni a mensajes de error: Biome con `noConsole` en `src/` (fuera de los tests); los errores muestran un código, no valores.
- Exportar genera el archivo en el navegador (`Blob` + descarga o `navigator.share` con el archivo); sale del dispositivo solo si la persona lo comparte.

## DES-D1-06 · Presupuestos de rendimiento y accesibilidad

Cubre: REQ-F5-15, REQ-F7-11, REQ-F10-06, REQ-F1-10, REQ-F5-16, REQ-F1-15

| Presupuesto | Cómo se cumple | Cómo se mide |
|---|---|---|
| Carga inicial (PAR-60, PAR-62) | Carga dividida por pantalla (`React.lazy`): el JavaScript inicial lleva React, Dexie, el armazón (encabezado, pestañas, avisos de datos, misiones de hoy y festejo) y las zonas sensibles en su módulo chico (`catalogo/zonas.ts`), sin el catálogo de ejercicios. La pantalla del plan y lo que necesita del catálogo (nombre, tipo, músculos, equipo, nivel, zonas de carga alta y alternativas) van en su propio chunk, que se pide apenas carga la app, en paralelo con abrir la base de datos; si todavía no llegó cuando la base está lista, se ve el aviso de carga. Se cargan al entrar: la Biblioteca y la ficha, las preguntas iniciales con los términos, Mis rutinas con Importar rutina, y el resto de las pantallas. Los textos de la ficha (pasos, errores frecuentes y cuándo parar) van en un módulo aparte que importan la ficha y la referencia de la sesión: llegan junto con la pantalla que los muestra, sin estado de carga propio. Todo queda en el precache y funciona sin conexión. | Script en la CI que suma el JS inicial comprimido con gzip: falla si pasa 200 KB, y falla si un chunk de JS no está en el precache del service worker. Un test de Vitest recorre los imports estáticos desde `main.tsx` y falla si alcanza el catálogo, sus textos o la pantalla del plan. Lighthouse móvil en el PR de la TASK base. |
| Uso diario (PAR-61, PAR-67) | Lecturas por índice (D2), cálculo en memoria (DES-D1-03), sin bloqueo del hilo principal más de 50 ms. | Test e2e con 1 año de datos generados: la sesión de hoy, el personaje y el historial abren en < 1 s con CPU ×4 más lenta. |
| Pantalla (PAR-63 a PAR-65) | Diseño en una columna desde 360 px, tokens de color revisados en claro y oscuro, objetivos de 44 px en `ui/`. | Playwright a 360 px sin scroll horizontal; `axe-core` en cada pantalla, 0 fallas AA; un e2e recorre el inicio y una sesión solo con teclado (Tab, Enter, Espacio) y comprueba el foco visible y los anuncios `aria-live` (REQ-F1-10, REQ-F5-16). |
| Cambio de pantalla (REQ-F1-15) | Un solo componente en `app/`, junto a las rutas, escucha el cambio de ruta: lleva el foco al `h1` de la pantalla nueva (con `tabindex="-1"`) y pone `<pantalla> · ArgFit` en `document.title`. No mueve el foco si la pantalla ya lo puso en uno de sus campos. El `h1` de una pantalla oculta (la anterior, mientras baja la nueva) no cuenta. Los diálogos modales (el aviso del tope semanal y el panel de ejercicios cuando es una hoja, bajo 960 px) atrapan el foco con un hook de `ui/` y lo devuelven al cerrarse; en 960 px o más el panel es una columna y no atrapa nada. | Vitest con Testing Library: foco y título tras navegar, y la pantalla que enfoca un campo; el foco no sale del diálogo con Tab ni con Mayús + Tab. |
| Registro (PAR-66) | Cada serie viene precargada; confirmar es 1 toque si se repite (F5). | Test e2e que cuenta toques. |


- Cambio de pantalla (REQ-F1-15): `AnuncioDeRuta` pone `tabindex="-1"` al `h1` y lo enfoca; `main h1[tabindex="-1"]` va con `outline: none` en `:focus` y `:focus-visible` (en el iPhone Safari lo dibujaba al tocar la barra). Lo demás conserva `:focus-visible` con 3 px de `--acento`.
## Diagramas de secuencia

Registrar una serie (detalle de datos en D2; reglas en D3):

```mermaid
sequenceDiagram
  actor P as Persona
  participant UI as features/sesion
  participant D as data (Dexie)
  participant M as domain
  P->>UI: Confirmar serie (id ya generado al mostrarla)
  UI->>UI: Deshabilita el botón
  UI->>M: validarSerie(valores) (PAR-40)
  M-->>UI: ok
  UI->>M: reaccionDolor(serie, historial) (PAR-34, 35)
  M-->>UI: cortar, bloquear o nada
  UI->>D: una transacción: serie con id fijo + bloqueo si toca (zona en blanco)
  D-->>UI: guardada (≤ 1 s)
  alt dolor ≥ 4 o punzante
    UI->>P: ¿Dónde te duele? (1 toque)
    UI->>D: agrega la zona a la serie
    UI-->>P: corte y alternativa filtrada (o sin alternativa)
  end
  UI-->>P: Serie guardada, descanso y serie siguiente
```

Subir de nivel:

```mermaid
sequenceDiagram
  actor P as Persona
  participant UI as features/sesion
  participant D as data (Dexie)
  participant M as domain/xp
  P->>UI: Terminar sesión
  UI->>D: transacción: sesión completa o incompleta
  UI->>D: leer hechos (sesiones, misiones)
  UI->>M: xpTotal(hechos) antes y después
  M-->>UI: nivel 9 → 10, con explicación
  UI-->>P: Resumen y aviso de festejo (se cierra con 1 toque)
```

Regresión por dolor:

```mermaid
sequenceDiagram
  actor P as Persona
  participant UI as features/sesion
  participant D as data (Dexie)
  participant M as domain/progresion
  P->>UI: Dolor 7 en press banca
  UI->>M: reaccionDolor(serie, historial)
  M-->>UI: cortar y bloquear (PAR-35), alternativa: press con mancuernas agarre neutro
  UI->>D: una transacción: serie + bloqueo (id = id de la serie)
  UI-->>P: Ejercicio cortado y bloqueado, sugiere consultar a un profesional
  Note over P,UI: Días después
  P->>UI: Desbloquear (confirma el aviso)
  UI->>D: guardar confirmación de desbloqueo
  UI->>M: sugerirCarga(press banca)
  M-->>UI: 60 kg − 30 % = 42 → 41,25 kg (paso 1,25), topes a la mitad 14 días
```

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] Stack con justificación y alternativa.
- [x] Presupuestos de P6 con forma de medirlos.
- [x] OK de Mauro.
