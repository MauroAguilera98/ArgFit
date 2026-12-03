---
version: 0.1.1
---

# D4 · Diseño visual e ilustraciones (diseño)

Estado: **aprobado por Mauro (2026-12-03, plan con D52 a D58: todas a).** Deriva de `specs/01-alcance.md` 0.16.0 (P6, PAR-63 a PAR-65, PAR-72), REQ-F1-10, REQ-F1-13, REQ-F2-10, REQ-F3-01, REQ-F3-02, REQ-F7-11 y REQ-F7-13. Plan: https://claude.ai/artifact/RmVeSm9WsHDQ7rSM3g778v. Sin librerías nuevas: CSS propio y SVG propio (DES-D1-01).

Changelog: 0.1.1 (2026-12-03) DES-D4-04: borrar todo ya limpia `localStorage`. 0.1.0 (2026-12-03) primer borrador, con el plan aprobado.

## DES-D4-01 · Tokens de color y tema

Cubre: REQ-F1-10, REQ-F1-13

- Una sola hoja `src/ui/tema.css`, importada en `main.tsx`. Los colores son variables CSS en `:root` (paleta Fragua, D53): grafito con naranja brasa.
- Tema: claro por defecto, oscuro con `@media (prefers-color-scheme: dark)`. `html[data-tema="claro"]` y `html[data-tema="oscuro"]` fuerzan uno (DES-D4-04).
- Tipografía del sistema (D54): `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, base 16 px, cifras tabulares (`font-variant-numeric: tabular-nums`) en campos y números.
- Pares de contraste que se controlan con un test que lee la hoja (AA, PAR-64): texto y texto suave sobre fondo y superficie (≥ 4,5:1), texto sobre acento (≥ 4,5:1), acento sobre fondo y superficie (≥ 4,5:1, se usa en links), borde de campos sobre superficie (≥ 3:1), peligro, cuidado y bien sobre superficie (≥ 4,5:1). En los dos temas.

| Token | Claro | Oscuro |
|---|---|---|
| `--fondo` | #f6f5f2 | #15171c |
| `--superficie` | #ffffff | #1f232b |
| `--superficie-2` | #efede8 | #2a2f39 |
| `--borde` | #8a857b | #6b7280 |
| `--texto` | #1b1d22 | #eef0f3 |
| `--texto-suave` | #555b66 | #aab1bd |
| `--acento` | #a8410a | #ff8a3d |
| `--sobre-acento` | #ffffff | #1a1206 |
| `--peligro` | #b42318 | #ff8080 |
| `--cuidado` | #8a5a00 | #fbbf24 |
| `--bien` | #1f7a3d | #4ade80 |

## DES-D4-02 · Estilos base y componentes

Cubre: REQ-F1-10

- La hoja da estilo a los elementos que las pantallas ya usan (títulos, párrafos, links, botones, campos, `select`, radios y casillas con `accent-color`, `fieldset`, `details`, `dl`, `progress`, tablas), así el cambio llega a las 37 pantallas sin tocar su lógica.
- Clases para lo que el HTML no dice solo: `.primario` (botón principal de cada pantalla), `.peligro` (borrar), `.tarjeta`, `.chip`, `.aviso` (con `[role="alert"]` y `[role="status"]` como variantes de cuidado e información).
- Lo que no cambia: objetivos de 44 px (`estilos.ts`, PAR-65), una columna desde 360 px (PAR-63), foco visible de 3 px con el acento, los avisos de dolor y de carga alta con texto y no solo color.
- Movimiento: transiciones de 150 ms o menos; `@media (prefers-reduced-motion: reduce)` las apaga.

## DES-D4-03 · Encabezado y navegación

Cubre: REQ-F1-10

- Encabezado fijo arriba con el emblema (DES-D4-05) y el nombre ArgFit.
- Navegación inferior fija con 4 pestañas de 44 px o más: Plan (`/`), Biblioteca, Personaje y Mis datos, cada una con ícono SVG y texto, y `aria-current="page"` en la activa. Evolución, Logros, Semana y pausas, y Términos y privacidad siguen como links en el pie de la página.
- El contenido deja abajo el alto de la barra más el área segura del celular (`env(safe-area-inset-bottom)`), así nada queda tapado.

## DES-D4-04 · Selector de tema

Cubre: REQ-F1-13

- `src/ui/tema.ts`: `leerTema()` devuelve `"auto" | "claro" | "oscuro"` desde `localStorage["argfit.tema"]`; cualquier otro valor, o un error al leer, da `"auto"` (TST-F1-034). `guardarTema(t)` lo escribe y `aplicarTema(t)` pone o saca `data-tema` en `<html>` y ajusta `<meta name="theme-color">`.
- `main.tsx` aplica el tema guardado antes de montar React. La CSP no permite scripts en línea, así que no hay script en `index.html`.
- No usa IndexedDB ni cambia el esquema de D2. No entra en la exportación ni en la importación: no es un dato personal (REQ-F1-13). Borrar todo (REQ-F9-03) ya vacía `localStorage` entero (DES-D2-04), así que también lo borra.
- El selector vive en "Mis datos" como grupo de 3 radios (Automático, Claro, Oscuro).

## DES-D4-05 · Emblema, ícono y manifiesto

Cubre: REQ-F1-10

- Emblema propio en SVG (escudo con una pesa), en `src/ui/Emblema.tsx` y como `icon.svg` del manifiesto (reemplaza el ícono provisorio "AF").
- `theme_color` y `background_color` del manifiesto = `--fondo` del tema oscuro; `<meta name="theme-color">` en `index.html` con una versión por esquema (`media="(prefers-color-scheme: …)"`).

## DES-D4-06 · Figuras ilustradas

Cubre: REQ-F2-10, REQ-F3-01, REQ-F3-02, REQ-F7-13

- Una figura humana neutra, vista de costado, de trazo grueso y redondeado, en `src/ui/figura/`. Un esqueleto de 2D con cadera, tronco, cabeza, y brazo y pierna de cada lado (el lado lejano en un tono más suave). Cada segmento tiene un largo fijo y un ángulo absoluto en grados.
- Una pose = posición de la cadera + ángulos de los segmentos. Por defecto la figura se apoya en el piso (el punto más bajo toca la línea del piso).
- Equipo como piezas simples dibujadas en la misma escala: barra con discos, mancuerna, banco, barra de dominadas, banda, pared y colchoneta. Cada pieza se ancla a una articulación (manos, espalda alta) o al piso.
- Ilustración de un ejercicio = pose de inicio + pose final + equipo, en `src/catalogo/ilustraciones.ts`, por código `EJ-NNN`. Es una carpeta de datos del bundle, en un chunk que carga la ficha (no cuenta para PAR-62) y que el service worker guarda con el resto (REQ-F2-08).
- Movimiento (D56): las dos poses se alternan con un fundido de 1,2 s por posición. Con `prefers-reduced-motion: reduce` se ven quietas, una al lado de la otra, con su rótulo "Inicio" y "Final".
- Accesible: `role="img"` y `aria-label` "<nombre>: posición de inicio y posición final". Colores desde los tokens: la figura con `--texto`, el lado lejano con `--texto-suave`, el equipo con `--acento`.
- Peso (PAR-72): un test suma el tamaño de `ilustraciones.ts` y del motor y falla si pasa 600 KB.
- Seguridad física: la ilustración muestra lo mismo que los pasos de la ficha; ninguna pose muestra un error común de la ficha. Las etiquetas de carga alta siguen al lado. Entran en la revisión profesional de PAR-45.
- Las guías de los tests (REQ-F3-01, REQ-F3-02) usan el mismo motor, con la marca de cada puntaje como una línea de referencia.
- El personaje (REQ-F7-13) usa la misma figura con equipo por tramo.
