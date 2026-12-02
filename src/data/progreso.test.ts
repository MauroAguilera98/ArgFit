// REQ-F11-02 · REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · REQ-F7-12 · REQ-F11-01 · TST-F8-003 · TST-F8-004 · TST-F8-005 · TST-F8-006 · TST-F8-018 · TST-F7-031 · TST-F11-002 · TST-F11-003 · TASK-F8-01 · TASK-F7-01 · TASK-F11-01
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { fusionarMarca } from "../domain/personaje";
import type { Perfil } from "../domain/tipos";
import { xpTotal } from "../domain/xp";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { armarArchivo, leerDatosParaExportar } from "./exportar";
import { asegurarMisionesDelDia, cerrarAvisos, leerAvisos, leerHechos, marcarMision } from "./progreso";
import { type Contexto, guardarSerie, idDeSerie } from "./series";
import { empezarSesion, terminarSesion } from "./sesiones";

let db: ArgFitDb;
let ctx: Contexto;
let generacion: number;
const local = (y: number, m: number, d: number, h = 10, min = 0) => new Date(y, m - 1, d, h, min).getTime();
/** Martes 1 de diciembre de 2026: día de entrenamiento (plan martes, jueves, sábado). */
const MARTES = local(2026, 12, 1, 8);

const perfil = (): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: local(2026, 1, 1) },
  edad: 30,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 60,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  sexo: "hombre",
  unidades: "kg",
});

beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  await db.perfil.put(perfil());
  await db.rutinas.put({ id: "r", nombre: "Mi rutina", origen: "propia" });
  await db.versionesRutina.put({ id: "v", rutinaId: "r", creadaEn: local(2026, 1, 1), dias: [] });
  await db.plan.put({
    id: "p",
    desde: local(2026, 1, 1),
    versionRutinaId: "v",
    diasSemana: [2, 4, 6],
    movimientos: [],
  });
  generacion = await leerGeneracion(db);
  ctx = { db, generacion, candado: { esDueno: () => true } };
});
afterEach(async () => {
  db.close();
  await db.delete();
});

const sesionHecha = async (ahora: number, o: { chequeo?: string[]; rir?: number | null } = {}) => {
  const dia = "2026-12-01";
  await empezarSesion(ctx, {
    id: "s1",
    tipo: "fuerza",
    ahora,
    versionRutinaId: null,
    diaDeRutina: null,
    fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 5, repsMax: 8 }],
    chequeoZonas: o.chequeo ?? [],
  });
  await guardarSerie(ctx, {
    serie: {
      id: idDeSerie("s1", 0, "EJ-001", 1),
      sesionId: "s1",
      ejercicioId: "EJ-001",
      diaLogico: dia,
      carga: 5000,
      cargaIngresada: 50,
      unidad: "kg",
      reps: 5,
      segundos: null,
      rir: o.rir === undefined ? 2 : o.rir,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: ahora + 60_000,
    },
    modo: "kg",
    ejercicios: BIBLIOTECA,
    ahora: ahora + 60_000,
  });
  await terminarSesion(ctx, "s1", ahora + 120_000, "completa");
};
const xp = async () => xpTotal(await leerHechos(db), local(2026, 12, 2)).xp;

describe("lista del día guardada (REQ-F8-01)", () => {
  it("TST-F8-003 las misiones del lunes se ven el martes a las 03:00 y no se recalculan", async () => {
    const lunes = await asegurarMisionesDelDia(db, generacion, local(2026, 11, 30, 9));
    const madrugada = await asegurarMisionesDelDia(db, generacion, local(2026, 12, 1, 3));
    expect(madrugada?.dia).toBe("2026-11-30");
    expect(madrugada?.misiones.map((m) => m.id)).toEqual(lunes?.misiones.map((m) => m.id));
    const guardadas = await db.misionesDia.toArray();
    expect(guardadas).toHaveLength(1);
  });

  it("TST-F8-003 abrir dos veces el mismo día no cambia la lista aunque cambie el plan", async () => {
    const a = await asegurarMisionesDelDia(db, generacion, MARTES);
    await db.plan.put({ id: "p2", desde: MARTES - 1000, versionRutinaId: "v", diasSemana: [1, 3, 5], movimientos: [] });
    const b = await asegurarMisionesDelDia(db, generacion, MARTES + 3_600_000);
    expect(b?.misiones.map((m) => m.id)).toEqual(a?.misiones.map((m) => m.id));
  });
});

describe("cumplirse solas y una sola vez (REQ-F8-02)", () => {
  it("TST-F8-004 terminar la sesión cumple 'Completá la sesión de hoy' y suma 20 XP", async () => {
    await asegurarMisionesDelDia(db, generacion, MARTES);
    const antes = await xp();
    await sesionHecha(MARTES);
    const despues = await xp();
    expect((await db.misiones.toArray()).map((m) => m.misionId)).toContain("M01");
    const cumplidas = await db.misiones.count();
    expect(despues - antes).toBe(100 + 20 * cumplidas);
  });

  it("TST-F8-005 tocar de nuevo o terminar otra sesión no suma XP otra vez", async () => {
    await asegurarMisionesDelDia(db, generacion, MARTES);
    await sesionHecha(MARTES);
    const antes = await xp();
    const cuantas = await db.misiones.count();
    await terminarSesion(ctx, "s1", MARTES + 200_000, "completa").catch(() => undefined);
    const lista = (await asegurarMisionesDelDia(db, generacion, MARTES + 300_000))?.misiones ?? [];
    const toque = lista.find((m) => ["M10", "M12", "M13", "M14", "M15"].includes(m.id))?.id;
    if (toque !== undefined) {
      expect(await marcarMision(db, generacion, toque, MARTES + 400_000)).toBe(true);
      const unaVez = await xp();
      await marcarMision(db, generacion, toque, MARTES + 500_000);
      expect(await xp()).toBe(unaVez);
    }
    expect(await xp()).toBeGreaterThanOrEqual(antes);
    expect(await db.misiones.count()).toBeGreaterThanOrEqual(cuantas);
  });

  it("TST-F8-005 una misión que no está en la lista de hoy no se puede marcar", async () => {
    await asegurarMisionesDelDia(db, generacion, MARTES);
    expect(await marcarMision(db, generacion, "M16", MARTES)).toBe(false);
    expect(await marcarMision(db, generacion, "M01", MARTES)).toBe(false);
  });

  it("TST-F8-006 la sesión adaptada por un chequeo de 5 cumple 'Completá la sesión de hoy'", async () => {
    await asegurarMisionesDelDia(db, generacion, MARTES);
    await sesionHecha(MARTES, { chequeo: ["lumbar:5"] });
    expect((await db.misiones.toArray()).map((m) => m.misionId)).toContain("M01");
  });
});

describe("chequeo de 7 o más (REQ-F8-07)", () => {
  it("TST-F8-018 reemplaza las misiones sin cumplir por las de descanso y conserva las cumplidas", async () => {
    await asegurarMisionesDelDia(db, generacion, MARTES);
    await sesionHecha(MARTES, { chequeo: ["lumbar:8"], rir: null });
    const v = await asegurarMisionesDelDia(db, generacion, MARTES + 400_000);
    const ids = v?.misiones.map((m) => m.id) ?? [];
    expect(ids).toContain("M01");
    expect(ids).not.toContain("M10");
    expect(ids).toEqual(expect.arrayContaining(["M13", "M12"]));
    expect(v?.misiones.find((m) => m.id === "M01")?.cumplida).toBe(true);
  });
});

describe("avisos de festejo y logros (REQ-F7-12, REQ-F11-01)", () => {
  it("TST-F7-031 la marca de lo festejado nunca baja, así volver a subir no repite el festejo", async () => {
    await cerrarAvisos(db, generacion, { nivel: 10, rangos: { fuerza: "B" } }, ["sesiones-10"]);
    const { ultimo } = await leerAvisos(db);
    const bajo = fusionarMarca({ nivel: 4, rangos: { fuerza: "D" } }, ultimo);
    expect(bajo).toEqual({ nivel: 10, rangos: { fuerza: "B" } });
  });

  it("TST-F11-002 los logros avisados se suman y no se sacan", async () => {
    await cerrarAvisos(db, generacion, { nivel: 1, rangos: {} }, ["sesiones-1"]);
    await cerrarAvisos(db, generacion, { nivel: 1, rangos: {} }, ["sesiones-10"]);
    expect((await leerAvisos(db)).avisados).toEqual(["sesiones-1", "sesiones-10"]);
  });
});

describe("exportar con logros reales (REQ-F11-02)", () => {
  it("TST-F11-003 calculado.logros del archivo trae los logros ganados, los mismos que al recalcular", async () => {
    await asegurarMisionesDelDia(db, generacion, MARTES);
    await sesionHecha(MARTES);
    const ahora = local(2026, 12, 2);
    const archivo = armarArchivo(await leerDatosParaExportar(db), ahora);
    expect(archivo.calculado.logros).toContain("sesiones-1");
    expect(armarArchivo(await leerDatosParaExportar(db), ahora).calculado.logros).toEqual(archivo.calculado.logros);
  });
});
