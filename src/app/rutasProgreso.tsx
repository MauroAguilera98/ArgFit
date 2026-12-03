// REQ-F10-07 · TST-F10-013 · TASK-F10-03 · REQ-F8-01 · REQ-F8-02 · REQ-F8-03 · REQ-F7-11 · REQ-F7-12 · REQ-F10-01 · REQ-F11-01 · REQ-F11-04 · TST-F8-001 · TST-F7-030 · TST-F7-031 · TST-F10-012 · TST-F11-007 · TASK-F8-01 · TASK-F8-02 · TASK-F7-01 · TASK-F10-01 · TASK-F11-01
// Cableado de las pantallas de progreso (misiones, personaje, evolución, logros, semana y pausas) con la base real y del aviso
// de festejo. Lee con consultas vivas y escribe solo por las funciones de `data/`.
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import type { ArgFitDb } from "../data/db";
import {
  asegurarMisionesDelDia,
  cerrarAvisos,
  cumplirSolas,
  guardarPausa,
  leerAvisos,
  leerHechos,
  marcarMision,
  terminarPausa,
  type VistaMisiones,
} from "../data/progreso";
import { filasDeLogros, logros, logrosSinAvisar } from "../domain/logros";
import { festejoPendiente, fusionarMarca, marcaDe, personajeDe } from "../domain/personaje";
import { contarSemana, estadoSemana, inicioDeDia, racha, validarPausa } from "../domain/semana";
import { horaEfectiva, semanaDe, sumarDias } from "../domain/tiempo";
import { boton, pantalla } from "../features/estilos";
import { Evolucion } from "../features/evolucion/Evolucion";
import { Logros } from "../features/logros/Logros";
import { Misiones } from "../features/misiones/Misiones";
import { Pausas } from "../features/misiones/Pausas";
import { Semana } from "../features/misiones/Semana";
import { Festejo } from "../features/personaje/Festejo";
import { Personaje } from "../features/personaje/Personaje";

type Base = { db: ArgFitDb; generacion: number };

/** Lo emite la pantalla de la sesión al terminarla: despierta el cálculo del festejo. */
export const EVENTO_SESION_TERMINADA = "argfit:sesion-terminada";

/** Misiones de hoy en la pantalla principal: se guarda la lista del día al abrir y se marcan las que ya se cumplieron solas. */
export function MisionesHoy({ base }: { base: Base }) {
  const { db, generacion } = base;
  const [hoy, setHoy] = useState<VistaMisiones | null>(null);
  // La lista se vuelve a pedir cuando cambia el chequeo de hoy (también el de "Descansar hoy"), no solo al montar.
  const chequeo = useLiveQuery(async () => JSON.stringify((await db.meta.get("chequeoDescanso"))?.valor ?? null), [db]);
  useEffect(() => {
    if (chequeo === undefined) return;
    let vivo = true;
    // Un momento después de abrir: si la persona ya se va a la sesión, esto no compite con su apertura (DES-D1-06).
    const t = setTimeout(() => {
      void asegurarMisionesDelDia(db, generacion, Date.now())
        .then(async (v) => {
          if (vivo) setHoy(v);
          await cumplirSolas(db, generacion, Date.now());
        })
        .catch(() => undefined);
    }, 1000);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [db, generacion, chequeo]);
  const dia = hoy?.dia;
  const hechas = useLiveQuery(
    async () =>
      dia === undefined ? [] : (await db.misiones.where("id").startsWith(`${dia}:`).toArray()).map((m) => m.misionId),
    [db, dia],
  );
  if (hoy === null || hechas === undefined) return null;
  return (
    <Misiones
      misiones={hoy.misiones.map((m) => ({ id: m.id, cumplida: m.cumplida || hechas.includes(m.id) }))}
      zona={hoy.zona}
      alMarcar={(id) => marcarMision(db, generacion, id, Date.now())}
    />
  );
}

const useHechos = (db: ArgFitDb) => useLiveQuery(() => leerHechos(db), [db]);

export function PersonajeRuta({ base }: { base: Base }) {
  const h = useHechos(base.db);
  const personaje = useMemo(() => (h === undefined ? null : personajeDe(h, Date.now())), [h]);
  if (personaje === null) return null;
  return <Personaje personaje={personaje} />;
}

export function EvolucionRuta({ base }: { base: Base }) {
  // Un reintento vuelve a leer: si la lectura falla (`null`) se avisa y se ofrece reintentar (DES-F10-03).
  const [intento, setIntento] = useState(0);
  const h = useLiveQuery(() => leerHechos(base.db).catch(() => null), [base.db, intento]);
  const perfil = useLiveQuery(() => base.db.perfil.get("yo"), [base.db]);
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]);
  const versiones = useLiveQuery(() => base.db.versionesRutina.toArray(), [base.db]);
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
        ahora: Date.now(),
      }}
    />
  );
}

export function LogrosRuta({ base }: { base: Base }) {
  const h = useHechos(base.db);
  const filas = useMemo(() => (h === undefined ? null : filasDeLogros(h, Date.now())), [h]);
  if (filas === null) return null;
  return <Logros filas={filas} />;
}

export function SemanaRuta({ base }: { base: Base }) {
  const { db, generacion } = base;
  const h = useHechos(db);
  if (h === undefined) return null;
  const ahora = Date.now();
  const ahoraEf = horaEfectiva(ahora, h.maxAhora);
  const actual = semanaDe(ahoraEf);
  const primera = [actual, ...h.sesiones.map((s) => semanaDe(inicioDeDia(s.diaLogico)))].sort()[0] ?? actual;
  const semanas = [];
  for (let s = primera; s <= actual; s = sumarDias(s, 7)) semanas.push(contarSemana(s, h));
  const estados = semanas.map((c) => estadoSemana(c.semana, h, h.pausas));
  const enCurso = estados[estados.length - 1] ?? estadoSemana(actual, h, h.pausas);
  return (
    <main style={pantalla}>
      <h1>Semana y pausas</h1>
      <Semana
        actual={enCurso}
        anteriores={estados.slice(0, -1).reverse().slice(0, 8)}
        racha={racha(semanas, h.pausas, ahoraEf)}
        xpSemanal={150}
      />
      <Pausas
        pausas={h.pausas}
        semanaActual={actual}
        validar={(p) => validarPausa(p, h.pausas, ahoraEf)}
        alDeclarar={(p) => guardarPausa(db, generacion, p, ahoraEf)}
        alTerminarAntes={(id) => terminarPausa(db, generacion, id, ahoraEf)}
      />
    </main>
  );
}

/**
 * Festejo y logros nuevos (DES-D3-08, DES-F11-01): se compara lo calculado con lo ya avisado (`meta`). Con una sesión en curso
 * espera; se cierra con 1 toque y la marca guardada nunca baja.
 */
export function AvisoDeProgreso({ base }: { base: Base }) {
  const { db, generacion } = base;
  // Con una sesión en curso no se lee ni se calcula nada: el registro de series no se frena (DES-D1-06) y el aviso espera.
  // Al abrir la app se espera un momento: lo primero que se ve (la sesión de hoy) no compite con este cálculo.
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setListo(true), 2500);
    return () => clearTimeout(t);
  }, []);
  // En `/sesion` no corre nada de esto al abrir (DES-D1-06): solo cuando la sesión termina, para festejar en el resumen.
  const [ruta] = useLocation();
  const enSesion = ruta.startsWith("/sesion");
  const [terminada, setTerminada] = useState(false);
  useEffect(() => {
    const alTerminar = () => setTerminada(true);
    window.addEventListener(EVENTO_SESION_TERMINADA, alTerminar);
    return () => window.removeEventListener(EVENTO_SESION_TERMINADA, alTerminar);
  }, []);
  useEffect(() => {
    if (!enSesion) setTerminada(false);
  }, [enSesion]);
  const calcular = listo && (!enSesion || terminada);
  const estado = useLiveQuery(async () => {
    if (!calcular) return { enCurso: false, h: null };
    if ((await db.sesiones.where("estado").equals("en curso").count()) > 0) return { enCurso: true, h: null };
    return { enCurso: false, h: await leerHechos(db) };
  }, [db, calcular]);
  const h = estado?.h;
  const enCurso = estado?.enCurso ?? false;
  const avisos = useLiveQuery(() => leerAvisos(db), [db]);
  const calculo = useMemo(() => {
    if (h === undefined || h === null || avisos === undefined) return null;
    const personaje = personajeDe(h, Date.now());
    const marca = marcaDe(personaje);
    return {
      marca,
      festejo: festejoPendiente(marca, avisos.ultimo),
      nuevos: logrosSinAvisar(logros(h, Date.now()), avisos.avisados),
      siguiente: fusionarMarca(marca, avisos.ultimo),
    };
  }, [h, avisos]);
  if (calculo === null) return null;
  return (
    <Festejo
      festejo={calculo.festejo}
      logros={calculo.nuevos}
      enCurso={enCurso}
      alCerrar={() => cerrarAvisos(db, generacion, calculo.siguiente, calculo.nuevos).catch(() => undefined)}
    />
  );
}
