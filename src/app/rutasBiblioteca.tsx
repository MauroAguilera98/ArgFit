// REQ-F2-04 · REQ-F2-06 · REQ-F2-07 · REQ-F6-05 · TST-F9-016 · TASK-D1-05 · REQ-F6-14 · TST-F6-075 · TASK-D3-15 · REQ-F5-15 · TST-F5-031 · TASK-D1-07
// Rutas de la biblioteca y la ficha: se bajan al abrirlas (PAR-62, DES-D1-06) y quedan en el precache del service worker.
import { useLiveQuery } from "dexie-react-hooks";
import { useLocation, useParams } from "wouter";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { guardarAjuste, guardarPropio } from "../data/ajustes";
import type { ArgFitDb } from "../data/db";
import type { EstadoInicio } from "../data/inicio";
import { desbloqueosDe, estadoEjercicio } from "../domain/progresion/dolor";
import type { EjercicioPropio } from "../domain/tipos";
import { Biblioteca } from "../features/biblioteca/Biblioteca";
import { propioComoFicha } from "../features/biblioteca/buscar";
import { EjercicioPropioForm } from "../features/biblioteca/EjercicioPropio";
import { Ficha } from "../features/biblioteca/Ficha";
import { NoEncontrada } from "./NoEncontrada";

type Base = { db: ArgFitDb; generacion: number };

function perfilDeLista(estado: EstadoInicio) {
  return {
    lugar: estado.perfil?.lugar ?? "",
    equipo: estado.perfil?.equipo ?? [],
    zonasSensibles: estado.perfil?.zonasSensibles ?? [],
    experiencia: estado.perfil?.experiencia,
  };
}

/** Ids bloqueados por dolor (REQ-F6-05): un bloqueo sin un desbloqueo posterior. */
function useBloqueados(db: ArgFitDb): string[] {
  const filas = useLiveQuery(async () => {
    const [bloqueos, confirmaciones] = await Promise.all([db.bloqueos.toArray(), db.confirmaciones.toArray()]);
    const desbloqueos = desbloqueosDe(confirmaciones);
    const ids = [...new Set(bloqueos.map((b) => b.ejercicioId))];
    return ids.filter((id) => estadoEjercicio(id, bloqueos, desbloqueos) === "bloqueado");
  }, [db]);
  return filas ?? [];
}

/** Mientras carga, la lista vacía es siempre la misma: un `[]` nuevo por render invalidaría los `useMemo` de la lista. */
const SIN_PROPIOS: readonly EjercicioPropio[] = [];

export function BibliotecaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]) ?? SIN_PROPIOS;
  const bloqueados = useBloqueados(base.db);
  return (
    <Biblioteca
      perfil={perfilDeLista(estado)}
      bloqueados={bloqueados}
      propios={propios}
      alCrearPropio={() => irA("/biblioteca/nuevo")}
    />
  );
}

export function FichaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const { id = "" } = useParams<{ id: string }>();
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]);
  const ajuste = useLiveQuery(async () => (await base.db.ajustesEjercicio.get(id)) ?? null, [base.db, id]);
  const bloqueados = useBloqueados(base.db);
  const ejercicio =
    BIBLIOTECA.find((e) => e.id === id) ??
    (() => {
      const p = propios?.find((x) => x.id === id);
      return p === undefined ? undefined : propioComoFicha(p);
    })();
  // Mientras la consulta del ajuste todavía trae el del ejercicio anterior, se espera (no se mezclan ids).
  if (propios === undefined || ajuste === undefined || (ajuste !== null && ajuste.ejercicioId !== id)) return null;
  if (ejercicio === undefined) return <NoEncontrada />;
  return (
    <Ficha
      key={ejercicio.id}
      ejercicio={ejercicio}
      perfil={perfilDeLista(estado)}
      bloqueados={bloqueados}
      ajuste={{ actual: ajuste, alGuardar: (a) => guardarAjuste(base.db, base.generacion, a) }}
      condiciones={estado.perfil?.condiciones ?? []}
      // D138: en los ejercicios con barra, el peso más liviano predeterminado es el de la barra de Preferencias.
      preferencias={estado.perfil ?? null}
    />
  );
}

/** Crear un ejercicio propio (REQ-F2-07). Vive acá y no en `rutas.tsx` porque guardar lee el catálogo (PAR-62, TASK-D1-07). */
export function NuevoPropioRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const zonas = estado.perfil?.zonasSensibles ?? [];
  return (
    <EjercicioPropioForm
      zonasDeclaradas={zonas}
      alGuardar={async (propio) => {
        await guardarPropio(base.db, base.generacion, propio);
        irA("/biblioteca");
      }}
    />
  );
}
