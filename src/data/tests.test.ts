// REQ-F3-01 · REQ-F3-02 · REQ-F3-03 · REQ-F3-04 · REQ-F3-05 · REQ-F3-07 · TST-F3-001 · TST-F3-003 · TST-F3-004 · TST-F3-005 · TST-F3-006 · TST-F3-008 · TST-F3-009 · TST-F3-010 · TST-F3-011 · TST-F3-018 · TST-F3-019 · TST-F3-028 · TASK-F3-01 · TASK-F3-02 · TASK-F3-06 · REQ-F1-18 · TST-F1-062 · TASK-F1-09
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fuerza, movilidad, postura, resistencia } from "../domain/atributos";
import { zonasDeMovilidad } from "../domain/retest";
import type { Perfil, TestFisico } from "../domain/tipos";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { construirArchivo } from "./exportar";
import { importarDatos, prepararImportacion } from "./importar";
import {
  guardarMarcas,
  guardarMedicion,
  leerTests,
  MEDICIONES_MOVILIDAD,
  MEDICIONES_POSTURA,
  primeraSinMedir,
  testAMedias,
  unRMEstimado,
} from "./tests";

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

const T0 = new Date(2026, 10, 2, 12, 0).getTime();
const medir = (testId: string, tipo: "movilidad" | "postura", clave: string, valor: number, ahora = T0) =>
  guardarMedicion(db, gen, { testId, tipo, clave, valor, ahora });

describe("guardado por medición (DES-F3-01)", () => {
  it("TST-F3-001 las 10 mediciones de movilidad quedan guardadas, cada lado y cada zona con su lado peor, y el test completo", async () => {
    // Zonas 2, 3, 1, 2, 3 con el mismo valor en los dos lados.
    const zonas = [2, 3, 1, 2, 3];
    for (const [i, clave] of MEDICIONES_MOVILIDAD.entries())
      await medir("m1", "movilidad", clave, zonas[Math.floor(i / 2)] ?? 0);
    const [test] = await leerTests(db);
    expect(Object.keys(test?.valores ?? {}).sort()).toEqual([...MEDICIONES_MOVILIDAD].sort());
    expect(test?.completo).toBe(true);
    expect(zonasDeMovilidad(test?.valores ?? {}).map((z) => z.puntaje)).toEqual([50, 75, 25, 50, 75]);
    expect(movilidad(await leerTests(db)).valor).toBe(55);
    // Terminar el test escribió su puntaje medido del día, en la misma transacción.
    expect((await db.puntajesMedidos.toArray()).map((p) => [p.atributo, p.puntaje])).toEqual([["movilidad", 55]]);
  });

  it("TST-F3-001 una medición fuera de rango o de una prueba que no existe se rechaza y no escribe nada", async () => {
    await expect(medir("m1", "movilidad", "hombros_izquierdo", 5)).rejects.toThrow(/ARGFIT-F3-RANGO/);
    await expect(medir("m1", "postura", "cabeza", 4)).rejects.toThrow(/ARGFIT-F3-RANGO/);
    await expect(medir("m1", "movilidad", "codos_izquierdo", 1)).rejects.toThrow(/ARGFIT-F3-RANGO/);
    expect(await db.tests.count()).toBe(0);
  });

  it("TST-F3-003 hombros 4 y 1 por lado: la zona vale 1 (25 puntos) y se marca la asimetría", async () => {
    await medir("m1", "movilidad", "hombros_izquierdo", 4);
    await medir("m1", "movilidad", "hombros_derecho", 1);
    const [z] = zonasDeMovilidad((await leerTests(db))[0]?.valores ?? {});
    expect(z).toMatchObject({ zona: "hombros", peor: 1, puntaje: 25, asimetria: true });
    expect(zonasDeMovilidad({ hombros_izquierdo: 3, hombros_derecho: 2 })[0]?.asimetria).toBe(false);
  });

  it("TST-F3-004 postura 2, 1 y 3 guarda los 3 ítems, sin pelvis, y la medida da 66 puntos", async () => {
    expect(MEDICIONES_POSTURA).toEqual(["cabeza", "hombros", "lumbar"]);
    for (const [i, clave] of MEDICIONES_POSTURA.entries()) await medir("p1", "postura", clave, [2, 1, 3][i] ?? 0);
    const tests = await leerTests(db);
    expect(tests[0]?.valores).toEqual({ cabeza: 2, hombros: 1, lumbar: 3 });
    expect(tests[0]?.completo).toBe(true);
    expect(postura(tests).valor).toBe(66);
    expect((await db.puntajesMedidos.toArray()).map((p) => [p.atributo, p.puntaje])).toEqual([["postura", 66]]);
  });

  it("TST-F3-005 con un ítem de postura sin responder el chequeo queda incompleto y no se calcula la medida", async () => {
    for (const clave of MEDICIONES_POSTURA.slice(0, MEDICIONES_POSTURA.length - 1))
      await medir("p1", "postura", clave, 2);
    const tests = await leerTests(db);
    expect(tests[0]?.completo).toBe(false);
    expect(postura(tests).valor).toBeNull();
    expect(await db.puntajesMedidos.count()).toBe(0);
  });

  it("TST-F3-018 con 6 de 10 mediciones confirmadas, al volver retoma en la séptima con las 6 guardadas", async () => {
    for (const clave of MEDICIONES_MOVILIDAD.slice(0, 6)) await medir("m1", "movilidad", clave, 2);
    // "Cerrar la pestaña": se vuelve a leer todo de la base.
    const tests = await leerTests(db);
    const aMedias = testAMedias(tests, "movilidad");
    expect(Object.keys(aMedias?.valores ?? {})).toHaveLength(6);
    expect(primeraSinMedir(aMedias, "movilidad")).toBe(MEDICIONES_MOVILIDAD[6]);
  });

  it("TST-F3-018 un doble toque en la misma medición escribe la misma fila, sin duplicar", async () => {
    await Promise.all([
      medir("m1", "movilidad", "hombros_izquierdo", 3),
      medir("m1", "movilidad", "hombros_izquierdo", 3),
    ]);
    expect(await db.tests.count()).toBe(1);
  });

  it("TST-F3-019 un test completo de hace un mes y uno nuevo a medias: la medida usa el de hace un mes", async () => {
    const hace = T0 - 30 * 86_400_000;
    for (const clave of MEDICIONES_MOVILIDAD) await medir("viejo", "movilidad", clave, 2, hace);
    for (const clave of MEDICIONES_MOVILIDAD.slice(0, 4)) await medir("nuevo", "movilidad", clave, 4, T0);
    const tests = await leerTests(db);
    expect(tests.filter((t) => t.completo)).toHaveLength(1);
    expect(movilidad(tests).valor).toBe(50);
    expect(movilidad(tests).datos.test).toBe("viejo");
  });
});

const perfilDe = (o: Partial<Perfil> = {}): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: 1 },
  mayorDeEdad: true,
  objetivo: "equilibrado",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 45,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
  sexo: "hombre",
  unidades: "kg",
  ...o,
});

describe("resistencia y marcas de fuerza (DES-F3-02)", () => {
  beforeEach(async () => {
    await db.perfil.put(perfilDe());
  });
  const guardar = (clave: "flexiones" | "plancha", valor: number, salteadaPorZona = false) =>
    guardarMedicion(db, gen, { testId: "r1", tipo: "resistencia", clave, valor, salteadaPorZona, ahora: T0 });

  it("TST-F3-006 20 flexiones y 90 s de plancha quedan guardados, el test queda completo y la medida da 50", async () => {
    await guardar("flexiones", 20);
    await guardar("plancha", 90);
    const tests = await leerTests(db);
    expect(tests[0]?.valores).toMatchObject({ flexiones: 20, plancha: 90 });
    expect(tests[0]?.completo).toBe(true);
    expect(resistencia(tests).valor).toBe(50);
  });

  it("TST-F3-008 con las flexiones salteadas por la zona, el test queda completo y la medida usa solo la plancha", async () => {
    await guardar("plancha", 90, true);
    const tests = await leerTests(db);
    expect(tests[0]?.valores.flexiones).toBeUndefined();
    expect(tests[0]?.completo).toBe(true);
    expect(resistencia(tests).valor).toBe(50);
  });

  it("TST-F3-009 150 flexiones o 700 s de plancha se rechazan y no se guardan", async () => {
    await expect(guardar("flexiones", 150)).rejects.toThrow(/ARGFIT-F3-RANGO/);
    await expect(guardar("plancha", 700)).rejects.toThrow(/ARGFIT-F3-RANGO/);
    expect(await db.tests.count()).toBe(0);
  });

  it("TST-F3-010 con 75 kg de peso corporal, sentadilla 80 kg × 8 guarda un 1RM estimado de 101,3 kg", async () => {
    const fila = await guardarMarcas(db, gen, {
      testId: "f1",
      marcas: [{ clave: "sentadilla", cargaCentesimas: 8000, reps: 8 }],
      pesoCorporal: 75,
      ahora: T0,
    });
    expect(fila.valores.sentadilla).toBe(10133);
    expect(fila.pesoCorporal).toBe(75);
    // 101,33 / 75 / 2,5 = 54 puntos de fuerza (PAR-25).
    expect(fuerza([], await leerTests(db), { sexo: "hombre" }, T0).valor).toBe(54);
  });

  it("TST-F3-011 80 kg × 12, o un peso corporal de 25 kg, se rechazan y no se guardan", async () => {
    expect(unRMEstimado(8000, 12)).toBeNull();
    expect(unRMEstimado(8000, 0)).toBeNull();
    await expect(
      guardarMarcas(db, gen, {
        testId: "f2",
        marcas: [{ clave: "sentadilla", cargaCentesimas: 8000, reps: 12 }],
        pesoCorporal: 75,
        ahora: T0,
      }),
    ).rejects.toThrow(/ARGFIT-F3-RANGO/);
    await expect(
      guardarMarcas(db, gen, {
        testId: "f2",
        marcas: [{ clave: "sentadilla", cargaCentesimas: 8000, reps: 8 }],
        pesoCorporal: 25,
        ahora: T0,
      }),
    ).rejects.toThrow(/ARGFIT-F3-RANGO/);
    expect(await db.tests.count()).toBe(0);
  });

  it("TST-F3-012 una clave que no está entre las marcas pedibles se rechaza: con zona lumbar no se guarda la sentadilla", async () => {
    await db.perfil.put(perfilDe({ zonasSensibles: ["lumbar"] }));
    const marca = (clave: string) => ({
      testId: `f-${clave}`,
      marcas: [{ clave, cargaCentesimas: 8000, reps: 8 }],
      pesoCorporal: 75,
      ahora: T0,
    });
    await expect(guardarMarcas(db, gen, marca("sentadilla"))).rejects.toThrow(/ARGFIT-F3-CLAVE/);
    await expect(guardarMarcas(db, gen, marca("no-existe"))).rejects.toThrow(/ARGFIT-F3-CLAVE/);
    expect(await db.tests.count()).toBe(0);
    await guardarMarcas(db, gen, marca("prensa"));
    expect(await db.tests.count()).toBe(1);
  });

  it("TST-F3-010 un id de otro tipo de test o con otras marcas no se pisa: se rechaza y la fila queda como estaba", async () => {
    await guardar("plancha", 90, true);
    const sobreResistencia = {
      testId: "r1",
      marcas: [{ clave: "sentadilla", cargaCentesimas: 8000, reps: 8 }],
      pesoCorporal: 75,
      ahora: T0,
    };
    await expect(guardarMarcas(db, gen, sobreResistencia)).rejects.toThrow(/ARGFIT-F3-TIPO/);
    expect((await db.tests.get("r1"))?.tipo).toBe("resistencia");
    const f1 = { ...sobreResistencia, testId: "f1" };
    await guardarMarcas(db, gen, f1);
    // El mismo toque otra vez es la misma fila; otras marcas con el mismo id no la reescriben.
    await guardarMarcas(db, gen, f1);
    expect(await db.tests.where("tipo").equals("fuerza").count()).toBe(1);
    await expect(
      guardarMarcas(db, gen, { ...f1, marcas: [{ clave: "sentadilla", cargaCentesimas: 9000, reps: 8 }] }),
    ).rejects.toThrow(/ARGFIT-F3-COMPLETO/);
    expect((await db.tests.get("f1"))?.valores.sentadilla).toBe(10133);
  });

  it("TST-F3-018 un test completo no se sobrescribe con otro valor (rehacer es una fila nueva), pero repetir el mismo toque es inocuo", async () => {
    await guardar("flexiones", 20);
    await guardar("plancha", 90);
    const puntajes = JSON.stringify(await db.puntajesMedidos.toArray());
    await guardar("plancha", 90);
    expect(JSON.stringify(await db.puntajesMedidos.toArray())).toBe(puntajes);
    await expect(guardar("plancha", 120)).rejects.toThrow(/ARGFIT-F3-COMPLETO/);
    expect((await db.tests.get("r1"))?.valores.plancha).toBe(90);
    await guardarMedicion(db, gen, { testId: "r2", tipo: "resistencia", clave: "flexiones", valor: 25, ahora: T0 + 1 });
    await guardarMedicion(db, gen, { testId: "r2", tipo: "resistencia", clave: "plancha", valor: 120, ahora: T0 + 1 });
    expect(await db.tests.count()).toBe(2);
    expect((await db.puntajesMedidos.toArray()).some((p) => p.atributo === "resistencia")).toBe(true);
  });
});

describe("chequeos de postura anteriores a D119 (TST-F3-028)", () => {
  const VIEJO: TestFisico = {
    id: "p-viejo",
    tipo: "postura",
    fecha: T0,
    valores: { cabeza: 2, hombros: 1, lumbar: 3, pelvis: 0 },
    completo: true,
    pesoCorporal: null,
  };
  const entorno = { canal: () => ({ enviar: () => undefined, alRecibir: () => undefined, cerrar: () => undefined }) };

  it("TST-F3-028 un chequeo guardado con cabeza 2, hombros 1, lumbar 3 y pelvis 0 da 66 y la pelvis sigue guardada", async () => {
    await db.tests.put(VIEJO);
    const tests = await leerTests(db);
    expect(postura(tests).valor).toBe(66);
    expect(tests[0]?.valores.pelvis).toBe(0);
  });

  it("TST-F3-028 un respaldo con ese chequeo se importa, conserva la pelvis y la medida recalculada da 66", async () => {
    const origen = crearDb(`argfit-test-${crypto.randomUUID()}`);
    await origen.open();
    try {
      await origen.tests.put(VIEJO);
      const { texto } = await construirArchivo(origen, T0 + 1000);
      await importarDatos(db, gen, prepararImportacion(texto, { ahora: T0 + 1000 }), T0 + 1000, entorno);
    } finally {
      origen.close();
      await origen.delete();
    }
    expect(await leerTests(db)).toEqual([VIEJO]);
    expect((await db.puntajesMedidos.toArray()).map((p) => [p.atributo, p.puntaje])).toEqual([["postura", 66]]);
  });

  it("TST-F3-028 la pelvis de 0 a 3 se sigue aceptando como dato anterior; fuera de rango se rechaza", async () => {
    await medir("p1", "postura", "pelvis", 3);
    expect((await leerTests(db))[0]?.valores.pelvis).toBe(3);
    await expect(medir("p2", "postura", "pelvis", 4)).rejects.toThrow(/ARGFIT-F3-RANGO/);
  });

  it("TST-F3-005 un chequeo a medias al que solo le faltaba la pelvis no se retoma: queda guardado y empieza uno nuevo", async () => {
    await db.tests.put({ ...VIEJO, id: "p-medias", valores: { cabeza: 2, hombros: 1, lumbar: 3 }, completo: false });
    const tests = await leerTests(db);
    expect(testAMedias(tests, "postura")).toBeNull();
    expect(postura(tests).valor).toBeNull();
    expect(tests[0]?.completo).toBe(false);
    // Uno a medias de antes al que le faltan ítems de los 3 sí se retoma, con la pelvis guardada.
    await db.tests.put({ ...VIEJO, id: "p-retomar", valores: { cabeza: 2, pelvis: 1 }, completo: false });
    const retomar = testAMedias(await leerTests(db), "postura");
    expect(retomar?.id).toBe("p-retomar");
    expect(primeraSinMedir(retomar, "postura")).toBe("hombros");
  });
});
