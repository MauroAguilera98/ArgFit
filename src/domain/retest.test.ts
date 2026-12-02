// REQ-F3-06 · REQ-F3-08 · REQ-F3-09 · TST-F3-015 · TST-F3-016 · TST-F3-017 · TST-F3-020 · TST-F3-021 · TST-F3-022 · TST-F3-023 · TST-F3-024 · TASK-F3-03
import { describe, expect, it } from "vitest";
import { armarCalentamiento, calentamientoVigente } from "./calentamiento";
import { armarSemana } from "./plan";
import { type PerfilRecomendaciones, type RutinaActual, recomendaciones } from "./recomendaciones";
import { diasParaRetest, resultadoDe, sugerirRetest, zonasDeMovilidad } from "./retest";
import { semanaDe } from "./tiempo";
import type { TestFisico } from "./tipos";

const DIA = 86_400_000;
const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
const AHORA = local(2026, 12, 2); // miércoles

const movilidad = (id: string, fecha: number, zonas: number[], lados?: number[]): TestFisico => {
  const claves = ["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"];
  const valores: Record<string, number> = {};
  claves.forEach((z, i) => {
    valores[`${z}_izquierdo`] = zonas[i] ?? 0;
    valores[`${z}_derecho`] = lados?.[i] ?? zonas[i] ?? 0;
  });
  return { id, tipo: "movilidad", fecha, valores, completo: true, pesoCorporal: null };
};
const postura = (id: string, fecha: number, completo: boolean): TestFisico => ({
  id,
  tipo: "postura",
  fecha,
  valores: completo ? { cabeza: 2, hombros: 1, lumbar: 3, pelvis: 2 } : { cabeza: 2 },
  completo,
  pesoCorporal: null,
});

describe("sugerir re-test (DES-F3-03)", () => {
  it("TST-F3-015 con un test de movilidad hace 28 días se sugiere el re-test y el nuevo se compara con el anterior por zona", () => {
    const viejo = movilidad("m1", AHORA - 28 * DIA, [2, 3, 1, 2, 3]);
    expect(sugerirRetest([viejo], null, AHORA)).toBe(true);
    const nuevo = movilidad("m2", AHORA, [3, 3, 2, 2, 3]);
    const r = resultadoDe([viejo, nuevo], "movilidad");
    expect(r.puntaje).toBe(65);
    expect(r.anterior).toBe(55);
    expect(r.zonas.map((z) => [z.zona, z.puntaje, z.anterior])).toEqual([
      ["hombros", 75, 50],
      ["toracica", 75, 75],
      ["cadera", 50, 25],
      ["isquiotibiales", 50, 50],
      ["tobillos", 75, 75],
    ]);
  });

  it("TST-F3-016 con un test de movilidad hace 20 días no se sugiere el re-test", () => {
    const t = movilidad("m1", AHORA - 20 * DIA, [2, 3, 1, 2, 3]);
    expect(sugerirRetest([t], null, AHORA)).toBe(false);
    expect(diasParaRetest([t], AHORA)).toBe(8);
    expect(sugerirRetest([], null, AHORA)).toBe(false);
  });

  it("TST-F3-017 una sugerencia descartada el lunes no se ve el jueves y vuelve el lunes siguiente", () => {
    const t = movilidad("m1", local(2026, 10, 1), [2, 3, 1, 2, 3]);
    const lunes = semanaDe(local(2026, 11, 30));
    expect(sugerirRetest([t], lunes, local(2026, 11, 30, 10))).toBe(false);
    expect(sugerirRetest([t], lunes, local(2026, 12, 3))).toBe(false);
    expect(sugerirRetest([t], lunes, local(2026, 12, 7, 10))).toBe(true);
    // Un lunes a las 02:00 todavía es el domingo de la semana anterior (PAR-55).
    expect(sugerirRetest([t], lunes, local(2026, 12, 7, 2))).toBe(false);
  });

  it("TST-F3-016 un test incompleto no cuenta para la sugerencia", () => {
    expect(sugerirRetest([postura("p1", AHORA - 60 * DIA, false)], null, AHORA)).toBe(false);
  });
});

describe("resultado (REQ-F3-09)", () => {
  it("TST-F3-022 con zonas 2, 3, 1, 2, 3 el global es 55, las zonas 50, 75, 25, 50 y 75, cada una con su rango, y faltan 28 días", () => {
    const t = movilidad("m1", AHORA, [2, 3, 1, 2, 3]);
    const r = resultadoDe([t], "movilidad");
    expect(r.puntaje).toBe(55);
    expect(r.rango).toBe("C");
    expect(r.zonas.map((z) => z.puntaje)).toEqual([50, 75, 25, 50, 75]);
    expect(r.zonas.map((z) => z.rango)).toEqual(["C", "A", "D", "C", "A"]);
    expect(r.anterior).toBeNull();
    expect(diasParaRetest([t], AHORA)).toBe(28);
  });

  it("TST-F3-023 con la postura salteada figura sin medir (null) y no 0", () => {
    const r = resultadoDe([movilidad("m1", AHORA, [2, 3, 1, 2, 3]), postura("p1", AHORA, false)], "postura");
    expect(r.puntaje).toBeNull();
    expect(r.rango).toBeNull();
    expect(resultadoDe([], "resistencia").puntaje).toBeNull();
  });

  it("TST-F3-024 hombros con 4 de un lado y 2 del otro figura con 50 y la marca de asimetría", () => {
    const t = movilidad("m1", AHORA, [2, 3, 1, 2, 3], [4, 3, 1, 2, 3]);
    const hombros = resultadoDe([t], "movilidad").zonas.find((z) => z.zona === "hombros");
    expect(hombros).toMatchObject({ puntaje: 50, asimetria: true, peor: 2 });
    expect(resultadoDe([t], "movilidad").zonas.filter((z) => z.asimetria)).toHaveLength(1);
    // Una diferencia de 1 punto no se marca.
    expect(zonasDeMovilidad({ hombros_izquierdo: 3, hombros_derecho: 2 })[0]?.asimetria).toBe(false);
  });
});

describe("recalcular recomendaciones (REQ-F3-08)", () => {
  const perfil: PerfilRecomendaciones = {
    lugar: "gimnasio",
    equipo: [],
    experiencia: "intermedio",
    minutosPorSesion: 60,
    zonasSensibles: ["ninguna"],
    diasPorSemana: 3,
  };
  const rutina: RutinaActual = {
    origen: "plantilla",
    tipo: "T3a",
    dias: armarSemana("T3a", perfil, []).map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
  };
  const primero = movilidad("m1", AHORA - 30 * DIA, [3, 3, 1, 3, 2]); // cadera y tobillos
  const segundo = movilidad("m2", AHORA, [0, 3, 3, 3, 3]); // hombros

  it("TST-F3-020 si el re-test muestra hombros como la zona más débil, propone cambiar el calentamiento y espera la aceptación", () => {
    const antes = JSON.stringify(rutina);
    const props = recomendaciones(perfil, rutina, [primero, segundo], []);
    const c = props.find((p) => p.tipo === "calentamiento");
    expect(c?.tipo === "calentamiento" && c.a[0]).toBe("hombros");
    expect(JSON.stringify(rutina)).toBe(antes);
  });

  it("TST-F3-021 si la persona rechaza la propuesta, el calentamiento sigue siendo el de cadera y tobillos", () => {
    const rechazo = [{ tipo: "calentamiento-rechazado", ejercicioId: "", zona: "hombros|toracica", fecha: AHORA }];
    // Con el rechazo guardado no vuelve a aparecer y el calentamiento vigente no cambió.
    const props = recomendaciones(perfil, rutina, [primero, segundo], [], rechazo);
    expect(props.some((p) => p.tipo === "calentamiento")).toBe(false);
    expect(calentamientoVigente([primero, segundo], rechazo)).toEqual(["cadera", "tobillos"]);
    const c = armarCalentamiento(perfil, [primero, segundo], [], calentamientoVigente([primero, segundo], rechazo));
    expect(c.zonas).toEqual(["cadera", "tobillos"]);
    // Aceptarla sí lo cambia.
    const acepto = [{ tipo: "calentamiento-aceptado", ejercicioId: "", zona: "hombros|toracica", fecha: AHORA }];
    expect(calentamientoVigente([primero, segundo], acepto)).toEqual(["hombros", "toracica"]);
  });
});
