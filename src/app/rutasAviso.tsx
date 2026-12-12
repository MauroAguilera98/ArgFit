// REQ-F10-07 · REQ-F11-01 · REQ-F11-04 · REQ-F8-01 · TST-F10-013 · TST-F11-007 · TASK-F10-03 · TASK-F11-01 · TASK-F8-01 · TASK-D1-01 · REQ-F8-11 · TST-F8-033 · TASK-F8-04 · REQ-F10-06 · TST-F10-044 · TASK-D2-07 · REQ-F7-12 · TST-F7-056
// Lo de progreso que se ve en la pantalla inicial (misiones de hoy y aviso de festejo). Va aparte de `rutasProgreso.tsx` para
// que las demás pantallas de progreso se carguen al abrirlas (PAR-62, DES-D1-06). [SUPUESTO] No está en las filas de las TASK.
import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import type { ArgFitDb } from "../data/db";
import {
  asegurarMisionesDelDia,
  cerrarAvisos,
  cumplirSolas,
  leerAvisos,
  marcarMision,
  type VistaMisiones,
} from "../data/progreso";
import { LOGROS, PERSONAJE } from "../data/proyecciones";
import { logrosSinAvisar } from "../domain/logros";
import { MISIONES_VISIBLES } from "../domain/misiones";
import { festejoPendiente, fusionarMarca, marcaDe } from "../domain/personaje";
import { Misiones } from "../features/misiones/Misiones";
import { Festejo } from "../features/personaje/Festejo";
import { EVENTO_SESION_TERMINADA } from "./eventos";
import { useHechos } from "./useHechos";

type Base = { db: ArgFitDb; generacion: number };

/** Texto cuando la lista de hoy no se pudo cargar [SUPUESTO]: genérico, sin el detalle del error (DES-D1-05). */
const MENSAJE_ERROR_MISIONES = "No se pudieron cargar las misiones de hoy. Probá de nuevo; si sigue, recargá la app.";

/**
 * Misiones de hoy en la pantalla principal. Con las misiones escondidas (D124, REQ-F8-11) no se muestra el panel ni se
 * genera la lista del día; la tarjeta "Semana y pausas" (misión semanal y racha) no depende de esto.
 */
export function MisionesHoy({ base }: { base: Base }) {
  return MISIONES_VISIBLES ? <PanelMisionesHoy base={base} /> : null;
}

/** El panel: se guarda la lista del día al abrir y se marcan las que ya se cumplieron solas. */
function PanelMisionesHoy({ base }: { base: Base }) {
  const { db, generacion } = base;
  const [hoy, setHoy] = useState<VistaMisiones | null>(null);
  const [fallo, setFallo] = useState(false);
  // Pide la lista del día lógico en curso. Con la app abierta de un día a otro (cambia a las 04:00) vuelve a pedirla.
  const cargar = useCallback(
    async (vivo: () => boolean) => {
      let v: VistaMisiones | null;
      try {
        v = await asegurarMisionesDelDia(db, generacion, Date.now());
      } catch {
        // Sin detalle del error: un aviso genérico en vez de que el panel desaparezca.
        if (vivo()) setFallo(true);
        return;
      }
      if (!vivo()) return;
      setFallo(false);
      setHoy(v);
      // Lo que queda sin marcar se reintenta la próxima vez que se pide la lista.
      await cumplirSolas(db, generacion, Date.now()).catch(() => undefined);
    },
    [db, generacion],
  );
  // La lista se vuelve a pedir cuando cambia el chequeo de hoy (también el de "Descansar hoy"), no solo al montar.
  const chequeo = useLiveQuery(async () => JSON.stringify((await db.meta.get("chequeoDescanso"))?.valor ?? null), [db]);
  useEffect(() => {
    if (chequeo === undefined) return;
    let vivo = true;
    // Un momento después de abrir: si la persona ya se va a la sesión, esto no compite con su apertura (DES-D1-06).
    const t = setTimeout(() => void cargar(() => vivo), 1000);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [cargar, chequeo]);
  // Al volver a la pestaña (puede ser otro día lógico) se redibuja con las misiones de hoy.
  useEffect(() => {
    let vivo = true;
    const alVolver = () => {
      if (document.visibilityState === "visible") void cargar(() => vivo);
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [cargar]);
  const dia = hoy?.dia;
  const hechas = useLiveQuery(
    async () =>
      dia === undefined ? [] : (await db.misiones.where("id").startsWith(`${dia}:`).toArray()).map((m) => m.misionId),
    [db, dia],
  );
  if (hoy === null || hechas === undefined) return fallo ? <p role="alert">{MENSAJE_ERROR_MISIONES}</p> : null;
  return (
    <>
      {fallo && <p role="alert">{MENSAJE_ERROR_MISIONES}</p>}
      <Misiones
        misiones={hoy.misiones.map((m) => ({ id: m.id, cumplida: m.cumplida || hechas.includes(m.id) }))}
        zona={hoy.zona}
        alMarcar={async (id) => {
          const ok = await marcarMision(db, generacion, id, Date.now());
          // Rechazada: casi siempre cambió el día lógico con la pantalla abierta; se redibuja con la lista de hoy.
          if (!ok) await cargar(() => true);
          return ok;
        }}
      />
    </>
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
  // La consulta devuelve con qué base y con qué `calcular` se pidió: al cambiar una de las dos, `useLiveQuery` sigue
  // devolviendo el resultado anterior hasta que responde la nueva, y ese resultado viejo no dice nada de ahora (el `false`
  // de cuando no se calculaba no significa "no hay sesión en curso"). Mientras no responda la de ahora, se toma como si
  // hubiera una sesión en curso: no se leen los hechos y el aviso no se muestra (REQ-F7-12, TST-F7-056).
  const enCursoLeido = useLiveQuery(
    async () => ({
      db,
      calcular,
      enCurso: calcular && (await db.sesiones.where("estado").equals("en curso").count()) > 0,
    }),
    [db, calcular],
  );
  const alDia = enCursoLeido !== undefined && enCursoLeido.db === db && enCursoLeido.calcular === calcular;
  const enCurso = !alDia || enCursoLeido.enCurso;
  // Los hechos salen de la caché que comparten las pantallas (DES-D1-07); sin calcular o con una sesión en curso, no se leen.
  const h = useHechos(base, { activo: calcular && !enCurso });
  const avisos = useLiveQuery(() => leerAvisos(db), [db]);
  const calculo = useMemo(() => {
    if (h === undefined || avisos === undefined) return null;
    const ahora = Date.now();
    const marca = marcaDe(PERSONAJE.calcular(h, ahora));
    return {
      marca,
      festejo: festejoPendiente(marca, avisos.ultimo),
      nuevos: logrosSinAvisar(LOGROS.calcular(h, ahora), avisos.avisados),
      siguiente: fusionarMarca(marca, avisos.ultimo),
    };
  }, [h, avisos]);
  if (calculo === null) return null;
  return (
    <Festejo
      festejo={calculo.festejo}
      logros={calculo.nuevos}
      enCurso={enCurso}
      nivelAnterior={avisos?.ultimo?.nivel ?? 1}
      alCerrar={() => cerrarAvisos(db, generacion, calculo.siguiente, calculo.nuevos).catch(() => undefined)}
    />
  );
}
