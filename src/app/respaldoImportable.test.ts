// REQ-F9-14 · TST-F9-039 · TST-F9-040 · TST-F9-041 · TST-F9-042 · TST-F9-043 · TST-F9-044 · TST-F9-045 · TST-F9-046 · TST-F9-049 · TASK-D2-08
// @vitest-environment jsdom
// En `app/` porque arma la sesión con `adaptarDia` y las fichas de los propios (`features/`), como `cargarSesion`.
// Todo respaldo que la propia app escribe se vuelve a importar (REQ-F9-14, DES-D2-04): el peso más liviano hasta 500 kg
// (A1), los ejercicios por tiempo hasta 600 s también en la foto del plan (A2), `meta` con claves permitidas (A12), el tope
// de 50 MB (A13) y, con fast-check, la ida y vuelta de lo que aceptan los validadores de la pantalla y del dominio.
import "fake-indexeddb/auto";
import fc from "fast-check";
import { afterEach, describe, expect, it } from "vitest";
import { BIBLIOTECA, ZONAS_CARGA } from "../catalogo/biblioteca";
import { guardarAjuste, guardarPropio, validarCargaMinima, validarPaso } from "../data/ajustes";
import type { CanalLike } from "../data/candado";
import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import { exportarDatos } from "../data/exportar";
import {
  CLAVES_META_DEL_ARCHIVO,
  ErrorImportacion,
  importarDatos,
  LIMITE_ARCHIVO_BYTES,
  prepararImportacion,
} from "../data/importar";
import type { ArchivoDatos } from "../data/migraciones";
import { descartarRecordatorio, leerRecordatorio } from "../data/persistencia";
import { cerrarAvisos } from "../data/progreso";
import { guardarRutina } from "../data/rutinas";
import { empezarSesion } from "../data/sesiones";
import { descartarRetest } from "../data/tests";
import { adaptarDia } from "../domain/adaptarDia";
import { diasPropuestos } from "../domain/dias";
import { type DiaRutina, modoDe, REPS_MAX, SEGUNDOS_MAX, validarRutinaPropia } from "../domain/rutinaPropia";
import type { EjercicioPropio, ModoEjercicio } from "../domain/tipos";
import { NIVEL_MAXIMO } from "../domain/xp";
import { propioComoFicha } from "../features/biblioteca/buscar";

const AHORA = new Date(2026, 11, 12, 10, 0).getTime();
const DIA = 86_400_000;

const bases: ArgFitDb[] = [];
const nuevaBase = async (): Promise<ArgFitDb> => {
  const b = crearDb(`argfit-respaldo-${crypto.randomUUID()}`);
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

const entorno = () => ({
  canal: (): CanalLike => ({ enviar: () => undefined, alRecibir: () => undefined, cerrar: () => undefined }),
});

/** Exporta con la propia app (`exportarDatos`) y devuelve el texto del archivo. */
async function exportar(db: ArgFitDb, ahora = AHORA): Promise<string> {
  let texto = "";
  await exportarDatos(db, await leerGeneracion(db), ahora, async (a) => {
    texto = a.texto;
    return "hecha";
  });
  return texto;
}

async function importar(db: ArgFitDb, texto: string, ahora = AHORA): Promise<void> {
  await importarDatos(db, await leerGeneracion(db), prepararImportacion(texto, { ahora }), ahora, entorno());
}

/** Todas las tablas de una base (recorre `db.tables`). */
async function foto(db: ArgFitDb): Promise<Record<string, unknown[]>> {
  const r: Record<string, unknown[]> = {};
  for (const t of db.tables) r[t.name] = await t.toArray();
  return r;
}

/**
 * Lo mismo de los dos lados: todas las tablas salvo los puntajes medidos (se reconstruyen desde los hechos, DES-D3-02) y,
 * de `meta`, las claves que la importación fija por su cuenta (generación, `maxAhora`, última exportación, DES-D2-04).
 */
async function esperarIguales(a: ArgFitDb, b: ArgFitDb): Promise<void> {
  const [fa, fb] = [await foto(a), await foto(b)];
  for (const tabla of a.tables.map((t) => t.name).filter((n) => n !== "meta" && n !== "puntajesMedidos"))
    expect(fb[tabla], tabla).toEqual(fa[tabla]);
  const propia = ["generacion", "maxAhora", "ultimaExportacion"];
  const meta = (f: Record<string, unknown[]>) =>
    (f.meta as { clave: string }[]).filter((x) => !propia.includes(x.clave));
  expect(meta(fb)).toEqual(meta(fa));
}

const ctx = async (db: ArgFitDb) => ({ db, generacion: await leerGeneracion(db), candado: { esDueno: () => true } });

/** Un archivo hecho por la app, para editarlo a mano en los casos negativos. */
async function archivoBase(): Promise<ArchivoDatos> {
  const db = await nuevaBase();
  await guardarRutina(db, await leerGeneracion(db), {
    rutina: { id: "r-1", nombre: "Mía", origen: "propia" },
    versionId: "v-1",
    planId: "p-1",
    dias: [
      { nombre: "A", ejercicios: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 }] },
    ],
    diasSemana: [1],
    ahora: AHORA - DIA,
  });
  return JSON.parse(await exportar(db)) as ArchivoDatos;
}

const errorDe = (texto: string): ErrorImportacion => {
  try {
    prepararImportacion(texto, { ahora: AHORA });
  } catch (e) {
    if (e instanceof ErrorImportacion) return e;
    throw e;
  }
  throw new Error("se importó");
};

const PLANCHA_LARGA: EjercicioPropio = {
  id: "p-plancha",
  nombre: "Plancha larga",
  tipo: "fuerza",
  patron: "core",
  equipo: "ninguno",
  modo: "segundos",
  paso: 500,
  zonasCargaAlta: ["lumbar"],
};

describe("el peso más liviano que deja guardar la ficha se importa (A1, REQ-F9-14)", () => {
  it("TST-F9-039 un peso más liviano de 60 kg y otro de 500 kg salen en el respaldo y vuelven iguales", async () => {
    const db = await nuevaBase();
    const gen = await leerGeneracion(db);
    // Los mismos valores que la ficha acepta (`validarCargaMinima`, tope `RANGOS.cargaMax`).
    expect(validarCargaMinima(60)).toEqual({ ok: true, centesimas: 6000 });
    expect(validarCargaMinima(500)).toEqual({ ok: true, centesimas: 50_000 });
    await guardarAjuste(db, gen, { ejercicioId: "EJ-020", paso: null, cargaMinima: 6000 });
    await guardarAjuste(db, gen, { ejercicioId: "EJ-021", paso: 250, cargaMinima: 50_000 });
    const otra = await nuevaBase();
    await importar(otra, await exportar(db));
    expect(await otra.ajustesEjercicio.get("EJ-020")).toEqual({ ejercicioId: "EJ-020", paso: null, cargaMinima: 6000 });
    await esperarIguales(db, otra);
  });

  it("TST-F9-040 un peso más liviano de más de 500 kg, que la ficha no deja guardar, rechaza el archivo entero", async () => {
    const archivo = await archivoBase();
    archivo.datos.ajustesEjercicio = [{ ejercicioId: "EJ-020", paso: null, cargaMinima: 50_025 }];
    const e = errorDe(JSON.stringify(archivo));
    expect(e).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "ajustesEjercicio", campo: "cargaMinima" });
    expect(validarCargaMinima(500.25).ok).toBe(false);
  });
});

describe("ejercicios por tiempo de la rutina propia hasta 600 s (A2, REQ-F9-14)", () => {
  it("TST-F9-041 una rutina con un ejercicio propio de 600 s y su sesión se exportan y vuelven iguales", async () => {
    const db = await nuevaBase();
    await guardarPropio(db, await leerGeneracion(db), PLANCHA_LARGA);
    const dias: DiaRutina[] = [
      {
        nombre: "A",
        ejercicios: [
          { ejercicioId: "p-plancha", series: 3, repsMin: 300, repsMax: 600, descansoSeg: 60 },
          { ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 100, descansoSeg: 90 },
        ],
      },
    ];
    await guardarRutina(db, await leerGeneracion(db), {
      rutina: { id: "r-t", nombre: "Con tiempo", origen: "propia" },
      versionId: "v-t",
      planId: "p-t",
      dias,
      diasSemana: [1],
      ahora: AHORA - 2 * DIA,
    });
    await empezarSesion(await ctx(db), {
      id: "s-t",
      tipo: "fuerza",
      ahora: AHORA - DIA,
      versionRutinaId: "v-t",
      diaDeRutina: 0,
      fotoPlan: dias[0]?.ejercicios.map(({ descansoSeg: _d, ...e }) => e) ?? [],
      chequeoZonas: [],
    });
    const otra = await nuevaBase();
    await importar(otra, await exportar(db));
    expect((await otra.versionesRutina.get("v-t"))?.dias).toEqual(dias);
    await esperarIguales(db, otra);
  });

  it("TST-F9-041 la sesión que cambió el ejercicio por tiempo por su alternativa por repeticiones vuelve igual", async () => {
    const db = await nuevaBase();
    await guardarPropio(db, await leerGeneracion(db), PLANCHA_LARGA);
    const dia = [{ ejercicioId: "p-plancha", series: 3, repsMin: 300, repsMax: 600, descansoSeg: 60 }];
    await guardarRutina(db, await leerGeneracion(db), {
      rutina: { id: "r-t", nombre: "Con tiempo", origen: "propia" },
      versionId: "v-t",
      planId: "p-t",
      dias: [{ nombre: "A", ejercicios: dia }],
      diasSemana: [1],
      ahora: AHORA - 2 * DIA,
    });
    // Con dolor lumbar 5 la sesión cambia la plancha por una alternativa del mismo patrón, que va por repeticiones y
    // conserva el rango del original (`adaptarDia`).
    const perfil = { experiencia: "intermedio", lugar: "gimnasio", equipo: [], zonasSensibles: ["lumbar"] } as never;
    const adaptada = adaptarDia({ lumbar: 5 }, dia, {
      perfil,
      tests: [],
      bloqueados: [],
      biblioteca: [...BIBLIOTECA, propioComoFicha(PLANCHA_LARGA)],
    });
    const sustituto = adaptada.ejercicios[0];
    expect(sustituto?.ejercicioId).not.toBe("p-plancha");
    expect(modoDe(sustituto?.ejercicioId ?? "")).toBe("reps");
    await empezarSesion(await ctx(db), {
      id: "s-t",
      tipo: "fuerza",
      ahora: AHORA - DIA,
      versionRutinaId: "v-t",
      diaDeRutina: 0,
      fotoPlan: adaptada.ejercicios.map(({ descansoSeg: _d, ...e }) => e),
      chequeoZonas: ["lumbar:5"],
    });
    const otra = await nuevaBase();
    await importar(otra, await exportar(db));
    expect((await otra.sesiones.get("s-t"))?.fotoPlan[0]).toMatchObject({ repsMin: 300, repsMax: 600 });
    await esperarIguales(db, otra);
  });

  it.each([
    ["un ejercicio por repeticiones con 101", "versionesRutina", "EJ-001", 8, 101, "ejercicios"],
    ["un ejercicio propio por tiempo con 601 s", "versionesRutina", "p-plancha", 300, 601, "ejercicios"],
    ["la foto de un ejercicio por repeticiones con 300", "sesiones", "EJ-001", 300, 300, "fotoPlan"],
    ["la foto de un ejercicio propio por tiempo con 601 s", "sesiones", "p-plancha", 601, 601, "fotoPlan"],
  ])("TST-F9-042 %s rechaza el archivo entero", async (_t, tabla, ejercicioId, repsMin, repsMax, campo) => {
    const archivo = await archivoBase();
    archivo.datos.ejerciciosPropios = [PLANCHA_LARGA];
    const version = archivo.datos.versionesRutina?.[0] as { dias: { ejercicios: Record<string, unknown>[] }[] };
    if (tabla === "versionesRutina")
      Object.assign(version.dias[0]?.ejercicios[0] ?? {}, { ejercicioId, repsMin, repsMax });
    else
      archivo.datos.sesiones = [
        {
          id: "s-x",
          tipo: "fuerza",
          diaLogico: "2026-12-11",
          inicio: AHORA - DIA,
          fin: AHORA - DIA + 3_600_000,
          creadaEn: AHORA - DIA,
          estado: "completa",
          versionRutinaId: "v-1",
          diaDeRutina: 0,
          fotoPlan: [{ ejercicioId, series: 3, repsMin, repsMax }],
          marcasHecho: [],
          chequeoZonas: [],
          cerradaSola: false,
          cargadaDespues: false,
        },
      ];
    expect(errorDe(JSON.stringify(archivo))).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla, campo });
  });

  it("TST-F9-042 una foto por repeticiones con 300 a 600 no entra si el día de su rutina no tiene un ejercicio por tiempo con ese rango", async () => {
    const archivo = await archivoBase();
    archivo.datos.ejerciciosPropios = [PLANCHA_LARGA];
    const version = archivo.datos.versionesRutina?.[0] as { dias: { ejercicios: Record<string, unknown>[] }[] };
    // El día tiene la plancha con 300 a 500: una foto de 300 a 600 no sale de cambiarla por su alternativa.
    version.dias[0]?.ejercicios.push({
      ejercicioId: "p-plancha",
      series: 3,
      repsMin: 300,
      repsMax: 500,
      descansoSeg: 60,
    });
    archivo.datos.sesiones = [
      {
        id: "s-x",
        tipo: "fuerza",
        diaLogico: "2026-12-11",
        inicio: AHORA - DIA,
        fin: null,
        creadaEn: AHORA - DIA,
        estado: "en curso",
        versionRutinaId: "v-1",
        diaDeRutina: 0,
        fotoPlan: [{ ejercicioId: "EJ-058", series: 3, repsMin: 300, repsMax: 600 }],
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
      },
    ];
    expect(errorDe(JSON.stringify(archivo))).toMatchObject({ tabla: "sesiones", campo: "fotoPlan" });
  });
});

describe("`meta` con claves permitidas (A12, REQ-F9-14)", () => {
  it("TST-F9-043 las claves que escribe la app vuelven iguales y una clave desconocida se descarta sin rechazar el archivo", async () => {
    const db = await nuevaBase();
    await descartarRecordatorio(db, await leerGeneracion(db), AHORA - DIA);
    await cerrarAvisos(db, await leerGeneracion(db), { nivel: 7, rangos: { fuerza: "B" } }, ["L01", "L03"]);
    await descartarRetest(db, await leerGeneracion(db), "2026-12-07");
    const archivo = JSON.parse(await exportar(db)) as ArchivoDatos;
    archivo.datos.meta?.push({ clave: "loQueSea", valor: { mucho: "texto" } });
    const otra = await nuevaBase();
    await importar(otra, JSON.stringify(archivo));
    expect(await otra.meta.get("loQueSea")).toBeUndefined();
    await esperarIguales(db, otra);
    expect(CLAVES_META_DEL_ARCHIVO).not.toContain("persistencia");
  });

  it.each([
    ["un recordatorio pospuesto hasta dentro de 300 años", "recordatorioExportarHasta", AHORA + 300 * 365 * DIA],
    ["un recordatorio pospuesto 9 días", "recordatorioExportarHasta", AHORA + 9 * DIA],
    ["un nivel festejado más alto que el máximo", "ultimoFestejado", { nivel: NIVEL_MAXIMO + 1 }],
    ["un rango festejado que no existe", "ultimoFestejado", { nivel: 3, rangos: { fuerza: "Z" } }],
    ["logros avisados que no son una lista de textos", "logrosAvisados", "L01"],
    ["una semana de re-test que no es un día", "retestDescartado", "pronto"],
    ["un inicio sin la lista de respondidas", "inicio", { aviso: null, respondidas: "todas" }],
  ])("TST-F9-044 %s se descarta y el archivo entra igual", async (_t, clave, valor) => {
    const archivo = await archivoBase();
    archivo.datos.meta = [
      ...((archivo.datos.meta ?? []) as { clave: string }[]).filter((f) => f.clave !== clave),
      { clave, valor },
    ];
    const otra = await nuevaBase();
    await importar(otra, JSON.stringify(archivo));
    expect(await otra.meta.get(clave)).toBeUndefined();
  });

  it("TST-F9-044 con el recordatorio enorme descartado, el recordatorio de exportar vuelve a aparecer a los 30 días", async () => {
    const archivo = await archivoBase();
    archivo.datos.meta = [
      ...((archivo.datos.meta ?? []) as { clave: string }[]).filter((f) => f.clave !== "recordatorioExportarHasta"),
      { clave: "recordatorioExportarHasta", valor: Number.MAX_SAFE_INTEGER },
    ];
    const otra = await nuevaBase();
    await importar(otra, JSON.stringify(archivo));
    // La importación cuenta como exportación: a los 31 días el recordatorio rige otra vez.
    expect(await leerRecordatorio(otra, AHORA + 31 * DIA)).toBe(true);
  });
});

describe("tope de 50 MB (A13, REQ-F9-14)", () => {
  it("TST-F9-045 un archivo de 30 MB, más que el tope de antes, se importa", async () => {
    const texto = JSON.stringify(await archivoBase());
    const grande = texto + " ".repeat(30 * 1024 * 1024 - texto.length);
    expect(grande.length).toBeGreaterThan(10 * 1024 * 1024);
    expect(() => prepararImportacion(grande, { ahora: AHORA })).not.toThrow();
  });

  it("TST-F9-046 un archivo de más de 50 MB se rechaza por tamaño", async () => {
    expect(LIMITE_ARCHIVO_BYTES).toBe(50 * 1024 * 1024);
    const texto = JSON.stringify(await archivoBase());
    expect(errorDe(texto + " ".repeat(LIMITE_ARCHIVO_BYTES + 1 - texto.length))).toMatchObject({
      codigo: "ARGFIT-D2-TAMANO",
    });
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Invariante (TST-F9-049): lo que aceptan los validadores de la pantalla y del dominio, escrito y exportado con la
// propia app, se importa sin error y da lo mismo.
// ---------------------------------------------------------------------------------------------------------------

const CON_KG = BIBLIOTECA.filter((e) => typeof e.paso === "number").map((e) => e.id);
const DE_CATALOGO = BIBLIOTECA.filter((e) => e.tipo === "fuerza").map((e) => e.id);
/** Un valor de la grilla de 0,25 kg entre `min` y `max` (en kg), como los escribe la ficha. */
const kgEnGrilla = (min: number, max: number) => fc.integer({ min: min * 4, max: max * 4 }).map((n) => n / 4);

const arbPropio = (i: number) =>
  fc
    .record({
      modo: fc.constantFrom<ModoEjercicio>("reps", "segundos"),
      paso: kgEnGrilla(0.25, 5),
      zonas: fc.oneof(fc.constant<string[]>(["ninguna"]), fc.subarray<string>([...ZONAS_CARGA], { minLength: 1 })),
    })
    .map(
      (p): EjercicioPropio => ({
        id: `p-${i}`,
        nombre: `Propio ${i}`,
        tipo: "fuerza",
        patron: "core",
        equipo: "ninguno",
        modo: p.modo,
        paso: Math.round(p.paso * 100),
        zonasCargaAlta: p.zonas,
      }),
    );

/** Un ejercicio de rutina dentro de los rangos de su modo (REQ-F4-03), como los arma el editor. */
const arbEjercicio = (ids: readonly string[], propios: readonly EjercicioPropio[]) =>
  fc
    .record({
      ejercicioId: fc.constantFrom(...ids),
      series: fc.integer({ min: 1, max: 10 }),
      a: fc.double({ min: 0, max: 1, noNaN: true }),
      b: fc.double({ min: 0, max: 1, noNaN: true }),
      descansoSeg: fc.integer({ min: 0, max: 600 }),
    })
    .map(({ ejercicioId, series, a, b, descansoSeg }) => {
      const tope = modoDe(ejercicioId, propios) === "segundos" ? SEGUNDOS_MAX : REPS_MAX;
      const repsMin = 1 + Math.floor(a * (tope - 1));
      const repsMax = repsMin + Math.floor(b * (tope - repsMin));
      return { ejercicioId, series, repsMin, repsMax, descansoSeg };
    });

const arbEscenario = fc
  .array(fc.constant(0), { maxLength: 3 })
  .chain((ps) => fc.tuple(...ps.map((_, i) => arbPropio(i))))
  .chain((propios) => {
    const ids = [...DE_CATALOGO.slice(0, 40), ...propios.map((p) => p.id)];
    return fc.record({
      propios: fc.constant(propios),
      ajustes: fc.uniqueArray(
        fc.record({
          ejercicioId: fc.constantFrom(...CON_KG),
          paso: fc.option(kgEnGrilla(0.25, 5), { nil: null }),
          cargaMinima: fc.option(kgEnGrilla(0, 500), { nil: null }),
        }),
        { selector: (a) => a.ejercicioId, maxLength: 4 },
      ),
      dias: fc.array(fc.record({ ejercicios: fc.array(arbEjercicio(ids, propios), { minLength: 1, maxLength: 4 }) }), {
        minLength: 1,
        maxLength: 6,
      }),
      dia: fc.nat(),
      dolorLumbar: fc.integer({ min: 0, max: 6 }),
      recordatorio: fc.option(fc.integer({ min: AHORA - 60 * DIA, max: AHORA }), { nil: null }),
      marca: fc.option(
        fc.record({
          nivel: fc.integer({ min: 1, max: NIVEL_MAXIMO }),
          fuerza: fc.option(fc.constantFrom("E", "D", "C", "B", "A", "S"), { nil: undefined }),
        }),
        { nil: null },
      ),
      logros: fc.uniqueArray(fc.constantFrom("L01", "L02", "L03", "L10"), { maxLength: 3 }),
      retest: fc.option(fc.integer({ min: 0, max: 400 }), { nil: null }),
    });
  });

describe("invariante: el respaldo propio se importa y da lo mismo (REQ-F9-14)", () => {
  it("TST-F9-049 lo que aceptan los validadores, exportado con la app, se importa sin error y da los mismos datos", async () => {
    await fc.assert(
      fc.asyncProperty(arbEscenario, async (e) => {
        const db = await nuevaBase();
        const gen = () => leerGeneracion(db);
        for (const p of e.propios) await guardarPropio(db, await gen(), p);
        for (const a of e.ajustes) {
          // Lo que la ficha deja guardar (`validarPaso` y `validarCargaMinima`).
          const paso = a.paso === null ? null : validarPaso(a.paso);
          const minima = a.cargaMinima === null ? null : validarCargaMinima(a.cargaMinima);
          if (paso?.ok === false || minima?.ok === false) throw new Error("generador fuera de la pantalla");
          await guardarAjuste(db, await gen(), {
            ejercicioId: a.ejercicioId,
            paso: paso === null ? null : paso.centesimas,
            cargaMinima: minima === null ? null : minima.centesimas,
          });
        }
        const dias: DiaRutina[] = e.dias.map((d, i) => ({ nombre: `Día ${i + 1}`, ejercicios: d.ejercicios }));
        expect(validarRutinaPropia({ nombre: "Mía", dias }, (id) => modoDe(id, e.propios)).ok).toBe(true);
        await guardarRutina(db, await gen(), {
          rutina: { id: "r-p", nombre: "Mía", origen: "propia" },
          versionId: "v-p",
          planId: "p-p",
          dias,
          diasSemana: diasPropuestos(dias.length),
          ahora: AHORA - 3 * DIA,
        });
        // La sesión del día, adaptada al dolor lumbar como al empezarla (`adaptarDia`).
        const indice = e.dia % dias.length;
        const perfil = {
          experiencia: "intermedio",
          lugar: "gimnasio",
          equipo: [],
          zonasSensibles: ["lumbar"],
        } as never;
        const adaptada = adaptarDia({ lumbar: e.dolorLumbar }, dias[indice]?.ejercicios ?? [], {
          perfil,
          tests: [],
          bloqueados: [],
          biblioteca: [...BIBLIOTECA, ...e.propios.map(propioComoFicha)],
        });
        await empezarSesion(await ctx(db), {
          id: "s-p",
          tipo: "fuerza",
          ahora: AHORA - 2 * DIA,
          versionRutinaId: "v-p",
          diaDeRutina: indice,
          fotoPlan: adaptada.ejercicios.map(({ descansoSeg: _d, ...x }) => x),
          chequeoZonas: [`lumbar:${e.dolorLumbar}`],
        });
        if (e.recordatorio !== null) await descartarRecordatorio(db, await gen(), e.recordatorio);
        if (e.marca !== null) {
          const rangos = e.marca.fuerza === undefined ? {} : { fuerza: e.marca.fuerza };
          await cerrarAvisos(db, await gen(), { nivel: e.marca.nivel, rangos }, e.logros);
        }
        if (e.retest !== null) {
          const lunes = new Date(2025, 11, 1 + 7 * (e.retest % 50));
          const semana = `${lunes.getFullYear()}-${String(lunes.getMonth() + 1).padStart(2, "0")}-${String(lunes.getDate()).padStart(2, "0")}`;
          await descartarRetest(db, await gen(), semana);
        }
        const otra = await nuevaBase();
        await importar(otra, await exportar(db));
        await esperarIguales(db, otra);
        for (const b of bases.splice(0)) {
          b.close();
          await b.delete();
        }
      }),
      { numRuns: 40 },
    );
  }, 120_000);
});
