// REQ-F7-11 · TST-F7-028 · TASK-D4-51
import { describe, expect, it } from "vitest";
import { miles } from "./numeros";

describe("miles", () => {
  it("TST-F7-028 separa los miles con punto, también en números de 4 cifras", () => {
    expect(miles(20000)).toBe("20.000");
    expect(miles(1450)).toBe("1.450");
    expect(miles(999)).toBe("999");
    expect(miles(1234567)).toBe("1.234.567");
    expect(miles(0)).toBe("0");
  });
});
