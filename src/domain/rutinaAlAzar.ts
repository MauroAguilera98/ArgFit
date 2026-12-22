// REQ-F4-27 · TST-F4-093 · TST-F4-094 · TST-F4-096 · TASK-F4-17 · DES-F4-08 · REQ-F4-20 · TST-F4-056 · TST-F4-153 · TASK-F4-33
// Rutina al azar (DES-F4-08): no es un armador nuevo, es `armarSesion` con otro orden de candidatos. Hereda así el
// filtro de lugar y equipo, el de nivel (PAR-59), la carga alta por zona (PAR-43), los bloqueos por dolor (PAR-35) y los
// obligatorios completos (D22). Función pura para un `azar` dado: sin `Math.random` ni fechas acá; la pantalla lo inyecta.
import { DIAS, HUECOS, type IdHueco, type IdTipo, tipoPorId } from "../catalogo/plantillas";
import { type Division, NOMBRE_RUTINA_AL_AZAR } from "./creadorRutina";
import { armarSesion, diasValidos, type PerfilPlan, tipoRecomendado, tiposPara } from "./plan";
import type { DiaRutina } from "./rutinaPropia";

/**
 * `[SUPUESTO]` de REQ-F4-27: el azar elige entre los 3 primeros de los buenos de cada hueco (`HUECOS[…].buenos`) que la
 * persona puede hacer. Si no puede hacer ninguno, entre los 3 primeros de los que quedan.
 */
export const VARIEDAD = 3;

export type Azar = () => number;
export type RutinaAlAzar = { tipo: IdTipo; nombre: string; dias: DiaRutina[]; omitidos: string[][] };

/** Una tirada de 0 inclusive a 1 exclusive; un valor fuera de ese rango o que no es un número cuenta como 0. */
function tirada(azar: Azar): number {
  const x = azar();
  return typeof x === "number" && x >= 0 && x < 1 ? x : 0;
}

/** Índice al azar de 0 a `n - 1`. */
const indice = (azar: Azar, n: number): number => Math.min(n - 1, Math.floor(tirada(azar) * n));

/** Mezcla (Fisher-Yates) solo los primeros `VARIEDAD` candidatos buenos; el resto queda detrás, en el orden de la tabla. */
export function ordenAlAzar(azar: Azar): (candidatos: readonly string[], hueco: IdHueco) => string[] {
  return (candidatos, hueco) => {
    const buenos = candidatos.filter((id) => HUECOS[hueco].buenos.includes(id));
    const cabeza = (buenos.length > 0 ? buenos : candidatos).slice(0, VARIEDAD);
    const resto = candidatos.filter((id) => !cabeza.includes(id));
    for (let i = cabeza.length - 1; i > 0; i--) {
      const j = indice(azar, i + 1);
      const a = cabeza[i];
      const b = cabeza[j];
      if (a === undefined || b === undefined) continue;
      cabeza[i] = b;
      cabeza[j] = a;
    }
    return [...cabeza, ...resto];
  };
}

/**
 * Arma una rutina propia al azar con los días por semana del perfil (DES-F4-08). Principiante: el tipo recomendado
 * (REQ-F4-13); los demás niveles, uno al azar de los tipos de esos días. Cada día del tipo sale de `armarSesion` con los
 * minutos del perfil, sin cierre y con `ordenAlAzar`. Un día que se repite lleva " 2" (el tercero, " 3").
 */
export function rutinaAlAzar(
  perfil: PerfilPlan & { diasPorSemana: number },
  bloqueados: readonly string[],
  azar: Azar,
): RutinaAlAzar {
  const dias = perfil.diasPorSemana;
  if (!diasValidos(dias)) throw new RangeError("ARGFIT-F4-DIAS");
  const posibles = tiposPara(dias, perfil.experiencia);
  const id =
    perfil.experiencia === "principiante"
      ? tipoRecomendado(dias, perfil.experiencia)
      : (posibles[indice(azar, posibles.length)]?.id ?? tipoRecomendado(dias, perfil.experiencia));
  const tipo = tipoPorId(id);
  if (tipo === undefined) throw new RangeError("ARGFIT-F4-TIPO");
  const orden = ordenAlAzar(azar);
  const vistos = new Map<string, number>();
  const sesiones = tipo.sesiones.map((d) => armarSesion(d, perfil, bloqueados, { conCierre: false, orden }));
  return {
    tipo: id,
    nombre: NOMBRE_RUTINA_AL_AZAR,
    dias: sesiones.map((s) => {
      const base = DIAS[s.dia].nombre;
      const n = (vistos.get(base) ?? 0) + 1;
      vistos.set(base, n);
      return { nombre: n === 1 ? base : `${base} ${n}`, ejercicios: s.ejercicios };
    }),
    omitidos: sesiones.map((s) => s.omitidos),
  };
}

export type DivisionPrearmada = { dias: DiaRutina[]; omitidos: string[][] };

/**
 * Una división del creador prearmada (REQ-F4-20, DES-F4-08): cada día con plantilla se arma como un día de la rutina al
 * azar (mismo armador, mismos filtros, minutos del perfil, sin cierre y con `ordenAlAzar`); "Personalizado" queda vacío.
 */
export function divisionPrearmada(
  division: Division,
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  azar: Azar,
): DivisionPrearmada {
  const orden = ordenAlAzar(azar);
  const sesiones = division.dias.map((d) =>
    d.plantilla === null ? null : armarSesion(d.plantilla, perfil, bloqueados, { conCierre: false, orden }),
  );
  return {
    dias: division.dias.map((d, i) => ({ nombre: d.nombre, ejercicios: sesiones[i]?.ejercicios ?? [] })),
    omitidos: sesiones.map((s) => s?.omitidos ?? []),
  };
}
