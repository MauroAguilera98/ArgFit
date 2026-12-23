// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TST-F4-139 · TASK-F4-30 · REQ-F4-10 · TST-F4-175 · TASK-F4-35
// REQ-F4-25 · TST-F4-080 · TST-F4-081 · TST-F4-082 · TASK-F4-13
// REQ-F4-19 · REQ-F4-23 · TST-F4-054 · TST-F4-055 · TST-F4-062 · TST-F4-063 · TASK-F4-10
// REQ-F4-03 · REQ-F4-07 · REQ-F4-08 · TST-F4-005 · TST-F4-006 · TST-F4-020 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-022 · TASK-F4-03
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { CONFIRMACION_CALENTAMIENTO_ACEPTADO } from "../domain/calentamiento";
import { diasPropuestos } from "../domain/dias";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { CONFIRMACION_MANTENER } from "../domain/progresion/zonas";
import { CONFIRMACION_RECHAZADA, type Propuesta } from "../domain/recomendaciones";
import { type DiaRutina, reemplazarEjercicio, sacarEjercicio, validarRutinaPropia } from "../domain/rutinaPropia";
import { planificadasDe } from "../domain/semana";
import { diaLogico, semanaDe, sumarDias } from "../domain/tiempo";
import type { ContextoCarga, EjercicioDeRutina, Instante, Serie, Sesion } from "../domain/tipos";
import { ejercicioCarga } from "./ajustes";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { ErrorGeneracion } from "./escribir";
import {
  aceptarCalentamiento,
  desbloquearEjercicio,
  duplicarRutina,
  eliminarRutina,
  empezarRutina,
  guardarConfirmacion,
  guardarDiasMovilidad,
  guardarDiasSemana,
  guardarMovimientos,
  guardarRutina,
  leerRutinasPropias,
  leerRutinaVigente,
  nombreDeCopia,
  nombresFaltantes,
  rechazarPropuesta,
  SUFIJO_COPIA,
  TEXTO_PROPIO_FALTANTE,
} from "./rutinas";
import { idDeSerie } from "./series";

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

  it("TST-F4-006 un ejercicio propio por segundos se valida con su rango (120 s se guarda, 601 s no) y uno por reps sigue hasta 100", async () => {
    const propio = (id: string, modo: "reps" | "segundos") =>
      db.ejerciciosPropios.put({
        id,
        nombre: `Mi ${id}`,
        tipo: "fuerza",
        patron: "core",
        equipo: "peso corporal",
        modo,
        paso: 250,
        zonasCargaAlta: ["ninguna"],
      });
    await propio("plancha-propia", "segundos");
    await propio("remo-propio", "reps");
    const con = (ejercicioId: string, segundos: number) => [
      { nombre: "A", ejercicios: [ej(ejercicioId, { repsMin: segundos, repsMax: segundos })] },
    ];
    await guardarRutina(db, gen, entrada(con("plancha-propia", 120), "p-120"));
    expect(await db.versionesRutina.count()).toBe(1);
    await expect(guardarRutina(db, gen, entrada(con("plancha-propia", 601), "p-601"))).rejects.toThrow(
      /ARGFIT-F4-RUTINA/,
    );
    await expect(guardarRutina(db, gen, entrada(con("remo-propio", 101), "p-101"))).rejects.toThrow(/ARGFIT-F4-RUTINA/);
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
    await guardarDiasSemana(db, gen, "p1", [5, 2]);
    expect((await db.plan.get("p1"))?.diasSemana).toEqual([5, 2]);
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
  // El cliente manda siempre días de la semana y plan: la capa de datos decide si los escribe.
  const guardar = (rutinaId: string, nombre: string, dias: DiaRutina[], n: number, ahora: number) =>
    guardarRutina(db, gen, {
      rutina: { id: rutinaId, nombre, origen: "propia" },
      versionId: `v-${rutinaId}-${n}`,
      planId: `p-${rutinaId}-${n}`,
      dias,
      diasSemana: diasPropuestos(dias.length),
      ahora,
    });
  const empezar = (rutinaId: string, planId: string, ahora: number, versionId = `v-${planId}`) =>
    empezarRutina(db, gen, { rutinaId, planId, versionId, ahora });
  /** "Cuerpo completo" guardada primero y "Torso y pierna" después: la activa es la segunda. */
  const dosRutinas = async () => {
    await guardar("completo", "Cuerpo completo", completo, 1, 1_000);
    await guardar("torso", "Torso y pierna", torso, 1, 2_000);
  };
  const sesion = (id: string, dia: string, estado: Sesion["estado"], tipo: Sesion["tipo"] = "fuerza"): Sesion => ({
    id,
    tipo,
    diaLogico: dia,
    inicio: 500,
    fin: estado === "en curso" ? null : 900,
    creadaEn: 500,
    estado,
    versionRutinaId: "v-torso-1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  const activaId = async () => (await leerRutinaVigente(db))?.rutina.id;

  it("TST-F4-055 sin rutinas propias no hay nada que listar y las de plantilla no cuentan", async () => {
    expect(await leerRutinasPropias(db)).toEqual([]);
    await db.rutinas.put({ id: "plantilla-x", nombre: "Plantilla", origen: "plantilla" });
    await db.versionesRutina.put({ id: "vx", rutinaId: "plantilla-x", creadaEn: 1, dias: completo });
    expect(await leerRutinasPropias(db)).toEqual([]);
  });

  it("TST-F4-054 'Empezar' en la otra rutina la vuelve el plan activo con los días propuestos y no toca las sesiones", async () => {
    await dosRutinas();
    const previa = sesion("s-previa", diaLogico(500), "completa");
    await db.sesiones.put(previa);
    expect(await activaId()).toBe("torso");
    expect((await leerRutinasPropias(db)).filter((r) => r.activa).map((r) => r.rutina.id)).toEqual(["torso"]);

    await empezar("completo", "p-empezar", 3 * 86_400_000);

    const vigente = await leerRutinaVigente(db);
    expect(vigente?.rutina.id).toBe("completo");
    expect(vigente?.plan.diasSemana).toEqual(diasPropuestos(3));
    expect(vigente?.plan.diasMovilidad).toBeUndefined();
    expect(vigente?.plan.movimientos).toEqual([]);
    expect(vigente?.version.dias).toEqual(completo);
    expect(await db.sesiones.toArray()).toEqual([previa]);
    expect((await leerRutinasPropias(db)).filter((r) => r.activa).map((r) => r.rutina.id)).toEqual(["completo"]);
  });

  it("TST-F4-054 empezar copia la última versión como versión nueva con creadaEn de ahora y los mismos días", async () => {
    await dosRutinas();
    const antes = await db.versionesRutina.where("rutinaId").equals("completo").toArray();
    const ultima = antes.reduce((a, b) => (b.creadaEn > a.creadaEn ? b : a));
    await empezar("completo", "p-empezar", 3_000, "v-nueva");
    const despues = await db.versionesRutina.where("rutinaId").equals("completo").toArray();
    expect(despues).toHaveLength(antes.length + 1);
    const nueva = despues.find((v) => v.id === "v-nueva");
    expect(nueva?.creadaEn).toBeGreaterThan(ultima.creadaEn);
    expect(nueva?.creadaEn).toBe(3_000);
    expect(nueva?.dias).toEqual(ultima.dias);
    expect(nueva?.dias).not.toBe(ultima.dias);
    expect((await leerRutinaVigente(db))?.version.id).toBe("v-nueva");
    // La versión de antes sigue intacta.
    expect(await db.versionesRutina.get(ultima.id)).toEqual(ultima);
  });

  it("TST-F4-054 empezar es idempotente: repetir el mismo toque no escribe otro plan ni otra versión", async () => {
    await dosRutinas();
    await empezar("completo", "p-empezar", 3_000, "v-nueva");
    const planes = await db.plan.toArray();
    const versiones = await db.versionesRutina.toArray();
    await empezar("completo", "p-empezar", 9_000, "v-nueva");
    expect(await db.plan.toArray()).toEqual(planes);
    expect(await db.versionesRutina.toArray()).toEqual(versiones);
  });

  it("TST-F4-054 empezar la rutina que ya es la activa no escribe nada, ni con otro id", async () => {
    await dosRutinas();
    const planes = await db.plan.toArray();
    const versiones = await db.versionesRutina.toArray();
    await empezar("torso", "p-otro", 5_000, "v-otra");
    expect(await db.plan.toArray()).toEqual(planes);
    expect(await db.versionesRutina.toArray()).toEqual(versiones);
  });

  it("TST-F4-054 el plan y la versión nuevos rigen después de lo que ya hay aunque el reloj no avance", async () => {
    await guardar("completo", "Cuerpo completo", completo, 1, 1_000);
    await guardar("torso", "Torso y pierna", torso, 1, 5_000);
    await empezar("completo", "p-empezar", 4_000);
    expect((await leerRutinaVigente(db))?.rutina.id).toBe("completo");
    const vigente = await leerRutinaVigente(db);
    expect(vigente?.plan.desde).toBeGreaterThan(5_000);
  });

  it("TST-F4-054 con una sesión de fuerza de hoy en curso, cargando después o completa se rechaza y no escribe nada", async () => {
    await dosRutinas();
    const ahora = new Date(2026, 11, 2, 12).getTime();
    const hoy = diaLogico(ahora);
    for (const estado of ["en curso", "cargando despues", "completa"] as const) {
      await db.sesiones.clear();
      await db.sesiones.put(sesion("s-hoy", hoy, estado));
      const planes = await db.plan.toArray();
      const versiones = await db.versionesRutina.toArray();
      await expect(empezar("completo", `p-${estado}`, ahora)).rejects.toThrow(/ARGFIT-F4-SESION-HOY/);
      expect(await db.plan.toArray()).toEqual(planes);
      expect(await db.versionesRutina.toArray()).toEqual(versiones);
    }
  });

  it("TST-F4-054 una sesión de otro día, una incompleta de hoy o de movilidad no impiden empezar", async () => {
    await dosRutinas();
    const ahora = new Date(2026, 11, 2, 12).getTime();
    await db.sesiones.bulkPut([
      sesion("ayer", diaLogico(ahora - 86_400_000), "completa"),
      sesion("inc", diaLogico(ahora), "incompleta"),
      sesion("mov", diaLogico(ahora), "completa", "movilidad"),
    ]);
    await empezar("completo", "p-empezar", ahora);
    expect(await activaId()).toBe("completo");
  });

  it("TST-F4-055 empezar una rutina que no existe, o de plantilla, se rechaza y no escribe nada", async () => {
    await dosRutinas();
    const antes = await db.plan.count();
    await expect(empezar("no-existe", "p-x", 2_000)).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await db.rutinas.put({ id: "plantilla-x", nombre: "Plantilla", origen: "plantilla" });
    await db.versionesRutina.put({ id: "vx", rutinaId: "plantilla-x", creadaEn: 1, dias: completo });
    await expect(empezar("plantilla-x", "p-y", 2_000)).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect(await db.plan.count()).toBe(antes);
  });

  it("TST-F4-055 empezar una rutina con un ejercicio propio que ya no existe se rechaza, lo dice por nombre y no escribe nada", async () => {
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
    await guardar("con-propio", "Con propio", [dia("A", ["propio-1", "EJ-001"])], 1, 1_000);
    await guardar("torso", "Torso y pierna", torso, 1, 2_000);
    await db.ejerciciosPropios.delete("propio-1");
    const planes = await db.plan.toArray();
    const versiones = await db.versionesRutina.toArray();
    await expect(empezar("con-propio", "p-x", 3_000)).rejects.toThrow(/ARGFIT-F4-EJERCICIO/);
    expect(await db.plan.toArray()).toEqual(planes);
    expect(await db.versionesRutina.toArray()).toEqual(versiones);
    expect(await nombresFaltantes(db, "con-propio")).toEqual([TEXTO_PROPIO_FALTANTE]);
    expect(await nombresFaltantes(db, "torso")).toEqual([]);
  });

  it("TST-F4-055 empezar revalida los rangos y de 1 a 6 días: una versión guardada fuera de rango se rechaza", async () => {
    await dosRutinas();
    await db.versionesRutina.put({
      id: "v-mala",
      rutinaId: "completo",
      creadaEn: 9_000,
      dias: [{ nombre: "A", ejercicios: [ej("EJ-001", { repsMin: 12, repsMax: 8 })] }],
    });
    await expect(empezar("completo", "p-x", 10_000)).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await db.versionesRutina.put({
      id: "v-siete",
      rutinaId: "completo",
      creadaEn: 11_000,
      dias: Array.from({ length: 7 }, () => dia("D", CINCO_A)),
    });
    await expect(empezar("completo", "p-y", 12_000)).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect(await activaId()).toBe("torso");
  });

  it("TST-F4-054 empezar con una generación vieja no escribe nada", async () => {
    await dosRutinas();
    await expect(
      empezarRutina(db, gen + 1, { rutinaId: "completo", planId: "p-z", versionId: "v-z", ahora: 4_000 }),
    ).rejects.toThrow();
    expect(await activaId()).toBe("torso");
  });

  it("TST-F4-054 empezar sube meta.maxAhora igual que las demás escrituras con hechoEn", async () => {
    await dosRutinas();
    const ahora = Date.now() + 5_000;
    await empezar("completo", "p-empezar", ahora);
    expect(Number((await db.meta.get("maxAhora"))?.valor)).toBe(ahora);
  });

  it("TST-F4-062 guardar una rutina que no es la del plan vigente no escribe plan, aunque el cliente mande días de la semana", async () => {
    await dosRutinas();
    const planes = await db.plan.toArray();
    const editada = completo.map((d, i) => (i === 0 ? { ...d, nombre: "A editado" } : d));
    await guardar("completo", "Cuerpo completo", editada, 2, 3_000);
    expect(await db.plan.toArray()).toEqual(planes);
    expect(await activaId()).toBe("torso");
    const guardada = (await leerRutinasPropias(db)).find((r) => r.rutina.id === "completo");
    expect(guardada?.version.dias[0]?.nombre).toBe("A editado");
    expect(guardada?.activa).toBe(false);
    expect(await db.versionesRutina.where("rutinaId").equals("completo").count()).toBe(2);
  });

  it("TST-F4-020 aceptar volver a un tipo ya usado (T3a → T4a → T3a) con `activar` vuelve a hacer regir T3a", async () => {
    const plantilla = (tipo: string, dias: DiaRutina[], n: number, ahora: number, activar?: true) =>
      guardarRutina(db, gen, {
        rutina: { id: `plantilla-${tipo}`, nombre: tipo, origen: "plantilla" },
        versionId: `v-${tipo}-${n}`,
        planId: `p-${tipo}-${n}`,
        dias,
        diasSemana: diasPropuestos(dias.length),
        ahora,
        ...(activar === undefined ? {} : { activar }),
      });
    await plantilla("T3a", completo, 1, 1_000);
    await plantilla("T4a", torso, 1, 2_000, true);
    expect(await activaId()).toBe("plantilla-T4a");
    // Sin pedirlo, guardar una rutina que existe y no es la vigente no cambia el plan (el caso que protege REQ-F4-23).
    await plantilla("T3a", completo, 2, 3_000);
    expect(await activaId()).toBe("plantilla-T4a");
    // Aceptar la propuesta pide que el plan pase a esa rutina: rige T3a con su versión nueva y sus días.
    await plantilla("T3a", completo, 3, 4_000, true);
    const vigente = await leerRutinaVigente(db);
    expect(vigente?.rutina.id).toBe("plantilla-T3a");
    expect(vigente?.version.id).toBe("v-T3a-3");
    expect(vigente?.plan.diasSemana).toEqual(diasPropuestos(3));
    // Con `activar` se validan los días de la semana igual que con una rutina nueva.
    await expect(
      guardarRutina(db, gen, {
        rutina: { id: "plantilla-T4a", nombre: "T4a", origen: "plantilla" },
        versionId: "v-T4a-mal",
        planId: "p-T4a-mal",
        dias: torso,
        diasSemana: [1, 2],
        ahora: 5_000,
        activar: true,
      }),
    ).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect(await activaId()).toBe("plantilla-T3a");
  });

  it("TST-F4-020 con el reloj quieto, aceptar una propuesta con `activar` después de empezar una propia rige lo aceptado; un doble toque no mueve el plan", async () => {
    const AHORA = 5_000;
    const aceptar = () =>
      guardarRutina(db, gen, {
        rutina: { id: "plantilla-T3a", nombre: "T3a", origen: "plantilla" },
        versionId: "v-T3a-2",
        planId: "p-T3a-2",
        dias: completo,
        diasSemana: diasPropuestos(3),
        ahora: AHORA,
        activar: true,
      });
    await guardar("torso", "Torso y pierna", torso, 1, AHORA);
    // Elegir la plantilla la deja vigente; volver a la propia con `empezarRutina` pasa por delante.
    await guardarRutina(db, gen, {
      rutina: { id: "plantilla-T3a", nombre: "T3a", origen: "plantilla" },
      versionId: "v-T3a-1",
      planId: "p-T3a-1",
      dias: completo,
      diasSemana: diasPropuestos(3),
      ahora: AHORA,
    });
    // `empezarRutina` deja su plan por delante del vigente aunque el reloj no avance.
    await empezar("torso", "p-empezar", AHORA);
    expect(await activaId()).toBe("torso");
    const empezado = await db.plan.get("p-empezar");
    await aceptar();
    expect(await activaId()).toBe("plantilla-T3a");
    const aceptado = await db.plan.get("p-T3a-2");
    expect(aceptado?.desde).toBeGreaterThan(empezado?.desde ?? Number.POSITIVE_INFINITY);
    // Doble toque: mismo plan, mismo `desde`, y sigue rigiendo lo aceptado.
    await aceptar();
    expect((await db.plan.get("p-T3a-2"))?.desde).toBe(aceptado?.desde);
    expect(await db.plan.where("id").equals("p-T3a-2").count()).toBe(1);
    expect(await activaId()).toBe("plantilla-T3a");
  });

  it("TST-F4-020 si otro plan entró después (otra pestaña), volver a guardar con el mismo planId hace regir lo guardado", async () => {
    const aceptar = (ahora: number, dias: DiaRutina[]) =>
      guardarRutina(db, gen, {
        rutina: { id: "plantilla-T3a", nombre: "T3a", origen: "plantilla" },
        versionId: "v-T3a-2",
        planId: "p-T3a-2",
        dias,
        diasSemana: diasPropuestos(3),
        ahora,
        activar: true,
      });
    await guardar("torso", "Torso y pierna", torso, 1, 500);
    await aceptar(1_000, completo);
    expect(await activaId()).toBe("plantilla-T3a");
    // Otra pestaña empieza la propia: su plan pasa a ser el vigente.
    await empezar("torso", "p-otra", 2_000);
    expect(await activaId()).toBe("torso");
    // La primera pestaña guarda de nuevo con sus mismos ids: tiene que regir, no quedar con el `desde` viejo.
    await aceptar(3_000, completo);
    expect(await activaId()).toBe("plantilla-T3a");
    expect((await db.plan.get("p-T3a-2"))?.desde).toBeGreaterThan(
      (await db.plan.get("p-otra"))?.desde ?? Number.POSITIVE_INFINITY,
    );
  });

  it("TST-F4-062 una rutina nueva o la del plan vigente sí escribe plan; una nueva puede traer una cantidad de días distinta", async () => {
    await dosRutinas();
    expect(await db.plan.count()).toBe(2);
    await guardar("torso", "Torso y pierna", torso.slice(0, 2), 2, 3_000);
    expect(await db.plan.count()).toBe(3);
    expect((await leerRutinaVigente(db))?.plan.diasSemana).toEqual(diasPropuestos(2));
  });

  it("TST-F4-062 editar la rutina activa deja intactos fotoPlan y versionRutinaId de las sesiones ya hechas", async () => {
    await dosRutinas();
    const previa = sesion("s-previa", diaLogico(500), "completa");
    await db.sesiones.put(previa);
    await guardar(
      "torso",
      "Torso y pierna",
      torso.map((d, i) => (i === 0 ? dia("Nuevo", ["EJ-006"]) : d)),
      2,
      3_000,
    );
    const despues = await db.sesiones.get("s-previa");
    expect(despues?.fotoPlan).toEqual(previa.fotoPlan);
    expect(despues?.versionRutinaId).toBe(previa.versionRutinaId);
    expect(await db.versionesRutina.get("v-torso-1")).toBeDefined();
    expect((await leerRutinaVigente(db))?.version.id).toBe("v-torso-2");
  });

  it("TST-F4-063 sin plan se mantienen las validaciones: rango, ids inexistentes y bloqueados por dolor", async () => {
    await dosRutinas();
    const planes = await db.plan.count();
    const versiones = await db.versionesRutina.count();
    const mal = [{ nombre: "A", ejercicios: [ej("EJ-001", { repsMin: 12, repsMax: 8 })] }];
    await expect(guardar("completo", "Mi rutina", mal, 5, 4_000)).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    await expect(guardar("completo", "Mi rutina", [dia("A", ["EJ-999"])], 6, 4_000)).rejects.toThrow(
      /ARGFIT-F4-EJERCICIO/,
    );
    await db.bloqueos.put({ id: "b1", ejercicioId: "EJ-001", fecha: 500 });
    await expect(guardar("completo", "Mi rutina", [dia("A", ["EJ-001"])], 7, 4_000)).rejects.toThrow(
      /ARGFIT-F4-BLOQUEADO/,
    );
    expect(await db.versionesRutina.count()).toBe(versiones);
    expect(await db.plan.count()).toBe(planes);
  });

  it("TST-F4-062 la rutina más recién guardada va primero y cada una trae solo su última versión", async () => {
    await dosRutinas();
    await guardar("torso", "Torso y pierna", torso.slice(0, 2), 2, 3_000);
    const lista = await leerRutinasPropias(db);
    expect(lista.map((r) => r.rutina.id)).toEqual(["torso", "completo"]);
    expect(lista[0]?.version.dias).toHaveLength(2);
    expect(lista.filter((r) => r.activa)).toHaveLength(1);
  });
});

describe("duplicar y eliminar una rutina (REQ-F4-25)", () => {
  const NOV = (d: number, h = 10): Instante => new Date(2026, 10, d, h).getTime();
  // "Torso y pierna": 4 días con 6 ejercicios en total.
  const torso = [
    dia("Torso A", ["EJ-001", "EJ-025"]),
    dia("Pierna A", ["EJ-006"]),
    dia("Torso B", ["EJ-039", "EJ-015"]),
    dia("Pierna B", ["EJ-026"]),
  ];
  const completo = [dia("A", CINCO_A), dia("B", CINCO_B), dia("C", CINCO_A)];
  const guardar = (rutinaId: string, nombre: string, dias: DiaRutina[], ahora: Instante) =>
    guardarRutina(db, gen, {
      rutina: { id: rutinaId, nombre, origen: "propia" },
      versionId: `v-${rutinaId}`,
      planId: `p-${rutinaId}`,
      dias,
      diasSemana: diasPropuestos(dias.length),
      ahora,
    });
  const empezar = (rutinaId: string, planId: string, ahora: Instante) =>
    empezarRutina(db, gen, { rutinaId, planId, versionId: `v-${planId}`, ahora });
  const sesion = (id: string, inicio: Instante): Sesion => ({
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v-torso",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12 }],
    marcasHecho: [],
    chequeoZonas: ["rodilla:2"],
    cerradaSola: false,
    cargadaDespues: false,
  });
  const serie = (s: Sesion, numero: number): Serie => ({
    id: idDeSerie(s.id, 0, "EJ-001", numero),
    sesionId: s.id,
    ejercicioId: "EJ-001",
    diaLogico: s.diaLogico,
    carga: 4000,
    cargaIngresada: 40,
    unidad: "kg",
    reps: 10,
    segundos: null,
    rir: 2,
    calentamiento: false,
    dolor: numero === 3 ? 4 : 0,
    punzante: false,
    zonaDolor: numero === 3 ? "rodilla" : null,
    confirmadaEn: s.inicio + numero * 60_000,
  });
  /** Las tablas que eliminar no debe tocar, leídas tal cual. */
  const intactas = async () => ({
    sesiones: await db.sesiones.toArray(),
    series: await db.series.toArray(),
    bloqueos: await db.bloqueos.toArray(),
    confirmaciones: await db.confirmaciones.toArray(),
    versiones: await db.versionesRutina.toArray(),
    vigente: await leerRutinaVigente(db),
  });
  /** Planificadas de cada semana de octubre a enero: lo que leen la semana cumplida, la racha y la XP. */
  const planificadas = async () => {
    const planes = await db.plan.toArray();
    return Array.from({ length: 16 }, (_, i) => sumarDias(semanaDe(NOV(1)), 7 * (i - 4))).map((semana) =>
      planificadasDe(semana, planes),
    );
  };
  /**
   * "Cuerpo completo" y "Torso y pierna" guardadas; 3 sesiones con 3 series cada una con "Torso y pierna", un bloqueo y una
   * confirmación; después "Empezar" en "Cuerpo completo" (`cuando`), así "Torso y pierna" deja de ser la activa.
   */
  const conHistoria = async (cuando: Instante) => {
    await guardar("completo", "Cuerpo completo", completo, NOV(4));
    await guardar("torso", "Torso y pierna", torso, NOV(5, 9));
    for (const [i, d] of [5, 6, 7].entries()) {
      const s = sesion(`s-${i}`, NOV(d, 18));
      await db.sesiones.put(s);
      await db.series.bulkPut([1, 2, 3].map((n) => serie(s, n)));
    }
    await db.bloqueos.put({ id: idDeSerie("s-2", 0, "EJ-001", 3), ejercicioId: "EJ-001", fecha: NOV(7, 18) });
    await guardarConfirmacion(db, gen, {
      id: "c-1",
      tipo: "mantener",
      ejercicioId: "EJ-025",
      zona: null,
      fecha: NOV(6),
    });
    await empezar("completo", "p-empezar", cuando);
  };

  it("TST-F4-080 'Duplicar' crea '<nombre> (copia)' con los mismos 4 días y 6 ejercicios y no cambia el plan activo", async () => {
    await guardar("completo", "Cuerpo completo", completo, NOV(4));
    await guardar("torso", "Torso y pierna", torso, NOV(5));
    const planes = await db.plan.toArray();
    const original = await db.versionesRutina.get("v-torso");

    const nombre = await duplicarRutina(db, gen, {
      rutinaId: "torso",
      nuevaRutinaId: "copia",
      versionId: "v-copia",
      ahora: NOV(6),
    });

    expect(nombre).toBe("Torso y pierna (copia)");
    const copia = (await leerRutinasPropias(db)).find((r) => r.rutina.id === "copia");
    expect(copia?.rutina).toEqual({ id: "copia", nombre: "Torso y pierna (copia)", origen: "propia" });
    expect(copia?.version.dias).toEqual(torso);
    expect(copia?.version.dias.flatMap((d) => d.ejercicios)).toHaveLength(6);
    expect(copia?.activa).toBe(false);
    expect(await db.plan.toArray()).toEqual(planes);
    expect((await leerRutinaVigente(db))?.rutina.id).toBe("torso");
    expect(await db.versionesRutina.get("v-torso")).toEqual(original);
  });

  it("TST-F4-080 un doble toque con los mismos ids escribe una sola copia; la copia no comparte objetos con la original", async () => {
    await guardar("torso", "Torso y pierna", torso, NOV(5));
    const entrada = { rutinaId: "torso", nuevaRutinaId: "copia", versionId: "v-copia", ahora: NOV(6) };
    await Promise.all([duplicarRutina(db, gen, entrada), duplicarRutina(db, gen, entrada)]);
    expect(await db.rutinas.count()).toBe(2);
    expect(await db.versionesRutina.where("rutinaId").equals("copia").count()).toBe(1);
    expect(await db.plan.count()).toBe(1);
  });

  it("TST-F4-080 un nombre largo se acorta para que la copia entre en el máximo y se pueda guardar", async () => {
    const largo = "x".repeat(60);
    expect(nombreDeCopia(largo).endsWith(SUFIJO_COPIA)).toBe(true);
    expect(validarRutinaPropia({ nombre: nombreDeCopia(largo), dias: torso }).ok).toBe(true);
    expect(nombreDeCopia("  Corta  ")).toBe("Corta (copia)");
  });

  it("TST-F4-080 no se duplica una plantilla ni una rutina que no existe, y nada se escribe", async () => {
    await db.rutinas.put({ id: "plantilla-x", nombre: "Plantilla", origen: "plantilla" });
    await db.versionesRutina.put({ id: "vx", rutinaId: "plantilla-x", creadaEn: 1, dias: completo });
    for (const rutinaId of ["plantilla-x", "no-existe"])
      await expect(
        duplicarRutina(db, gen, { rutinaId, nuevaRutinaId: "copia", versionId: "v-copia", ahora: NOV(6) }),
      ).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect(await db.rutinas.count()).toBe(1);
    expect(await db.versionesRutina.count()).toBe(1);
  });

  it("TST-F4-081 la rutina del plan activo no se elimina: se rechaza con un error claro y no cambia nada", async () => {
    await conHistoria(NOV(18));
    const antes = { ...(await intactas()), rutinas: await db.rutinas.toArray(), planes: await db.plan.toArray() };
    await expect(eliminarRutina(db, gen, "completo")).rejects.toThrow(/ARGFIT-F4-RUTINA-ACTIVA/);
    expect({ ...(await intactas()), rutinas: await db.rutinas.toArray(), planes: await db.plan.toArray() }).toEqual(
      antes,
    );
  });

  it("TST-F4-082 eliminar una rutina que no es la activa la saca de Mis rutinas y deja sesiones, series y plan activo iguales", async () => {
    await conHistoria(NOV(18));
    const antes = await intactas();
    const semanas = await planificadas();
    expect(antes.sesiones).toHaveLength(3);
    expect(antes.series).toHaveLength(9);

    await eliminarRutina(db, gen, "torso");

    expect((await leerRutinasPropias(db)).map((r) => r.rutina.id)).toEqual(["completo"]);
    expect(await intactas()).toEqual(antes);
    // El plan de "Torso y pierna" rigió los lunes 9 y 16: es historia de la semana cumplida y queda.
    expect(await db.plan.get("p-torso")).toBeDefined();
    expect(await planificadas()).toEqual(semanas);
  });

  it("TST-F4-082 un plan de la rutina que nunca rigió un lunes se quita; las semanas planificadas no cambian", async () => {
    await conHistoria(NOV(8));
    const antes = await intactas();
    const semanas = await planificadas();
    await eliminarRutina(db, gen, "torso");
    expect(await db.plan.get("p-torso")).toBeUndefined();
    expect(await db.plan.get("p-empezar")).toBeDefined();
    expect(await intactas()).toEqual(antes);
    expect(await planificadas()).toEqual(semanas);
  });

  it("TST-F4-082 un doble toque en eliminar no falla y una generación vieja no borra nada", async () => {
    await conHistoria(NOV(18));
    await expect(eliminarRutina(db, gen + 1, "torso")).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.rutinas.get("torso")).toBeDefined();
    await Promise.all([eliminarRutina(db, gen, "torso"), eliminarRutina(db, gen, "torso")]);
    expect(await db.rutinas.get("torso")).toBeUndefined();
    await expect(eliminarRutina(db, gen, "plantilla-ninguna")).resolves.toBeUndefined();
  });

  it("TST-F4-082 una rutina eliminada no se puede empezar y su copia previa sigue entera", async () => {
    await conHistoria(NOV(18));
    await duplicarRutina(db, gen, { rutinaId: "torso", nuevaRutinaId: "copia", versionId: "v-copia", ahora: NOV(19) });
    await eliminarRutina(db, gen, "torso");
    await expect(empezar("torso", "p-otra", NOV(20))).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    expect((await leerRutinasPropias(db)).find((r) => r.rutina.id === "copia")?.version.dias).toEqual(torso);
  });

  it("TST-F4-082 editar una rutina que otra pestaña eliminó se rechaza con un error claro y no escribe nada", async () => {
    await conHistoria(NOV(18));
    await eliminarRutina(db, gen, "torso");
    const antes = {
      rutinas: await db.rutinas.toArray(),
      versiones: await db.versionesRutina.toArray(),
      planes: await db.plan.toArray(),
      maxAhora: await db.meta.get("maxAhora"),
    };
    // La pestaña que tenía abierto el editor con `?id=torso` guarda después de que la otra la eliminó.
    await expect(
      guardarRutina(db, gen, {
        rutina: { id: "torso", nombre: "Torso y pierna", origen: "propia" },
        versionId: "v-torso-tarde",
        planId: "p-torso-tarde",
        dias: torso,
        diasSemana: diasPropuestos(torso.length),
        ahora: NOV(20),
        editaExistente: true,
      }),
    ).rejects.toThrow(/ARGFIT-F4-RUTINA-ELIMINADA/);
    expect({
      rutinas: await db.rutinas.toArray(),
      versiones: await db.versionesRutina.toArray(),
      planes: await db.plan.toArray(),
      maxAhora: await db.meta.get("maxAhora"),
    }).toEqual(antes);
    expect((await leerRutinaVigente(db))?.rutina.id).toBe("completo");
  });

  it("TST-F4-082 con la rutina todavía guardada, editarla con editaExistente se guarda igual que antes", async () => {
    await conHistoria(NOV(18));
    const planes = await db.plan.toArray();
    await guardarRutina(db, gen, {
      rutina: { id: "torso", nombre: "Torso y pierna", origen: "propia" },
      versionId: "v-torso-2",
      planId: "p-torso-2",
      // Sin EJ-001, que `conHistoria` deja bloqueado por dolor.
      dias: [torso[1], torso[3]].filter((d) => d !== undefined),
      diasSemana: diasPropuestos(2),
      ahora: NOV(20),
      editaExistente: true,
    });
    expect((await leerRutinasPropias(db)).find((r) => r.rutina.id === "torso")?.version.id).toBe("v-torso-2");
    // No es la del plan vigente: el plan no cambia.
    expect(await db.plan.toArray()).toEqual(planes);
  });

  it("TST-F4-082 eliminar desde la pantalla una rutina que ya no existe se rechaza con un error claro; sin la opción, no falla", async () => {
    await conHistoria(NOV(18));
    await eliminarRutina(db, gen, "torso");
    const planes = await db.plan.toArray();
    await expect(eliminarRutina(db, gen, "torso", { exigirExistente: true })).rejects.toThrow(
      /ARGFIT-F4-RUTINA-ELIMINADA/,
    );
    await expect(eliminarRutina(db, gen, "torso")).resolves.toBeUndefined();
    expect(await db.plan.toArray()).toEqual(planes);
  });
});

describe("refuerzo de postura guardado con la versión de la rutina (REQ-F4-36, DES-F4-15)", () => {
  const guardar = (refuerzo: boolean | undefined, versionId = "v1", ahora = 1_000, rutinaId = "r1") =>
    guardarRutina(db, gen, {
      rutina: { id: rutinaId, nombre: "Mi rutina", origen: "propia" },
      versionId,
      planId: `p-${versionId}`,
      dias: [dia("Día A", CINCO_A)],
      diasSemana: [1],
      ahora,
      ...(refuerzo === undefined ? {} : { refuerzoPostura: refuerzo }),
    });

  it.each([true, false])("TST-F4-135 TST-F4-136 guardar escribe la respuesta (%s) en la versión nueva", async (r) => {
    await guardar(r);
    expect((await leerRutinaVigente(db))?.version.refuerzoPostura).toBe(r);
    expect((await db.versionesRutina.get("v1"))?.refuerzoPostura).toBe(r);
  });

  it("TST-F4-137 guardar sin respuesta (plantilla, importada como texto) deja la versión sin elección", async () => {
    await guardar(undefined);
    const v = await db.versionesRutina.get("v1");
    expect(v).toBeDefined();
    expect(v !== undefined && "refuerzoPostura" in v).toBe(false);
  });

  it("TST-F4-139 guardar rechaza un refuerzo que no es booleano y la base no cambia", async () => {
    await guardar(true);
    const rutinas = await db.rutinas.count();
    const versiones = await db.versionesRutina.count();
    for (const raro of ["si", 1]) {
      // Se fuerza el tipo a propósito: simula una entrada mal formada que se salta el compilador.
      await expect(guardar(raro as unknown as boolean, "v-raro", 2_000, "r-raro")).rejects.toThrow(/ARGFIT-F4-RUTINA/);
    }
    expect(await db.rutinas.count()).toBe(rutinas);
    expect(await db.versionesRutina.count()).toBe(versiones);
  });

  it("TST-F4-138 editar crea una versión nueva con la respuesta de ese momento y la anterior no cambia", async () => {
    await guardar(true, "v1", 1_000);
    const antes = await db.versionesRutina.get("v1");
    await guardar(false, "v2", 2_000);
    expect(await db.versionesRutina.get("v1")).toEqual(antes);
    expect((await db.versionesRutina.get("v2"))?.refuerzoPostura).toBe(false);
    expect((await leerRutinaVigente(db))?.version.id).toBe("v2");
    expect((await leerRutinasPropias(db))[0]?.version.refuerzoPostura).toBe(false);
  });

  it.each([
    ["sí", true],
    ["no", false],
  ] as const)("TST-F4-139 duplicar conserva la respuesta en %s", async (_t, r) => {
    await guardar(r);
    await duplicarRutina(db, gen, { rutinaId: "r1", nuevaRutinaId: "copia", versionId: "v-copia", ahora: 2_000 });
    expect((await db.versionesRutina.get("v-copia"))?.refuerzoPostura).toBe(r);
  });

  it("TST-F4-139 duplicar una rutina sin elección deja la copia sin elección", async () => {
    await guardar(undefined);
    await duplicarRutina(db, gen, { rutinaId: "r1", nuevaRutinaId: "copia", versionId: "v-copia", ahora: 2_000 });
    const v = await db.versionesRutina.get("v-copia");
    expect(v).toBeDefined();
    expect(v !== undefined && "refuerzoPostura" in v).toBe(false);
  });

  it.each([true, false, undefined])(
    "TST-F4-135 empezar una rutina guardada copia su última versión con la misma respuesta (%s)",
    async (r) => {
      await guardar(r, "v1", 1_000, "r1");
      // Otra rutina pasa a ser la del plan: "Empezar" la primera vuelve a copiar su versión.
      await guardar(undefined, "v-otra", 2_000, "r2");
      await empezarRutina(db, gen, { rutinaId: "r1", planId: "p-e", versionId: "v-e", ahora: 3_000 });
      const vigente = await leerRutinaVigente(db);
      expect(vigente?.version.id).toBe("v-e");
      expect(vigente?.version.refuerzoPostura).toBe(r);
      if (r === undefined) expect(vigente !== null && "refuerzoPostura" in vigente.version).toBe(false);
    },
  );
});

describe("desde cuándo alterna el cuerpo completo de 3 días (REQ-F4-10, DES-F4-03, D156)", () => {
  const tres = [dia("A", CINCO_A), dia("B", CINCO_B), dia("A", CINCO_A)];
  const guardar = (n: number, id: string, dias = tres, origen: "plantilla" | "propia" = "plantilla") =>
    guardarRutina(db, gen, {
      rutina: { id, nombre: "Rutina", origen },
      versionId: `v${n}`,
      planId: `p${n}`,
      dias,
      diasSemana: dias.map((_d, i) => 2 * i + 1),
      activar: true,
      ahora: n * 1_000,
    });

  it("TST-F4-175 aceptar una propuesta no reinicia la cuenta; cambiar de rutina y volver, sí", async () => {
    await guardar(1, "plantilla-T3a");
    expect((await leerRutinaVigente(db))?.plan.alternaDesde).toBe(1_000);
    await guardar(2, "plantilla-T3a");
    expect((await leerRutinaVigente(db))?.plan.alternaDesde).toBe(1_000);
    await guardar(3, "plantilla-T4a", [...tres, dia("C", CINCO_B)]);
    expect((await leerRutinaVigente(db))?.plan.alternaDesde).toBeUndefined();
    await guardar(4, "plantilla-T3a");
    expect((await leerRutinaVigente(db))?.plan.alternaDesde).toBe(4_000);
  });

  it("TST-F4-175 una rutina propia de 3 días no alterna, y lo calculado no se guarda", async () => {
    await guardar(1, "r1", tres, "propia");
    expect((await leerRutinaVigente(db))?.plan.alternaDesde).toBeUndefined();
    await guardar(2, "plantilla-T3a");
    expect((await leerRutinaVigente(db))?.plan.alternaDesde).toBe(2_000);
    expect((await db.plan.toArray()).some((p) => "alternaDesde" in p)).toBe(false);
  });
});
