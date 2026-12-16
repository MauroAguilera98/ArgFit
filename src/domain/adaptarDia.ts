// REQ-F6-05 · TST-F6-137 · TST-F6-140 · TST-F6-141 · TASK-D3-21
// REQ-F6-10 · REQ-F6-04 · TST-F6-028 · TST-F6-029 · TST-F6-030 · TST-F6-031 · TASK-F5-04 · TASK-D1-06 · REQ-F6-05 · TST-F6-137 · TASK-D3-20
// Chequeo del día y sesión adaptada (DES-D3-04, PAR-46). Función pura: con 4 o más en una zona, la sesión deja afuera los
// ejercicios de carga alta para esa zona (los cambia por su alternativa o, si no hay, salen) y suma movilidad suave filtrada
// por todas las zonas declaradas; con 7 o más propone descansar. La sesión adaptada da la XP normal.
import { BIBLIOTECA, zonasDeclaradas } from "../catalogo/biblioteca";
import { armarSesionMovilidad, type PasoMovilidad } from "./calentamiento";
import { alternativaPara } from "./disponible";
import type { PerfilPlan } from "./plan";
import { type DolorZona, zonasDolorVigentes } from "./progresion/zonas";
import type { Ejercicio, EjercicioBase, EjercicioDeRutina, TestFisico } from "./tipos";
import { dolorValido } from "./validacion";

/** Dolor de una zona desde el que la sesión se adapta (PAR-46). */
export const DOLOR_ADAPTAR = 4;
/** Dolor de una zona desde el que se propone descansar (PAR-46). */
export const DOLOR_DESCANSO = 7;

/** Zona declarada → dolor de 0 a 10 que la persona marcó al empezar. */
export type ChequeoZonas = Readonly<Record<string, number>>;

export type EntornoAdaptar = {
  perfil: PerfilPlan;
  tests: readonly TestFisico[];
  /** Ids de ejercicios bloqueados por dolor. */
  bloqueados: readonly string[];
  /** Biblioteca más los ejercicios propios como fichas. */
  biblioteca?: readonly EjercicioBase[];
  /** Zonas no declaradas en las que dolió hace poco (D38): se evitan durante 14 días desde la serie. */
  zonasDolor?: readonly DolorZona[];
  /**
   * D145: zonas con dolor de 4 o más en 2 sesiones seguidas, declaradas o no, ya decididas por `zonasDolorSinDesbloquear`
   * (rigen hasta desbloquear lo que bloqueó la seguidilla, "Hasta desbloquear"): acá no se cuentan días. Se evitan como una
   * zona del chequeo con 4 o más, sin importar lo que se marque hoy.
   */
  zonasDolorRepetido?: readonly string[];
  /** Instante de hoy, para contar los 14 días. Sin él, todo dolor de `zonasDolor` cuenta como reciente (fail-closed). */
  ahora?: number;
};

export type CambioDeEjercicio = { ejercicioId: string; sustitutoId: string | null };

export type SesionAdaptada = {
  /** Lo que se hace hoy, en el mismo orden. Igual al plan si no hay nada que adaptar. */
  ejercicios: EjercicioDeRutina[];
  /** Qué ejercicios salen y por cuál se cambian (`null` = sale sin reemplazo). */
  cambios: CambioDeEjercicio[];
  /** Zonas con 4 o más, en orden alfabético. */
  zonasAEvitar: string[];
  /** Movilidad suave para ese día; `null` si el día no se adapta. */
  movilidadSuave: PasoMovilidad[] | null;
  proponerDescanso: boolean;
  sugerirProfesional: boolean;
};

/** El ejercicio es de carga alta para alguna de las zonas a evitar. */
export const descartaPorZona = (e: Pick<Ejercicio, "cargaAltaPara">, zonas: readonly string[]): boolean =>
  e.cargaAltaPara.some((z) => zonas.includes(z));

/** Un dolor fuera de 0 a 10 no se puede leer: ante la duda se lo trata como 7 o más (igual que `dolor.ts`). */
const dolorDe = (valor: number | undefined): number => (dolorValido(valor) ? valor : DOLOR_DESCANSO);

export function adaptarDia(
  chequeo: ChequeoZonas,
  dia: readonly EjercicioDeRutina[],
  entorno: EntornoAdaptar,
): SesionAdaptada {
  const biblioteca = entorno.biblioteca ?? BIBLIOTECA;
  const propias = zonasDeclaradas(entorno.perfil.zonasSensibles);
  // Una zona declarada sin valor en el chequeo cuenta como 7 (fail-closed): `dolorDe` lo trata como ilegible.
  const valores = propias.map((z) => ({ zona: z, dolor: dolorDe(chequeo[z]) }));
  // Sin `ahora` no se pueden contar los 14 días: todo dolor de `zonasDolor` cuenta como reciente (fail-closed).
  const delDolor = entorno.zonasDolor ?? [];
  const vigentes = (lista: readonly DolorZona[]) =>
    entorno.ahora === undefined ? lista.map((d) => d.zona) : zonasDolorVigentes(lista, entorno.ahora);
  // D145: las del dolor repetido en la misma zona se evitan también si están declaradas (sin mirar el chequeo de hoy). Ya
  // vienen decididas (hasta desbloquear): no se les cuentan días.
  const repetidas = [...new Set(entorno.zonasDolorRepetido ?? [])];
  const extras = [...new Set([...vigentes(delDolor), ...repetidas])].filter((z) => !propias.includes(z));
  const declaradas = [...new Set([...propias, ...extras])];
  const zonasAEvitar = [
    ...new Set([...valores.filter((v) => v.dolor >= DOLOR_ADAPTAR).map((v) => v.zona), ...extras, ...repetidas]),
  ].sort();
  const proponerDescanso = valores.some((v) => v.dolor >= DOLOR_DESCANSO);
  if (zonasAEvitar.length === 0) {
    return {
      ejercicios: dia.map((e) => ({ ...e })),
      cambios: [],
      zonasAEvitar,
      movilidadSuave: null,
      proponerDescanso,
      sugerirProfesional: proponerDescanso,
    };
  }
  const usados = new Set(dia.map((e) => e.ejercicioId));
  const ejercicios: EjercicioDeRutina[] = [];
  const cambios: CambioDeEjercicio[] = [];
  for (const e of dia) {
    const ficha = biblioteca.find((x) => x.id === e.ejercicioId);
    // Sin ficha no se puede saber si carga una zona: ante la duda, sale.
    if (ficha !== undefined && !descartaPorZona(ficha, zonasAEvitar)) {
      ejercicios.push({ ...e });
      continue;
    }
    const zonaDolor = ficha?.cargaAltaPara.find((z) => zonasAEvitar.includes(z)) ?? zonasAEvitar[0] ?? null;
    const sustituto =
      ficha === undefined
        ? null
        : alternativaPara(ficha, declaradas, entorno.perfil, entorno.bloqueados, zonaDolor, biblioteca);
    if (sustituto !== null && !usados.has(sustituto.id) && !descartaPorZona(sustituto, zonasAEvitar)) {
      usados.add(sustituto.id);
      ejercicios.push({ ...e, ejercicioId: sustituto.id });
      cambios.push({ ejercicioId: e.ejercicioId, sustitutoId: sustituto.id });
    } else {
      cambios.push({ ejercicioId: e.ejercicioId, sustitutoId: null });
    }
  }
  return {
    ejercicios,
    cambios,
    zonasAEvitar,
    movilidadSuave: armarSesionMovilidad(
      0,
      { ...entorno.perfil, zonasSensibles: [...entorno.perfil.zonasSensibles, ...extras] },
      entorno.tests,
      entorno.bloqueados,
    ).ejercicios,
    proponerDescanso,
    sugerirProfesional: proponerDescanso,
  };
}
