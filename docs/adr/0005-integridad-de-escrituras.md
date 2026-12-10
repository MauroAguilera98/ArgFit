# ADR 0005 · Escrituras idempotentes, transaccionales y entre pestañas

Estado: aceptada · Fuente: DES-D2-02, DES-D2-03, DES-D2-05, principio P3

## Contexto
En el gimnasio se toca dos veces un botón, se cierra la app a mitad de guardar o quedan dos pestañas abiertas. Ninguna serie se puede perder ni duplicar.

## Decisión
- **Ids deterministas:** el id de una serie (`sesionId:posición:ejercicioId:número`) existe antes de confirmar, y se escribe con `put`. Cinco toques escriben la misma fila.
- **Una serie, una transacción:** la serie, el bloqueo por dolor que cause y los puntajes del día se escriben juntos o no se escribe nada, a través de un único `escribir(tablas, fn)` de `data/`.
- **Dos pestañas:** la que registra toma un candado con Web Locks; las demás muestran la sesión en solo lectura. Una pestaña congelada que vuelve después de un cambio de generación no puede escribir.
- **Migraciones puras:** `migrarAeN(datos)` sin Dexie, encadenadas dentro de la transacción `versionchange`. Cada versión trae un fixture con un año de datos y un test que lo migra sin pérdidas.

## Consecuencias
- Integridad probada con tests de doble toque, dos pestañas (e2e con dos contextos) y migraciones forzadas a fallar a la mitad.
- Todas las escrituras pasan por un solo punto, lo que simplifica auditar cambios de esquema.
