// REQ-F2-20 · TST-F2-072 · TST-F2-073 · TST-F2-074 · TST-F2-075 · TST-F2-076 · TASK-D3-19
// D143: la plancha frontal, la plancha lateral y la plancha de Copenhague se miden por segundos de acá en adelante. Lo
// guardado antes no se migra: una rutina de antes se lee con el rango por defecto en segundos, un texto de rutina de antes
// también, y un respaldo de antes se importa igual (con sus series en repeticiones, como estaban).
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { BIBLIOTECA, nombreDe } from "../catalogo/biblioteca";
import type { CanalLike } from "../data/candado";
import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import { exportarDatos } from "../data/exportar";
import { ErrorImportacion, importarDatos, prepararImportacion } from "../data/importar";
import type { ArchivoDatos } from "../data/migraciones";
import { guardarRutina } from "../data/rutinas";
import { guardarSerie } from "../data/series";
import { empezarSesion, terminarSesion } from "../data/sesiones";
import { modoDe } from "../domain/rutinaPropia";
import { ENCABEZADO_V1, leerRutinaTexto } from "../domain/rutinaTexto";
import type { Serie, VersionRutina } from "../domain/tipos";
import { PASARON_A_SEGUNDOS, UNIDADES_CATALOGO, versionEnUnidadesVigentes } from "../domain/unidadesCatalogo";

const AHORA = new Date(2026, 11, 16, 10, 0).getTime();
const DIA = 86_400_000;

const bases: ArgFitDb[] = [];
const nuevaBase = async (): Promise<ArgFitDb> => {
  const b = crearDb(`argfit-planchas-${crypto.randomUUID()}`);
  await b.open();
  bases.push(b);
  return b;
};
afterEach(async () => {
  for (const b of bases.splice(0)) {
    b.close();
    await b.delete();
  }
});
const ctx = async (db: ArgFitDb) => ({ db, generacion: await leerGeneracion(db), candado: { esDueno: () => true } });
const entorno = () => ({
  canal: (): CanalLike => ({ enviar: () => undefined, alRecibir: () => undefined, cerrar: () => undefined }),
});
async function exportar(db: ArgFitDb): Promise<ArchivoDatos> {
  let texto = "";
  await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
    texto = a.texto;
    return "hecha";
  });
  return JSON.parse(texto) as ArchivoDatos;
}
const importar = async (db: ArgFitDb, archivo: ArchivoDatos) =>
  importarDatos(
    db,
    await leerGeneracion(db),
    prepararImportacion(JSON.stringify(archivo), { ahora: AHORA }),
    AHORA,
    entorno(),
  );

/** Una versión de rutina como la guardaba la app antes de D143: sin marca y con la plancha en repeticiones. */
const VIEJA: VersionRutina = {
  id: "v-vieja",
  rutinaId: "r-1",
  creadaEn: AHORA - 30 * DIA,
  dias: [
    {
      nombre: "A",
      ejercicios: [
        { ejercicioId: "EJ-001", series: 4, repsMin: 6, repsMax: 10, descansoSeg: 150 },
        { ejercicioId: "EJ-058", series: 3, repsMin: 10, repsMax: 15, descansoSeg: 60 },
      ],
    },
    { nombre: "B", ejercicios: [{ ejercicioId: "EJ-195", series: 2, repsMin: 8, repsMax: 12, descansoSeg: 45 }] },
  ],
};

describe("isométricos de sostén por segundos (REQ-F2-20, D143)", () => {
  it("TST-F2-072 las tres planchas y el acondicionamiento en máquina van por tiempo", () => {
    const porSegundos = BIBLIOTECA.filter((e) => e.paso === "segundos").map((e) => [e.id, nombreDe(e.id)]);
    expect(porSegundos).toEqual([
      ["EJ-058", "Plancha frontal"],
      ["EJ-059", "Plancha lateral"],
      ["EJ-063", nombreDe("EJ-063")],
      ["EJ-195", "Plancha de Copenhague con rodilla apoyada"],
      ...["EJ-203", "EJ-204", "EJ-205", "EJ-206"].map((id) => [id, nombreDe(id)]),
    ]);
    expect([...PASARON_A_SEGUNDOS].sort()).toEqual(porSegundos.map(([id]) => id).sort());
    for (const id of PASARON_A_SEGUNDOS) expect(modoDe(id)).toBe("segundos");
  });

  it("TST-F2-073 ningún otro ejercicio cambia de medida: los de repeticiones son 141 (con los 8 de D164)", () => {
    const porReps = BIBLIOTECA.filter((e) => e.paso === "reps");
    expect(porReps).toHaveLength(141);
    // Los de core que no se sostienen quietos, y los sostenidos de movilidad (van con tiempo en su propia sesión), igual.
    for (const id of ["EJ-060", "EJ-061", "EJ-062", "EJ-077", "EJ-098", "EJ-105", "EJ-162"])
      expect(modoDe(id), id).toBe("reps");
  });

  it("TST-F2-074 una rutina guardada antes se lee con la plancha en 20 a 45 s, sin tocar lo guardado", async () => {
    const db = await nuevaBase();
    await db.versionesRutina.put(VIEJA);
    const leida = await db.versionesRutina.get("v-vieja");
    expect(leida?.dias[0]?.ejercicios).toEqual([
      { ejercicioId: "EJ-001", series: 4, repsMin: 6, repsMax: 10, descansoSeg: 150 },
      { ejercicioId: "EJ-058", series: 3, repsMin: 20, repsMax: 45, descansoSeg: 60 },
    ]);
    expect(leida?.dias[1]?.ejercicios).toEqual([
      { ejercicioId: "EJ-195", series: 2, repsMin: 20, repsMax: 45, descansoSeg: 45 },
    ]);
    expect(leida?.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
    expect(await db.versionesRutina.toArray()).toEqual([leida]);
    // Sin migración: la fila guardada sigue como estaba.
    expect(await db.versionesRutina.toCollection().raw().toArray()).toEqual([VIEJA]);
  });

  it("TST-F2-074 negativo: una rutina ya en segundos (con marca) o sin planchas se lee tal cual", async () => {
    const nueva: VersionRutina = {
      ...VIEJA,
      id: "v-nueva",
      unidadesCatalogo: UNIDADES_CATALOGO,
      dias: [
        { nombre: "A", ejercicios: [{ ejercicioId: "EJ-058", series: 3, repsMin: 30, repsMax: 60, descansoSeg: 60 }] },
      ],
    };
    const sinPlanchas: VersionRutina = {
      ...VIEJA,
      id: "v-sin",
      dias: [
        { nombre: "A", ejercicios: [{ ejercicioId: "EJ-001", series: 4, repsMin: 6, repsMax: 10, descansoSeg: 150 }] },
      ],
    };
    expect(versionEnUnidadesVigentes(nueva)).toBe(nueva);
    expect(versionEnUnidadesVigentes(sinPlanchas)).toBe(sinPlanchas);
    const db = await nuevaBase();
    await db.versionesRutina.bulkPut([nueva, sinPlanchas]);
    expect(await db.versionesRutina.get("v-nueva")).toEqual(nueva);
    expect(await db.versionesRutina.get("v-sin")).toEqual(sinPlanchas);
    expect(await db.versionesRutina.get("no-existe")).toBeUndefined();
  });

  it("TST-F2-074 lo que se guarda de acá en adelante lleva la marca: la rutina y la sesión", async () => {
    const db = await nuevaBase();
    const dias = [
      { nombre: "A", ejercicios: [{ ejercicioId: "EJ-058", series: 3, repsMin: 20, repsMax: 45, descansoSeg: 60 }] },
    ];
    await guardarRutina(db, await leerGeneracion(db), {
      rutina: { id: "r-n", nombre: "Nueva", origen: "propia" },
      versionId: "v-n",
      planId: "p-n",
      dias,
      diasSemana: [1],
      ahora: AHORA - DIA,
    });
    const { sesion } = await empezarSesion(await ctx(db), {
      id: "s-n",
      tipo: "fuerza",
      ahora: AHORA,
      versionRutinaId: "v-n",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-058", series: 3, repsMin: 20, repsMax: 45 }],
      chequeoZonas: [],
    });
    const guardada = (await db.versionesRutina.toCollection().raw().toArray())[0];
    expect(guardada?.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
    expect(sesion.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
    expect((await db.sesiones.get("s-n"))?.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
  });

  it("TST-F2-075 un texto de rutina de antes, con la plancha sin la marca ' s', la lee en 20 a 45 s", () => {
    const texto =
      `${ENCABEZADO_V1}\nMía\nDía 1 · Core\n` +
      "- Plancha frontal · 3 × 10-15 · 60 s [EJ-058]\n" +
      "- Plancha lateral · 2 × 30-60 s · 45 s [EJ-059]\n" +
      "- Dead bug · 3 × 8-12 · 60 s [EJ-060]\n";
    const r = leerRutinaTexto(texto);
    if (!r.ok) throw new Error(r.motivo);
    const ejercicios = r.rutina.dias[0]?.ejercicios.map(({ codigo, series, repsMin, repsMax, descansoSeg }) => ({
      codigo,
      series,
      repsMin,
      repsMax,
      descansoSeg,
    }));
    expect(ejercicios).toEqual([
      // Sin " s": venía de cuando iba por repeticiones; sus 10 a 15 no se leen como segundos.
      { codigo: "EJ-058", series: 3, repsMin: 20, repsMax: 45, descansoSeg: 60 },
      // Con " s": ya era por segundos y queda como está.
      { codigo: "EJ-059", series: 2, repsMin: 30, repsMax: 60, descansoSeg: 45 },
      { codigo: "EJ-060", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 },
    ]);
  });

  it("TST-F2-076 un respaldo de antes (rutina, sesión y series de la plancha en repeticiones) se importa y vuelve igual", async () => {
    const db = await nuevaBase();
    await guardarRutina(db, await leerGeneracion(db), {
      rutina: { id: "r-1", nombre: "Mía", origen: "propia" },
      versionId: "v-vieja",
      planId: "p-1",
      dias: VIEJA.dias,
      diasSemana: [1, 3],
      ahora: AHORA - 30 * DIA,
    });
    const inicio = AHORA - 10 * DIA;
    await empezarSesion(await ctx(db), {
      id: "s-vieja",
      tipo: "fuerza",
      ahora: inicio,
      versionRutinaId: "v-vieja",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-058", series: 3, repsMin: 10, repsMax: 15 }],
      chequeoZonas: [],
    });
    const sesion = await db.sesiones.get("s-vieja");
    for (const n of [1, 2, 3]) {
      const serie: Serie = {
        id: `s-vieja:0:EJ-058:${n}`,
        sesionId: "s-vieja",
        ejercicioId: "EJ-058",
        diaLogico: sesion?.diaLogico ?? "",
        carga: 0,
        cargaIngresada: 0,
        unidad: "kg",
        reps: 15,
        segundos: null,
        rir: 2,
        calentamiento: false,
        dolor: 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: inicio + n * 60_000,
      };
      // Como se guardaba antes de D143: por repeticiones.
      await guardarSerie(await ctx(db), {
        serie,
        modo: "reps",
        ejercicios: [...BIBLIOTECA],
        ahora: serie.confirmadaEn,
      });
    }
    await terminarSesion(await ctx(db), "s-vieja", inicio + 3_600_000, "completa");
    // El archivo, como lo escribía la app antes: sin marcas y con la plancha de la rutina en 10 a 15 repeticiones.
    const archivo = await exportar(db);
    for (const fila of [...(archivo.datos.versionesRutina ?? []), ...(archivo.datos.sesiones ?? [])])
      delete (fila as { unidadesCatalogo?: number }).unidadesCatalogo;
    (archivo.datos.versionesRutina as VersionRutina[])[0] = VIEJA;
    const otra = await nuevaBase();
    await importar(otra, archivo);
    expect((await otra.versionesRutina.get("v-vieja"))?.dias[0]?.ejercicios[1]).toMatchObject({
      repsMin: 20,
      repsMax: 45,
    });
    expect((await otra.sesiones.get("s-vieja"))?.unidadesCatalogo).toBeUndefined();
    expect((await otra.series.where("sesionId").equals("s-vieja").toArray()).map((s) => [s.reps, s.segundos])).toEqual([
      [15, null],
      [15, null],
      [15, null],
    ]);
    // Y lo que exporta ahora se vuelve a importar igual.
    const tercera = await nuevaBase();
    await importar(tercera, await exportar(otra));
    for (const tabla of ["versionesRutina", "sesiones", "series"] as const)
      expect(await tercera.table(tabla).toArray(), tabla).toEqual(await otra.table(tabla).toArray());
  });

  it.each([
    ["versionesRutina", UNIDADES_CATALOGO + 1],
    ["versionesRutina", 0],
    ["sesiones", UNIDADES_CATALOGO + 1],
    ["sesiones", 1.5],
  ])("TST-F2-076 negativo: %s con unidadesCatalogo %s rechaza el archivo", async (tabla, valor) => {
    const db = await nuevaBase();
    await guardarRutina(db, await leerGeneracion(db), {
      rutina: { id: "r-1", nombre: "Mía", origen: "propia" },
      versionId: "v-1",
      planId: "p-1",
      dias: VIEJA.dias,
      diasSemana: [1, 3],
      ahora: AHORA - DIA,
    });
    await empezarSesion(await ctx(db), {
      id: "s-1",
      tipo: "fuerza",
      ahora: AHORA - 1000,
      versionRutinaId: "v-1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-058", series: 3, repsMin: 20, repsMax: 45 }],
      chequeoZonas: [],
    });
    const archivo = await exportar(db);
    const fila = (archivo.datos[tabla] as { unidadesCatalogo?: number }[])[0];
    if (fila === undefined) throw new Error("sin fila");
    fila.unidadesCatalogo = valor;
    let error: unknown = null;
    try {
      prepararImportacion(JSON.stringify(archivo), { ahora: AHORA });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorImportacion);
    expect(error).toMatchObject({ tabla });
  });
});
