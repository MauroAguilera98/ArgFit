// REQ-F2-03 · REQ-F6-02 · TST-F2-098 · TST-F6-185 · TASK-F2-32 · DES-F2-11
// La variante siguiente que la persona puede hacer (D156): la primera de la tabla `VARIANTES` que pasa el mismo filtro que
// arma el plan (`proponible`: lugar, equipo, nivel, zonas y bloqueos). Función pura.
import { ejercicioPorId } from "../catalogo/biblioteca";
import { VARIANTES } from "../catalogo/variantes";
import { mochilaDeMas } from "./disponible";
import { type PerfilPlan, proponible } from "./plan";
import type { VarianteConNombre } from "./tipos";

type PerfilVariante = Pick<PerfilPlan, "lugar" | "equipo" | "experiencia" | "zonasSensibles">;

/** D163: los ejercicios por repeticiones, sin kg, que tienen a este entre sus variantes más difíciles. */
export const vieneDe = (id: string): string[] =>
  Object.keys(VARIANTES).filter(
    (otro) => VARIANTES[otro]?.masDificil?.includes(id) && ejercicioPorId(otro)?.paso === "reps",
  );

/** `null` si no hay ninguna. `excluir`: los que ya están en la misma sesión. */
export function varianteDe(
  id: string,
  sentido: "masFacil" | "masDificil",
  perfil: PerfilVariante,
  bloqueados: readonly string[],
  excluir: readonly string[] = [],
): VarianteConNombre | null {
  for (const otro of VARIANTES[id]?.[sentido] ?? []) {
    const ficha = ejercicioPorId(otro);
    if (
      ficha === undefined ||
      excluir.includes(otro) ||
      mochilaDeMas(ficha, perfil) ||
      !proponible(ficha, perfil, bloqueados)
    )
      continue;
    return { ejercicioId: otro, nombre: ficha.nombre };
  }
  return null;
}
