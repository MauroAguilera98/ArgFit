// REQ-F10-06 · TST-F10-048 · TST-F10-049 · TASK-D2-07
// La capa de proyecciones (DES-D1-07): XP, personaje y logros se calculan una vez por lectura de hechos y por día de la
// hora efectiva, y lo guardado es siempre igual a calcularlo de nuevo con el `ahora` que se pida.
import { afterEach, describe, expect, it, vi } from "vitest";
import { filasDeLogros, logros } from "../domain/logros";
import { personajeDe } from "../domain/personaje";
import { diaLogico } from "../domain/tiempo";
import type { Plan, PuntajeMedido, Serie, Sesion } from "../domain/tipos";
import { xpTotal } from "../domain/xp";
import type { Hechos } from "./progreso";
import { diaDeCalculo, FILAS_LOGROS, LOGROS, PERSONAJE, PROYECCIONES, XP } from "./proyecciones";

// Se cuenta cuántas veces se calcula la XP: `xpTotal` es la original, envuelta en un espía.
vi.mock("../domain/xp", async (importOriginal) => {
  const m = await importOriginal<typeof import("../domain/xp")>();
  return { ...m, xpTotal: vi.fn(m.xpTotal) };
});
const { xpTotal: xpOriginal } = await vi.importActual<typeof import("../domain/xp")>("../domain/xp");
const calculosXp = vi.mocked(xpTotal);

const HORA = 3_600_000;
const DIA = 24 * HORA;
/** Miércoles 2 de diciembre de 2026, 10:00. */
const HOY = new Date(2026, 11, 2, 10, 0, 0).getTime();

const sesion = (n: number, inicio: number): Sesion => ({
  id: `ses-${String(n).padStart(3, "0")}`,
  tipo: "fuerza",
  diaLogico: diaLogico(inicio),
  inicio,
  fin: inicio + HORA,
  creadaEn: inicio,
  estado: "completa",
  versionRutinaId: "v1",
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "press-banca", series: 3, repsMin: 6, repsMax: 10 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});
const serie = (s: Sesion, numero: number): Serie => ({
  id: `${s.id}:0:press-banca:${numero}`,
  sesionId: s.id,
  ejercicioId: "press-banca",
  diaLogico: s.diaLogico,
  carga: 6000,
  cargaIngresada: 60,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: s.inicio + numero * 120_000,
});

/** Unos meses de datos: 3 sesiones por semana con plan, misiones y un puntaje de fuerza que vence justo en estos días. */
function hechos(maxAhora = HOY - HORA): Hechos {
  const sesiones: Sesion[] = [];
  for (let n = 0; n < 60; n++) sesiones.push(sesion(n, HOY - (2 + Math.floor(n * 2.3)) * DIA - 2 * HORA));
  const plan: Plan = {
    id: "plan-1",
    desde: HOY - 160 * DIA,
    versionRutinaId: "v1",
    diasSemana: [1, 3, 5],
    movimientos: [],
  };
  // 55 días antes de hoy: pasado mañana cumple las 8 semanas y el rango pasa a "a revalidar".
  const viejo = diaLogico(HOY - 55 * DIA);
  const puntaje: PuntajeMedido = {
    id: `fuerza:${viejo}`,
    atributo: "fuerza",
    diaLogico: viejo,
    fecha: HOY - 55 * DIA,
    puntaje: 62,
    datos: {},
  };
  return {
    sesiones: sesiones.sort((a, b) => (a.id < b.id ? -1 : 1)),
    series: sesiones.flatMap((s) => [1, 2, 3].map((k) => serie(s, k))),
    misiones: sesiones
      .slice(0, 10)
      .map((s) => ({ id: `${s.diaLogico}:M01`, diaLogico: s.diaLogico, instante: s.fin ?? 0 })),
    planes: [plan],
    pausas: [],
    puntajes: [puntaje],
    tests: [],
    maxAhora,
    descargas: [],
  };
}

/** Lo mismo calculado de cero, sin la capa de proyecciones. */
function deCero(h: Hechos, ahora: number) {
  const xp = xpOriginal(h, ahora);
  return {
    xp,
    personaje: personajeDe(h, ahora, xpOriginal(h, ahora)),
    logros: logros(h, ahora, xpOriginal(h, ahora)),
    filas: filasDeLogros(h, ahora, { xp: xpOriginal(h, ahora), ganados: logros(h, ahora, xpOriginal(h, ahora)) }),
  };
}
const conCapa = (h: Hechos, ahora: number) => ({
  xp: XP.calcular(h, ahora),
  personaje: PERSONAJE.calcular(h, ahora),
  logros: LOGROS.calcular(h, ahora),
  filas: FILAS_LOGROS.calcular(h, ahora),
});

afterEach(() => calculosXp.mockClear());

describe("proyecciones calculadas (DES-D1-07)", () => {
  it("TST-F10-048 con los mismos hechos y el mismo día, XP, personaje, logros y sus filas calculan la XP una sola vez", () => {
    const h = hechos();
    calculosXp.mockClear();
    const primera = conCapa(h, HOY);
    expect(calculosXp).toHaveBeenCalledTimes(1);
    // Otra pantalla, más tarde el mismo día lógico (hasta las 03:59 del día siguiente): lo mismo, sin calcular.
    const segunda = conCapa(h, HOY + 17 * HORA + 59 * 60_000);
    expect(calculosXp).toHaveBeenCalledTimes(1);
    expect(segunda.xp).toBe(primera.xp);
    expect(segunda.personaje).toBe(primera.personaje);
    expect(segunda.logros).toBe(primera.logros);
    expect(segunda.filas).toBe(primera.filas);
    expect(primera.xp.xp).toBeGreaterThan(0);
  });

  it("TST-F10-048 lo guardado es igual a calcular de cero con cualquier hora del mismo día lógico", () => {
    const h = hechos();
    // Cada media hora de un día lógico entero, de 04:00 a 03:30 del día siguiente.
    const inicio = new Date(2026, 11, 2, 4, 0, 0).getTime();
    for (let t = inicio; t < inicio + DIA; t += 30 * 60_000) {
      expect(diaDeCalculo(h, t)).toBe("2026-12-02");
      expect(conCapa(h, t)).toStrictEqual(deCero(h, t));
    }
  });

  it("TST-F10-049 otro día lógico vuelve a calcular y no repite lo del día anterior", () => {
    const h = hechos();
    // Dos días después el puntaje de fuerza cumple 8 semanas: el personaje tiene que cambiar.
    const antes = conCapa(h, HOY);
    const despues = conCapa(h, HOY + 2 * DIA);
    expect(calculosXp).toHaveBeenCalledTimes(2);
    expect(despues).toStrictEqual(deCero(h, HOY + 2 * DIA));
    expect(despues.personaje).not.toStrictEqual(antes.personaje);
  });

  it("TST-F10-049 con el reloj atrasado cuenta el día de maxAhora, como si se calculara de cero", () => {
    const h = hechos(HOY + 3 * DIA);
    const atrasado = HOY - 2 * DIA;
    expect(diaDeCalculo(h, atrasado)).toBe(diaLogico(HOY + 3 * DIA));
    expect(conCapa(h, atrasado)).toStrictEqual(deCero(h, atrasado));
    // La hora real ya alcanzó a maxAhora: mismo día de cálculo, nada que recalcular.
    conCapa(h, HOY + 3 * DIA + HORA);
    expect(calculosXp).toHaveBeenCalledTimes(1);
  });

  it("TST-F10-049 una lectura nueva de hechos (otra escritura u otra generación) vuelve a calcular", () => {
    const h = hechos();
    const antes = conCapa(h, HOY);
    const extra = sesion(999, HOY - HORA * 3);
    const nuevos: Hechos = {
      ...h,
      sesiones: [...h.sesiones, extra],
      series: [...h.series, serie(extra, 1), serie(extra, 2), serie(extra, 3)],
    };
    const despues = conCapa(nuevos, HOY);
    expect(calculosXp).toHaveBeenCalledTimes(2);
    expect(despues.xp.xp).toBeGreaterThan(antes.xp.xp);
    expect(despues).toStrictEqual(deCero(nuevos, HOY));
  });

  it("TST-F10-048 cada proyección dice si es calculada o materializada y quién la invalida", () => {
    for (const p of PROYECCIONES) {
      expect(["calculada", "materializada"], p.nombre).toContain(p.modo);
      expect(p.invalida.length, p.nombre).toBeGreaterThan(0);
      expect(p.depende.length, p.nombre).toBeGreaterThan(0);
    }
  });
});
