// REQ-F2-13 · TST-F2-032 · TASK-D4-44 · DES-D4-26
import { describe, expect, it } from "vitest";
import { FLECHAS_ABIERTAS } from "./flechasAbiertas";
import { ilustracionAbiertaDe } from "./ilustracionesAbiertas";
import { APARTE } from "./ilustracionesAparte";

describe("flechas de los dibujos de fuente abierta (D106)", () => {
  const filas = Object.entries(FLECHAS_ABIERTAS);

  it("TST-F2-032 cada flecha es de un ejercicio con dibujo abierto de inicio y final", () => {
    expect(filas.length).toBeGreaterThan(0);
    for (const [id] of filas) {
      // Las que se descargan aparte siempre traen inicio y final.
      const tieneFinal = ilustracionAbiertaDe(id)?.final !== undefined || APARTE[id] !== undefined;
      expect(tieneFinal, id).toBe(true);
    }
  });

  it("TST-F2-032 cada flecha cae dentro del cuadro y mide lo suficiente para leerse (borde)", () => {
    for (const [id, [x1, y1, x2, y2, cx, cy]] of filas) {
      for (const v of [x1, y1, x2, y2, cx, cy]) {
        expect(v, id).toBeGreaterThanOrEqual(0);
        expect(v, id).toBeLessThanOrEqual(100);
      }
      expect(Math.hypot(x2 - x1, y2 - y1), id).toBeGreaterThanOrEqual(7);
    }
  });

  it("TST-F2-032 las flechas revisadas a ojo que no representaban el gesto no están (negativo)", () => {
    for (const id of ["EJ-007", "EJ-020", "EJ-063", "EJ-095"]) expect(FLECHAS_ABIERTAS[id], id).toBeUndefined();
  });
});
