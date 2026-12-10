# ADR 0006 · Presupuesto de peso de 200 KB y dependencias mínimas

Estado: aceptada · Fuente: DES-D1-01, DES-D1-06, PAR-62

## Contexto
La app se abre en el celular, muchas veces con mala señal y en equipos de gama media. Cada librería suma kilobytes y mantenimiento.

## Decisión
- El JavaScript inicial no puede pasar 200 KB con gzip. `scripts/peso-bundle.mjs` lo mide en la CI y falla si se pasa.
- Carga dividida por pantalla con `React.lazy`: el inicio trae solo el Plan y lo que el Plan necesita del catálogo.
- Cinco dependencias de producción: `react`, `react-dom`, `wouter`, `dexie` y `dexie-react-hooks`. Fechas, gráficos SVG y validación son funciones propias.

## Alternativas descartadas
- React Router (unas 10 veces más pesado que `wouter`), date-fns, Recharts y zod.
- Preact: más liviano, pero menos probado con las librerías de PWA y de tests. Se reevalúa si el presupuesto no entra.

## Consecuencias
- El presupuesto es un límite verificado, no una aspiración: bajó de 181 a 156 KB cuando se diferieron pantallas.
- Más código propio para mantener, compensado con tests.
