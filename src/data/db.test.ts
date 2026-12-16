// REQ-F8-08 · REQ-F9-06 · TST-F8-019 · TST-F8-020 · TST-F9-014 · TASK-D2-01 · TASK-D2-03 · REQ-F1-17 · TST-F1-059 · TASK-F1-08
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { diaLogico, horaEfectiva } from "../domain/tiempo";
import { NOMBRES_TABLAS, type Serie, type Sesion } from "../domain/tipos";
import { type ArgFitDb, abrirBase, crearDb, ESQUEMA_V1, leerGeneracion, leerMaxAhora } from "./db";
import { ErrorGeneracion, escribir, reemplazarTodo, vaciarTodo } from "./escribir";
import { abrirConRespaldo, ESQUEMA_ACTUAL } from "./migraciones";

let db: ArgFitDb;
let nombre: string;

beforeEach(async () => {
  nombre = `argfit-test-${crypto.randomUUID()}`;
  db = crearDb(nombre);
  await db.open();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  db.close();
  await db.delete();
});

// Fábricas armadas desde los tipos compartidos: un campo nuevo en el tipo obliga a tocarlas.
const sesion = (o: Partial<Sesion> = {}): Sesion => ({
  id: "s1",
  tipo: "fuerza",
  diaLogico: "2026-12-02",
  inicio: 1_000,
  fin: null,
  creadaEn: 1_000,
  estado: "en curso",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...o,
});
const serie = (n: number, o: Partial<Serie> = {}): Serie => ({
  id: `s1:0:press-banca:${n}`,
  sesionId: "s1",
  ejercicioId: "press-banca",
  diaLogico: "2026-12-02",
  carga: 6000,
  cargaIngresada: 60,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: 2_000,
  ...o,
});

describe("esquema de la base (DES-D2-01, DES-D2-08)", () => {
  it("TST-F8-019 (DES-D2-01) la base tiene exactamente las 17 tablas del diseño y ninguna más", () => {
    expect(db.tables.map((t) => t.name).sort()).toEqual([...NOMBRES_TABLAS].sort());
    expect(Object.keys(ESQUEMA_V1).sort()).toEqual([...NOMBRES_TABLAS].sort());
    // DES-D2-08 y DES-D2-11: las versiones 2 y 3 declaran las mismas tablas, claves e índices que la 1.
    expect(db.verno).toBe(3);
  });

  it("TST-F8-019 (DES-D2-01) cada tabla tiene la clave y los índices del diseño", () => {
    // Escrito a mano desde la tabla de DES-D2-01: es el oráculo, no se deriva del código.
    const esperado: Record<string, { clave: string; indices: string[] }> = {
      meta: { clave: "clave", indices: [] },
      perfil: { clave: "id", indices: [] },
      aptitud: { clave: "id", indices: ["fecha"] },
      confirmaciones: { clave: "id", indices: ["[tipo+ejercicioId]", "fecha"] },
      bloqueos: { clave: "id", indices: ["ejercicioId", "fecha"] },
      ejerciciosPropios: { clave: "id", indices: [] },
      ajustesEjercicio: { clave: "ejercicioId", indices: [] },
      rutinas: { clave: "id", indices: [] },
      versionesRutina: { clave: "id", indices: ["rutinaId"] },
      plan: { clave: "id", indices: ["desde"] },
      sesiones: { clave: "id", indices: ["diaLogico", "estado", "[tipo+diaLogico]"] },
      series: { clave: "id", indices: ["sesionId", "[ejercicioId+diaLogico]"] },
      tests: { clave: "id", indices: ["[tipo+fecha]"] },
      misionesDia: { clave: "diaLogico", indices: [] },
      misiones: { clave: "id", indices: [] },
      puntajesMedidos: { clave: "id", indices: ["[atributo+fecha]"] },
      pausas: { clave: "id", indices: ["semanaDesde"] },
    };
    for (const tabla of db.tables) {
      const e = esperado[tabla.name];
      expect(e, tabla.name).toBeDefined();
      expect(tabla.schema.primKey.name, tabla.name).toBe(e?.clave);
      expect(tabla.schema.indexes.map((i) => i.name).sort(), tabla.name).toEqual([...(e?.indices ?? [])].sort());
      // Ningún índice compuesto es único: puede haber varias confirmaciones del mismo tipo y ejercicio (DES-D2-01).
      expect(
        tabla.schema.indexes.filter((i) => i.unique),
        tabla.name,
      ).toEqual([]);
    }
  });

  it("TST-F8-019 (DES-D2-01) una base nueva nace con meta.esquema = 3 (el actual) y meta.generacion = 0", async () => {
    expect((await db.meta.get("esquema"))?.valor).toBe(3);
    expect(ESQUEMA_ACTUAL).toBe(3);
    expect(await leerGeneracion(db)).toBe(0);
    expect(await leerMaxAhora(db)).toBe(0);
  });

  it("TST-F8-019 (DES-D2-01) se busca por los índices compuestos del diseño", async () => {
    await db.sesiones.bulkPut([sesion({ id: "a", tipo: "fuerza" }), sesion({ id: "b", tipo: "movilidad" })]);
    await db.series.bulkPut([serie(1), serie(2, { ejercicioId: "sentadilla", id: "s1:1:sentadilla:1" })]);
    expect(
      (await db.sesiones.where("[tipo+diaLogico]").equals(["movilidad", "2026-12-02"]).toArray()).map((s) => s.id),
    ).toEqual(["b"]);
    expect(await db.series.where("[ejercicioId+diaLogico]").equals(["press-banca", "2026-12-02"]).count()).toBe(1);
  });
});

describe("escribir() (DES-D2-02)", () => {
  it("TST-F8-020 (DES-D2-02) escribe en una transacción junto con meta.maxAhora", async () => {
    const generacion = await leerGeneracion(db);
    await escribir(db, [db.sesiones, db.series], { generacion, hechoEn: 5_000 }, async () => {
      await db.sesiones.put(sesion());
      await db.series.put(serie(1));
    });
    expect(await db.series.count()).toBe(1);
    expect(await leerMaxAhora(db)).toBe(5_000);
  });

  it("TST-F8-020 (DES-D2-02) si algo falla a mitad no se escribe nada, ni siquiera maxAhora", async () => {
    const generacion = await leerGeneracion(db);
    await expect(
      escribir(db, [db.sesiones, db.series], { generacion, hechoEn: 9_000 }, async () => {
        await db.sesiones.put(sesion());
        await db.series.put(serie(1));
        throw new Error("falla simulada");
      }),
    ).rejects.toThrow("falla simulada");
    expect(await db.sesiones.count()).toBe(0);
    expect(await db.series.count()).toBe(0);
    expect(await leerMaxAhora(db)).toBe(0);
  });

  it("TST-F8-020 (DES-D2-02) con otra generación (importó o borró otra pestaña) no guarda nada y avisa con un código", async () => {
    const vieja = await leerGeneracion(db); // la que leyó la pestaña al abrir
    await db.meta.put({ clave: "generacion", valor: vieja + 1 }); // otra pestaña importó
    let llamadas = 0;
    const intento = escribir(db, [db.series], { generacion: vieja, hechoEn: 3_000 }, async () => {
      llamadas++;
      await db.series.put(serie(1));
    });
    await expect(intento).rejects.toBeInstanceOf(ErrorGeneracion);
    await expect(intento).rejects.toMatchObject({ codigo: "ARGFIT-D2-GENERACION" });
    expect(await db.series.count()).toBe(0);
    expect(await leerMaxAhora(db)).toBe(0);
    expect(llamadas).toBe(0); // ni siquiera se llegó a ejecutar la escritura
  });

  it("TST-F8-020 (DES-D2-02) la generación vale 0 si la fila no existe (base recién borrada)", async () => {
    await db.meta.delete("generacion");
    await escribir(db, [db.series], { generacion: 0 }, async () => {
      await db.series.put(serie(1));
    });
    expect(await db.series.count()).toBe(1);
  });

  it("TST-F8-020 (DES-D2-02) sin hechoEn (no es un hecho nuevo) no toca meta.maxAhora", async () => {
    const generacion = await leerGeneracion(db);
    await escribir(db, [db.series], { generacion, hechoEn: 7_000 }, async () => {
      await db.series.put(serie(1));
    });
    await escribir(db, [db.series], { generacion }, async () => {
      await db.series.put(serie(1, { reps: 9 }));
    });
    expect(await leerMaxAhora(db)).toBe(7_000);
  });

  it("TST-F8-020 (DES-D2-02) solo puede tocar las tablas que declara (más meta)", async () => {
    const generacion = await leerGeneracion(db);
    await expect(
      escribir(db, [db.series], { generacion }, async () => {
        await db.sesiones.put(sesion());
      }),
    ).rejects.toThrow();
    expect(await db.sesiones.count()).toBe(0);
  });
});

describe("escribir() no se puede saltear ni usar mal (DES-D2-02)", () => {
  it("TST-F8-020 (DES-D2-02) rechaza un hechoEn que no es un número finito, sin ejecutar nada", async () => {
    const generacion = await leerGeneracion(db);
    for (const hechoEn of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      let llamadas = 0;
      await expect(
        escribir(db, [db.series], { generacion, hechoEn }, async () => {
          llamadas++;
          await db.series.put(serie(1));
        }),
      ).rejects.toMatchObject({ codigo: "ARGFIT-D2-HECHO" });
      expect(llamadas).toBe(0);
    }
    expect(await db.series.count()).toBe(0);
    expect(await leerMaxAhora(db)).toBe(0);
  });

  it("TST-F8-020 (DES-D2-02) rechaza y deshace un fn que escribe meta.generacion o meta.maxAhora por su cuenta", async () => {
    const generacion = await leerGeneracion(db);
    const maliciosos: { nombre: string; fn: () => Promise<unknown> }[] = [
      { nombre: "sube la generación", fn: () => db.meta.put({ clave: "generacion", valor: generacion + 5 }) },
      { nombre: "baja el máximo", fn: () => db.meta.put({ clave: "maxAhora", valor: 1 }) },
      { nombre: "inventa un máximo", fn: () => db.meta.put({ clave: "maxAhora", valor: 9_999_999 }) },
      { nombre: "borra la generación", fn: () => db.meta.delete("generacion") },
      { nombre: "vacía meta", fn: () => db.meta.clear() },
    ];
    await escribir(db, [db.series], { generacion, hechoEn: 4_000 }, async () => {
      await db.series.put(serie(1));
    });
    for (const { nombre, fn } of maliciosos) {
      await expect(
        escribir(db, [db.series], { generacion }, async () => {
          await db.series.put(serie(2));
          await fn();
        }),
        nombre,
      ).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
    }
    expect(await leerGeneracion(db)).toBe(generacion);
    expect(await leerMaxAhora(db)).toBe(4_000);
    expect(await db.series.count()).toBe(1); // ninguna de las escrituras con la serie 2 quedó
  });

  it("TST-F8-020 (DES-D2-02) sí deja escribir otras claves de meta, como la última exportación", async () => {
    const generacion = await leerGeneracion(db);
    await escribir(db, [], { generacion }, async () => {
      await db.meta.put({ clave: "ultimaExportacion", valor: 123 });
    });
    expect((await db.meta.get("ultimaExportacion"))?.valor).toBe(123);
  });
});

describe("meta.maxAhora y reloj (DES-D2-07)", () => {
  it("TST-F8-020 atrasar el reloj no baja meta.maxAhora", async () => {
    const generacion = await leerGeneracion(db);
    const hechoEn = new Date(2026, 11, 2, 15, 0).getTime();
    await escribir(db, [db.series], { generacion, hechoEn }, async () => {
      await db.series.put(serie(1));
    });
    const relojAtrasado = hechoEn - 6 * 3_600_000;
    await escribir(db, [db.series], { generacion, hechoEn: relojAtrasado }, async () => {
      await db.series.put(serie(2));
    });
    expect(await leerMaxAhora(db)).toBe(hechoEn);
    expect(await db.series.count()).toBe(2);
  });

  it("TST-F8-020 (DES-D2-07) una misión cumplida hoy no se duplica aunque el reloj se atrase: 5 intentos, una sola fila", async () => {
    const generacion = await leerGeneracion(db);
    const cumplida = new Date(2026, 11, 2, 15, 0).getTime();
    // Lo que hará la app: el día lógico sale de la hora efectiva y la fila usa el id determinista `diaLogico:misionId`.
    const marcar = async (ahora: number) => {
      const dia = diaLogico(horaEfectiva(ahora, await leerMaxAhora(db)));
      await escribir(db, [db.misiones], { generacion, hechoEn: ahora }, async () => {
        await db.misiones.put({ id: `${dia}:M01`, diaLogico: dia, misionId: "M01", hechaEn: ahora });
      });
    };
    await marcar(cumplida);
    // Reloj atrasado 6 h, 7 h y 12 h (esta última cruza la medianoche lógica), y de nuevo el mismo instante.
    for (const atraso of [6, 7, 12, 0]) await marcar(cumplida - atraso * 3_600_000);
    const filas = await db.misiones.toArray();
    expect(filas.map((f) => f.id)).toEqual(["2026-12-02:M01"]);
    expect(await leerMaxAhora(db)).toBe(cumplida);
  });

  it("TST-F8-020 (DES-D2-02) la misión no se puede volver a cumplir si otra pestaña cambió la generación: se rechaza y sigue habiendo una fila", async () => {
    const generacion = await leerGeneracion(db);
    const ahora = new Date(2026, 11, 2, 15, 0).getTime();
    const marcar = (gen: number) =>
      escribir(db, [db.misiones], { generacion: gen, hechoEn: ahora }, async () => {
        const dia = diaLogico(ahora);
        await db.misiones.put({ id: `${dia}:M01`, diaLogico: dia, misionId: "M01", hechaEn: ahora });
      });
    await marcar(generacion);
    await db.meta.put({ clave: "generacion", valor: generacion + 1 });
    await expect(marcar(generacion)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.misiones.count()).toBe(1);
  });

  it("TST-F8-019 (DES-D2-07) al viajar de Buenos Aires a Madrid hay una fila de misiones por día lógico, sin duplicados ni recalcular el pasado", async () => {
    const generacion = await leerGeneracion(db);
    const abrirApp = async (ahora: number, misiones: string[]) => {
      const dia = diaLogico(horaEfectiva(ahora, await leerMaxAhora(db)));
      await escribir(db, [db.misionesDia], { generacion, hechoEn: ahora }, async () => {
        await db.misionesDia.put({ diaLogico: dia, misiones, guardadaEn: ahora });
      });
    };
    vi.stubEnv("TZ", "America/Argentina/Buenos_Aires");
    const salida = new Date(2026, 11, 2, 20, 0).getTime(); // 20:00 en Buenos Aires
    await abrirApp(salida, ["M01", "M02", "M03"]);
    vi.stubEnv("TZ", "Europe/Madrid");
    const llegada = new Date(2026, 11, 3, 9, 0).getTime(); // 09:00 en Madrid
    for (const minutos of [0, 1, 30]) await abrirApp(llegada + minutos * 60_000, ["M01", "M02", "M04"]);
    // Y el reloj del teléfono vuelve hacia atrás 6 horas mientras tanto: sigue siendo el mismo día lógico.
    await abrirApp(llegada - 6 * 3_600_000, ["M01", "M02", "M04"]);
    const filas = await db.misionesDia.toArray();
    expect(filas.map((f) => f.diaLogico).sort()).toEqual(["2026-12-02", "2026-12-03"]);
    expect(filas.find((f) => f.diaLogico === "2026-12-02")?.guardadaEn).toBe(salida); // el pasado no se tocó
  });
});

describe("abrir la base de la app (REQ-F9-06)", () => {
  it("TST-F9-014 una base con meta.esquema más nuevo que el del código se informa como 'versión más nueva', sin escribir nada", async () => {
    await db.meta.put({ clave: "esquema", valor: ESQUEMA_ACTUAL + 1 });
    const antes = await db.meta.toArray();
    db.close();
    const r = await abrirConRespaldo((alBloquear) => {
      const otra = crearDb(nombre);
      otra.on("blocked", alBloquear);
      return abrirBase(otra);
    }, nombre);
    expect(r).toEqual({ estado: "version-mas-nueva", codigo: "ARGFIT-D2-VERSION-NUEVA" });
    db = crearDb(nombre);
    await db.open();
    expect(await db.meta.toArray()).toEqual(antes);
  });

  it("TST-F9-014 con el esquema del código (o una base nueva) abre normalmente", async () => {
    db.close();
    const r = await abrirConRespaldo((alBloquear) => {
      const otra = crearDb(nombre);
      otra.on("blocked", alBloquear);
      return abrirBase(otra);
    }, nombre);
    expect(r.estado).toBe("ok");
    if (r.estado === "ok") {
      expect((await r.db.meta.get("esquema"))?.valor).toBe(ESQUEMA_ACTUAL);
      r.db.close();
    }
  });
});

describe("escribir() no deja pisar generación ni maxAhora (DES-D2-02)", () => {
  it("TST-F8-020 una feature no puede pisar generacion ni maxAhora, ni siquiera pidiendo reemplazaMeta", async () => {
    const generacion = await leerGeneracion(db);
    for (const clave of ["generacion", "maxAhora"] as const) {
      await expect(
        escribir(db, [], { generacion, reemplazaMeta: true } as never, async () => {
          await db.meta.put({ clave, valor: 9_999 });
        }),
      ).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
    }
    expect(await leerGeneracion(db)).toBe(generacion);
    expect(await leerMaxAhora(db)).toBe(0);
  });

  it("TST-F9-006 reemplazarTodo exige que la generación suba (a un entero seguro) y que maxAhora no baje", async () => {
    await db.meta.put({ clave: "generacion", valor: 5 });
    await db.meta.put({ clave: "maxAhora", valor: 1_000 });
    const casos: [string, number | string, number][] = [
      ["no sube", 5, 1_000],
      ["baja", 4, 1_000],
      ["no es entero", 6.5, 1_000],
      ["no es seguro", Number.MAX_SAFE_INTEGER + 2, 1_000],
      ["no es número", "7", 1_000],
      ["maxAhora baja", 6, 999],
    ];
    for (const [titulo, gen, max] of casos) {
      await expect(
        reemplazarTodo(db, 5, async () => {
          await db.meta.put({ clave: "generacion", valor: gen });
          await db.meta.put({ clave: "maxAhora", valor: max });
        }),
        titulo,
      ).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
      // Se aborta todo: la base sigue como estaba.
      expect([await leerGeneracion(db), await leerMaxAhora(db)], titulo).toEqual([5, 1_000]);
    }
    await reemplazarTodo(db, 5, async () => {
      await db.meta.put({ clave: "generacion", valor: 6 });
      await db.meta.put({ clave: "maxAhora", valor: 1_000 });
    });
    expect(await leerGeneracion(db)).toBe(6);
  });

  it("TST-F9-006 reemplazarTodo con la generación vieja de una pestaña congelada no ejecuta nada", async () => {
    await db.meta.put({ clave: "generacion", valor: 5 });
    const fn = vi.fn(async () => undefined);
    await expect(reemplazarTodo(db, 4, fn)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(fn).not.toHaveBeenCalled();
  });

  it("TST-F9-007 vaciarTodo deja todas las tablas vacías con la generación siguiente (o la mínima pedida) y sin maxAhora", async () => {
    await db.meta.put({ clave: "generacion", valor: 5 });
    await db.meta.put({ clave: "maxAhora", valor: 1_000 });
    await db.sesiones.put(sesion());
    await db.series.put(serie(1));
    expect(await vaciarTodo(db, 5, 9)).toBe(9);
    for (const t of db.tables.filter((x) => x.name !== "meta")) expect(await t.count(), t.name).toBe(0);
    expect((await db.meta.toArray()).map((f) => f.clave).sort()).toEqual(["esquema", "generacion"]);
    expect(await leerGeneracion(db)).toBe(9);
    expect(await vaciarTodo(db, 9)).toBe(10);
  });

  it("TST-F9-007 vaciarTodo desde una pestaña con la generación vieja no borra nada", async () => {
    await db.meta.put({ clave: "generacion", valor: 5 });
    await db.sesiones.put(sesion());
    await expect(vaciarTodo(db, 4)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.sesiones.count()).toBe(1);
  });
});
