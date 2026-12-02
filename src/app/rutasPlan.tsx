// REQ-F4-01 · REQ-F4-03 · REQ-F4-08 · REQ-F4-10 · REQ-F3-01 · REQ-F3-03 · REQ-F3-04 · REQ-F3-06 · REQ-F3-08 · REQ-F1-04 · REQ-F1-07 · TST-F4-005 · TST-F3-013 · TST-F1-020 · TASK-F4-02 · TASK-F4-03 · TASK-F3-01 · TASK-F3-03 · TASK-F1-03
// Rutas del plan, la evaluación y el perfil (conexión de las pantallas con los datos). [SUPUESTO] Este archivo no está en
// las filas de las TASK: las pantallas necesitan una ruta y `rutas.tsx` no debe crecer con la lógica de cada feature.
import { useLiveQuery } from "dexie-react-hooks";
import { type ReactNode, useMemo, useRef } from "react";
import { useLocation } from "wouter";
import { zonasDeclaradas } from "../catalogo/biblioteca";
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
import { guardarConfirmacion, guardarMovimientos, guardarRutina, leerRutinaVigente } from "../data/rutinas";
import {
  descartarRetest,
  guardarMarcas,
  guardarMedicion,
  leerRetestDescartado,
  leerTests,
  marcasPedibles,
  testAMedias,
} from "../data/tests";
import {
  CONFIRMACION_CALENTAMIENTO_ACEPTADO,
  CONFIRMACION_CALENTAMIENTO_RECHAZADO,
  correspondeCierre,
  unirZonas,
} from "../domain/calentamiento";
import { diasPropuestos } from "../domain/dias";
import { armarSemana } from "../domain/plan";
import { CONFIRMACION_DESBLOQUEO, desbloqueosDe, estadoEjercicio } from "../domain/progresion/dolor";
import { CONFIRMACION_MANTENER } from "../domain/progresion/zonas";
import {
  aceptar as aplicarPropuesta,
  CONFIRMACION_RECHAZADA,
  type PerfilRecomendaciones,
  type Propuesta,
  type RutinaActual,
  recomendaciones,
} from "../domain/recomendaciones";
import { idsDeRutina } from "../domain/rutinaPropia";
import { horaEfectiva, semanaDe } from "../domain/tiempo";
import type { Confirmacion, Perfil, TestFisico } from "../domain/tipos";
import { MarcasFuerza } from "../features/evaluacion/MarcasFuerza";
import { Resistencia } from "../features/evaluacion/Resistencia";
import { Resultado } from "../features/evaluacion/Resultado";
import { TestMovilidad } from "../features/evaluacion/TestMovilidad";
import { TestPostura } from "../features/evaluacion/TestPostura";
import { EditarPerfil } from "../features/perfil/EditarPerfil";
import { Plan, type ServiciosPlan } from "../features/plan/Plan";
import { RutinaPropia } from "../features/plan/RutinaPropia";

type Base = { db: ArgFitDb; generacion: number };
const idRutinaDePlantilla = (tipo: string) => `plantilla-${tipo}`;
const tipoDeRutina = (id: string): IdTipo | null => {
  const t = id.startsWith("plantilla-") ? tipoPorId(id.slice("plantilla-".length)) : undefined;
  return t?.id ?? null;
};
const nuevoId = (prefijo: string) => `${prefijo}-${crypto.randomUUID()}`;

/** Ids bloqueados por dolor (REQ-F6-05): un bloqueo sin un desbloqueo posterior. */
function useBloqueados(db: ArgFitDb): string[] {
  return (
    useLiveQuery(async () => {
      const [bloqueos, confirmaciones] = await Promise.all([db.bloqueos.toArray(), db.confirmaciones.toArray()]);
      const desbloqueos = desbloqueosDe(confirmaciones);
      return [...new Set(bloqueos.map((b) => b.ejercicioId))].filter(
        (id) => estadoEjercicio(id, bloqueos, desbloqueos) === "bloqueado",
      );
    }, [db]) ?? []
  );
}

function perfilRecomendaciones(p: Perfil): PerfilRecomendaciones & { trabajoSentado: boolean } {
  return { ...p };
}

function useDatos(base: Base) {
  const vigente = useLiveQuery(async () => (await leerRutinaVigente(base.db)) ?? null, [base.db]);
  const tests = useLiveQuery(() => leerTests(base.db), [base.db]);
  const confirmaciones = useLiveQuery(() => base.db.confirmaciones.toArray(), [base.db]);
  const maxAhora = useLiveQuery(async () => Number((await base.db.meta.get("maxAhora"))?.valor ?? 0), [base.db]);
  const descartado = useLiveQuery(async () => (await leerRetestDescartado(base.db)) ?? "", [base.db]);
  const bloqueados = useBloqueados(base.db);
  return { vigente, tests, confirmaciones, maxAhora, descartado, bloqueados };
}

/** Aceptar y rechazar propuestas: cada una por separado; la rutina cambia solo al aceptar (REQ-F4-08). */
function useServiciosPlan(
  base: Base,
  perfil: Perfil,
  vigente: Awaited<ReturnType<typeof leerRutinaVigente>>,
  bloqueados: string[],
  tests: readonly TestFisico[],
): ServiciosPlan {
  return useMemo(() => {
    const { db, generacion } = base;
    const guardarNueva = async (nueva: RutinaActual, diasSemana: number[]) => {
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
        versionId: nuevoId("v"),
        planId: nuevoId("p"),
        dias: nueva.dias,
        diasSemana,
        ahora: Date.now(),
      });
    };
    const decision = (c: Omit<Confirmacion, "id" | "fecha">): Promise<void> => {
      const fecha = Date.now();
      return guardarConfirmacion(db, generacion, { ...c, id: nuevoId("conf"), fecha });
    };
    return {
      elegirPlantilla: async (tipo, diasSemana) => {
        const semana = armarSemana(tipo, perfil, bloqueados, { conCierre: correspondeCierre(perfil, tests) });
        await guardarNueva(
          { origen: "plantilla", tipo, dias: semana.map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })) },
          diasSemana,
        );
      },
      aceptar: async (p, nueva) => {
        if (p.tipo === "calentamiento")
          return decision({ tipo: CONFIRMACION_CALENTAMIENTO_ACEPTADO, ejercicioId: "", zona: unirZonas(p.a) });
        const mismos = nueva.dias.length === (vigente?.plan.diasSemana.length ?? -1);
        await guardarNueva(
          nueva,
          mismos && vigente !== null ? vigente.plan.diasSemana : diasPropuestos(nueva.dias.length),
        );
      },
      rechazar: async (p) => {
        if (p.tipo === "calentamiento")
          return decision({ tipo: CONFIRMACION_CALENTAMIENTO_RECHAZADO, ejercicioId: "", zona: unirZonas(p.a) });
        if (p.tipo === "cambiar-ejercicio" && p.motivo === "carga-alta") {
          const zona = zonasDeclaradas(perfil.zonasSensibles)[0] ?? null;
          await decision({ tipo: CONFIRMACION_MANTENER, ejercicioId: p.de, zona });
        }
        await decision({ tipo: CONFIRMACION_RECHAZADA, ejercicioId: p.id, zona: null });
      },
      mover: async (movimientos) => {
        if (vigente !== null) await guardarMovimientos(db, generacion, vigente.plan.id, movimientos);
      },
    };
  }, [base, perfil, vigente, bloqueados, tests]);
}

export function PlanRuta({ base, estado, avisos }: { base: Base; estado: EstadoInicio; avisos: ReactNode }) {
  const d = useDatos(base);
  const perfil = estado.perfil;
  const servicios = useServiciosPlan(base, perfil ?? ({} as Perfil), d.vigente ?? null, d.bloqueados, d.tests ?? []);
  if (perfil === null || d.vigente === undefined || d.tests === undefined || d.confirmaciones === undefined)
    return null;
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
        bloqueados: d.bloqueados,
        confirmaciones: d.confirmaciones,
        ahora: Date.now(),
      }}
      servicios={servicios}
      alAceptarNueva={(rutina, p, s) => aplicarPropuesta(rutina, p, perfil, d.bloqueados, s)}
    />
  );
}

export function RutinaPropiaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const d = useDatos(base);
  const perfil = estado.perfil;
  if (perfil === null || d.vigente === undefined || d.confirmaciones === undefined) return null;
  const vigente = d.vigente;
  const propia = vigente !== null && vigente.rutina.origen === "propia";
  const dias = propia ? [...vigente.plan.diasSemana].sort((a, b) => a - b) : [];
  return (
    <RutinaPropia
      perfil={perfil}
      bloqueados={d.bloqueados}
      confirmaciones={d.confirmaciones}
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
          rutina: { id: propia ? vigente.rutina.id : nuevoId("propia"), nombre, origen: "propia" },
          versionId: nuevoId("v"),
          planId: nuevoId("p"),
          dias: diasRutina,
          diasSemana,
          ahora: Date.now(),
        });
        irA("/");
      }}
      alDesbloquear={(ejercicioId) =>
        guardarConfirmacion(base.db, base.generacion, {
          id: nuevoId("desbloqueo"),
          tipo: CONFIRMACION_DESBLOQUEO,
          ejercicioId,
          zona: null,
          fecha: Date.now(),
        })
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
  const idNuevo = useRef(nuevoId("test"));
  const perfil = estado.perfil;
  const servicios = useServiciosPlan(base, perfil ?? ({} as Perfil), d.vigente ?? null, d.bloqueados, d.tests ?? []);
  if (
    perfil === null ||
    d.tests === undefined ||
    d.vigente === undefined ||
    d.confirmaciones === undefined ||
    d.maxAhora === undefined
  )
    return null;
  const tests = d.tests;
  const medir = (tipo: "movilidad" | "postura" | "resistencia") => {
    const aMedias = testAMedias(tests, tipo);
    const testId = aMedias?.id ?? idNuevo.current;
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
            ahora: Date.now(),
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
            ahora: Date.now(),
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
        pedibles={marcasPedibles(perfil, d.bloqueados)}
        unidades={perfil.unidades}
        alGuardar={async ({ marcas, pesoCorporal }) =>
          void (await guardarMarcas(base.db, base.generacion, {
            testId: idNuevo.current,
            marcas,
            pesoCorporal,
            ahora: Date.now(),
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
    rutina === null
      ? []
      : recomendaciones(perfilRecomendaciones(perfil), rutina, tests, d.bloqueados, d.confirmaciones);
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
          : servicios.aceptar(p, aplicarPropuesta(rutina, p, perfil, d.bloqueados, s), s)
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
        guardarEdad: (edad) => guardarEdad(db, generacion, edad, Date.now()),
        sacarZonas: (salen, nuevas) => sacarZonas(db, generacion, salen, nuevas, Date.now(), nuevoId("sacar-zona")),
        confirmarVistoBueno: () => confirmarVistoBueno(db, generacion, Date.now()),
        guardarAptitud: (respuestas, id) => guardarAptitud(db, generacion, respuestas, Date.now(), id),
      }}
    />
  );
}
