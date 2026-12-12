// REQ-F7-06 · REQ-F10-03 · TST-F7-052 · TST-F7-053 · TASK-F7-06 · DES-D3-02
import { describe, expect, it } from "vitest";
import { REPS_EFECTIVAS_MAX, repsEfectivas, unoRm } from "./unoRm";

describe("1RM estimado con las repeticiones en reserva (PAR-24)", () => {
  it("TST-F7-052 100 kg × 5 con RIR 3 vale lo mismo que 100 kg × 8 al fallo: 126,66 kg", () => {
    expect(unoRm(10_000, 5, 3)).toBe(unoRm(10_000, 8, 0));
    expect(Math.floor(unoRm(10_000, 5, 3) ?? 0)).toBe(12_666);
    // Antes de contar el RIR daba 116,66 kg.
    expect(Math.floor(unoRm(10_000, 5, 0) ?? 0)).toBe(11_666);
    expect(repsEfectivas(5, 3)).toBe(8);
  });

  it("TST-F7-052 la fórmula es carga × (30 + reps + RIR) ÷ 30, sin redondear", () => {
    expect(unoRm(8000, 8, 2)).toBeCloseTo((8000 * 40) / 30, 10);
    expect(unoRm(6000, 1, 0)).toBeCloseTo((6000 * 31) / 30, 10);
  });

  it("TST-F7-053 sin RIR anotado cuenta como RIR 0: igual que antes de contar el RIR", () => {
    expect(unoRm(10_000, 5, null)).toBe(unoRm(10_000, 5, 0));
    expect(Math.floor(unoRm(10_000, 5, null) ?? 0)).toBe(11_666);
    expect(repsEfectivas(10, null)).toBe(10);
  });

  it("TST-F7-053 con más de 10 repeticiones efectivas la serie no da 1RM", () => {
    expect(REPS_EFECTIVAS_MAX).toBe(10);
    expect(unoRm(10_000, 8, 3)).toBeNull(); // 11 efectivas
    expect(unoRm(10_000, 10, 1)).toBeNull();
    expect(unoRm(10_000, 11, null)).toBeNull();
    expect(unoRm(10_000, 7, 3)).not.toBeNull(); // 10 efectivas: el borde entra
    expect(repsEfectivas(8, 3)).toBeNull();
  });

  it("TST-F7-053 sin carga, sin reps o con datos que no son enteros no da 1RM", () => {
    expect(unoRm(0, 5, 0)).toBeNull();
    expect(unoRm(-100, 5, 0)).toBeNull();
    expect(unoRm(Number.NaN, 5, 0)).toBeNull();
    expect(unoRm(10_000, null, 0)).toBeNull();
    expect(unoRm(10_000, 0, 3)).toBeNull();
    expect(unoRm(10_000, 2.5, 0)).toBeNull();
    expect(unoRm(10_000, 5, -1)).toBeNull();
    expect(unoRm(10_000, 5, 1.5)).toBeNull();
  });
});

// Una sola fórmula del 1RM en toda la app: ningún otro archivo de src/ (sin los tests) escribe Epley.
const fuentes = import.meta.glob(["/src/**/*.ts", "/src/**/*.tsx"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** Formas de escribir Epley en código: `* (30 + …` o `(1 + reps / 30)`. Los comentarios usan × y ÷, no entran. */
const EPLEY = [/\*\s*\(\s*30\s*\+/, /1\s*\+\s*[\w.]+\s*\/\s*30\b/];

describe("una sola función del 1RM estimado (DES-D3-02)", () => {
  it("TST-F7-052 ningún archivo de src/ fuera de unoRm.ts calcula el 1RM por su cuenta", () => {
    const archivos = Object.keys(fuentes);
    expect(archivos.length).toBeGreaterThan(50);
    expect(archivos).toContain("/src/domain/unoRm.ts");
    const conFormula = Object.entries(fuentes)
      .filter(([archivo]) => !/\.test\.tsx?$/.test(archivo) && archivo !== "/src/domain/unoRm.ts")
      .filter(([, texto]) => EPLEY.some((re) => re.test(texto)))
      .map(([archivo]) => archivo);
    expect(conFormula).toEqual([]);
    expect(EPLEY.some((re) => re.test(fuentes["/src/domain/unoRm.ts"] ?? ""))).toBe(true);
  });
});
