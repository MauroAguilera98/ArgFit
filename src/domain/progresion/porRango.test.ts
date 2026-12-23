// REQ-F6-02 · REQ-F6-14 · REQ-F6-15 · TST-F6-196 · TST-F6-197 · TST-F6-198 · TST-F6-199 · TST-F6-200 · TASK-D3-32
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { sugerirCarga } from "./sugerirCarga";

const ID = "EJ-025";
const T0 = new Date(2026, 9, 27, 18, 0).getTime();
const dia = (n: number) => T0 + n * 86_400_000;
type Hist = { sesiones: Sesion[]; series: Serie[] };
type Def = { kg: number; reps: number; rir: number | null; dolor?: number };
const FUERZA = { repsMin: 3, repsMax: 6 };
const LIVIANO = { repsMin: 10, repsMax: 15 };
type Rango = { repsMin: number; repsMax: number };

const ejercicio = (p: Partial<EjercicioCarga> = {}): EjercicioCarga => ({
  id: ID,
  patron: "empuje",
  modo: "kg",
  paso: 250,
  cargaMinima: 2000,
  cargaAltaPara: [],
  estandar: null,
  ...p,
});
const contexto = (rango: Rango, p: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [ID]: "empuje" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 80,
  marca1RM: null,
  rutina: { ...rango, creadaEn: 0 },
  rutinaPropia: true,
  otrosRangos: [FUERZA, LIVIANO],
  ...p,
});
function sesion(n: number, rango: Rango | null, defs: Def[], extra: Partial<Sesion> = {}): Hist {
  const id = `s${n}`;
  const inicio = dia(n);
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
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: rango === null ? [] : [{ ejercicioId: ID, series: defs.length, ...rango }],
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
const tres = (kg: number, reps: number, rir: number | null, dolor = 0): Def[] =>
  Array.from({ length: 3 }, () => ({ kg, reps, rir, dolor }));

describe("un ejercicio que va en dos días con repeticiones distintas (REQ-F6-02, REQ-F6-14, D160)", () => {
  it("TST-F6-196 cada día sigue con su peso y sus repeticiones, sin mirar la última sesión del otro", () => {
    const h = juntar(
      sesion(0, FUERZA, tres(80, 6, 2)),
      sesion(3, LIVIANO, tres(60, 12, 2)),
      sesion(7, FUERZA, tres(82.5, 5, 2)),
      sesion(10, LIVIANO, tres(60, 15, 2)),
    );
    const pesado = sugerirCarga(ejercicio(), h, contexto(FUERZA), dia(14));
    expect([pesado.carga, pesado.repsMin, pesado.repsMax]).toEqual([8250, 3, 6]);
    expect(pesado.regla).toBe("misma-carga");
    const liviano = sugerirCarga(ejercicio(), h, contexto(LIVIANO), dia(17));
    expect([liviano.carga, liviano.repsMin, liviano.repsMax]).toEqual([6250, 10, 15]);
    expect(liviano.explicacion).toBe("62,5 kg: +2,5 kg porque hiciste las 3 series de 15 con RIR 2.");
  });

  it("TST-F6-196 dos sesiones por debajo del mínimo en un rango bajan ese y no el otro", () => {
    const h = juntar(
      sesion(0, FUERZA, tres(80, 6, 1)),
      sesion(1, LIVIANO, tres(80, 8, 0)),
      sesion(7, FUERZA, tres(80, 6, 1)),
      sesion(8, LIVIANO, tres(80, 8, 0)),
    );
    const liviano = sugerirCarga(ejercicio(), h, contexto(LIVIANO), dia(10));
    expect([liviano.regla, liviano.carga]).toEqual(["bajada-mala-sesion", 7000]);
    expect(sugerirCarga(ejercicio(), h, contexto(FUERZA), dia(10)).carga).toBe(8000);
  });

  it("TST-F6-197 la primera vez de un rango sale del peso del otro: más liviano con más repeticiones, más pesado con menos", () => {
    const abajo = sugerirCarga(ejercicio(), sesion(0, FUERZA, tres(80, 6, 2)), contexto(LIVIANO), dia(3));
    expect([abajo.regla, abajo.carga, abajo.repsMin, abajo.repsMax]).toEqual(["primera-vez", 6250, 10, 15]);
    expect(abajo.explicacion).toBe(
      "62,5 kg: primera vez de 10 a 15 repeticiones, sale de los 80 kg que hiciste de 3 a 6. Ajustala para terminar todas las series con RIR 3 o más.",
    );
    const arriba = sugerirCarga(ejercicio(), sesion(0, LIVIANO, tres(60, 15, 2)), contexto(FUERZA), dia(3));
    // De las repeticiones cuentan 15 como mucho: con más, la cuenta exagera.
    expect(arriba.carga).toBe(6750);
    // Nunca menos que la barra sola.
    expect(sugerirCarga(ejercicio(), sesion(0, FUERZA, tres(20, 5, 1)), contexto(LIVIANO), dia(3)).carga).toBe(2000);
    // Después de 4 semanas sin hacerlo arranca de la carga ya bajada un 20 % (62,5 kg).
    const pausa = sugerirCarga(ejercicio(), sesion(0, FUERZA, tres(80, 6, 2)), contexto(LIVIANO), dia(30));
    expect(pausa.carga).toBe(4750);
  });

  it("TST-F6-197 sin peso, la primera vez de un rango pide las repeticiones de ese día", () => {
    const e = ejercicio({ modo: "reps", paso: 0, cargaMinima: 0 });
    const s = sugerirCarga(e, sesion(0, LIVIANO, tres(0, 15, 2)), contexto({ repsMin: 6, repsMax: 10 }), dia(3));
    expect([s.carga, s.repsMin, s.repsMax]).toEqual([null, 6, 10]);
  });

  it("TST-F6-198 con zona sensible, modo prudente, dolor o en la semana de descarga, un rango nuevo no pasa del peso del otro", () => {
    const h = sesion(0, LIVIANO, tres(60, 15, 2));
    const conDolor = sesion(0, LIVIANO, tres(60, 15, 2, 4));
    const zona = ejercicio({ cargaAltaPara: ["hombro"] });
    const casos = [
      sugerirCarga(ejercicio(), h, contexto(FUERZA, { modoPrudente: true }), dia(3)),
      sugerirCarga(zona, h, contexto(FUERZA, { zonasDeclaradas: ["hombro"] }), dia(3)),
      sugerirCarga(ejercicio(), h, contexto(FUERZA, { enDescarga: true }), dia(3)),
      sugerirCarga(ejercicio(), conDolor, contexto(FUERZA), dia(3)),
      sugerirCarga(ejercicio(), h, contexto(FUERZA), dia(-1)),
    ];
    for (const s of casos) expect(s.carga).toBe(6000);
  });

  it("TST-F6-198 el dolor en un rango también frena la subida en el otro", () => {
    const h = juntar(sesion(0, FUERZA, tres(80, 6, 2)), sesion(3, LIVIANO, tres(60, 12, 2, 5)));
    const s = sugerirCarga(ejercicio(), h, contexto(FUERZA), dia(7));
    expect([s.regla, s.carga]).toEqual(["freno-dolor", 8000]);
  });

  it("TST-F6-199 si completaste un rango y en el otro ya hiciste un peso que alcanza para más, sube a ese", () => {
    const h = juntar(sesion(0, FUERZA, tres(40, 6, 5)), sesion(3, LIVIANO, tres(50, 15, 3)));
    const s = sugerirCarga(ejercicio(), h, contexto(FUERZA), dia(7));
    expect([s.regla, s.carga, s.repsMax]).toEqual(["salto-holgura", 5750, 6]);
    expect(s.explicacion).toBe("57,5 kg: +17,5 kg, porque de 10 a 15 repeticiones ya hiciste 50 kg.");
    // La segunda sesión de esa semana no lo vuelve a bajar.
    const sigue = juntar(h, sesion(7, FUERZA, tres(57.5, 5, 2)));
    expect(sugerirCarga(ejercicio(), sigue, contexto(FUERZA), dia(9)).carga).toBe(5750);
  });

  it("TST-F6-199 no sube por el otro rango si acá no llegaste al tope, si allá quedó a medias o si pasaron 14 días", () => {
    const corto = juntar(sesion(0, FUERZA, tres(40, 5, 2)), sesion(3, LIVIANO, tres(50, 15, 3)));
    expect(sugerirCarga(ejercicio(), corto, contexto(FUERZA), dia(7)).carga).toBe(4000);
    const alFallo = juntar(sesion(0, FUERZA, tres(40, 6, 2)), sesion(3, LIVIANO, tres(50, 15, 0)));
    expect(sugerirCarga(ejercicio(), alFallo, contexto(FUERZA), dia(7)).carga).toBe(4000);
    const viejo = juntar(sesion(0, LIVIANO, tres(50, 15, 3)), sesion(7, FUERZA, tres(40, 6, 2)));
    expect(sugerirCarga(ejercicio(), viejo, contexto(FUERZA), dia(14)).carga).toBe(4000);
    const prudente = juntar(sesion(0, FUERZA, tres(40, 6, 5)), sesion(3, LIVIANO, tres(50, 15, 3)));
    expect(sugerirCarga(ejercicio(), prudente, contexto(FUERZA, { modoPrudente: true }), dia(7)).carga).toBe(4000);
  });

  it("TST-F6-200 con un solo rango en la rutina, por segundos o como alternativa, nada cambia", () => {
    let semilla = 11;
    const azar = (n: number) => {
      semilla = (semilla * 1_103_515_245 + 12_345) % 2_147_483_648;
      return Math.floor((semilla / 2_147_483_648) * n);
    };
    for (let k = 0; k < 400; k++) {
      const h = juntar(
        ...Array.from({ length: 1 + azar(6) }, (_, i) =>
          sesion(
            i * (2 + azar(9)) + i,
            [FUERZA, LIVIANO, null][azar(3)] as Rango | null,
            Array.from({ length: 3 }, () => ({
              kg: 40 + azar(9) * 2.5,
              reps: 3 + azar(14),
              rir: azar(6),
              dolor: azar(12) === 0 ? 5 : 0,
            })),
          ),
        ),
      );
      const ahora = dia(70 + azar(10));
      const sin = (p: Partial<ContextoCarga>): ContextoCarga => {
        const { otrosRangos: _, ...resto } = contexto(FUERZA, p);
        return resto;
      };
      const uno = contexto(FUERZA, { otrosRangos: [FUERZA] });
      expect(sugerirCarga(ejercicio(), h, uno, ahora)).toEqual(sugerirCarga(ejercicio(), h, sin({}), ahora));
      const alternativa = { rutinaPropia: false };
      expect(sugerirCarga(ejercicio(), h, contexto(FUERZA, alternativa), ahora)).toEqual(
        sugerirCarga(ejercicio(), h, sin(alternativa), ahora),
      );
      const seg = ejercicio({ modo: "segundos", paso: 0, cargaMinima: 0 });
      expect(sugerirCarga(seg, h, contexto(FUERZA), ahora)).toEqual(sugerirCarga(seg, h, sin({}), ahora));
    }
  });

  it("TST-F6-200 una sesión con un rango que la rutina ya no tiene cuenta para los dos días", () => {
    const h = sesion(0, { repsMin: 6, repsMax: 10 }, tres(70, 10, 2));
    const p = { rutina: { ...FUERZA, creadaEn: dia(1) } };
    const s = sugerirCarga(ejercicio(), h, contexto(FUERZA, p), dia(3));
    expect([s.regla, s.carga, s.repsMax]).toEqual(["doble-progresion", 7250, 6]);
  });
});
