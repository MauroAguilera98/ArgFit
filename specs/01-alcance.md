---
version: 0.30.0
---

# ArgFit · Alcance y reglas del juego (Fase 1)

Estado: **aprobado por Mauro el 2026-12-02 (0.3.3).** Cualquier cambio pasa por versión y changelog.

Changelog: 0.30.0 (2026-12-07) D99: Mauro sube el tope de peso de las ilustraciones de 600 KB a 1,2 MB (PAR-72) para incluir en la app las de fuente abierta de los demás ejercicios de fuerza. 0.29.0 (2026-12-07) D77: Mauro aprueba medir la vuelta tras una pausa por ejercicio (PAR-37), un tope de 4 semanas de pausa cada 8 (PAR-56) y Resistencia provisoria con una sola prueba (PAR-28). 0.28.0 (2026-12-03) D69: Mauro aprueba calibrar el rango de Fuerza con percentiles (PAR-73 y PAR-74 nuevos; PAR-21 sigue para los demás atributos; PAR-49 sigue para las cargas iniciales). 0.27.0 (2026-12-03) D68: pedido de Mauro (pantalla Crear rutina): íconos en vez de "Subir, Bajar, Quitar", ejercicios elegidos en un recuadro aparte, partes del cuerpo en movilidad y postura y triángulo de atención (REQ-F4-06, 21, 22; TST-F4-064 a 069; TST-F4-061 reescrito por pedido de Mauro). 0.26.0 (2026-12-03) D67: Mauro pide que el ícono al agregar la app a la pantalla de inicio sea el escudo con la pesa, no una letra (DES-D4-05). 0.25.0 (2026-12-03) D66: Mauro, tras la prueba con amigos, pide un creador de rutinas más rápido (Mis rutinas, división o en blanco, grupos musculares por día, panel para añadir ejercicios y resumen fijo) y una Evolución que responda qué entrené, con qué constancia y qué grupos trabajé (REQ-F4-19 a 23, REQ-F10-07 a 10). 0.24.0 (2026-12-03) D65: prueba con amigos de Mauro: máquina multiuso como equipo de casa, "Aumento de peso" en vez de "Paso", el logo lleva al plan y el aviso de versión nueva flota abajo al centro con borde que brilla. 0.23.0 (2026-12-03) D64: Mauro manda un diseño de referencia: Biblioteca en grilla de tarjetas e ícono de búsqueda, y Mi perfil con cabecera de nivel, barras de atributos e insignias de logros (DES-D4-11, DES-D4-12). 0.22.0 (2026-12-03) D63: segundo brief de v0 (navegación sin duplicados): "Mi perfil" une personaje, logros y editar perfil; "Semana y pausas" pasa a ser parte del plan; se saca el pie "Más" (DES-D4-03). 0.21.0 (2026-12-03) D62: se saca de "Tu plan" la lista de 7 días con "Mover esta sesión"; los días se cambian en "Días de tu rutina" (REQ-F4-10, REQ-F4-14). 0.20.0 (2026-12-03) D61: Mauro pide elegir el día de cada sesión de la rutina y un recuadro opcional de movilidad y postura con sus propios días, que pueden repetir los de fuerza (REQ-F4-10, REQ-F4-11, TST-F4-049 a 053). 0.19.0 (2026-12-03) D60 (sigue): el cuestionario del perfil con volver y resumen editable (REQ-F1-14) y la sesión de fuerza de a un ejercicio con descanso que se puede pausar (REQ-F5-18, REQ-F5-19). 0.18.0 (2026-12-03) D60: Mauro pide seguir el brief de v0 en todo menos las fotos: navegación con Evolución, tarjeta de la sesión de hoy y semana compacta (REQ-F4-18), filtro de tipo con opciones visibles (REQ-F2-11); el cuestionario con volver y resumen editable y la sesión de a un ejercicio quedan para el lote 14. Las fotos reales de ejercicios quedan como mejora antes del lanzamiento público. 0.17.0 (2026-12-03) D59: Mauro pide aplicar su diseño hecho en v0: paleta azul noche, azul argentino, amarillo sol y gris tiza (reemplaza Fragua, D53), tipografía Barlow y Barlow Condensed servida desde la app (reemplaza la del sistema, D54) y un goniómetro de progreso semanal en el plan (REQ-F4-17). Las ilustraciones siguen siendo SVG propias (D52). 0.16.0 (2026-12-03) Diseño visual e ilustraciones aprobados por Mauro (D52 a D58, todas a): ilustraciones propias en SVG para cada ejercicio y para las guías de los tests (F2, F3), figura del personaje (F7), tema claro y oscuro, PAR-72 (peso de las ilustraciones). F2 deja de excluir las imágenes; los videos siguen afuera. 0.15.1 (2026-12-03) D47: Cloudflare sirve la app como Worker de archivos estáticos (el panel ya no ofrece Pages); mismas condiciones, gratis y sin datos. 0.15.0 (2026-12-02) Plan del grupo de prueba aprobado por Mauro: D47 a D51. 0.14.0 (2026-12-02) D45: prueba gratis de 7 días (PAR-71). 0.13.0 (2026-12-02) F12 (suscripción, cuentas y roles) entra como feature posterior al MVP: precios (PAR-68, PAR-69), uso sin conexión hasta la fecha de cobro (PAR-70), qué guarda el servidor (P2), D43, D44 y D46 respondidas. 0.12.0 (2026-12-02) D32, D33 y D37 respondidas por Mauro (a): PAR-07, PAR-11 y PAR-29. 0.11.0 (2026-12-02) D24: el tope semanal se mide contra la carga con la que empezó la semana (PAR-33). D25: los ejercicios sin carga en kg progresan +2 reps hasta 15 o +5 s hasta 60 s, después una variante más difícil (PAR-30). D26: la misión semanal va aparte del tope diario (PAR-06). D27: un archivo importado con un valor fuera de rango se rechaza entero. 0.10.0 (2026-12-02) D20: carga inicial sugerida según marca del test, nivel y zonas (PAR-59, REQ-F6-14). 0.9.0 (2026-12-02) Pedido de Mauro: el nivel de experiencia (principiante, intermedio, avanzado) lo elige cada persona y cambia las recomendaciones (PAR-59); la app es para todos los niveles. 0.8.0 (2026-12-02) D21: de 1 a 6 días por semana para todas las personas, con tipos de rutina según los días (PAR-58); siempre al menos 1 día de descanso. 0.7.0 (2026-12-02) D19: al borrar un registro, la XP se recalcula con los registros que quedan (PAR-11). 0.6.0 (2026-12-02) D17: Disciplina cuenta solo los días de entrenamiento (PAR-29). 0.5.0 (2026-12-02) D15: el peso muerto rumano (con mancuernas y a una pierna) se suma a la lista lumbar de PAR-43. 0.4.0 (2026-12-02) D11: Mauro aprueba las listas de carga alta de cervical, hombro, codo y muñeca, cadera, rodilla y tobillo (PAR-43). 0.3.3 (2026-12-02) OK de Mauro; D7 (lista lumbar como está) y D9 (gimnasio y casa con equipo) cerradas. 0.3.2 (2026-12-02) Mauro confirma el enfoque general: cada persona edita su rutina cuando quiera y la app recomienda según lo que declara (F4, PAR-57). 0.3.1 (2026-12-02) D10 decidida: grupo de prueba primero. 0.3.0 (2026-12-02) la app es para todo público: el onboarding pregunta lugar, equipo, días y zonas sensibles a cada persona, y las reglas se adaptan a lo que declare; las respuestas de Mauro pasan a ser su perfil de usuario de prueba; cuestionario de aptitud, edad mínima y ajuste por sexo; lanzamiento público condicionado (D10). 0.2.0 (2026-12-02) respuestas de Mauro: rutina por plantilla o propia con recomendaciones, gimnasio, lesión lumbar, rango que baja solo tras inactividad larga y re-test, sin validación profesional en el corto plazo, estándares de fuerza elegidos por Claude. 0.1.0 (2026-12-01) primer borrador.

## 1. Contexto

| Tema | Definición |
|---|---|
| Para quién | Cualquier persona adulta que entrena sola, sin entrenador, de cualquier nivel: principiante, intermedio o avanzado, que cada persona elige al empezar (PAR-59). Cada una declara su lugar de entrenamiento, equipo, días y zonas sensibles, y la app se adapta. Mauro es el primer usuario y el perfil de prueba principal. `[SUPUESTO: un perfil por dispositivo; solo en español en el MVP]` |
| Qué es | Una app para entrenar fuerza, movilidad y postura donde tu personaje sube de nivel con tus registros y medidas reales. |
| Plataforma | Web app instalable (PWA), pensada para el celular durante el entrenamiento; también se usa en escritorio. Funciona sin conexión. |
| Objetivo del MVP | Que Mauro y un grupo de prueba entrenen al menos 3 veces por semana durante 8 semanas seguidas usando solo la app, que vean mejorar sus medidas de fuerza, movilidad y postura, y que nadie reporte una lesión causada por una sugerencia de la app. |
| Equipo | Mauro decide; Claude especifica e implementa. Una persona, plan Pro. No hay un profesional de la salud en el proyecto en el corto plazo. |
| Dónde entrena | Lo elige cada persona en el inicio: gimnasio completo o casa con equipo básico (mancuernas, bandas, barra de dominadas o máquina multiuso, D65) Solo peso corporal queda para después del MVP (D9). Días por semana (1 a 6, PAR-58) y minutos por sesión (30, 45 o 60), también a elección. Mauro: gimnasio. |
| Salud y postura | Cada persona puede declarar zonas sensibles o lesiones: lumbar, cervical, hombro, codo y muñeca, cadera, rodilla, tobillo. Las reglas de §3.4 se aplican por zona. La lumbar es la primera zona que se especifica completa, porque es el caso de Mauro y uno de los más comunes. La postura se trabaja por salud general. |
| Quién arma la rutina | Cada persona elige una rutina plantilla o carga la suya. La app recomienda: ajusta cargas, suma movilidad y postura según el test, propone alternativas para ejercicios contraindicados y avisa si a la rutina le falta un patrón de movimiento. |
| Negocio | Sin precios, pagos ni publicidad en el MVP: el grupo de prueba usa la app gratis. Antes del lanzamiento público entra F12: suscripción de 1,99 USD por mes o 12 USD por año (PAR-68, PAR-69), cobrada por la tienda de apps (D43) y, en iPhone y web mientras no esté en App Store, por la web (D46), sin publicidad. Las cuentas admin y tester no pagan. |
| Referencia | Investigación de mercado: https://claude.ai/artifact/JR1L3DD4XPdXHavJGD4Mf9. Se toman ideas del género, sin copiar nombres, textos, arte ni interfaz de otras apps. |

## 2. Principios

Todo requisito, diseño y test se valida contra estos principios. Si dos chocan, gana el de número menor.

| ID | Principio | Cómo se mide |
|---|---|---|
| P1 | **Seguridad física primero.** La app no diagnostica ni trata. La progresión de carga tiene topes numéricos (PAR-30 a PAR-38). El dolor o una lesión declarada siempre ganan sobre la progresión. La app avisa con claridad que no reemplaza a un profesional, y hace un cuestionario de aptitud antes del primer entrenamiento (PAR-47). Como las reglas de salud no las validó un profesional, son conservadoras por defecto y el lanzamiento público espera a esa revisión (PAR-45, D10). | 0 sugerencias de carga por encima de los topes en los tests de reglas. Aviso aceptado antes del primer uso. Dolor ≥ PAR-34 corta el ejercicio en el 100 % de los casos. |
| P2 | **Privacidad.** Los datos personales y de salud quedan en el dispositivo. No sale nada sin consentimiento explícito. Exportar y borrar todo se puede en cualquier momento. | 0 pedidos de red con datos del usuario en el MVP. Desde F12, el servidor recibe solo cuenta, correo, rol y estado de la suscripción (REQ-F12-02); nunca entrenamientos ni datos de salud. Exportar completo en ≤ 3 toques. Borrar todo deja 0 registros. |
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
| PAR-06 | Tope de XP por día | 250 | XP | Entrenar dos veces el mismo día no da más: no incentiva el sobreentrenamiento. Cubre 1 fuerza + 1 movilidad + 3 misiones (210). Los 150 de la misión semanal van aparte de este tope (D26). |
| PAR-07 | Sesiones de fuerza que dan XP por día | 1 | sesión | Misma razón que PAR-06. Da XP la sesión hecha del día que más XP da (empate: la primera, D33); las otras se registran igual, sin XP. |
| PAR-08 | XP para pasar del nivel n al n+1 | 200 + 50 × (n − 1) | XP | Curva lineal suave: los primeros niveles llegan rápido y después cada nivel cuesta un poco más, sin muros. |
| PAR-09 | Nivel máximo | 100 | nivel | Con una semana tipo (PAR-10) se llega en unos 6 años: alcanza para que no se termine. |
| PAR-10 | Semana tipo de referencia | 3 fuerza + 2 movilidad + 70 % de misiones diarias + la semanal = 844 | XP por semana | Base para calibrar la curva. Con esa semana: nivel 10 a las 4,3 semanas, nivel 20 a las 14,6, nivel 50 a las 81. |
| PAR-11 | Pérdida de XP o nivel por faltar | 0 | XP | P4. Solo se resta XP si borrás un registro: la que ese registro había dado y la de las misiones y la misión semanal que dependían de él (D32). La XP del día se recalcula con los registros que quedan: si otro registro de ese día estaba recortado por el tope (PAR-06), recupera lo que le faltaba (D19). |

Ejemplos (calculados con un script): nivel 2 pide 200 XP; nivel 5, 1.100 XP acumulados; nivel 10, 3.600; nivel 20, 12.350; nivel 50, 68.600; nivel 100, 262.350.

### 3.3 Atributos y rangos

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-20 | Escala de cada atributo | 0 a 100, entero | puntos | Una escala común para comparar y mostrar rangos. |
| PAR-21 | Rangos por puntaje | E 0–19 · D 20–39 · C 40–59 · B 60–74 · A 75–89 · S 90–100 (Fuerza usa PAR-74) | puntos | Los rangos altos son más angostos: cuestan más, como en la vida real. |
| PAR-22 | Rango que se muestra | El mejor alcanzado, mientras haya datos recientes de ese atributo. El puntaje actual se muestra al lado. | — | P4: faltar unas semanas no te quita el rango. P5: el puntaje actual sigue siendo honesto. |
| PAR-41 | Inactividad que pone un rango "a revalidar" | 8 semanas sin datos nuevos de ese atributo (sesiones con sus ejercicios, o su test) | semanas | Decisión de Mauro: el rango puede bajar, pero solo después de mucho tiempo sin entrar. Coincide con la regresión más fuerte de PAR-37. |
| PAR-42 | Cómo se revalida | La app propone el test de ese atributo (o una sesión con sus ejercicios base). El nuevo rango sale de esa medida, aunque sea más bajo. Hasta que se haga, el rango se muestra atenuado con la etiqueta "a revalidar", sin bajar. | — | El rango baja por una medida real, nunca por un temporizador (P4 y P5). |
| PAR-23 | Fuerza | Promedio de los puntajes de los ejercicios base registrados. Puntaje de un ejercicio = 100 × mín(1, 1RM estimado ÷ peso corporal ÷ estándar del ejercicio). | puntos | Normalizar por ejercicio y por peso corporal evita rangos injustos entre ejercicios (la queja principal de las apps de rangos de fuerza). |
| PAR-24 | Fórmula del 1RM estimado | peso × (1 + reps ÷ 30) (Epley), solo con series de 1 a 10 reps | kg | Fórmula estándar; arriba de 10 reps es poco precisa. |
| PAR-25 | Estándares para puntaje 100 (× peso corporal) | Sentadilla 2,5 · Peso muerto 3,0 · Press banca 1,75 · Press militar 1,1 · Remo con apoyo 1,5 · Dominada (peso corporal + lastre) 1,8 · Prensa de piernas 5,0 · Hip thrust 3,0 | × peso corporal | Elegidos por Claude a pedido de Mauro. 100 puntos ≈ nivel de élite amateur de las tablas públicas de fuerza relativa, así S (90+) cuesta años y la escala no se satura rápido (la queja de las apps de rangos de fuerza). Con esto, en sentadilla: 0,5 × peso corporal → 20 (D), 1,0 → 40 (C), 1,5 → 60 (B), 2,0 → 80 (A), 2,25 → 90 (S). Prensa e hip thrust tienen estándares más altos porque se mueve más peso con menos carga en la columna: son las alternativas para quien declara la zona lumbar. Ejemplo: sentadilla 80 kg × 8 con 75 kg de peso corporal → 1RM 101,3 kg → 54 (C). `[SUPUESTO: se recalibran después de 4 semanas de datos reales si algún ejercicio queda desparejo]` |
| PAR-49 | Ajuste de los estándares por sexo | Sexo declarado opcional. Mujer: estándares × 0,70. Hombre: × 1,00. Sin dato: × 0,85. | factor | Las tablas públicas de fuerza relativa muestran diferencias grandes entre sexos; sin ajuste, los rangos serían injustos para la mitad del público. El dato queda en el dispositivo (P2). `[SUPUESTO: factores aproximados, se recalibran con datos]` |
| PAR-26 | Movilidad | 5 zonas (hombros, columna torácica, cadera, isquiotibiales, tobillos), autoevaluadas con foto guía de 0 a 4 por lado. Zona = el lado peor. Atributo = 100 × suma ÷ 20. Las pruebas no cargan la zona lumbar: isquiotibiales con elevación de pierna boca arriba, no tocando la punta de los pies de pie. | puntos | Usar el lado peor marca la asimetría como lo que hay que mejorar. Ejemplo: 2, 3, 1, 2, 3 → 55 (C). |
| PAR-27 | Postura | Chequeo de 4 ítems (test de pared para cabeza, hombros, zona lumbar y pelvis) de 0 a 3 cada uno. Atributo = 100 × suma ÷ 12. | puntos | Autoevaluación simple con foto guía, sin cámara en el MVP. |
| PAR-28 | Resistencia | Promedio de dos pruebas: flexiones seguidas con buena técnica (40 = 100 puntos) y plancha frontal (180 s = 100 puntos). La plancha se corta ante cualquier dolor lumbar y cuenta el tiempo hasta ahí. Con una sola prueba medida, el puntaje sale de esa prueba y se muestra como provisorio | puntos | Medida real y repetible, en vez de inferirla del volumen (que ya cuenta en XP y Disciplina). D77 (Mauro): con una sola prueba el número no cambia, pero se avisa. |
| PAR-29 | Disciplina | 100 × Σ mín(hechas, planificadas) ÷ Σ planificadas por semana, en las últimas 4 semanas sin contar semanas de pausa ni semanas sin sesiones planificadas (D17, D37). Los días de descanso no suman ni restan. | puntos | Mide la constancia. Las semanas de pausa declarada (vacaciones, enfermedad) no cuentan. |
| PAR-39 | Frecuencia del re-test de movilidad, postura y resistencia | Cada 4 semanas se sugiere; nunca se obliga | semanas | La mejora tarda semanas en verse; re-testear más seguido mete ruido. |

### 3.4 Progresión de carga y seguridad física

Todo lo de esta sección es consejo de salud: **lo decide Mauro**. No hay validación profesional en el corto plazo (D5), así que los valores son conservadores. Como la app es para todo público, cada regla se aplica según lo que la persona declara, y en caso de duda gana la opción más prudente.

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-30 | Método de progresión | Doble progresión: cada ejercicio tiene un rango de reps (ej. 6 a 10). Cuando todas las series llegan al tope con 2 o más reps en reserva (RIR), sube la carga. Ejercicios sin carga en kg (peso corporal, bandas o por segundos): sube el tope del rango +2 reps hasta 15, o +5 s hasta 60 s; después la app sugiere una variante más difícil (D25). | — | Simple, predecible y sin IA. |
| PAR-31 | Aumento de carga por paso | Tren inferior +2,5 kg · tren superior +1,25 kg (o el menor salto disponible del equipo) | kg | Saltos chicos y constantes. |
| PAR-32 | Tope de aumento por sesión | 5 % de la carga anterior por ejercicio | % | Que ningún salto sea brusco, aunque el redondeo del equipo empuje para arriba. Si el menor salto supera el 5 %, se suben reps en vez de carga. |
| PAR-33 | Tope de aumento por semana | 10 % por ejercicio, sobre la carga con la que empezó la semana (la de la última sesión antes del lunes 04:00, D24) | % | Límite duro, aunque la persona lo intente forzar a mano: la app avisa y pide confirmar. |
| PAR-34 | Dolor que corta un ejercicio | Dolor ≥ 4 de 10, o dolor punzante | escala 0–10 | Se registra en cada ejercicio. El ejercicio se corta, se sugiere una alternativa sin esa zona y no se suma carga en ese patrón por 2 sesiones. |
| PAR-35 | Dolor que bloquea un ejercicio | Dolor ≥ 7 de 10, o dolor ≥ 4 en 2 sesiones seguidas | escala 0–10 | El ejercicio queda bloqueado hasta que la persona lo desbloquee confirmando el aviso, y la app sugiere consultar a un profesional. |
| PAR-36 | Bajada por mala sesión | −10 % si 2 sesiones seguidas no llegan al mínimo del rango de reps o terminan con 0 RIR | % | Fatiga acumulada: bajar un poco y volver a subir. |
| PAR-37 | Regresión después de una pausa (por ejercicio) | Días sin hacer ese ejercicio: 14–27: −10 % · 28–55: −20 % · 56 o más: −30 %. Si el patrón de movimiento se entrenó con otro ejercicio en los últimos 13 días, un escalón menos: 14–27: sin bajada · 28–55: −10 % · 56 o más: −20 % | días · % | `[SUPUESTO]` Volver más liviano después de un parón reduce el riesgo de lesión. D77 (Mauro): se mide por ejercicio; la fuerza de un patrón se conserva en buena parte si se lo siguió entrenando, y sin ese escalón quien rota un ejercicio cada dos semanas bajaría siempre. |
| PAR-38 | Zona sensible o lesión declarada | Los ejercicios con carga alta para esa zona no se proponen; si ya estaban en la rutina, se marcan y se sugiere una alternativa. La persona puede mantenerlos confirmando una vez por ejercicio. Las zonas se pueden declarar o sacar en cualquier momento. | — | La lesión gana sobre la progresión (P1). Las listas por zona las aprueba Mauro. |
| PAR-43 | Ejercicios de carga alta por zona | Cada ejercicio de la biblioteca lleva etiquetas de las zonas que carga mucho. Lumbar (completa): peso muerto convencional, peso muerto rumano (con mancuernas y a una pierna, D15), buenos días, sentadilla trasera con barra, remo con barra inclinado, press militar de pie con barra. Alternativas sugeridas: hip thrust, prensa, sentadilla goblet, remo con apoyo en el pecho, press sentado con respaldo. Cervical: press militar de pie con barra, press o jalón tras nuca, encogimientos con barra pesada, sentadilla trasera con barra (alternativas: press sentado con respaldo con mancuernas, jalón al pecho, sentadilla goblet, prensa). Hombro: press tras nuca, jalón tras nuca, fondos en paralelas, remo al mentón, press banca con barra, dominadas con lastre (alternativas: press con mancuernas agarre neutro, flexiones con agarre neutro, jalón al pecho agarre neutro, remo con apoyo en el pecho). Codo y muñeca: press francés con barra recta, curl con barra recta, fondos en paralelas, sentadilla frontal con barra (alternativas: extensión de tríceps en polea con cuerda, curl martillo con mancuernas, press con agarre neutro, sentadilla goblet). Cadera: sentadilla profunda con barra, peso muerto sumo, sentadilla búlgara con carga, prensa con recorrido profundo (alternativas: puente de glúteos, prensa con recorrido parcial, abducción en máquina, peso muerto rumano con mancuernas livianas). Rodilla: sentadilla profunda con barra, sentadilla búlgara, estocadas con salto, extensión de cuádriceps pesada, saltos (alternativas: prensa con rodilla hasta 90°, sentadilla a cajón, hip thrust, peso muerto rumano). Tobillo: saltos y pliometría, elevación de talones de pie con carga pesada, estocadas caminando con carga (alternativas: elevación de talones sentado, prensa, hip thrust, bicicleta fija). Los nombres finales se ajustan a la biblioteca en F2. | — | Lista lumbar aprobada por Mauro (D7); las demás, en D11. Listas conservadoras armadas sin un profesional. En lumbar son ejercicios donde la columna sostiene mucha carga o se inclina con peso. |
| PAR-44 | Progresión en ejercicios de carga alta para una zona declarada, mantenidos a mano | Tope por sesión 2,5 % y por semana 5 % (la mitad de PAR-32 y PAR-33) · RIR mínimo para subir: 3 | % · reps | Si la persona decide hacerlos igual, la app sube más despacio y deja más margen. |
| PAR-45 | Condición para el lanzamiento público | Decisión de Mauro (D10): el MVP se usa con un grupo de prueba de hasta 20 personas conocidas; el lanzamiento público (tiendas o link abierto) espera a que un profesional (kinesiólogo o profesor de educación física) revise PAR-30 a PAR-48 y los textos de salud. | personas | Una regla mal calibrada lastima a alguien que Mauro no conoce y no puede avisar. Con un grupo chico, los problemas aparecen y se corrigen antes. |
| PAR-46 | Chequeo de zonas declaradas antes de entrenar | Una pregunta de dolor de 0 a 10 por cada zona declarada al empezar cada sesión (con 1 zona, un toque). Con 4 o más, ese día la app propone solo ejercicios sin carga alta para esa zona y una sesión de movilidad suave; con 7 o más, propone descansar y sugiere consultar a un profesional. | escala 0–10 | Un toque por sesión. El dolor del día gana sobre el plan (P1), sin perder XP: elegir la sesión suave suma XP normal. |
| PAR-47 | Cuestionario de aptitud | 7 preguntas de sí o no antes del primer entrenamiento (problema cardíaco, dolor en el pecho, mareos o desmayos, problema óseo o articular que empeore con ejercicio, medicación para presión o corazón, embarazo, otra razón médica). Con algún sí: la app recomienda consultar a un médico antes de empezar y aplica topes a la mitad (como PAR-44) en todos los ejercicios hasta que la persona confirme que tiene el visto bueno. Se puede responder de nuevo en cualquier momento. | preguntas | `[SUPUESTO: inspirado en los cuestionarios de aptitud física de uso público; el texto final lo aprueba Mauro]`. Es la protección mínima para un público general sin profesional en el proyecto. |
| PAR-48 | Edad mínima | 18 | años | Las reglas y estándares están pensados para adultos. Menores de 18 no pueden crear el perfil. |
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
| PAR-57 | Cuándo se recalculan las recomendaciones | Al cambiar el perfil (zonas sensibles, lugar, equipo, días o duración), al terminar un test o re-test, y al editar la rutina. Las recomendaciones se proponen; nunca cambian la rutina sin que la persona las acepte, salvo quitar un ejercicio bloqueado por dolor (PAR-35). | — | Mauro: la app es general y cada uno va editando su rutina con recomendaciones según lo que declara (poca movilidad, problemas en una zona). |
| PAR-58 | Días por semana y tipos de rutina | 1 día: cuerpo completo · 2 días: cuerpo completo A y B · 3 días: cuerpo completo A, B y A (recomendada), push/pull/piernas, o torso, piernas y cuerpo completo · 4 días: torso/piernas dos veces (recomendada) o cuerpo completo cuatro veces · 5 días: torso/piernas + push/pull/piernas (recomendada) o push/pull/piernas + torso/piernas · 6 días: push/pull/piernas dos veces. Push = pecho, hombros y tríceps; pull = espalda y bíceps. Con 5 o 6 días y nivel principiante, la app avisa que conviene empezar con menos días, sin impedirlo. El tipo recomendado también depende del nivel (PAR-59). Siempre al menos 1 día de descanso por semana. | días | Decisión de Mauro (D21): hay gente que entrena pocos días y gente que entrena casi todos; los tipos son los más usados para cada cantidad de días. El descanso semanal es la protección mínima sin un profesional (P1). |
| PAR-59 | Nivel de experiencia y lo que cambia | Lo elige cada persona en el inicio y lo puede cambiar: principiante (en general, menos de 6 meses entrenando fuerza con constancia), intermedio (6 meses a 2 años) o avanzado (más de 2 años). Días recomendados: principiante 2 o 3, intermedio 3 o 4, avanzado 4 a 6. Tipo recomendado con 3 días: cuerpo completo para principiante e intermedio, push/pull/piernas para avanzado; con los demás días, el de PAR-58. Ejercicios de nivel intermedio en las plantillas: solo para intermedio y avanzado. Carga inicial de un ejercicio sin registros (D20, REQ-F6-14): con zona sensible para ese ejercicio o modo prudente, la carga mínima del equipo; si no, con marca de fuerza del test, 60 % del 1RM estimado; sin marca, principiante la carga mínima del equipo, intermedio 30 % y avanzado 40 % del estándar de PAR-25 × peso corporal × PAR-49; sin estándar o sin peso corporal, la carga mínima. Siempre redondeada hacia abajo al paso del equipo y editable. | — | Pedido de Mauro: no todas las personas que empiezan con la app son principiantes; el nivel cambia qué rutina y qué cargas conviene recomendar. Los tiempos orientan la elección, no la imponen. |
| PAR-56 | Pausas declaradas | Hasta 4 semanas seguidas por pausa y como máximo 4 semanas en pausa dentro de cualquier tramo de 8 semanas seguidas | semanas | Vacaciones o enfermedad no rompen la racha ni bajan Disciplina. D77 (Mauro): el tope evita congelar la racha 8 semanas con dos pausas seguidas; más allá, la racha se corta y la carga baja por PAR-37. |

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
| PAR-72 | Peso de las ilustraciones | ≤ 1,2 MB (1.200 KB) en total sin comprimir (ejercicios, guías de los tests y personaje), fuera del JavaScript inicial y guardadas para usarse sin conexión | KB | Decisión de Mauro (2026-12-03, D58): que las imágenes no frenen la primera carga (PAR-60) ni se pierdan sin red. |
| PAR-73 | Factor por sexo del puntaje de Fuerza | Mujer: estándares × 0,85. Hombre: × 1,00. Sin dato: × 0,925. | factor | En los datos públicos de Strength Level, el estándar de élite de una mujer de 63 kg es entre 0,81 y 0,91 del de un hombre en sentadilla, peso muerto, banca, hip thrust y prensa. Solo vale para el puntaje de Fuerza; PAR-49 sigue para la carga inicial sugerida (REQ-F6-14). `[SUPUESTO: 0,925 para quien no declara sexo, el punto medio]` |
| PAR-74 | Cortes de rango de Fuerza | E 0–36 · D 37–49 · C 50–64 · B 65–81 · A 82–99 · S 100. Los percentiles de la comunidad que se anotan al lado son 5, 20, 50, 80 y 95; entre un corte y otro, una recta (0 → 0, 37 → 5, 50 → 20, 65 → 50, 82 → 80, 100 → 95), redondeada hacia abajo a un múltiplo de 5. | puntos | Los percentiles 5, 20, 50, 80 y 95 de sentadilla, banca y peso muerto (hombres de 82 kg) caen en el 37, 50, 65, 82 y 100 % del estándar del percentil 95 (PAR-25), datos autoinformados de [Strength Level](https://strengthlevel.com/strength-standards/squat/lb): los de quienes registran sus levantamientos, que entrenan más que la población general. Se copian las constantes, no las tablas. `[SUPUESTO: vale para el promedio de los ejercicios base]` |

### 3.7 Suscripción (F12, después del MVP)

| ID | Nombre | Valor | Unidad | Por qué |
|---|---|---|---|---|
| PAR-68 | Precio mensual | 1,99 | USD por mes | Decisión de Mauro (2026-12-02). Admin y tester no pagan. |
| PAR-69 | Precio anual | 12 | USD por año | Decisión de Mauro (2026-12-02): equivale a 1 USD por mes. |
| PAR-70 | Uso sin conexión | Hasta la fecha de fin del período pagado guardada en la última verificación; después, bloqueo hasta verificar con conexión (exportar y borrar siguen disponibles) | fecha | Decisión de Mauro (2026-12-02): se entrena sin internet en el gimnasio sin regalar períodos impagos. |
| PAR-71 | Prueba gratis | 7 días, una vez por cuenta, para quien inicia su primera suscripción | días | Decisión de Mauro (2026-12-02, D45): alcanza para 2 o 3 sesiones antes de pagar. |

## 4. Features del MVP

En orden de prioridad. Cada una tendrá su archivo de requisitos en la Fase 2.

| ID | Feature | Qué incluye | Prioridad |
|---|---|---|---|
| F1 | Inicio y perfil | Aviso de salud aceptado, edad (PAR-48), cuestionario de aptitud (PAR-47) y cuestionario de menos de 2 minutos: objetivo, experiencia, lugar y equipo, días y duración, trabajo sentado, zonas sensibles, sexo opcional y unidades kg o lb. Todo se puede editar después. | Must |
| F2 | Biblioteca de ejercicios | ~80 ejercicios para gimnasio y casa con equipo básico, con etiquetas (músculo, patrón, equipamiento, zona de movilidad, nivel, zonas que carga) y alternativas por zona sensible. Texto propio con una ilustración propia de cada ejercicio (D52), sin videos en el MVP. | Must |
| F3 | Evaluación inicial y re-test | Test de movilidad (5 zonas por lado), chequeo de postura (4 ítems), resistencia (flexiones y plancha) y marcas de fuerza opcionales. Historial de cada test. | Must |
| F4 | Plan semanal | Elegir una rutina plantilla según lugar, días (1 a 6) y duración, con el tipo de rutina que corresponde a esos días (PAR-58: cuerpo completo, torso/piernas, push/pull/piernas y combinaciones), o cargar una propia. La app recomienda: calentamiento de movilidad y cierre de postura según las zonas más débiles del test, alternativas para ejercicios que cargan una zona declarada y un aviso si a la rutina le falta un patrón (empuje, tirón, piernas, bisagra de cadera, core). Cada persona edita su rutina cuando quiera (sumar, sacar o cambiar ejercicios), y las recomendaciones se recalculan cada vez que cambia lo que declaró (PAR-57). | Must |
| F5 | Registro de sesión | Series con carga, reps, RIR y dolor, funciona sin conexión, guarda cada serie al confirmarla y se recupera si se cierra a mitad. | Must |
| F6 | Progresión y seguridad | Reglas de PAR-30 a PAR-49: próxima carga sugerida, topes, cortes por dolor, chequeo de zonas declaradas, cuestionario de aptitud, regresión después de una pausa, lesiones declaradas. | Must |
| F7 | Personaje: XP, nivel y atributos | Reglas de PAR-01 a PAR-29 y PAR-41 a PAR-42, pantalla de personaje con nivel, 5 atributos con rango y de dónde sale cada número. | Must |
| F8 | Misiones y racha | Reglas de PAR-50 a PAR-56, incluidas las pausas declaradas. | Should |
| F9 | Mis datos | Exportar todo a un archivo, importarlo y borrar todo. Aviso si el navegador puede borrar los datos y recordatorio de exportar. | Must |
| F10 | Evolución | Gráficos simples de cada atributo, carga por ejercicio y XP por semana. | Should |
| F11 | Logros | Insignias por hitos reales (primera sesión, 10 sesiones, primera semana cumplida, subir un rango). | Could |

La instalación como app y el uso sin conexión no son una feature aparte: los cubren P3, P6 y el diseño base de la Fase 3.

### Después del MVP, antes del lanzamiento público

| ID | Feature | Qué incluye | Prioridad |
|---|---|---|---|
| F12 | Suscripción, cuentas y roles | Cuenta con Google o enlace por correo (D44), roles persona, tester y admin (los dos últimos gratis, asignados a mano por Mauro), planes mensual y anual por la tienda de apps (D43) o por la web en iPhone hasta estar en App Store (D46), uso sin conexión hasta la fecha de cobro y bloqueo después sin verificar (PAR-70), exportar y borrar siempre disponibles. Requisitos en `specs/requisitos/F12-suscripcion-cuentas.md`. | Must para el lanzamiento público |

### Fuera de alcance del MVP

- Cámara: contador de reps y análisis de postura.
- Cuentas y servidor (entran con F12, después del MVP). Sincronización de entrenamientos entre dispositivos.
- Amigos, rankings, gremios, jefes, equipo, monedas o tienda.
- Recomendaciones con IA y generación automática de rutinas desde cero.
- Lanzamiento público, hasta que se cumpla PAR-45.
- Entrenamiento solo con peso corporal, sin equipo (D9).
- Integración con relojes o con Apple Health y Google Fit.
- Nutrición y calorías.
- Precios y pagos (entran con F12, después del MVP). Publicidad.
- Notificaciones push.
- Videos propios de ejercicios.

## 5. Decisiones de Mauro

D2 y D3 eran sobre Mauro como usuario: desde 0.3.0 son su perfil de prueba, y la app pregunta lo mismo a cada persona. D8 (sus días de entrenamiento) ya no hace falta: cada persona elige 2, 3 o 4 días.

| # | Pregunta | Respuesta (2026-12-02) | Dónde impacta |
|---|---|---|---|
| D1 | ¿Quién arma la rutina? | Entre b y c: plantilla o rutina propia, con recomendaciones de la app | F4 |
| D2 | ¿Dónde y con qué entrenás? | Mauro: gimnasio. Cada persona lo elige en F1 | Contexto, F1, F2 |
| D3 | ¿Molestias, lesiones y postura? | Mauro: lumbar. La app es para todo público: cualquiera declara sus zonas y las reglas se ajustan | P1, PAR-26, PAR-28, PAR-38, PAR-43, PAR-44, PAR-46, F1 |
| D4 | ¿El rango puede bajar? | Sí, solo después de mucho tiempo sin entrar, con un test que lo revalide | PAR-22, PAR-41, PAR-42 |
| D5 | ¿Validación profesional? | No en el corto plazo | P1, PAR-45 |
| D6 | Estándares de fuerza | Que los elija Claude | PAR-25 |
| D7 | Lista lumbar (PAR-43) | Como está propuesta | PAR-43 |
| D9 | ¿Qué lugares cubre el MVP? | Gimnasio y casa con equipo básico; solo peso corporal, después | Contexto, F2, F4 |
| D10 | ¿Cuándo se abre al público? | Grupo de prueba de hasta 20 personas primero; público después de la revisión profesional | P1, PAR-45 |
| D11 | Listas de carga alta de las demás zonas (PAR-43) | Como están propuestas (2026-12-02) | PAR-43, F2, F6 |
| D21 | ¿Cuántos días y qué tipos de rutina? | De 1 a 6 días para todos, con aviso a principiantes en 5 y 6; tipos de PAR-58 (2026-12-02) | Contexto, F1, F4, PAR-58 |
| D20 | ¿Cómo se sugiere la carga de la primera vez en un ejercicio? | a) Según marca del test, nivel y zonas (2026-12-02) | PAR-59, REQ-F6-14 |
| D24 | ¿Contra qué carga se mide el tope semanal? | a) La carga con la que empezó la semana (2026-12-02) | PAR-33, REQ-F6-03 |
| D25 | ¿Cómo progresan los ejercicios sin carga en kg? | a) +2 reps hasta 15, +5 s hasta 60 s, después una variante (2026-12-02) | PAR-30, REQ-F6-02 |
| D26 | ¿La misión semanal entra en el tope diario? | a) No, va aparte (2026-12-02) | PAR-06, REQ-F8-03 |
| D27 | ¿Qué pasa al importar un valor fuera de rango? | a) Se rechaza el archivo entero (2026-12-02) | REQ-F9-02, REQ-F6-16 |
| D17 | ¿Qué cuenta en Disciplina? | Solo los días de entrenamiento (2026-12-02) | PAR-29, F7 |
| D15 | ¿Peso muerto rumano en la lista lumbar? | Sí, como opción que se mantiene confirmando (2026-12-02) | PAR-43, F2 |
| D43 | ¿Cómo se cobra la suscripción? | a) Por la tienda de apps: Google Play primero, App Store después; implica empaquetar la PWA como app de Android (2026-12-02) | F12, PAR-68, PAR-69 |
| D44 | ¿Dónde viven las cuentas y con qué login? | a) Servicio de cuentas externo, con Google o enlace por correo, sin contraseña (2026-12-02) | F12, P2 |
| D46 | ¿Cómo pagan en iPhone mientras la app no está en App Store? | a) Por la web, con Mercado Pago o Stripe; usan la versión web instalable (2026-12-02) | F12, REQ-F12-04 |
| D45 | ¿Hay prueba gratis? | a) Sí, 7 días, una vez por cuenta (2026-12-02) | F12, PAR-71, REQ-F12-12 |
| D47 | ¿Dónde se publica la app para el grupo de prueba? | a) Cloudflare, gratis, como Worker de archivos estáticos (`argfit.mauroaguilera98.workers.dev`). Sirve archivos estáticos: no recibe datos de la persona (P2) (2026-12-02) | PAR-45, REQ-F9-10, TASK-F9-03 |
| D48 | ¿Cómo se protege el link? | a) Link privado, sin login y no indexado; se comparte solo por mensaje. Entrar con el link no expone datos de nadie porque todo queda en cada dispositivo (2026-12-02) | PAR-45, REQ-F9-10 |
| D49 | ¿Con qué se junta el feedback? | a) Formularios de Google, con la cuenta de Mauro y fuera de la app; la app solo abre el link (2026-12-02) | P2, REQ-F9-09 |
| D50 | ¿Metas y fechas del grupo de prueba? | a) Tanda 0 de 1 semana desde el 7 de diciembre y tanda 1 de 8 semanas desde el 14 de diciembre; metas del plan (constancia ≥ 50 %, progreso ≥ 70 %, 0 lesiones por sugerencia, 0 datos perdidos, abandono < 30 %) (2026-12-02) | Objetivo del MVP |
| D51 | ¿Entra al grupo quien responde sí en el cuestionario de aptitud? | a) Solo con el visto bueno de su médico (2026-12-02) | PAR-47 |
| D52 | ¿De dónde salen las imágenes de los ejercicios? | a) Figuras SVG propias, dibujadas con una figura única; más adelante se puede evaluar una IA específica o imágenes de internet con licencia (2026-12-03) | F2, F3, PAR-72 |
| D53 | ¿Qué paleta? | a) Fragua: grafito con naranja brasa, en claro y oscuro (2026-12-03; Mauro aprobó el plan sin elegir, se usa la recomendada y se puede cambiar) | DES-D4-01 |
| D54 | ¿Tipografía? | a) La del sistema, 0 KB (2026-12-03) | DES-D4-01 |
| D55 | ¿Tema claro u oscuro? | a) Sigue al celular, con selector Automático, Claro u Oscuro (2026-12-03) | REQ-F1-13 |
| D56 | ¿Las ilustraciones se mueven? | a) Alternan suave entre la posición de inicio y la final; quietas, una al lado de la otra, si el celular pide reducir movimiento (2026-12-03) | REQ-F2-10 |
| D57 | ¿Qué muestra el personaje? | a) Una figura que cambia de equipo por tramo de nivel (2026-12-03) | REQ-F7-13 |
| D58 | ¿Tope de peso de las ilustraciones? | a) ≤ 600 KB en total, fuera del JS inicial y sin conexión (2026-12-03). Mauro lo sube a 1,2 MB el 2026-12-07 (D99) para incluir las ilustraciones de fuente abierta | PAR-72 |
| D59 | ¿Se aplica el diseño que Mauro armó en v0? | Sí (2026-12-03): paleta azul noche #0F1B2D, azul argentino #1E5FA8, amarillo sol #F2B705, gris tiza #EDEFF2 y blanco; Barlow y Barlow Condensed guardadas en la app para usar sin conexión; goniómetro de progreso semanal. Las fotos del brief se reemplazan por las ilustraciones SVG de D52 | D53, D54, DES-D4-01, DES-D4-07, REQ-F4-17 |
| D60 | ¿Se sigue el resto del brief de v0? | Sí (2026-12-03): "hacele caso a v0 en todo menos con las fotos. Hoy dejá las ilustraciones; las fotos las vemos antes de hacerla pública, como mejora". No se muestran datos que la app no tiene (intensidad, XP por sesión, "semana N de 8") | D59, REQ-F1-14, REQ-F2-11, REQ-F4-18, REQ-F5-18, REQ-F5-19, DES-D4-03, DES-D4-08, DES-D4-09, DES-D4-10 |
| D61 | ¿Cómo se eligen los días de la semana? | Mauro (2026-12-03): en vez de marcar días en una grilla de 7, se arma la rutina con sus sesiones y a cada una se le elige el día; abajo, un recuadro opcional de movilidad y postura con días propios, que pueden repetir los de las sesiones de fuerza. Interpretación: las sesiones van en orden (cada una después de la anterior) y la movilidad es opcional; sin elegir usa los días propuestos | REQ-F4-10, REQ-F4-11, DES-F4-03, DES-D2-07 |
| D62 | ¿Sigue la lista de 7 días de "Tu semana"? | No (Mauro, 2026-12-03): "hay que sacarla y dejar lo que pusimos nuevo". La semana se ve en la fila compacta y los días se eligen en "Días de tu rutina". Mover una sesión de una sola semana ya no tiene pantalla; el modelo conserva los movimientos (D2) | D61, REQ-F4-10, REQ-F4-14, DES-F4-03 |
| D63 | ¿Cómo se ordena la navegación (segundo brief de v0)? | Mauro (2026-12-03): 5 entradas (Plan, Biblioteca, Evolución, Mi perfil, Mis datos). "Mis datos" queda como pestaña propia para que exportar siga en 3 toques (REQ-F9-01). "Mi perfil" une Personaje, Logros y Editar perfil con una barra de secciones; "Semana y pausas" se ve como sección del Plan; se saca el pie "Más"; "Términos y privacidad" queda en el aviso y en Mis datos. Las URL no cambian | D60, REQ-F1-10, REQ-F9-01, DES-D4-03 |
| D64 | ¿Se aplica el diseño de referencia de la Biblioteca y Mi perfil? | Sí (Mauro, 2026-12-03: "Aplica ese diseño"). Solo el layout: los textos y datos de la captura son de relleno; las fotos quedan para antes del lanzamiento público (hoy, ilustración SVG o un espacio limpio). Sin avatar ni campana porque la app no los tiene | D60, REQ-F2-11, REQ-F7-11, DES-D4-11, DES-D4-12 |
| D65 | Arreglos de la prueba con amigos | Mauro (2026-12-03): sumar la máquina multiuso al equipo de casa (`[SUPUESTO]` incluye todo lo de polea más extensión de cuádriceps, curl femoral y press de pecho); en la ficha decir "Aumento de peso" en vez de "Paso"; tocar ArgFit lleva al plan; el aviso de actualizar es un recuadro abajo al centro, con los colores de la app y un borde que brilla | REQ-F1-05, REQ-F2-02, REQ-F2-06, DES-F2-02, DES-D1-04, DES-D4-03 |
| D66 | ¿Cómo se arma una rutina propia y qué muestra Evolución? | Mauro (2026-12-03), con un brief y una imagen de referencia: "Mis rutinas" con las rutinas guardadas, crear desde una división (las de PAR-58) o en blanco, grupos musculares por día, panel para añadir ejercicios sin salir del creador y resumen fijo con "Guardar rutina". Evolución con filtros Semana, Mes y 3 meses, sesiones por semana, series hechas por grupo muscular e historial reciente. Interpretación aprobada por Mauro: "Mis rutinas" va adentro de Plan (siguen 5 pestañas); el volumen se mide en series hechas del grupo principal (Mauro lo eligió); los grupos de cada día salen de sus ejercicios, no se guardan aparte; los días de la semana se siguen eligiendo en "Días de tu rutina" | REQ-F4-03, REQ-F4-19 a 23, REQ-F10-07 a 10, DES-F4-05, DES-F4-07, DES-F10-03 |
| D67 | ¿Qué ícono lleva la app en la pantalla de inicio? | Mauro (2026-12-03), con una captura de iOS que mostraba una "A": el escudo con la pesa, a todo el cuadro, sobre azul noche sin transparencia | REQ-F1-10, DES-D4-05 |
| D68 | Ajustes de la pantalla Crear rutina | Mauro (2026-12-03): sacar "Movilidad" de los grupos del panel (ya está en el tipo); decir de qué parte del cuerpo es cada ejercicio de movilidad y de postura; "Subir", "Bajar" y "Quitar" pasan a flechas y un tacho rojo de un set libre (Lucide, licencia ISC), los tres centrados e igual de separados; los ejercicios ya elegidos se muestran en un recuadro aparte que se abre y se cierra y salen de la lista general (por eso la confirmación de ejercicio repetido deja de hacer falta en el panel); un triángulo amarillo antes de cada "A tu semana le falta". Parte del cuerpo `[SUPUESTO]`: en movilidad, la zona de la ficha; en postura, su primer músculo | REQ-F4-06, REQ-F4-21, REQ-F4-22, DES-F4-07, DES-D4-13 |
| D69 | ¿Cómo se ganan los rangos de Fuerza? | Mauro (2026-12-03): mantener las letras E a S pero calibradas con percentiles, donde hay datos. Con datos de la comunidad de Strength Level (autoinformados): los percentiles 5, 20, 50, 80 y 95 son el 37, 50, 65, 82 y 100 % del estándar de PAR-25. Solo cambia Fuerza; Movilidad, Postura, Resistencia y Disciplina siguen con PAR-21. El factor por sexo de los rangos pasa a 0,85 para mujer en PAR-73 (los datos muestran 0,81 a 0,91); PAR-49 (0,70) queda solo para la carga inicial sugerida, porque subirlo subiría esa carga un 21 % (seguridad) | PAR-73, PAR-74, REQ-F7-06, REQ-F7-14, DES-D3-02 |
| D77 | ¿Qué se hace con la vuelta tras una pausa, las pausas encadenadas y Resistencia con una sola prueba? | Mauro (2026-12-07), sobre la inspección de diciembre: (1) la vuelta tras una pausa se mide por ejercicio y no por patrón, con un escalón menos si el patrón se entrenó en los últimos 13 días, por sentido físico; (2) como máximo 4 semanas de pausa en cualquier tramo de 8; (3) Resistencia con una sola prueba se muestra como provisoria, sin cambiar el puntaje. | PAR-37, PAR-56, PAR-28, REQ-F6-07, REQ-F8-06, REQ-F7-07 |
