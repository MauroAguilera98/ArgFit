// REQ-F2-14 · TST-F2-035 · TST-F2-036 · TST-F2-037 · TASK-D4-27 · DES-D4-27
// Las ilustraciones que se descargan aparte (D100) viven en una caché propia del navegador. Se bajan solo cuando la persona lo
// pide, todas juntas (la operación entra completa o no entra), y la ficha y la tarjeta las leen de esa caché, nunca de la red.
// No se guarda ninguna marca: "descargadas" es que todas las direcciones del catálogo estén en la caché.
import { useEffect, useState } from "react";
import type { IlustracionAbierta } from "../../catalogo/ilustracionesAbiertas";
import { APARTE, RUTAS_APARTE, rutaAparte } from "../../catalogo/ilustracionesAparte";

export const CACHE_ILUSTRACIONES = "argfit-ilustraciones";

const almacen = (): CacheStorage | undefined => (typeof caches === "undefined" ? undefined : caches);

/** Direcciones del catálogo que todavía no están en el dispositivo; `undefined` si el navegador no tiene caché. */
export async function rutasFaltantes(): Promise<readonly string[] | undefined> {
  const cs = almacen();
  if (cs === undefined) return undefined;
  const cache = await cs.open(CACHE_ILUSTRACIONES);
  const guardadas = new Set((await cache.keys()).map((pedido) => new URL(pedido.url).pathname));
  return RUTAS_APARTE.filter((ruta) => !guardadas.has(ruta));
}

// Las ilustraciones ya leídas, como direcciones locales (`blob:`). Solo se recuerdan las que están completas.
const leidas = new Map<string, IlustracionAbierta>();
const oyentes = new Set<() => void>();

/** Baja las que faltan. Si una sola falla, no queda ninguna de esta tanda y la promesa se rechaza. */
export async function descargarIlustraciones(): Promise<void> {
  const cs = almacen();
  const faltan = await rutasFaltantes();
  if (cs === undefined || faltan === undefined) throw new Error("ARGFIT-D4-SIN-CACHE");
  if (faltan.length > 0) await (await cs.open(CACHE_ILUSTRACIONES)).addAll([...faltan]);
  for (const avisar of oyentes) avisar();
}

/** La ilustración descargada de un ejercicio, leída de la caché. Con una sola posición guardada no devuelve nada. */
export function ilustracionAparteDe(id: string): Promise<IlustracionAbierta | undefined> {
  // Una sola lectura por ejercicio aunque la pidan la ficha y la tarjeta a la vez: así no se crean direcciones de más.
  const enCurso = leyendo.get(id);
  if (enCurso !== undefined) return enCurso;
  const lectura = leer(id).finally(() => leyendo.delete(id));
  leyendo.set(id, lectura);
  return lectura;
}

const leyendo = new Map<string, Promise<IlustracionAbierta | undefined>>();
const esDibujo = (archivo: Blob) => archivo.type.includes("svg");

async function leer(id: string): Promise<IlustracionAbierta | undefined> {
  const cs = almacen();
  if (cs === undefined || APARTE[id] === undefined) return undefined;
  const lista = leidas.get(id);
  if (lista !== undefined) return lista;
  const cache = await cs.open(CACHE_ILUSTRACIONES);
  const [inicio, final] = await Promise.all([
    cache.match(rutaAparte(id, "inicio")),
    cache.match(rutaAparte(id, "final")),
  ]);
  if (inicio === undefined || final === undefined) return undefined;
  const [a, b] = await Promise.all([inicio.blob(), final.blob()]);
  // Si el servidor contestó otra cosa en lugar del dibujo (una página, por ejemplo), no se muestra.
  if (!esDibujo(a) || !esDibujo(b)) return undefined;
  const nueva = { inicio: URL.createObjectURL(a), final: URL.createObjectURL(b) };
  leidas.set(id, nueva);
  return nueva;
}

/** La ilustración descargada de `id`, o `undefined` mientras no esté. Se actualiza sola cuando termina una descarga. */
export function useIlustracionAparte(id: string | undefined): IlustracionAbierta | undefined {
  const [ilustracion, setIlustracion] = useState<IlustracionAbierta | undefined>(() =>
    id === undefined ? undefined : leidas.get(id),
  );
  useEffect(() => {
    // Al cambiar de ejercicio no queda a la vista el dibujo del anterior.
    setIlustracion(id === undefined ? undefined : leidas.get(id));
    if (id === undefined || APARTE[id] === undefined) return;
    let vigente = true;
    const leer = () => {
      ilustracionAparteDe(id).then(
        (i) => {
          if (vigente) setIlustracion(i);
        },
        () => undefined, // sin caché disponible: queda sin ilustración
      );
    };
    leer();
    oyentes.add(leer);
    return () => {
      vigente = false;
      oyentes.delete(leer);
    };
  }, [id]);
  return ilustracion;
}

/** Solo para los tests: olvida lo leído. */
export function olvidarIlustracionesLeidas() {
  leidas.clear();
  leyendo.clear();
}
