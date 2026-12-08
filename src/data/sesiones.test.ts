// REQ-F5-04 · REQ-F5-05 · REQ-F5-08 · REQ-F5-14 · TST-F5-007 · TST-F5-008 · TST-F5-011 · TST-F5-016 · TST-F5-017 · TST-F5-029 · TST-F5-030 · TASK-D2-03 · REQ-F1-18 · TST-F1-062 · TASK-F1-09 · TASK-F8-04
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import fc from "fast-check";
import "fake-indexeddb/auto";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Los tests de misiones de este archivo cubren las misiones visibles (DES-F8-01, D32), que vuelven con
// `MISIONES_VISIBLES = true`. Con las misiones escondidas (D124) una lista vieja no se cumple sola: eso se prueba en
// TASK-F8-04 (terminar.test.tsx). Acá se prenden para que sigan cubriendo esas funciones.
vi.mock("../domain/misiones", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../domain/misiones")>()),
  MISIONES_VISIBLES: true,
}));

import { BIBLIOTECA } from "../catalogo/biblioteca";
import { reconstruirPuntajes } from "../domain/puntajes";
import { sesionHecha } from "../domain/semana";
import { diaLogico, semanaDe } from "../domain/tiempo";
import { ordenarSesiones, type Perfil, type Serie, type TestFisico } from "../domain/tipos";
import { xpTotal } from "../domain/xp";
import { SesionOlvidada } from "../features/sesion/SesionOlvidada";
import { ErrorCandado } from "./candado";
import { type ArgFitDb, crearDb, leerGeneracion, leerMaxAhora } from "./db";
import { ErrorGeneracion } from "./escribir";
import { type Contexto, guardarSerie, idDeSerie, reescribirPuntajes } from "./series";
import {
  borrarSesion,
  cargarSesionOlvidada,
  type DatosSesionNueva,
  DOCE_HORAS,
  ErrorSesion,
  editarSesion,
  empezarSesion,
  guardarOlvidada,
  leerPendientes,
  leerSesionEnCurso,
  revisarAbandonada,
  terminarSesion,
  validarFechaOlvidada,
} from "./sesiones";

let db: ArgFitDb;
let nombre: string;
let ctx: Contexto;

const HORA = 3_600_000;
const local = (y: number, m: number, d: number, h = 10, min = 0) => new Date(y, m - 1, d, h, min, 0, 0).getTime();
/** Jueves 3 de diciembre de 2026, 10:00 (el lunes de esa semana es el 30 de noviembre). */
const AHORA = local(2026, 12, 3);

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
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
  sexo: "hombre",
  unidades: "kg",
});
const pesoCorporal = (): TestFisico => ({
  id: "t-peso",
  tipo: "peso",
  fecha: local(2026, 1, 2),
  valores: {},
  completo: true,
  pesoCorporal: 75,
});
const nueva = (o: Partial<DatosSesionNueva> = {}): DatosSesionNueva => ({
  id: "s1",
  tipo: "fuerza",
  ahora: AHORA,
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "press-banca", series: 3, repsMin: 6, repsMax: 10 }],
  chequeoZonas: [],
  ...o,
});
const serie = (sesionId: string, dia: string, numero: number, instante: number, o: Partial<Serie> = {}): Serie => ({
  id: idDeSerie(sesionId, 0, "press-banca", numero),
  sesionId,
  ejercicioId: "press-banca",
  diaLogico: dia,
  carga: 8000,
  cargaIngresada: 80,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: instante,
  ...o,
});
const registrar = (id: string, dia: string, n: number, instante: number) =>
  guardarSerie(ctx, { serie: serie(id, dia, n, instante), modo: "kg", ejercicios: BIBLIOTECA, ahora: instante });

beforeEach(async () => {
  nombre = `argfit-test-${crypto.randomUUID()}`;
  db = crearDb(nombre);
  await db.open();
  await db.perfil.put(perfil());
  await db.tests.put(pesoCorporal());
  ctx = { db, generacion: await leerGeneracion(db), candado: { esDueno: () => true } };
});
afterEach(async () => {
  cleanup();
  vi.restoreAllMocks();
  db.close();
  await db.delete();
});

describe("empezar sesión sin duplicar (REQ-F5-05)", () => {
  it("TST-F5-011 tocar 'empezar' 3 veces seguidas deja una sola sesión en curso", async () => {
    const toques = await Promise.all([
      empezarSesion(ctx, nueva({ id: "a" })),
      empezarSesion(ctx, nueva({ id: "b" })),
      empezarSesion(ctx, nueva({ id: "c" })),
    ]);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(1);
    expect(await db.sesiones.count()).toBe(1);
    expect(toques.filter((t) => t.creada)).toHaveLength(1);
    expect(new Set(toques.map((t) => t.sesion.id)).size).toBe(1);
  });

  it("TST-F5-011 la sesión nueva lleva el día lógico y el inicio de ese instante y sube meta.maxAhora", async () => {
    const tarde = local(2026, 12, 3, 2, 30); // antes de las 04:00 es el día anterior (PAR-55)
    const r = await empezarSesion(ctx, nueva({ ahora: tarde }));
    expect(r.sesion).toMatchObject({
      estado: "en curso",
      diaLogico: "2026-12-02",
      inicio: tarde,
      creadaEn: tarde,
      fin: null,
    });
    expect(await leerMaxAhora(db)).toBe(tarde);
  });

  it("TST-F5-011 una pestaña congelada con otra generación no puede empezar una sesión", async () => {
    await db.meta.put({ clave: "generacion", valor: ctx.generacion + 1 });
    await expect(empezarSesion(ctx, nueva())).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.sesiones.count()).toBe(0);
  });
});

describe("retomar y sesión abandonada (REQ-F5-04)", () => {
  it("TST-F5-007 al volver a los 20 minutos la sesión sigue en curso con sus 7 series", async () => {
    await empezarSesion(ctx, nueva());
    for (let i = 1; i <= 7; i++) await registrar("s1", "2026-12-03", i, AHORA + i * 60_000);
    const cierre = await revisarAbandonada(ctx, AHORA + 20 * 60_000);
    expect(cierre).toBeNull();
    const leida = await leerSesionEnCurso(db);
    expect(leida?.sesion.estado).toBe("en curso");
    expect(leida?.series.map((s) => s.id)).toEqual(
      [1, 2, 3, 4, 5, 6, 7].map((n) => idDeSerie("s1", 0, "press-banca", n)),
    );
  });

  it("TST-F5-008 con la última serie hace 13 h se cierra como incompleta, con fin en esa serie, y avisa", async () => {
    await empezarSesion(ctx, nueva());
    await registrar("s1", "2026-12-03", 1, AHORA + 60_000);
    await registrar("s1", "2026-12-03", 2, AHORA + 120_000);
    const alAbrir = AHORA + 120_000 + 13 * HORA;
    const cerrada = await revisarAbandonada(ctx, alAbrir);
    expect(cerrada).toMatchObject({ id: "s1", estado: "incompleta", fin: AHORA + 120_000, cerradaSola: true });
    expect(await db.series.count()).toBe(2);
    expect(await leerSesionEnCurso(db)).toBeNull();
    expect(await revisarAbandonada(ctx, alAbrir)).toBeNull(); // el aviso sale una sola vez
  });

  it("TST-F5-008 el borde: 12 h exactas siguen en curso, 12 h y 1 ms se cierra", async () => {
    await empezarSesion(ctx, nueva());
    await registrar("s1", "2026-12-03", 1, AHORA + 60_000);
    const ultima = AHORA + 60_000;
    expect(await revisarAbandonada(ctx, ultima + DOCE_HORAS)).toBeNull();
    expect((await revisarAbandonada(ctx, ultima + DOCE_HORAS + 1))?.estado).toBe("incompleta");
  });

  it("TST-F5-008 una sesión empezada sin series también se cierra: fin = su inicio", async () => {
    await empezarSesion(ctx, nueva());
    const cerrada = await revisarAbandonada(ctx, AHORA + 13 * HORA);
    expect(cerrada).toMatchObject({ estado: "incompleta", fin: AHORA, cerradaSola: true });
  });

  it("TST-F5-008 al tocar 'empezar' con una sesión abandonada se cierra y se crea una nueva, sola en curso", async () => {
    await empezarSesion(ctx, nueva());
    const r = await empezarSesion(ctx, nueva({ id: "s2", ahora: AHORA + 14 * HORA }));
    expect(r.cerradaPorAbandono?.id).toBe("s1");
    expect(r.creada).toBe(true);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(1);
    expect((await db.sesiones.get("s1"))?.estado).toBe("incompleta");
  });

  it("TST-F5-008 una sesión 'cargando después' no se cierra sola aunque pasen días: se ofrece retomarla o descartarla", async () => {
    const r = await cargarSesionOlvidada(ctx, {
      id: "o1",
      tipo: "fuerza",
      fecha: "2026-11-30",
      ahora: AHORA,
      fotoPlan: [],
    });
    expect(await revisarAbandonada(ctx, AHORA + 9 * 24 * HORA)).toBeNull();
    const pendientes = await leerPendientes(db);
    expect(pendientes.cargandoDespues.map((s) => s.id)).toEqual([r.id]);
    expect(pendientes.enCurso).toBeNull();
  });

  it("TST-F5-008 cerrar o terminar sin ser la pestaña dueña no cambia nada", async () => {
    await empezarSesion(ctx, nueva());
    const ajena: Contexto = { ...ctx, candado: { esDueno: () => false } };
    await expect(terminarSesion(ajena, "s1", AHORA + 1000, "completa")).rejects.toBeInstanceOf(ErrorCandado);
    expect((await db.sesiones.get("s1"))?.estado).toBe("en curso");
    await terminarSesion(ctx, "s1", AHORA + 1000, "completa");
    expect(await db.sesiones.get("s1")).toMatchObject({ estado: "completa", fin: AHORA + 1000 });
    await expect(terminarSesion(ctx, "s1", AHORA + 2000, "incompleta")).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-CERRADA",
    });
  });
});

async function cargarCompleta(id: string, dia: string, inicio: number, cuantas = 3) {
  await db.sesiones.put({
    id,
    tipo: "fuerza",
    diaLogico: dia,
    inicio,
    fin: inicio + HORA,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: null,
    diaDeRutina: null,
    fotoPlan: [{ ejercicioId: "press-banca", series: 3, repsMin: 6, repsMax: 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  for (let n = 1; n <= cuantas; n++) await db.series.put(serie(id, dia, n, inicio + n * 60_000));
}

const hechosXp = async (database: ArgFitDb) => ({
  sesiones: await database.sesiones.toArray(),
  series: await database.series.toArray(),
  misiones: [],
  planes: [],
  pausas: [],
  maxAhora: await leerMaxAhora(database),
});

describe("editar y borrar con cascada (REQ-F5-08)", () => {
  it("TST-F5-017 borrar una sesión completa baja la XP exactamente lo que dio y no deja series huérfanas", async () => {
    await cargarCompleta("a", "2026-11-23", local(2026, 11, 23));
    await cargarCompleta("b", "2026-11-24", local(2026, 11, 24));
    const antes = (await xpTotal(await hechosXp(db), AHORA)).xp;
    await borrarSesion(ctx, "b", AHORA);
    const despues = (await xpTotal(await hechosXp(db), AHORA)).xp;
    expect(antes - despues).toBe(100);
    expect(await db.sesiones.get("b")).toBeUndefined();
    expect(await db.series.where("sesionId").equals("b").count()).toBe(0);
    expect(await db.series.where("sesionId").equals("a").count()).toBe(3);
  });

  it("TST-F5-017 borrar la sesión que dio 100 XP y cumplió 'Completá la sesión de hoy' baja la XP exactamente 120 (D32)", async () => {
    const dia = diaLogico(AHORA);
    await db.misionesDia.put({ diaLogico: dia, misiones: ["M01", "M10", "M12"], guardadaEn: AHORA });
    await empezarSesion(ctx, nueva({ fotoPlan: [{ ejercicioId: "press-banca", series: 3, repsMin: 6, repsMax: 10 }] }));
    for (let n = 1; n <= 3; n++) await registrar("s1", dia, n, AHORA + n * 60_000);
    await terminarSesion(ctx, "s1", AHORA + 10 * 60_000, "completa");
    const conMisiones = async () => ({
      ...(await hechosXp(db)),
      misiones: (await db.misiones.toArray()).map((m) => ({ id: m.id, diaLogico: m.diaLogico, instante: m.hechaEn })),
    });
    expect((await db.misiones.toArray()).map((m) => m.misionId)).toEqual(["M01"]);
    const antes = xpTotal(await conMisiones(), AHORA).xp;
    expect(antes).toBe(120);
    await borrarSesion(ctx, "s1", AHORA + 20 * 60_000);
    expect(antes - xpTotal(await conMisiones(), AHORA).xp).toBe(120);
    expect(await db.misiones.count()).toBe(0);
  });

  it("TST-F5-017 si hay otra sesión de fuerza hecha ese día, borrar una no resta la misión", async () => {
    const dia = diaLogico(AHORA);
    await db.misionesDia.put({ diaLogico: dia, misiones: ["M01", "M10", "M12"], guardadaEn: AHORA });
    await cargarCompleta("a", dia, AHORA);
    await cargarCompleta("b", dia, AHORA + 2 * HORA);
    await db.misiones.put({ id: `${dia}:M01`, diaLogico: dia, misionId: "M01", hechaEn: AHORA });
    await borrarSesion(ctx, "b", AHORA + 3 * HORA);
    expect(await db.misiones.count()).toBe(1);
  });

  it("TST-F5-017 si el borrado falla a mitad no cambia nada: ni series, ni sesión, ni puntajes", async () => {
    await cargarCompleta("a", "2026-11-23", local(2026, 11, 23));
    const antes = [await db.series.count(), await db.sesiones.count(), await db.puntajesMedidos.toArray()] as const;
    vi.spyOn(db.sesiones, "delete").mockRejectedValue(new Error("falla a mitad"));
    await expect(borrarSesion(ctx, "a", AHORA)).rejects.toThrow();
    expect([await db.series.count(), await db.sesiones.count(), await db.puntajesMedidos.toArray()]).toEqual([
      ...antes,
    ]);
  });

  it("TST-F5-017 borrar la sesión reescribe los puntajes: quedan iguales a reconstruirlos desde cero", async () => {
    await cargarCompleta("a", "2026-11-09", local(2026, 11, 9));
    await cargarCompleta("b", "2026-11-16", local(2026, 11, 16));
    await cargarCompleta("c", "2026-11-23", local(2026, 11, 23));
    await db.plan.put({
      id: "p1",
      desde: local(2026, 1, 5),
      versionRutinaId: "v1",
      diasSemana: [1, 3, 5],
      movimientos: [],
    });
    await db.meta.put({
      clave: "inicio",
      valor: { aviso: { version: "1", fecha: local(2026, 1, 1) }, respondidas: [] },
    });
    await db.transaction("rw", db.tables, () => reescribirPuntajes(db, "2026-01-01", AHORA, ["fuerza", "disciplina"]));
    const filasAntes = await db.puntajesMedidos.toArray();
    expect(filasAntes.some((f) => f.diaLogico === "2026-11-16")).toBe(true);
    await borrarSesion(ctx, "b", AHORA);
    const hechos = {
      sesiones: await db.sesiones.toArray(),
      series: await db.series.toArray(),
      planes: await db.plan.toArray(),
      pausas: await db.pausas.toArray(),
      tests: await db.tests.toArray(),
      perfil: { sexo: "hombre" },
      inicio: local(2026, 1, 1),
    };
    const desdeCero = [
      ...reconstruirPuntajes("fuerza", "0000-01-01", hechos, AHORA),
      ...reconstruirPuntajes("disciplina", "0000-01-01", hechos, AHORA),
    ].sort((x, y) => (x.id < y.id ? -1 : 1));
    const guardadas = (await db.puntajesMedidos.toArray()).sort((x, y) => (x.id < y.id ? -1 : 1));
    expect(guardadas).toEqual(desdeCero);
    expect(guardadas.some((f) => f.diaLogico === "2026-11-16" && f.atributo === "fuerza")).toBe(false);
    // Las filas de antes de la sesión borrada no se tocaron (P4).
    const previa = filasAntes.find((f) => f.id === "fuerza:2026-11-09");
    expect(guardadas.find((f) => f.id === "fuerza:2026-11-09")).toEqual(previa);
  });

  it("TST-F5-017 propiedad: borrando cualquier sesión nunca quedan series sin sesión y las demás siguen enteras", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.integer({ min: 0, max: 4 }), { minLength: 1, maxLength: 4 }),
        fc.nat(),
        async (cantidades, azar) => {
          const base = crearDb(`prop-${crypto.randomUUID()}`);
          await base.open();
          try {
            const c: Contexto = { db: base, generacion: await leerGeneracion(base), candado: { esDueno: () => true } };
            for (const [i, n] of cantidades.entries()) {
              const dia = `2026-10-${String(10 + i).padStart(2, "0")}`;
              await base.sesiones.put({
                id: `p${i}`,
                tipo: "fuerza",
                diaLogico: dia,
                inicio: local(2026, 10, 10 + i),
                fin: local(2026, 10, 10 + i, 11),
                creadaEn: local(2026, 10, 10 + i),
                estado: "completa",
                versionRutinaId: null,
                diaDeRutina: null,
                fotoPlan: [],
                marcasHecho: [],
                chequeoZonas: [],
                cerradaSola: false,
                cargadaDespues: false,
              });
              for (let k = 1; k <= n; k++) {
                await base.series.put(serie(`p${i}`, dia, k, local(2026, 10, 10 + i) + k * 1000));
              }
            }
            const borrada = azar % cantidades.length;
            const esperadas = cantidades.reduce((a, n, i) => (i === borrada ? a : a + n), 0);
            await borrarSesion(c, `p${borrada}`, AHORA);
            const ids = new Set((await base.sesiones.toArray()).map((s) => s.id));
            const series = await base.series.toArray();
            expect(series.every((s) => ids.has(s.sesionId))).toBe(true);
            expect(series).toHaveLength(esperadas);
          } finally {
            base.close();
            await base.delete();
          }
        },
      ),
      { numRuns: 15 },
    );
  });

  it("TST-F5-017 borrar una sesión no borra los bloqueos de sus series (DES-D3-04)", async () => {
    await empezarSesion(ctx, nueva());
    await guardarSerie(ctx, {
      serie: serie("s1", "2026-12-03", 1, AHORA + 1000, { dolor: 8 }),
      modo: "kg",
      ejercicios: BIBLIOTECA,
      ahora: AHORA + 1000,
    });
    await borrarSesion(ctx, "s1", AHORA + 2000);
    expect(await db.bloqueos.count()).toBe(1);
    expect(await db.series.count()).toBe(0);
  });

  it("TST-F5-016 editar una sesión terminada cambia lo editado y deja sus series como estaban", async () => {
    await cargarCompleta("a", "2026-11-23", local(2026, 11, 23));
    const antes = await db.series.toArray();
    const editada = await editarSesion(ctx, "a", { estado: "incompleta", marcasHecho: ["EJ-001"] }, AHORA);
    expect(editada).toMatchObject({ estado: "incompleta", marcasHecho: ["EJ-001"], diaLogico: "2026-11-23" });
    expect(await db.series.toArray()).toEqual(antes);
    await expect(editarSesion(ctx, "no-existe", { estado: "completa" }, AHORA)).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-NO-EXISTE",
    });
  });

  it("TST-F5-016 una sesión no se puede editar a 'en curso' ni a un fin anterior a su inicio", async () => {
    await cargarCompleta("a", "2026-11-23", local(2026, 11, 23));
    await expect(editarSesion(ctx, "a", { fin: local(2026, 11, 23) - 1 }, AHORA)).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-INVALIDA",
    });
    expect((await db.sesiones.get("a"))?.estado).toBe("completa");
  });
});

describe("las sesiones se validan al cerrarlas y editarlas (REQ-F5-04, REQ-F5-08, REQ-F5-14)", () => {
  it("TST-F5-016 pasar una sesión a 'completa' pide un fin finito, no anterior al inicio", async () => {
    const inicio = local(2026, 11, 23);
    await cargarCompleta("a", "2026-11-23", inicio);
    await db.sesiones.update("a", { estado: "incompleta", fin: null });
    for (const fin of [null, Number.NaN, Number.POSITIVE_INFINITY, inicio - 1]) {
      await expect(editarSesion(ctx, "a", { estado: "completa", fin }, AHORA)).rejects.toMatchObject({
        codigo: "ARGFIT-D2-SESION-INVALIDA",
      });
    }
    // Sin tocar el fin, que sigue nulo, tampoco.
    await expect(editarSesion(ctx, "a", { estado: "completa" }, AHORA)).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-INVALIDA",
    });
    expect(await db.sesiones.get("a")).toMatchObject({ estado: "incompleta", fin: null });
    const ok = await editarSesion(ctx, "a", { estado: "completa", fin: inicio + HORA }, AHORA);
    expect(ok).toMatchObject({ estado: "completa", fin: inicio + HORA });
  });

  it("TST-F5-016 una sesión no se puede editar a un fin posterior a la hora efectiva, ni con una hora que no sirve", async () => {
    const inicio = local(2026, 11, 23);
    await cargarCompleta("a", "2026-11-23", inicio);
    const antes = await db.sesiones.get("a");
    // La app ya vio `AHORA`: con el reloj en menos infinito, la hora efectiva sería esa y el fin entraría.
    await db.meta.put({ clave: "maxAhora", valor: AHORA });
    const efectiva = AHORA;
    for (const [fin, ahora] of [
      [efectiva + 1, AHORA],
      [efectiva + 365 * 24 * HORA, AHORA],
      [inicio + HORA, Number.NaN],
      [inicio + HORA, Number.POSITIVE_INFINITY],
      [inicio + HORA, Number.NEGATIVE_INFINITY],
    ] as const) {
      await expect(editarSesion(ctx, "a", { fin }, ahora)).rejects.toMatchObject({
        codigo: "ARGFIT-D2-SESION-INVALIDA",
      });
    }
    expect(await db.sesiones.get("a")).toEqual(antes);
    // El borde vale: terminar ahora mismo.
    expect(await editarSesion(ctx, "a", { fin: efectiva }, AHORA)).toMatchObject({ fin: efectiva });
    // Con el reloj atrasado cuenta la hora más alta que la app vio (`maxAhora`), no la del dispositivo.
    expect(await editarSesion(ctx, "a", { fin: efectiva }, inicio)).toMatchObject({ fin: efectiva });
    // Sin tocar el fin, lo demás se sigue pudiendo editar aunque el fin guardado sea posterior a la hora efectiva.
    await db.sesiones.update("a", { fin: efectiva + HORA });
    expect(await editarSesion(ctx, "a", { marcasHecho: ["EJ-001"] }, inicio)).toMatchObject({
      marcasHecho: ["EJ-001"],
    });
  });

  it("TST-F5-008 terminar una sesión con un reloj anterior a su inicio (o inválido) se rechaza y la sesión sigue en curso", async () => {
    await empezarSesion(ctx, nueva());
    for (const ahora of [AHORA - 1, Number.NaN]) {
      await expect(terminarSesion(ctx, "s1", ahora, "completa")).rejects.toMatchObject({
        codigo: "ARGFIT-D2-SESION-INVALIDA",
      });
    }
    expect(await db.sesiones.get("s1")).toMatchObject({ estado: "en curso", fin: null });
    const t = await terminarSesion(ctx, "s1", AHORA, "completa"); // fin = inicio es válido
    expect(t.fin).toBe(AHORA);
  });

  it("TST-F5-029 guardar una olvidada con una serie de otro día se rechaza y no la cierra", async () => {
    await cargarSesion("o1", "2026-11-30");
    await db.series.put(serie("o1", "2026-11-29", 1, local(2026, 11, 30, 12, 5)));
    await expect(guardarOlvidada(ctx, "o1", { estado: "completa", ahora: AHORA })).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-INVALIDA",
    });
    expect((await db.sesiones.get("o1"))?.estado).toBe("cargando despues");
  });
});

describe("cargar una sesión olvidada (REQ-F5-14)", () => {
  it("TST-F5-029 hoy es jueves: la del lunes figura el lunes, a las 12:00, 'cargando después', y se ordena por su día", async () => {
    await cargarCompleta("hoy", "2026-12-03", local(2026, 12, 3, 9));
    const o = await cargarSesionOlvidada(ctx, {
      id: "o1",
      tipo: "fuerza",
      fecha: "2026-11-30",
      ahora: AHORA,
      fotoPlan: [],
    });
    expect(o).toMatchObject({
      diaLogico: "2026-11-30",
      inicio: local(2026, 11, 30, 12),
      creadaEn: AHORA,
      estado: "cargando despues",
      cargadaDespues: true,
      fin: null,
    });
    expect(diaLogico(o.inicio)).toBe("2026-11-30");
    expect(ordenarSesiones(await db.sesiones.toArray()).map((s) => s.id)).toEqual(["o1", "hoy"]);
  });

  it("TST-F5-029 al guardarla queda completa con fin = inicio + 60 min por defecto, o la duración escrita, y cuenta en su semana", async () => {
    await cargarSesion("o1", "2026-11-30");
    await db.series.put(serie("o1", "2026-11-30", 1, local(2026, 11, 30, 12, 5)));
    const g = await guardarOlvidada(ctx, "o1", { estado: "completa", ahora: AHORA });
    expect(g).toMatchObject({ estado: "completa", fin: local(2026, 11, 30, 13), cargadaDespues: true });
    expect(sesionHecha(g, await db.series.toArray())).toBe(true);
    expect(semanaDe(g.inicio)).toBe("2026-11-30");
    await cargarSesion("o2", "2026-12-01");
    const h = await guardarOlvidada(ctx, "o2", { estado: "incompleta", duracionMin: 45, ahora: AHORA });
    expect(h.fin).toBe(local(2026, 12, 1, 12, 45));
  });

  it("TST-F5-029 cargarla dos veces (doble toque) deja una sola sesión", async () => {
    await Promise.all([cargarSesion("o1", "2026-11-30"), cargarSesion("o1", "2026-11-30")]);
    expect(await db.sesiones.count()).toBe(1);
  });

  it("TST-F5-030 el sábado (futuro) o hace 10 días se rechaza y el error dice el rango válido", async () => {
    for (const fecha of ["2026-12-05", "2026-11-23", "2026-12-04"]) {
      const error = await cargarSesion("x", fecha).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ErrorSesion);
      expect(error).toMatchObject({ codigo: "ARGFIT-D2-FECHA-RANGO", desde: "2026-11-26", hasta: "2026-12-03" });
    }
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-030 los bordes: hace 7 días y hoy se aceptan; hace 8 días y una fecha mal escrita, no", () => {
    expect(validarFechaOlvidada("2026-11-26", AHORA)).toEqual({ ok: true });
    expect(validarFechaOlvidada("2026-12-03", AHORA)).toEqual({ ok: true });
    expect(validarFechaOlvidada("2026-11-25", AHORA)).toMatchObject({ ok: false });
    expect(validarFechaOlvidada("2026-02-31", AHORA)).toMatchObject({ ok: false });
    expect(validarFechaOlvidada("", AHORA)).toMatchObject({ ok: false });
  });

  it("TST-F5-029 una sesión 'cargando después' que se guarda ya no se puede guardar de nuevo", async () => {
    await cargarSesion("o1", "2026-11-30");
    await guardarOlvidada(ctx, "o1", { estado: "completa", ahora: AHORA });
    await expect(guardarOlvidada(ctx, "o1", { estado: "completa", ahora: AHORA })).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-CERRADA",
    });
  });
});

const cargarSesion = (id: string, fecha: string) =>
  cargarSesionOlvidada(ctx, { id, tipo: "fuerza", fecha, ahora: AHORA, fotoPlan: [] });

describe("pantalla de la sesión olvidada (DES-F5-03)", () => {
  it("TST-F5-030 una fecha fuera del rango muestra el rango válido y no carga nada", async () => {
    const alCargar = vi.fn().mockResolvedValue(undefined);
    render(createElement(SesionOlvidada, { hoy: "2026-12-03", alCargar }));
    fireEvent.change(screen.getByLabelText("Fecha de la sesión"), { target: { value: "2026-12-05" } });
    fireEvent.click(screen.getByRole("button", { name: "Cargar sesión" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso.textContent).toContain("2026-11-26");
    expect(aviso.textContent).toContain("2026-12-03");
    expect(alCargar).not.toHaveBeenCalled();
  });

  it("TST-F5-029 una fecha válida con duración carga la sesión una sola vez aunque se toque varias veces", async () => {
    const alCargar = vi.fn().mockResolvedValue(undefined);
    render(createElement(SesionOlvidada, { hoy: "2026-12-03", alCargar }));
    fireEvent.change(screen.getByLabelText("Fecha de la sesión"), { target: { value: "2026-11-30" } });
    fireEvent.change(screen.getByLabelText(/Duración/), { target: { value: "50" } });
    const boton = screen.getByRole("button", { name: "Cargar sesión" });
    for (let i = 0; i < 3; i++) fireEvent.click(boton);
    await vi.waitFor(() => expect(alCargar).toHaveBeenCalledTimes(1));
    expect(alCargar).toHaveBeenCalledWith({ fecha: "2026-11-30", duracionMin: 50 });
  });
});
