// REQ-F7-06 · REQ-F7-08 · TST-F7-060 · TST-F7-061 · TST-F7-062 · TASK-D3-27 · DES-D3-02
// Rehacer filas ya guardadas de `puntajesMedidos` con la regla vigente: la última marca de Fuerza (D154) y las semanas de
// Disciplina que faltaban, una sola vez tras actualizar; y Fuerza cuando la persona cambia su sexo en el perfil. Usa la misma
// función que importar (`reconstruirPuntajes`), así la base local da lo mismo que exportar e importar. Lo que suba por
// rehacer no se festeja: la marca de festejo y los logros avisados absorben la suba.
import { type Rango, rangoMostrado } from "../domain/atributos";
import { logrosDeRango } from "../domain/logros";
import type { Marca } from "../domain/personaje";
import { type HechosPuntajes, reescribirDesde } from "../domain/puntajes";
import { horaEfectiva, semanaDe } from "../domain/tiempo";
import type { Atributo, ClaveMeta, Instante, PuntajeMedido } from "../domain/tipos";
import { type ArgFitDb, leerMaxAhora } from "./db";
import { escribir } from "./escribir";
import { leerAvisos } from "./progreso";

const ORDEN_RANGO: readonly Rango[] = ["E", "D", "C", "B", "A", "S"];
const indice = (r: Rango | null | undefined) => (r === null || r === undefined ? -1 : ORDEN_RANGO.indexOf(r));

const rangoDe = (filas: readonly PuntajeMedido[], ahoraEf: Instante): Rango | null =>
  filas.length === 0 ? null : rangoMostrado(filas, ahoraEf).valor.rango;

/** Las tablas que lee o escribe `rehacerPuntajes` (`meta` la suma `escribir`). */
export const tablasPuntajes = (db: ArgFitDb) => [
  db.puntajesMedidos,
  db.tests,
  db.sesiones,
  db.series,
  db.plan,
  db.pausas,
  db.perfil,
];

/** Rehace todas las filas de esos atributos dentro de la transacción en curso. Lo que sube queda como ya festejado. */
export async function rehacerPuntajes(db: ArgFitDb, atributos: readonly Atributo[], ahora: Instante): Promise<void> {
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
  for (const atributo of atributos) {
    const antes = existentes.filter((f) => f.atributo === atributo);
    const { poner, borrar } = reescribirDesde(atributo, "0000-01-01", hechos, existentes, ahoraEf);
    if (borrar.length > 0) await db.puntajesMedidos.bulkDelete(borrar);
    if (poner.length > 0) await db.puntajesMedidos.bulkPut(poner);

    // Sin festejo por rehacer: si el rango sube, la marca de festejo sube con él (nunca baja), y los logros de rango que
    // aparecen quedan como avisados. Lo que baja no se avisa ni saca nada de lo guardado.
    const { ultimo, avisados } = await leerAvisos(db);
    const rangoAntes = rangoDe(antes, ahoraEf);
    const rangoDespues = rangoDe(poner, ahoraEf);
    if (
      rangoDespues !== null &&
      indice(rangoDespues) > indice(rangoAntes) &&
      indice(rangoDespues) > indice(ultimo?.rangos[atributo])
    ) {
      const base: Marca = ultimo ?? { nivel: 1, rangos: {} };
      await db.meta.put({
        clave: "ultimoFestejado",
        valor: { ...base, rangos: { ...base.rangos, [atributo]: rangoDespues } } satisfies Marca,
      });
    }
    const deAntes = new Set(logrosDeRango(antes).map((g) => g.id));
    const nuevos = logrosDeRango(poner)
      .map((g) => g.id)
      .filter((id) => !deAntes.has(id) && !avisados.includes(id));
    if (nuevos.length > 0) {
      await db.meta.put({ clave: "logrosAvisados", valor: [...new Set([...avisados, ...nuevos])].sort() });
    }
  }
}

/** Rehace una sola vez: si `meta[clave]` ya está en `true`, no hace nada. Si falla, queda sin marca y se reintenta. */
export async function rehacerUnaVez(
  db: ArgFitDb,
  generacion: number,
  ahora: Instante,
  clave: Extract<ClaveMeta, "posturaSinPelvis" | "puntajesAlDia">,
  atributos: readonly Atributo[],
): Promise<"hecho" | "ya estaba"> {
  const yaHecho = async () => (await db.meta.get(clave))?.valor === true;
  if (await yaHecho()) return "ya estaba";
  return escribir(db, tablasPuntajes(db), { generacion }, async () => {
    // Otra pestaña pudo hacerlo entre la lectura de arriba y esta transacción.
    if (await yaHecho()) return "ya estaba";
    await rehacerPuntajes(db, atributos, ahora);
    await db.meta.put({ clave, valor: true });
    return "hecho";
  });
}

/** Clave de `meta` que dice que Fuerza y Disciplina ya se rehicieron en este dispositivo (D154). */
export const CLAVE_PUNTAJES_AL_DIA = "puntajesAlDia";

/**
 * Al abrir la app: rehace una vez Fuerza y Disciplina, y después agrega las semanas que se cerraron sin que la persona
 * registrara nada (sin eso, faltar varias semanas no bajaba Disciplina hasta la sesión siguiente, REQ-F7-08).
 */
export async function ponerPuntajesAlDia(db: ArgFitDb, generacion: number, ahora: Instante): Promise<void> {
  const primera = await rehacerUnaVez(db, generacion, ahora, CLAVE_PUNTAJES_AL_DIA, ["fuerza", "disciplina"]);
  if (primera === "hecho") return;
  const lunes = semanaDe(horaEfectiva(ahora, await leerMaxAhora(db)));
  if ((await db.puntajesMedidos.get(`disciplina:${lunes}`)) !== undefined) return;
  const ultima = await db.puntajesMedidos.where("id").between("disciplina:", "disciplina:\uffff").last();
  const desde = ultima?.diaLogico ?? (await db.sesiones.orderBy("diaLogico").first())?.diaLogico ?? lunes;
  // `series.ts` trae la biblioteca, que no entra en el arranque (PAR-62): se baja recién acá, antes de abrir la transacción.
  const { reescribirPuntajes } = await import("./series");
  await escribir(db, tablasPuntajes(db), { generacion }, async () =>
    reescribirPuntajes(db, desde, horaEfectiva(ahora, await leerMaxAhora(db)), ["disciplina"]),
  );
}
