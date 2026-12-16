---
version: 0.4.0
---

# F12 · Suscripción, cuentas y roles (diseño)

Estado: **aprobado por Mauro el 2026-12-08 (0.2.1, D125), con los proveedores todavía como `[SUPUESTO]`.** Deriva de `specs/requisitos/F12-suscripcion-cuentas.md` 0.4.1 y de P2, P3 y P4. Es posterior al MVP (lote 8, `specs/tareas/00-lotes.md`). Todo lo que nombra un servicio de terceros va como `[SUPUESTO]`: la elección concreta del proveedor la confirma Mauro antes de implementar (CLAUDE.md: sumar un tercero lo decide Mauro).

Changelog: 0.4.0 (2026-12-16) DES-F12-06: las condiciones de renovación van junto al botón que confirma la compra (REQ-F12-04, TST-F12-045); DES-F12-08 cubre REQ-F12-19 (el servidor no envía correos de novedades). 0.3.0 (2026-12-11) DES-F12-08 nuevo: el servidor decide plan, rol y pago, y limita los enlaces de inicio de sesión (REQ-F12-17 y 18, revisión de seguridad). 0.2.1 (2026-12-08) OK de Mauro. 0.2.0 (2026-12-08) D125: `acceso` da `libre`, `plus` o `gratis` (ya no `bloqueada`), DES-F12-03 pasa de pantalla de bloqueo a baja al plan gratis, y DES-F12-07 nuevo (candados de Plus). 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## DES-F12-01 · Qué sale del dispositivo

Cubre: REQ-F12-02

- Un único módulo de red, `net/servidor.ts`, es el único que habla con el servidor. Antes de salir, cada pedido pasa por `filtrar(pedido)`, que solo deja los campos de la lista de REQ-F12-02 (`cuentaId`, `correo`, `rol`, `plan`, `estado`, `finPeriodo`). Un campo fuera de la lista no se recorta: el pedido se rechaza y se registra el error.
- Un test recorre el código y falla si algún `fetch` o similar está fuera de `net/servidor.ts`. Los tipos de los pedidos no incluyen ninguna entidad de `D2-datos.md` (sesiones, series, perfil, zonas, tests).
- `[SUPUESTO: el servidor es un servicio gestionado de cuentas (D44); el proveedor se elige al implementar, con la condición de guardar solo esos campos y de permitir borrarlos.]`

## DES-F12-02 · Estado local de la suscripción y regla de acceso

Cubre: REQ-F12-05, REQ-F12-06, REQ-F12-11

- Se guarda en `meta` (D2) un registro `suscripcion` con `rol`, `estado`, `finPeriodo`, `ultimaVerificacion`. Es el único dato de F12 en el dispositivo y no entra en las derivadas de D3.
- `acceso(suscripcion, ahora) → "libre" | "plus" | "gratis"`, función pura en `domain/acceso.ts`:
  - `rol` tester o admin, o F12 apagada → `libre` (todo disponible). Sin registro `suscripcion` (sin cuenta) → `gratis`.
  - `ahora < ultimaVerificacion` (reloj atrasado) → `gratis` hasta la próxima verificación con conexión (REQ-F12-11).
  - `ahora < finPeriodo` → `plus`; si no → `gratis`. El borde es exacto: a las 10:00 de un período que vence a las 10:00 ya es `gratis`.
- Verificación: al abrir o volver al frente con conexión y pasadas 24 h (PAR-70 la deja a la fecha de cobro; las 24 h son el ritmo de consulta, `[SUPUESTO: 24 h]`). Si la consulta falla, no cambia nada.
- `[SUPUESTO: un adelanto del reloj no se detecta, solo el atraso; no se protege contra quien lo adelanta a propósito, porque eso solo alarga su uso hasta la próxima verificación.]`

## DES-F12-03 · Baja al plan gratis y lo que nunca pide Plus

Cubre: REQ-F12-07, REQ-F12-08

- Si `acceso` da `gratis` y el estado guardado decía Plus, la app muestra una vez un aviso con el motivo y el paso para recuperarlo (conectarse y renovar o verificar). No hay pantalla de bloqueo: todas las pantallas siguen abiertas.
- Una sesión en curso al vencer no se corta ni pierde funciones: la regla se evalúa solo al abrir la app y al terminar una sesión (P3). La baja no escribe nada en datos de entrenamiento.
- Exportar todo, importar la copia y borrar todo usan el código de F9 sin consultar `acceso` (3 toques o menos). Un test lo comprueba.
- Al reconectarse y verificar una suscripción activa, `acceso` vuelve a `plus` sin tocar datos.

## DES-F12-04 · Cuentas, login y paso desde el grupo de prueba

Cubre: REQ-F12-01, REQ-F12-09

- Login con Google o con un enlace de un solo uso por correo (D44), por el SDK del servicio de cuentas `[SUPUESTO: proveedor a elegir]`. Si falla o se cancela, solo se muestra el motivo: no hay escritura local.
- Una bandera de configuración `f12Activa` (falsa mientras dure el grupo de prueba) oculta cuentas, planes y candados. Con la bandera apagada la app se comporta como el MVP (REQ-F12-09).
- Crear la cuenta no toca las tablas de D2: solo agrega el registro `suscripcion`. Un test compara las tablas antes y después.

## DES-F12-05 · Roles y borrar la cuenta

Cubre: REQ-F12-03, REQ-F12-10

- Roles `persona`, `tester`, `admin` guardados en el servidor. Toda cuenta nueva entra como `persona`. Solo una cuenta `admin` puede cambiar un rol, de a una cuenta, con registro de fecha y autor; la regla vive en el servidor, no en la app.
- `[SUPUESTO: Mauro se asigna admin a mano en la consola del servicio de cuentas, sin pantalla de administración en la app; los testers se marcan igual.]`
- Borrar la cuenta pide confirmación, avisa que la suscripción de la tienda o la web se cancela por separado (con el enlace), y marca la cuenta para borrado en 30 días o menos `[SUPUESTO: plazo a confirmar con el contacto legal]`. No toca los datos del dispositivo.

## DES-F12-06 · Planes, cobro y prueba gratis

Cubre: REQ-F12-04, REQ-F12-12

- La pantalla de planes muestra los dos planes con precio final, fecha de renovación, cómo cancelar y, si corresponde, el día exacto del primer cobro. Sin temporizadores ni textos de culpa.
- El precio final, cada cuánto se renueva, que se renueva sola hasta cancelar y cómo cancelar van en un bloque de texto pegado al botón que confirma la compra, arriba del botón y con el tamaño del texto común (no en letra chica ni detrás de un enlace), de modo que a 360 px de ancho se vean con el botón sin desplazarse.
- Android: facturación de Google Play, con la PWA empaquetada como app de Android `[SUPUESTO: empaquetado como Trusted Web Activity; cuenta de desarrollador de Google de 25 USD]`. iPhone y web: medio de pago web (D46) `[SUPUESTO: Mercado Pago o Stripe, a elegir]`. Desde la app de Android no se ofrece el pago web.
- El servidor es la fuente de verdad del estado: recibe el aviso de la tienda o del medio de pago, y la app solo lo consulta (DES-F12-02). Una compra por cualquiera de las dos vías habilita la misma cuenta.
- La prueba de 7 días (PAR-71) la manejan la tienda y el medio de pago; el servidor guarda `pruebaUsada` por cuenta y no la ofrece de nuevo.

## DES-F12-07 · Candados de Plus

Cubre: REQ-F12-13, REQ-F12-14, REQ-F12-15, REQ-F12-16

- Una lista cerrada `FUNCIONES_PLUS` en `domain/plus.ts` nombra las funciones de REQ-F12-14, y `puedeUsar(funcion, acceso, uso) → "si" | "plus"` es la única regla: `libre` y `plus` dan siempre `si`; en `gratis`, las rutinas propias dan `si` por debajo de PAR-81 y exportar o importar rutinas mientras queden usos de PAR-82.
- Los usos de PAR-82 se cuentan en `meta` (D2) como `usosRutinas: { exportadas, importadas }`, en el dispositivo y sin servidor. `[SUPUESTO: borrar todo los vuelve a cero; no se protege contra eso, igual que con el reloj adelantado.]`
- Un único componente `CandadoPlus` envuelve cada entrada de la lista: muestra la función con candado y, al tocarla, una hoja con qué hace y el botón a los planes. Nunca se monta dentro de una sesión en curso.
- Seguridad (REQ-F12-15): un test recorre el código y falla si algo de `domain/` fuera de `acceso.ts` y `plus.ts` importa `acceso` o `puedeUsar`; así la progresión, el dolor, las zonas, las pausas y los avisos no pueden depender del plan.
- Conservar (REQ-F12-16): bajar a `gratis` no borra ni oculta nada; `puedeUsar` solo frena guardar una rutina nueva con PAR-81 o más guardadas. Los registros de Evolución se siguen escribiendo igual.
- `[SUPUESTO: el candado vive en la app, que es de código abierto y corre en el dispositivo; alguien con conocimientos puede saltarlo. Se acepta para las funciones locales; lo que pase por el servidor (copia en la nube, relojes) se controla en el servidor.]`

## DES-F12-08 · El servidor decide y limita

Cubre: REQ-F12-17, REQ-F12-18, REQ-F12-19

- El servidor escribe `rol`, `plan`, `estado` y `finPeriodo` solo desde dos lugares: el receptor de avisos del proveedor de pago y la regla de roles de DES-F12-05. La API que usa la app es de solo lectura para esos campos; un pedido que los trae se rechaza y se registra.
- Avisos de pago: se comprueba la firma del proveedor, se busca la compra en el proveedor por su identificador antes de aplicarla y se guarda el identificador del aviso para no aplicarlo dos veces. El precio nunca viaja desde la app: sale del catálogo de la tienda o del medio de pago.
- Acceso por cuenta: cada pedido se resuelve con la cuenta de la sesión, nunca con un identificador que mande la app. `[SUPUESTO: con las reglas de acceso del proveedor de cuentas, según el proveedor que elija Mauro.]`
- Enlaces por correo: a lo sumo 5 por hora por correo, de un solo uso y con vencimiento de 15 minutos `[SUPUESTO: valores a confirmar por Mauro]`; la respuesta es la misma exista o no la cuenta.
- Correos: el servidor tiene una lista cerrada de plantillas (enlace de inicio de sesión, avisos de la cuenta y del cobro, cambios en los términos) y no hay forma de enviar otra; ninguna es de novedades ni de promoción (REQ-F12-19).
- Los secretos del proveedor de pago y de cuentas viven solo en el servidor; en la app solo van identificadores públicos.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] OK de Mauro (0.2.1, D125).
