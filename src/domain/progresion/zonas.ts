// REQ-F6-08 · REQ-F6-09 · REQ-F6-11 · REQ-F6-12 · TST-F6-022 · TST-F6-023 · TST-F6-024 · TST-F6-025 · TST-F6-026 · TST-F6-027 · TST-F6-032 · TST-F6-033 · TST-F6-045 · TASK-D3-06
// Zonas declaradas y modo prudente (DES-D3-05, paso 4 de DES-D3-03). Funciones puras.
// El modo estricto sale de la etiqueta del ejercicio, no de la confirmación: confirmar "mantener" solo evita que se
// vuelva a preguntar; los topes siguen iguales.
import { diaLogico, diasEntre } from "../tiempo";
import type { Aptitud, Confirmacion, ContextoCarga, EjercicioCarga, Instante } from "../tipos";

/** Tipo de la confirmación de "mantener un ejercicio de carga alta". [SUPUESTO] el nombre lo fija F1/F4; acá se lee, no se crea. */
export const CONFIRMACION_MANTENER = "mantener-carga-alta";
/** Días de topes estrictos después de un desbloqueo (D12). */
export const DIAS_ESTRICTOS_DESBLOQUEO = 14;

/** Zonas declaradas para las que el ejercicio es de carga alta (etiquetas de la ficha o marcadas en un ejercicio propio). */
export function cargaAltaPara(ejercicio: Pick<EjercicioCarga, "cargaAltaPara">, zonas: readonly string[]): string[] {
  return ejercicio.cargaAltaPara.filter((z) => zonas.includes(z));
}

export type MotivoEstricto = "zona" | "prudente" | "desbloqueo";

/** Paso 4: estricto si hay etiqueta de carga alta para una zona declarada, modo prudente, o menos de 14 días de un desbloqueo. */
export function esModoEstricto(
  ejercicio: Pick<EjercicioCarga, "id" | "cargaAltaPara">,
  contexto: Pick<ContextoCarga, "zonasDeclaradas" | "modoPrudente" | "desbloqueos">,
  ahora: Instante,
): { estricto: boolean; motivos: MotivoEstricto[] } {
  const motivos: MotivoEstricto[] = [];
  if (cargaAltaPara(ejercicio, contexto.zonasDeclaradas).length > 0) motivos.push("zona");
  if (contexto.modoPrudente) motivos.push("prudente");
  const hoy = diaLogico(ahora);
  const reciente = contexto.desbloqueos.some(
    (d) => d.ejercicioId === ejercicio.id && diasEntre(diaLogico(d.fecha), hoy) < DIAS_ESTRICTOS_DESBLOQUEO,
  );
  if (reciente) motivos.push("desbloqueo");
  return { estricto: motivos.length > 0, motivos };
}

/** Modo prudente (REQ-F1-03): la última respuesta del cuestionario tiene algún sí y no hay confirmación del visto bueno médico. */
export function modoPrudenteActivo(aptitudes: readonly Aptitud[]): boolean {
  const ultima = [...aptitudes].sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).pop();
  if (ultima === undefined) return false;
  return ultima.respuestas.some(Boolean) && !ultima.vistoBuenoMedico;
}

export type EjercicioDeFicha = {
  id: string;
  cargaAltaPara: string[];
  /** Alternativas por zona (ids), en orden de preferencia (PAR-43). */
  alternativas: Record<string, string[]>;
};

/**
 * El filtro único (DES-D3-05): todo lo que la app propone pasa por acá. Saca los ejercicios de carga alta para una zona
 * declarada y los bloqueados, y respeta el orden de entrada.
 */
export function proponibles<T extends { id: string; cargaAltaPara: readonly string[] }>(
  candidatos: readonly T[],
  zonas: readonly string[],
  bloqueados: readonly string[],
): T[] {
  return candidatos.filter((e) => !e.cargaAltaPara.some((z) => zonas.includes(z)) && !bloqueados.includes(e.id));
}

export type MarcaCargaAlta = {
  ejercicioId: string;
  /** Zonas declaradas que chocan con el ejercicio, en orden alfabético. */
  zonas: string[];
  /** Mejor alternativa de la ficha que pasa el filtro único, o null si no queda ninguna. */
  alternativa: string | null;
  /** Falta que la persona confirme "mantener" (una vez por ejercicio, REQ-F6-08). */
  pedirConfirmacion: boolean;
};

/** Marca los ejercicios de carga alta que ya están en una rutina, con su alternativa. No reemplaza nada solo. */
export function marcarCargaAlta(
  rutina: readonly Pick<EjercicioDeFicha, "id" | "cargaAltaPara" | "alternativas">[],
  zonas: readonly string[],
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[],
  biblioteca: readonly EjercicioDeFicha[],
  bloqueados: readonly string[],
): MarcaCargaAlta[] {
  const permitidos = new Set(proponibles(biblioteca, zonas, bloqueados).map((e) => e.id));
  const marcas: MarcaCargaAlta[] = [];
  for (const e of rutina) {
    const choca = cargaAltaPara(e, zonas).sort();
    if (choca.length === 0) continue;
    const candidatas = choca.flatMap((z) => e.alternativas[z] ?? []);
    marcas.push({
      ejercicioId: e.id,
      zonas: choca,
      alternativa: candidatas.find((id) => permitidos.has(id)) ?? null,
      pedirConfirmacion: !confirmaciones.some((c) => c.tipo === CONFIRMACION_MANTENER && c.ejercicioId === e.id),
    });
  }
  return marcas;
}
