// REQ-F2-19 · TST-F2-065 · TST-F2-066 · TST-F2-067 · TASK-F2-18 · DES-F2-08
// Guía de máquinas del gimnasio (DES-F2-08): los aparatos que usan los ejercicios de la biblioteca con equipo "máquina" o
// "polea", cada uno con su nombre, el valor del filtro "Equipo" en el que aparece y los ejercicios que lo usan. Las imágenes
// las hace Mauro con un generador de imágenes: una WebP de 800 × 600 por máquina en `./maquinas/<id>.webp`. Entran en el
// empaquetado como archivo aparte (nunca dentro del JavaScript, `?no-inline`) y el service worker las guarda con el resto.
// Una máquina sin archivo muestra el lugar de la imagen vacío. Este módulo solo lo usa la pantalla de la guía, que carga en
// su propio chunk (ruta diferida), así que no pesa en el JavaScript inicial (PAR-62).
import type { EquipoEjercicio } from "../domain/tipos";

const ARCHIVOS = import.meta.glob<string>("./maquinas/*.webp", {
  query: "?no-inline",
  import: "default",
  eager: true,
});

export type Maquina = {
  /** Identificador estable y nombre del archivo de su imagen (`./maquinas/<id>.webp`). */
  readonly id: string;
  readonly nombre: string;
  /** Otros nombres con los que se la conoce en el gimnasio, para reconocerla. */
  readonly tambien?: string;
  /** El valor del filtro "Equipo" de la Biblioteca en el que aparecen sus ejercicios. */
  readonly equipo: EquipoEjercicio;
  /** Los ejercicios de la biblioteca que se hacen en ella. */
  readonly ejercicios: readonly string[];
};

/** Los equipos que la guía cubre: todo ejercicio con uno de estos equipos tiene su máquina en la guía (TST-F2-066). */
export const EQUIPOS_DE_LA_GUIA: readonly EquipoEjercicio[] = ["máquina", "polea"];

/** En el orden de la guía: primero las máquinas (piernas, pecho y hombros, espalda alta, cardio) y después las poleas. */
export const MAQUINAS: readonly Maquina[] = [
  { id: "prensa", nombre: "Prensa de piernas", equipo: "máquina", ejercicios: ["EJ-006", "EJ-229", "EJ-230"] },
  {
    id: "smith",
    nombre: "Máquina Smith",
    tambien: "multipower",
    equipo: "máquina",
    ejercicios: ["EJ-198", "EJ-218", "EJ-227", "EJ-228"],
  },
  {
    id: "hack",
    nombre: "Máquina de sentadilla hack",
    tambien: "hack squat o péndulo",
    equipo: "máquina",
    ejercicios: ["EJ-199"],
  },
  {
    id: "extension-cuadriceps",
    nombre: "Máquina de extensión de cuádriceps",
    tambien: "sillón de cuádriceps",
    equipo: "máquina",
    ejercicios: ["EJ-011"],
  },
  {
    id: "curl-femoral",
    nombre: "Máquina de curl femoral",
    tambien: "camilla de isquiotibiales",
    equipo: "máquina",
    ejercicios: ["EJ-022"],
  },
  {
    id: "abductores",
    nombre: "Máquina de abductores y aductores",
    tambien: "máquina de cadera",
    equipo: "máquina",
    ejercicios: ["EJ-014", "EJ-194"],
  },
  {
    id: "gluteos",
    nombre: "Máquina de glúteos",
    tambien: "máquina de patada de glúteo",
    equipo: "máquina",
    ejercicios: ["EJ-200"],
  },
  { id: "talones-de-pie", nombre: "Máquina de talones de pie", equipo: "máquina", ejercicios: ["EJ-012"] },
  { id: "talones-sentado", nombre: "Máquina de talones sentado", equipo: "máquina", ejercicios: ["EJ-013"] },
  { id: "press-pecho", nombre: "Máquina de press de pecho", equipo: "máquina", ejercicios: ["EJ-028", "EJ-233"] },
  { id: "press-hombros", nombre: "Máquina de press de hombros", equipo: "máquina", ejercicios: ["EJ-036"] },
  {
    id: "aperturas",
    nombre: "Máquina de aperturas",
    tambien: "pec deck o contractora",
    equipo: "máquina",
    ejercicios: ["EJ-179", "EJ-226"],
  },
  {
    id: "hiperextensiones",
    nombre: "Banco de hiperextensiones",
    tambien: "banco romano o banco de lumbares a 45 grados",
    equipo: "máquina",
    ejercicios: ["EJ-185"],
  },
  { id: "extension-lumbar", nombre: "Máquina de extensión lumbar", equipo: "máquina", ejercicios: ["EJ-186"] },
  {
    id: "remo-maquina",
    nombre: "Máquina de remo con apoyo en el pecho",
    tambien: "remo en máquina",
    equipo: "máquina",
    ejercicios: ["EJ-201", "EJ-217"],
  },
  {
    id: "dominadas-asistidas",
    nombre: "Máquina de dominadas asistidas",
    tambien: "gravitron",
    equipo: "máquina",
    ejercicios: ["EJ-202", "EJ-232"],
  },
  { id: "paralelas", nombre: "Paralelas", equipo: "máquina", ejercicios: ["EJ-032", "EJ-231"] },
  { id: "bicicleta-fija", nombre: "Bicicleta fija", equipo: "máquina", ejercicios: ["EJ-063"] },
  { id: "cinta", nombre: "Cinta de correr", tambien: "caminadora", equipo: "máquina", ejercicios: ["EJ-203"] },
  { id: "eliptico", nombre: "Elíptico", equipo: "máquina", ejercicios: ["EJ-204"] },
  {
    id: "remo-ergometro",
    nombre: "Remo ergómetro",
    tambien: "remoergómetro o máquina de remo",
    equipo: "máquina",
    ejercicios: ["EJ-205"],
  },
  {
    id: "escaladora",
    nombre: "Escaladora",
    tambien: "máquina de escalones",
    equipo: "máquina",
    ejercicios: ["EJ-206"],
  },
  {
    id: "torre-poleas",
    nombre: "Torre de poleas",
    tambien: "cruce de poleas o polea regulable",
    equipo: "polea",
    ejercicios: [
      "EJ-023",
      "EJ-033",
      "EJ-049",
      "EJ-056",
      "EJ-068",
      "EJ-069",
      "EJ-070",
      "EJ-175",
      "EJ-177",
      "EJ-183",
      "EJ-208",
      "EJ-209",
      "EJ-212",
      "EJ-213",
      "EJ-221",
      "EJ-248",
      "EJ-253",
    ],
  },
  {
    id: "jalon",
    nombre: "Máquina de jalón al pecho",
    tambien: "polea alta con asiento",
    equipo: "polea",
    ejercicios: ["EJ-047", "EJ-048"],
  },
  {
    id: "remo-sentado",
    nombre: "Remo sentado en polea",
    tambien: "polea baja con asiento",
    equipo: "polea",
    ejercicios: ["EJ-042", "EJ-180", "EJ-216"],
  },
];

export type Barra = {
  /** Identificador estable y nombre del archivo de su imagen (`./maquinas/<id>.webp`, junto a las de las máquinas). */
  readonly id: string;
  readonly nombre: string;
  readonly tambien?: string;
  /** Cuánto pesa la barra sola, sin discos. */
  readonly peso: string;
  /** Lo que se ve y la distingue de las otras, para saber cuánto pesa la que se tiene en la mano. */
  readonly comoReconocerla: string;
};

/**
 * Los tipos de barra del gimnasio (pedido de Mauro: "agrega los distintos tipos de barra y como diferenciar el peso en la
 * imagen"). Sus ejercicios están en la Biblioteca con el filtro Equipo "Barra". [SUPUESTO: los tipos, los pesos usuales y
 * cómo reconocerlas; los pesos de las barras olímpicas son los de la norma de halterofilia y los demás varían según la marca.]
 */
export const BARRAS: readonly Barra[] = [
  {
    id: "barra-olimpica",
    nombre: "Barra olímpica",
    tambien: "barra de 20",
    peso: "20 kg",
    comoReconocerla:
      "La más larga, de 2,20 m, con las puntas gruesas que giran y entran en los discos de agujero grande. Algunas tienen la tapa de la punta azul.",
  },
  {
    id: "barra-olimpica-mujeres",
    nombre: "Barra olímpica de mujeres",
    tambien: "barra de 15",
    peso: "15 kg",
    comoReconocerla:
      "Como la olímpica pero un poco más corta, de 2,01 m, y más fina donde se agarra, sin la parte rugosa del centro. Algunas tienen la tapa de la punta amarilla.",
  },
  {
    id: "barra-hexagonal",
    nombre: "Barra hexagonal",
    tambien: "trap bar",
    peso: "Entre 20 y 30 kg",
    comoReconocerla:
      "Un marco de seis lados en el que te parás adentro, con una manija a cada costado. Muchas traen el peso grabado en el marco.",
  },
  {
    id: "barra-z",
    nombre: "Barra Z",
    tambien: "barra EZ",
    peso: "Entre 7 y 12 kg",
    comoReconocerla:
      "Corta, de 1,20 m más o menos, y doblada en zigzag en el medio para agarrarla con las muñecas un poco giradas. Si tiene las puntas gruesas de la olímpica, es de las más pesadas.",
  },
  {
    id: "barra-recta-corta",
    nombre: "Barra recta corta",
    tambien: "barra común",
    peso: "Entre 6 y 10 kg",
    comoReconocerla:
      "Recta y más corta que la olímpica, de 1,50 a 1,80 m, fina de punta a punta para los discos de agujero chico, con trabas a rosca en las puntas.",
  },
  {
    id: "barras-peso-fijo",
    nombre: "Barras de peso fijo",
    tambien: "barras armadas",
    peso: "El número de sus discos, de 10 a 40 kg en general",
    comoReconocerla:
      "Barras cortas, rectas o Z, con los discos fijos, en un estante. El peso de toda la barra está escrito en los discos de las puntas y ya incluye la barra.",
  },
];

/** La dirección de la imagen de una máquina, o `undefined` si todavía no tiene. */
export function imagenDeMaquina(id: string, archivos: Readonly<Record<string, string>> = ARCHIVOS): string | undefined {
  return archivos[`./maquinas/${id}.webp`];
}

/** Las rutas de los archivos de imágenes (para el control de que cada archivo es de una máquina de la guía). */
export const ARCHIVOS_MAQUINAS: readonly string[] = Object.keys(ARCHIVOS);
