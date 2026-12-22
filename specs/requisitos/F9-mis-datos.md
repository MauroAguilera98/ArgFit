---
version: 0.15.0
---

# F9 · Mis datos (requisitos)

Estado: **aprobado por Mauro el 2026-12-02 (0.1.1).** Deriva de `specs/01-alcance.md` 0.5.0 (F9, P2, P3, PAR-67). Es código crítico (`CLAUDE.md`): toca datos personales y de salud, la persistencia local y sus migraciones.

Changelog: 0.15.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F9-10, publicar pide también el e2e en Safari (TST-F9-077). 0.14.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F9-01, el respaldo se revisa al exportarlo (TST-F9-078). 0.13.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F9-01, el archivo dice la versión real de la app (TST-F9-076); REQ-F9-10, solo se publica un commit de main con la CI en verde (TST-F9-077). 0.12.0 (2026-12-22) D154 (auditoría del 2026-12-22): REQ-F9-11, "Mi reloj estaba mal" trae a hoy el plan y las versiones de la rutina con fecha futura (TST-F9-075). 0.11.0 (2026-12-16) D146, decisión de Mauro ("Las dos cosas"; TASK-D2-10, lote 173): REQ-F9-15 nuevo, la app guarda solo los datos que necesita: de la edad, la marca de mayor de edad sin el número, y del motivo de una pausa, el código de una opción fija; la migración 3 y la importación de respaldos viejos los convierten sin guardar el número ni el texto (TST-F9-067 a TST-F9-074). Batería de datos: migración 3 en TST-F9-070 y TST-F9-071. 0.10.0 (2026-12-16) Auditoría pedida por Mauro, hallazgo A5 (TASK-D2-09, lote 162): REQ-F9-04, el pedido de que el navegador no borre los datos ya no se hace una sola vez: si no se concedió, se vuelve a pedir al abrir la app (a lo sumo 1 vez cada 24 h) y al terminar cada sesión de fuerza o de movilidad; si se había concedido y el navegador dejó de garantizarlo, se vuelve a pedir al abrir la app sin esperar. Un pedido nuevo no repite el aviso del inicio ya visto; si se pierde lo que estaba concedido, el aviso se muestra 1 vez. TST-F9-064 a 066 nuevos. `[SUPUESTO]` las 24 h y los dos momentos los revisa Mauro. 0.9.7 (2026-12-15) Séptima revisión crítica del PR #235 (dos revisores rechazaron): REQ-F9-14, los días por semana, los minutos por sesión y el equipo del perfil entran solo sin responder o con una respuesta que guarda el cuestionario (de 1 a 6 días, de 20 a 180 minutos, el equipo solo en casa); si no, se rechaza el archivo culpando al perfil (antes entraban 7 días, 5 o 600 minutos y el equipo con gimnasio, y el Plan caía en silencio a 3 días); con la fecha del aviso del inicio que la app no escribe, el aviso nulo, sin aviso o sin inicio, los puntajes se recalculan desde la fecha del aviso aceptado del perfil, que en un respaldo de la app es la misma (antes Disciplina perdía semanas); el recordatorio de exportar se acota desde lo más tarde entre la hora de la importación y el último hecho, no desde la hora de referencia que dice el archivo (antes un archivo con esa hora a 9 años lo dejaba pospuesto 9 años); una preferencia desconocida repetida o una fila de preferencias mal formada (sin nombre de texto o que no es un objeto) se descarta y el archivo entra, y una conocida repetida lo sigue rechazando. TST-F9-053 y 059 pasan de "como sin el inicio" a "como con el respaldo limpio, salvo el inicio" y 053 suma -1, 1,5 y "x"; TST-F9-060 a 063 nuevos. Sin cambios de PAR. 0.9.6 (2026-12-15) Sexta revisión crítica del PR #235 (dos revisores rechazaron): REQ-F9-14, una pregunta marcada como respondida que el perfil no respalda (su respuesta en el valor con que se crea el perfil, que no es una respuesta, o sin perfil) ya no rechaza el archivo culpando al perfil: se saca del inicio, el archivo entra y la app la vuelve a preguntar, también con el equipo, los días y los minutos (antes entraban y la app daba el perfil por terminado); el último festejo sin rangos, que ninguna versión de la app escribió, se descarta al importar (antes volvía a festejar rangos ya festejados) y la app sigue leyendo uno guardado sin romper `[SUPUESTO]`; el aviso aceptado del perfil vale solo con una versión que la app escribió y una fecha como la del inicio, y si no, rechaza el archivo nombrando el aviso del perfil. TST-F9-044 cambia "se rechaza igual que sola" por "se saca igual que sola"; TST-F9-055 deja de hablar de una versión vieja; TST-F9-056 a 059 nuevos (el 059, los bordes de la fecha del aviso: 0, 10 años y 12 horas, 10 años, 1 día y 1 ms). Sin cambios de PAR. 0.9.5 (2026-12-15) Quinta revisión crítica del PR #235 (dos revisores rechazaron): REQ-F9-14, el aviso aceptado del inicio vale solo con una fecha que la app escribe (un instante entero, no negativo y a lo sumo 10 años y 1 día después de la hora de la importación, el mismo techo que las fechas de aptitud): con otra fecha el inicio se descarta y el archivo entra, sin culpar a los puntajes; con un aviso que se descarta por su versión pero con una fecha válida, los puntajes miden desde esa fecha y ninguna tabla difiere del respaldo limpio (salvo el inicio); el último festejo sin rangos, como lo guardaba una versión vieja, se importa y la app lo lee sin rangos festejados, sin romper. TST-F9-053 a 055. Sin cambios de PAR. 0.9.4 (2026-12-13) Cuarta revisión crítica del PR #235 (un revisor rechazó): REQ-F9-14, el inicio se limpia por partes: con un aviso aceptado válido se conserva aunque las preguntas respondidas traigan repetidas, inventadas o algo que no es una pregunta (quedan las del cuestionario, una vez y en su orden), así la fecha de alta y los puntajes no cambian; solo sin aviso válido, o si no es un objeto, se descarta entero. Los cruces del perfil con las preguntas respondidas miran el inicio ya limpio, sin aflojar ninguna regla para lo que queda. TST-F9-044 pasa de "descarta el inicio" a "lo limpia" en esos casos y suma el inicio que no es un objeto y los cruces. Sin TST nuevos ni cambios de PAR. 0.9.3 (2026-12-13) Tercera revisión crítica del PR #235 (lote 159, un revisor rechazó): REQ-F9-14 acota las preferencias a lo que la app escribe: el inicio con el aviso aceptado de una versión que existe, solo preguntas del cuestionario sin repetir y la recomendación vista de una aptitud del archivo, y el re-test descartado en un lunes; TST-F9-040 suma que la capa de datos de la ficha tampoco guarda 2.500,0000001 ni 25,0000001 centésimas, TST-F9-043 el inicio de ida y vuelta y las claves con nombre de propiedad de objeto, y TST-F9-044 el inicio que la app no escribe y el re-test en otro día. 0.9.2 (2026-12-13) Segunda revisión crítica del PR #235 (lote 159): REQ-F9-14 suma el salto de peso de un ejercicio propio (como lo deja guardar su pantalla) y que de una preferencia se guarda una copia con solo lo que la app escribe; TST-F9-039 y 040 suman el ejercicio propio y los valores casi en la grilla (2.500,0000001 centésimas, 0,0000001), TST-F9-043 y 044 los campos de más y el tope de logros avisados, TST-F9-051 la tabla desconocida y TST-F9-052 la sesión en curso como problema del archivo. 0.9.1 (2026-12-13) Revisión crítica del PR #235 (lote 159): REQ-F9-14 dice que el peso más liviano y el salto de peso entran solo en la grilla de 0,25 kg de la ficha (TST-F9-039 y 040 suman 25,01 kg, 0,125 kg y un salto de 0,26 kg), que el motivo concuerda en género y número con el dato (TST-F9-052) y TST-F9-049 suma series con las reps de cada lado. 0.9.0 (2026-12-12) Auditoría pedida por Mauro (hallazgos A1, A2, A12 y A13, lote 159): REQ-F9-14, todo respaldo que la propia app exporta se vuelve a importar y da lo mismo, con lo que sus pantallas dejan guardar y nada más (peso más liviano hasta 500 kg, ejercicios por tiempo hasta 600 s), tope de 50 MB con aviso al exportar, preferencias del archivo solo las que la app escribe y el motivo de un rechazo en palabras con un código para soporte (TST-F9-039 a 051). `[SUPUESTO]` para Mauro: el tope, que una preferencia conocida con un valor inválido se descarte y los textos. 0.8.0 (2026-12-08) Mauro (tarjeta de la auditoría de pantallas): REQ-F9-05, un solo aviso cuando coinciden el recordatorio de exportar y el del almacenamiento (TST-F9-037 y 038). La pestaña pasa a llamarse "Ajustes" y "Mis datos" queda como el nombre de su grupo de exportar, importar y borrar (DES-D4-36): los REQ que dicen "Mis datos" se refieren a ese grupo. 0.7.1 (2026-12-08) Revisión crítica de D123: REQ-F9-13 también neutraliza tabulación y retorno de carro al principio y no deja cancelar a mitad de la entrega. 0.7.0 (2026-12-08) D123 (Mauro: "La planilla entra"): REQ-F9-13, exportar a planilla (TST-F9-034 a 036). 0.6.0 (2026-12-07) D111: REQ-F9-12, fuentes y límites en "Sobre la app" y archivo descargable de fundamentos (TST-F9-031 a 033). 0.5.0 (2026-12-07) D93 (Mauro, opción a): "Mi reloj estaba mal" corrige la hora de referencia sin borrar ni cambiar registros, avisa que los puntos y la racha pueden bajar y deja el respaldo importable (REQ-F9-11, TST-F9-029 y 030). 0.4.1 (2026-12-07) D81: el párrafo de la vista previa pasa al cuerpo de REQ-F9-02. 0.4.0 (2026-12-07) D81: vista previa del archivo antes de confirmar la importación (REQ-F9-02, TST-F9-027 y 028). 0.3.0 (2026-12-07) D75: pantalla "Datos exportados" con el nombre del archivo (REQ-F9-01, TST-F9-024 y 025) y "Elegir otro archivo" ante una importación fallida (REQ-F9-02, TST-F9-026). 0.2.0 (2026-12-02) Grupo de prueba (D47 a D49): versión visible, "Reportar un problema" y sitio no indexado (REQ-F9-08 a 10). 0.1.1 (2026-12-02) OK de Mauro. 0.1.0 (2026-12-02) primer borrador.

## Historias de usuario

- Como persona que guarda datos de salud en el celular, quiero sacar una copia cuando quiera y borrarlo todo cuando quiera.
- Como persona que cambia de celular, quiero pasar mis datos con un archivo.
- Como persona que no sabe que el navegador puede borrar datos, quiero que la app me avise y me recuerde hacer una copia.

## Requisitos

### REQ-F9-01 · Exportar todo · Must

EL SISTEMA DEBE exportar, en 3 toques o menos desde cualquier pantalla principal (P2), un único archivo con todos los datos de la persona (perfil, cuestionario de aptitud, zonas, tests, rutinas, ejercicios propios, sesiones, series, misiones, pausas y logros) en un formato de texto abierto y documentado, con la versión del esquema de datos y la fecha en el nombre. Antes de guardarlo, EL SISTEMA DEBE avisar que el archivo contiene datos de salud. Con 1 año de datos, el archivo DEBE estar listo en menos de 3 s.

CUANDO el archivo se guardó, EL SISTEMA DEBE mostrar una confirmación con el nombre real del archivo y un botón para volver a Mis datos (D75); NO DEBE decir que se exportó si no se entregó el archivo. SI falla, ENTONCES EL SISTEMA DEBE decirlo y dejar reintentar.

#### TST-F9-001 · feliz
Dado 1 año de datos (200 sesiones y 5.000 series)
Cuando la persona exporta
Entonces recibe un archivo con todos los registros en menos de 3 s, en 3 toques o menos
Y el archivo trae la versión del esquema y la fecha en el nombre

#### TST-F9-002 · negativo
Dado una persona que toca "exportar"
Cuando cancela en el aviso de datos de salud
Entonces no se genera ningún archivo

El archivo DEBE decir la versión de la app que lo escribió, la misma que muestra "Sobre la app".

#### TST-F9-076 · feliz
Dado la app publicada como `prueba-v3`
Cuando la persona exporta sus datos
Entonces el archivo dice que lo escribió la versión `prueba-v3`

CUANDO el archivo se entregó, EL SISTEMA DEBE revisarlo con la misma validación de la importación. SI no lo podría restaurar, ENTONCES DEBE avisarlo, pedir que no se borren los datos del dispositivo y no contarlo como copia hecha (D154).

#### TST-F9-078 · negativo
Dado una base con un registro que la importación rechaza
Cuando la persona exporta
Entonces recibe el archivo igual, con el aviso de que ArgFit no lo podría restaurar
Y la fecha de la última exportación no cambia

### REQ-F9-02 · Importar · Must

CUANDO la persona importa un archivo exportado, EL SISTEMA DEBE validarlo entero antes de tocar nada y, con una confirmación que diga que reemplaza todos los datos actuales, reemplazarlos de una sola vez `[SUPUESTO: reemplazar, no mezclar; mezclar dos historiales puede duplicar sesiones]`. SI el archivo es inválido, está incompleto o es de una versión de esquema más nueva que la de la app, ENTONCES EL SISTEMA DEBE rechazarlo sin cambiar ningún dato, decir por qué y ofrecer "Elegir otro archivo" y "Cancelar" (D75). Un archivo de una versión más vieja se migra (REQ-F9-06). Medida: exportar e importar da exactamente los mismos datos.

ANTES de pedir la confirmación, EL SISTEMA DEBE mostrar, solo si el archivo es válido, qué trae: "Archivo ArgFit válido", el nombre del archivo y cuántas rutinas, sesiones y series contiene, junto con la confirmación de que reemplaza todo (D81). La vista previa NO DEBE interpretar los datos ni mostrar valores de salud.

#### TST-F9-003 · feliz
Dado un archivo exportado de otro celular
Cuando la persona lo importa y confirma
Entonces la app tiene exactamente los mismos datos que el archivo
Y exportar de nuevo da un archivo con el mismo contenido

#### TST-F9-004 · negativo
Dado un archivo cortado a la mitad
Cuando la persona lo importa
Entonces ve "el archivo está incompleto" y sus datos actuales no cambian

#### TST-F9-005 · negativo
Dado un archivo de una versión de esquema más nueva
Cuando la persona lo importa
Entonces ve que tiene que actualizar la app y sus datos no cambian

#### TST-F9-006 · riesgo
Dado un import en curso
Cuando la pestaña se cierra a mitad
Entonces al volver están los datos anteriores completos o los nuevos completos, nunca una mezcla

#### TST-F9-024 · feliz
Dado una persona que exporta y acepta el aviso de datos de salud
Cuando el archivo se guarda
Entonces ve "Datos exportados" con el nombre del archivo (por ejemplo `argfit-datos-e1-2026-12-07.json`)
Y un botón "Volver a Mis datos"

#### TST-F9-025 · negativo
Dado una persona que exporta
Cuando cancela el guardado o el guardado falla
Entonces no ve "Datos exportados"
Y si falló ve un aviso con la opción de reintentar

#### TST-F9-026 · negativo
Dado una persona que elige un archivo inválido
Cuando la app lo rechaza
Entonces ve el motivo, que sus datos no cambiaron y los botones "Elegir otro archivo" y "Cancelar"
Y no ve ningún mensaje de éxito

#### TST-F9-027 · feliz
Dado un archivo válido con 2 rutinas, 5 sesiones y 40 series
Cuando la persona lo elige
Entonces ve "Archivo ArgFit válido", el nombre del archivo, "2 rutinas", "5 sesiones" y "40 series"
Y ve "Reemplazar mis datos" y "Cancelar" sin que los datos actuales hayan cambiado

#### TST-F9-028 · negativo
Dado un archivo inválido o incompleto
Cuando la persona lo elige
Entonces no ve la vista previa ni "Archivo ArgFit válido"
Y ve el motivo, "No cambiamos tus datos" y "Elegir otro archivo"

### REQ-F9-03 · Borrar todo · Must

CUANDO la persona pide borrar todo y confirma en dos pasos (un aviso y escribir la palabra "BORRAR"), EL SISTEMA DEBE eliminar todos sus datos del dispositivo, incluidas copias en caché, y volver al aviso de salud del inicio. Medida: 0 registros de la persona después de borrar (P2). La app ofrece exportar antes.

#### TST-F9-007 · feliz
Dado una persona con 1 año de datos
Cuando borra todo y escribe "BORRAR"
Entonces el almacenamiento queda con 0 registros suyos y la app muestra el aviso de salud

#### TST-F9-008 · negativo
Dado el paso de escribir la palabra
Cuando la persona escribe "borra" o cancela
Entonces no se borra nada

### REQ-F9-04 · Almacenamiento que el navegador puede borrar · Must

EL SISTEMA DEBE pedir al navegador que no borre los datos de la app por su cuenta. SI el navegador no lo garantiza, ENTONCES EL SISTEMA DEBE mostrarlo una vez en el inicio y siempre en "Mis datos", con un acceso a exportar. SI el navegador no lo concedió, ENTONCES EL SISTEMA DEBE volver a pedirlo al abrir la app, a lo sumo 1 vez cada 24 h, y al terminar cada sesión de fuerza o de movilidad; SI lo había concedido y dejó de garantizarlo, ENTONCES EL SISTEMA DEBE volver a pedirlo al abrir la app, sin esperar las 24 h. Un pedido nuevo NO DEBE volver a mostrar el aviso del inicio si ya se vio; si el navegador deja de garantizar lo que había concedido, el aviso se muestra 1 vez. "Mis datos" dice siempre lo que respondió el último pedido. `[SUPUESTO: las 24 h y los dos momentos los revisa Mauro]`

#### TST-F9-009 · feliz
Dado un navegador que garantiza el almacenamiento
Cuando la persona entra a "Mis datos"
Entonces ve "tus datos están protegidos en este dispositivo"

#### TST-F9-010 · negativo
Dado un navegador que no lo garantiza
Cuando la persona termina el inicio
Entonces ve el aviso una vez con el acceso a exportar
Y "Mis datos" lo sigue mostrando

#### TST-F9-064 · feliz
Dado un navegador que no lo concedió hace más de 24 h, con el aviso del inicio ya visto
Cuando la persona abre la app, o termina una sesión de fuerza o de movilidad
Entonces se le vuelve a pedir al navegador
Y si ahora lo garantiza, "Mis datos" dice "tus datos están protegidos en este dispositivo" y el aviso no vuelve a aparecer

#### TST-F9-065 · negativo
Dado un navegador que no lo concedió hace menos de 24 h
Cuando la persona vuelve a abrir la app
Entonces no se le vuelve a pedir al navegador
Y el aviso del inicio, ya visto, no vuelve a aparecer aunque el navegador lo siga negando

#### TST-F9-066 · borde
Dado un navegador que lo había concedido hace menos de 24 h y dejó de garantizarlo
Cuando la persona abre la app
Entonces se le vuelve a pedir al navegador en ese momento
Y si no lo garantiza, el aviso se muestra 1 vez y "Mis datos" lo muestra siempre

### REQ-F9-05 · Recordatorio de exportar · Must

SI pasaron 30 días o más desde la última exportación (o desde la primera sesión, si nunca exportó), ENTONCES EL SISTEMA DEBE mostrar al abrir la app un recordatorio de exportar que se descarta con 1 toque y no vuelve por 7 días `[SUPUESTO: 30 y 7 días]`. Sin notificaciones con la app cerrada. SI al abrir la app corresponden a la vez este recordatorio y el aviso de REQ-F9-04, ENTONCES EL SISTEMA DEBE mostrar 1 solo aviso que diga las dos cosas, con 1 acceso a exportar y 1 botón "Descartar" que deja los dos como vistos (Mauro, 2026-12-08: decían lo mismo y empujaban el plan hacia abajo).

#### TST-F9-011 · feliz
Dado una última exportación hace 31 días
Cuando la persona abre la app
Entonces ve el recordatorio y lo puede descartar con 1 toque

#### TST-F9-012 · negativo
Dado un recordatorio descartado hace 3 días
Cuando la persona abre la app
Entonces no lo ve

#### TST-F9-037 · feliz
Dado un navegador que no garantiza el almacenamiento, con su aviso sin ver, y una última exportación hace 31 días
Cuando la persona abre la app
Entonces ve 1 solo aviso, que dice que hace tiempo que no exporta y que el navegador puede borrar los datos, con "Exportar mis datos" y "Descartar"
Y al tocar "Descartar" no queda ningún aviso y el recordatorio no vuelve por 7 días

#### TST-F9-038 · negativo
Dado que solo corresponde el recordatorio, o solo el aviso del almacenamiento
Cuando la persona abre la app
Entonces ve ese aviso solo, con su texto y sus botones de siempre

### REQ-F9-06 · Actualizar la app sin perder datos · Must

CUANDO una actualización cambia el esquema de datos, EL SISTEMA DEBE migrar todos los datos de una sola vez, sin perder ni duplicar registros (P3). SI la migración falla, ENTONCES EL SISTEMA DEBE dejar los datos como estaban, avisar y ofrecer exportarlos. Cada versión del esquema DEBE poder migrarse desde todas las anteriores.

#### TST-F9-013 · feliz
Dado datos en la versión 1 del esquema
Cuando la app se actualiza a la versión 3
Entonces todos los registros siguen ahí, con los mismos valores, en la versión 3

#### TST-F9-014 · negativo
Dado una migración que falla a mitad
Cuando la persona abre la app
Entonces sus datos siguen en la versión anterior, completos, y ve el aviso con la opción de exportar

#### TST-F9-015 · riesgo
Dado la app abierta en dos pestañas
Cuando una se actualiza y migra
Entonces la otra avisa que hay que recargar y no escribe datos con el esquema viejo

### REQ-F9-07 · Nada sale del dispositivo · Must

EL SISTEMA NO DEBE enviar a la red ningún dato de la persona en ninguna pantalla del MVP; el archivo exportado solo sale si la persona lo comparte por su cuenta (P2). Medida: 0 pedidos de red con datos de la persona en un recorrido completo de la app.

#### TST-F9-016 · feliz
Dado que se registran todos los pedidos de red
Cuando la persona hace inicio, test, una sesión, exporta e importa
Entonces ningún pedido contiene datos suyos

#### TST-F9-017 · negativo
Dado la app sin conexión
Cuando la persona exporta, importa y borra todo
Entonces las tres cosas funcionan

### REQ-F9-08 · Versión visible · Should

EL SISTEMA DEBE mostrar en "Mis datos" la versión de la app que está usando la persona, también sin conexión, para que pueda citarla al reportar un problema. Medida: la versión mostrada es la del build en el 100 % de los casos.

#### TST-F9-018 · feliz
Dado un build con la versión "prueba-v3"
Cuando la persona abre "Mis datos"
Entonces ve "Versión prueba-v3"

#### TST-F9-019 · negativo
Dado un build sin versión asignada
Cuando la persona abre "Mis datos"
Entonces ve una versión de desarrollo y no un texto vacío

### REQ-F9-09 · Reportar un problema · Should

CUANDO la persona toca "Reportar un problema" en "Mis datos", EL SISTEMA DEBE abrir el formulario externo de reportes (D49) en otra pestaña o en el navegador, sin agregarle ningún dato de la persona ni de la app al link (REQ-F9-07). SI el build no tiene un formulario configurado, o el link no es seguro, ENTONCES EL SISTEMA NO DEBE mostrar la opción. Medida: el link abierto es exactamente el configurado; 0 datos agregados.

#### TST-F9-020 · feliz
Dado un build con el formulario "https://forms.gle/abc"
Cuando la persona abre "Mis datos"
Entonces "Reportar un problema" abre exactamente ese link en otra pestaña, sin enviar el origen

#### TST-F9-021 · negativo
Dado un build sin formulario o con un link que no empieza con "https://"
Cuando la persona abre "Mis datos"
Entonces no aparece "Reportar un problema"

### REQ-F9-10 · Sitio no indexado durante el grupo de prueba · Must

MIENTRAS no se cumpla PAR-45, EL SISTEMA DEBE pedir a los buscadores que no indexen ninguna página de la app publicada (D48). Medida: el build publica la indicación de no indexar en la página y en sus respuestas.

#### TST-F9-022 · feliz
Dado el build publicado
Cuando un buscador pide cualquier página
Entonces recibe la indicación de no indexar

#### TST-F9-023 · negativo
Dado el build
Cuando se busca un archivo que permita indexar
Entonces no hay ninguno: robots.txt cierra todo el sitio

La publicación DEBE frenarse sola si el commit no está en `main` o si alguno de los cuatro checks de la CI (specs, tests, e2e y e2e en Safari) no está en verde.

#### TST-F9-077 · negativo
Dado un commit con la e2e en rojo o que no está en `main`
Cuando se lanza "Publicar prueba"
Entonces la publicación se frena antes de usar el token de Cloudflare y dice por qué

### REQ-F9-11 · Corregir un reloj que estuvo adelantado · Should

SI la hora más alta que la app registró está más de 1 día `[SUPUESTO]` adelante de la hora del dispositivo, ENTONCES EL SISTEMA DEBE ofrecer en Mis datos "Mi reloj estaba mal" y, solo con la confirmación de la persona, volver su hora de referencia al instante del último registro que no esté en el futuro, sin borrar ni cambiar ningún registro (D93, Mauro: los registros con fecha futura quedan como están), avisando antes de confirmar que los puntos, el nivel y la racha pueden bajar por un tiempo, y de modo que un respaldo exportado después se pueda volver a importar. Medida: después de confirmar, la hora de referencia no supera la hora del dispositivo, hay las mismas series, sesiones, tests y misiones que antes, y el archivo exportado a continuación se importa sin error.

#### TST-F9-029 · feliz
Dado registros hechos con el reloj adelantado y el reloj ya puesto en hora
Cuando la persona confirma "Mi reloj estaba mal"
Entonces la app vuelve a contar desde el último registro que no está en el futuro y todos sus registros siguen guardados

#### TST-F9-030 · negativo
Dado que ningún registro está más de 1 día adelante de la hora del dispositivo, o que la persona cancela la confirmación
Cuando abre Mis datos
Entonces "Mi reloj estaba mal" no se ofrece, o no cambia nada

El plan y las versiones de la rutina no son registros de lo hecho: los que quedaron con fecha futura DEBEN volver a hoy, en su orden. Con la fecha en el futuro, las semanas entrenadas después de corregir figuraban sin plan.

#### TST-F9-075 · borde
Dado un plan elegido con el reloj adelantado y el reloj ya en hora
Cuando la persona confirma "Mi reloj estaba mal"
Entonces el plan vigente rige desde hoy y las semanas que entrena cuentan con plan

### REQ-F9-12 · Fuentes, límites y fundamentos en "Sobre la app" · Should

EL SISTEMA DEBE mostrar en "Sobre la app" un desplegable "Fuentes y límites", cerrado al entrar, con cada fuente consultada para las reglas y los textos de la app (tema, cita y dirección como texto, sin enlaces) y los límites de lo que la app puede afirmar. EL SISTEMA DEBE ofrecer al lado un botón que descargue en el dispositivo un archivo con el porqué de cada decisión de la app, las buenas prácticas y temas a tener en cuenta, para qué está cada ejercicio de la biblioteca, las fuentes y los límites, con un aviso de que no es una indicación médica (D111). El archivo NO DEBE pedir nada a la red ni llevar datos de la persona. SI el archivo no se puede armar, ENTONCES EL SISTEMA DEBE avisarlo y dejar el botón disponible para reintentar.

#### TST-F9-031 · feliz
Dado que la persona abre "Mis datos"
Cuando toca "Fuentes y límites" en "Sobre la app"
Entonces el desplegable se abre y muestra todas las fuentes y todos los límites, sin enlaces a sitios de terceros

#### TST-F9-032 · negativo
Dado que el dispositivo no puede armar el archivo
Cuando la persona toca "Descargar el resumen de fundamentos"
Entonces ve un aviso de error, no ve "Archivo descargado." y el botón sigue disponible
Y cuando sí puede, se descarga "argfit-fundamentos.html" y ve "Archivo descargado."

#### TST-F9-033 · feliz
Dado la biblioteca de la app
Cuando se arma el archivo de fundamentos
Entonces trae cada decisión con su porqué, cada buena práctica, cada ejercicio de la biblioteca con el porqué de su grupo, las fuentes y los límites
Y no tiene scripts, imágenes, enlaces ni direcciones con protocolo, y el texto va escapado

## Riesgos: cómo lastima, pierde datos o filtra datos

| Riesgo | Cómo pasa | Qué lo frena |
|---|---|---|
| Pierde datos | El navegador borra el almacenamiento. | REQ-F9-04, 05. |
| Pierde datos | Una migración o un import fallan a mitad. | REQ-F9-02, 06: todo o nada. |
| Pierde datos | Borrar todo por error. | Dos pasos y ofrecer exportar antes (REQ-F9-03). |
| Filtra datos | El archivo exportado tiene datos de salud. | Aviso antes de guardarlo (REQ-F9-01). `[SUPUESTO: sin cifrado del archivo en el MVP]` |
| Filtra datos | Un pedido de red con datos. | REQ-F9-07. |

## Casos de uso indebido

- Editar el archivo exportado a mano para inventar progreso e importarlo: se valida la estructura y los rangos (PAR-40); los valores fuera de rango se rechazan.
- Importar el archivo de otra persona: se permite; reemplaza todos los datos con confirmación.

## Fuera de alcance de F9

- Copias automáticas en la nube y sincronización.
- Cifrado del archivo exportado.
- Mezclar dos historiales.

### REQ-F9-13 · Exportar a planilla · Should

EL SISTEMA DEBE ofrecer en Mis datos "Exportar a planilla", aparte del respaldo de REQ-F9-01, que entrega un archivo de texto separado por punto y coma, con coma decimal y codificado para que las planillas comunes en castellano lo abran en columnas sin configurar nada. Trae una fila por serie de fuerza registrada en el rango de fechas elegido, de la más vieja a la más nueva, con: fecha, rutina, día de la rutina, ejercicio, número de serie, carga en la unidad de la persona, repeticiones o segundos, RIR, si la sesión fue de descarga y el 1RM estimado cuando aplica (la misma estimación de Evolución). Antes de entregarlo, EL SISTEMA DEBE pedir el rango (por defecto, todo) y si suma la columna del dolor marcado (apagada por defecto), y avisar que el archivo tiene datos de salud. SI no hay series en el rango, ENTONCES EL SISTEMA DEBE decirlo y no entregar ningún archivo. Una celda que empiece con `=`, `+`, `-`, `@`, tabulación o retorno de carro DEBE quedar como texto, para que la planilla no la ejecute como fórmula. La planilla no se puede importar: para pasar los datos a otro dispositivo sigue el respaldo. La confirmación y los errores siguen a REQ-F9-01; mientras se entrega, "Cancelar" no se puede tocar. `[SUPUESTO: solo series de fuerza (las sesiones de movilidad y postura no tienen series con carga); el nombre es argfit-planilla-AAAA-MM-DD.csv.]`

#### TST-F9-034 · feliz
Dado 2 sesiones de fuerza con 6 series en total, una con 82,5 kg
Cuando la persona toca "Exportar a planilla", deja el rango en todo, no suma el dolor y acepta el aviso
Entonces recibe argfit-planilla-<fecha>.csv con una fila de encabezados y 6 filas separadas por punto y coma
Y la carga figura como "82,5" y no hay columna de dolor

#### TST-F9-035 · negativo
Dado el aviso de datos de salud de la planilla
Cuando la persona toca "Cancelar"
Entonces no se genera ningún archivo
Y con un rango sin series, la app dice que no hay series en ese rango y no entrega nada

#### TST-F9-036 · borde
Dado un ejercicio propio llamado `=SUMA; "press"` y unidades en lb
Cuando la persona exporta con la columna del dolor
Entonces el nombre queda entero en una sola celda y como texto, no como fórmula
Y la carga sale en lb y la columna del dolor trae el número y la zona de cada serie que lo tiene

### REQ-F9-14 · Todo respaldo de la app se vuelve a importar · Must

EL SISTEMA DEBE importar sin error todo archivo que él mismo exportó, con cualquier dato que sus pantallas dejan guardar, y dar los mismos datos (salvo lo que la importación fija por su cuenta y los puntajes, que se recalculan, REQ-F9-02): el peso más liviano de un ejercicio de 0 a 500 kg y su salto de peso de 0,25 a 5 kg, los dos de a 0,25 kg, como los deja guardar su ficha, el salto de peso de un ejercicio propio igual, como lo deja guardar su pantalla, y en una rutina propia los ejercicios por tiempo de 1 a 600 s y los de repeticiones de 1 a 100, también en lo planificado de cada sesión, aunque la sesión haya cambiado un ejercicio por tiempo por su alternativa. La importación NO DEBE aceptar valores que la app no puede guardar; el aviso aceptado del perfil, por ejemplo, solo con una versión y una fecha como las del aviso del inicio, y los días por semana, los minutos por sesión y el equipo solo sin responder o con una respuesta que guarda el cuestionario (de 1 a 6 días, de 20 a 180 minutos y el equipo solo en casa). EL SISTEMA DEBE aceptar archivos de hasta 50 MB y, CUANDO el archivo exportado pese más, DEBE avisarlo en la confirmación de que se exportó. De las preferencias guardadas en el archivo, EL SISTEMA DEBE copiar solo las que la app escribe y con un valor que la app escribe (por ejemplo, el recordatorio de exportar pospuesto a lo sumo 7 días, más 1 de margen, desde lo más tarde entre la hora de la importación y el último hecho del archivo, no desde la hora de referencia que diga el archivo; el inicio con el aviso aceptado de una versión que existe y una fecha que la app escribe (un instante entero, no negativo y a lo sumo 10 años y 1 día después de la hora de la importación), de las preguntas respondidas solo las del cuestionario, sin repetir y con su respuesta guardada en el perfil (una con la respuesta todavía vacía, o sin perfil, se saca y la app la vuelve a preguntar; las demás se sacan y el inicio se conserva), y la recomendación vista de una aptitud del archivo, o sin ella; sin aviso válido, el inicio se descarta entero, pero los puntajes se recalculan desde la fecha del aviso si es válida y, si no (o sin aviso, o sin inicio), desde la del aviso aceptado del perfil, que en un respaldo de la app es la misma, de modo que ninguna tabla difiere del mismo respaldo con el inicio limpio salvo el inicio; el último festejo con su nivel y sus rangos (sin rangos, que la app no escribe, se descarta, y uno guardado sin rangos se lee sin rangos festejados, sin romper `[SUPUESTO]`); el re-test descartado en un lunes); de cada una DEBE guardar solo lo que la app escribe (un campo de más no se guarda) y las demás DEBEN descartarse sin rechazar el archivo, también una preferencia desconocida repetida o una fila de preferencias mal formada (sin un nombre de texto, o que no es un objeto); una preferencia conocida repetida rechaza el archivo, porque no se sabe cuál vale. SI el archivo no se puede importar, ENTONCES EL SISTEMA DEBE decir el motivo en palabras de la persona (qué dato y qué le pasa, en el género y el número del dato, sin nombres internos ni valores) y, aparte, un código para soporte. `[SUPUESTO: 50 MB (≈ 30 años de datos a 1,5 MB por año); una preferencia conocida con un valor que la app no escribe se descarta como una desconocida, salvo el chequeo de un día de descanso y las semanas de descarga, que siguen rechazando el archivo entero (D96, REQ-F6-17); el texto del aviso y de los motivos.]`

#### TST-F9-039 · feliz
Dado un ejercicio con el peso más liviano en 60 kg y otro en 500 kg, guardados desde su ficha
Cuando la persona exporta y lo importa en otro dispositivo
Entonces la importación no da error
Y los dos ejercicios tienen el mismo peso más liviano
Y todo peso más liviano de 0 a 500 kg y todo salto de peso de 0,25 a 5 kg, de a 0,25 kg, que la ficha deja guardar, se importa
Y todo salto de peso de un ejercicio propio que deja guardar su pantalla (de 0,25 a 5 kg, de a 0,25 kg) se importa

#### TST-F9-040 · negativo
Dado un archivo con un peso más liviano de 500,25 kg, de 25,01 kg, de 0,125 kg, de 25,000000001 kg, de 20,000000005 kg o de 0,000000001 kg, un salto de peso de 0,26 kg o de 0,250000001 kg, o un ejercicio propio con un salto de peso de 0,26, 1,30, 4,99, 0 o 5,25 kg, que la ficha o la pantalla del ejercicio propio no dejan guardar
Cuando la persona lo importa
Entonces se rechaza el archivo entero y sus datos no cambian
Y la capa de datos de la ficha tampoco guarda un peso más liviano de 2.500,0000001 centésimas ni un salto de peso de 25,0000001

#### TST-F9-041 · feliz
Dado una rutina propia con un ejercicio propio por tiempo de 300 a 600 s y su sesión, también una en la que se cambió por su alternativa por dolor
Cuando la persona exporta y lo importa en otro dispositivo
Entonces la importación no da error
Y la rutina y las sesiones tienen los mismos rangos

#### TST-F9-042 · negativo
Dado un archivo con un ejercicio por repeticiones de 101, uno por tiempo de 601 s, o una sesión con 300 repeticiones planificadas que no salen de cambiar un ejercicio por tiempo de su rutina
Cuando la persona lo importa
Entonces se rechaza el archivo entero y sus datos no cambian

#### TST-F9-043 · feliz
Dado un archivo exportado con el recordatorio pospuesto, el último festejo, los logros avisados y el re-test descartado, y una preferencia que la app no conoce
Cuando la persona lo importa
Entonces la importación no da error y las preferencias que la app escribe vuelven iguales
Y la desconocida no se guarda
Y de una preferencia con campos de más (el inicio, el último festejo, el chequeo de un día de descanso) se guardan solo los que escribe la app
Y de los logros avisados, solo los logros que existen, sin repetir, hasta todos ellos
Y el inicio que escribe la app (aviso aceptado, preguntas respondidas y recomendación vista) vuelve igual
Y una recomendación vista que no es de ninguna aptitud del archivo no se guarda y el inicio entra sin ella
Y una preferencia que se llama como una propiedad de objeto (constructor, toString, hasOwnProperty, __proto__) no se guarda

#### TST-F9-044 · negativo
Dado un archivo con el recordatorio de exportar pospuesto 300 años (o 9 días), un nivel festejado de 101, logros avisados que no son una lista o que son más que los logros que existen, una semana de re-test que no es un día o que no es un lunes, o un inicio que no es un objeto, sin aviso, con un aviso de una versión que no existe (o de 1 MB) o sin fecha
Cuando la persona lo importa
Entonces el archivo entra igual sin esa preferencia
Y con un aviso válido y preguntas respondidas que no existen, repetidas, de 5 MB, 200.000, que no son una lista o la preferencia de series de aproximación, el inicio entra con el aviso y solo las preguntas del cuestionario, una vez y en su orden, y todos los datos, también los puntajes, quedan como con el inicio limpio
Y las preguntas respondidas se limpian contra el perfil después de sacar las repetidas y las inventadas: una pregunta repetida con su respuesta vacía se saca igual que sola, y con un aviso que la app no escribe se descarta el inicio entero
Y a los 31 días de importar, el recordatorio de exportar vuelve a aparecer

#### TST-F9-053 · negativo
Dado un archivo con el aviso aceptado del inicio con una fecha de 1e300, de -1e300, de 9e15 (más allá de las fechas que existen), en el año 3000, negativa (-1), con decimales (1,5), en un texto ("x") o a más de 10 años y 1 día de la hora de la importación
Cuando la persona lo importa
Entonces el archivo entra sin el inicio, sin un error de los puntajes
Y todas las tablas, también los puntajes, quedan como con el mismo respaldo con el inicio limpio: Disciplina mide desde el aviso aceptado del perfil, la misma fecha en un respaldo de la app
Y con una fecha que la app escribe (de hace 40 días, o con el reloj adelantado hasta 10 años) el inicio se conserva y Disciplina mide desde ella

#### TST-F9-054 · negativo
Dado un archivo con el aviso aceptado de una versión que no existe ("2"), numérica o sin versión, y una fecha válida de hace 40 días
Cuando la persona lo importa
Entonces el archivo entra sin el inicio
Y los puntajes miden desde esa fecha: Disciplina tiene las filas desde el alta
Y ninguna tabla difiere del mismo respaldo con el aviso válido, salvo el inicio

#### TST-F9-055 · feliz
Dado un último festejo guardado sin rangos ({ nivel: 8 }) `[SUPUESTO: ninguna versión de la app lo escribe; solo puede quedar de un dato dañado]`
Cuando la app compara lo que subió con lo último festejado
Entonces lo lee como nivel 8 sin rangos festejados: un rango que subió se festeja y el nivel 8 no, sin romper
Y un último festejo con rangos que no son un objeto (nulos, una lista o un texto) se descarta al importar y, si ya estaba guardado, la app lo lee sin rangos

#### TST-F9-056 · negativo
Dado un archivo con una pregunta marcada como respondida y su respuesta en el perfil vacía (objetivo, nivel o lugar vacíos, el equipo vacío en casa, 0 días, 0 minutos, las zonas o las condiciones sin responder), o sin fila de perfil
Cuando la persona lo importa
Entonces el archivo entra, el perfil queda igual y esa pregunta ya no figura como respondida
Y la app la vuelve a preguntar: con el perfil recién creado y todas las preguntas marcadas, quedan solo el sexo, el horario, el trabajo sentado y las unidades, cuyo valor vacío también es una respuesta
Y con todas respondidas desde la app, el respaldo vuelve igual

#### TST-F9-057 · negativo
Dado un archivo con el último festejo sin rangos ({ nivel: 8 }), que ninguna versión de la app escribió (solo los fixtures de esquema 1 y 2)
Cuando la persona lo importa
Entonces el archivo entra sin el último festejo
Y un último festejo con rangos, también vacíos, vuelve igual

#### TST-F9-058 · negativo
Dado un archivo con el aviso aceptado del perfil de una versión que no existe ("zzz" con una fecha de 1e300, o "2"), con una fecha de 1e300, del año 3000, negativa, con decimales o a 10 años, 1 día y 1 ms de la hora de la importación
Cuando la persona lo importa
Entonces se rechaza el archivo entero y sus datos no cambian
Y ve "El aviso aceptado de tu perfil tiene un valor que ArgFit no guarda." con el código ARGFIT-D2-RANGO (perfil.avisoAceptado)
Y con una fecha 0, de hace 40 días, de 10 años y 12 horas o de 10 años y 1 día, el perfil entra con su aviso

#### TST-F9-059 · negativo
Dado un archivo con el aviso aceptado del inicio con una fecha de 0, de 10 años y 12 horas o de 10 años y 1 día después de la hora de la importación, o de 10 años, 1 día y 1 ms
Cuando la persona lo importa
Entonces el inicio se conserva en los tres primeros casos y en el último se descarta, con todas las tablas como con el respaldo limpio
Y con un aviso del año 3000, la pregunta del objetivo marcada como respondida y el perfil sin objetivo, el archivo entra sin el inicio

#### TST-F9-060 · negativo
Dado un archivo con el perfil en 7, -1 o 2,5 días por semana, en 5, 19, 181, 600 o 45,5 minutos por sesión, en gimnasio o sin lugar con mancuernas, o en casa con un equipo que no existe, que el cuestionario no guarda
Cuando la persona lo importa
Entonces se rechaza el archivo entero y sus datos no cambian
Y el motivo culpa al perfil ("Los días por semana de tu perfil tienen un valor que ArgFit no guarda.", con el código ARGFIT-D2-RANGO (perfil.diasPorSemana))
Y sin responder (0 días, 0 minutos, sin equipo) o con una respuesta del cuestionario (de 1 a 6 días, de 20 a 180 minutos, equipo en casa) el perfil entra igual

#### TST-F9-061 · negativo
Dado un archivo con el aviso del inicio nulo, sin aviso o sin inicio, y el aviso aceptado del perfil de hace 40 días
Cuando la persona lo importa
Entonces el archivo entra sin el inicio
Y todas las tablas, también Disciplina, quedan como con el respaldo limpio: los puntajes miden desde el aviso del perfil
Y con la fecha del aviso del inicio válida, los puntajes miden desde ella

#### TST-F9-062 · negativo
Dado un archivo con la hora de referencia a 9 años y el recordatorio de exportar pospuesto hasta 9 años y 7 días, sin hechos después de hoy
Cuando la persona lo importa
Entonces el recordatorio pospuesto se descarta y vuelve a aparecer a los 31 días
Y la hora de referencia que se guarda es la del último hecho, no la del archivo
Y un recordatorio pospuesto hasta 7 días u 8 días después de la importación vuelve igual, y 1 ms más se descarta

#### TST-F9-063 · negativo
Dado un archivo con filas de preferencias desconocidas repetidas (también "__proto__"), con un nombre que es un número o nulo, sin nombre, o que no son un objeto (un texto, un número, nulo, una lista)
Cuando la persona lo importa
Entonces el archivo entra y todas las tablas y las preferencias quedan como sin esas filas
Y con una preferencia conocida repetida (el inicio, la hora de referencia o el recordatorio) se rechaza el archivo entero con "Una preferencia guardada está repetida." y el código ARGFIT-D2-DUPLICADO (meta)

#### TST-F9-045 · feliz
Dado un archivo válido de 30 MB
Cuando la persona lo importa
Entonces no se rechaza por tamaño

#### TST-F9-046 · negativo
Dado un archivo de más de 50 MB
Cuando la persona lo importa
Entonces ve que es demasiado grande (más de 50 MB) y sus datos no cambian

#### TST-F9-047 · feliz
Dado datos que dan un archivo de más de 50 MB
Cuando la persona exporta
Entonces ve "Datos exportados" con el nombre del archivo
Y un aviso de que pesa más de 50 MB y no se va a poder volver a importar

#### TST-F9-048 · negativo
Dado datos que dan un archivo de 50 MB o menos
Cuando la persona exporta
Entonces ve "Datos exportados" sin ningún aviso de tamaño

#### TST-F9-049 · riesgo
Dado cualquier combinación de ejercicios propios, ajustes de equipo, una rutina propia, su sesión adaptada al dolor con series (con o sin las reps de cada lado en ejercicios a un lado) y las preferencias, que aceptan las pantallas y las reglas de la app (40 combinaciones al azar)
Cuando se exporta con la app y se importa en otro dispositivo
Entonces la importación no da error en ninguna
Y todas las tablas, salvo los puntajes recalculados y las marcas propias de la importación, quedan iguales

#### TST-F9-050 · feliz
Dado un archivo con un peso más liviano fuera de rango
Cuando la persona lo importa
Entonces ve "El peso más liviano de un ejercicio tiene un valor que ArgFit no guarda. No cambiamos tus datos."
Y al final, "Código para soporte: ARGFIT-D2-RANGO (ajustesEjercicio.cargaMinima)."

#### TST-F9-051 · negativo
Dado un archivo rechazado por cualquier motivo, en cualquier tabla y campo
Cuando la persona lo importa
Entonces el motivo no muestra nombres internos de tablas ni de campos ni comillas fuera del código para soporte
Y siempre dice "No cambiamos tus datos."
Y una tabla que la app no tiene se dice "tabla desconocida" en el código para soporte, sin el texto del archivo

#### TST-F9-052 · negativo
Dado un archivo rechazado por cualquier motivo que se dice con su dato, en cualquier dato que se dice en palabras
Cuando la persona lo importa
Entonces el problema concuerda en género y número con el dato ("Una sesión está repetida", "Las misiones de un día están repetidas", "Los puntajes no se pudieron pasar a esta versión de ArgFit")
Y ninguna combinación dice "Una sesión está repetido" ni "Una serie está incompleto"
Y un archivo con más de una sesión en curso dice "El archivo trae más de una sesión en curso."

### REQ-F9-15 · Guardar solo los datos que hacen falta: sin la edad exacta ni texto libre en las pausas · Must

Origen: D146 (Mauro, 2026-12-16: "Las dos cosas").

EL SISTEMA DEBE guardar de la edad solo la marca de mayor de edad (`mayorDeEdad: true`) cuando la persona escribe una edad entera de 18 a 100 (PAR-48), con las mismas reglas y mensajes de REQ-F1-02, y no guardar el número en el perfil, en el almacenamiento de la sesión, en la exportación ni en los registros; y DEBE guardar del motivo de una pausa solo el código de una opción fija (sin motivo, viaje, lesión, enfermedad u otro, REQ-F8-06), nunca texto libre. CUANDO la app se actualiza desde una base con la edad o con motivos escritos a mano, EL SISTEMA DEBE cambiar una edad válida por la marca y borrar el número, y cambiar cada motivo escrito a mano por "otro" sin guardar el texto, sin perder ningún otro dato (REQ-F9-06). CUANDO la persona importa un respaldo de una versión anterior, EL SISTEMA DEBE convertirlo igual que la migración; y SI un respaldo de la versión actual trae la edad, no trae la marca o trae un motivo que no es una de las opciones, ENTONCES EL SISTEMA DEBE rechazar el archivo entero diciendo qué dato, sin el valor (REQ-F9-14).

`[SUPUESTO D146]` Un motivo viejo que ya es exactamente uno de los códigos se conserva. Una edad vieja fuera de 18 a 100 (o que no es un número entero) no deja la marca: la app vuelve a pedir la edad al abrir. "Sin motivo" se guarda vacío. En Preferencias, la edad se muestra como "Mayor de edad" y, al cambiarla, se vuelve a pedir, se valida igual y se confirma la marca sin guardar el número. La copia de rescate que se ofrece si la migración falla exporta la base tal como quedó, sin migrar (REQ-F9-06).

#### TST-F9-067 · feliz
Dado una persona que aceptó el aviso
Cuando escribe 47 como edad
Entonces el perfil guarda la marca de mayor de edad
Y ninguna tabla ni el archivo exportado tienen la edad ni el número 47
Y confirmar la edad sobre un perfil que todavía tuviera el número lo saca

#### TST-F9-068 · negativo
Dado una persona en el inicio o en Preferencias
Cuando escribe 17, 0, 101, 25,5 o deja la edad vacía
Entonces ve "La edad va de 18 a 100 años." o la pantalla de solo para mayores, como en REQ-F1-02
Y no se guarda nada, y en Preferencias la marca sigue igual
Y Preferencias muestra "Mayor de edad" y nunca un número

#### TST-F9-069 · feliz
Dado la pantalla de pausas
Cuando la persona elige sin motivo, viaje, lesión, enfermedad u otro y declara la pausa
Entonces se guarda solo el código de esa opción y la lista la muestra en palabras
Y no hay un campo para escribir el motivo
Y la capa de datos rechaza un motivo que no es una de las opciones, sin guardar la pausa

#### TST-F9-070 · feliz
Dado una base de la versión anterior con un perfil con 34 años y pausas con los motivos "Gripe", "" y "viaje"
Cuando la app se actualiza
Entonces el perfil tiene la marca de mayor de edad y no tiene la edad
Y las pausas tienen "otro", "" y "viaje", sin el texto "Gripe"
Y las demás tablas y campos quedan iguales, y aplicar la migración otra vez no cambia nada

#### TST-F9-071 · negativo
Dado una base de la versión anterior con una edad de 17, 101, 25,5, sin número o que no es un número
Cuando la app se actualiza
Entonces el perfil queda sin la marca y sin la edad, y el inicio vuelve a pedir la edad con los demás datos intactos
Y si la actualización falla a mitad, la base queda en la versión anterior, intacta, con la copia de rescate disponible

#### TST-F9-072 · feliz
Dado un respaldo de la versión 1 o 2 (con la edad y un motivo escrito a mano) y uno de la versión actual (con la marca y un código)
Cuando la persona los importa
Entonces el viejo entra con la marca, sin la edad, y con el motivo "otro", sin el texto
Y el nuevo entra con sus mismos datos

#### TST-F9-073 · negativo
Dado un respaldo de la versión actual con la edad en el perfil, sin la marca, con la marca en falso, o con un motivo de pausa que no es una de las opciones (también "Viaje" con mayúscula)
Cuando la persona lo importa
Entonces se rechaza el archivo entero y sus datos no cambian
Y el mensaje dice qué dato ("Tu edad", "La marca de mayor de edad de tu perfil", "El motivo de una pausa") y el código para soporte, sin el valor del archivo
Y un respaldo de la versión 2 con una edad fuera de 18 a 100 se sigue rechazando por la edad

#### TST-F9-074 · feliz
Dado datos con perfil y pausas, también los que vienen de un respaldo viejo
Cuando la persona exporta
Entonces el archivo es de la versión 3, el perfil trae la marca y no la edad, y cada motivo es uno de los códigos
Y ese archivo se vuelve a importar con los mismos datos

## Baterías de la Fase 2

| Batería | Aplica | Dónde |
|---|---|---|
| Datos | Sí | Cierre a mitad del import: TST-F9-006. Dos pestañas: TST-F9-015. Actualización y migración: REQ-F9-06; migración 3 (D146): TST-F9-070, TST-F9-071. Almacenamiento borrado: REQ-F9-04, 05. Sin conexión: TST-F9-017. |
| Tiempo | Sí | 30 y 7 días: REQ-F9-05. |
| Reglas | Sí | Archivo inválido o con valores fuera de rango: TST-F9-004 y casos de uso indebido. |
| Seguridad física | No | F9 no cambia reglas de entrenamiento; los datos de salud se protegen (P2). |
| UI | Sí, en parte | Exportar en 3 toques: TST-F9-001. Confirmaciones con teclado y lector, por la DoD. |
| Rendimiento | Sí | Exportar 1 año en menos de 3 s. |

## Checklist

- [x] Cada REQ tiene al menos un TST feliz y uno negativo.
- [x] Medible: toques, segundos, días, 0 registros, 0 pedidos de red.
- [x] Sin tecnologías nombradas.
- [x] Sin contradicciones con el alcance 0.5.0.
