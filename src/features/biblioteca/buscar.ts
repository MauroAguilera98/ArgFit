// REQ-F4-22 · TST-F4-060 · TASK-F4-10 · TASK-D1-06
// REQ-F2-04 · REQ-F2-07 · TST-F2-008 · TST-F2-009 · TASK-F2-02
// Búsqueda por nombre sin mayúsculas ni tildes y filtros combinados con Y (DES-F2-03). Pura y en memoria.
import { gruposDeEjercicio } from "../../domain/gruposMusculares";
import { ZONA_NINGUNA } from "../../domain/puedeEntrenar";
import type { Ejercicio, EjercicioBase, EjercicioPropio } from "../../domain/tipos";

/** Minúsculas y sin tildes ni diacríticos: "Jalón" y "jalon" son lo mismo. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export type Filtros = {
  tipo?: string;
  patron?: string;
  musculo?: string;
  equipo?: string;
  /** Zona de movilidad. [SUPUESTO] es el `patron` de los ejercicios de movilidad (cadera, hombros, etc.). */
  zona?: string;
};
/** Los filtros de la biblioteca más el de grupo muscular del panel del creador (DES-F4-07). */
export type FiltrosConGrupo = Filtros & {
  /** Deja los ejercicios cuyo grupo principal es uno de estos. Vacío = todos. */
  grupos?: readonly string[];
};

type Entrada = { ejercicio: EjercicioBase; nombre: string; musculos: string[]; grupo: string | null };
export type Indice = readonly Entrada[];

/** Se arma una vez al cargar la biblioteca. */
export function crearIndice(lista: readonly EjercicioBase[]): Indice {
  return lista.map((ejercicio) => ({
    ejercicio,
    nombre: normalizar(ejercicio.nombre),
    musculos: ejercicio.musculos.map(normalizar),
    // Un ejercicio de fuerza sin músculos (los propios) no tiene grupo: queda afuera cuando se filtra por grupo.
    grupo:
      ejercicio.tipo === "fuerza" && ejercicio.musculos.length === 0 ? null : gruposDeEjercicio(ejercicio).principal,
  }));
}

export function buscar(indice: Indice, texto: string, filtros: FiltrosConGrupo = {}): EjercicioBase[] {
  const q = normalizar(texto);
  const grupos = filtros.grupos ?? [];
  const musculo = filtros.musculo === undefined || filtros.musculo === "" ? null : normalizar(filtros.musculo);
  return indice
    .filter((e) => {
      const x = e.ejercicio;
      if (q !== "" && !e.nombre.includes(q)) return false;
      if (filtros.tipo && x.tipo !== filtros.tipo) return false;
      if (filtros.patron && x.patron !== filtros.patron) return false;
      if (filtros.equipo && x.equipo !== filtros.equipo) return false;
      if (filtros.zona && !(x.tipo === "movilidad" && x.patron === filtros.zona)) return false;
      if (musculo !== null && !e.musculos.includes(musculo)) return false;
      if (grupos.length > 0 && (e.grupo === null || !grupos.includes(e.grupo))) return false;
      return true;
    })
    .map((e) => e.ejercicio);
}

/** Valores distintos de cada filtro, ordenados, para armar las listas. */
export function opcionesDeFiltros(lista: readonly EjercicioBase[]) {
  const unicos = (f: (e: EjercicioBase) => string[]) =>
    [...new Set(lista.flatMap(f))].sort((a, b) => a.localeCompare(b, "es"));
  return {
    tipo: unicos((e) => [e.tipo]),
    patron: unicos((e) => [e.patron]),
    musculo: unicos((e) => e.musculos),
    equipo: unicos((e) => [e.equipo]),
    zona: unicos((e) => (e.tipo === "movilidad" ? [e.patron] : [])),
  };
}

/**
 * Un ejercicio propio como ficha mínima para la lista y la búsqueda (REQ-F2-07). [SUPUESTO] Sin pasos ni textos
 * (los escribe la persona solo si el diseño lo pide), lugar "gimnasio y casa" y nivel principiante.
 */
export function propioComoFicha(p: EjercicioPropio): Ejercicio {
  const conCarga = p.equipo !== "peso corporal" && p.paso > 0;
  return {
    id: p.id,
    nombre: p.nombre,
    tipo: p.tipo,
    patron: p.patron,
    musculos: [],
    equipo: equipoDePropio(p.equipo),
    lugar: "gimnasio y casa",
    nivel: "principiante",
    // "ninguna" es la respuesta explícita de que no carga zonas: la ficha no marca ninguna.
    cargaAltaPara: p.zonasCargaAlta.filter((z) => z !== ZONA_NINGUNA),
    // [SUPUESTO] Un propio por repeticiones con equipo que lleva carga (todo menos peso corporal) va en kg y usa su paso;
    // con peso corporal va en reps, sin carga. Por segundos siempre va en segundos.
    paso: p.modo === "segundos" ? "segundos" : conCarga ? p.paso : "reps",
    cargaMinima: p.modo !== "segundos" && conCarga ? p.paso : 0,
    alternativas: {},
    pasos: [],
    errores: [],
    cuandoParar: "Pará si el dolor llega a 4 de 10 o más, o si es punzante.",
  };
}

const EQUIPOS = ["barra", "mancuernas", "peso corporal", "bandas", "máquina", "polea", "barra de dominadas"] as const;
function equipoDePropio(equipo: string): Ejercicio["equipo"] {
  return EQUIPOS.find((e) => e === equipo) ?? "peso corporal";
}
