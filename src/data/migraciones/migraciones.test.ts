// REQ-F9-15 · TST-F9-070 · TST-F9-071 · TASK-D2-10
// REQ-F9-06 · TST-F9-013 · TST-F9-014 · TST-F9-015 · TASK-D2-06 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-059 · TST-F1-060 · TST-F1-066 · TASK-F1-08
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";
import { NOMBRES_TABLAS } from "../../domain/tipos";
import { abrirBase, alCambiarVersion, crearDb, ESQUEMA_V1 } from "../db";
import { VALIDADORES } from "../importar";
import {
  type ArchivoDatos,
  abrirConRespaldo,
  abrirDinamico,
  ESQUEMA_ACTUAL,
  leerArchivo,
  leerTodoDinamico,
  MIGRACIONES,
  type Migracion,
  migrarAe2,
  migrarAe3,
  migrarDentroDelUpgrade,
  migrarHasta,
} from "./index";

// Fixtures de todas las versiones: un archivo e<N>.json con un año de datos por cada versión del esquema.
const fixturesCrudos = import.meta.glob("./fixtures/e*.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const fixture = (n: number): ArchivoDatos => {
  const texto = fixturesCrudos[`./fixtures/e${n}.json`];
  if (texto === undefined) throw new Error(`falta el fixture e${n}.json`);
  return leerArchivo(texto);
};

const abiertas: Dexie[] = [];
const nombres: string[] = [];
const nombreNuevo = () => {
  const n = `argfit-mig-${crypto.randomUUID()}`;
  nombres.push(n);
  return n;
};
const registrar = <T extends Dexie>(db: T): T => {
  abiertas.push(db);
  return db;
};
afterEach(async () => {
  for (const db of abiertas.splice(0)) db.close();
  for (const n of nombres.splice(0)) await Dexie.delete(n);
});

// Mismas filas sin importar el orden en que las devuelva IndexedDB (sale ordenado por clave, el fixture no).
const canonico = (datos: Record<string, unknown[]>) =>
  Object.fromEntries(
    Object.entries(datos).map(([tabla, filas]) => [tabla, filas.map((f) => JSON.stringify(f)).sort()] as const),
  );

/** Carga un archivo en una base v1 real, con el esquema de producción de la versión 1, y la deja cerrada. */
async function sembrarV1(nombre: string, datos: ArchivoDatos["datos"]) {
  const db = new Dexie(nombre);
  db.version(1).stores({ ...ESQUEMA_V1 });
  await db.open();
  await db.transaction("rw", db.tables, async () => {
    for (const t of db.tables) {
      await t.clear();
      await t.bulkAdd(datos[t.name] ?? []);
    }
  });
  db.close();
}

/** Base de prueba "versión 2": mismo esquema que v1 y un upgrade que aplica la migración dada. */
function abrirComoV2(nombre: string, migracion: Migracion) {
  const db = registrar(new Dexie(nombre));
  db.version(1).stores({ ...ESQUEMA_V1 });
  db.version(2)
    .stores({})
    .upgrade((tx) => migrarDentroDelUpgrade(tx, migracion));
  return db;
}

/** Base de prueba "versión 4" sobre una base que ya está en la 3 (la app de hoy): mismo esquema y un upgrade con la migración dada. */
function abrirComoV4(nombre: string, migracion: Migracion) {
  const db = registrar(new Dexie(nombre));
  db.version(1).stores({ ...ESQUEMA_V1 });
  db.version(2).stores({});
  db.version(3).stores({});
  db.version(4)
    .stores({})
    .upgrade((tx) => migrarDentroDelUpgrade(tx, migracion));
  return db;
}

// Migración de ejemplo v1 → v2: las sesiones ganan un campo `nota`; el resto de las tablas no se toca.
const aV2: Migracion = (datos) => ({
  ...datos,
  sesiones: datos.sesiones?.map((s) => ({ ...(s as object), nota: "" })) ?? [],
});

describe("fixtures e<N> (DES-D2-05)", () => {
  it("TST-F9-013 hay un fixture por cada versión del esquema, hasta la actual", () => {
    for (let n = 1; n <= ESQUEMA_ACTUAL; n++)
      expect(fixturesCrudos[`./fixtures/e${n}.json`], `e${n}.json`).toBeDefined();
    expect(Object.keys(fixturesCrudos).length).toBe(ESQUEMA_ACTUAL);
    expect(crearDb(nombreNuevo()).verno).toBe(ESQUEMA_ACTUAL); // la base y la migración declaran la misma versión
  });

  it("TST-F9-013 cada fixture trae un año de datos en todas las tablas, sin ids repetidos", () => {
    for (let n = 1; n <= ESQUEMA_ACTUAL; n++) {
      const e = fixture(n);
      expect(e.esquema).toBe(n);
      expect(Object.keys(e.datos).sort()).toEqual([...NOMBRES_TABLAS].sort());
      for (const tabla of NOMBRES_TABLAS) expect(e.datos[tabla]?.length, `e${n} ${tabla}`).toBeGreaterThan(0);
      const dias = new Set((e.datos.sesiones ?? []).map((s) => (s as { diaLogico: string }).diaLogico));
      expect(dias.size).toBeGreaterThan(150);
      sinIdsRepetidos(e);
    }
  });

  it("TST-F9-013 TST-F1-059 el fixture e2 pasa la validación del esquema 2 y trae lo nuevo: codo y muñeca, condiciones, horario y la zona anterior en los hechos", () => {
    const e2 = fixture(2);
    expect(() => VALIDADORES[2]?.(e2.datos)).not.toThrow();
    const texto = JSON.stringify(e2.datos);
    const perfil = (e2.datos.perfil ?? [])[0] as Record<string, unknown>;
    expect(perfil.condiciones).toEqual(["hiperlaxitud"]);
    expect(perfil.horaEntrenamiento).toMatch(/^\d\d:\d\d$/);
    expect(texto).toContain('"codo"');
    expect(texto).toContain('"muñeca"');
    const series = (e2.datos.series ?? []) as { zonaDolor: string | null }[];
    expect(series.some((x) => x.zonaDolor === "codo y muñeca")).toBe(true);
    // Fuera de los hechos de una sola zona, la combinada no aparece.
    const sinHechos = { ...e2.datos, series: [], confirmaciones: [] };
    expect(JSON.stringify(sinHechos)).not.toContain("codo y muñeca");
  });
});

/** Ningún id repetido en ninguna tabla del fixture. */
function sinIdsRepetidos(e: ArchivoDatos) {
  for (const tabla of NOMBRES_TABLAS) {
    const clave =
      tabla === "meta"
        ? "clave"
        : tabla === "misionesDia"
          ? "diaLogico"
          : tabla === "ajustesEjercicio"
            ? "ejercicioId"
            : "id";
    const ids = (e.datos[tabla] ?? []).map((f) => (f as Record<string, unknown>)[clave]);
    expect(new Set(ids).size, tabla).toBe(ids.length);
  }
}

describe("leerArchivo (DES-D2-04)", () => {
  it("TST-F9-013 un archivo roto da solo el código ARGFIT-D2-ARCHIVO, sin el texto del archivo ni el mensaje del parser", () => {
    const secreto = "DATO-DE-SALUD-34-ANIOS";
    for (const texto of [
      `{"perfil": "${secreto}`,
      `no es json ${secreto}`,
      "",
      `{"formato": "argfit", "x": ${secreto}}`,
    ]) {
      let error: unknown;
      try {
        leerArchivo(texto);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("ARGFIT-D2-ARCHIVO");
      expect((error as Error).cause).toBeUndefined();
      expect(String(error)).not.toContain(secreto);
    }
  });

  it("TST-F9-013 rechaza lo que no tiene la forma del archivo: otro formato, datos que son un array, tablas que no son listas", () => {
    const valido = { formato: "argfit", esquema: 1, exportadoEn: "", versionApp: "", datos: { sesiones: [] } };
    expect(() => leerArchivo(JSON.stringify(valido))).not.toThrow();
    const casos: unknown[] = [
      null,
      [],
      "texto",
      { ...valido, formato: "otro" },
      { ...valido, esquema: "1" },
      { ...valido, datos: [] },
      { ...valido, datos: [[]] },
      { ...valido, datos: null },
      { ...valido, datos: { sesiones: {} } },
    ];
    for (const caso of casos)
      expect(() => leerArchivo(JSON.stringify(caso)), JSON.stringify(caso)).toThrow("ARGFIT-D2-ARCHIVO");
  });
});

describe("migrarAeN en cadena (REQ-F9-06)", () => {
  it("TST-F9-013 cada fixture llega al esquema actual sin perder ni duplicar filas", () => {
    for (let n = 1; n <= ESQUEMA_ACTUAL; n++) {
      const archivo = fixture(n);
      const migrados = migrarHasta(archivo.datos, archivo.esquema, ESQUEMA_ACTUAL);
      for (const tabla of NOMBRES_TABLAS)
        expect(migrados[tabla]?.length, `e${n} ${tabla}`).toBe(archivo.datos[tabla]?.length);
      // Lo migrado pasa la validación del esquema actual; el fixture del actual no cambia al "migrarlo".
      expect(() => VALIDADORES[ESQUEMA_ACTUAL]?.(migrados), `e${n}`).not.toThrow();
      if (n === ESQUEMA_ACTUAL) expect(migrados).toEqual(archivo.datos);
    }
    // e1 → 2: las tablas que la migración 2 no toca quedan iguales, fila por fila (DES-D2-08).
    const e1 = fixture(1);
    const migrado1 = migrarHasta(e1.datos, 1, 2);
    for (const tabla of NOMBRES_TABLAS.filter((t) => !["meta", "perfil", "ejerciciosPropios", "sesiones"].includes(t)))
      expect(migrado1[tabla], tabla).toEqual(e1.datos[tabla]);
  });

  it("TST-F9-013 desde cualquier versión vieja se aplican todas las migraciones, en orden y sin tocar el original", () => {
    const registro: number[] = [];
    const anotar =
      (n: number, f: Migracion): Migracion =>
      (d) => {
        registro.push(n);
        return f(d);
      };
    const tabla: Record<number, Migracion> = {
      2: anotar(2, (d) => ({ ...d, v2: [1] })),
      3: anotar(3, (d) => ({ ...d, v3: [...(d.v2 ?? []), 2] })),
      4: anotar(4, (d) => ({ ...d, v4: [...(d.v3 ?? []), 3] })),
    };
    const original = { sesiones: [{ id: "a" }] };
    const desde1 = migrarHasta(original, 1, 4, tabla);
    expect(registro).toEqual([2, 3, 4]);
    expect(desde1.v4).toEqual([1, 2, 3]);
    registro.length = 0;
    expect(migrarHasta(original, 3, 4, tabla).v4).toEqual([3]); // solo el último paso
    expect(registro).toEqual([4]);
    expect(original).toEqual({ sesiones: [{ id: "a" }] });
    expect(migrarHasta(original, 4, 4, tabla)).toEqual(original);
  });

  it("TST-F9-013 rechaza un archivo de una versión más nueva que la de la app y un paso que falta", () => {
    expect(() => migrarHasta({}, 5, 4, {})).toThrow(/ARGFIT-D2-ESQUEMA-NUEVO/);
    expect(() => migrarHasta({}, 1, 3, { 2: (d) => d })).toThrow(/ARGFIT-D2-FALTA-MIGRACION/);
    expect(Object.keys(MIGRACIONES).map(Number).sort()).toEqual(
      Array.from({ length: ESQUEMA_ACTUAL - 1 }, (_, i) => i + 2), // hay una migrarAeN por cada versión desde la 2
    );
  });
});

describe("upgrade real con fake-indexeddb (DES-D2-05)", () => {
  it("TST-F9-013 datos en la versión 1 pasan a la versión 2 con todos los registros y los mismos valores", async () => {
    const e1 = fixture(1);
    const nombre = nombreNuevo();
    await sembrarV1(nombre, e1.datos);

    const db = abrirComoV2(nombre, aV2);
    await db.open();
    expect(db.verno).toBe(2);
    for (const tabla of NOMBRES_TABLAS) {
      const filas = await db.table(tabla).toArray();
      expect(filas.length, tabla).toBe(e1.datos[tabla]?.length);
      if (tabla === "sesiones") continue;
      // Mismos valores: el contenido de cada tabla es el del fixture, fila por fila.
      const clave = db.table(tabla).schema.primKey.keyPath as string;
      const porClave = (a: unknown[]) =>
        [...a].sort((x, y) =>
          String((x as Record<string, unknown>)[clave]).localeCompare(String((y as Record<string, unknown>)[clave])),
        );
      expect(porClave(filas), tabla).toEqual(porClave(e1.datos[tabla] ?? []));
    }
    const sesiones = await db.table("sesiones").toArray();
    expect(sesiones.every((s) => s.nota === "")).toBe(true);
    expect(new Set(sesiones.map((s) => s.id)).size).toBe(e1.datos.sesiones?.length); // 0 duplicados
    expect(await db.table("series").count()).toBe(e1.datos.series?.length);
  });

  it("TST-F9-014 si el upgrade falla a mitad, la base queda en la versión 1 con todos sus datos", async () => {
    const e1 = fixture(1);
    const nombre = nombreNuevo();
    await sembrarV1(nombre, e1.datos);

    // Reescribe `series` bien y después repite el id de un test: la escritura de `tests` falla con la base ya tocada.
    const roto: Migracion = (datos) => ({
      ...datos,
      series: datos.series?.map((s) => ({ ...(s as object), migrada: true })) ?? [],
      tests: [...(datos.tests ?? []), ...(datos.tests ?? []).slice(0, 1)],
    });
    await expect(abrirComoV2(nombre, roto).open()).rejects.toThrow();

    const dinamica = registrar(new Dexie(nombre));
    await dinamica.open();
    expect(dinamica.verno).toBe(1); // sigue en la versión anterior
    for (const tabla of NOMBRES_TABLAS) {
      expect((await dinamica.table(tabla).toArray()).length, tabla).toBe(e1.datos[tabla]?.length);
    }
    const series = await dinamica.table("series").toArray();
    expect(series.some((s) => "migrada" in s)).toBe(false); // ni lo que se alcanzó a escribir antes del error
  });

  it("TST-F9-014 con la migración rota la app abre en modo dinámico y ofrece exportar los datos tal como estaban", async () => {
    const e1 = fixture(1);
    const nombre = nombreNuevo();
    await sembrarV1(nombre, e1.datos);
    const rota: Migracion = () => {
      throw new Error("falla simulada");
    };

    const resultado = await abrirConRespaldo(async () => {
      const db = abrirComoV2(nombre, rota);
      await db.open();
      return db;
    }, nombre);

    expect(resultado.estado).toBe("migracion-fallida");
    if (resultado.estado !== "migracion-fallida") return;
    expect(resultado.codigo).toBe("ARGFIT-D2-MIGRACION");
    registrar(resultado.respaldo);
    const exportables = await leerTodoDinamico(resultado.respaldo);
    expect(canonico(exportables)).toEqual(canonico(e1.datos)); // exactamente lo que había: nada perdido, nada duplicado
  });

  it("TST-F9-014 si la apertura va bien, devuelve la base y no abre el respaldo", async () => {
    const nombre = nombreNuevo();
    const resultado = await abrirConRespaldo(async () => {
      const db = registrar(crearDb(nombre));
      await db.open();
      return db;
    }, nombre);
    expect(resultado.estado).toBe("ok");
  });

  it("TST-F9-014 si otra pestaña vieja no suelta la base, avisa que cierre las otras pestañas y no se cuelga", async () => {
    const e1 = fixture(1);
    const nombre = nombreNuevo();
    await sembrarV1(nombre, e1.datos);
    // Una pestaña vieja que no cierra su conexión al recibir `versionchange` (un IndexedDB "crudo", sin Dexie).
    const pestanaVieja = await new Promise<IDBDatabase>((ok, mal) => {
      const pedido = indexedDB.open(nombre);
      pedido.onsuccess = () => ok(pedido.result);
      pedido.onerror = () => mal(pedido.error);
    });
    try {
      const sinRespuesta = Symbol("colgada");
      const resultado = await Promise.race([
        abrirConRespaldo(async (alBloquear) => {
          const db = abrirComoV2(nombre, aV2);
          db.on("blocked", alBloquear);
          await db.open();
          return db;
        }, nombre),
        new Promise<typeof sinRespuesta>((ok) => setTimeout(() => ok(sinRespuesta), 2000)),
      ]);
      expect(resultado).not.toBe(sinRespuesta);
      expect(resultado).toEqual({ estado: "bloqueada", codigo: "ARGFIT-D2-BLOQUEADA" });
    } finally {
      pestanaVieja.close(); // al soltarla, la apertura pendiente termina y la app cierra esa conexión sobrante
    }
    await new Promise((ok) => setTimeout(ok, 100));
  });

  it("TST-F9-014 una base de una versión más nueva (VersionError) no se confunde con una migración fallida", async () => {
    const nombre = nombreNuevo();
    const resultado = await abrirConRespaldo(async () => {
      throw new DOMException("la base es de una versión más nueva", "VersionError");
    }, nombre);
    expect(resultado).toEqual({ estado: "version-mas-nueva", codigo: "ARGFIT-D2-VERSION-NUEVA" });
    expect(await Dexie.exists(nombre)).toBe(false); // y no se abrió ningún respaldo ni se creó nada
  });

  it("TST-F9-014 cualquier otro error al abrir sí es una migración fallida y ofrece el respaldo", async () => {
    const nombre = nombreNuevo();
    await sembrarV1(nombre, fixture(1).datos);
    const resultado = await abrirConRespaldo(async () => {
      throw new Error("falla simulada");
    }, nombre);
    expect(resultado.estado).toBe("migracion-fallida");
    if (resultado.estado === "migracion-fallida") registrar(resultado.respaldo);
  });

  it("TST-F9-014 el modo dinámico abre una base que ya existe sin declararle versiones ni crearla si no existe", async () => {
    const nombre = nombreNuevo();
    await sembrarV1(nombre, fixture(1).datos);
    const db = registrar(await abrirDinamico(nombre));
    expect(db.tables.map((t) => t.name).sort()).toEqual([...NOMBRES_TABLAS].sort());

    const inexistente = nombreNuevo();
    await expect(abrirDinamico(inexistente)).rejects.toThrow();
    expect(await Dexie.exists(inexistente)).toBe(false);
  });

  it("TST-F9-015 si otra pestaña migra, esta cierra la base, avisa que hay que recargar y no escribe con el esquema viejo", async () => {
    const e1 = fixture(1);
    const nombre = nombreNuevo();
    await sembrarV1(nombre, e1.datos);

    // La pestaña vieja es la app de hoy (versión 3); la nueva, una versión 4 de prueba.
    const pestanaVieja = registrar(crearDb(nombre));
    let avisos = 0;
    alCambiarVersion(pestanaVieja, () => avisos++);
    await pestanaVieja.open();

    const pestanaNueva = abrirComoV4(nombre, aV2);
    await pestanaNueva.open(); // migra: la vieja recibe versionchange
    expect(avisos).toBe(1);
    expect(pestanaVieja.isOpen()).toBe(false);

    await expect(pestanaVieja.series.put({ ...(e1.datos.series?.[0] as object), reps: 99 } as never)).rejects.toThrow();
    const series = await pestanaNueva.table("series").toArray();
    expect(series.length).toBe(e1.datos.series?.length);
    expect(series.some((s) => s.reps === 99)).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Migración 2 (DES-D2-08): codo y muñeca separadas y los campos nuevos del perfil.
// ---------------------------------------------------------------------------------------------------------------

const COMBINADA = "codo y muñeca";

/** Datos del esquema 1 (e1) con la zona combinada en todos los lugares donde puede estar, y un campo que el código no conoce. */
function v1ConCombinada(): ArchivoDatos["datos"] {
  const e1 = structuredClone(fixture(1).datos);
  const perfil = e1.perfil?.[0] as Record<string, unknown>;
  perfil.zonasSensibles = ["hombro", COMBINADA, "rodilla"];
  perfil.seriesAproximacion = true; // campo de otro PR: la migración no lo pierde
  const propio = e1.ejerciciosPropios?.[0] as Record<string, unknown>;
  propio.zonasCargaAlta = [COMBINADA];
  const sesiones = e1.sesiones as Record<string, unknown>[];
  (sesiones[0] as Record<string, unknown>).chequeoZonas = ["hombro:2", `${COMBINADA}:5`, "rodilla:0"];
  (sesiones[1] as Record<string, unknown>).chequeoZonas = [`${COMBINADA}:7`];
  const series = e1.series as Record<string, unknown>[];
  (series[0] as Record<string, unknown>).zonaDolor = COMBINADA;
  const confirmaciones = e1.confirmaciones as Record<string, unknown>[];
  (confirmaciones[0] as Record<string, unknown>).zona = COMBINADA;
  e1.meta = [
    ...(e1.meta ?? []),
    { clave: "chequeoDescanso", valor: { diaLogico: "2026-11-29", chequeo: { lumbar: 1, [COMBINADA]: 4 } } },
    {
      clave: "inicio",
      valor: {
        aviso: null,
        respondidas: ["objetivo", "experiencia", "lugar", "dias", "minutos"],
        recomendacionVista: null,
      },
    },
  ];
  return e1;
}

const filaDe = (datos: ArchivoDatos["datos"], tabla: string, i = 0) =>
  (datos[tabla] ?? [])[i] as Record<string, unknown>;
const metaDe = (datos: ArchivoDatos["datos"], clave: string) =>
  (datos.meta as { clave: string; valor: unknown }[]).find((f) => f.clave === clave)?.valor;

describe("migrarAe2 (DES-D2-08)", () => {
  it("TST-F1-059 separa 'codo y muñeca' en el perfil, el ejercicio propio, los chequeos de sesión y el del día de descanso, en el mismo lugar y con el mismo dolor", () => {
    const antes = v1ConCombinada();
    const despues = migrarAe2(antes);
    expect(filaDe(despues, "perfil").zonasSensibles).toEqual(["hombro", "codo", "muñeca", "rodilla"]);
    expect(filaDe(despues, "ejerciciosPropios").zonasCargaAlta).toEqual(["codo", "muñeca"]);
    expect(filaDe(despues, "sesiones", 0).chequeoZonas).toEqual(["hombro:2", "codo:5", "muñeca:5", "rodilla:0"]);
    expect(filaDe(despues, "sesiones", 1).chequeoZonas).toEqual(["codo:7", "muñeca:7"]);
    expect(metaDe(despues, "chequeoDescanso")).toEqual({
      diaLogico: "2026-11-29",
      chequeo: { lumbar: 1, codo: 4, muñeca: 4 },
    });
    expect(Object.keys((metaDe(despues, "chequeoDescanso") as { chequeo: object }).chequeo)).toEqual([
      "lumbar",
      "codo",
      "muñeca",
    ]);
    // La combinada solo queda en los hechos de una sola zona (la lee `zonasDe`).
    expect(filaDe(despues, "series").zonaDolor).toBe(COMBINADA);
    expect(filaDe(despues, "confirmaciones").zona).toBe(COMBINADA);
    const sinHechos = { ...despues, series: [], confirmaciones: [] };
    expect(JSON.stringify(sinHechos)).not.toContain(COMBINADA);
  });

  it("TST-F1-059 cada tabla conserva la misma cantidad de filas y el resto de los valores no cambia; no toca la entrada", () => {
    const antes = v1ConCombinada();
    const copia = structuredClone(antes);
    const despues = migrarAe2(antes);
    expect(antes).toEqual(copia); // pura: la entrada queda igual
    for (const tabla of NOMBRES_TABLAS) expect(despues[tabla]?.length, tabla).toBe(antes[tabla]?.length);
    // Las tablas que no tienen zonas combinadas salen tal cual (la misma lista: el upgrade no las reescribe).
    for (const tabla of NOMBRES_TABLAS.filter((t) => !["meta", "perfil", "ejerciciosPropios", "sesiones"].includes(t)))
      expect(despues[tabla], tabla).toBe(antes[tabla]);
    // En las que cambian, cada fila es igual salvo el campo de zonas.
    const sin = (f: Record<string, unknown>, campo: string) => {
      const { [campo]: _, ...resto } = f;
      return resto;
    };
    for (let i = 0; i < (antes.sesiones ?? []).length; i++)
      expect(sin(filaDe(despues, "sesiones", i), "chequeoZonas")).toEqual(
        sin(filaDe(antes, "sesiones", i), "chequeoZonas"),
      );
    expect(sin(filaDe(despues, "ejerciciosPropios"), "zonasCargaAlta")).toEqual(
      sin(filaDe(antes, "ejerciciosPropios"), "zonasCargaAlta"),
    );
    expect(filaDe(despues, "ejerciciosPropios", 1)).toEqual(filaDe(antes, "ejerciciosPropios", 1));
  });

  it("TST-F1-059 TST-F1-066 suma al perfil condiciones vacías y horario vacío, conserva los campos que no conoce, marca 'horario' si ya respondió los días y pone el esquema en 2", () => {
    const despues = migrarAe2(v1ConCombinada());
    const perfil = filaDe(despues, "perfil");
    expect(perfil.condiciones).toEqual([]);
    expect(perfil.horaEntrenamiento).toBe("");
    expect(perfil.seriesAproximacion).toBe(true);
    expect(perfil.edad).toBe(34);
    const inicio = metaDe(despues, "inicio") as { respondidas: string[] };
    expect(inicio.respondidas).toEqual(["objetivo", "experiencia", "lugar", "dias", "minutos", "horario"]);
    expect(inicio.respondidas).not.toContain("condiciones"); // la pregunta nueva se le pide al abrir (TST-F1-066)
    expect(metaDe(despues, "esquema")).toBe(2);
    // Sin "dias" respondido, "horario" no se marca.
    const sinDias = v1ConCombinada();
    sinDias.meta = (sinDias.meta as { clave: string }[]).map((f) =>
      f.clave === "inicio" ? { clave: "inicio", valor: { aviso: null, respondidas: ["objetivo"] } } : f,
    );
    expect((metaDe(migrarAe2(sinDias), "inicio") as { respondidas: string[] }).respondidas).toEqual(["objetivo"]);
  });

  it("TST-F1-059 no repite zonas: si el codo ya estaba, queda una vez (y en los chequeos con el dolor mayor)", () => {
    const datos = v1ConCombinada();
    filaDe(datos, "perfil").zonasSensibles = ["codo", COMBINADA];
    filaDe(datos, "sesiones", 0).chequeoZonas = ["codo:2", `${COMBINADA}:5`];
    const despues = migrarAe2(datos);
    expect(filaDe(despues, "perfil").zonasSensibles).toEqual(["codo", "muñeca"]);
    expect(filaDe(despues, "sesiones", 0).chequeoZonas).toEqual(["codo:5", "muñeca:5"]);
  });

  it("TST-F1-059 es idempotente: aplicarla otra vez no cambia nada, y sobre datos sin la combinada solo cambia el esquema y lo que falta del perfil", () => {
    const una = migrarAe2(v1ConCombinada());
    const dos = migrarAe2(una);
    expect(dos).toEqual(una);
    // Sin nada que cambiar, cada tabla sale como la misma lista (el upgrade no reescribe nada; meta ya tiene el esquema 2).
    for (const tabla of NOMBRES_TABLAS) expect(dos[tabla], tabla).toBe(una[tabla]);
    // e2 ya está en el esquema 2: igual.
    const e2 = fixture(2).datos;
    expect(migrarAe2(e2)).toEqual(e2);
  });

  it("TST-F1-059 está en la cadena: importar o abrir datos del esquema 1 pasa por migrarAe2", () => {
    expect(MIGRACIONES[2]).toBe(migrarAe2);
    expect(migrarHasta(v1ConCombinada(), 1, 2)).toEqual(migrarAe2(v1ConCombinada()));
    // Y después la 3 (D146): un archivo del esquema 1 pasa por las dos, en orden.
    expect(migrarHasta(v1ConCombinada(), 1)).toEqual(migrarAe3(migrarAe2(v1ConCombinada())));
  });
});

describe("upgrade real de la versión 1 a la actual (DES-D2-08, DES-D2-11)", () => {
  it("TST-F1-059 una base v1 con la zona combinada en todos los lugares abre con la app en la versión actual, separada, sin perder ni duplicar filas", async () => {
    const v1 = v1ConCombinada();
    const nombre = nombreNuevo();
    await sembrarV1(nombre, v1);

    const db = registrar(crearDb(nombre));
    await abrirBase(db);
    expect(db.verno).toBe(ESQUEMA_ACTUAL);
    const leido: ArchivoDatos["datos"] = {};
    for (const tabla of NOMBRES_TABLAS) leido[tabla] = await db.table(tabla).toArray();
    // Lo mismo que la cadena pura (2 y después 3), tabla por tabla (sin importar el orden en que las devuelve IndexedDB).
    expect(canonico(leido)).toEqual(canonico(migrarHasta(v1, 1)));
    for (const tabla of NOMBRES_TABLAS) expect(leido[tabla]?.length, tabla).toBe(v1[tabla]?.length);
    expect((await db.perfil.get("yo"))?.zonasSensibles).toEqual(["hombro", "codo", "muñeca", "rodilla"]);
    expect((await db.perfil.get("yo")) as unknown as Record<string, unknown>).toMatchObject({
      seriesAproximacion: true,
      condiciones: [],
      horaEntrenamiento: "",
      mayorDeEdad: true,
    });
    expect(await db.perfil.get("yo")).not.toHaveProperty("edad");
    expect((await db.meta.get("esquema"))?.valor).toBe(ESQUEMA_ACTUAL);
  });

  it("TST-F1-060 si el upgrade falla a mitad, la base queda en la versión 1 con la zona combinada y la app ofrece exportar los datos tal como estaban", async () => {
    const v1 = v1ConCombinada();
    const nombre = nombreNuevo();
    await sembrarV1(nombre, v1);
    // La migración real, y después un id repetido en `tests`: la escritura falla con perfil, meta y sesiones ya reescritos.
    const rota: Migracion = (datos) => {
      const m = migrarAe2(datos);
      return { ...m, tests: [...(m.tests ?? []), ...(m.tests ?? []).slice(0, 1)] };
    };
    const resultado = await abrirConRespaldo(async () => {
      const db = abrirComoV2(nombre, rota);
      await db.open();
      return db;
    }, nombre);
    expect(resultado.estado).toBe("migracion-fallida");
    if (resultado.estado !== "migracion-fallida") return;
    registrar(resultado.respaldo);
    expect(resultado.respaldo.verno).toBe(1);
    const exportables = await leerTodoDinamico(resultado.respaldo);
    expect(canonico(exportables)).toEqual(canonico(v1)); // nada migrado, nada perdido, nada duplicado
    expect(filaDe(exportables, "perfil").zonasSensibles).toContain(COMBINADA);
  });

  it("TST-F1-059 una base nueva nace en la versión actual (3) con meta.esquema = 3, sin pasar por la migración", async () => {
    const db = registrar(crearDb(nombreNuevo()));
    await abrirBase(db);
    expect(db.verno).toBe(3);
    expect((await db.meta.get("esquema"))?.valor).toBe(3);
    expect((await db.meta.toArray()).map((f) => f.clave).sort()).toEqual(["esquema", "generacion"]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Migración 3 (DES-D2-11, D146): sin la edad exacta del perfil ni el motivo de pausa como texto libre.
// ---------------------------------------------------------------------------------------------------------------

/** Datos del esquema 2 (e2) con una pausa por cada caso de motivo y un campo que el código no conoce en el perfil. */
function v2ConMotivos(): ArchivoDatos["datos"] {
  const e2 = structuredClone(fixture(2).datos);
  const perfil = e2.perfil?.[0] as Record<string, unknown>;
  perfil.seriesAproximacion = true; // campo opcional: la migración no lo pierde
  const base = e2.pausas?.[0] as Record<string, unknown>;
  e2.pausas = [
    { ...base, id: "p-texto", motivo: "Me operé la rodilla, vuelvo en marzo" },
    { ...base, id: "p-vacio", motivo: "" },
    { ...base, id: "p-codigo", motivo: "viaje" },
    { ...base, id: "p-mayuscula", motivo: "Viaje" },
  ];
  return e2;
}

/** Siembra una base en la versión 2 (con el esquema de producción de las versiones 1 y 2) y la deja cerrada. */
async function sembrarV2(nombre: string, datos: ArchivoDatos["datos"]) {
  const db = new Dexie(nombre);
  db.version(1).stores({ ...ESQUEMA_V1 });
  db.version(2).stores({ ...ESQUEMA_V1 });
  await db.open();
  await db.transaction("rw", db.tables, async () => {
    for (const t of db.tables) {
      await t.clear();
      await t.bulkAdd(datos[t.name] ?? []);
    }
  });
  db.close();
}

describe("migrarAe3 (DES-D2-11, D146)", () => {
  it("TST-F9-070 cambia la edad del perfil por la marca de mayor de edad, sin el número, y cada motivo de pausa por su código", () => {
    const v2 = v2ConMotivos();
    const antes = structuredClone(v2);
    const despues = migrarAe3(v2);
    expect(v2).toEqual(antes); // no toca la entrada
    const perfil = filaDe(despues, "perfil");
    expect(perfil.mayorDeEdad).toBe(true);
    expect(perfil).not.toHaveProperty("edad");
    // Ningún otro campo del perfil cambia (también el opcional que el código no lista).
    const { edad: _edad, ...restoAntes } = filaDe(antes, "perfil");
    const { mayorDeEdad: _marca, ...restoDespues } = perfil;
    expect(restoDespues).toEqual(restoAntes);
    // El texto libre pasa a "otro" sin conservarlo; vacío sigue "Sin motivo"; un código queda igual.
    const motivos = Object.fromEntries(
      (despues.pausas as { id: string; motivo: string }[]).map((p) => [p.id, p.motivo] as const),
    );
    expect(motivos).toEqual({ "p-texto": "otro", "p-vacio": "", "p-codigo": "viaje", "p-mayuscula": "otro" });
    expect(JSON.stringify(despues)).not.toContain("rodilla, vuelvo");
    expect(metaDe(despues, "esquema")).toBe(3);
    // Las demás tablas quedan iguales, fila por fila, y ninguna cambia de cantidad.
    for (const tabla of NOMBRES_TABLAS) {
      expect(despues[tabla]?.length, tabla).toBe(antes[tabla]?.length);
      if (!["meta", "perfil", "pausas"].includes(tabla)) expect(despues[tabla], tabla).toEqual(antes[tabla]);
    }
    // Las demás filas de meta, también.
    const sinEsquema = (d: ArchivoDatos["datos"]) =>
      (d.meta as { clave: string }[]).filter((f) => f.clave !== "esquema");
    expect(sinEsquema(despues)).toEqual(sinEsquema(antes));
  });

  it("TST-F9-070 lo migrado desde el fixture e2 pasa la validación del esquema 3 y es el e3, salvo el motivo de la pausa", () => {
    const migrado = migrarHasta(fixture(2).datos, 2);
    expect(() => VALIDADORES[3]?.(migrado)).not.toThrow();
    const e3 = fixture(3).datos;
    expect({ ...migrado, pausas: [] }).toEqual({ ...e3, pausas: [] });
    // e2 trae "Gripe" (texto libre): pasa a "otro"; el e3, hecho con la app nueva, eligió "enfermedad".
    expect((migrado.pausas as { motivo: string }[]).map((p) => p.motivo)).toEqual(["otro"]);
    expect(JSON.stringify(migrado)).not.toContain('"edad"');
  });

  it("TST-F9-071 con una edad que no es de 18 a 100 (una fila dañada) se borra el número y no se pone la marca: la app vuelve a pedir la edad", () => {
    for (const edad of [17, 101, 25.5, "30", null]) {
      const v2 = v2ConMotivos();
      filaDe(v2, "perfil").edad = edad;
      const perfil = filaDe(migrarAe3(v2), "perfil");
      expect(perfil, String(edad)).not.toHaveProperty("edad");
      expect(perfil, String(edad)).not.toHaveProperty("mayorDeEdad");
    }
    // Un motivo que no es texto (dañado) queda "Sin motivo".
    const v2 = v2ConMotivos();
    filaDe(v2, "pausas").motivo = 7;
    expect(filaDe(migrarAe3(v2), "pausas").motivo).toBe("");
  });

  it("TST-F9-070 es idempotente: aplicarla otra vez no cambia nada y sobre el e3 no reescribe ninguna tabla salvo meta", () => {
    const una = migrarAe3(v2ConMotivos());
    const dos = migrarAe3(una);
    expect(dos).toEqual(una);
    for (const tabla of NOMBRES_TABLAS) expect(dos[tabla], tabla).toBe(una[tabla]);
    const e3 = fixture(3).datos;
    expect(migrarAe3(e3)).toEqual(e3);
    expect(MIGRACIONES[3]).toBe(migrarAe3);
    expect(ESQUEMA_ACTUAL).toBe(3);
  });
});

describe("upgrade real de la versión 2 a la 3 (DES-D2-11, D146)", () => {
  it("TST-F9-070 una base v2 abre con la app en la versión 3 con la marca, sin la edad ni el texto libre, y sin perder ni duplicar filas", async () => {
    const v2 = v2ConMotivos();
    const nombre = nombreNuevo();
    await sembrarV2(nombre, v2);

    const db = registrar(crearDb(nombre));
    await abrirBase(db);
    expect(db.verno).toBe(3);
    const leido: ArchivoDatos["datos"] = {};
    for (const tabla of NOMBRES_TABLAS) leido[tabla] = await db.table(tabla).toArray();
    expect(canonico(leido)).toEqual(canonico(migrarAe3(v2)));
    for (const tabla of NOMBRES_TABLAS) expect(leido[tabla]?.length, tabla).toBe(v2[tabla]?.length);
    const perfil = (await db.perfil.get("yo")) as unknown as Record<string, unknown>;
    expect(perfil.mayorDeEdad).toBe(true);
    expect(perfil).not.toHaveProperty("edad");
    expect((await db.pausas.toArray()).map((p) => p.motivo).sort()).toEqual(["", "otro", "otro", "viaje"]);
    expect((await db.meta.get("esquema"))?.valor).toBe(3);
  });

  it("TST-F9-071 si el upgrade a la 3 falla a mitad, la base queda en la versión 2 con todo como estaba y se ofrece exportarla", async () => {
    const v2 = v2ConMotivos();
    const nombre = nombreNuevo();
    await sembrarV2(nombre, v2);
    // La migración real, y después un id repetido en `tests`: la escritura falla con perfil y pausas ya reescritos.
    const rota: Migracion = (datos) => {
      const m = migrarAe3(datos);
      return { ...m, tests: [...(m.tests ?? []), ...(m.tests ?? []).slice(0, 1)] };
    };
    const resultado = await abrirConRespaldo(async () => {
      const db = registrar(new Dexie(nombre));
      db.version(1).stores({ ...ESQUEMA_V1 });
      db.version(2).stores({});
      db.version(3)
        .stores({})
        .upgrade((tx) => migrarDentroDelUpgrade(tx, rota));
      await db.open();
      return db;
    }, nombre);
    expect(resultado.estado).toBe("migracion-fallida");
    if (resultado.estado !== "migracion-fallida") return;
    registrar(resultado.respaldo);
    expect(resultado.respaldo.verno).toBe(2);
    expect(canonico(await leerTodoDinamico(resultado.respaldo))).toEqual(canonico(v2)); // nada migrado ni perdido
  });
});
