// REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TST-F6-064 · TASK-D3-13 · TASK-D3-14 · TASK-D3-24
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
import { xpDeRegistro, xpTotal } from "./xp";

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
  o: { planificadas?: number; min?: number; max?: number; estado?: Sesion["estado"]; descarga?: boolean } = {},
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
    ...(o.descarga === undefined ? {} : { descarga: o.descarga }),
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
const contexto = (): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [SENT]: "sentadilla" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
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

  it("TST-F6-061 una sesión marcada como de descarga con 2 de 2 series en su foto da la XP de una sesión completa", () => {
    const marcada = registrar("m", local(2026, 12, 1, 18), series(2, 80, 8), { planificadas: 2, descarga: true });
    const vacios = { misiones: [], planes: [], pausas: [], maxAhora: 0 };
    const r = xpTotal({ ...marcada, ...vacios }, AHORA);
    expect(r.xp).toBe(100);
    const normal = registrar("n", local(2026, 12, 1, 18), series(3, 80, 8));
    expect(r.xp).toBe(xpTotal({ ...normal, ...vacios }, AHORA).xp);
  });

  it("TST-F6-061 mientras se registra una sesión de descarga la carga sugerida es la misma: no sube aunque la última lo permitiera", () => {
    const previa = registrar("previa", local(2026, 11, 27, 18), series(3, 80, 10));
    const sin = sugerirCarga(ejercicio, previa, contexto(), AHORA);
    expect(sin.carga).toBe(8250); // sin descarga subiría
    // La sesión de descarga en curso (marcada, todavía sin series): se decide por su marca.
    const enCurso = registrar("hoy", AHORA, [], { estado: "en curso", planificadas: 2, descarga: true });
    const con = sugerirCarga(ejercicio, juntar(previa, enCurso), contexto(), AHORA);
    expect(con.carga).toBe(8000);
    expect(con.regla).toBe("descarga");
    expect(con.repsMax).toBe(10);
    // Una sesión en curso sin la marca (empezada antes de la descarga) es normal: sí sube.
    const normal = registrar("hoy", AHORA, [], { estado: "en curso", planificadas: 3 });
    expect(sugerirCarga(ejercicio, juntar(previa, normal), contexto(), AHORA).carga).toBe(8250);
  });

  it("TST-F6-062 una sesión de descarga retomada después del lunes 04:00 sigue sin subir (se mira la marca, no la semana de ahora)", () => {
    const previa = registrar("previa", local(2026, 11, 27, 18), series(3, 80, 10));
    // Empezada el domingo 6/12 a la noche en la descarga y retomada el lunes 7/12 a las 05:00 (otra semana).
    const domingo = local(2026, 12, 6, 23);
    const enCurso = registrar("dom", domingo, [{ kg: 80, reps: 10 }], {
      estado: "en curso",
      planificadas: 2,
      descarga: true,
    });
    const r = sugerirCarga(ejercicio, juntar(previa, enCurso), contexto(), local(2026, 12, 7, 5));
    expect(r.carga).toBe(8000);
    expect(r.regla).toBe("descarga");
  });

  it("TST-F6-061 en la semana de descarga, una sesión de descarga al tope tampoco sube la siguiente", () => {
    const previa = registrar("previa", local(2026, 11, 27, 18), series(3, 80, 8));
    const lunes = registrar("lunes", local(2026, 11, 30, 18), series(2, 80, 10), { planificadas: 2, descarga: true });
    const r = sugerirCarga(ejercicio, juntar(previa, lunes), contexto(), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.base).toBe(8000);
  });

  it("TST-F6-062 con la descarga empezada el miércoles, la sesión normal del lunes de esa semana sigue contando", () => {
    // El lunes 30/11 fue normal (3 de 3 al tope): sin la descarga, la sesión siguiente subiría.
    const lunes = registrar("lunes", local(2026, 11, 30, 18), series(3, 80, 10));
    expect(sugerirCarga(ejercicio, lunes, contexto(), AHORA).carga).toBe(8250);
    const enCurso = registrar("mie", AHORA, [], { estado: "en curso", planificadas: 2, descarga: true });
    // Durante la sesión de descarga no sube; la base sale del lunes.
    const durante = sugerirCarga(ejercicio, juntar(lunes, enCurso), contexto(), AHORA);
    expect(durante.carga).toBe(8000);
    expect(durante.datos.base).toBe(8000);
    // Terminada, la descarga no sube, pero tampoco hace perder la subida que ganó la del lunes (D149, Mauro: "Mantener la
    // subida"): la primera sesión normal después la recibe.
    const hecha = registrar("mie", AHORA, series(2, 80, 10), { planificadas: 2, descarga: true });
    const despues = sugerirCarga(ejercicio, juntar(lunes, hecha), contexto(), local(2026, 12, 7, 9));
    expect(despues.carga).toBe(8250);
    expect(despues.regla).toBe("doble-progresion");
    expect(despues.explicacion).toContain("Viene de tu última sesión antes de la descarga");
    // Una mala sesión normal del lunes sigue contando para la bajada (PAR-36) al empezar la descarga.
    const mala1 = registrar("mala1", local(2026, 11, 25, 18), series(3, 80, 4));
    const mala2 = registrar("mala2", local(2026, 11, 30, 18), series(3, 80, 4));
    const alEmpezar = sugerirCarga(ejercicio, juntar(mala1, mala2, enCurso), contexto(), AHORA);
    expect(alEmpezar.regla).toBe("bajada-mala-sesion");
    const bajada = alEmpezar.carga ?? 0;
    expect(bajada).toBeLessThan(8000);
    // Hecha la descarga con la carga bajada, la bajada no se aplica otra vez: la base es la carga real de la descarga.
    const conBajada = registrar("mie", AHORA, series(2, bajada / 100, 8), { planificadas: 2, descarga: true });
    const sigue = sugerirCarga(ejercicio, juntar(mala1, mala2, conBajada), contexto(), local(2026, 12, 7, 9));
    expect(sigue.carga).toBe(bajada);
    expect(sigue.datos.base).toBe(bajada);
    expect(sigue.datos.bajadas).toEqual([]);
  });

  it("TST-F6-062 una sesión con la foto reducida cuenta como de descarga por su marca, aunque su semana no esté guardada", () => {
    // Escenarios 1 y 2: si llegara a guardarse marcada en una semana normal, 2 de 2 al tope igual no sube.
    const antes = registrar("antes", local(2026, 11, 27, 18), series(3, 80, 8));
    const marcada = registrar("m", local(2026, 11, 30, 18), series(2, 80, 10), { planificadas: 2, descarga: true });
    const r = sugerirCarga(ejercicio, juntar(antes, marcada), contexto(), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.base).toBe(8000);
  });
});

describe("semana de descarga: cuenta como sesión normal, sin subir ni contar como mala (REQ-F6-17)", () => {
  // Las sesiones marcadas son de la semana de descarga pasada (23/11). Ahora es la semana siguiente.
  const antes = registrar("antes", local(2026, 11, 20, 18), series(3, 80, 8));

  it("TST-F6-062 todas las series de la descarga al tope del rango no suben la carga de la semana siguiente", () => {
    const descarga = registrar("desc", local(2026, 11, 25, 18), series(2, 80, 10), { planificadas: 2, descarga: true });
    const h = juntar(antes, descarga);
    const comoNormal = juntar(
      antes,
      registrar("desc", local(2026, 11, 25, 18), series(2, 80, 10), { planificadas: 2 }),
    );
    expect(sugerirCarga(ejercicio, comoNormal, contexto(), AHORA).carga).toBe(8250); // contada como normal, subiría
    const r = sugerirCarga(ejercicio, h, contexto(), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.regla).toBe("misma-carga");
    // La semana siguiente ya no es de descarga: la regla no la nombra.
    expect(r.regla).not.toBe("descarga");
  });

  it("TST-F6-062 una sesión floja de la descarga no baja la carga (no cuenta para las 2 malas sesiones)", () => {
    const buena = registrar("buena", local(2026, 11, 11, 18), series(3, 80, 8));
    const mala = registrar("mala", local(2026, 11, 18, 18), series(3, 80, 4));
    const floja = { planificadas: 2 };
    const normal = juntar(buena, mala, registrar("floja", local(2026, 11, 25, 18), series(2, 80, 4), floja));
    expect(sugerirCarga(ejercicio, normal, contexto(), AHORA).regla).toBe("bajada-mala-sesion");
    const h = juntar(
      buena,
      mala,
      registrar("floja", local(2026, 11, 25, 18), series(2, 80, 4), { ...floja, descarga: true }),
    );
    const r = sugerirCarga(ejercicio, h, contexto(), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.bajadas.some((b) => b.regla === "bajada-mala-sesion")).toBe(false);
  });

  it("TST-F6-062 la carga bajada a mano en la descarga (por ejemplo por dolor) se respeta como base y referencia", () => {
    // En la descarga la persona usó menos peso: la semana siguiente parte de esa carga, igual que con una normal.
    const liviana = { planificadas: 2 };
    const normal = juntar(antes, registrar("liviana", local(2026, 11, 25, 18), series(2, 60, 8), liviana));
    expect(sugerirCarga(ejercicio, normal, contexto(), AHORA).carga).toBe(6000);
    const h = juntar(
      antes,
      registrar("liviana", local(2026, 11, 25, 18), series(2, 60, 8), { ...liviana, descarga: true }),
    );
    const r = sugerirCarga(ejercicio, h, contexto(), AHORA);
    expect(r.carga).toBe(6000);
    expect(r.datos.base).toBe(6000);
    expect(r.datos.referencia).toBe(6000);
  });

  it("TST-F6-062 una sesión de descarga cuenta como entrenada: la vuelta no baja la carga por pausa", () => {
    const lejos = registrar("lejos", local(2026, 11, 13, 18), series(3, 80, 8));
    const descarga = registrar("desc", local(2026, 11, 25, 18), series(2, 80, 8), { planificadas: 2, descarga: true });
    const r = sugerirCarga(ejercicio, juntar(lejos, descarga), contexto(), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.diasSinEjercicio).toBe(7);
    expect(r.datos.bajadas).toEqual([]);
  });

  it("TST-F6-062 el dolor de una sesión de descarga sigue frenando la suba (PAR-34)", () => {
    const conDolor = registrar("dolor", local(2026, 11, 25, 18), [{ kg: 80, reps: 6, dolor: 5 }], {
      planificadas: 2,
      descarga: true,
    });
    // La sesión normal siguiente, al tope, no sube: el dolor de la descarga está entre las últimas 2 del patrón.
    const alTope = registrar("tope", local(2026, 11, 30, 18), series(3, 80, 10));
    expect(sugerirCarga(ejercicio, alTope, contexto(), AHORA).carga).toBe(8250);
    const r = sugerirCarga(ejercicio, juntar(conDolor, alTope), contexto(), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.regla).toBe("freno-dolor");
  });
});

describe("semana de descarga: pausa, descarga y vuelta (REQ-F6-17, DES-D3-09)", () => {
  // Última sesión normal el 30/9 con 100 kg; vuelve el miércoles 25/11, en la semana de descarga.
  const vieja = registrar("vieja", local(2026, 9, 30, 18), series(3, 100, 8));
  const vuelta = local(2026, 11, 25, 18);

  it("TST-F6-062 la bajada por pausa se aplica una vez: la semana siguiente parte de la carga real de la descarga", () => {
    // Al volver se sugieren 70 kg por la pausa.
    const alVolver = sugerirCarga(ejercicio, vieja, contexto(), vuelta);
    expect(alVolver.carga).toBe(7000);
    expect(alVolver.regla).toBe("bajada-pausa");
    // Hace la sesión de descarga con 70: la semana siguiente no vuelve a 100 ni baja otra vez por la pausa.
    const desc = registrar("desc", vuelta, series(2, 70, 8), { planificadas: 2, descarga: true });
    const r = sugerirCarga(ejercicio, juntar(vieja, desc), contexto(), AHORA);
    expect(r.carga).toBe(7000);
    expect(r.datos.base).toBe(7000);
    expect(r.datos.referencia).toBe(7000);
    expect(r.datos.diasSinEjercicio).toBe(7);
    expect(r.datos.bajadas).toEqual([]);
    expect(r.regla).toBe("misma-carga");
  });

  it("TST-F6-062 la segunda sesión de la semana siguiente sigue con la referencia de la descarga (D28), no la de antes de la pausa", () => {
    const desc = registrar("desc", vuelta, series(2, 70, 8), { planificadas: 2, descarga: true });
    // Primera sesión de la semana siguiente (lunes 30/11), normal y al tope.
    const lunes = registrar("lunes", local(2026, 11, 30, 18), series(3, 70, 10));
    const r = sugerirCarga(ejercicio, juntar(vieja, desc, lunes), contexto(), AHORA);
    expect(r.datos.referencia).toBe(7000);
    expect(r.datos.base).toBe(7000);
    expect(r.carga).toBe(7250);
    expect(r.datos.bajadas).toEqual([]);
    // Sin la suba, la segunda sesión tampoco vuelve a 100 ni baja otra vez.
    const lunesFlojo = registrar("lunes", local(2026, 11, 30, 18), series(3, 70, 8));
    const s = sugerirCarga(ejercicio, juntar(vieja, desc, lunesFlojo), contexto(), AHORA);
    expect(s.carga).toBe(7000);
    expect(s.datos.referencia).toBe(7000);
  });

  it("TST-F6-062 con varias sesiones de descarga tras la pausa, la vuelta sigue en la carga bajada", () => {
    const d1 = registrar("d1", vuelta, series(2, 70, 10), { planificadas: 2, descarga: true });
    const d2 = registrar("d2", local(2026, 11, 27, 18), series(2, 70, 10), { planificadas: 2, descarga: true });
    // La segunda descarga parte de la primera, sin otra bajada por pausa.
    const alEmpezarD2 = sugerirCarga(
      ejercicio,
      juntar(vieja, d1),
      { ...contexto(), enDescarga: true },
      local(2026, 11, 27, 18),
    );
    expect(alEmpezarD2.carga).toBe(7000);
    expect(alEmpezarD2.datos.bajadas).toEqual([]);
    expect(sugerirCarga(ejercicio, juntar(vieja, d1, d2), contexto(), AHORA).carga).toBe(7000);
  });

  it("TST-F6-062 si en la descarga usó una serie más pesada, la base es la menor de las planificadas, no la más pesada", () => {
    const desc = registrar(
      "desc",
      vuelta,
      [
        { kg: 70, reps: 8 },
        { kg: 90, reps: 8 },
      ],
      { planificadas: 2, descarga: true },
    );
    const r = sugerirCarga(ejercicio, juntar(vieja, desc), contexto(), AHORA);
    expect(r.carga).toBe(7000);
    expect(r.datos.base).toBe(7000);
    expect(r.datos.referencia).toBe(7000);
  });

  it("TST-F6-062 una descarga sin pausa vuelve a la misma carga y mantiene la subida que había ganado la normal anterior (D149)", () => {
    const antes = registrar("antes", local(2026, 11, 20, 18), series(3, 80, 8));
    const desc = registrar("desc", vuelta, series(2, 80, 8), { planificadas: 2, descarga: true });
    const r = sugerirCarga(ejercicio, juntar(antes, desc), contexto(), AHORA);
    expect(r.carga).toBe(8000);
    expect(r.datos.base).toBe(8000);
    expect(r.datos.referencia).toBe(8000);
    expect(r.regla).toBe("misma-carga");
    expect(r.datos.bajadas).toEqual([]);
    // La descarga no habilita una suba propia, pero no hace perder la que había ganado la normal anterior (D149).
    const alTope = registrar("tope", local(2026, 11, 20, 18), series(3, 80, 10));
    expect(sugerirCarga(ejercicio, alTope, contexto(), AHORA).carga).toBe(8250);
    expect(sugerirCarga(ejercicio, juntar(alTope, desc), contexto(), AHORA).carga).toBe(8250);
  });

  it("TST-F6-062 en la semana de descarga sin sesión marcada en curso (resumen o previa) no se sube", () => {
    const alTope = registrar("tope", local(2026, 11, 27, 18), series(3, 80, 10));
    expect(sugerirCarga(ejercicio, alTope, contexto(), AHORA).carga).toBe(8250);
    const r = sugerirCarga(ejercicio, alTope, { ...contexto(), enDescarga: true }, AHORA);
    expect(r.carga).toBe(8000);
    expect(r.regla).toBe("descarga");
  });
});

describe("semana de descarga: ejercicio sin kg (REQ-F6-17, DES-D3-09)", () => {
  const flex: EjercicioCarga = { ...ejercicio, modo: "reps", paso: 0, cargaMinima: 0, estandar: null };
  const sinKg = (n: number, reps: number, rir = 2): Def[] => Array.from({ length: n }, () => ({ kg: 0, reps, rir }));

  it("TST-F6-062 una descarga con todas las reps al tope no sube el rango; cuenta como entrenada, sin bajada por pausa", () => {
    const antes = registrar("antes", local(2026, 11, 13, 18), sinKg(3, 8));
    const desc = registrar("desc", local(2026, 11, 25, 18), sinKg(2, 10), { planificadas: 2, descarga: true });
    const comoNormal = registrar("desc", local(2026, 11, 25, 18), sinKg(2, 10), { planificadas: 2 });
    expect(sugerirCarga(flex, juntar(antes, comoNormal), contexto(), AHORA).regla).toBe("sube-rango");
    const r = sugerirCarga(flex, juntar(antes, desc), contexto(), AHORA);
    expect(r.carga).toBeNull();
    expect(r.repsMax).toBe(10);
    expect(r.regla).toBe("misma-carga");
    expect(r.datos.diasSinEjercicio).toBe(7);
    expect(r.datos.bajadas).toEqual([]);
  });

  it("TST-F6-062 una descarga con reps bajas no cuenta como mala: no acorta el rango", () => {
    const mala = registrar("mala", local(2026, 11, 18, 18), sinKg(3, 4));
    const floja = registrar("floja", local(2026, 11, 25, 18), sinKg(2, 4), { planificadas: 2 });
    expect(sugerirCarga(flex, juntar(mala, floja), contexto(), AHORA).regla).toBe("bajada-mala-sesion");
    const desc = registrar("floja", local(2026, 11, 25, 18), sinKg(2, 4), { planificadas: 2, descarga: true });
    const r = sugerirCarga(flex, juntar(mala, desc), contexto(), AHORA);
    expect(r.datos.bajadas.some((b) => b.regla === "bajada-mala-sesion")).toBe(false);
    expect(r.repsMax).toBe(10);
  });
});

describe("semana de descarga: dos malas sesiones con una descarga en el medio (REQ-F6-17, D121)", () => {
  it("TST-F6-064 mala normal, descarga y mala normal bajan la carga: la descarga se saltea", () => {
    const mala1 = registrar("mala1", local(2026, 11, 23, 18), series(3, 80, 4));
    const desc = registrar("desc", local(2026, 11, 25, 18), series(2, 80, 8), { planificadas: 2, descarga: true });
    const mala2 = registrar("mala2", local(2026, 11, 30, 18), series(3, 80, 4));
    const r = sugerirCarga(ejercicio, juntar(mala1, desc, mala2), contexto(), AHORA);
    expect(r.regla).toBe("bajada-mala-sesion");
    expect(r.carga).toBeLessThan(8000);
    // Igual que sin la descarga en el medio.
    expect(r.carga).toBe(sugerirCarga(ejercicio, juntar(mala1, mala2), contexto(), AHORA).carga);
    // Con una sola mala normal (antes una buena) no baja: la descarga no cuenta como mala.
    const buena = registrar("mala1", local(2026, 11, 23, 18), series(3, 80, 8));
    const unaSola = sugerirCarga(ejercicio, juntar(buena, desc, mala2), contexto(), AHORA);
    expect(unaSola.datos.bajadas.some((b) => b.regla === "bajada-mala-sesion")).toBe(false);
    expect(unaSola.carga).toBe(8000);
  });

  it("TST-F6-064 mala, mala y la descarga hecha con la carga ya bajada: la siguiente no baja otra vez", () => {
    const mala1 = registrar("mala1", local(2026, 11, 18, 18), series(3, 80, 4));
    const mala2 = registrar("mala2", local(2026, 11, 23, 18), series(3, 80, 4));
    const alEmpezarHora = local(2026, 11, 25, 18);
    const enCurso = registrar("desc", alEmpezarHora, [], { estado: "en curso", planificadas: 2, descarga: true });
    const alEmpezar = sugerirCarga(ejercicio, juntar(mala1, mala2, enCurso), contexto(), alEmpezarHora);
    expect(alEmpezar.regla).toBe("bajada-mala-sesion");
    const bajada = alEmpezar.carga ?? 0;
    expect(bajada).toBeLessThan(8000);
    // La última es la de descarga: las dos normales de antes siguen siendo malas, pero la bajada no se repite.
    const desc = registrar("desc", alEmpezarHora, series(2, bajada / 100, 4), { planificadas: 2, descarga: true });
    const sigue = sugerirCarga(ejercicio, juntar(mala1, mala2, desc), contexto(), AHORA);
    expect(sigue.carga).toBe(bajada);
    expect(sigue.datos.base).toBe(bajada);
    expect(sigue.datos.bajadas).toEqual([]);
    expect(sigue.regla).not.toBe("bajada-mala-sesion");
    // Otra mala normal después (ya con la carga bajada) baja como bajaría sin la descarga en el medio.
    const mala3 = registrar("mala3", local(2026, 11, 30, 18), series(3, bajada / 100, 4));
    const conDesc = sugerirCarga(ejercicio, juntar(mala1, mala2, desc, mala3), contexto(), AHORA);
    const sinDesc = sugerirCarga(ejercicio, juntar(mala1, mala2, mala3), contexto(), AHORA);
    expect(conDesc.regla).toBe("bajada-mala-sesion");
    expect(conDesc.carga).toBe(sinDesc.carga);
  });

  it("TST-F6-064 la referencia semanal (D28) también saltea la descarga: la semana sigue acotada a la carga bajada", () => {
    const mala1 = registrar("mala1", local(2026, 11, 18, 18), series(3, 80, 4));
    const desc = registrar("desc", local(2026, 11, 20, 18), series(2, 80, 8), { planificadas: 2, descarga: true });
    const mala2 = registrar("mala2", local(2026, 11, 25, 18), series(3, 80, 4));
    const lunesHora = local(2026, 11, 30, 18);
    const alVolver = sugerirCarga(ejercicio, juntar(mala1, desc, mala2), contexto(), lunesHora);
    expect(alVolver.regla).toBe("bajada-mala-sesion");
    const bajada = alVolver.carga ?? 0;
    // El lunes hizo la sesión con la carga bajada; el miércoles la referencia es esa carga, no la de antes (80 kg).
    const lunes = registrar("lunes", lunesHora, series(3, bajada / 100, 8));
    const r = sugerirCarga(ejercicio, juntar(mala1, desc, mala2, lunes), contexto(), AHORA);
    expect(r.datos.referencia).toBe(bajada);
  });

  it("TST-F6-064 mala, mala y la descarga ya bajada antes del lunes: la referencia semanal es la carga de la descarga, sin otra bajada", () => {
    const mala1 = registrar("mala1", local(2026, 11, 18, 18), series(3, 80, 4));
    const mala2 = registrar("mala2", local(2026, 11, 23, 18), series(3, 80, 4));
    const desc = registrar("desc", local(2026, 11, 25, 18), series(2, 70, 8), { planificadas: 2, descarga: true });
    // El lunes siguiente, buena sesión con la carga de la descarga.
    const lunes = registrar("lunes", local(2026, 11, 30, 18), series(3, 70, 8));
    const r = sugerirCarga(ejercicio, juntar(mala1, mala2, desc, lunes), contexto(), local(2026, 12, 2, 18));
    // La semana se mide desde 70 kg (lo que se sugirió el lunes), no desde una segunda bajada sobre la descarga.
    expect(r.datos.referencia).toBe(7000);
    expect(r.regla).not.toBe("tope-semanal");
    expect(r.carga ?? 0).toBeGreaterThanOrEqual(7000);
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
