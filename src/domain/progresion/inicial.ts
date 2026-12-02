// REQ-F6-14 · REQ-F6-15 · TST-F6-038 · TST-F6-047 · TST-F6-048 · TST-F6-049 · TST-F6-050 · TASK-D3-04
// Carga inicial de la primera vez en un ejercicio (D20, PAR-59, DES-D3-03 paso 2). Función pura.
import type { Centesimas, ContextoCarga, EjercicioCarga, Sugerencia } from "../tipos";
import { bajarAlPaso, kgTexto, TOPES } from "./topes";
import { cargaAltaPara } from "./zonas";

/** Factor de sexo de PAR-49 en milésimas. [SUPUESTO] "mujer" u "hombre"; otro valor o vacío = sin dato. */
export function factorSexo(sexo: string): number {
  const s = sexo.trim().toLowerCase();
  return s === "mujer" ? 700 : s === "hombre" ? 1000 : 850;
}

type Origen = { carga: Centesimas; motivo: string };

function origen(e: EjercicioCarga, c: ContextoCarga): Origen {
  const minima: Origen = { carga: e.cargaMinima, motivo: "la carga mínima de tu equipo" };
  // (1) Zona declarada para ese ejercicio, o modo prudente.
  const enZona = cargaAltaPara(e, c.zonasDeclaradas).length > 0;
  if (enZona || c.modoPrudente) {
    return {
      ...minima,
      motivo: `${minima.motivo}, porque ${c.modoPrudente ? "el modo prudente está activo" : "tenés una zona sensible declarada para este ejercicio"}`,
    };
  }
  // (2) Marca de fuerza del test: 60 % del 1RM estimado.
  if (c.marca1RM !== null && c.marca1RM > 0) {
    return { carga: Math.floor((c.marca1RM * 60) / 100), motivo: "el 60 % de tu 1RM estimado del test" };
  }
  // (3) Sin marca: principiante, la mínima; intermedio 30 % y avanzado 40 % del estándar × peso corporal × factor de sexo.
  const porcentaje = c.experiencia === "intermedio" ? 30 : c.experiencia === "avanzado" ? 40 : 0;
  // (4) Sin estándar o sin peso corporal: la mínima.
  if (porcentaje > 0 && e.estandar !== null && c.pesoCorporal !== null && c.pesoCorporal > 0) {
    const pesoCentesimas = Math.round(c.pesoCorporal * 100);
    const carga = Math.floor((pesoCentesimas * e.estandar * factorSexo(c.sexo) * porcentaje) / 100_000_000);
    return {
      carga,
      motivo: `el ${porcentaje} % del estándar de ${kgTexto(Math.round(e.estandar / 10))} × peso corporal (${c.pesoCorporal} kg)`,
    };
  }
  return minima;
}

/** Sugerencia de la primera vez: hacia abajo al paso, nunca por debajo de la carga mínima del equipo. */
export function cargaInicial(e: EjercicioCarga, c: ContextoCarga): Sugerencia {
  const rango = c.rutina === null ? { min: 0, max: 0 } : { min: c.rutina.repsMin, max: c.rutina.repsMax };
  const datos: Sugerencia["datos"] = {
    base: null,
    referencia: null,
    rirExigido: TOPES.normal.rir,
    estricto: false,
    seriesPlanificadas: 0,
    seriesUsadas: 0,
    marcadasParaRevision: [],
    relojAtrasado: false,
    diasSinPatron: null,
    bajadas: [],
  };
  const comunes = {
    repsMin: rango.min,
    repsMax: e.modo === "segundos" || c.rutina === null ? null : rango.max,
    segMax: e.modo === "segundos" && c.rutina !== null ? rango.max : null,
    regla: "primera-vez" as const,
    datos,
    topeSesion: null,
    topeSemana: null,
  };
  if (e.modo !== "kg") {
    return {
      ...comunes,
      carga: null,
      explicacion:
        "Primera vez en este ejercicio: sin carga en kg. Ajustalo para terminar todas las series con 3 o más de RIR.",
    };
  }
  const o = origen(e, c);
  const carga = Math.max(e.cargaMinima, bajarAlPaso(o.carga, e.paso));
  return {
    ...comunes,
    carga,
    explicacion: `${kgTexto(carga)} kg: primera vez en este ejercicio, sale de ${o.motivo}. Ajustala para terminar todas las series con RIR 3 o más.`,
  };
}
