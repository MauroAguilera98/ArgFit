// REQ-F2-02 · REQ-F2-03 · REQ-F6-04 · TST-F2-003 · TST-F2-004 · TST-F2-005 · TST-F2-006 · TASK-F2-02
// `disponible` y `alternativaPara` (DES-F2-02). Funciones puras: el mismo filtro lo usan el armador, las alternativas y
// las recomendaciones.
import { ALTERNATIVAS_PAR43, BIBLIOTECA } from "../catalogo/biblioteca";
import { proponibles } from "./progresion/zonas";
import type { Ejercicio, Perfil } from "./tipos";

export type PerfilDisponible = Pick<Perfil, "lugar" | "equipo">;

/**
 * El lugar coincide (o es "gimnasio y casa") y, en casa, el equipo del ejercicio está entre el declarado. Peso corporal
 * siempre. [SUPUESTO] En el gimnasio hay todo el equipo de la biblioteca (también bandas y barra de dominadas). Con la
 * máquina multiuso en casa, también lo de `EN_MULTIUSO` y lo de polea (D65).
 */
/** La máquina multiuso de casa (D65): equipo declarado, no un equipo de la biblioteca. */
export const MAQUINA_MULTIUSO = "máquina multiuso";

/**
 * [SUPUESTO] Lo que se puede hacer en una máquina multiuso de casa (multigimnasio): todo lo de polea (alta y baja) y estas
 * estaciones comunes: extensión de cuádriceps, curl femoral y press de pecho. La prensa, las paralelas, los talones, la
 * abducción, el press de hombros y la bicicleta no se dan por incluidos.
 */
export const EN_MULTIUSO: readonly string[] = ["EJ-011", "EJ-022", "EJ-028"];

const enMultiuso = (e: Pick<Ejercicio, "equipo"> & { id?: string }) =>
  e.equipo === "polea" || (e.id !== undefined && EN_MULTIUSO.includes(e.id));

export function disponible(
  ejercicio: Pick<Ejercicio, "lugar" | "equipo"> & { id?: string },
  perfil: PerfilDisponible,
): boolean {
  if (ejercicio.equipo === "peso corporal") return true;
  if (perfil.lugar === "gimnasio") return true;
  if (perfil.equipo.includes(MAQUINA_MULTIUSO) && enMultiuso(ejercicio)) return true;
  if (ejercicio.lugar === "gimnasio") return false;
  return perfil.equipo.includes(ejercicio.equipo);
}

/**
 * Alternativa a un ejercicio: de `alternativas[zona]` (primero la zona del dolor, después las del propio ejercicio) la
 * primera disponible (si el ejercicio no trae lista para la zona del dolor, la de PAR-43), sin carga alta para ninguna zona a evitar (las declaradas más la del dolor) y no bloqueada; si
 * ninguna, la primera del mismo patrón con las mismas condiciones, en el orden de la biblioteca; si ninguna, `null`.
 */
export function alternativaPara(
  ejercicio: Pick<Ejercicio, "id" | "patron" | "alternativas" | "cargaAltaPara">,
  zonas: readonly string[],
  perfil: PerfilDisponible,
  bloqueados: readonly string[],
  zonaDolor?: string | null,
  biblioteca: readonly Ejercicio[] = BIBLIOTECA,
): Ejercicio | null {
  const evitar = zonaDolor === undefined || zonaDolor === null ? [...zonas] : [...new Set([...zonas, zonaDolor])];
  const ordenZonas = [
    ...(zonaDolor === undefined || zonaDolor === null ? [] : [zonaDolor]),
    ...ejercicio.cargaAltaPara.filter((z) => z !== zonaDolor),
    ...Object.keys(ejercicio.alternativas).filter((z) => z !== zonaDolor && !ejercicio.cargaAltaPara.includes(z)),
  ];
  const posibles = proponibles(
    biblioteca.filter((e) => e.id !== ejercicio.id && disponible(e, perfil)),
    evitar,
    bloqueados,
  );
  const porId = new Map(posibles.map((e) => [e.id, e]));
  for (const z of ordenZonas) {
    // Una zona del dolor que el ejercicio no declara usa la lista de PAR-43 de esa zona.
    const lista = ejercicio.alternativas[z] ?? (z === zonaDolor ? ALTERNATIVAS_PAR43[z] : undefined) ?? [];
    for (const id of lista) {
      const e = porId.get(id);
      if (e !== undefined) return e;
    }
  }
  return posibles.find((e) => e.patron === ejercicio.patron) ?? null;
}
