// REQ-F9-06 · TST-F9-013 · TST-F9-014 · TST-F9-015 · TASK-D2-06
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";
import { NOMBRES_TABLAS } from "../../domain/tipos";
import { alCambiarVersion, crearDb, ESQUEMA_V1 } from "../db";
import {
  type ArchivoDatos,
  abrirConRespaldo,
  abrirDinamico,
  ESQUEMA_ACTUAL,
  leerArchivo,
  leerTodoDinamico,
  MIGRACIONES,
  type Migracion,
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

/** Carga un archivo en una base v1 real, con el esquema de producción, y la deja cerrada. */
async function sembrarV1(nombre: string, datos: ArchivoDatos["datos"]) {
  const db = crearDb(nombre);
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

  it("TST-F9-013 el fixture e1 trae un año de datos en todas las tablas, sin ids repetidos", () => {
    const e1 = fixture(1);
    expect(e1.esquema).toBe(1);
    expect(Object.keys(e1.datos).sort()).toEqual([...NOMBRES_TABLAS].sort());
    for (const tabla of NOMBRES_TABLAS) expect(e1.datos[tabla]?.length, tabla).toBeGreaterThan(0);
    const dias = new Set((e1.datos.sesiones ?? []).map((s) => (s as { diaLogico: string }).diaLogico));
    expect(dias.size).toBeGreaterThan(150);
    for (const tabla of NOMBRES_TABLAS) {
      const clave =
        tabla === "meta"
          ? "clave"
          : tabla === "misionesDia"
            ? "diaLogico"
            : tabla === "ajustesEjercicio"
              ? "ejercicioId"
              : "id";
      const ids = (e1.datos[tabla] ?? []).map((f) => (f as Record<string, unknown>)[clave]);
      expect(new Set(ids).size, tabla).toBe(ids.length);
    }
  });
});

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
      expect(migrados).toEqual(archivo.datos); // hasta que exista la versión 2, migrar desde e1 no cambia nada
    }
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

    const pestanaVieja = registrar(crearDb(nombre));
    let avisos = 0;
    alCambiarVersion(pestanaVieja, () => avisos++);
    await pestanaVieja.open();

    const pestanaNueva = abrirComoV2(nombre, aV2);
    await pestanaNueva.open(); // migra: la vieja recibe versionchange
    expect(avisos).toBe(1);
    expect(pestanaVieja.isOpen()).toBe(false);

    await expect(pestanaVieja.series.put({ ...(e1.datos.series?.[0] as object), reps: 99 } as never)).rejects.toThrow();
    const series = await pestanaNueva.table("series").toArray();
    expect(series.length).toBe(e1.datos.series?.length);
    expect(series.some((s) => s.reps === 99)).toBe(false);
  });
});
