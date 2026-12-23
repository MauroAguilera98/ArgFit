// REQ-F2-21 · TST-F2-080 · TST-F2-082 · TST-F2-083 · TST-F2-084 · TST-F2-085 · TST-F2-087 · TASK-F2-23 · TASK-F2-24 · TASK-F2-25 · TASK-D3-23 · TASK-F2-29 · DES-F2-10
// Guía para empezar (DES-F2-10): los apartados para principiantes que abre el libro de la Biblioteca, además de la guía de
// máquinas. Son datos del bundle, como la guía de máquinas: textos propios que explican lo que la app ya usa (palabras,
// patrones, primeros pasos, dolor, cómo sube la carga y los tests). No cambian ninguna regla: si una regla cambia, el test de
// la guía compara los números de "Cómo sube la carga" y de "Dolor y cuándo parar" con los de las reglas (TST-F2-084).
// [SUPUESTO] textos borrador: revisión profesional antes del lanzamiento (PAR-45)
import { TEXTO_PECHO_DESPUES, TEXTO_SENALES_ALARMA } from "./alarma";

/**
 * Un término con su explicación. En "Patrones de movimiento" lleva los ejemplos de su patrón, por id, para que el nombre
 * salga de la biblioteca y no quede viejo (TASK-F2-29).
 */
export type TerminoGuia = {
  readonly termino: string;
  readonly texto: string;
  readonly ejemplos?: { readonly patron: string; readonly ids: readonly string[] };
};

/** Un bloque de un apartado. */
export type BloqueGuia =
  | { readonly tipo: "parrafo"; readonly texto: string }
  | { readonly tipo: "lista"; readonly items: readonly string[] }
  | { readonly tipo: "terminos"; readonly items: readonly TerminoGuia[] }
  | { readonly tipo: "enlace"; readonly texto: string; readonly ruta: string }
  /** La tabla de rangos de los atributos: la dibuja la pantalla con los cortes de las reglas (PAR-21 y PAR-74). */
  | { readonly tipo: "rangos" };

export type SeccionGuia = {
  readonly titulo?: string;
  /** Va en la caja de aviso de "Cuándo parar", la misma de la ficha del ejercicio (AF-03). */
  readonly aviso?: boolean;
  readonly bloques: readonly BloqueGuia[];
};

export type ApartadoGuia = {
  /** Va en la dirección: `/biblioteca/guia/<id>`. */
  readonly id: string;
  readonly titulo: string;
  /** Una línea para el índice. */
  readonly resumen: string;
  /** Texto de salud o de técnica: borrador hasta la revisión profesional (PAR-45). */
  readonly revisionProfesional: boolean;
  readonly secciones: readonly SeccionGuia[];
};

/** La dirección del índice de la guía, la que abre el libro de la Biblioteca. */
export const RUTA_GUIA = "/biblioteca/guia";
export const rutaApartado = (id: string): string => `${RUTA_GUIA}/${id}`;

/** El texto de "Cuándo parar" de las fichas, igual en todos los ejercicios: "Dolor y cuándo parar" lo repite tal cual. */
export const TEXTO_CUANDO_PARAR =
  "Cortá el ejercicio si el dolor llega a 4 de 10 o más, o si es punzante. El cansancio del músculo es normal; el dolor en una articulación o en la espalda, no. Si se repite, consultá a un profesional.";

/** Cuándo parar por hormigueo, solo en "Dolor y cuándo parar": las fichas no lo dicen (Mauro, issue #283: "Sumalo así"). */
export const TEXTO_HORMIGUEO =
  "Pará si sentís hormigueo o adormecimiento que baja por un brazo o una pierna, o que no se va al descansar. El ardor del músculo cansado es normal, y una mano que se duerme por apretar la barra y se pasa al soltar no preocupa.";

/** Que la app no reemplaza a un profesional: cierra la caja de "Cuándo parar" de su apartado (TASK-F2-25). */
export const TEXTO_NO_REEMPLAZA =
  "La app no reemplaza a un profesional de la salud. Si tenés una lesión, o el dolor sigue después de entrenar, consultá antes de seguir.";

/** Los apartados, en el orden del índice (Mauro, 2026-12-16: "Los 6"). */
export const APARTADOS_GUIA: readonly ApartadoGuia[] = [
  {
    id: "palabras",
    titulo: "Palabras de la app",
    resumen: "Qué quiere decir cada palabra que ves al entrenar.",
    revisionProfesional: false,
    secciones: [
      {
        titulo: "Al entrenar",
        bloques: [
          {
            tipo: "terminos",
            items: [
              {
                termino: "Repetición",
                texto: "Una vez el movimiento completo, por ejemplo bajar y subir en una sentadilla.",
              },
              {
                termino: "Serie",
                texto: "Varias repeticiones seguidas, sin parar. Entre una serie y la otra descansás.",
              },
              {
                termino: "Rango de repeticiones",
                texto: "Cuántas repeticiones buscás en cada serie, por ejemplo de 8 a 12.",
              },
              {
                termino: "RIR",
                texto:
                  "Las repeticiones que te quedaban en reserva al terminar la serie: cuántas más habrías podido hacer con buena técnica. 0 es que no podías hacer ninguna más; 2, que te quedaban 2.",
              },
              {
                termino: "Descanso",
                texto: "El tiempo entre series. La app lo cuenta y te avisa cuando termina.",
              },
              {
                termino: "Por segundos",
                texto: "Ejercicios como la plancha, que se sostienen quietos: se miden en segundos y no piden RIR.",
              },
              {
                termino: "Top set y back-off",
                texto:
                  "Cuando las series van con distinto peso: la más pesada es el top set y las más livianas, back-off.",
              },
              {
                termino: "Series de aproximación",
                texto:
                  "Series livianas antes de las de trabajo, con el mismo ejercicio, para entrar en calor. Son opcionales.",
              },
            ],
          },
        ],
      },
      {
        titulo: "La carga",
        bloques: [
          {
            tipo: "terminos",
            items: [
              { termino: "Carga", texto: "El peso que movés en el ejercicio." },
              {
                termino: "Salto de peso",
                texto:
                  "Lo menos que podés sumar de una vez con tu equipo. Lo ves y lo cambiás en la ficha de cada ejercicio.",
              },
              {
                termino: "Peso más liviano",
                texto: "La carga más chica que tenés para un ejercicio, también en su ficha.",
              },
              {
                termino: "1RM estimado",
                texto:
                  "El peso que podrías levantar una sola vez, calculado con la carga, las repeticiones y el RIR de una serie. No hace falta probarlo.",
              },
              {
                termino: "Semana de descarga",
                texto: "Una semana con menos series para que el cuerpo descanse; la carga sigue igual.",
              },
            ],
          },
        ],
      },
      {
        titulo: "Tus cuidados",
        bloques: [
          {
            tipo: "terminos",
            items: [
              {
                termino: "Zona sensible",
                texto:
                  "Una parte del cuerpo que marcaste en tu perfil para cuidarla, como la rodilla o la zona lumbar.",
              },
              {
                termino: "Carga alta",
                texto: "Marca de los ejercicios que cargan mucho una de tus zonas sensibles.",
              },
              {
                termino: "Alternativa",
                texto: "Otro ejercicio del mismo patrón de movimiento que no carga esa zona.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "patrones",
    titulo: "Patrones de movimiento",
    resumen: "Los tipos de movimiento de fuerza y algunos ejemplos.",
    revisionProfesional: true,
    secciones: [
      {
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Cada ejercicio de fuerza tiene un patrón: el tipo de movimiento que hace. Una rutina completa los trabaja a todos, y la alternativa de un ejercicio siempre es del mismo patrón. En la Biblioteca los buscás con el filtro Patrón.",
          },
          {
            tipo: "terminos",
            items: [
              {
                termino: "Piernas",
                texto:
                  "Doblás rodillas y cadera a la vez, como al sentarte y pararte. Trabaja sobre todo los cuádriceps y los glúteos.",
                ejemplos: { patron: "piernas", ids: ["EJ-003", "EJ-006", "EJ-008"] },
              },
              {
                termino: "Bisagra de cadera",
                texto:
                  "Llevás la cadera atrás y adelante con la espalda firme, y las rodillas se mueven poco. Trabaja los glúteos y la parte de atrás de los muslos.",
                ejemplos: { patron: "bisagra de cadera", ids: ["EJ-020", "EJ-018", "EJ-022"] },
              },
              {
                termino: "Empuje",
                texto:
                  "Alejás el peso del cuerpo, hacia adelante o hacia arriba. Trabaja el pecho, los hombros y los tríceps.",
                ejemplos: { patron: "empuje", ids: ["EJ-028", "EJ-026", "EJ-029", "EJ-036"] },
              },
              {
                termino: "Tirón",
                texto: "Traés el peso hacia el cuerpo, de adelante o desde arriba. Trabaja la espalda y los bíceps.",
                ejemplos: { patron: "tirón", ids: ["EJ-040", "EJ-042", "EJ-047"] },
              },
              {
                termino: "Core",
                texto:
                  "Mantenés el tronco firme mientras brazos o piernas se mueven, o sostenés una posición. Trabaja el abdomen y la zona media.",
                ejemplos: { patron: "core", ids: ["EJ-058", "EJ-060", "EJ-061"] },
              },
              {
                termino: "Acondicionamiento",
                texto: "Movimiento continuo que acelera el corazón y la respiración, como pedalear.",
                ejemplos: { patron: "acondicionamiento", ids: ["EJ-063", "EJ-204"] },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "primeros-pasos",
    titulo: "Primeros pasos en el gimnasio",
    resumen: "Cómo arrancar si recién empezás.",
    revisionProfesional: true,
    secciones: [
      {
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Al principio lo que más importa es aprender bien los movimientos y volver la semana siguiente. La carga sube sola cuando estás listo.",
          },
          {
            tipo: "lista",
            items: [
              "Entrená 2 o 3 días por semana, con rutinas de cuerpo completo.",
              "La primera vez en un ejercicio, la app te sugiere una carga para empezar: el peso más liviano de tu equipo, o el 60 % de tu 1RM estimado si hiciste el test de fuerza. Ajustala para terminar todas las series con RIR 3 o más.",
              'Antes de un ejercicio nuevo, mirá en su ficha "Cómo se hace" y "Errores comunes".',
              "Hacé cada repetición controlada, sin rebotes ni tirones.",
              "Respetá el descanso entre series: la app lo cuenta por vos.",
              "Anotá el RIR con sinceridad: la app lo usa para decidir si te conviene subir la carga.",
              "Si no conocés una máquina, buscala en la guía de máquinas o preguntá en el gimnasio.",
            ],
          },
          {
            tipo: "parrafo",
            texto:
              'Sentir el músculo cansado es normal. El dolor en una articulación o en la espalda, no: en ese caso, mirá "Dolor y cuándo parar".',
          },
          { tipo: "enlace", texto: "Guía de máquinas", ruta: "/biblioteca/maquinas" },
        ],
      },
    ],
  },
  {
    id: "dolor",
    titulo: "Dolor y cuándo parar",
    resumen: "Qué dolor es normal, cuándo cortar y qué hace la app.",
    revisionProfesional: true,
    secciones: [
      {
        titulo: "Cuándo parar",
        aviso: true,
        bloques: [
          { tipo: "parrafo", texto: TEXTO_CUANDO_PARAR },
          { tipo: "parrafo", texto: TEXTO_HORMIGUEO },
          { tipo: "parrafo", texto: TEXTO_NO_REEMPLAZA },
        ],
      },
      {
        titulo: "Señales de alarma",
        aviso: true,
        bloques: [
          { tipo: "parrafo", texto: TEXTO_SENALES_ALARMA },
          { tipo: "parrafo", texto: TEXTO_PECHO_DESPUES },
        ],
      },
      {
        titulo: "Qué hace la app",
        bloques: [
          {
            tipo: "lista",
            items: [
              "En cada serie podés anotar el dolor de 0 a 10 y si es punzante.",
              "Con dolor de 4 o más, o punzante, corta el ejercicio y te ofrece una alternativa del mismo patrón. En ese patrón la carga no sube por 2 sesiones.",
              "Con dolor de 7 o más, o de 4 o más en 2 sesiones seguidas en el mismo ejercicio o en la misma zona, lo pausa hasta que confirmes y te sugiere consultar a un profesional.",
              'Si marcaste una zona sensible, los ejercicios que la cargan mucho dicen "Carga alta para" esa zona y tienen "Ver alternativa".',
            ],
          },
        ],
      },
      {
        titulo: "Tus zonas sensibles",
        bloques: [
          { tipo: "parrafo", texto: "Las cambiás cuando quieras desde tu perfil." },
          { tipo: "enlace", texto: "Ir a tu perfil", ruta: "/perfil" },
        ],
      },
    ],
  },
  {
    id: "carga",
    titulo: "Cómo sube la carga",
    resumen: "Cuándo te propone más peso y cuándo menos.",
    revisionProfesional: true,
    secciones: [
      {
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Primero sumás repeticiones con la misma carga. Cuando llegás arriba del rango con margen, la carga sube.",
          },
        ],
      },
      {
        titulo: "Cuándo sube",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Todas las series llegan al número de arriba del rango con RIR 2 o más: la sesión siguiente propone más carga.",
              "Sube de a un salto de peso: el de cada ejercicio, que ves en su ficha.",
              "Por sesión sube hasta 5 %. Si el menor salto de tu equipo pasa ese 5 %, primero te pide más repeticiones; con todas las series en 15 puede subir hasta 10 %. A veces te propone más peso con menos repeticiones.",
              "Si escribís a mano una carga que en la semana pasa el 10 %, te avisa y te pide confirmar.",
              "Con series de distinto peso, decide la más pesada.",
              "En los ejercicios por segundos no hay RIR: al llegar al tope suman 5 segundos, hasta 60, si ninguna serie de ese ejercicio tuvo dolor de más de 3 ni punzante (un dolor leve, de 1 a 3, no lo frena). Después te propone una variante más difícil.",
            ],
          },
        ],
      },
      {
        titulo: "Cuándo baja",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Si en 2 sesiones seguidas quedás debajo del rango, la carga baja un 10 %. Si completás todo pero al límite, el peso se repite.",
              "Si pasaron 14 días o más sin hacer un ejercicio, vuelve con menos carga: cuanto más larga la pausa, más baja. Con 14 a 27 días no baja si entrenaste ese patrón en los últimos 13 días.",
              "Con dolor de 4 o más, o punzante, la carga de ese patrón no sube por 2 sesiones.",
            ],
          },
        ],
      },
      {
        titulo: "Por qué importa el RIR",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Si anotás más RIR del que te quedaba, la app sube antes de tiempo. Si el cuestionario de aptitud activó el modo prudente, los topes son la mitad y para subir pide RIR 3 o más.",
          },
        ],
      },
    ],
  },
  {
    id: "tests",
    titulo: "Los tests",
    resumen: "Qué mide cada test y qué quiere decir cada rango.",
    revisionProfesional: false,
    secciones: [
      {
        bloques: [
          {
            tipo: "parrafo",
            texto: "Cada atributo tiene un puntaje de 0 a 100 y un rango, de E (el más bajo) a S (el más alto).",
          },
          {
            tipo: "terminos",
            items: [
              {
                termino: "Movilidad",
                texto:
                  "Cuánto se mueven 5 zonas del cuerpo. Te puntuás de 0 a 4 en cada lado con una guía de fotos, y cuenta el lado peor.",
              },
              {
                termino: "Postura",
                texto: "Una prueba contra la pared que mira la cabeza, los hombros y la zona lumbar.",
              },
              { termino: "Resistencia", texto: "Flexiones seguidas y segundos de plancha frontal." },
              {
                termino: "Fuerza",
                texto:
                  "Sale de tus series y de tus marcas, comparadas con tu peso corporal. Las marcas son opcionales.",
              },
              { termino: "Disciplina", texto: "No es un test: sale de los días que entrenás." },
            ],
          },
        ],
      },
      { titulo: "Los rangos", bloques: [{ tipo: "rangos" }] },
      {
        bloques: [
          {
            tipo: "parrafo",
            texto: "La app te sugiere repetir los tests cada 4 semanas para ver cómo avanzás. Nunca es obligatorio.",
          },
          { tipo: "enlace", texto: "Ver tus tests", ruta: "/evaluacion" },
        ],
      },
    ],
  },
];

export const apartadoPorId = (id: string): ApartadoGuia | undefined => APARTADOS_GUIA.find((a) => a.id === id);

/** Lo mínimo de un ejercicio que mira el control de la guía. */
type EjercicioDeLaGuia = { readonly id: string; readonly tipo: string; readonly patron: string };

/**
 * Control de la guía (TST-F2-083): cada patrón de fuerza de la biblioteca tiene su término con ejemplos, y cada ejemplo
 * existe, es de fuerza y es del patrón de su término. Devuelve los problemas, con el ejercicio y el patrón, o una lista vacía.
 */
export function controlarGuia(
  biblioteca: readonly EjercicioDeLaGuia[],
  apartados: readonly ApartadoGuia[] = APARTADOS_GUIA,
): string[] {
  const problemas: string[] = [];
  const porId = new Map(biblioteca.map((e) => [e.id, e]));
  const conEjemplos = new Set<string>();
  for (const a of apartados) {
    for (const s of a.secciones) {
      for (const b of s.bloques) {
        if (b.tipo !== "terminos") continue;
        for (const { ejemplos } of b.items) {
          if (ejemplos === undefined) continue;
          const { patron, ids } = ejemplos;
          conEjemplos.add(patron);
          if (ids.length === 0) problemas.push(`${a.id}: el patrón "${patron}" no tiene ejemplos`);
          for (const id of ids) {
            const e = porId.get(id);
            if (e === undefined) problemas.push(`${a.id}: ${id} no existe en la biblioteca (patrón "${patron}")`);
            else if (e.tipo !== "fuerza" || e.patron !== patron)
              problemas.push(`${a.id}: ${id} es de "${e.patron}", no de "${patron}"`);
          }
        }
      }
    }
  }
  const patrones = new Set(biblioteca.filter((e) => e.tipo === "fuerza").map((e) => e.patron));
  for (const p of patrones) if (!conEjemplos.has(p)) problemas.push(`el patrón "${p}" no está en la guía`);
  const ids = apartados.map((a) => a.id);
  for (const id of ids) if (ids.indexOf(id) !== ids.lastIndexOf(id)) problemas.push(`el apartado ${id} está repetido`);
  return [...new Set(problemas)];
}
