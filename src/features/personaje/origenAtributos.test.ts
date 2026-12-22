// REQ-F7-10 · TST-F7-026 · TASK-D3-27
// REQ-F7-10 · TST-F7-039 · TST-F7-027 · TASK-F7-08 · DES-D4-15
import { describe, expect, it } from "vitest";
import { ESTANDARES_PAR25 } from "../../domain/atributos";
import { ATRIBUTOS_ORDEN, type AtributoVista, NOMBRE_ATRIBUTO } from "../../domain/personaje";
import type { Atributo } from "../../domain/tipos";
import { ahoraDe, DE_DONDE, NOMBRES_BASE, PARA_MEDIR, TEXTO_FALTA, TEXTO_NUMERO_Y_RANGO } from "./origenAtributos";

const vista = (atributo: Atributo, puntaje: number | null, datos: [string, string][] = []): AtributoVista => ({
  atributo,
  nombre: NOMBRE_ATRIBUTO[atributo],
  puntaje,
  rango: puntaje === null ? null : "C",
  percentil: null,
  aRevalidar: false,
  regla: "",
  datos,
});

describe("TASK-F7-08 textos de '¿De dónde salen tus atributos?'", () => {
  it("TST-F7-039 los ejercicios base nombrados son los de PAR-25, sin uno de más ni de menos", () => {
    expect(Object.keys(NOMBRES_BASE).sort()).toEqual(Object.keys(ESTANDARES_PAR25).sort());
    for (const nombre of Object.values(NOMBRES_BASE)) expect(DE_DONDE.fuerza).toContain(nombre);
  });

  it("TST-F7-039 cada atributo dice de dónde sale y qué falta para medirlo, en palabras y sin símbolos de fórmula", () => {
    const textos = [TEXTO_NUMERO_Y_RANGO, ...Object.values(TEXTO_FALTA)];
    for (const a of ATRIBUTOS_ORDEN) textos.push(DE_DONDE[a], PARA_MEDIR[a]);
    for (const t of textos) {
      expect(t.length).toBeGreaterThan(0);
      // Ni nombres de variables (camelCase) ni símbolos que solo lee quien programa.
      expect(t).not.toMatch(/\b[a-z]+[A-Z][a-zA-Z]*\b|[Σ÷×_]|mín\(|\d+ ?RM/);
    }
  });

  it("TST-F7-039 sin medir, lo que cuenta ahora es qué falta para medirlo", () => {
    for (const a of ATRIBUTOS_ORDEN) expect(ahoraDe(vista(a, null))).toBe(PARA_MEDIR[a]);
  });

  it("TST-F7-039 Fuerza dice cuántos de los ejercicios base cuentan, en singular y en plural", () => {
    expect(
      ahoraDe(
        vista("fuerza", 67, [
          ["pesoCorporal", "67"],
          ["ejercicios", "5"],
        ]),
      ),
    ).toBe("Ahora cuentan 5 de esos 8 ejercicios.");
    expect(ahoraDe(vista("fuerza", 40, [["ejercicios", "1"]]))).toBe("Ahora cuenta 1 de esos 8 ejercicios.");
    // Una medida vieja sin la cuenta no muestra nada inventado.
    expect(ahoraDe(vista("fuerza", 55, [["sentadilla", "54"]]))).toBeNull();
  });

  it("TST-F7-026 Fuerza dice cada ejercicio que promedia con su puntaje y el peso corporal", () => {
    const detalle = {
      ejercicios: [
        { ejercicioId: "press-banca", puntaje: 57 },
        { ejercicioId: "sentadilla", puntaje: 54 },
      ],
      pesoCorporal: "75 kg",
    };
    expect(ahoraDe(vista("fuerza", 55, [["ejercicios", "2"]]), null, detalle)).toBe(
      "Ahora se promedian press de banca 57 y sentadilla 54, con un peso corporal de 75 kg.",
    );
    expect(
      ahoraDe(vista("fuerza", 54, [["ejercicios", "1"]]), null, {
        ...detalle,
        ejercicios: detalle.ejercicios.slice(1),
      }),
    ).toBe("Ahora cuenta sentadilla 54, con un peso corporal de 75 kg.");
    expect(DE_DONDE.fuerza).toContain("sumando las que te quedaban en reserva");
  });

  it("TST-F7-039 Disciplina dice las sesiones hechas de las planificadas", () => {
    expect(
      ahoraDe(
        vista("disciplina", 83, [
          ["hechas", "10"],
          ["planificadas", "12"],
        ]),
      ),
    ).toBe("Llevás 10 de 12 sesiones.");
    expect(
      ahoraDe(
        vista("disciplina", 100, [
          ["hechas", "1"],
          ["planificadas", "1"],
        ]),
      ),
    ).toBe("Llevás 1 de 1 sesión.");
    expect(ahoraDe(vista("disciplina", 50, [["hechas", "1"]]))).toBeNull();
  });

  it("TST-F7-027 Resistencia medida con una sola prueba dice cuál faltó; con las dos, nada más", () => {
    expect(ahoraDe(vista("resistencia", 50, [["tests", "1"]]), "plancha")).toBe(TEXTO_FALTA.plancha);
    expect(TEXTO_FALTA.plancha).toMatch(/^Las flexiones no se midieron/);
    expect(ahoraDe(vista("resistencia", 50, [["tests", "1"]]), "flexiones")).toBe(TEXTO_FALTA.flexiones);
    expect(TEXTO_FALTA.flexiones).toMatch(/^La plancha no se midió/);
    expect(ahoraDe(vista("resistencia", 50, [["tests", "2"]]), null)).toBeNull();
  });

  it("TST-F7-039 Movilidad y Postura medidas no repiten el número de tests del día", () => {
    expect(ahoraDe(vista("movilidad", 60, [["tests", "1"]]))).toBeNull();
    expect(ahoraDe(vista("postura", 66, [["tests", "2"]]))).toBeNull();
  });
});
