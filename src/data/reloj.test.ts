// REQ-F9-11 · TST-F9-029 · TST-F9-030 · TASK-F9-06 · DES-D3-01
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CanalLike } from "./candado";
import { type ArgFitDb, crearDb, leerGeneracion, leerMaxAhora } from "./db";
import { ErrorGeneracion } from "./escribir";
import { importarDatos, prepararImportacion } from "./importar";
import { corregirReloj, ErrorReloj, MARGEN_RELOJ_MS, relojAdelantado } from "./reloj";

const crudos = import.meta.glob("./migraciones/fixtures/e1.json", { query: "?raw", import: "default", eager: true });
const FIXTURE = Object.values(crudos)[0] as string;
const DIA = 86_400_000;

const entorno = () => ({
  canal: (): CanalLike => ({ enviar: () => undefined, alRecibir: () => undefined, cerrar: () => undefined }),
});

let db: ArgFitDb;
/** La hora más alta que la app vio: el respaldo se hizo con el reloj adelantado. */
let adelantada: number;
/** La hora del dispositivo, ya puesto en hora: 30 días antes. */
let hoy: number;

/** Todas las tablas menos `meta`: lo que "Mi reloj estaba mal" no puede tocar. */
async function registros(base: ArgFitDb): Promise<Record<string, unknown[]>> {
  const r: Record<string, unknown[]> = {};
  for (const t of base.tables) if (t.name !== "meta") r[t.name] = await t.toArray();
  return r;
}
const metaSin = async (base: ArgFitDb) => (await base.meta.toArray()).filter((f) => f.clave !== "maxAhora");

/** El último hecho que no está en el futuro, calculado aparte de la función que se prueba. */
async function ultimoHechoHasta(base: ArgFitDb, tope: number): Promise<number> {
  const instantes = [
    ...(await base.series.toArray()).map((x) => x.confirmadaEn),
    ...(await base.sesiones.toArray()).flatMap((x) => [x.inicio, x.fin, x.creadaEn]),
    ...(await base.tests.toArray()).map((x) => x.fecha),
    ...(await base.misiones.toArray()).map((x) => x.hechaEn),
  ].filter((t): t is number => typeof t === "number" && t <= tope);
  return Math.max(...instantes);
}

beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  const preparada = prepararImportacion(FIXTURE, { ahora: Date.now() });
  await importarDatos(db, await leerGeneracion(db), preparada, Date.now(), entorno());
  adelantada = await leerMaxAhora(db);
  hoy = adelantada - 30 * DIA;
});
afterEach(async () => {
  db.close();
  await db.delete();
});

describe("Mi reloj estaba mal (REQ-F9-11, DES-D3-01)", () => {
  it("TST-F9-029 al corregir, la hora de referencia vuelve al último hecho que no está en el futuro y no se toca ningún registro", async () => {
    const [antes, metaAntes, generacion] = [await registros(db), await metaSin(db), await leerGeneracion(db)];
    expect(await relojAdelantado(db, hoy)).toBe(true);
    expect(await corregirReloj({ db, generacion }, hoy)).toBe(true);
    const despues = await leerMaxAhora(db);
    expect(despues).toBe(await ultimoHechoHasta(db, hoy));
    expect(despues).toBeLessThanOrEqual(hoy);
    expect(despues).toBeLessThan(adelantada);
    // Ni una serie, sesión, test, misión ni puntaje cambió; del resto de `meta`, tampoco (la generación incluida).
    expect(await registros(db)).toEqual(antes);
    expect(await metaSin(db)).toEqual(metaAntes);
    // Los registros con fecha futura siguen ahí (D93): no se borran ni se mueven.
    expect((await db.series.toArray()).some((x) => x.confirmadaEn > hoy)).toBe(true);
    expect(await relojAdelantado(db, hoy)).toBe(false);
  });

  it("TST-F9-029 sin ningún hecho anterior a la hora del dispositivo, la hora de referencia se quita", async () => {
    const generacion = await leerGeneracion(db);
    const antes = await registros(db);
    expect(await corregirReloj({ db, generacion }, 1000)).toBe(true);
    expect(await db.meta.get("maxAhora")).toBeUndefined();
    expect(await registros(db)).toEqual(antes);
  });

  it("TST-F9-030 no se ofrece si la hora más alta no pasa a la del dispositivo por más de 1 día, ni con una hora que no sirve", async () => {
    expect(await relojAdelantado(db, adelantada)).toBe(false);
    expect(await relojAdelantado(db, adelantada + 365 * DIA)).toBe(false);
    expect(await relojAdelantado(db, adelantada - MARGEN_RELOJ_MS)).toBe(false);
    expect(await relojAdelantado(db, adelantada - MARGEN_RELOJ_MS - 1)).toBe(true);
    for (const rara of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(await relojAdelantado(db, rara)).toBe(false);
    }
    await db.meta.delete("maxAhora");
    expect(await relojAdelantado(db, hoy)).toBe(false);
  });

  it("TST-F9-030 corregir sin el reloj adelantado, dos veces seguidas o con una hora que no sirve no cambia nada", async () => {
    const generacion = await leerGeneracion(db);
    const todo = async () => [await registros(db), await db.meta.toArray()];
    const antes = await todo();
    // No está adelantado: en el borde exacto de 1 día tampoco.
    expect(await corregirReloj({ db, generacion }, adelantada)).toBe(false);
    expect(await corregirReloj({ db, generacion }, adelantada - MARGEN_RELOJ_MS)).toBe(false);
    for (const rara of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      await expect(corregirReloj({ db, generacion }, rara)).rejects.toBeInstanceOf(ErrorReloj);
    }
    expect(await todo()).toEqual(antes);
    // Un doble toque: la segunda vez ya no hay nada que corregir.
    expect(await corregirReloj({ db, generacion }, hoy)).toBe(true);
    const corregido = await todo();
    expect(await corregirReloj({ db, generacion }, hoy)).toBe(false);
    expect(await todo()).toEqual(corregido);
  });

  it("TST-F9-030 con los datos reemplazados desde otra pestaña (otra generación) no corrige nada", async () => {
    const generacion = await leerGeneracion(db);
    await expect(corregirReloj({ db, generacion: generacion - 1 }, hoy)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await leerMaxAhora(db)).toBe(adelantada);
  });

  it("TST-F9-030 con una hora de referencia guardada que no es un número no se ofrece, y corregir no escribe nada", async () => {
    const generacion = await leerGeneracion(db);
    await db.meta.put({ clave: "maxAhora", valor: "mañana" });
    expect(await relojAdelantado(db, hoy)).toBe(false);
    await expect(corregirReloj({ db, generacion }, hoy)).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
    expect((await db.meta.get("maxAhora"))?.valor).toBe("mañana");
  });
});
