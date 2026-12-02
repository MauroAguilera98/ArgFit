---
version: 0.1.1
---

# F12 · Suscripción, cuentas y roles (diseño)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1), con los proveedores todavía como `[SUPUESTO]`.** Deriva de `specs/requisitos/F12-suscripcion-cuentas.md` 0.3.1 (aprobado) y de P2, P3 y P4. Es posterior al MVP (lote 8, `specs/tareas/00-lotes.md`). Todo lo que nombra un servicio de terceros va como `[SUPUESTO]`: la elección concreta del proveedor la confirma Mauro antes de implementar (CLAUDE.md: sumar un tercero lo decide Mauro).

Changelog: 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## DES-F12-01 · Qué sale del dispositivo

Cubre: REQ-F12-02

- Un único módulo de red, `net/servidor.ts`, es el único que habla con el servidor. Antes de salir, cada pedido pasa por `filtrar(pedido)`, que solo deja los campos de la lista de REQ-F12-02 (`cuentaId`, `correo`, `rol`, `plan`, `estado`, `finPeriodo`). Un campo fuera de la lista no se recorta: el pedido se rechaza y se registra el error.
- Un test recorre el código y falla si algún `fetch` o similar está fuera de `net/servidor.ts`. Los tipos de los pedidos no incluyen ninguna entidad de `D2-datos.md` (sesiones, series, perfil, zonas, tests).
- `[SUPUESTO: el servidor es un servicio gestionado de cuentas (D44); el proveedor se elige al implementar, con la condición de guardar solo esos campos y de permitir borrarlos.]`

## DES-F12-02 · Estado local de la suscripción y regla de acceso

Cubre: REQ-F12-05, REQ-F12-06, REQ-F12-11

- Se guarda en `meta` (D2) un registro `suscripcion` con `rol`, `estado`, `finPeriodo`, `ultimaVerificacion`. Es el único dato de F12 en el dispositivo y no entra en las derivadas de D3.
- `acceso(suscripcion, ahora) → "libre" | "activa" | "bloqueada"`, función pura en `domain/acceso.ts`:
  - `rol` tester o admin → `libre`.
  - `ahora < ultimaVerificacion` (reloj atrasado) → `bloqueada` hasta la próxima verificación con conexión (REQ-F12-11).
  - `ahora < finPeriodo` → `activa`; si no → `bloqueada`. El borde es exacto: a las 10:00 de un período que vence a las 10:00 ya está bloqueada.
- Verificación: al abrir o volver al frente con conexión y pasadas 24 h (PAR-70 la deja a la fecha de cobro; las 24 h son el ritmo de consulta, `[SUPUESTO: 24 h]`). Si la consulta falla, no cambia nada.
- `[SUPUESTO: un adelanto del reloj no se detecta, solo el atraso; no se protege contra quien lo adelanta a propósito, porque eso solo alarga su uso hasta la próxima verificación.]`

## DES-F12-03 · Pantalla de bloqueo

Cubre: REQ-F12-07, REQ-F12-08

- Si `acceso` da `bloqueada`, la app muestra una sola pantalla: el motivo en palabras, el paso para desbloquear (conectarse y renovar o verificar) y dos botones, Exportar todo y Borrar todo, que usan el código de F9 sin cuenta y sin conexión (3 toques o menos).
- Una sesión en curso al vencer no se corta: la regla se evalúa solo al abrir la app y al terminar una sesión, así que se guarda antes de bloquear (P3). El bloqueo no escribe nada en datos de entrenamiento.
- Al reconectarse y verificar una suscripción activa, la app vuelve a la pantalla anterior con todos los datos.

## DES-F12-04 · Cuentas, login y paso desde el grupo de prueba

Cubre: REQ-F12-01, REQ-F12-09

- Login con Google o con un enlace de un solo uso por correo (D44), por el SDK del servicio de cuentas `[SUPUESTO: proveedor a elegir]`. Si falla o se cancela, solo se muestra el motivo: no hay escritura local.
- Una bandera de configuración `f12Activa` (falsa mientras dure el grupo de prueba) oculta cuentas, planes y bloqueo. Con la bandera apagada la app se comporta como el MVP (REQ-F12-09).
- Crear la cuenta no toca las tablas de D2: solo agrega el registro `suscripcion`. Un test compara las tablas antes y después.

## DES-F12-05 · Roles y borrar la cuenta

Cubre: REQ-F12-03, REQ-F12-10

- Roles `persona`, `tester`, `admin` guardados en el servidor. Toda cuenta nueva entra como `persona`. Solo una cuenta `admin` puede cambiar un rol, de a una cuenta, con registro de fecha y autor; la regla vive en el servidor, no en la app.
- `[SUPUESTO: Mauro se asigna admin a mano en la consola del servicio de cuentas, sin pantalla de administración en la app; los testers se marcan igual.]`
- Borrar la cuenta pide confirmación, avisa que la suscripción de la tienda o la web se cancela por separado (con el enlace), y marca la cuenta para borrado en 30 días o menos `[SUPUESTO: plazo a confirmar con el contacto legal]`. No toca los datos del dispositivo.

## DES-F12-06 · Planes, cobro y prueba gratis

Cubre: REQ-F12-04, REQ-F12-12

- La pantalla de planes muestra los dos planes con precio final, fecha de renovación, cómo cancelar y, si corresponde, el día exacto del primer cobro. Sin temporizadores ni textos de culpa.
- Android: facturación de Google Play, con la PWA empaquetada como app de Android `[SUPUESTO: empaquetado como Trusted Web Activity; cuenta de desarrollador de Google de 25 USD]`. iPhone y web: medio de pago web (D46) `[SUPUESTO: Mercado Pago o Stripe, a elegir]`. Desde la app de Android no se ofrece el pago web.
- El servidor es la fuente de verdad del estado: recibe el aviso de la tienda o del medio de pago, y la app solo lo consulta (DES-F12-02). Una compra por cualquiera de las dos vías habilita la misma cuenta.
- La prueba de 7 días (PAR-71) la manejan la tienda y el medio de pago; el servidor guarda `pruebaUsada` por cuenta y no la ofrece de nuevo.

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [x] OK de Mauro.
