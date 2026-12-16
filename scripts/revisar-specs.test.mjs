// TASK-D1-08: los TST que el control de specs encuentra en los tests del código (`tstsEnTests`), también cuando Biome
// parte la llamada en varias líneas. Antes solo se leía la línea del `it(`: un `it.each` con la tabla en varias líneas
// o un título en la línea siguiente quedaban sin contar en la matriz de trazabilidad.
import { describe, expect, it } from "vitest";
import { tstsEnTests } from "./revisar-specs.mjs";

const codigo = (...lineas) => lineas.join("\n");

describe("TST citados por los tests (revisar-specs)", () => {
  it("encuentra el TST de un it( o un test( en una sola línea", () => {
    expect(
      tstsEnTests(
        codigo(
          'it("TST-F1-001 uno", () => {});',
          'test("TST-F1-002 y TST-F1-003 dos", async () => {});',
          // Una plantilla con una expresión adentro (se arma en dos partes para no escribir `${` en un texto común).
          ["it(`TST-F1-004 con $", "{n} plantilla`, () => {});"].join(""),
        ),
      ),
    ).toEqual(["TST-F1-001", "TST-F1-002", "TST-F1-003", "TST-F1-004"]);
  });

  it("encuentra el título que Biome baja a la línea siguiente", () => {
    expect(
      tstsEnTests(
        codigo(
          "  it(",
          '    "TST-F5-111 un título largo que no entra en la línea del it",',
          "    async () => {",
          "      await algo();",
          "    },",
          "  );",
        ),
      ),
    ).toEqual(["TST-F5-111"]);
  });

  it("encuentra el TST de un it.each con la tabla en varias líneas", () => {
    expect(
      tstsEnTests(
        codigo(
          "  it.each([",
          '    ["la Copenhague", "EJ-195", 50, 90],',
          '    ["la plancha lateral", "EJ-059", 50, 100],',
          "  ])(",
          '    "TST-F6-130 %s arranca con el rango por defecto",',
          "    async (_nombre, id) => {},",
          "  );",
        ),
      ),
    ).toEqual(["TST-F6-130"]);
  });

  it("encuentra el TST de un it.each con paréntesis adentro de la tabla y el título abajo", () => {
    expect(
      tstsEnTests(
        codigo(
          "  it.each(Array.from({ length: 12 }, (_, i) => i))(",
          '    "TST-F6-124 diferencial %i (con paréntesis, y una coma)",',
          "    async (caso) => {},",
          "  );",
          "  test.each([[1], [2]] as const)('TST-F6-125 %s', () => {});",
        ),
      ),
    ).toEqual(["TST-F6-124", "TST-F6-125"]);
  });

  it("encuentra el TST que va en las filas de la tabla de un it.each", () => {
    expect(
      tstsEnTests(
        codigo("it.each([", '  ["TST-F2-010", "a"],', '  ["TST-F2-011", "b"],', '])("%s cumple", (_id, x) => {});'),
      ),
    ).toEqual(["TST-F2-010", "TST-F2-011"]);
  });

  it("no cuenta un TST fuera del título: en el cuerpo, en un describe, en un .test( de una expresión regular, en un test comentado o en un comentario", () => {
    expect(
      tstsEnTests(
        codigo(
          'describe("TST-F9-001 un grupo", () => {',
          '  it("sin TST en el título", () => {',
          '    expect(id).toBe("TST-F9-002");',
          "  });",
          '  if (/x/.test("TST-F9-003")) hacer();',
          '  // it("TST-F9-004 comentado", () => {});',
          "  it.each([1])(",
          '    "sin TST %s", // TST-F9-005 en un comentario después del título',
          '    () => expect("TST-F9-006").toBeTruthy(),',
          "  );",
          "});",
        ),
      ),
    ).toEqual([]);
  });

  it("un texto con comillas escapadas o paréntesis no corta el título antes de tiempo", () => {
    expect(tstsEnTests('it("con \\"comillas\\" (y paréntesis) TST-F3-001", () => {});')).toEqual(["TST-F3-001"]);
  });
});
