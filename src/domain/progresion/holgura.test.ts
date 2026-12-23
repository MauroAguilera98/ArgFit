// REQ-F6-01 · REQ-F6-02 · TST-F6-188 · TST-F6-189 · TST-F6-190 · TST-F6-191 · TST-F6-192 · TST-F6-193 · TASK-D3-30
// D157: los pesos que quedaron livianos suben aunque el paso pase los topes, y la primera vez encuentra el peso.
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { sugerirCarga } from "./sugerirCarga";

const ID = "EJ-X";
/** Martes 27/10/2026 a las 18: los días se cuentan desde ahí. */
const dia = (n: number) => new Date(2026, 9, 27 + n, 18).getTime();
const ejercicio = (p: Partial<EjercicioCarga> = {}): EjercicioCarga => ({
  id: ID,
  patron: "piernas",
  modo: "kg",
  paso: 250,
  cargaMinima: 250,
  cargaAltaPara: [],
  estandar: null,
  ...p,
});
const contexto = (p: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [ID]: "piernas" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: { repsMin: 6, repsMax: 10, creadaEn: 0 },
  ...p,
});
type Def = { kg: number; reps: number; rir: number | null; dolor?: number };
type Hist = { sesiones: Sesion[]; series: Serie[] };
function sesion(n: number, defs: Def[], max = 10, extra: Partial<Sesion> = {}): Hist {
  const inicio = dia(n);
  const id = `s${String(n).padStart(3, "0")}`;
  return {
    sesiones: [
      {
        id,
        tipo: "fuerza",
        diaLogico: diaLogico(inicio),
        inicio,
        fin: inicio + 3_600_000,
        creadaEn: inicio,
        estado: "completa",
        versionRutinaId: "v1",
        diaDeRutina: 0,
        fotoPlan: [{ ejercicioId: ID, series: defs.length, repsMin: 6, repsMax: max }],
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
        ...extra,
      },
    ],
    series: defs.map((d, i) => ({
      id: `${id}:0:${ID}:${i + 1}`,
      sesionId: id,
      ejercicioId: ID,
      diaLogico: diaLogico(inicio),
      carga: Math.round(d.kg * 100),
      cargaIngresada: d.kg,
      unidad: "kg",
      reps: d.reps,
      segundos: null,
      rir: d.rir,
      calentamiento: false,
      dolor: d.dolor ?? 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    })),
  };
}
const juntar = (...hs: Hist[]): Hist => ({
  sesiones: hs.flatMap((h) => h.sesiones),
  series: hs.flatMap((h) => h.series),
});
const tres = (kg: number, reps: number, rir: number): Def[] => Array.from({ length: 3 }, () => ({ kg, reps, rir }));

describe("un peso que quedó liviano sube aunque el paso pase los topes (REQ-F6-02, D157)", () => {
  it("TST-F6-188 20 kg × 10 con RIR 4 en las 3 series: sube a 22,5 kg (12,5 %) con el rango entero, y con RIR 3 no", () => {
    const s = sugerirCarga(ejercicio(), sesion(0, tres(20, 10, 4)), contexto(), dia(2));
    expect(s.regla).toBe("salto-holgura");
    expect(s.carga).toBe(2250);
    expect([s.repsMin, s.repsMax]).toEqual([6, 10]);
    expect(s.explicacion).toBe("22,5 kg: +2,5 kg, porque hiciste las 3 series de 10 con RIR 4 o más: te sobró margen.");
    // Escribir la carga sugerida no muestra el aviso del tope semanal; una mayor, sí.
    expect(s.topeSemana).toBe(2250);
    const justo = sugerirCarga(ejercicio(), sesion(0, tres(20, 10, 3)), contexto(), dia(2));
    expect(justo.regla).toBe("sube-rango");
    expect(justo.carga).toBe(2000);
    const unaMenos = [...tres(20, 10, 5).slice(1), { kg: 20, reps: 10, rir: 3 }];
    expect(sugerirCarga(ejercicio(), sesion(0, unaMenos), contexto(), dia(2)).carga).toBe(2000);
  });

  it("TST-F6-188 sube otra vez en la misma semana si vuelve a sobrar margen, y la carga a la que subió no se baja después", () => {
    // Lunes 2/11 (día 6), miércoles y viernes de la misma semana.
    const h = juntar(sesion(3, tres(20, 10, 4)), sesion(6, tres(22.5, 10, 4)));
    const otra = sugerirCarga(ejercicio(), h, contexto(), dia(8));
    expect(otra.regla).toBe("salto-holgura");
    expect(otra.carga).toBe(2500);
    const justo = sugerirCarga(ejercicio(), juntar(h, sesion(8, tres(25, 8, 2))), contexto(), dia(10));
    expect(justo.regla).toBe("misma-carga");
    expect(justo.carga).toBe(2500);
  });

  it("TST-F6-189 si con el paso ya no salen 6 con 2 en reserva, primero suben las repeticiones", () => {
    const s = sugerirCarga(ejercicio({ paso: 200 }), sesion(0, tres(4, 10, 5)), contexto(), dia(2));
    expect(s.regla).toBe("sube-rango");
    expect(s.carga).toBe(400);
  });

  it("TST-F6-189 de 2 a 4 kg (el doble) hacen falta 15 con RIR 5, y sube con menos repeticiones", () => {
    const e = ejercicio({ paso: 200, cargaMinima: 200 });
    const s = sugerirCarga(e, sesion(0, tres(2, 15, 5), 15), contexto(), dia(2));
    expect(s.regla).toBe("salto-holgura");
    expect(s.carga).toBe(400);
    expect([s.repsMin, s.repsMax]).toEqual([6, 7]);
    expect(sugerirCarga(e, sesion(0, tres(2, 15, 4), 15), contexto(), dia(2)).carga).toBe(200);
  });

  it("TST-F6-190 en modo prudente, con la zona declarada, con dolor o en la semana de descarga siguen los topes de siempre", () => {
    const h = sesion(0, tres(20, 10, 5));
    const casos = [
      sugerirCarga(ejercicio(), h, contexto({ modoPrudente: true }), dia(2)),
      sugerirCarga(ejercicio({ cargaAltaPara: ["rodilla"] }), h, contexto({ zonasDeclaradas: ["rodilla"] }), dia(2)),
      sugerirCarga(ejercicio(), h, contexto({ enDescarga: true }), dia(2)),
      sugerirCarga(
        ejercicio(),
        sesion(0, [...tres(20, 10, 5).slice(1), { kg: 20, reps: 10, rir: 5, dolor: 4 }]),
        contexto(),
        dia(2),
      ),
    ];
    for (const s of casos) {
      expect(s.regla).not.toBe("salto-holgura");
      expect(s.carga).toBe(2000);
    }
  });

  it("TST-F6-191 quien hace lo que dice la app y siempre anota RIR 5 en la prensa llega a 40 kg o más en 12 semanas (antes seguía en 2,5)", () => {
    let h: Hist = { sesiones: [], series: [] };
    let carga = 0;
    for (let semana = 0; semana < 12; semana++)
      for (const d of [0, 2, 4]) {
        const s = sugerirCarga(ejercicio(), h, contexto({ experiencia: "principiante" }), dia(semana * 7 + d));
        // Nunca más de un paso por sesión.
        if (carga > 0) expect((s.carga ?? 0) - carga).toBeLessThanOrEqual(250);
        carga = s.carga ?? 0;
        h = juntar(h, sesion(semana * 7 + d, tres(carga / 100, s.repsMax ?? 10, 5), s.repsMax ?? 10));
      }
    expect(carga).toBeGreaterThanOrEqual(4000);
  });
});

describe("la primera vez encuentra el peso (REQ-F6-01, D157)", () => {
  const prueba: Def[] = [
    { kg: 20, reps: 10, rir: 5 },
    { kg: 40, reps: 10, rir: 4 },
    { kg: 60, reps: 8, rir: 2 },
  ];

  it("TST-F6-192 20, 40 y 60 kg la primera vez: la siguiente arranca en 60 kg en todas las series", () => {
    const s = sugerirCarga(ejercicio(), sesion(0, prueba), contexto(), dia(2));
    expect(s.carga).toBe(6000);
    expect(s.topSet).toBeUndefined();
    expect(s.explicacion).toBe(
      "60 kg: la primera vez fuiste subiendo para encontrar el peso, así que partimos de la serie más pesada que terminaste con RIR 2 o más.",
    );
    // La semana siguiente la referencia también es 60 kg: no se baja al tope sobre los 20.
    const h = juntar(sesion(0, prueba), sesion(2, tres(60, 10, 2)));
    const despues = sugerirCarga(ejercicio(), h, contexto(), dia(4));
    expect(despues.carga).toBe(6250);
    expect(despues.regla).toBe("doble-progresion");
  });

  it("TST-F6-192 si la última quedó sin reserva, vale la anterior que terminó bien", () => {
    const s = sugerirCarga(
      ejercicio(),
      sesion(0, [...prueba.slice(0, 2), { kg: 60, reps: 4, rir: 0 }]),
      contexto(),
      dia(2),
    );
    expect(s.carga).toBe(4000);
  });

  it("TST-F6-193 una pirámide (80, 90 y 100 kg), cargas que bajan, dolor, modo prudente o la segunda vez siguen como decidió Mauro (D30, D141)", () => {
    const carga = (h: Hist, c = contexto()) => sugerirCarga(ejercicio(), h, c, dia(3)).carga;
    const piramide = [80, 90, 100].map((kg) => ({ kg, reps: 8, rir: 2 }));
    expect(carga(sesion(0, piramide))).toBe(8000);
    expect(carga(sesion(0, [...prueba].reverse()))).toBe(2000);
    expect(carga(sesion(0, [prueba[0] as Def, prueba[1] as Def, { kg: 60, reps: 8, rir: 2, dolor: 5 }]))).toBe(2000);
    expect(carga(sesion(0, prueba), contexto({ modoPrudente: true }))).toBe(2000);
    const segunda = sugerirCarga(ejercicio(), juntar(sesion(0, tres(20, 8, 2)), sesion(2, prueba)), contexto(), dia(3));
    expect(segunda.explicacion).not.toContain("la primera vez");
    expect(segunda.carga).toBeLessThanOrEqual(2200);
  });
});
