---
version: 0.7.0
---

# F12 · Suscripción, cuentas y roles (requisitos)

Estado: **aprobado por Mauro el 2026-12-08 (0.4.1, D125: modelo gratis + Plus).** Deriva de `specs/01-alcance.md` 0.47.1 (F12, P1, P2, P4, PAR-68 a PAR-71, PAR-81 y PAR-82). Es una feature **posterior al MVP**: el grupo de prueba (hasta 20 personas, D10) usa la app completa gratis, y F12 tiene que estar lista antes del lanzamiento público. Es código crítico (`CLAUDE.md`): toca datos personales, auth, sincronización con un servidor y pagos.

Changelog: 0.7.0 (2026-12-16) Revisión de 6 riesgos legales (Mauro, hilo "Revisar los 6 riesgos legales del post": "Ok"): REQ-F12-04 pide las condiciones de renovación junto al botón que confirma la compra (TST-F12-045) y REQ-F12-19 nuevo, para qué se usa el correo de la cuenta (TST-F12-046 y 047); nota sobre un canal de denuncias para cuando haya contenido de personas en el servidor. 0.6.0 (2026-12-11) Revisión de seguridad antes de implementar F12 (Mauro, hilo "Revisar los 14 riesgos de seguridad del post": "Okey"): REQ-F12-17 (el servidor decide plan, rol y pago; cada cuenta solo ve lo suyo) y REQ-F12-18 (límite de enlaces de inicio de sesión), con TST-F12-039 a 044. 0.5.0 (2026-12-09) D130: el cierre de postura se llama "Refuerzo de postura" y la vuelta a la calma, "Estiramientos"; solo cambia el nombre. 0.4.1 (2026-12-08) OK de Mauro (hilo: "Ok a todo con los supuestos"). 0.4.0 (2026-12-08) D125 (Mauro, tarjeta "Gratis para entrenar, Plus para más"): la app pasa de suscripción completa a plan gratis sin cuenta más Plus. REQ-F12-13 a 16 nuevos; REQ-F12-07 deja de bloquear y baja al plan gratis; REQ-F12-03, 04, 06, 08, 09, 11 y 12 ajustados; TST-F12-012 a 018, 020, 023 a 025 y 027 reescritos por ese cambio; exportar e importar rutinas con usos gratis (Mauro, hilo: "dale una cantidad de usos gratis", PAR-82). 0.3.1 (2026-12-02) OK de Mauro. 0.3.0 (2026-12-02) D45 = a: prueba gratis de 7 días (REQ-F12-12, PAR-71). 0.2.0 (2026-12-02) D46 = a: mientras la app no esté en App Store, en iPhone y en la web se paga por la web (REQ-F12-04). 0.1.0 (2026-12-02) primer borrador, con D43 = a (cobro por Google Play primero, App Store después) y D44 = a (cuenta externa con Google o enlace por correo, sin contraseña), con lo que Mauro ya decidió (precios, roles gratis, uso sin conexión hasta la fecha de cobro, qué guarda el servidor).

## Lo que ya decidió Mauro

| Tema | Decisión |
|---|---|
| Modelo (D125) | Plan gratis sin cuenta para entrenar seguro, y Plus para rutinas propias sin tope, evolución completa y extras. Lo de seguridad nunca se cobra. |
| Precio de Plus | 1,99 USD por mes o 12 USD por año (PAR-68, PAR-69). |
| Roles gratis | Las cuentas `admin` y `tester` tienen Plus sin pagar. Mauro asigna esos roles a mano. |
| Sin conexión | El plan gratis funciona siempre sin conexión. Plus se usa hasta la fecha de fin del período pagado; pasada esa fecha, si no se conectó para verificar la renovación, la app baja al plan gratis hasta reconectarse (PAR-70, D125; antes se bloqueaba). |
| Siempre disponible | En cualquier plan se puede exportar y borrar todo (P2, F9). |
| Rutinas compartidas | Exportar e importar rutinas tiene una cantidad de usos gratis (PAR-82); después es de Plus. |
| Cobro (D43 = a) | Por la tienda de apps: Google Play primero, App Store después. La app se empaqueta como app de Android además de la PWA. |
| Pago en iPhone y web (D46 = a) | Mientras la app no esté en App Store, en iPhone se usa la versión web instalable y se paga por la web con un medio de pago web. |
| Cuentas (D44 = a) | Servicio de cuentas externo, login con Google o con enlace por correo, sin contraseñas. |
| Privacidad | El servidor guarda solo la cuenta, el rol y el estado de la suscripción. Los entrenamientos y los datos de salud siguen en el dispositivo. |

## Historias de usuario

- Como persona que no paga, quiero entrenar con un plan seguro y completo sin crear una cuenta.
- Como persona que paga, quiero entrenar sin conexión en el gimnasio sin que la app me pida internet cada vez.
- Como persona que deja de pagar, quiero seguir entrenando en el plan gratis y conservar todo lo que hice.
- Como persona del grupo de prueba, quiero crear mi cuenta sin perder lo que ya registré.
- Como Mauro (admin), quiero marcar a mano quién es tester o admin para que no pague.

## Requisitos

### REQ-F12-01 · Crear cuenta e iniciar sesión · Must

CUANDO la persona crea una cuenta o inicia sesión, EL SISTEMA DEBE identificarla con su cuenta de Google o con un enlace de un solo uso enviado a su correo, sin contraseña (D44), en 4 toques o menos sin contar los de la pantalla del proveedor. SI el inicio de sesión falla o se cancela, ENTONCES EL SISTEMA DEBE decir por qué y no cambiar ningún dato local.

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

EL SISTEMA DEBE tener tres roles: `persona` (plan gratis, o Plus si paga), `tester` y `admin` (Plus sin pagar). Toda cuenta nueva DEBE empezar como `persona`. Solo una cuenta `admin` DEBE poder cambiar el rol de otra cuenta, a mano y de a una, y cada cambio DEBE quedar registrado con fecha y autor. Una cuenta `tester` o `admin` DEBE tener todas las funciones de Plus sin suscripción y sin la baja de REQ-F12-07.

#### TST-F12-006 · feliz
Dado una cuenta `admin`
Cuando marca como `tester` a otra cuenta
Entonces esa cuenta tiene todas las funciones de Plus sin pagar
Y el cambio queda registrado con fecha y autor

#### TST-F12-007 · negativo
Dado una cuenta `persona` o `tester`
Cuando intenta cambiar el rol de cualquier cuenta, incluida la propia
Entonces el servidor lo rechaza y el rol no cambia

### REQ-F12-04 · Planes y precio · Must

EL SISTEMA DEBE ofrecer dos planes, mensual (PAR-68) y anual (PAR-69), que se compran por la tienda de apps del dispositivo (D43: primero la de Android, después la de iOS) y, en la versión web y en iPhone mientras la app no esté en la tienda de iOS, con un medio de pago web (D46). Una suscripción comprada por cualquiera de las dos vías DEBE habilitar la misma cuenta en todos los dispositivos, y desde la app de Android NO DEBE ofrecerse el pago web. EL SISTEMA DEBE mostrar el precio final en la moneda que corresponda antes de confirmar, cuándo se renueva y cómo cancelar. Esos tres datos, y que la suscripción se renueva sola hasta que se cancela, DEBEN verse junto al botón que confirma la compra, en la misma vista y sin desplazarse en una pantalla de 360 px de ancho, y no solo en otra pantalla o detrás de un enlace `[SUPUESTO: la redacción exacta la revisa el contacto legal antes del lanzamiento]`. Cancelar DEBE estar a 3 toques o menos desde la pantalla de cuenta. EL SISTEMA NO DEBE usar temporizadores, mensajes de culpa, y pagar NO DEBE dar XP, nivel, rangos ni logros: Plus suma solo las funciones de REQ-F12-14 (P4).

#### TST-F12-008 · feliz
Dado una persona con rol `persona` sin suscripción
Cuando abre la pantalla de planes
Entonces ve los dos planes con precio final, fecha de renovación y cómo cancelar

#### TST-F12-009 · negativo
Dado la pantalla de planes
Cuando se revisan sus textos y elementos
Entonces no hay temporizadores, cuentas regresivas ni mensajes de culpa

#### TST-F12-045 · borde
Dado la pantalla de planes en un teléfono de 360 px de ancho con un plan elegido
Cuando el botón que confirma la compra está a la vista
Entonces el precio final, cada cuánto se renueva, que se renueva sola y cómo cancelar se ven en esa misma vista, sin desplazarse ni abrir un enlace

#### TST-F12-026 · borde
Dado una persona que pagó por la web desde iPhone
Cuando inicia sesión con la misma cuenta en Android
Entonces tiene Plus sin volver a pagar

### REQ-F12-05 · Verificar la suscripción · Must

CUANDO la app abre o vuelve al frente con conexión y pasaron 24 h o más desde la última verificación, EL SISTEMA DEBE consultar el estado de la suscripción y guardar en el dispositivo el rol, el estado, la fecha de fin del período y la fecha de la verificación. SI la consulta falla, ENTONCES EL SISTEMA DEBE seguir con el último estado guardado sin apagar Plus antes de tiempo.

#### TST-F12-010 · feliz
Dado una suscripción renovada en el servidor y una verificación de hace 25 h
Cuando la persona abre la app con conexión
Entonces la fecha de fin guardada pasa a la del nuevo período

#### TST-F12-011 · negativo
Dado una fecha de fin dentro de 5 días y el servidor caído
Cuando la persona abre la app
Entonces la app funciona normal con el último estado guardado

### REQ-F12-06 · Plus sin conexión hasta la fecha de cobro · Must

MIENTRAS la fecha y hora del dispositivo sea anterior a la fecha de fin del período pagado guardada (PAR-70), EL SISTEMA DEBE dar todas las funciones de Plus (REQ-F12-14) sin conexión, sin pedir verificar.

#### TST-F12-012 · feliz
Dado una persona que pagó un período que vence en 10 días y está sin conexión
Cuando entrena y usa funciones de Plus durante esos 10 días
Entonces la app no le pide conexión en ningún momento

#### TST-F12-013 · borde
Dado un período que vence a las 10:00
Cuando la persona abre la app a las 09:59 sin conexión
Entonces tiene todas las funciones de Plus

#### TST-F12-025 · negativo
Dado un período que vence a las 10:00 y la persona sin conexión
Cuando abre la app a las 10:00
Entonces las funciones de Plus ya no están disponibles
Y la app sigue funcionando en el plan gratis (REQ-F12-07)

### REQ-F12-07 · Baja al plan gratis al vencer · Must

CUANDO llega la fecha de fin del período guardada y la renovación no se verificó, EL SISTEMA DEBE pasar al plan gratis (REQ-F12-13) sin bloquear la app, avisando una vez por qué se apagó Plus y cómo volver a tenerlo, y DEBE devolver Plus apenas verifique con conexión una suscripción activa. SI hay una sesión en curso al vencer, ENTONCES EL SISTEMA DEBE dejar terminarla y guardarla con las funciones que tenía al empezar (P3). La baja NO DEBE borrar ni cambiar ningún dato, XP, nivel ni rango (P3, P4).

#### TST-F12-014 · feliz
Dado un período vencido, sin conexión y sin verificar
Cuando la persona abre la app
Entonces ve una vez el aviso con el motivo y el paso para recuperar Plus
Y puede armar su plan, entrenar y registrar como en el plan gratis
Y al conectarse con la suscripción renovada recupera Plus con todos sus datos

#### TST-F12-015 · negativo
Dado un período vencido y una suscripción cancelada en el servidor
Cuando la persona se conecta
Entonces la app sigue en el plan gratis, sin pantalla de bloqueo
Y las funciones de Plus muestran los planes al tocarlas

#### TST-F12-016 · borde
Dado una sesión en curso con 4 series guardadas
Cuando vence el período a mitad de la sesión
Entonces la persona puede terminarla y las series quedan guardadas
Y el aviso de la baja aparece después

### REQ-F12-08 · Exportar y borrar siempre · Must

EL SISTEMA DEBE permitir exportar todo (REQ-F9-01), importar esa copia y borrar todo (F9) en cualquier plan, sin conexión, sin cuenta y sin suscripción, en 3 toques o menos (P2).

#### TST-F12-017 · feliz
Dado la app en el plan gratis, sin cuenta y sin conexión
Cuando la persona toca exportar todo
Entonces recibe el archivo completo en 3 toques o menos

#### TST-F12-018 · negativo
Dado la app en el plan gratis, sin cuenta
Cuando la persona abre Mis datos
Entonces exportar todo, importar la copia y borrar todo no piden cuenta ni Plus
Y la única acción de esa pantalla que pide Plus es exportar a planilla

### REQ-F12-09 · Pasar del grupo de prueba a una cuenta · Must

CUANDO una persona que ya usa la app sin cuenta crea su cuenta, EL SISTEMA DEBE conservar todos sus datos locales sin cambios (P3). Mientras F12 no esté activada para el lanzamiento público, EL SISTEMA DEBE funcionar sin cuenta como en el MVP, con todas las funciones disponibles y sin candados.

#### TST-F12-019 · feliz
Dado una persona del grupo de prueba con 8 semanas de datos
Cuando crea su cuenta
Entonces conserva exactamente los mismos registros, XP, nivel y rangos

#### TST-F12-020 · negativo
Dado la app con F12 desactivada
Cuando una persona la usa sin conexión y sin cuenta
Entonces no ve pantallas de cuenta ni de planes, ni ninguna función con candado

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

SI la hora del dispositivo es anterior a la de la última verificación guardada, ENTONCES EL SISTEMA DEBE tratar el período como vencido (plan gratis, REQ-F12-07) hasta la próxima verificación con conexión, sin borrar ni cambiar datos.

#### TST-F12-023 · negativo
Dado un período vencido ayer
Cuando la persona atrasa la hora del celular una semana y abre la app sin conexión
Entonces la app sigue en el plan gratis, sin las funciones de Plus

#### TST-F12-024 · feliz
Dado un período vigente y la hora del celular adelantada 1 hora por cambio de huso
Cuando la persona abre la app sin conexión antes de la fecha de fin
Entonces tiene todas las funciones de Plus

### REQ-F12-12 · Prueba gratis · Should

CUANDO una persona con rol `persona` inicia su primera suscripción, EL SISTEMA DEBE ofrecerle una prueba gratis de 7 días (PAR-71), mostrando antes de confirmar el día exacto en que empieza el cobro y cómo cancelar. EL SISTEMA DEBE ofrecer la prueba una sola vez por cuenta. Al terminar la prueba sin cancelar, el cobro del plan elegido empieza ese día. Durante la prueba valen las mismas reglas de uso sin conexión de REQ-F12-06.

#### TST-F12-027 · feliz
Dado una cuenta nueva con rol `persona`
Cuando elige un plan y confirma
Entonces ve la fecha exacta del primer cobro, 7 días después
Y tiene todas las funciones de Plus durante esos 7 días sin pagar

#### TST-F12-028 · negativo
Dado una cuenta que ya usó su prueba y canceló
Cuando vuelve a suscribirse
Entonces no se le ofrece otra prueba gratis y ve el cobro desde el primer día

### REQ-F12-13 · Plan gratis sin cuenta · Must

EL SISTEMA DEBE dar sin pagar, sin cuenta y sin conexión, sin límite de tiempo: las preguntas iniciales y el perfil; el plan semanal armado según días, equipo y nivel; la sesión completa con descanso, calentamiento, refuerzo de postura y estiramientos; la biblioteca entera con sus fichas; los tests de movilidad y el chequeo de postura; nivel, XP, atributos con su puntaje y rango, logros y constancia; el historial completo de sesiones; hasta PAR-81 rutinas propias guardadas; y exportar todo, importar esa copia y borrar todo (REQ-F12-08). EL SISTEMA DEBE pedir una cuenta solo cuando la persona elige suscribirse a Plus.

#### TST-F12-029 · feliz
Dado una persona sin cuenta, sin conexión y sin suscripción
Cuando hace las preguntas iniciales, arma su plan, entrena 12 semanas y mira su historial
Entonces nunca se le pide cuenta ni pago
Y ve sus 12 semanas completas de sesiones

#### TST-F12-030 · negativo
Dado una persona en el plan gratis que ya guardó tantas rutinas propias como PAR-81
Cuando intenta guardar una rutina propia más
Entonces la rutina no se guarda, ve que es una función de Plus y sus rutinas guardadas siguen iguales

### REQ-F12-14 · Qué suma Plus · Must

EL SISTEMA DEBE reservar para Plus solo esta lista: rutinas propias por encima de PAR-81; "Armar al azar"; exportar e importar rutinas después de los usos gratis de PAR-82; los gráficos, las series por grupo y el mapa del cuerpo de Evolución y el radar de atributos; la calculadora de discos; y exportar a planilla. CUANDO una persona sin Plus toca una de esas funciones, EL SISTEMA DEBE mostrarla con un candado, decir en una pantalla qué hace y llevar a los planes en 2 toques o menos, sin temporizadores ni mensajes de culpa (P4). Las funciones de Plus NO DEBEN esconderse ni interrumpir una sesión en curso. La copia en la nube, los relojes y los programas de movilidad son candidatos a Plus cuando existan, y cada uno pasa por una decisión de Mauro.

#### TST-F12-031 · feliz
Dado una persona con Plus activo
Cuando usa cada función de la lista de Plus
Entonces todas funcionan sin candado

#### TST-F12-032 · negativo
Dado una persona en el plan gratis
Cuando toca "Armar al azar"
Entonces ve qué hace esa función y cómo tener Plus, sin temporizadores ni mensajes de culpa
Y el creador de rutinas no cambia

#### TST-F12-033 · borde
Dado una persona en el plan gratis que ya exportó PAR-82 rutinas
Cuando intenta exportar una más
Entonces ve que es una función de Plus
Y antes de cada uso gratis vio cuántos le quedaban

### REQ-F12-15 · La seguridad nunca se cobra · Must

EL SISTEMA NO DEBE hacer depender de la suscripción ninguna función de seguridad (P1): el aviso y el cuestionario de aptitud, las zonas sensibles y las condiciones declaradas, el registro de dolor y sus cortes, las pausas, los avisos y las contraindicaciones de cada ejercicio, la progresión de carga con sus topes, la semana de descarga y las series de aproximación. Con los mismos datos, las cargas sugeridas y los ejercicios filtrados DEBEN ser idénticos con y sin Plus. Medida: 0 diferencias.

#### TST-F12-034 · feliz
Dado dos dispositivos con los mismos datos, uno con Plus y otro en el plan gratis
Cuando arman el plan y registran la misma sesión
Entonces las cargas sugeridas, los ejercicios filtrados por zona y los avisos son idénticos

#### TST-F12-035 · negativo
Dado una persona en el plan gratis con zona lumbar declarada
Cuando marca dolor en una serie
Entonces el ejercicio se corta igual que con Plus y nada le pide pagar

#### TST-F12-036 · riesgo
Dado el código de la app
Cuando se revisa quién consulta el estado de la suscripción
Entonces ningún módulo de progresión, dolor, zonas, pausas ni avisos lo consulta

### REQ-F12-16 · Conservar lo hecho con Plus · Must

CUANDO una persona pasa de Plus al plan gratis, EL SISTEMA DEBE conservar todo lo que creó con Plus (P3): las rutinas propias por encima de PAR-81 se siguen viendo, usando, editando y borrando, y lo único que no puede es guardar una rutina nueva mientras tenga PAR-81 o más. Los registros que alimentan los gráficos se siguen guardando, para verlos completos al volver a Plus.

#### TST-F12-037 · feliz
Dado una persona con 5 rutinas propias hechas con Plus
Cuando su suscripción vence y pasa al plan gratis
Entonces sigue viendo y usando las 5 rutinas

#### TST-F12-038 · negativo
Dado esa misma persona en el plan gratis con 5 rutinas propias
Cuando intenta guardar una sexta
Entonces no se guarda y ve que es una función de Plus
Y las 5 siguen intactas

### REQ-F12-17 · El servidor decide plan, rol y pago · Must

EL SISTEMA DEBE cambiar el plan, el estado de la suscripción, la fecha de fin del período y el rol de una cuenta solo con lo que el servidor comprobó directamente con la tienda de apps o con el medio de pago web, o con lo que hizo una cuenta `admin` según REQ-F12-03, comprobado también en el servidor. EL SISTEMA NO DEBE aceptar de la app ni de la persona el precio, el plan, el estado, la fecha de fin, el rol ni una confirmación de pago. Un aviso de pago DEBE aplicarse solo si el proveedor lo firmó, a la cuenta que hizo la compra y una sola vez. Cada cuenta DEBE poder leer y cambiar en el servidor solo sus propios datos. SI llega un aviso de pago sin firma válida, repetido o de otra cuenta, o un pedido que intenta cambiar alguno de esos datos, ENTONCES EL SISTEMA DEBE rechazarlo sin cambiar nada y registrarlo. Medida: 0 cambios de plan, estado, fecha de fin o rol sin comprobación del servidor.

#### TST-F12-039 · feliz
Dado una persona con cuenta en el plan gratis que compra Plus anual en la tienda
Cuando el servidor recibe el aviso firmado de esa compra
Entonces la cuenta pasa a Plus con la fecha de fin que dio la tienda

#### TST-F12-040 · negativo
Dado una persona con cuenta en el plan gratis
Cuando la app manda al servidor plan anual, estado activa y fin en 2030, o un aviso de pago con la firma cambiada
Entonces la cuenta sigue en el plan gratis
Y el intento queda registrado

#### TST-F12-041 · negativo
Dado dos cuentas `persona`, A y B
Cuando A pide los datos de B, o pide pasar su propio rol a `admin` o `tester`
Entonces el servidor rechaza los dos pedidos y nada cambia

#### TST-F12-042 · borde
Dado una compra mensual ya aplicada a una cuenta
Cuando el mismo aviso de pago llega otra vez
Entonces la fecha de fin no se corre y queda un solo período

### REQ-F12-18 · Límite de enlaces de inicio de sesión · Must

CUANDO se pide un enlace de inicio de sesión por correo (REQ-F12-01), EL SISTEMA DEBE enviar a lo sumo 5 enlaces por hora para un mismo correo `[SUPUESTO: valor a confirmar por Mauro]`, cada enlace DEBE servir una sola vez y vencer a los 15 minutos `[SUPUESTO: valor a confirmar por Mauro]`. SI se pasa el límite, ENTONCES EL SISTEMA DEBE decir cuándo se puede volver a pedir, sin revelar si ese correo tiene cuenta.

#### TST-F12-043 · feliz
Dado una persona que pide un enlace de inicio de sesión
Cuando lo abre a los 10 minutos
Entonces inicia sesión
Y si abre el mismo enlace otra vez, no entra

#### TST-F12-044 · negativo
Dado un correo que ya pidió 5 enlaces en la última hora
Cuando se pide un sexto
Entonces no se envía
Y la pantalla dice cuándo se puede volver a pedir, igual exista o no la cuenta

### REQ-F12-19 · Para qué se usa el correo de la cuenta · Must

EL SISTEMA DEBE usar el correo de la cuenta solo para el enlace de inicio de sesión (REQ-F12-01) y para avisos de la cuenta, del cobro y de cambios en los términos. EL SISTEMA NO DEBE enviar correos de novedades ni de promoción `[SUPUESTO: lo decide Mauro; si más adelante los quiere, este requisito cambia antes de enviar el primero y pide una casilla aparte y desmarcada, una baja en 1 toque sin iniciar sesión en cada correo y el nombre y el domicilio de quien lo envía, con la revisión del contacto legal]`. Medida: 0 correos de novedades o de promoción enviados.

#### TST-F12-046 · feliz
Dado una persona que crea su cuenta con el enlace por correo y compra Plus
Cuando pasan 30 días
Entonces recibió solo el enlace de inicio de sesión y los avisos de su cuenta y de su cobro

#### TST-F12-047 · negativo
Dado el servidor con todas sus formas de enviar un correo
Cuando se revisan una por una
Entonces ninguna envía novedades ni promociones
Y ninguna manda un mismo correo a más de una cuenta, salvo el aviso de cambios en los términos

## Decisiones

Respondidas (2026-12-02): D43 = a) Google Play primero, App Store después. D44 = a) servicio de cuentas externo, Google o enlace por correo. D45 = a) prueba gratis de 7 días. D46 = a) en iPhone y web se paga por la web hasta que la app esté en App Store. Qué servicio concreto de cuentas y de pago web se usa lo fija el diseño de F12. D125 (2026-12-08) = plan gratis más Plus (tarjeta "Gratis para entrenar, Plus para más").

Aprobado por Mauro (2026-12-08, "Ok a todo con los supuestos"): a) PAR-81, 1 rutina propia gratis; b) PAR-82, 3 exportaciones y 3 importaciones de rutinas gratis; c) exportar a planilla es de Plus; d) el radar es de Plus y los puntajes y rangos de los atributos son gratis; e) las rutinas de más se pueden seguir editando al bajar al plan gratis.

Anotado para más adelante (2026-12-16, revisión de 6 riesgos legales, "Ok" de Mauro): en F12 el servidor no guarda contenido de las personas (REQ-F12-02) y las rutinas se comparten como archivos, de dispositivo a dispositivo. El día que el servidor guarde o muestre contenido que sube una persona (rutinas publicadas, fotos, lo que un alumno comparte con su profesor), esa feature DEBE traer un canal para denunciar contenido y un plazo para sacarlo, con lo que diga el contacto legal. No es un requisito de F12.
