---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "e2e/**/*.ts"
---

# Código TypeScript de la app

- **Encabezado:** línea 1 `// REQ-… · TST-… · TASK-…` (y `DES-…` si aplica), con lo que cubre el archivo. Un hook lo controla al guardar.
- **Reglas puras:** XP, niveles, atributos, progresión de carga, topes y contraindicaciones son funciones puras, sin React ni IndexedDB, con sus tests. La UI muestra y pide; no calcula reglas.
- **Seguridad física:** ninguna recomendación supera el tope de su PAR; un reporte de dolor o una lesión declarada siempre gana sobre la progresión. Los textos no diagnostican ni prescriben (principio del alcance).
- **Datos:** todo lo personal o de salud queda en el dispositivo salvo consentimiento explícito. Nada de datos personales en `console`, URLs, mensajes de error ni analytics. Toda escritura que registra una sesión o da XP es idempotente (id generado antes de guardar). El esquema de IndexedDB tiene versión y una migración por versión.
- **Tipos y esquemas únicos:** los tests arman datos desde los tipos y fábricas del dominio; no se copian campos a mano (skill `evidencia-tst` §3).
- **Dónde van los tests:** Vitest junto al módulo (`<Modulo>.test.ts(x)`); e2e en `e2e/<F>/<tema>.spec.ts`. Cada `it(`/`test(` empieza con su TST.
- **Asserts:** invariantes y el borde rechazado; no snapshots enteros ni textos literales.
- **Formato y tipos:** Biome sin errores; `strict` de TypeScript; nada de `any`, `@ts-ignore` ni `!` sin un comentario que diga por qué.
- **Sin restos:** nada de `console.log` ni `debugger` en `src/`.
- **Accesible y móvil primero:** probado a 360 px de ancho, objetivos táctiles ≥ 44 px, contraste AA, usable con lector de pantalla.
- **Una TASK no cambia `specs/` ni `.claude/`:** si el código obliga a cambiar algo, primero la spec (regla SDD 1) y eso lo decide el orquestador.
