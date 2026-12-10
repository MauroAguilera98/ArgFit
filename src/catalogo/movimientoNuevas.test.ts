// REQ-F2-18 · TST-F2-060 · TST-F2-062 · TASK-D4-66 · DES-D4-42
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "./biblioteca";
import { IDS_APARTE } from "./ilustracionesAparte";
import { NUEVAS_INCLUIDAS } from "./ilustracionesNuevas";
import { ALTO_NUEVA, ANCHO_NUEVA, MOVIMIENTO_NUEVAS, recorteNuevaDe } from "./movimientoNuevas";

const QUIETAS = ["EJ-058", "EJ-063", "EJ-065", "EJ-098", "EJ-109"];
const CON_NUEVA = new Set([...Object.keys(NUEVAS_INCLUIDAS), ...IDS_APARTE]);
const entradas = Object.entries(MOVIMIENTO_NUEVAS);

describe("recortes del movimiento de las ilustraciones nuevas (REQ-F2-18, DES-D4-42)", () => {
  it("TST-F2-062 de los 167 ejercicios, 162 tienen el recorte de sus dos posiciones y 5 quedan quietos", () => {
    expect(BIBLIOTECA).toHaveLength(167);
    expect(CON_NUEVA.size).toBe(167);
    expect(entradas).toHaveLength(162);
    for (const ejercicio of BIBLIOTECA) {
      const quieto = QUIETAS.includes(ejercicio.id);
      expect(recorteNuevaDe(ejercicio.id) === undefined, ejercicio.id).toBe(quieto);
    }
  });

  it("TST-F2-062 todos los recortes son de ejercicios con ilustración nueva, incluida o descargada, y ninguno de los 5 quietos", () => {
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

  it("TST-F2-060 el recorte de la sentadilla trasera es el calculado", () => {
    expect(recorteNuevaDe("EJ-001")).toEqual([164, 458, 188, 106, 486, 106, 417]);
  });
});
