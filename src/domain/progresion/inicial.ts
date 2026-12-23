// REQ-F6-14 · REQ-F6-15 · TST-F6-038 · TST-F6-047 · TST-F6-048 · TST-F6-049 · TST-F6-050 · TASK-D3-04
// REQ-F6-14 · TST-F6-117 · TASK-D3-18
// Carga inicial de la primera vez en un ejercicio (D20, PAR-59, DES-D3-03 paso 2). Función pura.
import type { Centesimas, ContextoCarga, EjercicioCarga, Sugerencia } from "../tipos";
import { RANGOS } from "../validacion";
import { bajarAlPaso, kgTexto, TOPES } from "./topes";
import { cargaAltaPara } from "./zonas";

/** Factor de sexo de PAR-49 en milésimas. [SUPUESTO] "mujer" u "hombre"; otro valor o vacío = sin dato. */
export function factorSexo(sexo: string): number {
  const s = sexo.trim().toLowerCase();
  return s === "mujer" ? 700 : s === "hombre" ? 1000 : 850;
}

type Origen = { carga: Centesimas; motivo: string };

function origen(e: EjercicioCarga, c: ContextoCarga, dePrincipiante: number): Origen | { sinDato: string } {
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
  if (c.marca1RM !== null) {
    // Una marca fuera de 0–500 kg o no finita no se usa ni se reemplaza por otra regla: se pide el dato.
    if (!Number.isFinite(c.marca1RM) || c.marca1RM <= 0 || c.marca1RM > RANGOS.cargaMax) {
      return { sinDato: "tu marca de fuerza del test no es válida (va de 0 a 500 kg)" };
    }
    return { carga: Math.floor((c.marca1RM * 60) / 100), motivo: "el 60 % de tu 1RM estimado del test" };
  }
  // (3) Sin marca: principiante, la mínima (o `dePrincipiante`, D163); intermedio 30 % y avanzado 40 % del estándar × peso corporal × factor de sexo.
  const porcentaje = c.experiencia === "intermedio" ? 30 : c.experiencia === "avanzado" ? 40 : dePrincipiante;
  // (4) Sin estándar, el punto de partida del ejercicio (D157); sin ninguno de los dos o sin peso corporal: la mínima.
  const fraccion = e.estandar ?? e.partida ?? null;
  if (porcentaje > 0 && fraccion !== null && c.pesoCorporal !== null) {
    if (!Number.isFinite(c.pesoCorporal) || c.pesoCorporal < RANGOS.pesoMin || c.pesoCorporal > RANGOS.pesoMax) {
      return { sinDato: "tu peso corporal no es válido (va de 30 a 250 kg)" };
    }
    const pesoCentesimas = Math.round(c.pesoCorporal * 100);
    const carga = Math.floor((pesoCentesimas * fraccion * factorSexo(c.sexo) * porcentaje) / 100_000_000);
    return {
      carga,
      motivo:
        e.estandar !== null
          ? `el ${porcentaje} % del estándar de ${kgTexto(Math.round(e.estandar / 10))} × peso corporal (${c.pesoCorporal} kg)`
          : `tu nivel y tu peso corporal (${c.pesoCorporal} kg)`,
    };
  }
  return minima;
}

/** Datos de una sugerencia sin historial: nada calculado todavía. */
export function datosIniciales(rirExigido: number): Sugerencia["datos"] {
  return {
    base: null,
    referencia: null,
    rirExigido,
    estricto: false,
    seriesPlanificadas: 0,
    seriesUsadas: 0,
    marcadasParaRevision: [],
    relojAtrasado: false,
    dolorSinPatron: false,
    diasSinPatron: null,
    bajadas: [],
  };
}

/**
 * Sugerencia de la primera vez: hacia abajo al paso, nunca por debajo de la carga mínima del equipo. Con un peso corporal
 * o una marca fuera de PAR-40 devuelve "sin dato" (sin carga) y lo explica: nunca un número inventado. `dePrincipiante`: el
 * porcentaje para un principiante, 0 (la carga mínima) salvo que ya haya completado la versión sin pesas (D163).
 */
export function cargaInicial(e: EjercicioCarga, c: ContextoCarga, dePrincipiante = 0): Sugerencia {
  const rango = c.rutina === null ? { min: 0, max: 0 } : { min: c.rutina.repsMin, max: c.rutina.repsMax };
  const comunes = {
    repsMin: rango.min,
    repsMax: e.modo === "segundos" || c.rutina === null ? null : rango.max,
    segMax: e.modo === "segundos" && c.rutina !== null ? rango.max : null,
    regla: "primera-vez" as const,
    datos: datosIniciales(TOPES.normal.rir),
    topeSesion: null,
    topeSemana: null,
  };
  if (e.modo !== "kg") {
    return {
      ...comunes,
      carga: null,
      // D142 (REQ-F6-02): por segundos no se pide RIR, así que el texto no lo nombra.
      explicacion:
        e.modo === "segundos"
          ? "Primera vez en este ejercicio: sin carga en kg."
          : "Primera vez en este ejercicio: sin carga en kg. Ajustalo para terminar todas las series con 3 o más de RIR.",
    };
  }
  const o = origen(e, c, dePrincipiante);
  if ("sinDato" in o) {
    return {
      ...comunes,
      carga: null,
      regla: "sin-dato",
      explicacion: `Sin carga inicial: ${o.sinDato}. Corregilo o cargá la carga a mano.`,
    };
  }
  const carga = Math.min(RANGOS.cargaMax, Math.max(e.cargaMinima, bajarAlPaso(o.carga, e.paso)));
  return {
    ...comunes,
    carga,
    explicacion: `${kgTexto(carga)} kg: primera vez en este ejercicio, sale de ${o.motivo}. Ajustala para terminar todas las series con RIR 3 o más.`,
  };
}
