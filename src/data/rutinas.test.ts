// REQ-F4-19 · REQ-F4-23 · TST-F4-054 · TST-F4-055 · TST-F4-062 · TST-F4-063 · TASK-F4-10
// REQ-F4-03 · REQ-F4-07 · TST-F4-005 · TST-F4-006 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-022 · TASK-F4-03
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { CONFIRMACION_CALENTAMIENTO_ACEPTADO } from "../domain/calentamiento";
import { diasPropuestos } from "../domain/dias";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { CONFIRMACION_MANTENER } from "../domain/progresion/zonas";
import { CONFIRMACION_RECHAZADA, type Propuesta } from "../domain/recomendaciones";
import { type DiaRutina, reemplazarEjercicio, sacarEjercicio, validarRutinaPropia } from "../domain/rutinaPropia";
import { diaLogico } from "../domain/tiempo";
import type { ContextoCarga, EjercicioDeRutina, Serie, Sesion } from "../domain/tipos";
import { ejercicioCarga } from "./ajustes";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import {
  aceptarCalentamiento,
  desbloquearEjercicio,
  empezarRutina,
  guardarDiasMovilidad,
  guardarDiasSemana,
  guardarMovimientos,
  guardarRutina,
  leerRutinasPropias,
  leerRutinaVigente,
  rechazarPropuesta,
} from "./rutinas";

const ej = (ejercicioId: string, parcial: Partial<EjercicioDeRutina> = {}): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
  ...parcial,
});
const dia = (nombre: string, ids: string[]): DiaRutina => ({ nombre, ejercicios: ids.map((id) => ej(id)) });
const CINCO_A = ["EJ-001", "EJ-025", "EJ-039", "EJ-015", "EJ-060"];
const CINCO_B = ["EJ-006", "EJ-026", "EJ-042", "EJ-018", "EJ-062"];

let db: ArgFitDb;
let gen: number;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  gen = await leerGeneracion(db);
});
afterEach(async () => {
  db.close();
  await db.delete();
});

describe("guardado de la rutina propia (REQ-F4-03)", () => {
  it("TST-F4-005 una rutina de 2 días con 5 ejercicios de 3 series de 8 a 12 queda guardada y es el plan activo", async () => {
    const dias = [dia("Día A", CINCO_A), dia("Día B", CINCO_B)];
    expect(validarRutinaPropia({ nombre: "Mi rutina", dias }).ok).toBe(true);
    await guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias,
      diasSemana: [1, 4],
      ahora: 1_000,
    });
    const vigente = await leerRutinaVigente(db);
    expect(vigente?.rutina.origen).toBe("propia");
    expect(vigente?.version.dias).toEqual(dias);
    expect(vigente?.plan.diasSemana).toEqual([1, 4]);
  });

  it("TST-F4-006 un rango de 12 a 8 reps no se guarda: se rechaza con el código y no escribe nada", async () => {
    const dias = [{ nombre: "A", ejercicios: [ej("EJ-001", { repsMin: 12, repsMax: 8 })] }];
    await expect(
      guardarRutina(db, gen, {
        rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
        versionId: "v1",
        planId: "p1",
        dias,
        diasSemana: [1],
        ahora: 1,
      }),
    ).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect(await db.versionesRutina.count()).toBe(0);
  });
});

describe("editar la rutina sin tocar el historial (REQ-F4-07)", () => {
  const sesion = (id: string, inicio: number, estado: Sesion["estado"], ids: string[]): Sesion => ({
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: estado === "en curso" ? null : inicio + 3_600_000,
    creadaEn: inicio,
    estado,
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: ids.map((ejercicioId) => ({ ejercicioId, series: 3, repsMin: 8, repsMax: 12 })),
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  const guardarV = (versionId: string, dias: DiaRutina[], ahora: number) =>
    guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId,
      planId: `p-${versionId}`,
      dias,
      diasSemana: dias.map((_d, i) => i + 1),
      ahora,
    });

  it("TST-F4-015 al reemplazar el remo con barra por el remo sentado en polea, las 10 sesiones siguen con el remo con barra y la próxima tiene el de polea", async () => {
    const v1 = [dia("A", ["EJ-001", "EJ-039"])];
    await guardarV("v1", v1, 1_000);
    const dias = Array.from({ length: 10 }, (_v, i) =>
      sesion(`s${i}`, 2_000 + i * 86_400_000, "completa", ["EJ-001", "EJ-039"]),
    );
    await db.sesiones.bulkPut(dias);
    const v2 = [reemplazarEjercicio(v1[0] as DiaRutina, 1, "EJ-042")];
    await guardarV("v2", v2, 9_000_000_000);
    const guardadas = await db.sesiones.toArray();
    expect(guardadas).toHaveLength(10);
    for (const s of guardadas) expect(s.fotoPlan.map((f) => f.ejercicioId)).toEqual(["EJ-001", "EJ-039"]);
    const vigente = await leerRutinaVigente(db);
    expect(vigente?.version.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-001", "EJ-042"]);
    // La versión anterior sigue guardada, intacta.
    expect((await db.versionesRutina.get("v1"))?.dias).toEqual(v1);
  });

  it("TST-F4-016 sacar un ejercicio con una sesión en curso no cambia esa sesión y la próxima ya no lo tiene", async () => {
    const v1 = [dia("A", ["EJ-001", "EJ-039", "EJ-060"])];
    await guardarV("v1", v1, 1_000);
    await db.sesiones.put(sesion("curso", 2_000, "en curso", ["EJ-001", "EJ-039", "EJ-060"]));
    await guardarV("v2", [sacarEjercicio(v1[0] as DiaRutina, 1)], 3_000);
    const enCurso = await db.sesiones.get("curso");
    expect(enCurso?.estado).toBe("en curso");
    expect(enCurso?.fotoPlan.map((f) => f.ejercicioId)).toEqual(["EJ-001", "EJ-039", "EJ-060"]);
    expect((await leerRutinaVigente(db))?.version.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual([
      "EJ-001",
      "EJ-060",
    ]);
  });

  it("TST-F4-017 al pasar de cuerpo completo de 3 días a torso y piernas de 4, la carga del press banca sale de su último press banca", async () => {
    const press = "EJ-025";
    const antes = Date.UTC(2026, 10, 23, 15);
    const s = sesion("previa", antes, "completa", [press]);
    const series: Serie[] = [1, 2, 3].map((n) => ({
      id: `previa:0:${press}:${n}`,
      sesionId: "previa",
      ejercicioId: press,
      diaLogico: s.diaLogico,
      carga: 6000,
      cargaIngresada: 60,
      unidad: "kg",
      reps: 10,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: antes + n * 60_000,
    }));
    const ficha = ejercicioPorId(press);
    if (ficha === undefined) throw new Error("falta press");
    const contexto: ContextoCarga = {
      zonasDeclaradas: [],
      modoPrudente: false,
      patrones: { [press]: ficha.patron },
      desbloqueos: [],
      experiencia: "intermedio",
      sexo: "hombre",
      pesoCorporal: 80,
      marca1RM: null,
      rutina: { repsMin: 6, repsMax: 10, creadaEn: Date.UTC(2026, 10, 30) },
    };
    // La rutina nueva (otra versión) no es un ejercicio nuevo: el historial del ejercicio manda.
    const sug = sugerirCarga(ejercicioCarga(ficha), { sesiones: [s], series }, contexto, Date.UTC(2026, 11, 2, 15));
    expect(sug.regla).not.toBe("primera-vez");
    expect(sug.carga).not.toBeNull();
    expect(sug.datos.base).toBe(6000);
    expect(sug.carga ?? 0).toBeGreaterThanOrEqual(6000);
    expect(sug.topeSemana === null || (sug.carga ?? 0) <= sug.topeSemana).toBe(true);
  });
});

describe("guardar una rutina larga (REQ-F4-09)", () => {
  it("TST-F4-022 una sesión de más minutos que el perfil avisa pero se puede guardar igual", async () => {
    const d = dia("Larga", [...CINCO_A, ...CINCO_B]);
    expect(validarRutinaPropia({ nombre: "Larga", dias: [d] }).ok).toBe(true);
    await guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Larga", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: [d],
      diasSemana: [2],
      ahora: 1,
    });
    expect(await db.versionesRutina.count()).toBe(1);
  });
});

describe("la rutina no guarda ids inexistentes ni bloqueados (REQ-F4-08, REQ-F6-05)", () => {
  const entrada = (dias: DiaRutina[], planId = "p1") => ({
    rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" as const },
    versionId: `v-${planId}`,
    planId,
    dias,
    diasSemana: [1],
    ahora: 1_000,
  });

  it("TST-F4-007 un id que no está en la biblioteca ni entre los propios se rechaza y no escribe nada", async () => {
    await expect(guardarRutina(db, gen, entrada([dia("A", ["EJ-999"])]))).rejects.toThrow(/ARGFIT-F4-EJERCICIO/);
    expect(await db.versionesRutina.count()).toBe(0);
    expect(await db.plan.count()).toBe(0);
  });

  it("TST-F4-007 un ejercicio propio guardado sí se acepta", async () => {
    await db.ejerciciosPropios.put({
      id: "propio-1",
      nombre: "Mi remo",
      tipo: "fuerza",
      patron: "tirón",
      equipo: "mancuernas",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["ninguna"],
    });
    await guardarRutina(db, gen, entrada([dia("A", ["propio-1"])]));
    expect(await db.versionesRutina.count()).toBe(1);
  });

  it("TST-F4-007 un ejercicio bloqueado por dolor sin un desbloqueo posterior se rechaza; con el desbloqueo se guarda", async () => {
    await db.bloqueos.put({ id: "b1", ejercicioId: "EJ-001", fecha: 500 });
    await expect(guardarRutina(db, gen, entrada([dia("A", ["EJ-001"])]))).rejects.toThrow(/ARGFIT-F4-BLOQUEADO/);
    expect(await db.versionesRutina.count()).toBe(0);
    await db.confirmaciones.put({ id: "d1", tipo: "desbloqueo", ejercicioId: "EJ-001", zona: null, fecha: 600 });
    await guardarRutina(db, gen, entrada([dia("A", ["EJ-001"])]));
    expect(await db.versionesRutina.count()).toBe(1);
  });
});

describe("validaciones de los días y los movimientos (REQ-F4-10)", () => {
  const base = async () => {
    await guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: [dia("A", ["EJ-001"]), dia("B", ["EJ-006"])],
      diasSemana: [1, 4],
      ahora: 1,
    });
  };

  it("TST-F4-023 los días de la semana van de 1 a 7, sin repetir, y tantos como días de rutina", async () => {
    await base();
    await expect(guardarDiasSemana(db, gen, "p1", [1, 8])).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await expect(guardarDiasSemana(db, gen, "p1", [2, 2])).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await expect(guardarDiasSemana(db, gen, "p1", [2])).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await expect(guardarDiasSemana(db, gen, "p1", [5, 2])).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await guardarDiasSemana(db, gen, "p1", [2, 5]);
    expect((await db.plan.get("p1"))?.diasSemana).toEqual([2, 5]);
  });

  it("TST-F4-051 los días de movilidad se guardan, pueden repetir los de fuerza y se validan", async () => {
    await base();
    await expect(guardarDiasMovilidad(db, gen, "p1", [3, 8])).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await expect(guardarDiasMovilidad(db, gen, "p1", [3, 3])).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect((await db.plan.get("p1"))?.diasMovilidad).toBeUndefined();
    await guardarDiasMovilidad(db, gen, "p1", [1, 6]);
    expect((await db.plan.get("p1"))?.diasMovilidad).toEqual([1, 6]);
    expect((await db.plan.get("p1"))?.diasSemana).toEqual([1, 4]);
    await guardarDiasMovilidad(db, gen, "p1", []);
    expect((await db.plan.get("p1"))?.diasMovilidad).toEqual([]);
  });

  it("TST-F4-051 guardarRutina conserva los días de movilidad que se le pasan", async () => {
    await base();
    await guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId: "v2",
      planId: "p2",
      dias: [dia("A", ["EJ-001"]), dia("B", ["EJ-006"])],
      diasSemana: [2, 5],
      diasMovilidad: [2, 7],
      ahora: 2,
    });
    expect((await db.plan.get("p2"))?.diasMovilidad).toEqual([2, 7]);
  });

  it("TST-F4-023 un movimiento con una fecha inválida se rechaza y no cambia el plan", async () => {
    await base();
    await expect(guardarMovimientos(db, gen, "p1", [{ de: "ayer", a: "2026-12-03" }])).rejects.toThrow(
      /ARGFIT-F4-PLAN/,
    );
    await expect(guardarMovimientos(db, gen, "p1", [{ de: "2026-02-30", a: "2026-12-03" }])).rejects.toThrow(
      /ARGFIT-F4-PLAN/,
    );
    expect((await db.plan.get("p1"))?.movimientos).toEqual([]);
    await guardarMovimientos(db, gen, "p1", [{ de: "2026-12-01", a: "2026-12-03" }]);
    expect((await db.plan.get("p1"))?.movimientos).toEqual([{ de: "2026-12-01", a: "2026-12-03" }]);
  });
});

describe("decisiones de la persona con ids deterministas (REQ-F4-08, REQ-F6-05)", () => {
  const cambio = (motivo: "carga-alta" | "equipo"): Propuesta => ({
    id: `ejercicio:0:0:EJ-025:EJ-026`,
    tipo: "cambiar-ejercicio",
    dia: 0,
    posicion: 0,
    de: "EJ-025",
    a: "EJ-026",
    motivo,
  });

  it("TST-F4-019 rechazar una propuesta de carga alta escribe una sola fila (mantener) y repetir el toque no la duplica", async () => {
    await rechazarPropuesta(db, gen, cambio("carga-alta"), ["hombro"], 100);
    await rechazarPropuesta(db, gen, cambio("carga-alta"), ["hombro"], 100);
    const filas = await db.confirmaciones.toArray();
    expect(filas).toHaveLength(1);
    expect(filas[0]).toMatchObject({ tipo: CONFIRMACION_MANTENER, ejercicioId: "EJ-025", zona: "hombro" });
  });

  it("TST-F4-018 rechazar cualquier otra propuesta escribe una sola fila de rechazo con id determinista", async () => {
    await rechazarPropuesta(db, gen, cambio("equipo"), ["ninguna"], 100);
    await rechazarPropuesta(db, gen, cambio("equipo"), ["ninguna"], 101);
    const filas = await db.confirmaciones.toArray();
    expect(filas).toHaveLength(1);
    expect(filas[0]).toMatchObject({ tipo: CONFIRMACION_RECHAZADA, ejercicioId: cambio("equipo").id });
    await rechazarPropuesta(db, gen, { id: "calentamiento:a|b", tipo: "calentamiento", a: ["a", "b"] }, [], 102);
    expect(await db.confirmaciones.count()).toBe(2);
  });

  it("TST-F4-020 aceptar un calentamiento y desbloquear un ejercicio usan ids deterministas: repetir no duplica", async () => {
    await aceptarCalentamiento(db, gen, ["hombros", "cadera"], 100);
    await aceptarCalentamiento(db, gen, ["hombros", "cadera"], 200);
    await desbloquearEjercicio(db, gen, "EJ-001", 300);
    await desbloquearEjercicio(db, gen, "EJ-001", 400);
    const filas = await db.confirmaciones.toArray();
    expect(filas).toHaveLength(2);
    expect(filas.find((f) => f.tipo === "desbloqueo")?.fecha).toBe(400);
    expect(filas.find((f) => f.tipo === CONFIRMACION_CALENTAMIENTO_ACEPTADO)?.zona).toBe("hombros|cadera");
  });
});

describe("Mis rutinas: empezar y editar (REQ-F4-19, REQ-F4-23)", () => {
  const torso = [dia("Torso A", CINCO_A), dia("Pierna A", CINCO_B), dia("Torso B", CINCO_A), dia("Pierna B", CINCO_B)];
  const completo = [dia("A", CINCO_A), dia("B", CINCO_B), dia("C", CINCO_A)];
  const guardar = (rutinaId: string, nombre: string, dias: DiaRutina[], n: number, ahora: number, sinPlan = false) =>
    guardarRutina(db, gen, {
      rutina: { id: rutinaId, nombre, origen: "propia" },
      versionId: `v-${rutinaId}-${n}`,
      planId: `p-${rutinaId}-${n}`,
      dias,
      diasSemana: diasPropuestos(dias.length),
      ahora,
      sinPlan,
    });
  const sesionHecha = async (): Promise<Sesion> => {
    const s: Sesion = {
      id: "s-previa",
      tipo: "fuerza",
      diaLogico: diaLogico(500),
      inicio: 500,
      fin: 900,
      creadaEn: 500,
      estado: "completa",
      versionRutinaId: "v-torso-1",
      diaDeRutina: 0,
      fotoPlan: [],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    };
    await db.sesiones.put(s);
    return s;
  };

  it("TST-F4-055 sin rutinas propias no hay nada que listar y las de plantilla no cuentan", async () => {
    expect(await leerRutinasPropias(db)).toEqual([]);
    await db.rutinas.put({ id: "plantilla-x", nombre: "Plantilla", origen: "plantilla" });
    await db.versionesRutina.put({ id: "vx", rutinaId: "plantilla-x", creadaEn: 1, dias: completo });
    expect(await leerRutinasPropias(db)).toEqual([]);
  });

  it("TST-F4-054 'Empezar' en la otra rutina la vuelve el plan activo con los días propuestos y no toca las sesiones", async () => {
    await guardar("torso", "Torso y pierna", torso, 1, 1_000);
    await guardar("completo", "Cuerpo completo", completo, 1, 2_000, true);
    const previa = await sesionHecha();
    const versionesAntes = await db.versionesRutina.count();
    expect((await leerRutinaVigente(db))?.rutina.id).toBe("torso");
    expect((await leerRutinasPropias(db)).filter((r) => r.activa).map((r) => r.rutina.id)).toEqual(["torso"]);

    await empezarRutina(db, gen, { rutinaId: "completo", planId: "p-empezar", ahora: 3_000 });

    const vigente = await leerRutinaVigente(db);
    expect(vigente?.rutina.id).toBe("completo");
    expect(vigente?.plan.diasSemana).toEqual(diasPropuestos(3));
    expect(vigente?.plan.diasMovilidad).toBeUndefined();
    expect(vigente?.plan.movimientos).toEqual([]);
    expect(vigente?.version.dias).toEqual(completo);
    expect(await db.versionesRutina.count()).toBe(versionesAntes);
    expect(await db.sesiones.toArray()).toEqual([previa]);
    expect((await leerRutinasPropias(db)).filter((r) => r.activa).map((r) => r.rutina.id)).toEqual(["completo"]);
  });

  it("TST-F4-054 empezar es idempotente: repetir el mismo toque no escribe otro plan", async () => {
    await guardar("torso", "Torso y pierna", torso, 1, 1_000);
    await guardar("completo", "Cuerpo completo", completo, 1, 2_000, true);
    await empezarRutina(db, gen, { rutinaId: "completo", planId: "p-empezar", ahora: 3_000 });
    const planes = await db.plan.toArray();
    await empezarRutina(db, gen, { rutinaId: "completo", planId: "p-empezar", ahora: 9_000 });
    expect(await db.plan.toArray()).toEqual(planes);
  });

  it("TST-F4-054 el plan nuevo rige después del vigente aunque el reloj no avance", async () => {
    await guardar("torso", "Torso y pierna", torso, 1, 5_000);
    await guardar("completo", "Cuerpo completo", completo, 1, 4_000, true);
    await empezarRutina(db, gen, { rutinaId: "completo", planId: "p-empezar", ahora: 5_000 });
    expect((await leerRutinaVigente(db))?.rutina.id).toBe("completo");
  });

  it("TST-F4-055 empezar una rutina que no existe, o de plantilla, se rechaza y no escribe nada", async () => {
    await guardar("torso", "Torso y pierna", torso, 1, 1_000);
    const antes = await db.plan.count();
    await expect(empezarRutina(db, gen, { rutinaId: "no-existe", planId: "p-x", ahora: 2_000 })).rejects.toThrow(
      /ARGFIT-F4-RUTINA/,
    );
    await db.rutinas.put({ id: "plantilla-x", nombre: "Plantilla", origen: "plantilla" });
    await db.versionesRutina.put({ id: "vx", rutinaId: "plantilla-x", creadaEn: 1, dias: completo });
    await expect(empezarRutina(db, gen, { rutinaId: "plantilla-x", planId: "p-y", ahora: 2_000 })).rejects.toThrow(
      /ARGFIT-F4-RUTINA/,
    );
    expect(await db.plan.count()).toBe(antes);
  });

  it("TST-F4-054 empezar con una generación vieja no escribe nada", async () => {
    await guardar("torso", "Torso y pierna", torso, 1, 1_000);
    await expect(empezarRutina(db, gen + 1, { rutinaId: "torso", planId: "p-z", ahora: 2_000 })).rejects.toThrow();
    expect(await db.plan.count()).toBe(1);
  });

  it("TST-F4-062 editar la rutina que no es la activa guarda la versión nueva sin plan y deja el plan como estaba", async () => {
    await guardar("torso", "Torso y pierna", torso, 1, 1_000);
    await guardar("completo", "Cuerpo completo", completo, 1, 2_000, true);
    const planes = await db.plan.toArray();
    const editada = completo.map((d, i) => (i === 0 ? { ...d, nombre: "A editado" } : d));
    await guardar("completo", "Cuerpo completo", editada, 2, 3_000, true);
    expect(await db.plan.toArray()).toEqual(planes);
    expect((await leerRutinaVigente(db))?.rutina.id).toBe("torso");
    const guardada = (await leerRutinasPropias(db)).find((r) => r.rutina.id === "completo");
    expect(guardada?.version.dias[0]?.nombre).toBe("A editado");
    expect(guardada?.activa).toBe(false);
    // Las sesiones y la versión vieja siguen: es una versión más, no un cambio de la anterior.
    expect(await db.versionesRutina.where("rutinaId").equals("completo").count()).toBe(2);
  });

  it("TST-F4-063 sin plan se mantienen las validaciones: rango, ids inexistentes y bloqueados por dolor", async () => {
    const mal = [{ nombre: "A", ejercicios: [ej("EJ-001", { repsMin: 12, repsMax: 8 })] }];
    await expect(guardar("r", "Mi rutina", mal, 1, 1_000, true)).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await expect(guardar("r", "Mi rutina", [dia("A", ["EJ-999"])], 2, 1_000, true)).rejects.toThrow(
      /ARGFIT-F4-EJERCICIO/,
    );
    await db.bloqueos.put({ id: "b1", ejercicioId: "EJ-001", fecha: 500 });
    await expect(guardar("r", "Mi rutina", [dia("A", ["EJ-001"])], 3, 1_000, true)).rejects.toThrow(
      /ARGFIT-F4-BLOQUEADO/,
    );
    expect(await db.versionesRutina.count()).toBe(0);
    expect(await db.plan.count()).toBe(0);
  });

  it("TST-F4-062 la rutina más recién guardada va primero y cada una trae solo su última versión", async () => {
    await guardar("torso", "Torso y pierna", torso, 1, 1_000);
    await guardar("completo", "Cuerpo completo", completo, 1, 2_000, true);
    await guardar("torso", "Torso y pierna", torso.slice(0, 2), 2, 3_000);
    const lista = await leerRutinasPropias(db);
    expect(lista.map((r) => r.rutina.id)).toEqual(["torso", "completo"]);
    expect(lista[0]?.version.dias).toHaveLength(2);
    expect(lista.filter((r) => r.activa)).toHaveLength(1);
  });
});
