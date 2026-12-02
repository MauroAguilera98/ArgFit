// REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · TST-F8-001 · TST-F8-002 · TST-F8-006 · TST-F8-017 · TST-F8-018 · TASK-F8-01
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { ZONAS_MOVILIDAD } from "./atributos";

const MEDICIONES_MOVILIDAD = ZONAS_MOVILIDAD.flatMap((z) => [`${z}_izquierdo`, `${z}_derecho`]);

import {
  CATALOGO_MISIONES,
  cumplidasSolas,
  type EntradaMisiones,
  misionesDelDia,
  misionesDeSesion,
  reemplazarPorDescanso,
  textoDeMision,
  zonaDeMision,
} from "./misiones";
import type { Serie, Sesion, TestFisico } from "./tipos";

const MARTES = "2026-12-01"; // plan 2, 4, 6: martes, jueves y sábado
const test = (bajas: Record<string, number> = {}): TestFisico => ({
  id: "t1",
  tipo: "movilidad",
  fecha: new Date(2026, 10, 20, 10).getTime(),
  valores: Object.fromEntries(MEDICIONES_MOVILIDAD.map((k) => [k, bajas[k.split("_")[0] as string] ?? 4])),
  completo: true,
  pesoCorporal: null,
});
const entrada = (o: Partial<EntradaMisiones> = {}): EntradaMisiones => ({
  diaLogico: MARTES,
  plan: { diasSemana: [2, 4, 6], movimientos: [] },
  perfil: { trabajoSentado: false, zonasSensibles: ["ninguna"] },
  tests: [test({ cadera: 1 })],
  pausas: [],
  chequeo: {},
  retest: false,
  ...o,
});
const sesion = (o: Partial<Sesion> = {}): Sesion => ({
  id: "s1",
  tipo: "fuerza",
  diaLogico: MARTES,
  inicio: 1,
  fin: 2,
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...o,
});
const serieDe = (o: Partial<Serie> = {}): Serie => ({
  id: "s1:0:EJ-001:1",
  sesionId: "s1",
  ejercicioId: "EJ-001",
  diaLogico: MARTES,
  carga: 1000,
  cargaIngresada: 10,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: 1,
  ...o,
});

describe("misiones del día (REQ-F8-01)", () => {
  it("TST-F8-001 martes de entrenamiento con cadera débil: 3 misiones, la sesión y movilidad de cadera", () => {
    const e = entrada();
    const lista = misionesDelDia(e);
    expect(lista).toHaveLength(3);
    expect(lista).toContain("M01");
    expect(textoDeMision("M02", zonaDeMision(e.tests, [], {}))).toContain("cadera");
  });

  it("TST-F8-002 un día de descanso no pide entrenar fuerza y mismos datos dan la misma lista", () => {
    const e = entrada({ diaLogico: "2026-12-02" });
    const lista = misionesDelDia(e);
    expect(lista).not.toContain("M01");
    expect(misionesDelDia(e)).toEqual(lista);
    expect(lista).toHaveLength(3);
  });

  it("TST-F8-002 ejemplo de la spec: descanso con movilidad propuesta, rueda de 4, día 20.788", () => {
    expect(misionesDelDia(entrada({ diaLogico: MARTES, plan: { diasSemana: [1, 3, 5], movimientos: [] } }))).toEqual([
      "M11",
      "M10",
      "M12",
    ]);
    expect(misionesDelDia(entrada({ plan: { diasSemana: [1, 3, 5], movimientos: [] }, retest: true }))).toEqual([
      "M11",
      "M10",
      "M20",
    ]);
  });

  it("TST-F8-018 chequeo de 7 o más: M13, M12 y M16, sin caminar ni entrenar", () => {
    const lista = misionesDelDia(entrada({ chequeo: { lumbar: 8 } }));
    expect(lista).toEqual(["M13", "M12", "M16"]);
    expect(lista).not.toContain("M10");
    expect(lista).not.toContain("M01");
  });

  it("TST-F8-018 con 4 a 6 la lista no cambia (la sesión adaptada la cumple)", () => {
    expect(misionesDelDia(entrada({ chequeo: { lumbar: 5 } }))).toEqual(misionesDelDia(entrada()));
  });

  it("TST-F8-018 reemplazo con la lista guardada: se conservan las ya cumplidas", () => {
    expect(reemplazarPorDescanso(["M01", "M02", "M04"], ["M01"])).toEqual(["M01", "M12", "M16"]);
    expect(reemplazarPorDescanso(["M01", "M02", "M04"], [])).toEqual(["M13", "M12", "M16"]);
  });

  it("TST-F8-018 M16 'Descansá hoy' siempre queda disponible, aunque ya haya cumplidas", () => {
    expect(reemplazarPorDescanso(["M01", "M02", "M04"], ["M01", "M02"])).toContain("M16");
    expect(reemplazarPorDescanso(["M01", "M02", "M04"], ["M01", "M02", "M04"])).toEqual(["M01", "M02", "M04", "M16"]);
    const sinDuplicar = reemplazarPorDescanso(["M13", "M10", "M01"], ["M13", "M10"]);
    expect(new Set(sinDuplicar).size).toBe(sinDuplicar.length);
  });

  it("TST-F8-018 una cumplida de caminar se conserva pero no se suma ninguna otra", () => {
    const r = reemplazarPorDescanso(["M10", "M12", "M13"], ["M10"]);
    expect(r.filter((m) => m === "M10")).toHaveLength(1);
    expect(r).toContain("M16");
    expect(r).toEqual(["M10", "M12", "M16"]);
  });

  it("TST-F8-017 la zona de M02 y M14 nunca es una declarada ni una con dolor (D41)", () => {
    const t = [test({ cadera: 0, hombros: 1 })];
    expect(zonaDeMision(t, ["cadera"], {})).toBe("hombros");
    expect(zonaDeMision(t, ["cadera"], { hombro: 3 })).not.toBe("hombros");
    expect(zonaDeMision(t, [], {}, ["cadera", "hombros"])).not.toMatch(/cadera|hombros/);
    expect(zonaDeMision([], [], {})).toBeNull();
    // Bordes: columna torácica y tobillos tienen nombre propio y también se vedan si están declaradas.
    const bajas = [test({ toracica: 0, tobillos: 1 })];
    expect(zonaDeMision(bajas, [], {})).toBe("toracica");
    expect(textoDeMision("M14", "toracica")).toContain("torácica");
    expect(zonaDeMision(bajas, ["torácica"], {})).toBe("tobillos");
    expect(zonaDeMision(bajas, ["tobillo"], {})).toBe("toracica");
    expect(textoDeMision("M02", "tobillos")).toContain("tobillos");
    expect(zonaDeMision(bajas, [], {}, [], true)).toBeNull();
    expect(textoDeMision("M14", null)).toContain("suave");
  });

  it("TST-F8-017 propiedad: el catálogo no pide carga, series, segunda sesión; y la lista tiene 3 distintas con una sola de fuerza", () => {
    for (const m of Object.values(CATALOGO_MISIONES))
      expect(m.texto).not.toMatch(/carga|kg|más series|series extra|segunda sesi|pesas|más peso/i);
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 400 }),
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: 0, max: 10 }),
        (n, sentado, retest, dolor) => {
          const d = new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10);
          const lista = misionesDelDia(
            entrada({
              diaLogico: d,
              perfil: { trabajoSentado: sentado, zonasSensibles: [] },
              retest,
              chequeo: { lumbar: dolor },
            }),
          );
          expect(lista).toHaveLength(3);
          expect(new Set(lista).size).toBe(3);
          expect(lista.filter((m) => m === "M01").length).toBeLessThanOrEqual(1);
          if (dolor >= 7) expect(lista).not.toContain("M10");
        },
      ),
    );
  });
});

describe("misiones que se cumplen solas (REQ-F8-02)", () => {
  it("TST-F8-006 la sesión adaptada por un chequeo de 5 cumple M01", () => {
    const s = sesion({ chequeoZonas: ["lumbar:5"] });
    const r = cumplidasSolas(["M01", "M10"], MARTES, { sesiones: [s], series: [serieDe()], tests: [] });
    expect(r).toEqual(["M01"]);
  });

  it("TST-F8-006 una sesión en curso o vacía no cumple nada, y las de 1 toque nunca se cumplen solas", () => {
    expect(
      cumplidasSolas(["M01"], MARTES, { sesiones: [sesion({ estado: "en curso" })], series: [serieDe()], tests: [] }),
    ).toEqual([]);
    expect(cumplidasSolas(["M01"], MARTES, { sesiones: [sesion()], series: [], tests: [] })).toEqual([]);
    expect(cumplidasSolas(["M10", "M12"], MARTES, { sesiones: [sesion()], series: [serieDe()], tests: [] })).toEqual(
      [],
    );
  });

  it("TST-F8-006 M04 pide RIR en todas las series y M02 todas las marcas del calentamiento", () => {
    const h = {
      sesiones: [sesion({ marcasHecho: ["cal:a"] })],
      series: [serieDe(), serieDe({ id: "s1:0:EJ-001:2", rir: null })],
      tests: [],
    };
    expect(cumplidasSolas(["M04", "M02"], MARTES, { ...h, claves: { cal: ["cal:a", "cal:b"], cierre: [] } })).toEqual(
      [],
    );
    expect(cumplidasSolas(["M02"], MARTES, { ...h, claves: { cal: ["cal:a"], cierre: [] } })).toEqual(["M02"]);
  });

  it("TST-F8-006 borrar la sesión resta de verdad: sin la sesión ninguna misión suya queda cumplida (D32)", () => {
    const con = { sesiones: [sesion()], series: [serieDe()], tests: [] };
    const ids = misionesDeSesion("fuerza");
    expect(cumplidasSolas(ids, MARTES, con)).toEqual(["M01", "M04"]);
    expect(cumplidasSolas(ids, MARTES, { ...con, sesiones: [], series: [] })).toEqual([]);
    expect(misionesDeSesion("movilidad")).toEqual(["M11"]);
    expect(misionesDeSesion("postura")).toEqual([]);
  });

  it("TST-F8-006 M04 se sostiene con otra sesión que sí anotó el RIR, y cae si solo queda la que no lo anotó", () => {
    const a = sesion({ id: "A" });
    const b = sesion({ id: "B" });
    const sA = serieDe({ id: "A:0:EJ-001:1", sesionId: "A", rir: null });
    const sB = serieDe({ id: "B:0:EJ-001:1", sesionId: "B", rir: 2 });
    expect(cumplidasSolas(["M04"], MARTES, { sesiones: [a, b], series: [sA, sB], tests: [] })).toEqual(["M04"]);
    expect(cumplidasSolas(["M04"], MARTES, { sesiones: [a], series: [sA], tests: [] })).toEqual([]);
  });
});
