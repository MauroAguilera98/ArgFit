// REQ-F1-08 · TST-F1-023 · TST-F1-024 · TASK-F1-03
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { Serie } from "./tipos";
import { cargaEscrita, centesimasALb, lbACentesimas, mostrarCarga, PASO_VISTA, parsearCentesimas } from "./unidades";

const serie = (
  carga: number,
  cargaIngresada: number,
  unidad: "kg" | "lb",
): Pick<Serie, "carga" | "cargaIngresada" | "unidad"> => ({
  carga,
  cargaIngresada,
  unidad,
});

describe("unidades kg y lb (DES-F1-04)", () => {
  it("TST-F1-023 con lb elegidas, una serie de 100 lb queda guardada como 45,36 kg (2 decimales) y se muestra como 100 lb", () => {
    const e = cargaEscrita("100", "lb");
    expect(e).toEqual({ centesimas: 4536, ingresada: 100 });
    expect(lbACentesimas(10_000)).toBe(4536);
    expect(mostrarCarga(serie(4536, 100, "lb"), "lb")).toBe("100");
  });

  it("TST-F1-023 en kg lo escrito se guarda tal cual, con coma o punto, y lo que no es un número simple se rechaza", () => {
    expect(cargaEscrita("82,5", "kg")).toEqual({ centesimas: 8250, ingresada: 82.5 });
    expect(cargaEscrita("82.5", "kg")?.centesimas).toBe(8250);
    for (const mal of ["", "abc", "-5", "1e3", "1.000,5", "82,555", "Infinity", "NaN", " "])
      expect(parsearCentesimas(mal)).toBeNull();
  });

  it("TST-F1-024 con 50 series en kg, pasar a lb y volver a kg muestra cada carga idéntica y no cambia ningún valor guardado", () => {
    const guardadas = Array.from({ length: 50 }, (_v, i) => {
      const kg = 20 + i * 2.5;
      return serie(Math.round(kg * 100), kg, "kg");
    });
    const antes = JSON.stringify(guardadas);
    const enKg = guardadas.map((s) => mostrarCarga(s, "kg"));
    const enLb = guardadas.map((s) => mostrarCarga(s, "lb"));
    expect(enLb).not.toEqual(enKg);
    expect(guardadas.map((s) => mostrarCarga(s, "kg"))).toEqual(enKg);
    expect(JSON.stringify(guardadas)).toBe(antes);
  });

  it("TST-F1-024 una serie guardada en lb vista en kg se convierte al paso de 0,25 kg, y de vuelta en lb muestra lo escrito", () => {
    const s = serie(lbACentesimas(22_500), 225, "lb");
    expect(mostrarCarga(s, "kg")).toBe("102"); // 225 lb = 102,06 kg → 102 (paso 0,25)
    expect(mostrarCarga(s, "lb")).toBe("225");
  });

  it("TST-F1-023 la conversión es de enteros: ida y vuelta no se corre más de una centésima y respeta el paso de vista", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 50_000 }), (kg) => {
        const lb = centesimasALb(kg);
        expect(Number.isInteger(lb)).toBe(true);
        expect(Math.abs(lbACentesimas(lb) - kg)).toBeLessThanOrEqual(1);
        const paso = PASO_VISTA.lb;
        expect(mostrarCarga(serie(kg, kg / 100, "kg"), "lb")).toMatch(/^\d+(,\d+)?$/);
        expect(paso).toBe(50);
      }),
    );
    expect(() => lbACentesimas(-1)).toThrow(/ARGFIT-F1-UNIDAD/);
    expect(() => lbACentesimas(1.5)).toThrow(/ARGFIT-F1-UNIDAD/);
  });
});
