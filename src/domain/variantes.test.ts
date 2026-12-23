// REQ-F2-03 · REQ-F6-02 · REQ-F4-08 · TST-F2-098 · TST-F4-169 · TST-F6-185 · TST-F6-186 · TASK-F2-32 · DES-F2-11
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import { sonVariantes, VARIANTES } from "../catalogo/variantes";
import { armarSemana, proponible } from "./plan";
import { sugerirCarga } from "./progresion/sugerirCarga";
import { NIVELES, SIN_BANCO, SIN_EQUIPO } from "./puedeEntrenar";
import { aceptar, type RutinaActual, recomendaciones, type VarianteDeRutina } from "./recomendaciones";
import { diaLogico } from "./tiempo";
import type { ContextoCarga, EjercicioCarga, Serie, Sesion } from "./tipos";
import { varianteDe } from "./variantes";

const perfil = (parcial: Partial<Parameters<typeof varianteDe>[2]> = {}) => ({
  lugar: "casa",
  equipo: ["barra de dominadas"],
  experiencia: "intermedio",
  zonasSensibles: ["ninguna"],
  ...parcial,
});

describe("la variante siguiente (REQ-F2-03, D156)", () => {
  it("TST-F2-098 la tabla nombra ejercicios que existen, del mismo patrón, sin repetirse ni contradecirse", () => {
    for (const [id, v] of Object.entries(VARIANTES)) {
      const patron = ejercicioPorId(id)?.patron;
      expect(patron, id).toBeDefined();
      const [facil, dificil] = [v.masFacil ?? [], v.masDificil ?? []];
      expect(new Set([id, ...facil, ...dificil]).size, id).toBe(1 + facil.length + dificil.length);
      for (const otro of [...facil, ...dificil]) expect(ejercicioPorId(otro)?.patron, `${id} ${otro}`).toBe(patron);
      // Nunca uno es a la vez más difícil que el otro en los dos sentidos.
      for (const otro of dificil) expect(VARIANTES[otro]?.masDificil ?? [], `${id} ${otro}`).not.toContain(id);
      for (const otro of facil) expect(VARIANTES[otro]?.masFacil ?? [], `${id} ${otro}`).not.toContain(id);
    }
  });

  it("TST-F2-098 las dominadas bajan a lo que la persona puede hacer: con banda si la tiene, negativas con la barra sola", () => {
    expect(
      varianteDe("EJ-044", "masFacil", perfil({ equipo: ["barra de dominadas", "bandas"] }), [])?.ejercicioId,
    ).toBe("EJ-046");
    expect(varianteDe("EJ-044", "masFacil", perfil(), [])?.ejercicioId).toBe("EJ-166");
    expect(varianteDe("EJ-166", "masDificil", perfil(), [])?.ejercicioId).toBe("EJ-044");
    // Un principiante no recibe un ejercicio de nivel intermedio, y lo que ya está en el día no se repite.
    expect(varianteDe("EJ-166", "masDificil", perfil({ experiencia: "principiante" }), [])).toBeNull();
    expect(varianteDe("EJ-044", "masFacil", perfil(), [], ["EJ-166"])).toBeNull();
  });

  it("TST-F2-098 nunca nombra uno que la app no propondría: equipo, nivel, zona declarada o bloqueo por dolor", () => {
    const perfiles = NIVELES.flatMap((experiencia) =>
      [
        ["mancuernas", SIN_BANCO],
        ["bandas"],
        ["barra de dominadas"],
        ["mancuernas", "bandas", "barra de dominadas"],
      ].flatMap((equipo) =>
        [["ninguna"], ["hombro"], ["lumbar", "rodilla"], ["muñeca"]].flatMap((zonasSensibles) => [
          perfil({ experiencia, equipo, zonasSensibles }),
          perfil({ experiencia, equipo: [], lugar: "gimnasio", zonasSensibles }),
        ]),
      ),
    );
    for (const p of perfiles)
      for (const id of Object.keys(VARIANTES))
        for (const sentido of ["masFacil", "masDificil"] as const) {
          const v = varianteDe(id, sentido, p, ["EJ-029"]);
          const ficha = BIBLIOTECA.find((e) => e.id === v?.ejercicioId);
          if (v !== null)
            expect(ficha !== undefined && proponible(ficha, p, ["EJ-029"]), `${id} ${v.nombre}`).toBe(true);
        }
  });
});

const AHORA = new Date(2026, 11, 14, 18, 0).getTime();
const DIA = 86_400_000;
const ejercicio: EjercicioCarga = {
  id: "EJ-044",
  patron: "tirón",
  modo: "reps",
  paso: 0,
  cargaMinima: 0,
  cargaAltaPara: [],
  estandar: null,
};
const contexto = (parcial: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { "EJ-044": "tirón" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 80,
  marca1RM: null,
  rutina: { repsMin: 6, repsMax: 10, creadaEn: 0 },
  variantes: {
    masFacil: { ejercicioId: "EJ-166", nombre: "Dominadas negativas (bajada lenta)" },
    masDificil: { ejercicioId: "EJ-045", nombre: "Dominadas con lastre" },
  },
  ...parcial,
});
function historial(sesionesReps: number[][], rir: number, max = 10) {
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  sesionesReps.forEach((reps, k) => {
    const inicio = AHORA - (sesionesReps.length - k) * 3 * DIA;
    sesiones.push({
      id: `s${k}`,
      tipo: "fuerza",
      diaLogico: diaLogico(inicio),
      inicio,
      fin: inicio + 3_600_000,
      creadaEn: inicio,
      estado: "completa",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-044", series: reps.length, repsMin: 6, repsMax: max }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    series.push(
      ...reps.map((n, i) => ({
        id: `s${k}:0:EJ-044:${i + 1}`,
        sesionId: `s${k}`,
        ejercicioId: "EJ-044",
        diaLogico: diaLogico(inicio),
        carga: 0,
        cargaIngresada: 0,
        unidad: "kg" as const,
        reps: n,
        segundos: null,
        rir,
        calentamiento: false,
        dolor: 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: inicio + (i + 1) * 60_000,
      })),
    );
  });
  return { sesiones, series };
}

describe("la app nombra la variante (REQ-F6-02, D156)", () => {
  it("TST-F6-185 dos sesiones de 3, 2, 2 y 1 dominadas: propone las negativas por su nombre y no habla de un porcentaje", () => {
    const s = sugerirCarga(
      ejercicio,
      historial(
        [
          [3, 2, 2, 1],
          [3, 2, 2, 1],
        ],
        0,
      ),
      contexto(),
      AHORA,
    );
    expect(s.regla).toBe("bajada-mala-sesion");
    expect(s.variante).toEqual({ patron: "tirón", criterio: "mas-facil", ejercicioId: "EJ-166" });
    expect(s.explicacion).toBe(
      'el tope del rango baja de 10 a 9 reps porque las 2 últimas sesiones (sin contar las de descarga) no llegaron al mínimo del rango (6 reps). Probá "Dominadas negativas (bajada lenta)", que es más fácil.',
    );
  });

  it("TST-F6-185 con una sola sesión floja, o con dos que llegaron al mínimo al fallo, no propone una más fácil", () => {
    expect(sugerirCarga(ejercicio, historial([[3, 2, 2, 1]], 0), contexto(), AHORA).variante).toBeUndefined();
    const alFallo = sugerirCarga(
      ejercicio,
      historial(
        [
          [8, 7, 6, 6],
          [8, 7, 6, 6],
        ],
        0,
      ),
      contexto(),
      AHORA,
    );
    expect(alFallo.regla).toBe("misma-carga");
    expect(alFallo.variante).toBeUndefined();
    expect(alFallo.explicacion).not.toContain("Probá");
  });

  it("TST-F6-185 sin una más fácil que pueda hacer, no nombra ninguna", () => {
    const sin = contexto({ variantes: { masFacil: null, masDificil: null } });
    const s = sugerirCarga(
      ejercicio,
      historial(
        [
          [3, 2, 2, 1],
          [3, 2, 2, 1],
        ],
        0,
      ),
      sin,
      AHORA,
    );
    expect(s.variante).toBeUndefined();
    expect(s.explicacion).not.toContain("Probá");
  });

  it("TST-F6-186 al llegar a 15 repeticiones nombra la más difícil; sin ninguna, queda el texto de siempre", () => {
    const h = historial([[15, 15, 15]], 3, 15);
    const s = sugerirCarga(ejercicio, h, contexto(), AHORA);
    expect(s.variante).toEqual({ patron: "tirón", criterio: "mas-dificil", ejercicioId: "EJ-045" });
    expect(s.explicacion).toContain('Ya estás en 15 reps: probá "Dominadas con lastre".');
    const sin = sugerirCarga(ejercicio, h, contexto({ variantes: { masFacil: null, masDificil: null } }), AHORA);
    expect(sin.variante).toEqual({ patron: "tirón", criterio: "mas-dificil" });
    expect(sin.explicacion).toContain("probá una variante del mismo patrón.");
  });
});

describe("el plan ofrece el cambio (REQ-F4-08, D156)", () => {
  const p = { ...perfil(), minutosPorSesion: 60, diasPorSemana: 1 };
  const fila = { series: 4, repsMin: 6, repsMax: 10, descansoSeg: 90 };
  const rutina: RutinaActual = {
    origen: "propia",
    tipo: null,
    dias: [
      {
        nombre: "Tirón",
        ejercicios: ["EJ-065", "EJ-044", "EJ-029", "EJ-004", "EJ-020", "EJ-058"].map((ejercicioId) => ({
          ejercicioId,
          ...fila,
        })),
      },
    ],
  };
  const facil: VarianteDeRutina = { dia: 0, posicion: 1, de: "EJ-044", a: "EJ-166", motivo: "mas-facil" };

  it("TST-F4-169 una propuesta por puesto, que no cambia nada hasta aceptarla; aceptada, entra la variante con sus series", () => {
    const [propuesta, ...otras] = recomendaciones(p, rutina, [], [], [], [facil]);
    expect(otras).toEqual([]);
    expect(propuesta).toMatchObject({ tipo: "cambiar-ejercicio", de: "EJ-044", a: "EJ-166", motivo: "mas-facil" });
    if (propuesta === undefined) throw new Error("falta la propuesta");
    const nueva = aceptar(rutina, propuesta, p, []);
    expect(nueva.dias[0]?.ejercicios[1]).toEqual({ ejercicioId: "EJ-166", ...fila });
    expect(rutina.dias[0]?.ejercicios[1]?.ejercicioId).toBe("EJ-044");
  });

  it("TST-F4-169 rechazada no vuelve, y si la rutina ya no tiene ese ejercicio ahí no propone nada", () => {
    const [propuesta] = recomendaciones(p, rutina, [], [], [], [facil]);
    const rechazo = { tipo: "recomendacion-rechazada", ejercicioId: propuesta?.id ?? "", zona: null, fecha: 1 };
    expect(recomendaciones(p, rutina, [], [], [rechazo], [facil])).toEqual([]);
    expect(recomendaciones(p, rutina, [], [], [], [{ ...facil, posicion: 0 }])).toEqual([]);
  });

  it("TST-F4-169 en una rutina armada por la app, la variante aceptada no se propone volver a cambiar", () => {
    const dias = armarSemana("T1", p, []).map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios }));
    const armada: RutinaActual = { origen: "plantilla", tipo: "T1", dias };
    const posicion = dias[0]?.ejercicios.findIndex((e) => e.ejercicioId === "EJ-044") ?? -1;
    expect(posicion).toBeGreaterThanOrEqual(0);
    const [cambio] = recomendaciones(p, armada, [], [], [], [{ ...facil, posicion }]);
    if (cambio === undefined) throw new Error("falta la propuesta");
    const conFacil = aceptar(armada, cambio, p, []);
    expect(conFacil.dias[0]?.ejercicios[posicion]?.ejercicioId).toBe("EJ-166");
    expect(recomendaciones(p, conFacil, [], [])).toEqual([]);
    expect(sonVariantes("EJ-044", "EJ-166")).toBe(true);
    expect(sonVariantes("EJ-044", "EJ-029")).toBe(false);
  });

  it("TST-F4-169 de una plancha a un ejercicio por repeticiones, el rango pasa a repeticiones", () => {
    const [cambio] = recomendaciones(
      p,
      rutina,
      [],
      [],
      [],
      [{ dia: 0, posicion: 5, de: "EJ-058", a: "EJ-254", motivo: "mas-dificil" }],
    );
    if (cambio === undefined) throw new Error("falta la propuesta");
    const conPlancha = {
      ...rutina,
      dias: rutina.dias.map((d) => ({
        ...d,
        ejercicios: d.ejercicios.map((e) => (e.ejercicioId === "EJ-058" ? { ...e, repsMin: 20, repsMax: 45 } : e)),
      })),
    };
    expect(aceptar(conPlancha, cambio, p, []).dias[0]?.ejercicios[5]).toMatchObject({
      ejercicioId: "EJ-254",
      repsMin: 8,
      repsMax: 12,
    });
  });
});

describe("los ejercicios de Sin equipo (REQ-F2-03, D164)", () => {
  it("TST-F2-101 los 8 van por repeticiones, sin equipo, y las variantes de quien no tiene equipo se pueden hacer todas", () => {
    const sin = perfil({ equipo: [SIN_EQUIPO, SIN_BANCO] });
    for (let n = 258; n <= 265; n++) {
      const e = ejercicioPorId(`EJ-${n}`);
      expect(e, `EJ-${n}`).toMatchObject({ equipo: "peso corporal", lugar: "gimnasio y casa", paso: "reps" });
    }
    const siguiente = (id: string, sentido: "masFacil" | "masDificil") => varianteDe(id, sentido, sin, [])?.ejercicioId;
    expect(siguiente("EJ-261", "masDificil")).toBe("EJ-258");
    expect(siguiente("EJ-258", "masDificil")).toBe("EJ-259");
    expect(siguiente("EJ-029", "masDificil")).toBe("EJ-262");
    expect(siguiente("EJ-008", "masDificil")).toBe("EJ-263");
    expect(siguiente("EJ-263", "masDificil")).toBe("EJ-264");
    expect(siguiente("EJ-021", "masDificil")).toBe("EJ-265");
    expect(siguiente("EJ-264", "masFacil")).toBe("EJ-008");
    // Con mancuernas, el paso siguiente es con peso medido y no con la mochila.
    expect(varianteDe("EJ-261", "masDificil", perfil({ equipo: ["mancuernas"] }), [])?.ejercicioId).toBe("EJ-041");
  });
});
