// REQ-F3-02 · TST-F3-028 · TASK-F3-06
// Recálculo único de las filas de Postura de `puntajesMedidos` con la regla sin pelvis (D119): 3 ítems ÷ 9 en vez de 4 ÷ 12.
// Corre al abrir la app tras actualizar, una sola vez (`meta.posturaSinPelvis`). No toca `tests`: la pelvis queda guardada.
// Reconstruye con la misma función que importar (`reconstruirPuntajes`, DES-D3-02), así la base local da lo mismo que
// exportar e importar. Lo que el recálculo sube no se festeja: la marca de festejo y los logros avisados absorben la suba.
import { type Rango, rangoMostrado } from "../domain/atributos";
import { logrosDeRango } from "../domain/logros";
import type { Marca } from "../domain/personaje";
import { type HechosPuntajes, reescribirDesde } from "../domain/puntajes";
import type { Instante, PuntajeMedido } from "../domain/tipos";
import { type ArgFitDb, leerMaxAhora } from "./db";
import { escribir } from "./escribir";
import { leerAvisos } from "./progreso";

/** Clave de `meta` que dice que las filas de Postura ya se recalcularon sin la pelvis. */
export const CLAVE_POSTURA_SIN_PELVIS = "posturaSinPelvis";

const ORDEN_RANGO: readonly Rango[] = ["E", "D", "C", "B", "A", "S"];
const indice = (r: Rango | null | undefined) => (r === null || r === undefined ? -1 : ORDEN_RANGO.indexOf(r));

const rangoDe = (filas: readonly PuntajeMedido[], ahoraEf: Instante): Rango | null =>
  filas.length === 0 ? null : rangoMostrado(filas, ahoraEf).valor.rango;

const yaHecho = async (db: ArgFitDb): Promise<boolean> => (await db.meta.get(CLAVE_POSTURA_SIN_PELVIS))?.valor === true;

/**
 * Reescribe todas las filas de Postura con la regla vigente, en una transacción, y deja la marca. Si ya está la marca, no
 * hace nada. Si algo falla, se aborta todo (sin marca) y el próximo arranque lo reintenta.
 */
export async function recalcularPosturaSinPelvis(
  db: ArgFitDb,
  generacion: number,
  ahora: Instante,
): Promise<"hecho" | "ya estaba"> {
  if (await yaHecho(db)) return "ya estaba";
  return escribir(
    db,
    [db.puntajesMedidos, db.tests, db.sesiones, db.series, db.plan, db.pausas, db.perfil],
    { generacion },
    async () => {
      // Otra pestaña pudo hacerlo entre la lectura de arriba y esta transacción.
      if (await yaHecho(db)) return "ya estaba";
      const [sesiones, series, planes, pausas, tests, perfil, existentes, inicio, maxAhora] = await Promise.all([
        db.sesiones.toArray(),
        db.series.toArray(),
        db.plan.toArray(),
        db.pausas.toArray(),
        db.tests.toArray(),
        db.perfil.get("yo"),
        db.puntajesMedidos.toArray(),
        db.meta.get("inicio"),
        leerMaxAhora(db),
      ]);
      const fechaInicio = (inicio?.valor as { aviso?: { fecha?: unknown } } | undefined)?.aviso?.fecha;
      const hechos: HechosPuntajes = {
        sesiones,
        series,
        planes,
        pausas,
        tests,
        perfil: { sexo: perfil?.sexo ?? "" },
        inicio: typeof fechaInicio === "number" && Number.isFinite(fechaInicio) ? fechaInicio : null,
      };
      const ahoraEf = Math.max(ahora, maxAhora);
      const antes = existentes.filter((f) => f.atributo === "postura");
      const { poner, borrar } = reescribirDesde("postura", "0000-01-01", hechos, existentes, ahoraEf);
      if (borrar.length > 0) await db.puntajesMedidos.bulkDelete(borrar);
      if (poner.length > 0) await db.puntajesMedidos.bulkPut(poner);

      // Sin festejo por el recálculo: si el rango de Postura sube, la marca de festejo sube con él (nunca baja), y los
      // logros de rango que aparecen quedan como avisados. Lo que baja no se avisa ni saca nada de lo guardado.
      const { ultimo, avisados } = await leerAvisos(db);
      const rangoAntes = rangoDe(antes, ahoraEf);
      const rangoDespues = rangoDe(poner, ahoraEf);
      if (
        rangoDespues !== null &&
        indice(rangoDespues) > indice(rangoAntes) &&
        indice(rangoDespues) > indice(ultimo?.rangos.postura)
      ) {
        const base: Marca = ultimo ?? { nivel: 1, rangos: {} };
        await db.meta.put({
          clave: "ultimoFestejado",
          valor: { ...base, rangos: { ...base.rangos, postura: rangoDespues } } satisfies Marca,
        });
      }
      const deAntes = new Set(logrosDeRango(antes).map((g) => g.id));
      const nuevos = logrosDeRango(poner)
        .map((g) => g.id)
        .filter((id) => !deAntes.has(id) && !avisados.includes(id));
      if (nuevos.length > 0) {
        await db.meta.put({ clave: "logrosAvisados", valor: [...new Set([...avisados, ...nuevos])].sort() });
      }
      await db.meta.put({ clave: CLAVE_POSTURA_SIN_PELVIS, valor: true });
      return "hecho";
    },
  );
}
