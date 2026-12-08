// REQ-F6-08 · REQ-F6-09 · REQ-F6-11 · REQ-F6-12 · TST-F6-022 · TST-F6-023 · TST-F6-024 · TST-F6-025 · TST-F6-026 · TST-F6-027 · TST-F6-032 · TST-F6-033 · TST-F6-045 · TASK-D3-06 · REQ-F1-17 · TST-F1-061 · TASK-F1-08
// Zonas declaradas y modo prudente (DES-D3-05, paso 4 de DES-D3-03). Funciones puras.
// El modo estricto sale de la etiqueta del ejercicio, no de la confirmación: confirmar "mantener" solo evita que se
// vuelva a preguntar; los topes siguen iguales.
import { diaLogico, diasEntre } from "../tiempo";
import type { Aptitud, Confirmacion, ContextoCarga, EjercicioCarga, Instante, Serie } from "../tipos";
import { hayCorteDolor } from "./bajadas";

/** Tipo de la confirmación de "mantener un ejercicio de carga alta". [SUPUESTO] el nombre lo fija F1/F4; acá se lee, no se crea. */
export const CONFIRMACION_MANTENER = "mantener-carga-alta";
/** Días de topes estrictos después de un desbloqueo (D12). */
export const DIAS_ESTRICTOS_DESBLOQUEO = 14;

/** Zonas declaradas para las que el ejercicio es de carga alta (etiquetas de la ficha o marcadas en un ejercicio propio). */
export function cargaAltaPara(ejercicio: Pick<EjercicioCarga, "cargaAltaPara">, zonas: readonly string[]): string[] {
  return ejercicio.cargaAltaPara.filter((z) => zonas.includes(z));
}

/** Días de topes estrictos después de un dolor en una zona no declarada (D38): el día 14 todavía cuenta. */
export const DIAS_ESTRICTOS_DOLOR_ZONA = 14;
/** "Otra zona": la persona no supo decir dónde dolió. No es una zona de la ficha. */
export const ZONA_OTRA = "otra";

/**
 * Valor de antes de D110 (REQ-F1-17): `series.zonaDolor` y `confirmaciones.zona` guardan una sola zona por fila y no se
 * parten en dos al migrar (DES-D2-08). Las pantallas ya no lo ofrecen; solo se lee a través de `zonasDe`.
 */
export const ZONA_CODO_MUNECA_ANTERIOR = "codo y muñeca";

/** Las zonas a las que se refiere una zona guardada: la anterior "codo y muñeca" cuenta para las dos (DES-F1-06). */
export function zonasDe(zona: string): string[] {
  return zona === ZONA_CODO_MUNECA_ANTERIOR ? ["codo", "muñeca"] : [zona];
}

export type DolorZona = NonNullable<ContextoCarga["zonasDolor"]>[number];

/**
 * Las zonas que no declaró y en las que le dolió de verdad (4 o más o punzante, PAR-34), con la fecha de la última serie.
 * Sale de lo ya guardado (`zonaDolor` de las series): no hay un dato nuevo que guardar.
 */
export function zonasDolorNoDeclaradas(series: readonly Serie[], declaradas: readonly string[]): DolorZona[] {
  const ultimas = new Map<string, Instante>();
  for (const s of series) {
    if (s.zonaDolor === null || s.zonaDolor === ZONA_OTRA || !hayCorteDolor(s)) continue;
    // Un dolor guardado en la zona combinada anterior cuenta para el codo y para la muñeca, cada una si no está declarada.
    for (const zona of zonasDe(s.zonaDolor)) {
      if (declaradas.includes(zona)) continue;
      ultimas.set(zona, Math.max(ultimas.get(zona) ?? s.confirmadaEn, s.confirmadaEn));
    }
  }
  return [...ultimas].map(([zona, fecha]) => ({ zona, fecha })).sort((a, b) => (a.zona < b.zona ? -1 : 1));
}

/** Las zonas de `zonasDolor` cuyo dolor sigue dentro de los 14 días (D38). */
export function zonasDolorVigentes(lista: readonly DolorZona[], ahora: Instante): string[] {
  const hoy = diaLogico(ahora);
  return [
    ...new Set(lista.filter((d) => diasEntre(diaLogico(d.fecha), hoy) <= DIAS_ESTRICTOS_DOLOR_ZONA).map((d) => d.zona)),
  ];
}

export type MotivoEstricto = "zona" | "prudente" | "desbloqueo" | "dolor-zona";

/** Paso 4: estricto si hay etiqueta de carga alta para una zona declarada, modo prudente, o menos de 14 días de un desbloqueo. */
export function esModoEstricto(
  ejercicio: Pick<EjercicioCarga, "id" | "cargaAltaPara">,
  contexto: Pick<ContextoCarga, "zonasDeclaradas" | "modoPrudente" | "desbloqueos" | "zonasDolor">,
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
  // D38: dolor en una zona que no declaró, hace 14 días o menos, y el ejercicio carga alto esa zona.
  const doleCerca = (contexto.zonasDolor ?? []).some(
    (d) => ejercicio.cargaAltaPara.includes(d.zona) && diasEntre(diaLogico(d.fecha), hoy) <= DIAS_ESTRICTOS_DOLOR_ZONA,
  );
  if (doleCerca && !motivos.includes("zona")) motivos.push("dolor-zona");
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
  /** Patrón de movimiento: con él se busca una alternativa cuando ninguna de la ficha sirve (REQ-F2-03). */
  patron?: string;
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
  /** Mejor alternativa de la ficha que pasa el filtro único; si no hay, la primera del mismo patrón que lo pasa; o null. */
  alternativa: string | null;
  /** Falta que la persona confirme "mantener" (una vez por ejercicio, REQ-F6-08). */
  pedirConfirmacion: boolean;
};

/** Marca los ejercicios de carga alta que ya están en una rutina, con su alternativa. No reemplaza nada solo. */
export function marcarCargaAlta(
  rutina: readonly Pick<EjercicioDeFicha, "id" | "cargaAltaPara" | "alternativas" | "patron">[],
  zonas: readonly string[],
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[],
  biblioteca: readonly EjercicioDeFicha[],
  bloqueados: readonly string[],
): MarcaCargaAlta[] {
  const proponer = proponibles(biblioteca, zonas, bloqueados);
  const permitidos = new Set(proponer.map((e) => e.id));
  const marcas: MarcaCargaAlta[] = [];
  for (const e of rutina) {
    const choca = cargaAltaPara(e, zonas).sort();
    if (choca.length === 0) continue;
    const candidatas = choca.flatMap((z) => e.alternativas[z] ?? []);
    marcas.push({
      ejercicioId: e.id,
      zonas: choca,
      // Primero las de la ficha; si ninguna pasa el filtro único, la primera del mismo patrón que sí lo pasa, en el orden
      // de la biblioteca (REQ-F2-03, DES-D3-05, D94). Un ejercicio propio llega sin patrón y queda sin sugerencia.
      alternativa:
        candidatas.find((id) => permitidos.has(id)) ??
        (e.patron === undefined ? undefined : proponer.find((x) => x.patron === e.patron && x.id !== e.id)?.id) ??
        null,
      pedirConfirmacion: !confirmaciones.some((c) => c.tipo === CONFIRMACION_MANTENER && c.ejercicioId === e.id),
    });
  }
  return marcas;
}
