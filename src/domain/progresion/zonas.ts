// REQ-F6-08 · REQ-F6-09 · REQ-F6-11 · REQ-F6-12 · TST-F6-022 · TST-F6-023 · TST-F6-024 · TST-F6-025 · TST-F6-026 · TST-F6-027 · TST-F6-032 · TST-F6-033 · TST-F6-045 · TASK-D3-06 · REQ-F1-17 · TST-F1-061 · TASK-F1-08 · TST-F2-044 · TST-F2-045 · TST-F2-046 · TST-F2-047 · TASK-F2-14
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
 * Dolor en el pecho (REQ-F6-18): no es una zona que se cuide cambiando de ejercicio, es una señal de alarma. Corta la
 * sesión entera. Para las reglas por zona vale como "otra": no se sabe qué ejercicio lo evita.
 */
export const ZONA_PECHO = "pecho";

/** La zona guardada es una de la ficha (ni sin elegir, ni "otra", ni el pecho): con ella se puede cruzar y evitar. */
export const zonaConocida = (zona: string | null): zona is string =>
  zona !== null && zona !== ZONA_OTRA && zona !== ZONA_PECHO;

/**
 * Valor de antes de D113 (REQ-F1-17): `series.zonaDolor` y `confirmaciones.zona` guardan una sola zona por fila y no se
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
    if (!zonaConocida(s.zonaDolor) || !hayCorteDolor(s)) continue;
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
  /** Patrón de movimiento: la alternativa es siempre del mismo patrón; sin patrón no hay alternativa (REQ-F2-03). */
  patron?: string;
  /** Músculos que trabaja; el primero es el principal (preferencia de `elegirAlternativa`). */
  musculos?: readonly string[];
  /** Nivel de la ficha: con dolor, la alternativa no puede ser de un nivel más alto (REQ-F2-03). */
  nivel?: string;
  /** Equipo: con dolor en un ejercicio sin peso van primero las alternativas sin peso. */
  equipo?: string;
};

/** Lo que `elegirAlternativa` lee de una candidata. */
export type CandidataAlternativa = {
  id: string;
  patron?: string;
  musculos?: readonly string[];
  nivel?: string;
  equipo?: string;
  cargaAltaPara?: readonly string[];
};

const ORDEN_NIVEL: Readonly<Record<string, number>> = { principiante: 0, intermedio: 1, avanzado: 2 };

/**
 * La candidata no es más exigente que el ejercicio (REQ-F2-03, TASK-D3-25): su nivel no es más alto y no es de carga alta
 * para ninguna zona que el ejercicio no cargue. Un nivel que falta no se compara (las fichas siempre lo traen).
 */
export function noMasExigente(
  ejercicio: Pick<EjercicioDeFicha, "cargaAltaPara" | "nivel">,
  candidata: Pick<CandidataAlternativa, "cargaAltaPara" | "nivel">,
): boolean {
  const propio = ORDEN_NIVEL[ejercicio.nivel ?? ""];
  const suyo = ORDEN_NIVEL[candidata.nivel ?? ""];
  if (propio !== undefined && suyo !== undefined && suyo > propio) return false;
  return (candidata.cargaAltaPara ?? []).every((z) => ejercicio.cargaAltaPara.includes(z));
}

const SIN_PESO = "peso corporal";
/** Cuanto menor, más suave: zonas de carga alta y, si el ejercicio era sin peso, si la candidata agrega peso. */
function exigencia(ejercicio: Pick<EjercicioDeFicha, "equipo">, c: CandidataAlternativa): number {
  const agregaPeso = ejercicio.equipo === SIN_PESO && c.equipo !== undefined && c.equipo !== SIN_PESO;
  return (c.cargaAltaPara ?? []).length * 2 + (agregaPeso ? 1 : 0);
}

/**
 * Con dolor: las candidatas que no son más exigentes que el ejercicio y, de esas, solo las más suaves (las de menor
 * `exigencia`). El orden de las listas y de la biblioteca decide entre ellas.
 */
function lasMasSuaves<T extends CandidataAlternativa>(
  ejercicio: Pick<EjercicioDeFicha, "cargaAltaPara" | "nivel" | "equipo">,
  candidatas: readonly T[],
): T[] {
  const posibles = candidatas.filter((c) => noMasExigente(ejercicio, c));
  const minima = Math.min(...posibles.map((c) => exigencia(ejercicio, c)));
  return posibles.filter((c) => exigencia(ejercicio, c) === minima);
}

/**
 * La elección única de la alternativa (REQ-F2-03, DES-F2-02, DES-D3-05), compartida por `alternativaPara` y
 * `marcarCargaAlta`. `candidatos` llega ya filtrado (disponible, sin carga alta para ninguna zona a evitar, no bloqueado).
 * - Candidatas: las de `candidatos` distintas del ejercicio y **del mismo patrón**. Sin patrón, `null`.
 * - Con dolor (`zonas.dolor` con algo, o `porDolor` si el ejercicio está pausado) quedan solo las que no son más exigentes
 *   que el ejercicio y, de esas, las más suaves (`lasMasSuaves`); si no queda ninguna, `null`. Sin dolor (solo zonas
 *   declaradas) se miran todas, con su marca de nivel (D76).
 * - Listas que se miran, en orden y sin repetir zona: las de `zonas.dolor` (si el ejercicio no trae lista para esa zona,
 *   la de `respaldoDolor`, PAR-43) y después las de las zonas de `zonas.evitar` que el ejercicio carga, en el orden de su
 *   `cargaAltaPara`. Las listas de las zonas que no están entre las que se evitan no se miran.
 * - Resultado: (1) la primera candidata de esas listas que comparte el músculo principal (`musculos[0]`); (2) la primera
 *   candidata de esas listas; (3) la primera candidata en el orden de `candidatos` que comparte el músculo
 *   principal; si es el hombro anterior, antes las que lo tienen entre sus dos primeros músculos (D156); (4) la primera candidata en ese orden; (5) `null`. Nunca otro patrón. Sin `musculos`, se saltean (1) y (3).
 *   `[SUPUESTO]` la preferencia por el músculo principal.
 */
export function elegirAlternativa<T extends CandidataAlternativa>(
  ejercicio: Pick<
    EjercicioDeFicha,
    "id" | "cargaAltaPara" | "alternativas" | "patron" | "musculos" | "nivel" | "equipo"
  >,
  zonas: { dolor: readonly string[]; evitar: readonly string[]; porDolor?: boolean },
  candidatos: readonly T[],
  respaldoDolor: Readonly<Record<string, readonly string[] | undefined>> = {},
): T | null {
  const patron = ejercicio.patron;
  if (patron === undefined) return null;
  const delPatron = candidatos.filter((c) => c.id !== ejercicio.id && c.patron === patron);
  const hayDolor = zonas.dolor.length > 0 || zonas.porDolor === true;
  const mismos = hayDolor ? lasMasSuaves(ejercicio, delPatron) : delPatron;
  const porId = new Map(mismos.map((c) => [c.id, c]));
  const ordenZonas = [...new Set([...zonas.dolor, ...ejercicio.cargaAltaPara.filter((z) => zonas.evitar.includes(z))])];
  const deListas: T[] = [];
  for (const z of ordenZonas) {
    // Una zona del dolor que el ejercicio no declara usa la lista de respaldo (PAR-43) de esa zona.
    const lista = ejercicio.alternativas[z] ?? (zonas.dolor.includes(z) ? respaldoDolor[z] : undefined) ?? [];
    for (const id of lista) {
      const c = porId.get(id);
      if (c !== undefined) deListas.push(c);
    }
  }
  const principal = ejercicio.musculos?.[0];
  const mismoMusculo = (c: T) => principal !== undefined && (c.musculos ?? []).includes(principal);
  // Los presses de pecho planos y las flexiones suman el hombro anterior de tercero (D156): para cambiar un press de hombros
  // van después de los que lo trabajan más. Con los demás músculos alcanza con que lo trabaje.
  const loTrabajaMas = (c: T) =>
    mismoMusculo(c) && (principal !== "hombros anteriores" || (c.musculos ?? []).slice(0, 2).includes(principal));
  return (
    deListas.find(loTrabajaMas) ??
    deListas.find(mismoMusculo) ??
    deListas[0] ??
    mismos.find(loTrabajaMas) ??
    mismos.find(mismoMusculo) ??
    mismos[0] ??
    null
  );
}

/**
 * Zonas a evitar por un ejercicio pausado por dolor (`[SUPUESTO]`, TST-F2-047): del bloqueo no se guarda la zona, así que,
 * si el id del ejercicio está en `bloqueados`, se evitan todas las de su `cargaAltaPara` (fail-closed, como con el dolor en
 * "otra" zona). Si no está pausado, ninguna. Regla única de `alternativaPara` y `marcarCargaAlta`.
 */
export function zonasDelPausado(
  ejercicio: Pick<EjercicioDeFicha, "id" | "cargaAltaPara">,
  bloqueados: readonly string[],
): string[] {
  return bloqueados.includes(ejercicio.id) ? [...ejercicio.cargaAltaPara] : [];
}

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
  /** La que da `elegirAlternativa` con las zonas que chocan: siempre del mismo patrón; o null. */
  alternativa: string | null;
  /** Falta que la persona confirme "mantener" (una vez por ejercicio, REQ-F6-08). */
  pedirConfirmacion: boolean;
};

/**
 * Marca los ejercicios de carga alta que ya están en una rutina, con su alternativa. No reemplaza nada solo. La alternativa
 * sale de `elegirAlternativa` (la misma elección que `alternativaPara`) con las zonas declaradas que el ejercicio carga:
 * sus listas en el orden de `cargaAltaPara` del ejercicio, siempre del mismo patrón, primero las del mismo músculo
 * principal; si no queda ninguna del patrón en la biblioteca filtrada, o es un ejercicio propio (sin patrón), `null`. Si el
 * ejercicio está entre los `bloqueados` (pausado por dolor), las zonas a evitar suman todas las de su `cargaAltaPara`
 * (`zonasDelPausado`): las candidatas no cargan ninguna y la elección mira sus listas, igual que `alternativaPara`. El campo
 * `zonas` de la marca no cambia: son las declaradas que chocan.
 */
export function marcarCargaAlta(
  rutina: readonly Pick<
    EjercicioDeFicha,
    "id" | "cargaAltaPara" | "alternativas" | "patron" | "musculos" | "nivel" | "equipo"
  >[],
  zonas: readonly string[],
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[],
  biblioteca: readonly EjercicioDeFicha[],
  bloqueados: readonly string[],
): MarcaCargaAlta[] {
  const proponer = proponibles(biblioteca, zonas, bloqueados);
  const marcas: MarcaCargaAlta[] = [];
  for (const e of rutina) {
    const choca = cargaAltaPara(e, zonas);
    if (choca.length === 0) continue;
    // Pausado por dolor: además se evitan todas las zonas que carga, como en `alternativaPara` (TST-F2-047).
    const delPausado = zonasDelPausado(e, bloqueados);
    const evitar = delPausado.length === 0 ? choca : [...new Set([...choca, ...delPausado])];
    const candidatas = delPausado.length === 0 ? proponer : proponibles(proponer, delPausado, []);
    marcas.push({
      ejercicioId: e.id,
      zonas: [...choca].sort(),
      // REQ-F2-03, DES-D3-05, D94: un ejercicio propio llega sin patrón y queda sin sugerencia.
      alternativa: elegirAlternativa(e, { dolor: [], evitar, porDolor: delPausado.length > 0 }, candidatas)?.id ?? null,
      pedirConfirmacion: !confirmaciones.some((c) => c.tipo === CONFIRMACION_MANTENER && c.ejercicioId === e.id),
    });
  }
  return marcas;
}
