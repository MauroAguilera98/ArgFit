// REQ-F5-01 · REQ-F5-02 · TST-F5-126 · TST-F5-128 · TASK-D3-18
// D142: `validarValores` con reps o kg da lo mismo que antes; por segundos no pide ni guarda el RIR. El oráculo es una copia
// fija de la función de main antes de D142 (main en 4596b07).
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { ModoCarga, Unidad } from "../../domain/tipos";
import { cargaEscrita } from "../../domain/unidades";
import { RANGOS, validarCargaEscrita } from "../../domain/validacion";
import { type ValoresSerie, validarValores } from "./Serie";

const entero = (t: string): number | null => (/^-?\d+$/.test(t.trim()) ? Number(t.trim()) : null);

/** `validarValores` de main antes de D142, sin cambios. */
function validarAntes(v: ValoresSerie, modo: ModoCarga, unidad: Unidad) {
  const MENSAJE_LB = "La carga va de 0 a 1.102,3 lb.";
  const MENSAJE_KG = "La carga va de 0 a 500 kg, de a 0,25.";
  const errores: Partial<Record<keyof ValoresSerie, string>> = {};
  let carga = 0;
  let ingresada = 0;
  if (modo === "kg") {
    const c = cargaEscrita(v.carga, unidad);
    if (c === null) errores.carga = unidad === "kg" ? `Falta la carga. ${MENSAJE_KG}` : `Falta la carga. ${MENSAJE_LB}`;
    else if (unidad === "kg" ? !validarCargaEscrita(c.ingresada).ok : c.centesimas > RANGOS.cargaMax) {
      errores.carga = unidad === "kg" ? MENSAJE_KG : MENSAJE_LB;
    } else {
      carga = c.centesimas;
      ingresada = c.ingresada;
    }
  }
  const n = entero(v.reps);
  const [min, max] = modo === "segundos" ? [0, RANGOS.planchaMax] : [RANGOS.repsMin, RANGOS.repsMax];
  if (n === null || n < min || n > max) {
    errores.reps =
      modo === "segundos" ? `Los segundos van de ${min} a ${max}.` : `Las repeticiones van de ${min} a ${max}.`;
  }
  const rir = entero(v.rir);
  if (v.rir.trim() === "") errores.rir = `Falta el RIR: elegí de ${RANGOS.rirMin} a ${RANGOS.rirMax}.`;
  else if (rir === null || rir < RANGOS.rirMin || rir > RANGOS.rirMax) {
    errores.rir = `El RIR va de ${RANGOS.rirMin} a ${RANGOS.rirMax}.`;
  }
  if (Object.keys(errores).length > 0 || n === null || rir === null) return { ok: false, errores };
  return {
    ok: true,
    valor: {
      carga,
      cargaIngresada: ingresada,
      reps: modo === "segundos" ? null : n,
      segundos: modo === "segundos" ? n : null,
      rir,
    },
  };
}

const texto = fc.oneof(
  fc.constantFrom("", " ", "0", "2", "5", "6", "-1", "1,5", "abc", "60", "82,5", "82.5", "500", "500,25", "1102,3"),
  fc.integer({ min: -5, max: 700 }).map(String),
  fc.string({ maxLength: 4 }),
);
const valores = fc.record({ carga: texto, reps: texto, rir: texto });

describe("el RIR en `validarValores` (D142)", () => {
  it("TST-F5-126 con reps o kg, en kg o en lb, el resultado es el mismo que antes de D142", () => {
    fc.assert(
      fc.property(valores, fc.constantFrom<ModoCarga>("kg", "reps"), fc.constantFrom<Unidad>("kg", "lb"), (v, m, u) => {
        expect(validarValores(v, m, u)).toEqual(validarAntes(v, m, u));
      }),
      { seed: 142, numRuns: 3000 },
    );
  });

  it("TST-F5-126 por segundos no pide el RIR: sin RIR, o con cualquier cosa escrita, se guarda sin él", () => {
    for (const rir of ["", "3", "-1", "abc"]) {
      expect(validarValores({ carga: "", reps: "45", rir }, "segundos", "kg")).toEqual({
        ok: true,
        valor: { carga: 0, cargaIngresada: 0, reps: null, segundos: 45, rir: null },
      });
    }
    // Los segundos se siguen validando (PAR-40) y el error no nombra el RIR.
    const r = validarValores({ carga: "", reps: "601", rir: "" }, "segundos", "kg");
    expect(r).toEqual({ ok: false, errores: { reps: "Los segundos van de 0 a 600." } });
  });

  it("TST-F5-128 por segundos, sin segundos escritos no se guarda y el aviso dice que faltan", () => {
    for (const reps of ["", "  "]) {
      expect(validarValores({ carga: "", reps, rir: "" }, "segundos", "kg")).toEqual({
        ok: false,
        errores: { reps: "Faltan los segundos: escribí de 0 a 600." },
      });
    }
    // 0 s escritos es un valor válido (PAR-40): la persona lo eligió.
    expect(validarValores({ carga: "", reps: "0", rir: "" }, "segundos", "kg")).toMatchObject({ ok: true });
  });
});
