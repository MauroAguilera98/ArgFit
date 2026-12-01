---
version: 0.1.0
---

# ArgFit · Alcance y reglas del juego (Fase 1)

Estado: **borrador, en revisión hasta el OK de Mauro.** Los valores de PAR, los principios y el alcance los decide Mauro; acá van como propuesta. Lo que depende de las 3 preguntas de la Fase 1 está marcado `[SUPUESTO]`.

## 1. Contexto

| Tema | Definición |
|---|---|
| Para quién | Mauro, como único usuario del MVP. Más adelante, otras personas que entrenan solas sin entrenador `[SUPUESTO: no hay usuarios externos hasta después del MVP]`. |
| Qué es | Una app para entrenar fuerza, movilidad y postura donde tu personaje sube de nivel con tus registros y medidas reales. |
| Plataforma | Web app instalable (PWA), pensada para el celular durante el entrenamiento; también se usa en escritorio. Funciona sin conexión. |
| Objetivo del MVP | Que Mauro entrene al menos 3 veces por semana durante 8 semanas seguidas usando solo la app, y que vea mejorar sus medidas de fuerza, movilidad y postura. |
| Equipo | Mauro decide; Claude especifica e implementa. Una persona, plan Pro. |
| Dónde entrena | `[SUPUESTO: gimnasio completo, 3 a 4 días por semana, 45 a 60 minutos por sesión]` |
| Contexto de postura | `[SUPUESTO: trabaja sentado muchas horas y hoy no tiene lesiones declaradas]` |
| Quién arma la rutina | `[SUPUESTO: Mauro elige una rutina plantilla y la app ajusta cargas y suma movilidad y postura según el test (pregunta 1, opción b)]` |
| Negocio | Sin precios, pagos ni publicidad en el MVP. |
| Referencia | Investigación de mercado: https://claude.ai/artifact/JR1L3DD4XPdXHavJGD4Mf9. Se toman ideas del género, sin copiar nombres, textos, arte ni interfaz de otras apps. |

## 2. Principios

Todo requisito, diseño y test se valida contra estos principios. Si dos chocan, gana el de número menor.

| ID | Principio | Cómo se mide |
|---|---|---|
| P1 | **Seguridad física primero.** La app no diagnostica ni trata. La progresión de carga tiene topes numéricos (PAR-30 a PAR-38). El dolor o una lesión declarada siempre ganan sobre la progresión. La app avisa con claridad que no reemplaza a un profesional. | 0 sugerencias de carga por encima de los topes en los tests de reglas. Aviso aceptado antes del primer uso. Dolor ≥ PAR-34 corta el ejercicio en el 100 % de los casos. |
| P2 | **Privacidad.** Los datos personales y de salud quedan en el dispositivo. No sale nada sin consentimiento explícito. Exportar y borrar todo se puede en cualquier momento. | 0 pedidos de red con datos del usuario en el MVP. Exportar completo en ≤ 3 toques. Borrar todo deja 0 registros. |
| P3 | **Integridad de datos.** Ninguna sesión, medida o XP se pierde ni se duplica: sin conexión, al cerrar a mitad de guardar, al actualizar la app o al migrar datos. | 0 pérdidas y 0 duplicados en los tests de cierre a mitad, doble tap, dos pestañas y migración. Una serie queda guardada ≤ 1 s después de confirmarla. |
| P4 | **Motivar sin castigar.** Faltar nunca te quita nivel, XP ni rangos. Nada de progreso pago, urgencia falsa ni patrones oscuros. El descanso planificado cuenta como cumplido. | 0 reglas que resten XP, nivel o rango por inactividad. 0 temporizadores de urgencia o mensajes de culpa. |
| P5 | **Progreso honesto.** Atributos y niveles salen de registros y medidas reales, con reglas deterministas: los mismos datos dan siempre el mismo resultado, y cada número explica de dónde sale. | Recalcular desde cero da el mismo XP, nivel y atributos. Cada atributo muestra su fórmula y sus datos fuente. |
| P6 | **Móvil primero y accesible.** | Ver presupuestos en PAR-60 a PAR-67. |

### Definition of Done global

Una feature está terminada cuando:
1. Cada REQ tiene al menos un TST feliz y uno negativo, y pasan en la CI.
2. Pasa las baterías de la Fase 2 que le aplican (datos, tiempo, reglas, seguridad física, UI, rendimiento), o la spec justifica por qué no aplican.
3. Funciona sin conexión y en una pantalla de 360 px, con teclado y lector de pantalla.
4. Cumple los presupuestos de P6.
5. `npm run specs` y `npm run specs:matriz` no muestran huecos para esa feature.
6. Si es código crítico, tiene la revisión de dos verificadores críticos y el OK de Mauro.
7. Mauro la probó en su celular.

## 3. Reglas del juego

### 3.1 Cómo encaja todo

- **Nivel general**: sale de la XP total, que se gana entrenando, haciendo movilidad y cumpliendo misiones. Mide **constancia**. Nunca baja.
- **Atributos** (Fuerza, Movilidad, Postura, Resistencia, Disciplina): cada uno es un puntaje de 0 a 100 que sale de medidas reales. Miden **cómo está tu cuerpo**. Cada atributo tiene un rango de E a S.
- **Misiones y racha semanal**: dan una razón para abrir la app hoy y suman XP y Disciplina.
- No hay monedas, equipo ni tienda: todo lo que se muestra tiene un uso y se explica.

### 3.2 XP y niveles

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-01 | XP por sesión de fuerza completada | 100 | XP | Es la acción principal; vale lo mismo larga o corta para no premiar el sobreentrenamiento. |
| PAR-02 | XP por sesión de fuerza incompleta | 100 × series hechas ÷ series planificadas, redondeado hacia abajo | XP | Cortar a la mitad (por dolor, tiempo o cansancio) suma lo hecho, sin castigo. |
| PAR-03 | XP por sesión de movilidad o postura completada | 50 | XP | Sesiones más cortas (8 a 20 min), pero igual de importantes para el objetivo. |
| PAR-04 | XP por misión diaria cumplida | 20 | XP | Recompensa chica y frecuente. |
| PAR-05 | XP por misión semanal cumplida | 150 | XP | Premia la semana completa, no cada día. |
| PAR-06 | Tope de XP por día | 250 | XP | Entrenar dos veces el mismo día no da más: no incentiva el sobreentrenamiento. Cubre 1 fuerza + 1 movilidad + 3 misiones (210). |
| PAR-07 | Sesiones de fuerza que dan XP por día | 1 | sesión | Misma razón que PAR-06. Una segunda sesión se registra igual, sin XP. |
| PAR-08 | XP para pasar del nivel n al n+1 | 200 + 50 × (n − 1) | XP | Curva lineal suave: los primeros niveles llegan rápido y después cada nivel cuesta un poco más, sin muros. |
| PAR-09 | Nivel máximo | 100 | nivel | Con una semana tipo (PAR-10) se llega en unos 6 años: alcanza para que no se termine. |
| PAR-10 | Semana tipo de referencia | 3 fuerza + 2 movilidad + 70 % de misiones diarias + la semanal = 844 | XP por semana | Base para calibrar la curva. Con esa semana: nivel 10 a las 4,3 semanas, nivel 20 a las 14,6, nivel 50 a las 81. |
| PAR-11 | Pérdida de XP o nivel por faltar | 0 | XP | P4. Solo se resta XP si borrás un registro, y es exactamente la XP que ese registro había dado. |

Ejemplos (calculados con un script): nivel 2 pide 200 XP; nivel 5, 1.100 XP acumulados; nivel 10, 3.600; nivel 20, 12.350; nivel 50, 68.600; nivel 100, 262.350.

### 3.3 Atributos y rangos

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-20 | Escala de cada atributo | 0 a 100, entero | puntos | Una escala común para comparar y mostrar rangos. |
| PAR-21 | Rangos por puntaje | E 0–19 · D 20–39 · C 40–59 · B 60–74 · A 75–89 · S 90–100 | puntos | Los rangos altos son más angostos: cuestan más, como en la vida real. |
| PAR-22 | Rango que se muestra | El mejor alcanzado; nunca baja. El puntaje actual se muestra al lado. | — | P4 (no perder lo ganado) y P5 (el puntaje actual sigue siendo honesto). |
| PAR-23 | Fuerza | Promedio de los puntajes de los ejercicios base registrados. Puntaje de un ejercicio = 100 × mín(1, 1RM estimado ÷ peso corporal ÷ estándar del ejercicio). | puntos | Normalizar por ejercicio y por peso corporal evita rangos injustos entre ejercicios (la queja principal de las apps de rangos de fuerza). |
| PAR-24 | Fórmula del 1RM estimado | peso × (1 + reps ÷ 30) (Epley), solo con series de 1 a 10 reps | kg | Fórmula estándar; arriba de 10 reps es poco precisa. |
| PAR-25 | Estándares para puntaje 100 (× peso corporal) | Sentadilla 2,0 · Peso muerto 2,5 · Press banca 1,5 · Press militar 1,0 · Remo 1,5 · Dominada (peso corporal + lastre) 1,5 | × peso corporal | `[SUPUESTO: estándares de levantador avanzado; Mauro los confirma]`. Ejemplo: sentadilla 80 kg × 8 reps con 75 kg de peso corporal → 1RM 101,3 kg → 68 puntos (B). |
| PAR-26 | Movilidad | 5 zonas (hombros, columna torácica, cadera, isquiotibiales, tobillos), autoevaluadas con foto guía de 0 a 4 por lado. Zona = el lado peor. Atributo = 100 × suma ÷ 20. | puntos | Usar el lado peor marca la asimetría como lo que hay que mejorar. Ejemplo: 2, 3, 1, 2, 3 → 55 (C). |
| PAR-27 | Postura | Chequeo de 4 ítems (test de pared para cabeza, hombros, zona lumbar y pelvis) de 0 a 3 cada uno. Atributo = 100 × suma ÷ 12. | puntos | Autoevaluación simple con foto guía, sin cámara en el MVP. |
| PAR-28 | Resistencia | Promedio de dos pruebas: flexiones seguidas con buena técnica (40 = 100 puntos) y plancha frontal (180 s = 100 puntos). | puntos | Medida real y repetible, en vez de inferirla del volumen (que ya cuenta en XP y Disciplina). |
| PAR-29 | Disciplina | 100 × (sesiones hechas + descansos planificados respetados) ÷ días planificados, en las últimas 4 semanas sin contar semanas de pausa. | puntos | Mide la constancia. Las semanas de pausa declarada (vacaciones, enfermedad) no cuentan. |
| PAR-39 | Frecuencia del re-test de movilidad, postura y resistencia | Cada 4 semanas se sugiere; nunca se obliga | semanas | La mejora tarda semanas en verse; re-testear más seguido mete ruido. |

### 3.4 Progresión de carga y seguridad física

Todo lo de esta sección es consejo de salud: **lo decide Mauro** y conviene validarlo con un profesional `[NECESITA ACLARACIÓN: ¿lo revisa un kinesiólogo o profesor antes de implementarlo?]`.

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-30 | Método de progresión | Doble progresión: cada ejercicio tiene un rango de reps (ej. 6 a 10). Cuando todas las series llegan al tope con 2 o más reps en reserva (RIR), sube la carga. | — | Simple, predecible y sin IA. |
| PAR-31 | Aumento de carga por paso | Tren inferior +2,5 kg · tren superior +1,25 kg (o el menor salto disponible del equipo) | kg | Saltos chicos y constantes. |
| PAR-32 | Tope de aumento por sesión | 5 % de la carga anterior por ejercicio | % | Que ningún salto sea brusco, aunque el redondeo del equipo empuje para arriba. Si el menor salto supera el 5 %, se suben reps en vez de carga. |
| PAR-33 | Tope de aumento por semana | 10 % por ejercicio | % | Límite duro, aunque la persona lo intente forzar a mano: la app avisa y pide confirmar. |
| PAR-34 | Dolor que corta un ejercicio | Dolor ≥ 4 de 10, o dolor punzante | escala 0–10 | Se registra en cada ejercicio. El ejercicio se corta, se sugiere una alternativa sin esa zona y no se suma carga en ese patrón por 2 sesiones. |
| PAR-35 | Dolor que bloquea un ejercicio | Dolor ≥ 7 de 10, o dolor ≥ 4 en 2 sesiones seguidas | escala 0–10 | El ejercicio queda bloqueado hasta que Mauro lo desbloquee, y la app sugiere consultar a un profesional. |
| PAR-36 | Bajada por mala sesión | −10 % si 2 sesiones seguidas no llegan al mínimo del rango de reps o terminan con 0 RIR | % | Fatiga acumulada: bajar un poco y volver a subir. |
| PAR-37 | Regresión después de una pausa (por patrón de movimiento) | 14–27 días: −10 % · 28–55 días: −20 % · 56 días o más: −30 % | días · % | `[SUPUESTO]` Volver más liviano después de un parón reduce el riesgo de lesión. |
| PAR-38 | Lesión declarada | Los ejercicios con contraindicación para esa zona no se proponen; si ya estaban en la rutina, se reemplazan. | — | La lesión gana sobre la progresión (P1). La lista de contraindicaciones la aprueba Mauro. |
| PAR-40 | Rangos válidos de entrada | Carga 0–500 kg (paso 0,25) · reps 1–100 · RIR 0–5 · peso corporal 30–250 kg · dolor 0–10 · plancha 0–600 s | — | Rechazar errores de tipeo (999 kg, 0 reps, negativos). Se elige kg o lb; internamente se guarda en kg. |

### 3.5 Misiones y racha

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-50 | Misiones diarias | 3 por día, salen del plan: ej. "completá la sesión de hoy", "10 min de movilidad de cadera", "chequeo de postura de 2 min". En día de descanso son livianas (caminar, respirar, estirar). | misiones | Una razón para abrir la app cada día, siempre alineada con el plan. |
| PAR-51 | Misión semanal | 1 por semana: cumplir la semana del plan (PAR-53) | misión | Premia la semana completa. |
| PAR-52 | Misión no cumplida | Vence sin consecuencia: no resta XP ni rachas | — | P4. |
| PAR-53 | Semana cumplida | ≥ 2/3 de las sesiones planificadas (redondeado para arriba: 2 de 3, 3 de 4) | sesiones | Deja margen para un imprevisto por semana. |
| PAR-54 | Racha | Semanas cumplidas seguidas. Una semana no cumplida la corta; una semana de pausa declarada la congela. No se compra ni se recupera pagando. | semanas | Racha semanal en vez de diaria: el descanso es parte del plan. |
| PAR-55 | Inicio del día y de la semana | Día: 04:00 hora local. Semana: lunes 04:00. | hora | Entrenar a las 00:30 cuenta para el día anterior. |
| PAR-56 | Pausas declaradas | Hasta 4 semanas seguidas por pausa, sin límite de pausas por año | semanas | Vacaciones o enfermedad no rompen la racha ni bajan Disciplina. |

### 3.6 Presupuestos de P6

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-60 | Primera carga | < 2 s en celular de gama media con 4G | s | Abrir la app en el gimnasio no puede ser un trámite. |
| PAR-61 | Carga ya instalada, sin conexión | < 1 s | s | Uso diario. |
| PAR-62 | JavaScript inicial | ≤ 200 KB comprimido | KB | Sostiene PAR-60. |
| PAR-63 | Ancho mínimo | 360 px sin scroll horizontal | px | Celulares chicos. |
| PAR-64 | Contraste | WCAG 2.2 AA (4,5:1 texto, 3:1 elementos grandes), en modo claro y oscuro | relación | Legible con transpiración y luz de gimnasio. |
| PAR-65 | Objetivos táctiles | ≥ 44 × 44 px | px | Usarla con las manos cansadas. |
| PAR-66 | Registrar una serie | ≤ 3 toques si repite la carga y las reps de la serie anterior | toques | Que registrar no corte el entrenamiento. |
| PAR-67 | Historial grande | Con 1 año de datos (≈ 200 sesiones, 5.000 series) el historial abre en < 1 s | s | Que la app no se ponga lenta con el uso. |

## 4. Features del MVP

En orden de prioridad. Cada una tendrá su archivo de requisitos en la Fase 2.

| ID | Feature | Qué incluye | Prioridad |
|---|---|---|---|
| F1 | Inicio y perfil | Aviso de salud aceptado, cuestionario de menos de 2 minutos (objetivo, experiencia, equipamiento, días y duración, trabajo sentado, lesiones), unidades kg o lb. | Must |
| F2 | Biblioteca de ejercicios | ~60 ejercicios con etiquetas (músculo, patrón, equipamiento, zona de movilidad, nivel), descripción breve y contraindicaciones por zona. Texto propio, sin videos en el MVP. | Must |
| F3 | Evaluación inicial y re-test | Test de movilidad (5 zonas por lado), chequeo de postura (4 ítems), resistencia (flexiones y plancha) y marcas de fuerza opcionales. Historial de cada test. | Must |
| F4 | Plan semanal | `[SUPUESTO: opción b]` Elegir una rutina plantilla (ej. Full Body 3 días, Upper/Lower 4 días). La app suma un calentamiento de movilidad y un cierre de postura según las zonas más débiles del test. | Must |
| F5 | Registro de sesión | Series con carga, reps, RIR y dolor, funciona sin conexión, guarda cada serie al confirmarla y se recupera si se cierra a mitad. | Must |
| F6 | Progresión y seguridad | Reglas de PAR-30 a PAR-40: próxima carga sugerida, topes, cortes por dolor, regresión después de una pausa, lesiones declaradas. | Must |
| F7 | Personaje: XP, nivel y atributos | Reglas de PAR-01 a PAR-29, pantalla de personaje con nivel, 5 atributos con rango y de dónde sale cada número. | Must |
| F8 | Misiones y racha | Reglas de PAR-50 a PAR-56, incluidas las pausas declaradas. | Should |
| F9 | Mis datos | Exportar todo a un archivo, importarlo y borrar todo. Aviso si el navegador puede borrar los datos y recordatorio de exportar. | Must |
| F10 | Evolución | Gráficos simples de cada atributo, carga por ejercicio y XP por semana. | Should |
| F11 | Logros | Insignias por hitos reales (primera sesión, 10 sesiones, primera semana cumplida, subir un rango). | Could |

La instalación como app y el uso sin conexión no son una feature aparte: los cubren P3, P6 y el diseño base de la Fase 3.

### Fuera de alcance del MVP

- Cámara: contador de reps y análisis de postura.
- Cuentas, servidor y sincronización entre dispositivos.
- Amigos, rankings, gremios, jefes, equipo, monedas o tienda.
- Recomendaciones con IA y generación automática de rutinas desde cero (salvo que Mauro elija la opción a de la pregunta 1).
- Integración con relojes o con Apple Health y Google Fit.
- Nutrición y calorías.
- Precios, pagos y publicidad.
- Notificaciones push.
- Videos propios de ejercicios.

## 5. Decisiones abiertas para Mauro

| # | Pregunta | Opciones | Propuesta |
|---|---|---|---|
| D1 | ¿Quién arma la rutina? | a) la app la genera · b) plantillas + ajuste · c) la carga Mauro | b |
| D2 | ¿Dónde y con qué entrenás? | a) gimnasio · b) casa con algo de equipo · c) peso corporal | a, 3 a 4 días de 45 a 60 min |
| D3 | ¿Molestias, lesiones y qué te preocupa de la postura? | Texto libre | Trabajo sentado, sin lesiones |
| D4 | ¿El rango de un atributo puede bajar si el puntaje actual baja? | a) nunca baja, se muestra el mejor (PAR-22) · b) baja con el puntaje actual | a |
| D5 | ¿Validás las reglas de seguridad (PAR-30 a PAR-38) con un profesional? | a) sí, antes de la Fase 5 · b) no, las tomo como propias | a |
| D6 | Estándares de fuerza (PAR-25) | a) los propuestos · b) más bajos, para que el rango S sea alcanzable antes | a |
