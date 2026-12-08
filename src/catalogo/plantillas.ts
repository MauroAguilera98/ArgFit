// REQ-F4-01 · REQ-F4-02 · REQ-F4-12 · TST-F4-001 · TST-F4-002 · TST-F4-003 · TST-F4-028 · TASK-F4-01 · REQ-F4-28 · TST-F4-097 · TST-F4-098 · TASK-F4-18 · TASK-F4-19
// Plantillas como datos (DES-F4-01): huecos con candidatos en orden de preferencia, días con huecos obligatorios y
// opcionales, y los 10 tipos de rutina (PAR-58). Los ids `EJ-…` son los de la biblioteca aprobada.

export type ClaseHueco = "P" | "A" | "C";

/** Rangos por defecto de cada clase (DES-F4-01): reps y descanso en segundos. */
export const CLASES: Readonly<Record<ClaseHueco, { repsMin: number; repsMax: number; descansoSeg: number }>> = {
  P: { repsMin: 6, repsMax: 10, descansoSeg: 90 },
  A: { repsMin: 10, repsMax: 15, descansoSeg: 60 },
  C: { repsMin: 20, repsMax: 45, descansoSeg: 60 },
};

/** PAR-76 (D111): los principales con barra descansan más, porque ahí la carga es la más alta de la sesión. */
export const DESCANSO_PRINCIPAL_CON_BARRA_SEG = 150;
export const PRINCIPALES_CON_BARRA: ReadonlySet<string> = new Set([
  "EJ-001",
  "EJ-002",
  "EJ-015",
  "EJ-025",
  "EJ-034",
  "EJ-039",
  "EJ-064",
]);

/** Descanso de un ejercicio en un hueco: el de la clase, salvo un principal con barra en un hueco principal (PAR-76, D111). */
export function descansoDe(ejercicioId: string, clase: ClaseHueco): number {
  return clase === "P" && PRINCIPALES_CON_BARRA.has(ejercicioId)
    ? DESCANSO_PRINCIPAL_CON_BARRA_SEG
    : CLASES[clase].descansoSeg;
}

export type IdHueco =
  | "PIE_A"
  | "PIE_B"
  | "PIE_ACC"
  | "BIS_A"
  | "BIS_B"
  | "BIS_ACC"
  | "EMP_H"
  | "EMP_V"
  | "EMP_INC"
  | "PEC_ACC"
  | "HOM_LAT"
  | "TRI"
  | "TIR_H"
  | "TIR_V"
  | "TIR_POST"
  | "BIC"
  | "GEM"
  | "CORE1"
  | "CORE2";

export type Hueco = { id: IdHueco; nombre: string; candidatos: readonly string[] };

export const HUECOS: Readonly<Record<IdHueco, Hueco>> = {
  PIE_A: {
    id: "PIE_A",
    nombre: "Piernas principal A",
    candidatos: ["EJ-001", "EJ-003", "EJ-006", "EJ-010", "EJ-004", "EJ-005"],
  },
  PIE_B: {
    id: "PIE_B",
    nombre: "Piernas principal B",
    candidatos: ["EJ-006", "EJ-007", "EJ-010", "EJ-008", "EJ-004", "EJ-005"],
  },
  PIE_ACC: {
    id: "PIE_ACC",
    nombre: "Piernas accesorio",
    candidatos: ["EJ-014", "EJ-074", "EJ-072", "EJ-008"],
  },
  BIS_A: {
    id: "BIS_A",
    nombre: "Bisagra principal A",
    candidatos: ["EJ-015", "EJ-064", "EJ-018", "EJ-017", "EJ-019", "EJ-020"],
  },
  BIS_B: {
    id: "BIS_B",
    nombre: "Bisagra principal B",
    candidatos: ["EJ-017", "EJ-018", "EJ-019", "EJ-024", "EJ-021", "EJ-020"],
  },
  BIS_ACC: {
    id: "BIS_ACC",
    nombre: "Bisagra accesorio",
    candidatos: ["EJ-022", "EJ-075", "EJ-019", "EJ-021", "EJ-020"],
  },
  EMP_H: {
    id: "EMP_H",
    nombre: "Empuje horizontal",
    candidatos: ["EJ-025", "EJ-026", "EJ-028", "EJ-030", "EJ-038", "EJ-029", "EJ-031"],
  },
  EMP_V: {
    id: "EMP_V",
    nombre: "Empuje vertical",
    candidatos: ["EJ-034", "EJ-035", "EJ-036", "EJ-031", "EJ-038"],
  },
  EMP_INC: {
    id: "EMP_INC",
    nombre: "Empuje inclinado",
    candidatos: ["EJ-027", "EJ-028", "EJ-071", "EJ-031", "EJ-038", "EJ-029"],
  },
  PEC_ACC: {
    id: "PEC_ACC",
    nombre: "Pecho accesorio",
    candidatos: ["EJ-033", "EJ-027", "EJ-031", "EJ-029"],
  },
  HOM_LAT: { id: "HOM_LAT", nombre: "Hombro lateral", candidatos: ["EJ-070", "EJ-037"] },
  TRI: { id: "TRI", nombre: "Tríceps", candidatos: ["EJ-056", "EJ-057"] },
  TIR_H: {
    id: "TIR_H",
    nombre: "Tirón horizontal",
    candidatos: ["EJ-039", "EJ-042", "EJ-040", "EJ-041", "EJ-043", "EJ-065", "EJ-066"],
  },
  TIR_V: {
    id: "TIR_V",
    nombre: "Tirón vertical",
    candidatos: ["EJ-044", "EJ-047", "EJ-048", "EJ-046", "EJ-067", "EJ-065", "EJ-041", "EJ-043"],
  },
  TIR_POST: {
    id: "TIR_POST",
    nombre: "Hombro posterior",
    candidatos: ["EJ-049", "EJ-050", "EJ-066"],
  },
  BIC: { id: "BIC", nombre: "Bíceps", candidatos: ["EJ-053", "EJ-068", "EJ-054"] },
  GEM: { id: "GEM", nombre: "Pantorrillas", candidatos: ["EJ-013", "EJ-012"] },
  CORE1: {
    id: "CORE1",
    nombre: "Core 1",
    candidatos: ["EJ-060", "EJ-062", "EJ-058", "EJ-061"],
  },
  CORE2: {
    id: "CORE2",
    nombre: "Core 2",
    candidatos: ["EJ-062", "EJ-059", "EJ-077", "EJ-061", "EJ-058"],
  },
};

/** Clase de cada hueco (P principal, A accesorio, C core) según el día en que aparece (DES-F4-01, tabla de días). */
export type HuecoDeDia = { hueco: IdHueco; clase: ClaseHueco };

export type IdDia =
  | "CC_U"
  | "CC_A"
  | "CC_B"
  | "TORSO_A"
  | "TORSO_B"
  | "PIERNAS_A"
  | "PIERNAS_B"
  | "PUSH_A"
  | "PUSH_B"
  | "PULL_A"
  | "PULL_B";

/** Qué patrones tiene que cubrir cada clase de día (REQ-F4-02). `o` = alcanza con cualquiera de la lista. */
export type Requisito = readonly (readonly string[])[];

export type DiaDePlantilla = {
  id: IdDia;
  nombre: string;
  obligatorios: readonly HuecoDeDia[];
  opcionales: readonly HuecoDeDia[];
  requisito: Requisito;
};

const h = (hueco: IdHueco, clase: ClaseHueco): HuecoDeDia => ({ hueco, clase });
const REQ_CC: Requisito = [["piernas", "bisagra de cadera"], ["empuje"], ["tirón"]];
const REQ_TORSO: Requisito = [["empuje"], ["tirón"]];
const REQ_PIERNAS: Requisito = [["piernas"], ["bisagra de cadera"]];
const REQ_PUSH: Requisito = [["empuje"]];
const REQ_PULL: Requisito = [["tirón"]];

export const DIAS: Readonly<Record<IdDia, DiaDePlantilla>> = {
  CC_U: {
    id: "CC_U",
    nombre: "Cuerpo completo",
    obligatorios: [h("PIE_A", "P"), h("EMP_H", "P"), h("TIR_V", "P"), h("BIS_A", "P"), h("CORE1", "C")],
    opcionales: [h("TIR_H", "P"), h("EMP_V", "P"), h("HOM_LAT", "A"), h("BIC", "A"), h("TRI", "A")],
    requisito: REQ_CC,
  },
  CC_A: {
    id: "CC_A",
    nombre: "Cuerpo completo A",
    obligatorios: [h("PIE_A", "P"), h("EMP_H", "P"), h("TIR_H", "P"), h("BIS_ACC", "A"), h("CORE1", "C")],
    opcionales: [h("EMP_V", "P"), h("HOM_LAT", "A"), h("BIC", "A"), h("TRI", "A"), h("GEM", "A")],
    requisito: REQ_CC,
  },
  CC_B: {
    id: "CC_B",
    nombre: "Cuerpo completo B",
    obligatorios: [h("BIS_A", "P"), h("EMP_V", "P"), h("TIR_V", "P"), h("PIE_B", "A"), h("CORE2", "C")],
    opcionales: [h("EMP_INC", "A"), h("TIR_POST", "A"), h("TRI", "A"), h("BIC", "A"), h("PIE_ACC", "A")],
    requisito: REQ_CC,
  },
  TORSO_A: {
    id: "TORSO_A",
    nombre: "Torso A",
    obligatorios: [h("EMP_H", "P"), h("TIR_H", "P")],
    opcionales: [h("EMP_V", "P"), h("TIR_V", "P"), h("HOM_LAT", "A"), h("BIC", "A"), h("TRI", "A"), h("TIR_POST", "A")],
    requisito: REQ_TORSO,
  },
  TORSO_B: {
    id: "TORSO_B",
    nombre: "Torso B",
    obligatorios: [h("EMP_V", "P"), h("TIR_V", "P")],
    opcionales: [
      h("EMP_INC", "A"),
      h("TIR_H", "P"),
      h("TIR_POST", "A"),
      h("TRI", "A"),
      h("BIC", "A"),
      h("PEC_ACC", "A"),
    ],
    requisito: REQ_TORSO,
  },
  PIERNAS_A: {
    id: "PIERNAS_A",
    nombre: "Piernas A",
    obligatorios: [h("PIE_A", "P"), h("BIS_A", "P"), h("CORE1", "C")],
    opcionales: [h("PIE_B", "A"), h("BIS_ACC", "A"), h("GEM", "A"), h("PIE_ACC", "A"), h("CORE2", "C")],
    requisito: REQ_PIERNAS,
  },
  PIERNAS_B: {
    id: "PIERNAS_B",
    nombre: "Piernas B",
    obligatorios: [h("PIE_B", "P"), h("BIS_B", "P"), h("CORE2", "C")],
    opcionales: [h("PIE_ACC", "A"), h("BIS_ACC", "A"), h("GEM", "A"), h("CORE1", "C")],
    requisito: REQ_PIERNAS,
  },
  PUSH_A: {
    id: "PUSH_A",
    nombre: "Push A",
    obligatorios: [h("EMP_H", "P"), h("EMP_V", "P")],
    opcionales: [h("EMP_INC", "A"), h("HOM_LAT", "A"), h("TRI", "A"), h("PEC_ACC", "A")],
    requisito: REQ_PUSH,
  },
  PUSH_B: {
    id: "PUSH_B",
    nombre: "Push B",
    obligatorios: [h("EMP_V", "P"), h("EMP_INC", "P")],
    opcionales: [h("EMP_H", "A"), h("HOM_LAT", "A"), h("TRI", "A"), h("PEC_ACC", "A")],
    requisito: REQ_PUSH,
  },
  PULL_A: {
    id: "PULL_A",
    nombre: "Pull A",
    obligatorios: [h("TIR_V", "P"), h("TIR_H", "P")],
    opcionales: [h("TIR_POST", "A"), h("BIC", "A"), h("CORE1", "C")],
    requisito: REQ_PULL,
  },
  PULL_B: {
    id: "PULL_B",
    nombre: "Pull B",
    obligatorios: [h("TIR_H", "P"), h("TIR_V", "P")],
    opcionales: [h("TIR_POST", "A"), h("BIC", "A"), h("CORE2", "C")],
    requisito: REQ_PULL,
  },
};

export type IdTipo = "T1" | "T2" | "T3a" | "T3b" | "T3c" | "T4a" | "T4b" | "T5a" | "T5b" | "T6";

export type TipoDeRutina = { id: IdTipo; dias: number; nombre: string; sesiones: readonly IdDia[] };

/** Los 10 tipos de PAR-58, en el orden de la tabla: el primero de cada cantidad de días es el recomendado. */
export const TIPOS: readonly TipoDeRutina[] = [
  { id: "T1", dias: 1, nombre: "Cuerpo completo", sesiones: ["CC_U"] },
  { id: "T2", dias: 2, nombre: "Cuerpo completo A y B", sesiones: ["CC_A", "CC_B"] },
  { id: "T3a", dias: 3, nombre: "Cuerpo completo A, B y A", sesiones: ["CC_A", "CC_B", "CC_A"] },
  { id: "T3b", dias: 3, nombre: "Push, pull y piernas", sesiones: ["PUSH_A", "PULL_A", "PIERNAS_A"] },
  { id: "T3c", dias: 3, nombre: "Torso, piernas y cuerpo completo", sesiones: ["TORSO_A", "PIERNAS_A", "CC_B"] },
  {
    id: "T4a",
    dias: 4,
    nombre: "Torso y piernas dos veces",
    sesiones: ["TORSO_A", "PIERNAS_A", "TORSO_B", "PIERNAS_B"],
  },
  {
    id: "T4b",
    dias: 4,
    nombre: "Cuerpo completo cuatro veces",
    sesiones: ["CC_A", "CC_B", "CC_A", "CC_B"],
  },
  {
    id: "T5a",
    dias: 5,
    nombre: "Torso y piernas + push, pull y piernas",
    sesiones: ["TORSO_A", "PIERNAS_A", "PUSH_A", "PULL_A", "PIERNAS_B"],
  },
  {
    id: "T5b",
    dias: 5,
    nombre: "Push, pull y piernas + torso y piernas",
    sesiones: ["PUSH_A", "PULL_A", "PIERNAS_A", "TORSO_B", "PIERNAS_B"],
  },
  {
    id: "T6",
    dias: 6,
    nombre: "Push, pull y piernas dos veces",
    sesiones: ["PUSH_A", "PULL_A", "PIERNAS_A", "PUSH_B", "PULL_B", "PIERNAS_B"],
  },
];

export const tipoPorId = (id: string): TipoDeRutina | undefined => TIPOS.find((t) => t.id === id);
