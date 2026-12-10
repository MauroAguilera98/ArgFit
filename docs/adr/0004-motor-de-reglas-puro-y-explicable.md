# ADR 0004 · Motor de reglas puro, entero y explicable

Estado: aceptada · Fuente: DES-D1-02, D3 (reglas comunes), principio P5

## Contexto
Las reglas de progresión de carga afectan la seguridad física de la persona, y la XP y los atributos tienen que ser creíbles. Un número que no se puede explicar o que cambia según el orden de carga rompe la confianza.

## Decisión
- `domain/` es código puro: sin React, sin Dexie y sin `Date.now()`. La hora entra como argumento.
- Toda función que produce un número visible devuelve `{ valor, regla, datos }`, así la pantalla explica de dónde sale.
- Aritmética entera: cargas en centésimas de kg y porcentajes en milésimas. Un tope se compara como `nueva × 1000 ≤ base × (1000 + tope)`, sin errores de coma flotante.
- Orden fijo de sesiones y series, para que nada dependa del orden de carga.
- Hora efectiva `máx(ahora, meta.maxAhora)`: atrasar el reloj no reabre semanas ni baja nada.

## Consecuencias
- Se prueba con tests de propiedades (`fast-check`): por ejemplo, que ninguna sugerencia supera los topes en ningún historial generado.
- La regla de dependencias de `domain/` la controla `src/app/dependencias.test.ts`.
