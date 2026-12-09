# Huecos de la Biblioteca (para buscar ejercicios más adelante)

Pedido de Mauro (2026-12-09, PR #141): separar las combinaciones de filtros que hoy no tienen ningún ejercicio, para sumar ejercicios en el futuro. Medido sobre los 167 ejercicios (83 de fuerza, 72 de movilidad, 12 de postura) con los filtros de REQ-F2-04. En la app estas combinaciones no se ofrecen (la opción no aparece en la lista), así que nadie llega a una lista vacía.

Sumar ejercicios es contenido de salud: lo decide Mauro y pasa por la revisión profesional (PAR-45).

## 1. Parte del cuerpo sin ejercicios, por tipo

| Tipo | Partes sin ningún ejercicio | Partes con muy pocos |
|---|---|---|
| Fuerza | Columna torácica, Cuello | Cadera (1), Aductores (2), Espalda baja (2), Antebrazos y muñecas (3), Pantorrillas y tobillos (4) |
| Movilidad | Bíceps, Espalda baja | Cuádriceps (1), Tríceps (1), Abdomen (2), Cuello (3) |
| Postura | Aductores, Antebrazos y muñecas, Bíceps, Cadera, Columna torácica, Cuádriceps, Isquiotibiales, Pantorrillas y tobillos, Pecho, Tríceps | Cuello (1), Espalda baja (1), Abdomen (2) |

Para mirar primero `[SUPUESTO]`: movilidad de espalda baja, postura de cadera, columna torácica y pecho, y fuerza de cuello. El resto de los huecos de postura y la movilidad de bíceps no parecen faltar.

## 2. Equipo sin ejercicios, por tipo

| Tipo | Equipo sin ningún ejercicio |
|---|---|
| Fuerza | Ninguno |
| Movilidad | Barra, Mancuernas, Máquina, Polea |
| Postura | Barra, Barra de dominadas, Mancuernas, Máquina, Polea |

Movilidad y postura se hacen casi todo con peso corporal o bandas: estos huecos son esperables.

## 3. Patrón de fuerza sin ejercicios, por equipo

| Patrón | Equipo sin ningún ejercicio |
|---|---|
| Acondicionamiento | Todos menos Máquina (hay 1 solo ejercicio: bicicleta fija) |
| Bisagra de cadera | Barra de dominadas |
| Core | Barra, Máquina, Polea |
| Empuje | Barra de dominadas |
| Piernas | Barra de dominadas, Polea |
| Tirón | Máquina |

Para mirar primero `[SUPUESTO]`: acondicionamiento sin máquina (quien entrena en casa no tiene ninguno), tirón en máquina y core en polea.

## 4. Fuerza: parte del cuerpo sin ejercicios, por equipo

| Parte | Equipo sin ningún ejercicio de fuerza |
|---|---|
| Abdomen | Máquina, Polea |
| Aductores | Todos menos Mancuernas |
| Antebrazos y muñecas | Todos menos Mancuernas |
| Bíceps | Máquina |
| Cadera | Todos menos Barra de dominadas |
| Cuádriceps | Barra de dominadas, Polea |
| Espalda | Máquina |
| Espalda baja | Todos menos Barra y Peso corporal |
| Glúteos, Hombros, Pecho, Tríceps | Barra de dominadas |
| Isquiotibiales | Barra de dominadas, Polea |
| Pantorrillas y tobillos | Bandas, Barra, Barra de dominadas, Polea |

## El filtro que se esconde

"Patrón" no se muestra con el tipo "Movilidad" ni "Postura": el patrón es de los ejercicios de fuerza, así que no es un hueco para llenar.
