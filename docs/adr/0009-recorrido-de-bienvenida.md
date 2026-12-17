# ADR 0009 · Recorrido de bienvenida que señala la pantalla real, hecho a mano

Estado: aceptada · Fuente: decisión de Mauro (2026-12-16, "Señalar en la pantalla"), ADR 0006 · Specs: REQ-F1-23, DES-F1-11, TASK-F1-17, TASK-F1-19

## Contexto
Quien abre ArgFit por primera vez termina el inicio y llega al Plan sin que nada le explique la barra de la semana, cómo se empieza y se anota una sesión, las pestañas ni que sus datos viven solo en el dispositivo. Había tres formatos: señalar en la pantalla real, una ventana con tarjetas o una librería de tours.

## Decisión
- Un recorrido de 6 pasos que señala con un hueco y una burbuja elementos reales de la app: bienvenida, barra de la semana, "Empezar sesión", Biblioteca, Evolución y Mi perfil, y Ajustes.
- Hecho a mano, sin dependencias nuevas (ADR 0006): reutiliza el foco atrapado de `Ventana` (DES-D4-23) y no se cierra con Escape ni tocando afuera.
- Aparece una vez, al tener el primer plan, y no si ya hay sesiones guardadas. Cada paso tiene "Saltear"; se vuelve a ver desde Ajustes. Un paso cuyo elemento no está en la pantalla se saltea.
- La marca de "visto" vive en `localStorage`, como `personajeVisto` (D85): no es un dato personal, no entra al esquema de D2 ni a la exportación, y "Borrar todo" la limpia. Si el almacenamiento no se puede usar, no se muestra solo.

## Consecuencias
- Se aprende mirando la app real, sin sumar peso al JavaScript inicial: el recorrido viaja con la pantalla del plan.
- Cada paso depende de que su elemento exista: un e2e de Playwright (`e2e/recorrido.spec.ts`) comprueba en el teléfono y en la compu que cada hueco coincide con su elemento visible, así un cambio de pantalla que lo rompa falla en la CI.
- Los demás e2e arrancan con la marca de visto (`storageState` de `playwright.config.mjs`).
- Importar un respaldo con sesiones en un dispositivo nuevo no vuelve a mostrar el recorrido.

## Actualización (2026-12-17, TASK-F1-19)
Pedido de Mauro: el recorrido no explicaba cómo armar una rutina ni mostraba botones como el libro de la Biblioteca. Pasa a 8 pasos: suma "Mis rutinas", el botón de crear rutina (con los pasos para armarla) y el libro de la guía, y cambia la pestaña Biblioteca por el libro. Esos pasos abren su pantalla, así que el recorrido abierto vive fuera de las rutas, en un pedazo propio que se baja la primera vez que se abre; el JavaScript inicial sigue sin cargar sus textos.
