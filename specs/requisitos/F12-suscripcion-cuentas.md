---
version: 0.3.1
---

# F12 · Suscripción, cuentas y roles (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.3.1).** Deriva de `specs/01-alcance.md` 0.14.0 (F12, P2, P4, PAR-68 a PAR-71). Es una feature **posterior al MVP**: el grupo de prueba (hasta 20 personas, D10) usa la app gratis, y F12 tiene que estar lista antes del lanzamiento público. Es código crítico (`CLAUDE.md`): toca datos personales, auth, sincronización con un servidor y pagos.

Changelog: 0.3.1 (2026-12-02) OK de Mauro. 0.3.0 (2026-12-02) D44 = a: prueba gratis de 7 días (REQ-F12-12, PAR-71). 0.2.0 (2026-12-02) D45 = a: mientras la app no esté en App Store, en iPhone y en la web se paga por la web (REQ-F12-04). 0.1.0 (2026-12-02) primer borrador, con D42 = a (cobro por Google Play primero, App Store después) y D43 = a (cuenta externa con Google o enlace por correo, sin contraseña), con lo que Mauro ya decidió (precios, roles gratis, uso sin conexión hasta la fecha de cobro, qué guarda el servidor).

## Lo que ya decidió Mauro

| Tema | Decisión |
|---|---|
| Precio | 1,99 USD por mes o 12 USD por año (PAR-68, PAR-69). |
| Roles gratis | Las cuentas `admin` y `tester` no pagan. Mauro asigna esos roles a mano. |
| Sin conexión | La app se usa hasta la fecha de fin del período pagado. Pasada esa fecha, si no se conectó para verificar la renovación, queda bloqueada hasta reconectarse (PAR-70). |
| Siempre disponible | Aunque esté bloqueada, se puede exportar y borrar todo (P2, F9). |
| Cobro (D42 = a) | Por la tienda de apps: Google Play primero, App Store después. La app se empaqueta como app de Android además de la PWA. |
| Pago en iPhone y web (D45 = a) | Mientras la app no esté en App Store, en iPhone se usa la versión web instalable y se paga por la web con un medio de pago web. |
| Cuentas (D43 = a) | Servicio de cuentas externo, login con Google o con enlace por correo, sin contraseñas. |
| Privacidad | El servidor guarda solo la cuenta, el rol y el estado de la suscripción. Los entrenamientos y los datos de salud siguen en el dispositivo. |

## Historias de usuario

- Como persona que paga, quiero entrenar sin conexión en el gimnasio sin que la app me pida internet cada vez.
- Como persona que deja de pagar, quiero llevarme o borrar mis datos aunque la app esté bloqueada.
- Como persona del grupo de prueba, quiero crear mi cuenta sin perder lo que ya registré.
- Como Mauro (admin), quiero marcar a mano quién es tester o admin para que no pague.

## Requisitos

### REQ-F12-01 · Crear cuenta e iniciar sesión · Must

CUANDO la persona crea una cuenta o inicia sesión, EL SISTEMA DEBE identificarla con su cuenta de Google o con un enlace de un solo uso enviado a su correo, sin contraseña (D43), en 4 toques o menos sin contar los de la pantalla del proveedor. SI el inicio de sesión falla o se cancela, ENTONCES EL SISTEMA DEBE decir por qué y no cambiar ningún dato local.

#### TST-F12-001 · feliz
Dado una persona sin cuenta y con conexión
Cuando crea su cuenta con Google o con el enlace por correo
Entonces queda con sesión iniciada y rol `persona` en 4 toques o menos

#### TST-F12-002 · negativo
Dado una persona con 30 sesiones guardadas en el dispositivo
Cuando cancela el inicio de sesión a mitad
Entonces ve un mensaje con el motivo
Y sus 30 sesiones siguen intactas

### REQ-F12-02 · Qué guarda el servidor · Must

EL SISTEMA DEBE enviar y guardar en el servidor solo estos datos: identificador de la cuenta, correo, rol, plan (mensual o anual), estado de la suscripción y fecha de fin del período pagado. EL SISTEMA NO DEBE enviar al servidor perfil, cuestionario de aptitud, zonas sensibles, lesiones, tests, rutinas, sesiones, series, dolor, medidas, XP, misiones ni logros (P2). Medida: 0 campos fuera de esa lista en todos los pedidos de red.

#### TST-F12-003 · feliz
Dado una persona con cuenta, 1 año de datos y zona lumbar declarada
Cuando la app verifica la suscripción
Entonces cada pedido de red lleva solo campos de la lista permitida

#### TST-F12-004 · negativo
Dado un pedido de red armado con un campo `zonas` o `sesiones`
Cuando se intenta enviar
Entonces el pedido se rechaza antes de salir del dispositivo
Y queda registrado como error

#### TST-F12-005 · riesgo
Dado el código de la app
Cuando se revisan todos los puntos que envían datos al servidor
Entonces todos pasan por un único filtro con la lista permitida

### REQ-F12-03 · Roles · Must

EL SISTEMA DEBE tener tres roles: `persona` (paga), `tester` y `admin` (no pagan). Toda cuenta nueva DEBE empezar como `persona`. Solo una cuenta `admin` DEBE poder cambiar el rol de otra cuenta, a mano y de a una, y cada cambio DEBE quedar registrado con fecha y autor. Una cuenta `tester` o `admin` DEBE usar la app completa sin suscripción y sin el bloqueo de REQ-F12-07.

#### TST-F12-006 · feliz
Dado una cuenta `admin`
Cuando marca como `tester` a otra cuenta
Entonces esa cuenta usa la app completa sin pagar
Y el cambio queda registrado con fecha y autor

#### TST-F12-007 · negativo
Dado una cuenta `persona` o `tester`
Cuando intenta cambiar el rol de cualquier cuenta, incluida la propia
Entonces el servidor lo rechaza y el rol no cambia

### REQ-F12-04 · Planes y precio · Must

EL SISTEMA DEBE ofrecer dos planes, mensual (PAR-68) y anual (PAR-69), que se compran por la tienda de apps del dispositivo (D42: primero la de Android, después la de iOS) y, en la versión web y en iPhone mientras la app no esté en la tienda de iOS, con un medio de pago web (D45). Una suscripción comprada por cualquiera de las dos vías DEBE habilitar la misma cuenta en todos los dispositivos, y desde la app de Android NO DEBE ofrecerse el pago web. EL SISTEMA DEBE mostrar el precio final en la moneda que corresponda antes de confirmar, cuándo se renueva y cómo cancelar. Cancelar DEBE estar a 3 toques o menos desde la pantalla de cuenta. EL SISTEMA NO DEBE usar temporizadores, mensajes de culpa ni contenido o progreso exclusivo para quien paga más allá de poder usar la app (P4).

#### TST-F12-008 · feliz
Dado una persona con rol `persona` sin suscripción
Cuando abre la pantalla de planes
Entonces ve los dos planes con precio final, fecha de renovación y cómo cancelar

#### TST-F12-009 · negativo
Dado la pantalla de planes
Cuando se revisan sus textos y elementos
Entonces no hay temporizadores, cuentas regresivas ni mensajes de culpa

#### TST-F12-026 · borde
Dado una persona que pagó por la web desde iPhone
Cuando inicia sesión con la misma cuenta en Android
Entonces usa la app completa sin volver a pagar

### REQ-F12-05 · Verificar la suscripción · Must

CUANDO la app abre o vuelve al frente con conexión y pasaron 24 h o más desde la última verificación, EL SISTEMA DEBE consultar el estado de la suscripción y guardar en el dispositivo el rol, el estado, la fecha de fin del período y la fecha de la verificación. SI la consulta falla, ENTONCES EL SISTEMA DEBE seguir con el último estado guardado sin bloquear antes de tiempo.

#### TST-F12-010 · feliz
Dado una suscripción renovada en el servidor y una verificación de hace 25 h
Cuando la persona abre la app con conexión
Entonces la fecha de fin guardada pasa a la del nuevo período

#### TST-F12-011 · negativo
Dado una fecha de fin dentro de 5 días y el servidor caído
Cuando la persona abre la app
Entonces la app funciona normal con el último estado guardado

### REQ-F12-06 · Uso sin conexión hasta la fecha de cobro · Must

MIENTRAS la fecha y hora del dispositivo sea anterior a la fecha de fin del período pagado guardada (PAR-70), EL SISTEMA DEBE funcionar completo sin conexión, sin pedir verificar.

#### TST-F12-012 · feliz
Dado una persona que pagó un período que vence en 10 días y está sin conexión
Cuando entrena y registra series durante esos 10 días
Entonces la app no le pide conexión en ningún momento

#### TST-F12-013 · borde
Dado un período que vence a las 10:00
Cuando la persona abre la app a las 09:59 sin conexión
Entonces la app funciona completa

#### TST-F12-025 · negativo
Dado un período que vence a las 10:00 y la persona sin conexión
Cuando abre la app a las 10:00
Entonces la app no funciona completa y muestra el bloqueo de REQ-F12-07

### REQ-F12-07 · Bloqueo al vencer sin verificar · Must

CUANDO llega la fecha de fin del período guardada y la renovación no se verificó, EL SISTEMA DEBE bloquear el uso de la app hasta que se conecte y verifique una suscripción activa, mostrando por qué está bloqueada y cómo desbloquearla. SI hay una sesión en curso al vencer, ENTONCES EL SISTEMA DEBE dejar terminarla y guardarla antes de bloquear (P3). El bloqueo NO DEBE borrar ni cambiar ningún dato, XP, nivel ni rango (P3, P4).

#### TST-F12-014 · feliz
Dado un período vencido, sin conexión y sin verificar
Cuando la persona abre la app
Entonces ve la pantalla de bloqueo con el motivo y el paso para desbloquear
Y al conectarse con la suscripción renovada vuelve a la app con todos sus datos

#### TST-F12-015 · negativo
Dado un período vencido y una suscripción cancelada en el servidor
Cuando la persona se conecta
Entonces la app sigue bloqueada y ofrece los planes

#### TST-F12-016 · borde
Dado una sesión en curso con 4 series guardadas
Cuando vence el período a mitad de la sesión
Entonces la persona puede terminarla y las series quedan guardadas
Y el bloqueo aparece después

### REQ-F12-08 · Exportar y borrar siempre · Must

EL SISTEMA DEBE permitir exportar todo (REQ-F9-01) y borrar todo (F9) desde la pantalla de bloqueo, sin conexión, sin cuenta y sin suscripción, en 3 toques o menos (P2).

#### TST-F12-017 · feliz
Dado la app bloqueada y sin conexión
Cuando la persona toca exportar
Entonces recibe el archivo completo en 3 toques o menos

#### TST-F12-018 · negativo
Dado la app bloqueada
Cuando la persona intenta abrir el plan, el registro o el personaje
Entonces no puede, pero exportar y borrar siguen disponibles

### REQ-F12-09 · Pasar del grupo de prueba a una cuenta · Must

CUANDO una persona que ya usa la app sin cuenta crea su cuenta, EL SISTEMA DEBE conservar todos sus datos locales sin cambios (P3). Mientras F12 no esté activada para el lanzamiento público, EL SISTEMA DEBE funcionar sin cuenta como en el MVP.

#### TST-F12-019 · feliz
Dado una persona del grupo de prueba con 8 semanas de datos
Cuando crea su cuenta
Entonces conserva exactamente los mismos registros, XP, nivel y rangos

#### TST-F12-020 · negativo
Dado la app con F12 desactivada
Cuando una persona la usa sin conexión y sin cuenta
Entonces no ve pantallas de cuenta, planes ni bloqueo

### REQ-F12-10 · Borrar la cuenta · Must

CUANDO la persona pide borrar su cuenta, EL SISTEMA DEBE borrar sus datos del servidor en 30 días o menos `[SUPUESTO: plazo a confirmar con el contacto legal antes del lanzamiento]`, avisarle antes que la suscripción de la tienda o del medio de pago se cancela por separado y con el enlace para hacerlo, y dejar intactos los datos del dispositivo salvo que también elija borrar todo (F9).

#### TST-F12-021 · feliz
Dado una cuenta con suscripción activa
Cuando la persona borra su cuenta y confirma
Entonces ve el aviso y el enlace para cancelar el cobro
Y a los 30 días no queda ningún dato suyo en el servidor

#### TST-F12-022 · negativo
Dado una persona que toca borrar la cuenta
Cuando cancela en la confirmación
Entonces la cuenta y los datos siguen iguales

### REQ-F12-11 · Hora del dispositivo cambiada · Must

SI la hora del dispositivo es anterior a la de la última verificación guardada, ENTONCES EL SISTEMA DEBE tratar el período como vencido hasta la próxima verificación con conexión, sin borrar ni cambiar datos.

#### TST-F12-023 · negativo
Dado un período vencido ayer
Cuando la persona atrasa la hora del celular una semana y abre la app sin conexión
Entonces la app sigue bloqueada

#### TST-F12-024 · feliz
Dado un período vigente y la hora del celular adelantada 1 hora por cambio de huso
Cuando la persona abre la app sin conexión antes de la fecha de fin
Entonces la app funciona completa

### REQ-F12-12 · Prueba gratis · Should

CUANDO una persona con rol `persona` inicia su primera suscripción, EL SISTEMA DEBE ofrecerle una prueba gratis de 7 días (PAR-71), mostrando antes de confirmar el día exacto en que empieza el cobro y cómo cancelar. EL SISTEMA DEBE ofrecer la prueba una sola vez por cuenta. Al terminar la prueba sin cancelar, el cobro del plan elegido empieza ese día. Durante la prueba valen las mismas reglas de uso sin conexión de REQ-F12-06.

#### TST-F12-027 · feliz
Dado una cuenta nueva con rol `persona`
Cuando elige un plan y confirma
Entonces ve la fecha exacta del primer cobro, 7 días después
Y usa la app completa durante esos 7 días sin pagar

#### TST-F12-028 · negativo
Dado una cuenta que ya usó su prueba y canceló
Cuando vuelve a suscribirse
Entonces no se le ofrece otra prueba gratis y ve el cobro desde el primer día

## Decisiones

Respondidas (2026-12-02): D42 = a) Google Play primero, App Store después. D43 = a) servicio de cuentas externo, Google o enlace por correo. D44 = a) prueba gratis de 7 días. D45 = a) en iPhone y web se paga por la web hasta que la app esté en App Store. Qué servicio concreto de cuentas y de pago web se usa lo fija el diseño de F12.
