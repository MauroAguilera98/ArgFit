// REQ-F3-01 · REQ-F3-03 · REQ-F3-04 · REQ-F3-06 · REQ-F3-08 · REQ-F1-04 · REQ-F1-07 · REQ-F4-08 · TST-F3-013 · TST-F1-020 · TST-F1-021 · TASK-F3-01 · TASK-F3-03 · TASK-F1-03 · TASK-D1-01 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09 · REQ-F1-20 · TST-F1-072 · TASK-F1-11 · TST-F3-038 · TASK-D4-58 · TST-F1-104 · TASK-F1-15
// REQ-F3-09 · TST-F3-036 · TST-F3-042 · TST-F3-043 · TST-F3-044 · TASK-F3-09 · DES-F3-03
// Rutas de la evaluación y del perfil, aparte de `rutasPlan.tsx` para que se carguen al abrirlas (PAR-62, DES-D1-06): el plan es
// la pantalla inicial y no tiene que arrastrar estas pantallas.
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { notasDeCondiciones } from "../catalogo/condiciones";
import type { ArgFitDb } from "../data/db";
import { leerZonasConDolor } from "../data/dolorZona";
import {
  confirmarVistoBueno,
  type EstadoInicio,
  guardarAptitud,
  guardarBarraDiscos,
  guardarMayorDeEdad,
  responderPerfil,
  sacarZonas,
} from "../data/inicio";
import {
  ahoraEfectiva,
  descartarRetest,
  guardarMarcas,
  guardarMedicion,
  marcasPedibles,
  testAMedias,
} from "../data/tests";
import { modoPrudenteActivo } from "../domain/progresion/zonas";
import {
  aceptar as aplicarPropuesta,
  type Propuesta,
  type RutinaActual,
  recomendaciones,
} from "../domain/recomendaciones";
import { idsDeRutina } from "../domain/rutinaPropia";
import { horaEfectiva, semanaDe } from "../domain/tiempo";
import { MarcasFuerza } from "../features/evaluacion/MarcasFuerza";
import { Resistencia, ResistenciaPostergada } from "../features/evaluacion/Resistencia";
import { Resultado } from "../features/evaluacion/Resultado";
import { TestMovilidad } from "../features/evaluacion/TestMovilidad";
import { TestPostura } from "../features/evaluacion/TestPostura";
import { EditarPerfil } from "../features/perfil/EditarPerfil";
import { PREPARACION_S } from "../features/sesion/Cronometro";
import {
  CONFIRMACION_MARCAS,
  CONFIRMACION_RESISTENCIA,
  confirmacionRecorrido,
  dejarConfirmacion,
  tomarConfirmacion,
  verConfirmacion,
} from "./confirmacionTest";
import { nuevoId, tipoDeRutina, useDatos, usePerfilParaArmar, useServiciosPlan } from "./rutasPlan";

/** La marca que deja el resultado en la entrada del historial de cada test que abre (DES-F3-03). */
type EstadoTest = { desdeResultado?: boolean } | null;

/**
 * REQ-F3-09 (DES-F3-03): al terminar un test se deja la confirmación y se va al resultado sin dejar la entrada del test en el
 * historial. Si el test se abrió desde el resultado, se vuelve a esa entrada (`history.back()`); si no (por ejemplo, desde
 * Evolución o con la dirección), se reemplaza la entrada del test por el resultado. Así "Volver" y el botón atrás del
 * teléfono llevan a lo anterior al resultado y nunca reabren el test.
 */
export function irAlResultado(
  confirmacion: string,
  irA: (ruta: string, opciones?: { replace?: boolean }) => void,
): void {
  dejarConfirmacion(confirmacion);
  const estado = window.history.state as EstadoTest;
  if (estado?.desdeResultado === true) window.history.back();
  else irA("/evaluacion", { replace: true });
}

type Base = { db: ArgFitDb; generacion: number };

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
  // La confirmación del test recién terminado (DES-F3-03): se lee sin consumir al montar (estable con StrictMode, que
  // renderiza dos veces) y se consume en el efecto, así no se vuelve a mostrar al remontar el resultado.
  const [confirmacion] = useState(() => (cual === "resultado" ? verConfirmacion() : null));
  useEffect(() => {
    if (cual === "resultado") tomarConfirmacion();
  }, [cual]);
  const terminado = useRef(false);
  const idFijo = useRef<string | null>(null);
  const perfil = estado.perfil;
  const conDolor = useLiveQuery(
    async () => (cual === "resistencia" ? leerZonasConDolor(base.db, await ahoraEfectiva(base.db)) : []),
    [base.db, cual],
  );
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
  // El id del test se fija la primera vez que hay datos (el que estaba a medias, o uno nuevo) y no cambia más: al guardar la
  // última medición de un test retomado deja de estar "a medias", y si el id cambiara la pantalla volvería a la primera
  // medición de otro test en vez de pasar al resultado (REQ-F3-07, REQ-F3-09).
  const medir = (tipo: "movilidad" | "postura" | "resistencia") => {
    if (idFijo.current === null) idFijo.current = testAMedias(tests, tipo)?.id ?? idNuevo;
    const testId = idFijo.current;
    const aMedias = tests.find((t) => t.id === testId) ?? null;
    return { aMedias, testId };
  };
  // Una sola vez por pantalla: un segundo `history.back()` sacaría a la persona del resultado (a Mi perfil).
  const terminar = (texto: string) => {
    if (terminado.current) return;
    terminado.current = true;
    irAlResultado(texto, irA);
  };
  if (cual === "movilidad" || cual === "postura") {
    const { aMedias, testId } = medir(cual);
    const Pantalla = cual === "movilidad" ? TestMovilidad : TestPostura;
    // REQ-F1-18: en el test de movilidad (no en el de postura), la nota de movilidad de las condiciones declaradas.
    const notas = cual === "movilidad" ? notasDeCondiciones(perfil.condiciones, "movilidad") : [];
    return (
      <>
        {notas.map((nota) => (
          <p key={nota} className="nota-condiciones" style={{ padding: "0 16px" }}>
            {nota}
          </p>
        ))}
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
          alTerminar={({ hechas, total }) => terminar(confirmacionRecorrido(cual, hechas, total))}
          alPosponer={() => irA("/")}
        />
      </>
    );
  }
  if (cual === "resistencia") {
    // REQ-F3-03: con el modo prudente no se pide un esfuerzo largo. Las zonas que duelen hoy cuidan igual que las declaradas.
    if (modoPrudenteActivo(estado.aptitudes)) return <ResistenciaPostergada alPosponer={() => irA("/")} />;
    if (conDolor === undefined) return null;
    const { aMedias, testId } = medir("resistencia");
    const actual = tests.find((t) => t.id === testId) ?? aMedias;
    return (
      <Resistencia
        preparacion={PREPARACION_S}
        zonasSensibles={[...perfil.zonasSensibles, ...conDolor]}
        pausados={bloqueados}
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
        alTerminar={() => terminar(CONFIRMACION_RESISTENCIA)}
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
        alTerminar={() => terminar(CONFIRMACION_MARCAS)}
        alPosponer={() => irA("/")}
      />
    );
  }
  const ahoraEf = horaEfectiva(Date.now(), d.maxAhora);
  const rutina: RutinaActual | null =
    d.vigente === null
      ? null
      : {
          origen: d.vigente.rutina.origen,
          tipo: tipoDeRutina(d.vigente.rutina.id),
          dias: d.vigente.version.dias,
          objetivo: d.vigente.version.objetivo,
          armadaCon: d.vigente.version.armadaCon,
        };
  const propuestas: Propuesta[] =
    rutina === null ? [] : recomendaciones(paraArmar, rutina, tests, bloqueados, d.confirmaciones);
  return (
    <Resultado
      tests={tests}
      ahoraEf={ahoraEf}
      descartadoEn={d.descartado === "" ? null : (d.descartado ?? null)}
      propuestas={propuestas}
      unidades={perfil.unidades}
      confirmacion={confirmacion}
      alRehacer={(tipo) => irA(`/evaluacion/${tipo}`, { state: { desdeResultado: true } })}
      alDescartarRetest={() => descartarRetest(base.db, base.generacion, semanaDe(ahoraEf))}
      alAceptar={(p, s) =>
        rutina === null
          ? Promise.resolve()
          : servicios.aceptar(p, aplicarPropuesta(rutina, p, paraArmar, bloqueados, s), s)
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
        guardarMayorDeEdad: async (edad) => guardarMayorDeEdad(db, generacion, edad, await ahoraEfectiva(db)),
        sacarZonas: async (salen, nuevas) =>
          sacarZonas(db, generacion, salen, await ahoraEfectiva(db), "sacar-zona", nuevas),
        confirmarVistoBueno: async () => confirmarVistoBueno(db, generacion, await ahoraEfectiva(db)),
        guardarAptitud: async (respuestas, id, sinEmbarazo) =>
          guardarAptitud(db, generacion, respuestas, await ahoraEfectiva(db), id, sinEmbarazo),
        guardarBarraDiscos: (valor) => guardarBarraDiscos(db, generacion, valor),
      }}
    />
  );
}
