// REQ-F6-02 · TST-F6-127 · TST-F6-128 · TST-F6-129 · TASK-D3-19
// D143: la plancha frontal, la plancha lateral y la de Copenhague pasan a segundos sin migrar lo guardado. La primera
// sesión por segundos es la primera vez (las reps viejas nunca se leen como segundos), una sesión de movilidad no fija la
// cota (#246) y una sesión de antes con series en segundos (la en curso al actualizar la app) cuenta, con el rango por
// defecto como objetivo y sin dejar subir.
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion, TipoSesion } from "../tipos";
import { UNIDADES_CATALOGO } from "../unidadesCatalogo";
import { cotaSegundos, sugerirCarga } from "./sugerirCarga";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
const AHORA = local(2026, 12, 18);
const RUTINA_CREADA = local(2026, 11, 1);
const ID = "EJ-058";

const plancha: EjercicioCarga = {
  id: ID,
  patron: "core",
  modo: "segundos",
  paso: 0,
  cargaMinima: 0,
  cargaAltaPara: [],
  estandar: null,
};
/** La rutina ya leída en las unidades vigentes: la plancha con el rango por defecto, 20 a 45 s. */
const contexto: ContextoCarga = {
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [ID]: "core" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: { repsMin: 20, repsMax: 45, creadaEn: RUTINA_CREADA },
};

type Hist = { sesiones: Sesion[]; series: Serie[] };
type Op = { min: number; max: number; tipo?: TipoSesion; marca?: boolean; reps?: number[]; seg?: number[] };

/** Una sesión terminada con la plancha en la foto y sus series en reps (`reps`) o en segundos (`seg`). */
function sesion(id: string, inicio: number, op: Op): Hist {
  const s: Sesion = {
    id,
    tipo: op.tipo ?? "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId: ID, series: 3, repsMin: op.min, repsMax: op.max }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
    ...(op.marca === true ? { unidadesCatalogo: UNIDADES_CATALOGO } : {}),
  };
  const valores = op.seg ?? op.reps ?? [];
  const series = valores.map(
    (v, i): Serie => ({
      id: `${id}:0:${ID}:${i + 1}`,
      sesionId: id,
      ejercicioId: ID,
      diaLogico: s.diaLogico,
      carga: 0,
      cargaIngresada: 0,
      unidad: "kg",
      reps: op.seg === undefined ? v : null,
      segundos: op.seg === undefined ? null : v,
      rir: op.seg === undefined ? 2 : null,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    }),
  );
  return { sesiones: [s], series };
}
const juntar = (...hs: Hist[]): Hist => ({
  sesiones: hs.flatMap((h) => h.sesiones),
  series: hs.flatMap((h) => h.series),
});

describe("isométricos que pasaron a segundos (REQ-F6-02, D143)", () => {
  // Dos sesiones de antes de D143 (sin marca) con la plancha en una rutina de 10 a 15 repeticiones, las dos al tope.
  const viejas = juntar(
    sesion("v1", local(2026, 12, 7), { min: 10, max: 15, reps: [15, 15, 15] }),
    sesion("v2", local(2026, 12, 10), { min: 10, max: 15, reps: [15, 15, 15] }),
  );

  it("TST-F6-127 con solo historial en reps, la primera sesión por segundos es la primera vez: 20 a 45 s, no 15 ni 20 s", () => {
    const s = sugerirCarga(plancha, viejas, contexto, AHORA);
    expect(s.regla).toBe("primera-vez");
    expect(s.repsMin).toBe(20);
    expect(s.segMax).toBe(45);
    expect(cotaSegundos(plancha, viejas, contexto.rutina)).toBeNull();
    expect(s.datos.marcadasParaRevision).toEqual([]);
  });

  it("TST-F6-127 negativo: la misma foto de 10 a 15 en una sesión ya por segundos (con marca) sí fija la cota", () => {
    // Contraste: si la sesión es de después del cambio, su foto es un objetivo por segundos y manda (15 s, sin series).
    const nueva = sesion("n1", local(2026, 12, 14), { min: 10, max: 15, marca: true });
    const h = juntar(viejas, nueva);
    expect(cotaSegundos(plancha, h, contexto.rutina)?.objetivo).toBe(15);
    expect(sugerirCarga(plancha, h, contexto, AHORA).segMax).toBe(15);
  });

  it("TST-F6-127 después de la primera sesión por segundos, la cadena sigue solo con los segundos: 45 → 50", () => {
    const primera = sesion("n1", local(2026, 12, 14), { min: 20, max: 45, marca: true, seg: [45, 45, 45] });
    const s = sugerirCarga(plancha, juntar(viejas, primera), contexto, AHORA);
    expect(s.regla).toBe("sube-rango");
    expect(s.segMax).toBe(50);
  });

  it("TST-F6-128 una sesión de movilidad más nueva con la plancha en la foto no fija la cota (#246)", () => {
    const fuerza = sesion("f1", local(2026, 12, 14), { min: 20, max: 45, marca: true, seg: [45, 45, 45] });
    const movilidad = sesion("m1", local(2026, 12, 16), { min: 10, max: 10, marca: true, tipo: "movilidad" });
    const h = juntar(fuerza, movilidad);
    const cota = cotaSegundos(plancha, h, contexto.rutina);
    expect(cota?.sesionId).toBe("f1");
    expect(cota?.tope).toBe(50);
    expect(sugerirCarga(plancha, h, contexto, AHORA).segMax).toBe(50);
    // Contraste: la misma sesión como de fuerza sí la fija (10 s, sin series: no sube).
    const comoFuerza = juntar(fuerza, sesion("m1", local(2026, 12, 16), { min: 10, max: 10, marca: true }));
    expect(cotaSegundos(plancha, comoFuerza, contexto.rutina)?.objetivo).toBe(10);
  });

  it("TST-F6-129 una sesión sin marca con la plancha anotada en segundos (la en curso al actualizar) cuenta, con el rango por defecto", () => {
    // [SUPUESTO D143] la opción que sube menos: esa sesión cuenta, pero su foto de 10 a 15 está en reps y nunca es un
    // objetivo en segundos: su objetivo es el rango por defecto (45 s) y no deja subir, aunque las series lo cumplan.
    const puente = sesion("p1", local(2026, 12, 14), { min: 10, max: 15, seg: [15, 15, 15] });
    const h = juntar(viejas, puente);
    expect(cotaSegundos(plancha, h, contexto.rutina)).toMatchObject({
      sesionId: "p1",
      objetivo: 45,
      tope: 45,
      motivo: "transicion",
    });
    expect(sugerirCarga(plancha, h, contexto, AHORA).segMax).toBeLessThanOrEqual(45);
    const cumplida = juntar(viejas, sesion("p1", local(2026, 12, 14), { min: 10, max: 15, seg: [45, 45, 45] }));
    const s = sugerirCarga(plancha, cumplida, contexto, AHORA);
    expect(s.segMax).toBe(45);
    expect(s.explicacion).toContain("todavía se medía por repeticiones");
  });

  it("TST-F6-129 un ejercicio por segundos que nunca fue por reps (propio) no mira la marca: una sesión sin ella cuenta", () => {
    const propio: EjercicioCarga = { ...plancha, id: "EJ-PROPIO-SEG" };
    const s: Sesion = {
      ...(sesion("x1", local(2026, 12, 14), { min: 20, max: 30 }).sesiones[0] as Sesion),
      fotoPlan: [{ ejercicioId: "EJ-PROPIO-SEG", series: 3, repsMin: 20, repsMax: 30 }],
    };
    expect(cotaSegundos(propio, { sesiones: [s], series: [] }, contexto.rutina)?.objetivo).toBe(30);
  });
});
