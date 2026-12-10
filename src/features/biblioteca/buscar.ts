// REQ-F2-04 · TST-F2-063 · TST-F2-064 · TASK-F2-17
// REQ-F4-22 · TST-F4-060 · TASK-F4-10 · TASK-D1-06
// REQ-F2-04 · REQ-F2-07 · TST-F2-008 · TST-F2-009 · TASK-F2-02 · TST-F2-048 · TST-F2-049 · TASK-F2-15
// Búsqueda por nombre sin mayúsculas ni tildes y filtros combinados con Y (DES-F2-03). Pura y en memoria.
import { gruposDeEjercicio } from "../../domain/gruposMusculares";
import { ZONA_NINGUNA } from "../../domain/puedeEntrenar";
import type { Ejercicio, EjercicioBase, EjercicioPropio } from "../../domain/tipos";
import { partesDeEjercicio } from "./partesDelCuerpo";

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
  /** Patrón de movimiento de los ejercicios de fuerza. */
  patron?: string;
  /** Parte del cuerpo: reúne los músculos y la zona de movilidad (DES-F2-03). */
  parte?: string;
  equipo?: string;
};
/** Los filtros de la biblioteca más el de grupo muscular del panel del creador (DES-F4-07). */
export type FiltrosConGrupo = Filtros & {
  /** Deja los ejercicios cuyo grupo principal es uno de estos. Vacío = todos. */
  grupos?: readonly string[];
};

type Entrada = {
  ejercicio: EjercicioBase;
  nombre: string;
  /** Partes del cuerpo del ejercicio, tal como se ofrecen en el filtro. */
  partes: string[];
  /** Las mismas partes, normalizadas, para comparar. */
  partesN: string[];
  /** Equipo, músculos y partes del cuerpo, normalizados: lo que compara la búsqueda "todo" además del nombre (DES-F2-03). */
  donde: string[];
  grupo: string | null;
};
export type Indice = readonly Entrada[];

/** Se arma una vez al cargar la biblioteca. */
export function crearIndice(lista: readonly EjercicioBase[]): Indice {
  return lista.map((ejercicio) => {
    const partes = partesDeEjercicio(ejercicio);
    return {
      ejercicio,
      nombre: normalizar(ejercicio.nombre),
      partes,
      partesN: partes.map(normalizar),
      donde: [normalizar(ejercicio.equipo), ...ejercicio.musculos.map(normalizar), ...partes.map(normalizar)],
      // Un ejercicio de fuerza sin músculos (los propios) no tiene grupo: queda afuera cuando se filtra por grupo.
      grupo:
        ejercicio.tipo === "fuerza" && ejercicio.musculos.length === 0 ? null : gruposDeEjercicio(ejercicio).principal,
    };
  });
}

/** "nombre": el texto entero es subcadena del nombre. "todo": cada palabra está en el nombre, el equipo, los músculos o las partes. */
export type CamposDeBusqueda = "nombre" | "todo";

function filtrar(
  indice: Indice,
  texto: string,
  filtros: FiltrosConGrupo,
  campos: CamposDeBusqueda = "nombre",
  palabras: readonly string[] = [],
): Entrada[] {
  const q = campos === "nombre" ? normalizar(texto) : "";
  const grupos = filtros.grupos ?? [];
  const parte = filtros.parte === undefined || filtros.parte === "" ? null : normalizar(filtros.parte);
  return indice.filter((e) => {
    const x = e.ejercicio;
    if (q !== "" && !e.nombre.includes(q)) return false;
    if (!palabras.every((p) => e.nombre.includes(p) || e.donde.some((d) => d.includes(p)))) return false;
    if (filtros.tipo && x.tipo !== filtros.tipo) return false;
    if (filtros.patron && x.patron !== filtros.patron) return false;
    if (filtros.equipo && x.equipo !== filtros.equipo) return false;
    if (parte !== null && !e.partesN.includes(parte)) return false;
    if (grupos.length > 0 && (e.grupo === null || !grupos.includes(e.grupo))) return false;
    return true;
  });
}

export function buscar(
  indice: Indice,
  texto: string,
  filtros: FiltrosConGrupo = {},
  campos: CamposDeBusqueda = "nombre",
): EjercicioBase[] {
  if (campos === "nombre") return filtrar(indice, texto, filtros).map((e) => e.ejercicio);
  const palabras = normalizar(texto)
    .split(/\s+/)
    .filter((p) => p !== "");
  const encontrados = filtrar(indice, texto, filtros, "todo", palabras);
  // Partición estable: primero los que tienen todas las palabras en el nombre, cada grupo en el orden del índice.
  const porNombre = encontrados.filter((e) => palabras.every((p) => e.nombre.includes(p)));
  const resto = encontrados.filter((e) => !palabras.every((p) => e.nombre.includes(p)));
  return [...porNombre, ...resto].map((e) => e.ejercicio);
}

export type OpcionesDeFiltros = { patron: string[]; parte: string[]; equipo: string[] };

const sinClave = (filtros: Filtros, clave: keyof OpcionesDeFiltros): Filtros => {
  const { [clave]: _quitada, ...resto } = filtros;
  return resto;
};

/**
 * Para cada filtro, las opciones (ordenadas) con al menos 1 resultado junto con el tipo y los otros filtros elegidos,
 * sin contar ese mismo filtro ni el texto. Las de patrón salen solo de los ejercicios de fuerza (DES-F2-03).
 */
export function opcionesDeFiltros(indice: Indice, filtros: Filtros = {}): OpcionesDeFiltros {
  const ordenar = (valores: Iterable<string>) => [...new Set(valores)].sort((a, b) => a.localeCompare(b, "es"));
  const posibles = (clave: keyof OpcionesDeFiltros) => filtrar(indice, "", sinClave(filtros, clave));
  return {
    patron: ordenar(
      posibles("patron")
        .filter((e) => e.ejercicio.tipo === "fuerza")
        .map((e) => e.ejercicio.patron),
    ),
    parte: ordenar(posibles("parte").flatMap((e) => e.partes)),
    equipo: ordenar(posibles("equipo").map((e) => e.ejercicio.equipo)),
  };
}

/** Si lo elegido no tiene resultados (pasa al cambiar el tipo), quita en orden patrón, parte y equipo hasta que haya. */
export function ajustarFiltros(indice: Indice, filtros: Filtros): Filtros {
  let ajustados = filtros;
  for (const clave of ["patron", "parte", "equipo"] as const) {
    if (filtrar(indice, "", ajustados).length > 0) break;
    ajustados = sinClave(ajustados, clave);
  }
  return ajustados;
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
