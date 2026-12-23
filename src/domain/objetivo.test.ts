// REQ-F4-39 · TST-F4-178 · TST-F4-179 · TST-F4-180 · TST-F4-181 · TST-F4-182 · TST-F4-183 · TASK-F4-36 · DES-F4-17
import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { rangoPropio } from "../catalogo/medida";
import { type IdTipo, PRINCIPALES_CON_BARRA, TIPOS } from "../catalogo/plantillas";
import { diasDeMovilidad, diasPropuestos } from "./dias";
import { AEROBICOS, objetivoParaArmar } from "./objetivo";
import { armarSemana, minutosDe, type PerfilPlan, tipoRecomendado } from "./plan";
import { EQUIPOS_EN_CASA } from "./puedeEntrenar";
import { aceptar, type RutinaActual, recomendaciones } from "./recomendaciones";

const enGimnasio = (experiencia: string) => ({ experiencia, lugar: "gimnasio", equipo: [] as string[] });

const perfil = (p: Partial<PerfilPlan> = {}): PerfilPlan => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 60,
  zonasSensibles: ["ninguna"],
  ...p,
});
const semana = (tipo: IdTipo, p: PerfilPlan, objetivo?: string) =>
  armarSemana(tipo, objetivo === undefined ? p : { ...p, objetivo }, []);
const filas = (s: ReturnType<typeof armarSemana>) => s.flatMap((d) => d.ejercicios);
const esCore = (id: string) => ejercicioPorId(id)?.patron === "core";
const esAerobico = (id: string) => AEROBICOS.includes(id);
/** Series de la semana que trabajan un músculo: sin el core ni el aeróbico. */
const deMusculo = (s: ReturnType<typeof armarSemana>) =>
  filas(s)
    .filter((e) => !esCore(e.ejercicioId) && !esAerobico(e.ejercicioId))
    .reduce((t, e) => t + e.series, 0);

const PERFILES = (["principiante", "intermedio", "avanzado"] as const).flatMap((experiencia) =>
  [30, 45, 60, 90].flatMap((minutosPorSesion) =>
    [
      { lugar: "gimnasio" as const, equipo: [] },
      { lugar: "casa" as const, equipo: ["mancuernas"] },
      { lugar: "casa" as const, equipo: ["bandas"] },
      { lugar: "casa" as const, equipo: [...EQUIPOS_EN_CASA] },
    ].map((donde) => perfil({ experiencia, minutosPorSesion, ...donde })),
  ),
);
const DIAS_POR_SEMANA = [1, 2, 3, 4, 5, 6];

describe("la rutina según el objetivo (REQ-F4-39, D156)", () => {
  it("TST-F4-178 fuerza, intermedio de gimnasio: los principales con barra van de 3 a 6 con 3 minutos de descanso; el resto, como en equilibrado", () => {
    for (const { id } of TIPOS) {
      const fuerza = filas(semana(id, perfil(), "fuerza"));
      const deBarra = fuerza.filter((e) => PRINCIPALES_CON_BARRA.has(e.ejercicioId) && e.repsMax === 6);
      expect(deBarra.length, id).toBeGreaterThan(0);
      for (const e of deBarra) expect(e).toMatchObject({ repsMin: 3, repsMax: 6, series: 4, descansoSeg: 180 });
      const otros = fuerza.filter((e) => !deBarra.includes(e));
      const base = new Set(filas(semana(id, perfil({ minutosPorSesion: 180 }))).map((e) => JSON.stringify(e)));
      for (const e of otros) expect(base.has(JSON.stringify(e)), `${id} ${e.ejercicioId}`).toBe(true);
    }
  });

  it("TST-F4-179 hipertrofia: más series de músculo que equilibrado cuando los minutos alcanzan y nunca menos, y 12 a 20 repeticiones en los accesorios", () => {
    for (const p of PERFILES) {
      for (const dias of DIAS_POR_SEMANA) {
        const tipo = tipoRecomendado(dias, enGimnasio("intermedio"));
        const hip = semana(tipo, p, "hipertrofia");
        const donde = `${p.lugar} ${p.equipo.join()} ${p.experiencia} ${dias} días ${p.minutosPorSesion} min`;
        const base = deMusculo(semana(tipo, p, "equilibrado"));
        // Con menos minutos, los obligatorios ya llenan la sesión; con barra y 1 día, también los 60 minutos, que cuentan
        // las series de aproximación (D159).
        const llena = p.lugar === "gimnasio" && p.experiencia !== "principiante" && dias === 1;
        const alcanzan = p.minutosPorSesion >= (llena ? 90 : 60) || (p.minutosPorSesion === 45 && dias >= 3);
        expect(deMusculo(hip), donde).toBeGreaterThanOrEqual(alcanzan ? base + 1 : base);
        for (const e of filas(hip)) {
          expect(e.series, donde).toBeLessThanOrEqual(4);
          if (esCore(e.ejercicioId) || rangoPropio(e.ejercicioId, ejercicioPorId(e.ejercicioId)?.paso === "segundos"))
            continue;
          expect([6, 12], donde).toContain(e.repsMin);
          expect(e.repsMax, donde).toBe(e.repsMin === 6 ? 10 : 20);
        }
      }
    }
  });

  it("TST-F4-180 perder grasa: en gimnasio desde 45 minutos, cada sesión cierra con 5 a 10 minutos de aeróbico; en casa es la de hipertrofia", () => {
    for (const p of PERFILES) {
      for (const dias of DIAS_POR_SEMANA) {
        const tipo = tipoRecomendado(dias, enGimnasio("intermedio"));
        const s = semana(tipo, p, "perder grasa");
        if (p.lugar === "casa" || p.minutosPorSesion < 45) {
          expect(filas(s).some((e) => esAerobico(e.ejercicioId))).toBe(false);
          expect(s).toEqual(semana(tipo, p, "hipertrofia"));
          continue;
        }
        for (const d of s) {
          expect(d.ejercicios.at(-1)).toMatchObject({
            ejercicioId: AEROBICOS[0],
            series: 1,
            repsMin: 300,
            repsMax: 600,
          });
          expect(d.ejercicios.filter((e) => esAerobico(e.ejercicioId))).toHaveLength(1);
        }
      }
    }
  });

  it("TST-F4-180 en gimnasio con 60 minutos, el aeróbico entra en los minutos elegidos", () => {
    for (const experiencia of ["principiante", "intermedio", "avanzado"])
      for (const { id } of TIPOS)
        for (const d of semana(id, perfil({ experiencia }), "perder grasa"))
          expect(minutosDe(d.duracionSeg), `${experiencia} ${id} ${d.dia}`).toBeLessThanOrEqual(60);
  });

  it("TST-F4-181 equilibrado, un perfil sin objetivo y uno que la app no conoce arman lo mismo; un principiante con fuerza también", () => {
    for (const p of PERFILES)
      for (const { id } of TIPOS) {
        const base = semana(id, p);
        expect(semana(id, p, "equilibrado")).toEqual(base);
        expect(semana(id, p, "toString")).toEqual(base);
        if (p.experiencia === "principiante") expect(semana(id, p, "fuerza")).toEqual(base);
      }
  });

  it("TST-F4-181 en modo prudente la fuerza se arma con las repeticiones de siempre y los demás objetivos no cambian", () => {
    expect(objetivoParaArmar("fuerza", true)).toBe("equilibrado");
    expect(objetivoParaArmar("fuerza", false)).toBe("fuerza");
    expect(objetivoParaArmar("hipertrofia", true)).toBe("hipertrofia");
  });

  it("TST-F4-182 movilidad y postura: ninguna sesión más larga ni con más series de músculo, con las series de siempre en los principales, y hasta 3 días de movilidad", () => {
    for (const p of PERFILES)
      for (const dias of DIAS_POR_SEMANA) {
        const tipo = tipoRecomendado(dias, enGimnasio("intermedio"));
        const base = semana(tipo, p);
        const mov = semana(tipo, p, "movilidad y postura");
        expect(deMusculo(mov)).toBeLessThanOrEqual(deMusculo(base));
        // En una sesión corta las dos pueden quedar iguales, con 2 series en todo (PAR-88).
        if (p.minutosPorSesion >= 45) expect(mov).not.toEqual(base);
        mov.forEach((d, i) => {
          expect(d.duracionSeg).toBeLessThanOrEqual(base[i]?.duracionSeg ?? 0);
        });
      }
    const entrena = diasPropuestos(3);
    expect(diasDeMovilidad(entrena)).toHaveLength(2);
    expect(diasDeMovilidad(entrena, 3)).toHaveLength(3);
    expect(diasDeMovilidad(diasPropuestos(6), 3)).toHaveLength(1);
    for (const d of diasDeMovilidad(entrena, 3)) expect(entrena).not.toContain(d);
  });
});

describe("cambiar el objetivo con una rutina ya armada (REQ-F4-39)", () => {
  const p3 = (objetivo: string) => ({ ...perfil(), diasPorSemana: 3, objetivo });
  const guardada = (objetivo?: string): RutinaActual => ({
    origen: "plantilla",
    tipo: "T3a",
    dias: semana("T3a", perfil(), objetivo).map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
    objetivo,
  });

  it("TST-F4-183 propone una sola vez volver a armarla; al aceptar queda la del objetivo nuevo y no propone nada más", () => {
    const antes = guardada();
    const foto = JSON.stringify(antes);
    const props = recomendaciones(p3("hipertrofia"), antes, [], []);
    expect(props.filter((x) => x.tipo !== "calentamiento")).toEqual([
      { id: "objetivo:T3a:hipertrofia", tipo: "cambiar-objetivo", rutina: "T3a", a: "hipertrofia" },
    ]);
    expect(JSON.stringify(antes)).toBe(foto);
    const propuesta = props[0];
    if (propuesta === undefined) throw new Error("falta la propuesta");
    const nueva = aceptar(antes, propuesta, p3("hipertrofia"), []);
    expect(nueva).toEqual({
      ...guardada("hipertrofia"),
      armadaCon: { minutos: 60, nivel: "intermedio", lugar: "gimnasio" },
    });
    expect(recomendaciones(p3("hipertrofia"), nueva, [], []).filter((x) => x.tipo !== "calentamiento")).toEqual([]);
  });

  it("TST-F4-183 con el mismo objetivo, o si armarla de nuevo no cambia nada, no propone; en una rutina propia tampoco", () => {
    const tipos = (p: ReturnType<typeof p3>, r: RutinaActual) => recomendaciones(p, r, [], []).map((x) => x.tipo);
    expect(tipos(p3("equilibrado"), guardada())).not.toContain("cambiar-objetivo");
    expect(tipos(p3("fuerza"), guardada("fuerza"))).not.toContain("cambiar-objetivo");
    const principiante = { ...p3("fuerza"), experiencia: "principiante" };
    const suya: RutinaActual = {
      ...guardada(),
      dias: semana("T3a", principiante, "equilibrado").map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
    };
    expect(tipos(principiante, suya)).not.toContain("cambiar-objetivo");
    expect(tipos(p3("hipertrofia"), { ...guardada(), origen: "propia", tipo: null })).not.toContain("cambiar-objetivo");
  });

  it("TST-F4-183 la variante que la persona ya había aceptado sigue en la rutina nueva", () => {
    const casa = { ...perfil({ lugar: "casa", equipo: ["bandas"] }), diasPorSemana: 3, objetivo: "hipertrofia" };
    const base: RutinaActual = {
      origen: "plantilla",
      tipo: "T3a",
      dias: semana("T3a", casa, "equilibrado").map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
    };
    // De flexiones con los pies en una silla a flexiones.
    const cambio = { de: "EJ-262", a: "EJ-029" };
    expect(base.dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId))).toContain(cambio.de);
    const conVariante: RutinaActual = {
      ...base,
      dias: base.dias.map((d) => ({
        ...d,
        ejercicios: d.ejercicios.map((e) => (e.ejercicioId === cambio.de ? { ...e, ejercicioId: cambio.a } : e)),
      })),
    };
    const propuesta = recomendaciones(casa, conVariante, [], []).find((x) => x.tipo === "cambiar-objetivo");
    if (propuesta === undefined) throw new Error("falta la propuesta");
    const ids = aceptar(conVariante, propuesta, casa, []).dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId));
    expect(ids).toContain(cambio.a);
    expect(ids).not.toContain(cambio.de);
  });
});
