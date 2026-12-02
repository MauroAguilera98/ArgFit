---
version: 0.1.0
---

# F2 · Biblioteca de ejercicios (diseño)

Estado: **borrador, espera la revisión y el OK de Mauro.** Deriva de `specs/requisitos/F2-biblioteca.md` 0.3.1 (lista de 162 ejercicios aprobada en D14), PAR-31, PAR-34 y PAR-43. La biblioteca es datos del bundle (D1, `src/catalogo/`); lo que edita la persona va en D2 (`ajustesEjercicio`, `ejerciciosPropios`). Lote 3 de la Fase 3.

Changelog: 0.1.0 (2026-12-02) primer borrador.

## DES-F2-01 · La biblioteca como datos tipados

Cubre: REQ-F2-01, REQ-F2-08, REQ-F2-09

- `src/catalogo/biblioteca.ts` exporta un arreglo de `Ejercicio` (tipo en `domain/tipos.ts`): `id` (`EJ-NNN`), `nombre`, `tipo`, `patron` o `zona`, `musculos`, `equipo`, `lugar`, `nivel`, `cargaAltaPara` (lista de zonas, vacía = "ninguna"), `paso` (kg, o `"reps"` / `"segundos"`), `cargaMinima` (D2), `alternativas` (por zona, ids), `pasos` (1 a 5 textos), `errores` (0 a 3), `cuandoParar`. Va en su propio chunk (≈ 60 KB) y en el precache del service worker (DES-D1-04), así está completa sin conexión desde la instalación.
- **Test de la ficha:** recorre los 162 y falla si falta un campo, si `pasos` tiene más de 5, si `errores` más de 3, si `cuandoParar` no menciona dolor de 4 o más o punzante, o si un id de `alternativas` no existe.
- **Ids que no se reutilizan:** `src/catalogo/retirados.ts` lista los ids retirados con su último nombre. Un test falla si un id de la biblioteca está en retirados, si hay ids repetidos, o si un id que estuvo en la versión anterior (`src/catalogo/ids-historicos.json`, que solo crece) desaparece sin pasar a retirados.
- `nombreDe(id)` busca en la biblioteca, después en retirados y después en `ejerciciosPropios`; los registros guardan solo `ejercicioId`, así un renombre se ve en todo el historial y la carga, las reps y la XP no cambian.
- Los ejercicios propios usan ids `P-<uuid>`, que nunca chocan con `EJ-`.

## DES-F2-02 · Filtros por lugar, equipo y zonas, y alternativas

Cubre: REQ-F2-02, REQ-F2-03, REQ-F2-05

- `disponible(ejercicio, perfil)` (pura): el lugar coincide (o es "gimnasio y casa") y, en casa, el equipo del ejercicio está entre el declarado; peso corporal siempre. Es el mismo filtro que usan el armador (DES-F4-01), las alternativas (DES-D3-04) y las recomendaciones (DES-F4-06).
- `alternativaPara(ejercicio, zonas, perfil, bloqueos)`: la primera de `alternativas[zona]` que esté disponible, sin carga alta para ninguna zona declarada y no bloqueada; si ninguna, la primera del mismo patrón que cumpla lo mismo, en el orden de la biblioteca.
- **Test de cobertura** (REQ-F2-03): para cada lugar, patrón y zona hay al menos 1 ejercicio disponible sin carga alta para esa zona; y para cada ejercicio con carga alta y cada combinación de zonas declaradas (2⁷ = 128), `alternativaPara` devuelve algo o el test lista el caso. Los casos sin alternativa se resuelven en la biblioteca antes de la Fase 5.
- En la lista y en la ficha, un ejercicio con carga alta para una zona declarada muestra una etiqueta con el nombre de la zona (texto, no solo color) y un botón "Ver alternativa" (1 toque).

## DES-F2-03 · Buscar y filtrar

Cubre: REQ-F2-04

- Al cargar el chunk se arma un índice en memoria: nombre normalizado (minúsculas, sin tildes con `normalize('NFD')` y sin diacríticos) y los valores de cada filtro.
- Búsqueda por subcadena sobre el nombre normalizado más filtros por tipo, patrón, músculo, equipo y zona, combinados con Y. Con 162 ejercicios es un recorrido lineal: muy por debajo de 200 ms. Lo mide un test de rendimiento con CPU ×4 más lenta en Playwright.

## DES-F2-04 · Paso del equipo y ejercicio propio

Cubre: REQ-F2-06, REQ-F2-07

- En la ficha, "Paso de tu equipo": stepper de 0,25 a 5 kg de a 0,25, y la carga mínima del equipo (D2). Se guarda en `ajustesEjercicio`; `pasoDe(id)` lee el ajuste y si no hay, la ficha. Las reglas de D3 solo usan `pasoDe`.
- Ejercicio propio: formulario con nombre (1 a 60 caracteres), tipo, patrón o zona, equipo, si va por reps o por segundos, paso y la pregunta "¿Carga mucho alguna de estas zonas?" con las zonas y "Ninguna", sin nada elegido; "Guardar" se habilita con una respuesta. Se guarda en `ejerciciosPropios` con `cargaAltaPara`; desde ese momento `cargaAltaPara` lo trata igual que a uno de la biblioteca (modo estricto, DES-D3-05).

## Checklist

- [x] Cada DES tiene su línea "Cubre".
- [ ] Revisión y OK de Mauro.
