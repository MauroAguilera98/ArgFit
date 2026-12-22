// REQ-F7-07 · REQ-F7-09 · TST-F7-057 · TST-F7-058 · TST-F7-059 · TASK-F7-07
// REQ-F9-14 · TST-F9-055 · TASK-D2-08
// REQ-F10-06 · TST-F10-048 · TASK-D2-07
// REQ-F7-14 · TST-F7-035 · TST-F7-036 · TST-F7-037 · TST-F7-038 · TASK-F7-02
// REQ-F7-11 · REQ-F7-12 · TST-F7-028 · TST-F7-029 · TST-F7-030 · TST-F7-031 · TASK-F7-01
// Personaje (nivel, XP y 5 atributos) y festejo al subir de nivel o de rango (DES-D3-08). Funciones puras: todo se
// calcula desde los hechos; solo `meta.ultimoFestejado` se guarda y nunca baja.
import { fuerza, percentilAprox, puntajeDelUltimoTest, type Rango, rangoMostrado } from "./atributos";
import { inicioDeDia } from "./semana";
import { sumarDias } from "./tiempo";
import type { Atributo, PuntajeMedido, TestFisico } from "./tipos";
import { type HechosXp, nivelDe, type ResultadoXp, xpTotal } from "./xp";

export const ATRIBUTOS_ORDEN: readonly Atributo[] = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];
export const NOMBRE_ATRIBUTO: Readonly<Record<Atributo, string>> = {
  fuerza: "Fuerza",
  movilidad: "Movilidad",
  postura: "Postura",
  resistencia: "Resistencia",
  disciplina: "Disciplina",
};
const ORDEN_RANGO: readonly Rango[] = ["E", "D", "C", "B", "A", "S"];

export type AtributoVista = {
  atributo: Atributo;
  nombre: string;
  /** Puntaje de la medida más reciente, o null si está sin medir. */
  puntaje: number | null;
  rango: Rango | null;
  /** Percentil aproximado de la comunidad (PAR-74): solo Fuerza con puntaje; null en los demás. */
  percentil: number | null;
  aRevalidar: boolean;
  /** De dónde sale el número: la regla y los datos de la última medida. */
  regla: string;
  datos: [string, string][];
};

export type Personaje = {
  xp: number;
  nivel: number;
  xpEnNivel: number;
  xpParaSiguiente: number;
  explicacion: string[];
  atributos: AtributoVista[];
};

export type HechosPersonaje = HechosXp & {
  puntajes: readonly PuntajeMedido[];
  /** Los tests, para el puntaje del último test cuando hubo varios el mismo día (REQ-F7-07). Sin ellos, el de la fila. */
  tests?: readonly TestFisico[];
};

/** `xp` es `xpTotal(h, ahora)` si ya está calculada (la capa de proyecciones la comparte, DES-D1-07). */
export function personajeDe(h: HechosPersonaje, ahora: number, xp?: ResultadoXp): Personaje {
  const r = xp ?? xpTotal(h, ahora);
  const n = nivelDe(r.xp);
  const ahoraEf = Math.max(ahora, h.maxAhora);
  const atributos = ATRIBUTOS_ORDEN.map((atributo): AtributoVista => {
    const filas = h.puntajes.filter((f) => f.atributo === atributo);
    const ultima = [...filas]
      .sort((a, b) => (a.diaLogico < b.diaLogico ? -1 : a.diaLogico > b.diaLogico ? 1 : 0))
      .pop();
    const m = rangoMostrado(
      filas,
      ahoraEf,
      ultima === undefined ? null : puntajeDelUltimoTest(atributo, h.tests ?? [], ultima.diaLogico),
    );
    return {
      atributo,
      nombre: NOMBRE_ATRIBUTO[atributo],
      puntaje: m.valor.puntajeActual,
      rango: m.valor.rango,
      percentil: atributo === "fuerza" && m.valor.puntajeActual !== null ? percentilAprox(m.valor.puntajeActual) : null,
      aRevalidar: m.valor.aRevalidar,
      regla: m.regla,
      datos: Object.entries(ultima?.datos ?? {}).map(([k, v]) => [k, String(v)]),
    };
  });
  return { ...n, xp: r.xp, explicacion: r.explicacion, atributos };
}

/** Lo último festejado (`meta.ultimoFestejado`): nivel y rango de cada atributo. */
export type Marca = { nivel: number; rangos: Partial<Record<Atributo, Rango>> };
/**
 * Una marca como puede estar guardada. La app siempre la escribe con rangos (`cerrarAvisos` y `posturaSinPelvis`, con
 * `marcaDe`); `[SUPUESTO]` una sin rangos (`{ nivel: 8 }`, como en los fixtures de esquema 1 y 2, hechos a mano) solo puede
 * venir de un dato dañado, porque la importación la descarta. Se lee como sin rangos festejados, sin romper (TASK-D2-08).
 */
export type MarcaGuardada = { nivel: number; rangos?: Partial<Record<Atributo, Rango>> };
export type Festejo = { nivel: number | null; rangos: { atributo: Atributo; rango: Rango }[] };

export const marcaDe = (p: Pick<Personaje, "nivel" | "atributos">): Marca => ({
  nivel: p.nivel,
  rangos: Object.fromEntries(p.atributos.filter((a) => a.rango !== null).map((a) => [a.atributo, a.rango])),
});

const indice = (r: Rango | undefined) => (r === undefined ? -1 : ORDEN_RANGO.indexOf(r));

/**
 * Lo que subió desde la última marca, en un solo aviso; null si nada subió. Si un borrado baja la XP no hay festejo ni aviso
 * negativo (DES-D3-08). [SUPUESTO] Sin marca guardada se parte de nivel 1 y sin rangos.
 */
export function festejoPendiente(actual: Marca, ultimo: MarcaGuardada | null): Festejo | null {
  const base = ultimo ?? { nivel: 1, rangos: {} };
  const festejados = base.rangos ?? {};
  const nivel = actual.nivel > base.nivel ? actual.nivel : null;
  const rangos = ATRIBUTOS_ORDEN.flatMap((atributo) => {
    const r = actual.rangos[atributo];
    return r !== undefined && indice(r) > indice(festejados[atributo]) ? [{ atributo, rango: r }] : [];
  });
  return nivel === null && rangos.length === 0 ? null : { nivel, rangos };
}

/** La marca nueva a guardar: nunca baja, así volver a subir al mismo nivel no repite el festejo. */
export function fusionarMarca(actual: Marca, ultimo: MarcaGuardada | null): Marca {
  const base = ultimo ?? { nivel: 1, rangos: {} };
  const rangos: Partial<Record<Atributo, Rango>> = { ...(base.rangos ?? {}) };
  for (const a of ATRIBUTOS_ORDEN) {
    const r = actual.rangos[a];
    if (r !== undefined && indice(r) > indice(rangos[a])) rangos[a] = r;
  }
  return { nivel: Math.max(base.nivel, actual.nivel), rangos };
}

/** ¿Se muestra ahora? No tapa una sesión en curso: espera a que termine (REQ-F7-12). */
export const sePuedeFestejar = (hayEnCurso: boolean): boolean => !hayEnCurso;

/**
 * REQ-F7-10: los ejercicios que promedió la última medida de Fuerza, cada uno con su puntaje hacia abajo, y el peso corporal
 * (kg). Se calcula al cierre de ese día, así coincide con el número que se muestra. `null` sin medida.
 */
export function detalleDeFuerza(
  h: Pick<HechosPersonaje, "puntajes" | "series"> & { tests: readonly TestFisico[] },
  sexo: string,
): { ejercicios: { ejercicioId: string; puntaje: number }[]; pesoCorporal: number } | null {
  const dias = h.puntajes.filter((f) => f.atributo === "fuerza").map((f) => f.diaLogico);
  const ultimo = dias.sort().pop();
  if (ultimo === undefined) return null;
  const { datos } = fuerza(h.series, h.tests, { sexo }, inicioDeDia(sumarDias(ultimo, 1)) - 1);
  const ejercicios = datos.ejercicios as { ejercicioId: string; puntaje: number }[];
  if (typeof datos.pesoCorporal !== "number" || ejercicios.length === 0) return null;
  return {
    ejercicios: ejercicios.map((e) => ({ ejercicioId: e.ejercicioId, puntaje: Math.floor(e.puntaje + 1e-9) })),
    pesoCorporal: datos.pesoCorporal,
  };
}
