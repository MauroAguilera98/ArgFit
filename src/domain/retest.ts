// REQ-F3-06 · REQ-F3-08 · REQ-F3-09 · REQ-F3-01 · TST-F3-003 · TST-F3-015 · TST-F3-016 · TST-F3-017 · TST-F3-022 · TST-F3-023 · TST-F3-024 · TASK-F3-03
// Resultado de los tests, comparación con el anterior y sugerencia de re-test (DES-F3-03). Funciones puras: la hora entra
// como argumento. Enteros: cada zona de 0 a 4 vale × 25 (PAR-26, REQ-F3-09).
import { puntajeDeTest, type Rango, rangoDe, ZONAS_MOVILIDAD } from "./atributos";
import { diaLogico, diasEntre, semanaDe } from "./tiempo";
import type { DiaLogico, Instante, TestFisico } from "./tipos";

/** Días entre tests para sugerir el re-test (PAR-39: 4 semanas). */
export const DIAS_RETEST = 28;
/** Diferencia entre lados que se marca como asimetría. */
export const ASIMETRIA_MIN = 2;

const porFecha = (a: TestFisico, b: TestFisico) => a.fecha - b.fecha || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const ladosDe = (valores: Readonly<Record<string, number>>, zona: string): number[] =>
  Object.entries(valores)
    .filter(([k]) => k === zona || k.startsWith(`${zona}_`))
    .map(([, v]) => v);

export type ZonaMovilidad = {
  zona: string;
  /** Lado peor, de 0 a 4. */
  peor: number;
  /** Puntaje de la zona de 0 a 100 (lado peor × 25). */
  puntaje: number;
  rango: Rango;
  lados: number[];
  asimetria: boolean;
};

/** Cada zona con su lado peor; `asimetria` si los lados difieren en 2 o más. Una zona sin ningún lado medido no figura. */
export function zonasDeMovilidad(valores: Readonly<Record<string, number>>): ZonaMovilidad[] {
  return ZONAS_MOVILIDAD.flatMap((zona) => {
    const lados = ladosDe(valores, zona);
    if (lados.length === 0) return [];
    const peor = Math.min(...lados);
    const puntaje = peor * 25;
    return [
      {
        zona,
        peor,
        puntaje,
        rango: rangoDe(puntaje, "movilidad"),
        lados,
        asimetria: Math.max(...lados) - peor >= ASIMETRIA_MIN,
      },
    ];
  });
}

/** Los tests completos y válidos de un tipo, del más viejo al más nuevo. */
export function completos(tests: readonly TestFisico[], tipo: "movilidad" | "postura" | "resistencia"): TestFisico[] {
  return tests.filter((t) => puntajeDeTest(tipo, t) !== null).sort(porFecha);
}

export type Resultado = {
  /** Puntaje de 0 a 100 o `null` = "sin medir" (nunca 0). */
  puntaje: number | null;
  rango: Rango | null;
  fecha: Instante | null;
  /** Puntaje del test anterior del mismo tipo, o null si es el primero. */
  anterior: number | null;
  /** Cada zona (solo movilidad), con su diferencia contra el test anterior. */
  zonas: (ZonaMovilidad & { anterior: number | null })[];
};

/** El resultado del último test completo de un tipo y su comparación con el anterior (REQ-F3-06, REQ-F3-09). */
export function resultadoDe(tests: readonly TestFisico[], tipo: "movilidad" | "postura" | "resistencia"): Resultado {
  const lista = completos(tests, tipo);
  const ultimo = lista[lista.length - 1];
  const previo = lista[lista.length - 2];
  if (ultimo === undefined) return { puntaje: null, rango: null, fecha: null, anterior: null, zonas: [] };
  const puntaje = puntajeDeTest(tipo, ultimo);
  const antes = previo === undefined ? null : zonasDeMovilidad(previo.valores);
  return {
    puntaje,
    rango: puntaje === null ? null : rangoDe(puntaje, tipo),
    fecha: ultimo.fecha,
    anterior: previo === undefined ? null : puntajeDeTest(tipo, previo),
    zonas:
      tipo === "movilidad"
        ? zonasDeMovilidad(ultimo.valores).map((z) => ({
            ...z,
            anterior: antes?.find((a) => a.zona === z.zona)?.puntaje ?? null,
          }))
        : [],
  };
}

/** Días que faltan para el re-test sugerido (0 si ya pasaron 28), o null si no hay ningún test completo. */
export function diasParaRetest(tests: readonly TestFisico[], ahoraEf: Instante): number | null {
  const todos = [
    ...completos(tests, "movilidad"),
    ...completos(tests, "postura"),
    ...completos(tests, "resistencia"),
  ].sort(porFecha);
  const ultimo = todos[todos.length - 1];
  if (ultimo === undefined) return null;
  return Math.max(0, DIAS_RETEST - diasEntre(diaLogico(ultimo.fecha), diaLogico(ahoraEf)));
}

/**
 * `sugerirRetest(tests, meta, ahoraEf)`: verdadera si pasaron 28 días o más desde el último test completo (PAR-39) y la
 * sugerencia no se descartó en la semana actual (`meta.retestDescartado` guarda el lunes de esa semana).
 */
export function sugerirRetest(
  tests: readonly TestFisico[],
  descartadoEn: DiaLogico | null,
  ahoraEf: Instante,
): boolean {
  const faltan = diasParaRetest(tests, ahoraEf);
  if (faltan === null || faltan > 0) return false;
  return descartadoEn !== semanaDe(ahoraEf);
}
