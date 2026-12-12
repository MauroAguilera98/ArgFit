// REQ-F10-06 · TST-F10-044 · TST-F10-045 · TST-F10-046 · TST-F10-047 · TASK-D2-07
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NOMBRES_TABLAS, type NombreTabla, type Serie, type Sesion } from "../domain/tipos";
import { type ArgFitDb, crearDb, ESQUEMA_V1, leerGeneracion } from "./db";
import { reemplazarTodo, vaciarTodo } from "./escribir";
import {
  alCambiarHechos,
  CLAVES_META_DE_HECHOS,
  hechosEnCache,
  leerHechosConCache,
  TABLAS_DE_HECHOS,
  tocaHechos,
} from "./lecturaHechos";
import { leerHechos } from "./progreso";
import { PROYECCIONES } from "./proyecciones";

// Se cuenta cuántas veces se lee el historial entero: `leerHechos` es la original, envuelta en un espía.
vi.mock("./progreso", async (importOriginal) => {
  const m = await importOriginal<typeof import("./progreso")>();
  return { ...m, leerHechos: vi.fn(m.leerHechos) };
});
const { leerHechos: leerOriginal } = await vi.importActual<typeof import("./progreso")>("./progreso");
const lecturas = vi.mocked(leerHechos);

const DIA = "2026-12-02";
const T0 = new Date(2026, 11, 2, 10, 0, 0).getTime();

const sesion = (id: string, o: Partial<Sesion> = {}): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: DIA,
  inicio: T0,
  fin: T0 + 3_600_000,
  creadaEn: T0,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "press-banca", series: 3, repsMin: 6, repsMax: 10 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...o,
});
const serie = (sesionId: string, numero: number): Serie => ({
  id: `${sesionId}:0:press-banca:${numero}`,
  sesionId,
  ejercicioId: "press-banca",
  diaLogico: DIA,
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
  confirmadaEn: T0 + numero * 60_000,
});

/** Una fila cualquiera con la clave de su tabla: alcanza para que la tabla cambie. */
function filaDe(tabla: NombreTabla, id: string): Record<string, unknown> {
  const clave = ESQUEMA_V1[tabla].split(",")[0]?.trim() ?? "id";
  return { [clave]: id };
}

let db: ArgFitDb;
let generacion: number;

beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  await db.sesiones.put(sesion("s1"));
  await db.series.bulkPut([serie("s1", 1), serie("s1", 2)]);
  await db.meta.put({ clave: "maxAhora", valor: T0 + 120_000 });
  generacion = await leerGeneracion(db);
  lecturas.mockClear();
});
afterEach(async () => {
  db.close();
  await db.delete();
});

describe("lectura de hechos con caché (DES-D1-07)", () => {
  it("TST-F10-044 da exactamente lo mismo que leer todo de nuevo, y la segunda vez no vuelve a leer", async () => {
    const primera = await leerHechosConCache(db, generacion);
    expect(primera).toStrictEqual(await leerOriginal(db));
    expect(await leerHechosConCache(db, generacion)).toBe(primera);
    expect(hechosEnCache(db, generacion)).toBe(primera);
    expect(lecturas).toHaveBeenCalledTimes(1);
  });

  it("TST-F10-044 dos pantallas que piden a la vez comparten una sola lectura", async () => {
    const [a, b] = await Promise.all([leerHechosConCache(db, generacion), leerHechosConCache(db, generacion)]);
    expect(a).toBe(b);
    expect(lecturas).toHaveBeenCalledTimes(1);
  });

  it.each(TABLAS_DE_HECHOS.filter((t) => t !== "meta"))(
    "TST-F10-044 escribir en %s avisa y la lectura siguiente es igual a leer todo de nuevo",
    async (tabla) => {
      const antes = await leerHechosConCache(db, generacion);
      const oyente = vi.fn();
      const soltar = alCambiarHechos(db, generacion, oyente);
      await db.table(tabla).put(filaDe(tabla, `nueva-${tabla}`));
      expect(oyente).toHaveBeenCalledTimes(1);
      const despues = await leerHechosConCache(db, generacion);
      expect(despues).not.toStrictEqual(antes);
      expect(despues).toStrictEqual(await leerOriginal(db));
      expect(lecturas).toHaveBeenCalledTimes(2);
      soltar();
    },
  );

  it.each(["maxAhora", "descargas"] as const)(
    "TST-F10-044 escribir meta.%s avisa y la lectura siguiente lo trae",
    async (clave) => {
      const antes = await leerHechosConCache(db, generacion);
      const valor = clave === "maxAhora" ? T0 + 999_000 : ["2026-11-30"];
      await db.meta.put({ clave, valor });
      const despues = await leerHechosConCache(db, generacion);
      expect(despues).not.toStrictEqual(antes);
      expect(despues).toStrictEqual(await leerOriginal(db));
    },
  );

  it("TST-F10-044 una lectura que estaba en vuelo cuando se escribió no queda guardada", async () => {
    // La lectura en vuelo trae lo de antes de la escritura y termina después de ella (se la suelta a mano).
    const vieja = await leerOriginal(db);
    let soltar: () => void = () => undefined;
    lecturas.mockImplementationOnce(() => new Promise((r) => (soltar = () => r(vieja))));
    const enVuelo = leerHechosConCache(db, generacion);
    await db.series.put(serie("s1", 3));
    soltar();
    expect(await enVuelo).toBe(vieja);
    // Entre la lectura vieja y la nueva, la caché no tiene nada: lo viejo no quedó guardado como vigente.
    expect(hechosEnCache(db, generacion)).toBeUndefined();
    const despues = await leerHechosConCache(db, generacion);
    expect(despues).not.toBe(vieja);
    expect(despues.series.map((s) => s.id)).toContain("s1:0:press-banca:3");
    expect(despues).toStrictEqual(await leerOriginal(db));
    expect(hechosEnCache(db, generacion)).toBe(despues);
    expect(lecturas).toHaveBeenCalledTimes(2);
  });

  it("TST-F10-044 una lectura que falla no queda guardada: la siguiente vuelve a leer", async () => {
    lecturas.mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    await expect(leerHechosConCache(db, generacion)).rejects.toThrow("ARGFIT-PRUEBA");
    expect(await leerHechosConCache(db, generacion)).toStrictEqual(await leerOriginal(db));
    expect(lecturas).toHaveBeenCalledTimes(2);
  });

  it.each(NOMBRES_TABLAS.filter((t) => !(TABLAS_DE_HECHOS as readonly string[]).includes(t)))(
    "TST-F10-045 escribir en %s no avisa ni vuelve a leer",
    async (tabla) => {
      const antes = await leerHechosConCache(db, generacion);
      const oyente = vi.fn();
      alCambiarHechos(db, generacion, oyente);
      await db.table(tabla).put(filaDe(tabla, `otra-${tabla}`));
      expect(oyente).not.toHaveBeenCalled();
      expect(await leerHechosConCache(db, generacion)).toBe(antes);
      expect(lecturas).toHaveBeenCalledTimes(1);
    },
  );

  it("TST-F10-045 escribir otras claves de meta (aviso de festejo visto, chequeo de descanso) no vuelve a leer", async () => {
    const antes = await leerHechosConCache(db, generacion);
    await db.meta.bulkPut([
      { clave: "ultimoFestejado", valor: { nivel: 2, rangos: {} } },
      { clave: "logrosAvisados", valor: ["L01"] },
      { clave: "chequeoDescanso", valor: { diaLogico: DIA, chequeo: {} } },
    ]);
    expect(await leerHechosConCache(db, generacion)).toBe(antes);
    expect(lecturas).toHaveBeenCalledTimes(1);
  });

  it("TST-F10-045 las tablas que lee el historial son exactamente las que vigila la caché, y de meta solo sus claves", async () => {
    // Un espía en el núcleo de Dexie anota qué tablas y qué claves de meta se leen.
    const espiada = crearDb(`argfit-test-${crypto.randomUUID()}`);
    const tablas = new Set<string>();
    const clavesMeta = new Set<unknown>();
    espiada.use({
      stack: "dbcore",
      name: "espia",
      create: (abajo) => ({
        ...abajo,
        table: (nombre) => {
          const t = abajo.table(nombre);
          return {
            ...t,
            get: (req) => {
              tablas.add(nombre);
              if (nombre === "meta") clavesMeta.add(req.key);
              return t.get(req);
            },
            getMany: (req) => {
              tablas.add(nombre);
              if (nombre === "meta") for (const k of req.keys) clavesMeta.add(k);
              return t.getMany(req);
            },
            query: (req) => {
              tablas.add(nombre);
              if (nombre === "meta") clavesMeta.add("*");
              return t.query(req);
            },
            openCursor: (req) => {
              tablas.add(nombre);
              if (nombre === "meta") clavesMeta.add("*");
              return t.openCursor(req);
            },
            count: (req) => {
              tablas.add(nombre);
              return t.count(req);
            },
          };
        },
      }),
    });
    await espiada.open();
    tablas.clear();
    clavesMeta.clear();
    await leerOriginal(espiada);
    expect([...tablas].sort()).toStrictEqual([...TABLAS_DE_HECHOS].sort());
    for (const k of clavesMeta) expect(CLAVES_META_DE_HECHOS as readonly unknown[]).toContain(k);
    espiada.close();
    await espiada.delete();
  });

  it("TST-F10-045 cada proyección depende solo de tablas que vigila la caché", () => {
    for (const p of PROYECCIONES)
      for (const t of p.depende) expect(TABLAS_DE_HECHOS as readonly string[], p.nombre).toContain(t);
  });

  it("TST-F10-046 borrar todo descarta lo leído: lo siguiente sale vacío", async () => {
    const antes = await leerHechosConCache(db, generacion);
    expect(antes.series).toHaveLength(2);
    const nueva = await vaciarTodo(db, generacion);
    const despues = await leerHechosConCache(db, nueva);
    expect(despues.series).toHaveLength(0);
    expect(despues.sesiones).toHaveLength(0);
    expect(despues).toStrictEqual(await leerOriginal(db));
  });

  it("TST-F10-046 importar descarta lo leído: lo siguiente sale de los datos importados", async () => {
    await leerHechosConCache(db, generacion);
    await reemplazarTodo(db, generacion, async () => {
      for (const t of db.tables) await t.clear();
      await db.meta.bulkAdd([
        { clave: "esquema", valor: 2 },
        { clave: "generacion", valor: generacion + 1 },
      ]);
      await db.sesiones.put(sesion("importada"));
    });
    const despues = await leerHechosConCache(db, generacion + 1);
    expect(despues.sesiones.map((s) => s.id)).toStrictEqual(["importada"]);
    expect(despues.series).toHaveLength(0);
  });

  it("TST-F10-046 con otra generación no se usa lo leído con la anterior", async () => {
    await leerHechosConCache(db, generacion);
    expect(hechosEnCache(db, generacion + 1)).toBeUndefined();
    await leerHechosConCache(db, generacion + 1);
    expect(lecturas).toHaveBeenCalledTimes(2);
  });

  it("TST-F10-047 una serie guardada en otra pestaña llega por el aviso entre pestañas y esta la muestra sin recargar", async () => {
    const antes = await leerHechosConCache(db, generacion);
    const oyente = vi.fn();
    alCambiarHechos(db, generacion, oyente);
    // La otra pestaña escribe con IndexedDB directo (sin el Dexie de esta) y avisa como lo hace Dexie en cada pestaña.
    await new Promise<void>((ok, fallo) => {
      const pedido = indexedDB.open(db.name);
      pedido.onerror = () => fallo(pedido.error);
      pedido.onsuccess = () => {
        const otra = pedido.result;
        const tx = otra.transaction("series", "readwrite");
        tx.objectStore("series").put(serie("s1", 9));
        tx.oncomplete = () => {
          otra.close();
          ok();
        };
        tx.onerror = () => fallo(tx.error);
      };
    });
    expect(await leerHechosConCache(db, generacion)).toBe(antes);
    const canal = new BroadcastChannel("x-storagemutated-1");
    canal.postMessage({ [`idb://${db.name}/series/`]: { d: 1, from: "s1:0:press-banca:9", to: "s1:0:press-banca:9" } });
    await vi.waitFor(() => expect(oyente).toHaveBeenCalled());
    canal.close();
    const despues = await leerHechosConCache(db, generacion);
    expect(despues.series.map((s) => s.id)).toContain("s1:0:press-banca:9");
  });

  it("TST-F10-047 un aviso de otra pestaña sobre otra base o sobre tablas que no se usan no vuelve a leer", () => {
    expect(tocaHechos("argfit", { "idb://otra/series/": {} })).toBe(false);
    expect(tocaHechos("argfit", { "idb://argfit/perfil/": {} })).toBe(false);
    expect(tocaHechos("argfit", { "idb://argfit/series/": {} })).toBe(true);
    // Dexie manda `all` cuando no sabe qué cambió (la página volvió de la caché del navegador).
    expect(tocaHechos("argfit", { all: { d: 1, from: -Infinity, to: [[]] } })).toBe(true);
    // Un rango de meta que no se puede leer cuenta como que sí tocó.
    expect(tocaHechos("argfit", { "idb://argfit/meta/": "?" })).toBe(true);
  });
});
