// REQ-F2-02 · REQ-F2-03 · REQ-F6-04 · TST-F2-003 · TST-F2-004 · TST-F2-005 · TST-F2-006 · TST-F2-026 · TST-F2-027 · TST-F2-028 · TST-F2-029 · TASK-F2-02 · TASK-F2-04 · TASK-F2-05 · REQ-F1-17 · TST-F1-061 · TASK-F1-08 · TASK-D1-06
// `disponible` y `alternativaPara` (DES-F2-02). Funciones puras: el mismo filtro lo usan el armador, las alternativas y
// las recomendaciones.
import { ALTERNATIVAS_PAR43, BIBLIOTECA } from "../catalogo/biblioteca";
import { proponibles, zonasDe } from "./progresion/zonas";
import type { Ejercicio, EjercicioBase, NivelEjercicio, Perfil } from "./tipos";

export type PerfilDisponible = Pick<Perfil, "lugar" | "equipo">;

/** La máquina multiuso de casa (D65): equipo declarado, no un equipo de la biblioteca. */
export const MAQUINA_MULTIUSO = "máquina multiuso";

/**
 * [SUPUESTO] Lo que se puede hacer en una máquina multiuso de casa (multigimnasio): todo lo de polea (alta y baja) y estas
 * estaciones comunes: extensión de cuádriceps, curl femoral y press de pecho. La prensa, las paralelas, los talones, la
 * abducción, el press de hombros y la bicicleta no se dan por incluidos.
 */
export const EN_MULTIUSO: readonly string[] = ["EJ-011", "EJ-022", "EJ-028"];

const enMultiuso = (e: Pick<Ejercicio, "id" | "equipo">) => e.equipo === "polea" || EN_MULTIUSO.includes(e.id);

/**
 * El lugar coincide (o es "gimnasio y casa") y, en casa, el equipo del ejercicio está entre el declarado. Peso corporal
 * siempre. [SUPUESTO] En el gimnasio hay todo el equipo de la biblioteca (también bandas y barra de dominadas). Con la
 * máquina multiuso en casa, también lo de `EN_MULTIUSO` y lo de polea (D65).
 */
export function disponible(ejercicio: Pick<Ejercicio, "id" | "lugar" | "equipo">, perfil: PerfilDisponible): boolean {
  if (ejercicio.equipo === "peso corporal") return true;
  if (perfil.lugar === "gimnasio") return true;
  if (perfil.equipo.includes(MAQUINA_MULTIUSO) && enMultiuso(ejercicio)) return true;
  if (ejercicio.lugar === "gimnasio") return false;
  return perfil.equipo.includes(ejercicio.equipo);
}

/** Remo invertido en barra baja: pide barra de dominadas en casa (DES-F4-01) `[SUPUESTO]`. */
export const ID_REMO_INVERTIDO = "EJ-065";

/**
 * El remo invertido figura como peso corporal, pero fuera del gimnasio pide la barra de dominadas declarada. Regla única
 * para el armador (`proponible`) y las alternativas.
 */
export function remoInvertidoSinBarra(ejercicio: Pick<Ejercicio, "id">, perfil: PerfilDisponible): boolean {
  return (
    ejercicio.id === ID_REMO_INVERTIDO && perfil.lugar !== "gimnasio" && !perfil.equipo.includes("barra de dominadas")
  );
}

/** Los ejercicios de la biblioteca que la persona puede hacer con su lugar y equipo: filtro único de REQ-F2-02. */
export function disponiblesPara<T extends Pick<Ejercicio, "id" | "lugar" | "equipo">>(
  biblioteca: readonly T[],
  perfil: PerfilDisponible,
): T[] {
  return biblioteca.filter((e) => disponible(e, perfil) && !remoInvertidoSinBarra(e, perfil));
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
  biblioteca: readonly EjercicioBase[] = BIBLIOTECA,
): EjercicioBase | null {
  // Una zona de dolor guardada antes de D113 ("codo y muñeca") cuenta para las dos zonas (REQ-F1-17, `zonasDe`).
  const delDolor = zonaDolor === undefined || zonaDolor === null ? [] : zonasDe(zonaDolor);
  const evitar = [...new Set([...zonas, ...delDolor])];
  const ordenZonas = [
    ...delDolor,
    ...ejercicio.cargaAltaPara.filter((z) => !delDolor.includes(z)),
    ...Object.keys(ejercicio.alternativas).filter((z) => !delDolor.includes(z) && !ejercicio.cargaAltaPara.includes(z)),
  ];
  const posibles = proponibles(
    disponiblesPara(biblioteca, perfil).filter((e) => e.id !== ejercicio.id),
    evitar,
    bloqueados,
  );
  const porId = new Map(posibles.map((e) => [e.id, e]));
  for (const z of ordenZonas) {
    // Una zona del dolor que el ejercicio no declara usa la lista de PAR-43 de esa zona.
    const lista = ejercicio.alternativas[z] ?? (delDolor.includes(z) ? ALTERNATIVAS_PAR43[z] : undefined) ?? [];
    for (const id of lista) {
      const e = porId.get(id);
      if (e !== undefined) return e;
    }
  }
  return posibles.find((e) => e.patron === ejercicio.patron) ?? null;
}

export type MarcaDeNivel = { texto: "Intermedio" | "Avanzado"; tono: "amarillo" | "rojo" };

/**
 * Marca de nivel de una alternativa (D76): la alternativa se ofrece igual, pero si es de un nivel más alto que el que
 * declaró la persona lleva el nombre de ese nivel. Principiante con intermedio → "Intermedio" amarillo; principiante con
 * avanzado → "Avanzado" rojo; intermedio con avanzado → "Avanzado" amarillo; el resto, sin marca. `[SUPUESTO]` La
 * biblioteca todavía no tiene ejercicios avanzados: la marca "Avanzado" queda lista para cuando los haya.
 */
export function marcaDeNivel(experiencia: string, nivelDelEjercicio: NivelEjercicio | "avanzado"): MarcaDeNivel | null {
  if (experiencia === "principiante") {
    if (nivelDelEjercicio === "intermedio") return { texto: "Intermedio", tono: "amarillo" };
    if (nivelDelEjercicio === "avanzado") return { texto: "Avanzado", tono: "rojo" };
    return null;
  }
  if (experiencia === "intermedio" && nivelDelEjercicio === "avanzado") return { texto: "Avanzado", tono: "amarillo" };
  return null;
}
