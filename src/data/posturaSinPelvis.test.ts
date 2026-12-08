// REQ-F3-02 · TST-F3-028 · TASK-F3-06
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { logros, logrosSinAvisar } from "../domain/logros";
import { festejoPendiente, type Marca, marcaDe, personajeDe } from "../domain/personaje";
import { diaLogico } from "../domain/tiempo";
import type { PuntajeMedido, TestFisico } from "../domain/tipos";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { ErrorGeneracion } from "./escribir";
import { construirArchivo } from "./exportar";
import { prepararImportacion } from "./importar";
import { CLAVE_POSTURA_SIN_PELVIS, recalcularPosturaSinPelvis } from "./posturaSinPelvis";
import { leerAvisos, leerHechos } from "./progreso";

let db: ArgFitDb;
let gen: number;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  gen = await leerGeneracion(db);
});
afterEach(async () => {
  db.close();
  await db.delete();
});

const DIA = 24 * 60 * 60 * 1000;
const T0 = new Date(2026, 10, 2, 12, 0).getTime();
const AHORA = T0 + DIA;

const chequeo = (id: string, fecha: number, cabeza: number, hombros: number, lumbar: number, pelvis: number) =>
  ({
    id,
    tipo: "postura",
    fecha,
    valores: { cabeza, hombros, lumbar, pelvis },
    completo: true,
    pesoCorporal: null,
  }) satisfies TestFisico;

/** La fila tal como la guardaba la regla anterior (4 ítems ÷ 12). */
const filaVieja = (t: TestFisico, puntaje: number): PuntajeMedido => ({
  id: `postura:${diaLogico(t.fecha)}`,
  atributo: "postura",
  diaLogico: diaLogico(t.fecha),
  fecha: t.fecha,
  puntaje,
  datos: { tests: 1 },
});

const filasPostura = async () =>
  (await db.puntajesMedidos.toArray()).filter((f) => f.atributo === "postura").map((f) => [f.id, f.puntaje]);
const marca = async () => (await db.meta.get(CLAVE_POSTURA_SIN_PELVIS))?.valor;

/** Lo que vería el aviso de progreso al abrir (`AvisoDeProgreso`): festejo pendiente y logros sin avisar. */
async function avisoAlAbrir() {
  const h = await leerHechos(db);
  const { ultimo, avisados } = await leerAvisos(db);
  return {
    festejo: festejoPendiente(marcaDe(personajeDe(h, AHORA)), ultimo),
    nuevos: logrosSinAvisar(logros(h, AHORA), avisados),
  };
}

async function sembrar(tests: TestFisico[], filas: PuntajeMedido[], ultimo: Marca, avisados: string[]) {
  await db.tests.bulkPut(tests);
  await db.puntajesMedidos.bulkPut(filas);
  await db.meta.bulkPut([
    { clave: "ultimoFestejado", valor: ultimo },
    { clave: "logrosAvisados", valor: avisados },
  ]);
}

describe("recálculo de Postura sin pelvis al abrir (D119)", () => {
  const ANTERIOR = chequeo("p-anterior", T0 - 10 * DIA, 1, 1, 1, 1); // 33 con las dos reglas (rango D)
  const VIEJO = chequeo("p-viejo", T0, 2, 2, 2, 1); // 58 (C) con ÷ 12, 66 (B) con ÷ 9

  it("TST-F3-028 la fila guardada en 58 pasa a 66, la tabla tests sigue con la pelvis, queda la marca y no hay festejo ni logro nuevo", async () => {
    await sembrar(
      [ANTERIOR, VIEJO],
      [filaVieja(ANTERIOR, 33), filaVieja(VIEJO, 58)],
      { nivel: 1, rangos: { postura: "C" } },
      ["rango-postura-C"],
    );
    expect(await avisoAlAbrir()).toEqual({ festejo: null, nuevos: [] });
    const testsAntes = await db.tests.toArray();

    expect(await recalcularPosturaSinPelvis(db, gen, AHORA)).toBe("hecho");

    expect(await filasPostura()).toEqual([
      [`postura:${diaLogico(ANTERIOR.fecha)}`, 33],
      [`postura:${diaLogico(VIEJO.fecha)}`, 66],
    ]);
    expect(await db.tests.toArray()).toEqual(testsAntes);
    expect((await db.tests.get("p-viejo"))?.valores.pelvis).toBe(1);
    expect(await marca()).toBe(true);
    // El rango sube a B y aparece el logro "rango-postura-B", pero ninguno se festeja: ya figuran como avisados.
    expect(logros(await leerHechos(db), AHORA).map((l) => l.id)).toContain("rango-postura-B");
    expect(await avisoAlAbrir()).toEqual({ festejo: null, nuevos: [] });
    expect((await leerAvisos(db)).ultimo).toEqual({ nivel: 1, rangos: { postura: "B" } });
  });

  it("TST-F3-028 una segunda corrida no hace nada: con la marca puesta no reescribe ninguna fila", async () => {
    await sembrar([VIEJO], [filaVieja(VIEJO, 58)], { nivel: 1, rangos: {} }, []);
    await recalcularPosturaSinPelvis(db, gen, AHORA);
    // Una fila tocada a mano después de la primera corrida delata cualquier reescritura.
    await db.puntajesMedidos.update(`postura:${diaLogico(VIEJO.fecha)}`, { puntaje: 58 });
    expect(await recalcularPosturaSinPelvis(db, gen, AHORA)).toBe("ya estaba");
    expect(await filasPostura()).toEqual([[`postura:${diaLogico(VIEJO.fecha)}`, 58]]);
  });

  it("TST-F3-028 un chequeo que baja (0, 0, 0 y pelvis 3: 25 → 0) no baja la marca de festejo ni saca logros avisados, y no avisa nada", async () => {
    const BAJA = chequeo("p-baja", T0, 0, 0, 0, 3);
    await sembrar([BAJA], [filaVieja(BAJA, 25)], { nivel: 1, rangos: { postura: "D" } }, ["rango-postura-D"]);

    expect(await recalcularPosturaSinPelvis(db, gen, AHORA)).toBe("hecho");

    expect(await filasPostura()).toEqual([[`postura:${diaLogico(BAJA.fecha)}`, 0]]);
    expect((await db.tests.get("p-baja"))?.valores).toEqual({ cabeza: 0, hombros: 0, lumbar: 0, pelvis: 3 });
    expect(await leerAvisos(db)).toEqual({
      ultimo: { nivel: 1, rangos: { postura: "D" } },
      avisados: ["rango-postura-D"],
    });
    expect(await avisoAlAbrir()).toEqual({ festejo: null, nuevos: [] });
    expect(await marca()).toBe(true);
  });

  it("TST-F3-028 si la escritura falla no queda la marca ni cambia nada, y el próximo arranque lo hace", async () => {
    await sembrar([VIEJO], [filaVieja(VIEJO, 58)], { nivel: 1, rangos: {} }, []);
    // Otra pestaña importó o borró (generación vieja): la transacción se aborta entera.
    await expect(recalcularPosturaSinPelvis(db, gen + 1, AHORA)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await marca()).toBeUndefined();
    expect(await filasPostura()).toEqual([[`postura:${diaLogico(VIEJO.fecha)}`, 58]]);
    expect(await recalcularPosturaSinPelvis(db, gen, AHORA)).toBe("hecho");
    expect(await filasPostura()).toEqual([[`postura:${diaLogico(VIEJO.fecha)}`, 66]]);
  });

  it("TST-F3-028 después del recálculo, exportar e importar reconstruyen los mismos puntajes que la base local", async () => {
    await sembrar(
      [ANTERIOR, VIEJO, chequeo("p-baja", T0 + 60_000, 0, 0, 0, 3)],
      [filaVieja(ANTERIOR, 33), filaVieja(VIEJO, 58)],
      { nivel: 1, rangos: {} },
      [],
    );
    await recalcularPosturaSinPelvis(db, gen, AHORA);
    const { texto } = await construirArchivo(db, AHORA);
    const importados = prepararImportacion(texto, { ahora: AHORA }).datos.puntajesMedidos as PuntajeMedido[];
    const porId = (a: PuntajeMedido, b: PuntajeMedido) => (a.id < b.id ? -1 : 1);
    expect([...importados].sort(porId)).toEqual((await db.puntajesMedidos.toArray()).sort(porId));
    // La marca es del dispositivo: no viaja en el archivo, así una versión anterior no la copia (D119).
    const meta = (JSON.parse(texto) as { datos: { meta: { clave: string }[] } }).datos.meta;
    expect(meta.some((f) => f.clave === CLAVE_POSTURA_SIN_PELVIS)).toBe(false);
  });

  it("TST-F3-028 una base sin chequeos queda con la marca y sin filas", async () => {
    expect(await recalcularPosturaSinPelvis(db, gen, AHORA)).toBe("hecho");
    expect(await db.puntajesMedidos.count()).toBe(0);
    expect(await marca()).toBe(true);
  });
});
