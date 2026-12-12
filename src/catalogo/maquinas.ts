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
  { id: "prensa", nombre: "Prensa de piernas", equipo: "máquina", ejercicios: ["EJ-006"] },
  { id: "smith", nombre: "Máquina Smith", tambien: "multipower", equipo: "máquina", ejercicios: ["EJ-198"] },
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
  { id: "press-pecho", nombre: "Máquina de press de pecho", equipo: "máquina", ejercicios: ["EJ-028"] },
  { id: "press-hombros", nombre: "Máquina de press de hombros", equipo: "máquina", ejercicios: ["EJ-036"] },
  {
    id: "aperturas",
    nombre: "Máquina de aperturas",
    tambien: "pec deck o contractora",
    equipo: "máquina",
    ejercicios: ["EJ-179"],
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
    ejercicios: ["EJ-201", "EJ-215"],
  },
  {
    id: "dominadas-asistidas",
    nombre: "Máquina de dominadas asistidas",
    tambien: "gravitron",
    equipo: "máquina",
    ejercicios: ["EJ-202"],
  },
  { id: "paralelas", nombre: "Paralelas", equipo: "máquina", ejercicios: ["EJ-032"] },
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
    ejercicios: ["EJ-042", "EJ-180", "EJ-214"],
  },
];

/** La dirección de la imagen de una máquina, o `undefined` si todavía no tiene. */
export function imagenDeMaquina(id: string, archivos: Readonly<Record<string, string>> = ARCHIVOS): string | undefined {
  return archivos[`./maquinas/${id}.webp`];
}

/** Las rutas de los archivos de imágenes (para el control de que cada archivo es de una máquina de la guía). */
export const ARCHIVOS_MAQUINAS: readonly string[] = Object.keys(ARCHIVOS);
