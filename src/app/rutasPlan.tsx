// REQ-F4-01 · REQ-F4-03 · REQ-F4-08 · REQ-F4-10 · REQ-F3-01 · REQ-F3-03 · REQ-F3-04 · REQ-F3-06 · REQ-F3-08 · REQ-F1-04 · REQ-F1-07 · TST-F4-005 · TST-F3-013 · TST-F1-020 · TASK-F4-02 · TASK-F4-03 · TASK-F3-01 · TASK-F3-03 · TASK-F1-03 · REQ-F4-17 · REQ-F4-18 · TASK-D4-13 · TASK-D4-15
// Rutas del plan, la evaluación y el perfil (conexión de las pantallas con los datos). [SUPUESTO] Este archivo no está en
// las filas de las TASK: las pantallas necesitan una ruta y `rutas.tsx` no debe crecer con la lógica de cada feature.
import { useLiveQuery } from "dexie-react-hooks";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { type IdTipo, TIPOS, tipoPorId } from "../catalogo/plantillas";
import type { ArgFitDb } from "../data/db";
import {
  confirmarVistoBueno,
  type EstadoInicio,
  guardarAptitud,
  guardarEdad,
  responderPerfil,
  sacarZonas,
} from "../data/inicio";
import { leerHechos } from "../data/progreso";
import {
  aceptarCalentamiento,
  desbloquearEjercicio,
  guardarDiasMovilidad,
  guardarDiasSemana,
  guardarMovimientos,
  guardarRutina,
  leerBloqueados,
  leerRutinaVigente,
  rechazarPropuesta,
} from "../data/rutinas";
import {
  ahoraEfectiva,
  descartarRetest,
  guardarMarcas,
  guardarMedicion,
  leerRetestDescartado,
  leerTests,
  marcasPedibles,
  testAMedias,
} from "../data/tests";
import { correspondeCierre } from "../domain/calentamiento";
import { diasPropuestos } from "../domain/dias";
import { armarSemana } from "../domain/plan";
import {
  aceptar as aplicarPropuesta,
  type PerfilRecomendaciones,
  type Propuesta,
  type RutinaActual,
  recomendaciones,
} from "../domain/recomendaciones";
import { idsDeRutina, rutinaSinBloqueados } from "../domain/rutinaPropia";
import { contarSemana, sesionHecha } from "../domain/semana";
import { diaLogico, horaEfectiva, semanaDe, sumarDias } from "../domain/tiempo";
import type { DiaLogico, EjercicioPropio, Perfil, TestFisico } from "../domain/tipos";
import { MarcasFuerza } from "../features/evaluacion/MarcasFuerza";
import { Resistencia } from "../features/evaluacion/Resistencia";
import { Resultado } from "../features/evaluacion/Resultado";
import { TestMovilidad } from "../features/evaluacion/TestMovilidad";
import { TestPostura } from "../features/evaluacion/TestPostura";
import { EditarPerfil } from "../features/perfil/EditarPerfil";
import { Plan, type ServiciosPlan } from "../features/plan/Plan";
import { RutinaPropia } from "../features/plan/RutinaPropia";

type Base = { db: ArgFitDb; generacion: number };
type Vigente = Awaited<ReturnType<typeof leerRutinaVigente>>;
const idRutinaDePlantilla = (tipo: string) => `plantilla-${tipo}`;
const tipoDeRutina = (id: string): IdTipo | null => {
  const t = id.startsWith("plantilla-") ? tipoPorId(id.slice("plantilla-".length)) : undefined;
  return t?.id ?? null;
};
const nuevoId = (prefijo: string) => `${prefijo}-${crypto.randomUUID()}`;

function perfilRecomendaciones(p: Perfil): PerfilRecomendaciones & { trabajoSentado: boolean } {
  return { ...p };
}

/** Todo lo que leen las pantallas. Un campo `undefined` es "todavía cargando": no se arma ni se acepta nada hasta tenerlos. */
function useDatos(base: Base) {
  const { db } = base;
  const vigente = useLiveQuery(async () => (await leerRutinaVigente(db)) ?? null, [db]);
  const tests = useLiveQuery(() => leerTests(db), [db]);
  const confirmaciones = useLiveQuery(() => db.confirmaciones.toArray(), [db]);
  const maxAhora = useLiveQuery(async () => Number((await db.meta.get("maxAhora"))?.valor ?? 0), [db]);
  const descartado = useLiveQuery(async () => (await leerRetestDescartado(db)) ?? "", [db]);
  const propios = useLiveQuery(() => db.ejerciciosPropios.toArray(), [db]);
  // Ids bloqueados por dolor (REQ-F6-05): un bloqueo sin un desbloqueo posterior.
  const bloqueados = useLiveQuery(() => leerBloqueados(db), [db]);
  // La sesión de fuerza de hoy (día lógico): `null` si no empezó; `undefined` mientras carga (REQ-F4-16).
  const sesionHoy = useLiveQuery(async () => {
    const hoy = diaLogico(horaEfectiva(Date.now(), Number((await db.meta.get("maxAhora"))?.valor ?? 0)));
    const delDia = await db.sesiones.where("[tipo+diaLogico]").equals(["fuerza", hoy]).toArray();
    if (delDia.some((x) => x.estado === "en curso")) return "en curso" as const;
    return delDia.some((x) => x.estado === "completa" || x.estado === "incompleta") ? ("terminada" as const) : null;
  }, [db]);
  return { vigente, tests, confirmaciones, maxAhora, descartado, propios, bloqueados, sesionHoy };
}

/** Aceptar y rechazar propuestas: cada una por separado; la rutina cambia solo al aceptar (REQ-F4-08). */
function useServiciosPlan(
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
        // Los días de movilidad elegidos pasan al plan nuevo (REQ-F4-11).
        ...(vigente?.plan.diasMovilidad === undefined ? {} : { diasMovilidad: vigente.plan.diasMovilidad }),
        ahora: await ahoraEfectiva(db),
      });
    };
    return {
      elegirPlantilla: async (tipo, diasSemana) => {
        const semana = armarSemana(tipo, perfil, bloqueados, { conCierre: correspondeCierre(perfil, tests) });
        await guardarNueva(
          { origen: "plantilla", tipo, dias: semana.map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })) },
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
          mismos && vigente !== null ? vigente.plan.diasSemana : diasPropuestos(nueva.dias.length),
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
      mover: async (movimientos) => {
        if (vigente !== null) await guardarMovimientos(db, generacion, vigente.plan.id, movimientos);
      },
    };
  }, [base, perfil, vigente, bloqueados, tests, propios]);
}

/**
 * REQ-F4-17: hechas y planificadas de la semana en curso con la regla de F8 (contarSemana). En la semana en que se
 * eligió el plan, F8 la cuenta sin plan (0 planificadas): la meta del medidor son los días del plan vigente.
 */
function semanaDelPlan(
  hechos: Awaited<ReturnType<typeof leerHechos>> | null | undefined,
  diasPlan: readonly unknown[] | null,
  ahora: Parameters<typeof semanaDe>[0],
): { hechas: number; planificadas: number } | null {
  if (hechos == null || diasPlan === null) return null;
  const c = contarSemana(semanaDe(ahora), hechos);
  return { hechas: c.hechas, planificadas: c.planificadas > 0 ? c.planificadas : new Set(diasPlan).size };
}

/** REQ-F4-18: los días de la semana en curso con una sesión de fuerza hecha, con la regla de F8 (`sesionHecha`). */
function diasConSesionHecha(
  hechos: Awaited<ReturnType<typeof leerHechos>> | null | undefined,
  ahora: Parameters<typeof semanaDe>[0],
): DiaLogico[] {
  if (hechos == null) return [];
  const lunes = semanaDe(ahora);
  const domingo = sumarDias(lunes, 6);
  return hechos.sesiones
    .filter((x) => x.diaLogico >= lunes && x.diaLogico <= domingo && sesionHecha(x, hechos.series))
    .map((x) => x.diaLogico);
}

export function PlanRuta({ base, estado, avisos }: { base: Base; estado: EstadoInicio; avisos: ReactNode }) {
  const d = useDatos(base);
  // REQ-F4-17: las sesiones hechas y planificadas de esta semana, con la regla de F8 (contarSemana).
  const hechos = useLiveQuery(() => leerHechos(base.db).catch(() => null), [base.db]);
  const perfil = estado.perfil;
  const servicios = useServiciosPlan(
    base,
    perfil ?? ({} as Perfil),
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
    return null;
  const bloqueados = d.bloqueados;
  return (
    <Plan
      avisos={avisos}
      datos={{
        perfil: perfilRecomendaciones(perfil),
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
        confirmaciones: d.confirmaciones,
        propios: d.propios,
        ahora: horaEfectiva(Date.now(), d.maxAhora),
        sesionDeHoy: d.sesionHoy,
        semanaActual: semanaDelPlan(hechos, d.vigente?.plan.diasSemana ?? null, horaEfectiva(Date.now(), d.maxAhora)),
        diasHechos: diasConSesionHecha(hechos, horaEfectiva(Date.now(), d.maxAhora)),
      }}
      servicios={servicios}
      alAceptarNueva={(rutina, p, s) => aplicarPropuesta(rutina, p, perfil, bloqueados, s)}
    />
  );
}

export function RutinaPropiaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const d = useDatos(base);
  // Ids de la versión y del plan: se fijan al abrir la pantalla, así un doble toque o un reintento no duplican.
  const ids = useRef({ v: nuevoId("v"), p: nuevoId("p"), r: nuevoId("propia") });
  const perfil = estado.perfil;
  if (
    perfil === null ||
    d.vigente === undefined ||
    d.confirmaciones === undefined ||
    d.bloqueados === undefined ||
    d.propios === undefined
  )
    return null;
  const vigente = d.vigente;
  const propia = vigente !== null && vigente.rutina.origen === "propia";
  const dias = propia ? [...vigente.plan.diasSemana].sort((a, b) => a - b) : [];
  return (
    <RutinaPropia
      perfil={perfil}
      bloqueados={d.bloqueados}
      confirmaciones={d.confirmaciones}
      propios={d.propios}
      {...(propia
        ? {
            inicial: {
              nombre: vigente.rutina.nombre,
              dias: vigente.version.dias.map((rutina, i) => ({ dia: dias[i] ?? i + 1, rutina })),
            },
          }
        : {})}
      alGuardar={async ({ nombre, dias: diasRutina, diasSemana }) => {
        await guardarRutina(base.db, base.generacion, {
          rutina: { id: propia ? vigente.rutina.id : ids.current.r, nombre, origen: "propia" },
          versionId: ids.current.v,
          planId: ids.current.p,
          dias: diasRutina,
          diasSemana,
          ...(vigente?.plan.diasMovilidad === undefined ? {} : { diasMovilidad: vigente.plan.diasMovilidad }),
          ahora: await ahoraEfectiva(base.db),
        });
        irA("/");
      }}
      alDesbloquear={async (ejercicioId) =>
        desbloquearEjercicio(base.db, base.generacion, ejercicioId, await ahoraEfectiva(base.db))
      }
    />
  );
}

export function EvaluacionRuta({
  base,
  estado,
  cual,
}: {
  base: Base;
  estado: EstadoInicio;
  cual: "resultado" | "movilidad" | "postura" | "resistencia" | "fuerza";
}) {
  const [, irA] = useLocation();
  const d = useDatos(base);
  // Un id por tipo de test y por recorrido: abrir de nuevo (rehacer) crea una fila nueva y nunca pisa la anterior.
  const [idNuevo] = useState(() => nuevoId(`test-${cual}`));
  const perfil = estado.perfil;
  const servicios = useServiciosPlan(
    base,
    perfil ?? ({} as Perfil),
    d.vigente ?? null,
    d.bloqueados ?? [],
    d.tests ?? [],
    d.propios ?? [],
  );
  if (
    perfil === null ||
    d.tests === undefined ||
    d.vigente === undefined ||
    d.confirmaciones === undefined ||
    d.maxAhora === undefined ||
    d.bloqueados === undefined ||
    d.propios === undefined
  )
    return null;
  const tests = d.tests;
  const bloqueados = d.bloqueados;
  const medir = (tipo: "movilidad" | "postura" | "resistencia") => {
    const aMedias = testAMedias(tests, tipo);
    const testId = aMedias?.id ?? idNuevo;
    return { aMedias, testId };
  };
  const volver = () => irA("/evaluacion");
  if (cual === "movilidad" || cual === "postura") {
    const { aMedias, testId } = medir(cual);
    const Pantalla = cual === "movilidad" ? TestMovilidad : TestPostura;
    return (
      <Pantalla
        test={tests.find((t) => t.id === testId) ?? aMedias}
        alMedir={async (clave, valor) =>
          void (await guardarMedicion(base.db, base.generacion, {
            testId,
            tipo: cual,
            clave,
            valor,
            ahora: await ahoraEfectiva(base.db),
          }))
        }
        alTerminar={volver}
        alPosponer={() => irA("/")}
      />
    );
  }
  if (cual === "resistencia") {
    const { aMedias, testId } = medir("resistencia");
    const actual = tests.find((t) => t.id === testId) ?? aMedias;
    return (
      <Resistencia
        zonasSensibles={perfil.zonasSensibles}
        flexionesGuardadas={actual?.valores.flexiones ?? null}
        alMedir={async (clave, valor, salteadaPorZona) =>
          void (await guardarMedicion(base.db, base.generacion, {
            testId,
            tipo: "resistencia",
            clave,
            valor,
            salteadaPorZona: salteadaPorZona === true,
            ahora: await ahoraEfectiva(base.db),
          }))
        }
        alTerminar={volver}
        alPosponer={() => irA("/")}
      />
    );
  }
  if (cual === "fuerza") {
    return (
      <MarcasFuerza
        pedibles={marcasPedibles(perfil, bloqueados)}
        unidades={perfil.unidades}
        alGuardar={async ({ marcas, pesoCorporal }) =>
          void (await guardarMarcas(base.db, base.generacion, {
            testId: idNuevo,
            marcas,
            pesoCorporal,
            ahora: await ahoraEfectiva(base.db),
          }))
        }
        alPosponer={() => irA("/")}
      />
    );
  }
  const ahoraEf = horaEfectiva(Date.now(), d.maxAhora);
  const rutina: RutinaActual | null =
    d.vigente === null
      ? null
      : { origen: d.vigente.rutina.origen, tipo: tipoDeRutina(d.vigente.rutina.id), dias: d.vigente.version.dias };
  const propuestas: Propuesta[] =
    rutina === null ? [] : recomendaciones(perfilRecomendaciones(perfil), rutina, tests, bloqueados, d.confirmaciones);
  return (
    <Resultado
      tests={tests}
      ahoraEf={ahoraEf}
      descartadoEn={d.descartado === "" ? null : (d.descartado ?? null)}
      propuestas={propuestas}
      alRehacer={(tipo) => irA(`/evaluacion/${tipo}`)}
      alDescartarRetest={() => descartarRetest(base.db, base.generacion, semanaDe(ahoraEf))}
      alAceptar={(p, s) =>
        rutina === null
          ? Promise.resolve()
          : servicios.aceptar(p, aplicarPropuesta(rutina, p, perfil, bloqueados, s), s)
      }
      alRechazar={servicios.rechazar}
    />
  );
}

export function PerfilRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const d = useDatos(base);
  const perfil = estado.perfil;
  if (perfil === null || d.vigente === undefined) return null;
  const { db, generacion } = base;
  return (
    <EditarPerfil
      perfil={perfil}
      aptitudes={estado.aptitudes}
      idsEnRutina={d.vigente === null ? [] : idsDeRutina(d.vigente.version.dias)}
      servicios={{
        responder: (r) => responderPerfil(db, generacion, r),
        guardarEdad: async (edad) => guardarEdad(db, generacion, edad, await ahoraEfectiva(db)),
        sacarZonas: async (salen) => sacarZonas(db, generacion, salen, await ahoraEfectiva(db), "sacar-zona"),
        confirmarVistoBueno: async () => confirmarVistoBueno(db, generacion, await ahoraEfectiva(db)),
        guardarAptitud: async (respuestas, id) =>
          guardarAptitud(db, generacion, respuestas, await ahoraEfectiva(db), id),
      }}
    />
  );
}
