// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · DES-D4-06
// Motor de la figura: la cinemática inversa respeta los largos y el doblez, y cada ilustración del piloto entra en su cuadro.
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { ILUSTRACIONES } from "../../catalogo/ilustraciones";
import { APOYO, articulacion, LARGOS, type Punto, puntosDe, todosLosPuntos } from "./esqueleto";
import { ENCUADRE_BASE } from "./Figura";

const dist = (a: Punto, b: Punto) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const PILOTO = ["EJ-001", "EJ-017", "EJ-020", "EJ-025", "EJ-029", "EJ-041", "EJ-044", "EJ-058", "EJ-085", "EJ-151"];

describe("motor de figuras (DES-D4-06)", () => {
  it("TST-F2-021 la articulación del medio respeta los dos largos y el lado del doblez", () => {
    const raiz: Punto = [100, 73];
    const objetivo: Punto = [100, 140];
    const adelante = articulacion(raiz, objetivo, 38, 37, "adelante");
    const atras = articulacion(raiz, objetivo, 38, 37, "atras");
    expect(dist(raiz, adelante)).toBeCloseTo(38, 5);
    expect(dist(adelante, objetivo)).toBeCloseTo(37, 5);
    expect(adelante[0]).toBeGreaterThan(100);
    expect(atras[0]).toBeLessThan(100);
  });

  it("TST-F2-021 un objetivo fuera de alcance estira la extremidad sin dar números inválidos (borde)", () => {
    const m = articulacion([0, 0], [0, 500], 25, 24, "abajo");
    expect(Number.isFinite(m[0]) && Number.isFinite(m[1])).toBe(true);
    expect(dist([0, 0], m)).toBeCloseTo(25, 5);
    const cerca = articulacion([0, 0], [0, 0], 25, 24, "abajo");
    expect(Number.isFinite(cerca[0]) && Number.isFinite(cerca[1])).toBe(true);
  });

  it("TST-F2-021 parado, con la pierna hacia el piso, el tobillo queda apoyado", () => {
    const ps = puntosDe({
      cadera: [100, 73],
      tronco: 180,
      brazo: { a: [0, 0] },
      pierna: { hacia: [100, APOYO], doblez: "adelante" },
    });
    expect(ps.pierna.punta[1]).toBeCloseTo(APOYO, 0);
    expect(dist(ps.cadera, ps.hombro)).toBeCloseTo(LARGOS.tronco, 5);
  });

  it("TST-F2-021 cada ilustración del piloto existe, es de un ejercicio de la biblioteca y entra en su cuadro", () => {
    const ids = new Set(BIBLIOTECA.map((e) => e.id));
    for (const id of PILOTO) expect(ILUSTRACIONES[id], id).toBeDefined();
    for (const [id, ilu] of Object.entries(ILUSTRACIONES)) {
      expect(ids.has(id), id).toBe(true);
      const [x, y, w, h] = ilu.encuadre ?? ENCUADRE_BASE;
      const poses = ilu.final === undefined ? [ilu.inicio] : [ilu.inicio, ilu.final];
      for (const pose of poses) {
        for (const [px, py] of todosLosPuntos(puntosDe(pose))) {
          expect(Number.isFinite(px) && Number.isFinite(py), id).toBe(true);
          // Las ilustraciones con encuadre recortado pueden dejar afuera las piernas: solo se controla el cuadro completo.
          if (ilu.encuadre === undefined) {
            expect(px, `${id} x`).toBeGreaterThanOrEqual(x);
            expect(px, `${id} x`).toBeLessThanOrEqual(x + w);
            expect(py, `${id} y`).toBeGreaterThanOrEqual(y);
            expect(py, `${id} y`).toBeLessThanOrEqual(y + h);
          }
        }
      }
    }
  });
});
