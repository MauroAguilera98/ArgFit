// REQ-F6-05 · TST-F6-158 · TASK-D3-22
// REQ-F6-05 · TST-F6-152 · TST-F6-154 · TST-F6-156 · TASK-D3-22
// REQ-F6-05 · TST-F6-135 · TASK-D3-20
// REQ-F6-02 · TST-F6-130 · TASK-D3-19
// REQ-F9-04 · TST-F9-064 · TASK-D2-09
// REQ-F5-03 · REQ-F5-04 · REQ-F5-09 · TST-F5-007 · TST-F5-008 · TST-F5-018 · TST-F5-104 · TST-F9-016 · TASK-F5-24 · DES-D1-02
// REQ-F6-01 · REQ-F6-15 · TST-F6-091 · TST-F6-099 · TASK-D3-17
// REQ-F6-02 · TST-F6-113 · TST-F6-118 · TST-F6-120 · TASK-D3-18
// REQ-F5-01 · TST-F5-106 · TST-F5-108 · TST-F5-110 · TASK-F5-23
// REQ-F5-03 · REQ-F5-09 · REQ-F5-13 · TST-F5-100 · TST-F5-102 · TST-F5-104 · TASK-F5-22
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-140 · TASK-F4-30 · TASK-F5-19 · DES-D4-28 · REQ-F6-14 · TST-F6-074 · TASK-D3-15
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20 · REQ-F7-06 · TASK-F7-05 · TST-F5-092 · DES-D4-53
// REQ-F8-02 · REQ-F5-01 · REQ-F5-04 · TST-F5-008 · TST-F5-018 · TST-F6-030 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F5-11 · REQ-F6-10 · TST-F5-001 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F5-023 · TST-F6-029 · REQ-F5-16 · TST-F5-044 · TASK-F5-01 · TASK-F5-02 · TASK-F5-04 · TASK-F5-06 · REQ-F2-03 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09 · REQ-F5-23 · TST-F5-061 · TASK-F5-13 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TASK-D3-13 · REQ-F5-24 · TST-F5-069 · TASK-F5-15 · REQ-F5-25 · TST-F5-074 · TASK-F5-16 · REQ-F8-11 · REQ-F7-16 · TST-F8-033 · TST-F7-046 · TST-F7-047 · TST-F5-058 · TASK-F8-04 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TST-F5-077 · TASK-F5-17 · DES-F5-07 · TASK-D1-06 · REQ-F4-04 · TST-F4-008 · TST-F4-009 · TST-F4-132 · TST-F4-134 · TST-F5-080 · TASK-F4-29
// Servicios de la sesión con la base real (TASK-F5-24, movido sin cambios de `rutasSesion.tsx`): guardar, zona de dolor,
// alternativa, marcas y terminar, y la revisión de abandono y la XP del cierre que comparte la sesión de movilidad.
// Toda escritura pasa por `data/series.ts` y `data/sesiones.ts`; las reglas son funciones de `domain/`.
import { nombreDe, zonasDeclaradas } from "../../catalogo/biblioteca";
import { type Candado, entornoDelNavegador } from "../../data/candado";
import type { ArgFitDb } from "../../data/db";
import { pedirPersistenciaAlTerminar } from "../../data/persistencia";
import {
  chequeoDeSesiones,
  guardarChequeoDescanso,
  type Hechos,
  hechosTrasTerminar,
  leerHechos,
} from "../../data/progreso";
import { leerRutinaVigente } from "../../data/rutinas";
import { asignarZonaDolor, borrarSerie, type Contexto, ErrorSerie, editarSerie, guardarSerie } from "../../data/series";
import {
  borrarSesion,
  ErrorSesion,
  editarSesion,
  esAbandonada,
  fijarObjetivoAlternativa,
  revisarAbandonada,
  terminarSesion,
} from "../../data/sesiones";
import { ahoraEfectiva } from "../../data/tests";
import { ejerciciosConMarca } from "../../domain/marcaNueva";
import { objetivoComun } from "../../domain/progresion/topeVigente";
import { zonaConocida } from "../../domain/progresion/zonas";
import { contarSemana } from "../../domain/semana";
import { diaLogico, semanaDe } from "../../domain/tiempo";
import { type EjercicioBase, type ObjetivoSegundos, posicionYNumero, type Sesion } from "../../domain/tipos";
import { fotoEnSegundos } from "../../domain/unidadesCatalogo";
import { type ResultadoXp, type XpDeCierre, xpDeCierre, xpTotal } from "../../domain/xp";
import { modoDe, modoDeSerie } from "../../features/sesion/CorregirSerie";
import { type DatosResumen, resumirSesion } from "../../features/sesion/Resumen";
import { cargaComoTexto } from "../../features/sesion/Serie";
import type { BloqueSesion, FichaSesion, ServiciosSesion } from "../../features/sesion/Sesion";
import { EVENTO_SESION_TERMINADA } from "../eventos";
import {
  alternativaDe,
  armarFichas,
  avisoDeCambios,
  cambiosDeHoy,
  conHistoria,
  conObjetivo,
  conObjetivoPropio,
  DESCANSO_POR_DEFECTO_SEG,
  diasDeLaSesion,
  type Entorno,
  leerEntorno,
  nombreCorto,
  type PlanDeEjercicio,
  rangoDeAlternativa,
  rangoPorSegundosDe,
} from "./cargarSesion";

export type Base = { db: ArgFitDb; generacion: number };

export const contextoDe = (base: Base, candado: Candado): Contexto => ({
  db: base.db,
  generacion: base.generacion,
  candado,
  locks: entornoDelNavegador().locks,
});

/**
 * La misma revisión de abandono que al abrir (REQ-F5-04), para una pestaña que quedó abierta: si la sesión pasó 12 h sin
 * series nuevas se cierra como incompleta y se devuelve cerrada. También devuelve la que otra pestaña ya cerró por
 * abandono. Primero solo lee: mientras la sesión esté viva no se escribe nada.
 */
export async function abandonoDe(base: Base, candado: Candado, sesionId: string): Promise<Sesion | null> {
  const sesion = await base.db.sesiones.get(sesionId);
  if (sesion === undefined) return null;
  if (sesion.estado !== "en curso") return sesion.cerradaSola ? sesion : null;
  const series = await base.db.series.where("sesionId").equals(sesionId).toArray();
  if (!esAbandonada(sesion, series, Date.now())) return null;
  await revisarAbandonada(contextoDe(base, candado), Date.now());
  const cerrada = await base.db.sesiones.get(sesionId);
  return cerrada !== undefined && cerrada.estado !== "en curso" ? cerrada : null;
}

/**
 * Lo de antes de terminar (DES-F8-03): los hechos leídos una sola vez, la XP total con la misma `xpTotal` y la hora. Lo de
 * después sale de estos mismos hechos (`hechosTrasTerminar`, TASK-F5-22). Si no se puede leer, el resumen va sin XP.
 */
type Antes = { hechos: Hechos; resultado: ResultadoXp; ahora: number };
export async function leerAntes(db: ArgFitDb): Promise<Antes | null> {
  try {
    const ahora = Date.now();
    const hechos = await leerHechos(db);
    return { hechos, resultado: xpTotal(hechos, ahora), ahora };
  } catch {
    return null;
  }
}

/** Los hechos de después de terminar, derivados de los de antes sin releer el historial; `null` si algo falla. */
export async function hechosDespues(db: ArgFitDb, antes: Antes | null, terminada: Sesion): Promise<Hechos | null> {
  if (antes === null) return null;
  try {
    return await hechosTrasTerminar(db, antes.hechos, terminada);
  } catch {
    return null;
  }
}

/** XP que sumó terminar (después − antes), el nivel y el motivo de un recorte (REQ-F7-16); `{}` si algo falla. */
export function xpDespues(antes: Antes | null, despues: Hechos | null): { xp?: XpDeCierre } {
  if (antes === null || despues === null) return {};
  try {
    // La misma hora que antes: la diferencia es solo lo que sumó la sesión (la misión semanal no cambia en el medio).
    return { xp: xpDeCierre(antes.resultado, xpTotal(despues, antes.ahora)) };
  } catch {
    return {};
  }
}

/**
 * DES-D4-21: la semana en curso (su lunes) con las sesiones de fuerza hechas y planificadas, con la misma regla que la barra
 * del Plan (`contarSemana`; en la semana en que se eligió el plan, los días del plan vigente). `null` si algo falla. Los
 * hechos y la rutina vigente vienen ya leídos: terminar no cambia la rutina (TASK-F5-22).
 */
async function semanaDeLaBarra(
  db: ArgFitDb,
  hechos: Hechos | null,
  vigente: Awaited<ReturnType<typeof leerRutinaVigente>>,
): Promise<{ semana: string; hechas: number; planificadas: number } | null> {
  try {
    if (hechos === null || vigente === null) return null;
    const c = contarSemana(semanaDe(await ahoraEfectiva(db)), hechos);
    const planificadas = c.planificadas > 0 ? c.planificadas : new Set(vigente.plan.diasSemana).size;
    return { semana: c.semana, hechas: c.hechas, planificadas };
  } catch {
    return null;
  }
}

/** La semana del resumen solo si esta sesión cargó un disco: hechas subió al terminarla (`{}` si no o si algo falla). */
function discoDeLaSesion(
  antes: Awaited<ReturnType<typeof semanaDeLaBarra>>,
  despues: Awaited<ReturnType<typeof semanaDeLaBarra>>,
): { semana?: { semana: string; hechas: number; planificadas: number } } {
  if (antes === null || despues === null || despues.semana !== antes.semana) return {};
  return despues.hechas > antes.hechas ? { semana: despues } : {};
}

/** Los servicios de la pantalla de la sesión con la base real: guardar, zona, alternativa, marcas y terminar. */
export function crearServiciosSesion(a: {
  base: Base;
  candado: Candado;
  entorno: Entorno;
  sesion: Sesion;
  plan: readonly PlanDeEjercicio[];
  ejercicios: readonly EjercicioBase[];
  /** Bloques de calentamiento y cierre: sus claves dicen cuándo se cumplen M02 y M03 (DES-F8-01). */
  bloques?: readonly BloqueSesion[];
  alDeclarar: (zona: string) => Promise<void>;
  /** La sesión pasó 12 h sin series nuevas y se cerró al ir a guardar o terminar (REQ-F5-04). */
  alAbandonada?: (cerrada: Sesion) => void;
  /** La persona descartó la sesión y ya se borró: la pantalla se va (REQ-F5-08). */
  alDescartada?: () => void;
  /** Volver a armar la sesión en curso con lo guardado (se corrigió el dolor que la había cambiado). */
  alRearmar?: () => void;
}): ServiciosSesion {
  const { base, candado, entorno, sesion, plan, alDeclarar } = a;
  // D143 `[SUPUESTO D143]` (REQ-F6-02): la foto con los objetivos en segundos que valen; en una sesión empezada antes de que
  // las planchas pasaran a segundos, la de la plancha es el rango por defecto, nunca sus reps (`fotoEnSegundos`).
  const enSegundos = fotoEnSegundos(sesion);
  /** Antes de escribir, la misma revisión de abandono que al abrir: `true` si la sesión quedó cerrada. */
  const seCerroSola = async (): Promise<boolean> => {
    const cerrada = await abandonoDe(base, candado, sesion.id);
    if (cerrada === null) return false;
    a.alAbandonada?.(cerrada);
    return true;
  };
  const clavesDe = (titulo: string) =>
    (a.bloques ?? []).filter((b) => b.titulo === titulo).flatMap((b) => b.pasos.map((p) => p.clave));
  // Las claves de cada bloque dicen cuándo está completo (M02, M03 y los bloques de PAR-80, DES-F8-03).
  const claves = {
    cal: clavesDe("Calentamiento"),
    cierre: clavesDe("Refuerzo de postura"),
    calma: clavesDe("Estiramientos"),
  };
  const { perfil } = entorno;
  const ctx = contextoDe(base, candado);
  /**
   * La ficha de una alternativa en el puesto `posicion`: la del corte por dolor y, desde D145 ("También hoy"), la de un
   * puesto sin empezar que cambia por la zona del dolor repetido. Mismo armado en los dos casos.
   */
  const fichaAlternativa = async (
    e: Awaited<ReturnType<typeof conHistoria>>,
    dias: Awaited<ReturnType<typeof diasDeLaSesion>>,
    ahora: number,
    posicion: number,
    ejercicio: EjercicioBase,
    /** El objetivo por segundos ya guardado en la sesión para este ejercicio: se muestra ese, sin volver a escribirlo. */
    guardado?: ObjetivoSegundos,
  ): Promise<FichaSesion> => {
    const original = plan[posicion];
    // D142 `[SUPUESTO D142]`: si el ejercicio cortado es por segundos, la alternativa no hereda su tope subido de la
    // foto: arranca del tope de la rutina del puesto y su objetivo es su propio tope vigente (`conObjetivoPropio`).
    const rango = rangoDeAlternativa(e, dias, enSegundos, posicion, ejercicio.id);
    const [ficha] = armarFichas(
      e,
      entorno,
      [
        {
          ejercicioId: ejercicio.id,
          posicion,
          series: original?.series ?? 3,
          repsMin: rango?.repsMin ?? original?.repsMin ?? 8,
          repsMax: rango?.repsMax ?? original?.repsMax ?? 12,
          descansoSeg: original?.descansoSeg ?? DESCANSO_POR_DEFECTO_SEG,
          alternativa: true,
        },
      ],
      ahora,
      sesion.id,
    );
    if (ficha === undefined) throw new Error("ARGFIT-F5-FICHA");
    const propia = conObjetivoPropio(ficha);
    if (propia.modo !== "segundos") return propia;
    if (guardado !== undefined) return conObjetivo(propia, guardado);
    // D142 `[SUPUESTO D142]` (REQ-F6-02): el objetivo que se muestra queda guardado en la sesión; es el tope vigente de
    // la alternativa para la sesión siguiente, sin reconstruirlo. Un solo objetivo por ejercicio en la sesión: si ya está
    // en la foto, o se eligió en otro puesto, el menor (`fijarObjetivoAlternativa`).
    const enLaFoto = enSegundos.fotoPlan.filter((f) => f.ejercicioId === ejercicio.id);
    const objetivo = await fijarObjetivoAlternativa(ctx, sesion.id, {
      ejercicioId: ejercicio.id,
      ...(objetivoComun(propia, ...enLaFoto) ?? propia),
    });
    return conObjetivo(propia, objetivo);
  };
  return {
    guardar: async (serie, sobreTope) => {
      // Las fichas se leyeron al abrir: guardar una serie no vuelve a leer todo el historial (REQ-F5-03).
      const modo = modoDe(a.ejercicios.find((x) => x.id === serie.ejercicioId));
      try {
        return await guardarSerie(ctx, { serie, modo, ejercicios: a.ejercicios, ahora: Date.now(), sobreTope });
      } catch (e) {
        // La transacción ya rechaza una serie en una sesión de más de 12 h (REQ-F5-04): recién entonces se la cierra y se
        // avisa, sin leer la sesión antes de cada serie (TASK-F5-22). El error sigue: la pantalla no la marca guardada.
        if (e instanceof ErrorSerie && e.codigo === "ARGFIT-D2-SESION-CERRADA") await seCerroSola().catch(() => false);
        throw e;
      }
    },
    editar: async (serie, sobreTope) =>
      editarSerie(ctx, {
        serie,
        modo: modoDeSerie(serie, modoDe(a.ejercicios.find((x) => x.id === serie.ejercicioId))),
        ejercicios: a.ejercicios,
        ahora: Date.now(),
        sobreTope,
      }),
    rearmar: () => a.alRearmar?.(),
    borrar: (serie) => borrarSerie(ctx, serie.id, Date.now()),
    descartar: async () => {
      // El dolor que se marcó al empezar sigue valiendo hoy para la movilidad y las misiones (REQ-F6-10).
      const chequeo = chequeoDeSesiones([sesion]);
      if (Object.keys(chequeo).length > 0 && sesion.diaLogico === diaLogico(await ahoraEfectiva(base.db)))
        await guardarChequeoDescanso(base.db, base.generacion, chequeo, Date.now());
      await borrarSesion(ctx, sesion.id, Date.now());
      a.alDescartada?.();
    },
    asignarZona: async (serie, zona) => {
      // D145: con la zona elegida se vuelve a mirar el dolor repetido en la misma zona; el bloqueo, si toca, ya quedó
      // escrito cuando se busca la alternativa.
      const { bloqueado } = await asignarZonaDolor(ctx, serie.id, zona, Date.now());
      return {
        alternativa: await alternativaDe(base.db, perfil, serie, zona),
        zonaNoDeclarada: zonaConocida(zona) && !zonasDeclaradas(perfil.zonasSensibles).includes(zona),
        sugerirProfesional: bloqueado,
      };
    },
    alternativa: (serie) => alternativaDe(base.db, perfil, serie, serie.zonaDolor),
    // El aviso de consultar a un profesional sale de lo guardado: el bloqueo de la serie se escribe con ella (DES-D3-04).
    sugerirProfesional: async (serie) => (await base.db.bloqueos.get(serie.id)) !== undefined,
    fichaDe: async (posicion, ejercicio) => {
      const ahora = await ahoraEfectiva(base.db);
      const e = await conHistoria(base.db, await leerEntorno(base.db, ahora), [ejercicio.id]);
      return fichaAlternativa(e, await diasDeLaSesion(base.db, e, sesion), ahora, posicion, ejercicio);
    },
    cambiosPorZona: async (usados) => {
      // D145, "También hoy": con la zona ya anotada (y el bloqueo, si tocaba, escrito), los puestos que todavía no
      // empezaron y cargan una zona que ahora se evita cambian por su alternativa, armada como la del corte, o salen.
      const ahora = await ahoraEfectiva(base.db);
      const [liviano, series] = await Promise.all([
        leerEntorno(base.db, ahora),
        base.db.series.where("sesionId").equals(sesion.id).toArray(),
      ]);
      const cambios = cambiosDeHoy(liviano, perfil, enSegundos, series, usados);
      const sustitutos = cambios.flatMap((c) => (c.sustitutoId === null ? [] : [c.sustitutoId]));
      const e = sustitutos.length === 0 ? liviano : await conHistoria(base.db, liviano, sustitutos);
      const dias = sustitutos.length === 0 ? null : await diasDeLaSesion(base.db, e, sesion);
      const fichas: FichaSesion[] = [];
      for (const c of cambios) {
        const alternativa = e.fichas.find((x) => x.id === c.sustitutoId);
        if (alternativa === undefined) continue;
        try {
          fichas.push(await fichaAlternativa(e, dias, ahora, c.posicion, alternativa));
        } catch {
          // Sin poder armar la alternativa, el puesto sale igual (ante la duda, como sin alternativa): nunca queda el
          // ejercicio que carga la zona.
          c.sustitutoId = null;
        }
      }
      return {
        fichas,
        fuera: cambios.filter((c) => c.sustitutoId === null).map((c) => c.posicion),
        aviso: avisoDeCambios(e, cambios) ?? { zonas: [], cambios: [] },
      };
    },
    alinearEmpezados: async (mostradas) => {
      // D145, "También hoy": una pestaña que pasa a registrar pudo quedar mostrando en un puesto empezado el ejercicio de la
      // foto mientras la que registraba lo cambiaba (por la zona o por un corte) y hacía series ahí. Como al retomar
      // (`fichasDeSesion`), el ejercicio del puesto es el de su última serie de trabajo: se arma su ficha de alternativa.
      const [series, guardada] = await Promise.all([
        base.db.series.where("sesionId").equals(sesion.id).toArray(),
        base.db.sesiones.get(sesion.id),
      ]);
      const pendientes = mostradas.flatMap((m) => {
        const delPuesto = series
          .filter((s) => !s.calentamiento && posicionYNumero(s).posicion === m.posicion)
          .sort((x, y) => x.confirmadaEn - y.confirmadaEn);
        const ultima = delPuesto[delPuesto.length - 1];
        const deLaFoto = sesion.fotoPlan[m.posicion]?.ejercicioId;
        return ultima === undefined || ultima.ejercicioId === m.ejercicioId || ultima.ejercicioId === deLaFoto
          ? []
          : [{ posicion: m.posicion, ejercicioId: ultima.ejercicioId }];
      });
      if (pendientes.length === 0) return [];
      const ahora = await ahoraEfectiva(base.db);
      const e = await conHistoria(
        base.db,
        await leerEntorno(base.db, ahora),
        pendientes.map((p) => p.ejercicioId),
      );
      const dias = await diasDeLaSesion(base.db, e, sesion);
      const fichas: FichaSesion[] = [];
      for (const p of pendientes) {
        const ejercicio = e.fichas.find((x) => x.id === p.ejercicioId);
        if (ejercicio === undefined) continue;
        const objetivo = guardada?.objetivosAlternativa?.find((o) => o.ejercicioId === p.ejercicioId);
        fichas.push(await fichaAlternativa(e, dias, ahora, p.posicion, ejercicio, objetivo));
      }
      return fichas;
    },
    declararZona: alDeclarar,
    marcar: async (marcas) => {
      // Un tilde de calentamiento o de cierre 13 h después tampoco cae en la sesión de ayer (REQ-F5-04).
      if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
      await editarSesion(ctx, sesion.id, { marcasHecho: marcas }, Date.now());
    },
    terminar: async (fuera = []) => {
      if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
      const series = await base.db.series.where("sesionId").equals(sesion.id).toArray();
      // D145, "También hoy": un puesto que salió de la sesión no cuenta entre las planificadas, como al empezar (no entra
      // en la foto); `resumirSesion` nunca saca uno con series.
      const r = resumirSesion(sesion.fotoPlan, series, fuera);
      // El historial se lee entero una sola vez (TASK-F5-22): lo de después sale de esto mismo.
      const antes = await leerAntes(base.db);
      const vigente = await leerRutinaVigente(base.db).catch(() => null);
      const semanaAntes = await semanaDeLaBarra(base.db, antes?.hechos ?? null, vigente);
      const terminada = await terminarSesion(
        ctx,
        sesion.id,
        Date.now(),
        r.completa ? "completa" : "incompleta",
        claves,
      );
      // El candado se suelta recién con el resumen listo (en el `finally`, también si las próximas cargas fallan): soltarlo
      // antes mostraba un instante el aviso de "otra pestaña" con "Terminar" desactivado.
      window.dispatchEvent(new Event(EVENTO_SESION_TERMINADA));
      // Si el navegador no garantizó que no borra los datos, se le vuelve a pedir (REQ-F9-04, TASK-D2-09), sin esperar.
      pedirPersistenciaAlTerminar(base.db, base.generacion);
      // La sesión ya está cerrada: si lo que sigue falla, el resumen se muestra igual, sin las próximas cargas (o sin la XP).
      const despues = await hechosDespues(base.db, antes, terminada);
      const xp = xpDespues(antes, despues);
      const disco = discoDeLaSesion(semanaAntes, await semanaDeLaBarra(base.db, despues, vigente));
      const ids = [...new Set(series.filter((s) => !s.calentamiento).map((s) => s.ejercicioId))];
      const sinProximas = {
        ...r,
        cuenta: "series",
        nombres: Object.fromEntries([...ids, ...r.cortados].map((id) => [id, nombreDe(id) ?? "un ejercicio tuyo"])),
        proximas: [],
        ...xp,
        ...disco,
      } satisfies DatosResumen;
      try {
        // Próxima carga de cada ejercicio hecho, con el historial que ya incluye esta sesión.
        const ahora = await ahoraEfectiva(base.db);
        const e = await conHistoria(base.db, await leerEntorno(base.db, ahora), ids);
        const diasSesion = await diasDeLaSesion(base.db, e, sesion);
        const items = ids.map((id, posicion) => {
          // D142: un ejercicio por segundos hecho solo como alternativa arma su próxima con el objetivo que se guardó; sin
          // objetivo guardado (una sesión de antes), con su rango por segundos, nunca con las reps por defecto.
          const objetivo = fotoEnSegundos(terminada).objetivosAlternativa?.find((o) => o.ejercicioId === id);
          const porSegundos = e.fichas.find((f) => f.id === id)?.paso === "segundos";
          // D143: la plancha de una sesión de antes del cambio toma el rango por defecto en segundos, no las reps de la foto.
          const delPlan = enSegundos.fotoPlan.find((f) => f.ejercicioId === id);
          const foto =
            delPlan ??
            (objetivo !== undefined
              ? { ...objetivo, series: 3 }
              : porSegundos
                ? { ...rangoPorSegundosDe(diasSesion, id), series: 3 }
                : undefined);
          return {
            posicion,
            ejercicioId: id,
            series: foto?.series ?? 3,
            repsMin: foto?.repsMin ?? 8,
            repsMax: foto?.repsMax ?? 12,
            descansoSeg: DESCANSO_POR_DEFECTO_SEG,
            // D142: hecho solo como alternativa, su rango no es el de un puesto propio (TST-F6-126).
            alternativa: delPlan === undefined,
          };
        });
        const fichas = armarFichas(e, entorno, items, ahora);
        // Marcas nuevas de hoy (DES-D4-21): el historial leído ya incluye esta sesión, que se compara con las anteriores.
        const marcas = ejerciciosConMarca(e.series, sesion.id);
        return {
          ...r,
          cuenta: "series",
          nombres: Object.fromEntries([...ids, ...r.cortados].map((id) => [id, nombreCorto(e, id)])),
          proximas: fichas.map((f) => ({
            ejercicioId: f.ejercicio.id,
            nombre: f.ejercicio.nombre,
            carga:
              f.sugerencia.carga === null
                ? "sin carga en kg"
                : `${cargaComoTexto(f.sugerencia.carga, perfil.unidades)} ${perfil.unidades}`,
            explicacion: f.sugerencia.explicacion,
            ...(f.sugerencia.topSet === undefined ? {} : { topSet: f.sugerencia.topSet.explicacion }),
          })),
          ...(marcas.length > 0 ? { marcas } : {}),
          ...xp,
          ...disco,
        } satisfies DatosResumen;
      } catch {
        return sinProximas;
      } finally {
        candado.soltar();
      }
    },
    seguirAqui: () => candado.seguirAqui(),
  };
}
