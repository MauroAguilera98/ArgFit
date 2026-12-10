// REQ-F11-04 · TST-F11-007 · TASK-D4-61
import { describe, expect, it } from "vitest";
import { fechaCorta, fechaLegible } from "./fechas";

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
