// REQ-F8-08 · REQ-F9-06 · TST-F8-019 · TST-F8-020 · TASK-D2-01
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { diaLogico, horaEfectiva } from "../domain/tiempo";
import { NOMBRES_TABLAS, type Serie, type Sesion } from "../domain/tipos";
import { type ArgFitDb, crearDb, ESQUEMA_V1, leerGeneracion, leerMaxAhora } from "./db";
import { ErrorGeneracion, escribir } from "./escribir";

let db: ArgFitDb;
let nombre: string;

beforeEach(async () => {
  nombre = `argfit-test-${crypto.randomUUID()}`;
  db = crearDb(nombre);
  await db.open();
});
afterEach(async () => {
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

describe("esquema v1 (DES-D2-01)", () => {
  it("DES-D2-01 la base tiene exactamente las 17 tablas del diseño y ninguna más", () => {
    expect(db.tables.map((t) => t.name).sort()).toEqual([...NOMBRES_TABLAS].sort());
    expect(Object.keys(ESQUEMA_V1).sort()).toEqual([...NOMBRES_TABLAS].sort());
    expect(db.verno).toBe(1);
  });

  it("DES-D2-01 cada tabla tiene la clave y los índices del diseño", () => {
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

  it("DES-D2-01 una base nueva nace con meta.esquema = 1 y meta.generacion = 0", async () => {
    expect((await db.meta.get("esquema"))?.valor).toBe(1);
    expect(await leerGeneracion(db)).toBe(0);
    expect(await leerMaxAhora(db)).toBe(0);
  });

  it("DES-D2-01 se busca por los índices compuestos del diseño", async () => {
    await db.sesiones.bulkPut([sesion({ id: "a", tipo: "fuerza" }), sesion({ id: "b", tipo: "movilidad" })]);
    await db.series.bulkPut([serie(1), serie(2, { ejercicioId: "sentadilla", id: "s1:1:sentadilla:1" })]);
    expect(
      (await db.sesiones.where("[tipo+diaLogico]").equals(["movilidad", "2026-12-02"]).toArray()).map((s) => s.id),
    ).toEqual(["b"]);
    expect(await db.series.where("[ejercicioId+diaLogico]").equals(["press-banca", "2026-12-02"]).count()).toBe(1);
  });
});

describe("escribir() (DES-D2-02)", () => {
  it("DES-D2-02 escribe en una transacción junto con meta.maxAhora", async () => {
    const generacion = await leerGeneracion(db);
    await escribir(db, [db.sesiones, db.series], { generacion, hechoEn: 5_000 }, async () => {
      await db.sesiones.put(sesion());
      await db.series.put(serie(1));
    });
    expect(await db.series.count()).toBe(1);
    expect(await leerMaxAhora(db)).toBe(5_000);
  });

  it("DES-D2-02 si algo falla a mitad no se escribe nada, ni siquiera maxAhora", async () => {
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

  it("DES-D2-02 con otra generación (importó o borró otra pestaña) no guarda nada y avisa con un código", async () => {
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

  it("DES-D2-02 la generación vale 0 si la fila no existe (base recién borrada)", async () => {
    await db.meta.delete("generacion");
    await escribir(db, [db.series], { generacion: 0 }, async () => {
      await db.series.put(serie(1));
    });
    expect(await db.series.count()).toBe(1);
  });

  it("DES-D2-02 sin hechoEn (no es un hecho nuevo) no toca meta.maxAhora", async () => {
    const generacion = await leerGeneracion(db);
    await escribir(db, [db.series], { generacion, hechoEn: 7_000 }, async () => {
      await db.series.put(serie(1));
    });
    await escribir(db, [db.series], { generacion }, async () => {
      await db.series.put(serie(1, { reps: 9 }));
    });
    expect(await leerMaxAhora(db)).toBe(7_000);
  });

  it("DES-D2-02 solo puede tocar las tablas que declara (más meta)", async () => {
    const generacion = await leerGeneracion(db);
    await expect(
      escribir(db, [db.series], { generacion }, async () => {
        await db.sesiones.put(sesion());
      }),
    ).rejects.toThrow();
    expect(await db.sesiones.count()).toBe(0);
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

  it("TST-F8-020 una misión cumplida hoy no se puede volver a cumplir con el reloj atrasado 6 horas: sigue habiendo una sola fila", async () => {
    const generacion = await leerGeneracion(db);
    const cumplida = new Date(2026, 11, 2, 15, 0).getTime();
    const marcar = async (ahora: number) => {
      const maxAhora = await leerMaxAhora(db);
      const dia = diaLogico(horaEfectiva(ahora, maxAhora)); // el día se calcula con la hora efectiva
      await escribir(db, [db.misiones], { generacion, hechoEn: ahora }, async () => {
        const id = `${dia}:M01`;
        if ((await db.misiones.get(id)) === undefined) {
          await db.misiones.add({ id, diaLogico: dia, misionId: "M01", hechaEn: ahora });
        }
      });
    };
    await marcar(cumplida);
    await marcar(cumplida - 6 * 3_600_000);
    // Atrasarlo cruzando la medianoche lógica tampoco abre un día nuevo.
    await marcar(new Date(2026, 11, 1, 23, 0).getTime());
    const filas = await db.misiones.toArray();
    expect(filas.map((f) => f.id)).toEqual(["2026-12-02:M01"]);
    expect(filas[0]?.hechaEn).toBe(cumplida); // la primera vez; las demás no la reescriben
  });

  it("TST-F8-019 al viajar, las misiones del día quedan una por día lógico, sin duplicados ni recalcular el pasado", async () => {
    const generacion = await leerGeneracion(db);
    const guardar = (dia: string, hechoEn: number) =>
      escribir(db, [db.misionesDia], { generacion, hechoEn }, async () => {
        // Una vez guardadas no se recalculan: solo se agrega si no existe (DES-D2-01).
        if ((await db.misionesDia.get(dia)) === undefined) {
          await db.misionesDia.add({ diaLogico: dia, misiones: ["M01", "M02", "M03"], guardadaEn: hechoEn });
        }
      });
    const enBuenosAires = new Date("2026-12-02T23:00:00Z").getTime(); // 20:00 en Buenos Aires
    const enMadrid = new Date("2026-12-03T08:00:00Z").getTime(); // 09:00 en Madrid
    await guardar("2026-12-02", enBuenosAires);
    await guardar("2026-12-03", enMadrid);
    await guardar("2026-12-03", enMadrid + 60_000); // abre la app de nuevo
    const dias = (await db.misionesDia.toArray()).map((f) => f.diaLogico).sort();
    expect(dias).toEqual(["2026-12-02", "2026-12-03"]);
    expect((await db.misionesDia.get("2026-12-02"))?.guardadaEn).toBe(enBuenosAires);
  });
});
