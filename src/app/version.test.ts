// REQ-F9-08 · REQ-F9-09 · TST-F9-018 · TST-F9-019 · TST-F9-020 · TST-F9-021 · TASK-F9-01 · TASK-F9-02
import { describe, expect, it } from "vitest";
import { urlReporteValida, VERSION_APP, versionMostrada } from "./version";

describe("versión visible (REQ-F9-08)", () => {
  it("TST-F9-018: muestra la versión del build tal cual", () => {
    expect(versionMostrada("prueba-v3")).toBe("prueba-v3");
    expect(versionMostrada("  prueba-v3 ")).toBe("prueba-v3");
  });

  it("TST-F9-019: sin versión asignada muestra una de desarrollo, nunca vacía", () => {
    expect(versionMostrada(undefined)).toBe("desarrollo");
    expect(versionMostrada("")).toBe("desarrollo");
    expect(versionMostrada("   ")).toBe("desarrollo");
    expect(VERSION_APP.length).toBeGreaterThan(0);
  });
});

describe("link de reportes (REQ-F9-09)", () => {
  it("TST-F9-020: un link https se usa exactamente como está, sin agregarle nada", () => {
    expect(urlReporteValida("https://forms.gle/abc")).toBe("https://forms.gle/abc");
  });

  it("TST-F9-021: sin link, o con uno que no es https, no hay opción", () => {
    for (const valor of [
      undefined,
      "",
      "  ",
      "http://forms.gle/abc",
      "javascript:alert(1)",
      "forms.gle/abc",
      "data:text/html,x",
    ]) {
      expect(urlReporteValida(valor)).toBeNull();
    }
  });
});
