// REQ-F11-04 · TST-F11-007 · TASK-D4-61 · TST-F10-005 · TASK-D4-73
import { describe, expect, it } from "vitest";
import { fechaCorta, fechaLegible, mesLegible } from "./fechas";

describe("fechas cortas del eje de los gráficos (DES-D4-44)", () => {
  it("TST-F11-007 un día lógico da día y mes, sin año ni ceros", () => {
    expect(fechaCorta("2026-06-06")).toBe("6 jun");
    expect(fechaCorta("2026-12-31")).toBe("31 dic");
    expect(fechaCorta("2026-01-01")).toBe("1 ene");
  });

  it("TST-F11-007 un texto que no es una fecha vuelve igual, y la fecha legible conserva el año", () => {
    expect(fechaCorta("sem 3")).toBe("sem 3");
    expect(fechaCorta("2026-13-01")).toBe("2026-13-01");
    expect(fechaLegible("2026-06-06")).toBe("6 jun 2026");
  });
});

describe("fechas legibles de Evolución, gráficos y Logros (DES-D4-50)", () => {
  it("TST-F10-005 un mes se escribe 'may 2026' y un día, '6 nov 2026'", () => {
    expect(mesLegible("2026-05")).toBe("may 2026");
    expect(fechaLegible("2026-05")).toBe("may 2026");
    expect(fechaCorta("2026-05")).toBe("may 2026");
    expect(fechaLegible("2026-11-06")).toBe("6 nov 2026");
  });

  it("TST-F10-005 una semana ISO se lee como texto y lo que no se reconoce vuelve igual", () => {
    expect(fechaCorta("2026-W20")).toBe("semana 20 de 2026");
    expect(fechaLegible("2026-W05")).toBe("semana 5 de 2026");
    expect(mesLegible("2026-13")).toBe("2026-13");
    expect(mesLegible("nada")).toBe("nada");
  });
});
