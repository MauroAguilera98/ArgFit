// REQ-F7-06 · REQ-F7-08 · REQ-F7-09 · REQ-F7-05 · TST-F7-015 · TST-F7-020 · TST-F7-025 · TST-F7-013 · TASK-D3-02
// TST-F7-048 · TST-F7-050 · TST-F7-051 · TASK-F7-05
// Puntajes medidos por día, reconstruibles (DES-D3-02): cada día con una medida real del atributo tiene una fila, calculada
// solo con los hechos hasta ese día. Crear, editar o borrar una medida reescribe esa fila y todas las posteriores.
import { claveBaseDe, disciplina, fuerza, puntajeDeTest } from "./atributos";
import { type HechosSemana, inicioDeDia } from "./semana";
import { diaLogico, semanaDe, sumarDias } from "./tiempo";
import type { Atributo, DiaLogico, Instante, Pausa, Perfil, PuntajeMedido, Serie, TestFisico } from "./tipos";

export type HechosPuntajes = HechosSemana & {
  perfil: Pick<Perfil, "sexo">;
  tests: readonly TestFisico[];
  pausas: readonly Pausa[];
  /** Instante del alta (`meta.inicio`); null si no se conoce. */
  inicio: Instante | null;
};

const filaId = (atributo: Atributo, dia: DiaLogico) => `${atributo}:${dia}`;
/** Último instante del día lógico: 04:00 del día siguiente menos 1 ms. */
const finDeDia = (dia: DiaLogico): Instante => inicioDeDia(sumarDias(dia, 1)) - 1;
const porId = (a: PuntajeMedido, b: PuntajeMedido) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const numero = (x: unknown): number => (typeof x === "number" ? x : 0);
/** Una serie de un ejercicio base, por clave o por código (D133); las dominadas con carga 0 cuentan. */
const esBase = (s: Serie) =>
  !s.calentamiento && claveBaseDe(s.ejercicioId) !== null && s.reps !== null && s.reps >= 1 && s.reps <= 10;

/** Los hechos hasta el final de `dia`: así la fila de un día no depende de lo que se cargó después. */
function hastaElDia(h: HechosPuntajes, dia: DiaLogico): HechosPuntajes {
  const limite = finDeDia(dia);
  return {
    ...h,
    sesiones: h.sesiones.filter((s) => s.diaLogico <= dia),
    series: h.series.filter((s) => s.diaLogico <= dia),
    tests: h.tests.filter((t) => t.fecha <= limite),
  };
}

function diasConMedida(atributo: Atributo, h: HechosPuntajes, ultimoDia: DiaLogico): DiaLogico[] {
  const dias = new Set<DiaLogico>();
  if (atributo === "disciplina") {
    const primeros: DiaLogico[] = h.sesiones.map((s) => s.diaLogico);
    if (h.inicio !== null) primeros.push(diaLogico(h.inicio));
    const primero = primeros.sort()[0];
    if (primero === undefined) return [];
    // Cada semana cerrada se mide el lunes que la cierra.
    for (
      let semana = semanaDe(inicioDeDia(primero));
      sumarDias(semana, 7) <= semanaDe(finDeDia(ultimoDia));
      semana = sumarDias(semana, 7)
    ) {
      dias.add(sumarDias(semana, 7));
    }
  } else if (atributo === "fuerza") {
    for (const s of h.series) if (esBase(s)) dias.add(s.diaLogico);
    for (const t of h.tests) if (t.tipo === "fuerza") dias.add(diaLogico(t.fecha));
  } else {
    for (const t of h.tests) if (puntajeDeTest(atributo, t) !== null) dias.add(diaLogico(t.fecha));
  }
  return [...dias].filter((d) => d <= ultimoDia).sort();
}

function filaDelDia(atributo: Atributo, dia: DiaLogico, todos: HechosPuntajes): PuntajeMedido | null {
  const h = hastaElDia(todos, dia);
  const fin = finDeDia(dia);
  if (atributo === "disciplina") {
    const r = disciplina(h, h.pausas, h.inicio, fin);
    if (r.valor === null) return null;
    return {
      id: filaId(atributo, dia),
      atributo,
      diaLogico: dia,
      fecha: inicioDeDia(dia),
      puntaje: r.valor,
      datos: { hechas: numero(r.datos.hechas), planificadas: numero(r.datos.planificadas) },
    };
  }
  if (atributo === "fuerza") {
    const r = fuerza(h.series, h.tests, h.perfil, fin);
    if (r.valor === null) return null;
    const delDia = h.series.filter((s) => s.diaLogico === dia && esBase(s)).map((s) => s.confirmadaEn);
    const marcas = h.tests.filter((t) => t.tipo === "fuerza" && diaLogico(t.fecha) === dia).map((t) => t.fecha);
    return {
      id: filaId(atributo, dia),
      atributo,
      diaLogico: dia,
      fecha: Math.max(...delDia, ...marcas),
      puntaje: r.valor,
      datos: {
        pesoCorporal: numero(r.datos.pesoCorporal),
        ejercicios: Array.isArray(r.datos.ejercicios) ? r.datos.ejercicios.length : 0,
      },
    };
  }
  // Test: con varias medidas el mismo día, el máximo.
  let mejor: { puntaje: number; fecha: Instante } | null = null;
  let cuantos = 0;
  for (const t of h.tests) {
    const p = puntajeDeTest(atributo, t);
    if (p === null || diaLogico(t.fecha) !== dia) continue;
    cuantos += 1;
    if (mejor === null || p > mejor.puntaje || (p === mejor.puntaje && t.fecha > mejor.fecha))
      mejor = { puntaje: p, fecha: t.fecha };
  }
  if (mejor === null) return null;
  return {
    id: filaId(atributo, dia),
    atributo,
    diaLogico: dia,
    fecha: mejor.fecha,
    puntaje: mejor.puntaje,
    datos: { tests: cuantos },
  };
}

/** Filas del atributo desde `desde` (inclusive) hasta el día de la hora efectiva, ordenadas por día. */
export function reconstruirPuntajes(
  atributo: Atributo,
  desde: DiaLogico,
  hechos: HechosPuntajes,
  ahoraEf: Instante,
): PuntajeMedido[] {
  const filas: PuntajeMedido[] = [];
  for (const dia of diasConMedida(atributo, hechos, diaLogico(ahoraEf))) {
    if (dia < desde) continue;
    const fila = filaDelDia(atributo, dia, hechos);
    if (fila !== null) filas.push(fila);
  }
  return filas;
}

/**
 * Lo que hay que escribir en la misma transacción que cambia una medida del día `desde`: las filas a poner (de ese día
 * en adelante) y los ids de filas guardadas que ya no corresponden. Las filas anteriores no se tocan (P4).
 */
export function reescribirDesde(
  atributo: Atributo,
  desde: DiaLogico,
  hechos: HechosPuntajes,
  existentes: readonly PuntajeMedido[],
  ahoraEf: Instante,
): { poner: PuntajeMedido[]; borrar: string[] } {
  const poner = reconstruirPuntajes(atributo, desde, hechos, ahoraEf);
  const nuevos = new Set(poner.map((f) => f.id));
  const borrar = existentes
    .filter((f) => f.atributo === atributo && f.diaLogico >= desde && !nuevos.has(f.id))
    .map((f) => f.id)
    .sort();
  return { poner, borrar };
}

/** Filas de Disciplina de las semanas cerradas que faltan (`disciplina:<lunes que cierra la semana>`); idempotente. */
export function cerrarSemanas(
  ahoraEf: Instante,
  hechos: HechosPuntajes,
  existentes: readonly PuntajeMedido[],
): PuntajeMedido[] {
  const ya = new Set(existentes.map((f) => f.id));
  return reconstruirPuntajes("disciplina", "0000-01-01", hechos, ahoraEf)
    .filter((f) => !ya.has(f.id))
    .sort(porId);
}
