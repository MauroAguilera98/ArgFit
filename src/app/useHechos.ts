// REQ-F10-06 · TST-F10-044 · TST-F10-045 · TST-F10-046 · TST-F10-047 · TASK-D2-07
// Los hechos de progreso para las pantallas (DES-D1-07): en vez de `useLiveQuery(() => leerHechos(db))`, que vuelve a leer
// el historial entero en cada pantalla y con cada escritura, todas leen de la misma caché (`data/lecturaHechos.ts`), que se
// descarta solo cuando se escribe algo que los hechos usan.
import { useEffect, useState } from "react";
import type { ArgFitDb } from "../data/db";
import { alCambiarHechos, hechosEnCache, leerHechosConCache } from "../data/lecturaHechos";
import type { Hechos } from "../data/progreso";

type Base = { db: ArgFitDb; generacion: number };

type Lectura = { hechos: Hechos | undefined; error: unknown };
const SIN_LEER: Lectura = { hechos: undefined, error: null };

/**
 * Lee los hechos y los vuelve a leer cada vez que dejan de valer. Con `activo: false` no lee ni escucha. Cambiar `intento`
 * vuelve a leer (un "Reintentar" después de una falla).
 */
function useLecturaHechos(base: Base, activo: boolean, intento: number): Lectura {
  const { db, generacion } = base;
  // Si otra pantalla ya los leyó y siguen valiendo, se muestran de entrada, sin esperar.
  const [lectura, setLectura] = useState<Lectura>(() =>
    activo ? { hechos: hechosEnCache(db, generacion), error: null } : SIN_LEER,
  );
  // biome-ignore lint/correctness/useExhaustiveDependencies: `intento` vuelve a leer tras una falla
  useEffect(() => {
    if (!activo) {
      setLectura(SIN_LEER);
      return;
    }
    let vivo = true;
    let pedido = 0;
    const leer = () => {
      const n = ++pedido;
      leerHechosConCache(db, generacion).then(
        (hechos) => {
          if (vivo && n === pedido) setLectura({ hechos, error: null });
        },
        (error: unknown) => {
          if (vivo && n === pedido) setLectura({ hechos: undefined, error });
        },
      );
    };
    // Un reintento o una base nueva empiezan sin el error de antes.
    setLectura((previa) => (previa.error === null ? previa : SIN_LEER));
    const soltar = alCambiarHechos(db, generacion, leer);
    leer();
    return () => {
      vivo = false;
      soltar();
    };
  }, [db, generacion, activo, intento]);
  return activo ? lectura : SIN_LEER;
}

/** Los hechos, o `undefined` mientras se leen. Si la lectura falla, el error sube (como `useLiveQuery`). */
export function useHechos(base: Base, { activo = true }: { activo?: boolean } = {}): Hechos | undefined {
  const { hechos, error } = useLecturaHechos(base, activo, 0);
  if (error !== null) throw error;
  return hechos;
}

/** Los hechos; `undefined` mientras se leen y `null` si la lectura falló. Cambiar `intento` vuelve a leer. */
export function useHechosONulo(base: Base, intento = 0): Hechos | null | undefined {
  const { hechos, error } = useLecturaHechos(base, true, intento);
  return error !== null ? null : hechos;
}
