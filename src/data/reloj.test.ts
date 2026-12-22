// REQ-F9-11 · TST-F9-029 · TST-F9-030 · TST-F9-075 · TASK-F9-06 · TASK-F9-09 · DES-D3-01
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CanalLike } from "./candado";
import { type ArgFitDb, crearDb, leerGeneracion, leerMaxAhora } from "./db";
import { bajarMaxAhora, ErrorGeneracion } from "./escribir";
import {
  calcularInformativo,
  conMaxAhoraDeHechos,
  construirArchivo,
  exportarRespaldo,
  leerDatosParaExportar,
} from "./exportar";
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

  it("TST-F9-029 un hecho de justo la hora del dispositivo cuenta, y una sesión en curso con inicio futuro no", async () => {
    const generacion = await leerGeneracion(db);
    const serie = (await db.series.toArray()).find((x) => x.confirmadaEn < hoy);
    if (serie === undefined) throw new Error("el fixture no trae series anteriores");
    const justo = hoy + 1234;
    await db.series.update(serie.id, { confirmadaEn: justo });
    const sesion = (await db.sesiones.toArray())[0];
    if (sesion === undefined) throw new Error("el fixture no trae sesiones");
    await db.sesiones.update(sesion.id, { estado: "en curso", inicio: justo + 1, creadaEn: justo + 1, fin: null });
    expect(await corregirReloj({ db, generacion }, justo)).toBe(true);
    expect(await leerMaxAhora(db)).toBe(justo);
  });

  it("TST-F9-029 después de corregir, el respaldo exportado se puede importar: lleva la hora de su último registro", async () => {
    const generacion = await leerGeneracion(db);
    expect(await corregirReloj({ db, generacion }, hoy)).toBe(true);
    const corregida = await leerMaxAhora(db);
    const antes = await registros(db);
    const { texto } = await construirArchivo(db, hoy);
    const archivo = JSON.parse(texto) as { datos: { meta: { clave: string; valor: unknown }[] } };
    const delArchivo = archivo.datos.meta.filter((f) => f.clave === "maxAhora");
    expect(delArchivo).toEqual([{ clave: "maxAhora", valor: adelantada }]);
    // Exportar no cambia la hora de referencia de la app.
    expect(await leerMaxAhora(db)).toBe(corregida);
    // Sin ese ajuste, importar rechazaría el archivo por traer hechos futuros (D70).
    const preparada = prepararImportacion(texto, { ahora: hoy });
    await importarDatos(db, await leerGeneracion(db), preparada, hoy, entorno());
    const despues = await registros(db);
    for (const tabla of ["series", "sesiones", "tests", "misiones"]) expect(despues[tabla]).toEqual(antes[tabla]);
    // El respaldo trae registros de fecha futura: la app vuelve a verlo adelantado y ofrece corregir de nuevo.
    expect(await relojAdelantado(db, hoy)).toBe(true);
  });

  it("TST-F9-029 el respaldo de una migración fallida también lleva la hora de su último registro", async () => {
    expect(await corregirReloj({ db, generacion: await leerGeneracion(db) }, hoy)).toBe(true);
    let texto = "";
    await exportarRespaldo(db, hoy, async (a) => {
      texto = a.texto;
      return "hecha";
    });
    const archivo = JSON.parse(texto) as { datos: { meta: { clave: string; valor: unknown }[] } };
    expect(archivo.datos.meta.filter((f) => f.clave === "maxAhora")).toEqual([
      { clave: "maxAhora", valor: adelantada },
    ]);
    expect(() => prepararImportacion(texto, { ahora: hoy })).not.toThrow();
  });

  it("TST-F9-030 un archivo de siempre sale igual: la hora del archivo solo cambia si un registro la supera", async () => {
    const datos = await leerDatosParaExportar(db);
    // Sin corregir nada, `maxAhora` ya es el más alto: son los mismos datos, sin copiar.
    expect(conMaxAhoraDeHechos(datos)).toBe(datos);
    // Instantes que no son enteros, o filas con una forma que no se entiende, no mueven la hora del archivo.
    const raros = { ...datos, tests: [...(datos.tests ?? []), { id: "x", fecha: adelantada + 0.5 }, { id: "y" }] };
    expect(conMaxAhoraDeHechos(raros)).toBe(raros);
    const rotos = { ...datos, series: [null] } as unknown as typeof datos;
    expect(conMaxAhoraDeHechos(rotos)).toBe(rotos);
    // Lo informativo del archivo se calcula con la hora de referencia de la app, no con la ajustada.
    await corregirReloj({ db, generacion: await leerGeneracion(db) }, hoy);
    const corregidos = await leerDatosParaExportar(db);
    const { texto } = await construirArchivo(db, hoy);
    expect((JSON.parse(texto) as { calculado: unknown }).calculado).toEqual(calcularInformativo(corregidos, hoy));
  });

  it("TST-F9-029 sin ningún hecho anterior a la hora del dispositivo, la hora de referencia se quita", async () => {
    const generacion = await leerGeneracion(db);
    const antes = await registros(db);
    expect(await corregirReloj({ db, generacion }, 1000)).toBe(true);
    expect(await db.meta.get("maxAhora")).toBeUndefined();
    const { plan: _p, versionesRutina: _v, ...hechos } = antes;
    expect(await registros(db)).toMatchObject(hechos);
  });

  it("TST-F9-075 el plan y la versión de la rutina con fecha futura vuelven a hoy, en su orden; los pasados no cambian", async () => {
    const generacion = await leerGeneracion(db);
    const [plan] = await db.plan.toArray();
    const [version] = await db.versionesRutina.toArray();
    if (plan === undefined || version === undefined) throw new Error("fixture sin plan");
    await db.plan.clear();
    await db.plan.bulkPut([
      { ...plan, id: "viejo", desde: hoy - 10 * DIA },
      { ...plan, id: "f1", desde: hoy + 5 * DIA },
      { ...plan, id: "f2", desde: hoy + 20 * DIA },
    ]);
    await db.versionesRutina.clear();
    await db.versionesRutina.bulkPut([
      { ...version, id: "v-viejo", creadaEn: hoy - 10 * DIA },
      { ...version, id: "v-f", creadaEn: hoy + 5 * DIA },
    ]);
    expect(await corregirReloj({ db, generacion }, hoy)).toBe(true);
    const desde = new Map((await db.plan.toArray()).map((p) => [p.id, p.desde]));
    expect(desde.get("viejo")).toBe(hoy - 10 * DIA);
    expect(desde.get("f2")).toBe(hoy);
    expect(desde.get("f1")).toBe(hoy - 1);
    const versiones = new Map((await db.versionesRutina.toArray()).map((v) => [v.id, v.creadaEn]));
    expect(versiones.get("v-viejo")).toBe(hoy - 10 * DIA);
    expect(versiones.get("v-f")).toBe(hoy);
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

  it("TST-F9-030 la vía que baja la hora de referencia aborta si alguien la sube o toca la generación", async () => {
    const generacion = await leerGeneracion(db);
    const meta = await db.meta.toArray();
    await expect(
      bajarMaxAhora(db, [], generacion, () => db.meta.put({ clave: "maxAhora", valor: adelantada + 1 })),
    ).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
    await expect(
      bajarMaxAhora(db, [], generacion, () => db.meta.put({ clave: "maxAhora", valor: Number.NaN })),
    ).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
    await expect(
      bajarMaxAhora(db, [], generacion, () => db.meta.put({ clave: "generacion", valor: generacion + 1 })),
    ).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
    expect(await db.meta.toArray()).toEqual(meta);
  });

  it("TST-F9-030 con una hora de referencia guardada que no es un número no se ofrece, y corregir no escribe nada", async () => {
    const generacion = await leerGeneracion(db);
    await db.meta.put({ clave: "maxAhora", valor: "mañana" });
    expect(await relojAdelantado(db, hoy)).toBe(false);
    await expect(corregirReloj({ db, generacion }, hoy)).rejects.toMatchObject({ codigo: "ARGFIT-D2-META" });
    expect((await db.meta.get("maxAhora"))?.valor).toBe("mañana");
  });
});
