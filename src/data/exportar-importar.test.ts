// REQ-F9-01 · TST-F9-076 · TASK-F9-10 · TST-F9-078 · TASK-F9-11
// REQ-F6-18 · TST-F6-176 · TASK-F5-28
// REQ-F1-24 · TST-F1-120 · TASK-F1-18
// REQ-F6-02 · TST-F6-118 · TASK-D3-18
// REQ-F9-14 · TST-F9-044 · TST-F9-056 · TASK-D2-08
// REQ-F5-27 · TST-F5-119 · TST-F5-120 · TASK-F5-25
// REQ-F4-36 · TST-F4-139 · TASK-F4-30 · REQ-F1-03 · TST-F1-102 · TST-F1-104 · TASK-F1-15
// REQ-F9-01 · REQ-F9-02 · TST-F9-001 · TST-F9-002 · TST-F9-003 · TST-F9-004 · TST-F9-005 · TST-F9-006 · TASK-D2-04 · REQ-F4-25 · TST-F4-082 · TASK-F4-13 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-059 · TST-F1-062 · TST-F1-068 · TASK-F1-08 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-057 · TASK-F1-07 · REQ-F6-17 · TST-F6-063 · TASK-D3-13 · REQ-F1-20 · TST-F1-073 · TST-F1-074 · TASK-F1-11 · REQ-F8-11 · TST-F8-035 · TASK-F8-04
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { ZONA_PECHO, zonasDolorNoDeclaradas } from "../domain/progresion/zonas";
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ZONAS_CARGA } from "../catalogo/biblioteca";
import { VERSION_APP } from "../config/version";
import { diasPropuestos } from "../domain/dias";
import { EQUIPOS_EN_CASA, OBJETIVOS, SEXOS } from "../domain/puedeEntrenar";
import type { Serie, Sesion } from "../domain/tipos";
import type { CanalLike } from "./candado";
import { type ArgFitDb, crearDb, leerGeneracion, leerMaxAhora } from "./db";
import { ErrorGeneracion } from "./escribir";
import { construirArchivo, exportarDatos, exportarRespaldo, nombreDeArchivo } from "./exportar";
import {
  ErrorImportacion,
  importarDatos,
  LIMITE_ARCHIVO_BYTES,
  prepararImportacion,
  validarActualV1,
  validarFormaV1,
} from "./importar";
import { leerAptitudVencida } from "./inicio";
import { type ArchivoDatos, abrirDinamico, type DatosPorTabla, ESQUEMA_ACTUAL, migrarHasta } from "./migraciones";
import { empezarDescarga, guardarChequeoDescanso, leerDescargas } from "./progreso";
import { aceptarCalentamiento, eliminarRutina, guardarRutina, leerRutinaVigente, rechazarPropuesta } from "./rutinas";

const crudos = import.meta.glob("./migraciones/fixtures/e1.json", { query: "?raw", import: "default", eager: true });
const FIXTURE = Object.values(crudos)[0] as string;
const archivoFixture = (): ArchivoDatos => JSON.parse(FIXTURE) as ArchivoDatos;
const clonar = (): ArchivoDatos => structuredClone(archivoFixture());
/** El fixture e1 ya migrado y con el esquema actual: un archivo como el que exporta la app hoy (DES-D2-08). */
const clonarActual = (): ArchivoDatos => {
  const a = clonar();
  return { ...a, esquema: ESQUEMA_ACTUAL, datos: migrarHasta(a.datos, a.esquema) };
};
const AHORA = new Date(2026, 11, 2, 15, 30).getTime();
/** El aviso como lo guarda `aceptarAviso`: con un aviso que la app no escribe, el inicio se descarta y no hay cruces (TASK-D2-08). */
const AVISO_ACEPTADO = { version: "1", fecha: AHORA - 86_400_000 };

let db: ArgFitDb;
let nombre: string;
let enviados: { canal: string; mensaje: unknown }[];

const entorno = () => ({
  canal: (canal: string): CanalLike => ({
    enviar: (mensaje) => {
      enviados.push({ canal, mensaje });
    },
    alRecibir: () => undefined,
    cerrar: () => undefined,
  }),
});

const abrir = async (n: string): Promise<ArgFitDb> => {
  const base = crearDb(n);
  await base.open();
  return base;
};
const bases: ArgFitDb[] = [];

/** Todas las tablas de una base, para comparar "antes" y "después". Recorre `db.tables`, no una lista a mano. */
async function foto(base: ArgFitDb): Promise<Record<string, unknown[]>> {
  const r: Record<string, unknown[]> = {};
  for (const t of base.tables) r[t.name] = await t.toArray();
  return r;
}

async function importarTexto(base: ArgFitDb, texto: string, ahora = AHORA): Promise<void> {
  await importarDatos(base, await leerGeneracion(base), prepararImportacion(texto, { ahora }), ahora, entorno());
}

beforeEach(async () => {
  nombre = `argfit-test-${crypto.randomUUID()}`;
  db = await abrir(nombre);
  bases.push(db);
  enviados = [];
});
afterEach(async () => {
  cleanup();
  vi.restoreAllMocks();
  for (const b of bases.splice(0)) {
    b.close();
    await b.delete();
  }
});

const otraBase = async () => {
  const b = await abrir(`argfit-test-${crypto.randomUUID()}`);
  bases.push(b);
  return b;
};

describe("exportar (DES-D2-04)", () => {
  it("TST-F9-001 con 200 sesiones y 5.000 series el archivo sale en menos de 3 s, con la versión y la fecha en el nombre", async () => {
    const sesiones: Sesion[] = [];
    const series: Serie[] = [];
    for (let i = 0; i < 200; i++) {
      const dia = `2026-${String(1 + Math.floor(i / 28)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`;
      sesiones.push({
        id: `s${i}`,
        tipo: "fuerza",
        diaLogico: dia,
        inicio: 1_000 + i,
        fin: 5_000 + i,
        creadaEn: 1_000 + i,
        estado: "completa",
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [],
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
      });
      for (let j = 0; j < 25; j++) {
        series.push({
          id: `s${i}:${j % 5}:sentadilla:${j + 1}`,
          sesionId: `s${i}`,
          ejercicioId: "sentadilla",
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
          confirmadaEn: 2_000 + j,
        });
      }
    }
    await db.sesiones.bulkPut(sesiones);
    await db.series.bulkPut(series);
    let texto = "";
    const t = performance.now();
    const r = await exportarDatos(db, 0, AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    expect(performance.now() - t).toBeLessThan(3000);
    expect(r.nombre).toBe(`argfit-datos-e${ESQUEMA_ACTUAL}-2026-12-02.json`);
    expect(r.nombre).toBe(nombreDeArchivo(AHORA));
    const archivo = JSON.parse(texto) as ArchivoDatos;
    expect(archivo).toMatchObject({
      formato: "argfit",
      esquema: ESQUEMA_ACTUAL,
      exportadoEn: new Date(AHORA).toISOString(),
    });
    expect(archivo.datos.series).toHaveLength(5000);
    expect(archivo.datos.sesiones).toHaveLength(200);
  });

  it("TST-F9-076 el archivo dice la versión de la app que lo escribió, la misma de 'Sobre la app'", async () => {
    const { texto } = await construirArchivo(db, AHORA);
    expect((JSON.parse(texto) as ArchivoDatos).versionApp).toBe(VERSION_APP);
  });

  it("TST-F9-001 el archivo trae todas las tablas de la base (se recorre db.tables) y no la persistencia del dispositivo", async () => {
    await db.meta.put({ clave: "persistencia", valor: { concedida: true, avisoVisto: true } });
    let texto = "";
    await exportarDatos(db, 0, AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const archivo = JSON.parse(texto) as ArchivoDatos;
    expect(Object.keys(archivo.datos).sort()).toEqual(db.tables.map((t) => t.name).sort());
    expect((archivo.datos.meta as { clave: string }[]).map((f) => f.clave)).not.toContain("persistencia");
    expect(archivo).toHaveProperty("calculado.xp");
  });

  it("TST-F9-002 si la persona cancela, no se guarda ninguna exportación; si sale bien, se anota la fecha", async () => {
    const cancelada = await exportarDatos(db, 0, AHORA, async () => "cancelada");
    expect(cancelada.estado).toBe("cancelada");
    expect(await db.meta.get("ultimaExportacion")).toBeUndefined();
    await exportarDatos(db, 0, AHORA, async () => "hecha");
    expect((await db.meta.get("ultimaExportacion"))?.valor).toBe(AHORA);
  });

  it("TST-F9-078 si la app no podría importar el archivo que acaba de armar, lo dice y no lo cuenta como copia hecha", async () => {
    const buena = await exportarDatos(db, 0, AHORA, async () => "hecha");
    expect(buena.restaurable).toBe(true);
    await db.meta.delete("ultimaExportacion");
    await db.table("series").put({ id: "rota", sesionId: "no-existe", ejercicioId: "sentadilla", dolor: "mucho" });
    let entregado = false;
    const rota = await exportarDatos(db, 0, AHORA, async () => {
      entregado = true;
      return "hecha";
    });
    expect(entregado).toBe(true);
    expect(rota).toMatchObject({ estado: "hecha", restaurable: false });
    expect(await db.meta.get("ultimaExportacion")).toBeUndefined();
  });

  it("TST-F9-002 si la entrega falla, no se anota la exportación y el error sigue arriba", async () => {
    await expect(
      exportarDatos(db, 0, AHORA, async () => {
        throw new Error("fallo del share");
      }),
    ).rejects.toThrow();
    expect(await db.meta.get("ultimaExportacion")).toBeUndefined();
  });

  it("TST-F9-002 si falla anotar la fecha DESPUÉS de entregar, el archivo ya salió: no se informa error", async () => {
    vi.spyOn(db.meta, "put").mockRejectedValue(new Error("disco lleno"));
    const r = await exportarDatos(db, 0, AHORA, async () => "hecha");
    expect(r.estado).toBe("hecha");
    expect(await db.meta.get("ultimaExportacion")).toBeUndefined();
  });
});

describe("ida y vuelta después de eliminar una rutina (REQ-F4-25)", () => {
  it("TST-F4-082 eliminar una rutina que no es la activa deja sus versiones y el archivo exportado se importa igual", async () => {
    await importarTexto(db, FIXTURE);
    const propia = (await db.rutinas.toArray()).find((r) => r.origen === "propia");
    if (propia === undefined) throw new Error("el fixture trae una rutina propia");
    await db.versionesRutina.put({ id: "v-casa", rutinaId: propia.id, creadaEn: 1_000, dias: [] });
    await eliminarRutina(db, await leerGeneracion(db), propia.id);
    expect(await db.rutinas.get(propia.id)).toBeUndefined();
    expect(await db.versionesRutina.get("v-casa")).toBeDefined();
    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    const [a, b] = [await foto(db), await foto(otra)];
    for (const tabla of ["rutinas", "versionesRutina", "plan", "sesiones", "series"])
      expect(b[tabla]).toEqual(a[tabla]);
  });
});

describe("plan vigente y versiones sin rutina al importar (REQ-F4-25)", () => {
  type FilaPlan = { id: string; desde: number; versionRutinaId: string };
  type FilaVersion = { id: string; rutinaId: string };
  const D_VIEJO = 1_764_547_200_000;
  const D_NUEVO = 1_781_827_200_000;
  /**
   * El fixture con los planes pedidos: cada uno apunta a la versión del fixture (con su rutina) o a una versión cuya
   * rutina se eliminó (`huerfana`). El resto de cada plan sale del fixture.
   */
  const conPlanes = (planes: { id: string; desde: number; huerfana: boolean }[]): ArchivoDatos => {
    const a = clonar();
    const molde = (a.datos.plan as FilaPlan[])[0];
    const version = (a.datos.versionesRutina as FilaVersion[])[0];
    if (molde === undefined || version === undefined) throw new Error("el fixture trae plan y versiones");
    a.datos.versionesRutina?.push({ ...structuredClone(version), id: "v-huerfana", rutinaId: "rutina-eliminada" });
    a.datos.plan = planes.map((p) => ({
      ...structuredClone(molde),
      id: p.id,
      desde: p.desde,
      versionRutinaId: p.huerfana ? "v-huerfana" : version.id,
    }));
    return a;
  };
  const preparar = (a: ArchivoDatos) => prepararImportacion(JSON.stringify(a), { ahora: AHORA });
  const rechazoDe = (a: ArchivoDatos): unknown => {
    try {
      preparar(a);
    } catch (e) {
      return e;
    }
    return null;
  };
  const HUERFANA = { codigo: "ARGFIT-D2-REFERENCIA", tabla: "versionesRutina", id: "v-huerfana", campo: "rutinaId" };

  it("TST-F4-082 con dos planes del mismo `desde` rige el de id mayor, como en la app: solo su versión necesita la rutina", async () => {
    const vigenteHuerfana = conPlanes([
      { id: "p-a", desde: D_NUEVO, huerfana: false },
      { id: "p-b", desde: D_NUEVO, huerfana: true },
    ]);
    expect(rechazoDe(vigenteHuerfana)).toMatchObject(HUERFANA);

    const viejaHuerfana = conPlanes([
      { id: "p-a", desde: D_NUEVO, huerfana: true },
      { id: "p-b", desde: D_NUEVO, huerfana: false },
    ]);
    expect(rechazoDe(viejaHuerfana)).toBeNull();
    await importarTexto(db, JSON.stringify(viejaHuerfana));
    // La app elige el mismo plan vigente que miró la validación.
    expect((await leerRutinaVigente(db))?.plan.id).toBe("p-b");
  });

  it("TST-F4-082 con planes de `desde` distintos, la versión sin rutina se acepta en el plan viejo y se rechaza en el vigente", async () => {
    // El id del vigente es el menor: lo que decide es `desde`, no el id.
    const viejo = conPlanes([
      { id: "z-viejo", desde: D_VIEJO, huerfana: true },
      { id: "a-vigente", desde: D_NUEVO, huerfana: false },
    ]);
    expect(rechazoDe(viejo)).toBeNull();
    await importarTexto(db, JSON.stringify(viejo));
    expect((await leerRutinaVigente(db))?.plan.id).toBe("a-vigente");

    const vigente = conPlanes([
      { id: "z-viejo", desde: D_VIEJO, huerfana: false },
      { id: "a-vigente", desde: D_NUEVO, huerfana: true },
    ]);
    expect(rechazoDe(vigente)).toMatchObject(HUERFANA);
  });

  it("TST-F4-082 un plan que ya no rige y apunta a la versión de una rutina eliminada sale en el archivo y vuelve igual", async () => {
    await importarTexto(db, FIXTURE);
    const gen = await leerGeneracion(db);
    const noviembre = (d: number): number => new Date(2026, 10, d, 10).getTime();
    const dias = [
      { nombre: "A", ejercicios: [{ ejercicioId: "EJ-006", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 }] },
    ];
    for (const [id, cuando] of [
      ["vieja", noviembre(3)],
      ["nueva", noviembre(20)],
    ] as const)
      await guardarRutina(db, gen, {
        rutina: { id: `r-${id}`, nombre: id, origen: "propia" },
        versionId: `v-${id}`,
        planId: `p-${id}`,
        dias,
        diasSemana: diasPropuestos(dias.length),
        ahora: cuando,
      });
    // "vieja" rigió el lunes 9: su plan queda como historia y su versión, sin rutina.
    await eliminarRutina(db, gen, "r-vieja");
    expect(await db.rutinas.get("r-vieja")).toBeUndefined();
    expect((await db.plan.get("p-vieja"))?.versionRutinaId).toBe("v-vieja");
    expect((await leerRutinaVigente(db))?.plan.id).toBe("p-nueva");

    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    const [a, b] = [await foto(db), await foto(otra)];
    for (const tabla of ["rutinas", "versionesRutina", "plan", "sesiones", "series"])
      expect(b[tabla], tabla).toEqual(a[tabla]);
    expect((await leerRutinaVigente(otra))?.plan.id).toBe("p-nueva");
  });
});

describe("exportar el respaldo cuando la migración falló (REQ-F9-06)", () => {
  it("TST-F9-014 la base se abre sin versiones y se exportan los datos tal como estaban, con su esquema", async () => {
    await importarTexto(db, FIXTURE);
    const series = await db.series.count();
    db.close();
    const respaldo = await abrirDinamico(nombre);
    let texto = "";
    const estado = await exportarRespaldo(respaldo, AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    respaldo.close();
    expect(estado).toBe("hecha");
    const archivo = JSON.parse(texto) as ArchivoDatos;
    // La base ya está en el esquema actual (importar el fixture e1 lo migró): el respaldo sale con ese esquema.
    expect(archivo).toMatchObject({ formato: "argfit", esquema: ESQUEMA_ACTUAL });
    expect(archivo.datos.series).toHaveLength(series);
    // Lo exportado se puede volver a importar.
    expect(prepararImportacion(texto).datos.series).toHaveLength(series);
    db = await abrir(nombre);
    bases.push(db);
  });
});

describe("importar (DES-D2-04)", () => {
  it("TST-F9-003 exportar e importar da los mismos datos, y exportar de nuevo da el mismo contenido", async () => {
    await importarTexto(db, FIXTURE);
    let texto1 = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto1 = a.texto;
      return "hecha";
    });
    const otra = await otraBase();
    await importarTexto(otra, texto1);
    const [a, b] = [await foto(db), await foto(otra)];
    // La generación y la última exportación cambian por diseño (DES-D2-04); todo lo demás es idéntico.
    const sinMetaPropia = (f: Record<string, unknown[]>) =>
      (f.meta as { clave: string }[]).filter((x) => !["generacion", "ultimaExportacion"].includes(x.clave));
    for (const tabla of db.tables.map((t) => t.name).filter((n) => n !== "meta"))
      expect(b[tabla], tabla).toEqual(a[tabla]);
    expect(sinMetaPropia(b)).toEqual(sinMetaPropia(a));
    // Y los datos del archivo original quedaron tal cual en la base.
    const original = archivoFixture().datos;
    for (const tabla of ["sesiones", "series", "tests", "perfil", "bloqueos"]) {
      expect((a[tabla] as unknown[]).length, tabla).toBe(original[tabla]?.length);
    }
  });

  it("TST-F9-003 un respaldo hecho con el reloj adelantado se importa: los hechos se comparan con el maxAhora del propio archivo (D70)", async () => {
    const adelanto = 4 * 365 * 86_400_000; // el celular estuvo 4 años adelantado y se registró así
    const archivo = JSON.parse(FIXTURE) as ArchivoDatos;
    const series = archivo.datos.series as { confirmadaEn: number }[];
    const ultima = series.reduce((m, s) => Math.max(m, s.confirmadaEn), 0);
    const serieAdelantada = series.find((s) => s.confirmadaEn === ultima);
    if (serieAdelantada === undefined) throw new Error("el fixture no trae series");
    serieAdelantada.confirmadaEn = AHORA + adelanto;
    const meta = archivo.datos.meta as { clave: string; valor: unknown }[];
    const fila = meta.find((f) => f.clave === "maxAhora");
    if (fila === undefined) meta.push({ clave: "maxAhora", valor: AHORA + adelanto });
    else fila.valor = AHORA + adelanto;
    const preparada = prepararImportacion(JSON.stringify(archivo), { ahora: AHORA });
    expect(preparada.maxAhoraHechos).toBe(AHORA + adelanto);
    // Un hecho más de 1 día después del maxAhora del propio archivo sigue rechazado.
    serieAdelantada.confirmadaEn = AHORA + adelanto + 2 * 86_400_000;
    expect(() => prepararImportacion(JSON.stringify(archivo), { ahora: AHORA })).toThrowError(
      expect.objectContaining({ codigo: "ARGFIT-D2-FUTURO", tabla: "series", campo: "confirmadaEn" }),
    );
  });

  it("TST-F9-004 un respaldo con fechas a más de 10 años de la hora del dispositivo se rechaza aunque su maxAhora lo acompañe (D70)", () => {
    const diezAnios = 10 * 365 * 86_400_000;
    const armar = (adelanto: number) => {
      const archivo = JSON.parse(FIXTURE) as ArchivoDatos;
      const series = archivo.datos.series as { confirmadaEn: number }[];
      const serie = series[0];
      if (serie === undefined) throw new Error("el fixture no trae series");
      serie.confirmadaEn = AHORA + adelanto;
      const meta = (archivo.datos.meta as { clave: string; valor: unknown }[]).filter((f) => f.clave !== "maxAhora");
      meta.push({ clave: "maxAhora", valor: AHORA + adelanto });
      archivo.datos.meta = meta;
      return JSON.stringify(archivo);
    };
    // Justo en el techo todavía entra; dos días más allá, no.
    expect(prepararImportacion(armar(diezAnios), { ahora: AHORA }).maxAhoraHechos).toBe(AHORA + diezAnios);
    expect(() => prepararImportacion(armar(diezAnios + 2 * 86_400_000), { ahora: AHORA })).toThrowError(
      expect.objectContaining({ codigo: "ARGFIT-D2-FUTURO", tabla: "series", campo: "confirmadaEn" }),
    );
  });

  it.each([
    ["un texto", "2099-01-01"],
    ["un decimal", 4_070_908_800_000.5],
    ["un negativo que no es entero seguro", -1e300],
    ["un número enorme", 1e300],
    ["nada", null],
  ])(
    "TST-F9-004 un maxAhora del archivo que es %s no cuenta: un hecho futuro se rechaza contra la hora del dispositivo",
    (_, valor) => {
      const archivo = JSON.parse(FIXTURE) as ArchivoDatos;
      const series = archivo.datos.series as { confirmadaEn: number }[];
      const serie = series[0];
      if (serie === undefined) throw new Error("el fixture no trae series");
      serie.confirmadaEn = AHORA + 3 * 86_400_000;
      const meta = (archivo.datos.meta as { clave: string; valor: unknown }[]).filter((f) => f.clave !== "maxAhora");
      if (valor !== null) meta.push({ clave: "maxAhora", valor });
      archivo.datos.meta = meta;
      expect(() => prepararImportacion(JSON.stringify(archivo), { ahora: AHORA })).toThrowError(
        expect.objectContaining({ codigo: "ARGFIT-D2-FUTURO", tabla: "series", campo: "confirmadaEn" }),
      );
    },
  );

  it("TST-F9-003 la importación fija generación, maxAhora y última exportación, y conserva la persistencia del dispositivo", async () => {
    await db.meta.bulkPut([
      { clave: "persistencia", valor: { concedida: true, avisoVisto: true } },
      { clave: "maxAhora", valor: 9_999_999_999_999 },
    ]);
    await importarTexto(db, FIXTURE);
    const meta = Object.fromEntries((await db.meta.toArray()).map((f) => [f.clave, f.valor]));
    expect(meta.generacion).toBe(Math.max(0, 3) + 1); // la del archivo es 3 y la local 0
    expect(meta.maxAhora).toBe(9_999_999_999_999); // máx(actual, archivo): atrasar nunca baja
    expect(meta.ultimaExportacion).toBe(AHORA);
    expect(meta.esquema).toBe(ESQUEMA_ACTUAL);
    expect(meta.persistencia).toEqual({ concedida: true, avisoVisto: true });
    expect(await leerMaxAhora(db)).toBe(9_999_999_999_999);
  });

  /** El archivo del fixture con una fila de `meta` cambiada (o agregada). */
  const conMeta = (clave: string, valor: unknown): ArchivoDatos => {
    const a = clonar();
    const filas = a.datos.meta as { clave: string; valor: unknown }[];
    const fila = filas.find((f) => f.clave === clave);
    if (fila === undefined) filas.push({ clave, valor });
    else fila.valor = valor;
    return a;
  };
  const metaDe = async (base: ArgFitDb) =>
    Object.fromEntries((await base.meta.toArray()).map((f) => [f.clave, f.valor]));

  it("TST-F9-003 un maxAhora enorme del archivo no se usa: maxAhora sale de los hechos importados", async () => {
    await importarTexto(db, JSON.stringify(conMeta("maxAhora", 9_999_999_999_999)));
    const meta = await metaDe(db);
    const hechos = prepararImportacion(FIXTURE, { ahora: AHORA }).maxAhoraHechos;
    expect(meta.maxAhora).toBe(hechos);
    expect(hechos).toBeLessThan(AHORA + 86_400_000);
  });

  it("TST-F9-003 una generación absurda del archivo se ignora y la nueva es la local más uno", async () => {
    for (const absurda of [Number.MAX_SAFE_INTEGER, 2_000_000, -4, 1.5, "7"]) {
      const base = await otraBase();
      await importarTexto(base, JSON.stringify(conMeta("generacion", absurda)));
      expect((await metaDe(base)).generacion).toBe(1); // la local era 0
    }
  });

  it("TST-F9-003 la generación nueva supera la local y la del archivo cuando esta es razonable", async () => {
    await db.meta.put({ clave: "generacion", valor: 10 });
    await importarTexto(db, JSON.stringify(conMeta("generacion", 3)));
    expect((await metaDe(db)).generacion).toBe(11);
    await importarTexto(db, JSON.stringify(conMeta("generacion", 500)));
    expect((await metaDe(db)).generacion).toBe(501);
  });

  it("TST-F9-004 un archivo de más de 10 MB se rechaza por tamaño antes de leerlo y no cambia nada", async () => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    const grande = " ".repeat(LIMITE_ARCHIVO_BYTES + 1);
    expect(() => prepararImportacion(grande, { ahora: AHORA })).toThrowError("ARGFIT-D2-TAMANO");
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F9-004 los puntajes medidos del archivo no se importan: se recalculan desde los hechos", async () => {
    const archivo = clonar();
    const original = await (async () => {
      const base = await otraBase();
      await importarTexto(base, FIXTURE);
      return (await base.puntajesMedidos.toArray()) as unknown[];
    })();
    (archivo.datos.puntajesMedidos as { puntaje: number }[]).forEach((f) => {
      f.puntaje = 100;
    });
    (archivo.datos.puntajesMedidos as unknown[]).push({ ...(original[0] as object), id: "bogus", puntaje: 100 });
    await importarTexto(db, JSON.stringify(archivo));
    const filas = (await db.puntajesMedidos.toArray()) as { id: string }[];
    expect(filas.some((f) => f.id === "bogus")).toBe(false);
    expect(filas).toEqual(original);
  });

  it("TST-F9-004 un archivo cortado a la mitad se rechaza como incompleto y los datos actuales no cambian", async () => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    const mitad = FIXTURE.slice(0, Math.floor(FIXTURE.length / 2));
    expect(() => prepararImportacion(mitad)).toThrow(ErrorImportacion);
    expect(() => prepararImportacion(mitad)).toThrowError("ARGFIT-D2-ARCHIVO");
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F9-005 un archivo de una versión de esquema más nueva se rechaza y no cambia nada", async () => {
    const nuevo = { ...clonar(), esquema: ESQUEMA_ACTUAL + 1 };
    const error = (() => {
      try {
        prepararImportacion(JSON.stringify(nuevo));
      } catch (e) {
        return e;
      }
    })();
    expect(error).toMatchObject({ codigo: "ARGFIT-D2-ESQUEMA-NUEVO" });
    expect((await db.sesiones.count()) + (await db.series.count())).toBe(0);
  });

  /** La primera fila de una tabla del fixture, para romperle un campo. */
  const primera = (a: ArchivoDatos, tabla: string): Record<string, unknown> => {
    const fila = a.datos[tabla]?.[0];
    if (typeof fila !== "object" || fila === null) throw new Error(`el fixture no trae filas de ${tabla}`);
    return fila as Record<string, unknown>;
  };
  const poner = (tabla: string, campo: string, valor: unknown) => (a: ArchivoDatos) => {
    primera(a, tabla)[campo] = valor;
  };
  const invalidos: [string, (a: ArchivoDatos) => void, Partial<ErrorImportacion>][] = [
    [
      "otro formato",
      (a) => {
        (a as { formato: string }).formato = "otra-app";
      },
      { codigo: "ARGFIT-D2-ARCHIVO" },
    ],
    [
      "sin una tabla",
      (a) => {
        delete a.datos.series;
      },
      { codigo: "ARGFIT-D2-ARCHIVO", tabla: "series" },
    ],
    [
      "una tabla que no existe",
      (a) => {
        a.datos.inventada = [];
      },
      // El nombre de la tabla es texto del archivo: el error no lo lleva (TASK-D2-08).
      { codigo: "ARGFIT-D2-FORMA", tabla: "tabla desconocida" },
    ],
    [
      "un id repetido",
      (a) => {
        a.datos.sesiones?.push(structuredClone(primera(a, "sesiones")));
      },
      { codigo: "ARGFIT-D2-DUPLICADO", tabla: "sesiones" },
    ],
    [
      "una serie sin sesión",
      poner("series", "sesionId", "no-existe"),
      { codigo: "ARGFIT-D2-REFERENCIA", tabla: "series", campo: "sesionId" },
    ],
    [
      "un plan que apunta a una versión de rutina que no existe",
      poner("plan", "versionRutinaId", "no-existe"),
      { codigo: "ARGFIT-D2-REFERENCIA", tabla: "plan", campo: "versionRutinaId" },
    ],
    [
      // La primera versión del fixture es la del plan vigente: sin su rutina, la app quedaría sin plan.
      "la versión del plan vigente sin su rutina",
      poner("versionesRutina", "rutinaId", "no-existe"),
      { codigo: "ARGFIT-D2-REFERENCIA", tabla: "versionesRutina", campo: "rutinaId" },
    ],
    [
      "dos sesiones en curso",
      (a) => {
        for (const s of (a.datos.sesiones ?? []).slice(0, 2)) (s as { estado: string }).estado = "en curso";
      },
      { codigo: "ARGFIT-D2-EN-CURSO", tabla: "sesiones" },
    ],
    ["reps en cero", poner("series", "reps", 0), { codigo: "ARGFIT-D2-RANGO", tabla: "series", campo: "reps" }],
    ["carga de 600 kg", poner("series", "carga", 60_000), { codigo: "ARGFIT-D2-RANGO", campo: "carga" }],
    ["dolor de 11", poner("series", "dolor", 11), { codigo: "ARGFIT-D2-RANGO", campo: "dolor" }],
    [
      "reps escritas como texto",
      poner("series", "reps", "8"),
      { codigo: "ARGFIT-D2-FORMA", tabla: "series", campo: "reps" },
    ],
    [
      "peso corporal de 29 kg",
      poner("tests", "pesoCorporal", 29),
      { codigo: "ARGFIT-D2-RANGO", tabla: "tests", campo: "pesoCorporal" },
    ],
    ["edad de 17", poner("perfil", "edad", 17), { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "edad" }],
    [
      "paso del equipo de 10 centésimas",
      poner("ajustesEjercicio", "paso", 10),
      { codigo: "ARGFIT-D2-RANGO", tabla: "ajustesEjercicio", campo: "paso" },
    ],
    [
      "paso de un ejercicio propio de 10 centésimas",
      poner("ejerciciosPropios", "paso", 10),
      { codigo: "ARGFIT-D2-RANGO", tabla: "ejerciciosPropios", campo: "paso" },
    ],
    [
      "paso de un ejercicio propio de 6 kg",
      poner("ejerciciosPropios", "paso", 600),
      { codigo: "ARGFIT-D2-RANGO", tabla: "ejerciciosPropios", campo: "paso" },
    ],
    [
      "8 días por semana",
      poner("perfil", "diasPorSemana", 8),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "diasPorSemana" },
    ],
    [
      "días por semana con decimales",
      poner("perfil", "diasPorSemana", 2.5),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "diasPorSemana" },
    ],
    [
      "el nivel de experiencia con mayúscula",
      poner("perfil", "experiencia", "Principiante"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "experiencia" },
    ],
    [
      "un nivel de experiencia que la app no conoce",
      poner("perfil", "experiencia", "experto"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "experiencia" },
    ],
    [
      "el nivel de experiencia con un espacio",
      poner("perfil", "experiencia", "intermedio "),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "experiencia" },
    ],
    [
      "una zona sensible con mayúscula",
      poner("perfil", "zonasSensibles", ["Rodilla"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "zonasSensibles" },
    ],
    [
      "una zona sensible que la app no conoce",
      poner("perfil", "zonasSensibles", ["lumbar", "espalda"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "zonasSensibles" },
    ],
    [
      "un ejercicio propio con una zona de carga alta con mayúscula",
      poner("ejerciciosPropios", "zonasCargaAlta", ["Rodilla"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "ejerciciosPropios", campo: "zonasCargaAlta" },
    ],
    [
      "un ejercicio propio con una zona de carga alta que la app no conoce",
      poner("ejerciciosPropios", "zonasCargaAlta", ["hombro", "espalda"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "ejerciciosPropios", campo: "zonasCargaAlta" },
    ],
    [
      "un ejercicio propio con 'ninguna' mezclada con una zona de carga alta",
      poner("ejerciciosPropios", "zonasCargaAlta", ["ninguna", "rodilla"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "ejerciciosPropios", campo: "zonasCargaAlta" },
    ],
    [
      "un ejercicio propio sin responder las zonas de carga alta",
      poner("ejerciciosPropios", "zonasCargaAlta", []),
      { codigo: "ARGFIT-D2-RANGO", tabla: "ejerciciosPropios", campo: "zonasCargaAlta" },
    ],
    [
      "el segundo ejercicio propio con una zona de carga alta mal escrita",
      (a) => {
        (a.datos.ejerciciosPropios?.[1] as Record<string, unknown>).zonasCargaAlta = ["lumbar "];
      },
      {
        codigo: "ARGFIT-D2-RANGO",
        tabla: "ejerciciosPropios",
        id: "0121025a-b1ed-40be-a58f-d769de2a5dac",
        campo: "zonasCargaAlta",
      },
    ],
    [
      "una serie con una zona de dolor con mayúscula",
      poner("series", "zonaDolor", "Lumbar"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "series", campo: "zonaDolor" },
    ],
    [
      "una serie con una zona de dolor que la app no conoce",
      poner("series", "zonaDolor", "espalda"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "series", campo: "zonaDolor" },
    ],
    [
      "una serie con la zona de dolor vacía",
      poner("series", "zonaDolor", ""),
      { codigo: "ARGFIT-D2-RANGO", tabla: "series", campo: "zonaDolor" },
    ],
    [
      "una sesión con una zona del chequeo que la app no conoce",
      poner("sesiones", "chequeoZonas", ["espalda:3"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "chequeoZonas" },
    ],
    [
      "una sesión con un dolor del chequeo fuera de la escala",
      poner("sesiones", "chequeoZonas", ["lumbar:11"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "chequeoZonas" },
    ],
    [
      "una sesión con un dolor del chequeo que no es un número",
      poner("sesiones", "chequeoZonas", ["lumbar:mucho"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "chequeoZonas" },
    ],
    [
      "una sesión con un chequeo sin dolor",
      poner("sesiones", "chequeoZonas", ["lumbar"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "chequeoZonas" },
    ],
    [
      "una sesión con un chequeo con el dolor vacío",
      poner("sesiones", "chequeoZonas", ["lumbar:"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "chequeoZonas" },
    ],
    [
      "una sesión con la misma zona dos veces en el chequeo",
      poner("sesiones", "chequeoZonas", ["lumbar:2", "lumbar:5"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "chequeoZonas" },
    ],
    [
      "una confirmación con una zona que la app no conoce",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "mantener", zona: "espalda" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación con la zona vacía",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "mantener", zona: "" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación que no es de calentamiento con varias zonas",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "mantener", zona: "lumbar|rodilla" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación que no es de calentamiento con una zona de movilidad",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "sacar-zona", zona: "hombros" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación de calentamiento con una zona sensible en vez de una de movilidad",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "calentamiento-aceptado", zona: "hombros|lumbar" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación de calentamiento con una zona mal escrita",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "calentamiento-rechazado", zona: "hombros|Toracica" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación de calentamiento con la zona repetida",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "calentamiento-aceptado", zona: "cadera|cadera" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación de calentamiento sin zonas",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "calentamiento-aceptado", zona: null });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "una confirmación de calentamiento con la zona vacía",
      (a) => {
        Object.assign(primera(a, "confirmaciones"), { tipo: "calentamiento-rechazado", zona: "" });
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "confirmaciones", campo: "zona" },
    ],
    [
      "'ninguna' mezclada con una zona sensible",
      poner("perfil", "zonasSensibles", ["ninguna", "rodilla"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "zonasSensibles" },
    ],
    [
      "un lugar que la app no conoce",
      poner("perfil", "lugar", "Gimnasio"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "lugar" },
    ],
    [
      "un objetivo que la app no conoce",
      poner("perfil", "objetivo", "definición"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "objetivo" },
    ],
    [
      "un sexo que la app no conoce",
      poner("perfil", "sexo", "Hombre"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "sexo" },
    ],
    [
      "un equipo que la app no conoce",
      poner("perfil", "equipo", ["mancuernas", "kettlebell"]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "equipo" },
    ],
    [
      "minutos por sesión negativos",
      poner("perfil", "minutosPorSesion", -1),
      { codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "minutosPorSesion" },
    ],
    [
      "días de movilidad repetidos",
      poner("plan", "diasMovilidad", [2, 2]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "plan", campo: "diasMovilidad" },
    ],
    [
      "un día de movilidad fuera de la semana",
      poner("plan", "diasMovilidad", [3, 9]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "plan", campo: "diasMovilidad" },
    ],
    [
      "un día del plan fuera de la semana",
      poner("plan", "diasSemana", [1, 9]),
      { codigo: "ARGFIT-D2-RANGO", tabla: "plan", campo: "diasSemana" },
    ],
    [
      "una rutina con 0 series",
      (a) => {
        const v = primera(a, "versionesRutina") as { dias: { ejercicios: { series: number }[] }[] };
        (v.dias[0]?.ejercicios[0] as { series: number }).series = 0;
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "versionesRutina", campo: "ejercicios" },
    ],
    [
      "una rutina con repsMin mayor que repsMax",
      (a) => {
        const v = primera(a, "versionesRutina") as { dias: { ejercicios: { repsMin: number; repsMax: number }[] }[] };
        const e = v.dias[0]?.ejercicios[0] as { repsMin: number; repsMax: number };
        [e.repsMin, e.repsMax] = [12, 6];
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "versionesRutina", campo: "ejercicios" },
    ],
    [
      "una foto de plan con 1000 repeticiones",
      (a) => {
        const s = (a.datos.sesiones as { fotoPlan: { repsMax: number }[] }[]).find((x) => x.fotoPlan.length > 0);
        if (s?.fotoPlan[0] === undefined) throw new Error("el fixture trae fotos de plan");
        s.fotoPlan[0].repsMax = 1000;
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "fotoPlan" },
    ],
    [
      "un día lógico de sesión inexistente",
      poner("sesiones", "diaLogico", "2026-02-31"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "sesiones", campo: "diaLogico" },
    ],
    [
      "un día lógico de misión inexistente",
      poner("misiones", "diaLogico", "2026-13-01"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "misiones", campo: "diaLogico" },
    ],
    [
      "una misión que no está en el catálogo",
      poner("misiones", "misionId", "M99"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "misiones", campo: "misionId" },
    ],
    [
      "un id de misión que no es día:misión",
      poner("misiones", "id", "cualquiera"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "misiones", campo: "id" },
    ],
    [
      "una misión con un id heredado de Object (constructor)",
      (a) => {
        const m = primera(a, "misiones");
        m.misionId = "constructor";
        m.id = `${String(m.diaLogico)}:constructor`;
      },
      { codigo: "ARGFIT-D2-RANGO", tabla: "misiones", campo: "misionId" },
    ],
    [
      "las claves de la vuelta a la calma escritas como número",
      poner("misionesDia", "claves", { cal: [], cierre: [], calma: 5 }),
      { codigo: "ARGFIT-D2-FORMA", tabla: "misionesDia", campo: "claves" },
    ],
    [
      "claves por sesión con una lista que no es de textos",
      poner("misionesDia", "clavesPorSesion", { "ses-1": { cal: ["cal:EJ-1"], cierre: [], calma: [3] } }),
      { codigo: "ARGFIT-D2-FORMA", tabla: "misionesDia", campo: "clavesPorSesion" },
    ],
    [
      "claves por sesión que no son un objeto",
      poner("misionesDia", "clavesPorSesion", ["cal:EJ-1"]),
      { codigo: "ARGFIT-D2-FORMA", tabla: "misionesDia", campo: "clavesPorSesion" },
    ],
    [
      "claves por sesión sin las claves del cierre",
      poner("misionesDia", "clavesPorSesion", { "ses-1": { cal: [], calma: [] } }),
      { codigo: "ARGFIT-D2-FORMA", tabla: "misionesDia", campo: "clavesPorSesion" },
    ],
    [
      "un día lógico de misiones del día mal escrito",
      poner("misionesDia", "diaLogico", "ayer"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "misionesDia", campo: "diaLogico" },
    ],
    [
      "una pausa que termina antes de empezar",
      poner("pausas", "semanaHasta", "2000-01-03"),
      { codigo: "ARGFIT-D2-RANGO", tabla: "pausas", campo: "semanaHasta" },
    ],
    [
      "la fecha de un test negativa",
      poner("tests", "fecha", -5),
      { codigo: "ARGFIT-D2-RANGO", tabla: "tests", campo: "fecha" },
    ],
    [
      "una serie confirmada 2 días en el futuro",
      poner("series", "confirmadaEn", AHORA + 2 * 86_400_000),
      { codigo: "ARGFIT-D2-FUTURO", tabla: "series", campo: "confirmadaEn" },
    ],
    [
      "un test fechado en el futuro",
      poner("tests", "fecha", AHORA + 3 * 86_400_000),
      { codigo: "ARGFIT-D2-FUTURO", tabla: "tests", campo: "fecha" },
    ],
    [
      "una misión cumplida en el futuro",
      poner("misiones", "hechaEn", AHORA + 30 * 86_400_000),
      { codigo: "ARGFIT-D2-FUTURO", tabla: "misiones", campo: "hechaEn" },
    ],
  ];
  it.each(["principiante", "intermedio", "avanzado", ""])(
    "TST-F9-003 acepta el nivel de experiencia que la app puede escribir: '%s' (vacío es un perfil a medio armar)",
    async (experiencia) => {
      const archivo = clonar();
      poner("perfil", "experiencia", experiencia)(archivo);
      await importarTexto(db, JSON.stringify(archivo));
      expect((await db.perfil.get("yo"))?.experiencia).toBe(experiencia);
    },
  );

  const perfilesValidos: [string, Record<string, unknown>][] = [
    ["un perfil a medio armar", { objetivo: "", lugar: "", equipo: [], zonasSensibles: [], sexo: "" }],
    ["sin zonas sensibles", { zonasSensibles: ["ninguna"] }],
    ["todas las zonas sensibles", { zonasSensibles: [...ZONAS_CARGA] }],
    ["en casa con todo el equipo", { lugar: "casa", equipo: [...EQUIPOS_EN_CASA] }],
    ["en el gimnasio", { lugar: "gimnasio", equipo: [] }],
    ...OBJETIVOS.map((objetivo): [string, Record<string, unknown>] => [`objetivo ${objetivo}`, { objetivo }]),
    ...SEXOS.map((sexo): [string, Record<string, unknown>] => [`sexo ${sexo}`, { sexo }]),
  ];
  it("TST-F9-003 acepta las claves de la vuelta a la calma y las claves por sesión de la fila del día (DES-F8-03)", async () => {
    const archivo = clonar();
    const fila = primera(archivo, "misionesDia");
    const claves = { cal: ["cal:EJ-1"], cierre: ["cierre:EJ-2"], calma: ["calma:EJ-3"] };
    fila.claves = claves;
    fila.clavesPorSesion = { "ses-1": claves, "ses-2": { cal: [], cierre: [], calma: [] } };
    await importarTexto(db, JSON.stringify(archivo));
    const guardada = await db.misionesDia.get(String(fila.diaLogico));
    expect(guardada?.claves).toEqual(claves);
    expect(guardada?.clavesPorSesion).toEqual(fila.clavesPorSesion);
  });

  it("TST-F9-003 acepta un perfil terminado: todas las preguntas respondidas y cada una con su valor", async () => {
    const archivo = clonar();
    const respondidas = ["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado", "zonas", "sexo", "unidades"];
    // Con perfil, el aviso ya se aceptó (`aceptarAviso` va antes): un inicio sin aviso no lo escribe la app (TASK-D2-08).
    const aviso = { version: "1", fecha: AHORA - 86_400_000 };
    (archivo.datos.meta as unknown[]).push({ clave: "inicio", valor: { aviso, respondidas } });
    primera(archivo, "perfil").sexo = ""; // "sexo" respondida sin valor es válido: la pregunta se puede saltear
    await importarTexto(db, JSON.stringify(archivo));
    // El archivo es del esquema 1: la migración 2 marca "horario" porque ya respondió los días (DES-D2-08).
    expect((await db.meta.get("inicio"))?.valor).toMatchObject({ respondidas: [...respondidas, "horario"] });
  });

  it.each([
    null,
    "x",
    3,
    [],
    { respondidas: null },
    { aviso: null, respondidas: [] },
    { respondidas: ["otra", 1, null] },
  ])(
    "TST-F9-003 sin perfil y con un `meta.inicio` sin preguntas respondidas (%j) el archivo se acepta",
    async (valor) => {
      const archivo = clonar();
      (archivo.datos.meta as unknown[]).push({ clave: "inicio", valor });
      archivo.datos.perfil = [];
      await importarTexto(db, JSON.stringify(archivo));
      expect(await db.perfil.count()).toBe(0);
    },
  );

  it("TST-F9-003 un `meta.inicio` con otra forma no rompe la importación: sin lista de respondidas no hay cruce", async () => {
    const archivo = clonar();
    (archivo.datos.meta as unknown[]).push({ clave: "inicio", valor: { respondidas: "experiencia" } });
    primera(archivo, "perfil").experiencia = "";
    await importarTexto(db, JSON.stringify(archivo));
    expect((await db.perfil.get("yo"))?.experiencia).toBe("");
  });

  it.each(perfilesValidos)("TST-F9-003 acepta el perfil que la app puede escribir: %s", async (_titulo, campos) => {
    const archivo = clonarActual();
    Object.assign(primera(archivo, "perfil"), campos);
    await importarTexto(db, JSON.stringify(archivo));
    expect(await db.perfil.get("yo")).toMatchObject(campos);
  });

  it.each([
    ["una zona de dolor de la biblioteca", "series", "zonaDolor", "rodilla"],
    ["'otra' como zona de dolor", "series", "zonaDolor", "otra"],
    ["una serie sin zona de dolor", "series", "zonaDolor", null],
    ["un chequeo con dos zonas y los extremos de la escala", "sesiones", "chequeoZonas", ["lumbar:0", "hombro:10"]],
    ["un chequeo vacío", "sesiones", "chequeoZonas", []],
  ])("TST-F9-003 acepta las zonas de dolor que la app puede escribir: %s", async (_titulo, tabla, campo, valor) => {
    const archivo = clonar();
    primera(archivo, tabla)[campo] = valor;
    await importarTexto(db, JSON.stringify(archivo));
    const filas = await db.table(tabla).toArray();
    expect(filas.some((f) => JSON.stringify(f[campo]) === JSON.stringify(valor))).toBe(true);
  });

  it("TST-F6-176 un respaldo con dolor en el pecho entra completo y ese dolor no cuenta como el de una zona de la ficha", async () => {
    const archivo = clonar();
    Object.assign(primera(archivo, "series"), { zonaDolor: ZONA_PECHO, dolor: 6 });
    await importarTexto(db, JSON.stringify(archivo));
    const series = await db.series.toArray();
    const suya = series.filter((s) => s.zonaDolor === ZONA_PECHO);
    expect(suya).toHaveLength(1);
    expect(zonasDolorNoDeclaradas(suya, [])).toEqual([]);
  });

  it.each([
    ["mantener un ejercicio, con la zona sensible", "mantener", "lumbar"],
    ["sacar una zona sensible", "sacar-zona", "codo y muñeca"],
    ["pasar el tope, sin zona", "sobre-tope", null],
    ["un calentamiento aceptado, con dos zonas de movilidad", "calentamiento-aceptado", "hombros|toracica"],
    ["un calentamiento rechazado, con dos zonas de movilidad", "calentamiento-rechazado", "isquiotibiales|tobillos"],
    ["un calentamiento con una zona que está en las dos listas", "calentamiento-aceptado", "cadera|hombros"],
  ])("TST-F9-003 acepta la confirmación que la app puede escribir: %s", async (_titulo, tipo, zona) => {
    const archivo = clonar();
    const fila = primera(archivo, "confirmaciones");
    Object.assign(fila, { tipo, zona });
    await importarTexto(db, JSON.stringify(archivo));
    expect(await db.confirmaciones.get(fila.id as string)).toMatchObject({ tipo, zona });
  });

  it("TST-F9-003 un respaldo con el calentamiento aceptado y otro rechazado por la app se vuelve a importar", async () => {
    await importarTexto(db, JSON.stringify(clonar()));
    const generacion = await leerGeneracion(db);
    await aceptarCalentamiento(db, generacion, ["hombros", "toracica"], AHORA - 2);
    const propuesta = {
      id: "calentamiento:cadera|tobillos",
      tipo: "calentamiento" as const,
      a: ["cadera", "tobillos"],
    };
    await rechazarPropuesta(db, generacion, propuesta, [], AHORA - 1);
    let texto = "";
    await exportarDatos(db, generacion, AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    await importarTexto(db, texto);
    const zonas = (await db.confirmaciones.toArray())
      .filter((c) => c.tipo.startsWith("calentamiento-"))
      .map((c) => c.zona);
    expect(zonas.sort()).toEqual(["cadera|tobillos", "hombros|toracica"]);
  });

  const conDescanso = (valor: unknown) => {
    const archivo = clonar();
    const meta = archivo.datos.meta as { clave: string; valor: unknown }[];
    archivo.datos.meta = [...meta.filter((f) => f.clave !== "chequeoDescanso"), { clave: "chequeoDescanso", valor }];
    return JSON.stringify(archivo);
  };

  it.each([
    ["una zona que la app no conoce", { diaLogico: "2026-12-01", chequeo: { espalda: 3 } }, "chequeo"],
    ["una zona con mayúscula", { diaLogico: "2026-12-01", chequeo: { Lumbar: 3 } }, "chequeo"],
    ["un dolor fuera de la escala", { diaLogico: "2026-12-01", chequeo: { lumbar: 99 } }, "chequeo"],
    ["un dolor negativo", { diaLogico: "2026-12-01", chequeo: { lumbar: -1 } }, "chequeo"],
    ["un dolor con decimales", { diaLogico: "2026-12-01", chequeo: { lumbar: 3.5 } }, "chequeo"],
    ["un dolor escrito como texto", { diaLogico: "2026-12-01", chequeo: { lumbar: "8" } }, "chequeo"],
    ["un chequeo que es una lista", { diaLogico: "2026-12-01", chequeo: ["lumbar:3"] }, "chequeo"],
    ["un chequeo que falta", { diaLogico: "2026-12-01" }, "chequeo"],
    ["un día que no es un día", { diaLogico: "ayer", chequeo: { lumbar: 3 } }, "diaLogico"],
    ["un día que falta", { chequeo: { lumbar: 3 } }, "diaLogico"],
    ["un valor que no es un objeto", "lumbar:3", "chequeo"],
    ["un valor nulo", null, "chequeo"],
  ])(
    "TST-F9-004 rechaza el archivo entero si el chequeo del día de descanso trae %s (D96)",
    async (_t, valor, campo) => {
      const antes = await db.series.count();
      await expect(importarTexto(db, conDescanso(valor))).rejects.toMatchObject({
        codigo: "ARGFIT-D2-RANGO",
        tabla: "meta",
        id: "chequeoDescanso",
        campo,
      });
      expect(await db.series.count()).toBe(antes);
    },
  );

  it.each([
    ["dos zonas con los extremos de la escala", { diaLogico: "2026-12-01", chequeo: { lumbar: 0, hombro: 10 } }],
    ["ninguna zona", { diaLogico: "2026-12-01", chequeo: {} }],
  ])("TST-F9-003 acepta el chequeo del día de descanso que la app puede escribir: %s", async (_t, valor) => {
    await importarTexto(db, conDescanso(valor));
    expect((await db.meta.get("chequeoDescanso"))?.valor).toEqual(valor);
  });

  it("TST-F9-003 un respaldo con el chequeo de un día de descanso guardado por la app se vuelve a importar", async () => {
    await importarTexto(db, JSON.stringify(clonar()));
    const generacion = await leerGeneracion(db);
    await guardarChequeoDescanso(db, generacion, { lumbar: 4, codo: 0, muñeca: 0 }, AHORA);
    let texto = "";
    await exportarDatos(db, generacion, AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    await importarTexto(db, texto);
    expect((await db.meta.get("chequeoDescanso"))?.valor).toMatchObject({ chequeo: { lumbar: 4, codo: 0, muñeca: 0 } });
  });

  const conDescargas = (valor: unknown) => {
    const archivo = clonar();
    const meta = archivo.datos.meta as { clave: string; valor: unknown }[];
    archivo.datos.meta = [...meta.filter((f) => f.clave !== "descargas"), { clave: "descargas", valor }];
    return JSON.stringify(archivo);
  };

  it.each([
    ["un día que no es lunes", ["2026-12-01"]],
    ["un texto que no es un día", ["la semana pasada"]],
    ["un lunes repetido", ["2026-11-30", "2026-11-30"]],
    ["un número", [20261130]],
    ["un valor que no es una lista", "2026-11-30"],
    ["un valor nulo", null],
  ])("TST-F6-063 rechaza el archivo entero si las semanas de descarga traen %s", async (_t, valor) => {
    const antes = await db.series.count();
    await expect(importarTexto(db, conDescargas(valor))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-RANGO",
      tabla: "meta",
      id: "descargas",
      campo: "valor",
    });
    expect(await db.series.count()).toBe(antes);
  });

  it.each([
    ["la semana que viene", "2026-12-07"],
    ["dentro de un mes", "2027-01-04"],
  ])("TST-F6-063 una semana de descarga futura (%s) se descarta y el archivo entra igual", async (_t, lunes) => {
    // Con el reloj adelantado, empezar la descarga guarda un lunes futuro sin dejar un hecho: el respaldo se importa (D93).
    await importarTexto(db, conDescargas(["2026-11-23", "2026-11-30", lunes]));
    expect(await leerDescargas(db)).toEqual(["2026-11-23", "2026-11-30"]);
    expect(await db.series.count()).toBeGreaterThan(0);
  });

  it("TST-F6-063 importado un domingo, el lunes siguiente ya es futuro: se descarta (sin el margen de 1 día)", async () => {
    const domingo = new Date(2026, 11, 6, 23, 0).getTime();
    await importarTexto(db, conDescargas(["2026-11-30", "2026-12-07"]), domingo);
    expect(await leerDescargas(db)).toEqual(["2026-11-30"]);
    // Al día siguiente, después del lunes 04:00, esa semana ya es la actual y entra.
    await importarTexto(db, conDescargas(["2026-11-30", "2026-12-07"]), new Date(2026, 11, 7, 9, 0).getTime());
    expect(await leerDescargas(db)).toEqual(["2026-11-30", "2026-12-07"]);
  });

  it("TST-F6-063 con un lunes futuro, un lunes mal formado o repetido sigue rechazando el archivo entero", async () => {
    for (const valor of [
      ["2026-12-07", "2026-12-08"],
      ["2026-12-07", "2026-12-07"],
    ]) {
      await expect(importarTexto(db, conDescargas(valor))).rejects.toMatchObject({
        codigo: "ARGFIT-D2-RANGO",
        tabla: "meta",
        id: "descargas",
      });
    }
  });

  it.each([
    ["movilidad", "movilidad"],
    ["postura", "postura"],
  ])("TST-F6-063 rechaza el archivo entero si una sesión de %s trae la marca de descarga", async (_t, tipo) => {
    const archivo = clonar();
    const sesion = primera(archivo, "sesiones");
    sesion.tipo = tipo;
    sesion.descarga = true;
    const antes = await db.series.count();
    await expect(importarTexto(db, JSON.stringify(archivo))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-RANGO",
      tabla: "sesiones",
      id: sesion.id,
      campo: "descarga",
    });
    expect(await db.series.count()).toBe(antes);
  });

  it.each([
    ["un texto", "sí"],
    ["un número", 1],
    ["un valor nulo", null],
  ])("TST-F6-063 rechaza el archivo entero si una sesión trae la marca de descarga con %s", async (_t, valor) => {
    const archivo = clonar();
    primera(archivo, "sesiones").descarga = valor;
    const antes = await db.series.count();
    await expect(importarTexto(db, JSON.stringify(archivo))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-FORMA",
      tabla: "sesiones",
      campo: "descarga",
    });
    expect(await db.series.count()).toBe(antes);
  });

  it("TST-F6-118 el objetivo guardado de una alternativa por segundos se importa; con datos fuera de rango o repetido, no", async () => {
    const archivo = clonar();
    const sesion = primera(archivo, "sesiones");
    sesion.objetivosAlternativa = [{ ejercicioId: "P-lateral", repsMin: 20, repsMax: 30 }];
    await importarTexto(db, JSON.stringify(archivo));
    expect((await db.sesiones.get(String(sesion.id)))?.objetivosAlternativa).toEqual([
      { ejercicioId: "P-lateral", repsMin: 20, repsMax: 30 },
    ]);
    const malos: [unknown, string][] = [
      [[{ ejercicioId: "P-lateral", repsMin: 40, repsMax: 30 }], "ARGFIT-D2-RANGO"],
      [[{ ejercicioId: "P-lateral", repsMin: 0, repsMax: 30 }], "ARGFIT-D2-RANGO"],
      [[{ ejercicioId: "P-lateral", repsMin: 20, repsMax: 601 }], "ARGFIT-D2-RANGO"],
      [
        [
          { ejercicioId: "P-lateral", repsMin: 20, repsMax: 30 },
          { ejercicioId: "P-lateral", repsMin: 20, repsMax: 25 },
        ],
        "ARGFIT-D2-RANGO",
      ],
      [[{ ejercicioId: "P-lateral", repsMin: 20, repsMax: 30.5 }], "ARGFIT-D2-FORMA"],
      [{ ejercicioId: "P-lateral" }, "ARGFIT-D2-FORMA"],
    ];
    for (const [valor, codigo] of malos) {
      const otro = clonar();
      primera(otro, "sesiones").objetivosAlternativa = valor;
      await expect(importarTexto(db, JSON.stringify(otro))).rejects.toMatchObject({
        codigo,
        tabla: "sesiones",
        campo: "objetivosAlternativa",
      });
    }
  });

  it("TST-F6-123 un ejercicio por segundos de más de 100 s (hasta 600, como la rutina) se importa en la rutina, la foto y el objetivo; por reps, no", async () => {
    type Ej = { ejercicioId: string; series: number; repsMin: number; repsMax: number };
    const conSegundos = (repsMax: number, deReps = false) => {
      const a = clonar();
      const propio = (a.datos.ejerciciosPropios as { id: string; modo: string }[]).find((p) => p.modo === "segundos");
      if (propio === undefined) throw new Error("el fixture no trae un propio por segundos");
      const id = deReps ? "sentadilla-barra" : propio.id;
      const version = primera(a, "versionesRutina") as { dias: { ejercicios: Ej[] }[] };
      const sesion = primera(a, "sesiones") as { fotoPlan: Ej[]; objetivosAlternativa?: unknown };
      Object.assign(version.dias[0]?.ejercicios[0] ?? {}, { ejercicioId: id, repsMin: 60, repsMax });
      Object.assign(sesion.fotoPlan[0] ?? {}, { ejercicioId: id, repsMin: 60, repsMax });
      if (!deReps) sesion.objetivosAlternativa = [{ ejercicioId: id, repsMin: 60, repsMax }];
      return { a, id, sesionId: String((sesion as unknown as { id: string }).id) };
    };
    const bien = conSegundos(120);
    await importarTexto(db, JSON.stringify(bien.a));
    expect((await db.sesiones.get(bien.sesionId))?.objetivosAlternativa).toEqual([
      { ejercicioId: bien.id, repsMin: 60, repsMax: 120 },
    ]);
    expect((await db.sesiones.get(bien.sesionId))?.fotoPlan[0]?.repsMax).toBe(120);
    await importarTexto(db, JSON.stringify(conSegundos(600).a));
    await expect(importarTexto(db, JSON.stringify(conSegundos(601).a))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-RANGO",
    });
    await expect(importarTexto(db, JSON.stringify(conSegundos(120, true).a))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-RANGO",
    });
  });

  it("TST-F6-063 una sesión marcada como de descarga se importa con la marca; sin la marca queda normal", async () => {
    const archivo = clonar();
    const sesion = primera(archivo, "sesiones");
    sesion.descarga = true;
    await importarTexto(db, JSON.stringify(archivo));
    expect((await db.sesiones.get(String(sesion.id)))?.descarga).toBe(true);
    await importarTexto(db, JSON.stringify(clonar()));
    expect("descarga" in ((await db.sesiones.get(String(sesion.id))) ?? {})).toBe(false);
  });

  it("TST-F6-063 un respaldo con una semana de descarga guardada por la app se vuelve a importar", async () => {
    await importarTexto(db, JSON.stringify(clonar()));
    const generacion = await leerGeneracion(db);
    await empezarDescarga(db, generacion, AHORA);
    let texto = "";
    await exportarDatos(db, generacion, AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    await importarTexto(db, conDescargas([]));
    expect(await leerDescargas(db)).toEqual([]);
    await importarTexto(db, texto);
    expect(await leerDescargas(db)).toEqual(["2026-11-30"]);
  });

  it.each([
    ["sin zonas de carga alta", ["ninguna"]],
    ["todas las zonas", [...ZONAS_CARGA]],
  ])("TST-F9-003 acepta el ejercicio propio que la app puede escribir: %s", async (_titulo, zonas) => {
    const archivo = clonarActual();
    const propio = primera(archivo, "ejerciciosPropios");
    propio.zonasCargaAlta = zonas;
    await importarTexto(db, JSON.stringify(archivo));
    expect((await db.ejerciciosPropios.get(propio.id as string))?.zonasCargaAlta).toEqual(zonas);
  });

  for (const [titulo, romper, esperado] of invalidos) {
    it(`TST-F9-004 rechaza el archivo entero con ${titulo}, dice qué dato y dónde, y no cambia nada`, async () => {
      await importarTexto(db, FIXTURE);
      const antes = await foto(db);
      const archivo = clonar();
      romper(archivo);
      let error: unknown;
      try {
        await importarDatos(
          db,
          await leerGeneracion(db),
          prepararImportacion(JSON.stringify(archivo), { ahora: AHORA }),
          AHORA,
          entorno(),
        );
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ErrorImportacion);
      expect(error).toMatchObject(esperado);
      // Solo el código en el mensaje: ni valores ni textos del archivo (DES-D1-05).
      expect((error as Error).message).toBe((error as ErrorImportacion).codigo);
      expect(await foto(db)).toEqual(antes);
      expect(enviados).toHaveLength(1); // solo el cierre de la importación válida inicial
    });
  }

  it("TST-F9-006 si la transacción falla a mitad, quedan los datos anteriores completos, no una mezcla", async () => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    const otro = clonar();
    (otro.datos.sesiones as Sesion[]).splice(10);
    (otro.datos.series as Serie[]).splice(10);
    const preparada = prepararImportacion(JSON.stringify(otro));
    const series = db.table("series");
    const real = series.bulkAdd.bind(series);
    let llamadas = 0;
    vi.spyOn(series, "bulkAdd").mockImplementation(((filas: Serie[]) => {
      llamadas++;
      return llamadas === 1 ? Promise.reject(new Error("se cerró la pestaña")) : real(filas);
    }) as never);
    await expect(importarDatos(db, await leerGeneracion(db), preparada, AHORA, entorno())).rejects.toThrow();
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F9-006 una pestaña congelada que importa con una generación vieja no cambia nada", async () => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    const preparada = prepararImportacion(FIXTURE);
    await expect(importarDatos(db, 0, preparada, AHORA, entorno())).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F9-006 antes de tocar la base se avisa a las otras pestañas; si el archivo es inválido, no se avisa", async () => {
    expect(() => prepararImportacion("{")).toThrow();
    expect(enviados).toHaveLength(0);
    await importarTexto(db, FIXTURE);
    expect(enviados).toMatchObject([{ canal: "argfit-datos", mensaje: { t: "cerrar" } }]);
  });

  it("TST-F9-003 un archivo de una versión más vieja se migra en memoria y se valida de nuevo con el esquema actual", () => {
    const original = FIXTURE;
    const preparada = prepararImportacion(original, {
      esquemaActual: 2,
      migraciones: {
        2: (datos) =>
          ({
            ...datos,
            meta: [
              ...(datos.meta ?? []),
              { clave: "inicio", valor: { aviso: { version: "1", fecha: AHORA }, respondidas: [] } },
            ],
          }) as DatosPorTabla,
      },
      validadores: { 1: validarFormaV1, 2: validarActualV1 },
    });
    expect(preparada.esquemaArchivo).toBe(1);
    expect((preparada.datos.meta as { clave: string }[]).filter((f) => f.clave === "inicio")).toHaveLength(1);
    expect(JSON.stringify(archivoFixture())).toBe(JSON.stringify(JSON.parse(original)));
  });

  it("TST-F9-004 si la migración del archivo falla, se rechaza y no se toca nada", () => {
    expect(() =>
      prepararImportacion(FIXTURE, {
        esquemaActual: 2,
        migraciones: {
          2: () => {
            throw new Error("migración rota");
          },
        },
        validadores: { 1: validarFormaV1, 2: validarActualV1 },
      }),
    ).toThrowError("ARGFIT-D2-MIGRACION-ARCHIVO");
  });

  it("TST-F9-003 la confirmación avisa si el archivo trae una sesión en curso", () => {
    const a = clonar();
    const sesiones = a.datos.sesiones as { estado: string }[];
    for (const s of sesiones) if (s.estado === "en curso") s.estado = "completa";
    expect(prepararImportacion(JSON.stringify(a)).hayEnCurso).toBe(false);
    if (sesiones[0] !== undefined) sesiones[0].estado = "en curso";
    expect(prepararImportacion(JSON.stringify(a)).hayEnCurso).toBe(true);
  });
});

describe("codo y muñeca, condiciones y horario al importar (REQ-F1-17, REQ-F1-18, REQ-F1-19, DES-D2-08)", () => {
  const fila = (a: ArchivoDatos, tabla: string, i = 0) => (a.datos[tabla] ?? [])[i] as Record<string, unknown>;
  const conMeta = (a: ArchivoDatos, clave: string, valor: unknown) => {
    a.datos.meta = [...(a.datos.meta as { clave: string }[]).filter((f) => f.clave !== clave), { clave, valor }];
    return a;
  };

  it("TST-F1-059 un archivo del esquema 1 con 'codo y muñeca' se migra por la misma cadena: separada en el perfil, el propio y los chequeos, y conservada en los hechos", async () => {
    const a = clonar();
    Object.assign(fila(a, "perfil"), { zonasSensibles: ["codo y muñeca"], seriesAproximacion: true });
    fila(a, "ejerciciosPropios").zonasCargaAlta = ["lumbar", "codo y muñeca"];
    fila(a, "sesiones").chequeoZonas = ["codo y muñeca:6"];
    fila(a, "series").zonaDolor = "codo y muñeca";
    conMeta(a, "chequeoDescanso", { diaLogico: "2026-12-01", chequeo: { "codo y muñeca": 3 } });
    const conteos = Object.fromEntries(Object.entries(a.datos).map(([t, f]) => [t, f.length]));
    await importarTexto(db, JSON.stringify(a));
    const perfil = (await db.perfil.get("yo")) as unknown as Record<string, unknown>;
    expect(perfil).toMatchObject({
      zonasSensibles: ["codo", "muñeca"],
      condiciones: [],
      horaEntrenamiento: "",
      seriesAproximacion: true, // un campo que este código no conoce no se pierde
    });
    expect((await db.ejerciciosPropios.get(fila(a, "ejerciciosPropios").id as string))?.zonasCargaAlta).toEqual([
      "lumbar",
      "codo",
      "muñeca",
    ]);
    expect((await db.sesiones.get(fila(a, "sesiones").id as string))?.chequeoZonas).toEqual(["codo:6", "muñeca:6"]);
    expect((await db.series.get(fila(a, "series").id as string))?.zonaDolor).toBe("codo y muñeca");
    expect((await db.meta.get("chequeoDescanso"))?.valor).toEqual({
      diaLogico: "2026-12-01",
      chequeo: { codo: 3, muñeca: 3 },
    });
    expect((await db.meta.get("esquema"))?.valor).toBe(ESQUEMA_ACTUAL);
    // 0 filas perdidas y 0 duplicadas (puntajesMedidos se recalcula siempre, DES-D3-02).
    for (const [tabla, n] of Object.entries(conteos)) {
      if (tabla === "meta" || tabla === "puntajesMedidos") continue;
      expect(await db.table(tabla).count(), tabla).toBe(n);
    }
  });

  it("TST-F1-059 un archivo del esquema 1 no puede traer 'codo' ni 'muñeca' sueltas: esas zonas no existían", () => {
    const a = clonar();
    fila(a, "perfil").zonasSensibles = ["codo"];
    expect(() => prepararImportacion(JSON.stringify(a), { ahora: AHORA })).toThrow(
      expect.objectContaining({ codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "zonasSensibles" }),
    );
  });

  it.each([
    ["la zona de dolor de una serie", "series", "zonaDolor"],
    ["la zona de una confirmación", "confirmaciones", "zona"],
  ])(
    "TST-F1-059 con el esquema 2, 'codo y muñeca' se acepta en %s (un hecho de una sola zona)",
    async (_t, tabla, campo) => {
      const a = clonarActual();
      fila(a, tabla)[campo] = "codo y muñeca";
      await importarTexto(db, JSON.stringify(a));
      expect((await db.table(tabla).get(fila(a, tabla).id as string))?.[campo]).toBe("codo y muñeca");
    },
  );

  it.each<[string, (a: ArchivoDatos) => void, Partial<ErrorImportacion>]>([
    [
      "las zonas sensibles del perfil",
      (a) => {
        fila(a, "perfil").zonasSensibles = ["codo y muñeca"];
      },
      { tabla: "perfil", campo: "zonasSensibles" },
    ],
    [
      "un ejercicio propio",
      (a) => {
        fila(a, "ejerciciosPropios").zonasCargaAlta = ["codo y muñeca"];
      },
      { tabla: "ejerciciosPropios", campo: "zonasCargaAlta" },
    ],
    [
      "el chequeo de una sesión",
      (a) => {
        fila(a, "sesiones").chequeoZonas = ["codo y muñeca:3"];
      },
      { tabla: "sesiones", campo: "chequeoZonas" },
    ],
    [
      "el chequeo de un día de descanso",
      (a) => {
        conMeta(a, "chequeoDescanso", { diaLogico: "2026-12-01", chequeo: { "codo y muñeca": 3 } });
      },
      { tabla: "meta", id: "chequeoDescanso", campo: "chequeo" },
    ],
  ])(
    "TST-F1-059 con el esquema 2, 'codo y muñeca' se rechaza en %s y no se toca nada",
    async (_t, romper, esperado) => {
      const a = clonarActual();
      romper(a);
      const antes = await foto(db);
      expect(() => prepararImportacion(JSON.stringify(a), { ahora: AHORA })).toThrow(
        expect.objectContaining({ codigo: "ARGFIT-D2-RANGO", ...esperado }),
      );
      expect(await foto(db)).toEqual(antes);
    },
  );

  it.each([
    ["hiperlaxitud", ["hiperlaxitud"], []],
    ["ninguna", ["ninguna"], ["condiciones"]],
    ["sin responder", [], []],
  ])(
    "TST-F1-062 con el esquema 2 acepta las condiciones que la app puede escribir: %s",
    async (_t, condiciones, respondidas) => {
      const a = conMeta(clonarActual(), "inicio", { aviso: AVISO_ACEPTADO, respondidas });
      fila(a, "perfil").condiciones = condiciones;
      await importarTexto(db, JSON.stringify(a));
      expect((await db.perfil.get("yo"))?.condiciones).toEqual(condiciones);
    },
  );

  it.each<[string, unknown, string[], string]>([
    ["'ninguna' mezclada con una condición", ["ninguna", "hiperlaxitud"], [], "condiciones"],
    ["una condición que no está en la lista", ["asma"], [], "condiciones"],
    ["repetidas", ["hiperlaxitud", "hiperlaxitud"], [], "condiciones"],
  ])("TST-F1-063 con el esquema 2 rechaza condiciones %s", (_t, condiciones, respondidas, campo) => {
    const a = conMeta(clonarActual(), "inicio", { aviso: AVISO_ACEPTADO, respondidas });
    fila(a, "perfil").condiciones = condiciones;
    expect(() => prepararImportacion(JSON.stringify(a), { ahora: AHORA })).toThrow(
      expect.objectContaining({ codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo }),
    );
  });

  it("TST-F1-062 con el esquema 2 un perfil sin el campo de condiciones o de horario no tiene la forma del esquema", () => {
    for (const campo of ["condiciones", "horaEntrenamiento"]) {
      const a = clonarActual();
      delete fila(a, "perfil")[campo];
      expect(() => prepararImportacion(JSON.stringify(a), { ahora: AHORA }), campo).toThrow(
        expect.objectContaining({ codigo: "ARGFIT-D2-FORMA", tabla: "perfil", campo }),
      );
    }
  });

  it.each(["", "00:00", "18:30", "23:59"])("TST-F1-067 con el esquema 2 acepta el horario '%s'", async (hora) => {
    const a = clonarActual();
    fila(a, "perfil").horaEntrenamiento = hora;
    await importarTexto(db, JSON.stringify(a));
    expect((await db.perfil.get("yo"))?.horaEntrenamiento).toBe(hora);
  });

  it.each(["25:00", "18:75", "tarde", "8:30", "18:30:00", " 18:30", "24:00"])(
    "TST-F1-068 con el esquema 2 rechaza el horario '%s' y no se toca nada",
    async (hora) => {
      const a = clonarActual();
      fila(a, "perfil").horaEntrenamiento = hora;
      const antes = await foto(db);
      expect(() => prepararImportacion(JSON.stringify(a), { ahora: AHORA })).toThrow(
        expect.objectContaining({ codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "horaEntrenamiento" }),
      );
      expect(await foto(db)).toEqual(antes);
    },
  );
});

describe("`meta.inicio` limpio por partes y los cruces con el perfil (REQ-F9-14, TASK-D2-08)", () => {
  const perfil = (a: ArchivoDatos) => (a.datos.perfil ?? [])[0] as Record<string, unknown>;
  /**
   * El aviso aceptado a mitad del historial del fixture: Disciplina no cuenta las semanas anteriores al alta (PAR-29), así
   * que sin esta fecha sus puntajes cambian.
   */
  const AVISO = { version: "1", fecha: new Date(2026, 8, 2, 10, 0).getTime() };
  /** El fixture actual con este `meta.inicio`; por defecto, con `AVISO`. */
  const conInicio = (respondidas: unknown, aviso: unknown = AVISO): ArchivoDatos => {
    const a = clonarActual();
    const valor = { aviso, respondidas, recomendacionVista: null };
    a.datos.meta = [
      ...(a.datos.meta as { clave: string }[]).filter((f) => f.clave !== "inicio"),
      { clave: "inicio", valor },
    ];
    return a;
  };
  const preparar = (a: ArchivoDatos) => prepararImportacion(JSON.stringify(a), { ahora: AHORA });
  const RESPONDIDAS = ["sexo", "objetivo", "experiencia", "lugar", "dias", "horario", "minutos", "sentado", "zonas"];
  const disciplina = (d: DatosPorTabla) =>
    (d.puntajesMedidos as { atributo: string; puntaje: number }[]).filter((f) => f.atributo === "disciplina");

  it("TST-F9-044 un inicio con preguntas respondidas repetidas, inventadas o que no son preguntas conserva el aviso: las tablas, también los puntajes medidos, quedan como con el inicio limpio", () => {
    const limpio = preparar(conInicio(RESPONDIDAS));
    const sucias = ["sexo", "objetivo", "objetivo", "inventada", "experiencia", "seriesAproximacion", 3, null];
    const sucio = preparar(conInicio([...sucias, ...RESPONDIDAS.slice(3), "sexo", "zonas"]));
    expect(sucio.datos).toEqual(limpio.datos);
    const inicio = (sucio.datos.meta as { clave: string; valor: unknown }[]).find((f) => f.clave === "inicio");
    expect(inicio?.valor).toEqual({
      aviso: AVISO,
      respondidas: RESPONDIDAS,
      recomendacionVista: null,
    });
    // Con la fecha de alta, Disciplina tiene puntaje; sin el aviso (el inicio descartado entero) contaría semanas de antes.
    expect(disciplina(limpio.datos).length).toBeGreaterThan(0);
    expect(disciplina(limpio.datos).some((f) => f.puntaje > 0)).toBe(true);
    expect(disciplina(preparar(conInicio(RESPONDIDAS, null)).datos)).not.toEqual(disciplina(limpio.datos));
  });

  it("TST-F9-044 las preguntas respondidas se limpian contra el perfil después de sacar las repetidas y las inventadas", async () => {
    const sinObjetivo = (a: ArchivoDatos) => {
      perfil(a).objetivo = "";
      return a;
    };
    // Una pregunta repetida o con una inventada al lado cuenta una vez: con su respuesta vacía se saca igual que sola y el
    // archivo entra (TASK-D2-08); el aviso se conserva.
    for (const respondidas of [["objetivo"], ["objetivo", "objetivo"], ["inventada", "objetivo", "objetivo"]]) {
      const inicio = (
        preparar(sinObjetivo(conInicio(respondidas))).datos.meta as { clave: string; valor: unknown }[]
      ).find((f) => f.clave === "inicio");
      expect(inicio?.valor, String(respondidas)).toEqual({ aviso: AVISO, respondidas: [], recomendacionVista: null });
    }
    // Con la respuesta, entra y la pregunta queda una vez.
    await importarTexto(db, JSON.stringify(conInicio(["objetivo", "objetivo"])));
    expect((await db.meta.get("inicio"))?.valor).toMatchObject({ respondidas: ["objetivo"] });
    // Con un aviso que la app no escribe se descarta el inicio entero.
    const otra = await abrir(`argfit-test-${crypto.randomUUID()}`);
    bases.push(otra);
    await importarTexto(otra, JSON.stringify(sinObjetivo(conInicio(["objetivo", "objetivo"], null))));
    expect(await otra.meta.get("inicio")).toBeUndefined();
    expect((await otra.perfil.get("yo"))?.objetivo).toBe("");
    // Sin perfil, ninguna pregunta queda respondida, con aviso válido o no.
    for (const aviso of [AVISO, { version: "9", fecha: AHORA }]) {
      const sinPerfil = conInicio(["unidades", "unidades"], aviso);
      sinPerfil.datos.perfil = [];
      const meta = preparar(sinPerfil).datos.meta as { clave: string; valor: unknown }[];
      expect(meta.find((f) => f.clave === "inicio")?.valor ?? null, JSON.stringify(aviso)).toEqual(
        aviso === AVISO ? { aviso: AVISO, respondidas: [], recomendacionVista: null } : null,
      );
    }
  });
});

describe("preguntas respondidas que el perfil no respalda (REQ-F9-14, TASK-D2-08)", () => {
  const fila = (a: ArchivoDatos) => (a.datos.perfil ?? [])[0] as Record<string, unknown>;
  const conInicio = (a: ArchivoDatos, respondidas: string[]): ArchivoDatos => {
    a.datos.meta = [
      ...(a.datos.meta as { clave: string }[]).filter((f) => f.clave !== "inicio"),
      { clave: "inicio", valor: { aviso: AVISO_ACEPTADO, respondidas, recomendacionVista: null } },
    ];
    return a;
  };
  const OTRAS = ["sexo", "sentado"];

  it.each<[string, string, (p: Record<string, unknown>) => void]>([
    ["el nivel vacío", "experiencia", (p) => Object.assign(p, { experiencia: "", seriesAproximacion: false })],
    ["el objetivo vacío", "objetivo", (p) => Object.assign(p, { objetivo: "" })],
    ["el lugar vacío", "lugar", (p) => Object.assign(p, { lugar: "" })],
    ["el equipo vacío en casa", "equipo", (p) => Object.assign(p, { lugar: "casa", equipo: [] })],
    ["0 días por semana", "dias", (p) => Object.assign(p, { diasPorSemana: 0 })],
    ["0 minutos por sesión", "minutos", (p) => Object.assign(p, { minutosPorSesion: 0 })],
    ["las zonas sin responder", "zonas", (p) => Object.assign(p, { zonasSensibles: [] })],
    ["las condiciones sin responder", "condiciones", (p) => Object.assign(p, { condiciones: [] })],
  ])(
    "TST-F9-056 una pregunta marcada como respondida con %s se saca del inicio, el archivo entra y el perfil queda igual",
    async (_t, pregunta, vaciar) => {
      const a = conInicio(clonarActual(), [...OTRAS, pregunta]);
      vaciar(fila(a));
      const perfilDelArchivo = structuredClone(fila(a));
      await importarTexto(db, JSON.stringify(a));
      expect((await db.meta.get("inicio"))?.valor).toEqual({
        aviso: AVISO_ACEPTADO,
        respondidas: OTRAS,
        recomendacionVista: null,
      });
      expect(await db.perfil.get("yo")).toEqual(perfilDelArchivo);
    },
  );

  it("TST-F9-056 sin fila de perfil, las preguntas respondidas se sacan y el archivo entra", async () => {
    const a = conInicio(clonarActual(), ["experiencia", "unidades", "sexo"]);
    a.datos.perfil = [];
    await importarTexto(db, JSON.stringify(a));
    expect(await db.perfil.count()).toBe(0);
    expect((await db.meta.get("inicio"))?.valor).toMatchObject({ respondidas: [] });
  });
});

describe("preferencia de series de aproximación en el respaldo (REQ-F1-16, DES-F1-05)", () => {
  const conPerfil = (campos: Record<string, unknown>): ArchivoDatos => {
    const archivo = clonar();
    const perfil = archivo.datos.perfil?.[0];
    if (typeof perfil !== "object" || perfil === null) throw new Error("el fixture trae perfil");
    Object.assign(perfil, campos);
    return archivo;
  };

  it.each([
    ["un texto", { seriesAproximacion: "si" }],
    ["un número", { seriesAproximacion: 1 }],
    ["null", { seriesAproximacion: null }],
    ["sí con nivel principiante", { experiencia: "principiante", seriesAproximacion: true }],
    ["sí con el nivel vacío", { experiencia: "", seriesAproximacion: true }],
    ["un texto, con el campo de ahora", { sinAproximacion: "si" }],
    ["un número, con el campo de ahora", { sinAproximacion: 1 }],
    ["null, con el campo de ahora", { sinAproximacion: null }],
  ])("TST-F1-057 rechaza el archivo entero con la preferencia en %s y no cambia ningún dato", async (_t, campos) => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    let error: unknown;
    try {
      await importarTexto(db, JSON.stringify(conPerfil(campos)));
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorImportacion);
    expect(error).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: Object.keys(campos).at(-1) });
    expect(await foto(db)).toEqual(antes);
  });

  it.each([
    ["sin la preferencia (respaldo anterior)", {}],
    ["en no con principiante (de antes)", { experiencia: "principiante", seriesAproximacion: false }],
    ["en sí con intermedio (de antes)", { experiencia: "intermedio", seriesAproximacion: true }],
    ["en sí con avanzado (de antes)", { experiencia: "avanzado", seriesAproximacion: true }],
    ["apagada con principiante", { experiencia: "principiante", sinAproximacion: true }],
    ["prendida con avanzado", { experiencia: "avanzado", sinAproximacion: false }],
  ])("TST-F1-057 acepta la preferencia que la app puede escribir: %s", async (_t, campos) => {
    await importarTexto(db, JSON.stringify(conPerfil(campos)));
    const perfil = await db.perfil.get("yo");
    expect(perfil).toMatchObject(campos);
    if (!("sinAproximacion" in campos)) expect(perfil?.sinAproximacion).toBeUndefined();
  });

  it("TST-F1-057 exportar incluye la preferencia y el archivo vuelve igual al importarlo en otra base", async () => {
    await importarTexto(db, JSON.stringify(conPerfil({ experiencia: "intermedio", sinAproximacion: true })));
    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const exportado = JSON.parse(texto) as ArchivoDatos;
    expect(exportado.datos.perfil?.[0]).toMatchObject({ experiencia: "intermedio", sinAproximacion: true });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    expect(await otra.perfil.get("yo")).toEqual(await db.perfil.get("yo"));
  });
});

describe("barra y discos en el respaldo (REQ-F1-20, DES-F1-07)", () => {
  const conPerfil = (campos: Record<string, unknown>): ArchivoDatos => {
    const archivo = clonar();
    const perfil = archivo.datos.perfil?.[0];
    if (typeof perfil !== "object" || perfil === null) throw new Error("el fixture trae perfil");
    Object.assign(perfil, campos);
    return archivo;
  };

  it.each([
    ["la barra en 0", { unidad: "kg", barra: 0, discos: [2000] }],
    ["la barra en 80 kg", { unidad: "kg", barra: 8000, discos: [2000] }],
    ["la barra en texto", { unidad: "kg", barra: "20", discos: [2000] }],
    ["sin discos", { unidad: "kg", barra: 2000, discos: [] }],
    ["un disco que no existe", { unidad: "kg", barra: 2000, discos: [3000] }],
    ["un disco repetido", { unidad: "kg", barra: 2000, discos: [2000, 2000] }],
    ["otra unidad", { unidad: "g", barra: 2000, discos: [2000] }],
    ["null", null],
    ["un texto", "20 kg"],
  ])("TST-F1-073 rechaza el archivo entero con %s y no cambia ningún dato", async (_t, barraDiscos) => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    let error: unknown;
    try {
      await importarTexto(db, JSON.stringify(conPerfil({ barraDiscos })));
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorImportacion);
    expect(error).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "barraDiscos" });
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F1-074 un respaldo de antes, sin barra ni discos, se importa y el perfil queda sin ellos", async () => {
    await importarTexto(db, FIXTURE);
    expect((await db.perfil.get("yo"))?.barraDiscos).toBeUndefined();
  });

  it("TST-F1-074 exportar incluye la barra y los discos, y el archivo vuelve igual al importarlo en otra base", async () => {
    const barraDiscos = { unidad: "kg", barra: 1500, discos: [2000, 1500, 1000, 500, 250, 125] };
    await importarTexto(db, JSON.stringify(conPerfil({ barraDiscos })));
    expect((await db.perfil.get("yo"))?.barraDiscos).toEqual(barraDiscos);
    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const exportado = JSON.parse(texto) as ArchivoDatos;
    expect(exportado.datos.perfil?.[0]).toMatchObject({ barraDiscos });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    expect(await otra.perfil.get("yo")).toEqual(await db.perfil.get("yo"));
  });
});

describe("refuerzo de postura de las versiones de rutina en el respaldo (REQ-F4-36, DES-F4-15)", () => {
  const conVersion = (campos: Record<string, unknown>, i = 0): ArchivoDatos => {
    const archivo = clonarActual();
    const version = archivo.datos.versionesRutina?.[i];
    if (typeof version !== "object" || version === null) throw new Error("el fixture trae versiones de rutina");
    Object.assign(version, campos);
    return archivo;
  };
  const idVersion = (i = 0): string => {
    const v = archivoFixture().datos.versionesRutina?.[i] as { id?: unknown } | undefined;
    if (typeof v?.id !== "string") throw new Error("el fixture trae versiones de rutina");
    return v.id;
  };

  it.each([
    ["un texto", "si"],
    ["otro texto", "true"],
    ["un número", 1],
    ["un cero", 0],
    ["null", null],
    ["una lista", [true]],
    ["un objeto", { valor: true }],
  ])("TST-F4-139 rechaza la copia entera con la elección en %s y no cambia ningún dato", async (_t, valor) => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    let error: unknown;
    try {
      // En una versión suelta (no la del plan vigente) también se rechaza.
      await importarTexto(db, JSON.stringify(conVersion({ refuerzoPostura: valor }, 1)));
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorImportacion);
    expect(error).toMatchObject({ tabla: "versionesRutina", campo: "refuerzoPostura" });
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F4-139 el archivo con la elección inválida se rechaza también en una base vacía, sin escribir nada", async () => {
    const antes = await foto(db);
    await expect(importarTexto(db, JSON.stringify(conVersion({ refuerzoPostura: "no" })))).rejects.toBeInstanceOf(
      ErrorImportacion,
    );
    expect(await foto(db)).toEqual(antes);
  });

  it.each([
    ["sí", true],
    ["no", false],
  ] as const)("TST-F4-139 una copia con la elección en %s la conserva después de importar", async (_t, valor) => {
    await importarTexto(db, JSON.stringify(conVersion({ refuerzoPostura: valor })));
    expect((await db.versionesRutina.get(idVersion()))?.refuerzoPostura).toBe(valor);
    // La otra versión, sin el campo, sigue sin elección.
    const otra = await db.versionesRutina.get(idVersion(1));
    expect(otra !== undefined && "refuerzoPostura" in otra).toBe(false);
  });

  it("TST-F4-184 el objetivo con que se armó la rutina vuelve al importar; uno que la app no conoce rechaza el archivo", async () => {
    await importarTexto(db, JSON.stringify(conVersion({ objetivo: "hipertrofia" })));
    expect((await db.versionesRutina.get(idVersion()))?.objetivo).toBe("hipertrofia");
    const otra = await db.versionesRutina.get(idVersion(1));
    expect(otra !== undefined && "objetivo" in otra).toBe(false);
    const antes = await foto(db);
    for (const objetivo of ["definición", 3, null])
      await expect(importarTexto(db, JSON.stringify(conVersion({ objetivo })))).rejects.toMatchObject({
        tabla: "versionesRutina",
        campo: "objetivo",
      });
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F4-191 los minutos, el nivel y el lugar con que se armó vuelven al importar; fuera de rango rechazan el archivo", async () => {
    const armadaCon = { minutos: 45, nivel: "avanzado", lugar: "casa" };
    await importarTexto(db, JSON.stringify(conVersion({ armadaCon })));
    expect((await db.versionesRutina.get(idVersion()))?.armadaCon).toEqual(armadaCon);
    const otra = await db.versionesRutina.get(idVersion(1));
    expect(otra !== undefined && "armadaCon" in otra).toBe(false);
    const antes = await foto(db);
    for (const mala of [
      { ...armadaCon, minutos: 5 },
      { ...armadaCon, nivel: "experto" },
      { ...armadaCon, lugar: "plaza" },
      { minutos: 45 },
      null,
    ])
      await expect(importarTexto(db, JSON.stringify(conVersion({ armadaCon: mala })))).rejects.toMatchObject({
        tabla: "versionesRutina",
      });
    expect(await foto(db)).toEqual(antes);
  });

  it("TST-F4-139 una copia vieja sin la elección se importa como siempre y las versiones quedan sin elección", async () => {
    await importarTexto(db, FIXTURE);
    const versiones = await db.versionesRutina.toArray();
    expect(versiones.length).toBeGreaterThan(0);
    for (const v of versiones) expect("refuerzoPostura" in v).toBe(false);
  });

  it("TST-F4-139 exportar lleva la elección tal cual y el archivo vuelve igual al importarlo en otra base", async () => {
    await importarTexto(db, JSON.stringify(conVersion({ refuerzoPostura: false })));
    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const exportado = JSON.parse(texto) as ArchivoDatos;
    const exportada = (exportado.datos.versionesRutina ?? []).find((v) => (v as { id?: unknown }).id === idVersion());
    expect(exportada).toMatchObject({ refuerzoPostura: false });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    expect(await otra.versionesRutina.toArray()).toEqual(await db.versionesRutina.toArray());
  });

  it("TST-F4-139 una rutina guardada con sí en la app sale en el respaldo y vuelve con sí", async () => {
    await guardarRutina(db, await leerGeneracion(db), {
      rutina: { id: "r-ref", nombre: "Con refuerzo", origen: "propia" },
      versionId: "v-ref",
      planId: "p-ref",
      dias: [
        { nombre: "A", ejercicios: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 }] },
      ],
      diasSemana: [1],
      ahora: AHORA - 1_000,
      refuerzoPostura: true,
    });
    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    expect((await otra.versionesRutina.get("v-ref"))?.refuerzoPostura).toBe(true);
  });
});

describe("aptitud respondida sin la pregunta de embarazo en el respaldo (TASK-F1-15)", () => {
  const conAptitud = (campos: Record<string, unknown>): ArchivoDatos => {
    const archivo = clonarActual();
    const fila = archivo.datos.aptitud?.[0];
    if (typeof fila !== "object" || fila === null) throw new Error("el fixture trae aptitud");
    Object.assign(fila, campos);
    return archivo;
  };

  it("TST-F1-102 un respaldo de antes, sin el campo, se importa y ninguna fila de aptitud lo trae", async () => {
    await importarTexto(db, FIXTURE);
    const filas = await db.aptitud.toArray();
    expect(filas.length).toBeGreaterThan(0);
    for (const f of filas) expect(f).not.toHaveProperty("sinEmbarazo");
  });

  it("TST-F1-102 exportar incluye `sinEmbarazo: true` y el archivo vuelve igual al importarlo en otra base", async () => {
    const archivo = conAptitud({ sinEmbarazo: true });
    const id = (archivo.datos.aptitud?.[0] as { id: string } | undefined)?.id ?? "";
    await importarTexto(db, JSON.stringify(archivo));
    expect(await db.aptitud.get(id)).toMatchObject({ sinEmbarazo: true });
    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const exportado = JSON.parse(texto) as ArchivoDatos;
    expect(exportado.datos.aptitud?.find((f) => (f as { id: string }).id === id)).toMatchObject({ sinEmbarazo: true });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    expect(await otra.aptitud.toArray()).toEqual(await db.aptitud.toArray());
  });

  it.each([
    ["false", false],
    ["null", null],
    ["un texto", "true"],
    ["un número", 1],
  ])(
    "TST-F1-102 con `sinEmbarazo` en %s rechaza el archivo entero y no cambia ningún dato",
    async (_t, sinEmbarazo) => {
      await importarTexto(db, FIXTURE);
      const antes = await foto(db);
      let error: unknown;
      try {
        await importarTexto(db, JSON.stringify(conAptitud({ sinEmbarazo })));
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ErrorImportacion);
      expect(error).toMatchObject({ codigo: "ARGFIT-D2-FORMA", tabla: "aptitud", campo: "sinEmbarazo" });
      expect(await foto(db)).toEqual(antes);
    },
  );

  it.each([
    ["6 respuestas", { respuestas: [false, false, false, false, false, false] }, "ARGFIT-D2-RANGO", "respuestas"],
    [
      "8 respuestas",
      { respuestas: [false, false, false, false, false, false, false, false] },
      "ARGFIT-D2-RANGO",
      "respuestas",
    ],
    ["ninguna respuesta", { respuestas: [] }, "ARGFIT-D2-RANGO", "respuestas"],
    ["una fecha negativa", { fecha: -1 }, "ARGFIT-D2-RANGO", "fecha"],
    [
      "un visto bueno con fecha negativa",
      { vistoBuenoMedico: true, vistoBuenoEn: -1 },
      "ARGFIT-D2-RANGO",
      "vistoBuenoEn",
    ],
    ["una fecha enorme (1e300)", { fecha: 1e300 }, "ARGFIT-D2-FUTURO", "fecha"],
    ["una fecha de 11 años en el futuro", { fecha: AHORA + 11 * 365 * 86_400_000 }, "ARGFIT-D2-FUTURO", "fecha"],
    [
      "un visto bueno con fecha enorme",
      { vistoBuenoMedico: true, vistoBuenoEn: 1e300 },
      "ARGFIT-D2-FUTURO",
      "vistoBuenoEn",
    ],
  ])(
    "TST-F1-102 TST-F1-104 una fila de aptitud con %s rechaza el archivo entero y no cambia ningún dato",
    async (_t, campos, codigo, campo) => {
      await importarTexto(db, FIXTURE);
      const antes = await foto(db);
      let error: unknown;
      try {
        await importarTexto(db, JSON.stringify(conAptitud(campos)));
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ErrorImportacion);
      expect(error).toMatchObject({ codigo, tabla: "aptitud", campo });
      expect(await foto(db)).toEqual(antes);
    },
  );

  it.each([
    ["1 día", AHORA + 86_400_000],
    ["un mes (respaldo hecho con el reloj adelantado, D70)", AHORA + 30 * 86_400_000],
  ])("TST-F1-102 una fila de aptitud de %s después de la hora de importar se acepta", async (_t, fecha) => {
    await importarTexto(db, JSON.stringify(conAptitud({ fecha })));
    expect((await db.aptitud.toArray()).some((f) => f.fecha === fecha)).toBe(true);
  });

  it("TST-F1-102 con `sinEmbarazo` y la respuesta de embarazo en sí rechaza el archivo entero y no cambia ningún dato", async () => {
    await importarTexto(db, FIXTURE);
    const antes = await foto(db);
    const respuestas = [false, false, false, false, false, true, false];
    let error: unknown;
    try {
      await importarTexto(db, JSON.stringify(conAptitud({ sinEmbarazo: true, respuestas })));
    } catch (e) {
      error = e;
    }
    expect(error).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "aptitud", campo: "sinEmbarazo" });
    expect(await foto(db)).toEqual(antes);
  });
});

describe("reps de cada lado en la copia de los datos (REQ-F5-27)", () => {
  /**
   * La primera serie por repeticiones del archivo, de un ejercicio unilateral (la búlgara, salvo que se pida otro), con 10
   * del lado izquierdo y 8 del derecho (las reps, el lado peor).
   */
  const conLados = (a: ArchivoDatos, reps = 8, ejercicioId = "EJ-007"): Record<string, unknown> => {
    const fila = (a.datos.series as Record<string, unknown>[]).find((x) => x.segundos === null);
    if (fila === undefined) throw new Error("el fixture no trae series por repeticiones");
    fila.ejercicioId = ejercicioId;
    fila.reps = reps;
    fila.porLado = { izq: 10, der: 8 };
    return fila;
  };

  it("TST-F5-120 exportar e importar lleva las reps de cada lado, y exportar de nuevo da lo mismo", async () => {
    const archivo = clonarActual();
    const fila = conLados(archivo);
    await importarTexto(db, JSON.stringify(archivo));
    expect(await db.series.get(String(fila.id))).toMatchObject({ reps: 8, porLado: { izq: 10, der: 8 } });
    let texto = "";
    await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const exportada = (JSON.parse(texto) as ArchivoDatos).datos.series as Serie[];
    expect(exportada.find((x) => x.id === fila.id)?.porLado).toEqual({ izq: 10, der: 8 });
    const otra = await otraBase();
    await importarTexto(otra, texto);
    expect(await otra.series.toArray()).toEqual(await db.series.toArray());
  });

  it("TST-F5-120 una copia anterior, sin reps por lado, se importa igual y ninguna serie las gana", async () => {
    await importarTexto(db, FIXTURE);
    const series = await db.series.toArray();
    expect(series.length).toBe(archivoFixture().datos.series?.length);
    expect(series.some((x) => "porLado" in x)).toBe(false);
  });

  it("TST-F5-120 reps que no son las del lado peor rechazan el archivo entero y no cambian nada", async () => {
    const archivo = clonarActual();
    const fila = conLados(archivo, 9);
    const antes = await foto(db);
    await expect(importarTexto(db, JSON.stringify(archivo))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-RANGO",
      tabla: "series",
      id: fila.id,
      campo: "porLado",
    });
    expect(await foto(db)).toEqual(antes);
  });

  const LADOS_INVALIDOS: [string, unknown, string][] = [
    ["un lado en 0", { izq: 0, der: 8 }, "ARGFIT-D2-RANGO"],
    ["un lado en 101", { izq: 101, der: 8 }, "ARGFIT-D2-RANGO"],
    ["un lado escrito como texto", { izq: "10", der: 8 }, "ARGFIT-D2-FORMA"],
    ["un lado que falta", { izq: 10 }, "ARGFIT-D2-FORMA"],
    ["un valor nulo", null, "ARGFIT-D2-FORMA"],
  ];
  it.each(LADOS_INVALIDOS)("TST-F5-120 rechaza el archivo entero con %s", async (_t, valor, codigo) => {
    const archivo = clonarActual();
    const fila = conLados(archivo);
    fila.porLado = valor;
    const antes = await db.series.count();
    await expect(importarTexto(db, JSON.stringify(archivo))).rejects.toMatchObject({
      codigo,
      tabla: "series",
      campo: "porLado",
    });
    expect(await db.series.count()).toBe(antes);
  });

  it("TST-F5-120 en un ejercicio que no es unilateral los lados se limpian: el archivo entra y la serie queda con sus reps", async () => {
    const archivo = clonarActual();
    const banca = conLados(archivo, 8, "EJ-025");
    const propio = (archivo.datos.series as Record<string, unknown>[]).find(
      (x) => x !== banca && x.segundos === null,
    ) as Record<string, unknown>;
    Object.assign(propio, { ejercicioId: "propio-1", reps: 7, porLado: { izq: 7, der: 9 } });
    await importarTexto(db, JSON.stringify(archivo));
    const [a, b] = [await db.series.get(String(banca.id)), await db.series.get(String(propio.id))];
    expect(a).toMatchObject({ ejercicioId: "EJ-025", reps: 8 });
    expect(b).toMatchObject({ ejercicioId: "propio-1", reps: 7 });
    expect(a !== undefined && "porLado" in a).toBe(false);
    expect(b !== undefined && "porLado" in b).toBe(false);
  });

  it("TST-F5-120 de las reps de cada lado se guardan solo la izquierda y la derecha: una clave de más no entra", async () => {
    const archivo = clonarActual();
    const fila = conLados(archivo);
    fila.porLado = { izq: 10, der: 8, extra: "x", nota: { a: 1 } };
    await importarTexto(db, JSON.stringify(archivo));
    const guardada = await db.series.get(String(fila.id));
    expect(guardada?.porLado).toEqual({ izq: 10, der: 8 });
    expect(Object.keys(guardada?.porLado ?? {})).toEqual(["izq", "der"]);
  });

  it("TST-F5-120 una serie en segundos no puede traer reps por lado", async () => {
    const archivo = clonarActual();
    const fila = conLados(archivo);
    fila.reps = null;
    fila.segundos = 30;
    await expect(importarTexto(db, JSON.stringify(archivo))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-RANGO",
      campo: "porLado",
    });
  });
});

describe("un respaldo con una aptitud vieja (REQ-F1-24, TASK-F1-18)", () => {
  type FilaAptitud = { id: string; fecha: number };
  const DIA = 86_400_000;
  /** El fixture con todas sus respuestas de aptitud corridas para que la última sea de hace `dias` días. */
  const conAptitudDeHace = (dias: number): string => {
    const a = clonar();
    const filas = a.datos.aptitud as FilaAptitud[];
    const ultima = Math.max(...filas.map((f) => f.fecha));
    for (const f of filas) f.fecha = f.fecha - ultima + AHORA - dias * DIA;
    return JSON.stringify(a);
  };

  it("TST-F1-120 importar un respaldo con la última respuesta de hace más de un año pide el cuestionario, sin borrar las respuestas", async () => {
    await importarTexto(db, conAptitudDeHace(400));
    expect(await db.aptitud.count()).toBe((archivoFixture().datos.aptitud as FilaAptitud[]).length);
    expect(await leerAptitudVencida(db, AHORA)).toBe(true);
  });

  it("TST-F1-120 con la última respuesta de hace 364 días y sesiones recientes, el respaldo importado no la pide", async () => {
    await importarTexto(db, conAptitudDeHace(364));
    expect(await leerAptitudVencida(db, AHORA)).toBe(false);
  });

  it("TST-F1-120 con la última sesión de fuerza del respaldo de hace 56 días o más, la pide al volver a entrenar", async () => {
    await importarTexto(db, conAptitudDeHace(100));
    // El fixture entrena hasta el 27/11/2026: el 22/1/2027 son 56 días sin entrenar.
    expect(await leerAptitudVencida(db, new Date(2027, 0, 21, 12).getTime())).toBe(false);
    expect(await leerAptitudVencida(db, new Date(2027, 0, 22, 12).getTime())).toBe(true);
  });
});
