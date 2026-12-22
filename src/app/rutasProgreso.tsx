// REQ-F10-07 · TST-F10-013 · TASK-F10-03 · REQ-F8-01 · REQ-F8-02 · REQ-F8-03 · REQ-F7-11 · REQ-F7-12 · REQ-F10-01 · REQ-F11-01 · REQ-F11-04 · TST-F8-001 · TST-F7-030 · TST-F7-031 · TST-F10-012 · TST-F11-007 · TASK-F8-01 · TASK-F8-02 · TASK-F7-01 · TASK-F10-01 · TASK-F11-01 · REQ-F7-07 · TST-F7-041 · TASK-F7-04 · REQ-F6-17 · TST-F6-063 · TASK-D3-13 · TASK-D4-53 · TST-F8-024 · DES-D4-36 · REQ-F10-06 · TST-F10-044 · TST-F10-048 · TASK-D2-07
// Cableado de las pantallas de progreso (misiones, personaje, evolución con la semana, logros y pausas) con la base real y del aviso
// de festejo. Lee con consultas vivas y escribe solo por las funciones de `data/`.
import { useLiveQuery } from "dexie-react-hooks";
import { type ReactNode, useMemo, useState } from "react";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { entornoDelNavegador } from "../data/candado";
import type { ArgFitDb } from "../data/db";
import { ErrorPausa, guardarPausa, type Hechos, terminarPausa } from "../data/progreso";
import { FILAS_LOGROS, PERSONAJE, XP } from "../data/proyecciones";
import { asignarZonaDolor, borrarSerie, type Contexto, editarSerie } from "../data/series";
import { borrarSesion } from "../data/sesiones";
import { ahoraEfectiva } from "../data/tests";
import { resistencia } from "../domain/atributos";
import { detalleDeFuerza } from "../domain/personaje";
import { contarSemana, estadoSemana, inicioDeDia, racha, validarPausa } from "../domain/semana";
import { horaEfectiva, semanaDe, sumarDias } from "../domain/tiempo";
import { etiquetaUnidad, mostrarCarga } from "../domain/unidades";
import { propioComoFicha } from "../features/biblioteca/buscar";
import { boton, pantalla } from "../features/estilos";
import type { ServiciosCorreccion } from "../features/evolucion/CorregirSesion";
import { Evolucion } from "../features/evolucion/Evolucion";
import { Logros } from "../features/logros/Logros";
import { Pausas } from "../features/misiones/Pausas";
import { Semana } from "../features/misiones/Semana";
import { Personaje } from "../features/personaje/Personaje";
import { modoDe, modoDeSerie } from "../features/sesion/CorregirSerie";
import { DescargaConectada } from "./rutasDescarga";
import { useHechos, useHechosONulo } from "./useHechos";

type Base = { db: ArgFitDb; generacion: number };

export function PersonajeRuta({ base }: { base: Base }) {
  const h = useHechos(base);
  const personaje = useMemo(() => (h === undefined ? null : PERSONAJE.calcular(h, Date.now())), [h]);
  const provisorio = useMemo(() => (h === undefined ? null : resistencia(h.tests).provisorio), [h]);
  const perfil = useLiveQuery(() => base.db.perfil.get("yo"), [base.db]);
  const detalle = useMemo(() => {
    const d = h === undefined || perfil === undefined ? null : detalleDeFuerza(h, perfil.sexo);
    if (d === null || perfil === undefined) return undefined;
    const peso = { carga: Math.round(d.pesoCorporal * 100), cargaIngresada: d.pesoCorporal, unidad: "kg" } as const;
    return {
      ejercicios: d.ejercicios,
      pesoCorporal: `${mostrarCarga(peso, perfil.unidades)} ${etiquetaUnidad(perfil.unidades)}`,
    };
  }, [h, perfil]);
  if (personaje === null) return null;
  return <Personaje personaje={personaje} resistenciaProvisoria={provisorio} detalleFuerza={detalle} />;
}

/** La tarjeta "Tu semana" (semanas, estados, racha y misión semanal) con los hechos; la dibuja Evolución (DES-D4-36). */
function tarjetaSemana(h: Hechos, ahora: number): ReactNode {
  const ahoraEf = horaEfectiva(ahora, h.maxAhora);
  const actual = semanaDe(ahoraEf);
  const primera = [actual, ...h.sesiones.map((s) => semanaDe(inicioDeDia(s.diaLogico)))].sort()[0] ?? actual;
  const semanas = [];
  for (let s = primera; s <= actual; s = sumarDias(s, 7)) semanas.push(contarSemana(s, h));
  const estados = semanas.map((c) => estadoSemana(c.semana, h, h.pausas));
  const enCurso = estados[estados.length - 1] ?? estadoSemana(actual, h, h.pausas);
  return (
    <Semana
      actual={enCurso}
      anteriores={estados.slice(0, -1).reverse().slice(0, 8)}
      racha={racha(semanas, h.pausas, ahoraEf)}
    />
  );
}

export function EvolucionRuta({ base }: { base: Base }) {
  // Un reintento vuelve a leer: si la lectura falla (`null`) se avisa y se ofrece reintentar (DES-F10-03).
  const [intento, setIntento] = useState(0);
  const h = useHechosONulo(base, intento);
  const perfil = useLiveQuery(() => base.db.perfil.get("yo"), [base.db]);
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]);
  const versiones = useLiveQuery(() => base.db.versionesRutina.toArray(), [base.db]);
  // Corregir o borrar lo ya registrado (REQ-F5-08): una sesión terminada no pide el candado de la sesión en curso.
  const correccion = useMemo<ServiciosCorreccion>(() => {
    const entorno = entornoDelNavegador();
    const ctx: Contexto = {
      db: base.db,
      generacion: base.generacion,
      candado: { esDueno: () => false },
      locks: entorno.locks,
    };
    return {
      editarSerie: async (serie) => {
        const ejercicios = [...BIBLIOTECA, ...(await base.db.ejerciciosPropios.toArray()).map(propioComoFicha)];
        const modo = modoDeSerie(serie, modoDe(ejercicios.find((e) => e.id === serie.ejercicioId)));
        await editarSerie(ctx, { serie, modo, ejercicios, ahora: Date.now() });
      },
      asignarZona: (serie, zona) => asignarZonaDolor(ctx, serie.id, zona, Date.now()),
      borrarSerie: (serie) => borrarSerie(ctx, serie.id, Date.now()),
      borrarSesion: (id) => borrarSesion(ctx, id, Date.now()),
    };
  }, [base]);
  if (h === null)
    return (
      <main style={pantalla}>
        <h1>Tu evolución</h1>
        <p role="alert">No pudimos leer tus datos.</p>
        <button type="button" style={boton} onClick={() => setIntento((n) => n + 1)}>
          Reintentar
        </button>
      </main>
    );
  if (h === undefined || propios === undefined || versiones === undefined)
    return (
      <main style={pantalla}>
        <h1>Tu evolución</h1>
        <p role="status">Cargando tu evolución…</p>
      </main>
    );
  const ahora = Date.now();
  return (
    <Evolucion
      datos={{
        puntajes: h.puntajes,
        tests: h.tests,
        series: h.series,
        hechos: h,
        propios,
        versiones,
        unidad: perfil?.unidades ?? "kg",
        ahora,
        xp: XP.calcular(h, ahora),
      }}
      semana={tarjetaSemana(h, ahora)}
      correccion={correccion}
    />
  );
}

export function LogrosRuta({ base }: { base: Base }) {
  const h = useHechos(base);
  const filas = useMemo(() => (h === undefined ? null : FILAS_LOGROS.calcular(h, Date.now())), [h]);
  if (filas === null) return null;
  return <Logros filas={filas} />;
}

export function SemanaRuta({ base }: { base: Base }) {
  const { db, generacion } = base;
  const h = useHechos(base);
  const [, redibujar] = useState(0);
  if (h === undefined) return null;
  const ahora = Date.now();
  const ahoraEf = horaEfectiva(ahora, h.maxAhora);
  const actual = semanaDe(ahoraEf);
  return (
    <main style={pantalla}>
      <h1>Pausas y descarga</h1>
      <DescargaConectada base={base} hechos={h} lugar="semana" />
      <Pausas
        pausas={h.pausas}
        semanaActual={actual}
        validar={(p) => validarPausa(p, h.pausas, ahoraEf)}
        // La hora se toma al confirmar, no al dibujar: con la pantalla abierta de un domingo a un lunes, la de antes
        // terminaría la pausa como si todavía fuera la semana pasada y sacaría de la pausa una semana ya cerrada.
        alDeclarar={async (p) => {
          try {
            await guardarPausa(db, generacion, p, await ahoraEfectiva(db));
          } catch (e) {
            // Rechazada al guardar (p. ej. la semana cambió): se vuelve a dibujar con la semana que vale ahora.
            if (e instanceof ErrorPausa) redibujar((n) => n + 1);
            throw e;
          }
        }}
        alTerminarAntes={async (id) => {
          try {
            await terminarPausa(db, generacion, id, await ahoraEfectiva(db), actual);
          } catch (e) {
            // La semana cambió con la pantalla abierta: se vuelve a dibujar con la semana nueva y la persona decide de nuevo.
            if (e instanceof ErrorPausa) redibujar((n) => n + 1);
            throw e;
          }
        }}
      />
    </main>
  );
}
