// REQ-F2-02 · REQ-F2-03 · REQ-F6-04 · TST-F2-003 · TST-F2-004 · TST-F2-005 · TST-F2-006 · TST-F2-026 · TST-F2-027 · TST-F2-028 · TST-F2-029 · TASK-F2-02 · TASK-F2-04 · TASK-F2-05 · REQ-F1-17 · TST-F1-061 · TASK-F1-08 · TASK-D1-06 · TST-F2-044 · TST-F2-045 · TST-F2-046 · TST-F2-047 · TASK-F2-14
// `disponible` y `alternativaPara` (DES-F2-02). Funciones puras: el mismo filtro lo usan el armador, las alternativas y
// las recomendaciones.
import { ALTERNATIVAS_PAR43, BIBLIOTECA } from "../catalogo/biblioteca";
import { elegirAlternativa, proponibles, zonasDe, zonasDelPausado } from "./progresion/zonas";
import { entrenaSinEquipo, SIN_BANCO } from "./puedeEntrenar";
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
 * `[SUPUESTO D154]` Los de casa que no se hacen sin un banco o un cajón firme. Los que salen con una silla, un escalón o el
 * piso (el remo a una mano, la elevación de talones, los estiramientos) no están.
 */
export const PIDEN_BANCO: ReadonlySet<string> = new Set(
  [7, 10, 19, 26, 27, 35, 40, 71, 187, 195, 236, 238, 244, 247, 251].map((n) => `EJ-${String(n).padStart(3, "0")}`),
);

/** Fuera del gimnasio, y la persona dijo que no tiene banco. */
export const leFaltaBanco = (ejercicio: Pick<Ejercicio, "id">, perfil: PerfilDisponible): boolean =>
  perfil.lugar !== "gimnasio" && perfil.equipo.includes(SIN_BANCO) && PIDEN_BANCO.has(ejercicio.id);

/** `[SUPUESTO D156]` Las dominadas asistidas piden la banda además de la barra: sin ella son dominadas. */
export const PIDEN_BANDA: ReadonlySet<string> = new Set(["EJ-046"]);

/** Fuera del gimnasio, y la persona no declaró bandas. */
export const leFaltaBanda = (ejercicio: Pick<Ejercicio, "id">, perfil: PerfilDisponible): boolean =>
  perfil.lugar !== "gimnasio" && !perfil.equipo.includes("bandas") && PIDEN_BANDA.has(ejercicio.id);

/** Figuran como peso corporal, pero piden una pelota: quien entrena sin equipo no la tiene (D164). */
export const PIDEN_PELOTA: ReadonlySet<string> = new Set(["EJ-188", "EJ-193"]);

/** Se hacen con una mochila cargada con lo que haya en casa (D164). */
export const PIDEN_MOCHILA: ReadonlySet<string> = new Set(["EJ-258", "EJ-259", "EJ-260", "EJ-263"]);

/** En el gimnasio o con mancuernas hay peso medido para lo mismo: la app no propone la mochila, pero se puede elegir. */
export const mochilaDeMas = (ejercicio: Pick<Ejercicio, "id">, perfil: PerfilDisponible): boolean =>
  (perfil.lugar === "gimnasio" || perfil.equipo.includes("mancuernas")) && PIDEN_MOCHILA.has(ejercicio.id);

/** Los "con o sin mancuernas": figuran como peso corporal y suman kg a quien tiene con qué (D156). */
export const MANCUERNA_OPCIONAL: ReadonlySet<string> = new Set(["EJ-004", "EJ-008"]);

/** Fuera del gimnasio y sin mancuernas, un ejercicio "con o sin mancuernas" se hace sin peso: por repeticiones (D156). */
export const vaSinPeso = (ejercicio: Pick<Ejercicio, "id">, perfil: PerfilDisponible): boolean =>
  perfil.lugar !== "gimnasio" && !perfil.equipo.includes("mancuernas") && MANCUERNA_OPCIONAL.has(ejercicio.id);

/**
 * El lugar coincide (o es "gimnasio y casa") y, en casa, el equipo del ejercicio está entre el declarado. Peso corporal
 * siempre. [SUPUESTO] En el gimnasio hay todo el equipo de la biblioteca (también bandas y barra de dominadas). Con la
 * máquina multiuso en casa, también lo de `EN_MULTIUSO` y lo de polea (D65).
 */
export function disponible(ejercicio: Pick<Ejercicio, "id" | "lugar" | "equipo">, perfil: PerfilDisponible): boolean {
  if (leFaltaBanco(ejercicio, perfil) || leFaltaBanda(ejercicio, perfil)) return false;
  if (entrenaSinEquipo(perfil) && PIDEN_PELOTA.has(ejercicio.id)) return false;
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
 * Alternativa a un ejercicio (REQ-F2-03, DES-F2-02). Zonas a evitar: las declaradas más la del dolor recién reportado y,
 * si el propio ejercicio está entre los `bloqueados` (pausado por dolor), todas las de su `cargaAltaPara` (`zonasDelPausado`): del
 * bloqueo no se guarda la zona, así que se evita todo lo que carga, como con el dolor en "otra" zona (`[SUPUESTO]`, TST-F2-047).
 * Candidatas: las disponibles con el lugar y el equipo, sin carga alta para ninguna zona a evitar, no bloqueadas,
 * distintas del ejercicio y del mismo patrón. Se miran las listas de la zona del dolor (si el ejercicio no trae lista
 * para ella, la de PAR-43) y después las de las zonas a evitar que el ejercicio carga, en el orden de su `cargaAltaPara`;
 * las de las zonas que la persona no declaró no se miran. Gana la primera de esas listas que comparte el músculo
 * principal; si no, la primera de esas listas; si no, la primera de la biblioteca que comparte el músculo principal; si no,
 * la primera de la biblioteca; si no, `null`. Nunca otro patrón (`elegirAlternativa`). Con dolor (zona del dolor o ejercicio
 * pausado) solo entran las que no son más exigentes que el ejercicio y, de esas, las más suaves (TASK-D3-25).
 */
export function alternativaPara(
  ejercicio: Pick<Ejercicio, "id" | "patron" | "alternativas" | "cargaAltaPara"> & {
    musculos?: readonly string[];
    nivel?: string;
    equipo?: string;
  },
  zonas: readonly string[],
  perfil: PerfilDisponible,
  bloqueados: readonly string[],
  zonaDolor?: string | null,
  biblioteca: readonly EjercicioBase[] = BIBLIOTECA,
): EjercicioBase | null {
  // Una zona de dolor guardada antes de D113 ("codo y muñeca") cuenta para las dos zonas (REQ-F1-17, `zonasDe`).
  const delDolor = zonaDolor === undefined || zonaDolor === null ? [] : zonasDe(zonaDolor);
  // Fail-closed: un ejercicio bloqueado por dolor no guarda la zona; se evitan todas las que carga (TST-F2-047).
  const delBloqueo = zonasDelPausado(ejercicio, bloqueados);
  const evitar = [...new Set([...zonas, ...delDolor, ...delBloqueo])];
  // Primero el patrón: la alternativa nunca es de otro (`elegirAlternativa`), así no se revisa toda la biblioteca.
  const delPatron = biblioteca.filter((e) => e.patron === ejercicio.patron);
  const posibles = proponibles(disponiblesPara(delPatron, perfil), evitar, bloqueados);
  const porDolor = bloqueados.includes(ejercicio.id);
  return elegirAlternativa(ejercicio, { dolor: delDolor, evitar, porDolor }, posibles, ALTERNATIVAS_PAR43);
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
