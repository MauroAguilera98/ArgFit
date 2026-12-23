// REQ-F2-18 · TST-F2-060 · TST-F2-062 · TASK-D4-66 · TASK-D4-67 · TASK-D4-80 · DES-D4-42
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "./biblioteca";
import { IDS_APARTE, SIN_NUEVA_TODAVIA } from "./ilustracionesAparte";
import { NUEVAS_INCLUIDAS } from "./ilustracionesNuevas";
import { ALTO_NUEVA, ANCHO_NUEVA, MOVIMIENTO_NUEVAS, recorteNuevaDe } from "./movimientoNuevas";

const QUIETAS = ["EJ-058", "EJ-063", "EJ-098"];
const CON_NUEVA = new Set([...Object.keys(NUEVAS_INCLUIDAS), ...IDS_APARTE]);
const entradas = Object.entries(MOVIMIENTO_NUEVAS);

describe("recortes del movimiento de las ilustraciones nuevas (REQ-F2-18, DES-D4-42)", () => {
  it("TST-F2-062 de los 255 ejercicios con ilustración nueva, 252 tienen el recorte de sus dos posiciones y 3 quedan quietos", () => {
    expect(BIBLIOTECA).toHaveLength(257);
    expect(CON_NUEVA.size).toBe(255);
    expect(entradas).toHaveLength(252);
    for (const ejercicio of BIBLIOTECA) {
      const sinRecorte = QUIETAS.includes(ejercicio.id) || SIN_NUEVA_TODAVIA.includes(ejercicio.id);
      expect(recorteNuevaDe(ejercicio.id) === undefined, ejercicio.id).toBe(sinRecorte);
    }
  });

  it("TST-F2-062 todos los recortes son de ejercicios con ilustración nueva, incluida o descargada, y ninguno de los 3 quietos", () => {
    for (const [id] of entradas) expect(CON_NUEVA.has(id), id).toBe(true);
    for (const id of QUIETAS) expect(MOVIMIENTO_NUEVAS[id], id).toBeUndefined();
  });

  it("TST-F2-060 cada ventana tiene tamaño positivo y entra en la imagen de 800 por 600", () => {
    for (const [id, [w, h]] of entradas) {
      expect(Number.isInteger(w) && w > 0 && w <= ANCHO_NUEVA, `${id} ancho ${w}`).toBe(true);
      expect(Number.isInteger(h) && h > 0 && h <= ALTO_NUEVA, `${id} alto ${h}`).toBe(true);
    }
  });

  it("TST-F2-060 la columna de corte queda entre las dos ventanas: la de inicio no llega a la figura de final y viceversa", () => {
    for (const [id, [w, , xl, , xr, , c]] of entradas) {
      expect(xl + w, `${id} ventana de inicio fuera de la imagen`).toBeGreaterThan(0);
      expect(xr + w, `${id} ventana de final fuera de la imagen`).toBeGreaterThan(0);
      expect(xl, `${id} columna de corte antes del inicio de la ventana de inicio`).toBeLessThan(c);
      expect(c, `${id} columna de corte pasada la ventana de final`).toBeLessThan(xr + w);
      expect(c > 0 && c < ANCHO_NUEVA, `${id} columna ${c}`).toBe(true);
    }
  });

  it("TST-F2-060 los orígenes pueden salirse apenas de la imagen (se ve el fondo) pero no más que un margen chico", () => {
    for (const [id, [w, h, xl, yl, xr, yr]] of entradas) {
      for (const origen of [xl, yl, xr, yr]) expect(origen, id).toBeGreaterThanOrEqual(-100);
      expect(xl + w, id).toBeLessThanOrEqual(ANCHO_NUEVA + 100);
      expect(xr + w, id).toBeLessThanOrEqual(ANCHO_NUEVA + 100);
      expect(yl + h, id).toBeLessThanOrEqual(ALTO_NUEVA + 100);
      expect(yr + h, id).toBeLessThanOrEqual(ALTO_NUEVA + 100);
    }
  });

  it("TST-F2-060 el corte en escalón trae su fila y su segunda columna, dentro de la imagen, y solo lo usan el remo invertido, los 8 ejercicios cargados a mano y la hiperextensión a 45 grados", () => {
    const conEscalon = entradas.filter(([, r]) => r.length > 7);
    expect(conEscalon.map(([id]) => id)).toEqual([
      "EJ-065",
      "EJ-185",
      "EJ-225",
      "EJ-235",
      "EJ-236",
      "EJ-239",
      "EJ-241",
      "EJ-242",
      "EJ-252",
      "EJ-255",
    ]);
    for (const [id, r] of conEscalon) {
      expect(r, id).toHaveLength(9);
      const [w, , xl, , xr, , , yq, c2] = r;
      expect(yq !== undefined && yq > 0 && yq < ALTO_NUEVA, `${id} fila ${yq}`).toBe(true);
      expect(c2 !== undefined && c2 > xl && c2 < xr + w && c2 < ANCHO_NUEVA, `${id} columna ${c2}`).toBe(true);
    }
    expect(recorteNuevaDe("EJ-109")).toEqual([358, 500, 23, 56, 442, 56, 412]);
  });

  it("TST-F2-060 el recorte de la sentadilla trasera es el calculado", () => {
    expect(recorteNuevaDe("EJ-001")).toEqual([164, 458, 188, 106, 486, 106, 417]);
  });
});
