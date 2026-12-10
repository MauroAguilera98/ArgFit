// REQ-F2-13 · TST-F2-032 · TASK-D4-44 · TASK-D4-45 · TASK-D4-59 · DES-D4-26
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "./biblioteca";
import { FLECHAS_ABIERTAS } from "./flechasAbiertas";
import { ilustracionAbiertaDe } from "./ilustracionesAbiertas";
import { NUEVAS_INCLUIDAS } from "./ilustracionesNuevas";

describe("flechas de los dibujos de fuente abierta (D106)", () => {
  const filas = Object.entries(FLECHAS_ABIERTAS);

  it("TST-F2-032 cada flecha es de un ejercicio con dibujo abierto de inicio y final", () => {
    expect(filas.length).toBeGreaterThan(0);
    for (const [id] of filas) {
      // Los 14 que hoy llevan la ilustración nueva incluida (D136) siguen con su flecha cargada de antes.
      const tieneFinal = ilustracionAbiertaDe(id)?.final !== undefined || NUEVAS_INCLUIDAS[id] !== undefined;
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

  it("TST-F2-032 los dibujos sin un recorrido que mostrar no llevan flecha (negativo, TASK-D4-45)", () => {
    // Camina hacia quien mira, se sostienen, ya trae sus flechas o sus cuadros tienen otro ángulo.
    for (const id of ["EJ-078", "EJ-081", "EJ-095", "EJ-098", "EJ-103"])
      expect(FLECHAS_ABIERTAS[id], id).toBeUndefined();
  });

  it("TST-F2-032 todo dibujo abierto con inicio y final lleva flecha, salvo esos cinco (TASK-D4-45)", () => {
    const sinRecorrido = new Set(["EJ-078", "EJ-081", "EJ-095", "EJ-098", "EJ-103"]);
    const conFinal = [
      ...BIBLIOTECA.map((e) => e.id).filter((id) => ilustracionAbiertaDe(id)?.final !== undefined),
      ...Object.keys(NUEVAS_INCLUIDAS),
    ];
    expect(conFinal.length).toBeGreaterThan(70);
    for (const id of conFinal) expect(FLECHAS_ABIERTAS[id] !== undefined, id).toBe(!sinRecorrido.has(id));
  });

  it("TST-F2-032 las flechas a mano siguen el sentido de los pasos de la ficha (TASK-D4-45)", () => {
    const sube = (id: string) => (FLECHAS_ABIERTAS[id]?.[3] ?? 0) < (FLECHAS_ABIERTAS[id]?.[1] ?? 0);
    // Suben: puente de glúteos, extensión de cuádriceps, dominadas con lastre, talones. Bajan: sentadillas y jalones.
    for (const id of ["EJ-020", "EJ-011", "EJ-045", "EJ-012", "EJ-013"]) expect(sube(id), id).toBe(true);
    for (const id of ["EJ-003", "EJ-005", "EJ-007", "EJ-047", "EJ-048", "EJ-056"]) expect(sube(id), id).toBe(false);
    // La abducción abre hacia afuera y los remos traen el agarre hacia el cuerpo.
    const [x1, , x2] = FLECHAS_ABIERTAS["EJ-042"] ?? [0, 0, 0];
    expect(x2).toBeLessThan(x1);
  });
});
