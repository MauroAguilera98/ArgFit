# ADR 0001 · Local primero, sin backend en el MVP

Estado: aceptada · Fuente: DES-D1-01, principio P2

## Contexto
ArgFit guarda datos de salud: zonas sensibles, dolor reportado, medidas y respuestas de aptitud. El MVP es para un grupo de prueba chico y lo mantiene una sola persona. Un backend sumaría costo, superficie de ataque y obligaciones legales sobre esos datos.

## Decisión
Todos los datos viven en el dispositivo, en IndexedDB con Dexie 4. No hay servidor de datos, analytics ni servicios de IA. Cloudflare solo sirve los archivos estáticos de la app. Para no depender de un solo navegador, la persona puede exportar e importar todo en un JSON abierto.

## Alternativas descartadas
- **Backend con cuenta desde el día uno:** resuelve multi-dispositivo, pero obliga a custodiar datos de salud.
- **`localStorage`:** sin transacciones ni índices y con unos 5 MB de tope.

## Consecuencias
- Privacidad fuerte por construcción y costo de operación casi nulo.
- Sin sincronización entre dispositivos: el respaldo es responsabilidad de la persona, y la app le recuerda exportar y pide almacenamiento persistente (`navigator.storage.persist()`).
- Cuando llegue la suscripción (F12), el servidor recibe solo cuenta, correo y estado del plan; nunca entrenamientos ni datos de salud.
