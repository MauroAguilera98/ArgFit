# Estado del proyecto
Reemplaza a `handoff.md` y `pasos-al-volver.md` de Infiltown. §0 y §1 se leen al arrancar cada chat; el resto es historial (grep).

## 0. Fase actual
Fase 3 (diseño): cierre en curso. Lotes 1 y 2 mergeados (PR #7 y #8). Dos verificadores críticos encontraron fallas de lógica; están corregidas en D1 0.2.0, D2 0.2.0, D3 0.3.0, F4-plan 0.4.0, F5-registro 0.1.0 y F8-misiones 0.2.0. Esperan a Mauro D24 (referencia del tope semanal), D25 (progresión sin kg), D26 (misión semanal y tope diario) y D27 (importar con valores fuera de rango). Después: segunda pasada de verificación y cierre.

## 1. Lo último
- 2026-12-02: revisión crítica de la Fase 3 (dos verificadores): fallas corregidas; D24 a D27 abiertas con opciones a/b en D2 y D3.
- 2026-12-02: Fase 3, lote 2: `specs/diseno/F4-plan.md` (plantillas por huecos, verificadas en 184.320 combinaciones) y `F8-misiones.md`. D22 respondida: los obligatorios van completos con 3 series aunque pasen los minutos (F4 0.5.0). D23 respondida: b) bloque de 8 minutos tras la sesión más corta (F4 0.4.0).
- 2026-12-02: nivel de experiencia elegido por cada persona (PAR-59, alcance 0.9.0). Pendiente D20: carga inicial sugerida según nivel o marcas.
- 2026-12-02: D21 (enmienda de la Fase 2): de 1 a 6 días por semana con tipos de rutina (cuerpo completo, torso/piernas, push/pull/piernas; PAR-58). Alcance 0.8.0, F1 0.2.0, F4 0.2.0.
- 2026-12-02: Fase 3, lote 1: `specs/diseno/D1-arquitectura.md`, `D2-datos.md` y `D3-motor-reglas.md`. Stack confirmado sin cambios. D19 respondida: a) recalcular siempre (PAR-11, REQ-F5-08, REQ-F7-04 y D3 enmendados).
- 2026-12-02: Fase 2 cerrada (PR #5).
- 2026-12-02: Fase 2 aprobada: lote 3 (F7 a F11) con D17 y D18. Sigue la Fase 3: stack, datos, motor de reglas y plantillas concretas por día.
- 2026-12-02: Fase 2, lote 2 (F2 a F5) aprobado, en el PR #4. Sigue el lote 3: F7 a F11 (personaje, misiones, mis datos, evolución y logros).
- 2026-12-02: Fase 2, lote 1 (F1 y F6) aprobado con D11 a D13. Sigue el lote 2: F2 a F5 (biblioteca con la lista de ejercicios para que Mauro la apruebe, evaluación, plan y registro).
- 2026-12-02: Fase 1 aprobada. Sigue la Fase 2: requisitos por feature, de F1 a F11.
- 2026-12-02: alcance 0.3.0: la app es para todo público; cada persona declara lugar, días y zonas sensibles, y las reglas se adaptan.
- 2026-12-02: alcance 0.2.0 con D1 a D6 respondidas (lesión lumbar, gimnasio, rutina plantilla o propia).
- 2026-12-01: borrador del alcance con 47 PAR y 11 features; preguntas D1 a D6 en su §5.
- 2026-12-01: investigación de mercado hecha (https://claude.ai/artifact/JR1L3DD4XPdXHavJGD4Mf9). Configuración de Claude Code adaptada de Infiltown (CLAUDE.md, agentes, skills, reglas, hooks, juez y control de specs en Node).

## 2. Lo que tiene que hacer Mauro
- Dar el OK (o correcciones) a la configuración.
- Dar el OK al lote 1 de la Fase 3 (stack confirmado sin cambios).

## 3. Historial
(vacío)
