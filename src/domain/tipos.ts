// REQ-F9-06 · REQ-F8-08 · REQ-F7-05 · REQ-F6-12 · TST-F8-019 · TST-F9-013 · TST-F7-013 · TST-F6-041 · TST-F6-056 · TST-F6-057 · TST-F6-058 · TST-F6-059 · TST-F6-060 · TASK-D2-01 · TASK-D3-01 · TASK-D3-03 · TASK-F2-01 · TASK-F1-01 · TASK-D3-09 · TASK-D3-12 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-059 · TST-F1-062 · TST-F1-067 · TASK-F1-08 · TASK-F1-09 · REQ-F1-16 · TASK-F1-07 · REQ-F3-02 · TST-F3-028 · TASK-F3-06 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TASK-D3-13 · REQ-F1-20 · TST-F1-074 · TASK-F1-11 · REQ-F8-11 · TST-F8-035 · TASK-F8-04 · TASK-D1-06 · REQ-F4-36 · TST-F4-139 · TASK-F4-30 · TST-F1-102 · TASK-F1-15 · TST-F6-068 · TASK-D3-15
// REQ-F6-01 · REQ-F6-15 · TST-F6-091 · TST-F6-099 · TASK-D3-17
// REQ-F9-15 · REQ-F8-06 · TST-F9-067 · TST-F9-069 · TASK-D2-10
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
  | "retestDescartado"
  /** Chequeo de zonas de un día en que la persona eligió "Descansar hoy" (no crea sesión): `{ diaLogico, chequeo }`. */
  | "chequeoDescanso"
  /** `true` cuando las filas de Postura de `puntajesMedidos` ya se recalcularon sin la pelvis (D119, una sola vez). */
  | "posturaSinPelvis"
  /** `true` cuando Fuerza y Disciplina de `puntajesMedidos` ya se rehicieron con la regla de D154 (una sola vez). */
  | "puntajesAlDia"
  /** Semanas de descarga (REQ-F6-17, DES-D3-09): lista de lunes (días lógicos) sin repetir; viaja en el respaldo. */
  | "descargas";

export type FilaMeta = { clave: ClaveMeta; valor: unknown };

export type Perfil = {
  id: "yo";
  avisoAceptado: { version: string; fecha: Instante };
  /**
   * D146 (REQ-F9-15): la persona dijo una edad de 18 a 100 (PAR-48). La edad exacta no se guarda: solo esta marca, que
   * existe siempre que hay perfil. Los perfiles del esquema 2 traían `edad` y la migración 3 la cambia por la marca.
   */
  mayorDeEdad: true;
  objetivo: string;
  experiencia: string;
  lugar: string;
  equipo: string[];
  diasPorSemana: number;
  minutosPorSesion: number;
  trabajoSentado: boolean;
  zonasSensibles: string[];
  /** Condiciones declaradas (REQ-F1-18, D114): `[]` sin responder, `["ninguna"]` o los ids de `catalogo/condiciones`. */
  condiciones: string[];
  /** Hora a la que quiere entrenar (REQ-F1-19, D115): `""` sin horario o `"HH:MM"` de 24 horas. */
  horaEntrenamiento: string;
  sexo: string;
  unidades: Unidad;
  /**
   * `true` si la persona apagó las series de aproximación (REQ-F1-16, DES-F1-05). Si falta, la app las propone (D159).
   * Reemplaza a `seriesAproximacion`, donde "no" era también no haber elegido: los perfiles viejos quedan prendidos.
   */
  sinAproximacion?: boolean;
  /**
   * Barra y discos para la calculadora de discos (REQ-F1-20, DES-F1-07). Opcional, como `sinAproximacion`: si falta, o
   * si su unidad no es `unidades`, valen los valores por defecto de la unidad actual (`domain/discos.ts`).
   */
  barraDiscos?: BarraDiscos;
};

/** Barra y discos guardados, en centésimas de `unidad`; `discos`, de mayor a menor y sin repetir (DES-F1-07). */
export type BarraDiscos = { unidad: Unidad; barra: number; discos: number[] };

export type Aptitud = {
  id: string;
  fecha: Instante;
  respuestas: boolean[];
  vistoBuenoMedico: boolean;
  /** Fecha en que la persona confirmó el visto bueno de un médico (REQ-F1-04). [SUPUESTO] campo opcional: no cambia el esquema. */
  vistoBuenoEn?: Instante;
  /**
   * TASK-F1-15: la pregunta de embarazo no estuvo a la vista al responder (sexo "hombre") y su respuesta va en `false`.
   * Solo existe con `true`; una fila sin el campo (también las de antes de TASK-F1-15) mostró las 7 preguntas. Si el sexo
   * pasa después a otro valor, falta esa pregunta y se vuelve a pedir el cuestionario (`domain/aptitud.ts`).
   * [SUPUESTO] campo opcional sin índice: no cambia el esquema ni pide migración.
   */
  sinEmbarazo?: true;
};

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
  /** Respuesta explícita: una o más zonas, o `["ninguna"]`. Una lista vacía es "sin responder" y no se guarda. */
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
/** Los minutos, el nivel y el lugar del perfil con que la app armó una plantilla (D161). */
export type ArmadaCon = { minutos: number; nivel: string; lugar: string };

export type VersionRutina = {
  id: string;
  rutinaId: string;
  creadaEn: Instante;
  dias: { nombre: string; ejercicios: EjercicioDeRutina[] }[];
  /**
   * La persona eligió sumar (true) o no (false) el refuerzo de postura al armar la rutina (REQ-F4-36, D130). Sin índice y
   * sin migración: ausente = sin elección, vale la regla anterior (REQ-F4-05).
   */
  refuerzoPostura?: boolean;
  /**
   * D143 (REQ-F2-20): las unidades del catálogo con que se guardó (`UNIDADES_CATALOGO`). Sin índice ni migración; ausente
   * = antes de D143, con las planchas por repeticiones: al leerla toman el rango por defecto en segundos.
   */
  unidadesCatalogo?: number;
  /**
   * D156 (REQ-F4-39): el objetivo del perfil con que la app armó esta plantilla. Sin índice ni migración; ausente = antes de
   * D156 o una rutina propia, armada como "equilibrado".
   */
  objetivo?: string;
  /** D161 (REQ-F4-08): con qué minutos, nivel y lugar se armó. Sin índice ni migración; ausente = no se sabe, o es propia. */
  armadaCon?: ArmadaCon;
};

export type Plan = {
  id: string;
  desde: Instante;
  versionRutinaId: string;
  diasSemana: number[];
  /** Días de movilidad y postura elegidos (REQ-F4-11, D61); sin el campo valen los propuestos. */
  diasMovilidad?: number[];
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
  /**
   * Sesión de fuerza empezada con la foto de una semana de descarga (REQ-F6-17, DES-D3-09): la mitad de las series. La
   * progresión la cuenta como cualquier otra, salvo que nunca habilita una suba ni cuenta como mala. Sin índice; ausente =
   * normal.
   */
  descarga?: boolean;
  /**
   * D142 `[SUPUESTO D142]` (REQ-F6-02): el objetivo por segundos que se mostró al elegir un ejercicio por segundos como
   * alternativa por dolor en esta sesión, uno por ejercicio (el menor si se eligió en dos puestos). Es el tope vigente de
   * ese ejercicio en la sesión: la siguiente arranca de ahí (una sesión como alternativa no sube el tope). Sin índice ni
   * migración; ausente = ninguno.
   */
  objetivosAlternativa?: ObjetivoSegundos[];
  /**
   * D143 (REQ-F2-20): las unidades del catálogo con que se guardó (`UNIDADES_CATALOGO`). Sin índice ni migración; ausente
   * = antes de D143: la foto y las series de un ejercicio que pasó a segundos son de repeticiones.
   */
  unidadesCatalogo?: number;
};

/** D142: el rango de un ejercicio por segundos fijado en una sesión (tope = `repsMax`, en segundos). */
export type ObjetivoSegundos = { ejercicioId: string; repsMin: number; repsMax: number };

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
  /**
   * Repeticiones de cada lado en un ejercicio a un lado (REQ-F5-27, D140), solo si la persona las anotó. Con lados, `reps`
   * es la del lado peor (la menor): la progresión, el 1RM y los puntajes leen `reps` y cuentan ese lado. Sin índice ni
   * migración; ausente = las reps valen para cada lado, como en las series de antes.
   */
  porLado?: RepsPorLado;
};

/** Repeticiones de cada lado de una serie a un lado (REQ-F5-27): izquierdo y derecho, de 1 a 100 cada uno (PAR-40). */
export type RepsPorLado = { izq: number; der: number };

export type TestFisico = {
  id: string;
  tipo: string;
  fecha: Instante;
  valores: Record<string, number>;
  completo: boolean;
  pesoCorporal: number | null;
};

export type MisionesDia = {
  diaLogico: DiaLogico;
  misiones: string[];
  guardadaEn: Instante;
  /**
   * Claves de las marcas del calentamiento, del cierre y de la vuelta a la calma de la última sesión terminada del día (M02
   * y M03): hace falta para reevaluar al editar o borrar. `calma` falta en las filas de antes de D124.
   */
  claves?: { cal: string[]; cierre: string[]; calma?: string[] };
  /**
   * Claves de los bloques de cada sesión de fuerza terminada del día, por id de sesión (DES-F8-03). Un bloque se cumple
   * con las claves de su propia sesión; las filas de antes de D124 no lo tienen y no dan bloques (sin XP retroactiva).
   */
  clavesPorSesion?: Record<string, ClavesDeSesion>;
};
/** Claves de las marcas de los tres bloques de una sesión de fuerza (`cal:EJ-…`, `cierre:EJ-…`, `calma:EJ-…`). */
export type ClavesDeSesion = { cal: string[]; cierre: string[]; calma: string[] };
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

/**
 * D146 (REQ-F8-06, REQ-F9-15): el motivo de una pausa es una de estas opciones, nunca texto libre. `""` es "Sin motivo"
 * (el motivo es opcional). Los textos visibles están en `domain/semana.ts`.
 */
export const MOTIVOS_PAUSA = ["", "viaje", "lesion", "enfermedad", "otro"] as const;
export type MotivoPausa = (typeof MOTIVOS_PAUSA)[number];

export type Pausa = {
  id: string;
  semanaDesde: DiaLogico;
  semanaHasta: DiaLogico;
  motivo: MotivoPausa;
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

// ---------------------------------------------------------------------------------------------------------------
// Motor de reglas (D3). [SUPUESTO] Estos tipos y el orden fijo se agregan acá (lote 2): `tipos.ts` es el lugar único
// de los tipos del dominio (evidencia-tst §3) y las TASK de D3 no listan un archivo de tipos propio.
// ---------------------------------------------------------------------------------------------------------------

/** Orden fijo de sesiones (DES-D3, reglas comunes): (día lógico, inicio, id). Compara cadenas por unidades de código. */
export function compararSesiones(
  a: Pick<Sesion, "diaLogico" | "inicio" | "id">,
  b: Pick<Sesion, "diaLogico" | "inicio" | "id">,
): number {
  if (a.diaLogico !== b.diaLogico) return a.diaLogico < b.diaLogico ? -1 : 1;
  if (a.inicio !== b.inicio) return a.inicio < b.inicio ? -1 : 1;
  if (a.id !== b.id) return a.id < b.id ? -1 : 1;
  return 0;
}

export function ordenarSesiones<T extends Pick<Sesion, "diaLogico" | "inicio" | "id">>(sesiones: readonly T[]): T[] {
  return [...sesiones].sort(compararSesiones);
}

/** Posición del ejercicio en la foto del plan y número de serie, leídos del final del id (`sesionId:posición:ejercicioId:número`). */
export function posicionYNumero(serie: Pick<Serie, "id">): { posicion: number; numero: number } {
  const partes = serie.id.split(":");
  const numero = Number(partes[partes.length - 1]);
  const posicion = Number(partes[partes.length - 3]);
  return { posicion: Number.isFinite(posicion) ? posicion : 0, numero: Number.isFinite(numero) ? numero : 0 };
}

/** Orden fijo de series: (orden de su sesión, posición del ejercicio, número de serie, id). */
export function ordenarSeries(series: readonly Serie[], sesiones: readonly Sesion[]): Serie[] {
  const lugar = new Map<string, number>();
  ordenarSesiones(sesiones).forEach((s, i) => {
    lugar.set(s.id, i);
  });
  const clave = (s: Serie) => lugar.get(s.sesionId) ?? Number.MAX_SAFE_INTEGER;
  return [...series].sort((a, b) => {
    if (clave(a) !== clave(b)) return clave(a) - clave(b);
    const pa = posicionYNumero(a);
    const pb = posicionYNumero(b);
    if (pa.posicion !== pb.posicion) return pa.posicion - pb.posicion;
    if (pa.numero !== pb.numero) return pa.numero - pb.numero;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/** Modo de carga de un ejercicio: con carga en kg, o sin carga (peso corporal, bandas) por repeticiones o por segundos. */
export type ModoCarga = "kg" | "reps" | "segundos";

/** Lo que las reglas de carga necesitan de un ejercicio (biblioteca o propio), ya con el paso del equipo resuelto. */
export type EjercicioCarga = {
  id: string;
  patron: string;
  modo: ModoCarga;
  /** Paso del equipo en centésimas de kg (`pasoDe`); en ejercicios sin kg no se usa. */
  paso: Centesimas;
  /** Carga mínima del equipo en centésimas de kg. */
  cargaMinima: Centesimas;
  /** Zonas para las que el ejercicio es de carga alta (etiquetas de la ficha, PAR-43). */
  cargaAltaPara: string[];
  /** Estándar de PAR-25 en milésimas de peso corporal (2,5 = 2500); null si el ejercicio no tiene. */
  estandar: number | null;
  /** Sin estándar, la fracción de peso corporal de la que sale la primera carga, en milésimas (D157); null o ausente, la mínima. */
  partida?: number | null;
};

export type Desbloqueo = { ejercicioId: string; fecha: Instante };

/** Repeticiones mínimas y máximas de un ejercicio en un día de la rutina. */
export type RangoReps = { repsMin: number; repsMax: number };

export type ContextoCarga = {
  zonasDeclaradas: string[];
  modoPrudente: boolean;
  /** ejercicioId → patrón, para leer el historial del patrón (freno por dolor, pausas). */
  patrones: Record<string, string>;
  desbloqueos: Desbloqueo[];
  experiencia: string;
  sexo: string;
  /** Último peso corporal en kg (PAR-40: 30 a 250), o null. */
  pesoCorporal: number | null;
  /** Marca de fuerza del test (F3) para este ejercicio: 1RM estimado en centésimas de kg, o null. */
  marca1RM: Centesimas | null;
  /** Rango de la rutina con la fecha de su versión, para cuando es más nueva que la última sesión. */
  rutina: { repsMin: number; repsMax: number; creadaEn: Instante } | null;
  /** Los rangos que este ejercicio tiene en los días de la rutina vigente: cada uno lleva su propio peso (D160). */
  otrosRangos?: readonly RangoReps[];
  /**
   * D142 `[SUPUESTO D142]`: `rutina` es el rango del propio puesto del ejercicio (el plan del día), no el de un puesto que
   * reemplaza como alternativa por dolor. Con `true`, por segundos, una última sesión donde fue solo alternativa no le
   * deja más que su tope propio (TST-F6-126). Ausente = no se sabe: sin ese acote.
   */
  rutinaPropia?: boolean;
  /**
   * Zonas no declaradas en las que dolió (4 o más o punzante) y el instante de la última serie (D38): durante 14 días
   * los ejercicios de carga alta para esa zona van en modo estricto. Se saca de las series guardadas.
   */
  zonasDolor?: { zona: string; fecha: Instante }[];
  /**
   * REQ-F6-17: la semana actual es de descarga. Con `true` no se sube, igual que con una sesión de descarga en curso
   * (DES-D3-09). Ausente = no.
   */
  enDescarga?: boolean;
  /**
   * D156: el ejercicio que sigue si este queda corto (llegó al tope) o grande (dos sesiones sin llegar al mínimo), ya filtrado
   * para la persona (`varianteDe`). `null` = no hay ninguno; ausente = no se buscó. En los dos casos el texto no nombra ninguno.
   */
  variantes?: { masFacil: VarianteConNombre | null; masDificil: VarianteConNombre | null };
  /** D163: los ejercicios sin kg de los que este es el paso siguiente (`vieneDe`): dicen con qué fuerza llega un principiante. */
  vieneDe?: readonly string[];
};

/** Un ejercicio que la app puede nombrar como el paso siguiente (D156). */
export type VarianteConNombre = { ejercicioId: string; nombre: string };

export type ReglaCarga =
  | "primera-vez"
  | "doble-progresion"
  | "salto-minimo"
  | "salto-menos-reps"
  | "salto-holgura"
  | "misma-carga"
  | "sube-rango"
  | "tope-semanal"
  | "bajada-mala-sesion"
  | "bajada-pausa"
  | "bajada-desbloqueo"
  | "freno-dolor"
  | "reloj-atrasado"
  | "sin-plan"
  | "descarga"
  | "sin-dato"
  | "sin-sugerencia";

export type BajadaCarga = { regla: ReglaCarga; carga: Centesimas; porcentaje: number };

export type Sugerencia = {
  /** Carga en centésimas de kg; null en los ejercicios sin carga en kg. */
  carga: Centesimas | null;
  repsMin: number;
  repsMax: number | null;
  segMax: number | null;
  regla: ReglaCarga;
  explicacion: string;
  datos: {
    base: Centesimas | null;
    referencia: Centesimas | null;
    rirExigido: number;
    estricto: boolean;
    seriesPlanificadas: number;
    seriesUsadas: number;
    marcadasParaRevision: string[];
    relojAtrasado: boolean;
    /** Hubo dolor en un ejercicio que no está en `contexto.patrones`: por prudencia frena todos los patrones (fail-closed). */
    dolorSinPatron: boolean;
    /** Días desde la última sesión terminada del patrón, con cualquier ejercicio (null si no hay). */
    diasSinPatron: number | null;
    /** Días desde la última sesión terminada del ejercicio (PAR-37, D77); null o ausente sin sesiones previas. */
    diasSinEjercicio?: number | null;
    bajadas: BajadaCarga[];
  };
  /** Carga máxima por sesión y por semana (centésimas de kg), o null si no hay carga base. */
  topeSesion: Centesimas | null;
  topeSemana: Centesimas | null;
  /**
   * Al llegar al tope del rango (15 reps o 60 s) la app propone una variante del mismo patrón. D156: también una más fácil, sin
   * carga en kg, tras dos sesiones seguidas debajo del mínimo. `ejercicioId`: cuál es, si hay una que la persona puede hacer.
   */
  variante?: {
    patron: string;
    criterio: "saltos-mas-chicos" | "mas-dificil" | "mas-facil";
    ejercicioId?: string;
  };
  /**
   * D141: sugerencia propia del top set (las series más pesadas de la última sesión, D139) cuando esa sesión tuvo series de
   * distinta carga en kg y el top set queda arriba de `carga`. `carga`, `topeSesion` y `topeSemana` de arriba siguen siendo
   * los de las series livianas. Ausente con series rectas o con una bajada en juego.
   */
  topSet?: SugerenciaTopSet;
};

/** D141 (REQ-F6-01): la carga sugerida para las series del top set y sus topes, calculados desde el top set anterior. */
export type SugerenciaTopSet = {
  /** Carga sugerida para las series del top set (centésimas de kg). */
  carga: Centesimas;
  /** Números de serie (desde 1, en el orden del plan) que fueron el top set en la última sesión. */
  series: number[];
  /** Carga del top set de la última sesión: la más baja de las más pesadas. */
  anterior: Centesimas;
  /** Carga del top set de la sesión que da la referencia semanal (D24). */
  referencia: Centesimas;
  /** ⌊anterior × (1 + tope por sesión)⌋. */
  topeSesion: Centesimas;
  /** ⌊referencia × (1 + tope semanal)⌋ (o la carga de un salto con menos reps de la semana, D138): la del aviso de REQ-F6-03. */
  topeSemana: Centesimas;
  /** De dónde sale (REQ-F6-15), para el resumen de la sesión. */
  explicacion: string;
};

// ---------------------------------------------------------------------------------------------------------------
// Biblioteca de ejercicios (F2). [SUPUESTO] El tipo `Ejercicio` se agrega acá (lote 3): DES-F2-01 lo ubica en
// `domain/tipos.ts` y la fila de TASK-F2-01 no lista este archivo.
// ---------------------------------------------------------------------------------------------------------------

export type EquipoEjercicio =
  | "barra"
  | "mancuernas"
  | "peso corporal"
  | "bandas"
  | "máquina"
  | "polea"
  | "barra de dominadas";
export type LugarEjercicio = "gimnasio" | "gimnasio y casa";
export type NivelEjercicio = "principiante" | "intermedio";

/**
 * Ficha de un ejercicio de la biblioteca sin sus textos (DES-F2-01, DES-D1-06): lo que usa el arranque. `paso` en
 * centésimas de kg, o `"reps"` / `"segundos"` si no lleva kg.
 */
export type EjercicioBase = {
  /** `EJ-NNN`: no se reutiliza nunca (REQ-F2-09). */
  id: string;
  nombre: string;
  tipo: TipoSesion;
  /** Patrón de fuerza, zona de movilidad o "postura". */
  patron: string;
  musculos: string[];
  equipo: EquipoEjercicio;
  lugar: LugarEjercicio;
  nivel: NivelEjercicio;
  /** Zonas para las que carga mucho (PAR-43); vacío = "ninguna". */
  cargaAltaPara: string[];
  paso: Centesimas | "reps" | "segundos";
  cargaMinima: Centesimas;
  /** Alternativas por zona (ids), en orden de preferencia. */
  alternativas: Record<string, string[]>;
};

/**
 * Textos de la ficha (DES-D1-06): van en un módulo aparte (`catalogo/textosFicha.ts`) que solo baja con la ficha y la
 * referencia de la sesión.
 */
export type TextosFicha = {
  /** Cómo se hace: 1 a 5 pasos. */
  pasos: string[];
  /** Errores comunes: 0 a 3. */
  errores: string[];
  /** Cuándo parar: dolor de 4 o más, o punzante (PAR-34). */
  cuandoParar: string;
};

/** Ficha completa de un ejercicio: los datos base más sus textos. */
export type Ejercicio = EjercicioBase & TextosFicha;
