// REQ-F9-06 · REQ-F8-08 · TST-F8-019 · TST-F9-013 · TASK-D2-01
// Tipos compartidos de las filas guardadas (DES-D2-01). Solo hechos: XP, nivel, racha y logros se calculan (DES-D1-03).
// [SUPUESTO] El diseño enumera qué guarda cada tabla pero no cada campo; los nombres y tipos de abajo salen de esa
// descripción y las TASK de cada feature los afinan (con su migración si cambia el almacenamiento).
import type { DiaLogico, Instante } from "./tiempo";

export type { DiaLogico, Instante };

/** Cargas en centésimas de kg, enteras (PAR-40, DES-D2-01). */
export type Centesimas = number;
export type Unidad = "kg" | "lb";
export type TipoSesion = "fuerza" | "movilidad" | "postura";
export type EstadoSesion = "en curso" | "cargando despues" | "completa" | "incompleta";
export type Atributo = "fuerza" | "movilidad" | "postura" | "resistencia" | "disciplina";
export type ModoEjercicio = "reps" | "segundos";

export type ClaveMeta =
  | "esquema"
  | "maxAhora"
  | "generacion"
  | "ultimaExportacion"
  | "recordatorioExportarHasta"
  | "persistencia"
  | "inicio"
  | "ultimoFestejado"
  | "logrosAvisados"
  | "retestDescartado";

export type FilaMeta = { clave: ClaveMeta; valor: unknown };

export type Perfil = {
  id: "yo";
  avisoAceptado: { version: string; fecha: Instante };
  edad: number;
  objetivo: string;
  experiencia: string;
  lugar: string;
  equipo: string[];
  diasPorSemana: number;
  minutosPorSesion: number;
  trabajoSentado: boolean;
  zonasSensibles: string[];
  sexo: string;
  unidades: Unidad;
};

export type Aptitud = { id: string; fecha: Instante; respuestas: boolean[]; vistoBuenoMedico: boolean };

export type Confirmacion = {
  id: string;
  /** Tipo de decisión (mantener carga alta, desbloquear, sobre-tope, sacar zona…); lo fijan las TASK de F6 y F1. */
  tipo: string;
  ejercicioId: string;
  zona: string | null;
  fecha: Instante;
};

export type Bloqueo = { id: string; ejercicioId: string; fecha: Instante };

export type EjercicioPropio = {
  id: string;
  nombre: string;
  tipo: TipoSesion;
  patron: string;
  equipo: string;
  modo: ModoEjercicio;
  /** Paso de carga en centésimas de kg. */
  paso: Centesimas;
  zonasCargaAlta: string[];
};

export type AjusteEjercicio = { ejercicioId: string; paso: Centesimas | null; cargaMinima: Centesimas | null };

export type Rutina = { id: string; nombre: string; origen: "plantilla" | "propia" };

export type EjercicioDeRutina = {
  ejercicioId: string;
  series: number;
  repsMin: number;
  repsMax: number;
  descansoSeg: number;
};
export type VersionRutina = {
  id: string;
  rutinaId: string;
  creadaEn: Instante;
  dias: { nombre: string; ejercicios: EjercicioDeRutina[] }[];
};

export type Plan = {
  id: string;
  desde: Instante;
  versionRutinaId: string;
  diasSemana: number[];
  movimientos: { de: DiaLogico; a: DiaLogico }[];
};

export type EjercicioPlanificado = { ejercicioId: string; series: number; repsMin: number; repsMax: number };

export type Sesion = {
  id: string;
  tipo: TipoSesion;
  diaLogico: DiaLogico;
  inicio: Instante;
  fin: Instante | null;
  creadaEn: Instante;
  estado: EstadoSesion;
  versionRutinaId: string | null;
  diaDeRutina: number | null;
  fotoPlan: EjercicioPlanificado[];
  marcasHecho: string[];
  chequeoZonas: string[];
  cerradaSola: boolean;
  cargadaDespues: boolean;
};

export type Serie = {
  /** `sesionId:posición:ejercicioId:número` (DES-D2-02). */
  id: string;
  sesionId: string;
  ejercicioId: string;
  /** El de su sesión, aunque la serie se confirme pasadas las 04:00. */
  diaLogico: DiaLogico;
  carga: Centesimas;
  cargaIngresada: number;
  unidad: Unidad;
  reps: number | null;
  segundos: number | null;
  rir: number | null;
  calentamiento: boolean;
  dolor: number;
  punzante: boolean;
  zonaDolor: string | null;
  confirmadaEn: Instante;
};

export type TestFisico = {
  id: string;
  tipo: string;
  fecha: Instante;
  valores: Record<string, number>;
  completo: boolean;
  pesoCorporal: number | null;
};

export type MisionesDia = { diaLogico: DiaLogico; misiones: string[]; guardadaEn: Instante };
/** `id` = `diaLogico:misionId` (DES-D2-01). */
export type MisionHecha = { id: string; diaLogico: DiaLogico; misionId: string; hechaEn: Instante };

export type PuntajeMedido = {
  /** `atributo:diaLogico`. */
  id: string;
  atributo: Atributo;
  diaLogico: DiaLogico;
  fecha: Instante;
  puntaje: number;
  datos: Record<string, number>;
};

export type Pausa = {
  id: string;
  semanaDesde: DiaLogico;
  semanaHasta: DiaLogico;
  motivo: string;
  terminoAntes: boolean;
};

/** Todas las tablas del esquema 1 y el tipo de su fila (DES-D2-01). */
export type FilasPorTabla = {
  meta: FilaMeta;
  perfil: Perfil;
  aptitud: Aptitud;
  confirmaciones: Confirmacion;
  bloqueos: Bloqueo;
  ejerciciosPropios: EjercicioPropio;
  ajustesEjercicio: AjusteEjercicio;
  rutinas: Rutina;
  versionesRutina: VersionRutina;
  plan: Plan;
  sesiones: Sesion;
  series: Serie;
  tests: TestFisico;
  misionesDia: MisionesDia;
  misiones: MisionHecha;
  puntajesMedidos: PuntajeMedido;
  pausas: Pausa;
};

export type NombreTabla = keyof FilasPorTabla;

export const NOMBRES_TABLAS = [
  "meta",
  "perfil",
  "aptitud",
  "confirmaciones",
  "bloqueos",
  "ejerciciosPropios",
  "ajustesEjercicio",
  "rutinas",
  "versionesRutina",
  "plan",
  "sesiones",
  "series",
  "tests",
  "misionesDia",
  "misiones",
  "puntajesMedidos",
  "pausas",
] as const satisfies readonly NombreTabla[];

/** Forma del archivo exportado y de lo que migra cada `migrarAeN` (DES-D2-04): una lista de filas por tabla. */
export type DatosDelArchivo = { [T in NombreTabla]: FilasPorTabla[T][] };
