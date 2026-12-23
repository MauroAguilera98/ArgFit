// REQ-F6-05 · TST-F6-150 · TASK-D3-21
// REQ-F1-23 · TST-F1-109 · TASK-F1-17 · DES-F1-11
// REQ-F4-37 · TST-F4-149 · TASK-D4-78
// REQ-F6-02 · TST-F6-129 · TST-F6-130 · TASK-D3-19
// REQ-F5-01 · REQ-F6-02 · TST-F5-134 · TASK-D3-18
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TASK-F4-30 · TST-F4-143 · TST-F4-144 · TST-F4-145 · TASK-D4-68 · REQ-F10-06 · TST-F10-044 · TASK-D2-07
// REQ-F4-19 · REQ-F4-23 · TST-F4-054 · TST-F4-062 · TST-F4-020 · TASK-F4-10 · REQ-F4-01 · REQ-F4-03 · REQ-F4-08 · REQ-F4-10 · REQ-F3-01 · REQ-F3-03 · REQ-F3-04 · REQ-F3-06 · REQ-F3-08 · REQ-F1-04 · REQ-F1-07 · TST-F4-005 · TST-F3-013 · TST-F1-020 · TASK-F4-02 · TASK-F4-03 · TASK-F3-01 · TASK-F3-03 · TASK-F1-03 · REQ-F4-17 · REQ-F4-18 · TASK-D4-13 · TASK-D4-15 · REQ-F4-18 · TST-F4-072 · TASK-F4-12 · REQ-F4-25 · TST-F4-080 · TST-F4-082 · TASK-F4-13 · REQ-F1-19 · TST-F1-067 · TST-F1-070 · TASK-F1-10 · REQ-F6-17 · TST-F6-061 · TST-F6-063 · TASK-D3-13 · REQ-F4-30 · REQ-F4-31 · TST-F4-102 · TST-F4-104 · TST-F4-106 · TASK-F4-22 · TASK-F4-23 · DES-F4-11 · TASK-D4-53 · DES-D4-36 · TASK-D1-05 · REQ-F4-23 · TST-F4-146 · TST-F4-147 · TASK-D4-69 · DES-D4-46 · TASK-D4-73
// Rutas del plan, la evaluación y el perfil (conexión de las pantallas con los datos). [SUPUESTO] Este archivo no está en
// las filas de las TASK: las pantallas necesitan una ruta y `rutas.tsx` no debe crecer con la lógica de cada feature.

import { useLiveQuery } from "dexie-react-hooks";
import { lazy, type ReactNode, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { nombreDe } from "../catalogo/biblioteca";
import { type IdTipo, TIPOS, tipoPorId } from "../catalogo/plantillas";
import type { ArgFitDb } from "../data/db";
import { leerMovilidadExcluida, leerRecordatoriosDolorZona, marcarRecordatorioDolorZonaVisto } from "../data/dolorZona";
import type { EstadoInicio } from "../data/inicio";
import type { Hechos } from "../data/progreso";
import {
  aceptarCalentamiento,
  desbloquearEjercicio,
  duplicarRutina,
  eliminarRutina,
  empezarRutina,
  guardarDiasMovilidad,
  guardarDiasSemana,
  guardarRutina,
  leerBloqueados,
  leerRutinasPropias,
  leerRutinaVigente,
  nombresFaltantes,
  rechazarPropuesta,
} from "../data/rutinas";
import { ahoraEfectiva, leerRetestDescartado, leerTests } from "../data/tests";
import { correspondeCierre, sumaRefuerzoPostura } from "../domain/calentamiento";
import { diasDeMovilidad, diasPropuestos, sesionDeHoy } from "../domain/dias";
import { DIAS_MOVILIDAD_CON_OBJETIVO, objetivoGuardado, objetivoParaArmar } from "../domain/objetivo";
import { armarSemana } from "../domain/plan";
import { objetivosDeLaSesion } from "../domain/progresion/topeVigente";
import { modoPrudenteActivo } from "../domain/progresion/zonas";
import { armadaConDe } from "../domain/puedeEntrenar";
import {
  aceptar as aplicarPropuesta,
  type PerfilRecomendaciones,
  type RutinaActual,
  type VarianteDeRutina,
} from "../domain/recomendaciones";
import { rutinaSinBloqueados } from "../domain/rutinaPropia";
import { contarSemana, diasConMovilidadHecha, sesionHecha } from "../domain/semana";
import { diaLogico, horaEfectiva, semanaDe, sumarDias } from "../domain/tiempo";
import {
  type Aptitud,
  type DiaLogico,
  type EjercicioPropio,
  ordenarSesiones,
  type Perfil,
  type Sesion,
  type TestFisico,
} from "../domain/tipos";
import { fotoEnSegundos, sesionEnSegundosPara } from "../domain/unidadesCatalogo";
import { pantalla } from "../features/estilos";
import { claveBorrador } from "../features/plan/borradorRutina";
import { ErrorEmpezar, TEXTO_SESION_HOY } from "../features/plan/errorEmpezar";
import { Plan, type ServiciosPlan } from "../features/plan/Plan";
import { RecordatorioDolorZona } from "../features/plan/RecordatorioDolorZona";
import { RecorridoDelPlan } from "../features/recorrido/RecorridoDelPlan";
import { Cargando } from "../ui/Cargando";
import { DescargaConectada, estadoDescarga } from "./rutasDescarga";
import { useHechosONulo } from "./useHechos";

// El creador y su panel pesan: se bajan al abrirlos y quedan en el caché del service worker (PAR-62, 200 KB de JS inicial).
const ImportarRutina = lazy(() =>
  import("../features/plan/ImportarRutina").then((m) => ({ default: m.ImportarRutina })),
);
const MisRutinas = lazy(() => import("../features/plan/MisRutinas").then((m) => ({ default: m.MisRutinas })));
const RutinaPropia = lazy(() => import("../features/plan/RutinaPropia").then((m) => ({ default: m.RutinaPropia })));

type Base = { db: ArgFitDb; generacion: number };
type Vigente = Awaited<ReturnType<typeof leerRutinaVigente>>;
const idRutinaDePlantilla = (tipo: string) => `plantilla-${tipo}`;
export const tipoDeRutina = (id: string): IdTipo | null => {
  const t = id.startsWith("plantilla-") ? tipoPorId(id.slice("plantilla-".length)) : undefined;
  return t?.id ?? null;
};
export const nuevoId = (prefijo: string) => `${prefijo}-${crypto.randomUUID()}`;

export function perfilRecomendaciones(
  p: Perfil,
  aptitudes: readonly Aptitud[],
): PerfilRecomendaciones & { trabajoSentado: boolean } {
  return { ...p, objetivo: objetivoParaArmar(p.objetivo, modoPrudenteActivo(aptitudes)) };
}

/** El perfil con que se arma la rutina: en modo prudente la fuerza va con las repeticiones de siempre (REQ-F4-39). */
export function usePerfilParaArmar({ perfil, aptitudes }: Pick<EstadoInicio, "perfil" | "aptitudes">): Perfil {
  return useMemo(
    () => (perfil === null ? ({} as Perfil) : { ...perfil, ...perfilRecomendaciones(perfil, aptitudes) }),
    [perfil, aptitudes],
  );
}

/** Todo lo que leen las pantallas. Un campo `undefined` es "todavía cargando": no se arma ni se acepta nada hasta tenerlos. */
export function useDatos(base: Base) {
  const { db } = base;
  const vigente = useLiveQuery(async () => (await leerRutinaVigente(db)) ?? null, [db]);
  const tests = useLiveQuery(() => leerTests(db), [db]);
  const confirmaciones = useLiveQuery(() => db.confirmaciones.toArray(), [db]);
  const maxAhora = useLiveQuery(async () => Number((await db.meta.get("maxAhora"))?.valor ?? 0), [db]);
  const descartado = useLiveQuery(async () => (await leerRetestDescartado(db)) ?? "", [db]);
  const propios = useLiveQuery(() => db.ejerciciosPropios.toArray(), [db]);
  // Ids bloqueados por dolor (REQ-F6-05): un bloqueo sin un desbloqueo posterior.
  const bloqueados = useLiveQuery(() => leerBloqueados(db), [db]);
  // Movilidad que no se propone por una zona que duele (REQ-F6-10): así el Plan muestra lo mismo que arma la sesión.
  const movilidadExcluida = useLiveQuery(async () => leerMovilidadExcluida(db, await ahoraEfectiva(db)), [db]);
  // La sesión de fuerza de hoy (día lógico): `null` si no empezó; `undefined` mientras carga (REQ-F4-16).
  const sesionHoy = useLiveQuery(async () => {
    const hoy = diaLogico(horaEfectiva(Date.now(), Number((await db.meta.get("maxAhora"))?.valor ?? 0)));
    const delDia = await db.sesiones.where("[tipo+diaLogico]").equals(["fuerza", hoy]).toArray();
    if (delDia.some((x) => x.estado === "en curso")) return "en curso" as const;
    return delDia.some((x) => x.estado === "completa" || x.estado === "incompleta") ? ("terminada" as const) : null;
  }, [db]);
  return { vigente, tests, confirmaciones, maxAhora, descartado, propios, bloqueados, movilidadExcluida, sesionHoy };
}

/** Aceptar y rechazar propuestas: cada una por separado; la rutina cambia solo al aceptar (REQ-F4-08). */
export function useServiciosPlan(
  base: Base,
  perfil: Perfil,
  vigente: Vigente,
  bloqueados: readonly string[],
  tests: readonly TestFisico[],
  propios: readonly EjercicioPropio[],
): ServiciosPlan {
  // Ids de la primera plantilla elegida: se fijan al abrir la pantalla y recién se renuevan cuando se guardó (un doble
  // toque o un reintento escribe la misma fila).
  const idsPlantilla = useRef({ v: nuevoId("v"), p: nuevoId("p") });
  return useMemo(() => {
    const { db, generacion } = base;
    const guardarNueva = async (nueva: RutinaActual, diasSemana: number[], versionId: string, planId: string) => {
      const origen = nueva.origen;
      const rutina =
        origen === "plantilla" && nueva.tipo !== null
          ? {
              id: idRutinaDePlantilla(nueva.tipo),
              nombre: TIPOS.find((t) => t.id === nueva.tipo)?.nombre ?? "Plantilla",
              origen,
            }
          : { id: vigente?.rutina.id ?? nuevoId("propia"), nombre: vigente?.rutina.nombre ?? "Mi rutina", origen };
      await guardarRutina(db, generacion, {
        rutina,
        versionId,
        planId,
        // Lo bloqueado por dolor no queda en la rutina nueva: se cambia por su alternativa o se saca (REQ-F4-08).
        dias: rutinaSinBloqueados(nueva.dias, perfil, bloqueados, propios),
        diasSemana,
        // Los días de movilidad elegidos pasan al plan nuevo (REQ-F4-11). Sin elegirlos, el objetivo puede proponer más (REQ-F4-39).
        ...(vigente?.plan.diasMovilidad !== undefined
          ? { diasMovilidad: vigente.plan.diasMovilidad }
          : origen === "plantilla" && nueva.objetivo === "movilidad y postura"
            ? { diasMovilidad: diasDeMovilidad(diasSemana, DIAS_MOVILIDAD_CON_OBJETIVO) }
            : {}),
        ...(origen === "plantilla" && nueva.objetivo !== undefined ? { objetivo: nueva.objetivo } : {}),
        ...(origen === "plantilla" && nueva.armadaCon !== undefined ? { armadaCon: nueva.armadaCon } : {}),
        ahora: await ahoraEfectiva(db),
        // Aceptar o elegir es pedir que el plan pase a esta rutina, aunque ya exista (volver de T4a a T3a).
        activar: true,
        // REQ-F4-36: aceptar una propuesta sobre la rutina propia vigente es otra versión de la misma rutina y conserva su
        // respuesta al refuerzo de postura. Una plantilla no la guarda (sigue la regla anterior, REQ-F4-05).
        ...(origen === "propia" &&
        vigente?.rutina.origen === "propia" &&
        rutina.id === vigente.rutina.id &&
        vigente.version.refuerzoPostura !== undefined
          ? { refuerzoPostura: vigente.version.refuerzoPostura }
          : {}),
      });
    };
    return {
      elegirPlantilla: async (tipo, diasSemana) => {
        const semana = armarSemana(tipo, perfil, bloqueados, { conCierre: correspondeCierre(perfil, tests) });
        await guardarNueva(
          {
            origen: "plantilla",
            tipo,
            dias: semana.map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
            objetivo: objetivoGuardado(perfil.objetivo),
            armadaCon: armadaConDe(perfil),
          },
          diasSemana,
          idsPlantilla.current.v,
          idsPlantilla.current.p,
        );
        idsPlantilla.current = { v: nuevoId("v"), p: nuevoId("p") };
      },
      aceptar: async (p, nueva, sugerencia) => {
        if (p.tipo === "calentamiento") return aceptarCalentamiento(db, generacion, p.a, await ahoraEfectiva(db));
        const mismos = nueva.dias.length === (vigente?.plan.diasSemana.length ?? -1);
        // Ids derivados de la versión vigente y de la propuesta: repetir el mismo aceptar no duplica nada.
        const clave = `${vigente?.version.id ?? "sin-rutina"}~${p.id}~${sugerencia ?? ""}`;
        await guardarNueva(
          nueva,
          mismos && vigente !== null
            ? vigente.plan.diasSemana
            : diasPropuestos(nueva.dias.length, nueva.origen === "plantilla" && nueva.tipo === "T4b"),
          `v~${clave}`,
          `p~${clave}`,
        );
      },
      rechazar: async (p) => rechazarPropuesta(db, generacion, p, perfil.zonasSensibles, await ahoraEfectiva(db)),
      guardarDias: async (diasSemana) => {
        if (vigente !== null) await guardarDiasSemana(db, generacion, vigente.plan.id, diasSemana);
      },
      guardarMovilidad: async (dias) => {
        if (vigente !== null) await guardarDiasMovilidad(db, generacion, vigente.plan.id, dias);
      },
    };
  }, [base, perfil, vigente, bloqueados, tests, propios]);
}

/**
 * REQ-F4-17: hechas y planificadas de la semana en curso con la regla de F8 (contarSemana). En la semana en que se
 * eligió el plan, F8 la cuenta sin plan (0 planificadas): la meta del medidor son los días del plan vigente.
 */
function semanaDelPlan(
  hechos: Hechos | null | undefined,
  diasPlan: readonly unknown[] | null,
  ahora: Parameters<typeof semanaDe>[0],
): { hechas: number; planificadas: number } | null {
  if (hechos == null || diasPlan === null) return null;
  const c = contarSemana(semanaDe(ahora), hechos);
  return { hechas: c.hechas, planificadas: c.planificadas > 0 ? c.planificadas : new Set(diasPlan).size };
}

/** REQ-F4-18: los días de la semana en curso con una sesión de fuerza hecha, con la regla de F8 (`sesionHecha`). */
function diasConSesionHecha(hechos: Hechos | null | undefined, ahora: Parameters<typeof semanaDe>[0]): DiaLogico[] {
  if (hechos == null) return [];
  const lunes = semanaDe(ahora);
  const domingo = sumarDias(lunes, 6);
  return hechos.sesiones
    .filter((x) => x.diaLogico >= lunes && x.diaLogico <= domingo && sesionHecha(x, hechos.series))
    .map((x) => x.diaLogico);
}

/**
 * D142 `[SUPUESTO D142]` (REQ-F5-01): el tope vigente de los ejercicios por segundos de la sesión de hoy, el mismo que
 * guardaría "Empezar" (`fotoDelPlan`) y que muestran la previa y la tarjeta. Se lee aparte, sin frenar la pantalla: el
 * historial se lee solo si hoy hay algún ejercicio por segundos. `undefined` mientras se lee.
 */
function useTopesSegundos(
  base: Base,
  estado: EstadoInicio,
  ...cambios: readonly unknown[]
): Record<string, number> | undefined {
  const [topes, setTopes] = useState<Record<string, number> | undefined>(undefined);
  const { perfil, aptitudes } = estado;
  // `cambios` (la rutina vigente, la sesión de hoy y lo hecho, de `useLiveQuery`): con uno nuevo se vuelven a leer.
  const [vigente, sesionHoy, hechos] = cambios;
  useEffect(() => {
    void [vigente, sesionHoy, hechos];
    let vivo = true;
    if (perfil === null) return;
    (async () => {
      const { conHistoria, fotoDelPlan, itemsDelDia, leerEntorno } = await import("./sesion/cargarSesion");
      const ahora = await ahoraEfectiva(base.db);
      const e = await leerEntorno(base.db, ahora);
      const hoy = e.vigente === null ? null : sesionDeHoy(ahora, e.vigente.plan);
      if (hoy === null) return vivo && setTopes({});
      const items = itemsDelDia(e, perfil, hoy.indice);
      const segundos = (id: string) => e.fichas.find((f) => f.id === id)?.paso === "segundos";
      if (!items.some((i) => segundos(i.ejercicioId))) return vivo && setTopes({});
      const leido = await conHistoria(
        base.db,
        e,
        items.map((i) => i.ejercicioId),
      );
      const foto = fotoDelPlan(leido, { perfil, aptitudes }, items, ahora);
      // Con la sesión de fuerza de hoy en curso o terminada, lo que se muestra es el objetivo de esa sesión (su foto y lo
      // guardado al elegir una alternativa), no el tope de una sesión nueva: la en curso o, si no, la última de hoy.
      const deHoy = ordenarSesiones(
        leido.sesiones.filter((x) => x.tipo === "fuerza" && x.diaLogico === diaLogico(ahora)),
      );
      const sesionDeHoyGuardada = deHoy.find((x) => x.estado === "en curso") ?? deHoy[deHoy.length - 1];
      // D143: en una sesión de antes del cambio, la foto de una plancha está en reps y no es un objetivo por segundos: sin
      // series en segundos no cuenta, y con ellas (la que cruzó la actualización) su objetivo es el rango por defecto.
      const enSegundosHoy = (s: Sesion) => (id: string) =>
        segundos(id) &&
        sesionEnSegundosPara(
          s,
          id,
          leido.series.filter((x) => x.sesionId === s.id && x.ejercicioId === id),
        );
      const deLaSesion =
        sesionDeHoyGuardada === undefined
          ? {}
          : objetivosDeLaSesion(fotoEnSegundos(sesionDeHoyGuardada), enSegundosHoy(sesionDeHoyGuardada));
      if (vivo)
        setTopes({
          ...Object.fromEntries(foto.filter((f) => segundos(f.ejercicioId)).map((f) => [f.ejercicioId, f.repsMax])),
          ...deLaSesion,
        });
    })().catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [base, perfil, aptitudes, vigente, sesionHoy, hechos]);
  return topes;
}

/**
 * D156 (REQ-F4-08): las variantes que el historial pide para la rutina. Se leen aparte y un momento después de abrir, sin
 * frenar la pantalla: hasta entonces el plan se ve sin esas propuestas. Vacío si algo falla.
 */
function useVariantes(base: Base, estado: EstadoInicio, ...cambios: readonly unknown[]): VarianteDeRutina[] {
  const [variantes, setVariantes] = useState<VarianteDeRutina[]>([]);
  const { perfil, aptitudes } = estado;
  const [vigente, sesionHoy, bloqueados] = cambios;
  useEffect(() => {
    void [vigente, sesionHoy, bloqueados];
    let vivo = true;
    if (perfil === null) return;
    const t = setTimeout(() => {
      (async () => {
        const { conHistoria, leerEntorno, variantesDeLaRutina } = await import("./sesion/cargarSesion");
        const ahora = await ahoraEfectiva(base.db);
        const e = await leerEntorno(base.db, ahora);
        const ids = (e.vigente?.version.dias ?? []).flatMap((d) => d.ejercicios.map((x) => x.ejercicioId));
        if (ids.length === 0) return vivo && setVariantes([]);
        const leido = await conHistoria(base.db, e, ids);
        if (vivo) setVariantes(variantesDeLaRutina(leido, { perfil, aptitudes }, ahora));
      })().catch(() => vivo && setVariantes([]));
    }, 500);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [base, perfil, aptitudes, vigente, sesionHoy, bloqueados]);
  return variantes;
}

export function PlanRuta({
  base,
  estado,
  avisos,
  recorrido = false,
}: {
  base: Base;
  estado: EstadoInicio;
  avisos: ReactNode;
  /** REQ-F1-23: solo la ruta "/" de la app monta el recorrido de bienvenida; los tests de la pantalla no lo ven. */
  recorrido?: boolean;
}) {
  const d = useDatos(base);
  // REQ-F4-17: las sesiones hechas y planificadas de esta semana, con la regla de F8 (contarSemana).
  const hechos = useHechosONulo(base);
  const perfil = estado.perfil;
  const topesSegundos = useTopesSegundos(base, estado, d.vigente, d.sesionHoy, hechos);
  const variantes = useVariantes(base, estado, d.vigente, d.sesionHoy, d.bloqueados);
  const paraArmar = usePerfilParaArmar(estado);
  const servicios = useServiciosPlan(
    base,
    paraArmar,
    d.vigente ?? null,
    d.bloqueados ?? [],
    d.tests ?? [],
    d.propios ?? [],
  );
  if (
    perfil === null ||
    d.vigente === undefined ||
    d.tests === undefined ||
    d.confirmaciones === undefined ||
    d.bloqueados === undefined ||
    d.propios === undefined ||
    d.maxAhora === undefined ||
    d.sesionHoy === undefined
  )
    return <Cargando />;
  const bloqueados = d.bloqueados;
  const datos = {
    perfil: paraArmar,
    vigente:
      d.vigente === null
        ? null
        : {
            origen: d.vigente.rutina.origen,
            tipo: tipoDeRutina(d.vigente.rutina.id),
            version: d.vigente.version,
            plan: d.vigente.plan,
          },
    tests: d.tests,
    bloqueados,
    movilidadExcluida: d.movilidadExcluida ?? [],
    confirmaciones: d.confirmaciones,
    propios: d.propios,
    ahora: horaEfectiva(Date.now(), d.maxAhora),
    sesionDeHoy: d.sesionHoy,
    semanaActual: semanaDelPlan(hechos, d.vigente?.plan.diasSemana ?? null, horaEfectiva(Date.now(), d.maxAhora)),
    diasHechos: diasConSesionHecha(hechos, horaEfectiva(Date.now(), d.maxAhora)),
    diasMovilidadHechos:
      hechos == null ? [] : diasConMovilidadHecha(semanaDe(horaEfectiva(Date.now(), d.maxAhora)), hechos.sesiones),
    // DES-D4-45: una movilidad empezada y sin terminar (la tarjeta "Movilidad de hoy" ofrece retomarla).
    movilidadEnCurso:
      hechos == null ? false : hechos.sesiones.some((x) => x.tipo === "movilidad" && x.estado === "en curso"),
    // DES-D4-45: una sesión de fuerza en curso de cualquier día (`/sesion/movilidad` lleva a ella, no a la movilidad).
    fuerzaEnCurso: hechos == null ? false : hechos.sesiones.some((x) => x.tipo === "fuerza" && x.estado === "en curso"),
    // REQ-F1-19: "Tu horario" en la tarjeta de hoy, solo si hay uno guardado.
    horario: perfil.horaEntrenamiento,
    // REQ-F6-17: la sesión de hoy con la mitad de las series si la semana es de descarga.
    enDescarga: hechos == null ? false : estadoDescarga(hechos, Date.now()).enCurso,
    ...(topesSegundos === undefined ? {} : { topesSegundos }),
    variantes,
  };
  const plan = (
    <Plan
      avisos={
        <>
          {avisos}
          <RecordatoriosDolorZona base={base} propios={d.propios} />
        </>
      }
      descarga={hechos == null ? null : <DescargaConectada base={base} hechos={hechos} lugar="plan" />}
      datos={datos}
      servicios={servicios}
      alAceptarNueva={(rutina, p, s) => aplicarPropuesta(rutina, p, paraArmar, bloqueados, s)}
    />
  );
  if (!recorrido) return plan;
  return (
    <>
      {plan}
      <RecorridoDelPlan hayPlan={d.vigente !== null} sesiones={hechos == null ? null : hechos.sesiones.length} />
    </>
  );
}

/**
 * D145, "Pero que cada 7 dias avise": en el inicio, el recordatorio de cada zona que la sesión del día sigue evitando por el
 * dolor repetido (día 7, 14, 21… desde que se evita). Se lee un momento después de abrir, como las misiones de hoy: no
 * compite con lo primero que se ve (DES-D1-06). "Entendido" lo marca visto hasta la marca siguiente.
 */
function RecordatoriosDolorZona({ base, propios }: { base: Base; propios: readonly EjercicioPropio[] }) {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setListo(true), 1000);
    return () => clearTimeout(t);
  }, []);
  const recordatorios = useLiveQuery(
    () => (listo ? leerRecordatoriosDolorZona(base.db).catch(() => []) : []),
    [base.db, listo],
  );
  if (recordatorios === undefined || recordatorios.length === 0) return null;
  return (
    <>
      {recordatorios.map((r) => (
        <RecordatorioDolorZona
          key={r.id}
          recordatorio={{
            id: r.id,
            zona: r.zona,
            ejercicios: r.ejercicios.map((id) => nombreDe(id, propios) ?? "un ejercicio"),
          }}
          alEntendido={() =>
            void (async () =>
              marcarRecordatorioDolorZonaVisto(base.db, base.generacion, r, await ahoraEfectiva(base.db)))().catch(
              () => undefined,
            )
          }
        />
      ))}
    </>
  );
}

/** "Empezar" con el error traducido a lo que hay que decirle a la persona (REQ-F4-19, DES-F4-07). */
async function empezarDicho(base: Base, e: { rutinaId: string; planId: string; versionId: string }): Promise<void> {
  try {
    await empezarRutina(base.db, base.generacion, { ...e, ahora: await ahoraEfectiva(base.db) });
  } catch (error) {
    const codigo = error instanceof Error ? error.message : "";
    if (codigo.includes("ARGFIT-F4-SESION-HOY")) throw new ErrorEmpezar(TEXTO_SESION_HOY);
    if (codigo.includes("ARGFIT-F4-EJERCICIO")) {
      const faltan = await nombresFaltantes(base.db, e.rutinaId);
      throw new ErrorEmpezar(
        `No se puede empezar: falta ${faltan.join(", ") || "un ejercicio"}. Editá la rutina para sacarlo o cambiarlo.`,
      );
    }
    if (codigo.includes("ARGFIT-F4-RUTINA"))
      throw new ErrorEmpezar(
        "Esta rutina tiene valores fuera de rango o no tiene entre 1 y 6 días: editala y guardala de nuevo.",
      );
    throw error;
  }
}

/**
 * Mis rutinas (REQ-F4-19, REQ-F4-25): las rutinas propias guardadas; "Empezar" escribe un plan nuevo y "Duplicar" una
 * rutina nueva, con los ids generados al tocar; "Eliminar" llega ya confirmado y la capa de datos rechaza la activa.
 */
export function MisRutinasRuta({ base }: { base: Base }) {
  const rutinas = useLiveQuery(() => leerRutinasPropias(base.db), [base.db]);
  // Los propios nombran sus ejercicios en el texto exportado (REQ-F4-30).
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]);
  // La confirmación de una rutina recién importada llega en el estado del historial, no en la URL (REQ-F4-31).
  const estadoHistorial = useHistoryState<{ importada?: unknown; guardada?: unknown } | null>();
  const importada = typeof estadoHistorial?.importada === "string" ? estadoHistorial.importada : null;
  // La confirmación de una rutina recién guardada en el creador viaja igual, pero se lee una sola vez a estado local y el
  // del historial se limpia enseguida: al recargar o volver con la ventana abierta no reaparece (DES-D4-46).
  const [guardada, setGuardada] = useState(() => rutinaGuardada(estadoHistorial?.guardada));
  const [, navegar] = useLocation();
  const hayGuardadaEnHistorial = rutinaGuardada(estadoHistorial?.guardada) !== null;
  useEffect(() => {
    // `replace` a la misma ruta sin estado: la ruta no se desmonta y el aviso local sigue (idempotente con StrictMode).
    if (hayGuardadaEnHistorial) navegar("/plan/rutinas", { replace: true });
  }, [hayGuardadaEnHistorial, navegar]);
  // Un id por rutina que se está por empezar: un doble toque o un reintento escribe la misma fila (idempotente).
  const idsEmpezar = useRef(new Map<string, { p: string; v: string }>());
  const idsDuplicar = useRef(new Map<string, { r: string; v: string }>());
  const bloqueados = useLiveQuery(() => leerBloqueados(base.db), [base.db]);
  if (rutinas === undefined || bloqueados === undefined || propios === undefined) return <Cargando />;
  return (
    <MisRutinas
      bloqueados={bloqueados}
      propios={propios}
      guardada={guardada}
      // Cerrar la ventana: el aviso local se borra (el estado del historial ya se limpió al leerlo).
      alAceptarGuardada={() => setGuardada(null)}
      // Lo mismo antes de ir al editor; el editor es el mismo que el de "Editar".
      alSeguirEditando={(rutinaId) => {
        setGuardada(null);
        // Misma ruta que "Editar" de la tarjeta (`rutaEditar`, en MisRutinas, que se baja aparte: no se importa acá).
        navegar(`/plan/rutina?id=${encodeURIComponent(rutinaId)}`);
      }}
      aviso={importada === null ? null : `Se guardó ${importada} en Mis rutinas. Tu plan activo no cambió.`}
      rutinas={rutinas.map((r) => ({
        id: r.rutina.id,
        nombre: r.rutina.nombre,
        dias: r.version.dias,
        activa: r.activa,
      }))}
      alEmpezar={async (rutinaId) => {
        const ids = idsEmpezar.current.get(rutinaId) ?? { p: nuevoId("p"), v: nuevoId("v") };
        idsEmpezar.current.set(rutinaId, ids);
        await empezarDicho(base, { rutinaId, planId: ids.p, versionId: ids.v });
        idsEmpezar.current.delete(rutinaId);
      }}
      alDuplicar={async (rutinaId) => {
        // Ids de la copia fijados al tocar: un doble toque o un reintento escribe la misma fila (REQ-F4-25).
        const ids = idsDuplicar.current.get(rutinaId) ?? { r: nuevoId("propia"), v: nuevoId("v") };
        idsDuplicar.current.set(rutinaId, ids);
        const nombre = await duplicarRutina(base.db, base.generacion, {
          rutinaId,
          nuevaRutinaId: ids.r,
          versionId: ids.v,
          ahora: await ahoraEfectiva(base.db),
        });
        idsDuplicar.current.delete(rutinaId);
        return nombre;
      }}
      // La pantalla ya evita el doble toque: si la rutina no está, otra pestaña la eliminó y se dice (REQ-F4-25).
      alEliminar={(rutinaId) => eliminarRutina(base.db, base.generacion, rutinaId, { exigirExistente: true })}
    />
  );
}

/**
 * "Importar rutina" (`/plan/rutinas/importar`, REQ-F4-31): guarda la rutina revisada sin volverla el plan activo. Lo que
 * se deja pausado por dolor pasa por el mismo desbloqueo que en el creador (REQ-F6-05), en la misma transacción que la
 * rutina. Ids fijados al abrir.
 */
export function ImportarRutinaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const guardadas = useLiveQuery(() => leerRutinasPropias(base.db), [base.db]);
  const bloqueados = useLiveQuery(() => leerBloqueados(base.db), [base.db]);
  const ids = useRef({ r: nuevoId("propia"), v: nuevoId("v"), p: nuevoId("p") });
  const [, navegar] = useLocation();
  const perfil = estado.perfil;
  if (perfil === null || guardadas === undefined || bloqueados === undefined) return <Cargando />;
  return (
    <ImportarRutina
      perfil={perfil}
      bloqueados={bloqueados}
      nombresExistentes={guardadas.map((g) => g.rutina.nombre)}
      alGuardar={async ({ nombre, dias, desbloquear }) => {
        // Los desbloqueos elegidos y la rutina van en una sola transacción: o queda todo o no queda nada.
        await guardarRutina(base.db, base.generacion, {
          rutina: { id: ids.current.r, nombre, origen: "propia" },
          versionId: ids.current.v,
          planId: ids.current.p,
          dias,
          diasSemana: diasPropuestos(dias.length),
          ahora: await ahoraEfectiva(base.db),
          activar: false,
          desbloquear,
        });
        navegar("/plan/rutinas", { state: { importada: nombre } });
      }}
    />
  );
}

/** El aviso "Rutina guardada" que llega en el estado del historial (DES-D4-46); cualquier otra forma se ignora. */
function rutinaGuardada(valor: unknown): { id: string; activa: boolean } | null {
  if (typeof valor !== "object" || valor === null) return null;
  const { id, activa } = valor as { id?: unknown; activa?: unknown };
  return typeof id === "string" && typeof activa === "boolean" ? { id, activa } : null;
}

export const TEXTO_RUTINA_ELIMINADA = "Esta rutina ya no existe. Volvé a Mis rutinas.";

/** Crear (`/plan/rutina`) o editar (`/plan/rutina?id=<rutinaId>`) una rutina propia (REQ-F4-20 a REQ-F4-23). */
export function RutinaPropiaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const rutinaId = new URLSearchParams(useSearch()).get("id");
  const [, navegar] = useLocation();
  const d = useDatos(base);
  const guardadas = useLiveQuery(() => leerRutinasPropias(base.db), [base.db]);
  // Ids de la versión y del plan: se fijan al abrir la pantalla, así un doble toque o un reintento no duplican.
  const ids = useRef({ v: nuevoId("v"), p: nuevoId("p"), r: nuevoId("propia"), e: nuevoId("p"), ev: nuevoId("v") });
  // Otra pestaña eliminó la rutina que se editaba: lo dijo `guardarRutina` al guardar, o la lista dejó de traerla.
  const [eliminada, setEliminada] = useState(false);
  const seVio = useRef<string | null>(null);
  const perfil = estado.perfil;
  const paraArmar = usePerfilParaArmar(estado);
  if (
    perfil === null ||
    d.vigente === undefined ||
    d.tests === undefined ||
    d.confirmaciones === undefined ||
    d.bloqueados === undefined ||
    d.propios === undefined ||
    guardadas === undefined
  )
    return <Cargando />;
  const vigente = d.vigente;
  const existente = rutinaId === null ? undefined : guardadas.find((r) => r.rutina.id === rutinaId);
  if (existente !== undefined) seVio.current = existente.rutina.id;
  if (rutinaId !== null && (existente === undefined || eliminada))
    return (
      <main style={pantalla}>
        <h1>Editar rutina</h1>
        <p role="alert">
          {eliminada || seVio.current === rutinaId ? TEXTO_RUTINA_ELIMINADA : "No encontramos esa rutina."}
        </p>
        <Link href="/plan/rutinas" className="boton-enlace">
          Volver a Mis rutinas
        </Link>
      </main>
    );
  // Una rutina nueva o la activa queda como plan activo; otra rutina editada se guarda sin cambiar el plan (REQ-F4-23).
  const activaAlGuardar = existente === undefined || existente.activa;
  // REQ-F4-36: la respuesta guardada en la última versión; en una rutina nueva o sin respuesta, la regla anterior.
  const refuerzoInicial = sumaRefuerzoPostura(existente?.version.refuerzoPostura, perfil, d.tests);
  return (
    <Suspense fallback={<Cargando />}>
      <RutinaPropia
        claveBorrador={claveBorrador(
          existente === undefined ? undefined : { rutinaId: existente.rutina.id, versionId: existente.version.id },
        )}
        key={rutinaId ?? "nueva"}
        perfil={paraArmar}
        bloqueados={d.bloqueados}
        confirmaciones={d.confirmaciones}
        propios={d.propios}
        refuerzoInicial={refuerzoInicial}
        {...(existente === undefined
          ? {}
          : { inicial: { nombre: existente.rutina.nombre, dias: existente.version.dias } })}
        alGuardar={async ({ nombre, dias, refuerzoPostura }) => {
          // Si la cantidad de días no cambió, la activa conserva sus días de la semana; si no, los propuestos (REQ-F4-10).
          const mismos =
            existente?.activa === true && vigente !== null && vigente.plan.diasSemana.length === dias.length;
          try {
            await guardarRutina(base.db, base.generacion, {
              rutina: { id: existente?.rutina.id ?? ids.current.r, nombre, origen: "propia" },
              versionId: ids.current.v,
              planId: ids.current.p,
              dias,
              diasSemana: mismos && vigente !== null ? vigente.plan.diasSemana : diasPropuestos(dias.length),
              ...(vigente?.plan.diasMovilidad === undefined ? {} : { diasMovilidad: vigente.plan.diasMovilidad }),
              ahora: await ahoraEfectiva(base.db),
              // Abierta con `?id=`: si otra pestaña la eliminó, no se recrea ni se vuelve el plan activo.
              editaExistente: existente !== undefined,
              // La respuesta que se veía, también si no se tocó (REQ-F4-36).
              refuerzoPostura,
            });
          } catch (error) {
            if (error instanceof Error && error.message.includes("ARGFIT-F4-RUTINA-ELIMINADA")) setEliminada(true);
            throw error;
          }
          // DES-D4-46: la confirmación se ve sobre Mis rutinas; qué rutina fue y si quedó activa viajan en el historial.
          navegar("/plan/rutinas", {
            state: { guardada: { id: existente?.rutina.id ?? ids.current.r, activa: activaAlGuardar } },
          });
        }}
        alDesbloquear={async (ejercicioId) =>
          desbloquearEjercicio(base.db, base.generacion, ejercicioId, await ahoraEfectiva(base.db))
        }
      />
    </Suspense>
  );
}
