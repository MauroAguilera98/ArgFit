// REQ-F9-14 · REQ-F5-27 · TST-F9-039 · TST-F9-040 · TST-F9-041 · TST-F9-042 · TST-F9-043 · TST-F9-044 · TST-F9-045 · TST-F9-046 · TST-F9-049 · TST-F9-053 · TST-F9-054 · TST-F9-055 · TST-F9-056 · TST-F9-057 · TST-F9-058 · TST-F9-059 · TST-F9-060 · TST-F9-061 · TST-F9-062 · TST-F9-063 · TASK-D2-08
// @vitest-environment jsdom
// En `app/` porque arma la sesión con `adaptarDia` y las fichas de los propios (`features/`), como `cargarSesion`.
// Todo respaldo que la propia app escribe se vuelve a importar (REQ-F9-14, DES-D2-04): el peso más liviano hasta 500 kg
// (A1), los ejercicios por tiempo hasta 600 s también en la foto del plan (A2), `meta` con claves permitidas (A12), el tope
// de 50 MB (A13) y, con fast-check, la ida y vuelta de lo que aceptan los validadores de la pantalla y del dominio.
import "fake-indexeddb/auto";
import fc from "fast-check";
import { afterEach, describe, expect, it } from "vitest";
import { APTITUD, AVISO_VERSION } from "../catalogo/aviso";
import { BIBLIOTECA, UNILATERALES, ZONAS_CARGA } from "../catalogo/biblioteca";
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
import {
  aceptarAviso,
  guardarAptitud,
  guardarMayorDeEdad,
  leerEstadoInicio,
  marcarRecomendacionVista,
  responderPerfil,
} from "../data/inicio";
import type { ArchivoDatos } from "../data/migraciones";
import { descartarRecordatorio, leerRecordatorio } from "../data/persistencia";
import { cerrarAvisos, leerAvisos } from "../data/progreso";
import { guardarRutina } from "../data/rutinas";
import { guardarSerie, idDeSerie } from "../data/series";
import { empezarSesion } from "../data/sesiones";
import { descartarRetest } from "../data/tests";
import { adaptarDia } from "../domain/adaptarDia";
import { diasPropuestos } from "../domain/dias";
import { IDS_LOGROS } from "../domain/logros";
import { festejoPendiente, fusionarMarca } from "../domain/personaje";
import { CAMPOS_PERFIL, perfilListo, primeraSinResponder, type RespuestaPerfil } from "../domain/puedeEntrenar";
import { type DiaRutina, modoDe, REPS_MAX, SEGUNDOS_MAX, validarRutinaPropia } from "../domain/rutinaPropia";
import type { EjercicioPropio, ModoCarga, ModoEjercicio, Serie } from "../domain/tipos";
import { PASARON_A_SEGUNDOS } from "../domain/unidadesCatalogo";
import { NIVEL_MAXIMO } from "../domain/xp";
import { propioComoFicha } from "../features/biblioteca/buscar";
import { mensajeDeImportacion } from "../features/datos/MisDatos";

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

  it("TST-F9-039 todo peso más liviano y todo salto de peso que la ficha deja guardar se importa", async () => {
    const archivo = await archivoBase();
    // Toda la grilla de la ficha, en centésimas: carga mínima de 0 a 500 kg y paso de 0,25 a 5 kg, de a 0,25 kg.
    const minimas = Array.from({ length: 50_000 / 25 + 1 }, (_, i) => i * 25);
    const pasos = Array.from({ length: 20 }, (_, i) => (i + 1) * 25);
    for (const c of minimas) expect(validarCargaMinima(c / 100), `${c}`).toEqual({ ok: true, centesimas: c });
    for (const c of pasos) expect(validarPaso(c / 100), `${c}`).toEqual({ ok: true, centesimas: c });
    // Un archivo por tanda: un ajuste por ejercicio con kg, cada uno con un valor distinto de la grilla.
    for (let desde = 0; desde < minimas.length; desde += CON_KG.length) {
      archivo.datos.ajustesEjercicio = CON_KG.slice(0, minimas.length - desde).map((ejercicioId, i) => ({
        ejercicioId,
        paso: pasos[(desde + i) % pasos.length] ?? null,
        cargaMinima: minimas[desde + i] ?? null,
      }));
      expect(() => prepararImportacion(JSON.stringify(archivo), { ahora: AHORA }), `desde ${desde}`).not.toThrow();
    }
  });

  /** Un archivo con un solo ajuste de equipo, con el valor del caso en el campo del caso. */
  const conAjuste = async (campo: string, centesimas: number): Promise<string> => {
    const archivo = await archivoBase();
    archivo.datos.ajustesEjercicio = [
      campo === "paso"
        ? { ejercicioId: "EJ-020", paso: centesimas, cargaMinima: null }
        : { ejercicioId: "EJ-020", paso: null, cargaMinima: centesimas },
    ];
    return JSON.stringify(archivo);
  };

  // Un `it` por caso, con el id en el título, así la matriz (`npm run specs:matriz`) asocia cada uno a TST-F9-040.
  const FUERA_DE_LA_FICHA: readonly [string, "paso" | "cargaMinima", number, number][] = [
    ["un peso más liviano de más de 500 kg (500,25 kg)", "cargaMinima", 50_025, 500.25],
    ["un peso más liviano fuera de la grilla de 0,25 kg (25,01 kg)", "cargaMinima", 2501, 25.01],
    ["un peso más liviano con media centésima (0,125 kg)", "cargaMinima", 12.5, 0.125],
    ["un salto de peso fuera de la grilla de 0,25 kg (0,26 kg)", "paso", 26, 0.26],
  ];
  for (const [caso, campo, centesimas, kg] of FUERA_DE_LA_FICHA)
    it(`TST-F9-040 ${caso}, que la ficha no deja guardar, rechaza el archivo entero`, async () => {
      const e = errorDe(await conAjuste(campo, centesimas));
      expect(e).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "ajustesEjercicio", campo });
      expect((campo === "paso" ? validarPaso(kg) : validarCargaMinima(kg)).ok).toBe(false);
    });

  // Los validadores de la ficha toleran 1e-6 en kg × 100 (el texto en kg pasa por coma flotante), pero lo guardado es
  // el entero que devuelven: un número del archivo que no es ese entero no lo escribe la app y quedaría fuera de la grilla.
  const CASI_EN_LA_GRILLA: readonly [string, "paso" | "cargaMinima", number][] = [
    ["un peso más liviano de 2500,0000001 centésimas", "cargaMinima", 2500.0000001],
    ["un peso más liviano de 2000,0000005 centésimas", "cargaMinima", 2000.0000005],
    ["un peso más liviano de 1e-7 centésimas", "cargaMinima", 1e-7],
    ["un salto de peso de 25,0000001 centésimas", "paso", 25.0000001],
  ];
  for (const [caso, campo, centesimas] of CASI_EN_LA_GRILLA)
    it(`TST-F9-040 ${caso}, que la tolerancia del validador aceptaría, rechaza el archivo entero`, async () => {
      // El validador lo da por bueno (con otro número de centésimas): por eso no alcanza con su `ok`.
      const v = campo === "paso" ? validarPaso(centesimas / 100) : validarCargaMinima(centesimas / 100);
      expect(v.ok).toBe(true);
      expect(v.ok && v.centesimas).not.toBe(centesimas);
      const e = errorDe(await conAjuste(campo, centesimas));
      expect(e).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "ajustesEjercicio", campo });
    });

  it("TST-F9-040 la capa de datos de la ficha (`guardarAjuste`) tampoco guarda 2500,0000001 ni 25,0000001 centésimas", async () => {
    const db = await nuevaBase();
    const ajuste = { ejercicioId: "EJ-020", paso: null, cargaMinima: null };
    await expect(guardarAjuste(db, await leerGeneracion(db), { ...ajuste, cargaMinima: 2500.0000001 })).rejects.toThrow(
      "ARGFIT-F2-MINIMA",
    );
    await expect(guardarAjuste(db, await leerGeneracion(db), { ...ajuste, paso: 25.0000001 })).rejects.toThrow(
      "ARGFIT-F2-PASO",
    );
    expect(await db.ajustesEjercicio.count()).toBe(0);
    // Los vecinos exactos sí se guardan: lo que se rechaza es el número que no es la centésima entera.
    await guardarAjuste(db, await leerGeneracion(db), { ...ajuste, paso: 25, cargaMinima: 2500 });
    expect(await db.ajustesEjercicio.get("EJ-020")).toEqual({ ...ajuste, paso: 25, cargaMinima: 2500 });
  });
});

describe("el salto de peso de un ejercicio propio, como lo deja guardar su pantalla (REQ-F9-14)", () => {
  /** Un archivo con un ejercicio propio con ese salto de peso, en centésimas. */
  const conPropio = async (paso: number): Promise<string> => {
    const archivo = await archivoBase();
    archivo.datos.ejerciciosPropios = [{ ...PLANCHA_LARGA, paso }];
    return JSON.stringify(archivo);
  };

  it("TST-F9-039 todo salto de peso de un ejercicio propio que deja guardar su pantalla (de 0,25 a 5 kg, de a 0,25) se importa", async () => {
    for (let paso = 25; paso <= 500; paso += 25) {
      // La pantalla del ejercicio propio (`EjercicioPropio.tsx`) valida con `validarPaso` y guarda sus centésimas.
      expect(validarPaso(paso / 100), `${paso}`).toEqual({ ok: true, centesimas: paso });
      const texto = await conPropio(paso);
      expect(() => prepararImportacion(texto, { ahora: AHORA }), `${paso}`).not.toThrow();
    }
  });

  const PASOS_PROPIOS_FUERA: readonly [string, number][] = [
    ["0,26 kg", 26],
    ["1,30 kg", 130],
    ["4,99 kg", 499],
    ["0 kg", 0],
    ["5,25 kg", 525],
    ["0,2500000001 kg", 25.00000001],
  ];
  for (const [caso, paso] of PASOS_PROPIOS_FUERA)
    it(`TST-F9-040 un ejercicio propio con un salto de peso de ${caso}, que su pantalla no deja guardar, rechaza el archivo entero`, async () => {
      expect(errorDe(await conPropio(paso))).toMatchObject({
        codigo: "ARGFIT-D2-RANGO",
        tabla: "ejerciciosPropios",
        campo: "paso",
      });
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
      // Sin los isométricos que pasaron a segundos (D143): la alternativa del mismo patrón va por repeticiones.
      biblioteca: [...BIBLIOTECA.filter((e) => !PASARON_A_SEGUNDOS.has(e.id)), propioComoFicha(PLANCHA_LARGA)],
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
        // EJ-060 (dead bug) va por repeticiones; la plancha frontal pasó a segundos (D143).
        fotoPlan: [{ ejercicioId: "EJ-060", series: 3, repsMin: 300, repsMax: 600 }],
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
    await cerrarAvisos(db, await leerGeneracion(db), { nivel: 7, rangos: { fuerza: "B" } }, [
      "sesiones-1",
      "rango-fuerza-B",
    ]);
    await descartarRetest(db, await leerGeneracion(db), "2026-12-07");
    const archivo = JSON.parse(await exportar(db)) as ArchivoDatos;
    archivo.datos.meta?.push({ clave: "loQueSea", valor: { mucho: "texto" } });
    const otra = await nuevaBase();
    await importar(otra, JSON.stringify(archivo));
    expect(await otra.meta.get("loQueSea")).toBeUndefined();
    await esperarIguales(db, otra);
    expect(CLAVES_META_DEL_ARCHIVO).not.toContain("persistencia");
  });

  /** Un archivo de la app con estas filas de `meta` en lugar de las que traía con la misma clave. */
  const conMeta = async (filas: { clave: string; valor: unknown }[]): Promise<string> => {
    const archivo = await archivoBase();
    const claves = filas.map((f) => f.clave);
    archivo.datos.meta = [
      ...((archivo.datos.meta ?? []) as { clave: string }[]).filter((f) => !claves.includes(f.clave)),
      ...filas,
    ];
    return JSON.stringify(archivo);
  };
  const metaImportada = async (texto: string, clave: string): Promise<unknown> => {
    const otra = await nuevaBase();
    await importar(otra, texto);
    return (await otra.meta.get(clave as never))?.valor;
  };

  it("TST-F9-043 de cada preferencia con campos de más se guardan solo los campos que escribe la app", async () => {
    const relleno = "x".repeat(1000);
    const texto = await conMeta([
      {
        clave: "inicio",
        valor: {
          aviso: { version: "1", fecha: AHORA - DIA, relleno },
          respondidas: [],
          recomendacionVista: null,
          relleno,
        },
      },
      { clave: "ultimoFestejado", valor: { nivel: 4, rangos: { fuerza: "C" }, relleno } },
      { clave: "chequeoDescanso", valor: { diaLogico: "2026-12-11", chequeo: { lumbar: 3 }, relleno } },
    ]);
    expect(await metaImportada(texto, "inicio")).toEqual({
      aviso: { version: "1", fecha: AHORA - DIA },
      respondidas: [],
      recomendacionVista: null,
    });
    expect(await metaImportada(texto, "ultimoFestejado")).toEqual({ nivel: 4, rangos: { fuerza: "C" } });
    expect(await metaImportada(texto, "chequeoDescanso")).toEqual({ diaLogico: "2026-12-11", chequeo: { lumbar: 3 } });
  });

  it("TST-F9-043 los logros avisados se guardan con solo los ids de logros que existen, hasta todos los logros", async () => {
    const todos = [...IDS_LOGROS].sort();
    expect(await metaImportada(await conMeta([{ clave: "logrosAvisados", valor: todos }]), "logrosAvisados")).toEqual(
      todos,
    );
    // Un id que no es de un logro (o repetido) no se guarda; los demás sí, en orden, como los escribe `cerrarAvisos`.
    const mezcla = ["racha-4", "inventado", "sesiones-1", "racha-4"];
    expect(await metaImportada(await conMeta([{ clave: "logrosAvisados", valor: mezcla }]), "logrosAvisados")).toEqual([
      "racha-4",
      "sesiones-1",
    ]);
  });

  it("TST-F9-044 más logros avisados que logros existen se descartan y el archivo entra igual", async () => {
    const demasiados = [...IDS_LOGROS, ...Array.from({ length: 1 }, (_, i) => `relleno-${i}`)];
    expect(demasiados.length).toBe(IDS_LOGROS.size + 1);
    const texto = await conMeta([{ clave: "logrosAvisados", valor: demasiados }]);
    expect(await metaImportada(texto, "logrosAvisados")).toBeUndefined();
    const muchos = Array.from({ length: 100_000 }, () => "sesiones-1");
    expect(await metaImportada(await conMeta([{ clave: "logrosAvisados", valor: muchos }]), "logrosAvisados")).toBe(
      undefined,
    );
  });

  it.each([
    ["un recordatorio pospuesto hasta dentro de 300 años", "recordatorioExportarHasta", AHORA + 300 * 365 * DIA],
    ["un recordatorio pospuesto 9 días", "recordatorioExportarHasta", AHORA + 9 * DIA],
    ["un nivel festejado más alto que el máximo", "ultimoFestejado", { nivel: NIVEL_MAXIMO + 1 }],
    ["un rango festejado que no existe", "ultimoFestejado", { nivel: 3, rangos: { fuerza: "Z" } }],
    ["logros avisados que no son una lista de textos", "logrosAvisados", "sesiones-1"],
    ["una semana de re-test que no es un día", "retestDescartado", "pronto"],
    // `descartarRetest` guarda el lunes de la semana: el martes 2026-12-08 no lo escribe la app.
    ["una semana de re-test que no es un lunes", "retestDescartado", "2026-12-08"],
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

  it("TST-F9-043 una clave con nombre de propiedad de objeto (constructor, toString, hasOwnProperty, __proto__) no se copia y el archivo entra igual", async () => {
    const raras = ["constructor", "toString", "hasOwnProperty", "__proto__"];
    const texto = await conMeta(raras.map((clave) => ({ clave, valor: { nivel: 3 } })));
    const otra = await nuevaBase();
    await importar(otra, texto);
    for (const clave of raras) expect(await otra.meta.get(clave as never), clave).toBeUndefined();
    expect(await otra.plan.count()).toBe(1);
  });

  /** Un respaldo de la app con el inicio escrito por sus funciones: aviso, edad, aptitud, recomendación vista y respuestas. */
  const conInicio = async (): Promise<{ db: ArgFitDb; archivo: ArchivoDatos }> => {
    const db = await nuevaBase();
    await aceptarAviso(db, await leerGeneracion(db), AVISO_VERSION, AHORA - 3 * DIA);
    await guardarMayorDeEdad(db, await leerGeneracion(db), 30, AHORA - 3 * DIA);
    const respuestas = APTITUD.preguntas.map((_, i) => i === 0);
    await guardarAptitud(db, await leerGeneracion(db), respuestas, AHORA - 2 * DIA, "apt-1");
    await marcarRecomendacionVista(db, await leerGeneracion(db), "apt-1");
    await responderPerfil(db, await leerGeneracion(db), { campo: "sexo", valor: "mujer" });
    await responderPerfil(db, await leerGeneracion(db), { campo: "objetivo", valor: "fuerza" });
    return { db, archivo: JSON.parse(await exportar(db)) as ArchivoDatos };
  };
  const conInicioCambiado = (archivo: ArchivoDatos, valor: unknown): string => {
    archivo.datos.meta = [
      ...((archivo.datos.meta ?? []) as { clave: string }[]).filter((f) => f.clave !== "inicio"),
      { clave: "inicio", valor },
    ];
    return JSON.stringify(archivo);
  };

  it("TST-F9-043 el inicio que escribe la app (aviso, preguntas respondidas y recomendación vista) vuelve igual", async () => {
    const { db, archivo } = await conInicio();
    const escrito = (await db.meta.get("inicio"))?.valor;
    expect(escrito).toEqual({
      aviso: { version: AVISO_VERSION, fecha: AHORA - 3 * DIA },
      respondidas: ["sexo", "objetivo"],
      recomendacionVista: "apt-1",
    });
    const otra = await nuevaBase();
    await importar(otra, JSON.stringify(archivo));
    expect((await otra.meta.get("inicio"))?.valor).toEqual(escrito);
  });

  it("TST-F9-043 una recomendación vista que no es de ninguna aptitud del archivo no se guarda y el inicio entra sin ella", async () => {
    for (const recomendacionVista of ["no-es-aptitud", 42]) {
      const { archivo } = await conInicio();
      const aviso = { version: AVISO_VERSION, fecha: AHORA - 3 * DIA };
      const texto = conInicioCambiado(archivo, { aviso, respondidas: ["sexo"], recomendacionVista });
      const otra = await nuevaBase();
      await importar(otra, texto);
      expect((await otra.meta.get("inicio"))?.valor, String(recomendacionVista)).toEqual({
        aviso,
        respondidas: ["sexo"],
      });
    }
  });

  const aviso = { version: "1", fecha: AHORA - 3 * DIA };
  it.each<[string, unknown, string[]]>([
    ["respondidas con un texto de 5 MB", ["x".repeat(5 * 1024 * 1024)], []],
    ["200.000 respondidas", Array.from({ length: 200_000 }, () => "objetivo"), ["objetivo"]],
    ["una pregunta respondida que no existe", ["objetivo", "inventada"], ["objetivo"]],
    ["una pregunta respondida repetida", ["objetivo", "sexo", "objetivo"], ["objetivo", "sexo"]],
    // La preferencia de series de aproximación no es una pregunta: `responderPerfil` no la anota.
    ["la preferencia de series de aproximación", ["sexo", "seriesAproximacion", "objetivo"], ["sexo", "objetivo"]],
    ["respondidas que no son textos", [1, null, { campo: "sexo" }, ["objetivo"], "sexo"], ["sexo"]],
    ["respondidas que no son una lista", "todas", []],
  ])(
    "TST-F9-044 un inicio con %s conserva el aviso y la recomendación vista, y de las respondidas quedan las preguntas del cuestionario sin repetir, en su orden",
    async (_t, respondidas, quedan) => {
      const { archivo } = await conInicio();
      const otra = await nuevaBase();
      await importar(otra, conInicioCambiado(archivo, { aviso, respondidas, recomendacionVista: "apt-1" }));
      expect((await otra.meta.get("inicio"))?.valor).toEqual({
        aviso,
        respondidas: quedan,
        recomendacionVista: "apt-1",
      });
      expect((await otra.perfil.get("yo"))?.objetivo).toBe("fuerza");
    },
  );

  it.each<[string, unknown]>([
    ["un texto", "hola"],
    ["un número", 42],
    ["una lista", []],
    ["nulo", null],
    ["un booleano", true],
  ])("TST-F9-044 un inicio que no es un objeto (%s) se descarta y el archivo entra igual", async (_t, valor) => {
    const { archivo } = await conInicio();
    const otra = await nuevaBase();
    await importar(otra, conInicioCambiado(archivo, valor));
    expect(await otra.meta.get("inicio")).toBeUndefined();
    expect((await otra.perfil.get("yo"))?.objetivo).toBe("fuerza");
  });

  it.each([
    ["un aviso de 1 MB", { aviso: { ...aviso, version: "1".repeat(1024 * 1024) }, respondidas: [] }],
    ["un aviso de una versión que no existe", { aviso: { ...aviso, version: "2" }, respondidas: [] }],
    ["un aviso sin fecha", { aviso: { version: "1" }, respondidas: [] }],
    ["un inicio con el aviso nulo", { aviso: null, respondidas: ["objetivo"] }],
    ["un inicio sin aviso", { respondidas: ["objetivo"], recomendacionVista: "apt-1" }],
  ])("TST-F9-044 %s, que la app no escribe, descarta el inicio y el archivo entra igual", async (_t, valor) => {
    const { archivo } = await conInicio();
    const otra = await nuevaBase();
    await importar(otra, conInicioCambiado(archivo, valor));
    expect(await otra.meta.get("inicio")).toBeUndefined();
    expect((await otra.perfil.get("yo"))?.objetivo).toBe("fuerza");
  });

  /** Un respaldo de la app dado de alta hace 40 días, con una sesión hecha hace 3: Disciplina mide desde el alta. */
  const conAltaVieja = async (): Promise<ArchivoDatos> => {
    const db = await nuevaBase();
    await aceptarAviso(db, await leerGeneracion(db), AVISO_VERSION, AHORA - 40 * DIA);
    await guardarMayorDeEdad(db, await leerGeneracion(db), 30, AHORA - 40 * DIA);
    await responderPerfil(db, await leerGeneracion(db), { campo: "objetivo", valor: "fuerza" });
    await guardarRutina(db, await leerGeneracion(db), {
      rutina: { id: "r-1", nombre: "Mía", origen: "propia" },
      versionId: "v-1",
      planId: "p-1",
      dias: [
        { nombre: "A", ejercicios: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 }] },
      ],
      diasSemana: [1],
      ahora: AHORA - 40 * DIA,
    });
    await empezarSesion(await ctx(db), {
      id: "s-1",
      tipo: "fuerza",
      ahora: AHORA - 3 * DIA,
      versionRutinaId: "v-1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12 }],
      chequeoZonas: [],
    });
    return JSON.parse(await exportar(db, AHORA - 3 * DIA + 60_000)) as ArchivoDatos;
  };
  const disciplina = async (db: ArgFitDb) =>
    (await db.puntajesMedidos.toArray()).filter((f) => f.atributo === "disciplina").length;
  /**
   * El mismo respaldo sin el inicio y con el aviso del perfil aceptado el día de la sesión (hace 3 días): Disciplina mide
   * desde ahí, con menos filas que desde el alta de hace 40 días. Ninguna versión de la app escribe esas dos fechas
   * distintas; sirve para ver desde qué fecha se miden los puntajes.
   */
  const conAltaReciente = (archivo: ArchivoDatos): ArchivoDatos => {
    const copia = structuredClone(archivo);
    const perfil = copia.datos.perfil?.[0] as { avisoAceptado: { fecha: number } } | undefined;
    if (perfil === undefined) throw new Error("el respaldo no tiene perfil");
    perfil.avisoAceptado.fecha = AHORA - 3 * DIA;
    return copia;
  };
  /** El mismo respaldo con el inicio cambiado por `valor`, o sin el inicio si `valor` es `undefined`. */
  const importadoCon = async (archivo: ArchivoDatos, valor: unknown): Promise<ArgFitDb> => {
    const copia = structuredClone(archivo);
    copia.datos.meta = ((copia.datos.meta ?? []) as { clave: string }[]).filter((f) => f.clave !== "inicio");
    if (valor !== undefined) copia.datos.meta.push({ clave: "inicio", valor } as never);
    const otra = await nuevaBase();
    await importar(otra, JSON.stringify(copia));
    return otra;
  };
  /** Todas las tablas iguales, también los puntajes recalculados; de `meta`, todo salvo lo que fija la importación. */
  const todasIguales = async (a: ArgFitDb, b: ArgFitDb, sin: readonly string[] = []) => {
    const [fa, fb] = [await foto(a), await foto(b)];
    for (const tabla of a.tables.map((t) => t.name).filter((n) => n !== "meta"))
      expect(fb[tabla], tabla).toEqual(fa[tabla]);
    const fuera = ["generacion", "maxAhora", "ultimaExportacion", ...sin];
    const meta = (f: Record<string, unknown[]>) =>
      (f.meta as { clave: string }[]).filter((x) => !fuera.includes(x.clave));
    expect(meta(fb)).toEqual(meta(fa));
  };

  it.each<[string, unknown]>([
    ["1e300", 1e300],
    ["-1e300", -1e300],
    ["9e15, más allá de las fechas que existen", 9e15],
    ["en el año 3000", new Date(3000, 0, 1).getTime()],
    ["negativa", -DIA],
    ["-1", -1],
    ["1,5", 1.5],
    ["con decimales", AHORA - 40 * DIA + 0.5],
    ['en un texto ("x")', "x"],
    ["a 10 años y 2 días de la importación", AHORA + 10 * 365 * DIA + 2 * DIA],
  ])(
    "TST-F9-053 un aviso con la fecha %s, que la app no escribe, descarta el inicio, el archivo entra y todas las tablas quedan como con el respaldo limpio",
    async (_t, fecha) => {
      const archivo = await conAltaVieja();
      const limpio = await importadoCon(archivo, {
        aviso: { version: AVISO_VERSION, fecha: AHORA - 40 * DIA },
        respondidas: ["objetivo"],
        recomendacionVista: null,
      });
      const inicio = { aviso: { version: AVISO_VERSION, fecha }, respondidas: ["objetivo"], recomendacionVista: null };
      const otra = await importadoCon(archivo, inicio);
      expect(await otra.meta.get("inicio")).toBeUndefined();
      // Los puntajes miden desde el aviso del perfil (la misma fecha en un respaldo de la app): solo difiere el inicio.
      await todasIguales(limpio, otra, ["inicio"]);
      expect(await disciplina(otra)).toBeGreaterThan(
        await disciplina(await importadoCon(conAltaReciente(archivo), undefined)),
      );
    },
  );

  it("TST-F9-053 un aviso con una fecha que la app escribe (hace 40 días, o con el reloj adelantado hasta 10 años) se conserva y Disciplina mide desde ella", async () => {
    const archivo = await conAltaVieja();
    const sinInicio = await importadoCon(conAltaReciente(archivo), undefined);
    for (const fecha of [AHORA - 40 * DIA, AHORA + 9 * 365 * DIA]) {
      const inicio = { aviso: { version: AVISO_VERSION, fecha }, respondidas: ["objetivo"], recomendacionVista: null };
      const otra = await importadoCon(archivo, inicio);
      expect((await otra.meta.get("inicio"))?.valor, String(fecha)).toEqual(inicio);
    }
    // Con el alta de hace 40 días, Disciplina tiene filas desde el alta, aunque el perfil diga otra fecha: con la del perfil
    // de hace 3 días tendría menos.
    const conAlta = await importadoCon(conAltaReciente(archivo), {
      aviso: { version: AVISO_VERSION, fecha: AHORA - 40 * DIA },
      respondidas: ["objetivo"],
      recomendacionVista: null,
    });
    expect(await disciplina(conAlta)).toBeGreaterThan(await disciplina(sinInicio));
  });

  /** Avisos de una versión que la app no escribe (TST-F9-054). */
  const VERSIONES_QUE_NO_ESCRIBE: [string, unknown][] = [
    ['con la versión "2", que no existe', "2"],
    ["con la versión numérica 1", 1],
    ["sin versión", undefined],
  ];
  // El id va en la misma línea que el `it`: así lo ve la matriz de trazabilidad.
  for (const [t, version] of VERSIONES_QUE_NO_ESCRIBE) {
    it(`TST-F9-054 aviso ${t}: sin inicio, puntajes desde su fecha`, async () => {
      const archivo = await conAltaVieja();
      const fecha = AHORA - 40 * DIA;
      const limpio = await importadoCon(archivo, {
        aviso: { version: AVISO_VERSION, fecha },
        respondidas: ["objetivo"],
        recomendacionVista: null,
      });
      const otra = await importadoCon(archivo, {
        aviso: { version, fecha },
        respondidas: ["objetivo"],
        recomendacionVista: null,
      });
      expect(await otra.meta.get("inicio")).toBeUndefined();
      // Todas las tablas, también los puntajes y Disciplina desde el alta, como el respaldo limpio; de `meta`, salvo el
      // inicio que se descartó.
      await todasIguales(limpio, otra, ["inicio"]);
      // Desde la fecha del aviso del inicio, no desde la del perfil: con un perfil de hace 3 días, igual mide desde hace 40.
      const reciente = conAltaReciente(archivo);
      const conVersionMala = await importadoCon(reciente, { aviso: { version, fecha }, respondidas: [] });
      expect(await disciplina(conVersionMala)).toBe(await disciplina(limpio));
      expect(await disciplina(conVersionMala)).toBeGreaterThan(
        await disciplina(await importadoCon(reciente, undefined)),
      );
    });
  }

  it("TST-F9-055 un último festejo guardado sin rangos ({ nivel: 8 }) la app lo lee sin rangos festejados, sin romper", async () => {
    // [SUPUESTO] Ninguna versión de la app lo escribe (`cerrarAvisos` y `posturaSinPelvis` guardan siempre los rangos): la
    // tolerancia es para un dato dañado, ya guardado, porque la importación lo descarta (TST-F9-057).
    const otra = await nuevaBase();
    await otra.meta.put({ clave: "ultimoFestejado", valor: { nivel: 8 } });
    // Se lee como sin rangos festejados: subir un rango se festeja, y el nivel 8 ya festejado no.
    const { ultimo } = await leerAvisos(otra);
    expect(ultimo).toEqual({ nivel: 8, rangos: {} });
    const actual = { nivel: 8, rangos: { fuerza: "C" as const } };
    expect(festejoPendiente(actual, ultimo)).toEqual({ nivel: null, rangos: [{ atributo: "fuerza", rango: "C" }] });
    expect(fusionarMarca(actual, ultimo)).toEqual(actual);
    // Con el valor tal cual, sin pasar por la lectura, tampoco rompe.
    expect(festejoPendiente(actual, { nivel: 8 })).toEqual({
      nivel: null,
      rangos: [{ atributo: "fuerza", rango: "C" }],
    });
    expect(fusionarMarca({ nivel: 9, rangos: {} }, { nivel: 8 })).toEqual({ nivel: 9, rangos: {} });
  });

  it("TST-F9-057 un último festejo sin rangos, que ninguna versión de la app escribe, se descarta al importar y el archivo entra", async () => {
    const otra = await nuevaBase();
    await importar(otra, await conMeta([{ clave: "ultimoFestejado", valor: { nivel: 8 } }]));
    expect(await otra.meta.get("ultimoFestejado")).toBeUndefined();
    expect((await leerAvisos(otra)).ultimo).toBeNull();
    // Con rangos, como lo escribe `cerrarAvisos`, vuelve igual (también con los rangos vacíos de `marcaDe`).
    for (const valor of [
      { nivel: 8, rangos: { fuerza: "C" } },
      { nivel: 8, rangos: {} },
    ]) {
      const conRangos = await nuevaBase();
      await importar(conRangos, await conMeta([{ clave: "ultimoFestejado", valor }]));
      expect((await conRangos.meta.get("ultimoFestejado"))?.valor, JSON.stringify(valor)).toEqual(valor);
    }
  });

  it.each<[string, unknown]>([
    ["rangos nulos", { nivel: 5, rangos: null }],
    ["rangos en una lista", { nivel: 5, rangos: ["C"] }],
    ["rangos en un texto", { nivel: 5, rangos: "C" }],
  ])(
    "TST-F9-055 un último festejo con %s se descarta al importar y, ya guardado, la app lo lee sin rangos",
    async (_t, valor) => {
      const otra = await nuevaBase();
      await importar(otra, await conMeta([{ clave: "ultimoFestejado", valor }]));
      expect(await otra.meta.get("ultimoFestejado")).toBeUndefined();
      await otra.meta.put({ clave: "ultimoFestejado", valor });
      const { ultimo } = await leerAvisos(otra);
      expect(ultimo).toEqual({ nivel: 5, rangos: {} });
      expect(() => festejoPendiente({ nivel: 5, rangos: { postura: "D" } }, ultimo)).not.toThrow();
    },
  );

  it("TST-F9-056 de las preguntas respondidas quedan solo las que el perfil respalda y la app vuelve a hacer las demás", async () => {
    // El perfil recién creado por `guardarMayorDeEdad` (`PERFIL_VACIO`), con todas las preguntas marcadas como respondidas.
    const db = await nuevaBase();
    const fecha = AHORA - DIA;
    await aceptarAviso(db, await leerGeneracion(db), AVISO_VERSION, fecha);
    await guardarMayorDeEdad(db, await leerGeneracion(db), 30, fecha);
    const archivo = JSON.parse(await exportar(db)) as ArchivoDatos;
    const aviso = { version: AVISO_VERSION, fecha };
    const otra = await importadoCon(archivo, { aviso, respondidas: [...CAMPOS_PERFIL], recomendacionVista: null });
    const estado = await leerEstadoInicio(otra);
    // Quedan las que el valor vacío también responde (sexo y horario salteados, no trabajar sentado, kg).
    expect(estado.respondidas).toEqual(["sexo", "horario", "sentado", "unidades"]);
    expect(estado.aviso).toEqual(aviso);
    expect(perfilListo(estado.respondidas, estado.perfil?.lugar ?? "")).toBe(false);
    expect(primeraSinResponder(estado.respondidas, estado.perfil?.lugar ?? "")).toBe("objetivo");
    // Con todas respondidas con la app, el respaldo vuelve igual: ninguna se saca.
    const respuestas: RespuestaPerfil[] = [
      { campo: "sexo", valor: "" },
      { campo: "objetivo", valor: "fuerza" },
      { campo: "experiencia", valor: "intermedio", seriesAproximacion: true },
      { campo: "lugar", valor: "casa" },
      { campo: "equipo", valor: ["mancuernas"] },
      { campo: "dias", valor: 3 },
      { campo: "horario", valor: "" },
      { campo: "minutos", valor: 45 },
      { campo: "sentado", valor: false },
      { campo: "zonas", valor: ["ninguna"] },
      { campo: "condiciones", valor: ["ninguna"] },
      { campo: "unidades", valor: "kg" },
    ];
    for (const r of respuestas) await responderPerfil(db, await leerGeneracion(db), r);
    const completa = await nuevaBase();
    await importar(completa, await exportar(db));
    const final = await leerEstadoInicio(completa);
    expect(final.respondidas).toEqual([...CAMPOS_PERFIL]);
    expect(perfilListo(final.respondidas, final.perfil?.lugar ?? "")).toBe(true);
    await esperarIguales(db, completa);
  });

  /** El respaldo de `conAltaVieja` con el aviso aceptado del perfil cambiado por `aviso`. */
  const conAvisoDelPerfil = async (aviso: unknown): Promise<string> => {
    const archivo = await conAltaVieja();
    (archivo.datos.perfil?.[0] as Record<string, unknown>).avisoAceptado = aviso;
    return JSON.stringify(archivo);
  };

  it.each<[string, unknown]>([
    ['de la versión "zzz" con una fecha de 1e300', { version: "zzz", fecha: 1e300 }],
    ['de la versión "2", que no existe', { version: "2", fecha: AHORA - 40 * DIA }],
    ["con una fecha de 1e300", { version: AVISO_VERSION, fecha: 1e300 }],
    ["en el año 3000", { version: AVISO_VERSION, fecha: new Date(3000, 0, 1).getTime() }],
    ["con una fecha negativa", { version: AVISO_VERSION, fecha: -1 }],
    ["con decimales", { version: AVISO_VERSION, fecha: AHORA - 40 * DIA + 0.5 }],
    ["a 10 años, 1 día y 1 ms", { version: AVISO_VERSION, fecha: AHORA + 10 * 365 * DIA + DIA + 1 }],
  ])("TST-F9-058 el aviso del perfil %s rechaza el archivo y dice que es el aviso del perfil", async (_t, aviso) => {
    const e = errorDe(await conAvisoDelPerfil(aviso));
    expect(e).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo: "avisoAceptado" });
    expect(mensajeDeImportacion(e)).toBe(
      "El archivo no se puede importar. El aviso aceptado de tu perfil tiene un valor que ArgFit no guarda. No cambiamos tus datos. Código para soporte: ARGFIT-D2-RANGO (perfil.avisoAceptado).",
    );
  });

  it("TST-F9-058 el aviso del perfil que la app escribe entra: fecha 0, de hace 40 días o con el reloj adelantado hasta 10 años y 1 día", async () => {
    for (const fecha of [0, AHORA - 40 * DIA, AHORA + 10 * 365 * DIA + 12 * 3_600_000, AHORA + 10 * 365 * DIA + DIA]) {
      const otra = await nuevaBase();
      await importar(otra, await conAvisoDelPerfil({ version: AVISO_VERSION, fecha }));
      expect((await otra.perfil.get("yo"))?.avisoAceptado, String(fecha)).toEqual({ version: AVISO_VERSION, fecha });
    }
  });

  it("TST-F9-059 el aviso del inicio en los bordes de su fecha: 0 y hasta 10 años y 1 día se conserva, 1 ms más se descarta", async () => {
    const archivo = await conAltaVieja();
    const inicioCon = (fecha: number) => ({
      aviso: { version: AVISO_VERSION, fecha },
      respondidas: ["objetivo"],
      recomendacionVista: null,
    });
    const TECHO = AHORA + 10 * 365 * DIA;
    for (const fecha of [0, TECHO + 12 * 3_600_000, TECHO + DIA]) {
      const otra = await importadoCon(archivo, inicioCon(fecha));
      expect((await otra.meta.get("inicio"))?.valor, String(fecha)).toEqual(inicioCon(fecha));
    }
    const pasada = await importadoCon(archivo, inicioCon(TECHO + DIA + 1));
    expect(await pasada.meta.get("inicio")).toBeUndefined();
    await todasIguales(await importadoCon(archivo, undefined), pasada);
  });

  it("TST-F9-059 con un aviso del año 3000, una pregunta respondida que el perfil no respalda no rechaza el archivo: entra sin el inicio", async () => {
    const archivo = await conAltaVieja();
    (archivo.datos.perfil?.[0] as Record<string, unknown>).objetivo = "";
    const otra = await importadoCon(archivo, {
      aviso: { version: AVISO_VERSION, fecha: new Date(3000, 0, 1).getTime() },
      respondidas: ["objetivo"],
      recomendacionVista: null,
    });
    expect(await otra.meta.get("inicio")).toBeUndefined();
    expect((await otra.perfil.get("yo"))?.objetivo).toBe("");
  });

  /** El respaldo de `conAltaVieja` con estos campos del perfil cambiados. */
  const conPerfil = async (campos: Record<string, unknown>): Promise<string> => {
    const archivo = await conAltaVieja();
    Object.assign(archivo.datos.perfil?.[0] as Record<string, unknown>, campos);
    return JSON.stringify(archivo);
  };

  it.each<[string, Record<string, unknown>, string]>([
    ["7 días por semana", { diasPorSemana: 7 }, "diasPorSemana"],
    ["-1 días por semana", { diasPorSemana: -1 }, "diasPorSemana"],
    ["2,5 días por semana", { diasPorSemana: 2.5 }, "diasPorSemana"],
    ["5 minutos por sesión", { minutosPorSesion: 5 }, "minutosPorSesion"],
    ["19 minutos por sesión", { minutosPorSesion: 19 }, "minutosPorSesion"],
    ["181 minutos por sesión", { minutosPorSesion: 181 }, "minutosPorSesion"],
    ["600 minutos por sesión", { minutosPorSesion: 600 }, "minutosPorSesion"],
    ["45,5 minutos por sesión", { minutosPorSesion: 45.5 }, "minutosPorSesion"],
    ["gimnasio con mancuernas", { lugar: "gimnasio", equipo: ["mancuernas"] }, "equipo"],
    ["el lugar sin responder con mancuernas", { lugar: "", equipo: ["mancuernas"] }, "equipo"],
    ["casa con un equipo que no existe", { lugar: "casa", equipo: ["pesas"] }, "equipo"],
  ])(
    "TST-F9-060 un perfil con %s, que el cuestionario no guarda, rechaza el archivo y culpa al perfil",
    async (_t, campos, campo) => {
      const e = errorDe(await conPerfil(campos));
      expect(e).toMatchObject({ codigo: "ARGFIT-D2-RANGO", tabla: "perfil", campo });
      expect(mensajeDeImportacion(e)).toContain("de tu perfil");
      expect(mensajeDeImportacion(e)).toContain(`ARGFIT-D2-RANGO (perfil.${campo})`);
    },
  );

  it("TST-F9-060 los días, los minutos y el equipo que guarda el cuestionario entran, también sin responder", async () => {
    expect(mensajeDeImportacion(errorDe(await conPerfil({ diasPorSemana: 7 })))).toBe(
      "El archivo no se puede importar. Los días por semana de tu perfil tienen un valor que ArgFit no guarda. No cambiamos tus datos. Código para soporte: ARGFIT-D2-RANGO (perfil.diasPorSemana).",
    );
    const casos: Record<string, unknown>[] = [
      { diasPorSemana: 0, minutosPorSesion: 0 },
      { diasPorSemana: 1, minutosPorSesion: 20 },
      { diasPorSemana: 6, minutosPorSesion: 180 },
      { diasPorSemana: 3, minutosPorSesion: 45 },
      { diasPorSemana: 4, minutosPorSesion: 95 },
      { lugar: "casa", equipo: ["mancuernas", "bandas"] },
      { lugar: "casa", equipo: [] },
      { lugar: "gimnasio", equipo: [] },
    ];
    for (const campos of casos) {
      const otra = await nuevaBase();
      await importar(otra, await conPerfil(campos));
      expect(await otra.perfil.get("yo"), JSON.stringify(campos)).toMatchObject(campos);
    }
  });

  it("TST-F9-061 con el aviso del inicio nulo, sin aviso o sin inicio, los puntajes miden desde el aviso del perfil y ninguna tabla difiere del respaldo limpio", async () => {
    const archivo = await conAltaVieja();
    const limpio = await importadoCon(archivo, {
      aviso: { version: AVISO_VERSION, fecha: AHORA - 40 * DIA },
      respondidas: ["objetivo"],
      recomendacionVista: null,
    });
    const sucios: [string, unknown][] = [
      ["aviso nulo", { aviso: null, respondidas: ["objetivo"], recomendacionVista: null }],
      ["sin aviso", { respondidas: ["objetivo"], recomendacionVista: null }],
      ["sin inicio", undefined],
    ];
    for (const [t, valor] of sucios) {
      const otra = await importadoCon(archivo, valor);
      expect(await otra.meta.get("inicio"), t).toBeUndefined();
      await todasIguales(limpio, otra, ["inicio"]);
    }
    // Con la fecha del inicio válida, manda esa (la del perfil la acompaña en todo respaldo de la app).
    const reciente = conAltaReciente(archivo);
    const desdeElInicio = await importadoCon(reciente, {
      aviso: { version: AVISO_VERSION, fecha: AHORA - 40 * DIA },
      respondidas: [],
      recomendacionVista: null,
    });
    expect(await disciplina(desdeElInicio)).toBe(await disciplina(limpio));
    expect(await disciplina(await importadoCon(reciente, { aviso: null, respondidas: [] }))).toBeLessThan(
      await disciplina(limpio),
    );
  });

  it("TST-F9-062 con el `maxAhora` del archivo a 9 años, el recordatorio pospuesto 9 años se descarta: se acota con los hechos y la hora de importar", async () => {
    const NUEVE_ANOS = 9 * 365 * DIA;
    const conRecordatorio = async (maxAhora: number, hasta: number): Promise<ArgFitDb> => {
      const archivo = await conAltaVieja();
      archivo.datos.meta = [
        ...((archivo.datos.meta ?? []) as { clave: string }[]).filter(
          (f) => f.clave !== "maxAhora" && f.clave !== "recordatorioExportarHasta",
        ),
        { clave: "maxAhora", valor: maxAhora },
        { clave: "recordatorioExportarHasta", valor: hasta },
      ];
      const otra = await nuevaBase();
      await importar(otra, JSON.stringify(archivo));
      return otra;
    };
    const otra = await conRecordatorio(AHORA + NUEVE_ANOS, AHORA + NUEVE_ANOS + 7 * DIA);
    expect(await otra.meta.get("recordatorioExportarHasta")).toBeUndefined();
    // Lo que se guarda es el `maxAhora` de los hechos (la sesión de hace 3 días), no el del archivo.
    expect((await otra.meta.get("maxAhora"))?.valor).toBeLessThan(AHORA);
    expect(await leerRecordatorio(otra, AHORA + 31 * DIA)).toBe(true);
    // Hasta 7 días y 1 de margen desde la hora de importar, el recordatorio pospuesto vuelve igual.
    for (const hasta of [AHORA + 7 * DIA, AHORA + 8 * DIA]) {
      const con = await conRecordatorio(AHORA + NUEVE_ANOS, hasta);
      expect((await con.meta.get("recordatorioExportarHasta"))?.valor, String(hasta)).toBe(hasta);
    }
    const pasado = await conRecordatorio(AHORA + NUEVE_ANOS, AHORA + 8 * DIA + 1);
    expect(await pasado.meta.get("recordatorioExportarHasta")).toBeUndefined();
  });

  it("TST-F9-063 filas de `meta` desconocidas o mal formadas se descartan y el archivo entra; una clave conocida repetida lo rechaza", async () => {
    const archivo = await conAltaVieja();
    const original = structuredClone(archivo.datos.meta ?? []);
    const sucias: unknown[] = [
      { clave: "loQueSea", valor: 1 },
      { clave: "loQueSea", valor: 2 },
      { clave: "__proto__", valor: 1 },
      { clave: "__proto__", valor: 2 },
      { clave: 7, valor: 1 },
      { clave: 7, valor: 2 },
      { clave: null, valor: 1 },
      { valor: 1 },
      "hola",
      3,
      null,
      [],
    ];
    archivo.datos.meta = [...original, ...sucias] as never;
    const otra = await nuevaBase();
    await importar(otra, JSON.stringify(archivo));
    const conOriginal = structuredClone(archivo);
    conOriginal.datos.meta = original;
    const sinSuciedad = await nuevaBase();
    await importar(sinSuciedad, JSON.stringify(conOriginal));
    await todasIguales(sinSuciedad, otra);
    // Una clave conocida repetida no se sabe cuál vale: rechaza el archivo.
    for (const clave of ["inicio", "maxAhora", "recordatorioExportarHasta"]) {
      const repetida = structuredClone(conOriginal);
      const fila = (repetida.datos.meta as { clave: string }[]).find((f) => f.clave === clave) ?? {
        clave,
        valor: AHORA,
      };
      repetida.datos.meta = [...(repetida.datos.meta ?? []), fila, fila] as never;
      const e = errorDe(JSON.stringify(repetida));
      expect(e, clave).toMatchObject({ codigo: "ARGFIT-D2-DUPLICADO", tabla: "meta", id: clave });
      expect(mensajeDeImportacion(e)).toContain("Una preferencia guardada está repetida.");
    }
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
/** Los ejercicios a un lado (D140) que van por kg o por repeticiones: en esos la sesión deja anotar cada lado. */
const A_UN_LADO = BIBLIOTECA.filter((e) => UNILATERALES.has(e.id) && e.paso !== "segundos").map((e) => ({
  id: e.id,
  modo: (typeof e.paso === "number" ? "kg" : e.paso) as ModoCarga,
}));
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
      logros: fc.uniqueArray(fc.constantFrom(...IDS_LOGROS), { maxLength: 5 }),
      retest: fc.option(fc.integer({ min: 0, max: 400 }), { nil: null }),
      // Series de la sesión en ejercicios a un lado, con o sin las reps de cada lado (REQ-F5-27).
      series: fc.array(
        fc.record({
          ejercicio: fc.constantFrom(...A_UN_LADO),
          cuartosDeKg: fc.integer({ min: 0, max: 2000 }),
          izq: fc.integer({ min: 1, max: 100 }),
          der: fc.integer({ min: 1, max: 100 }),
          conLados: fc.boolean(),
        }),
        { maxLength: 4 },
      ),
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
        const sesion = await db.sesiones.get("s-p");
        if (sesion === undefined) throw new Error("sin sesión");
        for (const [i, x] of e.series.entries()) {
          const carga = x.ejercicio.modo === "kg" ? x.cuartosDeKg * 25 : 0;
          const reps = Math.min(x.izq, x.der);
          const serie: Serie = {
            id: idDeSerie("s-p", i, x.ejercicio.id, 1),
            sesionId: "s-p",
            ejercicioId: x.ejercicio.id,
            diaLogico: sesion.diaLogico,
            carga,
            cargaIngresada: carga / 100,
            unidad: "kg",
            reps: x.conLados ? reps : x.izq,
            segundos: null,
            rir: null,
            calentamiento: false,
            dolor: 0,
            punzante: false,
            zonaDolor: null,
            confirmadaEn: sesion.inicio + (i + 1) * 60_000,
            ...(x.conLados ? { porLado: { izq: x.izq, der: x.der } } : {}),
          };
          await guardarSerie(await ctx(db), {
            serie,
            modo: x.ejercicio.modo,
            ejercicios: [...BIBLIOTECA, ...e.propios.map(propioComoFicha)],
            ahora: serie.confirmadaEn,
          });
        }
        expect(await db.series.count()).toBe(e.series.length);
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
