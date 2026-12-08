// REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TASK-D3-13
import { describe, expect, it } from "vitest";
import {
  descargasDe,
  descargasValidas,
  ejerciciosDeLaSemana,
  hayFuerzaEnSemana,
  lunesDe,
  ofrecerDescarga,
  SEMANAS_PARA_DESCARGA,
  semanasSeguidasConFuerza,
  seriesDeDescarga,
} from "./descarga";
import { sugerirCarga } from "./progresion/sugerirCarga";
import { diaLogico, sumarDias } from "./tiempo";
import type { ContextoCarga, EjercicioCarga, EjercicioDeRutina, Pausa, Serie, Sesion } from "./tipos";
import { xpDeRegistro } from "./xp";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
/** Miércoles 2/12/2026; la semana en curso abrió el lunes 30/11. */
const AHORA = local(2026, 12, 2);
const SEMANA_ACTUAL = "2026-11-30";
const SEMANA_PASADA = "2026-11-23";
const SENT = "EJ-SENT";

type Def = { kg: number; reps: number; rir?: number; dolor?: number; calentamiento?: boolean };
type Reg = { sesiones: Sesion[]; series: Serie[] };

/** Una sesión de fuerza con las series de un ejercicio (posición 0) y la foto del plan. */
function registrar(
  id: string,
  inicio: number,
  defs: Def[],
  o: { planificadas?: number; min?: number; max?: number; estado?: Sesion["estado"] } = {},
): Reg {
  const sesion: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: o.estado ?? "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId: SENT, series: o.planificadas ?? defs.length, repsMin: o.min ?? 6, repsMax: o.max ?? 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  const series = defs.map(
    (d, i): Serie => ({
      id: `${id}:0:${SENT}:${i + 1}`,
      sesionId: id,
      ejercicioId: SENT,
      diaLogico: sesion.diaLogico,
      carga: Math.round(d.kg * 100),
      cargaIngresada: d.kg,
      unidad: "kg",
      reps: d.reps,
      segundos: null,
      rir: d.rir ?? 2,
      calentamiento: d.calentamiento ?? false,
      dolor: d.dolor ?? 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    }),
  );
  return { sesiones: [sesion], series };
}
const juntar = (...regs: Reg[]): Reg => ({
  sesiones: regs.flatMap((r) => r.sesiones),
  series: regs.flatMap((r) => r.series),
});
const series = (n: number, kg: number, reps: number, rir = 2): Def[] =>
  Array.from({ length: n }, () => ({ kg, reps, rir }));

const ejercicio: EjercicioCarga = {
  id: SENT,
  patron: "sentadilla",
  modo: "kg",
  paso: 250,
  cargaMinima: 2000,
  cargaAltaPara: [],
  estandar: 2500,
};
const contexto = (descargas?: string[]): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [SENT]: "sentadilla" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
  ...(descargas === undefined ? {} : { descargas }),
});

/** Una sesión hecha el miércoles de cada una de las `n` semanas cerradas anteriores a la actual. */
function semanasConFuerza(n: number, saltear: string[] = []): Reg {
  const regs: Reg[] = [];
  for (let k = 1; k <= n; k++) {
    const lunes = sumarDias(SEMANA_ACTUAL, -7 * k);
    if (saltear.includes(lunes)) continue;
    const [a, m, d] = sumarDias(lunes, 2).split("-").map(Number) as [number, number, number];
    regs.push(registrar(`s-${lunes}`, local(a, m, d, 18), series(3, 80, 8)));
  }
  return juntar(...regs);
}
const pausa = (semana: string): Pausa => ({
  id: `p-${semana}`,
  semanaDesde: semana,
  semanaHasta: semana,
  motivo: "",
  terminoAntes: false,
});

describe("semana de descarga: oferta (REQ-F6-17, DES-D3-09)", () => {
  it("TST-F6-061 con 6 semanas cerradas seguidas con fuerza y sin descarga, se ofrece", () => {
    const h = semanasConFuerza(SEMANAS_PARA_DESCARGA);
    expect(semanasSeguidasConFuerza(h.sesiones, h.series, [], [], AHORA)).toBe(6);
    expect(ofrecerDescarga(h.sesiones, h.series, [], [], AHORA)).toBe(true);
    // Más semanas también: la cuenta llega a 6 y alcanza.
    const largo = semanasConFuerza(10);
    expect(ofrecerDescarga(largo.sesiones, largo.series, [], [], AHORA)).toBe(true);
  });

  it("TST-F6-063 con 5 semanas, con una pausa o una semana sin fuerza entre medio, no se ofrece", () => {
    const cinco = semanasConFuerza(5);
    expect(ofrecerDescarga(cinco.sesiones, cinco.series, [], [], AHORA)).toBe(false);
    const seis = semanasConFuerza(6);
    // Una pausa en la tercera semana para atrás corta la cuenta, aunque esa semana tenga una sesión.
    expect(ofrecerDescarga(seis.sesiones, seis.series, [pausa("2026-11-09")], [], AHORA)).toBe(false);
    // Una semana sin fuerza también corta.
    const hueco = semanasConFuerza(7, ["2026-11-02"]);
    expect(semanasSeguidasConFuerza(hueco.sesiones, hueco.series, [], [], AHORA)).toBe(3);
    expect(ofrecerDescarga(hueco.sesiones, hueco.series, [], [], AHORA)).toBe(false);
  });

  it("TST-F6-063 la cuenta vuelve a empezar después de una descarga y no se ofrece con la descarga ya en curso", () => {
    const h = semanasConFuerza(12);
    // Descarga hace 3 semanas: después hay solo 2 semanas cerradas con fuerza.
    expect(ofrecerDescarga(h.sesiones, h.series, [], ["2026-11-09"], AHORA)).toBe(false);
    // Descarga hace 7 semanas: después hay 6, se ofrece de nuevo.
    expect(ofrecerDescarga(h.sesiones, h.series, [], ["2026-10-12"], AHORA)).toBe(true);
    // Ya en descarga esta semana: no se ofrece otra.
    expect(ofrecerDescarga(h.sesiones, h.series, [], [SEMANA_ACTUAL], AHORA)).toBe(false);
  });

  it("TST-F6-063 una sesión en curso, vacía o de solo calentamiento no cuenta como semana con fuerza", () => {
    const h = semanasConFuerza(6, [SEMANA_PASADA]);
    const enCurso = registrar("en-curso", local(2026, 11, 25), series(3, 80, 8), { estado: "en curso" });
    const calentamiento = registrar("cal", local(2026, 11, 26), [{ kg: 40, reps: 8, calentamiento: true }]);
    const todo = juntar(h, enCurso, calentamiento);
    expect(ofrecerDescarga(todo.sesiones, todo.series, [], [], AHORA)).toBe(false);
    expect(ofrecerDescarga(todo.sesiones, todo.series, [], [], Number.NaN)).toBe(false);
  });
});

describe("semana de descarga: la sesión (PAR-78)", () => {
  it("TST-F6-061 la mitad de las series redondeando hacia arriba, con el mismo rango y descanso", () => {
    expect([1, 2, 3, 4, 5, 6].map(seriesDeDescarga)).toEqual([1, 1, 2, 2, 3, 3]);
    const rutina: EjercicioDeRutina[] = [
      { ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10, descansoSeg: 150 },
      { ejercicioId: "EJ-002", series: 4, repsMin: 8, repsMax: 12, descansoSeg: 90 },
    ];
    const semana = ejerciciosDeLaSemana(rutina, true);
    expect(semana.map((e) => e.series)).toEqual([2, 2]);
    expect(semana.map(({ series: _s, ...resto }) => resto)).toEqual(rutina.map(({ series: _s, ...resto }) => resto));
    // La rutina guardada no cambia, y sin descarga va igual.
    expect(rutina.map((e) => e.series)).toEqual([3, 4]);
    expect(ejerciciosDeLaSemana(rutina, false)).toEqual(rutina);
    // XP como una semana normal: con la foto reducida, hacer 2 de 2 en cada ejercicio cuenta como sesión completa.
    const planificadas = semana.map((e) => e.series);
    const completa = rutina.map((e) => e.series);
    expect(xpDeRegistro({ tipo: "fuerza", planificadas, hechas: planificadas })).toBe(
      xpDeRegistro({ tipo: "fuerza", planificadas: completa, hechas: completa }),
    );
  });

  it("TST-F6-061 en la semana de descarga la carga sugerida es la misma: no sube aunque la última sesión lo permitiera", () => {
    const previa = registrar("previa", local(2026, 11, 27, 18), series(3, 80, 10));
    const sin = sugerirCarga(ejercicio, previa, contexto(), AHORA);
    expect(sin.carga).toBe(8250); // sin descarga subiría
    const con = sugerirCarga(ejercicio, previa, contexto([SEMANA_ACTUAL]), AHORA);
    expect(con.carga).toBe(8000);
    expect(con.regla).toBe("descarga");
    expect(con.repsMax).toBe(10);
  });

  it("TST-F6-061 en la semana de descarga, una sesión de esta semana al tope tampoco sube la siguiente", () => {
    const previa = registrar("previa", local(2026, 11, 27, 18), series(3, 80, 8));
    const lunes = registrar("lunes", local(2026, 11, 30, 18), series(2, 80, 10), { planificadas: 2 });
    const r = sugerirCarga(ejercicio, juntar(previa, lunes), contexto([SEMANA_ACTUAL]), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.base).toBe(8000);
  });
});

describe("semana de descarga: la progresión la ignora (REQ-F6-17)", () => {
  // Semana de descarga: la pasada (23/11). Ahora es la semana siguiente.
  const antes = registrar("antes", local(2026, 11, 20, 18), series(3, 80, 8));

  it("TST-F6-062 todas las series de la descarga al tope del rango no suben la carga de la semana siguiente", () => {
    const descarga = registrar("desc", local(2026, 11, 25, 18), series(2, 80, 10), { planificadas: 2 });
    const h = juntar(antes, descarga);
    expect(sugerirCarga(ejercicio, h, contexto(), AHORA).carga).toBe(8250); // contada como normal, subiría
    const r = sugerirCarga(ejercicio, h, contexto([SEMANA_PASADA]), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.regla).toBe("misma-carga");
    // La semana siguiente ya no es de descarga: la regla no la nombra.
    expect(r.regla).not.toBe("descarga");
  });

  it("TST-F6-062 una sesión floja de la descarga no baja la carga (no cuenta para las 2 malas sesiones)", () => {
    const buena = registrar("buena", local(2026, 11, 11, 18), series(3, 80, 8));
    const mala = registrar("mala", local(2026, 11, 18, 18), series(3, 80, 4));
    const floja = registrar("floja", local(2026, 11, 25, 18), series(2, 80, 4), { planificadas: 2 });
    const h = juntar(buena, mala, floja);
    expect(sugerirCarga(ejercicio, h, contexto(), AHORA).regla).toBe("bajada-mala-sesion");
    const r = sugerirCarga(ejercicio, h, contexto([SEMANA_PASADA]), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.bajadas.some((b) => b.regla === "bajada-mala-sesion")).toBe(false);
  });

  it("TST-F6-062 la semana siguiente vuelve con la carga de antes de la descarga, también como referencia del tope", () => {
    // En la descarga la persona usó menos peso: no cambia la base ni la referencia semanal.
    const liviana = registrar("liviana", local(2026, 11, 25, 18), series(2, 60, 8), { planificadas: 2 });
    const h = juntar(antes, liviana);
    expect(sugerirCarga(ejercicio, h, contexto(), AHORA).carga).toBe(6000);
    const r = sugerirCarga(ejercicio, h, contexto([SEMANA_PASADA]), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.base).toBe(8000);
    expect(r.datos.referencia).toBe(8000);
  });

  it("TST-F6-062 una sesión de descarga cuenta como entrenada: la vuelta no baja la carga por pausa", () => {
    const lejos = registrar("lejos", local(2026, 11, 13, 18), series(3, 80, 8));
    const descarga = registrar("desc", local(2026, 11, 25, 18), series(2, 80, 8), { planificadas: 2 });
    const r = sugerirCarga(ejercicio, juntar(lejos, descarga), contexto([SEMANA_PASADA]), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.diasSinEjercicio).toBe(7);
    expect(r.datos.bajadas).toEqual([]);
  });

  it("TST-F6-062 el dolor de una sesión de descarga sigue frenando la suba (PAR-34)", () => {
    const alTope = registrar("tope", local(2026, 11, 20, 18), series(3, 80, 10));
    const conDolor = registrar("dolor", local(2026, 11, 25, 18), [{ kg: 80, reps: 6, dolor: 5 }], { planificadas: 2 });
    const r = sugerirCarga(ejercicio, juntar(alTope, conDolor), contexto([SEMANA_PASADA]), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.regla).toBe("freno-dolor");
  });
});

describe("semana de descarga: datos guardados", () => {
  it("TST-F6-063 la lista guardada es de lunes sin repetir; otra cosa no vale", () => {
    expect(lunesDe("2026-12-02")).toBe(SEMANA_ACTUAL);
    expect(descargasValidas([])).toBe(true);
    expect(descargasValidas([SEMANA_PASADA, SEMANA_ACTUAL])).toBe(true);
    for (const malo of [null, "2026-11-30", ["2026-12-01"], [SEMANA_ACTUAL, SEMANA_ACTUAL], ["ayer"], [20261130]]) {
      expect(descargasValidas(malo)).toBe(false);
    }
    expect(descargasDe(["ayer", SEMANA_ACTUAL, SEMANA_ACTUAL, "2026-12-01", SEMANA_PASADA])).toEqual([
      SEMANA_PASADA,
      SEMANA_ACTUAL,
    ]);
    expect(descargasDe(undefined)).toEqual([]);
  });

  it("TST-F6-063 una sesión de fuerza de la semana (en curso o terminada) se detecta; una de movilidad, no", () => {
    const fuerza = registrar("f", local(2026, 12, 1), series(1, 80, 8), { estado: "en curso" }).sesiones;
    expect(hayFuerzaEnSemana(fuerza, SEMANA_ACTUAL)).toBe(true);
    expect(hayFuerzaEnSemana(fuerza, SEMANA_PASADA)).toBe(false);
    const movilidad = fuerza.map((s) => ({ ...s, tipo: "movilidad" as const }));
    expect(hayFuerzaEnSemana(movilidad, SEMANA_ACTUAL)).toBe(false);
  });
});
