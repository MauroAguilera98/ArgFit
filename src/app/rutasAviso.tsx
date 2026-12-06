// REQ-F10-07 · REQ-F11-01 · REQ-F11-04 · REQ-F8-01 · TST-F10-013 · TST-F11-007 · TASK-F10-03 · TASK-F11-01 · TASK-F8-01 · TASK-D1-01
// Lo de progreso que se ve en la pantalla inicial (misiones de hoy y aviso de festejo). Va aparte de `rutasProgreso.tsx` para
// que las demás pantallas de progreso se carguen al abrirlas (PAR-62, DES-D1-06). [SUPUESTO] No está en las filas de las TASK.
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import type { ArgFitDb } from "../data/db";
import {
  asegurarMisionesDelDia,
  cerrarAvisos,
  cumplirSolas,
  leerAvisos,
  leerHechos,
  marcarMision,
  type VistaMisiones,
} from "../data/progreso";
import { logros, logrosSinAvisar } from "../domain/logros";
import { festejoPendiente, fusionarMarca, marcaDe, personajeDe } from "../domain/personaje";
import { Misiones } from "../features/misiones/Misiones";
import { Festejo } from "../features/personaje/Festejo";
import { EVENTO_SESION_TERMINADA } from "./eventos";

type Base = { db: ArgFitDb; generacion: number };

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
