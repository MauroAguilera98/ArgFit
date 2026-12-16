// REQ-F11-02 · REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · REQ-F7-12 · REQ-F11-01 · TST-F8-003 · TST-F8-004 · TST-F8-005 · TST-F8-006 · TST-F8-018 · TST-F7-031 · TST-F11-002 · TST-F11-003 · TST-F5-017 · TST-F8-017 · TST-F8-028 · TST-F8-029 · REQ-F8-06 · TASK-D3-11 · TASK-F8-01 · TASK-F7-01 · TASK-F11-01 · REQ-F1-18 · TST-F1-062 · TASK-F1-09 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TASK-D3-13 · TASK-F8-04
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Estos tests cubren las misiones visibles (DES-F8-01 y 02), que vuelven con `MISIONES_VISIBLES = true`. Con las misiones
// escondidas (D124) el comportamiento se prueba en TASK-F8-04; acá se prenden para que sigan cubriendo esas funciones.
vi.mock("../domain/misiones", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../domain/misiones")>()),
  MISIONES_VISIBLES: true,
}));

import { BIBLIOTECA } from "../catalogo/biblioteca";
import { fusionarMarca } from "../domain/personaje";
import type { Perfil } from "../domain/tipos";
import { xpTotal } from "../domain/xp";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { armarArchivo, leerDatosParaExportar } from "./exportar";
import {
  asegurarMisionesDelDia,
  cancelarDescarga,
  cerrarAvisos,
  ErrorDescarga,
  empezarDescarga,
  guardarChequeoDescanso,
  guardarPausa,
  leerAvisos,
  leerDescargas,
  leerHechos,
  MOTIVO_CAMBIO_DE_SEMANA,
  MOTIVO_DESCARGA_CON_SESION,
  marcarMision,
  terminarPausa,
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
  mayorDeEdad: true,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 60,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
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

describe("terminar una pausa (REQ-F8-06, D97)", () => {
  it("TST-F8-028 una pausa que empezó esta semana se saca entera; una que venía de antes queda hasta la semana pasada", async () => {
    // MARTES es de la semana del lunes 30 de noviembre de 2026.
    await guardarPausa(
      db,
      generacion,
      { id: "a", semanaDesde: "2026-11-30", semanaHasta: "2026-12-07", motivo: "" },
      MARTES,
    );
    await terminarPausa(db, generacion, "a", MARTES);
    expect(await db.pausas.count()).toBe(0);

    await db.pausas.put({
      id: "b",
      semanaDesde: "2026-11-16",
      semanaHasta: "2026-12-07",
      motivo: "",
      terminoAntes: false,
    });
    await terminarPausa(db, generacion, "b", MARTES);
    expect(await db.pausas.get("b")).toMatchObject({ semanaHasta: "2026-11-23", terminoAntes: true });
    // Terminada, la semana actual queda libre: se puede declarar otra pausa para esta semana.
    await guardarPausa(
      db,
      generacion,
      { id: "c", semanaDesde: "2026-11-30", semanaHasta: "2026-11-30", motivo: "" },
      MARTES,
    );
    expect(await db.pausas.get("c")).toBeDefined();
  });

  it("TST-F8-029 si la semana cambió desde que la pantalla ofreció terminar o cancelar, no toca nada y lo dice", async () => {
    // El domingo la pantalla ofrecía "Cancelar pausa" (sin aviso) para una pausa que empieza el lunes 30.
    const futura = {
      id: "f",
      semanaDesde: "2026-11-30",
      semanaHasta: "2026-12-07",
      motivo: "" as const,
      terminoAntes: false,
    };
    await db.pausas.put(futura);
    await expect(terminarPausa(db, generacion, "f", MARTES, "2026-11-23")).rejects.toMatchObject({
      name: "ErrorPausa",
      motivo: MOTIVO_CAMBIO_DE_SEMANA,
    });
    expect(await db.pausas.toArray()).toEqual([futura]);
    // Con la semana que corresponde, sí.
    await terminarPausa(db, generacion, "f", MARTES, "2026-11-30");
    expect(await db.pausas.count()).toBe(0);
  });

  it("TST-F8-029 terminar una pausa que ya pasó o que no existe no cambia nada", async () => {
    const vieja = {
      id: "v",
      semanaDesde: "2026-11-09",
      semanaHasta: "2026-11-16",
      motivo: "" as const,
      terminoAntes: false,
    };
    await db.pausas.put(vieja);
    await terminarPausa(db, generacion, "v", MARTES);
    await terminarPausa(db, generacion, "no-existe", MARTES);
    expect(await db.pausas.toArray()).toEqual([vieja]);
  });
});

describe("semana de descarga guardada (REQ-F6-17, DES-D3-09)", () => {
  it("TST-F6-061 empezarla guarda el lunes de la semana actual en meta, una sola vez, y viaja en el respaldo", async () => {
    await empezarDescarga(db, generacion, MARTES);
    await empezarDescarga(db, generacion, MARTES);
    expect(await leerDescargas(db)).toEqual(["2026-11-30"]);
    expect((await leerHechos(db)).descargas).toEqual(["2026-11-30"]);
    const archivo = armarArchivo(await leerDatosParaExportar(db), local(2026, 12, 1, 9));
    const meta = archivo.datos.meta as { clave: string; valor: unknown }[];
    expect(meta.find((f) => f.clave === "descargas")?.valor).toEqual(["2026-11-30"]);
  });

  it("TST-F6-063 cancelarla la saca y la sesión vuelve a las series de la rutina; una descarga pasada no se toca", async () => {
    await db.meta.put({ clave: "descargas", valor: ["2026-11-02"] });
    await empezarDescarga(db, generacion, MARTES);
    expect(await leerDescargas(db)).toEqual(["2026-11-02", "2026-11-30"]);
    await cancelarDescarga(db, generacion, MARTES);
    expect(await leerDescargas(db)).toEqual(["2026-11-02"]);
    // Cancelar sin descarga en la semana actual no cambia nada.
    await cancelarDescarga(db, generacion, MARTES);
    expect(await leerDescargas(db)).toEqual(["2026-11-02"]);
  });

  it("TST-F6-063 con una sesión de fuerza ya hecha en la descarga no se cancela (sus series reducidas no deben subir)", async () => {
    await empezarDescarga(db, generacion, MARTES);
    await sesionHecha(MARTES);
    await expect(cancelarDescarga(db, generacion, MARTES + 3_600_000)).rejects.toMatchObject({
      name: "ErrorDescarga",
      motivo: MOTIVO_DESCARGA_CON_SESION,
    });
    expect(await leerDescargas(db)).toEqual(["2026-11-30"]);
  });

  it("TST-F6-063 si la semana cambió con la pantalla abierta, no se empieza ni se cancela nada", async () => {
    const lunesSiguiente = local(2026, 12, 7, 9);
    await expect(empezarDescarga(db, generacion, lunesSiguiente, "2026-11-30")).rejects.toBeInstanceOf(ErrorDescarga);
    expect(await leerDescargas(db)).toEqual([]);
    await empezarDescarga(db, generacion, MARTES, "2026-11-30");
    await expect(cancelarDescarga(db, generacion, lunesSiguiente, "2026-11-30")).rejects.toMatchObject({
      motivo: MOTIVO_CAMBIO_DE_SEMANA,
    });
    expect(await leerDescargas(db)).toEqual(["2026-11-30"]);
  });

  const datosFuerza = (id: string, ahora: number, descarga?: boolean) => ({
    id,
    tipo: "fuerza" as const,
    ahora,
    versionRutinaId: "v",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId: "EJ-001", series: descarga === true ? 2 : 3, repsMin: 6, repsMax: 10 }],
    chequeoZonas: [],
    ...(descarga === undefined ? {} : { descarga }),
  });

  it("TST-F6-062 la sesión empezada con la foto de la descarga queda marcada; una normal, no", async () => {
    await empezarDescarga(db, generacion, MARTES);
    const r = await empezarSesion(ctx, datosFuerza("d", MARTES, true));
    expect(r.sesion.descarga).toBe(true);
    expect((await db.sesiones.get("d"))?.descarga).toBe(true);
    await terminarSesion(ctx, "d", MARTES + 3_600_000, "incompleta");
    // La semana siguiente es normal: sin la marca.
    const lunes = local(2026, 12, 7, 9);
    const n = await empezarSesion(ctx, datosFuerza("n", lunes, false));
    expect(n.sesion.descarga).toBeUndefined();
    expect("descarga" in ((await db.sesiones.get("n")) ?? {})).toBe(false);
  });

  it("TST-F6-062 una previa armada el domingo de la descarga y empezada el lunes después de las 04:00 no se empieza", async () => {
    const domingo = local(2026, 12, 6, 23);
    await empezarDescarga(db, generacion, domingo);
    const lunes = local(2026, 12, 7, 4, 30);
    await expect(empezarSesion(ctx, datosFuerza("d", lunes, true))).rejects.toMatchObject({
      name: "ErrorSesion",
      codigo: "ARGFIT-D2-SESION-DESCARGA",
    });
    expect(await db.sesiones.count()).toBe(0);
    // Rearmada con la semana nueva (normal), sí empieza, sin la marca.
    const r = await empezarSesion(ctx, datosFuerza("d", lunes, false));
    expect(r.creada).toBe(true);
    expect(r.sesion.descarga).toBeUndefined();
  });

  it("TST-F6-062 si otra pestaña cancela la descarga después de armar la previa, no se empieza; y al revés tampoco", async () => {
    await empezarDescarga(db, generacion, MARTES);
    // Pestaña A armó la previa en descarga; pestaña B cancela (todavía no hay sesión).
    await cancelarDescarga(db, generacion, MARTES + 60_000);
    await expect(empezarSesion(ctx, datosFuerza("a", MARTES + 120_000, true))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-DESCARGA",
    });
    // Previa normal y la descarga empezó en otra pestaña: tampoco (la foto tiene todas las series).
    await empezarDescarga(db, generacion, MARTES + 180_000);
    await expect(empezarSesion(ctx, datosFuerza("a", MARTES + 240_000, false))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-DESCARGA",
    });
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F6-063 con el reloj atrasado la sesión va a la semana de la hora efectiva: queda marcada y bloquea cancelar", async () => {
    // La app ya vio el martes 1/12; el reloj vuelve al domingo 29/11 (la semana anterior).
    await db.meta.put({ clave: "maxAhora", valor: MARTES });
    await empezarDescarga(db, generacion, MARTES);
    const atrasado = local(2026, 11, 29, 10);
    const r = await empezarSesion(ctx, datosFuerza("d", atrasado, true));
    expect(r.sesion.diaLogico).toBe("2026-12-01");
    expect(r.sesion.inicio).toBe(atrasado);
    expect(r.sesion.descarga).toBe(true);
    await expect(cancelarDescarga(db, generacion, MARTES)).rejects.toMatchObject({
      motivo: MOTIVO_DESCARGA_CON_SESION,
    });
  });

  it("TST-F6-062 con el reloj atrasado, una sesión de fuerza normal (descarga: false) queda con el día del dispositivo", async () => {
    // La app ya vio el martes 1/12, sin descarga; el reloj vuelve al domingo 29/11.
    await db.meta.put({ clave: "maxAhora", valor: MARTES });
    const atrasado = local(2026, 11, 29, 10);
    const r = await empezarSesion(ctx, datosFuerza("n", atrasado, false));
    expect(r.creada).toBe(true);
    expect(r.sesion.diaLogico).toBe("2026-11-29");
    expect(r.sesion.descarga).toBeUndefined();
  });
});
