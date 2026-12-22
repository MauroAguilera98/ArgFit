// REQ-F2-20 · REQ-F4-01 · REQ-F4-27 · REQ-F6-02 · TST-F2-091 · TST-F2-092 · TST-F4-158 · TST-F4-163 · TST-F6-179 · TASK-D3-28
// D154: cada ejercicio arranca y progresa en su unidad (repeticiones, segundos, minutos o pasos), y el azar mezcla solo lo
// que vale como primera opción de cada lugar del día.
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { EN_MINUTOS, EN_PASOS, rangoComoTexto } from "../catalogo/medida";
import { CLASES, HUECOS, type IdHueco, rangoEnHueco, TIPOS } from "../catalogo/plantillas";
import { disponible } from "./disponible";
import { armarSemana } from "./plan";
import { sugerirCarga } from "./progresion/sugerirCarga";
import { rutinaAlAzar } from "./rutinaAlAzar";
import { ejercicioNuevo, modoDe, validarEjercicioDeRutina } from "./rutinaPropia";
import { ENCABEZADO_V1, leerRutinaTexto } from "./rutinaTexto";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion, VersionRutina } from "./tipos";
import { fotoEnSegundos, UNIDADES_CATALOGO, versionEnUnidadesVigentes } from "./unidadesCatalogo";

const AHORA = new Date(2026, 11, 22, 10).getTime();
const DIA = 86_400_000;
const IDS_HUECOS = Object.keys(HUECOS) as IdHueco[];

describe("cada ejercicio en su unidad (REQ-F2-20, D154)", () => {
  it("TST-F2-091 al sumarlos, la bici arranca en 1 × 5 a 10 min, el paseo en 20 a 40 pasos, la plancha en 20 a 45 s y el resto en 8 a 12", () => {
    for (const id of EN_MINUTOS) {
      expect(modoDe(id), id).toBe("segundos");
      expect(ejercicioNuevo(id), id).toMatchObject({ series: 1, repsMin: 300, repsMax: 600 });
      expect(rangoComoTexto(id, 1, ejercicioNuevo(id))).toBe("1 × 5 a 10 min");
    }
    for (const id of EN_PASOS) {
      expect(modoDe(id), id).not.toBe("segundos");
      expect(ejercicioNuevo(id), id).toMatchObject({ series: 3, repsMin: 20, repsMax: 40 });
      expect(rangoComoTexto(id, 3, ejercicioNuevo(id))).toBe("3 × 20 a 40 pasos");
    }
    expect(ejercicioNuevo("EJ-058")).toMatchObject({ series: 3, repsMin: 20, repsMax: 45 });
    expect(ejercicioNuevo("EJ-001")).toMatchObject({ series: 3, repsMin: 8, repsMax: 12 });
    // Todo lo que la app suma sola se puede guardar.
    for (const e of BIBLIOTECA)
      expect(validarEjercicioDeRutina(ejercicioNuevo(e.id), modoDe(e.id)), e.id).toEqual({ ok: true });
  });

  const vieja = (ejercicios: [string, number, number, number][], unidadesCatalogo?: number): VersionRutina => ({
    id: "v",
    rutinaId: "r",
    creadaEn: AHORA - 30 * DIA,
    ...(unidadesCatalogo === undefined ? {} : { unidadesCatalogo }),
    dias: [
      {
        nombre: "A",
        ejercicios: ejercicios.map(([ejercicioId, series, repsMin, repsMax]) => ({
          ejercicioId,
          series,
          repsMin,
          repsMax,
          descansoSeg: 60,
        })),
      },
    ],
  });
  const leidos = (v: VersionRutina) =>
    versionEnUnidadesVigentes(v).dias[0]?.ejercicios.map((e) => [e.ejercicioId, e.series, e.repsMin, e.repsMax]);

  it("TST-F2-092 una rutina guardada antes se lee con el rango de cada unidad, y lo que la persona eligió queda igual", () => {
    expect(
      leidos(
        vieja(
          [
            ["EJ-063", 3, 8, 12],
            ["EJ-078", 3, 8, 12],
            ["EJ-060", 3, 20, 45],
            ["EJ-058", 3, 8, 12],
            // Elegidos por la persona: no son el valor por defecto de otra unidad.
            ["EJ-167", 3, 30, 50],
            ["EJ-061", 3, 12, 20],
            ["EJ-059", 2, 25, 40],
            ["EJ-001", 4, 6, 10],
          ],
          2,
        ),
      ),
    ).toEqual([
      ["EJ-063", 1, 300, 600],
      ["EJ-078", 3, 20, 40],
      ["EJ-060", 3, 10, 15],
      ["EJ-058", 3, 20, 45],
      ["EJ-167", 3, 30, 50],
      ["EJ-061", 3, 12, 20],
      ["EJ-059", 2, 25, 40],
      ["EJ-001", 4, 6, 10],
    ]);
    // Ya guardada en las unidades de hoy: ni se toca.
    const nueva = vieja([["EJ-058", 3, 8, 12]], UNIDADES_CATALOGO);
    expect(versionEnUnidadesVigentes(nueva)).toBe(nueva);
  });

  it("TST-F2-092 la foto de una sesión de antes con la bici en repeticiones no cuenta como segundos, y la de la plancha con marca sí", () => {
    const s = fotoEnSegundos({
      unidadesCatalogo: 2,
      fotoPlan: [
        { ejercicioId: "EJ-063", series: 3, repsMin: 8, repsMax: 12 },
        { ejercicioId: "EJ-058", series: 3, repsMin: 25, repsMax: 40 },
      ],
    });
    expect(s.fotoPlan.map((f) => [f.repsMin, f.repsMax])).toEqual([
      [300, 600],
      [25, 40],
    ]);
  });

  it("TST-F2-092 un texto de rutina de antes, con la bici sin ' s', la lee en una serie de 300 a 600 s", () => {
    const r = leerRutinaTexto(`${ENCABEZADO_V1}\nMía\nDía 1 · Cardio\n- Bici · 3 × 8-12 · 60 s [EJ-063]\n`);
    if (!r.ok) throw new Error(r.motivo);
    expect(r.rutina.dias[0]?.ejercicios[0]).toMatchObject({ codigo: "EJ-063", series: 1, repsMin: 300, repsMax: 600 });
  });
});

describe("plantillas y azar (REQ-F4-01, REQ-F4-27, D154)", () => {
  const perfil = {
    lugar: "gimnasio" as const,
    equipo: [],
    experiencia: "intermedio" as const,
    minutosPorSesion: 120,
    zonasSensibles: ["ninguna"],
    diasPorSemana: 4,
  };

  it("TST-F4-163 en las plantillas, el core por repeticiones va de 10 a 15 y solo lo que se sostiene va de 20 a 45", () => {
    for (const t of TIPOS)
      for (const d of armarSemana(t.id, perfil, []))
        for (const e of d.ejercicios) {
          if (modoDe(e.ejercicioId) === "segundos") expect([e.repsMin, e.repsMax], e.ejercicioId).toEqual([20, 45]);
          else expect(e.repsMax, e.ejercicioId).toBeLessThanOrEqual(CLASES.A.repsMax);
        }
    expect(rangoEnHueco("EJ-058", "C", true)).toEqual({ repsMin: 20, repsMax: 45 });
    expect(rangoEnHueco("EJ-060", "C", false)).toEqual({ repsMin: 10, repsMax: 15 });
  });

  it("TST-F4-163 en casa con mancuernas y banda hay hombro lateral, tríceps y pantorrillas", () => {
    const casa = { lugar: "casa" as const, equipo: ["mancuernas", "bandas"] };
    for (const h of ["EMP_V", "HOM_LAT", "TRI", "GEM"] as const)
      expect(
        HUECOS[h].candidatos.some((id) => {
          const e = BIBLIOTECA.find((x) => x.id === id);
          return e !== undefined && disponible(e, casa);
        }),
        h,
      ).toBe(true);
  });

  it("TST-F4-158 el azar elige siempre un ejercicio de los buenos si la persona puede hacer alguno, y varía", () => {
    for (const h of IDS_HUECOS) for (const id of HUECOS[h].buenos) expect(HUECOS[h].candidatos, h).toContain(id);
    const buenos = new Set(IDS_HUECOS.flatMap((h) => [...HUECOS[h].buenos]));
    const distintos = new Set<string>();
    let semilla = 7;
    const azar = () => {
      semilla = (semilla * 16_807) % 2_147_483_647;
      return semilla / 2_147_483_647;
    };
    for (let i = 0; i < 60; i++)
      for (const d of rutinaAlAzar(perfil, [], azar).dias)
        for (const e of d.ejercicios) {
          distintos.add(e.ejercicioId);
          expect(buenos.has(e.ejercicioId), e.ejercicioId).toBe(true);
        }
    // Último recurso de su lugar del día: con el gimnasio entero nunca salen.
    for (const id of ["EJ-005", "EJ-020", "EJ-029", "EJ-031", "EJ-038"]) expect(distintos.has(id), id).toBe(false);
    expect(distintos.size).toBeGreaterThan(20);
  });
});

describe("progresión por minutos y en pasos (REQ-F6-02, D154)", () => {
  const contexto = (id: string, patron: EjercicioCarga["patron"], repsMin: number, repsMax: number): ContextoCarga => ({
    zonasDeclaradas: [],
    modoPrudente: false,
    patrones: { [id]: patron },
    desbloqueos: [],
    experiencia: "intermedio",
    sexo: "hombre",
    pesoCorporal: 75,
    marca1RM: null,
    rutina: { repsMin, repsMax, creadaEn: AHORA - 60 * DIA },
  });
  const historial = (
    id: string,
    r: { series: number; min: number; max: number; reps: number | null; segundos: number | null; carga: number },
  ) => {
    const sesiones: Sesion[] = [];
    const series: Serie[] = [];
    for (const dias of [10, 7, 3]) {
      const inicio = AHORA - dias * DIA;
      const diaLogico = `2026-12-${String(22 - dias).padStart(2, "0")}`;
      const sid = `s${dias}`;
      sesiones.push({
        id: sid,
        tipo: "fuerza",
        diaLogico,
        inicio,
        fin: inicio + 3_600_000,
        creadaEn: inicio,
        estado: "completa",
        versionRutinaId: "v",
        diaDeRutina: 0,
        fotoPlan: [{ ejercicioId: id, series: r.series, repsMin: r.min, repsMax: r.max }],
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
        unidadesCatalogo: UNIDADES_CATALOGO,
      });
      for (let n = 1; n <= r.series; n++)
        series.push({
          id: `${sid}:0:${id}:${n}`,
          sesionId: sid,
          ejercicioId: id,
          diaLogico,
          carga: r.carga,
          cargaIngresada: r.carga / 100,
          unidad: "kg",
          reps: r.reps,
          segundos: r.segundos,
          rir: r.reps === null ? null : 3,
          calentamiento: false,
          dolor: 0,
          punzante: false,
          zonaDolor: null,
          confirmadaEn: inicio + n * 60_000,
        });
    }
    return { sesiones, series };
  };

  it("TST-F6-179 la bici con 10 minutos cumplidos sigue en 5 a 10 y propone resistencia o velocidad, no más tiempo ni otro ejercicio", () => {
    const bici: EjercicioCarga = {
      id: "EJ-063",
      patron: "acondicionamiento",
      modo: "segundos",
      paso: 0,
      cargaMinima: 0,
      cargaAltaPara: [],
      estandar: null,
    };
    const s = sugerirCarga(
      bici,
      historial("EJ-063", { series: 1, min: 300, max: 600, reps: null, segundos: 600, carga: 0 }),
      contexto("EJ-063", "acondicionamiento", 300, 600),
      AHORA,
    );
    expect(s.regla).toBe("misma-carga");
    expect(s.segMax).toBe(600);
    expect(s.explicacion).toMatch(/resistencia o la velocidad/);
  });

  it("TST-F6-179 un paseo de granjero con 40 pasos cumplidos sube la carga y vuelve a 20 a 40 pasos", () => {
    const paseo: EjercicioCarga = {
      id: "EJ-078",
      patron: "core",
      modo: "kg",
      paso: 200,
      cargaMinima: 200,
      cargaAltaPara: [],
      estandar: null,
    };
    const s = sugerirCarga(
      paseo,
      historial("EJ-078", { series: 3, min: 20, max: 40, reps: 40, segundos: null, carga: 2000 }),
      contexto("EJ-078", "core", 20, 40),
      AHORA,
    );
    expect(s.carga).toBeGreaterThan(2000);
    expect([s.repsMin, s.repsMax]).toEqual([20, 40]);
  });
});
