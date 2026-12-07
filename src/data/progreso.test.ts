// REQ-F11-02 · REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · REQ-F7-12 · REQ-F11-01 · TST-F8-003 · TST-F8-004 · TST-F8-005 · TST-F8-006 · TST-F8-018 · TST-F7-031 · TST-F11-002 · TST-F11-003 · TST-F5-017 · TST-F8-017 · TASK-F8-01 · TASK-F7-01 · TASK-F11-01 · REQ-F4-17 · REQ-F5-15 · TST-F4-045 · TST-F4-046 · TST-F5-031 · TASK-F5-03
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { fusionarMarca } from "../domain/personaje";
import { contarSemana } from "../domain/semana";
import { sumarDias } from "../domain/tiempo";
import type { Perfil } from "../domain/tipos";
import { xpTotal } from "../domain/xp";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { armarArchivo, leerDatosParaExportar } from "./exportar";
import e1 from "./migraciones/fixtures/e1.json";
import {
  asegurarMisionesDelDia,
  cerrarAvisos,
  guardarChequeoDescanso,
  leerAvisos,
  leerHechos,
  leerHechosSemana,
  marcarMision,
} from "./progreso";
import { type Contexto, guardarSerie, idDeSerie } from "./series";
import { borrarSesion, editarSesion, empezarSesion, terminarSesion } from "./sesiones";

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

const sesionHecha = async (
  ahora: number,
  o: {
    chequeo?: string[];
    rir?: number | null;
    id?: string;
    marcas?: string[];
    claves?: { cal: string[]; cierre: string[] };
  } = {},
) => {
  const id = o.id ?? "s1";
  const dia = "2026-12-01";
  await empezarSesion(ctx, {
    id,
    tipo: "fuerza",
    ahora,
    versionRutinaId: null,
    diaDeRutina: null,
    fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 5, repsMax: 8 }],
    chequeoZonas: o.chequeo ?? [],
  });
  await guardarSerie(ctx, {
    serie: {
      id: idDeSerie(id, 0, "EJ-001", 1),
      sesionId: id,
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
  if (o.marcas !== undefined) await editarSesion(ctx, id, { marcasHecho: o.marcas }, ahora + 90_000);
  await terminarSesion(ctx, id, ahora + 120_000, "completa", o.claves);
};
const xp = async () => xpTotal(await leerHechos(db), local(2026, 12, 2)).xp;

describe("los hechos de una sola semana para el plan (REQ-F4-17, REQ-F5-15)", () => {
  /** Un año de datos del fixture: 200 sesiones y 5.000 series. */
  async function sembrarAnio() {
    await db.sesiones.bulkPut(e1.datos.sesiones as never[]);
    await db.series.bulkPut(e1.datos.series as never[]);
  }
  const lunesDe = (dia: string) => {
    const [y, m, d] = dia.split("-").map(Number) as [number, number, number];
    const fecha = new Date(y, m - 1, d);
    return sumarDias(dia as never, -((fecha.getDay() + 6) % 7));
  };

  it("TST-F4-045 TST-F5-031 en cada semana del año, las hechas y planificadas son las mismas que leyendo todo", async () => {
    await sembrarAnio();
    const todo = await leerHechos(db);
    expect(todo.sesiones.length).toBeGreaterThanOrEqual(200);
    const semanas = [...new Set(todo.sesiones.map((x) => lunesDe(x.diaLogico)))];
    expect(semanas.length).toBeGreaterThan(20);
    let conHechas = 0;
    for (const semana of semanas) {
      const esperado = contarSemana(semana, todo);
      expect(contarSemana(semana, await leerHechosSemana(db, semana))).toEqual(esperado);
      if (esperado.hechas > 0) conHechas += 1;
    }
    expect(conHechas).toBeGreaterThan(20);
  });

  it("TST-F5-031 solo trae las sesiones de esa semana y sus series, no el año entero", async () => {
    await sembrarAnio();
    const todo = await leerHechos(db);
    const semana = lunesDe((todo.sesiones[100] as { diaLogico: string }).diaLogico);
    const h = await leerHechosSemana(db, semana);
    const ultimo = sumarDias(semana, 6);
    expect(h.sesiones.length).toBeGreaterThan(0);
    expect(h.sesiones.length).toBeLessThanOrEqual(7 * 3);
    expect(h.sesiones.every((x) => x.diaLogico >= semana && x.diaLogico <= ultimo)).toBe(true);
    const ids = new Set(h.sesiones.map((x) => x.id));
    expect(h.series.length).toBeGreaterThan(0);
    expect(h.series.every((x) => ids.has(x.sesionId))).toBe(true);
    expect(h.series.length).toBe(todo.series.filter((x) => ids.has(x.sesionId)).length);
    expect(h.series.length).toBeLessThan(todo.series.length / 10);
  });

  it("TST-F4-046 una semana sin sesiones da 0 hechas y las planificadas del plan", async () => {
    const h = await leerHechosSemana(db, "2026-11-30" as never);
    expect(h.sesiones).toEqual([]);
    expect(h.series).toEqual([]);
    expect(contarSemana("2026-11-30" as never, h)).toEqual(contarSemana("2026-11-30" as never, await leerHechos(db)));
  });
});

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

  it("TST-F8-005 tocar una misión de 1 toque dos veces o terminar otra sesión no suma XP otra vez", async () => {
    await db.misionesDia.put({ diaLogico: "2026-12-01", misiones: ["M01", "M10", "M12"], guardadaEn: MARTES });
    await sesionHecha(MARTES);
    const conSesion = await xp();
    const filas = await db.misiones.count();
    expect(await marcarMision(db, generacion, "M10", MARTES + 400_000)).toBe(true);
    expect(await xp()).toBe(conSesion + 20);
    expect(await db.misiones.count()).toBe(filas + 1);
    await marcarMision(db, generacion, "M10", MARTES + 500_000);
    expect(await xp()).toBe(conSesion + 20);
    expect(await db.misiones.count()).toBe(filas + 1);
    // Una segunda sesión del mismo día no vuelve a cumplir ni a sumar "Completá la sesión de hoy".
    await sesionHecha(MARTES + 3_600_000, { id: "s2" });
    expect(await db.misiones.count()).toBe(filas + 1);
    expect(await xp()).toBe(conSesion + 20);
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
    expect(ids).toContain("M16");
    expect(ids).not.toContain("M10");
    expect(ids).toEqual(["M01", "M12", "M16"]);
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

describe("Descansar hoy, D41 y D32 por el camino real", () => {
  it("TST-F8-018 'Descansar hoy' guarda el chequeo sin crear sesión y la lista pasa a M13, M12 y M16", async () => {
    const antes = await asegurarMisionesDelDia(db, generacion, MARTES);
    expect(antes?.misiones.map((m) => m.id)).toContain("M01");
    await guardarChequeoDescanso(db, generacion, { lumbar: 8 }, MARTES + 60_000);
    expect(await db.sesiones.count()).toBe(0);
    const despues = await asegurarMisionesDelDia(db, generacion, MARTES + 120_000);
    expect(despues?.misiones.map((m) => m.id)).toEqual(["M13", "M12", "M16"]);
  });

  it("TST-F8-018 con un chequeo de 7 o más una misión de caminar se rechaza aunque estuviera en la lista", async () => {
    await db.misionesDia.put({ diaLogico: "2026-12-01", misiones: ["M10", "M12", "M16"], guardadaEn: MARTES });
    await guardarChequeoDescanso(db, generacion, { lumbar: 9 }, MARTES);
    expect(await marcarMision(db, generacion, "M10", MARTES + 1000)).toBe(false);
    expect(await marcarMision(db, generacion, "M12", MARTES + 1000)).toBe(true);
    expect((await db.misiones.toArray()).map((m) => m.misionId)).toEqual(["M12"]);
  });

  it("TST-F5-017 borrar una de dos sesiones reevalúa cada misión: sin quien la sostenga se resta (D32)", async () => {
    const claves = { cal: [], cierre: ["cierre:EJ-1"] };
    await db.misionesDia.put({ diaLogico: "2026-12-01", misiones: ["M01", "M03", "M04"], guardadaEn: MARTES });
    await sesionHecha(MARTES, { id: "A", rir: null, claves });
    await sesionHecha(MARTES + 3_600_000, { id: "B", rir: 2, marcas: ["cierre:EJ-1"], claves });
    expect((await db.misiones.toArray()).map((m) => m.misionId).sort()).toEqual(["M01", "M03", "M04"]);
    await borrarSesion(ctx, "B", MARTES + 7_200_000);
    expect((await db.misiones.toArray()).map((m) => m.misionId)).toEqual(["M01"]);
  });

  it("TST-F8-006 quitar las marcas de la sesión reevalúa sus misiones al editarla", async () => {
    const claves = { cal: [], cierre: ["cierre:EJ-1"] };
    await db.misionesDia.put({ diaLogico: "2026-12-01", misiones: ["M01", "M03", "M04"], guardadaEn: MARTES });
    await sesionHecha(MARTES, { id: "A", rir: 2, marcas: ["cierre:EJ-1"], claves });
    expect((await db.misiones.toArray()).map((m) => m.misionId)).toContain("M03");
    await editarSesion(ctx, "A", { marcasHecho: [] }, MARTES + 500_000);
    expect((await db.misiones.toArray()).map((m) => m.misionId).sort()).toEqual(["M01", "M04"]);
  });

  it("TST-F8-017 un dolor en una zona no declarada veta esa zona hasta el día 14 y no el 15 (D38)", async () => {
    await db.tests.put({
      id: "t",
      tipo: "movilidad",
      fecha: local(2026, 11, 1),
      valores: Object.fromEntries(
        ["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"].flatMap((z) => [
          [`${z}_izquierdo`, z === "cadera" ? 0 : 4],
          [`${z}_derecho`, z === "cadera" ? 0 : 4],
        ]),
      ),
      completo: true,
      pesoCorporal: null,
    });
    // Dolor de 5 en la cadera el 10 de noviembre (no está entre las zonas declaradas).
    await db.sesiones.put({
      id: "viejo",
      tipo: "fuerza",
      diaLogico: "2026-11-10",
      inicio: local(2026, 11, 10),
      fin: local(2026, 11, 10) + 1,
      creadaEn: local(2026, 11, 10),
      estado: "completa",
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    await db.series.put({
      id: idDeSerie("viejo", 0, "EJ-001", 1),
      sesionId: "viejo",
      ejercicioId: "EJ-001",
      diaLogico: "2026-11-10",
      carga: 5000,
      cargaIngresada: 50,
      unidad: "kg",
      reps: 5,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: 5,
      punzante: false,
      zonaDolor: "cadera",
      confirmadaEn: local(2026, 11, 10, 12),
    });
    const dia14 = await asegurarMisionesDelDia(db, generacion, local(2026, 11, 24, 9));
    const dia15 = await asegurarMisionesDelDia(db, generacion, local(2026, 11, 25, 9));
    expect(dia14?.zona).not.toBe("cadera");
    expect(dia15?.zona).toBe("cadera");
  });

  it("TST-F8-017 un dolor reciente con zona 'otra' o sin zona veta todas las zonas (fail-closed)", async () => {
    await db.tests.put({
      id: "t",
      tipo: "movilidad",
      fecha: local(2026, 11, 1),
      valores: Object.fromEntries(
        ["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"].flatMap((z) => [
          [`${z}_izquierdo`, 2],
          [`${z}_derecho`, 2],
        ]),
      ),
      completo: true,
      pesoCorporal: null,
    });
    const vista = await asegurarMisionesDelDia(db, generacion, local(2026, 11, 20, 9));
    expect(vista?.zona).not.toBeNull();
    await db.sesiones.put({
      id: "r",
      tipo: "fuerza",
      diaLogico: "2026-11-21",
      inicio: 1,
      fin: 2,
      creadaEn: 1,
      estado: "completa",
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    await db.series.put({
      id: idDeSerie("r", 0, "EJ-001", 1),
      sesionId: "r",
      ejercicioId: "EJ-001",
      diaLogico: "2026-11-21",
      carga: 5000,
      cargaIngresada: 50,
      unidad: "kg",
      reps: 5,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: 6,
      punzante: false,
      zonaDolor: "otra",
      confirmadaEn: local(2026, 11, 21, 12),
    });
    expect((await asegurarMisionesDelDia(db, generacion, local(2026, 11, 22, 9)))?.zona).toBeNull();
  });
});
