// REQ-F4-08 · TST-F4-188 · TST-F4-189 · TST-F4-190 · TASK-F4-39 · DES-F4-06
import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import type { IdTipo } from "../catalogo/plantillas";
import { armarSemana, proponible } from "./plan";
import { armadaConDe } from "./puedeEntrenar";
import {
  aceptar,
  CONFIRMACION_RECHAZADA,
  type PerfilRecomendaciones,
  type Propuesta,
  type RutinaActual,
  recomendaciones,
} from "./recomendaciones";

const perfil = (p: Partial<PerfilRecomendaciones> = {}): PerfilRecomendaciones => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 60,
  zonasSensibles: ["ninguna"],
  diasPorSemana: 3,
  objetivo: "equilibrado",
  ...p,
});
const armada = (tipo: IdTipo, p: PerfilRecomendaciones): RutinaActual => ({
  origen: "plantilla",
  tipo,
  dias: armarSemana(tipo, p, []).map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
  objetivo: p.objetivo,
  armadaCon: armadaConDe(p),
});
const proponer = (p: PerfilRecomendaciones, r: RutinaActual, rechazada?: Propuesta) =>
  recomendaciones(
    p,
    r,
    [],
    [],
    rechazada === undefined ? [] : [{ tipo: CONFIRMACION_RECHAZADA, ejercicioId: rechazada.id, zona: null, fecha: 1 }],
  );
const unica = (props: Propuesta[]): Extract<Propuesta, { tipo: "rearmar" }> => {
  const p = props[0];
  if (props.length !== 1 || p?.tipo !== "rearmar") throw new Error(JSON.stringify(props));
  return p;
};

describe("volver a armar la rutina cuando cambia el perfil (REQ-F4-08, D161)", () => {
  it("TST-F4-188 de 60 a 30 minutos propone una sola vez armarla de nuevo; al aceptar queda la de 30 y no propone nada más", () => {
    const antes = armada("T3a", perfil());
    const corto = perfil({ minutosPorSesion: 30 });
    const p = unica(proponer(corto, antes));
    expect(p).toMatchObject({ rutina: "T3a", motivos: ["minutos"], minutos: 30 });
    const nueva = aceptar(antes, p, corto, []);
    expect(nueva).toEqual(armada("T3a", corto));
    expect(proponer(corto, nueva)).toEqual([]);
  });

  it("TST-F4-188 al cambiar de nivel también, y varios cambios juntos son una sola propuesta", () => {
    const antes = armada("T3a", perfil({ experiencia: "principiante" }));
    expect(unica(proponer(perfil(), antes)).motivos).toEqual(["nivel"]);
    const varios = perfil({ minutosPorSesion: 30, objetivo: "hipertrofia" });
    const p = unica(proponer(varios, antes));
    expect(p.motivos).toEqual(["objetivo", "minutos", "nivel"]);
    expect(aceptar(antes, p, varios, [])).toEqual(armada("T3a", varios));
  });

  it("TST-F4-188 push, pull y piernas de 3 días de un intermedio que pasa a principiante vuelve a armarse en cuerpo completo", () => {
    const nuevo = perfil({ experiencia: "principiante" });
    const antes = armada("T3b", perfil());
    const p = unica(proponer(nuevo, antes));
    expect(p.rutina).toBe("T3a");
    expect(aceptar(antes, p, nuevo, [])).toEqual(armada("T3a", nuevo));
  });

  it("TST-F4-189 sin saber con qué se armó, sin cambios, en una rutina propia o si la rechaza, no propone nada", () => {
    const corto = perfil({ minutosPorSesion: 30 });
    const antes = armada("T3a", perfil());
    const hayRearmar = (props: Propuesta[]) => props.some((x) => x.tipo === "rearmar");
    expect(proponer(perfil(), antes)).toEqual([]);
    expect(hayRearmar(proponer(corto, { ...antes, armadaCon: undefined }))).toBe(false);
    expect(hayRearmar(proponer(corto, { ...antes, origen: "propia", tipo: null }))).toBe(false);
    const p = unica(proponer(corto, antes));
    expect(proponer(corto, antes, p)).toEqual([]);
    // Otro cambio después de rechazarla es otra propuesta.
    const mediano = perfil({ minutosPorSesion: 45 });
    expect(unica(proponer(mediano, antes, p)).minutos).toBe(45);
  });

  it("TST-F4-196 pasar a Sin equipo, y de Sin equipo a tener algo, propone armarla de nuevo; con torso y piernas pasa a cuerpo completo", () => {
    const con = perfil({ lugar: "casa", equipo: ["mancuernas"], diasPorSemana: 4 });
    const sin = perfil({ lugar: "casa", equipo: ["sin equipo", "sin banco"], diasPorSemana: 4 });
    const antes = armada("T4a", con);
    const p = unica(proponer(sin, antes));
    expect(p).toMatchObject({ motivos: ["lugar"], rutina: "T4b" });
    const nueva = aceptar(antes, p, sin, []);
    expect(nueva).toEqual(armada("T4b", sin));
    expect(proponer(sin, nueva)).toEqual([]);
    expect(unica(proponer(con, nueva)).motivos).toEqual(["lugar"]);
  });

  it("TST-F4-190 del gimnasio a casa con mancuernas propone armarla de nuevo en lugar de cambiar cada ejercicio, y al aceptar se puede hacer entera", () => {
    for (const experiencia of ["principiante", "intermedio"] as const) {
      for (const [tipo, diasPorSemana] of [
        ["T3a", 3],
        ["T4a", 4],
      ] as const) {
        for (const equipo of [["mancuernas"], ["bandas"], ["barra de dominadas"]]) {
          const casa = perfil({ lugar: "casa", equipo, experiencia, diasPorSemana });
          const antes = armada(tipo, perfil({ experiencia, diasPorSemana }));
          const p = unica(proponer(casa, antes));
          expect(p.motivos).toEqual(["lugar"]);
          const nueva = aceptar(antes, p, casa, []);
          expect(proponer(casa, nueva)).toEqual([]);
          for (const e of nueva.dias.flatMap((d) => d.ejercicios)) {
            const ficha = ejercicioPorId(e.ejercicioId);
            expect(ficha !== undefined && proponible(ficha, casa, []), e.ejercicioId).toBe(true);
          }
        }
      }
    }
  });

  it("TST-F4-190 de casa al gimnasio también es una sola propuesta, y al aceptar queda la del gimnasio", () => {
    const antes = armada("T3a", perfil({ lugar: "casa", equipo: ["mancuernas"] }));
    const p = unica(proponer(perfil(), antes));
    expect(p.motivos).toEqual(["lugar"]);
    expect(aceptar(antes, p, perfil(), [])).toEqual(armada("T3a", perfil()));
  });

  it("TST-F4-190 si la rechaza, los ejercicios que ya no puede hacer se ofrecen de a uno, como en una rutina propia", () => {
    const casa = perfil({ lugar: "casa", equipo: ["mancuernas"] });
    const antes = armada("T3a", perfil());
    const sueltas = proponer(casa, antes, unica(proponer(casa, antes)));
    expect(sueltas.filter((x) => x.tipo === "cambiar-ejercicio" && x.motivo === "equipo").length).toBeGreaterThan(5);
    const propia = proponer(casa, { ...antes, origen: "propia", tipo: null });
    expect(propia.some((x) => x.tipo === "rearmar")).toBe(false);
    expect(propia.filter((x) => x.tipo === "cambiar-ejercicio").length).toBeGreaterThan(5);
  });

  it("TST-F4-190 un ejercicio que carga una zona sensible se sigue ofreciendo aparte", () => {
    const corto = perfil({ minutosPorSesion: 30, zonasSensibles: ["hombro"] });
    const props = proponer(corto, armada("T3a", perfil()));
    expect(props.some((x) => x.tipo === "rearmar")).toBe(true);
    expect(props.some((x) => x.tipo === "cambiar-ejercicio" && x.motivo === "carga-alta")).toBe(true);
    expect(props.every((x) => x.tipo !== "cambiar-ejercicio" || x.motivo === "carga-alta")).toBe(true);
  });
});
