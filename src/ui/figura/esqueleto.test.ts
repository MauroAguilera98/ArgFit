// REQ-F2-10 · TST-F2-095 · TASK-D4-86
// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · TASK-D4-28 · TASK-D4-29 · TASK-D4-30 · TASK-D4-31 · TASK-D4-32 · TASK-D4-35 · TASK-D4-36 · TASK-D4-59 · DES-D4-06
// Motor de la figura: la cinemática inversa respeta los largos y el doblez, y cada ilustración del piloto entra en su cuadro.
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { ILUSTRACIONES } from "../../catalogo/ilustraciones";
import { APOYO, articulacion, LARGOS, type Punto, puntosDe, SUELO, todosLosPuntos } from "./esqueleto";
import { ENCUADRE_BASE } from "./Figura";

const dist = (a: Punto, b: Punto) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const PILOTO = ["EJ-001", "EJ-017", "EJ-020", "EJ-025", "EJ-029", "EJ-041", "EJ-044", "EJ-058", "EJ-085", "EJ-151"];

// Primera tanda de movilidad con la figura de contorno (D101).
const TANDA_1 = ["EJ-092", "EJ-093", "EJ-096", "EJ-105", "EJ-123", "EJ-125", "EJ-134", "EJ-135", "EJ-140", "EJ-142"];
// Segunda tanda (TASK-D4-29).
const TANDA_2 = ["EJ-097", "EJ-112", "EJ-113", "EJ-114", "EJ-116", "EJ-118", "EJ-137", "EJ-138", "EJ-143", "EJ-144"];
// Tercera tanda (TASK-D4-30): los de fuerza que no tienen ilustración de fuente abierta.
const TANDA_3 = [
  "EJ-004",
  "EJ-006",
  "EJ-015",
  "EJ-026",
  "EJ-030",
  "EJ-031",
  "EJ-040",
  "EJ-046",
  "EJ-055",
  "EJ-057",
  "EJ-071",
  "EJ-075",
];
// Cuarta tanda (TASK-D4-31): movilidad y postura.
const TANDA_4 = ["EJ-089", "EJ-091", "EJ-124", "EJ-136", "EJ-145", "EJ-153", "EJ-156", "EJ-157", "EJ-161", "EJ-162"];
// Quinta tanda (TASK-D4-32): movilidad y postura.
const TANDA_5 = ["EJ-080", "EJ-084", "EJ-090", "EJ-099", "EJ-104", "EJ-110", "EJ-126", "EJ-152", "EJ-159", "EJ-160"];
// Sexta tanda (TASK-D4-35): movilidad.
const TANDA_6 = ["EJ-079", "EJ-086", "EJ-102", "EJ-115", "EJ-117", "EJ-122", "EJ-129", "EJ-130", "EJ-149", "EJ-150"];
// Séptima tanda (TASK-D4-36): las 21 que faltaban, de movilidad y postura.
const TANDA_7 = [
  "EJ-082",
  "EJ-083",
  "EJ-088",
  "EJ-100",
  "EJ-101",
  "EJ-109",
  "EJ-111",
  "EJ-119",
  "EJ-120",
  "EJ-121",
  "EJ-127",
  "EJ-128",
  "EJ-131",
  "EJ-132",
  "EJ-133",
  "EJ-139",
  "EJ-141",
  "EJ-146",
  "EJ-147",
  "EJ-148",
  "EJ-155",
];
const TANDAS = [...TANDA_1, ...TANDA_2, ...TANDA_3, ...TANDA_4, ...TANDA_5, ...TANDA_6, ...TANDA_7];

describe("motor de figuras (DES-D4-06)", () => {
  it("TST-F2-021 cada tanda existe, es de ejercicios de su tipo (movilidad, fuerza en la tercera, movilidad o postura desde la cuarta) y ninguno tenía ya otra ilustración", async () => {
    const { ilustracionAbiertaDe } = await import("../../catalogo/ilustracionesAbiertas");
    const { NUEVAS_INCLUIDAS } = await import("../../catalogo/ilustracionesNuevas");
    for (const id of TANDAS) {
      expect(ILUSTRACIONES[id], id).toBeDefined();
      const tipo = BIBLIOTECA.find((e) => e.id === id)?.tipo;
      if (TANDA_3.includes(id)) expect(tipo, id).toBe("fuerza");
      else if (TANDA_4.includes(id) || TANDA_5.includes(id) || TANDA_7.includes(id))
        expect(["movilidad", "postura"], id).toContain(tipo);
      else expect(tipo, id).toBe("movilidad");
      expect(ilustracionAbiertaDe(id), `${id} ya tiene una de fuente abierta`).toBeUndefined();
      expect(NUEVAS_INCLUIDAS[id], `${id} ya tiene una nueva incluida`).toBeUndefined();
    }
  });

  it("TST-F2-021 en las tandas ningún punto de la figura queda bajo el piso", () => {
    for (const id of TANDAS) {
      const ilu = ILUSTRACIONES[id];
      if (ilu === undefined) throw new Error(id);
      for (const pose of ilu.final === undefined ? [ilu.inicio] : [ilu.inicio, ilu.final])
        for (const [, py] of todosLosPuntos(puntosDe(pose))) expect(py, id).toBeLessThanOrEqual(SUELO);
    }
  });

  it("TST-F2-095 el rezo de dorsal en el piso va sin banco, con las manos quietas en el piso y la cadera hacia los talones", () => {
    const ilu = ILUSTRACIONES["EJ-136"];
    if (ilu?.final === undefined) throw new Error("EJ-136");
    expect(ilu.equipo?.map((e) => e.tipo)).toEqual(["colchoneta"]);
    const [de, a] = [puntosDe(ilu.inicio), puntosDe(ilu.final)];
    for (const p of [de, a]) expect(p.brazo.punta[1]).toBeCloseTo(APOYO, 0);
    expect(dist(de.brazo.punta, a.brazo.punta)).toBeLessThan(2);
    expect(a.cadera[0]).toBeLessThan(de.cadera[0] - 15);
    expect(a.hombro[1]).toBeGreaterThan(de.hombro[1] + 15);
  });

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
