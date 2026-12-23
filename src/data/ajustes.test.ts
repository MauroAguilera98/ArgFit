// REQ-F6-14 · TST-F6-204 · TASK-D3-33
// REQ-F2-06 · TST-F2-096 · TASK-D3-29 · REQ-F2-07 · TST-F2-012 · TST-F2-013 · TST-F2-014 · TASK-F2-03 · REQ-F1-17 · TASK-F1-08 · TASK-D1-06 · REQ-F6-14 · TST-F6-074 · TST-F6-075 · TST-F6-076 · TASK-D3-15
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import { discosPorLado } from "../domain/discos";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { diaLogico } from "../domain/tiempo";
import type { ContextoCarga, EjercicioBase, EjercicioPropio, Serie, Sesion } from "../domain/tipos";
import { lbACentesimas } from "../domain/unidades";
import { cargaMinimaDe, ejercicioCarga, guardarAjuste, guardarPropio, leerAjuste, pasoDe } from "./ajustes";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { ErrorGeneracion } from "./escribir";

let db: ArgFitDb;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
});
afterEach(async () => {
  db.close();
  await db.delete();
});

const ej = (id: string): EjercicioBase => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

/** Sesión previa con 3 series al tope del rango y RIR 2, para que la regla quiera subir. */
function sesionPrevia(ejercicioId: string, carga: number): { sesiones: Sesion[]; series: Serie[] } {
  const inicio = new Date(2026, 10, 25, 18, 0).getTime();
  const sesion: Sesion = {
    id: "previa",
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId, series: 3, repsMin: 6, repsMax: 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  const series = [1, 2, 3].map(
    (n): Serie => ({
      id: `previa:0:${ejercicioId}:${n}`,
      sesionId: "previa",
      ejercicioId,
      diaLogico: sesion.diaLogico,
      carga,
      cargaIngresada: carga / 100,
      unidad: "kg",
      reps: 10,
      segundos: null,
      rir: 3,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + n * 60_000,
    }),
  );
  return { sesiones: [sesion], series };
}
const contexto = (zonas: string[] = []): ContextoCarga => ({
  zonasDeclaradas: zonas,
  modoPrudente: false,
  patrones: {},
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
});
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();

describe("ajustes y ejercicios propios guardados (REQ-F2-06, REQ-F2-07)", () => {
  it("TST-F2-012 el press banca con paso de 1,25 kg pasa a 0,5 kg y la próxima subida sugerida usa 0,5 kg", async () => {
    const banca = ej("EJ-025");
    expect(pasoDe(banca, null)).toBe(125);
    const generacion = await leerGeneracion(db);
    await guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: 50, cargaMinima: null });
    const ajuste = (await leerAjuste(db, "EJ-025")) ?? null;
    expect(pasoDe(banca, ajuste)).toBe(50);
    const h = sesionPrevia("EJ-025", 8000);
    const antes = sugerirCarga(ejercicioCarga(banca, null), h, contexto(), AHORA);
    const despues = sugerirCarga(ejercicioCarga(banca, ajuste), h, contexto(), AHORA);
    expect(antes.carga).toBe(8125);
    expect(despues.carga).toBe(8050);
    // El ajuste solo del paso no toca la carga mínima: queda la predeterminada, que en el press banca (barra) es el peso
    // de la barra de Preferencias, 20 kg por defecto (D138).
    expect(cargaMinimaDe(banca, ajuste)).toBe(cargaMinimaDe(banca, null));
    expect(cargaMinimaDe(banca, ajuste)).toBe(2000);
  });

  it("TST-F2-012 la carga mínima editada la usan las reglas y no pisa el paso", async () => {
    const generacion = await leerGeneracion(db);
    await guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: null, cargaMinima: 2000 });
    const ajuste = (await leerAjuste(db, "EJ-025")) ?? null;
    expect(cargaMinimaDe(ej("EJ-025"), ajuste)).toBe(2000);
    expect(pasoDe(ej("EJ-025"), ajuste)).toBe(125);
    expect(ejercicioCarga(ej("EJ-025"), ajuste)).toMatchObject({ paso: 125, cargaMinima: 2000, modo: "kg" });
  });

  it("TST-F2-012 guardar el ajuste pasa por escribir(): con otra generación no se guarda nada", async () => {
    const generacion = await leerGeneracion(db);
    await expect(
      guardarAjuste(db, generacion + 1, { ejercicioId: "EJ-025", paso: 50, cargaMinima: null }),
    ).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await leerAjuste(db, "EJ-025")).toBeUndefined();
  });

  it("TST-F2-014 un ejercicio propio se guarda por escribir() y vuelve igual, sin duplicarse con un doble toque", async () => {
    const propio: EjercicioPropio = {
      id: "P-1",
      nombre: "Remo en máquina Hammer",
      tipo: "fuerza",
      patron: "tirón",
      equipo: "máquina",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["ninguna"],
    };
    const generacion = await leerGeneracion(db);
    await Promise.all([guardarPropio(db, generacion, propio), guardarPropio(db, generacion, propio)]);
    expect(await db.ejerciciosPropios.toArray()).toEqual([propio]);
    await expect(guardarPropio(db, generacion + 1, { ...propio, id: "P-2" })).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.ejerciciosPropios.get("P-2")).toBeUndefined();
  });

  describe("TST-F2-015 guardarPropio valida y rechaza con un código", () => {
    const valido: EjercicioPropio = {
      id: "P-v",
      nombre: "Remo en máquina Hammer",
      tipo: "fuerza",
      patron: "tirón",
      equipo: "máquina",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["lumbar"],
    };
    const casos: [string, Partial<EjercicioPropio>][] = [
      ["nombre vacío", { nombre: "" }],
      ["nombre de solo espacios", { nombre: "   " }],
      ["zonas sin responder (lista vacía no es 'ninguna')", { zonasCargaAlta: [] }],
      ["zonas con 'ninguna' junto a otra", { zonasCargaAlta: ["ninguna", "lumbar"] }],
      // D113: "codo" ya es una zona; la combinada anterior no se puede elegir en un ejercicio propio.
      ["una zona que no existe", { zonasCargaAlta: ["codo y muñeca"] }],
      ["paso 0", { paso: 0 }],
      ["paso negativo", { paso: -250 }],
      ["paso NaN", { paso: Number.NaN }],
      ["paso infinito", { paso: Number.POSITIVE_INFINITY }],
    ];
    for (const [nombre, cambio] of casos) {
      it(`TST-F2-015 ${nombre}: se rechaza con ARGFIT-F2-PROPIO y no se guarda nada`, async () => {
        const generacion = await leerGeneracion(db);
        await expect(guardarPropio(db, generacion, { ...valido, ...cambio })).rejects.toThrow("ARGFIT-F2-PROPIO");
        expect(await db.ejerciciosPropios.count()).toBe(0);
      });
    }

    it("TST-F2-014 con una zona, con 'ninguna' (['ninguna']) y con varias zonas se guarda", async () => {
      const generacion = await leerGeneracion(db);
      await guardarPropio(db, generacion, { ...valido, id: "P-1", zonasCargaAlta: ["lumbar"] });
      await guardarPropio(db, generacion, { ...valido, id: "P-2", zonasCargaAlta: ["ninguna"] });
      await guardarPropio(db, generacion, { ...valido, id: "P-3", zonasCargaAlta: ["lumbar", "rodilla"] });
      expect(await db.ejerciciosPropios.count()).toBe(3);
    });
  });

  it("TST-F2-013 un paso fuera de rango no se guarda aunque llegue hasta la capa de datos", async () => {
    const generacion = await leerGeneracion(db);
    await expect(
      guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: 1000, cargaMinima: null }),
    ).rejects.toThrow();
    await expect(
      guardarAjuste(db, generacion, { ejercicioId: "EJ-025", paso: 0, cargaMinima: null }),
    ).rejects.toThrow();
    expect(await leerAjuste(db, "EJ-025")).toBeUndefined();
  });
});

describe("carga mínima de los ejercicios con barra = peso de la barra de Preferencias (REQ-F6-14, D138)", () => {
  const kg = (barra: number) => ({
    unidades: "kg" as const,
    barraDiscos: { unidad: "kg" as const, barra, discos: [2500, 2000, 1500, 1000, 500, 250, 125] },
  });
  const principiante = (): ContextoCarga => ({ ...contexto(), experiencia: "principiante" });

  it("TST-F6-074 principiante sin marcas, barra de 20 kg, sin registros de press militar con barra: 20 kg y no 1,25 kg", () => {
    const militar = ej("EJ-034");
    expect(militar.equipo).toBe("barra");
    const s = sugerirCarga(
      ejercicioCarga(militar, null, null, kg(2000)),
      { sesiones: [], series: [] },
      principiante(),
      AHORA,
    );
    expect(s.regla).toBe("primera-vez");
    expect(s.carga).toBe(2000);
    // Sin la barra elegida en Preferencias, o sin perfil, vale la barra por defecto (20 kg).
    expect(ejercicioCarga(militar, null, null, { unidades: "kg" }).cargaMinima).toBe(2000);
    expect(ejercicioCarga(militar, null).cargaMinima).toBe(2000);
  });

  it("TST-F6-204 la barra Z cuenta 10 kg (25 lb) y la hexagonal 20 (45 lb), sin mirar la barra de Preferencias; un ajuste gana", () => {
    for (const id of ["EJ-224", "EJ-225", "EJ-245"]) {
      expect(ej(id).nombre).toMatch(/barra Z/);
      expect(cargaMinimaDe(ej(id), null, kg(1500)), id).toBe(1000);
      expect(cargaMinimaDe(ej(id), null), id).toBe(1000);
      expect(cargaMinimaDe(ej(id), null, { unidades: "lb" }), id).toBe(lbACentesimas(2500));
      expect(cargaMinimaDe(ej(id), { cargaMinima: 750 }, kg(1500)), id).toBe(750);
    }
    for (const id of ["EJ-064", "EJ-234"]) {
      expect(ej(id).nombre).toMatch(/hexagonal/);
      expect(cargaMinimaDe(ej(id), null, kg(1500)), id).toBe(2000);
      expect(cargaMinimaDe(ej(id), null, { unidades: "lb" }), id).toBe(lbACentesimas(4500));
    }
  });

  it("TST-F6-075 barra de 15 kg: 15 kg; barra de 45 lb con la unidad en lb: 45 lb guardado en kg; un ajuste de 10 kg gana", () => {
    const banca = ej("EJ-025");
    expect(cargaMinimaDe(banca, null, kg(1500))).toBe(1500);
    // 45 lb = 20,41 kg (centésimas de kg, con la conversión de `unidades.ts`).
    const lb = { unidades: "lb" as const, barraDiscos: { unidad: "lb" as const, barra: 4500, discos: [4500, 2500] } };
    expect(cargaMinimaDe(banca, null, lb)).toBe(2041);
    expect(cargaMinimaDe(banca, null, { unidades: "lb" })).toBe(2041);
    expect(cargaMinimaDe(banca, { cargaMinima: 1000 }, kg(1500))).toBe(1000);
    expect(ejercicioCarga(banca, { paso: null, cargaMinima: 1000 }, null, lb).cargaMinima).toBe(1000);
    // Un ajuste sin carga mínima (solo el paso) no la pisa.
    expect(cargaMinimaDe(banca, { cargaMinima: null }, kg(1500))).toBe(1500);
    // Los ejercicios sin barra siguen con la de la ficha (por ejemplo, con mancuernas).
    const mancuernas = BIBLIOTECA.find((e) => e.equipo === "mancuernas" && typeof e.paso === "number");
    if (mancuernas === undefined) throw new Error("falta un ejercicio con mancuernas");
    expect(cargaMinimaDe(mancuernas, null, kg(1500))).toBe(mancuernas.cargaMinima);
  });

  it("TST-F6-075 un ejercicio propio con barra sigue con su propia carga mínima", () => {
    const propio: EjercicioBase = { ...ej("EJ-025"), id: "P-1", cargaMinima: 250 };
    expect(cargaMinimaDe(propio, null, kg(2000))).toBe(250);
  });

  it("TST-F6-076 press banca en 22,5 kg, barra de 20 kg y 60 días sin hacerlo: la bajada por pausa (−30 %) queda en 20 kg", () => {
    const banca = ej("EJ-025");
    const h = sesionPrevia("EJ-025", 2250);
    const ahora = new Date(2026, 10, 25, 18, 0).getTime() + 60 * 86_400_000;
    const s = sugerirCarga(ejercicioCarga(banca, null, null, kg(2000)), h, contexto(), ahora);
    expect(s.regla).toBe("bajada-pausa");
    // 22,5 × 0,70 = 15,75 → 15 al paso; nunca debajo de la barra sola.
    expect(s.carga).toBe(2000);
  });
});

describe("salto de peso de los ejercicios con barra = los discos más chicos de Preferencias (REQ-F2-06, D156)", () => {
  const conDiscos = (unidad: "kg" | "lb", barra: number, discos: number[]) => ({
    unidades: unidad,
    barraDiscos: { unidad, barra, discos },
  });

  it("TST-F2-096 press banca de 60 kg que sube: 62,5 kg con discos de 1,25 kg; con discos de 2,5 kg el salto es de 5 kg y espera, y todo se puede armar", () => {
    const h = sesionPrevia("EJ-025", 6000);
    for (const [discos, esperado] of [
      [[2000, 1000, 500, 250, 125], 6250],
      [[2000, 1000, 500, 250], 6000],
    ] as const) {
      const perfil = conDiscos("kg", 2000, [...discos]);
      const s = sugerirCarga(ejercicioCarga(ej("EJ-025"), null, null, perfil), h, contexto(), AHORA);
      // 65 kg pasa el 5 % sobre 60: sube el tope de repeticiones y la carga espera (PAR-32).
      expect(s.carga).toBe(esperado);
      expect(discosPorLado(s.carga ?? 0, 2000, discos)).toMatchObject({ exacto: true });
    }
  });

  it("TST-F2-096 ningún ejercicio con barra propone un salto que los discos no arman; el salto propio de la persona gana", () => {
    const perfil = conDiscos("kg", 2000, [2500, 2000, 1500, 1000, 500, 250, 125]);
    const barras = BIBLIOTECA.filter((e) => e.equipo === "barra" && typeof e.paso === "number");
    expect(barras.length).toBeGreaterThan(15);
    for (const e of barras) expect(pasoDe(e, null, perfil), e.id).toBe(250);
    expect(pasoDe(ej("EJ-025"), { paso: 100 }, perfil)).toBe(100);
    // 5 lb = 2,27 kg.
    expect(pasoDe(ej("EJ-025"), null, conDiscos("lb", 4500, [4500, 250]))).toBe(227);
    // Con mancuernas no hay discos que mirar.
    expect(pasoDe(ej("EJ-040"), null, perfil)).toBe(ej("EJ-040").paso);
  });
});

describe("ejercicios con o sin mancuernas (REQ-F6-02, D156)", () => {
  const casa = (equipo: string[]) => ({ unidades: "kg" as const, lugar: "casa", equipo });

  it("TST-F6-184 en casa sin mancuernas van por repeticiones, sin kg; con mancuernas, en el gimnasio o con un salto propio, en kg", () => {
    for (const id of ["EJ-004", "EJ-008"]) {
      const sin = ejercicioCarga(ej(id), null, null, casa(["bandas", "sin banco"]));
      expect(sin).toMatchObject({ modo: "reps", paso: 0, cargaMinima: 0, estandar: null });
      expect(sugerirCarga(sin, { sesiones: [], series: [] }, contexto(), AHORA).carga).toBeNull();
      expect(ejercicioCarga(ej(id), null, null, casa(["mancuernas"]))).toMatchObject({ modo: "kg", paso: 200 });
      expect(ejercicioCarga(ej(id), null, null, { ...casa([]), lugar: "gimnasio" }).modo).toBe("kg");
      expect(ejercicioCarga(ej(id), { paso: 500, cargaMinima: null }, null, casa([]))).toMatchObject({
        modo: "kg",
        paso: 500,
      });
    }
    // Un ejercicio con mancuernas de verdad no cambia.
    expect(ejercicioCarga(ej("EJ-003"), null, null, casa([])).modo).toBe("kg");
  });

  it("TST-F6-184 lo anotado antes en kg cuenta por sus repeticiones: 3 series de 10 con RIR 2 suben el rango, no el peso", () => {
    const s = sugerirCarga(
      ejercicioCarga(ej("EJ-004"), null, null, casa(["bandas"])),
      sesionPrevia("EJ-004", 0),
      contexto(),
      AHORA,
    );
    expect(s.carga).toBeNull();
    expect(s.regla).toBe("sube-rango");
  });
});
